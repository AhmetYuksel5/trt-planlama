/*
 * Yönetim salonu (kullanıcı: yöneticinin sayfası acemi işi görünüyordu; kalabalık menü ve iş akışı
 * ayrıntısı yok, karar bekleyen yok: kararlar toplantıda. Panik yaptıracak "çok iş var" görüntüsü
 * yerine raporların, planların ve içeriklerin son hali, personelin performansı ve küçük bir tuşla
 * talimat; lüks, elit). Saf: kayda bakar, yazmaz; her şey kayıttan hesaplanır, saklanmaz.
 * Plan, özel yayın ve muhabir istatistiklerinin hesabı kokpit.ts'ten (aynı kurallar).
 */
import { paketGunu } from "./bitmisPaket";
import { gunEkle } from "./tarih";
import type { Durum, IcerikTuru, Paket } from "./veri";

const yayindaMi = (d: Pick<Durum, "planlar">, p: Paket, kollar: readonly IcerikTuru[], bas: string, son: string) => {
  if (p.durum !== "tamamlandi" || !kollar.includes(p.tur)) return false;
  const g = paketGunu(d, p);
  return g >= bas && g <= son;
};

/** Kapsamdaki kollarda, iki gün arasında (ikisi de dahil) yayına giren içerik sayısı. */
export const yayinSayisi = (d: Pick<Durum, "planlar" | "paketler">, kollar: readonly IcerikTuru[], bas: string, son: string) =>
  d.paketler.filter((p) => yayindaMi(d, p, kollar, bas, son)).length;

/** Son yedi gün ve ondan önceki yedi gün (karşılaştırma açık yazıyla, "geçen hafta"). */
export const haftalikYayin = (d: Pick<Durum, "planlar" | "paketler">, kollar: readonly IcerikTuru[], gun: string) => ({
  bu: yayinSayisi(d, kollar, gunEkle(gun, -6), gun),
  onceki: yayinSayisi(d, kollar, gunEkle(gun, -13), gunEkle(gun, -7)),
});

/**
 * Yayına giren içerikler, en yenisi önce: tamamlanan paketler, son `gunSayisi` gün. Sıra yayın
 * gününe, aynı günde son değişikliğe göre (gün içindeki saat kayıtta yok).
 */
export const sonIcerikler = (d: Pick<Durum, "planlar" | "paketler">, kollar: readonly IcerikTuru[], gun: string, gunSayisi = 14) =>
  d.paketler
    .filter((p) => yayindaMi(d, p, kollar, gunEkle(gun, -(gunSayisi - 1)), gun))
    .map((p) => ({ p, gun: paketGunu(d, p) }))
    .sort((a, b) => b.gun.localeCompare(a.gun) || b.p.guncelleme.localeCompare(a.p.guncelleme));

/** İçeriklerin güne göre öbekleri (İçerikler sayfası): gün sırası korunur. */
export const guneGore = <T extends { gun: string }>(l: T[]) => {
  const m = new Map<string, T[]>();
  for (const x of l) m.set(x.gun, [...(m.get(x.gun) ?? []), x]);
  return [...m.entries()].map(([gun, ogeler]) => ({ gun, ogeler }));
};

/*
 * Kapak rengi: videonun küçük resmi yoksa paketten türeyen sakin bir degrade. Aynı paket her
 * açılışta aynı rengi alsın diye kimlikten; renkler durum anlamı taşımayan koyu, toprak tonlar.
 */
const KAPAKLAR = [
  ["#3b2f25", "#8a6a43"],
  ["#1d3550", "#4f7da6"],
  ["#2b3b2e", "#6f8a5e"],
  ["#3c2433", "#9b5a6e"],
  ["#2a2c45", "#6a6fa8"],
  ["#3a3324", "#9a8650"],
] as const;
export const kapakRengi = (id: string) => {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const [a, b] = KAPAKLAR[h % KAPAKLAR.length];
  return `linear-gradient(135deg, ${a}, ${b})`;
};

/** Talimatın sonucu tek sözcükle (sakin dil: "bekliyor" değil, nerede olduğu). */
export const TALIMAT_SONUCU = ["slTalimatPlanlamada", "slTalimatPlanda", "slTalimatUretimde", "slTalimatYayinda"] as const;

/** Bugün sahada (görevde) olanlar, kişi başına bir kayıt; izin ve talep sayılmaz. */
export const bugunSahada = (d: Pick<Durum, "gorevlendirmeler">, gun: string) => {
  const goruldu = new Set<string>();
  return d.gorevlendirmeler.filter((g) => {
    if (g.durum === "talep" || g.tur === "izin" || goruldu.has(g.kisiId)) return false;
    if (g.baslangic.slice(0, 10) > gun || (g.bitis || g.baslangic).slice(0, 10) < gun) return false;
    goruldu.add(g.kisiId);
    return true;
  });
};

/** Önümüzdeki günlerde başlayacak görevler (bugün sahada olanlar hariç); izin ve talep sayılmaz. */
export const yakinGorevler = (d: Pick<Durum, "gorevlendirmeler">, gun: string, gunSayisi = 7) => {
  const son = gunEkle(gun, gunSayisi);
  return d.gorevlendirmeler
    .filter((g) => g.durum !== "talep" && g.tur !== "izin" && g.baslangic.slice(0, 10) > gun && g.baslangic.slice(0, 10) <= son)
    .sort((a, b) => a.baslangic.localeCompare(b.baslangic));
};
