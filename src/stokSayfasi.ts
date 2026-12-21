import { stokDurumu } from "./akis";
import { bitmisMi, bitmisTarihi, surenPaketGunu } from "./bitmisPaket";
import { oneriHaftada, oneriPlanGunu } from "./oneriPlanlari";
import { oneriSekmesi } from "./oneriSekmeleri";
import { bugun, gunEkle, gunFarki, haftaBasi, planlananHafta } from "./tarih";
import { MASA_KOLLARI, ozelIcerikMi, type Durum, type HaftalikKalem, type IcerikTuru, type Kisi, type NextDayPlan, type Oneri, type Paket } from "./veri";
import { planIcerikDuzenler } from "./yetki";

/*
 * Stok haberler / Programlar sayfası (kullanıcı: Programlar'ın kutucuklu
 * tasarımı; orada çalışan bir yandan gelecek haftanın tekliflerini topluyor,
 * bir yandan daha önce planladığının üretimini izliyor, bir yandan stoktaki
 * paketleri kontrol edip planlara ekliyor; listeler tarihe ya da muhabire
 * göre). Saf kurallar, saklanmaz; ekran ekranlar/StokSayfasi.tsx.
 */

export const STOK_BOLUMLERI = ["teklifler", "uretim", "stokta", "ozel", "programlar", "arsiv"] as const;
export type StokBolumu = (typeof STOK_BOLUMLERI)[number];

/* --- Teklifler: gelecek haftanın Weekly'si --- */

/*
 * Tekliflerin toplandığı hafta: Perşembe toplantısı gelecek haftayı (Cumartesi
 * başlar) kesinleştiriyor; o hafta kesinleştiyse toplama bir sonrakine geçer.
 */
export const teklifHaftasi = (d: Pick<Durum, "haftalik">, b: string): string => {
  const gelecek = planlananHafta(b);
  return d.haftalik.some((h) => h.baslangic === gelecek && h.durum === "kesinlesti") ? gunEkle(gelecek, 7) : gelecek;
};

/*
 * Stok ve programlara düşen (kullanıcının kuralı: "Feature olarak seçilenler,
 * programlara, ekonomiye, spora yani haber dışına gelen teklifler, özel yayın
 * içinde açılan içerikler"). Haber kolu günü olmasa da düşmez: haftalık plan
 * ve önerileri stoktan ayrı. Kol değişince (öneride, Weekly kaleminde) yeri de
 * değişir; paket doğduktan sonra kolu değişmiyor.
 */
export const stokKolu = (tur: IcerikTuru) => tur !== "haber";
/* Saha görevli öneri kolu ne olursa olsun Stok'un teklifi (kullanıcı: görevlendirme olarak gönderilen öneri doğrudan Stok'a düşsün). */
export const stokTeklifiMi = (o: Oneri) => stokKolu(o.tur) || !!o.saha;
/*
 * Teslimi yakın masa önerisi günlüğe düşer (kullanıcı: Spor, Ekonomi, Programlar önerileri Stok'a düşüyor, bu
 * mantıklı; ama teslimi gelecek haftaya kalmıyorsa Next Day'e düşsün): masa kolunda, muhabirin, olay günü
 * olan, saha görevi olmayan öneri; teslimi (yoksa olay günü) bu haftanın son gününe dek. Next Day'in
 * adaylarında zaten (oneriPlanlari.ts → gelismeOneriAdaylari); Stok'ta görünmez. Weekly kalemi olan iş
 * kalemin yolunda (stokTablosu.ts → tabloSatirlari önce kalemi sorar).
 */
export const gunlugeDuserMi = (o: Oneri, gun = bugun()): boolean => {
  const teslim = o.teslimTahmini ?? o.hedefTarih;
  return MASA_KOLLARI.includes(o.tur) && !o.saha && !!o.muhabirId && !o.talimatVeren && !!o.hedefTarih && !!teslim && teslim < gunEkle(haftaBasi(gun), 7);
};

/* Stok sayfasında görünen paket: haber kolunun eski stok paketleri (günsüz haber, Next Day'de hazıra alınan, plansız görev) burada değil. */
export const stokSayfasinda = (p: Paket) => stokKolu(p.tur) || !!p.ozelId;

/*
 * Haftaya gelen, kararı bekleyen teklifler: Öneriler'in "Karar bekleyen"
 * kuralı (gündeme ya da plana girmiş, sırası başkasında, arşivdeki değil;
 * oneriSekmeleri.ts). Gündeme eklenen teklif listeden düşer, gündemin
 * kalemlerinde görünür.
 */
export const haftaTeklifleri = (d: Durum, hafta: string, b: string): Oneri[] =>
  d.oneriler.filter((o) => oneriHaftada(o, { baslangic: hafta }) && oneriSekmesi(d, o, b) === "karar");

