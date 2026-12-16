import { useState, type ReactNode } from "react";
import { CircleCheck, ChevronDown, MapPin, Plus, X } from "lucide-react";
import { SayacliAlan } from "../../bilesenler/SayacliAlan";
import { Icerik, NotKutu, Rozet } from "../../bilesenler/Parcalar";
import { TarihGirdisi } from "../../bilesenler/TarihSaat";
import { tarihYaz, useDil } from "../../dil";
import { SAHA_EN_AZ_PAKET, SAHA_EN_COK_PAKET, bosSaha, bosSahaPaketi, sahaEksikleri, sahaPaketSayisi, sahaPaketiDolu, sahaPaketiSinirda, type SahaEksigi } from "../../saha";
import { ONERI_SINIRI, type SahaPaketi, type SahaTalebi } from "../../veri";

/*
 * Saha görevi kutusu, öneri formunun başında (kullanıcı: ek bilgilerde değil, sayfanın en başında bir kutucuk;
 * "bu görev saha görevi istiyor, görevlendirmesi istiyor"). İşaretlenince sırayla: en az dört paket uyarısı, mekan
 * (elle; ülke sorulmuyor), mekanın muhabirin bulunduğu yere uzaklığı, görevin tarih aralığı, ek masraf (kullanıcı:
 * paketlerden önce), paketler. Paketler kapalı satır, basınca açılır (kullanıcı); açılınca normal öneri paketinin
 * alanları (strap, gelişme, işleme fikri, görsel işleme, aynı sınırlarla) ya da "daha sonra belirlenecek" ve
 * açıklaması. Kural saha.ts'te; form ve eylem aynısını okur.
 */
