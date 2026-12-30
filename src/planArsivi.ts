/*
 * Next Day ve Weekly listelerinin arşivi (kullanıcı: her gün bir plan ekleniyor, liste kalabalıklaşmasın): içinde bulunulan ay
 * gün gün, biten ay tek satır (açılınca günleri), biten yıl tek satır (açılınca ayları). Saf; sıra yeniden eskiye.
 */
export interface PlanAyi<T> {
  /** "2026-12" */
  ay: string;
  planlar: T[];
}
export interface PlanYili<T> {
  yil: string;
  aylar: PlanAyi<T>[];
  sayi: number;
}

export const planArsivi = <T>(planlar: T[], bugun: string, bas: (p: T) => string, bit: (p: T) => string = bas): { guncel: T[]; aylar: PlanAyi<T>[]; yillar: PlanYili<T>[] } => {
  const buAy = bugun.slice(0, 7);
  const buYil = bugun.slice(0, 4);
  const guncel: T[] = [];
  const aylar = new Map<string, T[]>();
  for (const p of [...planlar].sort((a, b) => bas(b).localeCompare(bas(a)))) {
    const ay = bas(p).slice(0, 7);
    // Yarının planı ayın son gününde gelecek aya düşer: o da güncel. İki aya yayılan hafta (26 Aralık - 1 Ocak) bitmeden katlanmaz.
    if (bit(p).slice(0, 7) >= buAy) guncel.push(p);
    else aylar.set(ay, [...(aylar.get(ay) ?? []), p]);
  }
  const hepsi = [...aylar].map(([ay, l]) => ({ ay, planlar: l }));
  const yillar = [...new Set(hepsi.map((a) => a.ay.slice(0, 4)))]
    .filter((y) => y < buYil)
    .map((yil) => {
      const l = hepsi.filter((a) => a.ay.startsWith(yil));
      return { yil, aylar: l, sayi: l.reduce((n, a) => n + a.planlar.length, 0) };
    });
  return { guncel, aylar: hepsi.filter((a) => a.ay.slice(0, 4) >= buYil), yillar };
};
