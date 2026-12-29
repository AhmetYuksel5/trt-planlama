import { hattanHaber } from "./haritaKaynak";
import { normal, type Haber, type Olay } from "./gundem";
import { adliYer, type Konum, type OlayYeri, type Yer } from "./harita";
import type { Ulke } from "./veri";

/*
 * Haberden okunan yer (harita.md › Yerin okunması): kapıdaki model yerin adını okur (worker/src/harita-yer.ts),
 * sahneYeri.ts konumunu açık haritadan arar, haritaYerVeri.ts sonucu herkes için saklar. Burada saf kurallar:
 * hangi sonuç olayın yeri olur, elle düzeltme neyi öğretir.
 */
export interface OkunanYer {
  tur: "mekan" | "mahalle" | "yerlesim" | "bolge" | "ulke" | "yok";
  ar?: string;
  en?: string;
  bolge?: string;
  sehir?: string;
  /** ISO 3166 iki harf. */
  iso?: string;
}
/** Aramanın sonucu; `cap` (km) varsa yer kesin değil, daire çizilir. */
export interface BulunanKonum {
  k?: Konum;
  cap?: number;
}
export interface ElleYer {
  k: Konum;
  ar: string;
  ulke?: Ulke;
  kisi?: string;
}
export interface HaritaYerKaydi {
  /** Haber anahtarı → modelin okuduğu. */
  okunan: Record<string, OkunanYer>;
  /** Haber anahtarı → elle konan yer. */
  elle: Record<string, ElleYer>;
  konum: Record<string, BulunanKonum>;
  /** "Bu ad hep burada": yerin adı → elle konan yer. */
  adElle: Record<string, ElleYer>;
}
export const bosHaritaYerKaydi = (): HaritaYerKaydi => ({ okunan: {}, elle: {}, konum: {}, adElle: {} });

export const ULKE_ISO2: Record<Ulke, string> = {
  filistin: "PS", lubnan: "LB", suriye: "SY", misir: "EG", irak: "IQ", urdun: "JO", katar: "QA", suudi: "SA", yemen: "YE", sudan: "SD",
  libya: "LY", tunus: "TN", fas: "MA", turkiye: "TR", iran: "IR", ukrayna: "UA", abd: "US", belcika: "BE", ingiltere: "GB", umman: "OM",
  kuveyt: "KW", cezayir: "DZ", moritanya: "MR", somali: "SO", cad: "TD", etiyopya: "ET", pakistan: "PK", afganistan: "AF", rusya: "RU",
  fransa: "FR", ispanya: "ES", hollanda: "NL", bosna: "BA", brezilya: "BR", arjantin: "AR", bae: "AE", bahreyn: "BH", almanya: "DE", azerbaycan: "AZ",
};
const ISO2_ULKE = new Map((Object.keys(ULKE_ISO2) as Ulke[]).map((u) => [ULKE_ISO2[u], u]));
export const iso2Ulkesi = (iso?: string): Ulke | undefined => (iso ? ISO2_ULKE.get(iso.toUpperCase()) : undefined);

/** Haberin kısa kimliği: metni saklamadan, aynı haberi herkes aynı anahtarla bulsun. */
export const haberAnahtari = (h: Pick<Haber, "baglanti" | "baslik">): string => {
  const m = `${h.baglanti}|${h.baslik}`;
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < m.length; i++) {
    const c = m.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return `${(b >>> 0).toString(36)}${(a >>> 0).toString(36)}`;
};
export const adAnahtari = (o: OkunanYer) => `${o.iso ?? ""}|${normal(o.ar ?? o.en ?? "")}`;
/** Aynı ülkede aynı adlı iki köy olabilir: aramanın anahtarında şehri ya da bölgesi de var. */
export const konumAnahtari = (o: OkunanYer) => `${adAnahtari(o)}|${normal(o.sehir ?? o.bolge ?? "")}`;

const listedeki = (o: OkunanYer): Yer | undefined => {
  if (o.tur === "ulke" || o.tur === "yok") return undefined;
  const y = adliYer([o.ar, o.en], iso2Ulkesi(o.iso), !!o.iso);
  // Bölge adı listedeki şehirle aynıysa nokta yanıltır: çevresiyle.
  return y && o.tur === "bolge" ? { ...y, anahtar: `b:${y.anahtar}`, cap: y.anahtar === "darfur" ? 250 : 40 } : y;
};
/** Açık haritada aranacak mı: hazır listede yok ve ülkeden belirli (ya da kayıtta olmayan bir ülke). */
export const aranirMi = (o: OkunanYer) => (o.tur === "ulke" ? !iso2Ulkesi(o.iso) : o.tur !== "yok" && !listedeki(o));

