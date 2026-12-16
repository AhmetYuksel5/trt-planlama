import { BICIM_KODU, TBC, kisiAr, muhabirYeri, paketMuhabirAdi, paketYeri, pkgGruplari, sehirAdi, sehirAr, sehirListesi } from "./etiketler";
import { metin } from "./dil";
import { ciktiDili } from "./ornekDili";
import { arSade } from "./planAktar";
import { vardiyaYaz } from "./tarih";
import { cipDugumu, gelismeGorunumu, paketDugumu, paketSatirMetni, paragraf, type PmDugum } from "./serbestBelge";
import { planBeklenenleri } from "./beklenenSira";
import type { SatirTanimi } from "./serbestTanima";
import { baslikBul, kisiBul, type Durum, type Gelisme, type NextDayPlan, type Paket } from "./veri";

/**
 * Serbest belgenin satırları ile plan kaydı arasındaki bağ (2. aşama; kullanıcı: serbest yazım planın öbür
 * öğeleriyle koordineli olsun). Satırın düğümünde `bag` özniteliği bağlandığı kaydı taşır:
 *   "b:<planBaşlığı>"           başlık satırı
 *   "g:<gelişme>"               gelişme satırı ("YER / metin")
 *   "m:<planBaşlığı>:<kişi,…>"  muhabir satırı ("YER / ad")
 *   "p:<paket>"                 PKG satırı ("YER / Strap / muhabir PKG"; 3. aşama)
 * Bu dosya saf: belgenin bloklarından ve kayıttan yapılacakları çıkarır (kayda işlemler, satırlara bağ,
 * kayıttan değişen satırın yeni yazısı, eklenecek ya da silinecek satırlar). Uygulayan
 * nextday/SerbestPlan.tsx (tek eşitleyici), kayda yazan eylemler.ts → serbestPlanEsitle.
 *
 * Hangi taraf kazanır: son eşitlenen değer (`son`) her bağ için tutulur. Satır ondan ayrıldıysa yazı
 * değişmiştir, kayda yazılır; kayıt ayrıldıysa başka yerde değişmiştir, satır yeniden yazılır. İlk
 * okumada (son yok) kayıt kazanır: kayıt ortak gerçek, belge kapalıyken değişmiş olabilir.
 *
 * Kayıt açmayan durumlar (kullanıcıyı şaşırtmasın): içinde imleç olan satır (yazılıyor; yarım başlık
 * havuza girmesin), dünden ya da Weekly'den gelip dokunulmamış satır, belge açıldığında zaten olan ve
 * hiçbir kayda uymayan satır (eski belge), başlığı olmayan satır (bölüm başlığı altındaki takip, canlı
 * gibi; bunlar bu aşamada bağlanmıyor).
 */

export type Bag = { tur: "b"; pbId: string } | { tur: "g"; id: string } | { tur: "m"; pbId: string; kisiler: string[] } | { tur: "p"; id: string };
const BAG_TURU = { b: "baslik", g: "gelisme", m: "muhabir", p: "pkg" } as const;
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
const gDeger = (g: { yer?: string; metin: string }) => `${arSade(g.yer ?? "")}|${arSade(g.metin)}`;
const mDeger = (kisiler: string[], yer?: string) => `${[...kisiler].sort().join(",")}|${arSade(yer ?? "")}`;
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
export const paketYazisi = (s: string): { yer?: string; strap: string; muhabir: string } => {
  const x = kodlariAyikla(s);
  if (!x) return { strap: "", muhabir: "" };
  const p = x.split("/").map((y) => y.trim());
  return p.length > 1 ? { yer: p[0] || undefined, strap: p[1], muhabir: p.slice(2).join(" / ") } : { strap: p[0], muhabir: "" };
};
const pYaziDegeri = (s: string) => {
  const y = paketYazisi(s);
  return `${arSade(y.yer ?? "")}|${arSade(y.strap)}|${arSade(y.muhabir)}`;
};
/* Satırdaki muhabir kısmı, klasikteki gibi: atanmamışsa "غير محدد", TBC işaretliyse TBC (paketSatirMetni ile aynı). */
const paketMuhabiri = (d: Durum, p: Paket) => muhabirYeri([paketMuhabirAdi(p, (id) => kisiAr(kisiBul(d, id)))], p.muhabirTbc);
const atanmadiMi = (s: string) => arSade(s) === arSade(metin("atanmadi", ciktiDili()));
const pKayitDegeri = (d: Durum, p: Paket) => `${arSade(paketYeri(p))}|${arSade(p.baslik)}|${arSade(paketMuhabiri(d, p))}`;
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
  beklenen: "e:bh",
};
/* Weekly'nin türetilmiş satırları (klasikteki alt başlıklar): masa, PKG / PKG PROPOSAL, kalemin ve dosyanın muhabir unvanı. */
export const haftaEtiketBagi = {
  masa: (kalemId: string) => `e:hs:${kalemId}`,
  pkg: (kalemId: string) => `e:hp:${kalemId}`,
  grup: (tarih: string, dosya: string, ad: string) => `e:hg:${tarih}~${dosya}:${ad === "PKG" ? "k" : "o"}`,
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
    for (const g of gelismeler) gruplar(pb.id, g.id, paketler.filter((p) => p.planBaslikId === pb.id && p.gelismeId === g.id));
    const n = muhabirSayisi ? muhabirSayisi(pb.id) : pb.muhabirler.length;
    if (n) l.push({ bag: etiketBagi.muhabir(pb.id), metin: metin(n > 1 ? "ciktiMuhabirler" : "ciktiMuhabir", dil), kalin: true, pbId: pb.id, capa: (k) => k.startsWith(`m:${pb.id}:`) });
    const c = new Set(canlilar.filter((x) => x.planBaslikId === pb.id).map((x) => `c:canli:${x.id}`));
    if (c.size) l.push({ bag: etiketBagi.canli(pb.id), metin: "LIVE", kalin: true, pbId: pb.id, capa: (k) => c.has(k) });
    gruplar(pb.id, undefined, paketler.filter((p) => p.planBaslikId === pb.id && !gelismeler.some((g) => g.id === p.gelismeId)));
  }
  return l;
};

