import { Minus, Plus } from "lucide-react";
import { useDil } from "../../dil";
import { olayYasi, sicakUlkeler, ULKE_HARITA, type Dugum, type HaritaOlayi, type Konum, type OlayTuru } from "../../harita";
import { hattanMi } from "../../haritaKaynak";
import type { Ulke } from "../../veri";
import { TUR_SIMGE } from "./Harita";

/*
 * Dünya masasının işaretleri, başlangıç noktasında ve ekran pikselinde. Sokak haritası (MasaHaritasi.tsx) ile ekran
 * kartı yetmeyince dönülen çizim (Harita.tsx → HaritaCizimi) aynı işareti koyar; yalnız yerleştirme ayrı.
 */

/** Kameranın gideceği yer: nokta ve ölçek (MapLibre zoom) ya da boylam-enlem kutusu. */
export type Hedef = { nokta: Konum; yakinlik: number } | { kutu: [bat: number, guney: number, dogu: number, kuzey: number]; enYakin?: number };

export const BOLGELER = {
  dunya: [-120, -36, 150, 64],
  bolge: [-8, 10, 62, 44],
  levant: [33.4, 29.4, 38.2, 35],
  korfez: [41, 12.5, 60, 33],
  kafrika: [-14, 14, 38, 38],
  avrupa: [-11, 36, 42, 60],
} as const satisfies Record<string, readonly [number, number, number, number]>;
export type Bolge = keyof typeof BOLGELER;

/** Telefonda haritanın üstünü örten arama satırı ve çekmece (piksel): kamera kalan alanı ortalar. */
export interface Ortu {
  ust: number;
  alt: number;
}
export interface MasaOzellikleri {
  ortu?: React.MutableRefObject<Ortu | null>;
  /** Hafif çizim: düşük keskinlik, az ayrıntı, gezerken durağan işaretler. */
  telefon?: boolean;
  /** Harita geziliyor: ağır hesap bekler (sakinVeri.ts). */
  mesgul?: React.MutableRefObject<boolean>;
  kamera: React.MutableRefObject<(h: Hedef) => void>;
  dug: Dugum[];
  olaylar: HaritaOlayi[];
  muhabirGoster: boolean;
  /** Seçili yerin anahtarı: kümeye girmez, halkası var. */
  secili?: string;
  seciliUlke?: Ulke;
  aranan?: { konum: Konum; ad: string };
  dugumAc: (d: Dugum) => void;
  olayAc: (o: HaritaOlayi) => void;
  ulkeAc: (u: Ulke) => void;
  /** Olayın yeri düzeltilirken: haritaya dokunulan nokta (ülke kartı açılmaz). */
  noktaSec?: (k: Konum, iso?: string) => void;
  simdi: number;
}

export interface Kume {
  x: number;
  y: number;
  uyeler: Dugum[];
}
const KUME_PX = 34;
/** Ekran pikselinde kümeleme: 34 pikselden yakın düğümler tek işaret; seçili yer kümeye girmez, panelinin yeri görünsün. */
export const kumele = (dug: Dugum[], proje: (k: Konum) => [number, number], secili?: string): Kume[] => {
  const agirlik = (d: Dugum) => d.olaylar.length * 3 + d.isler.length + d.muhabirler.length + d.yaklasanlar.length;
  const l: Kume[] = [];
  for (const d of [...dug].sort((a, b) => agirlik(b) - agirlik(a))) {
    const [x, y] = proje(d.yer.konum);
    const k = d.yer.anahtar === secili ? undefined : l.find((c) => c.uyeler[0].yer.anahtar !== secili && Math.hypot(c.x - x, c.y - y) < KUME_PX);
    if (k) k.uyeler.push(d);
    else l.push({ x, y, uyeler: [d] });
  }
  return l;
};
export const kumeKutusu = (k: Kume): Hedef => {
  const lo = k.uyeler.map((d) => d.yer.konum[0]);
  const la = k.uyeler.map((d) => d.yer.konum[1]);
  return { kutu: [Math.min(...lo), Math.min(...la), Math.max(...lo), Math.max(...la)], enYakin: 15 };
};

const yaricap = (d: Dugum) => (d.olaylar[0] ? 8.5 + Math.min(d.olaylar[0].olay.kaynaklar.length, 8) * 0.8 : 9.5);

