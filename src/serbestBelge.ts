import { gunMasaPaketleri } from "./haftaMasa";
import { dosyaMasasi } from "./masaDosyasi";
import { bagsizMuhabirler, canliGelismesi, dosyaBagsizMuhabirleri } from "./planBag";
import { ciktiGunu, metin } from "./dil";
import { bicimSatiri, kalemBicimEki, dosyaDuzeni, gundemde, haftaGunleri, kalemPaketli, kalemYapimTbc } from "./haftalik";
import { TBC, bicimEki, kisiAr, muhabirUnvani, paketMuhabirYeri, paketYeri, pkgGruplari, sehirAr } from "./etiketler";
import { ozelPlanda, yayinGunleri } from "./ozel";
import { vardiyaYaz } from "./tarih";
import { ciktiDili } from "./ornekDili";
import { etiketBagi, etiketDugumu, haftaEtiketBagi, muhabirSatiri } from "./serbestBag";
import { masaEtiketi } from "./masaEtiketi";
import { planBeklenenleri, planCanliSirasi } from "./beklenenSira";
import { gelismeMuhabirleri, baslikBul, kisiBul, type Durum, type Gorevlendirme, type HaftalikKalem, type HaftalikPlan, type NextDayPlan, type Paket, type SerbestBelge, type SerbestBlok } from "./veri";

/**
 * Next Day'in serbest belgesinin okuma kuralları (saf; yjs'e bağlı değil, ana pakete girer).
 * Belge Word gibi düzenlenir (ekranlar/nextday/SerbestPlan.tsx, TipTap); içeriği ProseMirror
 * belgesi, kayıtta Yjs durumu. Takip gereken iki şey çip düğümü (`planCip`): PKG ve muhabir
 * hareketi. Buradaki işlevler JSON belgesi kurar ve okur.
 */

/** Plan başına tek belge: iki tarayıcı ilk açılışta aynı anda kursa da aynı kaydı yazar. */
export const serbestBelgeKimligi = (planId: string) => `sb-${planId}`;

export const serbestBelgeBul = (d: Durum, planId: string): SerbestBelge | undefined =>
  (d.serbestBelgeler ?? []).find((b) => b.planId === planId);

/* ProseMirror JSON'u (TipTap getJSON biçimi). */
export interface PmDugum {
  type: string;
  attrs?: Record<string, unknown>;
  content?: PmDugum[];
  text?: string;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
}

/*
 * Bloğun nereden geldiği (kullanıcı: önceki plan metne aktarılır; Weekly'dekiler kendiliğinden gelir):
 * "onceki" dünün belgesinden, "haftalik" Weekly'den. Ekranda renkli şerit; yazılınca kalkar.
 */
export type BlokKaynagi = "onceki" | "haftalik";

export const CIP = "planCip";
/* "hcn": Weekly günün ya da dosyanın canlı ve nafizeleri ("tarih~dosya"), "hoz": günün özel yayınları (tarih). */
export type CipTuru = "pkg" | "hareket" | "kalem" | "canli" | "hcn" | "hoz" | "bkl";

/*
 * "YER / metin" satırında yer kalın (gelişmenin kuralı, BicimliMetin): serbest belgede kalınlık
 * gerçek biçim, metne aktarılırken kalın işaretiyle yazılır.
 */
const yerliMetin = (satir: string): PmDugum[] => {
  const m = /^(.{1,40}?) \/ (.*)$/s.exec(satir);
  if (!m) return satir ? [{ type: "text", text: satir }] : [];
  return [{ type: "text", text: `${m[1]} / `, marks: [{ type: "bold" }] }, ...(m[2] ? [{ type: "text", text: m[2] }] : [])];
};
export const paragraf = (metin: string, kaynak?: BlokKaynagi): PmDugum => {
  const content = yerliMetin(metin);
  return { type: "paragraph", attrs: { kaynak: kaynak ?? null }, ...(content.length && { content }) };
};
export const baslikDugumu = (ad: string, kaynak?: BlokKaynagi): PmDugum => ({ type: "heading", attrs: { level: 3, kaynak: kaynak ?? null }, content: [{ type: "text", text: ad }] });
export const cipDugumu = (tur: CipTuru, kayitId: string, kaynak?: BlokKaynagi): PmDugum => ({ type: CIP, attrs: { tur, kayitId, kaynak: kaynak ?? null } });
/*
 * PKG satırı açık metin (3. aşama; kullanıcı: paketlerin yeri yeşil zeminli kalsın ama dışarıya kapalı kutu
 * olmasın): "YER / Strap / muhabir", klasik belgenin ve çıktının satırı; düğümün `bag`'i "p:<paket>"
 * (serbestBag.ts). Sonda biçim kodu yok (kullanıcı: serbest klasikle birebir aynı; "PKG" fazlalıktı):
 * satırın PKG olduğu bağından ve rozetinden belli; elle yazılan satırdaki kod tanımada ayıklanır.
 */
