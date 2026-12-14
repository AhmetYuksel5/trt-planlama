/*
 * Ayrı dosyada: arama.ts ile kisiEslestir.ts birbirini kullanıyor; döngüsel içe aktarmada
 * kisiEslestir'in modül düzeyindeki unvan listesi sade() tanımlanmadan çağırıyordu, uygulama
 * açılışta çöküyordu.
 */
/*
 * Arama dilden bağımsız: Arapçada hareke, hemze ve tatvil, Türkçede nokta
 * ve şapka fark etmiyor ("secim" "seçim"i, "انتخابات" "الإنتخابات"ı
 * buluyor).
 */
export const sade = (s: string) =>
  s
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    // Kaçışla yazılı: birleşen işaretler düz yazılınca düzenleyicide yer değiştirip aralığı bozuyor (U+0300–U+064B bütün Arapça harfleri siliyordu).
    .replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, "")
    .replace(/ı/g, "i")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");