export type AdTarafi = "sol" | "sag";
/** Yer adları: önce sola, sonra sağa; ikisine de sığmazsa yazılmaz. */
export const adlariYerlestir = (kumeler: Kume[]): Map<string, AdTarafi> => {
  const m = new Map<string, AdTarafi>();
  const dolu: [number, number, number, number][] = [];
  const sigar = (x: number, y: number, w: number, h: number) => {
    if (dolu.some(([a, b, c, d]) => x < a + c && x + w > a && y < b + d && y + h > b)) return false;
    dolu.push([x, y, w, h]);
    return true;
  };
  for (const k of kumeler) {
    if (k.uyeler.length > 1) continue;
    const d = k.uyeler[0];
    const r = yaricap(d);
    const w = d.yer.ad.ar.length * 7.2 + 6;
    if (sigar(k.x - r - 6 - w, k.y - 9, w, 18)) m.set(d.yer.anahtar, "sol");
    else if (sigar(k.x + r + 6, k.y - 9, w, 18)) m.set(d.yer.anahtar, "sag");
  }
  return m;
};

const SON_DAKIKA = 60 * 60_000;

export function KumeIsareti({ k, ac }: { k: Kume; ac: () => void }) {
  const { t } = useDil();
  const n = k.uyeler.reduce((a, d) => a + d.olaylar.length + d.isler.length + d.yaklasanlar.length, 0) || k.uyeler.length;
  const agir = k.uyeler.some((d) => d.olaylar.some((o) => o.derece === "agir"));
  return (
    <g className="hr-kume" role="button" tabIndex={0} aria-label={t("hrKume").replace("{n}", String(k.uyeler.length))} data-hr-kume={k.uyeler.length} onClick={ac} onKeyDown={(e) => e.key === "Enter" && ac()}>
      <circle r={15} className={agir ? "agir" : ""} />
      <text y={4.5} fontSize={13}>
        {n}
      </text>
      <circle r={22} className="hr-dokun" />
    </g>
  );
}

export function UlkeIsareti({ ulke, n, ac }: { ulke: Ulke; n: number; ac: () => void }) {
  const { t } = useDil();
  return (
    <g className="hr-ulke-olay" role="button" tabIndex={0} aria-label={t("hrUlkeDuzeyindeOlay").replace("{n}", String(n))} data-hr-ulke={ulke} onClick={ac} onKeyDown={(e) => e.key === "Enter" && ac()}>
      <circle r={11} strokeWidth={1.5} strokeDasharray="3 2.5" />
      <text y={4} fontSize={11}>
        {n}
      </text>
      <circle r={22} className="hr-dokun" />
    </g>
  );
}