export const esitle = (o: {
  bloklar: BagBlogu[];
  tanimlar: SatirTanimi[];
  d: Durum;
  plan: NextDayPlan;
  son: ReadonlyMap<string, string>;
  silinen: ReadonlyMap<string, Gelisme | { pbId: string; kisiler: string[] }>;
  /** Belge açıldığında olan satırların metni: dokunulmamış eski satır kayıt açmaz. */
  ilkMetinler: ReadonlySet<string>;
  kimlik: (on: string) => string;
}): Esitleme => {
  const { bloklar, tanimlar, d, plan } = o;
  const e: Esitleme = { islemler: [], baglar: new Map(), yazilar: new Map(), degistir: new Map(), silinecek: [], eklenecek: [], son: new Map(o.son), silinen: new Map(o.silinen) };
  const gelismeler = new Map(d.gelismeler.filter((g) => g.planId === plan.id).map((g) => [g.id, g]));
  const paketler = new Map(d.paketler.filter((p) => p.planId === plan.id).map((p) => [p.id, p]));
  // Plan başlıkları bu turda eklenenlerle; muhabir listeleri bu turun işlemleriyle güncel tutulur.
  const pbler = new Map(plan.basliklar.map((pb) => [pb.id, { baslikId: pb.baslikId, muhabirler: new Map(pb.muhabirler.map((m) => [m.kisiId, m.yer])) }]));
  const pbAdi = (pbId: string) => arSade(baslikBul(d, pbler.get(pbId)?.baslikId ?? "")?.ad ?? yeniBasliklar.get(pbId) ?? "");
  const yeniBasliklar = new Map<string, string>();
  const saati = (pbId: string, kisiId: string) => plan.basliklar.find((x) => x.id === pbId)?.muhabirler.find((m) => m.kisiId === kisiId)?.saat;
  const havuzda = new Map<string, string>();
  for (const b of d.basliklar) if (!havuzda.has(arSade(b.ad))) havuzda.set(arSade(b.ad), b.id);

  // Bağın sahibi: aynı bağ iki satırda (kopyala-yapıştır, satır bölme) ise son eşitlenen değeri taşıyan, yoksa ilk dolu satır.
  const blokDegeri = (b: BagBlogu, bag: Bag | null, t: SatirTanimi) =>
    bag?.tur === "g" ? gDeger(yerAyir(b.metin)) : bag?.tur === "m" ? mDeger(t.kisiIdleri ?? [], t.yer) : bag?.tur === "p" ? pYaziDegeri(b.metin) : arSade(b.metin);
  const sahip = new Map<string, number>();
  bloklar.forEach((b, i) => {
    const bag = bagOku(b.bag);
    if (!bag) return;
    const k = bagYaz(bag);
    const onceki = sahip.get(k);
    if (onceki === undefined) return void sahip.set(k, i);
    const uyar = (j: number) => blokDegeri(bloklar[j], bag, tanimlar[j]) === o.son.get(k);
    if (!uyar(onceki) && (uyar(i) || (!bloklar[onceki].metin.trim() && b.metin.trim()))) sahip.set(k, i);
  });
  const gecerli = (bag: Bag | null): boolean =>
    !!bag && (bag.tur === "g" ? gelismeler.has(bag.id) : bag.tur === "p" ? !!paketler.get(bag.id) && paketler.get(bag.id)!.durum !== "iptal" : pbler.has(bag.pbId));

  const bagliGelisme = new Set<string>();
  const bagliMuhabir = new Map<string, Set<string>>();
  const muhabirBagla = (pbId: string, kisiler: string[]) => {
    const s = bagliMuhabir.get(pbId) ?? new Set<string>();
    for (const k of kisiler) s.add(k);
    bagliMuhabir.set(pbId, s);
  };
  const bolumBasi = new Map<string, number>();
  const bagla = (i: number, bag: Bag | null, eski: string | null | undefined) => {
    const yeni = bag ? bagYaz(bag) : null;
    if ((eski ?? null) !== yeni) e.baglar.set(i, yeni);
  };
  const muhabirEkle = (pbId: string, kisiId: string, yer?: string) => {
    e.islemler.push({ tur: "muhabirEkle", pbId, kisiId, ...(yer && { yer }) });
    pbler.get(pbId)?.muhabirler.set(kisiId, yer);
  };
  const muhabirCikar = (pbId: string, kisiId: string) => {
    if (!pbler.get(pbId)?.muhabirler.has(kisiId)) return;
    e.islemler.push({ tur: "muhabirCikar", pbId, kisiId });
    pbler.get(pbId)?.muhabirler.delete(kisiId);
  };

  // Bağlı kayıtlar önce: belgede sonra gelen bağlı satırın kaydı öndeki bağsız satıra eşlenmesin.
  bloklar.forEach((b, i) => {
    const x = bagOku(b.bag);
    if (!x || sahip.get(bagYaz(x)) !== i || !gecerli(x)) return;
    if (x.tur === "g") bagliGelisme.add(x.id);
    if (x.tur === "m") muhabirBagla(x.pbId, x.kisiler);
  });

  let ctx: string | undefined;
  bloklar.forEach((b, i) => {
    // Türetilmiş satır kayda bir şey yazmaz; aşağıda kayıttan yazılır.
    if (typeof b.bag === "string" && b.bag.startsWith("e:")) return;
    const t = tanimlar[i] ?? { tur: null };
    const ham = bagOku(b.bag);
    const anahtar = ham ? bagYaz(ham) : "";
    const sahibi = !!ham && sahip.get(anahtar) === i;
    // Elle başka tür seçildiyse bağ düşer (kayıt aşağıda, bağı belgede kalmadığı için silinir).
    const elleBaska = !!ham && t.elle && t.tur !== BAG_TURU[ham.tur];
    const bag = sahibi && !elleBaska && gecerli(ham) ? ham : null;
    // Yazıdan silinen kaydın bağı satırda kalır: geri al yazıyı döndürünce kayıt aynı kimlikle geri gelir.
    const geriGelebilir = !!ham && !elleBaska && o.silinen.has(anahtar);
    // İptal edilen (plandan kaldırılan, reddedilen) paketin satırı gider; kayıt "Belgede olmayanlar"a da düşmez.
    if (ham?.tur === "p" && sahibi && paketler.get(ham.id)?.durum === "iptal") {
      e.silinecek.push(i);
      e.son.delete(anahtar);
      return;
    }
    // Kaydı başka yerde silinen (klasikte "Sil") ya da başka plana geçen gelişmenin, paketin satırı gider; yalnız bağ
    // düşüyordu, yazı belgede kalıyordu (kullanıcı). Daha önce eşitlenmiş olmalı: yeni açılan paketin kaydı öbür
    // tarayıcıya satırından sonra gelebilir, o zaman satır da bağı da beklesin.
    if (ham && sahibi && !elleBaska && !geriGelebilir && (ham.tur === "g" || ham.tur === "p") && !gecerli(ham)) {
      if (o.son.has(anahtar)) {
        e.silinecek.push(i);
        e.son.delete(anahtar);
      }
      return;
    }
    if (ham && !bag && !geriGelebilir) bagla(i, null, b.bag);
    // Eski PKG çipi açık metin satırına (kullanıcı: kilitli kutu olmasın).
    if (b.cip?.tur === "pkg") {
      const p = paketler.get(b.cip.id);
      if (p && p.durum !== "iptal") {
        const n = paketDugumu(d, p, (b.kaynak as "onceki" | "haftalik" | null) ?? undefined);
        e.degistir.set(i, n);
        e.son.set(`p:${p.id}`, pKayitDegeri(d, p));
      }
      return;
    }
    if (b.tur === "diger") return;
    if (b.tur === "heading" && b.seviye !== 3) {
      ctx = undefined;
      return;
    }
    // Bağlı (ya da geri gelebilecek) satırın türü bağından: "عمان / kısa metin" gelişmesi PKG sanılmasın.
    const bagTuru = bag ?? (geriGelebilir ? ham : null);
    const tur = bagTuru ? BAG_TURU[bagTuru.tur] : t.tur;
    const metin = b.metin.trim();

    if (tur === "baslik") {
      ctx = undefined;
      if (!metin) return void (bag && bagla(i, null, b.bag));
      if (bag?.tur === "b" && pbAdi(bag.pbId) === arSade(metin)) {
        ctx = bag.pbId;
        return void bolumBasi.set(ctx, i);
      }
      if (b.imlecli) {
        ctx = bag?.tur === "b" ? bag.pbId : undefined;
        if (ctx) bolumBasi.set(ctx, i);
        return;
      }
      const ad = arSade(metin);
      const pb = [...pbler.keys()].find((id) => pbAdi(id) === ad);
      if (pb) {
        ctx = pb;
        bolumBasi.set(pb, i);
        return bagla(i, { tur: "b", pbId: pb }, b.bag);
      }
      // Dünden, Weekly'den ya da belge açıldığında olan başlık plana kendiliğinden eklenmez.
      if (b.kaynak || o.ilkMetinler.has(metin)) return;
      const baslikId = havuzda.get(ad) ?? o.kimlik("b");
      const pbId = o.kimlik("pb");
      e.islemler.push({ tur: "baslik", pbId, baslikId, ad: metin });
      pbler.set(pbId, { baslikId, muhabirler: new Map() });
      yeniBasliklar.set(pbId, metin);
      havuzda.set(ad, baslikId);
      ctx = pbId;
      bolumBasi.set(pbId, i);
      return bagla(i, { tur: "b", pbId }, b.bag);
    }

    if (tur === "gelisme") {
      const yazi = yerAyir(b.metin);
      const deger = gDeger(yazi);
      if (bag?.tur === "g") {
        const k = bagYaz(bag);
        const rec = gelismeler.get(bag.id)!;
        bagliGelisme.add(rec.id);
        if (b.imlecli) return;
        const son = o.son.get(k);
        if (!yazi.metin) {
          // Satırın yazısı silindi: gelişme de (kullanıcı: satır silinince gelişme silinsin).
          e.islemler.push({ tur: "gelismeSil", id: rec.id });
          e.silinen.set(k, rec);
          e.son.delete(k);
          return;
        }
        const kayit = gDeger(gelismeGorunumu(d, rec));
        // Başka başlığın altına taşınan satır gelişmeyi o başlığa taşır (takipteki gelişme başlığa çekilmez).
        const yeniPb = rec.planBaslikId && ctx && ctx !== rec.planBaslikId ? ctx : rec.planBaslikId;
        if (son === undefined) {
          if (deger !== kayit) e.yazilar.set(i, gelismeDugumu(gelismeGorunumu(d, rec), k));
          e.son.set(k, kayit);
        } else if (deger !== son) {
          e.islemler.push({ tur: "gelismeGuncelle", id: rec.id, pbId: yeniPb, ...(yazi.yer && { yer: yazi.yer }), metin: yazi.metin });
          e.son.set(k, deger);
        } else if (kayit !== son) {
          e.yazilar.set(i, gelismeDugumu(gelismeGorunumu(d, rec), k));
          e.son.set(k, kayit);
        } else if (yeniPb !== rec.planBaslikId) e.islemler.push({ tur: "gelismeGuncelle", id: rec.id, pbId: yeniPb, ...(rec.yer && { yer: rec.yer }), metin: rec.metin });
        return;
      }
      if (!ctx || !yazi.metin || b.imlecli) return;
      // Geri al ile dönen satır: yazıdan silinen gelişme aynı kimlikle geri gelir.
      if (ham?.tur === "g" && !gelismeler.has(ham.id)) {
        const eski = o.silinen.get(bagYaz(ham));
        if (eski && "id" in eski) {
          e.islemler.push({ tur: "gelismeEkle", id: eski.id, pbId: ctx, ...(yazi.yer && { yer: yazi.yer }), metin: yazi.metin, eski });
          e.silinen.delete(bagYaz(ham));
          e.son.set(bagYaz(ham), deger);
          bagliGelisme.add(eski.id);
          return bagla(i, ham, b.bag);
        }
      }
      const uyan = [...gelismeler.values()].find((g) => !bagliGelisme.has(g.id) && g.planBaslikId === ctx && arSade(g.metin) === arSade(yazi.metin));
      if (uyan) {
        bagliGelisme.add(uyan.id);
        const k = `g:${uyan.id}`;
        e.son.set(k, gDeger(gelismeGorunumu(d, uyan)));
        return bagla(i, { tur: "g", id: uyan.id }, b.bag);
      }
      if (b.kaynak || o.ilkMetinler.has(metin)) return;
      // Aynı metinli gelişme zaten var (kopyala-yapıştır): ikinci kayıt açılmaz, satır düz metin kalır; kopya
      // değiştirilince yeni gelişme olur, aslının satırı silinince kopya onun yerine geçer (kullanıcı: kopyala
      // yapıştır çift kayıt açıyordu; dayanıklılık denemesi).
      const ayni = arSade(yazi.metin);
      if ([...gelismeler.values()].some((g) => arSade(g.metin) === ayni) || e.islemler.some((x) => x.tur === "gelismeEkle" && arSade(x.metin) === ayni)) return;
      const id = o.kimlik("g");
      e.islemler.push({ tur: "gelismeEkle", id, pbId: ctx, ...(yazi.yer && { yer: yazi.yer }), metin: yazi.metin });
      bagliGelisme.add(id);
      e.son.set(`g:${id}`, deger);
      return bagla(i, { tur: "g", id }, b.bag);
    }

    if (tur === "pkg" && bag?.tur === "p") {
      const k = bagYaz(bag);
      const rec = paketler.get(bag.id)!;
      if (b.imlecli) return;
      // Yazısı silinen (kesilen) PKG satırı bağını bırakır: paket kalır, "Belgede olmayanlar"a düşer; yapıştırılan
      // yere bağ çekirdekte taşınır (Weekly'deki gibi).
      if (!b.metin.trim()) {
        e.son.delete(k);
        return bagla(i, null, b.bag);
      }
      const deger = pYaziDegeri(b.metin);
      const kayit = pKayitDegeri(d, rec);
      const son = o.son.get(k);
      const yeniden = () => {
        e.yazilar.set(i, paketDugumu(d, rec));
        e.son.set(k, kayit);
      };
      // İlk bağlamada (✓, eski çip, eski belge) satır kurumun yazımına gelir: sonda biçim kodu ("PKG"), çıktı ondan.
      if (son === undefined) return arSade(b.metin) !== arSade(paketSatirMetni(d, rec)) ? yeniden() : void e.son.set(k, kayit);
      if (deger !== son) {
        // İlerlemiş paket satırdan değişmez (görevlendirme, üretim başladı): kayıt kazanır.
        if (!paketAcik(rec)) return yeniden();
        const y = paketYazisi(b.metin);
        if (!y.strap) return yeniden();
        const alanlar: Extract<Islem, { tur: "paketGuncelle" }>["alanlar"] = {};
        if (arSade(y.strap) !== arSade(rec.baslik)) alanlar.baslik = y.strap;
        if (y.yer && arSade(y.yer) !== arSade(paketYeri(rec))) {
          const c = sehirKodu(d, y.yer);
          if (c) Object.assign(alanlar, { sehir: c, yer: undefined });
          else alanlar.yer = y.yer;
        }
        if (arSade(y.muhabir) !== arSade(paketMuhabiri(d, rec))) {
          // Tanınan ad muhabir olur; boş satır ataması kaldırır; TBC işareti; kayıtta olmayan ad elle yazılan ad
          // (paketMuhabirElle gibi; satırda noktalı altı çizgili, yazan görür).
          const bos = { muhabirId: undefined, muhabirAdi: undefined, muhabirTbc: undefined };
          if (!y.muhabir || atanmadiMi(y.muhabir)) Object.assign(alanlar, bos);
          else if (arSade(y.muhabir) === arSade(TBC)) Object.assign(alanlar, { ...bos, muhabirTbc: true });
          else if (t.kisiIdleri?.length) Object.assign(alanlar, { ...bos, muhabirId: t.kisiIdleri[0] });
          else Object.assign(alanlar, { ...bos, muhabirAdi: y.muhabir });
        }
        if (ctx && ctx !== rec.planBaslikId) Object.assign(alanlar, { planBaslikId: ctx, gelismeId: undefined });
        if (Object.keys(alanlar).length) e.islemler.push({ tur: "paketGuncelle", id: rec.id, alanlar });
        e.son.set(k, deger);
        return;
      }
      if (kayit !== son) return yeniden();
      return;
    }

    if (tur === "muhabir") {
      const kisiler = [...new Set(t.kisiIdleri ?? [])];
      const yer = t.yer;
      if (bag?.tur === "m") {
        const k = bagYaz(bag);
        const pbM = pbler.get(bag.pbId)!.muhabirler;
        if (b.imlecli) return muhabirBagla(bag.pbId, bag.kisiler);
        const deger = mDeger(kisiler, yer);
        const son = o.son.get(k);
        const hedef = ctx ?? bag.pbId;
        if (!kisiler.length) {
          for (const x of bag.kisiler) muhabirCikar(bag.pbId, x);
          e.silinen.set(k, { pbId: bag.pbId, kisiler: bag.kisiler });
          e.son.delete(k);
          return bagla(i, null, b.bag);
        }
        if (son === undefined || deger === son) {
          // Yazı aynı: kişileri başka yerde çıkarıldıysa satır da gider; yeri değiştiyse satır yeniden yazılır.
          const kalan = bag.kisiler.filter((x) => pbM.has(x));
          if (!kalan.length) {
            e.silinecek.push(i);
            e.son.delete(k);
            return;
          }
          muhabirBagla(bag.pbId, kalan);
          const kayitYeri = pbM.get(kalan[0]);
          if (kalan.length === 1 && bag.kisiler.length === 1 && arSade(kayitYeri ?? "") !== arSade(yer ?? "") && kayitYeri) {
            e.yazilar.set(i, muhabirSatiri(d, kalan[0], kayitYeri, k, saati(bag.pbId, kalan[0])));
            e.son.set(k, mDeger(kalan, kayitYeri));
          } else e.son.set(k, son ?? deger);
          return;
        }
        // Yazı değişti: çıkan kişiler başlıktan çıkar, girenler eklenir; başka başlığa taşındıysa oraya.
        for (const x of bag.kisiler) if (!kisiler.includes(x) || hedef !== bag.pbId) muhabirCikar(bag.pbId, x);
        for (const x of kisiler) {
          const m = pbler.get(hedef)!.muhabirler;
          if (!m.has(x)) muhabirEkle(hedef, x, yer);
          else if (yer && arSade(m.get(x) ?? "") !== arSade(yer)) {
            e.islemler.push({ tur: "muhabirYer", pbId: hedef, kisiId: x, yer });
            m.set(x, yer);
          }
        }
        const yeni: Bag = { tur: "m", pbId: hedef, kisiler };
        e.son.delete(k);
        e.son.set(bagYaz(yeni), deger);
        muhabirBagla(hedef, kisiler);
        return bagla(i, yeni, b.bag);
      }
      if (!ctx || !kisiler.length || b.imlecli) return;
      const m = pbler.get(ctx)!.muhabirler;
      const eski = ham?.tur === "m" ? o.silinen.get(bagYaz(ham)) : undefined;
      const tumuVar = kisiler.every((x) => m.has(x));
      if (!tumuVar && (b.kaynak || o.ilkMetinler.has(metin)) && !eski) return;
      for (const x of kisiler) if (!m.has(x)) muhabirEkle(ctx, x, yer);
      if (eski) e.silinen.delete(bagYaz(ham!));
      const yeni: Bag = { tur: "m", pbId: ctx, kisiler };
      e.son.set(bagYaz(yeni), mDeger(kisiler, tumuVar ? (m.get(kisiler[0]) ?? yer) : yer));
      muhabirBagla(ctx, kisiler);
      return bagla(i, yeni, b.bag);
    }
  });

  // Belgeden kalkan bağlı satırlar: kayıt başkası tarafından değiştirilmediyse silinir.
  const belgedekiler = new Set<string>();
  bloklar.forEach((b, i) => {
    const yeni = e.baglar.has(i) ? e.baglar.get(i) : b.bag;
    const x = bagOku(yeni);
    if (x) belgedekiler.add(bagYaz(x));
  });
  for (const [k, deger] of o.son) {
    if (belgedekiler.has(k) || !e.son.has(k)) continue;
    const bag = bagOku(k);
    e.son.delete(k);
    if (bag?.tur === "g") {
      const rec = gelismeler.get(bag.id);
      if (rec && gDeger(gelismeGorunumu(d, rec)) === deger) {
        e.islemler.push({ tur: "gelismeSil", id: rec.id });
        e.silinen.set(k, rec);
      }
    } else if (bag?.tur === "m" && pbler.has(bag.pbId)) {
      for (const x of bag.kisiler) muhabirCikar(bag.pbId, x);
      e.silinen.set(k, { pbId: bag.pbId, kisiler: bag.kisiler });
    }
  }

  // Belgede olmayan kayıt (klasikte eklendi): başlığı belgedeyse bölümünün sonuna; gelişme muhabirlerden önce.
  const bolumSonu = (bas: number) => {
    let j = bas + 1;
    while (j < bloklar.length && !(bloklar[j].tur === "heading")) j++;
    return j;
  };
  const sonGelisme = (bas: number) => {
    let son = bas + 1;
    for (let j = bas + 1; j < bolumSonu(bas); j++) if (tanimlar[j]?.tur === "gelisme" || bagOku(bloklar[j].bag)?.tur === "g") son = j + 1;
    return son;
  };
  for (const [pbId, bas] of bolumBasi) {
    const yeniG = [...gelismeler.values()].filter((g) => g.planBaslikId === pbId && !bagliGelisme.has(g.id) && !g.haftalikKalemId);
    const gYeri = sonGelisme(bas);
    for (const g of yeniG) {
      const k = `g:${g.id}`;
      if (e.silinen.has(k)) continue;
      e.eklenecek.push({ once: gYeri, dugum: gelismeDugumu(gelismeGorunumu(d, g), k) });
      e.son.set(k, gDeger(gelismeGorunumu(d, g)));
    }
    const bagli = bagliMuhabir.get(pbId) ?? new Set<string>();
    // Klasikteki sıra: muhabirler gelişmelerden sonra, LIVE ve başlığın kendi PKG'lerinden önce.
    const mYeri = (() => {
      const son = bolumSonu(bas);
      let sonM = -1;
      for (let j = bas + 1; j < son; j++) if (String(bloklar[j].bag ?? "").startsWith(`m:${pbId}:`)) sonM = j;
      if (sonM >= 0) return sonM + 1;
      for (let j = bas + 1; j < son; j++) {
        const k = String(bloklar[j].bag ?? "");
        if (k === etiketBagi.canli(pbId) || k.startsWith(`e:pg:${pbId}:-:`) || bloklar[j].cip?.tur === "canli") return j;
      }
      return son;
    })();
    for (const [kisiId, yer] of pbler.get(pbId)?.muhabirler ?? []) {
      if (bagli.has(kisiId) || e.islemler.some((x) => x.tur === "muhabirCikar" && x.pbId === pbId && x.kisiId === kisiId)) continue;
      const bag: Bag = { tur: "m", pbId, kisiler: [kisiId] };
      e.eklenecek.push({ once: mYeri, dugum: muhabirSatiri(d, kisiId, yer, bagYaz(bag), saati(pbId, kisiId)) });
      e.son.set(bagYaz(bag), mDeger([kisiId], gorunenYer(d, kisiId, yer)));
    }
  }

  // Beklenen paketlerin bloğu: kayıtta beklenen varsa belgede (eski belgeye de), yoksa çıkar. Yeri الأحداث الإخبارية'nın üstü.
  const bklAnahtari = `c:bkl:${plan.id}`;
  const bklYerleri = bloklar.flatMap((b, i) => (b.cip && `c:${b.cip.tur}:${b.cip.id}` === bklAnahtari ? [i] : []));
  if (planBeklenenleri(d, plan).length) {
    e.silinecek.push(...bklYerleri.slice(1));
    if (!bklYerleri.length) {
      const olaylar = arSade(metin("ciktiOlaylar", ciktiDili()));
      let yer = bloklar.findIndex((b) => b.tur === "heading" && b.seviye === 2 && arSade(b.metin) === olaylar);
      if (yer < 0) yer = bloklar.findIndex((b) => bagOku(b.bag)?.tur === "b");
      e.eklenecek.push({ once: yer < 0 ? bloklar.length : yer, dugum: cipDugumu("bkl", plan.id) });
    }
  } else e.silinecek.push(...bklYerleri);

  const bolumu: (string | undefined)[] = [];
  let bu: string | undefined;
  bloklar.forEach((b, i) => {
    if (b.tur === "heading" && !String(b.bag ?? "").startsWith("e:")) {
      const x = bagOku(e.baglar.has(i) ? e.baglar.get(i) : b.bag);
      bu = x?.tur === "b" ? x.pbId : undefined;
    }
    bolumu.push(bu);
  });
  // Etiketler bu turun paket işlemleri uygulanmış kayıttan (bir tur eski grubun etiketi girmesin).
  const guncel = (p: Paket) => {
    const l = e.islemler.flatMap((x) => (x.tur === "paketGuncelle" && x.id === p.id ? [x.alanlar] : []));
    return l.length ? Object.assign({ ...p }, ...l) : p;
  };
  turetilmisleriEsitle(bloklar, e, planEtiketleri({ ...d, paketler: d.paketler.map(guncel) }, plan, (pbId) => pbler.get(pbId)?.muhabirler.size ?? 0), bolumu);
  return e;
};

