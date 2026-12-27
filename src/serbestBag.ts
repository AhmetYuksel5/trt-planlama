import { bagsizMuhabirler, canliGelismesi } from "./planBag";
import { BICIM_KODU, kisiAr, muhabirUnvani, pkgGruplari, sehirAdi, sehirAr, sehirListesi } from "./etiketler";
import { metin } from "./dil";
import { ciktiDili } from "./ornekDili";
import { arSade } from "./planAktar";
import { vardiyaYaz } from "./tarih";
import { paragraf, type PmDugum } from "./serbestBelge";
import { planBeklenenleri } from "./beklenenSira";
import { gelismeMuhabirleri, kisiBul, type Durum, type Gelisme, type NextDayPlan, type Paket } from "./veri";

/**
 * Serbest belgenin satırları ile plan kaydı arasındaki bağ (2. aşama; kullanıcı: serbest yazım planın öbür
 * öğeleriyle koordineli olsun). Satırın düğümünde `bag` özniteliği bağlandığı kaydı taşır:
 *   "b:<planBaşlığı>"           başlık satırı
 *   "g:<gelişme>"               gelişme satırı ("YER / metin")
 *   "m:<planBaşlığı>:<kişi,…>"  muhabir satırı ("YER / ad")
 *   "p:<paket>"                 PKG satırı ("YER / Strap / muhabir PKG"; 3. aşama)
 * Bağı satıra düğme koyar (kullanıcı: serbest düzen çok yere bağlanmaya çalışıyor, stabil değil; bağları elle
 * yapalım): nextday/SerbestKayit.ts ve PKG'nin ✓'si (SerbestPaket.ts); ilk içerik kayıttan bağlı kurulur
 * (serbestBelge.ts → yapidanIcerik). Bağlı satır kayıttan geri yazılmaz, kayda kendiliğinden yazmaz. Bu dosya
 * saf: bağın biçimi, satır yazıları ve kurumun türetilmiş etiketleri.
 */

export type Bag = { tur: "b"; pbId: string } | { tur: "g"; id: string } | { tur: "m"; pbId: string; kisiler: string[] } | { tur: "p"; id: string };
export const bagOku = (s: unknown): Bag | null => {
  if (typeof s !== "string") return null;
  const [tur, a, b] = s.split(":");
  if (tur === "b" && a) return { tur, pbId: a };
  if (tur === "g" && a) return { tur, id: a };
  if (tur === "m" && a && b) return { tur, pbId: a, kisiler: b.split(",").filter(Boolean) };
  if (tur === "p" && a) return { tur, id: a };
  return null;
};
export const bagYaz = (b: Bag) => (b.tur === "b" ? `b:${b.pbId}` : b.tur === "g" ? `g:${b.id}` : b.tur === "p" ? `p:${b.id}` : `m:${b.pbId}:${[...b.kisiler].sort().join(",")}`);

export interface BagBlogu {
  tur: "paragraph" | "heading" | "diger";
  seviye?: number;
  metin: string;
  bag?: string | null;
  kaynak?: string | null;
  /** İçinde bir yazanın imleci var (bizimki ya da öbürünün). */
  imlecli?: boolean;
  /** Çip düğümü (eski PKG çipi metin satırına çevrilir). */
  cip?: { tur: string; id: string };
  /** Weekly'nin gün başlığının tarihi (h4). */
  gun?: string;
}

export type Islem =
  | { tur: "baslik"; pbId: string; baslikId: string; ad: string }
  | { tur: "gelismeEkle"; id: string; pbId?: string; yer?: string; metin: string; eski?: Gelisme }
  | { tur: "gelismeGuncelle"; id: string; pbId?: string; yer?: string; metin: string }
  | { tur: "gelismeSil"; id: string }
  | { tur: "muhabirEkle"; pbId: string; kisiId: string; yer?: string }
  | { tur: "muhabirCikar"; pbId: string; kisiId: string }
  | { tur: "muhabirYer"; pbId: string; kisiId: string; yer?: string }
  /** Değerlendirmedeki paketin satırdan gelen alanları (undefined alan temizlenir). */
  | { tur: "paketGuncelle"; id: string; alanlar: Partial<Pick<Paket, "baslik" | "yer" | "sehir" | "muhabirId" | "muhabirAdi" | "muhabirTbc" | "planBaslikId" | "gelismeId">> };