/** Elle konan yer bu ada öğretilebilir mi: ülke ya da adsız okuma öğretilirse bütün ülkenin haberi oraya giderdi. */
export const ogretilebilir = (o: OkunanYer | undefined): o is OkunanYer => !!o && o.tur !== "ulke" && o.tur !== "yok" && !!(o.ar ?? o.en);

const elleYeri = (e: ElleYer): Yer => ({ anahtar: `e:${e.k.map((x) => x.toFixed(3)).join(",")}`, ad: { ar: e.ar, tr: e.ar, en: e.ar }, konum: e.k, ulke: e.ulke });

/** Okunan yerin haritadaki karşılığı. `bekliyor`: konumu henüz aranmadı. */
export const okunanYeri = (o: OkunanYer, k: Pick<HaritaYerKaydi, "konum" | "adElle">): OlayYeri | "bekliyor" => {
  if (o.tur === "yok") return null;
  const elle = k.adElle[adAnahtari(o)];
  if (elle) return { tur: "yer", yer: elleYeri(elle) };
  const ulke = iso2Ulkesi(o.iso);
  const l = listedeki(o);
  if (l) return { tur: "yer", yer: l };
  if (!aranirMi(o)) return ulke ? { tur: "ulke", ulke } : null;
  const b = k.konum[konumAnahtari(o)];
  if (!b) return "bekliyor";
  if (!b.k) return ulke ? { tur: "ulke", ulke } : null;
  const ad = o.ar ?? o.en ?? o.iso!;
  const sehir = o.tur === "mekan" || o.tur === "mahalle" ? adliYer([o.sehir], ulke, !!o.iso) : undefined;
  return {
    tur: "yer",
    yer: { anahtar: `h:${b.k.map((x) => x.toFixed(3)).join(",")}${b.cap ? `~${normal(ad)}` : ""}`, ad: { ar: ad, tr: o.en ?? ad, en: o.en ?? ad }, konum: b.k, ulke, ...(b.cap ? { cap: b.cap } : sehir && { icinde: sehir }) },
  };
};

export interface OkunanOlay {
  /** null: haberde yer yok. */
  yer: OlayYeri;
  /** Yerin geldiği okuma: düzeltmede "bu ad hep burada" için. */
  okunan?: OkunanYer;
  elle?: ElleYer;
}
/**
 * Olayın okunmuş yeri; hiçbir haberi okunmadıysa undefined (metindeki ad listesine düşülür). Elle konan önce;
 * sonra en çok haberin gösterdiği yer, eşitse kesin olan, sonra yenisi (haberler yeniden eskiye).
 */
export const olayinOkunanYeri = (o: Olay, k: HaritaYerKaydi): OkunanOlay | undefined => {
  const l = [...o.haberler].sort((a, b) => b.zaman.localeCompare(a.zaman)).map((h) => ({ a: haberAnahtari(h), h }));
  for (const { a } of l) if (k.elle[a]) return { yer: { tur: "yer", yer: elleYeri(k.elle[a]) }, elle: k.elle[a], okunan: k.okunan[a] };
  const okunan = l.flatMap(({ a }) => (k.okunan[a] ? [k.okunan[a]] : []));
  if (!okunan.length) return undefined;
  const m = new Map<string, { yer: NonNullable<OlayYeri>; o: OkunanYer; n: number }>();
  let bekliyor = false;
  for (const x of okunan) {
    const y = okunanYeri(x, k);
    if (y === "bekliyor") bekliyor = true;
    if (!y || y === "bekliyor") continue;
    const id = y.tur === "yer" ? y.yer.anahtar : `u:${y.ulke}`;
    const eski = m.get(id);
    if (eski) eski.n++;
    else m.set(id, { yer: y, o: x, n: 1 });
  }
  const kesin = (y: NonNullable<OlayYeri>) => (y.tur === "ulke" ? 0 : y.yer.cap ? 1 : 2);
  // Ülke düzeyindeki haber çok olsa da adı yazılan yer daha çok şey söyler.
  const s = [...m.values()].sort((a, b) => Number(kesin(b.yer) > 0) - Number(kesin(a.yer) > 0) || b.n - a.n || kesin(b.yer) - kesin(a.yer))[0];
  if (s) return { yer: s.yer, okunan: s.o, elle: k.adElle[adAnahtari(s.o)] };
  return bekliyor ? undefined : { yer: null, okunan: okunan[0] };
};

/** Modelin okuyacağı gündem haberi: yalnız adı listede bulunamayan ağır ya da gelişen olayın son haberi (sınır hatlara kalsın). */
export const okunacakGundemHaberi = (o: Olay, yer: OlayYeri, izlenen: boolean): Haber | undefined =>
  !izlenen && yer?.tur !== "yer" && !o.haberler.some(hattanHaber) ? [...o.haberler].sort((a, b) => b.zaman.localeCompare(a.zaman))[0] : undefined;

