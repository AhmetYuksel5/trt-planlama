import { metin, yaz } from "./dil";
import { BICIM_KODU, sehirAdi, sehirListesi } from "./etiketler";
import { arSade, bolumBul, saatOku } from "./planAktar";
import type { Durum } from "./veri";

/**
 * Serbest belgede satırın ne olduğu (kullanıcı: serbest yazım planın öbür öğeleriyle koordineli olsun;
 * altı çizili kalın başlık gelişme başlığı, "muhabir /" muhabir, "şehir /" paket gibi kurumun çıktı
 * biçimini tanısın). Kurumun الأجندة الإخبارية biçimi: başlık altı çizili (ya da ara başlık), gelişme
 * "YER / metin", muhabir "YER / ad" ya da "ad /", paket "YER / Strap / muhabir" ya da PKG alt
 * başlığının altında. "Geçmiş plandan aktar"ın okuyucusuyla (planAktar.ts) aynı ölçüler.
 *
 * Saf ve kayda yazmıyor (1. aşama: yazan, sistemin ne anladığını görür, yanlışsa satır türünü elle
 * seçer; seçim düğümün `tanim` özniteliğinde, belgeyle eşitlenir). Kayda bağ sonraki aşamada bu
 * tanımadan kurulacak.
 */

export type SatirTuru = "baslik" | "gelisme" | "muhabir" | "pkg" | "not";
export const SATIR_TURLERI: SatirTuru[] = ["baslik", "gelisme", "muhabir", "pkg", "not"];

/** Satırın tanınan türü; `bilinmeyen`: kayıtta bulunamayan ad parçaları (satır metnindeki konum). */
export interface SatirTanimi {
  tur: SatirTuru | null;
  elle?: boolean;
  kisiIdleri?: string[];
  yer?: string;
  baslikId?: string;
  bilinmeyen?: { bas: number; son: number }[];
}

/** Tanınacak blok: üst düzey paragraf ya da başlık; metin, yaprak düğüm bir karakter ("￼"). */
export interface TanimaBlogu {
  tur: "paragraph" | "heading" | "diger";
  seviye?: number;
  metin: string;
  /** Metnin tamamı altı çizili (kurumun başlık biçimi). */
  altiCizili?: boolean;
  tanim?: string | null;
  /** Satırın bağlandığı kayıt (serbestBag.ts): bağlı satırın türü bağından. */
  bag?: string | null;
}

/* Kişi, şehir ve başlık adları sadeleştirilmiş biçimleriyle; durum değişmedikçe bir kez kurulur. */
interface Sozluk {
  kisiler: Map<string, string>;
  sehirler: Set<string>;
  basliklar: Map<string, string>;
  /** Tamamlama listeleri (görünen ad). */
  kisiAdlari: { ad: string; id: string }[];
  sehirAdlari: string[];
  baslikAdlari: { ad: string; id: string }[];
}
const onbellek = new WeakMap<Durum, Sozluk>();
export const tanimaSozlugu = (d: Durum): Sozluk => {
  const eski = onbellek.get(d);
  if (eski) return eski;
  const s: Sozluk = { kisiler: new Map(), sehirler: new Set(), basliklar: new Map(), kisiAdlari: [], sehirAdlari: [], baslikAdlari: [] };
  for (const k of d.kisiler) {
    if (k.pasif) continue;
    const ar = yaz(k.ad, "ar");
    for (const ad of [ar, yaz(k.ad, "tr"), yaz(k.ad, "en")]) if (ad?.trim()) s.kisiler.set(arSade(ad), k.id);
    if (ar?.trim()) s.kisiAdlari.push({ ad: ar.trim(), id: k.id });
  }
  for (const c of sehirListesi(d)) {
    const ar = sehirAdi(c, "ar", d);
    for (const ad of [ar, sehirAdi(c, "tr", d), sehirAdi(c, "en", d)]) if (ad?.trim()) s.sehirler.add(arSade(ad));
    if (ar?.trim() && !s.sehirAdlari.includes(ar.trim())) s.sehirAdlari.push(ar.trim());
  }
  for (const b of d.basliklar) {
    if (!b.ad.trim()) continue;
    s.basliklar.set(arSade(b.ad), b.id);
    if (b.aktif !== false) s.baslikAdlari.push({ ad: b.ad.trim(), id: b.id });
  }
  onbellek.set(d, s);
  return s;
};

