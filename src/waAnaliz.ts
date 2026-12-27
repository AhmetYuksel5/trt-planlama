import { benzer, imza, normal, type Haber } from "./gundem";
import { metinYeri } from "./harita";
import { baslikBul, type Durum, type Kisi } from "./veri";
import { KOORDINASYON, baglantisiz, haberMi, haberPuani, haberMetni, waHaberleri, type WaHaberi, type WaTema } from "./waHaber";
import { mesajVideolari, numaraAnahtari, type WaHat, type WhatsAppMesaji } from "./whatsapp";
import { yerelGun } from "./tarih";

/*
 * Muhabir hatlarının dönem okuması ve analizi (kullanıcı: asistan hatları çok iyi takip etsin, analiz edebilsin).
 * Sayılar burada, kuraldan hesaplanır; model saymaz, yorumlar. Haberin ne olduğu haber sitesiyle aynı kural
 * (waHaber.ts), planda olup olmadığı ve gündemde geçip geçmediği kayıttan ve akıştan bakılır. Saf, saklanmaz.
 */

export interface Donem {
  /** ISO, dahil. */
  bas: string;
  /** ISO, hariç. */
  bit: string;
}
const icinde = (z: string, d: Donem) => z >= d.bas && z < d.bit;
export const oncekiDonem = (d: Donem): Donem => ({ bas: new Date(2 * Date.parse(d.bas) - Date.parse(d.bit)).toISOString(), bit: d.bas });

export interface PlandakiYer {
  tarih: string;
  nerede: "nextday" | "paket" | "weekly";
  baslik: string;
}
export interface HatHaberi {
  h: WaHaberi;
  /** Dönemde gelen parça sayısı (haber daha eskiden başlamış olabilir). */
  yeni: number;
  puan: number;
  planda?: PlandakiYer;
  /** Gündem akışında aynı olayı yazan haberler; undefined: kişi gündemi göremiyor ya da taranmamış. */
  gundem?: Haber[];
}

/* Bugün ve son günlerin planlarındaki içerik; haberle başlık benzerliğinden eşlenir (haber sitesindeki "Planda" kuralı). */
interface PlanSatiri {
  i: Set<string>;
  metin: string;
  y: PlandakiYer;
}
/* Benzer sözlü ama başka ülkedeki olay aynı haber değil ("دمشق"taki kitap fuarı İstanbul'unki sayılıyordu). */
const ulkesiUyar = (h: WaHaberi, metin: string, d: Durum) => {
  if (!h.yer) return true;
  const u = metinYeri(metin, d)?.ulke;
  return !u || u === h.yer.ulke;
};
const plandakiler = (d: Durum, bas: string): PlanSatiri[] => {
  const planlar = new Map(d.planlar.filter((p) => p.tarih >= bas).map((p) => [p.id, p]));
  const l: PlanSatiri[] = [];
  for (const g of d.gelismeler) {
    const p = planlar.get(g.planId);
    if (p) l.push({ i: imza(g.metin), metin: `${g.yer ?? ""} ${g.metin}`, y: { tarih: p.tarih, nerede: "nextday", baslik: baslikBul(d, p.basliklar.find((b) => b.id === g.planBaslikId)?.baslikId)?.ad ?? g.metin.slice(0, 80) } });
  }
  for (const x of d.paketler) {
    const p = x.planId ? planlar.get(x.planId) : undefined;
    if (p && x.durum !== "iptal") l.push({ i: imza(x.baslik), metin: `${x.yer ?? ""} ${x.baslik}`, y: { tarih: p.tarih, nerede: "paket", baslik: x.baslik } });
  }
  for (const h of d.haftalik)
    for (const k of h.kalemler) if (k.tarih && k.tarih >= bas && k.karar !== "ret") l.push({ i: imza(k.metin || k.paketBasligi || ""), metin: `${k.yer ?? ""} ${k.metin || k.paketBasligi || ""}`, y: { tarih: k.tarih, nerede: "weekly", baslik: baslikBul(d, k.baslikId)?.ad ?? (k.metin || k.paketBasligi || "").slice(0, 80) } });
  return l.filter((x) => x.i.size > 1);
};

