import { useEffect, useMemo, useRef, useState } from "react";
import { Map as GlHarita, getRTLTextPluginStatus, setRTLTextPlugin, type LayerSpecification, type PaddingOptions } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
// Paketin exports alanı dist dosyasını kapatıyor; eklenti ayrı dosya olarak lazım (haritanın işçisi yükler).
import rtlAdresi from "../../../node_modules/@mapbox/mapbox-gl-rtl-text/dist/mapbox-gl-rtl-text.js?url";
import { km, sahneYerleri, type Konum, type SahneOgesi } from "../../harita";
import type { Odak } from "../../sahneYeri";
import { TUR_SIMGE } from "./Harita";
import { ucusSuresi, ulkeGeojson } from "./cizim";
import type { DosyaOlayi } from "./Sahne";

/*
 * Sahnenin haritası (harita.md › Toplantı sahnesi): dünyadan sokağa tek harita. Uzakta bizim ülkelerimiz
 * (world-atlas, sahnenin laciverti), şehre inince OpenFreeMap'in sokakları yavaşça belirir; sınırlar her
 * ölçekte bizim verimizden, servisin sınır çizgisi ve ülke adı çizilmez.
 *
 * Servis ücretsiz, anahtarsız, ama kesintisizlik sözü yok: cevap vermezse sokaklar çizilmez, kamera şehre
 * kadar değil bölgeye kadar iner, toplantı sürer. Ekran kartı yoksa `cokus` ile eski çizime dönülür.
 */
const SOKAK = "https://tiles.openfreemap.org/planet";
const RENK = { deniz: "#0b1a33", kara: "#1b2d4f", vurgu: "#2a4272", yesil: "#1a3350", bina: "#223660", kucukYol: "#2b4069", ortaYol: "#354d7b", anaYol: "#46629a", ray: "#2a3c60", yazi: "#93a4c3" };

export interface Pay {
  ust: number;
  alt: number;
  sol: number;
  sag: number;
}

const belir = (son = 1) => ["interpolate", ["linear"], ["zoom"], 7.5, 0, 9.5, son] as unknown as number;
const kalin = (a: number, b: number) => ["interpolate", ["exponential", 1.6], ["zoom"], 9, a, 16, b] as unknown as number;
const sinif = (...l: string[]) => ["in", ["get", "class"], ["literal", l]] as unknown as undefined;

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

const YAKINLIK = { mekan: 14.6, sehir: 12.1, bolge: 6.2, ulke: 4.8 } as const;
/* Sokak yokken şehirde bizim çizimimiz bu ölçekten sonra boş. */
const SOKAKSIZ = 6.4;

export interface HaritaOzellikleri {
  ogeler: SahneOgesi[];
  sira: number;
  ozet: boolean;
  olaylar: DosyaOlayi[];
  odak?: Odak;
  /** Gösterilen maddenin anahtarı; kamera varınca `varis` bununla çağrılır. */
  anahtar: string;
  varis: (anahtar: string) => void;
  sec: (i: number) => void;
}