export const paketSatirMetni = (d: Durum, p: Paket) => {
  // Muhabirsiz paket klasikteki gibi "غير محدد" (muhabirYeri), TBC işaretlisi "TBC" (dayanıklılık denemesi: serbestte yoktu).
  const m = paketMuhabirYeri(p, (id) => kisiAr(kisiBul(d, id)));
  return m ? `${paketYeri(p)} / ${p.baslik} / ${m}` : `${paketYeri(p)} / ${p.baslik}`;
};
export const paketDugumu = (d: Durum, p: Paket, kaynak?: BlokKaynagi): PmDugum => {
  const n = paragraf(paketSatirMetni(d, p), kaynak);
  return { ...turEkli(p.yapimTbc ? tbcKalin(n) : n, bicimEki(p.bicim)), attrs: { ...(n.attrs ?? {}), bag: `p:${p.id}` } };
};
/* Paketin TBC'si satırın sonunda kalın (klasikteki gibi). */
const tbcKalin = (n: PmDugum): PmDugum => {
  const son = n.content?.at(-1);
  if (!son?.text?.endsWith(TBC) || son.marks) return n;
  return { ...n, content: [...n.content!.slice(0, -1), { ...son, text: son.text.slice(0, -TBC.length) }, { type: "text", text: TBC, marks: [{ type: "bold" }] }] };
};
export const belgeJson = (content: PmDugum[]): PmDugum => ({ type: "doc", content: content.length ? content : [{ type: "paragraph" }] });

const gelismeSatiri = (g: { yer?: string; metin: string }) => (g.yer ? `${g.yer} / ${g.metin}` : g.metin);
/*
 * Gelişmenin belgedeki görünüşü klasik belgeninkiyle aynı (NextDayBelge → gelismeSatiri): başlığın
 * altında yeri boşsa öneren muhabirin şehri. Tohum da eşitleyici de bundan; yoksa eşitleyici yazıyı
 * kayıttan farklı görüp her açılışta yeniden yazardı. Kullanıcı satırı düzenlerse yer kayda girer.
 */
export const gelismeGorunumu = (d: Durum, g: { yer?: string; metin: string; planBaslikId?: string; onerenId?: string }) => ({
  yer: g.yer || (g.planBaslikId && g.onerenId ? sehirAr(kisiBul(d, g.onerenId)?.sehir) || undefined : undefined),
  metin: g.metin,
});
export const dugumMetni = (n: PmDugum): string => (n.text ?? "") + (n.content ?? []).map(dugumMetni).join("");

/*
 * Planın serbest belgesinin ilk içeriği planın kaydından, klasik belgeyle birebir aynı (kullanıcı: yeni
 * açılan planda serbestte fazlalık var, birebir aynısı olacak). Önce dünün belgesi kopyalanıyordu: klasiğin
 * düşürdüğü başlıklar, bağsız satırlar, dünün bölümleri yeni güne geçiyordu. Sıra çıktınınki: hareketler,
 * canlılar (مباشر), hazır raporlar, haber gelişmeleri (başlık: gelişmeler ve altındaki PKG'ler, muhabirler,
 * başlığın canlıları, PKG'ler), takipler; dosyasız paketler sonda. Dünden devreden kayıt soluk ("onceki"),
 * klasikteki gibi. Hareket, canlı ve hazır rapor kayıttan okunan çip (değişince belgede de değişir).
 * Döner: belge ve içine giren Weekly kalemleri (sonradan ikinci kez eklenmesinler).
 */
