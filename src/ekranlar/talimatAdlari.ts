import type { Anahtar } from "../dil";
import type { TalimatDurumu } from "../talimat";

/* Talimat durumunun adı ve rozet tonu: sayfada, listelerde, salonda aynı (Talimat.tsx sonradan yükleniyor). */
export const TALIMAT_DURUM_ADI: Record<TalimatDurumu, Anahtar> = {
  okunmadi: "tlDurum_okunmadi",
  okundu: "tlDurum_okundu",
  suruyor: "tlDurum_suruyor",
  gecikti: "tlDurum_gecikti",
  onayBekliyor: "tlDurum_onayBekliyor",
  kapandi: "tlDurum_kapandi",
};
export const TALIMAT_DURUM_TONU: Record<TalimatDurumu, string | undefined> = {
  okunmadi: undefined,
  okundu: undefined,
  suruyor: "vurgu",
  gecikti: "kotu",
  onayBekliyor: "uyari",
  kapandi: "iyi",
};
