import { muhabirEkraniMi } from "../yapi";
import { useState } from "react";
import { Check, Undo2 } from "lucide-react";
import { saatYaz, tarihYaz, useDil } from "../dil";
import { teknikIade, yayinaHazirIsaretle } from "../eylemler";
import { yerelGun } from "../tarih";
import { kisiBul, useVeri, type Kisi, type Paket } from "../veri";
import { teknikIadeEdebilir, yayinHazirligiYapabilir } from "../yetki";
import { Icerik, NotKutu, bildir, icerikAlani } from "./Parcalar";

/*
 * Paket sayfasında yayına hazırlık (kullanıcı): teslim alınmış paketin haber merkezindeki iç işi tek
 * satır; ayrıntı (Media Manager, montaj, seslendirme, iNews) tutulmaz. "Yayına hazır" işi bitiren, teknik
 * iadeyi Newsdesk yapar. Muhabir bu bölümü görmez; iade nedeni ona montaj formunun üstünde gider.
 */
export function YayinHazirligi({ ben, paket }: { ben: Kisi; paket: Paket }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const [iade, setIade] = useState(false);
  const [neden, setNeden] = useState("");
  if (muhabirEkraniMi(ben) || (!paket.hazirlaniyor && !paket.yayinaHazir && !paket.teknikIadeler?.length)) return null;
  const zaman = (z: string) => `${tarihYaz(yerelGun(z), dil, "kisa")} ${saatYaz(z, dil)}`;
  const gonder = () => {
    if (teknikIade(ben, paket.id, neden)) {
      bildir(t("thIadeEdildi"));
      setIade(false);
      setNeden("");
    }
  };
  return (
    <section className="kart yayin-hazirligi" data-yayin-hazirligi>
      <b>{t(paket.hazirlaniyor ? "thHazirlaniyor" : "thYayinaHazir")}</b>
      {paket.yayinaHazir && (
        <small className="sonuk">
          <bdi>{ad(kisiBul(v, paket.yayinaHazir.kisiId))}</bdi> · {zaman(paket.yayinaHazir.zaman)}
        </small>
      )}
      {(paket.teknikIadeler ?? []).map((x) => (
        <small key={x.zaman} className="sonuk" data-teknik-iade>
          {t("thTeknikIadeNotu")} · <bdi>{ad(kisiBul(v, x.kisiId))}</bdi> · {zaman(x.zaman)} · <Icerik>{x.neden}</Icerik>
        </small>
      ))}
      {paket.kapanmisTeslim && <NotKutu ton="uyari">{t("thKapanmisAy")}</NotKutu>}
      {paket.hazirlaniyor && !iade && (
        <div className="dugmeler">
          {yayinHazirligiYapabilir(ben) && (
            <button type="button" className="dugme" onClick={() => yayinaHazirIsaretle(ben, paket.id) && bildir(t("thYayinaHazir"))} data-yayina-hazir>
              <Check size={16} /> {t("thYayinaHazir")}
            </button>
          )}
          {teknikIadeEdebilir(ben) && (
            <button type="button" className="dugme dugme-ikincil kotu-yazi" onClick={() => setIade(true)} data-teknik-iade-ac>
              <Undo2 size={16} /> {t("thIadeEt")}
            </button>
          )}
        </div>
      )}
      {iade && (
        <div className="form" data-teknik-iade-formu>
          <label>
            {t("thIadeNedeni")}
            <textarea {...icerikAlani} className="girdi" rows={3} value={neden} onChange={(e) => setNeden(e.target.value)} data-teknik-iade-neden />
          </label>
          <div className="form-alt">
            <button type="button" className="dugme dugme-ikincil" onClick={() => setIade(false)}>
              {t("iptal")}
            </button>
            <button type="button" className="dugme dugme-kotu" onClick={gonder} disabled={!neden.trim()} data-teknik-iade-gonder>
              {t("thIadeEt")}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
