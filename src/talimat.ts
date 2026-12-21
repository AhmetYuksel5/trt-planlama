import { gunEkle } from "./tarih";
import type { Durum, Is, Kisi, Paket } from "./veri";

/*
 * Yöneticinin talimatı (iş taksimi kaydı, `Is.talimat`): okuma kuralları, saf. Kullanıcı: bildirimden
 * ayrıntısı açılsın, tek tuşla "bitti" deyip ortadan kalkmasın, birim seçilirken seçilen kişilere daha
 * özel gitsin. Sorumlu seçilen kişiler (yoksa birimin yöneticisi), birim bilgi alır. Kapanış iki adım:
 * sorumlu notuyla teslim eder, veren kabul eder ya da geri gönderir. Eylemler eylemler.ts → talimat*.
 */

export type TalimatDurumu = "okunmadi" | "okundu" | "suruyor" | "gecikti" | "onayBekliyor" | "kapandi";

/** Kişi seçilmeyen talimatın sorumlusu: birimlerin yöneticileri (yoksa birimin herkesi). */
export const varsayilanSorumlular = (d: Pick<Durum, "kisiler">, x: Pick<Is, "kisiler" | "birimler">): string[] => {
  if (x.kisiler.length) return [...x.kisiler];
  const etkin = d.kisiler.filter((k) => !k.pasif && !k.hesapsiz && x.birimler?.includes(k.birim as never));
  const yoneticiler = etkin.filter((k) => k.rol === "yonetici");
  return (yoneticiler.length ? yoneticiler : etkin).map((k) => k.id);
};

export const talimatSorumlulari = (x: Is): string[] => (x.talimat ? (x.sorumlular?.length ? x.sorumlular : x.kisiler) : x.kisiler);

export const talimatSorumlusuMu = (x: Is, kisiId: string) => !!x.talimat && talimatSorumlulari(x).includes(kisiId);

/** Talimatı görebilen: veren, sorumlu, adıyla ya da birimiyle alan, tam yönetici. */
export const talimatiGorebilir = (x: Is, k: Pick<Kisi, "id" | "birim" | "hesapYoneticisi">) =>
  x.olusturan === k.id || talimatSorumlulari(x).includes(k.id) || x.kisiler.includes(k.id) || !!x.birimler?.includes(k.birim as never) || !!k.hesapYoneticisi;

/** Talimatın tek sözcük durumu (salonda ve talimat sayfasında). */
export const talimatDurumu = (x: Is, bugun: string): TalimatDurumu => {
  if (x.durum === "bitti") return "kapandi";
  if (x.teslim) return "onayBekliyor";
  if (x.sonTarih && x.sonTarih < bugun) return "gecikti";
  if (x.durum === "suruyor") return "suruyor";
  return Object.keys(x.okuyanlar ?? {}).some((k) => talimatSorumlulari(x).includes(k)) ? "okundu" : "okunmadi";
};

/** Son tarihe göre renk: geçtiyse gecikti, bugün ya da yarınsa yakın. */
export const sonTarihDurumu = (x: Pick<Is, "sonTarih" | "durum">, bugun: string): "gecikti" | "yakin" | null =>
  !x.sonTarih || x.durum === "bitti" ? null : x.sonTarih < bugun ? "gecikti" : x.sonTarih <= gunEkle(bugun, 1) ? "yakin" : null;

/** Kişinin sorumlu olduğu açık talimatlar: acil önde, sonra son tarih. Yöneticiden şeridi. */
export const acikTalimatlarim = (d: Pick<Durum, "isler">, kisiId: string): Is[] =>
  (d.isler ?? [])
    .filter((x) => x.durum !== "bitti" && talimatSorumlusuMu(x, kisiId))
    .sort((a, b) => Number(!!b.acil) - Number(!!a.acil) || (a.sonTarih ?? "9").localeCompare(b.sonTarih ?? "9") || b.zaman.localeCompare(a.zaman));

/** Verenin talimatları: onay bekleyen önde, sonra açık, kapananlar sonda. */
export const verdigimTalimatlar = (d: Pick<Durum, "isler">, kisiId: string, bugun: string): Is[] => {
  const sira: Record<TalimatDurumu, number> = { onayBekliyor: 0, gecikti: 1, okunmadi: 2, okundu: 3, suruyor: 4, kapandi: 5 };
  return (d.isler ?? []).filter((x) => x.talimat && x.olusturan === kisiId).sort((a, b) => sira[talimatDurumu(a, bugun)] - sira[talimatDurumu(b, bugun)] || b.zaman.localeCompare(a.zaman));
};

/*
 * Hatırlatma gereken (kullanıcı: açana kadar her sabah; son tarih yaklaşınca ya da geçince): açık
 * talimatta okumamış sorumlu, ya da son tarihi yakın/geçmiş ve teslim etmemiş sorumlu. Gün başına bir.
 */
export const hatirlatmalar = (d: Pick<Durum, "isler">, bugun: string): { is: Is; kisiId: string; neden: "okunmadi" | "yakin" | "gecikti" }[] => {
  const l: { is: Is; kisiId: string; neden: "okunmadi" | "yakin" | "gecikti" }[] = [];
  for (const x of d.isler ?? []) {
    if (!x.talimat || x.durum === "bitti" || x.teslim || x.zaman.slice(0, 10) >= bugun) continue;
    const st = sonTarihDurumu(x, bugun);
    for (const k of talimatSorumlulari(x)) {
      if (!x.okuyanlar?.[k]) l.push({ is: x, kisiId: k, neden: "okunmadi" });
      else if (st) l.push({ is: x, kisiId: k, neden: st });
    }
  }
  return l;
};

/*
 * Haber talimatının haberi nerede (salonun tek sözcük sonucu, salon.ts → TALIMAT_SONUCU): 0 Planlama'da,
 * 1 planda, 2 üretimde, 3 yayına girdi; paketi iptalse iptal.
 */
export const haberinYeri = (d: Pick<Durum, "oneriler" | "paketler">, oneriId: string): { adim: 0 | 1 | 2 | 3; iptal: boolean; paket?: Paket } | null => {
  const o = d.oneriler.find((x) => x.id === oneriId);
  if (!o) return null;
  if (o.durum !== "planaEklendi") return { adim: 0, iptal: false };
  const p = d.paketler.find((x) => x.id === o.paketId);
  if (!p) return { adim: 1, iptal: false };
  if (p.durum === "iptal") return { adim: 1, iptal: true, paket: p };
  return { adim: p.durum === "tamamlandi" ? 3 : p.durum === "uretimde" ? 2 : 1, iptal: false, paket: p };
};