export const yapidanIcerik = (d: Durum, plan: NextDayPlan): { belge: PmDugum; haftalik: string[] } => {
  const n: PmDugum[] = [];
  const haftalik = new Set<string>();
  const dil = ciktiDili();
  const bolum = (anahtar: Parameters<typeof metin>[0]): PmDugum => ({ type: "heading", attrs: { level: 2, kaynak: null }, content: [{ type: "text", text: metin(anahtar, dil) }] });
  const paketler = d.paketler.filter((p) => p.planId === plan.id && p.durum !== "iptal" && !plan.hazirPaketler.includes(p.id));
  const kalemi = (x: { haftalikKalemId?: string }) => x.haftalikKalemId && haftalik.add(x.haftalikKalemId);
  const eski = (x: { onceki?: true }): BlokKaynagi | undefined => (x.onceki ? "onceki" : undefined);
  // Satırlar plana bağlı kurulur (serbestBag.ts: "b:", "g:", "m:", "p:"); eşitleyici sonra aynı kayda yazar.
  const bagli = (x: PmDugum, bag: string): PmDugum => ({ ...x, attrs: { ...(x.attrs ?? {}), bag } });
  const gelismeDugumu = (g: Parameters<typeof gelismeGorunumu>[1] & { id: string; onceki?: true }, bag: boolean) => {
    const x = paragraf(gelismeSatiri(gelismeGorunumu(d, g)), eski(g));
    return bag ? bagli(x, `g:${g.id}`) : x;
  };
  const canlilar = planCanliSirasi(plan, (d.canliYayinlar ?? []).filter((c) => c.planId === plan.id));

  if (plan.gorevlendirmeler.length) {
    n.push(bolum("muhabirHareketleri"));
    for (const id of plan.gorevlendirmeler) n.push(cipDugumu("hareket", id, plan.oncekiHareketler?.includes(id) ? "onceki" : undefined));
  }
  // Genel "مباشر": özel yayının başlıklı canlısı yayının başlığında (klasik belgenin kuralı).
  const genel = canlilar.filter((c) => !(c.ozelId && c.planBaslikId));
  if (genel.length) {
    n.push(bolum("ciktiCanli"));
    for (const c of genel) n.push(cipDugumu("canli", c.id, eski(c)));
  }
  if (plan.hazirPaketler.length) {
    n.push(bolum("ciktiHazir"));
    for (const id of plan.hazirPaketler) n.push(cipDugumu("pkg", id));
  }
  // Beklenen paketler (التقارير المتوقعة) klasikteki gibi hazırların altında; satırları başlıkların altındakilerin
  // kopyası olduğu için kayıttan çizilen tek blok (düzenleme başlığın altındaki satırda).
  if (planBeklenenleri(d, plan).length) {
    n.push(etiketDugumu({ bag: etiketBagi.beklenen, metin: metin("ciktiBeklenen", dil), kalin: false, seviye: 2 }));
    n.push(cipDugumu("bkl", plan.id));
  }
  if (plan.basliklar.length) n.push(bolum("ciktiOlaylar"));
  // Klasikteki gibi: PKG'ler kararına göre "PKG" ve "PKG PROPOSAL" etiketli gruplarda, slug satırın altında.
  const pkgGrubu = (pbId: string, gelismeId: string | undefined, liste: Paket[]) => {
    for (const [ad, grup] of pkgGruplari(liste)) {
      n.push(etiketDugumu({ bag: etiketBagi.pkg(pbId, gelismeId, ad), metin: ad, kalin: true }));
      for (const p of grup) {
        n.push(paketDugumu(d, p));
        if (p.slug) n.push(etiketDugumu({ bag: etiketBagi.slug(p.id), metin: p.slug, kalin: false }));
      }
    }
  };
  for (const pb of plan.basliklar) {
    const ad = baslikBul(d, pb.baslikId)?.ad ?? "";
    if (ad) n.push(bagli(baslikDugumu(ad), `b:${pb.id}`));
    const gelismeler = d.gelismeler.filter((x) => x.planId === plan.id && x.planBaslikId === pb.id);
    for (const g of gelismeler) {
      n.push(gelismeDugumu(g, !!ad));
      kalemi(g);
      // Gelişmeye bağlanan muhabir ve canlı onun altında (planBag.ts), klasik belgedeki gibi.
      const ml = ad ? gelismeMuhabirleri(g) : [];
      if (ml.length) n.push(etiketDugumu({ bag: etiketBagi.gelismeMuhabir(g.id), metin: muhabirUnvani(ml.map((m) => kisiBul(d, m.kisiId))), kalin: true }));
      for (const m of ml) n.push(muhabirSatiri(d, m.kisiId, m.yer, `m:${pb.id}:${m.kisiId}`, m.saat));
      const gCanli = canlilar.filter((x) => !x.ozelId && canliGelismesi([g], x) === g.id);
      if (gCanli.length) n.push(etiketDugumu({ bag: etiketBagi.gelismeCanli(g.id), metin: "LIVE", kalin: true }));
      for (const c of gCanli) n.push(cipDugumu("canli", c.id, eski(c)));
      // Gelişmeye bağlı PKG gelişmenin hemen altında (klasikteki gibi).
      pkgGrubu(pb.id, g.id, paketler.filter((x) => x.planBaslikId === pb.id && x.gelismeId === g.id));
    }
    // Başlığın muhabirleri kurumun yazımıyla "YER / ad" (yer yoksa kişinin şehri), etiketiyle.
    const bagsiz = bagsizMuhabirler(gelismeler, pb);
    if (ad && bagsiz.length) {
      n.push(etiketDugumu({ bag: etiketBagi.muhabir(pb.id), metin: metin(bagsiz.length > 1 ? "ciktiMuhabirler" : "ciktiMuhabir", dil), kalin: true }));
      for (const m of bagsiz) n.push(muhabirSatiri(d, m.kisiId, m.yer, `m:${pb.id}:${m.kisiId}`, m.saat, eski(m) as "onceki" | undefined));
    }
    const pbCanli = canlilar.filter((x) => x.planBaslikId === pb.id && !x.ozelId && !canliGelismesi(gelismeler, x));
    if (pbCanli.length) n.push(etiketDugumu({ bag: etiketBagi.canli(pb.id), metin: "LIVE", kalin: true }));
    for (const c of pbCanli) n.push(cipDugumu("canli", c.id, eski(c)));
    pkgGrubu(pb.id, undefined, paketler.filter((x) => x.planBaslikId === pb.id && !gelismeler.some((g) => g.id === x.gelismeId)));
  }
  // Başlıksız takipler kendi bölüm başlığının altında: son başlığın gelişmesi sanılmasın.
  const takipler = d.gelismeler.filter((x) => x.planId === plan.id && !x.planBaslikId);
  if (takipler.length) n.push(bolum("takipler"));
  for (const g of takipler) {
    n.push(gelismeDugumu(g, false));
    kalemi(g);
  }
  for (const p of paketler.filter((x) => !plan.basliklar.some((pb) => pb.id === x.planBaslikId))) n.push(paketDugumu(d, p));
  // Paketi aktarılmış kalem de belgede (paketin satırıyla).
  const paketIdleri = new Set(paketler.map((p) => p.id));
  for (const h of d.haftalik) for (const k of h.kalemler) if (k.aktarim?.planId === plan.id && paketIdleri.has(k.aktarim.paketId ?? "")) haftalik.add(k.id);
  return { belge: belgeJson(n), haftalik: [...haftalik] };
};

