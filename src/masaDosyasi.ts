import { ciktiDili } from "./ornekDili";
import type { Baslik, Durum, HaftalikPlan } from "./veri";

/*
 * Haftalığın gün gündeminde Ekonomi ve Spor hazır iki dosya (kullanıcı: orada da gelişme ve muhabir olsun): kimliği
 * sabit, başlık havuzunda kaydı yok (veri.ts → baslikBul adını buradan verir). Gelişme, muhabir, canlı ve paket öbür
 * dosyalardaki kayıtla (kalem ve HaftaDosyasi), ayrı bir yol açılmadan.
 */
export const HAFTA_MASALARI = ["ekonomi", "spor"] as const;
export type HaftaMasasi = (typeof HAFTA_MASALARI)[number];

const AD: Record<HaftaMasasi, Record<"ar" | "tr" | "en", string>> = {
  ekonomi: { ar: "الاقتصاد", tr: "Ekonomi", en: "Economy" },
  spor: { ar: "الرياضة", tr: "Spor", en: "Sports" },
};
export const masada = (x: string | undefined): HaftaMasasi | undefined => HAFTA_MASALARI.find((m) => m === x);
export const masaDosyaId = (m: HaftaMasasi) => `masa-${m}`;
export const dosyaMasasi = (baslikId: string | undefined): HaftaMasasi | undefined => HAFTA_MASALARI.find((m) => masaDosyaId(m) === baslikId);
export const masaBasligi = (m: HaftaMasasi) => AD[m][ciktiDili()];
export const masaDosyasi = (id: string | undefined): Baslik | undefined => {
  const m = dosyaMasasi(id);
  return m && { id: masaDosyaId(m), ad: masaBasligi(m), aktif: true };
};

/*
 * Dosyasız Ekonomi/Spor kalemi masasının dosyasında; masanın dosyasındaki kalemin masası değişince dosyası da. Kayda
 * her girişte ve yazışta uygulanır (veri.ts): eski kalem tek tek yazılmadan yerini bulur. Günsüz kalem (Stok) ve dosyası
 * seçilmiş kalem olduğu gibi. Aynı hafta için aynı nesne döner, yoksa her görüntüde bütün haftalar değişmiş sayılırdı.
 */
const islenen = new WeakMap<HaftalikPlan, HaftalikPlan>();
const haftaIsle = (h: HaftalikPlan): HaftalikPlan => {
  const hazir = islenen.get(h);
  if (hazir) return hazir;
  let degisti = false;
  const kalemler = (h.kalemler ?? []).map((k) => {
    const m = masada(k.tur);
    if (!m || !k.tarih || k.baslikId === masaDosyaId(m) || (k.baslikId && !dosyaMasasi(k.baslikId))) return k;
    degisti = true;
    return { ...k, baslikId: masaDosyaId(m) };
  });
  const son = degisti ? { ...h, kalemler } : h;
  islenen.set(h, son);
  islenen.set(son, son);
  return son;
};
export const masaDosyalariniIsle = (d: Durum): Durum => {
  const haftalik = d.haftalik.map(haftaIsle);
  return haftalik.some((h, i) => h !== d.haftalik[i]) ? { ...d, haftalik } : d;
};
