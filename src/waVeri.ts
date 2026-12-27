import { useEffect, useState } from "react";
import { GERCEK, firebaseYukle } from "./kip";
import { getir, type Kisi } from "./veri";
import { sehirUlkesi } from "./etiketler";
import { bosWaAyar, kayitliOzetler, muhabirOzetleri, type WaAyar, type WaDurum, type WhatsAppMesaji } from "./whatsapp";

/*
 * WhatsApp verisinin ekranlara geldiği yer: gerçek kipte Firestore (depo/firebase.ts → waMesajlariDinle,
 * yalnız sayfa açıkken), demoda kurgusal gruplar ve mesajlar (gerçek numara, gerçek ad yok). Test
 * sahte mesaj listesi verebilir (`window.__waMesajlari`).
 */
declare global {
  interface Window {
    __waMesajlari?: WhatsAppMesaji[];
  }
}

const DEMO_AYAR = "trt-planlama-wa-demo-ayar";
const GRUPLAR = [
  { id: "g-suriye@g.us", ad: "مراسلو سوريا", uye: 14 },
  { id: "g-avrupa@g.us", ad: "فريق أوروبا", uye: 9 },
  { id: "g-koordinasyon@g.us", ad: "Planlama koordinasyon", uye: 22 },
];
/* Demo günü öğleden sonra biter; sabah açılırsa bir gün geriden, ileri saatli haber görünmesin. */
const demoAn = (gunOnce: number, saat: string) => {
  const simdi = new Date();
  const erken = simdi.getHours() * 60 + simdi.getMinutes() < 14 * 60 + 30 ? 1 : 0;
  const d = new Date(simdi.getTime() - (gunOnce + erken) * 86_400_000);
  const [h, m] = saat.split(":").map(Number);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
};
/* Telefonu olan ilk muhabirler; numara kayıttan (demoda sıfırlı, kurgusal). */
const demoMesajlari = (kisiler: Kisi[]): WhatsAppMesaji[] => {
  const mu = kisiler.filter((k) => k.birim === "muhabir" && !k.pasif && k.telefon).slice(0, 4);
  if (mu.length < 2) return [];
  const no = (k: Kisi) => k.telefon.replace(/\D/g, "");
  const [a, b, c = a, d = b] = mu;
  const m = (id: string, gun: number, saat: string, g: number, k: Kisi | null, tur: WhatsAppMesaji["tur"], metin?: string, ek: Partial<WhatsAppMesaji> = {}): WhatsAppMesaji => ({
    id: "wa-demo-" + id,
    zaman: demoAn(gun, saat),
    sohbet: GRUPLAR[g].id,
    sohbetAdi: GRUPLAR[g].ad,
    grup: true,
    numara: k ? no(k) : "963000000999",
    ad: k ? (typeof k.ad === "string" ? k.ad : k.ad.ar || k.ad.tr) : "زائر",
    tur,
    ...(metin && { metin }),
    ...ek,
  });
  return [
    m("1", 0, "08:12", 0, a, "metin", "صباح الخير"),
    m("2", 0, "08:40", 0, a, "metin", "انقطاع الكهرباء في أحياء واسعة من حلب منذ الفجر، والأهالي يشتكون من نقص الوقود للمولدات. أعمل على تقرير من سوق المدينة."),
    m("3", 0, "09:05", 0, b, "foto", "طوابير أمام محطة الوقود في حمص"),
    m("4", 0, "10:30", 1, c, "metin", "اجتماع وزراء الخارجية الأوروبيين في بروكسل يبدأ الساعة 11 بتوقيت غرينتش، وأنتظر تصريحات حول حزمة العقوبات الجديدة."),
    m("5", 0, "11:45", 1, c, "metin", "تم رفع المادة: https://we.tl/t-demo-bruksel"),
    m("6", 0, "12:10", 0, a, "ses"),
    m("7", 0, "12:30", 2, null, "metin", "هل يمكن إرسال جدول الغد؟"),
    m("8", 0, "13:00", 2, d, "metin", "تمام"),
    m("9", 0, "13:20", 0, b, "metin", "المجلس المحلي في حمص يعلن خطة لإعادة تأهيل ثلاث مدارس قبل نهاية الشهر، ومقابلة مع المسؤول غداً صباحاً."),
    m("10", 1, "17:05", 1, c, "belge", undefined, { dosyaAdi: "program-zirve.pdf" }),
    m("11", 1, "18:40", 0, a, "metin", "عودة جزئية للتيار الكهربائي في حلب مساءً، والحكومة تعد بحل خلال أسبوع."),
    m("12", 1, "19:15", 2, null, "metin", "Yarın 09:00 toplantı", { giden: true, numara: "905000000000", ad: undefined }),
    // Haber sayfası için: aynı olayı iki muhabir, "عاجل", devam cümlesi, metinden önce gelen fotoğraf, başka ülkeler.
    m("13", 0, "09:40", 0, b, "metin", "انقطاع الكهرباء مستمر في أحياء واسعة من حلب، وورش الصيانة تعمل على إصلاح خط التغذية الرئيسي."),
    m("14", 0, "13:50", 0, a, "foto"),
    m("15", 0, "13:55", 0, a, "metin", "*عاجل* | قصف مدفعي يستهدف أطراف بلدة في ريف إدلب الجنوبي. الدفاع المدني يتوجه إلى المكان ولا معلومات عن إصابات حتى الآن."),
    m("16", 0, "14:02", 0, a, "metin", "وأضاف الدفاع المدني أن فرقه أخلت ثلاث عائلات من المنطقة القريبة من خط القصف."),
    m("17", 0, "11:10", 1, d, "metin", "آلاف المتظاهرين في باريس يحتجون على قانون التقاعد الجديد. الشرطة أغلقت محطات مترو في وسط العاصمة، والنقابات تدعو إلى إضراب يوم الخميس."),
    m("18", 0, "11:14", 1, d, "video", "https://we.tl/t-demo-paris"),
    m("19", 1, "16:10", 1, c, "metin", "البنك المركزي الأوروبي يبقي أسعار الفائدة دون تغيير. رئيسة البنك تقول إن التضخم يتراجع ببطء، وإن القرار المقبل مرتبط ببيانات الشهر القادم."),
    m("20", 0, "07:50", 2, b, "metin", "مجمع ناصر الطبي في خان يونس يستقبل عشرات الجرحى إثر غارات على غزة منذ الفجر. الأطباء يتحدثون عن نقص حاد في الأدوية ووحدات الدم."),
    m("21", 1, "14:20", 2, a, "metin", "فيضانات في الخرطوم تغمر أحياء قريبة من النيل. السلطات تفتح مدارس لإيواء العائلات المتضررة."),
    m("22", 0, "12:50", 2, d, "metin", "الرئيس اللبناني يستقبل في بيروت وفداً وزارياً لبحث ملف الحدود. مؤتمر صحفي مشترك متوقع مساء اليوم."),
    m("23", 0, "10:05", 0, b, "metin", "وصول قافلة مساعدات إنسانية من 20 شاحنة إلى ريف حمص. الشاحنات تحمل مواد غذائية وأغطية قبل موجة البرد."),
    m("24", 1, "20:30", 0, b, "metin", "الحكومة السورية تعلن رفع رواتب العاملين في قطاع التعليم اعتباراً من الشهر المقبل."),
  ];
};

