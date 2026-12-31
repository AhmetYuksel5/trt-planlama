import { gorevliMuhabirYeri } from "../../haftaMasa";
import { StickyNote, Users, X } from "lucide-react";
import { useState } from "react";
import { kalemPaketli } from "../../bilesenler/Haftalik";
import { KisiCipi } from "../../bilesenler/KisiCipi";
import { Avatar, Icerik, LiveKutusu, Pencere, Rozet, bildir, icerikAlani } from "../../bilesenler/Parcalar";
import { SaatGirdisi } from "../../bilesenler/TarihSaat";
import { useDil } from "../../dil";
import { TBC, kisiAr, satir, sehirAr } from "../../etiketler";
import { haftaDosyaMuhabiri, haftaDosyasi, haftaDosyasiDegistir, haftaDosyasiKilitli, haftaMuhabirSehri } from "../../eylemler";
import { gundemde } from "../../haftalik";
import { useYeniTasarim } from "../../tasarimSecimi";
import { vardiyaYaz } from "../../tarih";
import { kisiBul, useVeri, type HaftalikKalem, type HaftalikPlan, type Kisi, type Paket, type PlanMuhabiri } from "../../veri";
import { haftalikDuzenler } from "../../yetki";
import { EkleDugmesi } from "../nextday/Bolumler";
import { MuhabirSecici, TBC_SECIMI } from "../nextday/Formlar";
import { BagEtiketi, BaglaDugmesi, TeamsKutusu, type BagDuzeni } from "../nextday/Kutular";
import { MuhabirNotuFormu } from "../nextday/MuhabirKutusu";

type SatirMuhabiri = PlanMuhabiri & { kalemden?: true };
/*
 * Dosyanın kutusundaki muhabirler (gelişmeye bağlananlar da, etiketiyle), sonra paketlerine eklenenler (kullanıcı:
 * başlıkta kim varsa orada yazılır), aynı kişi bir kez.
 */
export const dosyaMuhabirleri = (bag: BagDuzeni, liste: HaftalikKalem[], gorevli: Paket[] = []): SatirMuhabiri[] => {
  if (!bag.kutu) return [];
  const kendi = bag.kutu.muhabirler;
  const paketli = liste.filter((k) => gundemde(k) && k.karar !== "ret" && kalemPaketli(k));
  const kalemden = [...new Set([...paketli.flatMap((k) => k.muhabirler), ...gorevli.flatMap((p) => p.muhabirId ?? [])])].filter((id) => !kendi.some((m) => m.kisiId === id));
  return [...kendi, ...kalemden.map((kisiId) => {
    const yer = paketli.map((k) => k.muhabirYerleri?.[kisiId]).find(Boolean) ?? gorevliMuhabirYeri(gorevli, kisiId);
    return { kisiId, ...(yer && { yer }), kalemden: true as const };
  })];
};

