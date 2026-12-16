import { ciktiGunu, metin } from "./dil";
import { dosyaDuzeni, gelismeKalemi, gundemde, haftaGunleri, kalemPaketli } from "./haftalik";
import { BICIM_KODU, TBC, kisiAr, paketMuhabirAdi, paketYeri, sehirAr } from "./etiketler";
import { ciktiDili } from "./ornekDili";
import { muhabirSatiri } from "./serbestBag";
import { baslikBul, kisiBul, type Durum, type Gorevlendirme, type HaftalikKalem, type HaftalikPlan, type NextDayPlan, type Paket, type SerbestBelge, type SerbestBlok } from "./veri";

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
export type CipTuru = "pkg" | "hareket" | "kalem" | "canli";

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
  const m = paketMuhabirAdi(p, (id) => kisiAr(kisiBul(d, id))) || (p.muhabirTbc ? TBC : "");
  return `${paketYeri(p)} / ${p.baslik}${m ? ` / ${m}` : ""}`;
};
export const paketDugumu = (d: Durum, p: Paket, kaynak?: BlokKaynagi): PmDugum => {
  const n = paragraf(paketSatirMetni(d, p), kaynak);
  return { ...n, attrs: { ...(n.attrs ?? {}), bag: `p:${p.id}` } };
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
  const canlilar = (d.canliYayinlar ?? []).filter((c) => c.planId === plan.id).sort((a, b) => (a.tarih + a.saatGmt).localeCompare(b.tarih + b.saatGmt));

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
  if (plan.basliklar.length) n.push(bolum("ciktiOlaylar"));
  for (const pb of plan.basliklar) {
    const ad = baslikBul(d, pb.baslikId)?.ad ?? "";
    if (ad) n.push(bagli(baslikDugumu(ad), `b:${pb.id}`));
    const gelismeler = d.gelismeler.filter((x) => x.planId === plan.id && x.planBaslikId === pb.id);
    for (const g of gelismeler) {
      n.push(gelismeDugumu(g, !!ad));
      kalemi(g);
      // Gelişmeye bağlı PKG gelişmenin hemen altında (klasikteki gibi).
      for (const p of paketler.filter((x) => x.planBaslikId === pb.id && x.gelismeId === g.id)) n.push(paketDugumu(d, p));
    }
    // Başlığın muhabirleri kurumun yazımıyla "YER / ad" (yer yoksa kişinin şehri).
    if (ad) for (const m of pb.muhabirler) n.push(muhabirSatiri(d, m.kisiId, m.yer, `m:${pb.id}:${m.kisiId}`, m.saat, eski(m) as "onceki" | undefined));
    for (const c of canlilar.filter((x) => x.planBaslikId === pb.id)) n.push(cipDugumu("canli", c.id, eski(c)));
    for (const p of paketler.filter((x) => x.planBaslikId === pb.id && !gelismeler.some((g) => g.id === x.gelismeId))) n.push(paketDugumu(d, p));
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
 * Weekly kalemi açık metin satırları (4. aşama; kullanıcı: serbest yazım planın öbür öğeleriyle koordineli):
 * kalem gelişme ve PKG'yi birlikte taşıyabiliyor, satır hangi parçayı taşıdığını bağında söyler ("kg:"
 * gelişme, "kp:" PKG; serbestHaftaBag.ts). Gelişme "YER / metin" (paketsiz kalemin biçimi sonda), PKG
 * kurumun Weekly satırı "YER / Strap / muhabirler PKG + LIVE" (Strap'siz paket istenen TBC).
 */
const kalemKodlari = (k: HaftalikKalem) => k.bicimler.map((x) => (x === "pkg" ? "PKG" : (BICIM_KODU[x] ?? ""))).filter(Boolean).join(" + ");
export const kalemGelismeMetni = (k: HaftalikKalem) => {
  const govde = k.metin.trim() || k.baslik?.trim() || "";
  const kod = kalemPaketli(k) ? "" : kalemKodlari(k);
  return `${k.yer ? `${k.yer} / ` : ""}${govde}${kod ? ` ${kod}` : ""}`;
};
export const kalemPaketYeri = (d: Durum, k: HaftalikKalem) => k.yer || (k.muhabirler[0] ? sehirAr(kisiBul(d, k.muhabirler[0])?.sehir) : "");
export const kalemPaketMuhabiri = (d: Durum, k: HaftalikKalem) => k.muhabirler.map((id) => kisiAr(kisiBul(d, id))).filter(Boolean).join("، ") || (k.muhabirTbc ? TBC : "");
export const kalemPaketMetni = (d: Durum, k: HaftalikKalem) => {
  const yer = kalemPaketYeri(d, k);
  const m = kalemPaketMuhabiri(d, k);
  return `${yer ? `${yer} / ` : ""}${k.paketBasligi?.trim() || TBC}${m ? ` / ${m}` : ""} ${kalemKodlari(k) || "PKG"}`;
};
const satirDugumu = (metin: string, bag: string, kaynak?: BlokKaynagi): PmDugum => {
  const n = paragraf(metin, kaynak);
  return { ...n, attrs: { ...(n.attrs ?? {}), bag } };
};
/* Kalemin satırları: gelişmesi (varsa) ve PKG'si (varsa); birleşik kalem iki satır. */
export const kalemDugumleri = (d: Durum, k: HaftalikKalem, kaynak?: BlokKaynagi): PmDugum[] => [
  ...(gelismeKalemi(k) && (k.metin.trim() || k.baslik?.trim()) ? [satirDugumu(kalemGelismeMetni(k), `kg:${k.id}`, kaynak)] : []),
  ...(kalemPaketli(k) ? [satirDugumu(kalemPaketMetni(d, k), `kp:${k.id}`, kaynak)] : []),
];

/* Gün başlığı (h4, `gun` tarihi taşır): yeni kalem o güne girer. Kurumun Weekly çıktısındaki gün yazısı. */
export const gunDugumu = (gun: string, kaynak?: BlokKaynagi): PmDugum => ({ type: "heading", attrs: { level: 4, gun, kaynak: kaynak ?? null }, content: [{ type: "text", text: ciktiGunu(gun, ciktiDili()) }] });
const bolumDugumu = (ad: string): PmDugum => ({ type: "heading", attrs: { level: 2, textAlign: "center", kaynak: null }, content: [{ type: "text", text: ad }] });
/* Weekly'de belgeye giren kalemler: gündemde, günü haftanın içinde (günsüzler Stok'ta). */
export const belgelikKalem = (h: HaftalikPlan, k: HaftalikKalem) => gundemde(k) && !!k.tarih && haftaGunleri(h.baslangic).includes(k.tarih);

/*
 * Weekly'nin ilk içeriği, kurumun Weekly çıktısının sırasıyla (kullanıcı: alışılagelmiş metnimiz):
 * haftanın ana dosyaları (başlık ve durum özeti), sonra gün gün gündem: gün başlığı, dosyasız kalemler,
 * dosya dosya (ara başlık) kalem çipleri. Muhabir hareketleri belgenin üstünde kilitli (kayıttan).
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
    // 4. aşamada (serbestHaftaBag.ts) kalemler açık metin satırı olacak (kalemDugumleri); ekran bağlanana kadar çip.
    for (const k of gunun.filter((x) => !x.baslikId)) n.push(cipDugumu("kalem", k.id));
    for (const dosya of [...new Set(gunun.map((x) => x.baslikId).filter((x): x is string => !!x))]) {
      n.push(baslikDugumu(baslikBul(d, dosya)?.ad ?? ""));
      // Weekly'nin dosya düzeniyle: gelişme, altına bağlı PKG'ler, sonra bağsız PKG'ler.
      const ks = gunun.filter((x) => x.baslikId === dosya);
      const { gruplar, bagsiz } = dosyaDuzeni(ks);
      const sirali = [...new Set([...gruplar.flatMap((x) => [x.gelisme, ...x.paketler]), ...bagsiz, ...ks])];
      for (const k of sirali) n.push(cipDugumu("kalem", k.id));
    }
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
    if (bag.startsWith("kg:") || bag.startsWith("kp:")) return [{ tur: "kalem" as CipTuru, kayitId: bag.slice(3) }];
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
