import { gunEkle, gunFarki, haftaBasi } from "./tarih";
import { TEMEL_GOREVLER, type Durum, type GorevTanimi, type Is, type TemelGorev } from "./veri";

/*
 * Planlama görevleri ve iş taksimi: okuma kuralları (saf). Eylemler
 * eylemler.ts → gorevKaydet, gorevDonemSorumlusu, isKaydet, isDurumu.
 *
 * Temel görevler planların kendisi (Next Day, Weekly, Aylık, Özel yayın);
 * yan görevler onlarla ilişkili ama tam sınıflanamayan işler (Türkiye
 * ajandası, takvim taraması…), etiketlerle. Her görevin sorumlusu sabit
 * ya da sıralı: sıralıda kişi listesi dönem dönem (gün ya da Cumartesi
 * başlayan hafta) döner, izinli atlanır, dönemin sorumlusu elle de
 * değiştirilebilir. Sorumlu saklanmaz, her an kayıttan hesaplanır.
 */

/** Kayıtta görev yoksa (yeni kurulum, eski kayıt) dört temel görev, sorumlusuz. */
export const varsayilanGorevler = (): GorevTanimi[] =>
  TEMEL_GOREVLER.map((t) => ({ id: `gv-${t}`, tur: "temel", temel: t, ad: "", etiketler: [], dagilim: { tur: "sabit", kisiler: [] } }));

export const gorevListesi = (d: Durum): GorevTanimi[] => (d.gorevler?.length ? d.gorevler : varsayilanGorevler());
export const isListesi = (d: Durum): Is[] => d.isler ?? [];

/** Sıralı görevde dönemin anahtarı: gün ya da haftanın Cumartesi'si. */
export const donemAnahtari = (g: GorevTanimi, tarih: string) => (g.dagilim.tur === "sirali" && g.dagilim.periyot === "hafta" ? haftaBasi(tarih) : tarih);

/*
 * Sorulan gün izinde mi: önce onaylı izin kaydı (o günü kapsayan), yoksa
 * kişideki sabit alan. Yalnız sabit alana bakınca izin kaydı girilmiş kişi
 * sıraya giriyor, bugün izinli olan gelecek haftanın sırasından da düşüyordu.
 * (muhabirIletisim.ts → kisiBugunDurumu ile aynı kural; orayı içe aktarmak döngü açıyor.)
 */
const izinde = (d: Durum, kisiId: string, tarih: string) => {
  const kayit = (d.gorevlendirmeler ?? []).find((g) => g.kisiId === kisiId && g.durum !== "talep" && g.baslangic.slice(0, 10) <= tarih && g.bitis.slice(0, 10) >= tarih);
  if (kayit) return kayit.tur === "izin";
  return d.kisiler.find((k) => k.id === kisiId)?.durum === "izinli";
};

/**
 * Görevin o tarihteki sorumluları. Sıralıda başlangıçtan beri geçen dönem
 * sayısı listede kaçıncı kişinin sırası olduğunu veriyor; sırası gelen
 * izinliyse sıradaki geliyor (hepsi izinliyse sıranın kendisi). Elle
 * değiştirilmiş dönem her şeyden önce.
 */
export const sorumlular = (d: Durum, g: GorevTanimi, tarih: string): string[] => {
  const elle = g.degisiklikler?.[donemAnahtari(g, tarih)];
  if (elle) return [elle];
  const l = g.dagilim.kisiler.filter((id) => d.kisiler.some((k) => k.id === id));
  if (g.dagilim.tur === "sabit" || l.length === 0) return l;
  const { periyot, baslangic } = g.dagilim;
  const fark = periyot === "hafta" ? Math.floor(gunFarki(haftaBasi(baslangic), haftaBasi(tarih)) / 7) : gunFarki(baslangic, tarih);
  const sira = ((fark % l.length) + l.length) % l.length;
  for (let i = 0; i < l.length; i++) {
    const id = l[(sira + i) % l.length];
    if (!izinde(d, id, tarih)) return [id];
  }
  return [l[sira]];
};

/** Temel görevin (planın) o günkü sorumluları; Next Day ekranındaki "Bugünün sorumlusu". */
export const temelSorumlular = (d: Durum, t: TemelGorev, tarih: string) => {
  const g = gorevListesi(d).find((x) => x.tur === "temel" && x.temel === t && !x.pasif);
  return g ? sorumlular(d, g, tarih) : [];
};

/** Kişinin o günkü görevleri: önce temel, sonra yan görevler. */
export const kisininGorevleri = (d: Durum, kisiId: string, tarih: string) =>
  gorevListesi(d)
    .filter((g) => !g.pasif && sorumlular(d, g, tarih).includes(kisiId))
    .sort((a, b) => (a.tur === b.tur ? 0 : a.tur === "temel" ? -1 : 1));

/** İş kişinin mi: adıyla verilmiş ya da ekibine (birimine) verilmiş. */
export const isKisinin = (d: Durum, x: Is, kisiId: string) => {
  if (x.kisiler.includes(kisiId)) return true;
  const birim = d.kisiler.find((k) => k.id === kisiId)?.birim;
  return !!birim && !!x.birimler?.includes(birim);
};

/** Kişinin açık işleri (bitmemiş), son tarihe göre. */
export const kisininIsleri = (d: Durum, kisiId: string) =>
  isListesi(d)
    .filter((x) => x.durum !== "bitti" && !x.silindi && isKisinin(d, x, kisiId))
    .sort((a, b) => (a.sonTarih ?? "9").localeCompare(b.sonTarih ?? "9"));

/**
 * Önümüzdeki dönemlerin sorumluları (görev penceresinde önizleme): sırayla
 * işleyen görevde sıranın doğru kurulduğu kaydetmeden görülsün. Dönem gün
 * ya da Cumartesi başlayan hafta.
 */
export const donemOnizlemesi = (d: Durum, g: GorevTanimi, tarih: string, n = 4) => {
  const hafta = g.dagilim.tur === "sirali" && g.dagilim.periyot === "hafta";
  const ilk = hafta ? haftaBasi(tarih) : tarih;
  return Array.from({ length: n }, (_, i) => {
    const bas = gunEkle(ilk, hafta ? i * 7 : i);
    return { bas, bit: hafta ? gunEkle(bas, 6) : bas, kisiler: sorumlular(d, g, bas) };
  });
};

/** Görevlerde ve işlerde geçen bütün etiketler (süzgeç ve öneri için). */
export const etiketler = (d: Durum) => [...new Set([...gorevListesi(d).flatMap((g) => g.etiketler), ...isListesi(d).flatMap((x) => x.etiketler)])].sort((a, b) => a.localeCompare(b));

/** "a, b ; c" → temiz etiket listesi. */
export const etiketAyir = (metin: string) => [...new Set(metin.split(/[,;،]/).map((x) => x.trim()).filter(Boolean))];
