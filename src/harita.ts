import { oneriYapildi } from "./oneriPlanlari";
import { icerir, konuBul, normal, type Olay } from "./gundem";
import { metin } from "./dil";
import { kisiBugunDurumu } from "./muhabirIletisim";
import { muhabirDurumu } from "./muhabirDurumu";
import { gunEkle } from "./tarih";
import { yaklasanlar } from "./takvim";
import { aralikta as ajandaAraliginda } from "./ajanda";
import { KASABALAR, MEKANLAR, type MekanKaydi } from "./mekanlar";
import { SEHIRLER, type AjandaKaydi, type Gelisme, type NextDayPlan, type Durum, type Faaliyet, type FaaliyetTuru, type Kisi, type OneriDurum, type Paket, type Sehir, type Ulke, type YerlesikSehir } from "./veri";

/*
 * Dünya masası (kullanıcı: muhabirler farklı yerlerde, bize akan haber akışı
 * ve olaylar harita üzerinde; toplantı da ileride haritadan). Üç katman:
 * gündem akışındaki olaylar, muhabirlerimiz, planımız. Hiçbiri saklanmaz:
 * olay gündem takibinin okuduğu haberlerden (gundem.ts → olaylariKur), muhabir
 * ve iş kayıttan. Konumlar sabit tablo; ücretli adres servisi yok.
 */

export type Konum = [lon: number, lat: number];

/* Yerleşik şehirlerin konumu (boylam, enlem). */
export const SEHIR_KONUM: Record<YerlesikSehir, Konum> = {
  gazze: [34.47, 31.5], kudus: [35.22, 31.78], ramallah: [35.2, 31.9], beyrut: [35.5, 33.89], sam: [36.29, 33.51],
  halep: [37.16, 36.2], kahire: [31.24, 30.04], bagdat: [44.36, 33.31], erbil: [44.01, 36.19], amman: [35.93, 31.95],
  doha: [51.53, 25.29], riyad: [46.72, 24.71], sana: [44.21, 15.37], hartum: [32.56, 15.5], trablus: [13.19, 32.89],
  tunus: [10.18, 36.8], rabat: [-6.84, 34.02], istanbul: [28.98, 41.01], ankara: [32.85, 39.93], tahran: [51.39, 35.69],
  kiev: [30.52, 50.45], washington: [-77.04, 38.9], newyork: [-74.0, 40.71], bruksel: [4.35, 50.85], londra: [-0.13, 51.51],
  elhalil: [35.1, 31.53], nablus: [35.26, 32.22], musul: [43.13, 36.34], portsudan: [37.22, 19.62], maskat: [58.41, 23.59],
  kuveyt: [47.98, 29.38], cezayir: [3.06, 36.75], nuaksot: [-15.98, 18.08], mogadisu: [45.32, 2.05], encamena: [15.04, 12.13],
  addisababa: [38.76, 9.03], islamabad: [73.05, 33.68], kabil: [69.21, 34.56], moskova: [37.62, 55.75], paris: [2.35, 48.86],
  madrid: [-3.7, 40.42], amsterdam: [4.9, 52.37], saraybosna: [18.41, 43.86], saopaulo: [-46.63, -23.55], buenosaires: [-58.38, -34.6],
};

/*
 * Ülkenin haritadaki kimliği (world-atlas, ISO 3166 sayısal) ve kabaca orta
 * noktası: kayda eklenen şehrin konumu yoksa ve olay yalnız ülke düzeyinde
 * bilinince oraya konur.
 */
export const ULKE_HARITA: Record<Ulke, { iso: string; orta: Konum }> = {
  filistin: { iso: "275", orta: [34.9, 31.9] }, lubnan: { iso: "422", orta: [35.85, 33.9] }, suriye: { iso: "760", orta: [38.5, 35.0] },
  misir: { iso: "818", orta: [30.0, 26.5] }, irak: { iso: "368", orta: [43.7, 33.0] }, urdun: { iso: "400", orta: [36.5, 31.2] },
  katar: { iso: "634", orta: [51.2, 25.3] }, suudi: { iso: "682", orta: [45.0, 24.0] }, yemen: { iso: "887", orta: [47.5, 15.6] },
  sudan: { iso: "729", orta: [30.0, 15.5] }, libya: { iso: "434", orta: [17.5, 27.0] }, tunus: { iso: "788", orta: [9.5, 34.0] },
  fas: { iso: "504", orta: [-6.5, 31.8] }, turkiye: { iso: "792", orta: [35.0, 39.0] }, iran: { iso: "364", orta: [53.7, 32.4] },
  ukrayna: { iso: "804", orta: [31.2, 49.0] }, abd: { iso: "840", orta: [-98.5, 39.5] }, belcika: { iso: "056", orta: [4.6, 50.6] },
  ingiltere: { iso: "826", orta: [-1.8, 52.8] }, umman: { iso: "512", orta: [57.0, 21.0] }, kuveyt: { iso: "414", orta: [47.6, 29.3] },
  cezayir: { iso: "012", orta: [2.6, 28.0] }, moritanya: { iso: "478", orta: [-10.9, 20.3] }, somali: { iso: "706", orta: [45.0, 5.5] },
  cad: { iso: "148", orta: [18.7, 15.4] }, etiyopya: { iso: "231", orta: [39.6, 8.6] }, pakistan: { iso: "586", orta: [69.3, 30.4] },
  afganistan: { iso: "004", orta: [66.0, 33.9] }, rusya: { iso: "643", orta: [44.0, 55.0] }, fransa: { iso: "250", orta: [2.4, 46.6] },
  ispanya: { iso: "724", orta: [-3.7, 40.2] }, hollanda: { iso: "528", orta: [5.3, 52.1] }, bosna: { iso: "070", orta: [17.8, 44.2] },
  brezilya: { iso: "076", orta: [-51.9, -10.8] }, arjantin: { iso: "032", orta: [-64.0, -34.0] }, bae: { iso: "784", orta: [54.3, 23.9] },
  bahreyn: { iso: "048", orta: [50.55, 26.05] }, almanya: { iso: "276", orta: [10.4, 51.1] }, azerbaycan: { iso: "031", orta: [47.6, 40.3] },
};

/** Haritadaki ülke yolundan (ISO sayısal) kayıttaki ülkeye: ülkeye basınca ülke kartı açılır. */
export const ISO_ULKE: ReadonlyMap<string, Ulke> = new Map((Object.keys(ULKE_HARITA) as Ulke[]).map((u) => [ULKE_HARITA[u].iso, u]));

/*
 * Şehir listesinde olmayan, haberde sık geçen yerler (kasaba, kamp, liman).
 * Arapça adlar eşleşmede normalleştirilir (gundem.ts → icerir). Başka anlamı
 * olan adlar yazılmadı: "صور" (resimler) Lübnan'ın Sur'u değil, "الأبيض"
 * (beyaz: "البيت الأبيض") El-Ubeyyid değil.
 */
