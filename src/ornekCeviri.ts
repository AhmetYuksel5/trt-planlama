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

/* Tek metin: sözlükte birebir, yoksa kalıp; birkaç satırsa (paket metni, yanıt: satırlar alt alta) satır satır. */
const yalin = (x: string, hedef: number) => sozluk().get(x)?.[hedef] ?? (x.length < 200 ? kalipla(x, hedef) : undefined);
// Paket metninin ilk satırı başlığın noktalı hali (ornek.ts: `${baslik}.\n${aciklama}`).
const satirCevir = (x: string, hedef: number) => {
  const y = yalin(x, hedef);
  if (y !== undefined || !x.endsWith(".")) return y;
  const z = yalin(x.slice(0, -1), hedef);
  return z === undefined ? undefined : z.endsWith(".") ? z : `${z}.`;
};
const metinCevir = (x: string, hedef: number): string => {
  const tam = satirCevir(x, hedef);
  if (tam !== undefined) return tam;
  if (!x.includes("\n")) return x;
  const y = x.split("\n").map((l) => satirCevir(l, hedef) ?? l);
  return y.join("\n");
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
export const ornegiCevir = (d: Durum, hedef: Dil): Durum => cevir(d, SIRA[hedef], "") as Durum;
