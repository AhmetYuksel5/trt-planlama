/*
 * Metnin yaklaşık okunma (seslendirme) süresi (kullanıcı: iNews metnin
 * kaç saniyede okunacağını yazıyor, burada da olsun; standardı ne).
 *
 * iNews'in yöntemi: okunacak metnin sözcük sayısı ÷ okuma hızı (sözcük/dakika).
 * Okuma hızı iNews'te ayardır; kurumunki iNews'in gösterdiği sürelerden
 * hesaplandı (kullanıcının beş örneği: 305 sözcük 2:27, ≈ 125 sözcük/dakika).
 * Değişirse Ayarlar'dan (`Durum.okumaHizi`).
 * Sunucunun okumadığı kısımlar sayılmaz: köşeli ve süslü parantez içi
 * (kurumda [SOT], {GFX} gibi talimatlar) ve satır başındaki "SOT:", "VO:",
 * "NAT:" gibi teknik işaretler. Hareke ve noktalama sözcük sayılmaz.
 */
export const VARSAYILAN_OKUMA_HIZI = 125;

const TALIMAT = /\[[^\]]*\]|\{[^}]*\}/g;
const TEKNIK = /^\s*(SOT|VO|NAT|SB|GFX|OOV|OOC)\s*[:：-]/gim;
const HAREKE = /[ً-ٰٟ]/g;

export const okunanSozcukler = (metin: string): number =>
  metin
    .replace(TALIMAT, " ")
    .replace(TEKNIK, " ")
    .replace(HAREKE, "")
    .split(/\s+/)
    .filter((s) => /[\p{L}\p{N}]/u.test(s)).length;

/** Saniye; boş metinde 0. */
export const okumaSaniyesi = (metin: string, hiz = VARSAYILAN_OKUMA_HIZI): number => {
  const n = okunanSozcukler(metin);
  return n ? Math.max(1, Math.round((n / Math.max(60, hiz)) * 60)) : 0;
};

/** iNews'teki gibi dakika:saniye, "0:45". */
export const sureYaz = (sn: number) => `${Math.floor(sn / 60)}:${String(sn % 60).padStart(2, "0")}`;
