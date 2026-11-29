import type { Kisi, MetinParcasi } from "./veri";

/*
 * Parçayı üstlenme (kullanıcı: Script Editor'de iş paylaştırılmıyordu; aynı parçayı iki kişi
 * düzeltirse ilk gönderen geçiyor, ikincinin emeği sessizce kayboluyordu, gerçek kipte aynı anda
 * basılınca biri öbürünün üstüne yazıyordu). Editoryal kontrolde ve dil denetiminde parça metnine
 * ilk dokunanın adına üstlenilir; öbürleri "X düzeltiyor" görür, alanları kapalı. Üstlenme
 * kişinin yazdıkça yenilenir, dokunulmazsa düşer; aşama değişince (gönderilince) kendiliğinden
 * geçersiz. Yönetici devralır. Saf, saklanmaz; üstlenme parçanın kendi kaydında (`ustlenen`).
 */
export const USTLENME_DK = 30;
/* Yazarken üstlenme en çok bu kadar sıklıkla yenilenir: her tuşta kayıt yazılmasın. */
export const YENILEME_DK = 5;

/** Geçerli üstlenen: aynı aşamada ve süresi dolmamış; yoksa undefined. */
export const ustlenenKisi = (parca: Pick<MetinParcasi, "ustlenen" | "asama">, simdi = Date.now()): string | undefined => {
  const u = parca.ustlenen;
  if (!u || u.asama !== parca.asama) return undefined;
  return simdi - Date.parse(u.zaman) < USTLENME_DK * 60_000 ? u.kisiId : undefined;
};

/** Parçayı başkası mı tutuyor (kendisininki sayılmaz). */
export const baskasiUstlendi = (parca: Pick<MetinParcasi, "ustlenen" | "asama">, ben: Pick<Kisi, "id">, simdi = Date.now()): string | undefined => {
  const k = ustlenenKisi(parca, simdi);
  return k && k !== ben.id ? k : undefined;
};

/** Başkasının üstlendiği parçayı devralabilen: yönetici rolü ya da tam yönetici. */
export const parcaDevralabilir = (k: Pick<Kisi, "rol" | "hesapYoneticisi">) => k.rol === "yonetici" || !!k.hesapYoneticisi;

/** Kişinin kendi üstlenmesi yenilenmeli mi (yoksa ya da YENILEME_DK geçtiyse). */
export const ustlenmeYenilenmeli = (parca: Pick<MetinParcasi, "ustlenen" | "asama">, ben: Pick<Kisi, "id">, simdi = Date.now()) =>
  ustlenenKisi(parca, simdi) !== ben.id || simdi - Date.parse(parca.ustlenen!.zaman) >= YENILEME_DK * 60_000;
