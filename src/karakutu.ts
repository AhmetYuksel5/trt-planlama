/*
 * Karakutu: muhabir önerilerinin silinmez kaydı (kullanıcı: "uçağın karakutusu
 * gibi"; uluorta kullanılmıyor, bir sıkıntıda dönüp bakılıyor).
 *
 * Hareket kaydı sınırlı (EN_COK_HAREKET) ve kayıt temizliği ile öneri silme
 * onu da öneriyi de siliyor; karakutu bunların dışında, Firestore'da ayrı bir
 * koleksiyon. Kural yalnız eklemeye izin veriyor: programın kendisi, hatalı bir
 * eylem ya da tam yönetici bile değiştiremiyor, silemiyor (firestore.rules →
 * karakutu). Okuyan yalnız tam yönetici, gizli sayfadan (#/karakutu).
 *
 * Eylemleri tek tek yamamak yerine yazışta eski ve yeni kayıt karşılaştırılıyor:
 * yeni bir eylem eklense de karakutu atlanmıyor. Fark nesne kimliğiyle
 * (depo/fark.ts gibi); her satırda önerinin o anki tam hali var, sonradan
 * değişse ya da silinse de o andaki metin kalıyor.
 *
 * Demoda yazılmıyor: veri örnek, tarayıcıda.
 */
import type { Durum, Oneri, Paket } from "./veri";

/*
 * Sistem işi (kullanıcı: kara kutuda sistemin kendi yaptığı ayrı görünsün): açılış işleri (App.tsx → yokla)
 * bununla çalışır, o sırada yazılan satırlarda yapan "sistem:<işin adı>". Bugüne dek o an programı açan
 * kişinin üstüne yazılıyordu (19.12.2026'da açılış işinin sildiği paketler kişiye atfedilirdi).
 */
let sistemIsi = "";
export const sistemIsiyle = <T>(ad: string, f: () => T): T => {
  const once = sistemIsi;
  sistemIsi = ad;
  try {
    return f();
  } finally {
    sistemIsi = once;
  }
};
export const SISTEM_ONEKI = "sistem:";
/* Satırın yapanı: sistem işi sürüyorsa o, değilse verilen (oturumdaki kişi). */
export const yapanKimligi = (oturumdaki: string) => (sistemIsi ? `${SISTEM_ONEKI}${sistemIsi}` : oturumdaki);

/* "hareket": öneri değişmedi ama ona bir hareket düştü (mesaj, geri dönüş…). */
export type KarakutuOlayi = "eklendi" | "degisti" | "silindi" | "hareket";

export interface KarakutuSatiri {
  /** Öneri kimliği */
  o: string;
  /** Önerinin muhabiri */
  m: string;
  olay: KarakutuOlayi;
  /** Bu yazışta öneriye düşen hareketlerin tipleri, virgülle (yoksa boş: hareketsiz değişiklik). */
  h: string;
  /** Hareketi yapan kişi; hareket yoksa oturumdaki kişi. */
  k: string;
  /** Önerinin yazıştan sonraki hali; silindiyse önceki hali. JSON. */
  j: string;
  /*
   * Öneri dışı kayıt (kullanıcı: paketler ve silinen her şey de kara kutuda olsun): koleksiyon ve belge
   * kimliği. Öneri satırında yok. Paket satırında `o` paketin önerisi (öneriyle süzülünce paketi de çıksın),
   * `m` muhabiri.
   */
  a?: string;
  b?: string;
}

/*
 * Paketin kara kutuya düşen değişikliği: iş açısından önemli alanlar (kullanıcı: 51 özel yayın paketi silindi,
 * kara kutuda izi yoktu). Aşama, sıra, okunma gibi sık değişen alanlar satır üretmez, kota ve gürültü.
 */
const PAKET_ALANLARI: (keyof Paket)[] = ["durum", "baslik", "muhabirId", "muhabirAdi", "inhouse", "video", "sonTarih", "teslim", "yayinGunu", "ozelId", "planId", "newsdeskRed", "reddedildi"];
export const paketSatirlari = (eski: Durum, yeni: Durum, oturumdaki: string): KarakutuSatiri[] => {
  if (eski.paketler === yeni.paketler) return [];
  const onceki = new Map(eski.paketler.map((p) => [p.id, p]));
  const k = yapanKimligi(oturumdaki);
  const l: KarakutuSatiri[] = [];
  for (const p of yeni.paketler) {
    const e = onceki.get(p.id);
    if (e === p) continue;
    const degisen = e ? PAKET_ALANLARI.filter((x) => JSON.stringify(e[x] ?? null) !== JSON.stringify(p[x] ?? null)) : [];
    if (e && !degisen.length) continue;
    l.push({ o: p.oneriId ?? "", m: p.muhabirId ?? "", olay: e ? "degisti" : "eklendi", h: degisen.join(","), k, j: JSON.stringify(p), a: "paketler", b: p.id });
  }
  return l;
};

/* Muhabire bağlı öneri: muhabirin kendi gönderdiği, e-posta yanıtı ya da Planlama'nın onun adına girdiği. */
const muhabirin = (o?: Oneri) => (o?.muhabirId ? o.muhabirId : "");

export const karakutuSatirlari = (eski: Durum, yeni: Durum, oturumdaki: string): KarakutuSatiri[] => {
  if (eski.oneriler === yeni.oneriler && eski.hareketler === yeni.hareketler) return [];
  const onceki = new Map(eski.oneriler.map((o) => [o.id, o]));
  const sonraki = new Map(yeni.oneriler.map((o) => [o.id, o]));
  // Bu yazışın hareketleri: eski kayıtta olmayanlar.
  const eskiHareket = new Set(eski.hareketler.map((h) => h.id));
  const hareketler = new Map<string, { tipler: string[]; kisi: string }>();
  for (const h of yeni.hareketler) {
    if (eskiHareket.has(h.id) || !h.oneriId) continue;
    const x = hareketler.get(h.oneriId) ?? { tipler: [], kisi: h.kisiId };
    x.tipler.push(h.tip);
    hareketler.set(h.oneriId, x);
  }
  const satirlar: KarakutuSatiri[] = [];
  const ekle = (o: Oneri, olay: KarakutuOlayi, m: string) => {
    const h = hareketler.get(o.id);
    satirlar.push({ o: o.id, m, olay, h: h ? h.tipler.join(",") : "", k: yapanKimligi(h?.kisi ?? oturumdaki), j: JSON.stringify(o) });
  };
  for (const [id, y] of sonraki) {
    const e = onceki.get(id);
    if (e === y) continue;
    const m = muhabirin(y) || muhabirin(e);
    if (m) ekle(y, e ? "degisti" : "eklendi", m);
  }
  // Öneriye dokunmayan hareketler: kaydı yine de düşsün, önerinin o anki haliyle.
  for (const id of hareketler.keys()) {
    const y = sonraki.get(id);
    if (!y || y !== onceki.get(id) || !muhabirin(y)) continue;
    ekle(y, "hareket", muhabirin(y));
  }
  for (const [id, e] of onceki) {
    if (sonraki.has(id)) continue;
    const m = muhabirin(e);
    if (m) ekle(e, "silindi", m);
  }
  return satirlar;
};