/* Birinci sürümün (metin parçası + çip) kaydı: bir kerelik JSON'a çevrilir. "# " satırı başlık. */
export const bloklardanIcerik = (bloklar: SerbestBlok[]): PmDugum =>
  belgeJson(
    bloklar.flatMap((b): PmDugum[] => {
      const kaynak = b.onceki ? ("onceki" as const) : undefined;
      if (b.tur === "pkg") return [cipDugumu("pkg", b.paketId, kaynak)];
      if (b.tur === "hareket") return [cipDugumu("hareket", b.hareketId, kaynak)];
      return b.metin ? b.metin.split("\n").map((s) => (s.startsWith("# ") ? baslikDugumu(s.slice(2), kaynak) : paragraf(s, kaynak))) : [];
    }),
  );

/*
 * Weekly'den bu plana aktarılmış ve belgede henüz olmayan kalemler (kullanıcı: Weekly'dekiler kendinden
 * gelsin, olmazsa olmaz). Aktarım plana gelişme ve paket yazıyor (eylemler.ts → haftaliktanAktar):
 * belgeye onların satırı ve çipi girer, Weekly işaretiyle; yeri aktarımın başlığının altı.
 */
export interface HaftalikEk {
  kalemId: string;
  baslikAdi?: string;
  dugumler: PmDugum[];
}
export const haftalikEkler = (d: Durum, plan: NextDayPlan, alinan: ReadonlySet<string>): HaftalikEk[] => {
  const ekler: HaftalikEk[] = [];
  for (const h of d.haftalik)
    for (const k of h.kalemler) {
      if (k.aktarim?.planId !== plan.id || alinan.has(k.id)) continue;
      const gelismeler = d.gelismeler.filter((g) => g.planId === plan.id && g.haftalikKalemId === k.id);
      const paket = k.aktarim.paketId ? d.paketler.find((p) => p.id === k.aktarim!.paketId && p.durum !== "iptal") : undefined;
      const dugumler = [...gelismeler.map((g) => paragraf(gelismeSatiri(g), "haftalik")), ...(paket ? [paketDugumu(d, paket, "haftalik")] : [])];
      if (!dugumler.length) continue;
      const pbId = gelismeler[0]?.planBaslikId ?? paket?.planBaslikId;
      const pb = plan.basliklar.find((x) => x.id === pbId);
      ekler.push({ kalemId: k.id, baslikAdi: pb ? baslikBul(d, pb.baslikId)?.ad : undefined, dugumler });
    }
  return ekler;
};

/* --- Weekly'nin serbest belgesi (haftalik/SerbestHafta.tsx) --- */

/*
 * Weekly kalemi açık metin satırları (4. aşama; kullanıcı: serbest yazım planın öbür öğeleriyle koordineli,
 * klasik belgeyle birebir). Klasik belgenin kalemi (belge/HaftalikBelge.tsx → Kalem) neyi hangi sırayla
 * yazıyorsa o: gelişme "YER - OLAY / metin 12G"; PKG "YER / Strap / muhabir"; kalemin muhabirleri "YER / ad";
 * biçim satırı "PKG + LIVE"; not. Her satır kalemin bir parçasına bağlı (serbestHaftaBag.ts): "kg:" gelişme,
 * "kp:" PKG, "km:<kalem>:<kişi>" muhabir, "kb:" biçim, "kn:" not. Kurumun alt başlıkları (masa, المراسل, PKG
 * PROPOSAL) türetilmiş satır ("e:"; serbestHaftaBag.ts → haftaEtiketleri), kayıttan.
 */
