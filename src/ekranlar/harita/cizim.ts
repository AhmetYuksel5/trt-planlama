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

/*
 * Ülkenin kutusu (ülke kartı açılınca harita ülkeye yakınlaşır). Uzak adası olan ülkede (Fransa, ABD)
 * kutu dünyayı kaplamasın diye çok parçalı ülkede en büyük parçanın kutusu.
 */
const ULKE_KUTU = new Map<string, Kutu>();
export const ulkeKutusu = (iso: string): Kutu | undefined => ULKE_KUTU.get(iso);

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
