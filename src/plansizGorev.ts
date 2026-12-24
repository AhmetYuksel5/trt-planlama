import type { Durum, NextDayPlan, Paket } from "./veri";

/*
 * Plansız kalmış haber görevi (kullanıcı: öneriden görevlendirilen haber paketi ne planda ne Stok'ta görünüyordu; haber
 * stoka düşmez, planlamacı "Plana ekle" diyene dek hiçbir listede yok). Yapılmış olan da: hiç plana girmeden
 * tamamlanınca Hazır paketler'den de seçilemiyordu. Weekly'den doğan paketi sistem kendi gününe bağlar, burada yok.
 */
export const plansizHaberGorevi = (d: Pick<Durum, "planlar">, p: Paket): boolean =>
  p.tur === "haber" &&
  !!p.gorev &&
  !p.planId &&
  !p.ozelId &&
  !p.masaTakibi &&
  !p.haftalikKalemId &&
  !p.yayinlandi &&
  (p.durum === "onaylandi" || p.durum === "uretimde" || p.durum === "tamamlandi") &&
  !d.planlar.some((x) => x.hazirPaketler.includes(p.id));

/** O günün planında karşılığı olmayan, o güne verilmiş haber görevleri. */
export const gununPlansizGorevleri = (d: Pick<Durum, "planlar" | "paketler">, plan: Pick<NextDayPlan, "tarih">): Paket[] =>
  d.paketler.filter((p) => p.sonTarih === plan.tarih && plansizHaberGorevi(d, p));
