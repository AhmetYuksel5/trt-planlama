import { sade } from "./sade";
import { DILLER, yaz } from "./dil";
import type { Kisi } from "./veri";

/*
 * Kişi adı eşleştirme (kullanıcı: asistana "Neciye" dedi, "Veciye" demek istiyordu; hem yazarak hem
 * sesle komut veriyor). Önce yalnız "metinde geçiyor mu" vardı: tek harf hatası sıfır sonuç veriyor,
 * model ya "bulamadım" diyor ya listeyi çekip tahmin ediyordu. Başkalarının yolu uyarlandı:
 *  - arama motorlarının bulanık araması (Damerau-Levenshtein; kısa sözcükte 1, uzunda 2–3 hata),
 *  - kayıt eşleştirmenin kısa özel ad ölçüsü (Jaro-Winkler),
 *  - sesli asistanların ses anahtarı: Arapça adın Latin yazımları için ünsüz iskeleti
 *    (Khaled = Halid = Halit, Mohammed = Muhammet),
 *  - güvene göre davranış: kesin eşleşmede iş yapılır, tahminide "bunu mu demek istediniz" sorulur.
 * Saf; ad her kişide üç dilde (tr, ar, en) denenir.
 */

export type EslesmeTuru = "tam" | "tahmini";
export interface KisiEslesmesi {
  kisi: Kisi;
  /** 0–1; 1 birebir. */
  puan: number;
  tur: EslesmeTuru;
}

/* Kurum yazımında sözcük sonu t/d aynı (Ahmet/Ahmed); aramanın normalleştirmesinin üstüne. */
const normal = (s: string) => sade(s).replace(/t(?![\p{L}\p{N}])/gu, "d");
/*
 * Konuşma dilinde adın yanında unvan ve ek geliyor ("Veciye Hanım'ın planı", "السيد خالد"): unvan
 * sözcükleri atılır, kesme işaretinden sonrası (Türkçe ek) düşer.
 */
