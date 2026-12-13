import { ct } from "./cikti";
import { ciktiDili } from "./ornekDili";
import { gunAy } from "./dil";
import { bugun, gunEkle } from "./tarih";
import { OZEL_SIRASI, eskiOzelPaket, type CanliYayin, type Durum, type Gorevlendirme, type Nafize, type OzelDurum, type OzelIz, type OzelPaketOnerisi, type OzelYayin, type Paket, gelismeProgrami, type ProgramSatiri } from "./veri";

/**
 * Özel yayının okuma kuralları: aşamaların sırası, hangi kalem bitti,
 * hangisi bekliyor, hangisi gecikti. Saklanmıyor; ekran, yönetici paneli ve
 * ana sayfa aynı sayıyı kayıttan hesaplıyor. İptal edilen kalem ne yapılan
 * ne yapılacak.
 */

/*
 * Kontrol listesi: aşamalar sırayla işaretleniyor, durum son işaretlenen.
 * Yalnız sıradaki işaretlenir, yalnız sonuncu geri alınır: atlanan aşama
 * kimin yaptığını göstermezdi.
 */
export const isaretli = <T extends string>(sira: readonly T[], simdi: T, adim: T) => sira.indexOf(simdi) >= sira.indexOf(adim);
/** Aşamayı kim, ne zaman işaretledi: izdeki son "durum" kaydı. */
export const isaretIzi = (iz: OzelIz[] | undefined, adim: string) => [...(iz ?? [])].reverse().find((x) => x.olay === "durum" && x.durum === adim);
export const asamaNotlari = (iz: OzelIz[] | undefined, adim: string) => (iz ?? []).filter((x) => x.olay === "not" && x.asama === adim);

export type OzelKalemTuru = "nafize" | "paket" | "gorev" | "madde";
export const OZEL_KALEM_TURLERI: OzelKalemTuru[] = ["nafize", "paket", "gorev", "madde"];

export interface OzelKalemi {
  tur: OzelKalemTuru;
  id: string;
  /** İçerik (Arapça): nafizenin başlığı, paketin başlığı, talebin metni… */
  ad: string;
  sonTarih?: string;
  bitti: boolean;
  /** İşi yapan kişi (muhabir, hazırlayan, görevli). */
  kisiId?: string;
}

/** Nafizenin başlığı kurumun yazımıyla, her arayüz dilinde Arapça: "25 أكتوبر - تل أبيب - 10G". */
export const nafizeBasligi = (n: Pick<Nafize, "tarih" | "yer"> & { saat?: string; saatGmt?: string; bitisGmt?: string }) => {
  const kisa = (x?: string) => (x ? `${x.endsWith(":00") ? String(Number(x.slice(0, 2))) : x}G` : "");
  const bas = kisa(n.saatGmt ?? n.saat);
  const bit = kisa(n.bitisGmt);
  const saat = bas && bit ? `${bas}-${bit}` : bas;
  return [gunAy(n.tarih, ciktiDili()), n.yer, saat].filter(Boolean).join(" - ");
};

/*
 * Paketin aşamaları: önerildi (plan) → onaylandı → görevlendirildi
 * (muhabir ya da hazırlayan) → hazırlanıyor → hazır. Saklanmıyor; önerinin
 * durumundan ve paketin kendisinden.
 */
export const OZEL_PAKET_ASAMALARI = ["plan", "onayli", "gorevli", "hazirlaniyor", "hazir"] as const;
export type OzelPaketAsamasi = (typeof OZEL_PAKET_ASAMALARI)[number];
export const ozelPaketAsamasi = (p: Paket): OzelPaketAsamasi =>
  p.durum === "tamamlandi" ? "hazir" : p.durum === "taslak" ? "plan" : !(p.muhabirId ?? p.hazirlayanId) || p.ozelGorevBekliyor ? "onayli" : p.ozelBasladi ? "hazirlaniyor" : "gorevli";

/*
 * Muhabirin özel yayın görevleri: Planlama "Görevlendirildi"yi işaretlemiş
 * dış paketler. Görev bildirimi "görevlendirdi" diyor; muhabir onu
 * Görevlendirmelerim'de arıyordu, orada yalnız saha görevlendirmeleri vardı.
 * Biten görev yalnız sayfada (geçmiş), İşlerim'deki kartta değil.
 */
