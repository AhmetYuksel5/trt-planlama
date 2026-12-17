import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as RPointerEvent,
  type ReactNode,
} from "react";
import {
  ArrowLeft,
  BookOpen,
  Lightbulb,
  Map as MapIcon,
  Minus,
  Plus,
  Send,
  Layers,
  Swords,
  Handshake,
  Megaphone,
  CalendarDays,
  Tent,
  CloudLightning,
  CircleDot,
  type LucideIcon,
} from "lucide-react";
import { Bos, Icerik } from "../../bilesenler/Parcalar";
import { KisiCipi } from "../../bilesenler/KisiCipi";
import { FikraGonderPenceresi } from "../../bilesenler/Fikra";
import { saatYaz, tarihYaz, useDil, type Anahtar } from "../../dil";
import { ONERI_DURUM_ADI, PAKET_DURUM_ADI, ulkeAdi } from "../../etiketler";
import { olaylariKur } from "../../gundem";
import {
  ARALIKLAR,
  ISO_ULKE,
  OLAY_TURLERI,
  ULKE_HARITA,
  olayYasi,
  ulkeOzeti,
  yaklasanOlaylar,
  type YaklasanOlay,
  dugumler,
  haritaIsleri,
  haritaMuhabirleri,
  haritaOlaylari,
  olayGidisi,
  sicakUlkeler,
  ulkeOlaylari,
  type Aralik,
  type Dugum,
  type HaritaIsi,
  type HaritaOlayi,
  type Konum,
  type OlayTuru,
} from "../../harita";
import { bugun } from "../../tarih";
import { olayArsiviKat } from "../../olayArsivi";
import { gorunenFaaliyetler } from "../../takvim";
import { ajandaListesi } from "../../ajanda";
import { GERCEK } from "../../kip";
import { useVeri, type Kisi, type Ulke } from "../../veri";
import { fikraGonderebilir, gundemGorebilir } from "../../yetki";
import { SayfaBasi } from "../ana/Planlama";
import {
  bizdeki,
  olayUlkeleri,
  OkumaPenceresi,
  OneriyeCevir,
  useGundemHaberleri,
} from "../Gundem";
import Akis from "./Kure";
import {
  GENISLIK,
  ONAYAR,
  ulkeYollari,
  yansit,
  type Kutu,
  type Onayar,
  type UlkeYolu,
  ulkeKutusu,
} from "./cizim";

/*
 * Olay türünün simgesi (kullanıcı: çatışma, toplantı, gösteri, faaliyet haritada belirli şekillerde):
 * haritada işaretin içinde, listede satırın başında, lejantta. Renk türü değil derecesini söyler.
 */
export const TUR_SIMGE: Record<OlayTuru, LucideIcon> = {
  catisma: Swords,
  toplanti: Handshake,
  gosteri: Megaphone,
  faaliyet: CalendarDays,
  insani: Tent,
  afet: CloudLightning,
  diger: CircleDot,
};
export function TurSimgesi({ tur, size = 14 }: { tur: OlayTuru; size?: number }) {
  const S = TUR_SIMGE[tur];
  return <S size={size} aria-hidden className="hr-tur-simge" />;
}

/* Geçmiş penceresi: saat (24 saat, 3, 7, 30 gün); olaylar arşivden 30 güne kadar kalır. */
const PENCERELER = [24, 72, 168, 720] as const;
type Pencere = (typeof PENCERELER)[number];

/*
 * Dünya masası (belgeler/kurallar/harita.md): olay haritası ile günlük
 * masa birleşik. Harita sola, liste sağa (telefonda alt alta). Kural
 * harita.ts'te; bu dosya yalnız çiziyor ve seçimi tutuyor.
 */

type Katmanlar = { olay: boolean; muhabir: boolean; plan: boolean; yaklasan: boolean };
type Secim =
  | { tur: "dugum"; anahtar: string }
  | { tur: "olay"; id: string }
  | { tur: "ulke"; ulke: Ulke }
  | null;

const TERCIH = "trt-planlama-harita";
const tercihOku = (): { katman: Katmanlar; aralik: Aralik; saat: Pencere } => {
  const v = {
    katman: { olay: true, muhabir: true, plan: true, yaklasan: true },
    aralik: "bugun" as Aralik,
    saat: 24 as Pencere,
  };
  try {
    const x = JSON.parse(localStorage.getItem(TERCIH) ?? "{}");
    return {
      katman: { ...v.katman, ...x.katman },
      aralik: ARALIKLAR.includes(x.aralik) ? x.aralik : v.aralik,
      saat: (PENCERELER as readonly number[]).includes(x.saat) ? (x.saat as Pencere) : 24,
    };
  } catch {
    return v;
  }
};
const tercihYaz = (x: ReturnType<typeof tercihOku>) => {
  try {
    localStorage.setItem(TERCIH, JSON.stringify(x));
  } catch {
    /* kapalı: bu açılışta bellekte */
  }
};

const SON_DAKIKA = 60 * 60_000;