export const kalemGelismeMetni = (k: HaftalikKalem) => {
  const yo = [k.yer?.trim(), k.baslik?.trim()].filter(Boolean).join(" - ");
  return `${yo ? `${yo} / ` : ""}${k.metin.trim()}${k.saat ? ` ${vardiyaYaz(k.saat)}` : ""}`;
};
/* PKG satırının parçaları haftalik.ts'te (ekranlar da kullanıyor, serbest belge modülü yüklenmesin). */
export { kalemPaketParcalari } from "./haftalik";
import { kalemPaketParcalari } from "./haftalik";
export const kalemPaketYeri = (d: Durum, k: HaftalikKalem) => kalemPaketParcalari(d, k).yer;
export const kalemPaketMuhabiri = (d: Durum, k: HaftalikKalem) => kalemPaketParcalari(d, k).muhabir;
export const kalemPaketMetni = (d: Durum, k: HaftalikKalem) => {
  const x = kalemPaketParcalari(d, k);
  return `${x.yer} / ${x.strap}${x.muhabir ? ` / ${x.muhabir}` : ""}`;
};
/* Kalemin muhabir satırı "YER / ad" (kalemdeki yer, yoksa kişinin şehri); kişisiz bağ ("km:<kalem>:") TBC satırı. */
export const kalemMuhabirMetni = (d: Durum, k: HaftalikKalem, kisiId: string) =>
  kisiId ? `${k.muhabirYerleri?.[kisiId] || sehirAr(kisiBul(d, kisiId)?.sehir)} / ${kisiAr(kisiBul(d, kisiId))}` : TBC;
/* PKG değilse tür satırın sonunda kalın, klasikteki gibi; okurken ayıklanır (serbestBag.ts → kodlariAyikla). */
const turEkli = (n: PmDugum, ek: string): PmDugum => (ek ? { ...n, content: [...(n.content ?? []), { type: "text", text: ` ${ek}`, marks: [{ type: "bold" }] }] } : n);
const satirDugumu = (metin: string, bag: string, kaynak?: BlokKaynagi): PmDugum => {
  const n = paragraf(metin, kaynak);
  return { ...n, attrs: { ...(n.attrs ?? {}), bag } };
};
/*
 * Kalemin satırları; `parca` klasikteki gibi: "gelisme" paketli kalemin yalnız gelişme yüzü, "pkg" yalnız PKG
 * yüzü ve kararla ilgili olanlar (muhabir, biçim, not); verilmezse ikisi.
 */
export const kalemDugumleri = (d: Durum, k: HaftalikKalem, kaynak?: BlokKaynagi, parca?: "gelisme" | "pkg"): PmDugum[] => {
  const paketli = kalemPaketli(k);
  const asil = parca !== "gelisme" || !paketli;
  const n: PmDugum[] = [];
  // Klasikteki alt başlıklar türetilmiş satır ("e:"; serbestHaftaBag.ts → haftaEtiketleri): masa, PKG, muhabir unvanı.
  const masa = asil ? masaEtiketi(d, k.tur, k.oneriId) : undefined;
  if (masa) n.push(etiketDugumu({ bag: haftaEtiketBagi.masa(k.id), metin: masa, kalin: true }));
  if (parca !== "pkg" && (k.metin.trim() || k.baslik?.trim())) n.push(satirDugumu(kalemGelismeMetni(k), `kg:${k.id}`, kaynak));
  if (!parca && paketli) n.push(etiketDugumu({ bag: haftaEtiketBagi.pkg(k.id), metin: k.karar === "kabul" ? "PKG" : "PKG PROPOSAL", kalin: true }));
  if (parca !== "gelisme" && paketli) {
    const s = satirDugumu(kalemPaketMetni(d, k), `kp:${k.id}`, kaynak);
    n.push(turEkli(kalemYapimTbc(d, k) ? tbcKalin(s) : s, kalemBicimEki(k)));
  }
  if (asil) {
    const unvan = (metin: string) => n.push(etiketDugumu({ bag: haftaEtiketBagi.kalemMuhabir(k.id), metin, kalin: true }));
    if (!paketli && !k.muhabirler.length && k.muhabirTbc) {
      unvan(metin("ciktiMuhabir", ciktiDili()));
      n.push(satirDugumu(TBC, `km:${k.id}:`, kaynak));
    } else if (k.muhabirler.length > (paketli ? 1 : 0)) {
      unvan(muhabirUnvani(k.muhabirler.map((id) => kisiBul(d, id))));
      for (const id of k.muhabirler) n.push(satirDugumu(kalemMuhabirMetni(d, k, id), `km:${k.id}:${id}`, kaynak));
    }
    if (bicimSatiri(k)) n.push(satirDugumu(bicimSatiri(k), `kb:${k.id}`, kaynak));
    if (k.not?.trim()) n.push(satirDugumu(k.not.trim(), `kn:${k.id}`, kaynak));
  }
  return n;
};