/*
 * Türetilmiş satırları ("e:") kayıttan beklenenle uzlaştırır (Next Day ve Weekly eşitleyicisi): yerinde olan kalır
 * (yazısı kayıttan), yerinde olmayan ya da artık olmayan gider, eksik çapasının yanına eklenir. `bolumu`: bloğun
 * plan başlığı bölümü (Etiket.pbId ile çapa aranırken).
 */
export const turetilmisleriEsitle = (
  bloklar: BagBlogu[],
  e: Pick<Esitleme, "baglar" | "yazilar" | "silinecek" | "eklenecek">,
  beklenen: Etiket[],
  bolumu?: (string | undefined)[],
) => {
  const gidecek = new Set(e.silinecek);
  const anahtarlar = bloklar.map((b, i) => (gidecek.has(i) ? null : b.cip ? `c:${b.cip.tur}:${b.cip.id}` : ((e.baglar.has(i) ? e.baglar.get(i) : b.bag) ?? "")));
  const etiketMi = (k: string | null) => !!k?.startsWith("e:");
  const ekler: { once: number; dugum: PmDugum; sonra: boolean }[] = [];
  for (const x of beklenen) {
    const sinir = x.sonrasinda ? anahtarlar.indexOf(x.sonrasinda) : -1;
    const capalar = anahtarlar.flatMap((k, i) => (k && !etiketMi(k) && x.capa(k) && (!x.pbId || bolumu?.[i] === x.pbId) && (!x.sonrasinda || (sinir >= 0 && i > sinir)) ? [i] : []));
    const mevcut = anahtarlar.flatMap((k, i) => (k === x.bag ? [i] : []));
    if (!capalar.length) {
      e.silinecek.push(...mevcut);
      continue;
    }
    const c = x.sonra ? Math.max(...capalar) : Math.min(...capalar);
    // Etiketle çapası arasında yalnız başka türetilmiş satır (ya da giden satır) olabilir.
    const yerinde = (i: number) => {
      const [a, b] = x.sonra ? [c + 1, i] : [i + 1, c];
      if (x.sonra ? i <= c : i >= c) return false;
      for (let j = a; j < b; j++) if (anahtarlar[j] !== null && !etiketMi(anahtarlar[j])) return false;
      return true;
    };
    const dogru = mevcut.find(yerinde);
    for (const i of mevcut) if (i !== dogru) e.silinecek.push(i);
    if (dogru === undefined) ekler.push({ once: x.sonra ? c + 1 : c, dugum: etiketDugumu(x), sonra: !!x.sonra });
    else if (bloklar[dogru].metin.trim() !== x.metin && !bloklar[dogru].imlecli) e.yazilar.set(dogru, etiketDugumu(x));
  }
  const beklenenBag = new Set(beklenen.map((x) => x.bag));
  anahtarlar.forEach((k, i) => etiketMi(k) && !beklenenBag.has(k!) && e.silinecek.push(i));
  // Aynı yere eklenenlerde önceki satırın slug'ı sonraki grubun etiketinden önce.
  ekler.sort((a, b) => a.once - b.once || Number(b.sonra) - Number(a.sonra));
  e.eklenecek.push(...ekler.map(({ once, dugum }) => ({ once, dugum })));
  const tek = [...new Set(e.silinecek)];
  e.silinecek.length = 0;
  e.silinecek.push(...tek);
  for (const i of e.silinecek) e.yazilar.delete(i);
};