export interface Esitleme {
  islemler: Islem[];
  /** Bağı değişen bloklar (sıra → yeni bağ; null kaldırır). */
  baglar: Map<number, string | null>;
  /** Kayıt başka yerde değişti: bloğun yeni içeriği. */
  yazilar: Map<number, PmDugum>;
  /** Bloğun kendisi değişir (eski PKG çipi → PKG satırı). */
  degistir: Map<number, PmDugum>;
  /** Kaydı başka yerde silinen satırlar. */
  silinecek: number[];
  /** Belgede olmayan kayıt: `once` sıradaki bloğun önüne (blok sayısı = sona). */
  eklenecek: { once: number; dugum: PmDugum }[];
  /** Yeni "son eşitlenen" değerler. */
  son: Map<string, string>;
  /** Yazıdan silinen kayıtlar (geri al satırı döndürürse aynı kimlikle geri gelir). */
  silinen: Map<string, Gelisme | { pbId: string; kisiler: string[] }>;
}

/* "YER / metin": ilk eğik çizgiden (yer kısa); çizgisizse yalnız metin. */
export const yerAyir = (s: string): { yer?: string; metin: string } => {
  const i = s.indexOf("/");
  if (i < 0) return { metin: s.trim() };
  const yer = s.slice(0, i).trim();
  return yer.length > 0 && yer.length <= 40 ? { yer, metin: s.slice(i + 1).trim() } : { metin: s.trim() };
};
const gelismeSatiri = (g: { yer?: string; metin: string }) => (g.yer ? `${g.yer} / ${g.metin}` : g.metin);


/*
 * PKG satırının okunuşu: sondaki biçim kodu ("PKG", "Feature"…) ayıklanır; "YER / Strap / muhabir".
 * Biçim satırdan değişmez (formdan); yalnız yer, strap ve muhabir.
 */
const KODLAR = [...new Set(Object.values(BICIM_KODU))].sort((a, b) => b.length - a.length);
/* Sondaki biçim kodları ("PKG", Weekly'de "PKG + LIVE"): hepsi ayıklanır. */
export const kodlariAyikla = (s: string) => {
  let x = s.trim();
  for (let tekrar = true; tekrar; ) {
    tekrar = false;
    if (x.endsWith("+")) {
      x = x.slice(0, -1).trim();
      tekrar = true;
      continue;
    }
    for (const k of KODLAR) {
      if (x.toLowerCase() === k.toLowerCase()) return "";
      if (x.toLowerCase().endsWith(` ${k.toLowerCase()}`)) {
        x = x.slice(0, -k.length).trim();
        tekrar = true;
        break;
      }
    }
  }
  return x;
};
/* "ad TBC": paketin yapılması kesin değil (yapimTbc); tek başına "TBC" muhabirin belli olmadığı. */
export const paketYazisi = (s: string): { yer?: string; strap: string; muhabir: string; yapimTbc?: true } => {
  const x = kodlariAyikla(s);
  if (!x) return { strap: "", muhabir: "" };
  const p = x.split("/").map((y) => y.trim());
  if (p.length < 2) return { strap: p[0], muhabir: "" };
  const m = p.slice(2).join(" / ");
  const tbc = /^(.*\S)\s+TBC$/i.exec(m);
  return { yer: p[0] || undefined, strap: p[1], muhabir: tbc ? tbc[1] : m, ...(tbc && { yapimTbc: true as const }) };
};
/* Değerlendirmede: satırdan düzenlenir. Sonrası (onay, üretim) paketin kendi yerinden; satırda kayıt kazanır. */
export const paketAcik = (p: Paket) => p.durum === "taslak" || p.durum === "degerlendiriliyor";
/* Satırdaki yer bir şehirse şehri, değilse elle yer (formdaki "Diğer"). */
export const sehirKodu = (d: Durum, ad: string) => sehirListesi(d).find((c) => [sehirAdi(c, "ar", d), sehirAdi(c, "tr", d), sehirAdi(c, "en", d)].some((x) => x && arSade(x) === arSade(ad)));