const EK_YERLER: { id: string; ar: string; tr: string; en: string[]; konum: Konum; ulke: Ulke }[] = [
  { id: "hanyunus", ar: "خان يونس", tr: "Han Yunus", en: ["khan younis", "khan yunis"], konum: [34.3, 31.35], ulke: "filistin" },
  { id: "refah", ar: "رفح", tr: "Refah", en: ["rafah"], konum: [34.25, 31.28], ulke: "filistin" },
  { id: "deyrelbelah", ar: "دير البلح", tr: "Deyr el-Belah", en: ["deir al-balah", "deir el-balah"], konum: [34.35, 31.42], ulke: "filistin" },
  { id: "cabalya", ar: "جباليا", tr: "Cebaliye", en: ["jabalia", "jabaliya"], konum: [34.48, 31.53], ulke: "filistin" },
  { id: "beytlahiya", ar: "بيت لاهيا", tr: "Beyt Lahiya", en: ["beit lahia", "beit lahiya"], konum: [34.5, 31.55], ulke: "filistin" },
  { id: "nusayrat", ar: "النصيرات", tr: "Nusayrat", en: ["nuseirat"], konum: [34.39, 31.45], ulke: "filistin" },
  { id: "cenin", ar: "جنين", tr: "Cenin", en: ["jenin"], konum: [35.3, 32.46], ulke: "filistin" },
  { id: "tulkerim", ar: "طولكرم", tr: "Tulkerim", en: ["tulkarm", "tulkarem"], konum: [35.03, 32.31], ulke: "filistin" },
  { id: "tubas", ar: "طوباس", tr: "Tubas", en: ["tubas"], konum: [35.37, 32.32], ulke: "filistin" },
  { id: "beytlahim", ar: "بيت لحم", tr: "Beytüllahim", en: ["bethlehem"], konum: [35.2, 31.7], ulke: "filistin" },
  { id: "sur", ar: "مدينة صور", tr: "Sur", en: ["tyre"], konum: [35.2, 33.27], ulke: "lubnan" },
  { id: "nebatiye", ar: "النبطية", tr: "Nebatiye", en: ["nabatieh", "nabatiyeh"], konum: [35.48, 33.38], ulke: "lubnan" },
  { id: "sayda", ar: "صيدا", tr: "Sayda", en: ["sidon"], konum: [35.37, 33.56], ulke: "lubnan" },
  { id: "baalbek", ar: "بعلبك", tr: "Baalbek", en: ["baalbek"], konum: [36.21, 34.0], ulke: "lubnan" },
  { id: "humus", ar: "حمص", tr: "Humus", en: ["homs"], konum: [36.72, 34.73], ulke: "suriye" },
  { id: "hama", ar: "حماة", tr: "Hama", en: ["hama"], konum: [36.75, 35.13], ulke: "suriye" },
  { id: "idlib", ar: "إدلب", tr: "İdlib", en: ["idlib"], konum: [36.63, 35.93], ulke: "suriye" },
  { id: "lazkiye", ar: "اللاذقية", tr: "Lazkiye", en: ["latakia"], konum: [35.78, 35.52], ulke: "suriye" },
  { id: "dera", ar: "درعا", tr: "Dera", en: ["daraa", "deraa"], konum: [36.1, 32.62], ulke: "suriye" },
  { id: "deyrezzor", ar: "دير الزور", tr: "Deyr ez-Zor", en: ["deir ez-zor", "deir ezzor", "deir el-zour"], konum: [40.14, 35.33], ulke: "suriye" },
  { id: "rakka", ar: "الرقة", tr: "Rakka", en: ["raqqa"], konum: [39.01, 35.95], ulke: "suriye" },
  { id: "hasake", ar: "الحسكة", tr: "Haseke", en: ["hasakah", "hasaka"], konum: [40.75, 36.5], ulke: "suriye" },
  { id: "kamisli", ar: "القامشلي", tr: "Kamışlı", en: ["qamishli"], konum: [41.23, 37.05], ulke: "suriye" },
  { id: "basra", ar: "البصرة", tr: "Basra", en: ["basra"], konum: [47.78, 30.5], ulke: "irak" },
  { id: "kerkuk", ar: "كركوك", tr: "Kerkük", en: ["kirkuk"], konum: [44.39, 35.47], ulke: "irak" },
  { id: "suleymaniye", ar: "السليمانية", tr: "Süleymaniye", en: ["sulaymaniyah"], konum: [45.43, 35.56], ulke: "irak" },
  { id: "felluce", ar: "الفلوجة", tr: "Felluce", en: ["fallujah"], konum: [43.78, 33.35], ulke: "irak" },
  { id: "fasir", ar: "الفاشر", tr: "El-Faşir", en: ["el fasher", "al-fashir", "el-fasher", "fasher"], konum: [25.35, 13.63], ulke: "sudan" },
  { id: "nyala", ar: "نيالا", tr: "Nyala", en: ["nyala"], konum: [24.88, 12.05], ulke: "sudan" },
  { id: "vedmedeni", ar: "ود مدني", tr: "Vad Medeni", en: ["wad madani", "wad medani"], konum: [33.52, 14.4], ulke: "sudan" },
  { id: "omdurman", ar: "أم درمان", tr: "Ummdurman", en: ["omdurman"], konum: [32.48, 15.65], ulke: "sudan" },
  { id: "darfur", ar: "دارفور", tr: "Darfur", en: ["darfur"], konum: [24.5, 13.5], ulke: "sudan" },
  { id: "hudeyde", ar: "الحديدة", tr: "Hudeyde", en: ["hodeidah", "hudaydah"], konum: [42.95, 14.8], ulke: "yemen" },
  { id: "aden", ar: "عدن", tr: "Aden", en: ["aden"], konum: [45.03, 12.79], ulke: "yemen" },
  { id: "taiz", ar: "تعز", tr: "Taiz", en: ["taiz"], konum: [44.02, 13.58], ulke: "yemen" },
  { id: "marib", ar: "مأرب", tr: "Marib", en: ["marib"], konum: [45.32, 15.46], ulke: "yemen" },
  { id: "bingazi", ar: "بنغازي", tr: "Bingazi", en: ["benghazi"], konum: [20.07, 32.12], ulke: "libya" },
  { id: "misrata", ar: "مصراتة", tr: "Misrata", en: ["misrata", "misurata"], konum: [15.09, 32.38], ulke: "libya" },
  { id: "sirt", ar: "سرت", tr: "Sirte", en: ["sirte"], konum: [16.59, 31.21], ulke: "libya" },
  { id: "harkov", ar: "خاركيف", tr: "Harkov", en: ["kharkiv", "kharkov"], konum: [36.23, 49.99], ulke: "ukrayna" },
  { id: "odesa", ar: "أوديسا", tr: "Odesa", en: ["odesa", "odessa"], konum: [30.73, 46.48], ulke: "ukrayna" },
  { id: "zaporijya", ar: "زابوريجيا", tr: "Zaporijya", en: ["zaporizhzhia"], konum: [35.14, 47.84], ulke: "ukrayna" },
  { id: "donetsk", ar: "دونيتسك", tr: "Donetsk", en: ["donetsk"], konum: [37.8, 48.0], ulke: "ukrayna" },
  { id: "isfahan", ar: "أصفهان", tr: "İsfahan", en: ["isfahan"], konum: [51.67, 32.65], ulke: "iran" },
  { id: "kandahar", ar: "قندهار", tr: "Kandahar", en: ["kandahar"], konum: [65.71, 31.63], ulke: "afganistan" },
  { id: "kudus2", ar: "الأقصى", tr: "Kudüs", en: ["al-aqsa", "al aqsa"], konum: [35.23, 31.78], ulke: "filistin" },
];

/** Haritada bir yer: yerleşik şehir, kayda eklenen şehir ya da listedeki kasaba. */
export interface Yer {
  anahtar: string;
  ad: { ar: string; tr: string; en: string };
  konum: Konum;
  /** Yok: olay kayıtta olmayan bir ülkede (haberden okunan yer). */
  ulke?: Ulke;
  /** Kayıttaki şehir (muhabirin ve işin yeri) ise kimliği. */
  sehir?: Sehir;
  /** Konum ülkenin ortasından (kayda eklenen şehrin konumu yok). */
  yaklasik?: true;
  /** Yer kesin değil: çevresi (km). Haritada geniş daire (haberden okunan bölge ya da bulunamayan köyün ilçesi). */
  cap?: number;
  /** Şehrin içindeki mekân (hastane, meydan, sınır kapısı) ise şehri. */
  icinde?: Yer;
}

/** Yazıda "YER /": mekânın değil şehrinin adı, kurumun biçimi. */
export const yerSehri = (y: Yer): Yer => y.icinde ?? y;

export const sehirYeri = (d: Pick<Durum, "sehirler">, s: Sehir): Yer => {
  if (s in SEHIR_KONUM) {
    const y = s as YerlesikSehir;
    return { anahtar: s, ad: { ar: metin(`s_${y}`, "ar"), tr: metin(`s_${y}`, "tr"), en: metin(`s_${y}`, "en") }, konum: SEHIR_KONUM[y], ulke: SEHIRLER[y], sehir: s };
  }
  const t = d.sehirler?.find((x) => x.id === s);
  const ulke = t?.ulke ?? "turkiye";
  const ar = t?.ad.ar ?? s;
  return { anahtar: s, ad: { ar, tr: t?.ad.tr || ar, en: t?.ad.en || ar }, konum: ULKE_HARITA[ulke].orta, ulke, sehir: s, yaklasik: true };
};

