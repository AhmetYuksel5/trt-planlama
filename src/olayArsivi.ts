import type { Haber, Olay } from "./gundem";
import { olayArsivle } from "./harita";

/*
 * Dünya masasının olay arşivi tarayıcıda (harita.md › Zaman): gündem haberleri bir hafta tutuluyor, olay
 * otuz gün haritada kalsın diye her açılışta bu haftanın olayları arşive katılır (kural harita.ts →
 * olayArsivle). Kişinin kolaylığı, kayıt değil. Demoda arşiv yazılmaz: bugünün demo haberlerinin yanına
 * kurgusal eski olaylar konur ki zaman süzgeci (3, 7, 30 gün) bir şey göstersin.
 */

const ANAHTAR = "trt-planlama-olay-arsivi";

const oku = (): Olay[] => {
  try {
    const x = JSON.parse(localStorage.getItem(ANAHTAR) ?? "[]");
    return Array.isArray(x) ? (x as Olay[]) : [];
  } catch {
    return [];
  }
};

const yaz = (l: Olay[]) => {
  try {
    localStorage.setItem(ANAHTAR, JSON.stringify(l));
  } catch {
    /* dolu ya da kapalı: bu açılışta bellekte */
  }
};

/* Kurgusal eski olaylar: gün önce, başlık (Arapça, haberde yer adı geçer), konu, ağırlık, kaynak sayısı. */
const DEMO: [number, string, string, number, number][] = [
  [2.2, "وقفة احتجاجية أمام مجلس النواب في بيروت للمطالبة بإصلاحات", "lubnan", 6, 3],
  [3.5, "قمة خليجية في الدوحة لبحث التهدئة الإقليمية", "korfez", 8, 4],
  [4.1, "اشتباكات عنيفة في الخرطوم بين الجيش والدعم السريع", "sudan", 12, 5],
  [6.3, "مساعدات إنسانية تصل إلى ميناء الحديدة", "yemen", 7, 3],
  [9.2, "اجتماع في بغداد لبحث ملف المياه مع تركيا", "irak", 7, 3],
  [12.4, "مظاهرات في تونس احتجاجا على غلاء الأسعار", "", 6, 2],
  [15.1, "سيول تضرب ريف اللاذقية وتغلق طرقا رئيسية", "suriye", 6, 2],
  [20.6, "افتتاح معرض القاهرة الدولي للكتاب بمشاركة عربية واسعة", "misir", 4, 2],
  [26.0, "انتخابات برلمان إقليم كردستان في أربيل", "irak", 5, 3],
];

export const demoOlayArsivi = (simdi: number): Olay[] =>
  DEMO.map(([gun, baslik, konu, agirlik, n], i) => {
    const son = new Date(simdi - gun * 86_400_000).toISOString();
    const ilk = new Date(simdi - (gun + 0.4) * 86_400_000).toISOString();
    const haberler: Haber[] = Array.from({ length: n }, (_, j) => ({
      baslik,
      baglanti: `https://kurgu.example/arsiv/${i}/${j}`,
      zaman: j ? ilk : son,
      kaynakId: `ornek-${j}`,
      kaynak: `Örnek ${String.fromCharCode(65 + j)}`,
    }));
    return {
      id: `ol-arsiv-${i}`,
      baslik,
      haberler,
      kaynaklar: haberler.map((h) => h.kaynak),
      konular: konu ? [konu] : [],
      altlar: {},
      baglar: [],
      ilk,
      son,
      agirlik,
      ileri: false,
    };
  });

/** Bu haftanın olaylarını arşive katar ve otuz günlük listeyi verir (demoda yazmaz). */
export const olayArsiviKat = (yeni: Olay[], simdi: number, demo: boolean): Olay[] => {
  const l = olayArsivle(demo ? demoOlayArsivi(simdi) : oku(), yeni, simdi);
  if (!demo) yaz(l);
  return l;
};
