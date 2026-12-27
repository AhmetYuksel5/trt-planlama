import { X } from "lucide-react";
import { useDil } from "../dil";
import { formNotuKimligi, paketNotuSil, paketNotuSilinebilir } from "../eylemler";
import { getir, paketBul, useVeri, type Kisi, type Not, type Paket } from "../veri";

/*
 * Paketin notu planda satırın sonunda basılıyor ama eklendikten sonra silinecek yeri yoktu (kullanıcı): düzenleme
 * formlarında ve görevlendirme kartında yanında silme düğmesi.
 */
export function PaketNotuSil({ ben, paketId, not }: { ben?: Kisi; paketId: string; not: Not }) {
  const { t } = useDil();
  if (!ben || !paketNotuSilinebilir(ben, getir(), paketId, not)) return null;
  return (
    <button type="button" className="dugme dugme-sade dugme-ikon" title={t("sil")} aria-label={t("sil")} onClick={() => confirm(t("silinsinMi")) && paketNotuSil(ben, paketId, not.id)} data-paket-notu-sil={not.id}>
      <X size={15} />
    </button>
  );
}

/** `formNotuHaric`: tam formun kendi "Not" alanı aynı notu düzenliyor, listede ikinci kez durmasın. */
export function PaketNotlari({ ben, paket, formNotuHaric }: { ben?: Kisi; paket: Paket; formNotuHaric?: boolean }) {
  const { t } = useDil();
  // Formu açan ekran paketin eski halini tutabiliyor; silinen not listede kalmasın diye kayıttan.
  const v = useVeri();
  const l = (paketBul(v, paket.id)?.notlar ?? []).filter((n) => n.metin.trim() && !(formNotuHaric && n.id === formNotuKimligi(paket.id)));
  if (!l.length) return null;
  return (
    <div className="paket-notlari" data-paket-notlari={paket.id}>
      <span>{t("notlar")}</span>
      <ul>
        {l.map((n) => (
          <li key={n.id}>
            <span dir="auto">{n.metin}</span>
            <PaketNotuSil ben={ben} paketId={paket.id} not={n} />
          </li>
        ))}
      </ul>
    </div>
  );
}
