import { kapandiMi, paketKapanisi } from "./paketSonucu";
import { yerelGun } from "./tarih";
import type { BirimId, Durum, Kisi, Paket } from "./veri";
import { izinBirimi } from "./yapi";
import { asamaNotuGorur, kisitliKisi, muhasebeciMi, yonetimdeMi } from "./yetki";

/*
 * Biten paket ince şerit olarak duruyor (kullanıcı: aşama bittikten sonra
 * yalnız başlık, muhabir ve tarih; basınca yapım aşamaları, ilgili birim ne
 * kadar görmesi gerekiyorsa o kadar). Kurallar saf; ekran
 * bilesenler/BitmisPaket.tsx.
 */

/** Yapım yolu kapanmış paket: tamamlandı ya da yapılmadı (onaylı sebepli iptal). Toplantıda reddedilen üretilmedi, şerit değil. */
export const bitmisMi = (p: Paket): boolean => p.durum === "tamamlandi" || (p.durum === "iptal" && !!p.yapilmadi);

export type BitmisSonuc = "yayin" | "stok" | "yapilmadi";

/* Yapılmayan paketin günü kapandığı gün: teslim ya da son değişiklik günü sonucun yanındaki günle tutmuyordu. */
const kapanisZamani = (p: Paket) => (p.yapilmadi ?? p.reddedildi ?? p.devredildi ?? p.iptal)?.zaman.slice(0, 10);
/* Şeritteki tarih: yayınlandığı gün, yoksa yayın saati, teslim ya da son değişiklik. */
export const bitmisTarihi = (p: Paket): string => (p.durum === "iptal" && kapanisZamani(p)) || (p.yayinlandi?.tarih ?? p.yayin ?? p.muhabirTeslimi ?? p.guncelleme).slice(0, 10);

export interface BitmisGorunum {
  /** Aşamanın süresi ve geri gönderme sayısı bu masada görünür mü. */
  sure: (masa?: BirimId) => boolean;
  /** Ekibe özel aşama notları. */
  not: boolean;
  /** Son metin, video ve klip kodu. */
  cikti: boolean;
}

/*
 * Kim ne görür: Planlama ve yönetim her şeyi; masalar (Newsdesk, dil,
 * grafik…) bütün aşamaları ve yapanları, süreyi yalnız kendi aşamalarında;
 * muhabir yolu ve son metni (süre, iade ve ekip notu yok: değerlendirme
 * ekibin işi); Muhasebe yalnız künyeyi (kim, ne zaman).
 */
export const bitmisGorunum = (k: Kisi): BitmisGorunum => {
  if (muhasebeciMi(k)) return { sure: () => false, not: false, cikti: false };
  if (kisitliKisi(k)) return { sure: () => false, not: false, cikti: true };
  const tam = !!k.hesapYoneticisi || izinBirimi(k.birim) === "planlama" || yonetimdeMi(k);
  return {
    sure: (masa) => tam || (!!masa && (k.birim === masa || izinBirimi(k.birim) === masa)),
    not: asamaNotuGorur(k),
    cikti: true,
  };
};

/** Şeridin rengi: süren, biten paketin sonucu ya da iptal (reddedilen, devredilen); adı paketKapanisi'ndan. */
export type SeritTuru = BitmisSonuc | "bekliyor" | "red" | "aktif" | "iptal";
export const paketSeritTuru = (p: Paket): SeritTuru => {
  const k = paketKapanisi(p);
  if (!k) return "aktif";
  if (p.durum === "iptal") return bitmisMi(p) ? "yapilmadi" : "iptal";
  return k.tur === "yayinlandi" ? "yayin" : k.tur === "newsdeskRed" ? "red" : k.tur === "stokta" || k.tur === "hazir" ? "stok" : "bekliyor";
};

/*
 * Süren paketin teslim günü: son gün (stok ve feature teslim günü, plansız
 * görevin günü, özel yayının son tarihi), yoksa planın günü, o da yoksa saatli
 * teslimin günü (sıra paketGunu'nunki); hiçbiri yoksa yok. Gecikme ve
 * muhabirin gün grupları bundan: son değişikliğin günü teslim günü sanılınca
 * teslim günü olmayan paket "geciken" görünüyordu.
 */
export const surenPaketGunu = (d: Pick<Durum, "planlar">, p: Paket): string | undefined =>
  p.sonTarih?.slice(0, 10) ?? d.planlar.find((x) => x.id === p.planId)?.tarih ?? p.planGunu ?? (p.teslim ? yerelGun(p.teslim) : undefined);

/** Şeritte görünen gün: biten pakette bittiği gün, sürende teslim günü, yoksa planın günü. */
export const paketGunu = (d: Pick<Durum, "planlar">, p: Paket): string =>
  // Kısıtlı muhabir planı okuyamıyor: plan bulunamazsa paketin plan günü kopyası (Paket.planGunu).
  kapandiMi(p) ? bitmisTarihi(p) : (p.sonTarih ?? d.planlar.find((x) => x.id === p.planId)?.tarih ?? p.planGunu ?? p.guncelleme).slice(0, 10);
