import { birimAdi, birimAdiDilde, gorevAdiDilde, type Yapi } from "./yapi";
import { sehirAdi } from "./etiketler";
import { DILLER, metin, yaz, type Anahtar, type Dil } from "./dil";
import type { Durum, Kisi } from "./veri";
import { oneriGorebilir, paketGorebilir } from "./yetki";
import { kisiEslestir } from "./kisiEslestir";
import { sade } from "./sade";

/**
 * Aramanın kuralları: arama penceresi (bilesenler/KomutPaleti.tsx) ve
 * takvimin süzgeci aynı normalleştirmeyi kullanıyor. Saf; ekran yalnız
 * sonucu çiziyor.
 */

export { sade } from "./sade";

/** Sorgunun her sözcüğü metinde geçiyor mu; boş sorgu her şeye uyar. */
export const sozcuklerUyar = (samanlik: string, sorgu: string) => {
  const sozcukler = sade(sorgu).split(/\s+/).filter(Boolean);
  const metinSade = sade(samanlik);
  return sozcukler.every((s) => metinSade.includes(s));
};

/* Arapça arayüzdeki kullanıcı "Weekly" de yazsa bulsun: adlar üç dilde aranıyor. */
export const ucDilde = (k: Anahtar) => DILLER.map((d) => metin(k, d)).join(" ");

/* Kayıt araması tek harfle bütün listeyi döker; sayfa adları için tek harf yeter. */
export const KAYIT_EN_AZ = 2;

export interface KayitSonucu {
  id: string;
  tur: "paket" | "oneri" | "kisi";
  ust: string;
  metin: string;
  /** Arapça içerik (başlık): ekranda <Icerik>; kişi adı içerik değil. */
  icerik: boolean;
  /** Kişi adı birebir değil, yazım ya da ses benzerliğiyle bulundu (kisiEslestir.ts). */
  tahmini?: boolean;
  href: string;
}

/**
 * Paket, öneri ve kişi araması. Yalnız kişinin görebildikleri: muhabir
 * başka muhabirin paketini aramayla da bulamıyor, kişi listesini hiç
 * aramıyor.
 */
export function kayitAra(d: Durum, ben: Kisi, sorgu: string, dil: Dil): KayitSonucu[] {
  if (sade(sorgu).trim().length < KAYIT_EN_AZ) return [];
  const uyar = (...parcalar: (string | undefined)[]) => sozcuklerUyar(parcalar.filter(Boolean).join(" "), sorgu);
  const kisiAdlari = (k?: Kisi) => (k ? DILLER.map((x) => yaz(k.ad, x)).join(" ") : "");
  return [
    ...d.paketler
      .filter((p) => paketGorebilir(ben, p, d) && uyar(p.baslik, p.kod, kisiAdlari(d.kisiler.find((k) => k.id === p.muhabirId))))
      .slice(0, 6)
      .map((p): KayitSonucu => ({ id: p.id, tur: "paket", ust: p.kod, metin: p.baslik, icerik: true, href: `#/paketler/${p.id}` })),
    ...d.oneriler
      .filter((o) => oneriGorebilir(ben, o) && uyar(o.haberBasligi, o.paketBasligi, o.gelisme))
      .slice(0, 4)
      .map((o): KayitSonucu => ({ id: o.id, tur: "oneri", ust: metin("oneri", dil), metin: o.haberBasligi, icerik: true, href: `#/oneriler/${o.id}` })),
    ...(ben.birim === "muhabir" ? [] : kisiSonuclari(d, sorgu, uyar, kisiAdlari)),
  ];
}

/*
 * Kişi: önce adında sorgunun bütün sözcükleri geçenler; hiç yoksa yazım ya da ses benzerliğiyle
 * (kullanıcı: "Neciye" yazınca "Veciye" bulunmuyordu) en çok üç aday, "tahmini" işaretli.
 */
const kisiSonuclari = (d: Durum, sorgu: string, uyar: (...p: (string | undefined)[]) => boolean, kisiAdlari: (k?: Kisi) => string): KayitSonucu[] => {
  const sonuc = (k: Kisi, tahmini = false): KayitSonucu => ({ id: k.id, tur: "kisi", ust: birimAdi(k.birim), metin: yaz(k.ad, "ar"), icerik: false, href: `#/muhabirler/${k.id}`, ...(tahmini && { tahmini }) });
  const tam = d.kisiler.filter((k) => uyar(kisiAdlari(k))).slice(0, 4);
  if (tam.length) return tam.map((k) => sonuc(k));
  return kisiEslestir(d.kisiler.filter((k) => !k.pasif), sorgu, 3).map((x) => sonuc(x.kisi, x.tur === "tahmini"));
};

/*
 * Kişi araması (Organizasyon › Kişiler): ad üç dilde, e-postalar, birim, ünvan ve şehir, aramanın
 * normalleştirmesiyle ("احمد" "أحمد"i buluyor). Önce yalnız ad ve e-posta, büyük-küçük harfle
 * aranıyordu: hemzesiz yazım, "planlama", "Kahire" boş dönüyordu.
 */
export const kisiAramaMetni = (k: Kisi, d: Durum | null, y?: Yapi) =>
  [
    ...DILLER.map((x) => yaz(k.ad, x)),
    k.eposta,
    k.kurumEposta,
    ...DILLER.map((x) => birimAdiDilde(k.birim, x, y)),
    ...DILLER.map((x) => gorevAdiDilde(k.gorev, x, y)),
    ...(k.sehir ? DILLER.map((x) => sehirAdi(k.sehir, x, d)) : []),
  ]
    .filter(Boolean)
    .join(" ");

/* Latin yazımda sözcük sonundaki t/d aynı sayılıyor: kurum adları iki türlü yazıyor (Ahmet/Ahmed, Mehmet/Mehmed). */
const latinYakin = (s: string) => sade(s).replace(/t(?![\p{L}\p{N}])/gu, "d");

export const kisiUyar = (k: Kisi, sorgu: string, d: Durum | null, y?: Yapi) => {
  const sozcukler = latinYakin(sorgu).split(/\s+/).filter(Boolean);
  const metinSade = latinYakin(kisiAramaMetni(k, d, y));
  return sozcukler.every((s) => metinSade.includes(s));
};
