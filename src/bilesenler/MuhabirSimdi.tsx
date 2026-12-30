import { gecenSure, useDil, type Anahtar } from "../dil";
import { KISI_DURUM_ADI } from "../etiketler";
import type { DosyaIsi, PlandakiSatir } from "../muhabirDosyasi";
import { kisiBugunDurumu } from "../muhabirIletisim";
import { useVeri, type Kisi } from "../veri";
import { yolAdimAnahtari } from "./OneriYolu";
import { Icerik, Rozet } from "./Parcalar";

/*
 * Muhabirin dosyasının ortak parçaları (kurallar muhabirDosyasi.ts): durum rozeti ve iş satırı.
 * Profilin eski "Şimdi" kartı muhabirin sayfasının Bugün bölümüne geçti (ekranlar/MuhabirSayfasi.tsx).
 */

const KISI_DURUM_TONU = { gorevde: "iyi", sahada: "vurgu", yolda: "uyari", izinli: "" } as const;

/** Bugünkü durum kayıttan (izin, saha görevi), kişideki alandan önce. */
export function KisiDurumRozeti({ kisi }: { kisi: Kisi }) {
  const { t } = useDil();
  const v = useVeri();
  const d = kisiBugunDurumu(v, kisi);
  return (
    <span data-kisi-durum={d}>
      <Rozet ton={KISI_DURUM_TONU[d]}>{t(KISI_DURUM_ADI[d])}</Rozet>
    </span>
  );
}

export const PLAN_TURU: Record<PlandakiSatir["tur"], Anahtar> = { baslik: "mdBaslik", gelisme: "mdGelisme", paket: "mdPkg", canli: "mdCanli" };

export function IsSatiri({ is: x }: { is: DosyaIsi }) {
  const { t, dil } = useDil();
  const href = x.oneri ? `#/oneriler/${x.oneri.id}` : `#/paketler/${x.paket!.id}`;
  const ad = x.oneri ? x.oneri.paketBasligi || x.oneri.haberBasligi : x.paket!.baslik;
  return (
    <li data-md-is={x.oneri?.id ?? x.paket?.id}>
      <a href={href}>
        <Icerik blok>{ad}</Icerik>
      </a>
      <small className="sonuk">
        {x.yol ? `${t(yolAdimAnahtari(x.yol))} · ${gecenSure(x.yol.beri, dil)}` : t("oyMuhabirde")}
      </small>
    </li>
  );
}