/* Muhabir satırı kurumun yazımıyla: "YER / ad"; yer yoksa kişinin şehri. */
const gorunenYer = (d: Durum, kisiId: string, yer?: string) => yer?.trim() || sehirAr(kisiBul(d, kisiId)?.sehir);
/* Saat (GMT, "06G") klasik belgedeki gibi adın arkasında; tanıma onu ayıklar (serbestTanima.ts → saatsiz). */
export const muhabirSatiri = (d: Durum, kisiId: string, yer?: string, bag?: string, saat?: string, kaynak?: "onceki"): PmDugum => {
  const y = gorunenYer(d, kisiId, yer);
  const ad = `${kisiAr(kisiBul(d, kisiId))}${saat ? ` ${vardiyaYaz(saat)}` : ""}`;
  return bagli(paragraf(y ? `${y} / ${ad}` : ad, kaynak), bag);
};
export const gelismeDugumu = (g: { yer?: string; metin: string }, bag?: string, kaynak?: "onceki" | "haftalik"): PmDugum => bagli(paragraf(gelismeSatiri(g), kaynak), bag);
const bagli = (n: PmDugum, bag?: string): PmDugum => (bag ? { ...n, attrs: { ...(n.attrs ?? {}), bag } } : n);

/*
 * Türetilmiş satırlar ("e:"; kullanıcı: serbest belge klasikle birebir): kurumun alt başlık etiketleri
 * (المراسلون / المراسل, LIVE, PKG / PKG PROPOSAL) ve PKG'nin slug'ı. Kayıttan yazılır, kayıt kazanır:
 * yazı değişse de kayda bir şey yazmaz; grubu boşalan etiket gider, yeni grup etiketini alır. Her etiketin
 * çapası grubunun belgedeki ilk satırı (slug'da paketin satırı, ardına).
 */
