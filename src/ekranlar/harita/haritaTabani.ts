import { Map as GlHarita, getRTLTextPluginStatus, setRTLTextPlugin, type LayerSpecification, type MapOptions } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
// Paketin exports alanı dist dosyasını kapatıyor; eklenti ayrı dosya olarak lazım (haritanın işçisi yükler).
import rtlAdresi from "../../../node_modules/@mapbox/mapbox-gl-rtl-text/dist/mapbox-gl-rtl-text.js?url";
import { ulkeGeojson } from "./cizim";

/*
 * Toplantı sahnesinin ve Dünya masasının ortak harita tabanı (kullanıcı: masadaki harita sunumdaki gibi olsun):
 * uzakta bizim ülkelerimiz, yaklaşınca OpenFreeMap'in sokakları, sunumun laciverti. Biri değişince öbürü de değişir.
 */
const SOKAK = "https://tiles.openfreemap.org/planet";
export const RENK = { deniz: "#0b1a33", kara: "#1b2d4f", vurgu: "#2a4272", yesil: "#1a3350", bina: "#223660", kucukYol: "#2b4069", ortaYol: "#354d7b", anaYol: "#46629a", ray: "#2a3c60", yazi: "#93a4c3" };

const belir = (son = 1) => ["interpolate", ["linear"], ["zoom"], 7.5, 0, 9.5, son] as unknown as number;
const kalin = (a: number, b: number) => ["interpolate", ["exponential", 1.6], ["zoom"], 9, a, 16, b] as unknown as number;
export const sinif = (...l: string[]) => ["in", ["get", "class"], ["literal", l]] as unknown as undefined;

const sokakKatmanlari = (): LayerSpecification[] => {
  const k = { source: "sokak", minzoom: 7.5 } as const;
  const yol = (id: string, siniflar: string[], renk: string, a: number, b: number, minzoom: number): LayerSpecification => ({
    ...k, id, type: "line", "source-layer": "transportation", minzoom, filter: sinif(...siniflar), layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": renk, "line-width": kalin(a, b), "line-opacity": belir() },
  });
  return [
    { id: "sokak-zemin", type: "background", minzoom: 7.5, paint: { "background-color": RENK.kara, "background-opacity": belir() } },
    { ...k, id: "sokak-yesil", type: "fill", "source-layer": "landcover", filter: sinif("wood", "grass"), paint: { "fill-color": RENK.yesil, "fill-opacity": belir(0.7) } },
    { ...k, id: "sokak-park", type: "fill", "source-layer": "park", paint: { "fill-color": RENK.yesil, "fill-opacity": belir(0.7) } },
    { ...k, id: "sokak-su", type: "fill", "source-layer": "water", paint: { "fill-color": RENK.deniz, "fill-opacity": belir() } },
    { ...k, id: "sokak-akarsu", type: "line", "source-layer": "waterway", paint: { "line-color": RENK.deniz, "line-width": kalin(0.6, 5), "line-opacity": belir() } },
    { ...k, id: "sokak-pist", type: "line", "source-layer": "aeroway", minzoom: 10, filter: sinif("runway", "taxiway"), paint: { "line-color": RENK.ortaYol, "line-width": kalin(0.8, 18) } },
    { ...k, id: "sokak-bina", type: "fill", "source-layer": "building", minzoom: 13, paint: { "fill-color": RENK.bina, "fill-opacity": ["interpolate", ["linear"], ["zoom"], 13, 0, 14, 0.8] } },
    { ...k, id: "sokak-ray", type: "line", "source-layer": "transportation", minzoom: 10, filter: sinif("rail", "transit"), paint: { "line-color": RENK.ray, "line-width": kalin(0.5, 3) } },
    yol("sokak-kucuk", ["minor", "service"], RENK.kucukYol, 0.2, 7, 12),
    yol("sokak-orta", ["tertiary", "secondary"], RENK.ortaYol, 0.5, 11, 9.5),
    yol("sokak-ana", ["primary", "trunk", "motorway"], RENK.anaYol, 0.9, 14, 7.5),
    {
      // Yalnız Arapça adı olan yer yazılır (içerik Arapça); gerisi adsız kalır.
      ...k, id: "sokak-ad", type: "symbol", "source-layer": "place", minzoom: 10, filter: ["all", ["has", "name:ar"], sinif("suburb", "quarter", "neighbourhood", "town", "village") as never],
      layout: { "text-field": ["get", "name:ar"], "text-font": ["Noto Sans Arabic, sans-serif"], "text-size": ["interpolate", ["linear"], ["zoom"], 10, 12, 15, 17], "text-max-width": 8, "text-padding": 14 },
      paint: { "text-color": RENK.yazi, "text-halo-color": RENK.deniz, "text-halo-width": 1.4 },
    },
  ];
};

