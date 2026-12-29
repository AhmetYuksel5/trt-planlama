import { CalendarSync } from "lucide-react";
import { Icerik, Kart, bildir } from "../../bilesenler/Parcalar";
import { metin, tarihYaz, useDil, type Anahtar, type Dil } from "../../dil";
import { ciktiDili } from "../../ornekDili";
import type { AylikAlan, OlayKalemi } from "../../aylik";
import { BICIM_ADI, kisiAr } from "../../etiketler";
import { gelismeTeamAdlari } from "../nextday/Bolumler";
import { aylikFarkiKalsin, aylikFarkiniUygula, aylikKalemFarki, elleFarklar, type AylikFarkAlani } from "../../eylemler";
import { kisiBul, useVeri, type Durum, type HaftalikPlan, type Kisi } from "../../veri";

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

/* Alanın okunur hali: planlamacı neyin yerine neyin geleceğini görsün (kullanıcı: eski ve yeni hali görünsün). */
const alanYazisi = (d: Durum, dil: Dil, a: AylikAlan, x: OlayKalemi): string =>
  a === "metin" ? x.metin : a === "yer" ? x.yer ?? "" : a === "paket" ? x.paketBasligi ?? "" : a === "not" ? x.not ?? "" : a === "bicim" ? x.bicimler.map((b) => metin(BICIM_ADI(b), dil)).join(", ") : a === "ekip" ? gelismeTeamAdlari({ teams: x.teams }, d).join(", ") : x.muhabirler.map((id) => kisiAr(kisiBul(d, id))).join(", ") || (x.muhabirTbc ? "TBC" : "");

/*
 * Aylık planla farklı kalemler (kullanıcı: aylık plan haftalık ve günlükle tamamen uyuşsun): Next Day'e geçmiş
 * ya da kesinleşmiş kalem aylıktaki değişikliği kendiliğinden almıyor; Planlama'nın Weekly'de yazdığı alan da
 * aylıkta değişince ezilmiyor (eylemler.ts → aylikKalemFarki). Her görünümün üstünde, iki hal yan yana; "Benimki
 * kalsın" farkı kapatır, "Uygula" kalemi ve Next Day'de elle değişmemiş alanları günceller (aylikFarkiniUygula).
 * Next Day'e geçmişte gün, muhabir ve biçim elle; olay silindiyse yalnız bilgi.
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
          const elle = elleFarklar(hafta, k, f);
          const hal = f.hal;
          const uygulanir = !!hal && f.alanlar.some((a) => !elle.includes(a));
          return (
            <li key={k.id} data-hf-aylik-fark-kalem={k.id}>
              <div className="ad">
                <Icerik>{k.yer || k.metin.split("\n")[0]}</Icerik>
                <small>
                  {k.tarih && tarihYaz(k.tarih, dil, "kisa")} ·{" "}
                  {f.olaySilindi ? t("hfAylikSilindi") : f.alanlar.map((a) => t(ALAN_ADI[a])).join(", ")}
                  {hal && elle.length > 0 && ` · ${t("hfAylikElle")}`}
                </small>
                {hal &&
                  f.alanlar.map((a) =>
                    a === "gun" ? null : (
                      <div key={a} className="aylik-fark-alan" data-fark-alani={a}>
                        <span>
                          <small>{t("hfHaftalikta")}</small>
                          <Icerik>{alanYazisi(v, ciktiDili(), a, k) || "—"}</Icerik>
                        </span>
                        <span>
                          <small>{t("hfAylikta")}</small>
                          <Icerik>{alanYazisi(v, ciktiDili(), a, hal) || "—"}</Icerik>
                        </span>
                      </div>
                    ),
                  )}
              </div>
              {hal && (
                <button type="button" className="dugme dugme-sade dugme-kucuk" onClick={() => aylikFarkiKalsin(ben, hafta.id, k.id) || bildir(t("asYapilamadi"))} data-hf-aylik-kalsin={k.id}>
                  {t("hfBenimki")}
                </button>
              )}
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