const UNVANLAR = new Set(["hanim", "bey", "hoca", "hocam", "abla", "abi", "agabey", "efendi", "bayan", "bay", "sayin", "dr", "mr", "mrs", "ms", "السيد", "السيده", "الاستاذ", "الاستاذه", "استاذ", "استاذه", "الدكتور", "د"].map((x) => sade(x)));
/* Kesmesiz yazılan ya da sesten gelen Türkçe ek ("Veciyenin", "Hanımın"); normalleştirmede ı → i. */
const TR_EKI = /^(y?[ae]|y?[iu]|n[iu]n|[iu]n|d[ae]|t[ae]|d[ae]n|t[ae]n|y?l[ae]|l[ae]r)$/;
const unvanMi = (w: string) => UNVANLAR.has(w) || [...UNVANLAR].some((u) => u.length >= 3 && w.startsWith(u) && TR_EKI.test(w.slice(u.length)));
const sozcukler = (s: string) =>
  normal(s.replace(/['’`][\p{L}]*/gu, ""))
    .split(/[\s\-_.,،/]+/u)
    .filter((w) => w && !unvanMi(w));

/*
 * Ses anahtarı (Latin yazım): Arapça ses karşılıkları tek harfe, ünlüler (ilk harf hariç) atılır,
 * çiftler teklenir. Arapça harfli sözcükte iskelet yok (orada yazım hatası ölçüsü yeter).
 */
export const sesAnahtari = (sozcuk: string): string => {
  if (!/^[a-z]+$/.test(sozcuk)) return "";
  const x = sozcuk
    .replace(/kh|gh|q/g, (m) => (m === "kh" ? "h" : "k"))
    .replace(/sh|ch|th|dh|ph|ck/g, (m) => ({ sh: "s", ch: "c", th: "t", dh: "d", ph: "f", ck: "k" })[m]!)
    .replace(/w/g, "v")
    .replace(/j/g, "c")
    .replace(/x/g, "ks")
    .replace(/t$/, "d");
  const ilk = x[0];
  const govde = x.slice(1).replace(/[aeiouy]/g, "");
  return (ilk + govde).replace(/(.)\1+/g, "$1");
};

/* Damerau-Levenshtein (bitişik iki harfin yer değiştirmesi tek hata). */
export const duzeltmeMesafesi = (a: string, b: string): number => {
  const m = a.length, n = b.length;
  const d: number[][] = Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++) {
      const k = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + k);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[m][n];
};

/* Jaro-Winkler: kısa özel adlar için; baştaki ortak harflere ağırlık verir. */
export const jaroWinkler = (a: string, b: string): number => {
  if (a === b) return 1;
  if (!a.length || !b.length) return 0;
  const pencere = Math.max(0, Math.floor(Math.max(a.length, b.length) / 2) - 1);
  const aE = new Array<boolean>(a.length).fill(false);
  const bE = new Array<boolean>(b.length).fill(false);
  let esles = 0;
  for (let i = 0; i < a.length; i++)
    for (let j = Math.max(0, i - pencere); j < Math.min(b.length, i + pencere + 1); j++)
      if (!bE[j] && a[i] === b[j]) {
        aE[i] = bE[j] = true;
        esles++;
        break;
      }
  if (!esles) return 0;
  let k = 0, yer = 0;
  for (let i = 0; i < a.length; i++)
    if (aE[i]) {
      while (!bE[k]) k++;
      if (a[i] !== b[k]) yer++;
      k++;
    }
  const jaro = (esles / a.length + esles / b.length + (esles - yer / 2) / esles) / 3;
  let on = 0;
  while (on < 4 && a[on] === b[on]) on++;
  return jaro + on * 0.1 * (1 - jaro);
};

/* İzin verilen hata: kısa sözcükte 1, orta uzunlukta 2, uzunda 3 (arama motorlarının "AUTO" bulanıklığı gibi). */
const izinliHata = (n: number) => (n <= 2 ? 0 : n <= 5 ? 1 : n <= 9 ? 2 : 3);

export const TAM_ESIK = 0.97;
export const TAHMIN_ESIK = 0.82;

/* Sorgu sözcüğü ile adın sözcüğü: 1 birebir, 0.97 baştan (en az 3 harf), sonra ses ve yazım benzerliği. */
export const sozcukPuani = (q: string, s: string): number => {
  if (q === s) return 1;
  if (q.length >= 3 && s.startsWith(q)) return TAM_ESIK;
  if (s.length >= 3 && q.startsWith(s) && TR_EKI.test(q.slice(s.length))) return 0.96;
  const ses = sesAnahtari(q);
  const sesUyar = ses.length >= 2 && ses === sesAnahtari(s);
  const jw = jaroWinkler(q, s);
  const mesafe = duzeltmeMesafesi(q, s);
  const yazim = mesafe <= izinliHata(Math.min(q.length, s.length)) ? Math.max(jw, 1 - mesafe / Math.max(q.length, s.length)) : 0;
  return Math.min(0.95, Math.max(sesUyar ? 0.93 : 0, yazim, jw >= 0.92 ? jw : 0));
};

/* Kişinin adları (üç dil) sözcük sözcük; sorgunun her sözcüğü en iyi eşine göre puanlanır, en zayıfı belirler. */
export const kisiPuani = (k: Kisi, sorgu: string): number => {
  const q = sozcukler(sorgu);
  if (!q.length) return 0;
  const adlar = DILLER.map((x) => sozcukler(yaz(k.ad, x)));
  let iyi = 0;
  for (const ad of adlar) {
    if (!ad.length) continue;
    const puanlar = q.map((w) => Math.max(...ad.map((s) => sozcukPuani(w, s))));
    iyi = Math.max(iyi, Math.min(...puanlar));
  }
  return iyi;
};

/*
 * Eşleşenler: kesin olan varsa yalnız onlar (model gereksiz adaylarla şaşmasın); yoksa tahminiler
 * puan sırasıyla, en çok `enCok`.
 */
export const kisiEslestir = (kisiler: Kisi[], sorgu: string, enCok = 5): KisiEslesmesi[] => {
  const l = kisiler
    .map((kisi) => ({ kisi, puan: kisiPuani(kisi, sorgu) }))
    .filter((x) => x.puan >= TAHMIN_ESIK)
    .sort((a, b) => b.puan - a.puan)
    .map((x): KisiEslesmesi => ({ ...x, puan: Math.round(x.puan * 100) / 100, tur: x.puan >= TAM_ESIK ? "tam" : "tahmini" }));
  const tam = l.filter((x) => x.tur === "tam");
  return (tam.length ? tam : l).slice(0, enCok);
};