/** Haftanın "Stok ve programlar" bölümündeki kalemler (günü olmayan). */
export const haftaStokKalemleri = (d: Pick<Durum, "haftalik">, hafta: string): HaftalikKalem[] =>
  d.haftalik.find((h) => h.baslangic === hafta)?.kalemler.filter((k) => stokKolu(k.tur)) ?? [];

/** Teklifin listedeki günü: plana girdiyse planın günü, yoksa ilk günü; yalnız haftası olan günsüz. */
export const teklifGunu = (o: Oneri): string | undefined => oneriPlanGunu(o) ?? o.haftaGunu;

/* --- Üretim: daha önce planlananın takibi --- */

/*
 * Üretime alınacak: onaylı, akışa girmemiş (stok ekibi "Üretime al"ı yapacak).
 * Üretimde: akışta, plansız görevde muhabirde, özel yayın dosyası
 * hazırlanırken. Kural stokDurumu'ndan (akis.ts), listeler ayrışmasın.
 */
export const URETIM_ALANLARI = ["alinacak", "uretimde"] as const;
export type UretimAlani = (typeof URETIM_ALANLARI)[number];
export const uretimAlani = (p: Paket): UretimAlani | null => {
  // Özel yayının içeriği kendi kutusunda (Special Coverage), burada ikinci kez değil.
  if (ozelIcerikMi(p) || !stokSayfasinda(p)) return null;
  const s = stokDurumu(p);
  return s === "bekliyor" ? "alinacak" : s === "uretimde" ? "uretimde" : null;
};

/* --- Stokta: kontrol ve planlara ekleme --- */

/*
 * Stokta yalnız plana alınmamış paket: Next Day'in hazır paketlerine giren paket o an
 * arşive geçer (kullanıcı; eylemler.ts → hazirYayiniEsitle). Önce "Plana alınan" ayrı
 * alandı, plan onaylanana dek paket stokta bekliyordu.
 */
export const stoktaMi = (p: Paket): boolean => !ozelIcerikMi(p) && stokSayfasinda(p) && stokDurumu(p) === "stokta";

/** Stoka girdiği gün (bitişi) ve o günden bu yana geçen gün: uzun bekleyen gözden kaçmasın. */
export const stoktaGun = (p: Paket, b: string) => Math.max(0, gunFarki(bitmisTarihi(p), b));
/** Bu kadar gündür stokta bekleyen paket uyarı renginde (bayatlıyor). */
export const STOK_BAYAT_GUN = 14;

/*
 * Stoktaki paketin eklenebileceği Next Day planları: bugün ve sonrası,
 * içeriği düzenlenebilen (taslak, toplantıda; hazirPaketEkle de bunu sorar).
 */
export const eklenebilirPlanlar = (d: Pick<Durum, "planlar">, ben: Kisi, b: string): NextDayPlan[] =>
  d.planlar.filter((p) => p.tarih >= b && planIcerikDuzenler(ben, p)).sort((x, y) => x.tarih.localeCompare(y.tarih));

/* --- Arşiv: yayınlanan ve yapılmayan stok paketleri --- */

export const STOK_ARSIV_ALANLARI = ["yayinlandi", "yapilmadi"] as const;
export type StokArsivAlani = (typeof STOK_ARSIV_ALANLARI)[number];
export const stokArsivAlani = (p: Paket): StokArsivAlani | null =>
  ozelIcerikMi(p) || !stokSayfasinda(p) ? null : stokDurumu(p) === "yayinlandi" ? "yayinlandi" : (p.stok || p.ozelId) && p.durum === "iptal" ? "yapilmadi" : null;
export const arsivTarihi = (p: Paket): string => (p.yayinlandi?.tarih ?? p.yapilmadi?.zaman ?? p.reddedildi?.zaman ?? p.guncelleme).slice(0, 10);

/*
 * İş durumu sırası (kullanıcı: özel yayının içeriklerindeki gibi stokta da en
 * üstte tamamlananlar, sonra üretimdekiler, en altta başlanmamışlar): her
 * grubun içinde ikinci ölçüt, tarih sırası aynı durumdakiler arasında kalır.
 */
export const paketIsSirasi = (p: Paket): number => (bitmisMi(p) ? 0 : p.durum === "uretimde" ? 1 : 2);

/* --- Sıralama: tarih ya da muhabir (kullanıcı) --- */

export const STOK_SIRALARI = ["tarih", "muhabir"] as const;
export type StokSirasi = (typeof STOK_SIRALARI)[number];
export type GrupBirimi = "gun" | "hafta" | "ay";