export interface HatVerisi {
  d: Durum;
  mesajlar: WhatsAppMesaji[];
  kisiler: Map<string, Kisi>;
  hatlar: WaHat[];
  gundem?: Haber[];
  simdi: number;
}
export interface HatSuzgeci {
  donem: Donem;
  hat?: WaHat;
  ulke?: string;
  tema?: WaTema;
  muhabirId?: string;
  sorgu?: string;
}

const kisisi = (v: HatVerisi, numara: string) => v.kisiler.get(numaraAnahtari(numara));
/* Her sözcük geçmeli; sıra önemsiz. */
const sozleriTutar = (metin: string, sorgu: string) => {
  const m = normal(metin);
  return normal(sorgu).split(/\s+/).filter(Boolean).every((w) => m.includes(w));
};
const hattaki = (v: HatVerisi, hat?: WaHat) => (hat ? v.mesajlar.filter((m) => hat.gruplar.includes(m.sohbet)) : v.mesajlar);

/* Analiz aynı mesajlardan iki dönem kurar: haberler bir kez kurulur. */
const kurulan = new WeakMap<HatVerisi, Map<string, WaHaberi[]>>();
const butunHaberler = (v: HatVerisi, hat?: WaHat): WaHaberi[] => {
  const m = kurulan.get(v) ?? new Map<string, WaHaberi[]>();
  kurulan.set(v, m);
  const l = m.get(hat?.id ?? "") ?? waHaberleri(hattaki(v, hat), v.d, v.kisiler).haberler;
  m.set(hat?.id ?? "", l);
  return l;
};

export const donemHaberleri = (v: HatVerisi, s: HatSuzgeci): HatHaberi[] => {
  const planlar = plandakiler(v.d, yerelGun(s.donem.bas));
  const gundem = v.gundem?.map((h) => ({ h, i: imza(h.baslik) }));
  return butunHaberler(v, s.hat).flatMap((h): HatHaberi[] => {
    const yeni = h.parcalar.filter((p) => icinde(p.zaman, s.donem)).length;
    if (!yeni) return [];
    if ((s.ulke && (h.ulke ?? "diger") !== s.ulke) || (s.tema && h.tema !== s.tema)) return [];
    if (s.muhabirId && !h.numaralar.some((n) => kisisi(v, n)?.id === s.muhabirId)) return [];
    if (s.sorgu && !sozleriTutar(h.parcalar.map((p) => `${p.baslik} ${p.govde}`).join(" "), s.sorgu)) return [];
    const i = imza(h.baslik);
    const planda = planlar.find((x) => benzer(x.i, i) && ulkesiUyar(h, x.metin, v.d))?.y;
    const an = Date.parse(h.son);
    return [{ h, yeni, puan: haberPuani(h, v.simdi), ...(planda && { planda }), ...(gundem && { gundem: gundem.filter((x) => Math.abs(Date.parse(x.h.zaman) - an) < 48 * 3600_000 && benzer(x.i, i) && ulkesiUyar(h, x.h.baslik, v.d)).map((x) => x.h) }) }];
  });
};

/* --- Mesajlar (haber olmayan da) --- */

export const donemMesajlari = (v: HatVerisi, s: HatSuzgeci): WhatsAppMesaji[] =>
  hattaki(v, s.hat).filter(
    (m) => !m.giden && icinde(m.zaman, s.donem) && (!s.muhabirId || kisisi(v, m.numara)?.id === s.muhabirId) && (!s.sorgu || sozleriTutar(`${m.metin ?? ""} ${m.dosyaAdi ?? ""} ${m.ad ?? ""}`, s.sorgu)),
  );

