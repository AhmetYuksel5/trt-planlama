import { useState } from "react";
import { Cloud, ExternalLink, Folder, Play, X } from "lucide-react";
import { useDil } from "../dil";
import { SERVIS_ADI, metindekiTransferler, suresiDolmusOlabilir, type KaynakliTransfer, type Transfer } from "../transfer";

/*
 * Aktarım bağlantısının kartı (transfer.ts): servis, dosya adı, varsa küçük
 * resim ve "Önizle". Önizleme servisin kendi adresinden açılır, dosya kayda
 * girmez. Küçük resim yalnız herkese açık dosyada gelir; gelmezse (oturum
 * isteyen Drive dosyası) sessizce gizlenir. Video ve çerçeve yalnız basınca
 * yüklenir: liste açılınca muhabirin dosyaları indirilmesin.
 */
export function TransferKarti({ t: tr, zaman }: { t: Transfer; zaman?: string }) {
  const { t } = useDil();
  const [acik, setAcik] = useState(false);
  const [resimYok, setResimYok] = useState(false);
  const eski = suresiDolmusOlabilir(tr, zaman);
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
      {acik && (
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
