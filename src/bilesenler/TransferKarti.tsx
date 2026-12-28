import { DriveCercevesi } from "./DriveCercevesi";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Cloud, Download, ExternalLink, File, Folder, Loader2, Play, X } from "lucide-react";
import { tarihYaz, useDil } from "../dil";
import { aktarimBaglantisiGetir, aktarimBilgisiGetir, aktarimOnizlenebilir, type AktarimBilgisi, type AktarimDosyasi } from "../aktarimKapi";
import { mxfSeridi, type SeritAsamasi, type SeritKaresi } from "../mxfSerit";
import { BINDIRME, mxfKendiliginden, mxfOynatilir, mxfVekili } from "../mxfVekil";
import { useBen } from "../oturum";
import { SERVIS_ADI, medyaTuru, metindekiTransferler, suresiDolmusOlabilir, type KaynakliTransfer, type Transfer } from "../transfer";
import { kisitliKisi } from "../yetki";

/*
 * Aktarım bağlantısının kartı (transfer.ts): servis, dosya adı, varsa küçük
 * resim ve "Önizle". Önizleme servisin kendi adresinden açılır, dosya kayda
 * girmez. Küçük resim yalnız herkese açık dosyada gelir; gelmezse (oturum
 * isteyen Drive dosyası) sessizce gizlenir. Video ve çerçeve yalnız basınca
 * yüklenir: liste açılınca muhabirin dosyaları indirilmesin.
 */
export function TransferKarti({ t: tr, zaman, hemen = false }: { t: Transfer; zaman?: string; /** Önizleme açık başlasın (Videolar sayfasının penceresi: basış zaten yapıldı). */ hemen?: boolean }) {
  const { t } = useDil();
  const [acik, setAcik] = useState(hemen);
  const [resimYok, setResimYok] = useState(false);
  const eski = suresiDolmusOlabilir(tr, zaman);
  const ben = useBen();
  // WeTransfer kapı üzerinden (aktarimKapi.ts); dış muhabir gönderen taraf, önizlemesi yok.
  const weTransfer = tr.servis === "wetransfer" && aktarimOnizlenebilir() && !!ben && !kisitliKisi(ben);
  const onizlenir = !!(tr.cerceve || tr.dogrudan);
  const ad = tr.ad || t(tr.klasor ? "tfKlasor" : "tfDosyalar");
  return (
    <div className={`transfer-kart${eski ? " eski" : ""}`} data-transfer={tr.servis}>
      {tr.kucukResim && !resimYok && !acik && (
        <button type="button" className="transfer-resim" onClick={() => onizlenir && setAcik(true)} disabled={!onizlenir} aria-label={t("tfOnizle")}>
          <img src={tr.kucukResim} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setResimYok(true)} />
          {tr.medya !== "gorsel" && onizlenir && <Play size={28} className="transfer-oynat" aria-hidden="true" />}
        </button>
      )}
      {acik && weTransfer && <WeTransferDosyalari url={tr.url} />}
      {acik && onizlenir && (
        <div className="transfer-onizleme" data-transfer-onizleme>
          {tr.cerceve && tr.servis === "drive" && !tr.klasor ? (
            <DriveCercevesi src={tr.cerceve} baslik={ad} />
          ) : tr.cerceve ? (
            <iframe src={tr.cerceve} title={ad} allow="autoplay; fullscreen" allowFullScreen referrerPolicy="no-referrer" />
          ) : tr.medya === "ses" ? (
            <audio src={tr.dogrudan} controls autoPlay />
          ) : (
            <video src={tr.dogrudan} controls autoPlay playsInline />
          )}
        </div>
      )}
      <div className="transfer-satir">
        <span className="transfer-ikon" data-servis={tr.servis} aria-hidden="true">
          {tr.klasor ? <Folder size={18} /> : <Cloud size={18} />}
        </span>
        <span className="transfer-ad">
          <bdi>{ad}</bdi>
          <small>
            {SERVIS_ADI[tr.servis]}
            {eski && <> · {t("tfSuresiDoldu")}</>}
          </small>
        </span>
        {weTransfer && (
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => setAcik(!acik)} aria-expanded={acik} data-transfer-onizle>
            {acik ? <X size={14} /> : <Play size={14} />} {t(acik ? "kapat" : "tfOnizle")}
          </button>
        )}
        {onizlenir && (
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => setAcik(!acik)} aria-expanded={acik} data-transfer-onizle>
            {acik ? <X size={14} /> : <Play size={14} />} {t(acik ? "kapat" : "tfOnizle")}
          </button>
        )}
        <a className="dugme dugme-kucuk" href={tr.url} target="_blank" rel="noopener noreferrer" data-transfer-ac>
          <ExternalLink size={14} /> {t("tfAc")}
        </a>
      </div>
    </div>
  );
}

