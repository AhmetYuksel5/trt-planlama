import type { Durum, Gorevlendirme, Oneri, SahaPaketi, SahaTalebi } from "./veri";

/**
 * Saha görevi isteyen önerinin kuralları (saf; form, eylem ve görünüm aynısını okur). Kullanıcı: saha haberi
 * gerektiren işte muhabir mekanı elle, mekanın kendi bulunduğu yere uzaklığını, görevin tarih aralığını ve en az
 * dört paket girer; tamamlayamadığı paketi "daha sonra belirlenecek" diye açıklamasıyla bırakır.
 */
export const SAHA_EN_AZ_PAKET = 4;
/** Bir görevde en çok bu kadar paket (form sınırsız büyümesin). */
export const SAHA_EN_COK_PAKET = 12;

export const bosSahaPaketi = (): SahaPaketi => ({ strap: "" });
export const bosSaha = (baslangic = "", bitis = ""): SahaTalebi => ({
  mekan: "",
  baslangic,
  bitis,
  paketler: Array.from({ length: SAHA_EN_AZ_PAKET }, bosSahaPaketi),
});

/** Paket satırı dolu mu: Strap'i var ya da "daha sonra belirlenecek" ve açıklaması yazılmış. */
export const sahaPaketiDolu = (p: SahaPaketi) => (p.sonra ? !!p.aciklama?.trim() : !!p.strap?.trim());
/** Boş satırlar sayılmaz; dolu satır sayısı. */
export const sahaPaketSayisi = (s: SahaTalebi) => s.paketler.filter(sahaPaketiDolu).length;

/* Gün "YYYY-MM-DD". */
const gun = (x: string | undefined) => !!x && /^\d{4}-\d{2}-\d{2}$/.test(x);

/** Eksik ne: formdaki uyarı ve eylemin reddi aynı listeden. */
export type SahaEksigi = "mekan" | "uzaklik" | "tarih" | "paket";
export const sahaEksikleri = (s: SahaTalebi): SahaEksigi[] => {
  const l: SahaEksigi[] = [];
  if (!s.mekan.trim()) l.push("mekan");
  if (s.uzaklikKm !== undefined && !(Number.isFinite(s.uzaklikKm) && s.uzaklikKm >= 0)) l.push("uzaklik");
  if (!gun(s.baslangic) || !gun(s.bitis) || s.bitis < s.baslangic) l.push("tarih");
  // Yarım satır (açıklamasız "sonra") da eksik: dolu sayılmaz.
  if (sahaPaketSayisi(s) < SAHA_EN_AZ_PAKET || s.paketler.some((p) => p.sonra && !p.aciklama?.trim())) l.push("paket");
  return l;
};
export const sahaGecerli = (s: SahaTalebi) => sahaEksikleri(s).length === 0;

/** Kayda giden biçim: boş satır atılır, metinler kırpılır, uzaklık tam sayıya yuvarlanır. Geçersizse null. */
export const sahaTemiz = (s: SahaTalebi | undefined): SahaTalebi | null => {
  if (!s || !sahaGecerli(s)) return null;
  const paketler = s.paketler
    .filter(sahaPaketiDolu)
    .slice(0, SAHA_EN_COK_PAKET)
    .map((p): SahaPaketi => (p.sonra ? { sonra: true, aciklama: p.aciklama!.trim() } : { strap: p.strap!.trim(), ...(p.aciklama?.trim() && { aciklama: p.aciklama.trim() }) }));
  return {
    mekan: s.mekan.trim(),
    ...(s.uzaklikKm !== undefined && { uzaklikKm: Math.round(s.uzaklikKm) }),
    baslangic: s.baslangic,
    bitis: s.bitis,
    paketler,
  };
};

/*
 * Önerinin görevlendirme talebi: muhabire mekan ve tarihlerle, durum "talep" (Talepler'de onaylanır, onaylanınca
 * günlerine düşen Next Day planlarının hareketlerine girer; eylemler.ts → hareketPlanlariEsitle). Öneri başına
 * bir kez: plana da gündeme de girse ikinci talep açılmaz.
 */
export const sahaGorevlendirmesi = (d: Durum, o: Oneri, muhabirId: string | undefined, id: string): Gorevlendirme | null => {
  if (!o.saha || !muhabirId || d.gorevlendirmeler.some((g) => g.oneriId === o.id)) return null;
  const uzaklik = o.saha.uzaklikKm !== undefined ? ` (${o.saha.uzaklikKm} km)` : "";
  return {
    id,
    kisiId: muhabirId,
    tur: "gorevlendirme",
    yer: o.saha.mekan,
    baslangic: o.saha.baslangic,
    bitis: o.saha.bitis,
    aciklama: `${(o.paketBasligi || o.haberBasligi).trim()}${uzaklik}`,
    durum: "talep",
    oneriId: o.id,
  };
};
