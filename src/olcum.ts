/*
 * Kullanım ölçümü (kullanıcı: nereler daha çok giriliyor, işler hangi yollarla yapılıyor, nerede takılınıyor;
 * kısaltma ve iyileştirme kararı için, ısı haritasıyla). Araştırma: dış araçlar (ekran kaydı) Arapça plan
 * metnini ve adları dışarı taşır, maskeleme her ekranda unutulabilir; bu yüzden uygulamanın içinde, metinsiz.
 *
 * Ne sayılır (hepsi sayaç, kişi kimliği yok; birim ve cihaz sınıfı düzeyinde, günlük):
 * - `s` sayfa açılışı: yol kalıbı (kimlikler ":id"),
 * - `t` tıklama: sayfa + öğenin adı (data-olcum ya da öğenin ilk data-* özniteliğinin ADI; değeri ve ekrandaki
 *   yazı alınmaz). "?" önekli: tıklanabilir olmayan yere tık (insanlar orayı düğme sanıyor); "!" önekli:
 *   aynı öğeye 1 sn içinde 3. tık (bir şey çalışmıyor ya da geç açılıyor),
 * - `i` iş: kişinin kaydettiği hareketin tipi (veri.ts → yazisDinleyicileri), sistem işi değil,
 * - `y` işin yolu: işten önceki 20 sn içinde son tıklanan öğe (işin hangi düğmeden yapıldığı).
 * Anahtarlar "<cihaz>|…": cihaz sınıfı ekran genişliğinden, "m" telefon (≤ 600 px), "d" masaüstü.
 *
 * Bellekte birikir, iki dakikada bir ve sayfa gizlenince tek yazışla gider (depo: gerçek kipte Firestore
 * `olcum/<gün>~<birim>` artırma, demoda tarayıcı). İzlemede, bölmede, ısı katmanı açıkken ve kişi kapattıysa yok.
 */
import { bugun } from "./tarih";

export type OlcumAlani = "s" | "t" | "i" | "y";
export type OlcumSayaci = Partial<Record<OlcumAlani, Record<string, number>>>;
/** Bir günün bir biriminin sayaçları (depodaki belge). */
export interface OlcumBelgesi extends OlcumSayaci {
  g: string;
  b: string;
}
export interface OlcumDeposu {
  yaz: (gun: string, birim: string, artis: OlcumSayaci) => Promise<void>;
  oku: (ilkGun: string) => Promise<OlcumBelgesi[]>;
}

/* --- Saf kurallar (test ve pano da kullanıyor) --- */

/*
 * Yolun kalıbı: ilk parça sayfa, sonrakiler kısa küçük harfli bir sözcükse (cikti, belge, yarin, icerik) kalır,
 * değilse ":id" (kayıt kimliği; ölçüme kayıt bilgisi girmesin, aynı ekranın açılışları bir yerde toplansın).
 */
