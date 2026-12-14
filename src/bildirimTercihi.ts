import type { Anahtar } from "./dil";
import type { Hareket } from "./veri";

/*
 * Kişinin bildirim tercihleri (kullanıcı: bildirimlerin içinden isteyen
 * seçsin, ona gelsin). İki kanal ayrı:
 * - Zil: kişinin kendi tarayıcısında hareketlerden süzülüyor (yetki.ts →
 *   bildirimAni); tercih kişinin kendi ayar belgesinde (`Durum.bildirimTercihleri`).
 * - Telefon: başkasının tarayıcısı tetikliyor, kapı veritabanını okuyamıyor;
 *   tercih kapıda kişinin aboneliklerinin içinde (worker/src/bildirim.ts →
 *   telefonAcik), değişince kapıya da yazılıyor.
 * Varsayılanlar tercihten önceki davranış: kimse seçmeden bir şey değişmez.
 */
export const TERCIH_OLAYLARI = ["videoGeldi", "oneri", "sonuc", "mesaj"] as const;
export type TercihOlayi = (typeof TERCIH_OLAYLARI)[number];
export type BildirimKanali = "zil" | "telefon";
export type BildirimTercihi = Partial<Record<`${TercihOlayi}:${BildirimKanali}`, boolean>>;

interface OlayTanimi {
  ad: Anahtar;
  /** Zil kanalı: hangi hareket; yoksa olay zile düşmüyor (mesajın kendi okunmamış sayısı var). */
  hareket?: (h: Hareket) => boolean;
  /** Telefon kanalı varsa varsayılanı (kapıdaki TELEFON_VARSAYILAN ile aynı). */
  telefon?: boolean;
}

export const OLAY_TANIMI: Record<TercihOlayi, OlayTanimi> = {
  // Muhabirin görev postasına yanıtla gönderdiği video da (postaVideo.ts) sistemden gönderdiği de.
  videoGeldi: { ad: "btVideo", hareket: (h) => h.tip === "videoGeldi", telefon: false },
  oneri: { ad: "btOneri", hareket: (h) => h.tip === "oneriGeldi", telefon: true },
  // Muhabirin telefonu kısıtlı: kapıya kişi olayı gönderemiyor, bu olay yalnız zilde.
  sonuc: { ad: "btSonuc", hareket: (h) => h.tip === "paketIsaretlendi" },
  mesaj: { ad: "btMesaj", telefon: true },
};

export const tercihAcik = (t: BildirimTercihi | undefined, olay: TercihOlayi, kanal: BildirimKanali): boolean =>
  t?.[`${olay}:${kanal}`] ?? (kanal === "zil" ? true : !!OLAY_TANIMI[olay].telefon);

/* Hareketin zil olayı (tercih listesindeyse). */
export const zilOlayi = (h: Hareket): TercihOlayi | undefined => TERCIH_OLAYLARI.find((o) => OLAY_TANIMI[o].hareket?.(h));

/* Kapıya giden telefon tercihi: yalnız telefonu olan olaylar, varsayılanla doldurulmuş. */
export const telefonTercihi = (t: BildirimTercihi | undefined): Record<string, boolean> =>
  Object.fromEntries(TERCIH_OLAYLARI.filter((o) => OLAY_TANIMI[o].telefon !== undefined).map((o) => [o, tercihAcik(t, o, "telefon")]));
