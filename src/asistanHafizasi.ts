/*
 * Asistanın hafızası (kullanıcı: asistana hafıza eklensin): kişinin "bunu hatırla" dediği tercihler,
 * konuşma temizlense de kalır, başka cihazda da geçer. Kişiye özel: gerçek kipte yalnız kendisi okur
 * (firestore.rules), tam yönetici de okuyamaz. Saf; yazan eylemler eylemler.ts'te.
 */
export interface HafizaKaydi {
  id: string;
  metin: string;
  zaman: string;
}

/* Hepsi her soruda modele gidiyor: sayı ve boy sınırlı (kapıda toplam 8000 karakter). */
export const HAFIZA_EN_COK = 25;
export const HAFIZA_BOY = 280;

export const hafizaMetni = (x: unknown) => (typeof x === "string" ? x.replace(/\s+/g, " ").trim() : "");

/** Modele giden satırlar; kimlikle, unutması istenince hangisi olduğunu bilsin. */
export const hafizaBaglami = (l: readonly HafizaKaydi[] | undefined) => (l ?? []).map((x) => `${x.id}: ${x.metin}`).join("\n");