/** `etkin` kapalıyken okumaz (Dünya masasında sayfayı göremeyen ya da katmanı kapatan). */
export function useWaMesajlari(gun: number, etkin = true): WhatsAppMesaji[] | null {
  const [l, setL] = useState<WhatsAppMesaji[] | null>(null);
  useEffect(() => {
    if (!etkin) return setL(null);
    if (window.__waMesajlari) return setL(window.__waMesajlari);
    if (!GERCEK) return setL(demoMesajlari(getir().kisiler));
    let birak: (() => void) | undefined;
    let iptal = false;
    void firebaseYukle().then((f) => {
      if (!iptal) birak = f.waMesajlariDinle(gun, setL);
    });
    return () => {
      iptal = true;
      birak?.();
    };
  }, [gun, etkin]);
  return l;
}

/*
 * Asistanın okuması (waAnaliz.ts): dinleyici soru sorulunca açılır, on dakika sorulmayınca kapanır; arka arkaya
 * sorular aynı mesajlardan yanıtlanır ve arada gelen mesaj da görünür. `eksik`: sunucu yanıt vermedi, yalnız önbellek.
 */
const BEKLEME = 10 * 60_000;
let acikOkuma: { gun: number; l: WhatsAppMesaji[]; hazir: Promise<boolean>; birak: () => void; bozuk?: boolean; kapat: ReturnType<typeof setTimeout> } | null = null;
/* İlk okuma binlerce mesaj olabilir. Süre dolunca dinleyici kapanmaz: okuma sürer, sonraki soru hazır bulur. */
const OKUMA_SURESI = 25_000;
export const waMesajlariOku = async (gun: number): Promise<{ mesajlar: WhatsAppMesaji[]; eksik: boolean }> => {
  if (window.__waMesajlari) return { mesajlar: window.__waMesajlari, eksik: false };
  if (!GERCEK) return { mesajlar: demoMesajlari(getir().kisiler), eksik: false };
  if (!acikOkuma || acikOkuma.gun < gun || acikOkuma.bozuk) {
    acikOkuma?.birak();
    clearTimeout(acikOkuma?.kapat);
    const f = await firebaseYukle();
    const yeni = { gun, l: [] as WhatsAppMesaji[], hazir: Promise.resolve(false), birak: () => {}, bozuk: false, kapat: undefined as unknown as ReturnType<typeof setTimeout> };
    yeni.hazir = new Promise<boolean>((bit) => {
      yeni.birak = f.waMesajlariDinle(gun, (l) => (yeni.l = l), (geldi) => {
        if (!geldi) yeni.bozuk = true;
        bit(geldi);
      });
    });
    acikOkuma = yeni;
  }
  const o = acikOkuma;
  clearTimeout(o.kapat);
  o.kapat = setTimeout(() => {
    o.birak();
    if (acikOkuma === o) acikOkuma = null;
  }, BEKLEME);
  const geldi = await Promise.race([o.hazir, new Promise<boolean>((bit) => setTimeout(() => bit(false), OKUMA_SURESI))]);
  return { mesajlar: o.l, eksik: !geldi };
};