/* Ad listesi: yerleşik şehirler (Arapça, İngilizce adları dil.ts'ten) ve kasabalar; uzun ad önce ("خان يونس" "يونس"ten önce). */
interface YerAdi {
  yer: Yer;
  adlar: string[];
  /** Kasaba şehirden belirli: "خان يونس جنوب غزة"de olay Han Yunus'ta. */
  kasaba: boolean;
}
let adListesi: YerAdi[] | null = null;
const yerAdlari = (): YerAdi[] => {
  if (adListesi) return adListesi;
  const l: YerAdi[] = [];
  for (const s of Object.keys(SEHIR_KONUM) as YerlesikSehir[]) {
    const y = sehirYeri({}, s);
    l.push({ yer: y, adlar: [y.ad.ar, y.ad.en.toLowerCase()], kasaba: false });
  }
  for (const k of EK_YERLER)
    l.push({ yer: { anahtar: k.id === "kudus2" ? "kudus" : k.id, ad: { ar: k.id === "kudus2" ? metin("s_kudus", "ar") : k.ar, tr: k.tr, en: k.en[0] }, konum: k.konum, ulke: k.ulke, ...(k.id === "kudus2" && { sehir: "kudus" }) }, adlar: [k.ar, ...k.en], kasaba: k.id !== "kudus2" });
  for (const k of KASABALAR) l.push({ yer: { anahtar: k.id, ad: { ar: k.ad, tr: k.tr, en: k.en[0] ?? k.tr }, konum: k.konum, ulke: k.ulke }, adlar: [...k.ar, ...k.en], kasaba: true });
  return (adListesi = l);
};
const listedekiYer = (anahtar: string): Yer | undefined => yerAdlari().find((y) => y.yer.anahtar === anahtar)?.yer;

/* --- Mekân: şehrin hangi bölgesi --- */

const MEKAN_KM = 60;
/* Sözcük başka anlamda: "الحد الأقصى" (azami), örgüt ve harekât adları. */
const DEGIL = /(?:لل|بال|ال)?حد الاقصي|(?:(?:مستشفي|كتائب) )?شهداء الاقصي|طوفان الاقصي/g;
const KURUM_ONCESI = /(?:^|\s)(?:في|امام|داخل|خارج|الي|من|قرب|محيط|قباله|at|in|inside|outside|near|to|from)\s+(?:the\s+)?$/;
const mekanYeri = (m: MekanKaydi): Yer => {
  const icinde = listedekiYer(m.sehir)!;
  return { anahtar: `m:${m.id}`, ad: { ar: m.ar[0], tr: m.tr, en: m.tr }, konum: m.konum, ulke: icinde.ulke, icinde };
};
/** Metindeki mekân, en uzun adlı olan. Haberin şehri biliniyorsa mekân o şehirde (60 km) olmalı: "إسطنبول … الأزهر" Kahire değil. */
export const mekanBul = (metin: string, sehir?: Yer): Yer | undefined => {
  const uygun = MEKANLAR.flatMap((m) => {
    const yer = mekanYeri(m);
    if (sehir ? km(sehir.konum, m.konum) > MEKAN_KM && sehir.anahtar !== m.sehir : m.tip === "sehirli") return [];
    const n = m.id === "aksahastane" ? metin : metin.replace(DEGIL, " ");
    const ad = [...m.ar, ...m.en, m.tr.toLowerCase()].filter((a) => icerir(n, a)).sort((a, b) => b.length - a.length)[0];
    if (!ad) return [];
    if (m.tip === "kurum") {
      const s = normal(ad);
      const i = n.indexOf(s);
      if (!KURUM_ONCESI.test(n.slice(0, i)) && !/[بل]$/.test(n.slice(0, i))) return [];
    }
    return [{ yer, boy: ad.length }];
  });
  return uygun.sort((a, b) => b.boy - a.boy)[0]?.yer;
};

/* Yer adının önünde duran, adın kendisi olmayan sözler. */
const YER_SOZU = /^(?:مدينه|بلده|قريه|ضاحيه|حي|منطقه|محافظه|ولايه|مديريه|قضاء|city of|town of|village of)\s+/;
/**
 * Adı tam bu olan hazır yer (şehir, kasaba, mekân). `ulkeBelli` iken ülkesi tutmalı: haberden okunan "Tripoli, LB"
 * Libya'nın Trablus'u değil. Kudüs ve çevresi iki ülke koduyla da yazılıyor; orada kod çağıranda çözülemez, ad yeter.
 */
export const adliYer = (adlar: (string | undefined)[], ulke: Ulke | undefined, ulkeBelli: boolean): Yer | undefined => {
  const l = adlar.filter((x): x is string => !!x?.trim()).flatMap((x) => [normal(x), normal(x).replace(YER_SOZU, "")]);
  const uyar = (a: string) => l.includes(normal(a));
  const ulkede = (y: Yer) => (!ulkeBelli ? true : ulke ? y.ulke === ulke : y.ulke === "filistin");
  return yerAdlari().find((y) => ulkede(y.yer) && y.adlar.some((a) => a && uyar(a)))?.yer ?? MEKANLAR.map((m) => ({ m, y: mekanYeri(m) })).find(({ m, y }) => ulkede(y) && [...m.ar, ...m.en].some(uyar))?.y;
};

/* Kısa biçim; mekân varsa o, yoksa şehir. */
const mekanla = (sehir: Yer | undefined, basliklar: string[], ozetler: string[]): Yer | undefined => {
  for (const l of [basliklar, ozetler])
    for (const m of l) {
      const y = mekanBul(m, sehir);
      if (y) return y;
    }
  return sehir;
};

export type OlayYeri = { tur: "yer"; yer: Yer } | { tur: "ulke"; ulke: Ulke } | null;

/*
 * Olayın yeri metinden: başlıklarda geçen yer adı, en çok başlıkta geçen;
 * eşitse kasaba (daha belirli), sonra "في / in" ile geçen ("Gaza talks in Cairo" Kahire'de), sonra ilk geçen. Başlıkta yoksa özetlere
 * bakılır. Şehrin içindeki mekân geçiyorsa (mekanlar.ts) nokta oraya konur. Hiç
 * yoksa konunun ülkesi (ülke düzeyi). Kesin değil: yer metinden.
 */
const yerinde = (m: string, ad: string) => {
  const s = normal(ad);
  const i = m.indexOf(s);
  return i > 0 && /(?:^|\s)(?:في|in|at)\s+$/.test(m.slice(0, i).replace(/ال$/, "")) || (i > 0 && /(?:^|\s)ب$/.test(m.slice(0, i)));
};
/* Olayın yeri haberlerinden ve eklenen şehirlerden çıkar: aynı haberli olayda yeniden aranmaz (200 yer adı × her haber). */
const yerOnbellegi = new WeakMap<object, Map<string, OlayYeri>>();
const SEHIRSIZ = {};
export const olayYeri = (o: Olay, d: Pick<Durum, "sehirler"> = {}): OlayYeri => {
  const kok = d.sehirler ?? SEHIRSIZ;
  let m = yerOnbellegi.get(kok);
  if (!m) yerOnbellegi.set(kok, (m = new Map()));
  const a = `${o.konular.join()}|${o.haberler.map((h) => `${h.baglanti}~${h.baslik.length}~${h.ozet?.length ?? 0}`).join("|")}`;
  let y = m.get(a);
  if (y === undefined) {
    if (m.size > 4000) m.clear();
    m.set(a, (y = olayYeriBul(o, d)));
  }
  return y;
};
const olayYeriBul = (o: Olay, d: Pick<Durum, "sehirler">): OlayYeri => {
  const basliklar = o.haberler.map((h) => normal(h.baslik));
  const ozetler = o.haberler.map((h) => normal(h.ozet ?? ""));
  const say = (metinler: string[]) => {
    const sonuc: { y: YerAdi; n: number; i: number; icinde: boolean }[] = [];
    yerAdlari().forEach((y, i) => {
      const n = metinler.filter((m) => y.adlar.some((a) => a && icerir(m, a))).length;
      if (n) sonuc.push({ y, n, i, icinde: metinler.some((m) => y.adlar.some((a) => a && yerinde(m, a))) });
    });
    return sonuc.sort((a, b) => b.n - a.n || Number(b.y.kasaba) - Number(a.y.kasaba) || Number(b.icinde) - Number(a.icinde) || a.i - b.i);
  };
  const yalin = (l: string[]) => l.map((m) => m.replace(DEGIL, " "));
  const bulunan = say(yalin(basliklar))[0] ?? say(yalin(ozetler))[0];
  // Kayda eklenen şehir de aranır (Arapça adıyla): muhabirin şehri haberde geçebilir.
  if (!bulunan) {
    const ek = (d.sehirler ?? []).find((s) => s.ad.ar && basliklar.some((m) => icerir(m, s.ad.ar)));
    if (ek) return { tur: "yer", yer: sehirYeri(d, ek.id) };
  }
  const yer = mekanla(bulunan?.y.yer, basliklar, ozetler);
  if (yer) return { tur: "yer", yer };
  const ulke = o.konular.flatMap((k) => konuBul(k)?.ulkeler ?? [])[0];
  return ulke ? { tur: "ulke", ulke } : null;
};

