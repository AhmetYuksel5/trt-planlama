import { StickyNote, Users, X } from "lucide-react";
import { useState } from "react";
import { KisiCipi } from "../../bilesenler/KisiCipi";
import { Avatar, Icerik, LiveKutusu, Pencere, Rozet, bildir, icerikAlani } from "../../bilesenler/Parcalar";
import { SaatGirdisi } from "../../bilesenler/TarihSaat";
import { useDil, type Anahtar } from "../../dil";
import { TBC, kisiAr, satir, sehirAr } from "../../etiketler";
import { gidenMuhabirNotu, planBaslikLive, planMuhabir, planMuhabirGuncelle, planMuhabirTbc } from "../../eylemler";
import { useBen } from "../../oturum";
import { useYeniTasarim } from "../../tasarimSecimi";
import { vardiyaYaz } from "../../tarih";
import { baslikBul, getir, kisiBul, useVeri, type Durum, type NextDayPlan, type PlanBasligi } from "../../veri";
import { newsdeskteMi } from "../../yetki";
import { EkleDugmesi, OncekiDugmesi, oncekiSinif } from "./Bolumler";
import { MuhabirSecici, TBC_SECIMI } from "./Formlar";
import { BagEtiketi, BaglaDugmesi, TeamsKutusu, type BagDuzeni } from "./Kutular";
import { suruklenir } from "./planSurukle";

/* Planlamacının muhabire notu: neyi takip edeceği, işiyle ilgili; plan onaylanınca muhabire gider. */
/* Notun nerede olduğu: planlamacı "gitti mi" diye sormasın. Onaylı planda kaydedilen not o an gider. */
export const notDurumu = (d: Durum, plan: NextDayPlan, pbId: string, kisiId: string, not: string): Anahtar =>
  kisiBul(d, kisiId)?.hesapsiz ? "mnHesapsiz" : gidenMuhabirNotu(d, plan.id, pbId, kisiId) === not.trim() ? "mnGitti" : newsdeskteMi(plan) ? "mnKaydedince" : "mnOnayda";
export function MuhabirNotuFormu({ ilk, durum, kaydet, kapat }: { ilk: string; durum?: string; kaydet: (not: string) => void; kapat: () => void }) {
  const { t } = useDil();
  const [not, setNot] = useState(ilk);
  return (
    <div className="form">
      <textarea dir="auto" value={not} onChange={(e) => setNot(e.target.value)} aria-label={t("muhabireNot")} data-muhabir-not-metni autoFocus />
      {durum && <small className="sonuk" data-muhabir-not-durum>{durum}</small>}
      <div className="form-alt">
        <button type="button" className="dugme dugme-ikincil" onClick={kapat}>
          {t("iptal")}
        </button>
        <button type="button" className="dugme" onClick={() => kaydet(not)} data-muhabir-not-kaydet>
          {t("kaydet")}
        </button>
      </div>
    </div>
  );
}

/*
 * Başlığın muhabir kutusu: plan ekranının kartında ve belgenin "Muhabir ata" penceresinde aynısı (kullanıcı: ikisini
 * de kullanan aynı imkânlara sahip olsun). `pencerede`: seçici açık kalır; atanan muhabir hemen üstte, bağıyla
 * görünür. Belgede gelişmeye bağlı muhabir başlıkta yazılmadığından ekleme olmamış sanılıyordu.
 */