/* Gün başlığı (h4, `gun` tarihi taşır): yeni kalem o güne girer. Kurumun Weekly çıktısındaki gün yazısı. */
export const gunDugumu = (gun: string, kaynak?: BlokKaynagi): PmDugum => ({ type: "heading", attrs: { level: 4, gun, kaynak: kaynak ?? null }, content: [{ type: "text", text: ciktiGunu(gun, ciktiDili()) }] });
const bolumDugumu = (ad: string): PmDugum => ({ type: "heading", attrs: { level: 2, textAlign: "center", kaynak: null }, content: [{ type: "text", text: ad }] });
/* Weekly'de belgeye giren kalemler: gündemde, günü haftanın içinde (günsüzler Stok'ta). */
export const belgelikKalem = (h: HaftalikPlan, k: HaftalikKalem) => gundemde(k) && !!k.tarih && haftaGunleri(h.baslangic).includes(k.tarih);
/* Günün dosyasız kalemlerinin bölümü (klasikte yeşil "متابعات"): ara başlık ama dosya değil (eşitleyici dosya açmaz). */
export const haftaTakipBasligi = () => metin("takipler", ciktiDili());
/* Dosyanın kendi muhabiri ("hm:"), klasikteki DosyaBilgisi satırı. */
const dosyaMuhabirDugumu = (d: Durum, tarih: string, dosya: string, kisiId: string, yer?: string, kaynak?: BlokKaynagi): PmDugum =>
  satirDugumu(`${yer?.trim() || sehirAr(kisiBul(d, kisiId)?.sehir)} / ${kisiAr(kisiBul(d, kisiId))}`, `hm:${tarih}~${dosya}:${kisiId}`, kaynak);

/*
 * Bir günün bir dosyası, klasikteki sırayla (belge/HaftalikBelge.tsx → DosyaBolumu): ara başlık, gelişmeler ve
 * altlarına bağlı PKG'ler, dosyanın canlı ve nafizeleri (çip), dosyanın muhabirleri (dosyanın kendi muhabiri
 * "hm:", PKG'lerin muhabiri o kalemin "km:" satırı; aynı kişi bir kez), TBC ve LIVE, bağsız PKG'ler.
 */
export const dosyaDugumleri = (d: Durum, h: HaftalikPlan, tarih: string, dosya: string, ks: HaftalikKalem[], kaynak?: BlokKaynagi): PmDugum[] => {
  const n: PmDugum[] = [{ ...baslikDugumu(baslikBul(d, dosya)?.ad ?? "", kaynak), attrs: { level: 3, kaynak: kaynak ?? null, bag: `d:${dosya}` } }];
  const { gruplar, bagsiz } = dosyaDuzeni(ks);
  for (const g of gruplar) {
    n.push(...kalemDugumleri(d, g.gelisme, kaynak, "gelisme"));
    // Bağlı PKG'ler de klasikteki gibi "PKG" / "PKG PROPOSAL" başlığıyla.
    for (const [ad, grup] of pkgGruplari(g.paketler.map((p) => ({ p, durum: p.karar === "kabul" ? "onaylandi" : "taslak" })))) {
      n.push(etiketDugumu({ bag: haftaEtiketBagi.gelismeGrubu(g.gelisme.id, ad), metin: ad, kalin: true }));
      for (const { p } of grup) n.push(...kalemDugumleri(d, p, kaynak, "pkg"));
    }
  }
  if ((h.nafizeler ?? []).some((x) => x.tarih === tarih && x.baslikId === dosya)) n.push(cipDugumu("hcn", `${tarih}~${dosya}`, kaynak));
  const bilgi = (h.dosyaBilgileri ?? []).find((x) => x.tarih === tarih && x.baslikId === dosya);
  const kendi = bilgi ? dosyaBagsizMuhabirleri(h, bilgi) : [];
  const m: PmDugum[] = [];
  for (const x of kendi) m.push(dosyaMuhabirDugumu(d, tarih, dosya, x.kisiId, x.yer, kaynak));
  const gorulen = new Set(kendi.map((x) => x.kisiId));
  for (const k of ks.filter((x) => gundemde(x) && x.karar !== "ret" && kalemPaketli(x)))
    for (const id of k.muhabirler)
      if (!gorulen.has(id)) {
        gorulen.add(id);
        m.push(satirDugumu(kalemMuhabirMetni(d, k, id), `km:${k.id}:${id}`, kaynak));
      }
  const unvanBagi = haftaEtiketBagi.dosyaMuhabir(tarih, dosya);
  if (m.length) n.push(etiketDugumu({ bag: unvanBagi, metin: muhabirUnvani([...gorulen].map((id) => kisiBul(d, id))), kalin: true }), ...m);
  if (!gorulen.size && bilgi?.muhabirTbc) n.push(etiketDugumu({ bag: unvanBagi, metin: metin("ciktiMuhabir", ciktiDili()), kalin: true }), satirDugumu(TBC, `ht:${tarih}~${dosya}`, kaynak));
  if (bilgi?.live) n.push(satirDugumu("LIVE", `hl:${tarih}~${dosya}`, kaynak));
  // Bağsız PKG'ler klasikteki gibi kararlarına göre "PKG" ve "PKG PROPOSAL" gruplarında.
  for (const [ad, grup] of pkgGruplari(bagsiz.map((k) => ({ k, durum: k.karar === "kabul" ? "onaylandi" : "taslak" })))) {
    n.push(etiketDugumu({ bag: haftaEtiketBagi.grup(tarih, dosya, ad), metin: ad, kalin: true }));
    for (const { k } of grup) n.push(...kalemDugumleri(d, k, kaynak, "pkg"));
  }
  return n;
};