/** Botun durumu bir kez: mesaj gelmiyorsa asistan "haber yok" demesin. */
export const waDurumOku = async (): Promise<WaDurum | null> => {
  if (!GERCEK) return { nabiz: { ts: new Date().toISOString(), durum: "bagli", sonCanli: new Date().toISOString() }, gruplar: GRUPLAR };
  const f = await firebaseYukle();
  return new Promise((bit) => {
    const birak = f.waDurumDinle((d) => {
      bit(d);
      setTimeout(() => birak(), 0);
    });
    setTimeout(() => bit(null), 6000);
  });
};

/* undefined: yükleniyor; null: bot hiç yazmamış. */
export function useWaDurum(): WaDurum | null | undefined {
  const [d, setD] = useState<WaDurum | null | undefined>(undefined);
  useEffect(() => {
    if (!GERCEK) return setD({ nabiz: { ts: new Date().toISOString(), durum: "bagli", sonCanli: new Date().toISOString() }, gruplar: [...GRUPLAR, { id: "g-aile@g.us", ad: "Aile", uye: 6 }] });
    let birak: (() => void) | undefined;
    let iptal = false;
    void firebaseYukle().then((f) => {
      if (!iptal) birak = f.waDurumDinle(setD);
    });
    return () => {
      iptal = true;
      birak?.();
    };
  }, []);
  return d;
}

export const waAyarOku = async (): Promise<WaAyar> => {
  if (!GERCEK) {
    try {
      const s = localStorage.getItem(DEMO_AYAR);
      if (s) return { ...bosWaAyar(), ...(JSON.parse(s) as Partial<WaAyar>) };
    } catch {
      /* özel pencere */
    }
    return {
      ...bosWaAyar(),
      gruplar: Object.fromEntries(GRUPLAR.map((g) => [g.id, { izle: true, kapsam: "herkes" as const }])),
      hatlar: [
        { id: "h-suriye", ad: "سوريا", gruplar: ["g-suriye@g.us"] },
        { id: "h-avrupa", ad: "أوروبا", gruplar: ["g-avrupa@g.us"] },
      ],
    };
  }
  return { ...bosWaAyar(), ...((await (await firebaseYukle()).waAyarGetir()) ?? {}) };
};

export const waAyarYaz = async (a: Partial<WaAyar>): Promise<void> => {
  if (!GERCEK) {
    const eski = await waAyarOku();
    try {
      localStorage.setItem(DEMO_AYAR, JSON.stringify({ ...eski, ...a }));
    } catch {
      /* özel pencere: yalnız bu oturum */
    }
    return;
  }
  await (await firebaseYukle()).waAyarKaydet(a);
};

export const waBotHesabiOlustur = async () => (await firebaseYukle()).waBotHesabiOlustur();

/*
 * Kayıtlı numaraların özetleri ve muhabir eşlemesi ayardakinden farklıysa yazar (tam yönetici; bot "kayıtlı
 * mı"ya ve gönderiyi hangi muhabirin takibine yazacağına bununla bakar).
 */
// Firestore'dan geri okunan eşlemenin anahtar sırası farklı olabilir: karşılaştırma sıradan bağımsız.
const sirali = (o: Record<string, { id: string; ulke: string }>) => JSON.stringify(Object.keys(o).sort().map((k) => [k, o[k].id, o[k].ulke]));
export const waNumaralariEsitle = async (kisiler: Kisi[], ayar: WaAyar): Promise<string[] | null> => {
  const yeni = await kayitliOzetler(kisiler);
  const muhabirler = await muhabirOzetleri(kisiler, (k) => sehirUlkesi(k.sehir));
  const muhabirIdleri = [...new Set(Object.values(muhabirler).map((x) => x.id))].sort();
  if (yeni.join() === [...(ayar.numaralar ?? [])].sort().join() && sirali(muhabirler) === sirali(ayar.muhabirler ?? {})) return null;
  await waAyarYaz({ numaralar: yeni, muhabirler, muhabirIdleri });
  return yeni;
};
