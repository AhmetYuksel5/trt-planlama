import { aralikYaz, ayAdi, tarihYaz, type Dil } from "./dil";
import { aySonu } from "./tarih";
import type { AylikOlay, Durum, YillikOlay, YillikPlan } from "./veri";

/*
 * Yıllık planın okuma kuralları (kullanıcı: aylık plana benzer; yönetici
 * takvimi aylık ve yıllıktan devşirilir, planı yapan sorumlu). Saklanmaz,
 * kayıttan hesaplanır: sıra, aya düşenler, aylığa alınmış olanlar.
 */

export const yillikOlaylari = (p: YillikPlan | undefined): YillikOlay[] =>
  [...(p?.olaylar ?? [])].sort((a, b) => a.tarih.localeCompare(b.tarih) || a.baslik.localeCompare(b.baslik));

export const yilPlani = (d: Pick<Durum, "yillik">, yil: string) => (d.yillik ?? []).find((p) => p.yil === yil);

/** Olayın son günü: yalnız ayı belliyse bitiş ayının (yoksa başladığı ayın) son günü. */
export const yillikSonu = (o: Pick<YillikOlay, "tarih" | "bitis" | "yalnizAy">) => {
  const bit = o.bitis && o.bitis > o.tarih ? o.bitis : o.tarih;
  return o.yalnizAy ? aySonu(bit) : bit;
};

/** Olayın "YYYY-MM" ayına düşüp düşmediği (birkaç aya yayılan olay her ayına düşer). */
export const ayaDuser = (o: YillikOlay, ay: string) => o.tarih <= aySonu(ay + "-01") && yillikSonu(o) >= ay + "-01";

/** Aylığa alınmış hali: aylık plandaki bağlı olay. */
export const aylikKarsiligi = (d: Pick<Durum, "aylik">, olayId: string): AylikOlay | undefined =>
  d.aylik.flatMap((a) => a.olaylar ?? []).find((o) => o.yillikOlayId === olayId);

/** Bir ayın aylık planına aday yıllık olaylar: o aya düşen, henüz aylığa alınmamış. */
export const ayinYillikAdaylari = (d: Pick<Durum, "yillik" | "aylik">, ay: string): YillikOlay[] =>
  (d.yillik ?? []).flatMap((p) => yillikOlaylari(p)).filter((o) => ayaDuser(o, ay) && !aylikKarsiligi(d, o.id));

/** Ekranda ve çıktıda tarihi: yalnız ayı belliyse ay adı (ya da ay aralığı), değilse gün ya da aralık. */
export const yillikTarihYaz = (o: Pick<YillikOlay, "tarih" | "bitis" | "yalnizAy">, d?: Dil) => {
  const bit = o.bitis && o.bitis > o.tarih ? o.bitis : undefined;
  if (o.yalnizAy) {
    const bas = ayAdi(o.tarih, d);
    return bit && bit.slice(0, 7) !== o.tarih.slice(0, 7) ? `${bas} - ${ayAdi(bit, d)}` : bas;
  }
  return bit ? aralikYaz(o.tarih, bit, d) : tarihYaz(o.tarih, d, "uzun");
};

/*
 * Aylığa alınırken olaydan gelenler: künye, önem, ana kapsam, bağlantı, not. Yalnız ayı belli olay
 * ayın ilk gününe yazılır ve DATE TBC işaretlenir (gün aylıkta kesinleşir); kapsam, ekip ve
 * görevlendirme aylıkta doldurulur.
 */
export const yillikOlaydanAylik = (o: YillikOlay, ay: string): Omit<AylikOlay, "id"> => {
  const tarih = o.tarih.slice(0, 7) === ay ? o.tarih : ay + "-01";
  const bitis = o.yalnizAy ? undefined : o.bitis && o.bitis > tarih ? o.bitis : undefined;
  return {
    baslik: o.baslik,
    ...(o.yer ? { yer: o.yer } : {}),
    tarih,
    ...(bitis ? { bitis } : {}),
    ...(o.yalnizAy || o.tarihTbc ? { tarihTbc: true as const } : {}),
    ...(o.aciklama ? { aciklama: o.aciklama } : {}),
    ...(o.onem ? { onem: o.onem } : {}),
    ...(o.anaKapsam ? { anaKapsam: true as const } : {}),
    ...(o.anaOzet ? { anaOzet: o.anaOzet } : {}),
    etiketler: [...o.etiketler],
    ...(o.baglantilar?.length ? { baglantilar: [...o.baglantilar] } : {}),
    ...(o.not ? { not: o.not } : {}),
    gunler: [],
    ekip: [],
    yillikOlayId: o.id,
  };
};
