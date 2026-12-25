import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Ban, CircleCheck, Expand, ImageOff, Images, ListChecks, MonitorPlay, Newspaper, X } from "lucide-react";
import { Icerik } from "../../bilesenler/Parcalar";
import { kisiAdiDilde, tarihYaz, useDil } from "../../dil";
import { paketDurum, paketReddet, sahneSec } from "../../eylemler";
import { OLAY_TURLERI, olayDerecesi, olayGidisi, olayTuru, olayYeri, planBaslikOlaylari, sahneOgeleri, sahneSayaci, sahneYerleri, type Derece, type OlayTuru, type SahneOgesi, type Yer } from "../../harita";
import { kisiBul, useVeri, type Kisi, type NextDayPlan } from "../../veri";
import { gundemGorebilir, yapabilir } from "../../yetki";
import { olaylariKur, type Olay } from "../../gundem";
import { gorselAdresi } from "../../gorsel";
import { useGundemHaberleri } from "../Gundem";
import { arsivGorselleri, kayittakiOdak, odakBul, type ArsivGorseli, type Odak } from "../../sahneYeri";
import { HaberGorseli, TUR_SIMGE, TurSimgesi } from "./Harita";
import { ONAYAR, aralikKutusu, ucusSuresi, ucusYolu, ulkeYollari, yansit, type Kutu, type UlkeYolu } from "./cizim";
import type { HaritaOzellikleri, Pay } from "./SokakHaritasi";

/*
 * Toplantı sahnesi (belgeler/kurallar/harita.md › Toplantı sahnesi): Next Day
 * toplantısı haritada. Sahne TV'ye (tam ekran, koyu), kumanda telefona;
 * ikisi ve sunucunun toplantı ekranı aynı maddeyi gösterir, madde kayıtta
 * (`NextDayPlan.sahne`). Karar bugünkü eylemlerle (kabul, ret).
 */

const OZET = "ozet";
/* Gelişmenin yazılan yeri listede yoksa kayıttaki yer dosyanınkine düşer: şerit ve satırlar yazılanı göstersin, kartla aynı. */
const maddeYeri = (x: SahneOgesi) => (x.tur === "gelisme" && x.gelisme?.yer?.trim()) || (x.tur !== "baslik" ? x.yer?.ad.ar : undefined);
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

/* --- Dosyanın gündemdeki olayları (başlık kartı, haritada olay işaretleri, gelişmenin görseli) --- */

export interface DosyaOlayi {
  olay: Olay;
  yer?: Yer;
  tur: OlayTuru;
  derece: Derece;
}
const SAAT72 = 72 * 3_600_000;

/*
 * Gündemdeki son 72 saatin olayları, planın başlıklarına göre (harita.ts → planBaslikOlaylari). Gündemi göremeyen kişide boş (izin kuralı);
 * sahne yine başlık, gelişme ve öneri görselleriyle çalışır.
 */
function useDosyaOlaylari(ben: Kisi, plan: NextDayPlan): Map<string, DosyaOlayi[]> {
  const v = useVeri();
  const gorur = gundemGorebilir(v, ben);
  const { haberler } = useGundemHaberleri(gorur);
  return useMemo(() => {
    const m = new Map<string, DosyaOlayi[]>();
    if (!gorur) return m;
    const simdi = Date.now();
    const yakin = olaylariKur(haberler).filter((o) => Date.parse(o.son) >= simdi - SAAT72);
    for (const [pb, l] of planBaslikOlaylari(v, plan, yakin))
      m.set(
        pb,
        l.map((o) => {
          const y = olayYeri(o, v);
          return { olay: o, ...(y?.tur === "yer" && { yer: y.yer }), tur: olayTuru(o), derece: olayDerecesi(o) };
        }),
      );
    for (const l of m.values()) l.sort((a, b) => b.olay.son.localeCompare(a.olay.son));
    return m;
  }, [gorur, haberler, v, plan]);
}

/* --- Maddenin görseli: haritada, yerin üstünde --- */

interface SahneGorseli {
  adres: string;
  tur: "oneri" | "haber" | "arsiv";
  /** Haberin kaynağı ya da arşiv görselinin yılı, sahibi, lisansı. */
  kaynak?: string;
  sayfa?: string;
}

