import { Lightbulb } from "lucide-react";
import { useState } from "react";
import { useDil } from "../../dil";
import { useBen } from "../../oturum";
import { kisiBul, useVeri } from "../../veri";
import { kisitliKisi } from "../../yetki";
import { OneriAyrinti } from "./OneriGovde";
import { useArayuz } from "../belge/Parcalar";

/*
 * Plandaki kayıttan (gelişme, PKG, canlı) önerisine (yeni mimari, 2. aşama):
 * satırda öneri simgesi, basınca önerinin penceresi plan ekranının üstünde.
 * Önce önerinin hangi satıra dönüştüğü yalnız öneriden okunuyordu; planın
 * içinden muhabirin önerisine, yazışmasına ulaşmak için Öneriler'e gidip
 * aramak gerekiyordu. Her plan görünümünde aynı simge (kullanıcı: plandaki gelişme ya da
 * paketin hangi öneriden geldiğini görmek istiyorum; Weekly'de bulamadım): Next Day ve
 * Weekly klasik, serbest belge, toplantı. Kısıtlı olmayan kişide; eskiden yalnız yeni tasarımda.
 */
export function useOneriSimgesi(): boolean {
  const ben = useBen();
  return !!ben && !kisitliKisi(ben);
}

/*
 * `kisa`: dar yerlerde (satırın araç şeridi, klasik Next Day'in işlem sırası) yazısız amber yuvarlak; yazılı
 * çip şeridi genişletip alttaki satırın üstüne biniyordu (sürükle-bırakta hedefi örtüyordu). Adı ipucunda.
 */
export function OneriyiAc({ oneriId, kisa = false }: { oneriId?: string; kisa?: boolean }) {
  const { t, ad } = useDil();
  const ben = useBen();
  const v = useVeri();
  const acilir = useOneriSimgesi();
  // Arapça içerik satırında da çip arayüz dilinin yönünde okunsun ("Öneri · ad").
  const arayuz = useArayuz();
  const [acik, setAcik] = useState(false);
  const o = acilir && oneriId ? v.oneriler.find((x) => x.id === oneriId) : undefined;
  if (!o || !ben) return null;
  const muhabir = kisiBul(v, o.muhabirId);
  return (
    <>
      {/* Yalnız simge soluk ve küçüktü, Weekly'de gözden kaçıyordu (kullanıcı): yazılı çip, muhabirin adıyla. */}
      <button
        type="button"
        className={`oneri-cipi${kisa ? " kisa" : ""}`}
        lang={arayuz.lang}
        dir={arayuz.dir}
        onClick={() => setAcik(true)}
        title={muhabir ? `${t("oneriyiAc")} · ${ad(muhabir)}` : t("oneriyiAc")}
        {...(kisa && { "aria-label": muhabir ? `${t("oneriCipi")} · ${ad(muhabir)}` : t("oneriCipi") })}
        data-plan-oneri={o.id}
      >
        <Lightbulb size={14} aria-hidden />
        {!kisa && (
          <span>
            {t("oneriCipi")}
            {muhabir && (
              <>
                {" · "}
                <bdi>{ad(muhabir)}</bdi>
              </>
            )}
          </span>
        )}
      </button>
      {acik && <OneriAyrinti key={o.id} ben={ben} oneri={o} kapat={() => setAcik(false)} />}
    </>
  );
}
