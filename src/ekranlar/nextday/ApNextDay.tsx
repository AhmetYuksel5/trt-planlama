import { useState, type ReactNode } from "react";
import { GeriBag } from "../../bilesenler/GeriBag";
import GeriAlDugmesi from "../../bilesenler/GeriAl";
import { Icerik, Pencere, Rozet } from "../../bilesenler/Parcalar";
import { PlanGonderDugmesi } from "../../bilesenler/PlanGonder";
import { tarihYaz, useDil } from "../../dil";
import { PLAN_DURUM_ADI, PLAN_DURUM_TONU } from "../../etiketler";
import { useSekmeAdi } from "../../sekmeAdi";
import { baslikBul, useVeri, type Kisi, type NextDayPlan } from "../../veri";
import { planIcerikDuzenler, planOperasyonDuzenler } from "../../yetki";
import { ApPlan, type ApKart, type ApOge } from "../ap/ApPlan";
import BaslikKarti from "./BaslikKarti";

/*
 * Next Day'in "AP" görünümü (kullanıcı: AP'nin planlama sayfasının aynısı, renkler bizim; ap/ApPlan.tsx). Her başlık
 * bir kart: açıklama ilk gelişme, yer ilk gelişmenin ya da muhabirin yeri, saat günün en erken saati; türleri
 * gelişme, PKG, canlı, nafize, ULAY+SOT. Başlığa bağlı olmayan takipler ve canlılar kendi kartında. Öncelik:
 * öncelikli paket ya da canlı (LIVE) 1, PKG 2, öbürü 3. "Düzenle" klasiğin başlık kartını pencerede açar
 * (paket kararları, LIVE/TBC, muhabire not…): görünüm yalnız gösterir, özellik eksilmez.
 */
export default function ApNextDay({ ben, plan, secim }: { ben: Kisi; plan: NextDayPlan; secim: ReactNode }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const icerik = planIcerikDuzenler(ben, plan);
  const operasyon = planOperasyonDuzenler(ben, plan);
  const [panel, setPanel] = useState<string | null>(null);
  useSekmeAdi(`${t("nextday")} · ${tarihYaz(plan.tarih, dil, "kisa")}`);
  const gelismeler = v.gelismeler.filter((g) => g.planId === plan.id);
  const paketler = v.paketler.filter((p) => p.planId === plan.id && p.durum !== "iptal");
  const canlilar = v.canliYayinlar.filter((c) => c.planId === plan.id);
  const nafizeler = plan.nafizeler ?? [];
  const adres = `${location.origin}${location.pathname}#/nextday/${plan.id}`;
  const enErken = (l: (string | undefined)[]) => l.filter((x): x is string => !!x).sort()[0];

  const kartlar: ApKart[] = plan.basliklar.map((pb) => {
    const g = gelismeler.filter((x) => x.planBaslikId === pb.id);
    const p = paketler.filter((x) => x.planBaslikId === pb.id);
    const c = canlilar.filter((x) => x.planBaslikId === pb.id);
    const n = nafizeler.filter((x) => x.planBaslikId === pb.id);
    const ogeler: ApOge[] = [
      ...g.map((x): ApOge => ({ tur: "gelisme", baslik: x.yer ? `${x.yer} / ${x.metin}` : x.metin, saat: x.saat })),
      ...p.map((x): ApOge => ({ tur: "pkg", baslik: x.baslik, aciklama: x.aciklama })),
      ...c.map((x): ApOge => ({ tur: "canli", baslik: x.konu, saat: x.saatGmt, aciklama: [x.yer, x.aciklama].filter(Boolean).join(" · ") })),
      ...n.map((x): ApOge => ({ tur: "nafize", baslik: x.yer, saat: x.saat })),
      ...g.filter((x) => x.ulaySot).map((x): ApOge => ({ tur: "ulaySot", baslik: x.metin, saat: x.saat })),
    ];
    const canli = pb.live || c.length > 0;
    return {
      id: pb.id,
      gun: plan.tarih,
      saat: enErken([...g.map((x) => x.saat), ...c.map((x) => x.saatGmt), ...n.map((x) => x.saat)]),
      baslik: baslikBul(v, pb.baslikId)?.ad ?? "",
      aciklama: g[0]?.metin,
      yer: g.find((x) => x.yer)?.yer ?? pb.muhabirler.find((m) => m.yer)?.yer,
      oncelik: p.some((x) => x.oncelikli) || canli ? 1 : p.length ? 2 : 3,
      ogeler,
      adres,
      ...((icerik || operasyon) && { duzenle: () => setPanel(pb.id) }),
    };
  });
  // Başlığa bağlı olmayanlar: takipler (متابعات) ve genel canlılar/etkinlikler.
  const takip = gelismeler.filter((x) => !x.planBaslikId);
  if (takip.length)
    kartlar.push({
      id: "ap-takipler",
      gun: plan.tarih,
      baslik: t("apTakipler"),
      aciklama: takip[0].metin,
      oncelik: 3,
      ogeler: takip.map((x) => ({ tur: "gelisme", baslik: x.yer ? `${x.yer} / ${x.metin}` : x.metin, saat: x.saat })),
      adres,
    });
  const genelCanli = canlilar.filter((x) => !x.planBaslikId);
  if (genelCanli.length)
    kartlar.push({
      id: "ap-canlilar",
      gun: plan.tarih,
      saat: enErken(genelCanli.map((x) => x.saatGmt)),
      baslik: t("apCanlilar"),
      aciklama: genelCanli[0].konu,
      yer: genelCanli[0].yer,
      oncelik: 1,
      ogeler: genelCanli.map((x) => ({ tur: "canli", baslik: x.konu, saat: x.saatGmt, aciklama: [x.yer, x.aciklama].filter(Boolean).join(" · ") })),
      adres,
    });

  const i = plan.basliklar.findIndex((x) => x.id === panel);
  const pb = plan.basliklar[i];
  return (
    <div className="ap-sayfa ap-nextday-sayfa" data-ap-nextday>
      <header className="ap-bas">
        <GeriBag href="#/nextday" metin={t("nextdayPlanlari")} />
        <div className="ap-bas-satir">
          <h1 className="ap-bas-ad">
            {t("nextday")} · {tarihYaz(plan.tarih, dil, "tam")}
          </h1>
          <Rozet ton={PLAN_DURUM_TONU[plan.durum]}>{t(PLAN_DURUM_ADI[plan.durum])}</Rozet>
          <span className="ap-bas-sag">
            {(icerik || operasyon) && <GeriAlDugmesi ben={ben} planId={plan.id} />}
            <PlanGonderDugmesi ben={ben} hedef={{ tur: "nextday", plan }} />
            {secim}
          </span>
        </div>
      </header>
      <ApPlan kartlar={kartlar} bolum="nextday" baslik={`${t("nextday")} · ${tarihYaz(plan.tarih, dil, "tam")}`} />
      {pb && (
        <Pencere baslik={t("baslikIslemleri")} alt={<Icerik>{baslikBul(v, pb.baslikId)?.ad ?? ""}</Icerik>} kapat={() => setPanel(null)}>
          <BaslikKarti plan={plan} pb={pb} sira={i} toplam={plan.basliklar.length} icerik={icerik} operasyon={operasyon} acik />
        </Pencere>
      )}
    </div>
  );
}