/* "Ad 06G" → ad; kurumun yazımında muhabir adının arkasında saat olabiliyor. */
const saatsiz = (ham: string) => {
  // "ad TBC" (paketin yapılması kesin değil): işaret adın parçası değil.
  const s = ham.trim().replace(/(\S)\s+TBC$/i, "$1");
  const m = s.trim().match(/^(.*?)\s*(\d{1,4}\s*G)?$/i);
  return (m?.[2] && saatOku(m[2]) ? m[1] : s).trim();
};
/* Bir parçadaki adlar ("أحمد، سارة" ya da "أحمد و سارة"): her biri metindeki konumuyla. */
const adParcalari = (metin: string, bas: number) => {
  const sonuc: { ad: string; bas: number; son: number }[] = [];
  const re = /[^،,]+/g;
  for (let m = re.exec(metin); m; m = re.exec(metin)) {
    const ham = m[0];
    const ad = saatsiz(ham);
    if (!ad) continue;
    const i = m.index + ham.indexOf(ad.slice(0, 1));
    sonuc.push({ ad, bas: bas + i, son: bas + i + ad.length });
  }
  return sonuc;
};

const KODLAR = [...new Set(Object.values(BICIM_KODU))].sort((a, b) => b.length - a.length);
const kodsuz = (s: string) => {
  // "… / ad PKG + LIVE": sondaki kodların hepsi (Weekly'de birden çok biçim).
  let x = s.trimEnd();
  for (let k = KODLAR.find((y) => x.toLowerCase().endsWith(` ${y.toLowerCase()}`)); k; k = KODLAR.find((y) => x.toLowerCase().endsWith(` ${y.toLowerCase()}`))) {
    x = x.slice(0, -k.length).trimEnd();
    if (x.endsWith("+")) x = x.slice(0, -1).trimEnd();
  }
  return x;
};
const PKG_BASLIGI = /^(live\s*\+\s*)?pkgs?$/i;
const MUHABIR_BASLIKLARI = ["المراسل", "المراسلون", "المراسلين", "المراسلة", "المراسلات"].map(arSade);
const kelime = (s: string) => s.split(/\s+/).filter(Boolean).length;

/*
 * Bölümün türü (kullanıcı: başlıktan sonra ne geleceği belli, kuralı bağlamdan kur): kurumun bölüm adları
 * ("Geçmiş plandan aktar"ın okuyucusu, planAktar.ts → bolumBul) ve Weekly'nin bölümleri. Adı bilinmeyen
 * bölüm ve bölümsüz belge gündem sayılır (başlık akışı).
 */
type BolumTuru = "gundem" | "takip" | "paketler" | "disarida";
const bolumTuru = (ad: string): BolumTuru => {
  const a = arSade(ad);
  if (a === arSade(metin("haftaninAnaDosyalari", "ar")) || a === arSade(metin("haftaninAnaDosyalari", "tr"))) return "disarida";
  switch (bolumBul(ad)) {
    case "takip":
      return "takip";
    case "hazir":
    case "beklenen":
      return "paketler";
    case "ekip":
    case "hareket":
    case "canli":
    case "kapak":
      return "disarida";
    default:
      return "gundem";
  }
};

/**
 * Belgenin üst düzey bloklarının tanımı, sırayla. Satıra tek başına değil akışın içinde bakılır (kullanıcı:
 * bir başlığı tanıdıktan sonra ondan sonra geleceklerin türü belli): kurumun planında gündem başlığının
 * altında önce gelişmeler, sonra (çoğu zaman "المراسلون" ile) muhabirler, sonra (çoğu zaman "PKG" ile)
 * paketler gelir. Akış ileri gider; muhabir ya da PKG'den sonra uzun bir cümle yeni gelişmedir. Bölüm başlığı
 * (h2) bölümün türünü, Weekly'nin gün başlığı (h4) yeni günü açar. Elle seçilmiş tür (`tanim`) her şeyden önce.
 */
