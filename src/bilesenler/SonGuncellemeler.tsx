import { Sparkles, X } from "lucide-react";
import { useState } from "react";
import { useDil } from "../dil";
import { gosterilecekGuncellemeler, guncellemeleriGordum } from "../guncellemeler";
import { bugun } from "../tarih";
import type { Kisi } from "../veri";
import { muhabirEkraniMi } from "../yapi";

const otomatikTest = () => {
  try {
    return navigator.webdriver && localStorage.getItem("trt-planlama-guncelleme-testi") !== "1";
  } catch {
    return false;
  }
};

/*
 * Her günün ilk açılışında sayfanın üstünde "Son güncellemeler" (kullanıcı): görülmemiş önemli
 * güncellemeler tek satır tek satır; "Tamam" deyince o gün bir daha çıkmaz. Yoksa hiç çizilmez.
 * Pencere değil köşede kart: sabah işe başlayanı bölmesin, sayfayı itmesin.
 */
export function SonGuncellemeler({ ben }: { ben: Kisi }) {
  const { t, dil } = useDil();
  const gun = bugun();
  // Otomatik test tarayıcısında (webdriver) çizilmez: başka testlerin tıkladığı yeri örtmesin; kendi testi açar.
  const [l, setL] = useState(() => (otomatikTest() ? [] : gosterilecekGuncellemeler(gun, muhabirEkraniMi(ben))));
  if (!l.length) return null;
  const kapat = () => {
    guncellemeleriGordum(gun);
    setL([]);
  };
  return (
    <section className="son-guncellemeler yazdirma-gizle" aria-label={t("sgBaslik")} data-son-guncellemeler>
      <div className="sg-bas">
        <Sparkles size={16} aria-hidden="true" />
        <b>{t("sgBaslik")}</b>
        <button type="button" className="dugme dugme-sade dugme-ikon" onClick={kapat} aria-label={t("sgTamam")} title={t("sgTamam")} data-sg-kapat>
          <X size={16} />
        </button>
      </div>
      <ul>
        {l.map((x, i) => (
          <li key={i}>{x.metin[dil]}</li>
        ))}
      </ul>
    </section>
  );
}