/*
 * Sıra: muhabirin öneriye eklediği, dosyanın aynı yerdeki olayının haber fotoğrafı (başlıkta ilk resimli olay),
 * yoksa arşiv. Hangisi olduğu görselin altında yazar: arşiv fotoğrafı bugünün olayı sanılmasın.
 */
const maddeGorselleri = (oge: SahneOgesi, v: ReturnType<typeof useVeri>, olaylar: DosyaOlayi[], arsiv: ArsivGorseli[]): SahneGorseli[] => {
  const g = oge.oneriId ? v.oneriler.find((o) => o.id === oge.oneriId)?.gorseller?.[0] : undefined;
  const oneri = g && gorselAdresi(g, 960);
  const yerde = oge.tur === "baslik" ? olaylar : olaylar.filter((x) => x.yer && oge.yer && x.yer.anahtar === oge.yer.anahtar);
  const haber = yerde.flatMap((x) => x.olay.haberler).filter((h) => h.gorsel);
  return [
    ...(oneri ? [{ adres: oneri, tur: "oneri" as const }] : []),
    ...haber.slice(0, 4).map((h) => ({ adres: h.gorsel!, tur: "haber" as const, kaynak: h.kaynak })),
    ...arsiv.map((a) => ({ adres: a.adres, tur: "arsiv" as const, sayfa: a.sayfa, kaynak: [a.yil, a.kisi, a.lisans, "Wikimedia Commons"].filter(Boolean).join(" · ") })),
    // Demoda önerinin görseli data adresi (gorsel.ts); dışarıdan gelen yalnız https.
  ].filter((x) => /^(https:\/\/|data:image\/(png|jpeg|webp);base64,)/.test(x.adres));
};

/** Gösterilen maddenin odağı ve arşiv görselleri; sıradakininki önceden aranır ki geçişte beklenmesin. */
function useOdak(ogeler: SahneOgesi[], sira: number) {
  const v = useVeri();
  const [odaklar, setOdaklar] = useState<Record<string, Odak | undefined>>({});
  const [arsiv, setArsiv] = useState<Record<string, ArsivGorseli[]>>({});
  const istenen = useRef(new Set<string>());
  useEffect(() => {
    for (const o of [ogeler[sira], ogeler[sira + 1]]) {
      const k = o && `${o.id}|${o.yer?.anahtar}|${o.baslik}`;
      if (!k || istenen.current.has(k)) continue;
      istenen.current.add(k);
      void odakBul(o, v).then(async (b) => {
        setOdaklar((x) => ({ ...x, [k]: b }));
        const l = await arsivGorselleri(b, o.baslik);
        setArsiv((x) => ({ ...x, [k]: l }));
        if (l[0]) new Image().src = l[0].adres;
      });
    }
  }, [ogeler, sira, v]);
  const o = ogeler[sira];
  const k = o && `${o.id}|${o.yer?.anahtar}|${o.baslik}`;
  const kayitta = useMemo(() => (o ? kayittakiOdak(o) : undefined), [o]);
  return { odak: k && k in odaklar ? odaklar[k] : kayitta, arsiv: (k && arsiv[k]) || BOS };
}
const BOS: ArsivGorseli[] = [];

/* Kişinin seçtiği arşiv görseli ya da gizlemesi: gösterim tercihi, kayıt değil; bu tarayıcıda durur. */
const SECIM = "trt-planlama-sahne-gorsel";
const secimOku = (): Record<string, string> => {
  try {
    return JSON.parse(localStorage.getItem(SECIM) ?? "{}");
  } catch {
    return {};
  }
};