/*
 * Muhabirin sorusu ya da ricası, sonrasında altı saat içinde aynı grupta başka kimse yazmamışsa yanıtsız sayılır.
 * Yanıt başka yerden (telefon, birebir mesaj) verilmiş olabilir: kesin değil, asistan böyle söyler.
 */
const YANIT_SURESI = 6 * 3600_000;
export const yanitsizSorular = (v: HatVerisi, s: HatSuzgeci): WhatsAppMesaji[] => {
  const gruplar = new Map<string, WhatsAppMesaji[]>();
  for (const m of v.mesajlar) gruplar.set(m.sohbet, [...(gruplar.get(m.sohbet) ?? []), m]);
  return donemMesajlari(v, s).filter((m) => {
    const k = kisisi(v, m.numara);
    const metin = baglantisiz(haberMetni(m.metin ?? "").metin);
    if ((k && k.birim !== "muhabir") || !metin || haberMi(m.metin ?? "") || !(/[؟?]/.test(metin) || KOORDINASYON.test(metin))) return false;
    // "تم رفع المادة" bilgi, soru değil: yanıt beklemez.
    if (!/[؟?]/.test(metin) && /^(تم |المادة جاهزة|رابط)/.test(metin)) return false;
    const an = Date.parse(m.zaman);
    return !gruplar.get(m.sohbet)!.some((x) => x.numara !== m.numara && Date.parse(x.zaman) > an && Date.parse(x.zaman) - an <= YANIT_SURESI);
  });
};

/* --- Analiz --- */

const say = <T>(l: T[], f: (x: T) => string | undefined) => {
  const m = new Map<string, number>();
  for (const x of l) {
    const k = f(x);
    if (k !== undefined) m.set(k, (m.get(k) ?? 0) + 1);
  }
  return m;
};
export interface Sayim {
  anahtar: string;
  haber: number;
  onceki?: number;
}
const karsilastir = (simdi: Map<string, number>, once?: Map<string, number>): Sayim[] =>
  [...new Set([...simdi.keys(), ...(once?.keys() ?? [])])]
    .map((k) => ({ anahtar: k, haber: simdi.get(k) ?? 0, ...(once && { onceki: once.get(k) ?? 0 }) }))
    .sort((a, b) => b.haber - a.haber || (b.onceki ?? 0) - (a.onceki ?? 0));

export interface MuhabirSayimi {
  kisi?: Kisi;
  /** Kayıtta olmayan gönderenin WhatsApp adı. */
  ad?: string;
  haber: number;
  mesaj: number;
  video: number;
  planda: number;
  son: string;
}
export interface HatAnalizi {
  haberler: HatHaberi[];
  mesaj: number;
  onceki?: { haber: number; mesaj: number };
  ulkeler: Sayim[];
  temalar: Sayim[];
  hatlar: { ad: string; haber: number; mesaj: number; son?: string }[];
  gunler: { gun: string; haber: number }[];
  muhabirler: MuhabirSayimi[];
  /** Elimizdeki mesajlarda daha önce yazmış, bu dönemde susmuş muhabirler. */
  susanlar: { kisi: Kisi; son: string }[];
  yanitsiz: WhatsAppMesaji[];
}