/*
 * Serbest metindeki yer (takvimdeki faaliyetin şehri, ajandanın yeri, gelişmenin "YER /" başı): olayYeri'nin
 * aynı ad listesi, en uzun ad önce ("خان يونس" "يونس"ten önce). Kayda eklenen şehir de aranır.
 */
export const metinYeri = (m: string | undefined, d: Pick<Durum, "sehirler"> = {}): Yer | undefined => {
  if (!m?.trim()) return undefined;
  const n = normal(m);
  const l = yerAdlari()
    .flatMap((y) => y.adlar.filter((a) => a && icerir(n, a)).map((a) => ({ y, a })))
    .sort((a, b) => b.a.length - a.a.length || Number(b.y.kasaba) - Number(a.y.kasaba));
  if (l[0]) return l[0].y.yer;
  const ek = (d.sehirler ?? []).find((s) => s.ad.ar && icerir(n, s.ad.ar));
  return ek ? sehirYeri(d, ek.id) : undefined;
};

/* --- Olayın derecesi ve türü --- */

export type Derece = "agir" | "gelisen" | "izlenen";
/* Ağırlık gundem.ts'ten (kaynak sayısı, ağır sözcükler, bölge, bağ); eşikler haritanın üç düzeyi. */
export const olayDerecesi = (o: Pick<Olay, "agirlik">): Derece => (o.agirlik >= 11 ? "agir" : o.agirlik >= 6 ? "gelisen" : "izlenen");

/*
 * Olayın türü haberin sözcüklerinden (kullanıcı: çatışmalar, toplantılar, gösteriler, faaliyetler haritada
 * ayrı biçimde görünsün). Sıra önemli: önce afet ve gösteri (gösteride ölü olsa da olay gösteridir), sonra
 * çatışma, insani, toplantı, faaliyet. "مسيرة" hem insansız hava aracı hem yürüyüş: yalnız
 * "مسيرة احتجاجية" gösteri sayılır; tek başına çatışmada kalır. Eski "siyasi" toplantı ile faaliyete ayrıldı.
 */
export type OlayTuru = "catisma" | "toplanti" | "gosteri" | "faaliyet" | "insani" | "afet" | "diger";
export const OLAY_TURLERI: readonly OlayTuru[] = ["catisma", "toplanti", "gosteri", "faaliyet", "insani", "afet", "diger"];
const TUR_SOZLERI: [OlayTuru, string[]][] = [
  ["afet", ["earthquake", "flood", "floods", "storm", "wildfire", "زلزال", "فيضان", "فيضانات", "سيول", "عاصفة", "حرائق"]],
  ["gosteri", ["protest", "protests", "protesters", "demonstration", "demonstrators", "rally", "sit-in", "strike", "march against", "مظاهرة", "مظاهرات", "متظاهرين", "المتظاهرين", "احتجاج", "احتجاجات", "محتجين", "وقفة احتجاجية", "مسيرة احتجاجية", "اعتصام", "إضراب"]],
  ["catisma", ["killed", "airstrike", "air strike", "shelling", "clash", "clashes", "fighting", "offensive", "drone", "missile", "attack", "bombing", "غارة", "غارات", "قصف", "اشتباكات", "معارك", "هجوم", "قتلى", "صاروخ", "مسيرة", "مسيرات", "اقتحام"]],
  ["insani", ["displaced", "refugee", "refugees", "famine", "humanitarian", "aid", "cholera", "نازحين", "النزوح", "نزوح", "لاجئين", "مجاعة", "انساني", "مساعدات", "الكوليرا"]],
  ["toplanti", ["talks", "summit", "meeting", "meets", "met with", "visit", "visits", "negotiations", "security council", "ceasefire", "مفاوضات", "محادثات", "مباحثات", "قمة", "اجتماع", "يلتقي", "التقى", "لقاء", "زيارة", "يزور", "مجلس الامن", "هدنة"]],
  ["faaliyet", ["election", "elections", "parliament", "vote", "conference", "forum", "festival", "exhibition", "ceremony", "انتخابات", "البرلمان", "تصويت", "مؤتمر", "منتدى", "مهرجان", "معرض", "حفل", "افتتاح"]],
];
export const metinTuru = (m: string): OlayTuru => {
  const n = normal(m);
  return TUR_SOZLERI.find(([, l]) => l.some((s) => icerir(n, s)))?.[0] ?? "diger";
};
export const olayTuru = (o: Olay): OlayTuru => metinTuru(o.haberler.map((h) => `${h.baslik} ${h.ozet ?? ""}`).join(" "));

/* --- Mesafe --- */

export const km = (a: Konum, b: Konum) => {
  const r = Math.PI / 180;
  const dLat = (b[1] - a[1]) * r;
  const dLon = (b[0] - a[0]) * r;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(s)));
};

/* --- Muhabirler --- */

export type MuhabirHali = "sirada" | "gorevde" | "bosta" | "izinde";
export interface MuhabirNoktasi {
  kisi: Kisi;
  yer: Yer;
  hal: MuhabirHali;
}

/*
 * Muhabirin hali: izinde; sırası onda (paketinde iş onu bekliyor:
 * muhabirDurumu.ts, Yapılacaklar'ın "sıra sende"si); görevde (onaylı ya da
 * üretimde paketi var); boşta.
 */
export const haritaMuhabirleri = (d: Durum, b: string): MuhabirNoktasi[] =>
  d.kisiler
    .filter((k) => k.birim === "muhabir" && !k.pasif && !!k.sehir)
    .map((k) => {
      const paketler = d.paketler.filter((p) => p.muhabirId === k.id && (p.durum === "onaylandi" || p.durum === "uretimde"));
      const hal: MuhabirHali =
        kisiBugunDurumu(d, k, b) === "izinli" ? "izinde" : paketler.some((p) => muhabirDurumu(d, p)?.sende) ? "sirada" : paketler.length ? "gorevde" : "bosta";
      return { kisi: k, yer: sehirYeri(d, k.sehir), hal };
    });

/* --- Planımız: şehre göre işler --- */

export type Aralik = "bugun" | "yarin" | "hafta";
export const ARALIKLAR: readonly Aralik[] = ["bugun", "yarin", "hafta"];
const araliktaMi = (g: string | undefined, b: string, a: Aralik) => {
  if (!g) return false;
  if (a === "bugun") return g === b;
  if (a === "yarin") return g === gunEkle(b, 1);
  return g >= b && g <= gunEkle(b, 6);
};

export type IsTuru = "paket" | "canli" | "oneri" | "takip";
export interface HaritaIsi {
  tur: IsTuru;
  id: string;
  /** Arapça içerik. */
  baslik: string;
  yer: Yer;
  muhabirId?: string;
  href: string;
  /** Pakette durum, canlıda saat (GMT), takipte tarih. */
  paket?: Paket;
  /** Önerinin durumu (yeni, değerlendiriliyor, düzeltme). */
  oneriDurum?: OneriDurum;
  saat?: string;
}

/** Paketin günü: planının günü, yoksa son tarih, yoksa teslim günü. */
const paketGunu = (d: Durum, p: Paket) => d.planlar.find((x) => x.id === p.planId)?.tarih ?? p.sonTarih ?? p.teslim?.slice(0, 10);