/** Boş zeminli harita; ekran kartı yoksa atar (çağıran eski çizime döner). */
export const yeniHarita = (container: HTMLElement, secenek: Partial<MapOptions>): GlHarita => {
  if (getRTLTextPluginStatus() === "unavailable") setRTLTextPlugin(new URL(rtlAdresi, location.href).href, true).catch(() => {});
  return new GlHarita({
    container,
    style: { version: 8, sources: {}, layers: [{ id: "zemin", type: "background", paint: { "background-color": RENK.deniz } }] },
    center: [26, 33],
    zoom: 2.6,
    attributionControl: false,
    fadeDuration: 200,
    renderWorldCopies: false,
    ...secenek,
  });
};

/** Ülkeler, sonra sokaklar. `iptal` ekran kapanınca; sokak servisi cevap vermezse "yok" ve ülkeler kalır. */
/* Telefonda çizilmeyen ayrıntı (kullanıcı: telefonda takılıyordu): her karede en çok yer tutan, yer bulmaya yaramayan katmanlar. */
const AGIR = new Set(["sokak-bina", "sokak-yesil", "sokak-park", "sokak-akarsu", "sokak-ray", "sokak-pist"]);
export const tabanKur = (g: GlHarita, o: { hafif?: boolean; iptal: () => boolean; hazir: () => void; cokus: () => void; sokak: (x: "var" | "yok") => void }) => {
  const kur = async () => {
    try {
      const data = await ulkeGeojson();
      if (o.iptal()) return;
      g.addSource("ulkeler", { type: "geojson", data, ...(o.hafif && { tolerance: 1, buffer: 32, maxzoom: 8 }) });
      g.addLayer({ id: "ulkeler", type: "fill", source: "ulkeler", paint: { "fill-color": RENK.kara } });
      g.addLayer({ id: "ulke-vurgu", type: "fill", source: "ulkeler", filter: ["==", ["get", "iso"], ""], paint: { "fill-color": RENK.vurgu, "fill-opacity": ["interpolate", ["linear"], ["zoom"], 6.5, 1, 8.5, 0] } });
      g.addLayer({ id: "ulke-sinir", type: "line", source: "ulkeler", paint: { "line-color": RENK.deniz, "line-width": 1 } });
      o.hazir();
    } catch {
      if (!o.iptal()) o.cokus();
      return;
    }
    try {
      const r = await fetch(SOKAK, { signal: AbortSignal.timeout(8000) });
      const { tiles } = (await r.json()) as { tiles: string[] };
      if (o.iptal()) return;
      g.addSource("sokak", { type: "vector", tiles, maxzoom: 14 });
      for (const k of sokakKatmanlari()) if (!o.hafif || !AGIR.has(k.id)) g.addLayer(k);
      o.sokak("var");
    } catch {
      if (!o.iptal()) o.sokak("yok");
    }
  };
  g.on("load", kur);
  // Adres cevap verip karolar gelmiyorsa (kurum ağı engelliyor) boş zeminde kalınmasın.
  let hata = 0;
  let gelen = 0;
  g.on("sourcedata", (e) => {
    if (e.sourceId === "sokak" && "tile" in e && e.tile) gelen++;
  });
  g.on("error", (e) => {
    if ((e as { sourceId?: string }).sourceId === "sokak" && ++hata >= 4 && !gelen) o.sokak("yok");
  });
};

/** Sokak gelmedi: katmanlar kalkar, ülkeler her ölçekte görünür. */
export const sokagiKaldir = (g: GlHarita) => {
  if (!g.getSource("sokak")) return;
  for (const k of sokakKatmanlari()) if (g.getLayer(k.id)) g.removeLayer(k.id);
  g.removeSource("sokak");
};
