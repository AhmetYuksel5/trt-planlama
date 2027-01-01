import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { FilterSpecification, GeoJSONSource, Map as GlHarita } from "maplibre-gl";
import { ISO_ULKE, ULKE_HARITA, km, ulkeOlaylari, type Konum } from "../../harita";
import { metin } from "../../dil";
import type { Ulke } from "../../veri";
import { RENK, sinif, sokagiKaldir, tabanKur, yeniHarita } from "./haritaTabani";
import { ArananIsareti, BOLGELER, YakinlikDugmeleri, DugumIsareti, KumeIsareti, UlkeIsareti, adlariYerlestir, firsatlar, kumeKutusu, kumele, sicakIsolar, type Hedef, type MasaOzellikleri } from "./isaretler";

/*
 * Dünya masasının haritası (kullanıcı: sunumdaki harita gibi olsun, olay şehrin hangi bölgesindeyse orada dursun,
 * bölgeye yakınlaşmak kolay olsun): sahnenin tabanı (haritaTabani.ts), elle gezilir. Sürükle, tekerlek, iki parmak,
 * çift dokunuş, Shift ile kutu çizip yakınlaşma MapLibre'nin; döndürme ve eğme kapalı.
 *
 * İşaretler haritanın kendi kabının içindeki SVG'de: üzerlerinden de sürüklenir ve tekerlek çalışır. Konumları
 * her karede elle yazılır, kümeler ve adlar kamera durunca (uzun yakınlaşmada arada bir) yeniden kurulur.
 */
const ULKE_TIKLAMA = 6.5;
const SOKAKSIZ = 9;
const solan = (tam: number) => ["interpolate", ["linear"], ["zoom"], 6.5, tam, 8.5, 0] as unknown as number;
const isoda = (l: string[]): FilterSpecification => ["in", ["get", "iso"], ["literal", l]] as unknown as FilterSpecification;

/* Muhabirden olaya yay: iki uç arasında yukarı bombeli. */
const yay = (a: Konum, b: Konum): Konum[] => {
  const m: Konum = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.16];
  return Array.from({ length: 21 }, (_, i) => {
    const t = i / 20;
    return [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * m[k] + t * t * b[k]) as Konum;
  });
};

/* Yeri kesin olmayan olayın çevresi: gerçek uzaklıkta daire. */
const daire = ([lo, la]: Konum, kmCap: number): Konum[] =>
  Array.from({ length: 49 }, (_, i) => {
    const a = (i / 48) * 2 * Math.PI;
    return [lo + ((kmCap / 111.3) * Math.cos(a)) / Math.max(0.2, Math.cos((la * Math.PI) / 180)), la + (kmCap / 111.3) * Math.sin(a)] as Konum;
  });