export const haritaIsleri = (d: Durum, b: string, a: Aralik): HaritaIsi[] => {
  const l: HaritaIsi[] = [];
  for (const p of d.paketler)
    if (["onaylandi", "uretimde", "tamamlandi"].includes(p.durum) && p.sehir && araliktaMi(paketGunu(d, p), b, a))
      l.push({ tur: "paket", id: p.id, baslik: p.baslik, yer: sehirYeri(d, p.sehir), muhabirId: p.muhabirId, href: `#/paketler/${p.id}`, paket: p });
  for (const c of d.canliYayinlar ?? []) {
    const m = c.muhabirId ? d.kisiler.find((k) => k.id === c.muhabirId) : undefined;
    if (m?.sehir && araliktaMi(c.tarih, b, a)) l.push({ tur: "canli", id: c.id, baslik: c.konu, yer: sehirYeri(d, m.sehir), muhabirId: m.id, href: `#/nextday/${c.planId}`, saat: c.saatGmt });
  }
  // Karar bekleyen öneri: günü yok, her aralıkta; yeri muhabirinin şehri.
  for (const o of d.oneriler)
    if (["yeni", "degerlendiriliyor", "duzeltme"].includes(o.durum) && o.muhabirId && !oneriYapildi(d, o)) {
      const m = d.kisiler.find((k) => k.id === o.muhabirId);
      if (m?.sehir) l.push({ tur: "oneri", id: o.id, baslik: o.paketBasligi || o.haberBasligi, yer: sehirYeri(d, m.sehir), muhabirId: m.id, href: `#/oneriler/${o.id}`, oneriDurum: o.durum });
    }
  for (const t of d.takipler ?? [])
    if (!t.kapandi && !t.gecti && t.sehir && (!t.tarih || araliktaMi(t.tarih, b, a) || (a !== "yarin" && t.tarih < b)))
      l.push({ tur: "takip", id: t.id, baslik: t.konu, yer: sehirYeri(d, t.sehir), muhabirId: t.muhabirId, href: "#/takipler", saat: t.tarih });
  return l;
};

/* --- Olaylar ve kapsamımız --- */

export type Kapsam = "plan" | "takip" | "firsat" | "yok";
export interface HaritaOlayi {
  olay: Olay;
  /** Ülke düzeyinde olayda yok: nokta konmaz, ülke boyanır. */
  yer?: Yer;
  /** Yer de ülke de yoksa olay haritada değil, listede "Yeri belirsiz"dir. */
  ulke?: Ulke;
  derece: Derece;
  tur: OlayTuru;
  kapsam: Kapsam;
  /** Plandaki başlık (gundem ekranındaki "planda var" kuralı). */
  planda?: { tarih: string; ad: string };
  /** En yakın müsait muhabir (izinde değil). */
  yakin?: { kisi: Kisi; yer: Yer; km: number };
}

/*
 * Fırsat sayılan uzaklık: muhabirin yolla aynı gün gidebileceği kadar. 1200 km
 * (bir uçuş) denendi: bölgede her olaya bir muhabir yakın düşüyordu, 18 olayın
 * 16'sı "fırsat" oluyordu. Yalnız ağır ve gelişen olay fırsat sayılır.
 */
export const FIRSAT_KM = 500;
/* İşimizin olayı kapsadığı uzaklık (aynı şehir ve çevresi). */
export const YAKIN_KM = 40;

/*
 * Olay haritaya pencere içindeyse (son haberi son `saat` saatte) ve yeri
 * biliniyorsa (şehir ya da ülke) girer. Kapsam: planda (planın başlığıyla
 * örtüşüyor ya da o şehirde aralıkta işimiz var) → takipte (o şehirde açık
 * takip) → fırsat (yakında müsait muhabir var) → yok.
 */
export const haritaOlaylari = (
  d: Durum,
  olaylar: Olay[],
  simdi: number,
  saat: number,
  muhabirler: MuhabirNoktasi[],
  isler: HaritaIsi[],
  planda: (o: Olay) => { tarih: string; ad: string } | null,
  /** Metinden yer çıkmayan olayın ülkesi (muhabirin hattından gelen haberde yazan muhabirin ülkesi). */
  ulkesi: (o: Olay) => Ulke | undefined = () => undefined,
  /** Haberden okunmuş yer (haritaYeri.ts); undefined: okunmadı, ad listesi kullanılır. */
  okunan: (o: Olay) => { yer: OlayYeri } | undefined = () => undefined,
  /** Yeri hiç bilinmeyen olay da listeye girsin mi (muhabir hattından gelen haber kaybolmasın). */
  belirsizKalsin: (o: Olay) => boolean = () => false,
): HaritaOlayi[] => {
  const l: HaritaOlayi[] = [];
  for (const o of olaylar) {
    if (Date.parse(o.son) < simdi - saat * 3600_000 || Date.parse(o.son) > simdi + 3600_000) continue;
    const ok = okunan(o);
    const u = ok ? ok.yer : olayYeri(o, d);
    const muhabirin = u ? undefined : ulkesi(o);
    const y: OlayYeri = u ?? (muhabirin ? { tur: "ulke", ulke: muhabirin } : null);
    if (!y && !belirsizKalsin(o)) continue;
    const yer = y?.tur === "yer" ? y.yer : undefined;
    const ulke = y?.tur === "yer" ? y.yer.ulke : y?.ulke;
    const p = planda(o);
    const konum = yer?.konum ?? (ulke && ULKE_HARITA[ulke].orta);
    // Aynı yer ya da 40 km içi: Gazze'deki PKG Han Yunus'taki olayı da kapsar.
    const yerdeki = (t: IsTuru[]) => !!yer && isler.some((i) => t.includes(i.tur) && (i.yer.anahtar === yer.anahtar || (!i.yer.yaklasik && km(i.yer.konum, yer.konum) <= YAKIN_KM)));
    const musait = (konum ? muhabirler : [])
      .filter((m) => m.hal !== "izinde")
      .map((m) => ({ kisi: m.kisi, yer: m.yer, km: Math.round(km(m.yer.konum, konum!)) }))
      .sort((a, b) => a.km - b.km)[0];
    const kapsam: Kapsam = p || yerdeki(["paket", "canli"]) ? "plan" : yerdeki(["takip"]) ? "takip" : musait && musait.km <= FIRSAT_KM && olayDerecesi(o) !== "izlenen" ? "firsat" : "yok";
    l.push({ olay: o, ...(yer && { yer }), ...(ulke && { ulke }), derece: olayDerecesi(o), tur: olayTuru(o), kapsam, ...(p && { planda: p }), ...(musait && { yakin: musait }) });
  }
  const sira: Record<Derece, number> = { agir: 0, gelisen: 1, izlenen: 2 };
  return l.sort((a, b) => sira[a.derece] - sira[b.derece] || b.olay.agirlik - a.olay.agirlik || b.olay.son.localeCompare(a.olay.son));
};

/** Olayın son 72 saati, 6 saatlik dilimlerde haber sayısı (eskiden yeniye). */
export const olayGidisi = (o: Olay, simdi: number, dilim = 12): number[] => {
  const s = Array<number>(dilim).fill(0);
  for (const h of o.haberler) {
    const geri = Math.floor((simdi - Date.parse(h.zaman)) / (6 * 3600_000));
    if (geri >= 0 && geri < dilim) s[dilim - 1 - geri]++;
  }
  return s;
};

/* --- Düğümler: aynı yerdeki muhabir, iş ve olay tek düğüm --- */

export interface Dugum {
  yer: Yer;
  muhabirler: MuhabirNoktasi[];
  isler: HaritaIsi[];
  olaylar: HaritaOlayi[];
  yaklasanlar: YaklasanOlay[];
}

export const dugumler = (muhabirler: MuhabirNoktasi[], isler: HaritaIsi[], olaylar: HaritaOlayi[], yaklasan: YaklasanOlay[] = []): Dugum[] => {
  const m = new Map<string, Dugum>();
  const al = (y: Yer) => {
    let x = m.get(y.anahtar);
    if (!x) m.set(y.anahtar, (x = { yer: y, muhabirler: [], isler: [], olaylar: [], yaklasanlar: [] }));
    return x;
  };
  for (const x of muhabirler) al(x.yer).muhabirler.push(x);
  for (const x of isler) al(x.yer).isler.push(x);
  for (const x of olaylar) if (x.yer) al(x.yer).olaylar.push(x);
  for (const x of yaklasan) if (x.yer) al(x.yer).yaklasanlar.push(x);
  return [...m.values()];
};

