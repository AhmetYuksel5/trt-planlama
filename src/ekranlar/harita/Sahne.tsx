import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Ban, CircleCheck, Expand, ListChecks, MonitorPlay, X } from "lucide-react";
import { Icerik } from "../../bilesenler/Parcalar";
import { kisiAdiDilde, tarihYaz, useDil } from "../../dil";
import { paketDurum, paketReddet, sahneSec } from "../../eylemler";
import { sahneOgeleri, sahneSayaci, sahneYerleri, type SahneOgesi } from "../../harita";
import { kisiBul, useVeri, type Kisi, type NextDayPlan } from "../../veri";
import { yapabilir } from "../../yetki";
import { ONAYAR, aralikKutusu, ulkeYollari, yansit, type Kutu, type UlkeYolu } from "./cizim";

/*
 * Toplantı sahnesi (belgeler/kurallar/harita.md › Toplantı sahnesi): Next Day
 * toplantısı haritada. Sahne TV'ye (tam ekran, koyu), kumanda telefona;
 * ikisi ve sunucunun toplantı ekranı aynı maddeyi gösterir, madde kayıtta
 * (`NextDayPlan.sahne`). Karar bugünkü eylemlerle (kabul, ret).
 */

const OZET = "ozet";
const yetkili = (ben: Kisi) => yapabilir(ben, "planDuzenle") || yapabilir(ben, "paketDegerlendir");

/** Sahnenin maddeleri, gösterilen madde ve gezinme; karar verme. */
function useSahne(ben: Kisi, plan: NextDayPlan) {
  const { t } = useDil();
  const v = useVeri();
  const ogeler = useMemo(() => sahneOgeleri(v, plan.id), [v, plan.id]);
  // Yetkisi olmayan izleyici (ör. Newsdesk) kendi ekranında gezer; kayda yazmaz.
  const [yerel, setYerel] = useState<string>();
  const kayitli = plan.sahne?.ogeId;
  const simdiki = (yetkili(ben) ? kayitli : (yerel ?? kayitli)) ?? ogeler[0]?.id;
  const sira = simdiki === OZET ? ogeler.length : Math.max(0, ogeler.findIndex((x) => x.id === simdiki));
  const git = (i: number) => {
    const n = Math.max(0, Math.min(ogeler.length, i));
    const id = n === ogeler.length ? OZET : ogeler[n].id;
    if (yetkili(ben)) sahneSec(ben, plan.id, id);
    else setYerel(id);
  };
  const karar = plan.durum === "toplantida" && yapabilir(ben, "paketDegerlendir");
  const oge = sira < ogeler.length ? ogeler[sira] : undefined;
  const kabul = () => oge?.paket && oge.karar === "bekliyor" && confirm(t("paketKabulOnay")) && paketDurum(ben, oge.paket.id, "onaylandi") && git(sira + 1);
  const ret = () => oge?.paket && oge.karar === "bekliyor" && confirm(t("paketRetOnay")) && paketReddet(ben, oge.paket.id) && git(sira + 1);
  return { ogeler, sira, oge, ozet: sira === ogeler.length, git, karar, kabul, ret, sayac: sahneSayaci(ogeler) };
}

const yaziAlaninda = (e: KeyboardEvent) => {
  const h = e.target as HTMLElement | null;
  return !!h && (h.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(h.tagName));
};

/** GMT "SS:DD" (kurumun planı GMT yazıyor). */
const gmt = (iso?: string) => (iso ? new Date(iso).toISOString().slice(11, 16) : "");

/* --- Sahne (TV) --- */