export const ozelGorevleri = (d: Pick<Durum, "paketler">, kisiId: string, bitenler = false): Paket[] =>
  d.paketler
    .filter((p) => eskiOzelPaket(p) && p.muhabirId === kisiId && !p.ozelGorevBekliyor && (p.durum === "onaylandi" || (bitenler && p.durum === "tamamlandi")))
    .sort((a, b) => (a.sonTarih ?? "").localeCompare(b.sonTarih ?? ""));

/*
 * Özel yayının paket satırları: öneriler (onaylanınca paketiyle) ve
 * önerisiz paketler (öneri kaydından önce doğrudan açılmış olanlar).
 */
export interface OzelPaketSatiri {
  oneri?: OzelPaketOnerisi;
  paket?: Paket;
  id: string;
  baslik: string;
  kaynak: "inhouse" | "dis";
  muhabirId?: string;
  sonTarih?: string;
  asama: OzelPaketAsamasi;
  iz: OzelIz[];
}
export const ozelPaketSatirlari = (o: OzelYayin, d: Pick<Durum, "paketler">): OzelPaketSatiri[] => {
  const paketler = d.paketler.filter((p) => p.ozelId === o.id && p.durum !== "iptal");
  // Paketi yeni içeriğe çevrilmiş öneri (eylemler.ts → ozelEskiPaketleriCevir) içerikler listesinde.
  const oneriler = (o.paketOnerileri ?? []).filter((x) => !paketler.some((y) => y.id === x.paketId && !eskiOzelPaket(y))).map((x): OzelPaketSatiri => {
    const p = paketler.find((y) => y.id === x.paketId);
    return { oneri: x, paket: p, id: x.id, baslik: p?.baslik ?? x.baslik, kaynak: x.kaynak, muhabirId: p?.muhabirId ?? x.muhabirId, sonTarih: p?.sonTarih ?? x.sonTarih, asama: p ? ozelPaketAsamasi(p) : x.durum === "oneri" ? "plan" : "onayli", iz: x.iz };
  });
  const bagli = new Set((o.paketOnerileri ?? []).map((x) => x.paketId));
  // Yeni düzenin içerikleri (doğrudan görev) ayrı listede: `ozelIcerikleri`.
  const yalniz = paketler.filter((p) => !bagli.has(p.id) && eskiOzelPaket(p)).map((p): OzelPaketSatiri => ({ paket: p, id: p.id, baslik: p.baslik, kaynak: p.ozelKaynak ?? "dis", muhabirId: p.muhabirId, sonTarih: p.sonTarih, asama: ozelPaketAsamasi(p), iz: [] }));
  return [...oneriler, ...yalniz];
};

/* Yeni düzenin içerikleri: doğrudan görevle açılmış paketler, yayın gününe ve teslimine göre. */
export const ozelIcerikleri = (d: Pick<Durum, "paketler">, id: string): Paket[] =>
  d.paketler
    .filter((p) => p.ozelId === id && !eskiOzelPaket(p) && p.durum !== "iptal")
    .sort((a, b) => (a.yayinGunu ?? "").localeCompare(b.yayinGunu ?? "") || (a.sonTarih ?? "").localeCompare(b.sonTarih ?? ""));

/*
 * Ekrandaki içerik listesinde iş durumuna göre sıra (kullanıcı: en üstte
 * tamamlananlar, sonra üretimdekiler, en altta başlanmamışlar). Aynı
 * durumdakiler teslim sırasında kalır; çıktı belgesi bu sırayı kullanmıyor.
 */
export const ozelIcerikSirasi = (p: Pick<Paket, "durum">): number => (p.durum === "tamamlandi" ? 0 : p.durum === "uretimde" ? 1 : 2);

/* Nafizeler: özel yayının canlı yayınları (veri.ts → CanliYayin.ozelId), gün ve GMT saat sırasıyla. */
export const ozelNafizeleri = (d: Pick<Durum, "canliYayinlar">, ozelId: string): CanliYayin[] =>
  d.canliYayinlar.filter((c) => c.ozelId === ozelId).sort((a, b) => `${a.tarih} ${a.saatGmt || "99"}`.localeCompare(`${b.tarih} ${b.saatGmt || "99"}`));

/* Nafize hazır: yayınlandı ya da rezervasyonu ve yeri hazır. */
export const nafizeHazir = (c: CanliYayin) => c.sonuc?.durum === "yapildi" || (!!c.rezervasyon && !!c.yerHazir);

export const ozelGorevlendirmeleri = (d: Pick<Durum, "gorevlendirmeler">, id: string): Gorevlendirme[] => d.gorevlendirmeler.filter((g) => g.ozelId === id);