export default function SokakHaritasi({ ogeler, sira, ozet, olaylar, odak, anahtar, varis, sec, pay, odakPayi, cokus }: HaritaOzellikleri & { pay: Pay; odakPayi: Pay; cokus: () => void }) {
  const kap = useRef<HTMLDivElement>(null);
  const isaretler = useRef<SVGSVGElement>(null);
  const [harita, setHarita] = useState<GlHarita | null>(null);
  const [sokak, setSokak] = useState<"bekliyor" | "var" | "yok">("bekliyor");
  // Özetin adları ekran pikselinde yerleşiyor: kamera durunca yeniden.
  const [durak, setDurak] = useState(0);
  const varisRef = useRef(varis);
  varisRef.current = varis;

  useEffect(() => {
    let g: GlHarita;
    let iptal = false;
    try {
      if (getRTLTextPluginStatus() === "unavailable") setRTLTextPlugin(new URL(rtlAdresi, location.href).href, true).catch(() => {});
      g = new GlHarita({
        container: kap.current!,
        style: {
          version: 8,
          sources: {},
          layers: [{ id: "zemin", type: "background", paint: { "background-color": RENK.deniz } }],
        },
        center: [26, 33],
        zoom: 2.6,
        interactive: false,
        attributionControl: false,
        fadeDuration: 200,
        renderWorldCopies: false,
      });
    } catch {
      cokus();
      return;
    }
    kap.current!.querySelector("canvas")?.addEventListener("webglcontextlost", cokus);
    const kur = async () => {
      try {
        const data = await ulkeGeojson();
        if (iptal) return;
        g.addSource("ulkeler", { type: "geojson", data });
        g.addLayer({ id: "ulkeler", type: "fill", source: "ulkeler", paint: { "fill-color": RENK.kara } });
        g.addLayer({ id: "ulke-vurgu", type: "fill", source: "ulkeler", filter: ["==", ["get", "iso"], ""], paint: { "fill-color": RENK.vurgu, "fill-opacity": ["interpolate", ["linear"], ["zoom"], 6.5, 1, 8.5, 0] } });
        g.addLayer({ id: "ulke-sinir", type: "line", source: "ulkeler", paint: { "line-color": RENK.deniz, "line-width": 1 } });
        setHarita(g);
      } catch {
        if (!iptal) cokus();
        return;
      }
      try {
        const r = await fetch(SOKAK, { signal: AbortSignal.timeout(8000) });
        const { tiles } = (await r.json()) as { tiles: string[] };
        if (iptal) return;
        g.addSource("sokak", { type: "vector", tiles, maxzoom: 14 });
        for (const k of sokakKatmanlari()) g.addLayer(k);
        setSokak("var");
      } catch {
        if (!iptal) setSokak("yok");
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
      if ((e as { sourceId?: string }).sourceId === "sokak" && ++hata >= 4 && !gelen) setSokak("yok");
    });
    return () => {
      iptal = true;
      g.remove();
    };
  }, []);

  // Sokak gelmedi: katmanlar kalkar, ülkeler her ölçekte görünür.
  useEffect(() => {
    if (sokak !== "yok" || !harita?.getSource("sokak")) return;
    for (const k of sokakKatmanlari()) if (harita.getLayer(k.id)) harita.removeLayer(k.id);
    harita.removeSource("sokak");
  }, [sokak, harita]);

  // İşaretler SVG'de, konumları her karede elle: React'i kare başına çizdirmek uçuşu takıltıyordu.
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
    const dur = () => setDurak((x) => x + 1);
    harita.on("move", yerlestir);
    harita.on("resize", yerlestir);
    harita.on("moveend", dur);
    return () => void (harita.off("move", yerlestir), harita.off("resize", yerlestir), harita.off("moveend", dur));
  }, [harita, yerlestir]);
  useEffect(yerlestir);

  const oge = ozet ? undefined : ogeler[sira];
  const hedef = useMemo((): { merkez: Konum; yakinlik: number; pay: Pay } | undefined => {
    if (!harita) return undefined;
    const sigdir = (l: Konum[], enYakin: number, p: Pay) => {
      const lo = l.map((k) => k[0]);
      const la = l.map((k) => k[1]);
      // Elle (Mercator, 512 birimlik dünya): cameraForBounds haritanın o anki payını da ekliyor, uçuşta yanlış çıkıyordu.
      const my = (la_: number) => (1 - Math.asinh(Math.tan((la_ * Math.PI) / 180)) / Math.PI) / 2;
      const [x0, x1] = [Math.min(...lo) / 360, Math.max(...lo) / 360];
      const [y0, y1] = [my(Math.max(...la)), my(Math.min(...la))];
      const { clientWidth: W, clientHeight: H } = harita.getContainer();
      const zoom = Math.log2(Math.min(Math.max(80, W - p.sol - p.sag - 170) / Math.max(1e-9, x1 - x0), Math.max(60, H - p.ust - p.alt - 130) / Math.max(1e-9, y1 - y0)) / 512);
      const enlem = (Math.atan(Math.sinh(Math.PI * (1 - (y0 + y1)))) * 180) / Math.PI;
      const orta: Konum = [((x0 + x1) / 2) * 360, enlem];
      return { merkez: orta, yakinlik: Math.max(1, Math.min(enYakin, zoom)), pay: p };
    };
    if (!oge) {
      const l = ogeler.filter((x) => x.yer && x.tur === "paket").map((x) => x.yer!.konum);
      return l.length ? sigdir(l, 6, pay) : { merkez: [38, 30], yakinlik: 3, pay };
    }
    if (oge.tur === "baslik") {
      const l = [...ogeler.filter((x) => x.planBaslikId === oge.planBaslikId && x.yer && !x.yer.yaklasik).map((x) => x.yer!.konum), ...olaylar.flatMap((o) => (o.yer ? [o.yer.konum] : []))];
      if (new Set(l.map(String)).size > 1) return sigdir(l, 7.4, pay);
      return odak ? { merkez: odak.konum, yakinlik: odak.duzey === "ulke" ? YAKINLIK.ulke : 5.6, pay } : undefined;
    }
    if (!odak) return undefined;
    const y = YAKINLIK[odak.duzey];
    return { merkez: odak.konum, yakinlik: sokak === "var" ? y : Math.min(y, SOKAKSIZ), pay: odakPayi };
  }, [harita, ogeler, oge, olaylar, odak, pay, odakPayi, sokak]);

  // Hedef değer olarak karşılaştırılır: kayıt değişince (başka madde onaylandı) kamera yeniden uçmasın.
  const hedefAnahtari = JSON.stringify(hedef);
  useEffect(() => {
    if (!harita) return;
    harita.setFilter("ulke-vurgu", ["==", ["get", "iso"], odak?.iso ?? ""]);
  }, [harita, odak?.iso]);
  useEffect(() => {
    if (!harita) return;
    if (!hedef) {
      // Yeri belli olmayan madde: harita durur, kart beklemez.
      varisRef.current(anahtar);
      return;
    }
    const c = harita.getCenter();
    const padding: PaddingOptions = { top: hedef.pay.ust, bottom: hedef.pay.alt, left: hedef.pay.sol, right: hedef.pay.sag };
    const uzak = km([c.lng, c.lat], hedef.merkez);
    const fark = hedef.yakinlik - harita.getZoom();
    if (uzak < 0.05 && Math.abs(fark) < 0.05) {
      harita.jumpTo({ center: hedef.merkez, zoom: hedef.yakinlik, padding });
      varisRef.current(anahtar);
      return;
    }
    const sure = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : ucusSuresi(uzak, fark);
    if (sure) harita.flyTo({ center: hedef.merkez, zoom: hedef.yakinlik, padding, duration: sure, curve: 1.42 });
    else harita.jumpTo({ center: hedef.merkez, zoom: hedef.yakinlik, padding });
    // Süre sayılır, moveend beklenmez: arka plandaki sekmede kareler durunca kart hiç gelmezdi.
    const z = setTimeout(() => varisRef.current(anahtar), sure);
    return () => clearTimeout(z);
  }, [harita, hedefAnahtari, anahtar]);

  /* --- İşaretler (ekran pikselinde; çizim dili eski sahneyle aynı) --- */
  const ozetYerleri = useMemo(() => (ozet ? sahneYerleri(ogeler) : []), [ozet, ogeler]);
  const ozetAdlari = useMemo(() => {
    const m = new Map<string, "sol" | "sag">();
    if (!ozet || !harita) return m;
    const kutular: [number, number, number, number][] = [];
    const sigar = (x: number, y: number, w: number, h: number) => {
      if (kutular.some(([a, b, c, d]) => x < a + c && x + w > a && y < b + d && y + h > b)) return false;
      kutular.push([x, y, w, h]);
      return true;
    };
    const W = harita.getContainer().clientWidth;
    for (const g of ozetYerleri) {
      const p = harita.project(g.yer.konum);
      const w = g.yer.ad.ar.length * 14 + 12;
      if (p.x - 26 - w > pay.sol && sigar(p.x - 26 - w, p.y - 18, w, 36)) m.set(g.yer.anahtar, "sol");
      else if (p.x + 26 + w < W - pay.sag && sigar(p.x + 26, p.y - 18, w, 36)) m.set(g.yer.anahtar, "sag");
    }
    return m;
  }, [ozet, harita, ozetYerleri, durak, pay]);
  const yer = (k: Konum) => ({ "data-lo": k[0], "data-la": k[1] });
  const sehirde = !!oge && oge.tur !== "baslik";
  // Gösterilen en üstte: aynı şehirdeki başka maddenin numarası onu örtmesin.
  const sirali = ozet ? [] : ogeler.map((x, i) => [x, i] as const).sort(([, a], [, b]) => Number(a === sira) - Number(b === sira));
  return (
    <div className="sh-harita" data-sahne-harita={harita ? "1" : undefined} data-sahne-sokak={sokak} data-sahne-duzey={odak?.duzey}>
      <div ref={kap} className="sh-gl" />
      <svg ref={isaretler} className="sh-isaretler" aria-hidden>
        {ozetYerleri.map((g) => {
          const e = ozetAdlari.get(g.yer.anahtar);
          return (
            <g key={g.yer.anahtar} {...yer(g.yer.konum)} className={`sh-nokta ozet ${g.karar}`} data-sahne-ozet-yer={g.yer.anahtar}>
              <circle r={17} strokeWidth={3} />
              {g.ogeler.length > 1 && (
                <text y={6.5} fontSize={18} className="sh-sayi">
                  {g.ogeler.length}
                </text>
              )}
              {e && (
                <text x={e === "sol" ? -26 : 26} y={9} fontSize={25} strokeWidth={7} className={`sh-ad${e === "sag" ? " sag" : ""}`}>
                  {g.yer.ad.ar}
                </text>
              )}
            </g>
          );
        })}
        {!ozet &&
          olaylar.map((o) => {
            // Şehirde olay işareti maddenin kendi noktasının altında kalır; olaylar Gündemden panelinde.
            if (!o.yer || (sehirde && oge?.yer?.anahtar === o.yer.anahtar)) return null;
            const S = TUR_SIMGE[o.tur];
            return (
              <g key={o.olay.id} {...yer(o.yer.konum)} className={`sh-olay ${o.derece}`} data-sahne-olay={o.tur}>
                <circle r={16} strokeWidth={2.5} />
                <S x={-10} y={-10} width={20} height={20} strokeWidth={2.4} className="sh-olay-simge" />
              </g>
            );
          })}
        {sirali.map(([x, i]) => {
          const simdi = i === sira;
          const konum = simdi ? odak?.konum : x.yer?.konum;
          if (!konum || x.tur === "baslik") return null;
          const gelisme = x.tur === "gelisme";
          if (gelisme && !simdi && x.planBaslikId !== oge?.planBaslikId) return null;
          const r = simdi ? 23 : gelisme ? 9 : 14;
          return (
            <g key={x.id} {...yer(konum)} className={`sh-nokta ${x.karar}${simdi ? " simdi" : ""}${gelisme ? " gelisme" : ""}`} onClick={() => sec(i)} data-sahne-nokta={x.tur}>
              {simdi && <circle r={r} className="sh-nabiz" />}
              <circle r={r} strokeWidth={3} />
              {(!gelisme || simdi) && (
                <text y={r * 0.36} fontSize={r * 1.05}>
                  {i + 1}
                </text>
              )}
              {simdi && (
                <text y={r + 40} fontSize={36} strokeWidth={8} className="sh-ad orta">
                  {odak?.ad}
                </text>
              )}
            </g>
          );
        })}
        {oge?.tur === "baslik" && odak && (
          <g {...yer(odak.konum)} className="sh-dosya-yeri" data-sahne-dosya-yeri={oge.yer?.anahtar}>
            <circle r={35} strokeWidth={3} strokeDasharray="8 6" />
            <text x={-46} y={13} fontSize={38} strokeWidth={8} className="sh-ad">
              {odak.ad}
            </text>
          </g>
        )}
      </svg>
      {sokak === "var" && (
        <p className="sh-kaynak">
          OpenFreeMap © OpenMapTiles · Data from OpenStreetMap
        </p>
      )}
    </div>
  );
}