export default function MasaHaritasi({ kamera, dug, olaylar, muhabirGoster, secili, seciliUlke, aranan, dugumAc, olayAc, ulkeAc, noktaSec, simdi, cokus, ortu, telefon, mesgul }: MasaOzellikleri & { cokus: () => void }) {
  const kap = useRef<HTMLDivElement>(null);
  const isaretler = useRef<SVGSVGElement>(null);
  const [harita, setHarita] = useState<GlHarita | null>(null);
  const [sokak, setSokak] = useState<"bekliyor" | "var" | "yok">("bekliyor");
  const [durak, setDurak] = useState(0);
  const ulkeAcRef = useRef(ulkeAc);
  ulkeAcRef.current = ulkeAc;
  const noktaRef = useRef(noktaSec);
  noktaRef.current = noktaSec;
  const basildi = useRef<[number, number]>([0, 0]);

  useEffect(() => {
    let g: GlHarita;
    let iptal = false;
    try {
      g = yeniHarita(kap.current!, { dragRotate: false, pitchWithRotate: false, touchPitch: false, minZoom: 0.8, maxZoom: 17, bounds: BOLGELER.bolge as unknown as [number, number, number, number],
        // Telefonda tam keskinlik (3 kat piksel) her kareyi üç kat uzatıyordu (kullanıcı: takılıyor); 1,5 yazıyı okunur tutar.
        ...(telefon && { pixelRatio: Math.min(window.devicePixelRatio || 1, 1.5), fadeDuration: 0, maxTileCacheSize: 60, fitBoundsOptions: { padding: { top: ortu?.current?.ust ?? 0, bottom: ortu?.current?.alt ?? 0, left: 0, right: 0 } } }) });
    } catch {
      cokus();
      return;
    }
    g.touchZoomRotate.disableRotation();
    g.keyboard.disableRotation();
    g.scrollZoom.setWheelZoomRate(1 / 260);
    kap.current!.querySelector("canvas")?.addEventListener("webglcontextlost", cokus);
    tabanKur(g, {
      hafif: telefon,
      iptal: () => iptal,
      cokus,
      sokak: setSokak,
      hazir: () => {
        g.addLayer({ id: "sicak1", type: "fill", source: "ulkeler", filter: isoda([]), paint: { "fill-color": "#4a2c44", "fill-opacity": solan(0.85) } }, "ulke-vurgu");
        g.addLayer({ id: "sicak2", type: "fill", source: "ulkeler", filter: isoda([]), paint: { "fill-color": "#6d2b3c", "fill-opacity": solan(0.9) } }, "ulke-vurgu");
        g.addLayer({ id: "ulke-secili", type: "line", source: "ulkeler", filter: isoda([]), paint: { "line-color": "#84adff", "line-width": 1.6 } });
        g.addSource("ulke-adlari", {
          type: "geojson",
          data: { type: "FeatureCollection", features: (Object.keys(ULKE_HARITA) as Ulke[]).map((u) => ({ type: "Feature", properties: { ad: metin(`u_${u}`, "ar") }, geometry: { type: "Point", coordinates: ULKE_HARITA[u].orta } })) },
        });
        g.addLayer({
          id: "ulke-adlari", type: "symbol", source: "ulke-adlari", minzoom: 2.6, maxzoom: 7,
          layout: { "text-field": ["get", "ad"], "text-font": ["Noto Sans Arabic, sans-serif"], "text-size": ["interpolate", ["linear"], ["zoom"], 2.6, 11, 6, 17], "text-padding": 10, "text-offset": [0, 1.3] },
          paint: { "text-color": RENK.yazi, "text-halo-color": RENK.deniz, "text-halo-width": 1.2, "text-opacity": 0.75 },
        });
        g.addSource("yaklasik", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
        g.addLayer({ id: "yaklasik", type: "fill", source: "yaklasik", paint: { "fill-color": "#84adff", "fill-opacity": 0.1 } });
        g.addLayer({ id: "yaklasik-kenar", type: "line", source: "yaklasik", paint: { "line-color": "#84adff", "line-width": 1.2, "line-opacity": 0.7, "line-dasharray": [3, 3] } });
        g.addSource("firsat", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
        g.addLayer({ id: "firsat", type: "line", source: "firsat", paint: { "line-color": "#fdb022", "line-width": 1.5, "line-dasharray": [3, 2.5] } });
        setHarita(g);
      },
    });
    // Ülkeye basınca ülke kartı; işarete basılan ya da sokak ölçeğindeki tık ülke seçmez.
    g.on("click", (e) => {
      const iso = String(g.queryRenderedFeatures(e.point, { layers: g.getLayer("ulkeler") ? ["ulkeler"] : [] })[0]?.properties.iso ?? "");
      if (noktaRef.current) return noktaRef.current([e.lngLat.lng, e.lngLat.lat], iso || undefined);
      if ((e.originalEvent.target as Element | null)?.closest?.("[role=button]") || g.getZoom() > ULKE_TIKLAMA) return;
      const u = ISO_ULKE.get(iso);
      if (u) ulkeAcRef.current(u);
    });
    return () => {
      iptal = true;
      g.remove();
    };
  }, []);

  useEffect(() => {
    if (!harita) return;
    if (sokak === "yok") {
      sokagiKaldir(harita);
      harita.setMaxZoom(SOKAKSIZ);
    } else if (sokak === "var" && !harita.getLayer("sehir-ad"))
      // Sunumda tek yer yazar; masada gezen kişi büyük şehirleri de görsün.
      harita.addLayer({
        id: "sehir-ad", type: "symbol", source: "sokak", "source-layer": "place", minzoom: 7, maxzoom: 12, filter: ["all", ["has", "name:ar"], sinif("city", "town") as never],
        layout: { "text-field": ["get", "name:ar"], "text-font": ["Noto Sans Arabic, sans-serif"], "text-size": 13, "text-padding": 16 },
        paint: { "text-color": RENK.yazi, "text-halo-color": RENK.deniz, "text-halo-width": 1.4 },
      });
  }, [sokak, harita]);

  /* --- Kamera --- */
  kamera.current = (h: Hedef) => {
    if (!harita) return;
    const sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { clientWidth: W, clientHeight: H } = harita.getContainer();
    const pay = Math.min(70, W / 6, H / 6);
    const o = ortu?.current ?? { ust: 0, alt: 0 };
    const c = "nokta" in h ? { center: h.nokta, zoom: Math.min(h.yakinlik, harita.getMaxZoom()) } : harita.cameraForBounds(h.kutu as unknown as [number, number, number, number], { padding: o.alt ? { top: o.ust + 16, bottom: o.alt + 16, left: 24, right: 24 } : pay, maxZoom: Math.min(h.enYakin ?? 10, harita.getMaxZoom()) });
    if (!c?.center) return;
    const m = harita.getCenter();
    const [lo, la] = Array.isArray(c.center) ? c.center : [(c.center as { lng: number }).lng, (c.center as { lat: number }).lat];
    // Sunumun 6–7 saniyesi izleyene; masada çalışan beklemesin.
    const sure = sakin ? 0 : Math.min(1700, 600 + 260 * Math.log10(1 + km([m.lng, m.lat], [lo, la])));
    // Örtülmeyen alanın ortası (telefonda çekmecenin üstü); kutuda payı yukarıdaki padding veriyor.
    const offset: [number, number] = "nokta" in h ? [0, (o.ust - o.alt) / 2] : [0, 0];
    harita.flyTo({ ...c, offset, duration: sure, curve: 1.3 });
  };

  /* --- Ülkeler, fırsat çizgileri --- */
  useEffect(() => {
    if (!harita) return;
    const s = sicakIsolar(olaylar);
    for (const n of [1, 2] as const) harita.setFilter(`sicak${n}`, isoda([...s].filter(([, x]) => x === n).map(([i]) => i)));
    const caplar = new Map(olaylar.flatMap((o) => (o.yer?.cap ? [[o.yer.anahtar, o.yer]] : [])));
    (harita.getSource("yaklasik") as GeoJSONSource).setData({
      type: "FeatureCollection",
      features: [...caplar.values()].map((y) => ({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [daire(y.konum, y.cap!)] } })),
    });
    (harita.getSource("firsat") as GeoJSONSource).setData({
      type: "FeatureCollection",
      features: muhabirGoster ? firsatlar(olaylar).map((f) => ({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: yay(f.a, f.b) } })) : [],
    });
  }, [harita, olaylar, muhabirGoster]);
  useEffect(() => {
    const l = seciliUlke ? [ULKE_HARITA[seciliUlke].iso] : [];
    harita?.setFilter("ulke-vurgu", isoda(l));
    harita?.setFilter("ulke-secili", isoda(l));
  }, [harita, seciliUlke]);

  /* --- İşaretler --- */
  const yerlestir = useMemo(
    () => () => {
      if (!harita) return;
      isaretler.current?.querySelectorAll<SVGGElement>("g[data-lo]").forEach((e) => {
        const p = harita.project([+e.dataset.lo!, +e.dataset.la!]);
        e.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
      });
    },
    [harita],
  );
  useEffect(() => {
    if (!harita) return;
    let son = harita.getZoom();
    const dur = () => {
      son = harita.getZoom();
      setDurak((x) => x + 1);
    };
    /*
     * Telefonda yalnız kaydırılırken işaretler tek parça taşınır (hazır çizilmiş katman, yeniden boyanmaz); ölçek
     * değişince tek tek. Haritada döndürme ve eğme olmadığı için kayma bütün işaretlerde aynı.
     */
    const svg = isaretler.current;
    let taban: { z: number; m: { lng: number; lat: number }; x: number; y: number } | null = null;
    const basla = () => {
      const m = harita.getCenter();
      const p = harita.project(m);
      taban = { z: harita.getZoom(), m, x: p.x, y: p.y };
      svg?.classList.add("geziliyor");
      if (mesgul) mesgul.current = true;
    };
    const oyna = () => {
      if (telefon && svg && taban && Math.abs(harita.getZoom() - taban.z) < 0.001) {
        const p = harita.project(taban.m);
        svg.style.transform = `translate3d(${(p.x - taban.x).toFixed(1)}px, ${(p.y - taban.y).toFixed(1)}px, 0)`;
        return;
      }
      if (svg && taban) {
        svg.style.transform = "";
        taban = null;
      }
      yerlestir();
      if (Math.abs(harita.getZoom() - son) > (telefon ? 1.5 : 0.7)) dur();
    };
    const bitti = () => {
      taban = null;
      if (mesgul) mesgul.current = false;
      if (svg) {
        svg.style.transform = "";
        svg.classList.remove("geziliyor");
      }
      yerlestir();
      dur();
    };
    if (telefon) harita.on("movestart", basla);
    harita.on("move", oyna);
    harita.on("moveend", bitti);
    harita.on("resize", dur);
    return () => void (harita.off("move", oyna), harita.off("movestart", basla), harita.off("moveend", bitti), harita.off("resize", dur));
  }, [harita, yerlestir, telefon]);
  useEffect(yerlestir);

  const kumeler = useMemo(() => {
    if (!harita) return [];
    return kumele(
      dug,
      (k) => {
        const p = harita.project(k);
        return [p.x, p.y];
      },
      secili,
    );
  }, [harita, dug, secili, durak]);
  const adlar = useMemo(() => adlariYerlestir(kumeler), [kumeler]);
  const ulkeler = useMemo(() => ulkeOlaylari(olaylar), [olaylar]);
  const yer = (k: Konum) => ({ "data-lo": k[0], "data-la": k[1] });
  // Sürüklemenin sonundaki tık işaret açmasın.
  const surukledi = (e: { clientX: number; clientY: number; detail: number }) => e.detail > 0 && Math.hypot(e.clientX - basildi.current[0], e.clientY - basildi.current[1]) > 5;
  const zoom = harita?.getZoom() ?? 0;
  const m = harita?.getCenter();
  const { clientWidth: W = 0, clientHeight: H = 0 } = harita?.getContainer() ?? {};

  return (
    <div className="hr-gl-kap" data-hr-gl data-hr-hazir={harita ? "1" : undefined} data-hr-sokak={sokak} data-hr-zoom={zoom.toFixed(2)} data-hr-merkez={m && `${m.lng.toFixed(4)},${m.lat.toFixed(4)}`}>
      <div ref={kap} className="hr-gl" />
      {harita &&
        createPortal(
          <svg
            ref={isaretler}
            className={`hr-isaretler${telefon ? " hafif" : ""}`}
            width={W}
            height={H}
            onPointerDownCapture={(e) => (basildi.current = [e.clientX, e.clientY])}
            onClickCapture={(e) => (surukledi(e) || noktaSec) && e.stopPropagation()}
            data-hr-svg
          >
            {zoom < 7 &&
              [...ulkeler].map(([u, l]) => (
                <g key={`u-${u}`} {...yer(ULKE_HARITA[u].orta)}>
                  <UlkeIsareti ulke={u} n={l.length} ac={() => ulkeAc(u)} />
                </g>
              ))}
            {kumeler.map((k) => {
              const d = k.uyeler[0];
              return (
                <g key={d.yer.anahtar} {...yer(d.yer.konum)}>
                  {k.uyeler.length > 1 ? (
                    <KumeIsareti k={k} ac={() => kamera.current(kumeKutusu(k))} />
                  ) : (
                    <DugumIsareti d={d} secili={secili === d.yer.anahtar} taraf={adlar.get(d.yer.anahtar)} simdi={simdi} ac={() => (d.olaylar.length === 1 && !d.isler.length && !d.muhabirler.length ? olayAc(d.olaylar[0]) : dugumAc(d))} />
                  )}
                </g>
              );
            })}
            {aranan && (
              <g {...yer(aranan.konum)}>
                <ArananIsareti ad={aranan.ad} />
              </g>
            )}
          </svg>,
          harita.getCanvasContainer(),
        )}
      <YakinlikDugmeleri yap={(yon) => harita?.easeTo({ zoom: harita.getZoom() + yon * 1.2, duration: 260 })} />
      {sokak === "var" && <p className="hr-atif">OpenFreeMap © OpenMapTiles · Data from OpenStreetMap</p>}
    </div>
  );
}
