import { sehirUlkesi } from "./etiketler";
import { kisiBugunDurumu } from "./muhabirIletisim";
import { gunEkle, yerelGun } from "./tarih";
import { muhabirler, type Durum, type Fikra, type Kisi, type Ulke } from "./veri";

/*
 * Fikranın okuma kuralları (veri.ts → Fikra; kullanıcı: kalıcı değil, sürekli değişen şeyler).
 * Saf: kayıt eylemler.ts'te (fikraGonder, fikraCevapla, fikralariTemizle).
 *
 * - Ömür: varsayılan bir gün, Planlama göndermeden "3 gün" seçebilir (yaklaşan seçim gibi).
 * - Muhabir başına günde en çok FIKRA_GUNLUK fikra: fikra yağmuru görmezden gelinir.
 * - Aynı haber aynı muhabire süresi dolmadan ikinci kez gitmez (adres ya da başlık aynı).
 * - Süresi dolan arşive girmez: iki gün sonra kayıttan silinir; muhabirin raporunda sayılmaz.
 * - Telefon gece çalmaz (İstanbul 08:00–22:00 dışında yalnız zil).
 */
export const FIKRA_SURELERI = [1, 3] as const;
export type FikraSuresi = (typeof FIKRA_SURELERI)[number];
export const FIKRA_GUNLUK = 5;
export const FIKRA_SILME_GUNU = 2;
const IST_MS = 3 * 3600_000;
const istSaat = (an: number) => new Date(an + IST_MS).getUTCHours();
export const fikraTelefonSaati = (an: number) => istSaat(an) >= 8 && istSaat(an) < 22;

export const fikraAktif = (f: Fikra, an: number) => !f.cevap && Date.parse(f.bitis) > an;

/** Muhabirin ekranındaki fikralar: süresi dolmamış, cevaplanmamış; en yeni üstte. */
export const aktifFikralar = (d: Pick<Durum, "fikralar">, kisiId: string, an: number): Fikra[] =>
  (d.fikralar ?? []).filter((f) => f.kisiId === kisiId && fikraAktif(f, an)).sort((a, b) => b.zaman.localeCompare(a.zaman));

/** Planlama'nın gördüğü: bugün gönderilenler (geçmiş birikmez). */
export const bugunGonderilenler = (d: Pick<Durum, "fikralar">, b: string): Fikra[] =>
  (d.fikralar ?? []).filter((f) => yerelGun(f.zaman) === b).sort((a, b) => b.zaman.localeCompare(a.zaman));

const ayniHaber = (f: Pick<Fikra, "adres" | "baslik">, g: Pick<Fikra, "adres" | "baslik">) =>
  (!!f.adres && f.adres === g.adres) || f.baslik.trim() === g.baslik.trim();

export type FikraEngeli = "izinde" | "zaten" | "sinir" | "";
/** Muhabire bu fikra şimdi gidebilir mi; gidemezse neden (pencerede satırın yanında yazar). */
export const fikraEngeli = (d: Durum, m: Kisi, g: Pick<Fikra, "adres" | "baslik">, an: number, b: string): FikraEngeli => {
  if (kisiBugunDurumu(d, m, b) === "izinli") return "izinde";
  const onun = (d.fikralar ?? []).filter((f) => f.kisiId === m.id);
  if (onun.some((f) => Date.parse(f.bitis) > an && ayniHaber(f, g))) return "zaten";
  if (onun.filter((f) => yerelGun(f.zaman) === b).length >= FIKRA_GUNLUK) return "sinir";
  return "";
};

/** Haberin ülkelerindeki muhabirler: pencerede önce ve seçili gelir. Hesapsız muhabir uygulamayı açmıyor, dışarıda. */
export const fikraMuhabirleri = (d: Durum, ulkeler: readonly Ulke[]) => {
  const hepsi = muhabirler(d).filter((k) => !k.pasif && !k.hesapsiz);
  const bolgede = hepsi.filter((k) => ulkeler.includes(sehirUlkesi(k.sehir, d)));
  return { bolgede, digerleri: hepsi.filter((k) => !bolgede.includes(k)) };
};

export const fikraBitisi = (an: number, gun: FikraSuresi) => new Date(an + gun * 86_400_000).toISOString();
export const fikraSilinir = (f: Fikra, b: string) => yerelGun(f.bitis) < gunEkle(b, -FIKRA_SILME_GUNU);