export default function Sahne({ ben, plan }: { ben: Kisi; plan: NextDayPlan }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const s = useSahne(ben, plan);
  const [saat, setSaat] = useState(() => new Date());
  useEffect(() => {
    const i = setInterval(() => setSaat(new Date()), 15_000);
    return () => clearInterval(i);
  }, []);
  useEffect(() => {
    const dinle = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || yaziAlaninda(e) || document.querySelector("dialog[open]")) return;
      if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
        e.preventDefault();
        s.git(s.sira + 1);
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        s.git(s.sira - 1);
      } else if (s.karar && e.key === "1") s.kabul();
      else if (s.karar && e.key === "4") s.ret();
    };
    window.addEventListener("keydown", dinle);
    return () => window.removeEventListener("keydown", dinle);
  });
  const tamEkran = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())?.catch?.(() => {});
  const ist = new Date(saat.getTime() + 3 * 3600_000).toISOString().slice(11, 16);
  const muhabir = s.oge?.muhabirId ? kisiBul(v, s.oge.muhabirId) : undefined;
  const kod = s.oge?.tur === "canli" ? "LIVE" : s.oge?.karar === "bekliyor" ? "PKG PROPOSAL" : "PKG";

  return (
    <div className="sh-sahne" data-sahne data-sahne-sira={s.ozet ? OZET : s.sira}>
      <SahneHaritasi ogeler={s.ogeler} sira={s.sira} ozet={s.ozet} sec={(i) => s.git(i)} />
      <header className="sh-ust">
        <span className="sh-plan">
          NEXT DAY <span>{tarihYaz(plan.tarih, dil, "kisa")}</span>
        </span>
        <span className="sh-sayac" data-sahne-sayac>
          <span className="kabul">{t("shKabul").replace("{n}", String(s.sayac.kabul))}</span>
          <span className="ret">{t("shRet").replace("{n}", String(s.sayac.ret))}</span>
          <span className="bekliyor">{t("shBekliyor").replace("{n}", String(s.sayac.bekliyor))}</span>
        </span>
        <span className="sh-saat">
          GMT <b>{gmt(saat.toISOString())}</b> İST <b>{ist}</b>
        </span>
        <button className="sh-dugme" onClick={tamEkran} aria-label={t("shTamEkran")} title={t("shTamEkran")} data-sahne-tamekran>
          <Expand size={18} />
        </button>
        <a className="sh-dugme" href={`#/nextday/${plan.id}/toplanti`} aria-label={t("shKapat")} title={t("shKapat")}>
          <X size={18} />
        </a>
      </header>
      {!s.ogeler.length ? (
        <p className="sh-bos">{t("shMaddeYok")}</p>
      ) : s.ozet ? (
        <SahneOzeti ogeler={s.ogeler} />
      ) : (
        s.oge && (
          <article className={`sh-kart ${s.oge.karar}`} key={s.oge.id} data-sahne-kart={s.oge.id}>
            <p className="sh-kod">
              <bdi>{kod}</bdi>
              <span>
                {s.sira + 1} / {s.ogeler.length}
              </span>
            </p>
            <Icerik blok className="sh-baslik">
              {s.oge.yer && <b>{s.oge.yer.ad.ar} / </b>}
              {s.oge.baslik}
            </Icerik>
            <dl>
              <dt>{t("shMuhabir")}</dt>
              <dd>
                <Icerik>{muhabir ? kisiAdiDilde(muhabir.ad, "ar") : s.oge.paket?.muhabirTbc ? "TBC" : "—"}</Icerik>
              </dd>
              {s.oge.karar !== "yok" && (
                <>
                  <dt>{t("shDurum")}</dt>
                  <dd className={`sh-karar ${s.oge.karar}`}>{t(`shKarar_${s.oge.karar}`)}</dd>
                </>
              )}
              {(s.oge.paket?.teslim || s.oge.saat) && (
                <>
                  <dt>{t(s.oge.tur === "canli" ? "shSaat" : "shTeslim")}</dt>
                  <dd className="sh-mono">{s.oge.tur === "canli" ? s.oge.saat : gmt(s.oge.paket?.teslim)} GMT</dd>
                </>
              )}
            </dl>
          </article>
        )
      )}
      <nav className="sh-serit" aria-label={t("shSahne")}>
        <span className="sh-mono sh-serit-sira">
          {s.ozet ? t("shOzet") : `${String(s.sira + 1).padStart(2, "0")}/${s.ogeler.length}`}
        </span>
        <ol>
          {s.ogeler.map((x, i) => (
            <li key={x.id}>
              <button className={`${i === s.sira ? "simdi " : ""}${x.karar}`} onClick={() => s.git(i)} data-sahne-madde={i}>
                <span className="sh-mono">{String(i + 1).padStart(2, "0")}</span>
                <Icerik>{x.yer?.ad.ar ?? "—"}</Icerik>
              </button>
            </li>
          ))}
          <li>
            <button className={s.ozet ? "simdi" : ""} onClick={() => s.git(s.ogeler.length)} data-sahne-ozet>
              <ListChecks size={16} />
              <span>{t("shOzet")}</span>
            </button>
          </li>
        </ol>
      </nav>
    </div>
  );
}

