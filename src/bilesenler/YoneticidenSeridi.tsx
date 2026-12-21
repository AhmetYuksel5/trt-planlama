import { AlertTriangle, ChevronRight, ClipboardList } from "lucide-react";
import { tarihYaz, useDil } from "../dil";
import { acikTalimatlarim, sonTarihDurumu, talimatDurumu } from "../talimat";
import { TALIMAT_DURUM_ADI } from "../ekranlar/talimatAdlari";
import { bugun } from "../tarih";
import { kisiBul, useVeri, type Kisi } from "../veri";

/*
 * Yöneticiden şeridi (kullanıcı: talimat görünür olsun): sorumlu olduğu açık talimatlar ana sayfanın
 * tepesinde, altın çerçeveli; kapatma düğmesi yok, talimat kapanınca kendiliğinden kalkar. Acil
 * kırmızı, son günü yakın sarı, geçmiş kırmızı. Basınca talimatın sayfası.
 */
export function YoneticidenSeridi({ ben }: { ben: Kisi }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const B = bugun();
  const l = acikTalimatlarim(v, ben.id);
  if (!l.length) return null;
  return (
    <section className="yoneticiden" aria-label={t("tlYoneticiden")} data-yoneticiden={l.length}>
      <h2>
        <ClipboardList size={16} aria-hidden="true" /> {t("tlYoneticiden")} <span className="sayi-hap">{l.length}</span>
      </h2>
      <ul>
        {l.map((x) => {
          const st = sonTarihDurumu(x, B);
          const durum = talimatDurumu(x, B);
          return (
            <li key={x.id}>
              <a href={`#/talimat/${x.id}`} className={`yoneticiden-satir${x.acil ? " acil" : ""}${st ? ` ${st}` : ""}`} data-yoneticiden-talimat={x.id}>
                {x.acil && <AlertTriangle size={15} aria-label={t("tlAcil")} />}
                <span className="yoneticiden-metin">
                  <b dir="auto">{x.baslik}</b>
                  <small>
                    {ad(kisiBul(v, x.olusturan))}
                    {x.sonTarih && ` · ${tarihYaz(x.sonTarih, dil, "kisa")}`}
                    {" · "}
                    {t(TALIMAT_DURUM_ADI[durum])}
                  </small>
                </span>
                <ChevronRight size={16} className="yon" aria-hidden="true" />
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
