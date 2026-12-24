import { CalendarPlus, Plus } from "lucide-react";
import { useState } from "react";
import { Bos, Icerik, Pencere, Rozet, bildir, icerikAlani } from "../bilesenler/Parcalar";
import { adiylaBaslik, ndBaslikSecenekleri } from "../baslikSecimi";
import { tarihYaz, useDil } from "../dil";
import { PLAN_DURUM_ADI, PLAN_DURUM_TONU } from "../etiketler";
import { gorevPaketiniPlanaEkle, hazirPaketEkle } from "../eylemler";
import { oneriBekleyenGorevPaketi, oneriPlanKaydi } from "../oneriPlanlari";
import { gununPlansizGorevleri, plansizHaberGorevi } from "../plansizGorev";
import { eklenebilirPlanlar } from "../stokSayfasi";
import { bugun } from "../tarih";
import { kisiBul, oneriBul, useVeri, type Kisi, type NextDayPlan, type Paket } from "../veri";
import { planIcerikDuzenler, yapabilir } from "../yetki";
import PlanaEkle from "./oneri/PlanaEkle";

/*
 * Plansız paketin plana girdiği yerler (kullanıcı: plansız görevlendirilen paket plana nasıl eklenir): yapılmamış
 * haber görevi planın başlığına onaylı PKG olarak (önerisi varsa önerinin formuyla, gelişmesiyle birlikte),
 * yapılmış paket planın hazır paketlerine.
 */

/* Biten paketi açık bir Next Day planının hazır paketlerine koyma (planın kendi "Stoktan seç"iyle aynı eylem). */
export function HazirPlanSecici({ ben, paket, planId, kapat }: { ben: Kisi; paket: Paket; planId?: string; kapat: () => void }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const planlar = eklenebilirPlanlar(v, ben, bugun()).filter((p) => !planId || p.id === planId);
  const sec = (id: string) => {
    if (hazirPaketEkle(ben, id, paket.id)) {
      bildir(t("skPlanaEklendi"));
      kapat();
    }
  };
  return planlar.length === 0 ? (
    <Bos metin={t("skAcikPlanYok")} />
  ) : (
    <ul className="liste" data-stok-planlar>
      {planlar.map((p) => (
        <li key={p.id}>
          <div className="ad">
            <b>{t("skNextDay", { tarih: tarihYaz(p.tarih, dil, "tam") })}</b>
            <small>{t("skHazirSayisi", { n: p.hazirPaketler.length })}</small>
          </div>
          <Rozet ton={PLAN_DURUM_TONU[p.durum]}>{t(PLAN_DURUM_ADI[p.durum])}</Rozet>
          <button type="button" className="dugme dugme-kucuk" onClick={() => sec(p.id)} data-stok-plan={p.id}>
            {t("sec")}
          </button>
        </li>
      ))}
    </ul>
  );
}

/* Önerisi olmayan (ya da önerisi başka kayıtla planda) görev: plan ve başlık. */
function BaslikFormu({ ben, paket, planId, kapat }: { ben: Kisi; paket: Paket; planId?: string; kapat: () => void }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const planlar = eklenebilirPlanlar(v, ben, bugun()).filter((p) => !planId || p.id === planId);
  const [pId, setPId] = useState((planlar.find((p) => p.tarih === paket.sonTarih) ?? planlar[0])?.id ?? "");
  const plan = planlar.find((p) => p.id === pId);
  const secenek = plan ? ndBaslikSecenekleri(v, plan) : { plandaki: [], onceki: [] };
  const [secim, setSecim] = useState<string>();
  const [yeni, setYeni] = useState(paket.baslik);
  if (!plan) return <Bos metin={t("skAcikPlanYok")} />;
  const hepsi = [...secenek.plandaki, ...secenek.onceki];
  // Plan değişince o planda olmayan başlık seçili kalmasın.
  const baslikId = secim && hepsi.some((b) => b.id === secim) ? secim : secim === "yeni" ? "yeni" : (adiylaBaslik({ basliklar: hepsi }, paket.baslik)?.id ?? "yeni");
  const ekle = () => {
    if (!gorevPaketiniPlanaEkle(ben, paket.id, { planId: plan.id, ...(baslikId === "yeni" ? { yeniBaslik: yeni } : { baslikId }) })) return bildir(t("sttKaydedilemedi"));
    bildir(t("pgPlanaEklendi", { tarih: tarihYaz(plan.tarih, dil, "kisa") }));
    kapat();
  };
  return (
    <div className="form form-kutu" data-gorev-plana-formu={paket.id}>
      <div className="satir">
        <label>
          {t("plan")}
          <select value={pId} onChange={(e) => setPId(e.target.value)} disabled={planlar.length < 2} data-pe-plan>
            {planlar.map((p) => (
              <option key={p.id} value={p.id}>
                {t("nextday")} · {tarihYaz(p.tarih, dil, "tam")}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("haberBasligi")}
          <select value={baslikId} onChange={(e) => setSecim(e.target.value)} data-pe-baslik>
            {(["plandaki", "onceki"] as const).map(
              (g) =>
                secenek[g].length > 0 && (
                  <optgroup key={g} label={t(g === "plandaki" ? "plandakiBasliklar" : "oncekiGununBasliklari")}>
                    {secenek[g].map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.ad}
                      </option>
                    ))}
                  </optgroup>
                ),
            )}
            <option value="yeni">+ {t("yeniBaslikOlustur")}</option>
          </select>
        </label>
      </div>
      {baslikId === "yeni" && (
        <label>
          {t("yeniBaslikAdi")}
          <input {...icerikAlani} value={yeni} onChange={(e) => setYeni(e.target.value)} data-pe-yeni />
        </label>
      )}
      <div className="form-alt">
        <button type="button" className="dugme dugme-ikincil" onClick={kapat}>
          {t("iptal")}
        </button>
        <button type="button" className="dugme" onClick={ekle} disabled={baslikId === "yeni" && !yeni.trim()} data-pe-ekle>
          {t("planaEkle")}
        </button>
      </div>
    </div>
  );
}

