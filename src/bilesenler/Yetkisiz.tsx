import { Lock } from "lucide-react";
import { useDil } from "../dil";

/* Yetkisiz sayfa: ayrı dosyada, App ve takvim bunun için Ayarlar ekranının bütününü açılışa çekmesin. */
export function Yetkisiz() {
  const { t } = useDil();
  return (
    <div className="bos" data-yetkisiz>
      <Lock size={32} />
      <h2>{t("yetkisizBaslik")}</h2>
      <p>{t("yetkisizAciklama")}</p>
      <a className="dugme dugme-ikincil" href="#/">
        {t("anaSayfayaDon")}
      </a>
    </div>
  );
}