export const sayfaKalibi = (hash: string) => {
  const p = hash.replace(/^#\/?/, "").split(/[/?]/).filter(Boolean);
  if (!p.length) return "ana";
  return p.slice(0, 3).map((x, i) => (i === 0 || /^[a-z]{2,12}$/.test(x) ? x : ":id")).join("/");
};

export const TIKLANIR = "button, a[href], [role=button], [role=tab], [role=menuitem], input, select, textarea, summary, label, [tabindex]:not([tabindex='-1'])";
// Genel amaçlı öznitelikler öğeyi tanıtmaz (her satırda aynı); onlar atlanıp bir sonraki alınır.
const GENEL = new Set(["data-etiket", "data-v", "data-t", "data-id", "data-dil", "data-tooltip", "data-dogrudan"]);
const ozAdi = (el: Element) => {
  const o = el.getAttribute("data-olcum");
  if (o) return o;
  for (const a of Array.from(el.attributes)) if (a.name.startsWith("data-") && !GENEL.has(a.name)) return a.name.slice(5);
  return "";
};
/** Öğenin adı: data-olcum, yoksa ilk anlamlı data-* özniteliğinin adı; bağlantıda gittiği sayfanın kalıbı; en sonda etiket ve ilk sınıf. */
export const ogeAdi = (el: Element): string => {
  const ad = ozAdi(el);
  if (ad) return ad;
  const href = el.getAttribute("href");
  if (el.tagName === "A" && href?.startsWith("#/")) return `>${sayfaKalibi(href)}`;
  const sinif = (el.getAttribute("class") ?? "").split(/\s+/).find(Boolean);
  return `${el.tagName.toLowerCase()}${sinif ? `.${sinif}` : ""}`;
};
/** Tıklanan yerin anahtarı: en yakın tıklanabilir öğe; yoksa "?" önekiyle en yakın tanınır kap (ölü tık). */
export const tikAnahtari = (hedef: Element | null): string | null => {
  if (!hedef) return null;
  const t = hedef.closest(TIKLANIR);
  if (t) return ogeAdi(t);
  for (let e: Element | null = hedef; e && e !== document.body; e = e.parentElement) {
    const a = ozAdi(e);
    if (a) return `?${a}`;
  }
  return `?${hedef.tagName.toLowerCase()}`;
};
export const cihazSinifi = (genislik: number) => (genislik <= 600 ? "m" : "d");

export const sayacEkle = (s: OlcumSayaci, alan: OlcumAlani, anahtar: string, n = 1) => {
  const m = (s[alan] ??= {});
  m[anahtar] = (m[anahtar] ?? 0) + n;
};
export const sayacBos = (s: OlcumSayaci) => !(["s", "t", "i", "y"] as const).some((a) => Object.keys(s[a] ?? {}).length);

/* --- Tarayıcıdaki sayaç --- */

const KAPALI = "trt-planlama-olcum-kapali";
export const olcumKapali = () => {
  try {
    return localStorage.getItem(KAPALI) === "1";
  } catch {
    return false;
  }
};
export const olcumAyarla = (acik: boolean) => {
  try {
    if (acik) localStorage.removeItem(KAPALI);
    else localStorage.setItem(KAPALI, "1");
  } catch {
    /* özel pencerede ayar yazılamıyorsa ölçüm açık kalır */
  }
  if (!acik) bekleyen = {};
};

/* Isı katmanı (yönetici sayfanın üstünde tıklama yoğunluğuna bakıyor): sekmeye bağlı; açıkken ölçüm durur. */
const ISI = "trt-planlama-isi";
export interface IsiAyari {
  gun: number;
  cihaz: "" | "m" | "d";
  birim: string;
}
export const isiKatmani = (): IsiAyari | null => {
  try {
    return JSON.parse(sessionStorage.getItem(ISI) ?? "null") as IsiAyari | null;
  } catch {
    return null;
  }
};
export const isiKatmaniAcik = () => !!isiKatmani();
export const isiKatmaniAyarla = (a: IsiAyari | null) => {
  try {
    if (a) sessionStorage.setItem(ISI, JSON.stringify(a));
    else sessionStorage.removeItem(ISI);
  } catch {
    /* sekme belleği yoksa katman açılmaz */
  }
  dispatchEvent(new Event("trt-isi-katmani"));
};

let bekleyen: OlcumSayaci = {};
let birim = "";
let depo: OlcumDeposu | null = null;
let duraklat: () => boolean = () => false;
let sonTik: { anahtar: string; zaman: number; sayi: number } | null = null;
let sonSayfa = "";

const cihaz = () => cihazSinifi(window.innerWidth);
const sayfa = () => sayfaKalibi(location.hash);
const kayitli = () => !!depo && !!birim && !olcumKapali() && !duraklat();

const sayfaAcildi = () => {
  const s = sayfa();
  if (!kayitli() || s === sonSayfa) return;
  sonSayfa = s;
  sayacEkle(bekleyen, "s", `${cihaz()}|${s}`);
};
const tiklandi = (e: MouseEvent) => {
  if (!kayitli() || !e.isTrusted) return;
  const a = tikAnahtari(e.target as Element | null);
  if (!a) return;
  const simdi = Date.now();
  const tekrar = sonTik && sonTik.anahtar === a && simdi - sonTik.zaman < 1000 ? sonTik.sayi + 1 : 1;
  sonTik = { anahtar: a, zaman: simdi, sayi: tekrar };
  const k = `${cihaz()}|${sayfa()}|`;
  sayacEkle(bekleyen, "t", k + a);
  // Üçüncü hızlı tıkta bir kez (dördüncü, beşinci yeniden saymasın).
  if (tekrar === 3) sayacEkle(bekleyen, "t", `${k}!${a.replace(/^\?/, "")}`);
};
/** Kişinin kaydettiği iş (hareket tipi) ve hemen önce tıkladığı öğe: işin yolu. */
export const isSayildi = (tip: string) => {
  if (!kayitli()) return;
  const c = cihaz();
  sayacEkle(bekleyen, "i", `${c}|${tip}`);
  if (sonTik && Date.now() - sonTik.zaman < 20_000 && !sonTik.anahtar.startsWith("?")) sayacEkle(bekleyen, "y", `${c}|${tip}|${sonTik.anahtar}`);
};

export const olcumGonder = () => {
  if (!depo || !birim || sayacBos(bekleyen)) return;
  const giden = bekleyen;
  bekleyen = {};
  depo.yaz(bugun(), birim, giden).catch((e) => console.error("olcum", e));
};

let kuruldu = false;
/**
 * Ölçümü başlatır (App, kişi ve kayıt hazır olunca). `durdur`: izleme, ısı katmanı gibi sayılmayacak anlar.
 * Birim değişince (oturum değişti) yenisiyle sürer.
 */
export const olcumBaslat = (kisiBirimi: string, d: OlcumDeposu, durdur: () => boolean) => {
  if (birim && birim !== kisiBirimi) olcumGonder();
  birim = kisiBirimi;
  depo = d;
  duraklat = durdur;
  if (kuruldu) return;
  kuruldu = true;
  addEventListener("hashchange", sayfaAcildi);
  addEventListener("click", tiklandi, { capture: true, passive: true });
  document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && olcumGonder());
  addEventListener("pagehide", olcumGonder);
  setInterval(olcumGonder, 120_000);
  sayfaAcildi();
};

