import { ciktiDili } from "./ornekDili";
import { CIKTI_SOZLUGU } from "./ciktiSozlugu";
import { arapcaTerimCevirici } from "./dil";

/*
 * Çıktıya gömülü Arapça etiket ve kalıp (kullanıcı: demoda belgeler ve çıktılar da arayüzün dilinde,
 * "komple"). Gerçek kipte ve Arapça demoda metnin kendisi; öbür dillerde sözlükteki karşılığı
 * (ciktiSozlugu.ts), yoksa metnin kendisi. Tanıma ve eşleştirme için yazılmış Arapça (posta ayıklama,
 * içe aktarma başlıkları, harf sadeleştirme) bununla sarılmaz.
 */
let bul: Map<string, readonly [string, string]> | undefined;
export const ct = (ar: string): string => {
  const d = ciktiDili();
  if (d === "ar") return ar;
  bul ??= new Map(CIKTI_SOZLUGU.map(([a, tr, en]) => [a, [tr, en] as const]));
  const x = bul.get(ar);
  return x ? x[d === "tr" ? 0 : 1] : ar;
};

/* Ad listelerinin ayıracı: Arapçada "، ". */
export const virgul = () => (ciktiDili() === "ar" ? "، " : ", ");

/* Varsayılan posta kalıbı (kurumun Arapçası) çıktının dilinde; kişinin kaydettiği kalıp olduğu gibi. */
export const kalipDilde = <T extends { konu: string; govde: string }>(s: T): T => {
  const konu = ct(s.konu);
  const govde = ct(s.govde);
  return konu === s.konu && govde === s.govde ? s : { ...s, konu, govde };
};

/* Ay adları çıktının dilinde: Arapçada kurumun yazımı (يناير…), öbürlerinde tarayıcının adları. */
const AYLAR_AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
export const aylar = (): string[] => {
  const d = ciktiDili();
  if (d === "ar") return AYLAR_AR;
  const f = new Intl.DateTimeFormat(d === "tr" ? "tr-TR" : "en-GB", { month: "long", timeZone: "UTC" });
  return Array.from({ length: 12 }, (_, i) => f.format(new Date(Date.UTC(2026, i, 15))));
};

// dil.ts'teki "her dilde Arapça" terimler demoda bu sözlükten (metin → arapcaTerim).
arapcaTerimCevirici(ct);