function SahneFotografi({ oge, gorseller, ad, stil }: { oge: SahneOgesi; gorseller: SahneGorseli[]; ad?: string; stil: CSSProperties }) {
  const { t } = useDil();
  const [secim, setSecim] = useState(secimOku);
  const [bozuk, setBozuk] = useState<ReadonlySet<string>>(new Set());
  const [yuklenen, setYuklenen] = useState<string>();
  const sec = (x: string) =>
    setSecim((s) => {
      const y = { ...s, [oge.id]: x };
      try {
        localStorage.setItem(SECIM, JSON.stringify(y));
      } catch {
        /* depolama kapalı: seçim bu ekranda kalır */
      }
      return y;
    });
  const l = gorseller.filter((x) => !bozuk.has(x.adres));
  if (!l.length) return null;
  if (secim[oge.id] === "yok")
    return (
      <button className="sh-dugme sh-foto-ac" style={stil} onClick={() => sec("")} aria-label={t("shGorselGoster")} title={t("shGorselGoster")} data-sahne-foto-ac>
        <Images size={18} />
      </button>
    );
  const i = Math.max(0, l.findIndex((x) => x.adres === secim[oge.id]));
  const g = l[i];
  const etiket = g.tur === "oneri" ? t("shGorselOneri") : g.tur === "haber" ? t("shGorselHaber") : t("shGorselArsiv");
  return (
    <figure className={`sh-foto ${g.tur}${yuklenen === g.adres ? " geldi" : ""}`} style={stil} data-sahne-foto={g.tur}>
      <img src={g.adres} alt={ad ?? ""} referrerPolicy="no-referrer" onLoad={() => setYuklenen(g.adres)} onError={() => setBozuk((x) => new Set(x).add(g.adres))} data-hr-gorsel />
      <figcaption>
        <b>{etiket}</b>
        {g.kaynak && (g.sayfa ? <a href={g.sayfa} target="_blank" rel="noopener noreferrer">{g.kaynak}</a> : <span>{g.kaynak}</span>)}
      </figcaption>
      <div className="sh-foto-dugmeler">
        {l.length > 1 && (
          <button className="sh-dugme" onClick={() => sec(l[(i + 1) % l.length].adres)} aria-label={t("shGorselDegistir")} title={t("shGorselDegistir")} data-sahne-foto-degistir>
            <Images size={18} />
          </button>
        )}
        <button className="sh-dugme" onClick={() => sec("yok")} aria-label={t("shGorselGizle")} title={t("shGorselGizle")} data-sahne-foto-gizle>
          <ImageOff size={18} />
        </button>
      </div>
    </figure>
  );
}

/*
 * Ekranın bölünüşü (piksel): kart yazının yönüne göre sonda (Arapçada solda), harita kalan alanda. Şehre inince
 * nokta görselin altına düşer, görsel noktadan büyüyerek gelir. Telefonda kart altta.
 */
function useDuzen() {
  const [[W, H], setBoy] = useState<[number, number]>(() => [innerWidth, innerHeight]);
  const { dil } = useDil();
  useEffect(() => {
    const g = () => setBoy([innerWidth, innerHeight]);
    addEventListener("resize", g);
    return () => removeEventListener("resize", g);
  }, []);
  return useMemo(() => {
    const em = Math.max(14, Math.min(22, W * 0.0115));
    const dar = W <= 900;
    const ters = dil === "ar";
    const kart = dar ? 0 : Math.min(36 * em, W * 0.44) + 4.5 * em;
    const alt = dar ? H * 0.45 + 5.5 * em : 6 * em;
    const ust = (dar ? 8 : 6) * em;
    const g = dar ? Math.min(W * 0.6, (H - ust - alt - 5 * em) * 1.6) : Math.min(34 * em, (W - kart) * 0.72, (H - ust - alt - 9 * em) * 1.5);
    const gy = g * 0.6;
    const ny = ust + gy + (dar ? 2.6 : 4.2) * em;
    const nx = (ters && !dar ? kart : 0) + (W - kart) / 2;
    const yan = { sol: ters ? kart : 0, sag: ters ? 0 : kart };
    const pay: Pay = { ust, alt, ...yan };
    // Payların ortası noktanın yeri: (üst + H − alt) / 2 = ny.
    const tepe = 2 * ny - (H - alt);
    const odakPayi: Pay = tepe >= 0 ? { ust: tepe, alt, ...yan } : { ust: 0, alt: H - 2 * ny, ...yan };
    return { pay, odakPayi, foto: { left: nx - g / 2, top: ust, width: g, height: gy } as CSSProperties };
  }, [W, H, dil]);
}

/*
 * Sokak haritası (MapLibre, ~280 KB gzip) yalnız büyük sahnede ve sonradan iner; inmezse ya da ekran kartı
 * yetmezse eski çizim (SVG) aynı işi sokaksız görür.
 */
