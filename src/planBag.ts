import { gundemde, kalemPaketli } from "./haftalik";
import { gelismeMuhabirleri, type CanliYayin, type Durum, type Gelisme, type HaftaCanli, type HaftaDosyasi, type HaftalikKalem, type HaftalikPlan, type PlanBasligi, type PlanMuhabiri, type ProgramSatiri, type TeamUyesi } from "./veri";

/*
 * Planın kutuları ve aralarındaki bağ (kullanıcı: gelişmeler, muhabirler, paketler, canlı yayınlar ayrı yerlerde
 * doldurulsun; sonra sürükleyip birleştirilsin, birleşenler çıktıda bir arada yazılsın). Next Day başlığı ve
 * Weekly dosyası aynı kuralla:
 *  - Muhabir kutusunda kalır, birden çok gelişmeye bağlanabilir; bağlıysa çıktıda yalnız o gelişmenin altında.
 *  - Teams üyesi ve Schedule ya kutuda ya bir gelişmede (tek yerde); canlı yayın kutusunda kalır, bağını taşır.
 *  - Bağ gelişmenin eski alanlarında (muhabirler, teams, program): eski kayıtlar çevrilmeden bağlı görünür.
 */
export type BagTuru = "muhabir" | "team" | "program" | "canli";

export const teamAnahtari = (x: TeamUyesi) => `${"kisiId" in x ? `k:${x.kisiId}` : `a:${x.ad}`}|${x.gorev ?? ""}`;
/* İki listeyi birleştirir; aynı kişi aynı görevle bir kez. Boşsa undefined (kayıtta boş liste durmasın). */
export const teamKat = (a?: TeamUyesi[], b?: TeamUyesi[]): TeamUyesi[] | undefined => {
  const l = [...(a ?? [])];
  for (const x of b ?? []) if (!l.some((y) => teamAnahtari(y) === teamAnahtari(x))) l.push(x);
  return l.length ? l : undefined;
};
export const programTemiz = (p?: ProgramSatiri[]): ProgramSatiri[] | undefined => {
  const l = (p ?? []).map((x) => ({ saat: x.saat, olay: x.olay.trim() })).filter((x) => x.olay);
  return l.length ? l : undefined;
};
export const programKat = (a?: ProgramSatiri[], b?: ProgramSatiri[]): ProgramSatiri[] | undefined => {
  const l = programTemiz(a) ?? [];
  for (const x of programTemiz(b) ?? []) if (!l.some((y) => y.saat === x.saat && y.olay === x.olay)) l.push(x);
  return l.length ? l : undefined;
};

/* --- Next Day --- */

export const baslikGelismeleri = (d: Pick<Durum, "gelismeler">, pbId: string) => d.gelismeler.filter((g) => g.planBaslikId === pbId);
/** Başlığın kendi adına yazılan muhabirleri: gelişmeye bağlananlar o gelişmenin altında, burada tekrar etmez. */
export const bagsizMuhabirler = (gelismeler: Pick<Gelisme, "muhabirler">[], pb: Pick<PlanBasligi, "muhabirler">): PlanMuhabiri[] => {
  const bagli = new Set(gelismeler.flatMap((g) => gelismeMuhabirleri(g).map((m) => m.kisiId)));
  return pb.muhabirler.filter((m) => !bagli.has(m.kisiId));
};
/** Kutudaki muhabirler: başlığın kaydı, sonra yalnız gelişmede yazılı olanlar (eski kayıt). */
export const kutuMuhabirleri = (gelismeler: Pick<Gelisme, "muhabirler">[], pb: Pick<PlanBasligi, "muhabirler">): PlanMuhabiri[] => {
  const l = [...pb.muhabirler];
  for (const m of gelismeler.flatMap(gelismeMuhabirleri)) if (!l.some((x) => x.kisiId === m.kisiId)) l.push(m);
  return l;
};
/** Canlının bağlı olduğu gelişme; gelişme silindi ya da başka başlıktaysa bağ yok. */
export const canliGelismesi = (gelismeler: Pick<Gelisme, "id" | "planBaslikId">[], c: Pick<CanliYayin, "gelismeId" | "planBaslikId">) =>
  c.gelismeId && c.planBaslikId ? gelismeler.find((g) => g.id === c.gelismeId && g.planBaslikId === c.planBaslikId)?.id : undefined;

/* --- Weekly --- */

export const dosyaBos = (x: HaftaDosyasi) => !x.muhabirler.length && !x.muhabirTbc && !x.live && !x.teams?.length && !x.program?.length;
/** Dosyanın o günkü gelişme kalemleri: muhabir, ekip ve canlı bunlara bağlanır (paketin muhabiri kendi satırında). */
export const dosyaGelismeleri = (h: Pick<HaftalikPlan, "kalemler">, tarih: string, baslikId: string): HaftalikKalem[] =>
  h.kalemler.filter((k) => (k.tarih ?? "") === tarih && k.baslikId === baslikId && gundemde(k) && k.karar !== "ret" && !kalemPaketli(k));
export const dosyaBagsizMuhabirleri = (h: Pick<HaftalikPlan, "kalemler">, x: HaftaDosyasi): PlanMuhabiri[] => {
  const bagli = new Set(dosyaGelismeleri(h, x.tarih, x.baslikId).flatMap((k) => k.muhabirler));
  return x.muhabirler.filter((m) => !bagli.has(m.kisiId));
};
export const haftaCanliGelismesi = (h: Pick<HaftalikPlan, "kalemler">, c: HaftaCanli) =>
  c.gelismeKalemId && c.baslikId ? dosyaGelismeleri(h, c.tarih, c.baslikId).find((k) => k.id === c.gelismeKalemId)?.id : undefined;
/** Gelişmeye bağlı muhabirin saati dosyadaki kaydından (kalemde yalnız yeri var). */
export const kalemMuhabirSaati = (h: Pick<HaftalikPlan, "dosyaBilgileri">, k: Pick<HaftalikKalem, "tarih" | "baslikId">, kisiId: string) =>
  h.dosyaBilgileri?.find((x) => x.tarih === (k.tarih ?? "") && x.baslikId === k.baslikId)?.muhabirler.find((m) => m.kisiId === kisiId)?.saat;
