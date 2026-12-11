import { Loader2, Sparkles, Undo2 } from "lucide-react";
import { useState } from "react";
import { useDil } from "../dil";
import { useYz, yzCalistir, yzHataMetni } from "../yz";
import { bildir } from "./Parcalar";

/* Metinde Arapça harf var mı: düğme yalnız Arapça yazılırken çıkıyor, Türkçe notun altını kalabalıklaştırmıyor. */
const ARAPCA = /[؀-ۿ]/;

/*
 * "Arapça düzelt" (yapay zeka, "duzelt" özelliği; kullanıcı: birimin görüşüne sunarken, muhabire
 * yazarken Arapça düzeltilsin, yalnız imla değil cümle de, doğal dil korunarak). Yazılan her yerde
 * aynı düğme: sonuç alana gelir, kişi bakıp gönderir; "Önceki metin" geri alır. Geri alma yalnız
 * metin düzeltildiği gibi dururken: sonradan yazılan silinmesin. Özellik kişiye kapalıysa çizilmez.
 */
export function YzDuzelt({ metin, degistir }: { metin: string; degistir: (m: string) => void }) {
  const { t } = useDil();
  const ozellik = useYz("duzelt");
  const [bekliyor, setBekliyor] = useState(false);
  const [geri, setGeri] = useState<{ onceki: string; sonuc: string } | null>(null);
  // Metin sonuçtan saptıysa geri alma unutuluyor: sonradan aynı metne dönülünce eskisi geri gelmesin.
  if (geri && geri.sonuc !== metin) setGeri(null);
  if (!ozellik) return null;
  const geriVar = geri !== null && geri.sonuc === metin;
  if (!ARAPCA.test(metin) && !geriVar) return null;
  const bitti = ozellik.kalan <= 0;
  const duzelt = async () => {
    if (bekliyor || bitti || !metin.trim()) return;
    setBekliyor(true);
    const r = await yzCalistir("duzelt", metin);
    setBekliyor(false);
    if (!r.tamam) {
      bildir(yzHataMetni(t, r.hata));
      return;
    }
    if (r.veri.trim() === metin.trim()) {
      bildir(t("yzDuzeltTemiz"));
      return;
    }
    setGeri({ onceki: metin, sonuc: r.veri });
    degistir(r.veri);
  };
  return (
    <div className="yz-satir" data-yz-duzelt>
      <button
        type="button"
        className="dugme dugme-sade dugme-kucuk"
        onClick={duzelt}
        aria-disabled={bekliyor || bitti}
        title={bitti ? t("yzSinirDoldu") : t("yzDuzelt")}
        data-yz-duzelt-dugme
      >
        {bekliyor ? <Loader2 size={14} className="donen" /> : <Sparkles size={14} />} {t("yzDuzelt")}
      </button>
      {geriVar && (
        <button
          type="button"
          className="dugme dugme-sade dugme-kucuk"
          onClick={() => {
            degistir(geri.onceki);
            setGeri(null);
          }}
          data-yz-duzelt-geri
        >
          <Undo2 size={14} /> {t("yzOncekiMetin")}
        </button>
      )}
      {bitti && <small className="sonuk">{t("yzSinirDoldu")}</small>}
    </div>
  );
}