export interface StokGrubu<T> {
  /** Tarihte gün, haftanın Cumartesi'si ya da ay (YYYY-MM-DD / YYYY-MM), muhabirde kişinin kimliği; "" günsüz ya da muhabirsiz. */
  anahtar: string;
  liste: T[];
}

/*
 * Listeler gruplu: tarihte teklifler gün gün (tek haftanın içinde), paketler
 * hafta hafta (gün gün tek kartlık gruplar ekranın yarısını boş bırakıyordu),
 * arşiv ay ay; günsüz sonda, süren pakette (`bosOnce`) başta: teslim günü
 * belirlenmemiş paket iş bekliyor. İleriye bakan listede (teklif, üretim)
 * yakından uzağa, geriye bakanda (stok, arşiv) yeniden eskiye. Muhabirde adına
 * göre, her grubun içinde aynı tarih sırası; muhabirsiz (in-house) sonda.
 */
export const grupla = <T>(
  liste: T[],
  sira: StokSirasi,
  s: {
    tarih: (x: T) => string | undefined;
    kisi: (x: T) => string | undefined;
    ad: (id: string) => string;
    artan: boolean;
    birim?: GrupBirimi;
    dil?: string;
    bosOnce?: boolean;
    /** Grubun içinde iş durumu sırası (paketIsSirasi); aynı durumdakiler tarih sırasında kalır. */
    durum?: (x: T) => number;
  },
): StokGrubu<T>[] => {
  const tarihSirasi = (a: T, b: T) => {
    const x = s.tarih(a) ?? "";
    const y = s.tarih(b) ?? "";
    if (!x !== !y) return !x === !!s.bosOnce ? -1 : 1;
    return s.artan ? x.localeCompare(y) : y.localeCompare(x);
  };
  const gruplar = new Map<string, T[]>();
  for (const x of [...liste].sort(tarihSirasi)) {
    const g = s.tarih(x) ?? "";
    const k =
      sira === "muhabir" ? (s.kisi(x) ?? "") : !g ? "" : s.birim === "ay" ? g.slice(0, 7) : s.birim === "hafta" ? haftaBasi(g.slice(0, 10)) : g.slice(0, 10);
    gruplar.set(k, [...(gruplar.get(k) ?? []), x]);
  }
  const sonuc = [...gruplar.entries()].map(([anahtar, l]) => ({
    anahtar,
    liste: s.durum ? [...l].sort((a, b) => s.durum!(a) - s.durum!(b)) : l,
  }));
  if (sira === "muhabir") sonuc.sort((a, b) => (!a.anahtar !== !b.anahtar ? (a.anahtar ? -1 : 1) : s.ad(a.anahtar).localeCompare(s.ad(b.anahtar), s.dil)));
  return sonuc;
};

/*
 * Paketin listedeki günü: bitmişte bittiği (stoka girdiği) gün; sürende teslim
 * günü (bitmisPaket.ts → surenPaketGunu); yoksa günsüz ("Teslim günü
 * belirlenmedi"). Önce son değişikliğin günü yazılıyordu: teslim günü olmayan
 * paket "20 Kas" gibi anlamsız bir günle duruyordu.
 */
export const stokPaketGunu = (d: Pick<Durum, "planlar">, p: Paket): string | undefined => (bitmisMi(p) ? bitmisTarihi(p) : surenPaketGunu(d, p));
/** Teslim gününe kalan gün (bugün 0, eksi gecikme). */
export const teslimeKalan = (gun: string, b: string) => gunFarki(b, gun);
/** Paketin muhabiri; in-house özel yayın paketinde hazırlayan. */
export const stokPaketKisisi = (p: Paket) => p.muhabirId ?? p.hazirlayanId;

/* --- Special Coverage: özel yayınların içerikleri --- */

/*
 * Özel yayının içerikleri (kullanıcı: burada yapılan paketler stokta "special
 * coverage" olarak da görülsün, takibi buradan da yapılsın). Yayın başına
 * grup, yayının günü yeniden eskiye; süren ve biten ayrı. Saklanmaz.
 */
export const OZEL_STOK_ALANLARI = ["suren", "biten"] as const;
export type OzelStokAlani = (typeof OZEL_STOK_ALANLARI)[number];
/*
 * Yayının sayfasındaki içerik listesiyle aynı kural (ozel.ts → ozelIcerikleri; kullanıcı: özel yayında
 * reddedilen paket Stok'ta da düşsün, iki yer birbirinden bağımsız durmasın): görevi geri alınan
 * (iptal) içerik ikisinde de yok. Önce Stok'ta "biten"de kalıyordu.
 */
export const ozelStokAlani = (p: Paket): OzelStokAlani | null =>
  !ozelIcerikMi(p) || p.durum === "iptal" ? null : p.durum === "onaylandi" || p.durum === "uretimde" ? "suren" : "biten";
