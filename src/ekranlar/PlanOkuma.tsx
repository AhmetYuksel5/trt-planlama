import { FileText } from "lucide-react";
import type { ReactNode } from "react";
import { Bos, Icerik } from "../bilesenler/Parcalar";
import { tarihYaz, useDil } from "../dil";
import { ozelKartlari } from "../kokpit";
import { bugun, gunEkle } from "../tarih";
import { useVeri, type Durum } from "../veri";
import { SayfaBasi } from "./ana/Planlama";
import { HaftalikBelgesi } from "./belge/HaftalikBelge";
import { NextDayBelgesi } from "./belge/NextDayBelge";
import { OzelBelgesi } from "./OzelCikti";

/*
 * Planların okunur hali: kurumun kağıdı, düzenleme yok (sekmeler yarın, bugün, Weekly, yaklaşan özel yayınlar). Yönetim
 * salonunun Planlar'ı ve iç muhabirin Planlar sayfası aynısı (kullanıcı: iç muhabir de yöneticiler gibi görsün).
 */
const secenekler = (v: Durum, B: string) => ({
  hafta: v.haftalik.find((h) => h.baslangic <= gunEkle(B, 7) && gunEkle(h.baslangic, 6) >= gunEkle(B, 7)) ?? v.haftalik.find((h) => h.baslangic <= B && gunEkle(h.baslangic, 6) >= B),
  ozeller: ozelKartlari(v, B, 3).map((o) => o.o),
});

/** Seçili sekmenin kaydı; tanınmayan sekmede yarının planı. */
export const okunanPlan = (v: Durum, sekme?: string) => {
  const B = bugun();
  const { hafta, ozeller } = secenekler(v, B);
  const ozel = ozeller.find((o) => sekme === `oz-${o.id}`);
  const secili = ozel || sekme === "bugun" || sekme === "hafta" ? sekme! : "yarin";
  const gun = secili === "bugun" ? B : gunEkle(B, 1);
  return { secili, gun, ozeller, ozel, hafta: secili === "hafta" ? hafta : undefined, plan: secili === "yarin" || secili === "bugun" ? v.planlar.find((p) => p.tarih === gun) : undefined };
};

export function PlanOkuma({ kok, sekme }: { kok: string; sekme?: string }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const { secili, gun, ozeller, ozel, hafta, plan } = okunanPlan(v, sekme);
  const sekmeler: { id: string; ad: ReactNode }[] = [
    { id: "yarin", ad: t("yarin") },
    { id: "bugun", ad: t("bugun") },
    { id: "hafta", ad: t("haftalik") },
    ...ozeller.map((o) => ({ id: `oz-${o.id}`, ad: <Icerik>{o.ad}</Icerik> })),
  ];
  return (
    <>
      <nav className="sl-sekmeler" aria-label={t("slPlanlar")}>
        {sekmeler.map((s) => (
          <a key={s.id} href={`#/${kok}/${s.id}`} className={s.id === secili ? "acik" : ""} aria-current={s.id === secili ? "page" : undefined} data-sl-sekme={s.id}>
            {s.ad}
          </a>
        ))}
      </nav>
      <div className="sl-kagit" data-sl-kagit={secili}>
        {plan ? (
          <NextDayBelgesi plan={plan} />
        ) : hafta ? (
          <HaftalikBelgesi hafta={hafta} />
        ) : ozel ? (
          <OzelBelgesi o={ozel} />
        ) : (
          <Bos metin={secili === "hafta" ? t("slHaftaYok") : t("slPlanYokGun", { gun: tarihYaz(gun, dil, "uzun") })} />
        )}
      </div>
    </>
  );
}

/** İç muhabirin Planlar sayfası (`#/planlar/<sekme>`). */
export function MuhabirPlanlari({ sekme }: { sekme?: string }) {
  const { t } = useDil();
  return (
    <>
      <SayfaBasi ikon={<FileText size={26} />} baslik={t("slPlanlar")} />
      <PlanOkuma kok="planlar" sekme={sekme} />
    </>
  );
}
