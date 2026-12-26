import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import dunyaAdresi from "world-atlas/countries-50m.json?url";
import type { Konum } from "../../harita";

/*
 * Haritanın çizimi: sabit bir izdüşüm (Natural Earth), dünya 1600 birim
 * genişlikte. Yakınlaşma izdüşümü değiştirmez, SVG'nin viewBox'ı değişir;
 * noktalar ve ülkeler aynı koordinatta kalır. Ülke verisi (world-atlas, 50m)
 * ayrı dosya: yalnız bu sayfa açılınca iner, uygulamanın paketine girmez.
 */
export const GENISLIK = 1600;
export const YUKSEKLIK = 820;
const izdusum = geoNaturalEarth1().scale(292).translate([GENISLIK / 2, YUKSEKLIK / 2 + 28]);

export const yansit = (k: Konum): [number, number] => {
  const p = izdusum(k);
  return p ? [p[0], p[1]] : [0, 0];
};

export type Kutu = [x: number, y: number, w: number, h: number];

/** Boylam-enlem aralığının kutusu (ön ayarlar: dünya, bölge, Levant). */
export const aralikKutusu = (bat: number, guney: number, dogu: number, kuzey: number): Kutu => {
  const nokta = [yansit([bat, kuzey]), yansit([dogu, kuzey]), yansit([bat, guney]), yansit([dogu, guney]), yansit([(bat + dogu) / 2, kuzey]), yansit([(bat + dogu) / 2, guney])];
  const xs = nokta.map((p) => p[0]);
  const ys = nokta.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
};

export const ONAYAR = {
  dunya: [0, 40, GENISLIK, YUKSEKLIK - 70] as Kutu,
  bolge: aralikKutusu(-18, 5, 62, 56),
  levant: aralikKutusu(33.6, 30.6, 37.4, 34.6),
};
export type Onayar = keyof typeof ONAYAR;

export interface UlkeYolu {
  iso: string;
  d: string;
}

let yuklenen: Promise<UlkeYolu[]> | null = null;

/** Ülke yolları bir kez hesaplanır; Antarktika yok (haber haritasında boş yer kaplıyor). */
export const ulkeYollari = (): Promise<UlkeYolu[]> =>
  (yuklenen ??= fetch(dunyaAdresi)
    .then((r) => r.json() as Promise<Topology<{ countries: GeometryCollection }>>)
    .then((t) => {
      const fc = feature(t, t.objects.countries) as FeatureCollection<Geometry>;
      const yol = geoPath(izdusum);
      // Bir ondalık yeter (dünya 1600 birim; Levant'ta bile piksel altı), yol dizgisi yarıya iniyor.
      const kisa = (s: string) => s.replace(/\d+\.\d+/g, (m) => (+m).toFixed(1));
      return fc.features
        .filter((f: Feature) => f.id !== "010")
        .map((f: Feature) => ({ iso: String(f.id ?? ""), d: kisa(yol(f) ?? "") }))
        .filter((x) => x.d);
    })
    .catch((e) => {
      yuklenen = null;
      throw e;
    }));

let cografi: Promise<FeatureCollection<Geometry, { iso: string }>> | null = null;
/** Ülkeler coğrafi koordinatta (sokak haritası): aynı dosya, kimlik özellikte. */
export const ulkeGeojson = (): Promise<FeatureCollection<Geometry, { iso: string }>> =>
  (cografi ??= fetch(dunyaAdresi)
    .then((r) => r.json() as Promise<Topology<{ countries: GeometryCollection }>>)
    .then((t) => {
      const fc = feature(t, t.objects.countries) as FeatureCollection<Geometry>;
      return { type: "FeatureCollection", features: fc.features.filter((f) => f.id !== "010").map((f) => ({ ...f, properties: { iso: String(f.id ?? "") } })) } as FeatureCollection<Geometry, { iso: string }>;
    })
    .catch((e) => {
      cografi = null;
      throw e;
    }));

/** Ülkenin boylam-enlem kutusu; uzak adası olan ülkede (Fransa, ABD) en büyük parçasınınki, yoksa kutu dünyayı kaplıyor. */
export const ulkeSiniri = async (iso: string): Promise<[number, number, number, number] | undefined> => {
  const g = (await ulkeGeojson().catch(() => null))?.features.find((f) => f.properties.iso === iso)?.geometry;
  const parcalar = g?.type === "Polygon" ? [g.coordinates] : g?.type === "MultiPolygon" ? g.coordinates : [];
  return parcalar
    .map((p): [number, number, number, number] => {
      const lo = p[0].map((k) => k[0]);
      const la = p[0].map((k) => k[1]);
      return [Math.min(...lo), Math.min(...la), Math.max(...lo), Math.max(...la)];
    })
    .sort((a, b) => (b[2] - b[0]) * (b[3] - b[1]) - (a[2] - a[0]) * (a[3] - a[1]))[0];
};

/*
 * İki kutu arasında kamera yolu (van Wijk ve Nuij, "Smooth and efficient zooming and panning"): uzaklaşma,
 * kayma ve yakınlaşma tek eğride, ekrandaki hız sabit. Eski geçiş yakın ölçekte kayıp ortada az uzaklaşıyordu;
 * uzak maddede harita zıplıyor gibi görünüyordu (kullanıcı).
 */
export const ucusYolu = (a: Kutu, b: Kutu): ((t: number) => Kutu) => {
  const [ax, ay, w0, w1] = [a[0] + a[2] / 2, a[1] + a[3] / 2, a[2], b[2]];
  const dx = b[0] + b[2] / 2 - ax;
  const dy = b[1] + b[3] / 2 - ay;
  const u1 = Math.hypot(dx, dy);
  const R = 1.42;
  const kutu = (oran: number, w: number): Kutu => {
    const h = (w * b[3]) / b[2];
    return [ax + dx * oran - w / 2, ay + dy * oran - h / 2, w, h];
  };
  if (u1 < 1e-6) return (t) => kutu(t, w0 * (w1 / w0) ** t);
  const r = (i: 0 | 1) => {
    const w = i ? w1 : w0;
    const c = (w1 * w1 - w0 * w0 + (i ? -1 : 1) * R ** 4 * u1 * u1) / (2 * w * R * R * u1);
    return Math.log(Math.sqrt(c * c + 1) - c);
  };
  const r0 = r(0);
  const S = (r(1) - r0) / R;
  return (t) => {
    if (t >= 1) return b;
    const s = t * S;
    return kutu((w0 * (Math.cosh(r0) * Math.tanh(R * s + r0) - Math.sinh(r0))) / (R * R * u1), (w0 * Math.cosh(r0)) / Math.cosh(R * s + r0));
  };
};

/**
 * Uçuşun süresi (ms) 6–7 saniye (kullanıcı: 1–2 saniyede izleyen bölgenin dünyada nerede durduğunu
 * takip edemiyor); uzaklık ve yakınlaşma arttıkça 7'ye yaklaşır.
 */
export const ucusSuresi = (kmUzaklik: number, yakinlasma: number) => Math.round(6000 + Math.min(1000, 220 * Math.log10(1 + kmUzaklik) + 60 * Math.abs(yakinlasma)));