function PlanaEkleGovdesi({ ben, paket, planId, kapat }: { ben: Kisi; paket: Paket; planId?: string; kapat: () => void }) {
  const v = useVeri();
  if (paket.durum === "tamamlandi") return <HazirPlanSecici ben={ben} paket={paket} planId={planId} kapat={kapat} />;
  const oneri = oneriBul(v, paket.oneriId);
  if (oneri && yapabilir(ben, "oneriDegerlendir") && oneriBekleyenGorevPaketi(v, oneri)?.id === paket.id && !oneriPlanKaydi(v, oneri)) return <PlanaEkle ben={ben} oneri={oneri} planId={planId} kapat={kapat} />;
  return <BaslikFormu ben={ben} paket={paket} planId={planId} kapat={kapat} />;
}

/* Paket sayfasında: haber görevi hiçbir planda değilse uyarı ve "Plana ekle". Muhabire gösterilmez, işi değişmiyor. */
export function PlansizUyarisi({ ben, paket }: { ben: Kisi; paket: Paket }) {
  const { t } = useDil();
  const v = useVeri();
  const [acik, setAcik] = useState(false);
  if (!yapabilir(ben, "planDuzenle") || !plansizHaberGorevi(v, paket)) return null;
  return (
    <>
      <div className="plansiz-uyari" data-plansiz-uyari>
        <span>{t("pgPlandaDegil")}</span>
        <button type="button" className="dugme dugme-yumusak dugme-kucuk" onClick={() => setAcik(true)} data-paket-plana-ekle={paket.id}>
          <CalendarPlus size={15} /> {t("planaEkle")}
        </button>
      </div>
      {acik && (
        <Pencere baslik={t("planaEkle")} alt={<Icerik>{paket.baslik}</Icerik>} kapat={() => setAcik(false)}>
          <PlanaEkleGovdesi ben={ben} paket={paket} kapat={() => setAcik(false)} />
        </Pencere>
      )}
    </>
  );
}

/* Next Day'in "Sıradaki" kartında: o güne verilmiş ama planda olmayan haber görevleri. */
export function PlansizGorevler({ ben, plan }: { ben: Kisi; plan: NextDayPlan }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const [acik, setAcik] = useState(false);
  const [secili, setSecili] = useState<string>();
  const liste = planIcerikDuzenler(ben, plan) ? gununPlansizGorevleri(v, plan) : [];
  // Sonuncusu eklenince pencere de kapanır: gösterecek paket kalmadı.
  if (!liste.length) return null;
  return (
    <>
      <button type="button" className="dugme dugme-sade" onClick={() => setAcik(true)} data-plansiz-gorevler={liste.length}>
        <CalendarPlus size={16} /> {t("pgPlansizSayi", { n: liste.length })}
      </button>
      {acik && (
        <Pencere baslik={t("pgPlansizBaslik")} kapat={() => setAcik(false)} genis>
          <ul className="liste plansiz-liste">
            {liste.map((p) => (
              <li key={p.id} data-plansiz-gorev={p.id}>
                <div className="ad">
                  <a href={`#/paketler/${p.id}`}>
                    <Icerik blok>{p.baslik}</Icerik>
                  </a>
                  <small>{ad(kisiBul(v, p.muhabirId))}</small>
                </div>
                {secili !== p.id && (
                  <button type="button" className="dugme dugme-yumusak dugme-kucuk" onClick={() => setSecili(p.id)} data-plansiz-ekle={p.id}>
                    <Plus size={14} /> {t("planaEkle")}
                  </button>
                )}
                {secili === p.id && (
                  <div className="plansiz-form">
                    <PlanaEkleGovdesi ben={ben} paket={p} planId={plan.id} kapat={() => setSecili(undefined)} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Pencere>
      )}
    </>
  );
}
