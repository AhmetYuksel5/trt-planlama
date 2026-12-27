import { imza, benzer, icerir, normal, olaylariKur, siniflandir, type Haber, type Olay } from "./gundem";
import { metinTuru, olayYeri, yerSehri, type OlayTuru, type Yer } from "./harita";
import { sehirUlkesi } from "./etiketler";
import { baglantiAyikla, type Durum, type Kisi, type Ulke } from "./veri";
import { BIRLESTIRME_DK, ilkCumle, isimeYarar, numaraAnahtari, type WaTur, type WhatsAppMesaji } from "./whatsapp";

/*
 * Muhabir hatlarının haber sitesi (kullanıcı: orası haber kaynaklarımdan biri; forum gibi olmasın, aynı haberler,
 * aynı temadakiler, ülkeye göre ayrılmış, kullanıma hazır dursun). Mesajlardan üç adımda: (1) haber parçası: gönderenin
 * haber metni; fotoğrafı, video bağlantısı ve devam cümlesi onun parçası; soru, selam ve koordinasyon haber değil;
 * (2) haber: aynı olayı yazan parçalar tek haberde, Gündem'in olay kuralıyla (gundem.ts → olaylariKur); (3) ülkesi
 * metinde geçen yerden, yoksa konudan, o da yoksa muhabirin ülkesinden; teması haritanın olay türünden. Saf, saklanmaz.
 */

export type WaTema = Exclude<OlayTuru, "diger"> | "ekonomi" | "siyaset" | "diger";
export const WA_TEMALARI: readonly WaTema[] = ["catisma", "siyaset", "toplanti", "insani", "ekonomi", "gosteri", "faaliyet", "afet", "diger"];

export interface HaberParcasi {
  id: string;
  numara: string;
  ad?: string;
  sohbet: string;
  sohbetAdi?: string;
  zaman: string;
  baslik: string;
  govde: string;
  /** Haberin bütün metni (selamsız, işaretsiz): plana ve panoya giden. */
  metin: string;
  acil: boolean;
  mesajlar: WhatsAppMesaji[];
}

export interface WaHaberi {
  id: string;
  baslik: string;
  /** Başlığın altındaki kısa metin: ana parçanın gövdesi, yoksa sonraki gelişme. */
  ozet: string;
  /** En yenisi önce. */
  parcalar: HaberParcasi[];
  numaralar: string[];
  yer?: Yer;
  ulke?: Ulke;
  konular: string[];
  tema: WaTema;
  ilk: string;
  son: string;
  acil: boolean;
  medya: Partial<Record<WaTur, number>>;
  agirlik: number;
}

const SELAM = /^(السلام عليكم|سلام عليكم|و?عليكم السلام|صباح الخير|مساء الخير|مرحبا|مرحباً|تحياتي|تحية طيبة|الزملاء|الزميل|زملائي|أهلا|اهلا)[^\n،,.!]{0,40}([\n،,.!]+|$)/;
const ACIL = /^[\s"'«#|:.\-–—]*(خبر\s+)?(عاجل|breaking|son dakika)[\s"'»|:.\-–—]*/i;
// Kişinin aynı habere eklediği cümle: yeni haber değil, öncekinin devamı.
const DEVAM = /^(و(أ|ا)?(ضاف|شار|وضح|كد)|وقال|وتابع|وذكر|وبحسب|وأفاد|كما |من جهته|من جانبه|من جهتها|يذكر أن|يُذكر أن|يشار إلى)/;
// Haber değil iş konuşması: soru, rica, dosya bildirimi.
export const KOORDINASYON = /(هل يمكن|هل من|ممكن|الرجاء|أرجو|ارجو|يرجى|برجاء|من فضلك|تم رفع|تم إرسال|تم ارسال|المادة جاهزة|رابط المادة|أرسلت|ارسلت|سأرسل|جدول الغد|شكرا|شكراً|تمام)/;
const EMOJI = /^[\s\p{Extended_Pictographic}\uFE0F\u200D\u200E\u200F•▪▫◾◽🔴🔹-]+/u;

/* WhatsApp'ın biçim işaretleri (*kalın*, _eğik_), başlangıçtaki simge, selam ve "عاجل" haberin metni değil. */
export const haberMetni = (ham: string): { metin: string; acil: boolean } => {
  let m = ham
    .replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, "")
    .replace(/(^|[\s(])[*_~]+(\S[^*_~\n]*?)[*_~]+(?=$|[\s).,،:؛!؟])/gm, "$1$2")
    .trim();
  let acil = false;
  for (let i = 0; i < 4; i++) {
    const once = m;
    m = m.replace(EMOJI, "").replace(SELAM, "").trim();
    const a = ACIL.exec(m);
    if (a?.[2]) {
      acil = true;
      m = m.slice(a[0].length).trim();
    }
    if (m === once) break;
  }
  return { metin: m, acil };
};

