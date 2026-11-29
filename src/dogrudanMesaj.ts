import type { DogrudanMesaj, Durum, Kisi } from "./veri";

/*
 * Kişiden kişiye mesaj (kullanıcı: işin yazışması aslında anma, Anmalar'a geçti; Mesajlar birebir
 * olsun, Ayşe Ali'ye yazabilsin). Konu iki kişi; işe bağlı değil, hareket ve bildirim yalnız
 * alıcıya. Okunmamış işin yazışmasıyla aynı okuma kaydında (`mesajOkunan`), anahtar `d-<karşı kişi>`.
 * Saf: ekran, menü sayısı ve eylem aynı kuralı okur.
 */

/** Okuma kaydındaki ve adresteki anahtar: karşı kişinin kimliği. */
export const dmAnahtari = (karsiId: string) => `d-${karsiId}`;

const kisitli = (k: Pick<Kisi, "birim" | "kontrolBekliyor">) => k.birim === "muhabir" || !!k.kontrolBekliyor;

/*
 * Kime yazılır: etkin, hesabı olan başka kişi. Kısıtlı kişi (dış muhabir, onay bekleyen) yalnız
 * personele: öbür muhabirleri zaten göremiyor, muhabirler arası yazışma kurumun işi değil.
 */
export const dmYazabilir = (ben: Kisi | undefined, k: Kisi | undefined): boolean =>
  !!ben && !!k && k.id !== ben.id && !ben.pasif && !k.pasif && !k.hesapsiz && !(kisitli(ben) && kisitli(k));

/** İki kişinin konuşması, eskiden yeniye. */
export const dmKonusmasi = (d: Pick<Durum, "dogrudanMesajlar">, benId: string, karsiId: string): DogrudanMesaj[] =>
  (d.dogrudanMesajlar ?? []).filter((m) => (m.kisiId === benId && m.kime === karsiId) || (m.kisiId === karsiId && m.kime === benId)).sort((a, b) => a.zaman.localeCompare(b.zaman));

const sonBakis = (d: Pick<Durum, "mesajOkunan">, benId: string, karsiId: string) => {
  const o = d.mesajOkunan?.[benId];
  return o?.k[dmAnahtari(karsiId)] ?? o?.taban ?? "";
};

export interface DmOzeti {
  karsi: string;
  son: DogrudanMesaj;
  sayi: number;
  okunmamis: number;
}

/** Kişinin konuşmaları, en yeni mesaj önce; okunmamış yalnız gelen mesaj. */
export const dmKonulari = (d: Pick<Durum, "dogrudanMesajlar" | "mesajOkunan">, benId: string): DmOzeti[] => {
  const gruplar = new Map<string, DogrudanMesaj[]>();
  for (const m of d.dogrudanMesajlar ?? []) {
    if (m.kisiId !== benId && m.kime !== benId) continue;
    const karsi = m.kisiId === benId ? m.kime : m.kisiId;
    gruplar.set(karsi, [...(gruplar.get(karsi) ?? []), m]);
  }
  return [...gruplar]
    .map(([karsi, l]) => {
      const sirali = [...l].sort((a, b) => a.zaman.localeCompare(b.zaman));
      const bakis = sonBakis(d, benId, karsi);
      return { karsi, son: sirali[sirali.length - 1], sayi: sirali.length, okunmamis: sirali.filter((m) => m.kisiId === karsi && m.zaman > bakis).length };
    })
    .sort((a, b) => b.son.zaman.localeCompare(a.son.zaman));
};

export const dmOkunmamisSayisi = (d: Pick<Durum, "dogrudanMesajlar" | "mesajOkunan">, benId: string): number => dmKonulari(d, benId).reduce((t, x) => t + x.okunmamis, 0);