/* `pencerede`: belgenin "Muhabir ata" penceresi; seçici açık kalır, atanan hemen üstte görünür (nextday/MuhabirKutusu.tsx gibi). */
export function DosyaMuhabirleri({ ben, hafta, tarih, baslikId, muhabirler, konu, bag, pencerede }: { pencerede?: boolean; bag: BagDuzeni; ben: Kisi; hafta: HaftalikPlan; tarih: string; baslikId: string; muhabirler: SatirMuhabiri[]; konu: string }) {
  const { t } = useDil();
  const v = useVeri();
  const yeni = useYeniTasarim();
  const [ekle, setEkle] = useState(false);
  const [notKisi, setNotKisi] = useState<string | null>(null);
  const x = haftaDosyasi(hafta, tarih, baslikId);
  // Next Day'e geçmiş dosyanın bilgisi kilitli: değişiklik oraya gitmezdi.
  // Şehir kilitliyken ve paketten gelende de değişir (kullanıcı: her hâlükârda).
  const sehirAcik = haftalikDuzenler(ben, hafta);
  const icerik = sehirAcik && !haftaDosyasiKilitli(hafta, tarih, baslikId);
  const yaz = (m: PlanMuhabiri, g: Partial<Pick<PlanMuhabiri, "yer" | "saat" | "not">>) => haftaDosyaMuhabiri(ben, hafta.id, tarih, baslikId, m.kisiId, { yer: m.yer, saat: m.saat, not: m.not, ...g });
  const degis = (f: Parameters<typeof haftaDosyasiDegistir>[4]) => haftaDosyasiDegistir(ben, hafta.id, tarih, baslikId, f);
  const live = <LiveKutusu secili={!!x.live} degistir={(b) => degis((y) => ({ ...y, live: b ? true : undefined }))} />;
  return (
    <section className="alt-alan" data-dosya-bilgisi={baslikId} data-bag-kutu="muhabir">
      <h4 data-dosya-muhabir-unvani>
        <Users size={14} /> {t("takipEdenMuhabirler")}
      </h4>
      <div className="cipler">
        {muhabirler.map((m) => {
          const k = kisiBul(v, m.kisiId);
          const duzenlenir = icerik && !m.kalemden;
          const bagi = bag.gelismeler.filter((g) => g.muhabirler.some((x) => x.kisiId === m.kisiId)).map((g) => g.id);
          return (
            <span key={m.kisiId} className="cip" data-dosya-muhabir={m.kisiId} {...(m.kalemden ? {} : bag.sur("muhabir", m.kisiId, undefined, true))}>
              {yeni && k ? <KisiCipi ben={ben} kisi={k} konu={konu} sade /> : <Avatar kisi={k} boy="kucuk" />}
              <Icerik>{satir(m.yer || sehirAr(k?.sehir), kisiAr(k) || "?")}</Icerik>
              {sehirAcik && (
                  <input
                    key={m.yer ?? ""}
                    className="girdi muhabir-yer-girdi"
                    {...icerikAlani}
                    defaultValue={m.yer ?? ""}
                    placeholder={sehirAr(k?.sehir)}
                    title={t("yer")}
                    aria-label={t("yer")}
                    data-dosya-muhabir-yer
                    onBlur={(e) => e.target.value.trim() !== (m.yer ?? "") && haftaMuhabirSehri(ben, hafta.id, tarih, baslikId, m.kisiId, e.target.value)}
                  />
              )}
              {duzenlenir ? (
                <>
                  <SaatGirdisi className="girdi vardiya-girdi" value={m.saat ?? ""} title={t("canliSaati")} aria-label={t("canliSaati")} onChange={(e) => yaz(m, { saat: e.target.value })} />
                  <BagEtiketi bag={bag} idler={bagi} />
                  <BaglaDugmesi bag={bag} tur="muhabir" id={m.kisiId} ad={kisiAr(k)} idler={bagi} />
                  <button onClick={() => setNotKisi(m.kisiId)} aria-label={t("muhabireNot")} title={m.not ? `${t("muhabireNot")}: ${m.not}` : t("muhabireNot")} data-dosya-muhabir-not={m.not ? "dolu" : "bos"}>
                    <StickyNote size={13} fill={m.not ? "currentColor" : "none"} />
                  </button>
                  <button onClick={() => haftaDosyaMuhabiri(ben, hafta.id, tarih, baslikId, m.kisiId, null)} aria-label={t("cikar")} title={t("cikar")}>
                    <X size={13} />
                  </button>
                </>
              ) : (
                <>
                  {m.saat && <Rozet>{vardiyaYaz(m.saat)}</Rozet>}
                  <BagEtiketi bag={bag} idler={bagi} />
                </>
              )}
            </span>
          );
        })}
      </div>
      {!muhabirler.length &&
        (x.muhabirTbc ? (
          <Rozet ton="uyari" title={t("tbcAdi")}>
            {TBC}
          </Rozet>
        ) : (
          <p className="bos-kucuk">{t("muhabirAtanmadi")}</p>
        ))}
      {x.live && !icerik && (
        <Rozet ton="vurgu" title={t("liveAdi")}>
          LIVE
        </Rozet>
      )}
      {icerik &&
        (ekle || pencerede ? (
          <div className="form ara-ust-2">
            <MuhabirSecici
              tbc={!muhabirler.length}
              deger={x.muhabirTbc ? TBC_SECIMI : ""}
              degistir={(id) => {
                if (id === TBC_SECIMI || !id) degis((y) => ({ ...y, muhabirTbc: id ? true : undefined }));
                // Kutudaki muhabiri yeniden seçmek yerini, saatini ve notunu silmesin.
                else if (muhabirler.some((m) => m.kisiId === id && !m.kalemden)) bildir(t("muhabirZatenVar"));
                else haftaDosyaMuhabiri(ben, hafta.id, tarih, baslikId, id, {});
                setEkle(false);
              }}
            />
            {pencerede && live}
          </div>
        ) : (
          <div className="ara-ust-2 muhabir-eylem" data-dosya-muhabir-ac>
            <EkleDugmesi metin={t("muhabirAta")} onClick={() => setEkle(true)} />
            {live}
          </div>
        ))}
      <TeamsKutusu bag={bag} />
      {notKisi && (
        <Pencere baslik={t("muhabireNot")} alt={kisiAr(kisiBul(v, notKisi))} kapat={() => setNotKisi(null)}>
          <MuhabirNotuFormu
            ilk={muhabirler.find((m) => m.kisiId === notKisi)?.not ?? ""}
            kaydet={(not) => {
              const m = muhabirler.find((y) => y.kisiId === notKisi);
              if (m) yaz(m, { not });
              setNotKisi(null);
            }}
            kapat={() => setNotKisi(null)}
          />
        </Pencere>
      )}
    </section>
  );
}
