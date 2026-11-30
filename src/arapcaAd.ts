import { kisiArapcaAdiTamamla } from "./eylemler";
import type { Kisi } from "./veri";
import { yzIste } from "./yz";

/*
 * Kartın Arapça tam adı (kullanıcı: rotadan Latin tam ad geldi, Arapça tam ad da kartta görünsün):
 * Latin adı yazılan kişilerin Arapça yazımı yapay zekadan (kapı → arapcaAd), kayıtlı kısa ad başta.
 * Eylem yalnız kısa adı tamamlayan sonucu yazar (postaKisileri.ts → dahaTamAd); özellik kapalıysa
 * ya da yanıt yoksa ad olduğu gibi kalır. Sırayla, en çok 40 kişi.
 */
export const arapcaAdlariTamamla = async (ben: Kisi, l: { kisiId: string; latin: string; kisa?: string }[]): Promise<number> => {
  let n = 0;
  for (const x of l.slice(0, 40)) {
    const r = await yzIste("arapcaAd", { ad: x.latin, ...(x.kisa ? { kisa: x.kisa } : {}) }).catch(() => null);
    if (r?.tamam && kisiArapcaAdiTamamla(ben, x.kisiId, r.veri)) n++;
  }
  return n;
};
