import type { useSerbestBelge } from "../serbest/Cekirdek";

type Belge = ReturnType<typeof useSerbestBelge>;
const ADAY_OMRU = 20_000;

/*
 * Belgeye kendiliğinden satır ekleyen tek tarayıcı (Weekly'den gelen ve sonradan eklenen kalemler): belgeyi
 * düzenleyebilen ve son 20 sn'de varlığını yenilemiş yazanlardan (15 sn'de bir yenileniyor) istemci kimliği en
 * küçüğü. Herkes eklerse aynı satır her tarayıcıdan bir kez girip çoğalıyordu. Satırları kayda kendiliğinden
 * bağlayan ve kayıttan geri yazan eşitleyici kalktı (kullanıcı: çok yere bağlanmaya çalışıyor, stabil değil;
 * bağları elle yapalım): satır kayda yalnız düğmeyle geçer (serbest/KayitDugmesi.ts).
 */
export function useLider(b: Belge, aday: (kisiId: string) => boolean) {
  return () => {
    const simdi = Date.now();
    const adaylar = [b.ydoc.clientID, ...b.yazanlar.filter((x) => simdi - Date.parse(x.zaman) < ADAY_OMRU && aday(x.kisiId)).map((x) => x.istemci)];
    return Math.min(...adaylar) === b.ydoc.clientID;
  };
}