/** Ülke düzeyindeki olaylar ülkeye göre (ülke boyanır, ortasında sayı). */
export const ulkeOlaylari = (olaylar: HaritaOlayi[]): Map<Ulke, HaritaOlayi[]> => {
  const m = new Map<Ulke, HaritaOlayi[]>();
  for (const o of olaylar) if (!o.yer && o.ulke) m.set(o.ulke, [...(m.get(o.ulke) ?? []), o]);
  return m;
};

/*
 * Olayın yoğunlaştığı ülkeler: puan (ağır 3, gelişen 2, izlenen 1) 3'ü bulunca
 * hafif, 6'yı bulunca koyu boyanır. Tek izlenen olay ülkeyi boyamaz: her
 * haberin ülkesi boyanınca harita kırmızıya kesiyordu.
 */
export const sicakUlkeler = (olaylar: HaritaOlayi[]): Map<Ulke, 1 | 2> => {
  const t = new Map<Ulke, number>();
  for (const o of olaylar) if (o.ulke) t.set(o.ulke, (t.get(o.ulke) ?? 0) + (o.derece === "agir" ? 3 : o.derece === "gelisen" ? 2 : 1));
  return new Map([...t].filter(([, n]) => n >= 3).map(([u, n]) => [u, n >= 6 ? 2 : 1]));
};

/* --- Olay arşivi: olaylar zamana bağlı kalır (harita.md › Zaman) --- */

/*
 * Kullanıcı: olaylar haritada zamana bağlı kalsın, güncellensin. Gündem haberleri tarayıcıda bir hafta
 * tutuluyor (gundem.ts → haberleriSakla); olay arşivi otuz gün. Her açılışta bu haftanın olayları arşive
 * katılır: aynı olay (kimliği ya da bir haberi ortak) yenisiyle değişir, eskisi yaşlanır. Kişinin
 * tarayıcısında, kayıt değil; sunucu fazında gündemi okuyan hizmet aynı kuralla ortak tutacak.
 */
export const ARSIV_GUN = 30;
const ARSIV_EN_COK = 600;
const kirp = (o: Olay): Olay => ({ ...o, haberler: o.haberler.slice(0, 8).map((h) => ({ ...h, ...(h.ozet && { ozet: h.ozet.slice(0, 240) }) })) });
export const olayArsivle = (arsiv: Olay[], yeni: Olay[], simdi: number): Olay[] => {
  const linkler = new Set(yeni.flatMap((o) => o.haberler.map((h) => h.baglanti)));
  const kimlik = new Set(yeni.map((o) => o.id));
  const eski = arsiv.filter((o) => !kimlik.has(o.id) && !o.haberler.some((h) => linkler.has(h.baglanti)));
  return [...yeni.map(kirp), ...eski]
    .filter((o) => {
      const t = Date.parse(o.son);
      return Number.isFinite(t) && t >= simdi - ARSIV_GUN * 86_400_000;
    })
    .sort((a, b) => b.son.localeCompare(a.son))
    .slice(0, ARSIV_EN_COK);
};

/** Olayın yaşı: haritada yaşlandıkça solar (0 taze, 1 bir günden, 2 üç günden, 3 bir haftadan eski). */
export const olayYasi = (o: Pick<Olay, "son">, simdi: number): 0 | 1 | 2 | 3 => {
  const s = (simdi - Date.parse(o.son)) / 3_600_000;
  return s < 24 ? 0 : s < 72 ? 1 : s < 168 ? 2 : 3;
};

/* --- Yaklaşan: takvimdeki faaliyetler ve ajandadaki olaylar yerinde (harita.md › Yaklaşan) --- */

export interface YaklasanOlay {
  id: string;
  /** İçerik (çoğu Arapça). */
  baslik: string;
  bas: string;
  bit: string;
  saat?: string;
  yer?: Yer;
  ulke?: Ulke;
  tur: OlayTuru;
  kaynak: "takvim" | "ajanda";
  href: string;
}

const FAALIYET_OLAY: Partial<Record<FaaliyetTuru, OlayTuru>> = { zirve: "toplanti", toplanti: "toplanti", ziyaret: "toplanti", konferans: "faaliyet" };

/*
 * Önümüzdeki günlerin faaliyetleri (takvim, kişinin görebildikleri) ve ajanda kayıtları. Yer önce kaydın
 * şehri ya da yeri, sonra başlığı; bulunamazsa ülkesi (ülke kartında, haritada nokta yok); ikisi de yoksa
 * haritaya girmez. Tür takvimde faaliyetin türünden, ajandada başlığın sözcüklerinden ("diğer" faaliyet sayılır).
 */
export const yaklasanOlaylar = (d: Pick<Durum, "sehirler">, faaliyetler: Faaliyet[], ajanda: AjandaKaydi[], b: string, gun = 7): YaklasanOlay[] => {
  const l: YaklasanOlay[] = [];
  for (const o of yaklasanlar(faaliyetler, gun, b)) {
    const f = o.f;
    if (f.tur === "ozelGun" || f.tur === "yildonumu" || f.tur === "gorevlendirme" || f.tur === "ozelYayin") continue;
    const yer = metinYeri(f.sehir, d) ?? metinYeri(f.baslik, d);
    const ulke = f.ulke ?? yer?.ulke;
    if (!yer && !ulke) continue;
    const tur = FAALIYET_OLAY[f.tur] ?? (metinTuru(f.baslik) === "toplanti" ? "toplanti" : "faaliyet");
    l.push({ id: `tk-${o.anahtar}`, baslik: f.baslik, bas: o.bas, bit: o.bit, ...(f.saat && { saat: f.saat }), ...(yer && { yer }), ...(ulke && { ulke }), tur, kaynak: "takvim", href: "#/takvim" });
  }
  const son = gunEkle(b, gun);
  for (const k of ajanda) {
    if (!ajandaAraliginda(k, b, son)) continue;
    const yer = metinYeri(k.yer, d) ?? metinYeri(k.baslik, d);
    if (!yer) continue;
    const t = metinTuru(`${k.baslik} ${k.ozet ?? ""}`);
    l.push({ id: `aj-${k.id}`, baslik: k.baslik, bas: k.tarih, bit: k.bitis && k.bitis > k.tarih ? k.bitis : k.tarih, ...(k.saat && { saat: k.saat }), yer, ulke: yer.ulke, tur: t === "diger" ? "faaliyet" : t, kaynak: "ajanda", href: "#/gundem/ajanda" });
  }
  return l.sort((a, b) => a.bas.localeCompare(b.bas) || (a.saat ?? "").localeCompare(b.saat ?? ""));
};

/* --- Ülke kartı: bir ülkede ne var (harita.md › Ülke kartı) --- */

export interface UlkeOzeti {
  olaylar: HaritaOlayi[];
  turler: [OlayTuru, number][];
  yaklasan: YaklasanOlay[];
  muhabirler: MuhabirNoktasi[];
  isler: HaritaIsi[];
  /** Son 30 günde tamamlanan paketlerimiz (en yeni önce, en çok beş). */
  sonPaketler: Paket[];
}

export const ulkeOzeti = (d: Durum, u: Ulke, olaylar: HaritaOlayi[], yaklasan: YaklasanOlay[], muhabirler: MuhabirNoktasi[], isler: HaritaIsi[], b: string): UlkeOzeti => {
  const ol = olaylar.filter((o) => o.ulke === u);
  const sinir = gunEkle(b, -30);
  const gun = (p: Paket) => p.teslim?.slice(0, 10) ?? paketGunu(d, p) ?? "";
  return {
    olaylar: ol,
    turler: OLAY_TURLERI.map((t) => [t, ol.filter((o) => o.tur === t).length] as [OlayTuru, number]).filter(([, n]) => n > 0),
    yaklasan: yaklasan.filter((y) => y.ulke === u),
    muhabirler: muhabirler.filter((m) => m.yer.ulke === u),
    isler: isler.filter((i) => i.yer.ulke === u),
    sonPaketler: d.paketler
      .filter((p) => p.durum === "tamamlandi" && p.sehir && sehirYeri(d, p.sehir).ulke === u && gun(p) >= sinir)
      .sort((a, b) => gun(b).localeCompare(gun(a)))
      .slice(0, 5),
  };
};

