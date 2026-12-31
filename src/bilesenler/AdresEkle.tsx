import { useState } from "react";
import { useDil } from "../dil";
import { muhabirAdresiEkle } from "../eylemler";
import type { Kisi } from "../veri";
import { profilDuzenler } from "../yetki";
import { Rozet, bildir } from "./Parcalar";

/*
 * Adresi olmayan muhabire görev postasının ekranından adres (kullanıcı: adres sonradan eklenince o ekranda görünmüyordu).
 * Kişinin kaydına yazılır; liste kayıttan okuduğu için hemen gönderilebilir olur. Yetkisi olmayana yalnız uyarı.
 */
export function AdresEkle({ ben, kisi, eklendi }: { ben: Kisi; kisi: Kisi; eklendi?: () => void }) {
  const { t } = useDil();
  const [adres, setAdres] = useState("");
  if (!profilDuzenler(ben, kisi)) return <Rozet ton="uyari">{t("tkAdresYok")}</Rozet>;
  const kaydet = () => {
    const r = muhabirAdresiEkle(ben, kisi.id, adres);
    if (r === "tamam") return eklendi?.();
    bildir(t(r === "kayitli" ? "epostaKayitli" : r === "gecersiz" ? "adresGecersiz" : "sttKaydedilemedi"));
  };
  return (
    <span className="adres-ekle" data-adres-ekle={kisi.id}>
      <Rozet ton="uyari">{t("tkAdresYok")}</Rozet>
      <input type="email" dir="ltr" value={adres} placeholder={t("eposta")} aria-label={t("eposta")} onChange={(e) => setAdres(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), kaydet())} data-adres-ekle-alan />
      <button type="button" className="dugme dugme-kucuk" disabled={!adres.trim()} onClick={kaydet} data-adres-ekle-kaydet>
        {t("ekle")}
      </button>
    </span>
  );
}
