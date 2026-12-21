import { UserCheck } from "lucide-react";
import { useDil } from "../dil";
import { aylikDuzenler, planSorumlusuAta } from "../eylemler";
import { kisiBul, useVeri, type Kisi } from "../veri";

/*
 * Aylık ve yıllık planın sorumlusu (kullanıcı: plan başına tek kişi; planı yapan yönetici
 * takviminden de sorumlu, eksik hatırlatması ona). Düzenleyen seçer, öbürü adını görür.
 */
export function PlanSorumlusu({ ben, tur, donem, sorumluId }: { ben: Kisi; tur: "aylik" | "yillik"; donem: string; sorumluId?: string }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const kisi = sorumluId ? kisiBul(v, sorumluId) : undefined;
  if (!aylikDuzenler(ben))
    return (
      <span className="plan-sorumlusu" data-plan-sorumlusu={sorumluId ?? ""}>
        <UserCheck size={15} /> {t("planSorumlusu")}: {kisi ? ad(kisi) : "—"}
      </span>
    );
  // Planı yapabilecekler: muhabir ve dış kişi değil; pasif olmayan.
  const adaylar = v.kisiler.filter((k) => !k.pasif && k.birim !== "muhabir").sort((a, b) => ad(a).localeCompare(ad(b)));
  return (
    <label className="plan-sorumlusu">
      <UserCheck size={15} /> {t("planSorumlusu")}
      <select data-plan-sorumlusu={sorumluId ?? ""} value={sorumluId ?? ""} onChange={(e) => planSorumlusuAta(ben, tur, donem, e.target.value || undefined)}>
        <option value="">—</option>
        {adaylar.map((k) => (
          <option key={k.id} value={k.id}>
            {ad(k)}
          </option>
        ))}
      </select>
    </label>
  );
}
