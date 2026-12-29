import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { metin } from "./dil";
import type { Haber, Olay } from "./gundem";
import { olayDerecesi, olayYeri, sehirYeri, type Konum } from "./harita";
import { adAnahtari, aranirMi, bosHaritaYerKaydi, haberAnahtari, konumAnahtari, okunacakGundemHaberi, olayinOkunanYeri, type BulunanKonum, type ElleYer, type HaritaYerKaydi, type OkunanOlay, type OkunanYer } from "./haritaYeri";
import { izlemede } from "./izleme";
import { GERCEK, firebaseYukle } from "./kip";
import { okunanKonumu } from "./sahneYeri";
import { gunEkle } from "./tarih";
import type { Durum, Kisi, Ulke } from "./veri";
import { kisiselsiz } from "./waAnaliz";
import { numaraAnahtari } from "./whatsapp";
import { haritaYeriDuzeltebilir } from "./yetki";
import { kapiIstek, useYz, type YzSonuc } from "./yz";

/*
 * Haberden okunan yerlerin deposu ve işi (harita.md › Yerin okunması). Haber bir kez okunur, konum bir kez
 * aranır; ikisi de herkes için `haritaYerleri` koleksiyonunda (demoda tarayıcıda):
 *   g-<gün>  haberin günü: v = okunan, e = elle konan (haber anahtarıyla; haberin metni saklanmaz)
 *   k-<ay>   k = adın konumu
 *   elle     a = "bu ad hep burada"
 * Değerler JSON metni: alt alanlar ayrı ayrı dizine girip belgeyi şişirmesin.
 */
export type YerModeli = (haberler: { metin: string; muhabir?: string }[]) => Promise<YzSonuc<{ yerler: (OkunanYer | null)[] }>>;
declare global {
  interface Window {
    /** Uçtan uca test: kapı yerine sahte okuma. */
    __haritaYerModeli?: YerModeli;
  }
}
const kapiModeli: YerModeli = (haberler) => kapiIstek("/harita-yer", "POST", { haberler });
export const yerModeli = (): YerModeli | null => window.__haritaYerModeli ?? (GERCEK ? kapiModeli : null);

const PAKET = 10;
/* Kapı hata verince (sınır doldu, sağlayıcı yok) bir süre sorulmaz. */
const MOLA = 10 * 60_000;
const SAKLA_GUN = 40;

let kayit: HaritaYerKaydi = bosHaritaYerKaydi();
const dinleyen = new Set<() => void>();
const degis = (f: (k: HaritaYerKaydi) => Partial<HaritaYerKaydi>) => {
  kayit = { ...kayit, ...f(kayit) };
  dinleyen.forEach((x) => x());
};

/* --- Depo --- */

type Alanlar = Record<string, Record<string, string>>;
const DEMO = "trt-planlama-harita-yer";
const demoOku = (): Record<string, Alanlar> => {
  try {
    return JSON.parse(localStorage.getItem(DEMO) ?? "{}") as Record<string, Alanlar>;
  } catch {
    return {};
  }
};
const belgeOku = async (id: string): Promise<Alanlar> => (GERCEK ? ((await (await firebaseYukle()).haritaBelgesiOku(id)) as Alanlar) : (demoOku()[id] ?? {}));
const belgeYaz = async (id: string, a: Alanlar) => {
  if (GERCEK) return (await firebaseYukle()).haritaBelgesiYaz(id, a);
  const d = demoOku();
  const eski = d[id] ?? {};
  d[id] = { ...eski, ...Object.fromEntries(Object.entries(a).map(([k, v]) => [k, { ...eski[k], ...v }])) };
  try {
    localStorage.setItem(DEMO, JSON.stringify(d));
  } catch {
    /* kapalı: bu açılışta bellekte */
  }
};
/* Boş metin silinmiş demek (elle düzeltme geri alındı). */
const ac = <T,>(m: Record<string, string> | undefined): Record<string, T> => {
  const s: Record<string, T> = {};
  for (const [k, v] of Object.entries(m ?? {}))
    if (v)
      try {
        s[k] = JSON.parse(v) as T;
      } catch {
        /* bozuk satır: yok say */
      }
  return s;
};
const okumalar = new Map<string, Promise<boolean>>();
/** Belgeyi bir kez okur; `taze` iken yeniden (başka tarayıcının okudukları gelsin). false: okunamadı. */
const belgeGetir = (id: string, taze = false): Promise<boolean> => {
  const onceki = okumalar.get(id);
  if (onceki && !taze) return onceki;
  const p = belgeOku(id).then(
    (a) => {
      if (id === "elle") degis((k) => ({ adElle: { ...k.adElle, ...ac<ElleYer>(a.a) } }));
      else if (id.startsWith("k-")) degis((k) => ({ konum: { ...k.konum, ...ac<BulunanKonum>(a.k) } }));
      else degis((k) => ({ okunan: { ...k.okunan, ...ac<OkunanYer>(a.v) }, elle: { ...k.elle, ...ac<ElleYer>(a.e) } }));
      return true;
    },
    () => (okumalar.delete(id), false),
  );
  okumalar.set(id, p);
  return p;
};
/* Haberin günü UTC'ye göre: belgenin adı her tarayıcıda aynı çıksın. */
const gunBelgesi = (zaman: string) => `g-${zaman.slice(0, 10)}`;
const ayBelgesi = (g: string) => `k-${g.slice(0, 7)}`;
const bugunUtc = () => new Date().toISOString().slice(0, 10);