export function SahaKutusu({
  acik,
  saha,
  degistir,
  min,
  children,
}: {
  acik: boolean;
  saha: SahaTalebi | undefined;
  degistir: (acik: boolean, saha: SahaTalebi) => void;
  /** En erken gün (geçmişe görev açılmaz). */
  min?: string;
  /** Kutunun sonunda: ek masraflar (kullanıcı: saha görevinde masraf da burada, yukarıda doldurulsun). */
  children?: ReactNode;
}) {
  const { t } = useDil();
  const s = saha ?? bosSaha();
  const yaz = (p: Partial<SahaTalebi>) => degistir(true, { ...s, ...p });
  const paket = (i: number, p: Partial<SahaPaketi>) => yaz({ paketler: s.paketler.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  const sayi = sahaPaketSayisi(s);
  // Açık paket satırları; yeni eklenen satır açık gelir.
  const [acikPaket, setAcikPaket] = useState<Set<number>>(new Set());
  const cevir = (i: number) => setAcikPaket((a) => (a.has(i) ? new Set([...a].filter((x) => x !== i)) : new Set([...a, i])));
  return (
    <section className={`saha-kutusu${acik ? " acik" : ""}`} data-saha-kutusu>
      <label className="secim saha-secimi">
        <input type="checkbox" checked={acik} onChange={(e) => degistir(e.target.checked, s)} data-oneri-saha />
        <MapPin size={16} aria-hidden="true" /> {t("sahaKutusu")}
      </label>
      {acik && (
        <>
          <NotKutu ton="uyari">
            {t("sahaEnAz", { n: SAHA_EN_AZ_PAKET })} · <span data-saha-sayac>{t("sahaSayac", { n: sayi, en: SAHA_EN_AZ_PAKET })}</span>
          </NotKutu>
          <div className="satir">
            <label>
              {t("sahaMekan")}
              <input dir="auto" value={s.mekan} onChange={(e) => yaz({ mekan: e.target.value })} data-saha-mekan />
            </label>
            <label>
              {t("sahaUzaklik")}
              <input
                type="number"
                inputMode="numeric"
                min={0}
                value={s.uzaklikKm ?? ""}
                onChange={(e) => yaz({ uzaklikKm: e.target.value === "" ? undefined : Number(e.target.value) })}
                data-saha-uzaklik
              />
            </label>
          </div>
          <div className="satir">
            <label>
              {t("sahaBaslangic")}
              <TarihGirdisi value={s.baslangic} min={min} onChange={(e) => yaz({ baslangic: e.target.value, ...(s.bitis && e.target.value > s.bitis && { bitis: e.target.value }) })} data-saha-baslangic />
            </label>
            <label>
              {t("sahaBitis")}
              <TarihGirdisi value={s.bitis} min={s.baslangic || min} onChange={(e) => yaz({ bitis: e.target.value })} data-saha-bitis />
            </label>
          </div>
          {children}
          <ol className="saha-paketleri" data-saha-paketleri>
            {s.paketler.map((p, i) => {
              const ac = acikPaket.has(i);
              const ozet = p.sonra ? t("sahaSonra") : (p.strap ?? "").trim();
              return (
                <li key={i} className={`saha-paketi${ac ? " acik" : ""}`} data-saha-paket={i}>
                  <button type="button" className="saha-paketi-bas" aria-expanded={ac} onClick={() => cevir(i)} data-saha-paket-ac>
                    <span className="alan-etiket">{t("sahaPaketNo", { n: i + 1 })}</span>
                    <span className="saha-paketi-ozet">{ozet && <Icerik>{ozet}</Icerik>}</span>
                    {sahaPaketiDolu(p) && sahaPaketiSinirda(p) && <CircleCheck size={16} className="iyi-yazi" aria-hidden="true" data-saha-paket-dolu />}
                    <ChevronDown size={16} className="saha-paketi-ok" aria-hidden="true" />
                  </button>
                  {ac && (
                    <div className="saha-paketi-govde">
                      <div className="saha-paketi-ust">
                        <label className="secim">
                          <input type="checkbox" checked={!!p.sonra} onChange={(e) => paket(i, e.target.checked ? { sonra: true, strap: "" } : { sonra: undefined })} data-saha-sonra />
                          {t("sahaSonra")}
                        </label>
                        {s.paketler.length > SAHA_EN_AZ_PAKET && (
                          <button
                            type="button"
                            className="dugme-ikon dugme dugme-sade"
                            title={t("sahaPaketSil")}
                            aria-label={t("sahaPaketSil")}
                            onClick={() => (yaz({ paketler: s.paketler.filter((_, j) => j !== i) }), setAcikPaket(new Set()))}
                            data-saha-paket-sil
                          >
                            <X size={16} />
                          </button>
                        )}
                      </div>
                      {p.sonra ? (
                        <textarea dir="auto" rows={2} value={p.aciklama ?? ""} placeholder={t("sahaAciklama")} aria-label={t("sahaAciklama")} onChange={(e) => paket(i, { aciklama: e.target.value })} data-saha-aciklama />
                      ) : (
                        <>
                          <SayacliAlan etiket="ofStrap" deger={p.strap ?? ""} degistir={(x) => paket(i, { strap: x })} sinir={ONERI_SINIRI.paketBasligi} satir={2} veri="saha-strap" />
                          <SayacliAlan etiket="ofGelisme" deger={p.gelisme ?? ""} degistir={(x) => paket(i, { gelisme: x })} sinir={ONERI_SINIRI.gelisme} satir={3} veri="saha-gelisme" />
                          <SayacliAlan etiket="ofIsleme" deger={p.islemeFikri ?? ""} degistir={(x) => paket(i, { islemeFikri: x })} sinir={ONERI_SINIRI.islemeFikri} satir={2} veri="saha-isleme" />
                          <SayacliAlan etiket="ofGorsel" deger={p.gorselIsleme ?? ""} degistir={(x) => paket(i, { gorselIsleme: x })} sinir={ONERI_SINIRI.gorselIsleme} satir={2} veri="saha-gorsel" />
                        </>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          {s.paketler.length < SAHA_EN_COK_PAKET && (
            <button type="button" className="dugme dugme-ikincil" onClick={() => (yaz({ paketler: [...s.paketler, bosSahaPaketi()] }), setAcikPaket(new Set([s.paketler.length])))} data-saha-paket-ekle>
              <Plus size={16} /> {t("sahaPaketEkle")}
            </button>
          )}
        </>
      )}
    </section>
  );
}

/** Eksiklerin adları (formun "eksik alan" satırı için). */
export const sahaEksikMetni = (t: ReturnType<typeof useDil>["t"], s: SahaTalebi): string =>
  sahaEksikleri(s)
    .map((x: SahaEksigi) => (x === "mekan" ? t("sahaEksikMekan") : x === "tarih" ? t("sahaEksikTarih") : x === "uzaklik" ? t("sahaEksikUzaklik") : t("sahaEksikPaket", { n: SAHA_EN_AZ_PAKET })))
    .join(", ");

/* Önerinin saha görevi, ayrıntıda ve kartta: mekan, uzaklık, tarihler, paketler (belirlenecekler açıklamasıyla). */
export function SahaGoster({ saha }: { saha: SahaTalebi }) {
  const { t, dil } = useDil();
  return (
    <div className="saha-goster" data-saha-goster>
      <div className="saha-goster-ust">
        <Rozet ton="uyari">
          <MapPin size={14} aria-hidden="true" /> {t("sahaGorevi")}
        </Rozet>
        <Icerik>
          <b>{saha.mekan}</b>
        </Icerik>
        {saha.uzaklikKm !== undefined && <span className="sonuk-yazi">{t("sahaKm", { km: saha.uzaklikKm })}</span>}
        <span className="sonuk-yazi">
          {tarihYaz(saha.baslangic, dil, "kisa")}
          {saha.bitis !== saha.baslangic && ` – ${tarihYaz(saha.bitis, dil, "kisa")}`}
        </span>
      </div>
      <ol className="saha-goster-paketler">
        {saha.paketler.map((p, i) => (
          <li key={i} data-saha-goster-paket={p.sonra ? "sonra" : "strap"}>
            {p.sonra ? (
              <>
                <Rozet>{t("sahaSonra")}</Rozet> <Icerik>{p.aciklama}</Icerik>
              </>
            ) : (
              <>
                <Icerik>{p.strap}</Icerik>
                {p.gelisme && (
                  <small className="sonuk-yazi saha-goster-gelisme">
                    <Icerik blok>{p.gelisme}</Icerik>
                  </small>
                )}
              </>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
