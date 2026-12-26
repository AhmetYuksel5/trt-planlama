import { aralikYaz, ayAdi, tarihYaz, type Dil } from "./dil";
import { olayBaglantilari } from "./aylik";
import { normal } from "./gundem";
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

/**
 * Aylık plandaki karşılığı: yıllıktan alınmış (bağlı) olay; yoksa aynı aya elle, aynı adla yazılmış olan
 * (iki planda ayrı girilen olay iki kez görünmesin).
 */
export const aylikKarsiligi = (d: Pick<Durum, "aylik">, y: YillikOlay): AylikOlay | undefined => {
  const l = d.aylik.flatMap((a) => a.olaylar ?? []);
  const ad = (s: string) => normal(s).replace(/\s+/g, " ").trim();
  return l.find((o) => o.yillikOlayId === y.id) ?? l.find((o) => !o.yillikOlayId && ad(o.baslik) === ad(y.baslik) && ayaDuser(y, o.tarih.slice(0, 7)));
};

/** Yıllık planda görünen olay; `aylikta` varsa aylık plandaki hali (orada düzenlenir). */
export type YilOlayi = YillikOlay & { aylikta?: { planId: string; ay: string } };

/*
 * Yılın bütün olayları (kullanıcı: aylıkta Ocak planlanmış, yıllıkta görünmüyordu): yıllığa yazılanlar ve aylık
 * planların olayları. Aylıktaki olay kopyalanmaz, her açılışta oradan okunur; aylıkta değişen burada da değişir.
 * Aylığa alınmış yıllık olay aylıktaki adıyla ve kesinleşmiş günüyle; günü aylıkta da belli değilse ya da birkaç aya
 * yayılıyorsa yıllıktaki zamanıyla.
 */
export const yilinOlaylari = (d: Pick<Durum, "aylik" | "yillik">, yil: string): YilOlayi[] => {
  const planlar = d.aylik.flatMap((a) => (a.olaylar ?? []).map((o) => [o, { planId: a.id, ay: a.ay }] as const));
  const alinan = new Set<string>();
  const gorunen = (o: AylikOlay): Omit<YillikOlay, "id"> => ({
    baslik: o.baslik, yer: o.yer, tarih: o.tarih, bitis: o.bitis, tarihTbc: o.tarihTbc, aciklama: o.aciklama, onem: o.onem, anaKapsam: o.anaKapsam, anaOzet: o.anaOzet,
    etiketler: o.etiketler, baglantilar: olayBaglantilari(o), not: o.not,
  });
  const l = (d.yillik ?? []).flatMap((p) => p.olaylar).map((y): YilOlayi => {
    const k = aylikKarsiligi(d, y);
    if (!k) return y;
    alinan.add(k.id);
    const kendiZamani = (y.yalnizAy && k.tarihTbc) || yillikSonu(y).slice(0, 7) !== y.tarih.slice(0, 7);
    return { ...gorunen(k), id: y.id, ...(kendiZamani && { tarih: y.tarih, bitis: y.bitis, yalnizAy: y.yalnizAy, tarihTbc: y.tarihTbc }), aylikta: planlar.find(([o]) => o === k)![1] };
  });
  for (const [o, aylikta] of planlar) if (!alinan.has(o.id)) l.push({ ...gorunen(o), id: o.id, aylikta });
  return l.filter((o) => o.tarih.slice(0, 4) === yil).sort((a, b) => a.tarih.localeCompare(b.tarih) || a.baslik.localeCompare(b.baslik));
};

/** Bir ayın aylık planına aday yıllık olaylar: o aya düşen, henüz aylığa alınmamış. */
export const ayinYillikAdaylari = (d: Pick<Durum, "yillik" | "aylik">, ay: string): YillikOlay[] =>
  (d.yillik ?? []).flatMap((p) => yillikOlaylari(p)).filter((o) => ayaDuser(o, ay) && !aylikKarsiligi(d, o));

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