/* --- Toplantı sahnesi (harita.md › Toplantı sahnesi) --- */

/* Canlı yayın, başlık ve gelişme karar konusu değil: "yok". */
export type SahneKarari = "bekliyor" | "kabul" | "ret" | "yok";
export interface SahneOgesi {
  tur: "baslik" | "gelisme" | "paket" | "canli";
  id: string;
  /** Arapça içerik: başlıkta dosyanın adı, gelişmede metni. */
  baslik: string;
  yer?: Yer;
  muhabirId?: string;
  paket?: Paket;
  gelisme?: Gelisme;
  /** Maddenin dosyası (planın başlığı); başlıksız maddede yok. */
  planBaslikId?: string;
  /** Başlık maddesinde dosyanın muhabirleri. */
  muhabirler?: string[];
  /** Canlının ya da gelişmenin saati (GMT). */
  saat?: string;
  /** Öneriden geldiyse önerinin kimliği (sahnede önerinin görseli). */
  oneriId?: string;
  karar: SahneKarari;
}

/*
 * Sahnenin maddeleri belgenin sırasıyla (kullanıcı: yalnız paket önerileri değil, haber toplantısının bütün
 * sunumu buradan; başlıkların mekânları var, gelişmeler haritada): her başlık için önce başlık (dosya) kartı,
 * sonra gelişmeleri, sonra PKG'leri ve canlıları; başlıksızlar sonda. Gelişmenin yeri "YER /" başından
 * (metinYeri), bulunamazsa dosyanın yeri; dosyanın yeri ilk yerli gelişmesi ya da paketi, o da yoksa
 * başlığın ülkesinin ortası. Reddedilen PKG iptal olur, belgeden çıkar; sahnede yerinde "ret" kalır
 * (başlığı duruyorsa). Stoktan gelen hazır paket karar konusu değil, sahnede yok. PKG'nin kimliği paketin
 * kendisi (toplantı ekranında seçilen paket sahneye yazılır); başlık "pb:", gelişme "g:" önekli.
 */
export const sahneOgeleri = (d: Durum, planId: string): SahneOgesi[] => {
  const plan = d.planlar.find((p) => p.id === planId);
  if (!plan) return [];
  const muhabirYeri = (id?: string) => {
    const m = id ? d.kisiler.find((k) => k.id === id) : undefined;
    return m?.sehir ? sehirYeri(d, m.sehir) : undefined;
  };
  const paketler = d.paketler.filter((p) => p.planId === planId && !plan.hazirPaketler.includes(p.id) && !(p.stok && p.durum === "tamamlandi"));
  const canlilar = (d.canliYayinlar ?? []).filter((c) => c.planId === planId);
  const gelismeler = d.gelismeler.filter((g) => g.planId === planId);
  const paketOgesi = (p: Paket): SahneOgesi => ({
    tur: "paket",
    id: p.id,
    baslik: p.baslik,
    yer: p.sehir ? sehirYeri(d, p.sehir) : muhabirYeri(p.muhabirId),
    muhabirId: p.muhabirId,
    paket: p,
    ...(p.planBaslikId && { planBaslikId: p.planBaslikId }),
    ...(p.oneriId && { oneriId: p.oneriId }),
    karar: p.durum === "iptal" ? "ret" : p.durum === "taslak" || p.durum === "degerlendiriliyor" ? "bekliyor" : "kabul",
  });
  const canliOgesi = (c: (typeof canlilar)[number]): SahneOgesi => ({
    tur: "canli",
    id: c.id,
    baslik: c.konu,
    yer: muhabirYeri(c.muhabirId),
    muhabirId: c.muhabirId,
    ...(c.planBaslikId && { planBaslikId: c.planBaslikId }),
    ...(c.saatGmt && { saat: c.saatGmt }),
    ...(c.oneriId && { oneriId: c.oneriId }),
    karar: "yok",
  });
  const gelismeOgesi = (g: Gelisme, dosyaYeri?: Yer): SahneOgesi => {
    const yer = metinYeri(g.yer, d) ?? dosyaYeri;
    return {
      tur: "gelisme",
      id: `g:${g.id}`,
      baslik: g.metin,
      ...(yer && { yer }),
      gelisme: g,
      ...(g.planBaslikId && { planBaslikId: g.planBaslikId }),
      ...(g.saat && { saat: g.saat }),
      ...(g.oneriId && { oneriId: g.oneriId }),
      karar: "yok",
    };
  };
  const l: SahneOgesi[] = [];
  const pbIdleri = new Set(plan.basliklar.map((b) => b.id));
  for (const pb of plan.basliklar) {
    const b = d.basliklar.find((x) => x.id === pb.baslikId);
    const gl = gelismeler.filter((g) => g.planBaslikId === pb.id);
    const pk = paketler.filter((p) => p.planBaslikId === pb.id);
    const cl = canlilar.filter((c) => c.planBaslikId === pb.id);
    const dosyaYeri =
      gl.map((g) => metinYeri(g.yer, d)).find(Boolean) ??
      pk.map((p) => paketOgesi(p).yer).find(Boolean) ??
      (b?.ulke ? ulkeYeri(b.ulke) : undefined);
    l.push({
      tur: "baslik",
      id: `pb:${pb.id}`,
      baslik: b?.ad ?? "",
      ...(dosyaYeri && { yer: dosyaYeri }),
      planBaslikId: pb.id,
      muhabirler: pb.muhabirler.map((m) => m.kisiId),
      karar: "yok",
    });
    l.push(...gl.map((g) => gelismeOgesi(g, dosyaYeri)), ...pk.map(paketOgesi), ...cl.map(canliOgesi));
  }
  // Başlıksızlar sonda. Reddedilip başlığı da silinmiş eski iptaller sahneyi doldurmasın.
  l.push(
    ...gelismeler.filter((g) => !g.planBaslikId || !pbIdleri.has(g.planBaslikId)).map((g) => gelismeOgesi(g)),
    ...paketler.filter((p) => (!p.planBaslikId || !pbIdleri.has(p.planBaslikId)) && p.durum !== "iptal").map(paketOgesi),
    ...canlilar.filter((c) => !c.planBaslikId || !pbIdleri.has(c.planBaslikId)).map(canliOgesi),
  );
  return l;
};

/*
 * Bir planın başlıklarına düşen gündem olayları (sahnenin başlık kartı): gündemin "planda var" kuralıyla
 * aynı ölçü (Gundem.tsx → bizdeki: olay başlığıyla dosyanın adı ve gelişmeleri arasında dört harfli en az
 * iki ortak sözcük), ama yalnız bu plana; bizdeki ilk uyan açık planı veriyordu, yarının planı
 * toplantısında olaylar bugünün planına düşüyordu. Olay en çok ortak sözcüklü başlığa gider. Sözcükle
 * düşmeyen olay, ülkesi başlığın ülkesi olan ilk başlığa ("السودان" başlığına Sudan'daki olaylar).
 */
const anlamliSozler = (m: string) => new Set(normal(m).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 4));
export const planBaslikOlaylari = (d: Pick<Durum, "basliklar" | "gelismeler" | "sehirler">, plan: Pick<NextDayPlan, "id" | "basliklar">, olaylar: Olay[]): Map<string, Olay[]> => {
  const sozler = plan.basliklar.map((pb) => {
    const b = d.basliklar.find((x) => x.id === pb.baslikId);
    return {
      id: pb.id,
      ulke: b?.ulke,
      s: anlamliSozler([b?.ad ?? "", ...d.gelismeler.filter((g) => g.planId === plan.id && g.planBaslikId === pb.id).map((g) => g.metin)].join(" ")),
    };
  });
  const m = new Map<string, Olay[]>();
  for (const o of olaylar) {
    const ow = anlamliSozler(o.baslik);
    let en: { id: string; n: number } | undefined;
    if (ow.size >= 2)
      for (const x of sozler) {
        let n = 0;
        for (const w of ow) if (x.s.has(w)) n++;
        if (n >= 2 && (!en || n > en.n)) en = { id: x.id, n };
      }
    if (!en) {
      const y = olayYeri(o, d);
      const u = y?.tur === "yer" ? y.yer.ulke : y?.ulke;
      const x = u && sozler.find((z) => z.ulke === u);
      if (x) en = { id: x.id, n: 0 };
    }
    if (en) m.set(en.id, [...(m.get(en.id) ?? []), o]);
  }
  return m;
};