function SahneOzeti({ ogeler }: { ogeler: SahneOgesi[] }) {
  const { t } = useDil();
  const sayac = sahneSayaci(ogeler);
  const gorev = new Set(ogeler.filter((x) => x.tur === "paket" && x.karar === "kabul" && x.muhabirId).map((x) => x.muhabirId)).size;
  const grup = (k: SahneOgesi["karar"], ad: Parameters<typeof t>[0]) => {
    const l = ogeler.filter((x) => x.karar === k && x.tur === "paket");
    return l.length ? (
      <section className={`sh-ozet-grup ${k}`}>
        <h3>
          {t(ad)} · {l.length}
        </h3>
        <ul>
          {l.map((x) => (
            <li key={x.id}>
              <Icerik blok>
                {x.yer && <b>{x.yer.ad.ar} / </b>}
                {x.baslik}
              </Icerik>
            </li>
          ))}
        </ul>
      </section>
    ) : null;
  };
  return (
    <article className="sh-kart sh-ozet" data-sahne-ozeti>
      <p className="sh-ozet-cumle">
        {t("shOzetCumle").replace("{k}", String(sayac.kabul)).replace("{m}", String(gorev)).replace("{b}", String(sayac.bekliyor))}
      </p>
      {grup("kabul", "shKabulEdilenler")}
      {grup("bekliyor", "shBekleyenler")}
      {grup("ret", "shReddedilenler")}
    </article>
  );
}

/* --- Kumanda (telefon) --- */

