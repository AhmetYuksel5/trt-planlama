import { stokDurumu } from "./akis";
import type { Anahtar } from "./dil";
import { bugun } from "./tarih";
import { ozelIcerikMi, type Paket } from "./veri";

/*
 * Paketin sonucu (saf, saklanmıyor): onay bekleyen işaret, yapıldı
 * (tamamlandı), yapılmadı (sebebiyle onaylı), toplantıda reddedildi.
 * Paketler sayfasının sonuç sekmeleri ve muhabirin işleri buradan okur.
 */
export const PAKET_SONUCLARI = ["onayBekliyor", "yapildi", "yapilmadi", "reddedildi"] as const;
export type PaketSonucu = (typeof PAKET_SONUCLARI)[number];

export const paketSonucu = (p: Paket): PaketSonucu | undefined => {
  // Eski kayıtta iptal olmuş paketin artık işareti kalmış olabilir; onay yalnız onaylı pakette bekliyor.
  if (p.isaret && p.durum === "onaylandi") return "onayBekliyor";
  if (p.durum === "tamamlandi") return "yapildi";
  if (p.durum === "iptal" && p.yapilmadi) return "yapilmadi";
  if (p.durum === "iptal" && p.reddedildi) return "reddedildi";
  return undefined;
};

/*
 * Kapanmış paketin tek durum sözü (kullanıcı: paket görünümleri standart olsun). Rozet, kart, şerit ve sayfa bunu ayrı
 * kurallarla yazıyordu: yayınlanmış haber kartta "Üretimde", yayınlanmamışı şeritte "Yayınlandı" görünüyordu. Kapanan
 * paketin adını, tonunu, gününü ve sebebini yazan her ekran buradan okur.
 */
export const kapandiMi = (p: Pick<Paket, "durum">): boolean => p.durum === "tamamlandi" || p.durum === "iptal";

export type KapanisTuru = "yayinlandi" | "hazirlaniyor" | "stokta" | "hazir" | "bekliyor" | "newsdeskRed" | "haber" | "muhabir" | "yapilmadi" | "ertelendi" | "reddedildi" | "devredildi" | "iptal";
export interface Kapanis {
  tur: KapanisTuru;
  ad: Anahtar;
  ton: "iyi" | "uyari" | "kotu" | "";
  /** Sonucun günü; yayın bekleyende yok (yayın günü sanılırdı). */
  gun?: string;
  sebep?: string;
}
const KAPANIS: Record<KapanisTuru, [Anahtar, Kapanis["ton"]]> = {
  yayinlandi: ["sdYayinlandi", "iyi"],
  hazirlaniyor: ["thHazirlaniyor", "uyari"],
  stokta: ["sdStokta", "iyi"],
  // Özel yayın içeriği stoka girmez, kendi yayınını bekler (kullanıcı: "stoka girdi" yanıltıyordu).
  hazir: ["skOzelHazir", "iyi"],
  bekliyor: ["pkYayinBekliyor", "uyari"],
  newsdeskRed: ["nkRedRozet", "kotu"],
  haber: ["ynHaber", "kotu"],
  muhabir: ["ynMuhabir", "kotu"],
  // Türü sorulmadan önceki kayıt.
  yapilmadi: ["yapilmadi", "kotu"],
  ertelendi: ["ynErtelendi", "uyari"],
  reddedildi: ["pdReddedildi", "kotu"],
  devredildi: ["pdDevredildi", ""],
  iptal: ["pdIptal", "kotu"],
};
/*
 * Özel yayın içeriğinin yayınlandığı gün (kullanıcı: yayınlanan boyalı olsun). Yayın sürerken hazır içeriğin yayın günü
 * geçince yayınlanmış sayılır; kayıttaki işaret ancak yayının son günü geçince konuyor (ozelYayinlananlariIsaretle).
 * Saklanmaz: günü ileri alınan içerik kendiliğinden bekleyene döner.
 */
export const ozelYayinTarihi = (p: Paket): string | undefined =>
  p.yayinlandi?.tarih ?? (ozelIcerikMi(p) && p.durum === "tamamlandi" && !p.newsdeskRed && !p.hazirlaniyor && p.yayinGunu && p.yayinGunu < bugun() ? p.yayinGunu : undefined);

/* Özel yayın paketi satırının fon sınıfı: yayınlanan yeşil, bugün yayınlanacak hafif turuncu (kullanıcı). */
export const ozelFonSinifi = (yayinlandi: boolean, gun: string | undefined): string => (yayinlandi ? " yayinlandi" : gun?.slice(0, 10) === bugun() ? " bugun-yayin" : "");

export const paketKapanisi = (p: Paket): Kapanis | undefined => {
  if (!kapandiMi(p)) return undefined;
  const yap = (tur: KapanisTuru, gun?: string, sebep?: string): Kapanis => ({ tur, ad: KAPANIS[tur][0], ton: KAPANIS[tur][1], ...(gun && { gun: gun.slice(0, 10) }), ...(sebep?.trim() && { sebep: sebep.trim() }) });
  if (p.durum === "iptal") {
    if (p.yapilmadi) return p.yapilmadi.neden === "ertelendi" ? yap("ertelendi", p.yapilmadi.ertelemeGunu, p.yapilmadi.sebep) : yap(p.yapilmadi.neden ?? "yapilmadi", p.yapilmadi.zaman, p.yapilmadi.sebep);
    if (p.reddedildi) return yap("reddedildi", p.reddedildi.zaman);
    if (p.devredildi) return yap("devredildi", p.devredildi.zaman);
    return yap("iptal", p.iptal?.zaman, p.iptal?.sebep);
  }
  // Reddin gerekçesi kendi satırında (NewsdeskSatirlari).
  if (p.newsdeskRed) return yap("newsdeskRed", p.newsdeskRed.zaman);
  if (p.yayinlandi) return yap("yayinlandi", p.yayinlandi.tarih);
  if (p.hazirlaniyor) return yap("hazirlaniyor");
  const ozelYayini = ozelYayinTarihi(p);
  if (ozelYayini) return yap("yayinlandi", ozelYayini);
  if (ozelIcerikMi(p)) return yap("hazir", p.muhabirTeslimi);
  return stokDurumu(p) === "stokta" ? yap("stokta", p.muhabirTeslimi) : yap("bekliyor");
};

/**
 * Bağlantısına basınca kart penceresi atlanır mı (kullanıcı onayladı): biten pakette kartta yapılacak iş yok, video ve
 * metin bir tık daha ötede kalıyordu. Stokta ya da özel yayınını bekleyende kartın işleri (yayın günü, metin) sürüyor.
 */
export const kartAtlanir = (p: Paket): boolean => kapandiMi(p) && !(p.durum === "tamamlandi" && !p.yayinlandi && (p.stok || p.ozelId));
