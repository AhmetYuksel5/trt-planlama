import { Copy } from "lucide-react";
import type { ReactNode } from "react";
import { useDil } from "../dil";
import { okumaSaniyesi, okunanSozcukler, sureYaz, VARSAYILAN_OKUMA_HIZI } from "../okumaSuresi";
import { useVeri } from "../veri";
import { bildir } from "./Parcalar";

/*
 * Metin kutusu (kullanıcı: muhabirden Newsdesk'e gelen metin seçilip
 * kopyalanamıyordu, erişilebilirlik ayarı ona ulaşmıyordu; köşede tümünü
 * kopyala, altında iNews'teki gibi yaklaşık okuma süresi). Yazı boyu
 * paket sayfasındaki "Metin boyu" ayarından (--ak-metin, AsamaKutulari.tsx).
 */
export function MetinKutusu({ metin, children, sure = true, className = "" }: { metin: string; children: ReactNode; sure?: boolean; className?: string }) {
  const { t } = useDil();
  const kopyala = async () => {
    try {
      await navigator.clipboard.writeText(metin);
      bildir(t("bKopyalandi"));
    } catch {
      /* Pano izni yoksa sessiz: metin seçilebilir. */
    }
  };
  return (
    <div className="metin-kutu-sar" data-metin-kutusu>
      <div className={`metin-kutu ${className}`.trim()}>{children}</div>
      {metin.trim() && (
        <button type="button" className="ikon-dugme metin-kopyala" onClick={() => void kopyala()} title={t("mkTumunuKopyala")} aria-label={t("mkTumunuKopyala")} data-metin-kopyala>
          <Copy size={15} />
        </button>
      )}
      {sure && metin.trim() && <OkumaSuresi metin={metin} />}
    </div>
  );
}

/** Kutunun altındaki satır: "≈ 0:45 · 112 sözcük"; yazı alanının altına da konur. */
export function OkumaSuresi({ metin }: { metin: string }) {
  const { t } = useDil();
  const v = useVeri();
  const hiz = v.okumaHizi ?? VARSAYILAN_OKUMA_HIZI;
  const sn = okumaSaniyesi(metin, hiz);
  if (!sn) return null;
  return (
    <small className="okuma-suresi" title={t("mkOkumaIpucu", { hiz })} data-okuma-suresi={sn}>
      ≈ <b dir="ltr">{sureYaz(sn)}</b> · {t("mkSozcuk", { n: okunanSozcukler(metin) })}
    </small>
  );
}