/* --- İş: okunmamış haberler, aranmamış adlar --- */

interface Aday {
  a: string;
  zaman: string;
  metin: string;
  muhabir?: string;
}
let bekleyen: Aday[] = [];
let aranacak: OkunanYer[] = [];
const denendi = new Set<string>();
let durak = 0;
let calisiyor = false;
const bekle = (ms: number) => new Promise((t) => setTimeout(t, ms));

const birPaketOku = async (): Promise<boolean> => {
  const model = yerModeli();
  if (!model || Date.now() < durak) return false;
  let l = bekleyen.filter((x) => !kayit.okunan[x.a] && !denendi.has(x.a)).slice(0, PAKET);
  if (!l.length) return false;
  if (GERCEK) {
    // Haritayı açık tutan iki kişi aynı haberi aynı anda sormasın: rastgele beklenir, belge tazelenir.
    await bekle(Math.random() * 4000);
    for (const id of new Set(l.map((x) => gunBelgesi(x.zaman)))) if (!(await belgeGetir(id, true))) return false;
    l = l.filter((x) => !kayit.okunan[x.a]);
    if (!l.length) return true;
  }
  const r = await model(l.map(({ metin, muhabir }) => ({ metin, ...(muhabir && { muhabir }) })));
  if (!r.tamam) {
    durak = Date.now() + MOLA;
    return false;
  }
  l.forEach((x) => denendi.add(x.a));
  const gunler = new Map<string, Record<string, string>>();
  const yeni: Record<string, OkunanYer> = {};
  l.forEach((x, i) => {
    const y = r.veri.yerler[i];
    if (!y) return;
    yeni[x.a] = y;
    const g = gunBelgesi(x.zaman);
    gunler.set(g, { ...gunler.get(g), [x.a]: JSON.stringify(y) });
  });
  degis((k) => ({ okunan: { ...k.okunan, ...yeni } }));
  for (const [id, v] of gunler) await belgeYaz(id, { v }).catch(() => {});
  return true;
};

const birAdAra = async (): Promise<boolean> => {
  const o = aranacak.find((x) => !kayit.konum[konumAnahtari(x)] && !denendi.has(`k:${konumAnahtari(x)}`));
  if (!o) return false;
  const a = konumAnahtari(o);
  denendi.add(`k:${a}`);
  const b = await okunanKonumu(o);
  // null: servis yanıt vermedi; saklanmaz, sayfa yeniden açılınca aranır.
  if (b) {
    degis((k) => ({ konum: { ...k.konum, [a]: b } }));
    await belgeYaz(ayBelgesi(bugunUtc()), { k: { [a]: JSON.stringify(b) } }).catch(() => {});
  }
  return true;
};

const calis = async () => {
  if (calisiyor) return;
  calisiyor = true;
  try {
    // Önce hepsi okunur, sonra adlar aranır (aramada saniyede bir istek sınırı var).
    while (dinleyen.size && ((await birPaketOku()) || (await birAdAra()))) continue;
  } finally {
    calisiyor = false;
  }
};

/* Süresi geçen gün belgesi: günde bir kez, haritayı açan ilk tarayıcı siler. */
let temizlendi = false;
const eskiyiSil = async () => {
  if (!GERCEK || temizlendi) return;
  temizlendi = true;
  const f = await firebaseYukle();
  for (let i = 0; i < 3; i++) await f.haritaBelgesiSil(`g-${gunEkle(bugunUtc(), -SAKLA_GUN - i)}`).catch(() => {});
};

const muhabirYeri = (d: Pick<Durum, "sehirler">, k: Kisi | undefined) => {
  if (!k?.sehir) return undefined;
  const y = sehirYeri(d, k.sehir);
  return [y.ad.en, y.ulke && metin(`u_${y.ulke}`, "en")].filter(Boolean).join(", ");
};

/**
 * Olayların okunmuş yerleri. `hatlar` kırpılmamış hat haberleri (olay arşivi özeti kısaltıyor, yer adı çoğu kez
 * ikinci cümlede). Kapalıysa yalnız saklı olanlar ve elle düzeltmeler kullanılır.
 */