export function MuhabirKutusu({ plan, pb, icerik, bag, pencerede, sonra }: { plan: NextDayPlan; pb: PlanBasligi; icerik: boolean; bag: BagDuzeni; pencerede?: boolean; sonra?: string }) {
  const { t } = useDil();
  const v = useVeri();
  const ben = useBen();
  const yeni = useYeniTasarim();
  const baslik = baslikBul(v, pb.baslikId);
  const [muhabirEkle, setMuhabirEkle] = useState(false);
  const [notKisi, setNotKisi] = useState<string | null>(null);
  const muhabirler = bag.kutu!.muhabirler;
  const muhabirGelismeleri = (id: string) => bag.gelismeler.filter((g) => g.muhabirler.some((m) => m.kisiId === id)).map((g) => g.id);
  const live = <LiveKutusu secili={!!pb.live} degistir={(x) => ben && planBaslikLive(ben, plan.id, pb.id, x)} />;
  return (
    <>
      <section className="alt-alan" data-bag-kutu="muhabir">
        <h4>
          <Users size={14} /> {t("takipEdenMuhabirler")}
        </h4>
        <div className="cipler">
          {muhabirler.map((m) => {
            const k = kisiBul(v, m.kisiId);
            return (
              <span key={m.kisiId} {...suruklenir("muhabir", m.kisiId, pb.id, icerik && !!ben)} className={oncekiSinif(m.onceki, "cip")} title={m.onceki ? t("oncekiGunden") : undefined}>
                {/* Yeni tasarımda avatara basınca muhabirin kartı: durumu, işleri, WhatsApp, posta (konu başlığın adı). */}
                {yeni && ben && k ? <KisiCipi ben={ben} kisi={k} konu={baslik?.ad ?? ""} sade /> : <Avatar kisi={k} boy="kucuk" />}
                <Icerik>{satir(m.yer || sehirAr(k?.sehir), kisiAr(k) || "?")}</Icerik>
                {icerik && (
                  // Muhabir o gün şehrinden başka yerdeyse plandaki yeri burada değişiyor; çıkınca yazılıyor, her harfte değil.
                  <input
                    key={m.yer ?? ""}
                    className="girdi muhabir-yer-girdi"
                    {...icerikAlani}
                    defaultValue={m.yer ?? ""}
                    placeholder={sehirAr(k?.sehir)}
                    title={t("yer")}
                    aria-label={t("yer")}
                    data-muhabir-yer
                    onBlur={(e) => ben && (e.target.value.trim() || undefined) !== m.yer && planMuhabirGuncelle(ben, plan.id, pb.id, m.kisiId, { yer: e.target.value.trim() || undefined })}
                  />
                )}
                {icerik ? (
                  <SaatGirdisi
                    className="girdi vardiya-girdi"
                    value={m.saat ?? ""}
                    title={t("canliSaati")}
                    aria-label={t("canliSaati")}
                    onChange={(e) => ben && planMuhabirGuncelle(ben, plan.id, pb.id, m.kisiId, { saat: e.target.value || undefined })}
                  />
                ) : (
                  m.saat && <Rozet>{vardiyaYaz(m.saat)}</Rozet>
                )}
                <BagEtiketi bag={bag} idler={muhabirGelismeleri(m.kisiId)} />
                <BaglaDugmesi bag={bag} tur="muhabir" id={m.kisiId} ad={kisiAr(k)} idler={muhabirGelismeleri(m.kisiId)} />
                {icerik && m.onceki && <OncekiDugmesi planId={plan.id} hedef={{ muhabir: [pb.id, m.kisiId] }} />}
                {icerik && (
                  // Not varsa simge dolu ve ipucunda notun kendisi: planlamacı açmadan görsün.
                  <button onClick={() => setNotKisi(m.kisiId)} aria-label={t("muhabireNot")} title={m.not ? `${t("muhabireNot")}: ${m.not}` : t("muhabireNot")} data-muhabir-not={m.not ? "dolu" : "bos"}>
                    <StickyNote size={13} fill={m.not ? "currentColor" : "none"} />
                  </button>
                )}
                {icerik && (
                  <button onClick={() => ben && planMuhabir(ben, plan.id, pb.id, m.kisiId, false)} aria-label={t("cikar")} title={t("cikar")}>
                    <X size={13} />
                  </button>
                )}
              </span>
            );
          })}
        </div>
        {muhabirler.length === 0 &&
          (pb.muhabirTbc ? (
            <Rozet ton="uyari" title={t("tbcAdi")}>
              {TBC}
            </Rozet>
          ) : (
            <p className="bos-kucuk">{t("muhabirAtanmadi")}</p>
          ))}
        {pb.live && !icerik && (
          <Rozet ton="vurgu" title={t("liveAdi")}>
            LIVE
          </Rozet>
        )}
        {icerik &&
          (muhabirEkle || pencerede ? (
            <div className="form ara-ust-2">
              <MuhabirSecici
                tbc={!muhabirler.length}
                deger={pb.muhabirTbc ? TBC_SECIMI : ""}
                degistir={(id) => {
                  if (ben && (id === TBC_SECIMI || (!id && pb.muhabirTbc))) planMuhabirTbc(ben, plan.id, pb.id, !!id);
                  else if (muhabirler.some((m) => m.kisiId === id)) bildir(t("muhabirZatenVar"));
                  else if (ben && id) planMuhabir(ben, plan.id, pb.id, id, true, sonra);
                  setMuhabirEkle(false);
                }}
              />
              {pencerede && live}
            </div>
          ) : (
            <div className="ara-ust-2 muhabir-eylem">
              <EkleDugmesi metin={t("muhabirAta")} onClick={() => setMuhabirEkle(true)} />
              {live}
            </div>
          ))}
        <TeamsKutusu bag={bag} />
      </section>
      {notKisi && ben && (
        <Pencere baslik={t("muhabireNot")} alt={kisiAr(kisiBul(v, notKisi))} kapat={() => setNotKisi(null)}>
          <MuhabirNotuFormu
            ilk={muhabirler.find((m) => m.kisiId === notKisi)?.not ?? ""}
            durum={((not) => (not ? t(notDurumu(v, plan, pb.id, notKisi, not)) : undefined))(muhabirler.find((m) => m.kisiId === notKisi)?.not)}
            kaydet={(not) => {
              if (planMuhabirGuncelle(ben, plan.id, pb.id, notKisi, { not: not.trim() || undefined }) && not.trim()) bildir(t(notDurumu(getir(), plan, pb.id, notKisi, not)));
              setNotKisi(null);
            }}
            kapat={() => setNotKisi(null)}
          />
        </Pencere>
      )}
    </>
  );
}
