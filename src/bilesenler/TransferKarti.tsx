import { useEffect, useState } from "react";
import { Cloud, Download, ExternalLink, File, Folder, Loader2, Play, X } from "lucide-react";
import { tarihYaz, useDil } from "../dil";
import { aktarimBaglantisiGetir, aktarimBilgisiGetir, aktarimOnizlenebilir, type AktarimBilgisi, type AktarimDosyasi } from "../aktarimKapi";
import { mxfSeridi, type SeritAsamasi, type SeritKaresi } from "../mxfSerit";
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
          {tr.cerceve ? (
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
const sureYazi = (sn: number) => `${Math.floor(sn / 60)}:${String(sn % 60).padStart(2, "0")}`;

export function MxfSeridi({ url, d }: { url: string; d: AktarimDosyasi }) {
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
  if (asama)
    return (
      <p className="transfer-durum" data-mxf-serit-durum={asama.tur}>
        <Loader2 size={14} className="donen" /> {asama.tur === "cozucu" ? t("tfSeritCozucu") : t("tfSeritKare", { n: asama.n, m: asama.m })}
      </p>
    );
  if (kareler === "hata" || !kareler)
    return (
      <p className="transfer-durum" data-transfer-durum="serit">
        {t("tfSeritHata")}
      </p>
    );
  return (
    <div className="mxf-serit" data-mxf-serit>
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
        if (r.veri.dosyalar.length === 1 && oynar(r.veri.dosyalar[0])) void ac(r.veri.dosyalar[0]);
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