export default function Harita({ ben }: { ben: Kisi }) {
  const { t } = useDil();
  const v = useVeri();
  const olayGorur = gundemGorebilir(v, ben);
  const { haberler } = useGundemHaberleri(olayGorur);
  const ilk = useMemo(tercihOku, []);
  const [katman, setKatman] = useState<Katmanlar>(ilk.katman);
  const [aralik, setAralik] = useState<Aralik>(ilk.aralik);
  const [saat, setSaat] = useState<Pencere>(ilk.saat);
  useEffect(() => tercihYaz({ katman, aralik, saat }), [katman, aralik, saat]);
  const [secim, setSecim] = useState<Secim>(null);
  const [liste, setListe] = useState<"olay" | "masa" | "yaklasan">(
    olayGorur ? "olay" : "masa",
  );
  const [kutu, setKutu] = useState<Kutu>(ONAYAR.bolge);
  // Görünüm: harita (olay, muhabir, plan) ya da akış (küre, video yayları; Kure.tsx).
  const [gorunum, setGorunum] = useState<"harita" | "akis">("harita");
  const ucus = useRef<(k: Kutu) => void>(() => {});

  const b = bugun();
  const simdi = useMemo(() => Date.now(), [haberler, v]);
  // Bu haftanın olayları 30 günlük arşive katılır: olay haritada zamana bağlı kalır (olayArsivi.ts).
  const olaylar = useMemo(
    () => (olayGorur ? olayArsiviKat(olaylariKur(haberler), Date.now(), !GERCEK) : []),
    [olayGorur, haberler],
  );
  // Önümüzdeki 7 gün: takvimdeki faaliyetler (görebildikleri) ve gündemi görenin ajandası, yerinde.
  const yaklasan = useMemo(
    () =>
      katman.yaklasan
        ? yaklasanOlaylar(v, gorunenFaaliyetler(v, ben), olayGorur ? ajandaListesi(v, !GERCEK, b) : [], b, 7)
        : [],
    [v, ben, b, katman.yaklasan, olayGorur],
  );
  const muhabirler = useMemo(() => haritaMuhabirleri(v, b), [v, b]);
  const isler = useMemo(() => haritaIsleri(v, b, aralik), [v, b, aralik]);
  const hOlaylar = useMemo(
    () =>
      haritaOlaylari(v, olaylar, simdi, saat, muhabirler, isler, (o) =>
        bizdeki(v, o),
      ),
    [v, olaylar, simdi, saat, muhabirler, isler],
  );
  const gOlaylar = olayGorur && katman.olay ? hOlaylar : [];
  const dug = useMemo(
    () =>
      dugumler(
        katman.muhabir ? muhabirler : [],
        katman.plan ? isler : [],
        gOlaylar,
        yaklasan,
      ),
    [katman, muhabirler, isler, gOlaylar, yaklasan],
  );
  const sonDakika = gOlaylar
    .filter(
      (o) =>
        o.derece !== "izlenen" && simdi - Date.parse(o.olay.son) < SON_DAKIKA,
    )
    .sort((a, b) => b.olay.son.localeCompare(a.olay.son))[0];

  const odak = (konum: Konum, dar = false) => {
    const [x, y] = yansit(konum);
    const w = Math.min(kutu[2], dar ? 34 : 300);
    const h = w * (kutu[3] / kutu[2]);
    ucus.current([x - w / 2, y - h / 2, w, h]);
  };
  const levantta = (k: Konum) =>
    k[0] > 33.5 && k[0] < 37.5 && k[1] > 30.5 && k[1] < 34.7;
  const olayAc = (o: HaritaOlayi) => {
    setSecim({ tur: "olay", id: o.olay.id });
    const k = o.yer?.konum ?? ULKE_HARITA[o.ulke].orta;
    odak(k, !!o.yer && levantta(k));
  };
  // Ülke kartı: harita ülkenin (en büyük parçasının) kutusuna yakınlaşır.
  const ulkeAc = (u: Ulke) => {
    setSecim({ tur: "ulke", ulke: u });
    const k = ulkeKutusu(ULKE_HARITA[u].iso);
    if (!k) return odak(ULKE_HARITA[u].orta);
    const pay = Math.max(k[2], k[3]) * 0.25 + 4;
    const w = Math.max(28, k[2] + pay * 2, (k[3] + pay * 2) * (kutu[2] / kutu[3]));
    const h = w * (kutu[3] / kutu[2]);
    ucus.current([k[0] + k[2] / 2 - w / 2, k[1] + k[3] / 2 - h / 2, w, h]);
  };
  const dugumAc = (d: Dugum) => {
    setSecim({ tur: "dugum", anahtar: d.yer.anahtar });
    odak(d.yer.konum, levantta(d.yer.konum));
  };

  const secOlay =
    secim?.tur === "olay"
      ? hOlaylar.find((o) => o.olay.id === secim.id)
      : undefined;
  const secDugum =
    secim?.tur === "dugum"
      ? dug.find((d) => d.yer.anahtar === secim.anahtar)
      : undefined;

  let panel: ReactNode;
  if (secOlay)
    panel = (
      <OlayPaneli
        o={secOlay}
        ben={ben}
        simdi={simdi}
        geri={() => setSecim(null)}
      />
    );
  else if (secDugum)
    panel = (
      <DugumPaneli
        d={secDugum}
        ben={ben}
        olayAc={olayAc}
        geri={() => setSecim(null)}
      />
    );
  else if (secim?.tur === "ulke")
    panel = (
      <UlkeKarti
        ulke={secim.ulke}
        ben={ben}
        ozet={ulkeOzeti(v, secim.ulke, gOlaylar, yaklasan, katman.muhabir ? muhabirler : [], katman.plan ? isler : [], b)}
        olayAc={olayAc}
        yaklasanAc={(y) => y.yer && dugumAc(dug.find((d) => d.yer.anahtar === y.yer!.anahtar)!)}
        geri={() => setSecim(null)}
      />
    );
  else
    panel = (
      <div className="hr-panel" data-hr-panel="liste">
        {(olayGorur || katman.yaklasan) && (
          <div className="hr-sekme" role="tablist">
            {olayGorur && (
            <button
              role="tab"
              aria-selected={liste === "olay"}
              className={liste === "olay" ? "acik" : ""}
              onClick={() => setListe("olay")}
              data-hr-liste="olay"
            >
              {t("hrOlayAkisi")}
            </button>
            )}
            <button
              role="tab"
              aria-selected={liste === "masa"}
              className={liste === "masa" ? "acik" : ""}
              onClick={() => setListe("masa")}
              data-hr-liste="masa"
            >
              {t("hrMasa")}
            </button>
            {katman.yaklasan && (
              <button
                role="tab"
                aria-selected={liste === "yaklasan"}
                className={liste === "yaklasan" ? "acik" : ""}
                onClick={() => setListe("yaklasan")}
                data-hr-liste="yaklasan"
              >
                {t("hrKatYaklasan")} <em>{yaklasan.length}</em>
              </button>
            )}
          </div>
        )}
        {liste === "yaklasan" ? (
          <YaklasanListesi l={yaklasan} ac={(y) => (y.yer ? dugumAc(dug.find((d) => d.yer.anahtar === y.yer!.anahtar)!) : y.ulke && ulkeAc(y.ulke))} />
        ) : liste === "olay" && olayGorur ? (
          <OlayListesi olaylar={gOlaylar} ac={olayAc} />
        ) : (
          <MasaListesi dug={dug} ac={dugumAc} />
        )}
      </div>
    );

  const katDugme = (k: keyof Katmanlar, ad: Anahtar) => (
    <button
      className={`hr-katman${katman[k] ? " acik" : ""}`}
      aria-pressed={katman[k]}
      onClick={() => setKatman({ ...katman, [k]: !katman[k] })}
      data-hr-katman={k}
    >
      {t(ad)}
    </button>
  );

  return (
    <div className="hr-sayfa" data-harita>
      <SayfaBasi
        ikon={<MapIcon size={26} />}
        baslik={t("mHarita")}
        sagUc={
          <div className="hr-araclar">
            <div className="hr-dilim" role="group">
              {(["harita", "akis"] as const).map((g) => (
                <button
                  key={g}
                  className={g === gorunum ? "acik" : ""}
                  aria-pressed={g === gorunum}
                  onClick={() => setGorunum(g)}
                  data-hr-gorunum={g}
                >
                  {t(g === "harita" ? "hrGorunumHarita" : "hrGorunumAkis")}
                </button>
              ))}
            </div>
            {gorunum === "harita" && (
              <div className="hr-dilim" role="group">
                {ARALIKLAR.map((a) => (
                  <button
                    key={a}
                    className={a === aralik ? "acik" : ""}
                    aria-pressed={a === aralik}
                    onClick={() => setAralik(a)}
                    data-hr-aralik={a}
                  >
                    {t(
                      a === "bugun"
                        ? "hrBugun"
                        : a === "yarin"
                          ? "hrYarin"
                          : "hrHafta",
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        }
      />
      {gorunum === "akis" ? (
        <Akis />
      ) : (
        <>
          <div className="hr-cubuk">
            <div className="hr-katmanlar">
              {olayGorur && katDugme("olay", "hrKatOlaylar")}
              {katDugme("muhabir", "hrKatMuhabirler")}
              {katDugme("plan", "hrKatPlan")}
              {katDugme("yaklasan", "hrKatYaklasan")}
            </div>
            {olayGorur && katman.olay && (
              <div className="hr-dilim kucuk" role="group">
                {PENCERELER.map((n) => (
                  <button
                    key={n}
                    className={n === saat ? "acik" : ""}
                    aria-pressed={n === saat}
                    onClick={() => setSaat(n)}
                    data-hr-saat={n}
                  >
                    {n === 24 ? t("hrSaat").replace("{n}", "24") : t("hrGun").replace("{n}", String(n / 24))}
                  </button>
                ))}
              </div>
            )}
            <UlkeSecici
              secili={secim?.tur === "ulke" ? secim.ulke : undefined}
              ulkeler={ulkeSayilari(gOlaylar, yaklasan, katman.muhabir ? muhabirler.map((m) => m.yer.ulke) : [], katman.plan ? isler.map((i) => i.yer.ulke) : [])}
              sec={ulkeAc}
            />
          </div>
          <div className="hr-govde">
            <div className="hr-harita-kap">
              {sonDakika && (
                <button
                  className="hr-sondakika"
                  onClick={() => olayAc(sonDakika)}
                  data-hr-sondakika
                >
                  <b>{t("hrSonDakika")}</b>
                  <Icerik>{sonDakika.olay.baslik}</Icerik>
                </button>
              )}
              <HaritaCizimi
                kutu={kutu}
                setKutu={setKutu}
                ucus={ucus}
                dug={dug}
                olaylar={gOlaylar}
                muhabirGoster={katman.muhabir}
                secim={secim}
                seciliUlke={secim?.tur === "ulke" ? secim.ulke : undefined}
                dugumAc={dugumAc}
                olayAc={olayAc}
                ulkeAc={ulkeAc}
                simdi={simdi}
              />
            </div>
            <aside className="hr-yan">{panel}</aside>
          </div>
        </>
      )}
    </div>
  );
}

/* --- Harita --- */

function HaritaCizimi({
  kutu,
  setKutu,
  ucus,
  dug,
  olaylar,
  muhabirGoster,
  secim,
  seciliUlke,
  dugumAc,
  olayAc,
  ulkeAc,
  simdi,
}: {
  kutu: Kutu;
  setKutu: (k: Kutu) => void;
  ucus: React.MutableRefObject<(k: Kutu) => void>;
  dug: Dugum[];
  olaylar: HaritaOlayi[];
  muhabirGoster: boolean;
  secim: Secim;
  seciliUlke?: Ulke;
  dugumAc: (d: Dugum) => void;
  olayAc: (o: HaritaOlayi) => void;
  ulkeAc: (u: Ulke) => void;
  simdi: number;
}) {
  const { t, dil } = useDil();
  const kap = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [boy, setBoy] = useState<[number, number]>([800, 600]);
  const [yollar, setYollar] = useState<UlkeYolu[] | null>(null);
  const [hata, setHata] = useState(false);
  const [lejant, setLejant] = useState(false);
  const kutuRef = useRef(kutu);
  kutuRef.current = kutu;
  const anim = useRef(0);
  const surukledi = useRef(false);

  useEffect(() => {
    let iptal = false;
    ulkeYollari().then(
      (y) => !iptal && setYollar(y),
      () => !iptal && setHata(true),
    );
    return () => {
      iptal = true;
    };
  }, []);

  useEffect(() => {
    const el = kap.current;
    if (!el) return;
    const g = () =>
      setBoy([Math.max(1, el.clientWidth), Math.max(1, el.clientHeight)]);
    g();
    const ro = new ResizeObserver(g);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const sinirla = (k: Kutu): Kutu => {
    const w = Math.min(GENISLIK * 1.15, Math.max(24, k[2]));
    const h = (k[3] / k[2]) * w;
    return [k[0] + (k[2] - w) / 2, k[1] + (k[3] - h) / 2, w, h];
  };

  // Uçuş: önce biraz uzaklaşıp sonra yaklaşan yumuşak geçiş; kullanıcı dokununca durur.
  ucus.current = (hedef: Kutu) => {
    cancelAnimationFrame(anim.current);
    const bas = kutuRef.current;
    const t0 = performance.now();
    const sure = 650;
    const ad = (an: number) => {
      let x = Math.min(1, (an - t0) / sure);
      x = x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
      const cx =
        bas[0] +
        bas[2] / 2 +
        (hedef[0] + hedef[2] / 2 - bas[0] - bas[2] / 2) * x;
      const cy =
        bas[1] +
        bas[3] / 2 +
        (hedef[1] + hedef[3] / 2 - bas[1] - bas[3] / 2) * x;
      const z = 1 + Math.sin(Math.PI * x) * 0.35;
      const w = (bas[2] + (hedef[2] - bas[2]) * x) * z;
      const h = w * (hedef[3] / hedef[2]);
      setKutu([cx - w / 2, cy - h / 2, w, h]);
      if (x < 1) anim.current = requestAnimationFrame(ad);
    };
    anim.current = requestAnimationFrame(ad);
  };

  const [W, H] = boy;
  const s = Math.max(kutu[2] / W, kutu[3] / H);
  const ox = kutu[0] - (W * s - kutu[2]) / 2;
  const oy = kutu[1] - (H * s - kutu[3]) / 2;

  const yakinlas = (oran: number, px = W / 2, py = H / 2) => {
    cancelAnimationFrame(anim.current);
    const k = kutuRef.current;
    const ss = Math.max(k[2] / W, k[3] / H);
    const ux = k[0] - (W * ss - k[2]) / 2 + px * ss;
    const uy = k[1] - (H * ss - k[3]) / 2 + py * ss;
    const w = k[2] * oran;
    const h = k[3] * oran;
    const yeni = sinirla([
      ux - (ux - k[0]) * oran,
      uy - (uy - k[1]) * oran,
      w,
      h,
    ]);
    setKutu(yeni);
  };

  // Tekerlek: pasif olmayan dinleyici (sayfa kaymasın).
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const f = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      yakinlas(
        Math.pow(1.0018, e.deltaY),
        e.clientX - r.left,
        e.clientY - r.top,
      );
    };
    el.addEventListener("wheel", f, { passive: false });
    return () => el.removeEventListener("wheel", f);
  });

  const parmaklar = useRef(new Map<number, [number, number]>());
  const basla = useRef<[number, number] | null>(null);
  const indi = (e: RPointerEvent) => {
    cancelAnimationFrame(anim.current);
    parmaklar.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (parmaklar.current.size === 1) {
      basla.current = [e.clientX, e.clientY];
      surukledi.current = false;
    }
  };
  const oynadi = (e: RPointerEvent) => {
    const p = parmaklar.current;
    const eski = p.get(e.pointerId);
    if (!eski) return;
    if (p.size === 1) {
      const dx = e.clientX - eski[0];
      const dy = e.clientY - eski[1];
      if (
        basla.current &&
        Math.hypot(e.clientX - basla.current[0], e.clientY - basla.current[1]) >
          5
      ) {
        if (!surukledi.current) svg.current?.setPointerCapture(e.pointerId);
        surukledi.current = true;
      }
      if (surukledi.current) {
        const k = kutuRef.current;
        const ss = Math.max(k[2] / W, k[3] / H);
        setKutu([k[0] - dx * ss, k[1] - dy * ss, k[2], k[3]]);
      }
      p.set(e.pointerId, [e.clientX, e.clientY]);
    } else if (p.size === 2) {
      const [a, b2] = [...p.entries()].map(([id, v]) =>
        id === e.pointerId ? [e.clientX, e.clientY] : v,
      );
      const [c, d2] = [...p.values()];
      const once = Math.hypot(c[0] - d2[0], c[1] - d2[1]);
      const sonra = Math.hypot(a[0] - b2[0], a[1] - b2[1]);
      p.set(e.pointerId, [e.clientX, e.clientY]);
      surukledi.current = true;
      if (once > 0 && sonra > 0) {
        const r = svg.current!.getBoundingClientRect();
        yakinlas(
          once / sonra,
          (a[0] + b2[0]) / 2 - r.left,
          (a[1] + b2[1]) / 2 - r.top,
        );
      }
    }
  };
  const kalkti = (e: RPointerEvent) => {
    parmaklar.current.delete(e.pointerId);
  };
  // Sürüklemenin sonundaki tık işaret açmasın.
  const tikla = (f: () => void) => () => {
    if (!surukledi.current) f();
  };

  const secili =
    secim?.tur === "dugum"
      ? secim.anahtar
      : secim?.tur === "olay"
        ? olaylar.find((o) => o.olay.id === secim.id)?.yer?.anahtar
        : undefined;
  // Ekran pikselinde kümeleme: 34 pikselden yakın düğümler tek işaret.
  const kumeler = useMemo(() => {
    const agirlik = (d: Dugum) =>
      d.olaylar.length * 3 + d.isler.length + d.muhabirler.length + d.yaklasanlar.length;
    const sirali = [...dug].sort((a, b) => agirlik(b) - agirlik(a));
    const l: { x: number; y: number; uyeler: Dugum[] }[] = [];
    for (const d of sirali) {
      const [x, y] = yansit(d.yer.konum);
      const px = (x - ox) / s;
      const py = (y - oy) / s;
      // Seçili yer kümeye girmez: açılan panelin yeri haritada görünsün.
      const k =
        d.yer.anahtar === secili
          ? undefined
          : l.find(
              (c) =>
                c.uyeler[0].yer.anahtar !== secili &&
                Math.hypot(c.x - px, c.y - py) < 34,
            );
      if (k) k.uyeler.push(d);
      else l.push({ x: px, y: py, uyeler: [d] });
    }
    return l;
  }, [dug, ox, oy, s, secili]);

  const sicak = useMemo(() => {
    const m = sicakUlkeler(olaylar);
    return new Map([...m].map(([u, n]) => [ULKE_HARITA[u].iso, n]));
  }, [olaylar]);
  const ulkeDuzeyi = useMemo(() => ulkeOlaylari(olaylar), [olaylar]);

  const u = (px: number) => px * s;
  const etiketler: [number, number, number, number][] = [];
  const yerVar = (x: number, y: number, w: number, h: number) =>
    !etiketler.some(
      ([a, b, c, d]) => x < a + c && x + w > a && y < b + d && y + h > b,
    );

  const isaretler: ReactNode[] = [];
  const cizgiler: ReactNode[] = [];
  // Fırsat çizgisi: yakındaki muhabirden plansız olaya kesik çizgi.
  if (muhabirGoster)
    for (const o of olaylar)
      if (
        o.kapsam === "firsat" &&
        o.yakin &&
        o.yer &&
        o.yakin.yer.anahtar !== o.yer.anahtar
      ) {
        const [ax, ay] = yansit(o.yakin.yer.konum);
        const [bx, by] = yansit(o.yer.konum);
        const mx = (ax + bx) / 2;
        const my = (ay + by) / 2 - Math.hypot(bx - ax, by - ay) * 0.18;
        cizgiler.push(
          <path
            key={`f-${o.olay.id}`}
            d={`M${ax},${ay} Q${mx},${my} ${bx},${by}`}
            className="hr-firsat"
            style={{ strokeWidth: u(1.5), strokeDasharray: `${u(5)} ${u(4)}` }}
          />,
        );
      }

  for (const k of kumeler) {
    const x = k.x * s + ox;
    const y = k.y * s + oy;
    if (k.uyeler.length > 1) {
      const n =
        k.uyeler.reduce((a, d) => a + d.olaylar.length + d.isler.length + d.yaklasanlar.length, 0) ||
        k.uyeler.length;
      const agir = k.uyeler.some((d) =>
        d.olaylar.some((o) => o.derece === "agir"),
      );
      isaretler.push(
        <g
          key={`k-${k.uyeler[0].yer.anahtar}`}
          className="hr-kume"
          role="button"
          tabIndex={0}
          aria-label={t("hrKume").replace("{n}", String(k.uyeler.length))}
          data-hr-kume={k.uyeler.length}
          onClick={tikla(() => {
            const ps = k.uyeler.map((d) => yansit(d.yer.konum));
            const xs = ps.map((p) => p[0]);
            const ys = ps.map((p) => p[1]);
            const pay = Math.max(
              6,
              (Math.max(...xs) - Math.min(...xs)) * 0.6,
              (Math.max(...ys) - Math.min(...ys)) * 0.6,
            );
            const w = Math.min(
              kutu[2] / 2.2,
              Math.max(
                Math.max(...xs) - Math.min(...xs),
                (Math.max(...ys) - Math.min(...ys)) * (kutu[2] / kutu[3]),
              ) +
                pay * 2,
            );
            const h = w * (kutu[3] / kutu[2]);
            ucus.current([
              (Math.min(...xs) + Math.max(...xs)) / 2 - w / 2,
              (Math.min(...ys) + Math.max(...ys)) / 2 - h / 2,
              w,
              h,
            ]);
          })}
        >
          <circle cx={x} cy={y} r={u(15)} className={agir ? "agir" : ""} />
          <text x={x} y={y + u(4.5)} fontSize={u(13)}>
            {n}
          </text>
        </g>,
      );
      continue;
    }
    const d = k.uyeler[0];
    const enAgir = d.olaylar[0];
    const ilkYaklasan = d.yaklasanlar[0];
    const r = enAgir ? 8.5 + Math.min(enAgir.olay.kaynaklar.length, 8) * 0.8 : 9.5;
    const parts: ReactNode[] = [];
    // Türün simgesi işaretin içinde (kullanıcı: çatışma, toplantı, gösteri, faaliyet ayrı biçimde).
    const simge = (tur: OlayTuru, boy: number, sinif: string) => {
      const S = TUR_SIMGE[tur];
      const w = u(boy);
      return <S key={`s-${sinif}`} x={x - w / 2} y={y - w / 2} width={w} height={w} strokeWidth={2.4} className={`hr-isaret-simge ${sinif}`} aria-hidden />;
    };
    if (enAgir) {
      const yas = olayYasi(enAgir.olay, simdi);
      if (simdi - Date.parse(enAgir.olay.son) < SON_DAKIKA)
        parts.push(
          <circle
            key="n"
            cx={x}
            cy={y}
            r={u(r)}
            className={`hr-nabiz ${enAgir.derece}`}
          />,
        );
      if (d.isler.length || enAgir.kapsam === "plan")
        parts.push(
          <circle
            key="p"
            cx={x}
            cy={y}
            r={u(r + 4)}
            className="hr-plan-halka"
            style={{ strokeWidth: u(2) }}
          />,
        );
      // Yaşlanan olay solar: bir günden, üç günden, bir haftadan eski.
      parts.push(
        <g key="o" className={`hr-olay-g yas-${yas}`} data-hr-yas={yas} data-hr-tur={enAgir.tur}>
          <circle
            cx={x}
            cy={y}
            r={u(r)}
            className={`hr-olay ${enAgir.derece}`}
            style={{ strokeWidth: u(enAgir.derece === "izlenen" ? 2 : 1.5) }}
          />
          {simge(enAgir.tur, r * 1.2, enAgir.derece)}
        </g>,
      );
    } else if (d.isler.length) {
      parts.push(
        <circle
          key="i"
          cx={x}
          cy={y}
          r={u(r)}
          className="hr-is"
          style={{ strokeWidth: u(1.6) }}
        />,
      );
      parts.push(
        <text
          key="it"
          x={x}
          y={y + u(4)}
          fontSize={u(11)}
          className="hr-is-sayi"
        >
          {d.isler.length}
        </text>,
      );
    } else if (ilkYaklasan) {
      // Yalnız yaklaşan: kesik halka, türün simgesi ve tarihi.
      parts.push(
        <g key="y" className="hr-yaklasan" data-hr-yaklasan-isaret={ilkYaklasan.id}>
          <circle cx={x} cy={y} r={u(r)} style={{ strokeWidth: u(1.6), strokeDasharray: `${u(3)} ${u(2.2)}` }} />
          {simge(ilkYaklasan.tur, r * 1.1, "yaklasan")}
        </g>,
      );
    }
    // Olayı ya da işi olan yerde yaklaşan da varsa dışta kesik halka.
    if (ilkYaklasan && (enAgir || d.isler.length))
      parts.push(
        <circle
          key="yh"
          cx={x}
          cy={y}
          r={u(r + (d.isler.length || enAgir?.kapsam === "plan" ? 8 : 4))}
          className="hr-yaklasan-halka"
          style={{ strokeWidth: u(1.4), strokeDasharray: `${u(3)} ${u(2.5)}` }}
        />,
      );
    if (d.muhabirler.length) {
      const m =
        d.muhabirler.find((x) => x.hal === "sirada") ??
        d.muhabirler.find((x) => x.hal === "gorevde") ??
        d.muhabirler[0];
      const yalniz = !enAgir && !d.isler.length;
      const mx = yalniz ? x : x + u(r * 0.75);
      const my = yalniz ? y : y + u(r * 0.75);
      const e = u(yalniz ? 5.5 : 4.5);
      parts.push(
        <rect
          key="m"
          x={mx - e}
          y={my - e}
          width={e * 2}
          height={e * 2}
          transform={`rotate(45 ${mx} ${my})`}
          className={`hr-muhabir ${m.hal}`}
          style={{ strokeWidth: u(1.5) }}
        />,
      );
    }
    if (secili === d.yer.anahtar)
      parts.push(
        <circle
          key="s"
          cx={x}
          cy={y}
          r={u(r + 8)}
          className="hr-secili"
          style={{ strokeWidth: u(2) }}
        />,
      );
    // Ad: önce sola, sonra sağa; ikisine de sığmazsa yazılmaz.
    const ad = d.yer.ad.ar;
    const gw = ad.length * 7.2 + 6;
    const sx = k.x - r - 6 - gw;
    const sag = k.x + r + 6;
    let etx: number | null = null;
    let anchor: "end" | "start" = "end";
    if (yerVar(sx, k.y - 9, gw, 18)) {
      etx = k.x - r - 6;
      etiketler.push([sx, k.y - 9, gw, 18]);
    } else if (yerVar(sag, k.y - 9, gw, 18)) {
      etx = sag;
      anchor = "start";
      etiketler.push([sag, k.y - 9, gw, 18]);
    }
    if (etx !== null)
      parts.push(
        <text
          key="a"
          x={etx * s + ox}
          y={y + u(4.5)}
          textAnchor={anchor}
          fontSize={u(13)}
          className="hr-ad"
          style={{ strokeWidth: u(3) }}
        >
          {ad}
        </text>,
      );
    isaretler.push(
      <g
        key={d.yer.anahtar}
        className="hr-dugum"
        role="button"
        tabIndex={0}
        aria-label={dil === "ar" ? d.yer.ad.ar : d.yer.ad[dil]}
        data-hr-dugum={d.yer.anahtar}
        onClick={tikla(() =>
          d.olaylar.length === 1 && !d.isler.length && !d.muhabirler.length
            ? olayAc(d.olaylar[0])
            : dugumAc(d),
        )}
        onKeyDown={(e) => e.key === "Enter" && dugumAc(d)}
      >
        {parts}
        {/* Dokunma alanı: işaret küçük olsa da 44 piksel. */}
        <circle cx={x} cy={y} r={u(22)} className="hr-dokun" />
      </g>,
    );
  }

  // Ülke düzeyindeki olaylar: ülkenin ortasında kesik halka ve sayı.
  for (const [ulke, l] of ulkeDuzeyi) {
    const [x, y] = yansit(ULKE_HARITA[ulke].orta);
    isaretler.push(
      <g
        key={`u-${ulke}`}
        className="hr-ulke-olay"
        role="button"
        tabIndex={0}
        aria-label={t("hrUlkeDuzeyindeOlay").replace("{n}", String(l.length))}
        data-hr-ulke={ulke}
        onClick={tikla(() => ulkeAc(ulke))}
      >
        <circle
          cx={x}
          cy={y}
          r={u(11)}
          style={{ strokeWidth: u(1.5), strokeDasharray: `${u(3)} ${u(2.5)}` }}
        />
        <text x={x} y={y + u(4)} fontSize={u(11)}>
          {l.length}
        </text>
        <circle cx={x} cy={y} r={u(22)} className="hr-dokun" />
      </g>,
    );
  }

  const ayar = (o: Onayar) => ucus.current(ONAYAR[o]);

  return (
    <div className="hr-harita" ref={kap}>
      {hata ? (
        <Bos metin={t("hrHaritaYuklenmedi")} />
      ) : (
        <svg
          ref={svg}
          className="hr-svg"
          viewBox={kutu.join(" ")}
          preserveAspectRatio="xMidYMid meet"
          onPointerDown={indi}
          onPointerMove={oynadi}
          onPointerUp={kalkti}
          onPointerCancel={kalkti}
          data-hr-svg
          data-hr-hazir={yollar ? "1" : undefined}
        >
          <rect
            x={kutu[0] - kutu[2]}
            y={kutu[1] - kutu[3]}
            width={kutu[2] * 3}
            height={kutu[3] * 3}
            className="hr-deniz"
          />
          <g className="hr-ulkeler">
            {/* Kayıttaki ülkeye basınca ülke kartı (kullanıcı: bir ülkeye bakınca oradaki olaylar). */}
            {yollar?.map((y) => {
              const ulke = ISO_ULKE.get(y.iso);
              const sinif = [sicak.has(y.iso) ? `sicak${sicak.get(y.iso)}` : "", ulke ? "secilebilir" : "", ulke && ulke === seciliUlke ? "secili-ulke" : ""].filter(Boolean).join(" ");
              return (
                <path
                  key={y.iso + y.d.length}
                  d={y.d}
                  className={sinif || undefined}
                  {...(ulke && { onClick: tikla(() => ulkeAc(ulke)), "data-hr-ulke-yolu": ulke })}
                />
              );
            })}
          </g>
          {cizgiler}
          {isaretler}
        </svg>
      )}
      <div className="hr-onayar" role="group">
        {(["dunya", "bolge", "levant"] as const).map((o) => (
          <button key={o} onClick={() => ayar(o)} data-hr-onayar={o}>
            {t(
              o === "dunya"
                ? "hrDunya"
                : o === "bolge"
                  ? "hrBolge"
                  : "hrLevant",
            )}
          </button>
        ))}
      </div>
      <div className="hr-yakinlik">
        <button
          onClick={() => yakinlas(0.7)}
          aria-label={t("hrYakinlas")}
          title={t("hrYakinlas")}
          data-hr-yakinlas
        >
          <Plus size={16} />
        </button>
        <button
          onClick={() => yakinlas(1 / 0.7)}
          aria-label={t("hrUzaklas")}
          title={t("hrUzaklas")}
        >
          <Minus size={16} />
        </button>
        <button
          className="hr-lejant-dugme"
          onClick={() => setLejant(!lejant)}
          aria-expanded={lejant}
          aria-label={t("hrLejant")}
          title={t("hrLejant")}
        >
          <Layers size={16} />
        </button>
      </div>
      <div className={`hr-lejant${lejant ? " acik" : ""}`}>
        <span>
          <i className="hr-l-olay agir" />
          {t("hrDerece_agir")}
        </span>
        <span>
          <i className="hr-l-olay gelisen" />
          {t("hrDerece_gelisen")}
        </span>
        <span>
          <i className="hr-l-olay izlenen" />
          {t("hrDerece_izlenen")}
        </span>
        <span>
          <i className="hr-l-plan" />
          {t("hrKapsam_plan")}
        </span>
        <span>
          <i className="hr-l-muhabir" />
          {t("hrLejantMuhabir")}
        </span>
        <span>
          <i className="hr-l-firsat" />
          {t("hrLejantFirsat")}
        </span>
        <span>
          <i className="hr-l-yaklasan" />
          {t("hrLejantYaklasan")}
        </span>
        <span>
          <i className="hr-l-eski" />
          {t("hrLejantEski")}
        </span>
        {OLAY_TURLERI.filter((x) => x !== "diger").map((x) => (
          <span key={x} data-hr-lejant-tur={x}>
            <TurSimgesi tur={x} size={13} />
            {t(`hrTur_${x}`)}
          </span>
        ))}
      </div>
    </div>
  );
}

/* --- Listeler ve paneller --- */

function KapsamCipi({ o, kisa = false }: { o: HaritaOlayi; kisa?: boolean }) {
  const { t } = useDil();
  const ad =
    o.kapsam === "firsat" && kisa
      ? t("hrKapsam_firsatKisa")
      : t(`hrKapsam_${o.kapsam}`);
  return (
    <span className={`hr-kapsam ${o.kapsam}`} data-hr-kapsam={o.kapsam}>
      {ad}
    </span>
  );
}

const arapcaMi = (s: string) => /[\u0600-\u06ff]/.test(s);

/*
 * "YER / başlık" kurumun biçimi; tek içerik parçası (iki ayrı parça sağdan
 * sola sırayı karıştırıyordu). Başlık Arapça değilse yer alt satırda.
 */
function OlayBasligi({ o, blok = true }: { o: HaritaOlayi; blok?: boolean }) {
  return (
    <Icerik blok={blok} className="hr-satir-baslik">
      {o.yer && arapcaMi(o.olay.baslik) && (
        <b className="hr-yer">{o.yer.ad.ar} / </b>
      )}
      {o.olay.baslik}
    </Icerik>
  );
}

/* Bugünün olayı saatle, daha eskisi günle ("14 Ara 09:30"): olaylar 30 güne kadar kalıyor. */
const olayZamani = (z: string, dil: Parameters<typeof saatYaz>[1]) =>
  Date.now() - Date.parse(z) < 20 * 3_600_000 ? saatYaz(z, dil) : `${tarihYaz(z.slice(0, 10), dil, "kisa")} ${saatYaz(z, dil)}`;

function OlaySatiri({ o, ac }: { o: HaritaOlayi; ac: () => void }) {
  const { t, dil } = useDil();
  return (
    <li>
      <button className="hr-satir" onClick={ac} data-hr-olay={o.olay.id}>
        <OlayBasligi o={o} />
        <span className="hr-satir-alt">
          <i className={`hr-nokta ${o.derece}`} aria-hidden />
          <TurSimgesi tur={o.tur} size={13} />
          {t(`hrTur_${o.tur}`)} ·{" "}
          {t("hrKaynak").replace("{n}", String(o.olay.kaynaklar.length))}
          {!o.yer && ` · ${t("hrUlkeDuzeyi")}`}
          {o.yer && !arapcaMi(o.olay.baslik) && (
            <>
              {" · "}
              <Icerik>{o.yer.ad.ar}</Icerik>
            </>
          )}
          <span className="hr-saat">{olayZamani(o.olay.son, dil)}</span>
          <span className="hr-bosluk" />
          <KapsamCipi o={o} kisa />
        </span>
      </button>
    </li>
  );
}

function OlayListesi({
  olaylar,
  ac,
}: {
  olaylar: HaritaOlayi[];
  ac: (o: HaritaOlayi) => void;
}) {
  const { t } = useDil();
  const [suz, setSuz] = useState<OlayTuru | "firsat" | "">("");
  const haber = olaylar.reduce((a, o) => a + o.olay.haberler.length, 0);
  const turler = OLAY_TURLERI
    .map((x) => [x, olaylar.filter((o) => o.tur === x).length] as const)
    .filter(([, n]) => n);
  const firsat = olaylar.filter((o) => o.kapsam === "firsat").length;
  const gor = olaylar.filter(
    (o) => !suz || (suz === "firsat" ? o.kapsam === "firsat" : o.tur === suz),
  );
  return (
    <>
      <div className="hr-liste-basi">
        <span className="hr-sayi">
          {t("hrOlaySayisi")
            .replace("{n}", String(olaylar.length))
            .replace("{h}", String(haber))}
        </span>
        <div className="hr-suzgec">
          <button className={!suz ? "acik" : ""} onClick={() => setSuz("")}>
            {t("hrTumu")} <em>{olaylar.length}</em>
          </button>
          {turler.map(([x, n]) => (
            <button
              key={x}
              className={suz === x ? "acik" : ""}
              onClick={() => setSuz(suz === x ? "" : x)}
              data-hr-suz={x}
            >
              <TurSimgesi tur={x} size={13} /> {t(`hrTur_${x}`)} <em>{n}</em>
            </button>
          ))}
          {firsat > 0 && (
            <button
              className={`firsat${suz === "firsat" ? " acik" : ""}`}
              onClick={() => setSuz(suz === "firsat" ? "" : "firsat")}
              data-hr-suz="firsat"
            >
              {t("hrKapsam_firsat")} <em>{firsat}</em>
            </button>
          )}
        </div>
      </div>
      {gor.length ? (
        <ul className="hr-liste">
          {gor.map((o) => (
            <OlaySatiri key={o.olay.id} o={o} ac={() => ac(o)} />
          ))}
        </ul>
      ) : (
        <Bos kucuk metin={t("hrOlayYok")} />
      )}
    </>
  );
}

function IsSatiri({ i }: { i: HaritaIsi }) {
  const { t, dil } = useDil();
  const durum =
    i.tur === "paket" && i.paket
      ? t(PAKET_DURUM_ADI[i.paket.durum])
      : i.tur === "canli" && i.saat
        ? `${i.saat} GMT`
        : i.tur === "oneri" && i.oneriDurum
          ? t(ONERI_DURUM_ADI[i.oneriDurum])
          : i.saat
            ? tarihYaz(i.saat, dil, "kisa")
            : "";
  return (
    <li>
      <a className="hr-is-satir" href={i.href} data-hr-is={i.tur}>
        <span className="hr-kod">{t(`hrIsTur_${i.tur}`)}</span>
        <Icerik className="hr-is-baslik">{i.baslik}</Icerik>
        {durum && <span className="hr-is-durum">{durum}</span>}
      </a>
    </li>
  );
}

function MasaListesi({ dug, ac }: { dug: Dugum[]; ac: (d: Dugum) => void }) {
  const { t, ad } = useDil();
  const l = dug
    .filter((d) => d.isler.length)
    .sort((a, b) => b.isler.length - a.isler.length);
  if (!l.length) return <Bos kucuk metin={t("hrIsYok")} />;
  return (
    <ul className="hr-masa">
      {l.map((d) => (
        <li
          key={d.yer.anahtar}
          className="hr-grup"
          data-hr-grup={d.yer.anahtar}
        >
          <button className="hr-grup-basi" onClick={() => ac(d)}>
            <Icerik className="hr-grup-ad">{d.yer.ad.ar}</Icerik>
            <span className="hr-grup-muhabir">
              {d.muhabirler.map((m) => (
                <span key={m.kisi.id} className={`hr-m ${m.hal}`}>
                  <i aria-hidden />
                  {ad(m.kisi)}
                </span>
              ))}
            </span>
          </button>
          <ul>
            {d.isler.map((i) => (
              <IsSatiri key={i.tur + i.id} i={i} />
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

function PanelBasi({
  geri,
  baslik,
  alt,
}: {
  geri: () => void;
  baslik: ReactNode;
  alt?: ReactNode;
}) {
  const { t } = useDil();
  return (
    <div className="hr-panel-basi">
      <button className="dugme dugme-sade hr-geri" onClick={geri} data-hr-geri>
        <ArrowLeft size={16} /> {t("hrGeri")}
      </button>
      <div className="hr-panel-baslik">{baslik}</div>
      {alt && <div className="hr-panel-alt">{alt}</div>}
    </div>
  );
}

function DugumPaneli({
  d,
  ben,
  olayAc,
  geri,
}: {
  d: Dugum;
  ben: Kisi;
  olayAc: (o: HaritaOlayi) => void;
  geri: () => void;
}) {
  const { t } = useDil();
  return (
    <div className="hr-panel" data-hr-panel="dugum">
      <PanelBasi
        geri={geri}
        baslik={<Icerik blok>{d.yer.ad.ar}</Icerik>}
        alt={
          <>
            {t(ulkeAdi(d.yer.ulke))}
            {d.yer.yaklasik && ` · ${t("hrYaklasik")}`}
          </>
        }
      />
      {d.muhabirler.length > 0 && (
        <section>
          <h3>
            {t("hrMuhabirlerimiz").replace("{n}", String(d.muhabirler.length))}
          </h3>
          <ul className="hr-muhabirler">
            {d.muhabirler.map((m) => (
              <li key={m.kisi.id}>
                <KisiCipi ben={ben} kisi={m.kisi} />
                <span className={`hr-hal ${m.hal}`}>
                  {t(`hrMuhabirHal_${m.hal}`)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {d.isler.length > 0 && (
        <section>
          <h3>{t("hrPaketlerimiz").replace("{n}", String(d.isler.length))}</h3>
          <ul className="hr-isler">
            {d.isler.map((i) => (
              <IsSatiri key={i.tur + i.id} i={i} />
            ))}
          </ul>
        </section>
      )}
      {d.yaklasanlar.length > 0 && (
        <section>
          <h3>{t("hrYaklasanlar").replace("{n}", String(d.yaklasanlar.length))}</h3>
          <ul className="hr-liste">
            {d.yaklasanlar.map((y) => (
              <YaklasanSatiri key={y.id} y={y} />
            ))}
          </ul>
        </section>
      )}
      {d.olaylar.length > 0 && (
        <section>
          <h3>
            {t("hrOlaylarBurada").replace("{n}", String(d.olaylar.length))}
          </h3>
          <ul className="hr-liste">
            {d.olaylar.map((o) => (
              <OlaySatiri key={o.olay.id} o={o} ac={() => olayAc(o)} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function OlayPaneli({
  o,
  ben,
  simdi,
  geri,
}: {
  o: HaritaOlayi;
  ben: Kisi;
  simdi: number;
  geri: () => void;
}) {
  const { t, dil } = useDil();
  const [oku, setOku] = useState(false);
  const [cevir, setCevir] = useState(false);
  const [fikra, setFikra] = useState(false);
  const gidis = olayGidisi(o.olay, simdi);
  const enCok = Math.max(1, ...gidis);
  const son = gidis.slice(-2).reduce((a, b) => a + b, 0);
  const once = gidis.slice(-4, -2).reduce((a, b) => a + b, 0);
  const gorsel = o.olay.haberler.find((h) => h.gorsel)?.gorsel;
  return (
    <div className="hr-panel" data-hr-panel="olay">
      <PanelBasi
        geri={geri}
        baslik={<OlayBasligi o={o} />}
        alt={
          <>
            <i className={`hr-nokta ${o.derece}`} aria-hidden />{" "}
            {t(`hrDerece_${o.derece}`)} · <TurSimgesi tur={o.tur} size={13} /> {t(`hrTur_${o.tur}`)} ·{" "}
            {olayZamani(o.olay.ilk, dil)}–{olayZamani(o.olay.son, dil)}
          </>
        }
      />
      <p className="hr-yer-satiri">
        {o.yer ? t("hrYerMetinden") : t("hrYerUlke")} ·{" "}
        <Icerik>{o.yer ? o.yer.ad.ar : t(ulkeAdi(o.ulke))}</Icerik>
      </p>
      {gorsel && <HaberGorseli adres={gorsel} />}
      {gidis.some(Boolean) && (
      <section>
        <h3>{t("hrGidis")}</h3>
        <div className="hr-gidis" aria-hidden>
          {gidis.map((n, i) => (
            <i
              key={i}
              style={{ height: `${Math.max(4, (n / enCok) * 100)}%` }}
              className={i >= gidis.length - 2 && n ? "son" : ""}
            />
          ))}
        </div>
        {son !== once && (
          <p className="hr-gidis-yorum">
            {t(son > once ? "hrYukseliyor" : "hrSakinlesiyor")}
          </p>
        )}
      </section>
      )}
      <section>
        <h3>
          {t("hrKaynaklar").replace("{n}", String(o.olay.kaynaklar.length))}
        </h3>
        <ul className="hr-kaynaklar">
          {o.olay.haberler.slice(0, 6).map((h) => (
            <li key={h.baglanti}>
              <a href={h.baglanti} target="_blank" rel="noopener noreferrer">
                <Icerik blok>{h.baslik}</Icerik>
                <span>
                  {h.kaynak} · {saatYaz(h.zaman, dil)}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3>{t("hrKapsamimiz")}</h3>
        <p className="hr-kapsam-satiri">
          <KapsamCipi o={o} />
          {o.planda && (
            <span>
              {t("hrPlandaBaslik")
                .replace("{ad}", o.planda.ad)
                .replace("{tarih}", tarihYaz(o.planda.tarih, dil, "kisa"))}
            </span>
          )}
        </p>
        {o.yakin && (
          <div className="hr-yakin" data-hr-yakin={o.yakin.kisi.id}>
            <span className="hr-yakin-ad">{t("hrEnYakin")}</span>
            <KisiCipi ben={ben} kisi={o.yakin.kisi} />
            <span>
              {o.yakin.yer.ad[dil === "ar" ? "ar" : dil]} ·{" "}
              {t("hrKm").replace("{n}", String(o.yakin.km))}
            </span>
          </div>
        )}
      </section>
      <div className="hr-eylemler">
        {fikraGonderebilir(ben) && (
          <button
            className="dugme"
            onClick={() => setFikra(true)}
            data-hr-fikra
          >
            <Send size={15} /> {t("fkMuhabireAt")}
          </button>
        )}
        <button
          className="dugme dugme-ikincil"
          onClick={() => setCevir(true)}
          data-hr-cevir
        >
          <Lightbulb size={15} /> {t("gdOneriyeCevir")}
        </button>
        <button
          className="dugme dugme-ikincil"
          onClick={() => setOku(true)}
          data-hr-oku
        >
          <BookOpen size={15} /> {t("hrOku")}
        </button>
      </div>
      {oku && (
        <OkumaPenceresi o={o.olay} ben={ben} kapat={() => setOku(false)} />
      )}
      {fikra && (
        <FikraGonderPenceresi
          baslik={o.olay.baslik}
          kaynak={o.olay.haberler[0].kaynak}
          adres={o.olay.haberler[0].baglanti}
          ulkeler={olayUlkeleri(o.olay)}
          kapat={() => setFikra(false)}
        />
      )}
      {cevir && (
        <OneriyeCevir
          baslik={o.olay.baslik}
          kaynaklar={o.olay.kaynaklar}
          gelisme={o.olay.haberler[0].ozet}
          ulkeler={olayUlkeleri(o.olay)}
          ben={ben}
          kapat={() => setCevir(false)}
        />
      )}
    </div>
  );
}

/*
 * Haberin fotoğrafı (kapı akıştan okur): yalnız https; yüklenemezse yer kaplamaz. Yönlendiren adres
 * gönderilmez (bazı siteler başka kökenden gelen resmi geri çeviriyor).
 */
export function HaberGorseli({ adres, sinif = "hr-gorsel" }: { adres: string; sinif?: string }) {
  const [hata, setHata] = useState(false);
  // Demoda önerinin görseli küçültülmüş data adresi (gorsel.ts); dışarıdan gelen yalnız https.
  if (hata || !/^(https:\/\/|data:image\/(png|jpeg|webp);base64,)/.test(adres)) return null;
  return <img className={sinif} src={adres} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setHata(true)} data-hr-gorsel />;
}

/* --- Yaklaşan (takvim ve ajanda) --- */

function YaklasanSatiri({ y, ac }: { y: YaklasanOlay; ac?: () => void }) {
  const { t, dil } = useDil();
  const ic = (
    <>
      <Icerik blok className="hr-satir-baslik">
        {y.yer && arapcaMi(y.baslik) && <b className="hr-yer">{y.yer.ad.ar} / </b>}
        {y.baslik}
      </Icerik>
      <span className="hr-satir-alt">
        <TurSimgesi tur={y.tur} size={13} />
        {t(`hrTur_${y.tur}`)} · {tarihYaz(y.bas, dil, "kisa")}
        {y.bit !== y.bas && `–${tarihYaz(y.bit, dil, "kisa")}`}
        {y.saat && ` · ${y.saat} GMT`}
        {!y.yer && y.ulke && ` · ${t(ulkeAdi(y.ulke))}`}
        <span className="hr-bosluk" />
        <a className="hr-kaynak-cip" href={y.href} onClick={(e) => e.stopPropagation()}>
          {t(`hrYaklasanKaynak_${y.kaynak}`)}
        </a>
      </span>
    </>
  );
  return (
    <li>
      {ac ? (
        <div className="hr-satir hr-yaklasan-satir" role="button" tabIndex={0} onClick={ac} onKeyDown={(e) => e.key === "Enter" && ac()} data-hr-yaklasan={y.id}>
          {ic}
        </div>
      ) : (
        <div className="hr-satir hr-yaklasan-satir" data-hr-yaklasan={y.id}>
          {ic}
        </div>
      )}
    </li>
  );
}

function YaklasanListesi({ l, ac }: { l: YaklasanOlay[]; ac: (y: YaklasanOlay) => void }) {
  const { t } = useDil();
  return (
    <>
      <div className="hr-liste-basi">
        <span className="hr-sayi">{t("hrYaklasanListe")}</span>
      </div>
      {l.length ? (
        <ul className="hr-liste">
          {l.map((y) => (
            <YaklasanSatiri key={y.id} y={y} ac={() => ac(y)} />
          ))}
        </ul>
      ) : (
        <Bos kucuk metin={t("hrYaklasanYok")} />
      )}
    </>
  );
}

/* --- Ülke: seçici ve kart --- */

/** Haritada bir şeyi olan ülkeler, olay sayısına göre (seçicide). */
const ulkeSayilari = (olaylar: HaritaOlayi[], yaklasan: YaklasanOlay[], muhabir: Ulke[], is: Ulke[]): [Ulke, number][] => {
  const m = new Map<Ulke, number>();
  for (const o of olaylar) m.set(o.ulke, (m.get(o.ulke) ?? 0) + 1);
  for (const u of [...yaklasan.map((y) => y.ulke), ...muhabir, ...is]) if (u && !m.has(u)) m.set(u, 0);
  return [...m].sort((a, b) => b[1] - a[1]);
};

function UlkeSecici({ secili, ulkeler, sec }: { secili?: Ulke; ulkeler: [Ulke, number][]; sec: (u: Ulke) => void }) {
  const { t } = useDil();
  if (!ulkeler.length) return null;
  return (
    <label className="hr-ulke-sec">
      <span className="gizli-metin">{t("hrUlkeSec")}</span>
      <select value={secili ?? ""} onChange={(e) => e.target.value && sec(e.target.value as Ulke)} data-hr-ulke-sec>
        <option value="">{t("hrUlkeSec")}</option>
        {ulkeler.map(([u, n]) => (
          <option key={u} value={u}>
            {t(ulkeAdi(u))}
            {n ? ` · ${n}` : ""}
          </option>
        ))}
      </select>
    </label>
  );
}

/*
 * Ülke kartı (kullanıcı: bir ülkeye bakınca oradaki olayları, çatışmaları, toplantıları yerinde göreyim):
 * türlere göre sayılar, muhabirlerimiz ve işlerimiz, yaklaşanlar, olaylar ve son paketlerimiz.
 */
function UlkeKarti({
  ulke,
  ben,
  ozet,
  olayAc,
  yaklasanAc,
  geri,
}: {
  ulke: Ulke;
  ben: Kisi;
  ozet: ReturnType<typeof ulkeOzeti>;
  olayAc: (o: HaritaOlayi) => void;
  yaklasanAc: (y: YaklasanOlay) => void;
  geri: () => void;
}) {
  const { t, dil } = useDil();
  const bos = !ozet.olaylar.length && !ozet.yaklasan.length && !ozet.muhabirler.length && !ozet.isler.length && !ozet.sonPaketler.length;
  return (
    <div className="hr-panel" data-hr-panel="ulke" data-hr-ulke-karti={ulke}>
      <PanelBasi geri={geri} baslik={t(ulkeAdi(ulke))} />
      {ozet.turler.length > 0 && (
        <div className="hr-tur-cipler" data-hr-ulke-turler>
          {ozet.turler.map(([x, n]) => (
            <span key={x} className="hr-tur-cip" data-hr-tur-sayi={x}>
              <TurSimgesi tur={x} size={14} /> {t(`hrTur_${x}`)} <em>{n}</em>
            </span>
          ))}
        </div>
      )}
      {bos && <Bos kucuk metin={t("hrUlkeBos")} />}
      {ozet.muhabirler.length > 0 && (
        <section>
          <h3>{t("hrMuhabirlerimiz").replace("{n}", String(ozet.muhabirler.length))}</h3>
          <ul className="hr-muhabirler">
            {ozet.muhabirler.map((m) => (
              <li key={m.kisi.id}>
                <KisiCipi ben={ben} kisi={m.kisi} />
                <span className={`hr-hal ${m.hal}`}>{t(`hrMuhabirHal_${m.hal}`)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {ozet.isler.length > 0 && (
        <section>
          <h3>{t("hrPaketlerimiz").replace("{n}", String(ozet.isler.length))}</h3>
          <ul className="hr-isler">
            {ozet.isler.map((i) => (
              <IsSatiri key={i.tur + i.id} i={i} />
            ))}
          </ul>
        </section>
      )}
      {ozet.yaklasan.length > 0 && (
        <section>
          <h3>{t("hrYaklasanlar").replace("{n}", String(ozet.yaklasan.length))}</h3>
          <ul className="hr-liste">
            {ozet.yaklasan.map((y) => (
              <YaklasanSatiri key={y.id} y={y} ac={y.yer ? () => yaklasanAc(y) : undefined} />
            ))}
          </ul>
        </section>
      )}
      {ozet.olaylar.length > 0 && (
        <section>
          <h3>{t("hrUlkeOlaylari").replace("{n}", String(ozet.olaylar.length))}</h3>
          <ul className="hr-liste">
            {ozet.olaylar.map((o) => (
              <OlaySatiri key={o.olay.id} o={o} ac={() => olayAc(o)} />
            ))}
          </ul>
        </section>
      )}
      {ozet.sonPaketler.length > 0 && (
        <section>
          <h3>{t("hrSonPaketler").replace("{n}", String(ozet.sonPaketler.length))}</h3>
          <ul className="hr-isler">
            {ozet.sonPaketler.map((p) => (
              <li key={p.id}>
                <a className="hr-is-satir" href={`#/paketler/${p.id}`} data-hr-son-paket={p.id}>
                  <span className="hr-kod">PKG</span>
                  <Icerik className="hr-is-baslik">{p.baslik}</Icerik>
                  {p.teslim && <span className="hr-is-durum">{tarihYaz(p.teslim.slice(0, 10), dil, "kisa")}</span>}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