export const belgeTanimasi = (bloklar: TanimaBlogu[], d: Durum): SatirTanimi[] => {
  const s = tanimaSozlugu(d);
  let alt: "gelisme" | "muhabir" | "pkg" = "gelisme";
  // Muhabir listesi "المراسلون" etiketiyle mi açıldı (açıkça liste: kayıtsız kısa ad da muhabir), yoksa tanınan
  // muhabir satırından mı çıkarıldı (kayıtsız kısa satır PKG'nin Strap'i).
  let muhabirEtiketli = false;
  let bolum: BolumTuru = "gundem";
  const kisi = (ad: string) => s.kisiler.get(arSade(ad));
  return bloklar.map((b) => {
    const x = satirTanimi(b);
    // Bağlı satırın türü bağından (elle seçilmediyse): "عمان / kısa metin" gelişmesi PKG görünmesin.
    const on = String(b.bag ?? "").split(":")[0];
    // Weekly kaleminin biçim ("PKG + LIVE") ve not satırı, dosyanın TBC ve LIVE satırı türsüz: PKG sanılıp ✓ almasın.
    // Next Day'in türetilmiş satırları ("e:": المراسلون, PKG, LIVE etiketi, slug) da türsüz.
    if (["kb", "kn", "ht", "hl", "e"].includes(on) && !x.elle) return { ...x, tur: null };
    const bagTuru = ({ b: "baslik", g: "gelisme", m: "muhabir", p: "pkg", d: "baslik", kg: "gelisme", kp: "pkg", hm: "muhabir", km: "muhabir" } as Record<string, SatirTuru>)[on];
    return bagTuru && !x.elle && x.tur !== bagTuru ? { ...x, tur: bagTuru } : x;
  });
  function satirTanimi(b: TanimaBlogu): SatirTanimi {
    const metin = b.metin;
    const yalin = metin.trim();
    const elle = b.tanim && (SATIR_TURLERI as string[]).includes(b.tanim) ? (b.tanim as SatirTuru) : undefined;
    if (b.tur === "diger") return { tur: null };
    if (b.tur === "heading" && b.seviye !== 3) {
      // Bölüm ve gün başlığı satır değil, bölümün kendisi: bölümün türünü verir, akışı sıfırlar.
      alt = "gelisme";
      muhabirEtiketli = false;
      if (b.seviye === 2) bolum = bolumTuru(b.metin);
      else if (b.seviye === 4) bolum = "gundem";
      return elle ? { tur: elle, elle: true } : { tur: null };
    }
    // Bölümün adı paragraf olarak da yazılabiliyor (kurumun Word belgesinde kalın satır).
    if (!elle && b.tur === "paragraph" && yalin && !yalin.includes("/") && bolumBul(yalin)) {
      bolum = bolumTuru(yalin);
      alt = "gelisme";
      return { tur: null };
    }
    const baslikMi = b.tur === "heading" || (!!yalin && !!b.altiCizili && !yalin.includes("/"));
    if (!elle && baslikMi) {
      // Başlık gündemin parçası: takip, canlı ya da paket bölümünden sonra yazılan başlık gündeme döndürür
      // (kurumun planında o bölümlerin altında başlık olmuyor).
      alt = "gelisme";
      muhabirEtiketli = false;
      bolum = "gundem";
      return yalin ? { tur: "baslik", baslikId: s.basliklar.get(arSade(yalin)) } : { tur: null };
    }
    if (!yalin) return elle ? { tur: elle, elle: true } : { tur: null };
    const sade = arSade(yalin);
    if (!elle && PKG_BASLIGI.test(sade)) {
      alt = "pkg";
      muhabirEtiketli = false;
      return { tur: null };
    }
    if (!elle && MUHABIR_BASLIKLARI.includes(sade)) {
      alt = "muhabir";
      muhabirEtiketli = true;
      return { tur: null };
    }

    // Parçalar metindeki konumlarıyla ("YER / Strap / muhabir").
    const parcalar: { metin: string; bas: number }[] = [];
    {
      let bas = 0;
      // Sondaki biçim kodu ("… / ad PKG") adın parçası sanılmasın; sonda olduğu için konumlar kaymaz.
      for (const p of kodsuz(metin).split("/")) {
        const bosluk = p.length - p.trimStart().length;
        parcalar.push({ metin: p.trim(), bas: bas + bosluk });
        bas += p.length + 1;
      }
    }
    const cizgili = parcalar.length > 1;
    const adlar = (i: number) => (parcalar[i]?.metin ? adParcalari(metin.slice(parcalar[i].bas, parcalar[i].bas + parcalar[i].metin.length), parcalar[i].bas) : []);
    const kisilerOf = (i: number) => adlar(i).map((x) => ({ ...x, id: kisi(x.ad) }));
    const tumuKisi = (i: number) => {
      const a = kisilerOf(i);
      return a.length > 0 && a.every((x) => x.id);
    };
    const sonuc = (tur: SatirTuru, kisiParcasi?: number, yer?: string): SatirTanimi => {
      const a = kisiParcasi === undefined ? [] : kisilerOf(kisiParcasi);
      const bilinmeyen = a.filter((x) => !x.id).map(({ bas, son }) => ({ bas, son }));
      const kisiIdleri = a.map((x) => x.id).filter((x): x is string => !!x);
      return { tur, ...(elle && { elle: true }), ...(yer && { yer }), ...(kisiIdleri.length && { kisiIdleri }), ...(bilinmeyen.length && { bilinmeyen }) };
    };
    const yerOf = (i: number) => (parcalar[i]?.metin && s.sehirler.has(arSade(parcalar[i].metin)) ? parcalar[i].metin : parcalar[i]?.metin || undefined);

    if (elle) {
      if (elle === "baslik") return { tur: "baslik", elle: true, baslikId: s.basliklar.get(sade) };
      if (elle === "muhabir") return sonuc("muhabir", cizgili ? (tumuKisi(0) ? 0 : 1) : 0, cizgili && !tumuKisi(0) ? yerOf(0) : undefined);
      if (elle === "pkg") return sonuc("pkg", parcalar.length >= 3 ? parcalar.length - 1 : undefined, cizgili ? yerOf(0) : undefined);
      if (elle === "gelisme") return sonuc("gelisme", undefined, cizgili ? yerOf(0) : undefined);
      return { tur: "not", elle: true };
    }

    // Çizgisiz satır: muhabir listesinde tek ad, yoksa serbest not (etiketsiz).
    if (!cizgili) return alt === "muhabir" && tumuKisi(0) ? sonuc("muhabir", 0) : { tur: null };
    const pkgSonuc = () => {
      alt = "pkg";
      return sonuc("pkg", parcalar.length >= 3 ? parcalar.length - 1 : undefined, yerOf(0));
    };
    const govde = parcalar.slice(1).map((p) => p.metin).join(" / ");
    const uzun = kelime(govde) >= 8;
    // "إسطنبول /": çizgiden sonrası boş, yazılıyor; muhabir ("ad /") değilse henüz bir şey değil.
    if (!govde.trim() && !tumuKisi(0)) return { tur: null };
    // Bölüme göre: canlı, ekip, hareket ve Weekly'nin ana dosyaları satır değil; takip gelişmedir (PKG yazmadıkça);
    // hazır ve beklenen paketler PKG.
    if (bolum === "disarida") return { tur: null };
    if (/\bPKGS?\b/i.test(yalin)) return pkgSonuc();
    if (bolum === "takip") return sonuc("gelisme", undefined, yerOf(0));
    if (bolum === "paketler") return pkgSonuc();
    // "ad /" ya da "YER / ad": muhabir (kullanıcı: muhabir slaş attıysam muhabir ekledim).
    if (parcalar.length === 2 && (tumuKisi(0) || tumuKisi(1)) && !uzun) {
      alt = "muhabir";
      return tumuKisi(0) ? sonuc("muhabir", 0) : sonuc("muhabir", 1, yerOf(0));
    }
    // "YER / Strap / muhabir": son parça ad ise paket.
    if (parcalar.length >= 3 && tumuKisi(parcalar.length - 1)) return pkgSonuc();
    // Uzun cümle her yerde gelişme (muhabir ya da PKG'den sonra da: başlığın yeni gelişmesi).
    if (uzun) {
      alt = "gelisme";
      return sonuc("gelisme", undefined, yerOf(0));
    }
    // Kısa satır akışa göre: gelişmeler arasında gelişme (kısa da olsa; şehirle başlaması PKG yapmaz), muhabir
    // listesinde kısa ad muhabir, muhabirlerden ya da PKG'den sonra kısa satır PKG.
    if (alt === "muhabir" && muhabirEtiketli && parcalar.length === 2 && kelime(parcalar[1].metin) <= 4 && !s.sehirler.has(arSade(parcalar[1].metin))) return sonuc("muhabir", 1, yerOf(0));
    if (alt === "muhabir" || alt === "pkg") return pkgSonuc();
    return sonuc("gelisme", undefined, yerOf(0));
  }
};