/** Ülkenin ortası bir yer olarak (dosyanın yeri bilinmeyince başlığın ülkesi; konum yaklaşık). */
export const ulkeYeri = (u: Ulke): Yer => ({
  anahtar: `ulke-${u}`,
  ad: { ar: metin(`u_${u}`, "ar"), tr: metin(`u_${u}`, "tr"), en: metin(`u_${u}`, "en") },
  konum: ULKE_HARITA[u].orta,
  ulke: u,
  yaklasik: true,
});

/** Sahnenin sayacı: kabul, ret, bekleyen (yalnız PKG; canlı karar konusu değil). */
export const sahneSayaci = (l: SahneOgesi[]) => ({
  kabul: l.filter((x) => x.karar === "kabul").length,
  ret: l.filter((x) => x.karar === "ret").length,
  bekliyor: l.filter((x) => x.karar === "bekliyor").length,
});

/** Özette aynı yerdeki maddeler tek işaret: en iyi karar (kabul, bekliyor, ret) ve sayı. */
export const sahneYerleri = (l: SahneOgesi[]) => {
  const m = new Map<string, { yer: Yer; ogeler: SahneOgesi[] }>();
  for (const x of l) if (x.yer && x.tur === "paket") m.set(x.yer.anahtar, { yer: x.yer, ogeler: [...(m.get(x.yer.anahtar)?.ogeler ?? []), x] });
  return [...m.values()].map((g) => ({ ...g, karar: (["kabul", "bekliyor", "ret"] as const).find((k) => g.ogeler.some((x) => x.karar === k)) ?? "ret" }));
};

/* --- Akan küre (harita.md › Akan küre): muhabirden İstanbul'a gelen video --- */

export type AkisDurumu = "teslim" | "gecikmis" | "islemde" | "beklenen";
export interface AkisOlayi {
  paket: Paket;
  yer: Yer;
  /** Video geldiyse geliş anı; beklenende planlanan teslim (yoksa boş). */
  zaman?: string;
  durum: AkisDurumu;
}

/* Merkez: haber merkezi İstanbul'da; yaylar oraya iner. */
export const MERKEZ: Konum = SEHIR_KONUM.istanbul;

/** Video gelişi: posta ya da muhabirin teslimi (performans ölçüm noktası). */
const gelis = (p: Paket) => p.videoZamani ?? p.muhabirTeslimi;

/*
 * Paketin akıştaki durumu: teslim (tamamlandı); gecikmiş (video planlanan
 * teslimden sonra geldi ya da gelmedi ve teslim geçti); işlemde (video geldi,
 * üretimde); beklenen (video yok, teslim önde ya da belli değil).
 */
export const akisDurumu = (p: Paket, simdi: number): AkisDurumu => {
  const v = gelis(p);
  const t = p.teslim ? Date.parse(p.teslim) : NaN;
  if (p.durum === "tamamlandi") return "teslim";
  if (v) return Number.isFinite(t) && Date.parse(v) > t + 15 * 60_000 ? "gecikmis" : "islemde";
  return Number.isFinite(t) && simdi > t ? "gecikmis" : "beklenen";
};

/*
 * Penceredeki akış: videosu pencerede gelen paketler, ve videosu henüz gelmemiş
 * olup teslimi pencerede olanlar (beklenen, kesik yay). Şehri olmayan ve İstanbul'un
 * kendisi (yay olmaz) dışarıda. Sıra: en yeni önce.
 */
export const akisOlaylari = (d: Durum, bas: number, son: number, simdi: number): AkisOlayi[] => {
  const l: AkisOlayi[] = [];
  for (const p of d.paketler) {
    if (p.durum === "iptal" || p.durum === "taslak" || !p.sehir || p.sehir === "istanbul") continue;
    const v = gelis(p);
    const t = p.teslim;
    const an = v ?? t;
    if (!an) continue;
    const z = Date.parse(an);
    if (!(z >= bas && z < son)) continue;
    l.push({ paket: p, yer: sehirYeri(d, p.sehir), zaman: an, durum: akisDurumu(p, simdi) });
  }
  return l.sort((a, b) => (b.zaman ?? "").localeCompare(a.zaman ?? ""));
};

/** Pencerenin dilimlere göre yoğunluğu (gün: 24 saat, hafta: 7 gün). */
export const akisYogunlugu = (l: AkisOlayi[], bas: number, son: number, dilim: number): number[] => {
  const s = Array<number>(dilim).fill(0);
  const boy = (son - bas) / dilim;
  for (const x of l) {
    if (!x.zaman) continue;
    const i = Math.floor((Date.parse(x.zaman) - bas) / boy);
    if (i >= 0 && i < dilim) s[i]++;
  }
  return s;
};

/** Haftanın özeti (Weekly toplantısının açılışı): paket, şehir, muhabir, durumlar, en yoğun şehirler. */
export const akisOzeti = (l: AkisOlayi[]) => {
  const sehir = new Map<string, { yer: Yer; n: number }>();
  for (const x of l) sehir.set(x.yer.anahtar, { yer: x.yer, n: (sehir.get(x.yer.anahtar)?.n ?? 0) + 1 });
  const durum = (k: AkisDurumu) => l.filter((x) => x.durum === k).length;
  return {
    paket: l.length,
    sehir: sehir.size,
    muhabir: new Set(l.map((x) => x.paket.muhabirId).filter(Boolean)).size,
    teslim: durum("teslim"),
    gecikmis: durum("gecikmis"),
    islemde: durum("islemde"),
    beklenen: durum("beklenen"),
    enYogun: [...sehir.values()].sort((a, b) => b.n - a.n).slice(0, 5),
  };
};

/* --- Yer arama (haritadaki arama kutusu) --- */

export interface YerSonucu {
  anahtar: string;
  ad: Yer["ad"];
  konum: Konum;
  tur: "ulke" | "sehir" | "mekan";
  ulke: Ulke;
}
/** Ülke, şehir, kasaba ve mekân, üç dilde; baştan uyan önce. */
export const yerAra = (q: string, d: Pick<Durum, "sehirler">, enCok = 7): YerSonucu[] => {
  const n = normal(q.trim());
  if (n.length < 2) return [];
  const l: { s: YerSonucu; adlar: string[] }[] = [
    ...(Object.keys(ULKE_HARITA) as Ulke[]).map((u) => {
      const ad = { ar: metin(`u_${u}`, "ar"), tr: metin(`u_${u}`, "tr"), en: metin(`u_${u}`, "en") };
      return { s: { anahtar: `u:${u}`, ad, konum: ULKE_HARITA[u].orta, tur: "ulke" as const, ulke: u }, adlar: [ad.ar, ad.tr, ad.en] };
    }),
    ...yerAdlari().map((y) => ({ s: { anahtar: y.yer.anahtar, ad: y.yer.ad, konum: y.yer.konum, tur: "sehir" as const, ulke: y.yer.ulke! }, adlar: [y.yer.ad.ar, y.yer.ad.tr, ...y.adlar] })),
    ...(d.sehirler ?? []).map((x) => sehirYeri(d, x.id)).filter((y) => !y.yaklasik).map((y) => ({ s: { anahtar: y.anahtar, ad: y.ad, konum: y.konum, tur: "sehir" as const, ulke: y.ulke! }, adlar: Object.values(y.ad) })),
    ...MEKANLAR.map((m) => {
      const y = mekanYeri(m);
      return { s: { anahtar: y.anahtar, ad: y.ad, konum: y.konum, tur: "mekan" as const, ulke: y.ulke! }, adlar: [...m.ar, m.tr, ...m.en] };
    }),
  ];
  const gorulen = new Set<string>();
  return l
    .map((x) => {
      const i = Math.min(...x.adlar.map((a) => { const k = normal(a).replace(/^ال/, ""); const j = k.indexOf(n.replace(/^ال/, "")); return j < 0 ? 9 : j === 0 ? 0 : k[j - 1] === " " || k[j - 1] === "-" ? 1 : 9; }));
      return { s: x.s, i };
    })
    .filter((x) => x.i < 9 && !gorulen.has(x.s.anahtar) && gorulen.add(x.s.anahtar))
    .sort((a, b) => a.i - b.i)
    .slice(0, enCok)
    .map((x) => x.s);
};