type SokakBileseni = ComponentType<HaritaOzellikleri & { pay: Pay; odakPayi: Pay; cokus: () => void }>;
function BuyukHarita(p: HaritaOzellikleri & { pay: Pay; odakPayi: Pay }) {
  const [Sokak, setSokak] = useState<SokakBileseni | "yok" | null>(null);
  useEffect(() => {
    import("./SokakHaritasi").then(
      (m) => setSokak(() => m.default),
      () => setSokak("yok"),
    );
  }, []);
  const cokus = useCallback(() => setSokak("yok"), []);
  if (!Sokak) return null;
  return Sokak === "yok" ? <SahneHaritasi {...p} /> : <Sokak {...p} cokus={cokus} />;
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
  const dosya = useDosyaOlaylari(ben, plan);
  const { odak, arsiv } = useOdak(s.ogeler, s.sira);
  const duzen = useDuzen();
  // Kart (okunacak metin) hemen gelir, harita yavaş uçar (kullanıcı); görsel kamera varınca, uçuşu örtmesin.
  const anahtar = s.ozet ? OZET : (s.oge?.id ?? "");
  const [varan, setVaran] = useState<string>();
  const vardi = varan === anahtar;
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
  const kod = maddeKodu(s.oge, t);
  const grupOlaylari = s.oge?.planBaslikId ? (dosya.get(s.oge.planBaslikId) ?? []) : [];
  const gorseller = s.oge ? maddeGorselleri(s.oge, v, grupOlaylari, arsiv) : [];
  const dosyaAdi = s.oge && s.oge.tur !== "baslik" ? s.ogeler.find((x) => x.tur === "baslik" && x.planBaslikId === s.oge!.planBaslikId)?.baslik : undefined;

  return (
    <div className="sh-sahne" data-sahne data-sahne-sira={s.ozet ? OZET : s.sira} data-sahne-vardi={vardi ? "1" : undefined}>
      <BuyukHarita ogeler={s.ogeler} sira={s.sira} ozet={s.ozet} olaylar={grupOlaylari} odak={odak} anahtar={anahtar} varis={setVaran} sec={(i) => s.git(i)} pay={duzen.pay} odakPayi={duzen.odakPayi} />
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
          <div className="sh-yan" key={s.oge.id}>
            <article className={`sh-kart ${s.oge.karar} tur-${s.oge.tur}`} data-sahne-kart={s.oge.id} data-sahne-tur={s.oge.tur}>
              <p className="sh-kod">
                <bdi>{kod}</bdi>
                <span>
                  {s.sira + 1} / {s.ogeler.length}
                </span>
              </p>
              {dosyaAdi && <p className="sh-dosya-adi">{t("shDosyaninIcinde").replace("{ad}", dosyaAdi)}</p>}
              <Icerik blok className="sh-baslik">
                {maddeYeri(s.oge) && <b>{maddeYeri(s.oge)} / </b>}
                {s.oge.baslik}
              </Icerik>
              {s.oge.tur === "baslik" ? (
                <DosyaGovdesi oge={s.oge} ogeler={s.ogeler} />
              ) : (
                <dl>
                  {(s.oge.tur !== "gelisme" || muhabir) && (
                    <>
                      <dt>{t("shMuhabir")}</dt>
                      <dd>
                        <Icerik>{muhabir ? `${kisiAdiDilde(muhabir.ad, "ar")}${s.oge.paket?.yapimTbc ? " TBC" : ""}` : s.oge.paket?.muhabirTbc || s.oge.paket?.yapimTbc ? "TBC" : "—"}</Icerik>
                      </dd>
                    </>
                  )}
                  {s.oge.tur === "gelisme" && (s.oge.gelisme?.muhabirler?.length ?? 0) > 0 && (
                    <>
                      <dt>{t("shSahada")}</dt>
                      <dd>
                        <Icerik>
                          {s.oge.gelisme!.muhabirler!.map((m) => kisiBul(v, typeof m === "string" ? m : m.kisiId)).filter(Boolean).map((k) => kisiAdiDilde(k!.ad, "ar")).join("، ")}
                        </Icerik>
                      </dd>
                    </>
                  )}
                  {s.oge.karar !== "yok" && (
                    <>
                      <dt>{t("shDurum")}</dt>
                      <dd className={`sh-karar ${s.oge.karar}`}>{t(`shKarar_${s.oge.karar}`)}</dd>
                    </>
                  )}
                  {(s.oge.paket?.teslim || s.oge.saat) && (
                    <>
                      <dt>{t(s.oge.tur === "paket" ? "shTeslim" : "shSaat")}</dt>
                      <dd className="sh-mono">{s.oge.tur === "paket" ? gmt(s.oge.paket?.teslim) : s.oge.saat} GMT</dd>
                    </>
                  )}
                </dl>
              )}
            </article>
            <GundemPaneli oge={s.oge} olaylar={grupOlaylari} />
          </div>
        )
      )}
      {s.oge && vardi && s.oge.tur !== "baslik" && <SahneFotografi key={`f:${s.oge.id}`} oge={s.oge} gorseller={gorseller} ad={odak?.ad} stil={duzen.foto} />}
      <nav className="sh-serit" aria-label={t("shSahne")}>
        <span className="sh-mono sh-serit-sira">
          {s.ozet ? t("shOzet") : `${String(s.sira + 1).padStart(2, "0")}/${s.ogeler.length}`}
        </span>
        <ol>
          {s.ogeler.map((x, i) => (
            <li key={x.id}>
              <button className={`${i === s.sira ? "simdi " : ""}${x.karar} tur-${x.tur}`} onClick={() => s.git(i)} data-sahne-madde={i} data-sahne-madde-tur={x.tur} data-sahne-grup={x.planBaslikId ?? ""}>
                <span className="sh-mono">{String(i + 1).padStart(2, "0")}</span>
                <Icerik>{x.tur === "baslik" ? x.baslik : (maddeYeri(x) ?? "—")}</Icerik>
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
                {maddeYeri(x) && <b>{maddeYeri(x)} / </b>}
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

/* Maddenin kodu kurumun diliyle: PKG PROPOSAL, PKG, LIVE; başlık ve gelişme arayüz dilinde. */
const maddeKodu = (oge: SahneOgesi | undefined, t: ReturnType<typeof useDil>["t"]) =>
  !oge ? "" : oge.tur === "baslik" ? t("shDosya") : oge.tur === "gelisme" ? t("shGelismeKod") : oge.tur === "canli" ? "LIVE" : oge.karar === "bekliyor" ? "PKG PROPOSAL" : "PKG";

/* Başlık (dosya) kartının gövdesi: yalnız planın kendisi (dosyanın sayıları, sahadaki muhabirleri). */
function DosyaGovdesi({ oge, ogeler }: { oge: SahneOgesi; ogeler: SahneOgesi[] }) {
  const { t } = useDil();
  const v = useVeri();
  const grup = ogeler.filter((x) => x.planBaslikId === oge.planBaslikId);
  const say = (tur: SahneOgesi["tur"]) => grup.filter((x) => x.tur === tur).length;
  const muhabirler = (oge.muhabirler ?? []).map((id) => kisiBul(v, id)).filter(Boolean);
  return (
    <div className="sh-dosya" data-sahne-dosya>
      <p className="sh-dosya-sayi">
        {t("shDosyaSayilari").replace("{g}", String(say("gelisme"))).replace("{p}", String(say("paket"))).replace("{c}", String(say("canli")))}
      </p>
      {muhabirler.length > 0 && (
        <p className="sh-dosya-muhabir">
          <span>{t("shSahada")}</span>
          <Icerik>{muhabirler.map((k) => kisiAdiDilde(k!.ad, "ar")).join("، ")}</Icerik>
        </p>
      )}
    </div>
  );
}

/*
 * Dışarıdan gelen haberler, plan kartından ayrı ve ayrı renkte (kullanıcı: dışarıdan haberlerle plan metni
 * birbirine karışmasın). Başlıkta dosyanın bütün olayları: türleri, zaman şeridi, haber yoğunluğu; öbür
 * maddelerde yalnız aynı yerdeki olaylar. Her haberde kaynağı ve saati.
 */
function GundemPaneli({ oge, olaylar }: { oge: SahneOgesi; olaylar: DosyaOlayi[] }) {
  const { t, dil } = useDil();
  const dosya = oge.tur === "baslik";
  const l = dosya ? olaylar : olaylar.filter((o) => o.yer && oge.yer && o.yer.anahtar === oge.yer.anahtar);
  if (!l.length) return null;
  const simdi = Date.now();
  const gidis = l.reduce((a, o) => olayGidisi(o.olay, simdi).map((n, i) => n + a[i]), Array<number>(12).fill(0));
  const enCok = Math.max(1, ...gidis);
  const son = gidis.slice(-2).reduce((a, b) => a + b, 0);
  const once = gidis.slice(-4, -2).reduce((a, b) => a + b, 0);
  const resimli = l.flatMap((o) => o.olay.haberler).find((h) => h.gorsel)?.gorsel;
  const turler = OLAY_TURLERI.map((x) => [x, l.filter((o) => o.tur === x).length] as const).filter(([, n]) => n);
  return (
    <aside className="sh-gundem" data-sahne-gundem>
      <h2>
        <Newspaper size={18} aria-hidden /> {t("shGundemden")}
      </h2>
      {dosya && (
        <>
          {/* Başlıkta harita bütün noktaları gösteriyor, görselin bağlanacağı tek yer yok: haberin fotoğrafı haberin panelinde. */}
          {resimli && <HaberGorseli adres={resimli} sinif="sh-haber-foto" />}
          <div className="sh-turler" data-sahne-turler>
            {turler.map(([x, n]) => (
              <span key={x}>
                <TurSimgesi tur={x} size={15} /> {t(`hrTur_${x}`)} <em>{n}</em>
              </span>
            ))}
          </div>
          {/* Zaman şeridi: 72 saat önce → şimdi; her olay son haberinin anında, türünün simgesiyle. */}
          <div className="sh-zaman" data-sahne-zaman aria-hidden>
            {l.map((o) => {
              const x = Math.max(0, Math.min(1, 1 - (simdi - Date.parse(o.olay.son)) / SAAT72));
              return (
                <i key={o.olay.id} className={`sh-zaman-nokta ${o.derece}`} style={{ insetInlineStart: `calc(${(x * 100).toFixed(1)}% - 9px)` }}>
                  <TurSimgesi tur={o.tur} size={11} />
                </i>
              );
            })}
          </div>
        </>
      )}
      <ul className="sh-son-olaylar" data-sahne-yerde={dosya ? undefined : ""}>
        {l.slice(0, 3).map((o) => (
          <li key={o.olay.id}>
            <TurSimgesi tur={o.tur} size={14} />
            <div>
              <Icerik blok>{o.olay.baslik}</Icerik>
              <p className="sh-haber-alt">
                <bdi>{o.olay.haberler[0]?.kaynak ?? o.olay.kaynaklar[0]}</bdi>
                {o.olay.kaynaklar.length > 1 && <span> +{o.olay.kaynaklar.length - 1}</span>}
                <span className="sh-mono"> · {saatYazKisa(o.olay.son, dil)} GMT</span>
              </p>
            </div>
          </li>
        ))}
      </ul>
      {dosya && (
        <>
          <h3>{t("shNabiz")}</h3>
          <div className="sh-nabiz-cubuk" data-sahne-nabiz aria-hidden>
            {gidis.map((n, i) => (
              <i key={i} style={{ height: `${Math.max(6, (n / enCok) * 100)}%` }} className={i >= gidis.length - 2 && n ? "son" : ""} />
            ))}
          </div>
          {son !== once && <p className="sh-nabiz-yorum">{t(son > once ? "hrYukseliyor" : "hrSakinlesiyor")}</p>}
        </>
      )}
    </aside>
  );
}

/* Bugünkü saat, daha eskisi gün ve saat (son 72 saat). */
const saatYazKisa = (z: string, dil: Parameters<typeof tarihYaz>[1]) =>
  Date.now() - Date.parse(z) < 20 * 3_600_000 ? gmt(z) : `${tarihYaz(z.slice(0, 10), dil, "kisa")} ${gmt(z)}`;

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
        <SahneHaritasi ogeler={s.ogeler} sira={s.sira} ozet={s.ozet} olaylar={[]} kucuk sec={(i) => s.git(i)} />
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
              <span className={`sh-karar ${s.oge.karar}`}>
                {s.oge.karar !== "yok" ? t(`shKarar_${s.oge.karar}`) : `${maddeKodu(s.oge, t)}${s.oge.saat ? ` · ${s.oge.saat} GMT` : ""}`}
              </span>
            </p>
            <Icerik blok className="sh-k-baslik">
              {maddeYeri(s.oge) && <b>{maddeYeri(s.oge)} / </b>}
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
            <CircleCheck size={18} /> {t(s.oge.paket?.yapimTbc ? "tbcKesinlesti" : "kabulEt")}
          </button>
          <button className="dugme dugme-kotu" onClick={s.ret} data-kumanda-karar="ret">
            <Ban size={18} /> {t("reddet")}
          </button>
        </div>
      )}
      {sonraki && (
        <p className="sh-k-siradaki">
          {t("shSiradaki")}: <Icerik>{maddeYeri(sonraki) ? `${maddeYeri(sonraki)} / ` : ""}{sonraki.baslik}</Icerik>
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

function SahneHaritasi({ ogeler: maddeler, sira, ozet, olaylar, kucuk = false, sec, odak, anahtar = "", varis }: Pick<HaritaOzellikleri, "ogeler" | "sira" | "ozet" | "olaylar" | "sec"> & Partial<HaritaOzellikleri> & { kucuk?: boolean }) {
  // Aramayla bulunan şehir (kayıtta konumu yok) bu çizimde de kendi yerinde.
  const ogeler = useMemo(() => (odak && odak.duzey !== "ulke" ? maddeler.map((x, i) => (i === sira && x.yer && x.tur !== "baslik" ? { ...x, yer: { ...x.yer, konum: odak.konum, yaklasik: undefined } } : x)) : maddeler), [maddeler, sira, odak]);
  const ters = !kucuk && document.documentElement.dir === "rtl";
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
    const yerli = ogeler.filter((x) => x.yer && x.tur !== "baslik" && x.tur !== "gelisme");
    const oge = ogeler[sira];
    // Başlık (dosya) kartında: dosyanın bütün noktaları (gelişme, PKG, canlı, olaylar) görünsün.
    if (!ozet && oge?.tur === "baslik") {
      const noktalar = [...ogeler.filter((x) => x.planBaslikId === oge.planBaslikId && x.yer && !x.yer.yaklasik).map((x) => x.yer!.konum), ...olaylar.filter((o) => o.yer).map((o) => o.yer!.konum)];
      const ayri = new Set(noktalar.map((k) => k.join(","))).size;
      if (ayri >= 2) {
        const lon = noktalar.map((k) => k[0]);
        const lat = noktalar.map((k) => k[1]);
        const k = aralikKutusu(Math.min(...lon) - 0.8, Math.min(...lat) - 0.8, Math.max(...lon) + 0.8, Math.max(...lat) + 0.8);
        const w = Math.max(46, kucuk ? Math.max(k[2], k[3] / oran) * 1.2 : Math.max(k[2] * 2.1, (k[3] * 1.3) / oran));
        const cx = k[0] + k[2] / 2 + (kucuk ? 0 : w * (ters ? -0.18 : 0.18));
        return [cx - w / 2, k[1] + k[3] / 2 - (w * oran) / 2, w, w * oran];
      }
    }
    if (!ozet && oge?.yer) {
      const [x, y] = yansit(oge.yer.konum);
      const [lo, la] = oge.yer.konum;
      const w = lo > 33.5 && lo < 37.5 && la > 30.5 && la < 34.7 ? 46 : 150;
      // Kart sağda: odak noktası haritanın sol üçte birine (telefonda ortaya).
      const kay = kucuk ? 0 : w * (ters ? -0.18 : 0.18);
      return [x - w / 2 + kay, y - (w * oran) / 2, w, w * oran];
    }
    if (!yerli.length) return ONAYAR.bolge;
    const lon = yerli.map((x) => x.yer!.konum[0]);
    const lat = yerli.map((x) => x.yer!.konum[1]);
    const k = aralikKutusu(Math.min(...lon) - 3, Math.min(...lat) - 3, Math.max(...lon) + 3, Math.max(...lat) + 3);
    // Özette kart sağda: noktalar ekranın sol yarısına sığsın (telefonda bütün haritaya).
    const pay = kucuk ? 1 : 0.5;
    const w = Math.max(k[2] / pay, k[3] / oran);
    return [k[0] - (kucuk ? (w - k[2]) / 2 : ters ? w * 0.96 - k[2] : w * 0.04), k[1] + k[3] / 2 - (w * oran) / 2, w, w * oran];
  }, [ogeler, olaylar, sira, ozet, boy, kucuk, ters]);
  const varisRef = useRef(varis);
  varisRef.current = varis;
  const hedefAnahtari = hedef.join();

  useEffect(() => {
    cancelAnimationFrame(anim.current);
    const bas = kutuRef.current;
    const t0 = performance.now();
    const uzak = Math.hypot(hedef[0] + hedef[2] / 2 - bas[0] - bas[2] / 2, hedef[1] + hedef[3] / 2 - bas[1] - bas[3] / 2);
    const ayni = uzak < 0.5 && Math.abs(hedef[2] - bas[2]) < 0.5;
    // Çizimde bir birim ekvatorda ~25 km.
    const sure = ayni ? 0 : matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : ucusSuresi(uzak * 25, Math.log2(hedef[2] / bas[2]));
    const yol = ucusYolu(bas, hedef);
    const ad = (an: number) => {
      const x = sure ? Math.min(1, Math.max(0, (an - t0) / sure)) : 1;
      setKutu(yol(x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2));
      if (x < 1) anim.current = requestAnimationFrame(ad);
    };
    anim.current = requestAnimationFrame(ad);
    const z = setTimeout(() => varisRef.current?.(anahtar), sure);
    return () => {
      cancelAnimationFrame(anim.current);
      clearTimeout(z);
    };
  }, [hedefAnahtari, anahtar]);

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
        {/* Dosyanın gündemdeki olayları: türünün simgesi, rengi derecesi (Dünya masasıyla aynı dil). */}
        {!ozet &&
          olaylar.map((o) => {
            if (!o.yer) return null;
            const [cx, cy] = yansit(o.yer.konum);
            const r = u(10 * buyuk);
            const S = TUR_SIMGE[o.tur];
            const w = r * 1.25;
            return (
              <g key={o.olay.id} className={`sh-olay ${o.derece}`} data-sahne-olay={o.tur}>
                <circle cx={cx} cy={cy} r={r} style={{ strokeWidth: u(1.6 * buyuk) }} />
                <S x={cx - w / 2} y={cy - w / 2} width={w} height={w} strokeWidth={2.4} className="sh-olay-simge" aria-hidden />
              </g>
            );
          })}
        {!ozet &&
          ogeler.map((x, i) => {
            if (!x.yer || x.tur === "baslik") return null;
            const oge = ogeler[sira];
            const simdi = i === sira;
            // Gelişme noktası yalnız kendi dosyası gösterilirken (sahne kalabalıklaşmasın).
            if (x.tur === "gelisme" && !simdi && x.planBaslikId !== oge?.planBaslikId) return null;
            const [cx, cy] = yansit(x.yer.konum);
            const gelisme = x.tur === "gelisme";
            const r = u((simdi ? 15 : gelisme ? 6 : 9) * buyuk);
            return (
              <g key={x.id} className={`sh-nokta ${x.karar}${simdi ? " simdi" : ""}${gelisme ? " gelisme" : ""}`} onClick={() => sec(i)} data-sahne-nokta={x.tur}>
                {simdi && <circle cx={cx} cy={cy} r={r} className="sh-nabiz" />}
                <circle cx={cx} cy={cy} r={r} style={{ strokeWidth: u(2 * buyuk) }} />
                {(!gelisme || simdi) && (
                  <text x={cx} y={cy + r * 0.36} fontSize={r * 1.05}>
                    {i + 1}
                  </text>
                )}
                {simdi && (
                  <text x={cx - r - u(8 * buyuk)} y={cy + u(6 * buyuk)} fontSize={u(26 * buyuk)} className="sh-ad" style={{ strokeWidth: u(5 * buyuk) }}>
                    {x.yer.ad.ar}
                  </text>
                )}
              </g>
            );
          })}
        {/* Başlık kartında dosyanın yeri halkayla ve adıyla. */}
        {!ozet &&
          ogeler[sira]?.tur === "baslik" &&
          ogeler[sira].yer &&
          (() => {
            const y = ogeler[sira].yer!;
            const [cx, cy] = yansit(y.konum);
            const r = u(22 * buyuk);
            return (
              <g className="sh-dosya-yeri" data-sahne-dosya-yeri={y.anahtar}>
                <circle cx={cx} cy={cy} r={r} style={{ strokeWidth: u(2 * buyuk), strokeDasharray: `${u(5 * buyuk)} ${u(4 * buyuk)}` }} />
                <text x={cx - r - u(8 * buyuk)} y={cy + u(8 * buyuk)} fontSize={u(26 * buyuk)} className="sh-ad" style={{ strokeWidth: u(5 * buyuk) }}>
                  {y.ad.ar}
                </text>
              </g>
            );
          })()}
      </svg>
    </div>
  );
}