/**
 * Otomatik tamamlamanın önerileri: imlecin bulunduğu parça ("/"dan sonraki ya da satırın başındaki).
 * Başlıkta başlık havuzu; ilk parçada şehir ve kişi; sonrakilerde kişi.
 */
export interface Oneri {
  tur: "kisi" | "sehir" | "baslik";
  ad: string;
}
export const tamamlamaOnerileri = (d: Durum, o: { baslik: boolean; parca: number; yazilan: string }, en = 6): Oneri[] => {
  const s = tanimaSozlugu(d);
  const ara = arSade(o.yazilan);
  if (ara.length < 2) return [];
  const uyan = <T extends { ad: string }>(liste: T[]) => {
    const bas = liste.filter((x) => arSade(x.ad).startsWith(ara));
    const ic = liste.filter((x) => !arSade(x.ad).startsWith(ara) && arSade(x.ad).includes(ara));
    return [...bas, ...ic];
  };
  let sonuc: Oneri[];
  if (o.baslik) sonuc = uyan(s.baslikAdlari).map((x) => ({ tur: "baslik" as const, ad: x.ad }));
  else {
    const sehirler = o.parca === 0 ? uyan(s.sehirAdlari.map((ad) => ({ ad }))).map((x) => ({ tur: "sehir" as const, ad: x.ad })) : [];
    sonuc = [...sehirler, ...uyan(s.kisiAdlari).map((x) => ({ tur: "kisi" as const, ad: x.ad }))];
  }
  // Tam yazılmış ad önerilmez; aynı ad bir kez.
  const goruldu = new Set<string>();
  return sonuc.filter((x) => arSade(x.ad) !== ara && !goruldu.has(x.tur + arSade(x.ad)) && goruldu.add(x.tur + arSade(x.ad))).slice(0, en);
};