/* --- Demo deposu: tarayıcıda, aynı belge düzeniyle (pano ve ısı katmanı demoda da denensin) --- */

const DEMO = "trt-planlama-olcum";
export const demoOlcumDeposu: OlcumDeposu = {
  yaz: async (gun, b, artis) => {
    let hepsi: Record<string, OlcumBelgesi> = {};
    try {
      hepsi = JSON.parse(localStorage.getItem(DEMO) ?? "{}");
    } catch {
      hepsi = {};
    }
    const belge = (hepsi[`${gun}~${b}`] ??= { g: gun, b });
    for (const a of ["s", "t", "i", "y"] as const) for (const [k, n] of Object.entries(artis[a] ?? {})) sayacEkle(belge, a, k, n);
    try {
      localStorage.setItem(DEMO, JSON.stringify(hepsi));
    } catch {
      /* kota dolduysa demo ölçümü yazılmaz */
    }
  },
  oku: async (ilk) => {
    try {
      return Object.values(JSON.parse(localStorage.getItem(DEMO) ?? "{}") as Record<string, OlcumBelgesi>).filter((x) => x.g >= ilk);
    } catch {
      return [];
    }
  },
};

/* --- Panonun hesapları (saf) --- */

export interface OlcumSuzgeci {
  birim?: string;
  cihaz?: "m" | "d";
}
/** Belgeleri süzgece göre tek sayaçta toplar; anahtarlardan cihaz öneki atılır (süzgeç onu seçti). */
export const olcumTopla = (belgeler: OlcumBelgesi[], s: OlcumSuzgeci): Required<OlcumSayaci> => {
  const top: Required<OlcumSayaci> = { s: {}, t: {}, i: {}, y: {} };
  for (const b of belgeler) {
    if (s.birim && b.b !== s.birim) continue;
    for (const a of ["s", "t", "i", "y"] as const)
      for (const [k, n] of Object.entries(b[a] ?? {})) {
        const [c, ...geri] = k.split("|");
        if (s.cihaz && c !== s.cihaz) continue;
        sayacEkle(top, a, geri.join("|"), n);
      }
  }
  return top;
};
/** En büyükten küçüğe ilk n. */
export const enCok = (m: Record<string, number>, n: number) =>
  Object.entries(m)
    .sort((a, b) => b[1] - a[1])
    .slice(0, n);
/** Telefonun payı (sayfa açılışlarında). */
export const telefonPayi = (belgeler: OlcumBelgesi[], birimi?: string) => {
  let m = 0,
    hepsi = 0;
  for (const b of belgeler)
    if (!birimi || b.b === birimi)
      for (const [k, n] of Object.entries(b.s ?? {})) {
        hepsi += n;
        if (k.startsWith("m|")) m += n;
      }
  return hepsi ? m / hepsi : 0;
};
/** Bir sayfanın tıklamaları: öğe → sayı (ısı katmanı). "?" ve "!" önekliler ayrı döner. */
export const sayfaTiklari = (t: Record<string, number>, sayfaKalibi: string) => {
  const ogeler: Record<string, number> = {},
    olu: Record<string, number> = {},
    ofke: Record<string, number> = {};
  for (const [k, n] of Object.entries(t)) {
    const i = k.indexOf("|");
    if (k.slice(0, i) !== sayfaKalibi) continue;
    const oge = k.slice(i + 1);
    if (oge.startsWith("?")) olu[oge.slice(1)] = (olu[oge.slice(1)] ?? 0) + n;
    else if (oge.startsWith("!")) ofke[oge.slice(1)] = (ofke[oge.slice(1)] ?? 0) + n;
    else ogeler[oge] = (ogeler[oge] ?? 0) + n;
  }
  return { ogeler, olu, ofke };
};
/** Hareket tipinin okunuşu: "paketGorevVerildi" → "paket gorev verildi" (tiplerin ekran adı yok). */
export const tipOkunusu = (tip: string) => tip.replace(/([a-z])([A-Z])/g, "$1 $2").toLocaleLowerCase("tr");