export const useHaritaYerleri = (d: Durum, olaylar: Olay[], hatlar: Haber[], kisiler: Map<string, Kisi>, simdi: number, saat: number) => {
  const acik = !!useYz("haritaYer") && !!yerModeli();
  const k = useSyncExternalStore(
    (f) => {
      dinleyen.add(f);
      return () => dinleyen.delete(f);
    },
    () => kayit,
  );
  const gunSayisi = Math.ceil(saat / 24) + 1;
  useEffect(() => {
    void (async () => {
      const b = bugunUtc();
      await Promise.all(["elle", ayBelgesi(b), ayBelgesi(gunEkle(b, -31)), ...Array.from({ length: gunSayisi }, (_, i) => `g-${gunEkle(b, -i)}`)].map((id) => belgeGetir(id)));
      if (acik && !izlemede()) await eskiyiSil();
    })();
  }, [gunSayisi, acik]);

  const adaylar = useMemo((): Aday[] => {
    if (!acik) return [];
    const sinir = simdi - saat * 3_600_000;
    const l: Aday[] = hatlar.filter((h) => Date.parse(h.zaman) >= sinir).map((h) => ({ a: haberAnahtari(h), zaman: h.zaman, metin: kisiselsiz(`${h.baslik}\n${h.ozet ?? ""}`), muhabir: muhabirYeri(d, kisiler.get(numaraAnahtari(h.kaynakId.slice(3)))) }));
    const g = olaylar.flatMap((o): Aday[] => {
      if (Date.parse(o.son) < sinir) return [];
      const h = okunacakGundemHaberi(o, olayYeri(o, d), olayDerecesi(o) === "izlenen");
      return h ? [{ a: haberAnahtari(h), zaman: h.zaman, metin: `${h.baslik}\n${h.ozet ?? ""}` }] : [];
    });
    const yeni = (a: Aday, b: Aday) => b.zaman.localeCompare(a.zaman);
    return [...l.sort(yeni), ...g.sort(yeni)];
  }, [acik, hatlar, olaylar, kisiler, simdi, saat, d.sehirler]);
  const adlar = useMemo(() => {
    const m = new Map<string, OkunanYer>();
    for (const o of olaylar) for (const h of o.haberler) {
      const y = k.okunan[haberAnahtari(h)];
      if (y && aranirMi(y) && !k.konum[konumAnahtari(y)] && !k.adElle[adAnahtari(y)]) m.set(konumAnahtari(y), y);
    }
    return [...m.values()];
  }, [olaylar, k]);
  useEffect(() => {
    if (!acik || izlemede()) return;
    bekleyen = adaylar;
    aranacak = adlar;
    void (async () => {
      // Saklı olan gelmeden sorulmasın, okunamadıysa hiç sorulmasın: aynı haber yeniden okunurdu.
      const b = bugunUtc();
      const l = await Promise.all([...new Set([...adaylar.map((x) => gunBelgesi(x.zaman)), "elle", ayBelgesi(b), ayBelgesi(gunEkle(b, -31))])].map((id) => belgeGetir(id)));
      if (l.every(Boolean)) await calis();
    })();
  }, [acik, adaylar, adlar]);

  const coz = useCallback((o: Olay): OkunanOlay | undefined => olayinOkunanYeri(o, k), [k]);
  return { coz, acik };
};

/* --- Elle düzeltme --- */

/** Olayın yerini haritada düzeltir; `hatirla` iken okunan ad bundan sonra hep oraya konur. */
export const haritaYeriDuzelt = async (ben: Kisi, o: Olay, y: { konum: Konum; ad: string; ulke?: Ulke }, hatirla?: OkunanYer): Promise<boolean> => {
  if (!haritaYeriDuzeltebilir(ben) || izlemede()) return false;
  const e: ElleYer = { k: [+y.konum[0].toFixed(5), +y.konum[1].toFixed(5)], ar: y.ad.trim().slice(0, 80), ...(y.ulke && { ulke: y.ulke }), kisi: ben.id };
  return elleYaz(o, JSON.stringify(e), hatirla, JSON.stringify(e));
};
/** Düzeltme kalkar; öğrenilen ad da. */
export const haritaYeriGeriAl = async (ben: Kisi, o: Olay, okunan?: OkunanYer): Promise<boolean> =>
  haritaYeriDuzeltebilir(ben) && !izlemede() ? elleYaz(o, "", okunan, "") : false;

const elleYaz = async (o: Olay, deger: string, ad: OkunanYer | undefined, adDegeri: string) => {
  const gunler = new Map<string, Record<string, string>>();
  for (const h of o.haberler) gunler.set(gunBelgesi(h.zaman), { ...gunler.get(gunBelgesi(h.zaman)), [haberAnahtari(h)]: deger });
  try {
    for (const [id, e] of gunler) await belgeYaz(id, { e });
    if (ad) await belgeYaz("elle", { a: { [adAnahtari(ad)]: adDegeri } });
  } catch {
    return false;
  }
  const uygula = (m: Record<string, ElleYer>, anahtarlar: string[], v: string) => {
    const s = { ...m };
    for (const a of anahtarlar) {
      if (v) s[a] = JSON.parse(v) as ElleYer;
      else delete s[a];
    }
    return s;
  };
  degis((k) => ({ elle: uygula(k.elle, o.haberler.map(haberAnahtari), deger), ...(ad && { adElle: uygula(k.adElle, [adAnahtari(ad)], adDegeri) }) }));
  return true;
};

