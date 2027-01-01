import { useEffect, useMemo, useRef, useState } from "react";
import { geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import type { FeatureCollection, Geometry } from "geojson";
import karaAdresi from "world-atlas/land-110m.json?url";
import { Expand, Minus, MonitorPlay, Pause, Play, Plus, X } from "lucide-react";
import { Icerik } from "../../bilesenler/Parcalar";
import { kisiAdiDilde, saatYaz, useDil } from "../../dil";
import { MERKEZ, akisOlaylari, akisOzeti, akisYogunlugu, type AkisDurumu, type AkisOlayi, type Konum } from "../../harita";
import { bugun, haftaBasi } from "../../tarih";
import { kisiBul, useVeri } from "../../veri";

/* Telefonda küre 1,5 kat keskinlikte: tam keskinlikte her kare üç kat pikseldi (harita.md, Telefon). */
const keskinlik = () => Math.min(window.devicePixelRatio || 1, innerWidth <= 760 ? 1.5 : 3);

/*
 * Akan küre (belgeler/kurallar/harita.md › Akan küre): muhabirden İstanbul'a
 * gelen her video bir yay. Zaman kaydırıcısı günü ya da haftayı oynatır;
 * yanda akış günlüğü. Sunum: Weekly toplantısının açılışı için haftanın özeti.
 * Küre canvas'ta (d3-geo ortografik), kara verisi hafif (110m) ve ayrı dosya.
 */

let kara: Promise<FeatureCollection<Geometry>> | null = null;
const karaYukle = () =>
  (kara ??= fetch(karaAdresi)
    .then((r) => r.json() as Promise<Topology<{ land: GeometryCollection }>>)
    .then((t) => feature(t, t.objects.land) as FeatureCollection<Geometry>)
    .catch((e) => {
      kara = null;
      throw e;
    }));

const SAAT = 3600_000;
type Kip = "gun" | "hafta";

const pencere = (kip: Kip): [number, number] => {
  const b = kip === "gun" ? bugun() : haftaBasi(bugun());
  const bas = new Date(`${b}T00:00:00`).getTime();
  return [bas, bas + (kip === "gun" ? 24 : 7 * 24) * SAAT];
};

/* Renk anlam taşır: teslim tamam, gecikmiş dikkat, işlemde nötr, beklenen kesik nötr; seçili tek mavi. Koyu zeminde açık tonlar (kimlik.md). */
const RENK: Record<"acik" | "koyu", Record<AkisDurumu | "secili" | "kara" | "deniz" | "izgara" | "yazi" | "zemin", string>> = {
  acik: { teslim: "#067647", gecikmis: "#b54708", islemde: "#475467", beklenen: "#98a2b3", secili: "#2459d6", kara: "#e3e7ee", deniz: "#ffffff", izgara: "#eef1f5", yazi: "#101828", zemin: "#f6f7f9" },
  koyu: { teslim: "#32d583", gecikmis: "#fdb022", islemde: "#cbd5e1", beklenen: "#64748b", secili: "#7aa2ff", kara: "#1b2d4f", deniz: "#0f2342", izgara: "#16294a", yazi: "#ffffff", zemin: "#0b1a33" },
};

export default function Akis() {
  const { t, dil } = useDil();
  const v = useVeri();
  const [kip, setKip] = useState<Kip>("gun");
  const [bas, son] = useMemo(() => pencere(kip), [kip]);
  const simdi = useMemo(() => Date.now(), [v, kip]);
  const olaylar = useMemo(() => akisOlaylari(v, bas, son, simdi), [v, bas, son, simdi]);
  const simdiOran = Math.min(1, Math.max(0, (simdi - bas) / (son - bas)));
  const [oran, setOran] = useState(simdiOran);
  useEffect(() => setOran(simdiOran), [kip]); // eslint-disable-line react-hooks/exhaustive-deps
  const [oynuyor, setOynuyor] = useState(false);
  const [secili, setSecili] = useState<string | null>(null);
  const [sunum, setSunum] = useState(false);

  // Oynat: pencerenin başından şimdiye (ya da sonuna) 8 saniyede.
  useEffect(() => {
    if (!oynuyor) return;
    let r = 0;
    const t0 = performance.now();
    const hedef = Math.max(simdiOran, 0.02);
    const ad = (an: number) => {
      const x = Math.min(1, (an - t0) / 8000);
      setOran(x * hedef);
      if (x < 1) r = requestAnimationFrame(ad);
      else setOynuyor(false);
    };
    r = requestAnimationFrame(ad);
    return () => cancelAnimationFrame(r);
  }, [oynuyor, simdiOran]);

  const an = bas + oran * (son - bas);
  const gorunen = olaylar.filter((x) => x.durum === "beklenen" || (x.zaman && Date.parse(x.zaman) <= an));
  const gelen = gorunen.filter((x) => x.durum !== "beklenen");
  const dilim = kip === "gun" ? 24 : 7;
  const yogun = akisYogunlugu(olaylar.filter((x) => x.durum !== "beklenen"), bas, son, dilim);
  const enCok = Math.max(1, ...yogun);
  const say = (k: AkisDurumu) => gorunen.filter((x) => x.durum === k).length;
  const liste = gorunen.filter((x) => !secili || x.yer.anahtar === secili);
  const gunAdi = (i: number) => new Date(bas + i * 24 * SAAT).toLocaleDateString(dil === "ar" ? "ar" : dil === "en" ? "en-GB" : "tr-TR", { weekday: "short" });

  return (
    <div className="ak-sayfa" data-akis>
      <div className="ak-ust">
        <div className="hr-dilim" role="group">
          {(["gun", "hafta"] as const).map((k) => (
            <button key={k} className={k === kip ? "acik" : ""} aria-pressed={k === kip} onClick={() => setKip(k)} data-ak-kip={k}>
              {t(k === "gun" ? "krGun" : "krHafta")}
            </button>
          ))}
        </div>
        <dl className="ak-metrik" data-ak-metrik>
          <div>
            <dt>{t("krGelen")}</dt>
            <dd>{gelen.length}</dd>
          </div>
          <div className="teslim">
            <dt>{t("krDurum_teslim")}</dt>
            <dd>{say("teslim")}</dd>
          </div>
          <div className="gecikmis">
            <dt>{t("krDurum_gecikmis")}</dt>
            <dd>{say("gecikmis")}</dd>
          </div>
          <div>
            <dt>{t("krDurum_islemde")}</dt>
            <dd>{say("islemde")}</dd>
          </div>
          <div>
            <dt>{t("krDurum_beklenen")}</dt>
            <dd>{say("beklenen")}</dd>
          </div>
          <div>
            <dt>{t("krSehir")}</dt>
            <dd>{new Set(gorunen.map((x) => x.yer.anahtar)).size}</dd>
          </div>
        </dl>
        <button className="dugme dugme-ikincil" onClick={() => setSunum(true)} data-ak-sunum>
          <MonitorPlay size={16} /> {t("krSunum")}
        </button>
      </div>
      <div className="ak-govde">
        <div className="ak-kure-kap">
          <KureTuvali olaylar={gorunen} an={an} secili={secili} sec={setSecili} />
          <div className="ak-lejant">
            {(["teslim", "gecikmis", "islemde", "beklenen"] as const).map((k) => (
              <span key={k} className={k}>
                <i />
                {t(`krDurum_${k}`)}
              </span>
            ))}
          </div>
        </div>
        <aside className="ak-gunluk" data-ak-gunluk>
          <div className="ak-gunluk-basi">
            <b>{t("krGunluk")}</b> <span>{liste.length}</span>
            {secili && (
              <button className="dugme dugme-sade dugme-kucuk" onClick={() => setSecili(null)} data-ak-secim-kaldir>
                <Icerik>{olaylar.find((x) => x.yer.anahtar === secili)?.yer.ad.ar}</Icerik> <X size={14} />
              </button>
            )}
          </div>
          <ul>
            {liste.map((x) => (
              <GunlukSatiri key={x.paket.id} x={x} />
            ))}
          </ul>
          {!liste.length && <p className="bos-kucuk">{t("krBos")}</p>}
        </aside>
      </div>
      <div className="ak-zaman" data-ak-zaman>
        <button className="ak-oynat" onClick={() => (oynuyor ? setOynuyor(false) : (setOran(0), setOynuyor(true)))} aria-label={t(oynuyor ? "krDurdur" : "krOynat")} title={t(oynuyor ? "krDurdur" : "krOynat")} data-ak-oynat>
          {oynuyor ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <div className="ak-kaydirici">
          <div className="ak-yogunluk" aria-hidden>
            {yogun.map((n, i) => (
              <i key={i} style={{ height: `${n ? Math.max(12, (n / enCok) * 100) : 4}%` }} className={(i + 0.5) / dilim <= oran ? "gecti" : ""} />
            ))}
            <b style={{ insetInlineStart: `${simdiOran * 100}%` }} className="ak-simdi" />
          </div>
          <input type="range" min={0} max={1} step={0.001} value={oran} onChange={(e) => (setOynuyor(false), setOran(Number(e.target.value)))} aria-label={t("krZaman")} data-ak-kaydirici />
          <div className="ak-etiketler" aria-hidden>
            {kip === "gun" ? ["00:00", "06:00", "12:00", "18:00", "24:00"].map((s) => <span key={s}>{s}</span>) : Array.from({ length: 7 }, (_, i) => <span key={i}>{gunAdi(i)}</span>)}
          </div>
        </div>
        <span className="ak-an sh-mono" data-ak-an>
          {kip === "gun" ? saatYaz(new Date(an).toISOString(), dil) : `${gunAdi(Math.min(6, Math.floor(oran * 7)))} ${saatYaz(new Date(an).toISOString(), dil)}`}
        </span>
      </div>
      {sunum && <HaftaSunumu kapat={() => setSunum(false)} />}
    </div>
  );
}

function GunlukSatiri({ x }: { x: AkisOlayi }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const m = kisiBul(v, x.paket.muhabirId);
  return (
    <li>
      <a href={`#/paketler/${x.paket.id}`} className="ak-satir" data-ak-satir={x.paket.id}>
        <span className="ak-satir-ust">
          <span className="sh-mono">{x.zaman ? saatYaz(x.zaman, dil) : "—"}</span>
          <span className="ak-muhabir">{m ? kisiAdiDilde(m.ad, dil) : "—"}</span>
          <span className="hr-kod">PKG</span>
          <span className={`ak-durum ${x.durum}`} data-ak-durum={x.durum}>
            {t(`krDurum_${x.durum}`)}
          </span>
        </span>
        <Icerik blok className="ak-satir-baslik">
          <b>{x.yer.ad.ar} / </b>
          {x.paket.baslik}
        </Icerik>
      </a>
    </li>
  );
}

/* --- Weekly açılışı: haftanın özeti --- */

function HaftaSunumu({ kapat }: { kapat: () => void }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const [bas, son] = pencere("hafta");
  const simdi = useMemo(() => Date.now(), []);
  const l = useMemo(() => akisOlaylari(v, bas, son, simdi), [v, bas, son, simdi]);
  const oz = akisOzeti(l);
  const gunluk = akisYogunlugu(l, bas, son, 7);
  const enCok = Math.max(1, ...gunluk);
  const enYogun = Math.max(1, ...oz.enYogun.map((x) => x.n));
  const bugunSira = Math.floor((simdi - bas) / (24 * SAAT));
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && kapat();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [kapat]);
  const tamEkran = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())?.catch?.(() => {});
  const gunAdi = (i: number) => new Date(bas + i * 24 * SAAT).toLocaleDateString(dil === "ar" ? "ar" : dil === "en" ? "en-GB" : "tr-TR", { weekday: "short" });
  return (
    <div className="ak-sunum" data-ak-sunum-ekrani>
      <div className="ak-sunum-kure">
        <KureTuvali olaylar={l} an={son} secili={null} sec={() => {}} koyu />
      </div>
      <header className="sh-ust">
        <span className="sh-plan">WEEKLY</span>
        <span className="bos" />
        <button className="sh-dugme" onClick={tamEkran} aria-label={t("shTamEkran")} title={t("shTamEkran")}>
          <Expand size={18} />
        </button>
        <button className="sh-dugme" onClick={kapat} aria-label={t("kapat")} title={t("kapat")} data-ak-sunum-kapat>
          <X size={18} />
        </button>
      </header>
      <section className="ak-sunum-yan">
        <p className="ak-sunum-alt">{t("krBuHafta")}</p>
        <div className="ak-buyuk" data-ak-ozet>
          <div>
            <b>{oz.paket}</b>
            {t("krPaket")}
          </div>
          <div>
            <b>{oz.sehir}</b>
            {t("krSehirKucuk")}
          </div>
          <div>
            <b>{oz.muhabir}</b>
            {t("krMuhabir")}
          </div>
        </div>
        <p className="ak-dagilim">
          <span className="teslim">
            {oz.teslim} {t("krDurum_teslim")}
          </span>
          <span className="gecikmis">
            {oz.gecikmis} {t("krDurum_gecikmis")}
          </span>
          <span>
            {oz.islemde} {t("krDurum_islemde")}
          </span>
          <span>
            {oz.beklenen} {t("krDurum_beklenen")}
          </span>
        </p>
        {oz.enYogun.length > 0 && (
          <>
            <h3>{t("krEnYogun")}</h3>
            <ol className="ak-enyogun">
              {oz.enYogun.map((x) => (
                <li key={x.yer.anahtar}>
                  <span className="sh-mono">{x.n}</span>
                  <i style={{ inlineSize: `${(x.n / enYogun) * 100}%` }} />
                  <Icerik>{x.yer.ad.ar}</Icerik>
                </li>
              ))}
            </ol>
          </>
        )}
        <div className="ak-gunler" aria-hidden>
          {gunluk.map((n, i) => (
            <div key={i} className={i === bugunSira ? "bugun" : i > bugunSira ? "gelecek" : ""}>
              <span className="sh-mono">{n}</span>
              <i style={{ height: `${Math.max(4, (n / enCok) * 100)}%` }} />
              <small>{gunAdi(i)}</small>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* --- Küre --- */

function KureTuvali({ olaylar, an, secili, sec, koyu = false }: { olaylar: AkisOlayi[]; an: number; secili: string | null; sec: (k: string | null) => void; koyu?: boolean }) {
  const { t } = useDil();
  const kap = useRef<HTMLDivElement>(null);
  const tuval = useRef<HTMLCanvasElement>(null);
  const [land, setLand] = useState<FeatureCollection<Geometry> | null>(null);
  const durum = useRef({ lon: -MERKEZ[0] - 6, lat: -MERKEZ[1] + 12, k: 1, surukle: false, son: 0, oynadi: false, w: 600, h: 400 });
  const veri = useRef({ olaylar, an, secili, koyu });
  veri.current = { olaylar, an, secili, koyu };
  const noktalar = useRef<{ x: number; y: number; anahtar: string }[]>([]);

  useEffect(() => {
    let iptal = false;
    karaYukle().then((l) => !iptal && setLand(l), () => {});
    return () => {
      iptal = true;
    };
  }, []);

  useEffect(() => {
    const el = kap.current;
    const c = tuval.current;
    if (!el || !c) return;
    const boy = () => {
      const r = keskinlik();
      durum.current.w = el.clientWidth;
      durum.current.h = el.clientHeight;
      c.width = Math.max(1, el.clientWidth * r);
      c.height = Math.max(1, el.clientHeight * r);
      c.style.width = `${el.clientWidth}px`;
      c.style.height = `${el.clientHeight}px`;
    };
    boy();
    const ro = new ResizeObserver(boy);
    ro.observe(el);
    let r = 0;
    const azalt = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ciz = (zaman: number) => {
      const ctx = c.getContext("2d");
      if (ctx) {
        const d = durum.current;
        const { olaylar: l, an: simdiAn, secili: sec, koyu: k } = veri.current;
        const R = RENK[k ? "koyu" : "acik"];
        const oran = keskinlik();
        // Boşta İstanbul çevresinde hafif salınım (bölge hep görünür); sürüklenince durur.
        const salinim = azalt || d.surukle || zaman - d.son < 4000 ? 0 : Math.sin(zaman / 9000) * 0.05;
        d.lon += salinim;
        const yaricap = (Math.min(d.w, d.h) / 2) * 0.92 * d.k;
        const p = geoOrthographic().rotate([d.lon, d.lat]).scale(yaricap).translate([d.w / 2, d.h / 2]).clipAngle(90);
        const yol = geoPath(p, ctx);
        ctx.setTransform(oran, 0, 0, oran, 0, 0);
        ctx.clearRect(0, 0, d.w, d.h);
        ctx.beginPath();
        yol({ type: "Sphere" });
        ctx.fillStyle = R.deniz;
        ctx.fill();
        ctx.strokeStyle = R.izgara;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.beginPath();
        yol(geoGraticule10());
        ctx.strokeStyle = R.izgara;
        ctx.lineWidth = 0.6;
        ctx.stroke();
        if (land) {
          ctx.beginPath();
          yol(land);
          ctx.fillStyle = R.kara;
          ctx.fill();
        }
        const merkez: [number, number] = [-d.lon, -d.lat];
        const gorunur = (k2: Konum) => geoDistance(k2, merkez) < Math.PI / 2 - 0.02;
        // Yaylar: büyük daire, İstanbul'a.
        const yeni = (x: AkisOlayi) => x.zaman && x.durum !== "beklenen" && simdiAn - Date.parse(x.zaman) < 3 * SAAT && simdiAn >= Date.parse(x.zaman);
        for (const x of l) {
          ctx.beginPath();
          yol({ type: "LineString", coordinates: [x.yer.konum, MERKEZ] });
          ctx.strokeStyle = sec === x.yer.anahtar ? R.secili : R[x.durum];
          ctx.lineWidth = sec === x.yer.anahtar ? 2.4 : 1.6;
          ctx.setLineDash(x.durum === "beklenen" ? [4, 4] : []);
          ctx.globalAlpha = sec && sec !== x.yer.anahtar ? 0.25 : 0.9;
          ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
        // Işık: son üç saatte gelen videoda yay boyunca akar.
        if (!azalt)
          for (const x of l.filter(yeni)) {
            const f = geoInterpolate(x.yer.konum, MERKEZ);
            const tt = ((zaman / 1800 + x.paket.id.length * 0.13) % 1 + 1) % 1;
            const nokta = f(tt) as Konum;
            if (!gorunur(nokta)) continue;
            const pp = p(nokta);
            if (!pp) continue;
            ctx.beginPath();
            ctx.arc(pp[0], pp[1], 3.2, 0, Math.PI * 2);
            ctx.fillStyle = R[x.durum];
            ctx.shadowColor = R[x.durum];
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        // Şehirler: aynı yer tek nokta; adlar çakışmadan.
        const yerler = new Map<string, { x: AkisOlayi; n: number; yeni: boolean }>();
        for (const x of l) {
          const e = yerler.get(x.yer.anahtar);
          yerler.set(x.yer.anahtar, { x: e?.x ?? x, n: (e?.n ?? 0) + 1, yeni: (e?.yeni ?? false) || !!yeni(x) });
        }
        const kutular: [number, number, number, number][] = [];
        const nk: { x: number; y: number; anahtar: string }[] = [];
        const mp = gorunur(MERKEZ) ? p(MERKEZ) : null;
        if (mp) {
          ctx.beginPath();
          ctx.arc(mp[0], mp[1], 6, 0, Math.PI * 2);
          ctx.fillStyle = R.yazi;
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = R.deniz;
          ctx.stroke();
          kutular.push([mp[0] - 10, mp[1] - 10, 20, 20]);
        }
        ctx.font = `600 ${k ? 15 : 13}px "Noto Naskh Arabic", "Noto Sans Arabic", system-ui, sans-serif`;
        ctx.textBaseline = "middle";
        for (const [anahtar, { x, n, yeni: y }] of [...yerler].sort((a, b) => b[1].n - a[1].n)) {
          if (!gorunur(x.yer.konum)) continue;
          const pp = p(x.yer.konum);
          if (!pp) continue;
          const r = 3 + Math.min(n, 6) * 0.8;
          if (y && !azalt) {
            const nabiz = (zaman % 2000) / 2000;
            ctx.beginPath();
            ctx.arc(pp[0], pp[1], r + nabiz * 12, 0, Math.PI * 2);
            ctx.strokeStyle = R[x.durum];
            ctx.globalAlpha = 1 - nabiz;
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
          ctx.beginPath();
          ctx.arc(pp[0], pp[1], r, 0, Math.PI * 2);
          ctx.fillStyle = sec === anahtar ? R.secili : R.yazi;
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = R.deniz;
          ctx.stroke();
          nk.push({ x: pp[0], y: pp[1], anahtar });
          const ad = x.yer.ad.ar;
          const gw = ctx.measureText(ad).width + 6;
          const sol: [number, number, number, number] = [pp[0] - r - 6 - gw, pp[1] - 9, gw, 18];
          const sag: [number, number, number, number] = [pp[0] + r + 6, pp[1] - 9, gw, 18];
          const bos = (b: [number, number, number, number]) => !kutular.some(([a, c, w, h]) => b[0] < a + w && b[0] + b[2] > a && b[1] < c + h && b[1] + b[3] > c);
          const yer = bos(sol) ? sol : bos(sag) ? sag : null;
          if (yer) {
            kutular.push(yer);
            ctx.lineWidth = 4;
            ctx.strokeStyle = R.deniz;
            ctx.strokeText(ad, yer[0] + 3, pp[1]);
            ctx.fillStyle = R.yazi;
            ctx.fillText(ad, yer[0] + 3, pp[1]);
          }
        }
        noktalar.current = nk;
      }
      r = requestAnimationFrame(ciz);
    };
    r = requestAnimationFrame(ciz);
    return () => {
      cancelAnimationFrame(r);
      ro.disconnect();
    };
  }, [land]);

  // Sürükle: döndür; tekerlek ve iki parmak: yakınlaş; dokunma: şehir seç.
  const parmak = useRef(new Map<number, [number, number]>());
  const basla = useRef<[number, number]>([0, 0]);
  const yakinlas = (f: number) => {
    const d = durum.current;
    d.k = Math.max(0.8, Math.min(8, d.k * f));
    d.son = performance.now();
  };
  useEffect(() => {
    const c = tuval.current;
    if (!c) return;
    const f = (e: WheelEvent) => {
      e.preventDefault();
      yakinlas(Math.pow(0.998, e.deltaY));
    };
    c.addEventListener("wheel", f, { passive: false });
    return () => c.removeEventListener("wheel", f);
  }, []);
  return (
    <div className="ak-kure" ref={kap} data-ak-kure={land ? "1" : undefined}>
      <canvas
        ref={tuval}
        onPointerDown={(e) => {
          parmak.current.set(e.pointerId, [e.clientX, e.clientY]);
          basla.current = [e.clientX, e.clientY];
          durum.current.oynadi = false;
          durum.current.surukle = true;
          (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const p = parmak.current;
          const eski = p.get(e.pointerId);
          if (!eski) return;
          const d = durum.current;
          if (p.size === 1) {
            const hiz = 0.25 / d.k;
            d.lon += (e.clientX - eski[0]) * hiz;
            d.lat = Math.max(-80, Math.min(80, d.lat - (e.clientY - eski[1]) * hiz));
            if (Math.hypot(e.clientX - basla.current[0], e.clientY - basla.current[1]) > 5) d.oynadi = true;
          } else if (p.size === 2) {
            const [a, b] = [...p.values()];
            const once = Math.hypot(a[0] - b[0], a[1] - b[1]);
            p.set(e.pointerId, [e.clientX, e.clientY]);
            const [c2, d2] = [...p.values()];
            const sonra = Math.hypot(c2[0] - d2[0], c2[1] - d2[1]);
            if (once > 0) yakinlas(sonra / once);
            d.oynadi = true;
          }
          p.set(e.pointerId, [e.clientX, e.clientY]);
          d.son = performance.now();
        }}
        onPointerUp={(e) => {
          parmak.current.delete(e.pointerId);
          const d = durum.current;
          d.surukle = parmak.current.size > 0;
          d.son = performance.now();
          if (!d.oynadi) {
            const r = (e.target as HTMLCanvasElement).getBoundingClientRect();
            const x = e.clientX - r.left;
            const y = e.clientY - r.top;
            const en = noktalar.current.map((n) => ({ n, u: Math.hypot(n.x - x, n.y - y) })).sort((a, b) => a.u - b.u)[0];
            sec(en && en.u < 22 ? (veri.current.secili === en.n.anahtar ? null : en.n.anahtar) : null);
          }
        }}
        onPointerCancel={(e) => {
          parmak.current.delete(e.pointerId);
          durum.current.surukle = false;
        }}
        data-ak-tuval
      />
      <div className="ak-kure-yakin">
        <button onClick={() => yakinlas(1.4)} aria-label={t("hrYakinlas")} title={t("hrYakinlas")} data-ak-yakinlas>
          <Plus size={16} />
        </button>
        <button onClick={() => yakinlas(1 / 1.4)} aria-label={t("hrUzaklas")} title={t("hrUzaklas")}>
          <Minus size={16} />
        </button>
      </div>
    </div>
  );
}
