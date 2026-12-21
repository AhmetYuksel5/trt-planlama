import { CalendarSync } from "lucide-react";
import { Icerik, Kart, bildir } from "../../bilesenler/Parcalar";
import { tarihYaz, useDil, type Anahtar } from "../../dil";
import { ELLE_FARKLAR, aylikFarkiniUygula, aylikKalemFarki, type AylikFarkAlani } from "../../eylemler";
import { useVeri, type HaftalikPlan, type Kisi } from "../../veri";

const ALAN_ADI: Record<AylikFarkAlani, Anahtar> = {
  metin: "afMetin",
  yer: "afYer",
  paket: "afPaket",
  bicim: "afBicim",
  muhabir: "afMuhabir",
  ekip: "afEkip",
  not: "afNot",
  gun: "afGun",
};

/*
 * Aylık planla farklı kalemler (kullanıcı: aylık plan haftalık ve günlükle tamamen uyuşsun): Next Day'e geçmiş
 * ya da kesinleşmiş kalem aylıktaki değişikliği kendiliğinden almıyor (eylemler.ts → aylikKalemFarki). Her
 * görünümün üstünde; "Uygula" kalemi ve Next Day'de elle değişmemiş alanları günceller (aylikFarkiniUygula).
 * Gün, muhabir ve biçim elle; olay silindiyse yalnız bilgi.
 */
export function AylikFarklar({ ben, hafta }: { ben: Kisi; hafta: HaftalikPlan }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const farklar = hafta.kalemler.map((k) => ({ k, f: aylikKalemFarki(v, hafta, k) })).filter((x): x is { k: typeof x.k; f: NonNullable<typeof x.f> } => !!x.f);
  if (!farklar.length) return null;
  return (
    <Kart className="hf-aylik-fark" ikon={<CalendarSync size={18} />} baslik={t("hfAylikFark")} ek={String(farklar.length)}>
      <ul className="liste" data-hf-aylik-fark>
        {farklar.map(({ k, f }) => {
          const uygulanir = !f.olaySilindi && !f.alanlar.includes("gun") && f.alanlar.some((a) => !ELLE_FARKLAR.includes(a));
          const elle = f.alanlar.filter((a) => ELLE_FARKLAR.includes(a));
          return (
            <li key={k.id} data-hf-aylik-fark-kalem={k.id}>
              <div className="ad">
                <Icerik>{k.yer || k.metin.split("\n")[0]}</Icerik>
                <small>
                  {k.tarih && tarihYaz(k.tarih, dil, "kisa")} ·{" "}
                  {f.olaySilindi ? t("hfAylikSilindi") : f.alanlar.map((a) => t(ALAN_ADI[a])).join(", ")}
                  {elle.length > 0 && !f.olaySilindi && ` · ${t("hfAylikElle")}`}
                </small>
              </div>
              {uygulanir && (
                <button
                  type="button"
                  className="dugme dugme-ikincil dugme-kucuk"
                  onClick={() => (aylikFarkiniUygula(ben, hafta.id, k.id) ? bildir(t("hfAylikUygulandi")) : bildir(t("asYapilamadi")))}
                  data-hf-aylik-uygula={k.id}
                >
                  {t("hfAylikUygula")}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </Kart>
  );
}
