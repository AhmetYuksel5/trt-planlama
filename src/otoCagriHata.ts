import type { Anahtar } from "./dil";

/* Otomatik çağrının hata metni ayrı (açılış hızı): App bunun için posta ekranlarını yüklemesin. */
export const HATALAR: Record<string, Anahtar> = {
  liste: "otoHataListe",
  eksikKimlik: "otoHataKimlik",
  grup: "otoHataKimlik",
  postaKapali: "otoHataPosta",
  bcc: "otoHataBcc",
  gonderen: "otoHataGonderen",
  izinsiz: "otoHataIzinsiz",
};

export const otoHataMetni = (t: (a: Anahtar) => string, hata?: string) => (hata && HATALAR[hata] ? t(HATALAR[hata]) : (hata ?? ""));