export function Kumanda({ ben, plan }: { ben: Kisi; plan: NextDayPlan }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const s = useSahne(ben, plan);
  const muhabir = s.oge?.muhabirId ? kisiBul(v, s.oge.muhabirId) : undefined;
  const sonraki = s.ogeler[s.sira + 1];
  return (
    <div className="sh-kumanda" data-kumanda>
      <div className="sh-k-ust">
        <h1>
          Next Day · {tarihYaz(plan.tarih, dil, "kisa")}
        </h1>
        <a className="dugme dugme-ikincil" href={`#/nextday/${plan.id}/sahne`} target="_blank" rel="noopener" data-kumanda-sahne>
          <MonitorPlay size={16} /> {t("shSahne")}
        </a>
      </div>
      <p className="sh-k-sayac" data-sahne-sayac>
        <span className="kabul">{t("shKabul").replace("{n}", String(s.sayac.kabul))}</span> · <span className="ret">{t("shRet").replace("{n}", String(s.sayac.ret))}</span> ·{" "}
        <span>{t("shBekliyor").replace("{n}", String(s.sayac.bekliyor))}</span>
      </p>
      <div className="sh-k-harita">
        <SahneHaritasi ogeler={s.ogeler} sira={s.sira} ozet={s.ozet} kucuk sec={(i) => s.git(i)} />
      </div>
      {s.ozet ? (
        <SahneOzeti ogeler={s.ogeler} />
      ) : (
        s.oge && (
          <div className={`sh-k-kart ${s.oge.karar}`} data-kumanda-kart={s.oge.id}>
            <p className="sh-k-sira">
              <span className="sh-mono">
                {s.sira + 1} / {s.ogeler.length}
              </span>
              <span className={`sh-karar ${s.oge.karar}`}>{s.oge.karar === "yok" ? `LIVE${s.oge.saat ? ` · ${s.oge.saat} GMT` : ""}` : t(`shKarar_${s.oge.karar}`)}</span>
            </p>
            <Icerik blok className="sh-k-baslik">
              {s.oge.yer && <b>{s.oge.yer.ad.ar} / </b>}
              {s.oge.baslik}
            </Icerik>
            <p className="sh-k-alt">
              {muhabir ? kisiAdiDilde(muhabir.ad, dil) : "—"}
              {s.oge.paket?.teslim && ` · ${t("shTeslim")} ${gmt(s.oge.paket.teslim)} GMT`}
            </p>
          </div>
        )
      )}
      {s.karar && s.oge?.karar === "bekliyor" && (
        <div className="sh-k-karar">
          <button className="dugme dugme-iyi" onClick={s.kabul} data-kumanda-karar="kabul">
            <CircleCheck size={18} /> {t("kabulEt")}
          </button>
          <button className="dugme dugme-kotu" onClick={s.ret} data-kumanda-karar="ret">
            <Ban size={18} /> {t("reddet")}
          </button>
        </div>
      )}
      {sonraki && (
        <p className="sh-k-siradaki">
          {t("shSiradaki")}: <Icerik>{sonraki.yer ? `${sonraki.yer.ad.ar} / ` : ""}{sonraki.baslik}</Icerik>
        </p>
      )}
      <div className="sh-k-gezinti">
        <button className="dugme dugme-ikincil" onClick={() => s.git(s.sira - 1)} disabled={s.sira === 0} data-kumanda-geri>
          <ArrowLeft size={18} /> {t("onceki")}
        </button>
        <button className="dugme" onClick={() => s.git(s.sira + 1)} disabled={s.ozet} data-kumanda-ileri>
          {s.sira === s.ogeler.length - 1 ? t("shOzet") : t("sonraki")} <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
}

/* --- Sahnenin haritası: etkileşimsiz, maddeye uçar --- */

function SahneHaritasi({ ogeler, sira, ozet, kucuk = false, sec }: { ogeler: SahneOgesi[]; sira: number; ozet: boolean; kucuk?: boolean; sec: (i: number) => void }) {
  const kap = useRef<HTMLDivElement>(null);
  const [boy, setBoy] = useState<[number, number]>([1200, 800]);
  const [yollar, setYollar] = useState<UlkeYolu[] | null>(null);
  const [kutu, setKutu] = useState<Kutu>(ONAYAR.bolge);
  const kutuRef = useRef(kutu);
  kutuRef.current = kutu;
  const anim = useRef(0);

  useEffect(() => {
    let iptal = false;
    ulkeYollari().then((y) => !iptal && setYollar(y), () => {});
    return () => {
      iptal = true;
    };
  }, []);
  useEffect(() => {
    const el = kap.current;
    if (!el) return;
    const g = () => setBoy([Math.max(1, el.clientWidth), Math.max(1, el.clientHeight)]);
    g();
    const ro = new ResizeObserver(g);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Hedef: maddenin yeri (Levant'ta dar), özette bütün maddelerin kutusu.
  const hedef = useMemo((): Kutu => {
    const [W, H] = boy;
    const oran = H / W;
    const yerli = ogeler.filter((x) => x.yer);
    const oge = ogeler[sira];
    if (!ozet && oge?.yer) {
      const [x, y] = yansit(oge.yer.konum);
      const [lo, la] = oge.yer.konum;
      const w = lo > 33.5 && lo < 37.5 && la > 30.5 && la < 34.7 ? 46 : 150;
      // Kart sağda: odak noktası haritanın sol üçte birine (telefonda ortaya).
      const kay = kucuk ? 0 : w * 0.18;
      return [x - w / 2 + kay, y - (w * oran) / 2, w, w * oran];
    }
    if (!yerli.length) return ONAYAR.bolge;
    const lon = yerli.map((x) => x.yer!.konum[0]);
    const lat = yerli.map((x) => x.yer!.konum[1]);
    const k = aralikKutusu(Math.min(...lon) - 3, Math.min(...lat) - 3, Math.max(...lon) + 3, Math.max(...lat) + 3);
    // Özette kart sağda: noktalar ekranın sol yarısına sığsın (telefonda bütün haritaya).
    const pay = kucuk ? 1 : 0.5;
    const w = Math.max(k[2] / pay, k[3] / oran);
    return [k[0] - (kucuk ? (w - k[2]) / 2 : w * 0.04), k[1] + k[3] / 2 - (w * oran) / 2, w, w * oran];
  }, [ogeler, sira, ozet, boy, kucuk]);

  useEffect(() => {
    cancelAnimationFrame(anim.current);
    const bas = kutuRef.current;
    const t0 = performance.now();
    const sure = 1300;
    const uzak = Math.hypot(hedef[0] - bas[0], hedef[1] - bas[1]) > bas[2];
    const ad = (an: number) => {
      let x = Math.min(1, (an - t0) / sure);
      x = x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
      // Uzak maddeler arasında yolun ortasında uzaklaş (uçuş hissi), yakında düz geçiş.
      const z = 1 + Math.sin(Math.PI * x) * (uzak ? 1.2 : 0.15);
      const cx = bas[0] + bas[2] / 2 + (hedef[0] + hedef[2] / 2 - bas[0] - bas[2] / 2) * x;
      const cy = bas[1] + bas[3] / 2 + (hedef[1] + hedef[3] / 2 - bas[1] - bas[3] / 2) * x;
      const w = (bas[2] + (hedef[2] - bas[2]) * x) * z;
      const h = (bas[3] + (hedef[3] - bas[3]) * x) * z;
      setKutu([cx - w / 2, cy - h / 2, w, h]);
      if (x < 1) anim.current = requestAnimationFrame(ad);
    };
    anim.current = requestAnimationFrame(ad);
    return () => cancelAnimationFrame(anim.current);
  }, [hedef]);

  const [W, H] = boy;
  const s = Math.max(kutu[2] / W, kutu[3] / H);
  const u = (px: number) => px * s;
  const buyuk = kucuk ? 0.7 : 1.6;
  // Özette aynı yer tek işaret; adlar çakışmasın (ekran pikselinde kutu).
  const ox = kutu[0] - (W * s - kutu[2]) / 2;
  const oy = kutu[1] - (H * s - kutu[3]) / 2;
  const kutular: [number, number, number, number][] = [];
  const sigar = (x: number, y: number, w: number, h: number) => {
    if (kutular.some(([a, b, c, d]) => x < a + c && x + w > a && y < b + d && y + h > b)) return false;
    kutular.push([x, y, w, h]);
    return true;
  };
  return (
    <div className={`sh-harita${kucuk ? " kucuk" : ""}`} ref={kap} data-sahne-harita={yollar ? "1" : undefined}>
      <svg viewBox={kutu.join(" ")} preserveAspectRatio="xMidYMid slice" aria-hidden>
        <g className="sh-ulkeler">
          {yollar?.map((y) => (
            <path key={y.iso + y.d.length} d={y.d} />
          ))}
        </g>
        {ozet &&
          sahneYerleri(ogeler).map((g) => {
            const [cx, cy] = yansit(g.yer.konum);
            const r = u(11 * buyuk);
            const fs = u(16 * buyuk);
            const ad = g.yer.ad.ar;
            const gw = ad.length * 9 * buyuk + 8;
            const px = (cx - ox) / s;
            const py = (cy - oy) / s;
            const etiket = sigar(px - 11 * buyuk - 8 - gw, py - 12 * buyuk, gw, 24 * buyuk) ? "sol" : (kucuk || px + 11 * buyuk + 8 + gw < W * 0.54) && sigar(px + 11 * buyuk + 8, py - 12 * buyuk, gw, 24 * buyuk) ? "sag" : "";
            return (
              <g key={g.yer.anahtar} className={`sh-nokta ozet ${g.karar}`} data-sahne-ozet-yer={g.yer.anahtar}>
                <circle cx={cx} cy={cy} r={r} style={{ strokeWidth: u(2 * buyuk) }} />
                {g.ogeler.length > 1 && (
                  <text x={cx} y={cy + r * 0.38} fontSize={r * 1.05} className="sh-sayi">
                    {g.ogeler.length}
                  </text>
                )}
                {etiket && (
                  <text x={etiket === "sol" ? cx - r - u(8) : cx + r + u(8)} y={cy + u(6 * buyuk)} fontSize={fs} className={`sh-ad${etiket === "sag" ? " sag" : ""}`} style={{ strokeWidth: u(5 * buyuk) }}>
                    {ad}
                  </text>
                )}
              </g>
            );
          })}
        {!ozet && ogeler.map((x, i) => {
          if (!x.yer) return null;
          const [cx, cy] = yansit(x.yer.konum);
          const simdi = !ozet && i === sira;
          const r = u((simdi ? 15 : 9) * buyuk);
          return (
            <g key={x.id} className={`sh-nokta ${x.karar}${simdi ? " simdi" : ""}`} onClick={() => sec(i)}>
              {simdi && <circle cx={cx} cy={cy} r={r} className="sh-nabiz" />}
              <circle cx={cx} cy={cy} r={r} style={{ strokeWidth: u(2 * buyuk) }} />
              <text x={cx} y={cy + r * 0.36} fontSize={r * 1.05}>
                {i + 1}
              </text>
              {simdi && (
                <text x={cx - r - u(8 * buyuk)} y={cy + u(6 * buyuk)} fontSize={u((simdi ? 26 : 15) * buyuk)} className="sh-ad" style={{ strokeWidth: u(5 * buyuk) }}>
                  {x.yer.ad.ar}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