export function DugumIsareti({ d, secili, taraf, simdi, ac }: { d: Dugum; secili: boolean; taraf?: AdTarafi; simdi: number; ac: () => void }) {
  const { dil } = useDil();
  const enAgir = d.olaylar[0];
  const ilkYaklasan = d.yaklasanlar[0];
  const r = yaricap(d);
  const planda = !!d.isler.length || enAgir?.kapsam === "plan";
  // Türün simgesi işaretin içinde (kullanıcı: çatışma, toplantı, gösteri, faaliyet ayrı biçimde).
  const simge = (tur: OlayTuru, w: number, sinif: string) => {
    const S = TUR_SIMGE[tur];
    return <S x={-w / 2} y={-w / 2} width={w} height={w} strokeWidth={2.4} className={`hr-isaret-simge ${sinif}`} aria-hidden />;
  };
  const yas = enAgir ? olayYasi(enAgir.olay, simdi) : 0;
  const m = d.muhabirler.find((x) => x.hal === "sirada") ?? d.muhabirler.find((x) => x.hal === "gorevde") ?? d.muhabirler[0];
  const yalniz = !enAgir && !d.isler.length;
  const e = yalniz ? 5.5 : 4.5;
  const mk = yalniz ? 0 : r * 0.75;
  return (
    <g className="hr-dugum" role="button" tabIndex={0} aria-label={dil === "ar" ? d.yer.ad.ar : d.yer.ad[dil]} data-hr-dugum={d.yer.anahtar} data-hr-mekan={d.yer.icinde?.anahtar} onClick={ac} onKeyDown={(x) => x.key === "Enter" && ac()}>
      {enAgir ? (
        <>
          {simdi - Date.parse(enAgir.olay.son) < SON_DAKIKA && <circle r={r} className={`hr-nabiz ${enAgir.derece}`} />}
          {d.yer.cap && <circle r={r + 6} strokeWidth={1.4} strokeDasharray="2 3" className="hr-yaklasik-halka" data-hr-yaklasik />}
          {planda && <circle r={r + 4} strokeWidth={2} className="hr-plan-halka" />}
          {/* Yaşlanan olay solar: bir günden, üç günden, bir haftadan eski. */}
          <g className={`hr-olay-g yas-${yas}`} data-hr-yas={yas} data-hr-tur={enAgir.tur}>
            <circle r={r} strokeWidth={enAgir.derece === "izlenen" ? 2 : 1.5} className={`hr-olay ${enAgir.derece}`} />
            {simge(enAgir.tur, r * 1.2, enAgir.derece)}
          </g>
          {d.olaylar.some(hattanMi) && <circle cx={-r * 0.8} cy={-r * 0.8} r={4} strokeWidth={1.5} className="hr-hat" data-hr-hat />}
          {d.olaylar.length > 1 && (
            <g className="hr-adet" transform={`translate(${r * 0.85} ${-r * 0.85})`}>
              <circle r={7} />
              <text y={3.4} fontSize={10}>
                {d.olaylar.length}
              </text>
            </g>
          )}
        </>
      ) : d.isler.length ? (
        <>
          <circle r={r} strokeWidth={1.6} className="hr-is" />
          <text y={4} fontSize={11} className="hr-is-sayi">
            {d.isler.length}
          </text>
        </>
      ) : ilkYaklasan ? (
        // Yalnız yaklaşan: kesik halka ve türün simgesi.
        <g className="hr-yaklasan" data-hr-yaklasan-isaret={ilkYaklasan.id}>
          <circle r={r} strokeWidth={1.6} strokeDasharray="3 2.2" />
          {simge(ilkYaklasan.tur, r * 1.1, "yaklasan")}
        </g>
      ) : null}
      {/* Olayı ya da işi olan yerde yaklaşan da varsa dışta kesik halka. */}
      {ilkYaklasan && !yalniz && <circle r={r + (planda ? 8 : 4)} strokeWidth={1.4} strokeDasharray="3 2.5" className="hr-yaklasan-halka" />}
      {m && <rect x={mk - e} y={mk - e} width={e * 2} height={e * 2} transform={`rotate(45 ${mk} ${mk})`} strokeWidth={1.5} className={`hr-muhabir ${m.hal}`} />}
      {secili && <circle r={r + 8} strokeWidth={2} className="hr-secili" />}
      {taraf && (
        <text x={taraf === "sol" ? -r - 6 : r + 6} y={4.5} textAnchor={taraf === "sol" ? "end" : "start"} fontSize={13} strokeWidth={3} className="hr-ad">
          {d.yer.ad.ar}
        </text>
      )}
      {/* Dokunma alanı: işaret küçük olsa da 44 piksel. */}
      <circle r={22} className="hr-dokun" />
    </g>
  );
}

export function ArananIsareti({ ad }: { ad: string }) {
  return (
    <g className="hr-aranan" data-hr-aranan>
      <path d="M0 0 L-8 -14 A10 10 0 1 1 8 -14 Z" />
      <circle cy={-20} r={3.5} />
      <text y={18} fontSize={13} strokeWidth={3} textAnchor="middle" className="hr-ad">
        {ad}
      </text>
    </g>
  );
}

/** Fırsat: yakındaki muhabirden plansız olaya (kesik çizgi). */
export const firsatlar = (olaylar: HaritaOlayi[]): { id: string; a: Konum; b: Konum }[] =>
  olaylar.flatMap((o) => (o.kapsam === "firsat" && o.yakin && o.yer && o.yakin.yer.anahtar !== o.yer.anahtar ? [{ id: o.olay.id, a: o.yakin.yer.konum, b: o.yer.konum }] : []));

export const sicakIsolar = (olaylar: HaritaOlayi[]) => new Map([...sicakUlkeler(olaylar)].map(([u, n]) => [ULKE_HARITA[u].iso, n]));

export function YakinlikDugmeleri({ yap }: { yap: (yon: 1 | -1) => void }) {
  const { t } = useDil();
  return (
    <div className="hr-yakinlik">
      <button type="button" onClick={() => yap(1)} aria-label={t("hrYakinlas")} title={t("hrYakinlas")} data-hr-yakinlas>
        <Plus size={16} />
      </button>
      <button type="button" onClick={() => yap(-1)} aria-label={t("hrUzaklas")} title={t("hrUzaklas")} data-hr-uzaklas>
        <Minus size={16} />
      </button>
    </div>
  );
}
