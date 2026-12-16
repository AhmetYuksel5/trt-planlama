import type { ReactNode } from "react";
import { MapPin, Plus, X } from "lucide-react";
import { Icerik, NotKutu, Rozet } from "../../bilesenler/Parcalar";
import { TarihGirdisi } from "../../bilesenler/TarihSaat";
import { tarihYaz, useDil } from "../../dil";
import { SAHA_EN_AZ_PAKET, SAHA_EN_COK_PAKET, bosSaha, bosSahaPaketi, sahaEksikleri, sahaPaketSayisi, type SahaEksigi } from "../../saha";
import type { SahaPaketi, SahaTalebi } from "../../veri";

/*
 * Saha görevi kutusu, öneri formunun başında (kullanıcı: ek bilgilerde değil, sayfanın en başında bir kutucuk;
 * "bu görev saha görevi istiyor, görevlendirmesi istiyor"). İşaretlenince sırayla: en az dört paket uyarısı, mekan
 * (elle; ülke sorulmuyor), mekanın muhabirin bulunduğu yere uzaklığı, görevin tarih aralığı, paketler (her biri
 * Strap ya da "daha sonra belirlenecek" ve açıklaması). Kural saha.ts'te; form ve eylem aynısını okur.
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
          <ol className="saha-paketleri" data-saha-paketleri>
            {s.paketler.map((p, i) => (
              <li key={i} className="saha-paketi" data-saha-paket={i}>
                <div className="saha-paketi-ust">
                  <span className="alan-etiket">{t("sahaPaketNo", { n: i + 1 })}</span>
                  <label className="secim">
                    <input type="checkbox" checked={!!p.sonra} onChange={(e) => paket(i, e.target.checked ? { sonra: true, strap: "" } : { sonra: undefined })} data-saha-sonra />
                    {t("sahaSonra")}
                  </label>
                  {s.paketler.length > SAHA_EN_AZ_PAKET && (
                    <button type="button" className="dugme-ikon dugme dugme-sade" title={t("sahaPaketSil")} aria-label={t("sahaPaketSil")} onClick={() => yaz({ paketler: s.paketler.filter((_, j) => j !== i) })} data-saha-paket-sil>
                      <X size={16} />
                    </button>
                  )}
                </div>
                {p.sonra ? (
                  <textarea dir="auto" rows={2} value={p.aciklama ?? ""} placeholder={t("sahaAciklama")} aria-label={t("sahaAciklama")} onChange={(e) => paket(i, { aciklama: e.target.value })} data-saha-aciklama />
                ) : (
                  <input dir="auto" value={p.strap ?? ""} aria-label={t("ofStrap")} placeholder={t("ofStrap")} onChange={(e) => paket(i, { strap: e.target.value })} data-saha-strap />
                )}
              </li>
            ))}
          </ol>
          {s.paketler.length < SAHA_EN_COK_PAKET && (
            <button type="button" className="dugme dugme-ikincil" onClick={() => yaz({ paketler: [...s.paketler, bosSahaPaketi()] })} data-saha-paket-ekle>
              <Plus size={16} /> {t("sahaPaketEkle")}
            </button>
          )}
          {children}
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
              <Icerik>{p.strap}</Icerik>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
