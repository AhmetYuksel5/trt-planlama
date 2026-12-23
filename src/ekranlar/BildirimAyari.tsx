import { Bell } from "lucide-react";
import { useState } from "react";
import { Kart, bildir } from "../bilesenler/Parcalar";
import { useDil } from "../dil";
import { cihaziAc, cihaziKapat, denemeGonder, desteklenir, genelAnahtar, useBildirimDurumu } from "../bildirim";
import { OLAY_TANIMI, TERCIH_OLAYLARI, telefonTercihi, tercihAcik } from "../bildirimTercihi";
import { bildirimTercihiKaydet } from "../eylemler";
import { GERCEK } from "../kip";
import { useVeri, type Kisi } from "../veri";
import { muhabirEkraniMi } from "../yapi";

/*
 * Bildirimler (bildirim.ts): tam yönetici herkes için açar (varsayılan kapalı);
 * her kişi kendi cihazında ayrıca açar. Altında kişinin olay olay tercihi
 * (bildirimTercihi.ts): zil demoda da, telefon cihaz açıkken.
 */
export function BildirimAyari({ ben }: { ben: Kisi }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const [yenile, setYenile] = useState(0);
  const [bekle, setBekle] = useState(false);
  const push = GERCEK && desteklenir();
  const d = useBildirimDurumu(yenile, push);
  const tercih = v.bildirimTercihleri?.[ben.id];
  const yap = async (is: () => Promise<unknown>) => {
    setBekle(true);
    try {
      await is();
    } finally {
      setBekle(false);
      setYenile((x) => x + 1);
    }
  };
  const durum = push && d && !("hata" in d) ? d : null;
  // Tercih listesi planlamacının olayları; muhabirin işindeki bildirimler hep gider.
  const tercihli = !muhabirEkraniMi(ben);
  return (
    <Kart baslik={t("bdBildirimler")} ikon={<Bell size={18} />}>
      <div className="alanlar" data-bildirim-ayari>
        {GERCEK && !desteklenir() && <p className="sonuk">{t("bdDestekYok")}</p>}
        {push && ben.hesapYoneticisi && (
          <label className="secim">
            <input
              type="checkbox"
              checked={!!durum?.acik}
              disabled={!durum || bekle}
              onChange={(e) => yap(async () => {
                const r = await genelAnahtar(e.target.checked);
                if (!r.tamam) bildir(t("bdHata"));
              })}
              data-bildirim-genel
            />
            {t("bdGenel")} <small className="sonuk">· {t("bdOlayOneri")}</small>
          </label>
        )}
        {durum && !durum.acik && !ben.hesapYoneticisi && <p className="sonuk">{t("bdGenelKapali")}</p>}
        {push && (
          <label className="secim">
            <input
              type="checkbox"
              checked={!!durum?.cihaz}
              disabled={!durum || bekle}
              onChange={(e) => yap(async () => {
                if (!e.target.checked) return cihaziKapat();
                const r = await cihaziAc(dil, telefonTercihi(tercih));
                if (r !== true) bildir(t(r === "izin" ? "bdIzinYok" : r === "destek" ? "bdDestekYok" : "bdHata"));
              })}
              data-bildirim-cihaz
            />
            {t("bdCihaz")}
          </label>
        )}
        {durum?.izin === "denied" && <p className="sonuk">{t("bdIzinYok")}</p>}
        {durum?.cihaz && (
          <div>
            <button
              type="button"
              className="dugme dugme-ikincil dugme-kucuk"
              disabled={bekle}
              onClick={() => yap(async () => {
                const r = await denemeGonder();
                bildir(t(r.tamam ? "bdDenemeGitti" : "bdHata"));
              })}
              data-bildirim-dene
            >
              <Bell size={14} /> {t("bdDene")}
            </button>
          </div>
        )}
        {push && d && "hata" in d && <p className="sonuk">{t("bdHata")}</p>}
        {tercihli && (
          <div className={`bildirim-tercihleri${push ? " bt-telefonlu" : ""}`} data-bildirim-tercihleri>
            <div className="bt-satir bt-bas">
              <b>{t("btBaslik")}</b>
              <span>{t("btZil")}</span>
              {push && <span>{t("btTelefon")}</span>}
            </div>
            {/* Seçilecek kanalı olmayan satır yok: demoda telefon yok, mesajın da zili yok. */}
            {TERCIH_OLAYLARI.filter((o) => OLAY_TANIMI[o].hareket || (push && OLAY_TANIMI[o].telefon !== undefined)).map((o) => (
              <div key={o} className="bt-satir" data-bildirim-tercihi={o}>
                <span>{t(OLAY_TANIMI[o].ad)}</span>
                {/* Hücre etiket: 22 piksellik kutunun çevresi de basılır (telefonda parmak ıskalıyordu). */}
                <label className="bt-hucre">
                  {OLAY_TANIMI[o].hareket && (
                    <input type="checkbox" aria-label={`${t(OLAY_TANIMI[o].ad)} · ${t("btZil")}`} checked={tercihAcik(tercih, o, "zil")} onChange={(e) => bildirimTercihiKaydet(ben, o, "zil", e.target.checked)} data-tercih-zil={o} />
                  )}
                </label>
                {push && (
                  <label className="bt-hucre">
                    {OLAY_TANIMI[o].telefon !== undefined && (
                      <input
                        type="checkbox"
                        aria-label={`${t(OLAY_TANIMI[o].ad)} · ${t("btTelefon")}`}
                        checked={tercihAcik(tercih, o, "telefon")}
                        disabled={!durum?.cihaz}
                        onChange={(e) => bildirimTercihiKaydet(ben, o, "telefon", e.target.checked)}
                        data-tercih-telefon={o}
                      />
                    )}
                  </label>
                )}
              </div>
            ))}
            {push && durum && !durum.cihaz && <small className="sonuk">{t("btTelefonKapali")}</small>}
          </div>
        )}
      </div>
    </Kart>
  );
}