/** Görevlendirmenin genel aşaması: News Gathering onaylayana dek planlama, sonra hazır. */
export const gorevHazir = (g: Gorevlendirme) => g.durum !== "talep";

export const ozelKalemleri = (o: OzelYayin, d: Pick<Durum, "paketler" | "gorevlendirmeler" | "canliYayinlar">): OzelKalemi[] => [
  ...ozelNafizeleri(d, o.id).map((n) => ({ tur: "nafize" as const, id: n.id, ad: nafizeBasligi(n), sonTarih: n.tarih, bitti: nafizeHazir(n), kisiId: n.muhabirId })),
  ...ozelIcerikleri(d, o.id).map((p) => ({ tur: "paket" as const, id: p.id, ad: p.baslik, sonTarih: p.sonTarih, bitti: p.durum === "tamamlandi", kisiId: p.muhabirId })),
  ...ozelPaketSatirlari(o, d).map((p) => ({ tur: "paket" as const, id: p.id, ad: p.baslik, sonTarih: p.sonTarih, bitti: p.asama === "hazir", kisiId: p.muhabirId ?? p.paket?.hazirlayanId })),
  // Dış görevlendirme News Gathering'in onayından geçince hazır: iş artık sahada.
  ...ozelGorevlendirmeleri(d, o.id).map((g) => ({ tur: "gorev" as const, id: g.id, ad: g.yer, sonTarih: g.baslangic, bitti: gorevHazir(g), kisiId: g.kisiId })),
  ...o.hazirlik.map((h) => ({ tur: "madde" as const, id: h.id, ad: h.metin, sonTarih: h.gun, bitti: h.tamam })),
];

export const gecikti = (k: { bitti: boolean; sonTarih?: string }, gun = bugun()) => !k.bitti && !!k.sonTarih && k.sonTarih < gun;

export interface OzelOzeti {
  toplam: number;
  biten: number;
  geciken: number;
  tur: Record<OzelKalemTuru, { toplam: number; biten: number }>;
}

export const ozelOzeti = (o: OzelYayin, d: Pick<Durum, "paketler" | "gorevlendirmeler" | "canliYayinlar">): OzelOzeti => {
  const kalemler = ozelKalemleri(o, d);
  const tur = Object.fromEntries(OZEL_KALEM_TURLERI.map((t) => [t, { toplam: 0, biten: 0 }])) as OzelOzeti["tur"];
  for (const k of kalemler) {
    tur[k.tur].toplam++;
    if (k.bitti) tur[k.tur].biten++;
  }
  return { toplam: kalemler.length, biten: kalemler.filter((k) => k.bitti).length, geciken: kalemler.filter((k) => gecikti(k)).length, tur };
};

/** Yapılacaklar: son tarihi yakın olan önde, tarihsiz en sonda. */
export const yapilacaklar = (o: OzelYayin, d: Pick<Durum, "paketler" | "gorevlendirmeler" | "canliYayinlar">): OzelKalemi[] =>
  ozelKalemleri(o, d)
    .filter((k) => !k.bitti)
    .sort((a, b) => (a.sonTarih ?? "9999").localeCompare(b.sonTarih ?? "9999"));

/*
 * Planın aşamaları (Planlama, Onay, Uygulama, Teslim) kalktı (kullanıcı: havada kalan, ne işe
 * yaradığı belli olmayan süreçlerdi); yerine "Plana ekle" (eylemler.ts → ozelPlanaEkle). Yayın
 * plana eklenene dek içerikleri ve nafizeleri hiçbir plana geçmez. Onay durumu yalnız eski düzenin
 * paket önerileri için kayıtta.
 */
export const ozelDurum = (o: OzelYayin): OzelDurum => o.durum ?? "hazirlik";
/** Plan onaylandı mı: eski kayıttaki "uygulandı", "hazır" da onaydan sonra. */
export const ozelOnayli = (o: OzelYayin) => isaretli(OZEL_SIRASI, ozelDurum(o), "onayli");
/** Yayın planlarda mı: işaretsiz eski kayıt da. */
export const ozelPlanda = (o: OzelYayin) => !o.planaBekliyor && !o.askida;
/** O günün planına girmez: plana eklenmemiş, ya da askıda ve gün bugün ya da sonrası (geçmiş plan değişmez). */
export const ozelGunPlanDisi = (o: Pick<OzelYayin, "planaBekliyor" | "askida">, gun: string | undefined, bugun: string) =>
  !!o.planaBekliyor || (!!o.askida && (!gun || gun >= bugun));