/* O gün plandaki bir özel yayının yayın günü mü. */
/* Günün bloğu özel yayınları ve Ekonomi/Spor'un görevli paketlerini çizer (haftaMasa.ts). */
const ozelliGun = (d: Durum, h: HaftalikPlan, g: string) => gunMasaPaketleri(d, h, g).length > 0 || !!d.ozel?.some((o) => ozelPlanda(o) && yayinGunleri(o, d).includes(g));

/*
 * Weekly'nin ilk içeriği, klasik belgeyle birebir (kullanıcı): haftanın ana dosyaları (başlık ve durum özeti),
 * sonra gün gün gündem: gün başlığı, dosyalar (kalemin ilk görünüşüne göre; kalemsiz ama muhabiri, LIVE'ı ya da
 * nafizesi olan dosya da), günün özel yayınları (çip), "متابعات" altında dosyasız kalemler, günün dosyasız canlı
 * ve nafizeleri (çip). Muhabir hareketleri belgenin üstünde kilitli (kayıttan).
 */
export const haftaIcerigi = (d: Durum, h: HaftalikPlan): { belge: PmDugum; kalemler: string[] } => {
  const n: PmDugum[] = [];
  const c = (k: Parameters<typeof metin>[0]) => metin(k, ciktiDili());
  if (h.anaKonular.length) {
    n.push(bolumDugumu(c("haftaninAnaDosyalari")));
    for (const a of h.anaKonular) {
      n.push(baslikDugumu(a.baslik));
      for (const satir of (a.metin ?? "").split("\n").filter((x) => x.trim())) n.push(paragraf(satir));
    }
  }
  const kalemler = h.kalemler.filter((k) => belgelikKalem(h, k));
  n.push(bolumDugumu(c("gunlukGundem")));
  for (const g of haftaGunleri(h.baslangic)) {
    n.push(gunDugumu(g));
    const gunun = kalemler.filter((k) => k.tarih === g);
    const dosyalar = [...new Set([...gunun.map((x) => x.baslikId ?? ""), ...(h.dosyaBilgileri ?? []).filter((x) => x.tarih === g).map((x) => x.baslikId), ...(h.nafizeler ?? []).filter((x) => x.tarih === g && x.baslikId).map((x) => x.baslikId!)])].filter(Boolean).sort((a, b) => Number(!!dosyaMasasi(a)) - Number(!!dosyaMasasi(b)));
    for (const dosya of dosyalar) n.push(...dosyaDugumleri(d, h, g, dosya, gunun.filter((x) => x.baslikId === dosya)));
    if (ozelliGun(d, h, g)) n.push(cipDugumu("hoz", g));
    const dosyasiz = gunun.filter((x) => !x.baslikId);
    if (dosyasiz.length) {
      n.push(baslikDugumu(haftaTakipBasligi()));
      for (const k of dosyasiz) n.push(...kalemDugumleri(d, k));
    }
    if ((h.canlilar ?? []).some((x) => x.tarih === g) || (h.nafizeler ?? []).some((x) => x.tarih === g && !x.baslikId)) n.push(cipDugumu("hcn", `${g}~`));
  }
  return { belge: belgeJson(n), kalemler: kalemler.map((k) => k.id) };
};

/*
 * Belgeye kendiliğinden girecek kalemler (kullanıcı: Weekly'deki sistem de aynı; öneriden "Gündeme ekle",
 * Aylık, başka görünümde eklenen kalem belgede kaybolmasın): belgede olmayan, alınmamış kalem, gününün ve
 * dosyasının altına.
 */
export const haftaKalemEkleri = (d: Durum, h: HaftalikPlan, alinan: ReadonlySet<string>) =>
  h.kalemler
    .filter((k) => belgelikKalem(h, k) && !alinan.has(k.id))
    .map((k) => ({ kalemId: k.id, gun: k.tarih!, dosyaAdi: k.baslikId ? baslikBul(d, k.baslikId)?.ad : undefined }));

/*
 * Belge açıldıktan sonra plana eklenen özel yayının günü (kullanıcı: gün gün planlanan paketler haftalıkta olmalı):
 * blok yalnız belge kurulurken konuyordu, sonradan planlanan yayın Serbest'te hiç çıkmıyordu.
 */