export const baglantisiz = (m: string) => m.replace(/https?:\/\/\S+/g, " ").trim();
const sozcuk = (m: string) => m.split(/\s+/).filter(Boolean).length;

/** Metin haber mi: bağlantı dışında en az altı sözcük; kısa soru, rica ve dosya bildirimi değil. */
export const haberMi = (ham: string): boolean => {
  const m = baglantisiz(haberMetni(ham).metin);
  const n = sozcuk(m);
  if (n < 6) return false;
  if (/[؟?]\s*$/.test(m) && n < 20) return false;
  return !(KOORDINASYON.test(m) && n < 16);
};

/* İlk cümle başlık (sonundaki nokta düşer), kalanı gövde; uzun cümle kesilirse gövde metnin bütünü, hiçbir şey kaybolmaz. */
export const baslikVeGovde = (metin: string): [string, string] => {
  const [ilk, kalan] = ilkCumle(metin);
  return ilk.endsWith("…") ? [ilk, metin] : [ilk.replace(/[.۔]+$/, ""), kalan];
};

/* Mesajlardan haber parçaları, zaman sırasıyla. Haberi olmayan fotoğraf ya da bağlantı atılmaz: `medyalar`da. */
export const haberParcalari = (l: WhatsAppMesaji[]): { parcalar: HaberParcasi[]; medyalar: WhatsAppMesaji[] } => {
  const pencere = BIRLESTIRME_DK * 60_000;
  const parcalar: HaberParcasi[] = [];
  const medyalar: WhatsAppMesaji[] = [];
  const son = new Map<string, HaberParcasi>();
  // Metninden önce gönderilen fotoğraf da o haberin: sahibi çıkana kadar bekler.
  const bekleyen = new Map<string, WhatsAppMesaji[]>();
  for (const m of l.filter((x) => !x.giden).sort((a, b) => a.zaman.localeCompare(b.zaman))) {
    const kim = `${m.numara}|${m.sohbet}`;
    const s = son.get(kim);
    const yakin = !!s && Date.parse(m.zaman) - Date.parse(s.mesajlar[s.mesajlar.length - 1].zaman) <= pencere;
    const { metin, acil } = haberMetni(m.metin ?? "");
    const haber = haberMi(m.metin ?? "");
    if (haber && !(yakin && DEVAM.test(metin))) {
      const temiz = baglantisiz(metin);
      const [baslik, govde] = baslikVeGovde(temiz);
      const oncekiler = (bekleyen.get(kim) ?? []).filter((x) => Date.parse(m.zaman) - Date.parse(x.zaman) <= pencere);
      medyalar.push(...(bekleyen.get(kim) ?? []).filter((x) => !oncekiler.includes(x)));
      bekleyen.delete(kim);
      const p: HaberParcasi = { id: m.id, numara: m.numara, ad: m.ad, sohbet: m.sohbet, sohbetAdi: m.sohbetAdi, zaman: m.zaman, baslik, govde, metin: temiz, acil, mesajlar: [...oncekiler, m] };
      parcalar.push(p);
      son.set(kim, p);
    } else if (yakin && (haber || isimeYarar(m))) {
      s.mesajlar.push(m);
      if (haber || (metin && m.tur !== "metin" && sozcuk(baglantisiz(metin)) >= 3)) {
        s.govde = [s.govde, baglantisiz(metin)].filter(Boolean).join("\n\n");
        if (haber) s.metin = `${s.metin}\n\n${baglantisiz(metin)}`;
      }
    } else if (m.tur === "foto" || m.tur === "video" || m.tur === "belge" || baglantiAyikla(m.metin ?? "").length) bekleyen.set(kim, [...(bekleyen.get(kim) ?? []), m]);
  }
  for (const x of bekleyen.values()) medyalar.push(...x);
  return { parcalar, medyalar: medyalar.sort((a, b) => b.zaman.localeCompare(a.zaman)) };
};