export interface Etiket {
  bag: string;
  metin: string;
  kalin: boolean;
  /** Çapa satırlarının anahtarı (bağ, çipte "c:<tür>:<kayıt>"). */
  capa: (anahtar: string) => boolean;
  sonra?: boolean;
  /** Çapa bu plan başlığının bölümünde aranır (aynı canlı genel "مباشر"da da var). */
  pbId?: string;
  /** Çapa yalnız bu bağlı satırdan sonra aranır (aynı kişinin satırı hem kalemde hem dosyada). */
  sonrasinda?: string;
  /** Bölüm başlığı (h2) olarak. */
  seviye?: number;
}
export const etiketBagi = {
  muhabir: (pbId: string) => `e:m:${pbId}`,
  canli: (pbId: string) => `e:l:${pbId}`,
  pkg: (pbId: string, gelismeId: string | undefined, ad: string) => `e:pg:${pbId}:${gelismeId ?? "-"}:${ad === "PKG" ? "k" : "o"}`,
  slug: (paketId: string) => `e:sl:${paketId}`,
  gelismeMuhabir: (gelismeId: string) => `e:gm:${gelismeId}`,
  gelismeCanli: (gelismeId: string) => `e:gl:${gelismeId}`,
  beklenen: "e:bh",
};
/* Weekly'nin türetilmiş satırları (klasikteki alt başlıklar): masa, PKG / PKG PROPOSAL, kalemin ve dosyanın muhabir unvanı. */
export const haftaEtiketBagi = {
  masa: (kalemId: string) => `e:hs:${kalemId}`,
  pkg: (kalemId: string) => `e:hp:${kalemId}`,
  grup: (tarih: string, dosya: string, ad: string) => `e:hg:${tarih}~${dosya}:${ad === "PKG" ? "k" : "o"}`,
  gelismeGrubu: (kalemId: string, ad: string) => `e:hj:${kalemId}:${ad === "PKG" ? "k" : "o"}`,
  kalemMuhabir: (kalemId: string) => `e:hk:${kalemId}`,
  dosyaMuhabir: (tarih: string, dosya: string) => `e:hd:${tarih}~${dosya}`,
};
export const etiketDugumu = (x: Pick<Etiket, "bag" | "metin" | "kalin" | "seviye">): PmDugum => ({
  type: x.seviye ? "heading" : "paragraph",
  attrs: { kaynak: null, bag: x.bag, ...(x.seviye && { level: x.seviye }) },
  content: [{ type: "text", text: x.metin, ...(x.kalin && { marks: [{ type: "bold" }] }) }],
});
/* Planın belgede olacak türetilmiş satırları, klasikteki sırayla; `muhabirSayisi` bu turun işlemleriyle güncel sayı. */
export const planEtiketleri = (d: Durum, plan: NextDayPlan, muhabirSayisi?: (pbId: string) => number): Etiket[] => {
  const dil = ciktiDili();
  const paketler = d.paketler.filter((p) => p.planId === plan.id && p.durum !== "iptal" && !plan.hazirPaketler.includes(p.id));
  const canlilar = (d.canliYayinlar ?? []).filter((c) => c.planId === plan.id && !c.ozelId);
  const l: Etiket[] = [];
  // Beklenen paketlerin bölüm başlığı, bloğunun ("bkl" çipi) üstünde.
  if (planBeklenenleri(d, plan).length) l.push({ bag: etiketBagi.beklenen, metin: metin("ciktiBeklenen", dil), kalin: false, seviye: 2, capa: (k) => k === `c:bkl:${plan.id}` });
  const gruplar = (pbId: string, gelismeId: string | undefined, liste: Paket[]) => {
    for (const [ad, grup] of pkgGruplari(liste)) {
      const ids = new Set(grup.map((p) => `p:${p.id}`));
      l.push({ bag: etiketBagi.pkg(pbId, gelismeId, ad), metin: ad, kalin: true, pbId, capa: (k) => ids.has(k) });
      for (const p of grup) if (p.slug) l.push({ bag: etiketBagi.slug(p.id), metin: p.slug, kalin: false, pbId, capa: (k) => k === `p:${p.id}`, sonra: true });
    }
  };
  for (const pb of plan.basliklar) {
    const gelismeler = d.gelismeler.filter((g) => g.planId === plan.id && g.planBaslikId === pb.id);
    for (const g of gelismeler) {
      // Gelişmeye bağlı muhabir ve canlının etiketi, gelişmenin satırından sonra aranır (aynı kişi iki gelişmede olabilir).
      const ml = gelismeMuhabirleri(g);
      const mk = new Set(ml.map((m) => `m:${pb.id}:${m.kisiId}`));
      if (ml.length) l.push({ bag: etiketBagi.gelismeMuhabir(g.id), metin: muhabirUnvani(ml.map((m) => kisiBul(d, m.kisiId))), kalin: true, pbId: pb.id, capa: (k) => mk.has(k), sonrasinda: `g:${g.id}` });
      const gc = new Set(canlilar.filter((x) => canliGelismesi([g], x) === g.id).map((x) => `c:canli:${x.id}`));
      if (gc.size) l.push({ bag: etiketBagi.gelismeCanli(g.id), metin: "LIVE", kalin: true, pbId: pb.id, capa: (k) => gc.has(k), sonrasinda: `g:${g.id}` });
      gruplar(pb.id, g.id, paketler.filter((p) => p.planBaslikId === pb.id && p.gelismeId === g.id));
    }
    // Gelişmeye bağlananların satırı gelişmenin altında, başlığın etiketi yalnız bağsızların üstünde.
    const bagsiz = bagsizMuhabirler(gelismeler, pb);
    const bagliSatir = new Set(gelismeler.flatMap((g) => gelismeMuhabirleri(g).map((m) => `m:${pb.id}:${m.kisiId}`)));
    const n = bagsiz.length && muhabirSayisi ? Math.max(1, muhabirSayisi(pb.id) - (pb.muhabirler.length - bagsiz.length)) : bagsiz.length;
    if (n) l.push({ bag: etiketBagi.muhabir(pb.id), metin: metin(n > 1 ? "ciktiMuhabirler" : "ciktiMuhabir", dil), kalin: true, pbId: pb.id, capa: (k) => k.startsWith(`m:${pb.id}:`) && !bagliSatir.has(k) });
    const c = new Set(canlilar.filter((x) => x.planBaslikId === pb.id && !canliGelismesi(gelismeler, x)).map((x) => `c:canli:${x.id}`));
    if (c.size) l.push({ bag: etiketBagi.canli(pb.id), metin: "LIVE", kalin: true, pbId: pb.id, capa: (k) => c.has(k) });
    gruplar(pb.id, undefined, paketler.filter((p) => p.planBaslikId === pb.id && !gelismeler.some((g) => g.id === p.gelismeId)));
  }
  return l;
};