/** `karsilastirilir`: önceki dönem okunan mesajların içinde mi (30 günlük saklama sınırını aşan dönemde değil). */
export const hatAnalizi = (v: HatVerisi, s: HatSuzgeci, karsilastirilir: boolean): HatAnalizi => {
  const haberler = donemHaberleri(v, s).sort((a, b) => b.puan - a.puan);
  const once = karsilastirilir ? { ...s, donem: oncekiDonem(s.donem) } : undefined;
  const eski = once && donemHaberleri(v, once);
  const mesajlar = donemMesajlari(v, s);
  const muhabirler = new Map<string, MuhabirSayimi>();
  for (const m of mesajlar) {
    const kisi = kisisi(v, m.numara);
    // Kayıtlı ama muhabir olmayan grupta iş konuşur, haber kaynağı değil.
    if (kisi && kisi.birim !== "muhabir") continue;
    const a = kisi?.id ?? `n:${m.numara}`;
    const x = muhabirler.get(a) ?? { ...(kisi ? { kisi } : { ad: m.ad }), haber: 0, mesaj: 0, video: 0, planda: 0, son: m.zaman };
    x.mesaj++;
    x.video += mesajVideolari(m).length;
    if (m.zaman > x.son) x.son = m.zaman;
    muhabirler.set(a, x);
  }
  for (const { h, planda } of haberler)
    for (const n of h.numaralar) {
      const x = muhabirler.get(kisisi(v, n)?.id ?? `n:${n}`);
      if (!x) continue;
      x.haber++;
      if (planda) x.planda++;
    }
  const sonYazis = new Map<string, { kisi: Kisi; son: string }>();
  for (const m of hattaki(v, s.hat)) {
    const kisi = m.giden ? undefined : kisisi(v, m.numara);
    if (kisi?.birim === "muhabir" && m.zaman < s.donem.bas && m.zaman > (sonYazis.get(kisi.id)?.son ?? "")) sonYazis.set(kisi.id, { kisi, son: m.zaman });
  }
  const suzulu = !!(s.muhabirId || s.ulke || s.tema || s.sorgu);
  const gunler: HatAnalizi["gunler"] = [];
  const gunSay = say(haberler, ({ h }) => yerelGun([...h.parcalar].reverse().find((p) => icinde(p.zaman, s.donem))!.zaman));
  for (let g = Date.parse(s.donem.bas), son = Math.min(Date.parse(s.donem.bit), v.simdi); g < son; g += 86_400_000) gunler.push({ gun: yerelGun(new Date(g).toISOString()), haber: 0 });
  for (const [g, n] of gunSay) {
    const x = gunler.find((y) => y.gun === g);
    if (x) x.haber = n;
    else gunler.push({ gun: g, haber: n });
  }
  return {
    haberler,
    mesaj: mesajlar.length,
    ...(once && eski && { onceki: { haber: eski.length, mesaj: donemMesajlari(v, once).length } }),
    ulkeler: karsilastir(say(haberler, (x) => x.h.ulke ?? "diger"), eski && say(eski, (x) => x.h.ulke ?? "diger")),
    temalar: karsilastir(say(haberler, (x) => x.h.tema), eski && say(eski, (x) => x.h.tema)),
    hatlar: s.hat
      ? []
      : v.hatlar.map((hat) => {
          const l = mesajlar.filter((m) => hat.gruplar.includes(m.sohbet));
          return { ad: hat.ad, haber: haberler.filter((x) => x.h.parcalar.some((p) => icinde(p.zaman, s.donem) && hat.gruplar.includes(p.sohbet))).length, mesaj: l.length, ...(l.length && { son: l.map((m) => m.zaman).sort().pop() }) };
        }),
    gunler: gunler.sort((a, b) => a.gun.localeCompare(b.gun)),
    muhabirler: [...muhabirler.values()].sort((a, b) => b.haber - a.haber || b.mesaj - a.mesaj),
    susanlar: suzulu ? [] : [...sonYazis.values()].filter((x) => !muhabirler.has(x.kisi.id)).sort((a, b) => a.son.localeCompare(b.son)),
    yanitsiz: suzulu && !s.muhabirId ? [] : yanitsizSorular(v, s),
  };
};

/* --- Dışarı giden metin --- */

/** Modele giden mesajda telefon ve e-posta yazmaz (asistanın kuralı: kişisel alan gitmez); bağlantılar kalır. */
export const kisiselsiz = (m: string) =>
  m
    .split(/(https?:\/\/\S+)/)
    .map((x, i) => (i % 2 ? x : x.replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, "[e-posta]").replace(/(^|[^\d])((?:\+|00)\d[\d\s-]{7,}\d|0?5\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}|0\d{9,10})(?!\d)/g, "$1[numara]")))
    .join("");
