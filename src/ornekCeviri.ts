import { metin, type Anahtar, type Dil } from "./dil";
import { SEHIRLER, type Durum } from "./veri";
import { SOZLUK } from "./ornekSozluk";

/*
 * Demonun örnek içeriği üç dilde (kullanıcı: demo hangi dilde açılırsa içerik
 * de o dilde). Örnek veri (ornek.ts) Arapça kuruluyor; burada sözlükteki
 * karşılığıyla içerik diline (ornekDili.ts) çevriliyor, dil değişince kayıt
 * sıfırlanmadan yerinde. Yalnız sözlükte birebir duran metin değişir:
 * kullanıcının demoda yazdığı kalır. Kimlik ve kod alanlarına, kişi adının
 * yazımlarına (Yazi: tr, ar, en) bakılmaz. Değişmeyen öğe aynı nesne kalır.
 */
const SIRA: Record<Dil, number> = { ar: 0, tr: 1, en: 2 };
let bul: Map<string, readonly [string, string, string]> | undefined;
const sozluk = () => {
  if (!bul) {
    bul = new Map();
    for (const x of SOZLUK) for (const y of x) if (!bul.has(y)) bul.set(y, x);
  }
  return bul;
};

/*
 * Kalıp: örnek veri bazı metinleri şehir adıyla kuruyor ("… في {س}", ornek.ts → ARSIV_BASLIKLARI).
 * Kalıbın herhangi bir dildeki hali eşleşir; yerleşen şehir adı yerleşik şehirlerin üç dilli adıyla çevrilir.
 */
const YER = "{س}";
let kaliplar: { re: RegExp; x: readonly [string, string, string] }[] | undefined;
let sehirler: Map<string, readonly [string, string, string]> | undefined;
const kalipla = (s: string, hedef: number): string | undefined => {
  if (!kaliplar) {
    const kac = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    kaliplar = SOZLUK.filter((x) => x[0].includes(YER)).flatMap((x) => x.map((v) => ({ re: new RegExp(`^${kac(v).replace(kac(YER), "(.+?)")}$`), x })));
    sehirler = new Map();
    for (const k of Object.keys(SEHIRLER)) {
      const a = `s_${k}` as Anahtar;
      const ad = [metin(a, "ar"), metin(a, "tr"), metin(a, "en")] as const;
      for (const v of ad) if (!sehirler.has(v)) sehirler.set(v, ad);
    }
  }
  for (const { re, x } of kaliplar) {
    const m = re.exec(s);
    if (!m) continue;
    // Tanınmayan yer kalıbı bozar (noktalı satırda "القدس." yakalanır); satır noktasız yeniden denenir.
    const sehir = sehirler!.get(m[1]);
    if (sehir) return x[hedef].replace(YER, sehir[hedef]);
  }
  return undefined;
};

const KOD_ALANI = /^(id|tur|durum|bicim|bicimler|birim|rol|tip|kanal|kaynakTuru|yon|gorev|ar|tr|en|eposta|kod|renk|ikon|saat|tarih|zaman)$|Id$|Idler$|Tarih$|Zamani?$/;

/*
 * Kaydın kendi adları: kişilerin yazımları (Yazi) ve yerleşik şehirler. Plan satırlarına ("YER / ad") ve
 * gelişmeye gömülü ad da çevrilsin (örnek veri Arapça kurulur, ornekDili.ts → arapcaKur).
 */
let adlar = new Map<string, readonly [string, string, string]>();
const adlariKur = (d: Durum) => {
  adlar = new Map();
  const ekle = (ar?: string, tr?: string, en?: string) => {
    if (!ar?.trim()) return;
    const x = [ar, tr || en || ar, en || tr || ar] as const;
    for (const v of x) if (v && !adlar.has(v)) adlar.set(v, x);
  };
  for (const k of d.kisiler ?? []) if (typeof k.ad === "object") ekle(k.ad.ar, k.ad.tr, k.ad.en);
  for (const k of Object.keys(SEHIRLER)) {
    const a = `s_${k}` as Anahtar;
    ekle(metin(a, "ar"), metin(a, "tr"), metin(a, "en"));
  }
  for (const x of d.sehirler ?? []) ekle(x.ad.ar, x.ad.tr, x.ad.en);
};

/*
 * Kurumun posta kalıpları (dil.ts: öneri çağrısının konusu ve metni, haftalık çağrı): örnek veri onları Arapça
 * kurup yanıtlara da alıntılıyor. Kalıbın satırları üç dilde hizalı; yer tutucu ({gun}, {tarih}, {saat},
 * {aralik}, {adres}) yakalanır, içindeki gün ve ay adları hedef dile çevrilir, sayılar olduğu gibi kalır.
 */