/* Avrupa ya da BM geneli haber: yazan muhabirin ülkesine yazılmaz (Beyrut'taki muhabirin faiz haberi Lübnan değil). */
export const ULKE_USTU = /أوروب|الأمم المتحدة|مجلس الأمن|حلف الناتو|الناتو|مجموعة السبع/;

const EKONOMI = ["اقتصاد", "الاقتصاد", "أسعار", "الأسعار", "الوقود", "كهرباء", "الكهرباء", "نفط", "النفط", "البنك المركزي", "العملة", "الدولار", "تضخم", "التضخم", "تجارة", "استثمار", "الموازنة", "رواتب", "الرواتب", "economy", "inflation"];
const SIYASET = ["الحكومة", "حكومة", "الرئيس", "الوزراء", "وزير", "البرلمان", "المجلس", "تصريحات", "العقوبات", "اتفاق", "قانون", "المعارضة", "government", "president", "minister", "sanctions"];
/* Haritanın türü yoksa ekonomi ve siyaset sözcükleri; haritaya eklenmedi (orada işaret biçimi olan türler). */
export const haberTemasi = (metin: string): WaTema => {
  const t = metinTuru(metin);
  if (t !== "diger") return t;
  const n = normal(metin);
  const var_ = (l: string[]) => l.some((s) => icerir(n, s));
  return var_(EKONOMI) ? "ekonomi" : var_(SIYASET) ? "siyaset" : "diger";
};

export const waHaberleri = (l: WhatsAppMesaji[], d: Pick<Durum, "sehirler">, kisiler: Map<string, Kisi>): { haberler: WaHaberi[]; medyalar: WhatsAppMesaji[] } => {
  // Kayıtlı ama muhabir olmayan (planlamacı, masa) grupta iş konuşur; kayıtsız muhabir olabilir, kalır.
  const muhabirden = l.filter((m) => {
    const k = kisiler.get(numaraAnahtari(m.numara));
    return !k || k.birim === "muhabir";
  });
  const { parcalar, medyalar } = haberParcalari(muhabirden);
  const parca = new Map(parcalar.map((p) => [p.id, p]));
  const olaylar: Olay[] = olaylariKur(parcalar.map((p): Haber => ({ baslik: p.baslik, ozet: p.govde, baglanti: p.id, zaman: p.zaman, kaynakId: p.numara, kaynak: p.numara })));
  const haberler = olaylar.map((o): WaHaberi => {
    const ps = o.haberler.map((h) => parca.get(h.baglanti)!).sort((a, b) => b.zaman.localeCompare(a.zaman));
    // Başlık en dolu parçanın: son satır "gelişme" olabilir ama okuyan haberi baştan görsün.
    const ana = [...ps].sort((a, b) => Number(b.acil) - Number(a.acil) || Math.min(b.govde.length, 200) - Math.min(a.govde.length, 200) || b.zaman.localeCompare(a.zaman))[0];
    const yer = olayYeri(o, d);
    const muhabir = kisiler.get(numaraAnahtari(ana.numara));
    const medya: Partial<Record<WaTur, number>> = {};
    for (const p of ps) for (const m of p.mesajlar) if (m.tur !== "metin") medya[m.tur] = (medya[m.tur] ?? 0) + 1;
    return {
      id: ps[ps.length - 1].id,
      baslik: ana.baslik,
      ozet: ana.govde || ps.find((p) => p !== ana)?.baslik || "",
      parcalar: ps,
      numaralar: [...new Set(ps.map((p) => p.numara))],
      ...(yer?.tur === "yer" && { yer: yerSehri(yer.yer) }),
      ulke: yer?.tur === "yer" ? yer.yer.ulke : (yer?.ulke ?? (muhabir && !ULKE_USTU.test(`${ana.baslik} ${ana.govde}`) ? (sehirUlkesi(muhabir.sehir) as Ulke) : undefined)),
      konular: o.konular,
      tema: haberTemasi(ps.map((p) => `${p.baslik} ${p.govde}`).join(" ")),
      ilk: o.ilk,
      son: o.son,
      acil: ps.some((p) => p.acil),
      medya,
      agirlik: o.agirlik,
    };
  });
  return { haberler, medyalar };
};