export const haftaOzelEkleri = (d: Durum, h: HaftalikPlan, alinan: ReadonlySet<string>) => haftaGunleri(h.baslangic).filter((g) => !alinan.has(`hoz:${g}`) && ozelliGun(d, h, g));

/* Belgede olmayan kalemler (silinmiş ya da alınmamış): listede "Belgeye ekle". */
export const haftaBelgedeOlmayanlar = (h: HaftalikPlan, cipler: { tur: CipTuru; kayitId: string }[]) =>
  h.kalemler.filter((k) => belgelikKalem(h, k) && !cipler.some((c) => c.tur === "kalem" && c.kayitId === k.id));

/* Belgedeki çipler (JSON'dan): belgede olmayanları ve temiz kopyayı okumak için. */
/* PKG satırı (bag "p:") da paketin, Weekly satırı ("kg:", "kp:") kalemin belgedeki yeri sayılır. */
export const belgeCipleri = (belge: PmDugum | undefined): { tur: CipTuru; kayitId: string }[] =>
  (belge?.content ?? []).flatMap((n) => {
    if (n.type === CIP) return [{ tur: n.attrs?.tur as CipTuru, kayitId: String(n.attrs?.kayitId ?? "") }];
    const bag = String(n.attrs?.bag ?? "");
    if (bag.startsWith("p:")) return [{ tur: "pkg" as CipTuru, kayitId: bag.slice(2) }];
    // Weekly kaleminin gelişme ya da PKG satırı: kalem belgede.
    if (/^k[gpbn]:/.test(bag)) return [{ tur: "kalem" as CipTuru, kayitId: bag.slice(3) }];
    if (bag.startsWith("km:")) return [{ tur: "kalem" as CipTuru, kayitId: bag.slice(3).split(":")[0] }];
    return [];
  });

/* Hareketin ekibi: aynı ekipId'li kayıtlar (ekipsiz kayıtta yalnız kendisi). */
export const ekipKayitlari = (d: Durum, hareketId: string): Gorevlendirme[] => {
  const g = d.gorevlendirmeler.find((x) => x.id === hareketId);
  if (!g) return [];
  return g.ekipId ? d.gorevlendirmeler.filter((x) => x.ekipId === g.ekipId) : [g];
};

/*
 * Planın belgeye girmemiş kayıtları (aynı plan başka görünümde de dolduruluyor): başka görünümde eklenen
 * ya da belgeden silinen PKG ve hareket kaybolmasın, belgenin altında listede dursun. Çipi silmek kaydı
 * silmez, iptal etmez (kullanıcı). Ekipli harekette ekibin bir kaydı belgedeyse hepsi belgede.
 */
export const belgedeOlmayanlar = (d: Durum, plan: NextDayPlan, cipler: { tur: CipTuru; kayitId: string }[]): { paketler: Paket[]; hareketler: Gorevlendirme[] } => {
  const paketler = d.paketler.filter((p) => p.planId === plan.id && p.durum !== "iptal" && !plan.hazirPaketler.includes(p.id) && !cipler.some((c) => c.tur === "pkg" && c.kayitId === p.id));
  const belgedeki = new Set(cipler.filter((c) => c.tur === "hareket").flatMap((c) => [c.kayitId, ...ekipKayitlari(d, c.kayitId).map((g) => g.id)]));
  const hareketler = plan.gorevlendirmeler
    .map((id) => d.gorevlendirmeler.find((g) => g.id === id))
    .filter((g) => g !== undefined)
    .filter((g) => !belgedeki.has(g.id))
    .filter((g, i, l) => !g.ekipId || l.findIndex((x) => x.ekipId === g.ekipId) === i);
  return { paketler, hareketler };
};

/* --- Aynı anda yazanlar (varlık kaydı) --- */

/** Varlık bu kadar süre yenilenmezse yazan ayrılmış sayılır (yenileme 15 sn'de bir). */
export const VARLIK_OMRU = 45_000;
/* Sekme başına: aynı kişi iki sekmede açınca iki imleç (kayıtları birbirini ezmesin). */
export const serbestVarlikKimligi = (planId: string, kisiId: string, istemci: number) => `sv-${planId}-${kisiId}-${istemci}`;
/* Yazanın rengi kimliğinden: herkeste aynı kişi aynı renk. */
const RENKLER = ["#d9480f", "#2b8a3e", "#5f3dc4", "#c2255c", "#1971c2", "#e67700", "#0c8599", "#862e9c"];
export const yazanRengi = (kisiId: string) => RENKLER[[...kisiId].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % RENKLER.length];
export const tazeVarliklar = (d: Durum, planId: string, simdi: number) =>
  (d.serbestVarliklar ?? []).filter((x) => x.planId === planId && simdi - Date.parse(x.zaman) < VARLIK_OMRU);