const POSTA_KALIPLARI: Anahtar[] = ["cagriSablonu", "haftalikCagriSablonu", "cagriKonu", "haftalikCagriKonu"];
let postaSatirlari: { re: RegExp; x: string[] }[] | undefined;
let takvimAdlari: Map<string, string[]> | undefined;
const kacis = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const postaKur = () => {
  postaSatirlari = [];
  for (const k of POSTA_KALIPLARI) {
    const l = (["ar", "tr", "en"] as const).map((d) => metin(k, d).split("\n"));
    if (l.some((x) => x.length !== l[0].length)) continue;
    for (let i = 0; i < l[0].length; i++) {
      const x = [l[0][i], l[1][i], l[2][i]];
      if (!x[0].trim()) continue;
      for (const v of x) {
        const desen = kacis(v).replace(/\\\{(\w+)\\\}/g, "(?<$1>.+?)");
        postaSatirlari.push({ re: new RegExp(`^${desen}$`), x });
      }
    }
  }
  // Gün ve ay adları üç dilde (yer tutucunun içinde).
  takvimAdlari = new Map();
  const ekle = (v: string[]) => v.forEach((a) => a && !takvimAdlari!.has(a) && takvimAdlari!.set(a, v));
  const bicim = (d: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(d, { ...o, timeZone: "UTC" });
  const yer = ["ar-u-nu-latn", "tr-TR", "en-GB"];
  for (let i = 0; i < 7; i++) ekle(yer.map((d) => bicim(d, { weekday: "long" }).format(new Date(Date.UTC(2026, 0, 4 + i)))));
  for (let i = 0; i < 12; i++) {
    ekle(yer.map((d) => bicim(d, { month: "long" }).format(new Date(Date.UTC(2026, i, 15)))));
    ekle(yer.map((d) => bicim(d, { month: "short" }).format(new Date(Date.UTC(2026, i, 15)))));
  }
};
const degerCevir = (v: string, hedef: number) => v.replace(/[\p{L}]+/gu, (w) => takvimAdlari!.get(w)?.[hedef] ?? w);
const postaSatiri = (x: string, hedef: number): string | undefined => {
  // Satır satır eşleşir; çok satırlı metin metinCevir'de bölünüyor.
  if (x.includes("\n")) return undefined;
  if (!postaSatirlari) postaKur();
  // Konunun sonundaki eşleştirme etiketi ([ND-20261213]) olduğu gibi kalır.
  const m = /^(.*?)(\s*\[[A-Z]{2}-[\d-]+\])?$/.exec(x)!;
  for (const { re, x: k } of postaSatirlari!) {
    const r = re.exec(m[1]);
    if (!r) continue;
    const y = k[hedef].replace(/\{(\w+)\}/g, (_, a: string) => (r.groups?.[a] !== undefined ? degerCevir(r.groups[a], hedef) : `{${a}}`));
    return y + (m[2] ?? "");
  }
  return undefined;
};

/* Tek metin: sözlükte birebir, yoksa kalıp; birkaç satırsa (paket metni, yanıt: satırlar alt alta) satır satır. */
// Adlar yalnız birleşik satırın parçasında ("YER / ad"): tek başına duran ad (staffing postasındaki Latin yazım gibi) kendi yazımıyla kalır.
const yalin = (x: string, hedef: number, adla = false) =>
  sozluk().get(x)?.[hedef] ?? (adla ? adlar.get(x)?.[hedef] : undefined) ?? (x.length < 200 ? (kalipla(x, hedef) ?? postaSatiri(x, hedef)) : undefined);
// Paket metninin ilk satırı başlığın noktalı hali (ornek.ts: `${baslik}.\n${aciklama}`).
const satirCevir = (x: string, hedef: number, adla = false) => {
  const y = yalin(x, hedef, adla);
  if (y !== undefined || !x.endsWith(".")) return y;
  const z = yalin(x.slice(0, -1), hedef, adla);
  return z === undefined ? undefined : z.endsWith(".") ? z : `${z}.`;
};
// "YER / metin", "YER / ad": parça parça (biri bilinmiyorsa o parça olduğu gibi).
const parcaCevir = (x: string, hedef: number): string => {
  const y = satirCevir(x, hedef);
  if (y !== undefined) return y;
  // Latin ön ekli satır ("PKG: başlık", "RE: konu"): ön ek kalır, gerisi çevrilir.
  const on = /^([A-Za-z][A-Za-z +&]{0,15}): (.+)$/.exec(x);
  if (on) {
    const z = parcaCevir(on[2], hedef);
    if (z !== on[2]) return `${on[1]}: ${z}`;
  }
  if (x.includes(" / ")) return x.split(" / ").map((p) => satirCevir(p, hedef, true) ?? p).join(" / ");
  return x;
};
// Anma ("@ad"): adın o dildeki yazımı (kayıttaki kişiler).
const anmaCevir = (x: string, hedef: number) => {
  if (!x.includes("@")) return x;
  let y = x;
  for (const [v, k] of adlar) if (v.includes(" ") && y.includes(`@${v}`)) y = y.split(`@${v}`).join(`@${k[hedef]}`);
  return y;
};
const metinCevir = (x: string, hedef: number): string => {
  const tam = satirCevir(x, hedef);
  const y = tam !== undefined ? tam : !x.includes("\n") ? parcaCevir(x, hedef) : x.split("\n").map((l) => parcaCevir(l, hedef)).join("\n");
  return anmaCevir(y, hedef);
};

const cevir = (x: unknown, hedef: number, anahtar: string): unknown => {
  if (typeof x === "string") {
    if (KOD_ALANI.test(anahtar)) return x;
    return metinCevir(x, hedef);
  }
  if (Array.isArray(x)) {
    let degisti = false;
    const y = x.map((o) => {
      const c = cevir(o, hedef, anahtar);
      if (c !== o) degisti = true;
      return c;
    });
    return degisti ? y : x;
  }
  if (x && typeof x === "object") {
    let degisti = false;
    const y: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(x)) {
      const c = cevir(v, hedef, k);
      if (c !== v) degisti = true;
      y[k] = c;
    }
    return degisti ? y : x;
  }
  return x;
};

/** Kaydın örnek içeriği hedef dilde; değişen yoksa aynı nesne. */
export const ornegiCevir = (d: Durum, hedef: Dil): Durum => {
  adlariKur(d);
  return cevir(d, SIRA[hedef], "") as Durum;
};