/* "1,2 GB" gibi; WeTransfer'in verdiği bayt. */
export const boyutYaz = (b?: number) => (b === undefined ? "" : b >= 1e9 ? `${(b / 1e9).toFixed(1)} GB` : b >= 1e6 ? `${Math.round(b / 1e6)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);

/*
 * WeTransfer aktarımının dosyaları (kullanıcı: WeTransfer'le gelen videoların da önizlemesi): liste
 * yalnız "Önizle"ye basınca alınır; oynatılabilir dosyada geçici adres basınca alınır ve video
 * doğrudan WeTransfer'den oynar (kayda, depoya girmez). Tek oynatılabilir dosya hemen açılır.
 * Tarayıcının oynatamadığı biçimde (ham MOV, MXF…) uyarı; "Aç" her zaman yerinde.
 */
/*
 * Tarayıcının hiç açamadığı yayın/kamera biçimleri (MXF, AVCHD, RAW…): "Önizle" yerine doğrudan "İndir"
 * (kullanıcı: MXF'te önce deneyip sonra uyarı veriyordu). WeTransfer de bunları önizlemiyor (previewable: false).
 */
export const HAM_VIDEO = /\.(mxf|mts|m2ts|r3d|braw|ari|dpx|avi|mkv)$/i;
/* MXF kareleriyle önizlenir (mxfSerit.ts): bilgi kısmı ve videonun birkaç yerinden parça, çözücü tarayıcıda. */
export const KARELI = /\.mxf$/i;
/* Tarayıcının kendi oynatıcısında açılan aktarım dosyası (video, ses, görsel; ham biçim değil). */
export const aktarimDosyasiOynar = (d: AktarimDosyasi) => ["video", "ses", "gorsel"].includes(medyaTuru(d.ad)) && !HAM_VIDEO.test(d.ad);

/*
 * Aktarımda birden çok video varsa haber paketinin dosyası (kullanıcı: bağlantıda birden fazla video var,
 * seçilemiyor; "تقرير" gibi aramalarla haber paketi hangisiyse o ana sayfaya gelsin, geçmişler için de): adı
 * paketi söyleyen (تقرير, report, PKG, final, نهائي…) önde, ham görüntüyü söyleyen (rushes, خام, لقطات,
 * مقابلة…) geride. Yalnız video dosyaları; tek video ya da adı bir şey söylemiyorsa null (eski davranış:
 * oynayan ilk dosya). Ekranda seçildiği için kayda yazılmaz, geçmiş paketlerde de geçerli.
 */
const PAKET_ADI = /تقرير|تقارير|تقریر|report|rapor|\bpkg\b|package|final|نهائي|نهائى|montaj|مونتاج|master/i;
const HAM_ADI = /rush|raw|\bham\b|خام|لقطات|مقابل|interview|\bsot\b|b-?roll|stand ?up|ستاند/i;
export const paketDosyasi = (dosyalar: AktarimDosyasi[]): AktarimDosyasi | null => {
  const videolar = dosyalar.filter((d) => medyaTuru(d.ad) === "video");
  if (videolar.length < 2) return null;
  const puan = (d: AktarimDosyasi) => (PAKET_ADI.test(d.ad) ? 2 : 0) - (HAM_ADI.test(d.ad) ? 1 : 0);
  const sirali = videolar.map((d) => ({ d, p: puan(d) })).sort((a, b) => b.p - a.p);
  if (sirali[0].p <= 0 || sirali[0].p === sirali[1].p) return null;
  return sirali[0].d;
};
const sureYazi = (sn: number) => `${Math.floor(sn / 60)}:${String(sn % 60).padStart(2, "0")}`;

export function MxfSeridi({ url, d }: { url: string; d: AktarimDosyasi }) {
  // Wi-Fi ya da bilgisayarda kendiliğinden (kullanıcı: ayrı ayrı şeylere basmak zorunda kalmayalım); mobil veride düğmeyle.
  const [oynat, setOynat] = useState(() => mxfOynatilir() && !!d.boyut && mxfKendiliginden());
  if (oynat) return <MxfOynatici url={url} d={d} />;
  return <MxfKareleri url={url} d={d} oynat={mxfOynatilir() && !!d.boyut ? () => setOynat(true) : undefined} />;
}

/*
 * MXF'in oynayan önizlemesi (mxfVekil.ts): basınca dosya parça parça iner, tarayıcıda küçük videoya çevrilir,
 * ilk parça hazır olunca oynamaya başlar, arkası oynarken gelir. Kapanınca (sayfadan çıkınca) indirme durur.
 */
export function useMxfVideo(url: string, d: AktarimDosyasi, basla = true) {
  const video = useRef<HTMLVideoElement>(null);
  const [yuzde, setYuzde] = useState(0);
  const [durum, setDurum] = useState<"hazirlaniyor" | "oynuyor" | "hata">("hazirlaniyor");
  useEffect(() => {
    const v = video.current;
    if (!v || !basla) return;
    const dur = new AbortController();
    const ms = new MediaSource();
    const adres = URL.createObjectURL(ms);
    v.src = adres;
    let sb: SourceBuffer | null = null;
    let sonUc = 0;
    let tur = "";
    const acildi = new Promise<void>((r) => ms.addEventListener("sourceopen", () => r(), { once: true }));
    const bekle = () => new Promise<void>((r, j) => {
      const b = sb!;
      const tamam = () => (b.removeEventListener("error", hata), r());
      const hata = () => (b.removeEventListener("updateend", tamam), j(new Error("ekleme")));
      b.addEventListener("updateend", tamam, { once: true });
      b.addEventListener("error", hata, { once: true });
    });
    void mxfVekili(url, d.id, d.boyut ?? 0, {
      sinyal: dur.signal,
      ilerleme: (inen) => !dur.signal.aborted && setYuzde(Math.min(100, Math.floor((inen / (d.boyut || 1)) * 100))),
      bicim: (m) => void (tur = m),
      parca: async (veri) => {
        if (dur.signal.aborted) return;
        await acildi;
        // Tür ilk parçadan önce belli olur (sesli mi, H.264 mü); MediaSource açılınca bir kez.
        if (!sb) {
          sb = ms.addSourceBuffer(tur);
          sb.mode = "segments";
        }
        // Öncekinin sonuna iki kare bindirerek: kesimde düşen kare yüzünden boşluk kalıp oynatma takılmasın.
        sb.timestampOffset = Math.max(0, sonUc - BINDIRME);
        const b = bekle();
        sb.appendBuffer(veri.slice().buffer);
        await b;
        sonUc = sb.buffered.length ? sb.buffered.end(sb.buffered.length - 1) : sonUc;
        if (v.paused && v.currentTime === 0) {
          setDurum("oynuyor");
          void v.play().catch(() => {});
        }
      },
    })
      .then(() => {
        if (!dur.signal.aborted && ms.readyState === "open" && sb && !sb.updating) ms.endOfStream();
      })
      .catch(() => !dur.signal.aborted && setDurum("hata"));
    return () => {
      dur.abort();
      v.removeAttribute("src");
      v.load();
      URL.revokeObjectURL(adres);
    };
  }, [url, d.id, d.boyut, basla]);
  return { video, durum, yuzde };
}

/*
 * Video çerçevesinde MXF (kullanıcı: öbür videolar gibi düzgün görünsün): çerçeveyi dolduran oynatıcı; hazırlanırken
 * kapak ve "Hazırlanıyor %n" (öbür videolardaki gibi), oynarken üstte ince indirme çubuğu; "İndir" köşede küçük.
 * Wi-Fi ya da bilgisayarda kendiliğinden; mobil veride kapakta "Videoyu oynat · <boyut> indirilir".
 */
export function MxfCerceve({ url, d, kapak, indir, oynadi }: { url: string; d: AktarimDosyasi; kapak: ReactNode; indir: () => void; oynadi?: () => void }) {
  const { t } = useDil();
  const olur = mxfOynatilir() && !!d.boyut;
  const [basla, setBasla] = useState(() => olur && mxfKendiliginden());
  const { video, durum, yuzde } = useMxfVideo(url, d, basla);
  useEffect(() => {
    if (durum === "oynuyor") oynadi?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [durum]);
  const oynuyor = basla && durum === "oynuyor";
  return (
    <div className="mxf-cerceve" data-mxf-oynatici={basla ? durum : "bekliyor"}>
      <video ref={video} controls playsInline className={oynuyor ? undefined : "gizli"} data-mxf-video />
      {!oynuyor && <div className="mxf-cerceve-kapak">{kapak}</div>}
      {!basla &&
        (olur ? (
          <button type="button" className="vt-hazirlaniyor mxf-cerceve-dugme" onClick={() => setBasla(true)} data-mxf-oynat>
            <Play size={16} /> {t("tfMxfOynat")} <small>· {t("tfMxfInecek", { b: boyutYaz(d.boyut) })}</small>
          </button>
        ) : (
          <span className="vt-hazirlaniyor">{t("tfHamVideo", { u: "MXF" })}</span>
        ))}
      {basla && durum === "hazirlaniyor" && (
        <span className="vt-hazirlaniyor" data-mxf-yuzde={yuzde}>
          <Loader2 size={16} className="donen" /> {t("tfMxfHazirlaniyor", { n: yuzde })}
        </span>
      )}
      {basla && durum === "hata" && (
        <span className="vt-hazirlaniyor" data-transfer-durum="mxf-video">
          {t("tfMxfHata")}
        </span>
      )}
      {oynuyor && yuzde < 100 && <span className="mxf-cerceve-cubuk" style={{ inlineSize: `${yuzde}%` }} title={t("tfMxfHazirlaniyor", { n: yuzde })} data-mxf-yuzde={yuzde} />}
      <button type="button" className="mxf-cerceve-indir" title={`${t("tfIndir")} · ${boyutYaz(d.boyut)}`} aria-label={`${t("tfIndir")} · ${boyutYaz(d.boyut)}`} onClick={indir} data-vt-indir>
        <Download size={16} />
      </button>
    </div>
  );
}

function MxfOynatici({ url, d }: { url: string; d: AktarimDosyasi }) {
  const { t } = useDil();
  const { video, durum, yuzde } = useMxfVideo(url, d);
  return (
    <div className="mxf-oynatici" data-mxf-oynatici={durum}>
      <video ref={video} controls playsInline className={durum === "oynuyor" ? undefined : "gizli"} data-mxf-video />
      {durum === "hazirlaniyor" && (
        <p className="transfer-durum" data-mxf-yuzde={yuzde}>
          <Loader2 size={14} className="donen" /> {t("tfMxfHazirlaniyor", { n: yuzde })}
        </p>
      )}
      {durum === "oynuyor" && yuzde < 100 && (
        <small className="sonuk-yazi" data-mxf-yuzde={yuzde}>
          {t("tfMxfHazirlaniyor", { n: yuzde })}
        </small>
      )}
      {durum === "hata" && (
        <p className="transfer-durum" data-transfer-durum="mxf-video">
          {t("tfMxfHata")}
        </p>
      )}
    </div>
  );
}

function MxfKareleri({ url, d, oynat }: { url: string; d: AktarimDosyasi; oynat?: () => void }) {
  const { t } = useDil();
  const [asama, setAsama] = useState<SeritAsamasi | null>({ tur: "cozucu" });
  const [kareler, setKareler] = useState<SeritKaresi[] | "hata" | null>(null);
  const [buyuk, setBuyuk] = useState<string | null>(null);
  useEffect(() => {
    let iptal = false;
    void mxfSeridi(url, d.id, d.boyut ?? 0, (a) => !iptal && setAsama(a))
      .then((l) => !iptal && (setKareler(l.length ? l : "hata"), setAsama(null)))
      .catch(() => !iptal && (setKareler("hata"), setAsama(null)));
    return () => {
      iptal = true;
    };
  }, [url, d.id, d.boyut]);
  // Oynatma düğmesi şeridin üstünde, kareler beklenmeden (kullanıcı: MXF'i önizlemede görebilmek).
  const dugme = oynat && (
    <button type="button" className="dugme dugme-kucuk mxf-oynat" onClick={oynat} data-mxf-oynat>
      <Play size={14} /> {t("tfMxfOynat")} <small>· {t("tfMxfInecek", { b: boyutYaz(d.boyut) })}</small>
    </button>
  );
  if (asama)
    return (
      <>
        {dugme}
        <p className="transfer-durum" data-mxf-serit-durum={asama.tur}>
          <Loader2 size={14} className="donen" /> {asama.tur === "cozucu" ? t("tfSeritCozucu") : t("tfSeritKare", { n: asama.n, m: asama.m })}
        </p>
      </>
    );
  if (kareler === "hata" || !kareler)
    return (
      <>
        {dugme}
        <p className="transfer-durum" data-transfer-durum="serit">
          {t("tfSeritHata")}
        </p>
      </>
    );
  return (
    <div className="mxf-serit" data-mxf-serit>
      {dugme}
      {buyuk && <img className="mxf-buyuk" src={buyuk} alt="" onClick={() => setBuyuk(null)} />}
      <div className="mxf-kareler">
        {kareler.map((k) => (
          <button key={k.oran} type="button" className={`mxf-kare${buyuk === k.url ? " secili" : ""}`} onClick={() => setBuyuk(buyuk === k.url ? null : k.url)} data-mxf-kare={k.oran}>
            <img src={k.url} alt="" />
            {k.an !== undefined && <small>{sureYazi(k.an)}</small>}
          </button>
        ))}
      </div>
    </div>
  );
}

function WeTransferDosyalari({ url }: { url: string }) {
  const { t, dil } = useDil();
  const [bilgi, setBilgi] = useState<AktarimBilgisi | "yukleniyor" | "yok" | "hata">("yukleniyor");
  // hata: "baglanti" adres alınamadı; "oynatma" tarayıcı dosyayı açamadı (ham MOV, MXF…).
  const [secili, setSecili] = useState<{ id: string; baglanti?: string; hata?: "baglanti" | "oynatma" } | null>(null);
  const [serit, setSerit] = useState<string | null>(null);
  const oynar = aktarimDosyasiOynar;
  /*
   * Tek dosyanın geçici adresi yeni sekmede: pencere basışta açılır, adres gelince yönlenir
   * (await sonrası açılan pencereyi telefon tarayıcısı engelliyor). Dosya kayda girmez.
   */
  const indir = async (d: AktarimDosyasi) => {
    const w = window.open("", "_blank");
    if (w) w.opener = null;
    const r = await aktarimBaglantisiGetir(url, d.id).catch(() => null);
    if (r?.tamam) {
      if (w) w.location.href = r.veri.baglanti;
      else location.href = r.veri.baglanti;
    } else {
      w?.close();
      setSecili({ id: d.id, hata: "baglanti" });
    }
  };
  const ac = async (d: AktarimDosyasi) => {
    setSecili({ id: d.id });
    const r = await aktarimBaglantisiGetir(url, d.id).catch(() => null);
    setSecili(r?.tamam ? { id: d.id, baglanti: r.veri.baglanti } : { id: d.id, hata: "baglanti" });
  };
  useEffect(() => {
    let iptal = false;
    void aktarimBilgisiGetir(url)
      .catch(() => null)
      .then((r) => {
        if (iptal) return;
        if (!r?.tamam) return setBilgi(r && !r.tamam && r.hata === "yok" ? "yok" : "hata");
        setBilgi(r.veri);
        const paketin = paketDosyasi(r.veri.dosyalar);
        if (paketin && oynar(paketin)) void ac(paketin);
        else if (r.veri.dosyalar.length === 1 && oynar(r.veri.dosyalar[0])) void ac(r.veri.dosyalar[0]);
      });
    return () => {
      iptal = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);
  if (bilgi === "yukleniyor")
    return (
      <p className="transfer-durum" data-transfer-durum="yukleniyor">
        <Loader2 size={14} className="donen" /> {t("tfYukleniyor")}
      </p>
    );
  if (bilgi === "yok" || bilgi === "hata")
    return (
      <p className="transfer-durum" data-transfer-durum={bilgi}>
        {t(bilgi === "yok" ? "tfBulunamadi" : "tfUlasilamadi")}
      </p>
    );
  return (
    <div className="transfer-dosyalar" data-transfer-dosyalar>
      {bilgi.sonGun && (
        <p className="transfer-durum" data-transfer-songun>
          {t("tfSonGun", { t: tarihYaz(bilgi.sonGun.slice(0, 10), dil, "kisa") })}
        </p>
      )}
      {bilgi.dosyalar.map((d) => {
        const medya = medyaTuru(d.ad);
        const s = secili?.id === d.id ? secili : null;
        return (
          <div key={d.id} className="transfer-dosya" data-transfer-dosya={d.id}>
            <div className="transfer-satir">
              <File size={16} aria-hidden="true" />
              <span className="transfer-ad">
                <bdi>{d.ad}</bdi>
                <small>
                  {[d.boyut !== undefined && boyutYaz(d.boyut), HAM_VIDEO.test(d.ad) && t(KARELI.test(d.ad) ? "tfHamKareler" : "tfHamVideo", { u: d.ad.split(".").pop()!.toUpperCase() })].filter(Boolean).join(" · ")}
                </small>
              </span>
              {KARELI.test(d.ad) && !!d.boyut && (
                <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => setSerit(serit === d.id ? null : d.id)} aria-expanded={serit === d.id} data-transfer-dosya-serit={d.id}>
                  {serit === d.id ? <X size={14} /> : <Play size={14} />} {t(serit === d.id ? "kapat" : "tfOnizle")}
                </button>
              )}
              {(!oynar(d) || s?.hata === "oynatma") && (
                <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => void indir(d)} data-transfer-dosya-indir={d.id}>
                  <Download size={14} /> {t("tfIndir")}
                </button>
              )}
              {oynar(d) && s?.hata !== "oynatma" && (
                <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => (s ? setSecili(null) : void ac(d))} aria-expanded={!!s} data-transfer-dosya-onizle={d.id}>
                  {s ? <X size={14} /> : <Play size={14} />} {t(s ? "kapat" : "tfOnizle")}
                </button>
              )}
            </div>
            {serit === d.id && <MxfSeridi url={url} d={d} />}
            {s && !s.baglanti && !s.hata && (
              <p className="transfer-durum">
                <Loader2 size={14} className="donen" /> {t("tfYukleniyor")}
              </p>
            )}
            {s?.hata && (
              <p className="transfer-durum" data-transfer-durum={s.hata}>
                {t(s.hata === "oynatma" ? "tfOynatilamiyor" : "tfUlasilamadi")}
              </p>
            )}
            {s?.baglanti && !s.hata && (
              <div className="transfer-onizleme" data-transfer-onizleme>
                {medya === "gorsel" ? (
                  <img src={s.baglanti} alt="" referrerPolicy="no-referrer" onError={() => setSecili({ id: d.id, hata: "oynatma" })} />
                ) : medya === "ses" ? (
                  <audio src={s.baglanti} controls autoPlay onError={() => setSecili({ id: d.id, hata: "oynatma" })} />
                ) : (
                  <video src={s.baglanti} controls autoPlay playsInline preload="metadata" onError={() => setSecili({ id: d.id, hata: "oynatma" })} />
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* Kartlar: hazır liste (öneri, paket) ya da bir metindeki bağlantılar (mesaj, posta; zamanı süre için). */
export function TransferKartlari({ l: liste, metin, zaman }: { l?: KaynakliTransfer[]; metin?: string; zaman?: string }) {
  const l = liste ?? metindekiTransferler(metin).map((t) => ({ t, zaman }));
  if (!l.length) return null;
  return (
    <div className="transfer-kartlari" data-transfer-kartlari>
      {l.map((x) => (
        <TransferKarti key={x.t.url} t={x.t} zaman={x.zaman} />
      ))}
    </div>
  );
}