/* Sıra: tazelik önde (yarılanma birkaç saat), sonra ağır sözcük ve bölge, birden çok muhabir, gelişme sayısı, "عاجل". */
export const haberPuani = (h: WaHaberi, simdi: number): number => {
  const saat = Math.max(0, simdi - Date.parse(h.son)) / 3600_000;
  return 12 * Math.exp(-saat / 9) + Math.min(h.agirlik, 12) * 0.8 + (h.numaralar.length - 1) * 2 + Math.min(h.parcalar.length - 1, 4) + (h.acil && saat < 6 ? 5 : 0) + (h.ozet ? 1 : 0);
};

export type HaberAyrimi = "ulke" | "tema";
export interface HaberBolumu {
  anahtar: string;
  haberler: WaHaberi[];
}
export const bolumAnahtari = (h: WaHaberi, a: HaberAyrimi): string => (a === "ulke" ? (h.ulke ?? "diger") : h.tema);

/* Ön sayfa: manşet, altındaki dört haber, son dakika sütunu ve bölümler (en hareketlisi önce, "diğer" en sonda). */
export const onSayfa = (haberler: WaHaberi[], a: HaberAyrimi, simdi: number) => {
  const sirali = [...haberler].sort((x, y) => haberPuani(y, simdi) - haberPuani(x, simdi) || y.son.localeCompare(x.son));
  const [manset, ...gerisi] = sirali;
  const ikinciler = gerisi.slice(0, 4);
  const ustte = new Set([manset, ...ikinciler]);
  const m = new Map<string, WaHaberi[]>();
  for (const h of sirali) m.set(bolumAnahtari(h, a), [...(m.get(bolumAnahtari(h, a)) ?? []), h]);
  const bolumler: HaberBolumu[] = [...m.entries()].map(([anahtar, l]) => ({ anahtar, haberler: l })).sort((x, y) => Number(x.anahtar === "diger") - Number(y.anahtar === "diger") || y.haberler.length - x.haberler.length || haberPuani(y.haberler[0], simdi) - haberPuani(x.haberler[0], simdi));
  return { manset, ikinciler, sonlar: [...haberler].sort((x, y) => y.son.localeCompare(x.son)).slice(0, 7), bolumler, sutunlar: bolumler.map((b) => ({ ...b, haberler: b.haberler.filter((h) => !ustte.has(h)) })).filter((b) => b.haberler.length) };
};

export const haberAra = (l: WaHaberi[], q: string) => {
  const s = normal(q.trim());
  return s ? l.filter((h) => h.parcalar.some((p) => normal(`${p.baslik} ${p.govde} ${p.ad ?? ""} ${p.sohbetAdi ?? ""}`).includes(s))) : l;
};

/* Aynı ülkenin ve temanın öbür haberleri; ikisi de tutan önce. */
export const ilgiliHaberler = (h: WaHaberi, l: WaHaberi[]) =>
  l
    .filter((x) => x.id !== h.id)
    .map((x) => ({ x, p: Number(!!h.ulke && x.ulke === h.ulke) * 2 + Number(x.tema === h.tema && h.tema !== "diger") }))
    .filter(({ p }) => p >= 2)
    .sort((a, b) => b.p - a.p || b.x.son.localeCompare(a.x.son))
    .slice(0, 4)
    .map(({ x }) => x);

/** Haber açık bir planda zaten var mı (bugün ve sonrası): iki kez eklenmesin. */
export const haberPlanda = (h: WaHaberi, planImzalari: Set<string>[]) => {
  const i = imza(h.baslik);
  return planImzalari.some((x) => benzer(x, i));
};

/* Plana giden hazır metin: başlığın alındığı parçanın bütünü. Yer ayrı alanda, çıktıda "YER / metin". */
export const planMetniHazir = (h: WaHaberi) => (h.parcalar.find((p) => p.baslik === h.baslik) ?? h.parcalar[0]).metin.replace(/\s*\n+\s*/g, " ").trim();
/** Başlığı haberle aynı konuda olan plan başlığı (önerilen; kişi değiştirir). */
export const uyanBaslik = <T extends { id: string; ad: string }>(h: WaHaberi, basliklar: T[]): string => basliklar.find((b) => siniflandir(b.ad).konular.some((k) => h.konular.includes(k)))?.id ?? "";