type OzelKaynak = Pick<Durum, "paketler" | "gorevlendirmeler" | "canliYayinlar">;

/*
 * Günlük program: yayının her günü için nafizeler (saat sırasıyla), o gün
 * yayınlanacak içerikler, o gün sahada olan görevlendirmeler ve o güne
 * yazılmış yapılacak maddeler. Saklanmıyor, kayıtlardan güne göre okunuyor.
 */
export const ozelGunu = (o: OzelYayin, d: OzelKaynak, gun: string) => ({
  nafizeler: ozelNafizeleri(d, o.id).filter((n) => n.tarih === gun),
  icerikler: [...ozelIcerikleri(d, o.id).filter((p) => p.yayinGunu === gun), ...ozelPaketSatirlari(o, d).filter((x) => x.sonTarih === gun).map((x) => x.paket).filter((p): p is Paket => !!p)],
  gorevler: ozelGorevlendirmeleri(d, o.id).filter((g) => g.baslangic <= gun && (g.bitis ?? g.baslangic) >= gun),
  maddeler: o.hazirlik.filter((h) => h.gun === gun),
  sunucular: (o.sunucular ?? []).filter((x) => x.gun === gun),
});

/* Yayının günleri: künyedeki aralık; aralığın dışına düşen nafize, içerik ya da madde de kendi günüyle girer, kaybolmasın. */
export const yayinGunleri = (o: OzelYayin, d: OzelKaynak): string[] => {
  const gunler = new Set<string>();
  const son = o.bitis && o.bitis > o.tarih ? o.bitis : o.tarih;
  for (let g = o.tarih, i = 0; g <= son && i < 62; g = gunEkle(g, 1), i++) gunler.add(g);
  for (const n of ozelNafizeleri(d, o.id)) if (n.tarih) gunler.add(n.tarih);
  for (const p of ozelIcerikleri(d, o.id)) if (p.yayinGunu) gunler.add(p.yayinGunu);
  for (const h of o.hazirlik) if (h.gun) gunler.add(h.gun);
  for (const x of o.sunucular ?? []) gunler.add(x.gun);
  return [...gunler].sort();
};

/** Yayın bitti mi: son günü geçmiş özel yayın listede arşive iniyor. */
export const ozelGecti = (o: OzelYayin, gun = bugun()) => (o.bitis ?? o.tarih) < gun;

/* Günün genel planı: değiştirildiyse o günün metni, yoksa yayının genel planı. */
/* Günün SCHEDULE'u saat sırasıyla, boş satırsız (Next Day gelişmesinin kuralı: gelismeProgrami). */
export const ozelGunProgrami = (o: Pick<OzelYayin, "programlar">, gun: string): ProgramSatiri[] => gelismeProgrami({ program: o.programlar?.[gun] });
export const ozelGunPlani = (o: Pick<OzelYayin, "aciklama" | "gunPlanlari">, gun: string): string => o.gunPlanlari?.[gun]?.trim() || o.aciklama?.trim() || "";

/* Yayının kaçıncı günü (1'den), Arapça sıra sayısıyla: "اليوم الأول"… */
const SIRA_AR = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس", "السابع", "الثامن", "التاسع", "العاشر"];
export const ozelGunSirasi = (o: Pick<OzelYayin, "tarih">, gun: string): number => Math.round((Date.parse(gun + "T12:00:00Z") - Date.parse(o.tarih + "T12:00:00Z")) / 864e5) + 1;
export const ozelGunSirasiAr = (o: Pick<OzelYayin, "tarih">, gun: string): string => {
  const n = ozelGunSirasi(o, gun);
  if (ciktiDili() !== "ar") return ct("اليوم {n}").replace("{n}", String(n));
  return n >= 1 && n <= SIRA_AR.length ? `اليوم ${SIRA_AR[n - 1]}` : `اليوم ${n}`;
};

/* Belgede günün nafize başlığı: tarih yok (gün zaten belli), yer ve saat. */
export const nafizeGunBasligi = (n: Pick<Nafize, "yer"> & { saat?: string; saatGmt?: string; bitisGmt?: string }) => {
  const kisa = (x?: string) => (x ? `${x.endsWith(":00") ? String(Number(x.slice(0, 2))) : x}G` : "");
  const bas = kisa(n.saatGmt ?? n.saat);
  const bit = kisa(n.bitisGmt);
  return [n.yer, bas && bit ? `${bas}-${bit}` : bas].filter(Boolean).join(" - ");
};
