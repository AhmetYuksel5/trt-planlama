import { ChevronDown } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import { ayAdi, useDil } from "../dil";
import { planArsivi, type PlanAyi } from "../planArsivi";
import { bugun } from "../tarih";
import { useAdimDurumu } from "../yol";

/**
 * Plan tablosunun satırları (Next Day, Weekly): güncel ay açık, biten ay ve yıl tek satır, basınca açılır
 * (planArsivi.ts). Açık aylar ve yıllar geri dönünce de açık: plana bakıp dönen aynı yerde bulsun.
 */
export function ArsivSatirlari<T>({ kimlik, sutun, planlar, bas, bit, satir }: { kimlik: string; sutun: number; planlar: T[]; bas: (p: T) => string; bit?: (p: T) => string; satir: (p: T) => ReactNode }) {
  const { t, dil } = useDil();
  const { guncel, aylar, yillar } = planArsivi(planlar, bugun(), bas, bit);
  const [acik, setAcik] = useAdimDurumu<string[]>(`${kimlik}:arsiv`, []);
  const grup = (id: string, ad: string, sayi: number, ic: boolean) => (
    <tr className={`plan-grubu${ic ? " ic" : ""}`}>
      <td colSpan={sutun}>
        <button type="button" aria-expanded={acik.includes(id)} onClick={() => setAcik(acik.includes(id) ? acik.filter((x) => x !== id) : [...acik, id])} data-plan-grubu={id}>
          <ChevronDown size={18} aria-hidden="true" />
          <b>{ad}</b>
          <span>{t("planArsivSayi", { n: sayi })}</span>
        </button>
      </td>
    </tr>
  );
  const aySatirlari = (l: PlanAyi<T>[], ic: boolean) =>
    l.map((a) => (
      <Fragment key={a.ay}>
        {grup(a.ay, ayAdi(`${a.ay}-01`, dil, "yil"), a.planlar.length, ic)}
        {acik.includes(a.ay) && a.planlar.map(satir)}
      </Fragment>
    ));
  return (
    <>
      {guncel.map(satir)}
      {aySatirlari(aylar, false)}
      {yillar.map((y) => (
        <Fragment key={y.yil}>
          {grup(y.yil, y.yil, y.sayi, false)}
          {acik.includes(y.yil) && aySatirlari(y.aylar, true)}
        </Fragment>
      ))}
    </>
  );
}
