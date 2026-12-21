import { pkgOnerisiMi } from "./etiketler";
import { ozelIcerikMi, type CanliYayin, type Durum, type NextDayPlan, type Paket } from "./veri";
/*
 * Next Day'in beklenen paketlerinin (التقارير المتوقعة) sırası. Varsayılan
 * aşağıdaki başlıkların sırası (NextDayBelge.tsx → beklenenSirasi); planlamacı
 * sürükleyerek kendi sırasını verebilir (kullanıcı), plan onu `beklenenSira`da
 * tutar. Saf, saklanan yalnız elle verilen sıra.
 *
 * Elle sıradan sonra eklenen paket varsayılandaki yerine girer: varsayılan
 * sırada kendinden önceki, sırası bilinen paketin arkasına (yoksa başa).
 * Plandan çıkan paket listeden kendiliğinden düşer.
 */
export const beklenenDuzeni = <T extends { id: string }>(varsayilan: T[], elle?: string[]): T[] => {
  if (!elle?.length) return varsayilan;
  const var_ = new Map(varsayilan.map((p) => [p.id, p]));
  const sonuc: T[] = elle.flatMap((id) => (var_.has(id) ? [var_.get(id)!] : []));
  const yerli = new Set(sonuc.map((p) => p.id));
  varsayilan.forEach((p, i) => {
    if (yerli.has(p.id)) return;
    let once = -1;
    for (let j = i - 1; j >= 0 && once < 0; j--) once = sonuc.findIndex((x) => x.id === varsayilan[j].id);
    sonuc.splice(once + 1, 0, p);
    yerli.add(p.id);
  });
  return sonuc;
};

/** Sürükleme: `id` `hedef`in yerine geçer (aşağı inen hedefin altına, yukarı çıkan üstüne). */
export const yerineTasi = (ids: string[], id: string, hedef: string): string[] => {
  const i = ids.indexOf(id);
  const j = ids.indexOf(hedef);
  if (i < 0 || j < 0 || i === j) return ids;
  const yeni = [...ids];
  yeni.splice(i, 1);
  yeni.splice(j, 0, id);
  return yeni;
};

/*
 * Planın beklenen paketleri, klasik belgedeki sırayla (NextDayBelge ve serbest belge aynısını okusun):
 * kabul edilmiş, hazıra alınmamış, stoka geçmemiş paketler; başlıkların sırası, başlık içinde gelişme
 * altındakiler gelişme sırasıyla, sonra başlığın kendi PKG'leri; başlıksız sonda; elle sıra varsa o.
 */
export const planBeklenenleri = (d: Durum, plan: NextDayPlan): Paket[] => {
  const paketler = d.paketler.filter((p) => p.planId === plan.id && p.durum !== "iptal");
  const ozelHazir = (p: Paket) => ozelIcerikMi(p) && p.durum === "tamamlandi" && !plan.hazirPaketler.includes(p.id);
  const stokta = (p: Paket) => (!!p.stok && p.durum === "tamamlandi") || ozelHazir(p);
  const sirasi = (p: Paket): [number, number] => {
    const bi = plan.basliklar.findIndex((pb) => pb.id === p.planBaslikId);
    if (bi < 0) return [plan.basliklar.length, 0];
    const gs = d.gelismeler.filter((g) => g.planBaslikId === p.planBaslikId);
    const gi = p.gelismeId ? gs.findIndex((g) => g.id === p.gelismeId) : -1;
    return [bi, gi < 0 ? gs.length : gi];
  };
  return beklenenDuzeni(
    paketler
      .filter((p) => !plan.hazirPaketler.includes(p.id) && !stokta(p) && !pkgOnerisiMi(p))
      .map((p, i) => ({ p, i, k: sirasi(p) }))
      .sort((a, b) => a.k[0] - b.k[0] || a.k[1] - b.k[1] || a.i - b.i)
      .map((x) => x.p),
    plan.beklenenSira,
  );
};

/*
 * Canlı yayınların (مباشر ve başlıkların LIVE satırları) sırası: varsayılan gün ve saat; planlamacı
 * sürükleyerek öncelik verir (kullanıcı), plan onu `canliSira`da tutar. Sonradan eklenen canlı saat
 * sırasındaki yerine girer (beklenenDuzeni). Ekran, belge ve çıktı hep bunu okur.
 */
export const planCanliSirasi = (plan: Pick<NextDayPlan, "canliSira">, canlilar: CanliYayin[]): CanliYayin[] =>
  beklenenDuzeni(
    [...canlilar].sort((a, b) => (a.tarih + a.saatGmt).localeCompare(b.tarih + b.saatGmt)),
    plan.canliSira,
  );
