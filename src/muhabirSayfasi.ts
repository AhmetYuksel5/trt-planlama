import { botTakibi } from "./oneriPlanlari";
import { surenPaketGunu } from "./bitmisPaket";
import { muhabirIsleri as muhasebeIsleri } from "./muhasebe";
import { kabulMu } from "./oneriRaporu";
import { olcumler } from "./performans";
import { bugun, gunEkle, yerelGun } from "./tarih";
import { yapilacakGrubu, type YapilacakGrubu } from "./yapilacaklar";
import type { Bicim, Durum, Kisi, Oneri, Paket } from "./veri";

/*
 * Muhabirin sayfası (kullanıcı: kimlik kartı değil iş dosyası; planlamacı yarın ona iş verip
 * veremeyeceğini, dönem dönem ne ürettiğini ve gazeteci olarak neyle ilgilendiğini bir bakışta
 * görsün). Saf, saklanmaz; kayıtlardan hesaplanır. Sayılar öbür ekranlarla aynı tanımla:
 * - biten iş Muhasebe ve Muhabir Raporu'nun kuralı (`muhabirIsleri`: tamamlanan paket, Newsdesk
 *   reddi ve "yapılmadı" hariç; "yapıldı" canlı, nafize, ULAY+SOT), işin gününe göre;
 * - öneri kabulü Öneri Raporu'nun kuralı (`kabulMu`: plana giren, plan kaydı, plansız kabul);
 * - teslim ve ilk seferde geçme `performans.ts → olcumler` (sonradan girilen paket hariç).
 * Az işte oran yanıltır: ekran pay/payda yazar, 3 işin altında oran vermez (ORAN_ESIGI).
 */

export const ORAN_ESIGI = 3;
const gun = (z?: string) => (z ? (z.length > 10 ? yerelGun(z) : z.slice(0, 10)) : "");

/* --- Bugün: müsaitlik, elindekiler, temas --- */

export type GunDurumu = "izin" | "saha" | "tatil" | "musait";
export interface SeritGunu {
  tarih: string;
  durum: GunDurumu;
  /** Saha görevinin yeri ya da izin açıklaması. */
  not?: string;
}

/*
 * Bugünden 7 gün: onaylı izin, saha görevi (talep olmayan), çalışma günü dışı (Kisi.calismaGunleri:
 * 0 Pazar…6 Cumartesi; yoksa belirtilmemiş, her gün müsait sayılır).
 */
export function musaitlikSeridi(d: Pick<Durum, "gorevlendirmeler">, k: Kisi, b: string = bugun(), n = 7): SeritGunu[] {
  const kayitlar = d.gorevlendirmeler.filter((g) => g.kisiId === k.id && g.durum !== "talep");
  return Array.from({ length: n }, (_, i) => {
    const tarih = gunEkle(b, i);
    const kayit = kayitlar.find((g) => g.baslangic.slice(0, 10) <= tarih && g.bitis.slice(0, 10) >= tarih);
    if (kayit) return { tarih, durum: kayit.tur === "izin" ? "izin" : "saha", ...(kayit.yer ? { not: kayit.yer } : {}) };
    // Bugün kayıt yoksa kişinin elle verilen durumu (Kisi.durum; profildeki rozetle aynı: kisiBugunDurumu).
    if (i === 0 && (k.durum === "izinli" || k.durum === "sahada" || k.durum === "yolda")) return { tarih, durum: k.durum === "izinli" ? "izin" : "saha" };
    const hafta = new Date(`${tarih}T12:00:00`).getDay();
    if (k.calismaGunleri?.length && !k.calismaGunleri.includes(hafta)) return { tarih, durum: "tatil" };
    return { tarih, durum: "musait" };
  });
}

export interface ElindekiIs {
  paket: Paket;
  /** Teslim günü (Yapılacaklar'ın kuralı: surenPaketGunu). */
  gun?: string;
  grup: YapilacakGrubu;
  /** Geciken işte kaç gün. */
  gecikme?: number;
}

/* Onaylı ya da üretimdeki paketleri teslim gününe göre: geciken başta (kullanıcı: profilde gecikme hiç görünmüyordu). */
export function elindekiler(d: Durum, kisiId: string, b: string = bugun()): ElindekiIs[] {
  return d.paketler
    .filter((p) => p.muhabirId === kisiId && (p.durum === "onaylandi" || p.durum === "uretimde") && !p.ozelGorevBekliyor)
    .map((paket) => {
      const g = surenPaketGunu(d, paket);
      const grup = yapilacakGrubu(g, b);
      const gecikme = grup === "geciken" && g ? Math.round((Date.parse(`${b}T12:00:00`) - Date.parse(`${g}T12:00:00`)) / 86_400_000) : undefined;
      return { paket, gun: g, grup, ...(gecikme ? { gecikme } : {}) };
    })
    .sort((x, y) => (x.gun ?? "9").localeCompare(y.gun ?? "9"));
}

export interface Temas {
  /** Ona en son görev verilen an (Paket.gorevZamani). */
  sonGorev?: string;
  /** En son sayılan işinin günü. */
  sonIs?: string;
  /** Son 5 çağrı, yeniden eskiye: yanıtladı mı. */
  cagrilar: { id: string; tarih: string; yanit: boolean }[];
}

/* Çağrıya yanıt Muhabir Raporu'nun kuralıyla: yanıt kaydı ya da o çağrıdan gelen öneri. */
const yanitladi = (d: Durum, kisiId: string) => {
  const yanitli = new Set((d.yanitlar ?? []).filter((y) => y.kisiId === kisiId && y.cagriId).map((y) => y.cagriId!));
  return (cagriId: string) => yanitli.has(cagriId) || d.oneriler.some((o) => o.cagriId === cagriId && o.muhabirId === kisiId);
};

export function temas(d: Durum, kisiId: string, b: string = bugun()): Temas {
  let sonGorev: string | undefined;
  for (const p of d.paketler) if (p.muhabirId === kisiId && p.gorevZamani && (!sonGorev || p.gorevZamani > sonGorev)) sonGorev = p.gorevZamani;
  const sonIs = muhasebeIsleri(d, kisiId).filter((x) => x.tarih <= b).at(-1)?.tarih;
  const yanit = yanitladi(d, kisiId);
  const cagrilar = (d.cagrilar ?? [])
    .filter((c) => c.bcc.includes(kisiId) && c.zaman.slice(0, 10) <= b)
    .sort((x, y) => y.zaman.localeCompare(x.zaman))
    .slice(0, 5)
    .map((c) => ({ id: c.id, tarih: c.tarih, yanit: yanit(c.id) }));
  return { ...(sonGorev ? { sonGorev } : {}), ...(sonIs ? { sonIs } : {}), cagrilar };
}

/* --- Rapor: dönem --- */

export type Donem = "hafta" | "ay" | "ceyrek" | "yil";
export const DONEMLER: Donem[] = ["hafta", "ay", "ceyrek", "yil"];

/* Dönemin [başlangıç, bitiş] günleri ve bir önceki aynı uzunluktaki dönem. Hafta Pazartesi'den, ay ve yıl takvimden, çeyrek son 3 ay. */
export function donemAraligi(donem: Donem, b: string = bugun()): { bas: string; bit: string; onceBas: string; onceBit: string } {
  const [y, a] = b.split("-").map(Number);
  const ayBasi = (yil: number, ay: number) => {
    const t = new Date(Date.UTC(yil, ay - 1, 1));
    return t.toISOString().slice(0, 10);
  };
  if (donem === "hafta") {
    const hafta = (new Date(`${b}T12:00:00`).getDay() + 6) % 7;
    const bas = gunEkle(b, -hafta);
    return { bas, bit: b, onceBas: gunEkle(bas, -7), onceBit: gunEkle(bas, -1) };
  }
  if (donem === "ay") {
    const bas = ayBasi(y, a);
    return { bas, bit: b, onceBas: ayBasi(a === 1 ? y - 1 : y, a === 1 ? 12 : a - 1), onceBit: gunEkle(bas, -1) };
  }
  if (donem === "ceyrek") {
    const bas = ayBasi(a <= 2 ? y - 1 : y, ((a - 3 + 12) % 12) + 1);
    const onceBas = ayBasi(a <= 5 ? y - 1 : y, ((a - 6 + 12) % 12) + 1);
    return { bas, bit: b, onceBas, onceBit: gunEkle(bas, -1) };
  }
  const bas = `${y}-01-01`;
  return { bas, bit: b, onceBas: `${y - 1}-01-01`, onceBit: `${y - 1}-12-31` };
}

export interface DonemOlcusu {
  /** Biten iş: paket, canlı (ULAY+SOT dahil), nafize. */
  is: { toplam: number; paket: number; canli: number; nafize: number };
  oneri: { gelen: number; kabul: number; ret: number };
  verilen: number;
  teslim: { zamaninda: number; olculen: number; ortancaSaat: number | null };
  ilkSeferde: { gecen: number; olculen: number };
}

const ortanca = (l: number[]) => {
  if (!l.length) return null;
  const s = [...l].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/* İşin türü: nafize özel yayının canlı kaydı (CanliYayin.ozelId). */
const isTuru = (d: Durum, x: { kaynak: string; id: string }): "paket" | "canli" | "nafize" =>
  x.kaynak === "paket" ? "paket" : x.kaynak === "canli" && d.canliYayinlar.find((c) => c.id === x.id)?.ozelId ? "nafize" : "canli";

export function donemOlcusu(d: Durum, kisiId: string, bas: string, bit: string): DonemOlcusu {
  const is = { toplam: 0, paket: 0, canli: 0, nafize: 0 };
  for (const x of muhasebeIsleri(d, kisiId)) {
    if (x.tarih < bas || x.tarih > bit) continue;
    is.toplam++;
    is[isTuru(d, x)]++;
  }
  const oneri = { gelen: 0, kabul: 0, ret: 0 };
  for (const o of d.oneriler) {
    if (o.muhabirId !== kisiId || o.yon === "muhabire" || o.durum === "takip" || o.takipTuru) continue;
    const g = gun(o.zaman);
    if (g < bas || g > bit) continue;
    oneri.gelen++;
    if (o.durum === "reddedildi") oneri.ret++;
    else if (kabulMu(d, o)) oneri.kabul++;
  }
  // Ölçüm görev verilen güne göre (rapor.ts'teki gibi): teslim ve düzeltme o işin.
  const paketler = d.paketler.filter((p) => p.muhabirId === kisiId && p.gorevZamani && gun(p.gorevZamani) >= bas && gun(p.gorevZamani) <= bit);
  const o = olcumler(paketler, []);
  const isler = paketler.filter((p) => !p.sonradan && ["onaylandi", "uretimde", "tamamlandi"].includes(p.durum));
  const teslimli = isler.filter((p) => p.muhabirTeslimi && p.teslim);
  const kontrollu = isler.filter((p) => p.muhabirTeslimi || p.durum === "tamamlandi");
  const sureler = isler.filter((p) => p.muhabirTeslimi && p.gorevZamani).map((p) => (Date.parse(p.muhabirTeslimi!) - Date.parse(p.gorevZamani!)) / 3_600_000);
  return {
    is,
    oneri,
    verilen: o.verilen,
    teslim: { zamaninda: teslimli.filter((p) => Date.parse(p.muhabirTeslimi!) <= Date.parse(p.teslim!)).length, olculen: teslimli.length, ortancaSaat: ortanca(sureler) },
    ilkSeferde: { gecen: kontrollu.filter((p) => !p.duzeltmeSayisi).length, olculen: kontrollu.length },
  };
}

/* Son n ay, eskiden yeniye: ayın biten işi türlerine göre. */
export function aylikIsler(d: Durum, kisiId: string, b: string = bugun(), n = 12): { ay: string; paket: number; canli: number; nafize: number }[] {
  const aylar: string[] = [];
  let [y, a] = b.slice(0, 7).split("-").map(Number);
  for (let i = 0; i < n; i++) {
    aylar.unshift(`${y}-${String(a).padStart(2, "0")}`);
    a--;
    if (!a) {
      a = 12;
      y--;
    }
  }
  const sayi = new Map(aylar.map((x) => [x, { ay: x, paket: 0, canli: 0, nafize: 0 }]));
  for (const x of muhasebeIsleri(d, kisiId)) {
    const s = sayi.get(x.tarih.slice(0, 7));
    if (s) s[isTuru(d, x)]++;
  }
  return aylar.map((x) => sayi.get(x)!);
}

/* --- İşleri: ay ay biten işler --- */

export interface BitenIs {
  id: string;
  tur: "paket" | "canli" | "nafize";
  bicim: string;
  tarih: string;
  baslik: string;
}
export function bitenIsler(d: Durum, kisiId: string): BitenIs[] {
  return muhasebeIsleri(d, kisiId)
    .map((x) => ({ id: x.id, tur: isTuru(d, x), bicim: x.tur, tarih: x.tarih, baslik: x.baslik }))
    .reverse();
}

/* --- Dosyaları: gazeteci olarak --- */

const yakin = (z: string | undefined, b: string, gunSayisi: number) => {
  const g = gun(z);
  return !!g && g >= gunEkle(b, -gunSayisi) && g <= b;
};

export interface DosyaSatiri {
  baslikId: string;
  oneri: number;
  biten: number;
  son: string;
}

/*
 * Peşinde olduğu dosyalar: önerilerin gündem başlığı (Oneri.baslikId) ve paketlerin plandaki başlığı
 * (Paket.planBaslikId → plan.basliklar[].baslikId); öneride konu etiketi yok, tek gerçek kaynak başlık.
 */
export function pesindekiDosyalar(d: Durum, kisiId: string, b: string = bugun(), gunSayisi = 90): DosyaSatiri[] {
  const m = new Map<string, DosyaSatiri>();
  const ekle = (baslikId: string | undefined, zaman: string, f: (s: DosyaSatiri) => void) => {
    if (!baslikId) return;
    const s = m.get(baslikId) ?? { baslikId, oneri: 0, biten: 0, son: "" };
    f(s);
    if (gun(zaman) > s.son) s.son = gun(zaman);
    m.set(baslikId, s);
  };
  for (const o of d.oneriler) if (o.muhabirId === kisiId && o.yon !== "muhabire" && yakin(o.zaman, b, gunSayisi)) ekle(o.baslikId, o.zaman, (s) => s.oneri++);
  for (const p of d.paketler) {
    if (p.muhabirId !== kisiId || p.durum !== "tamamlandi" || !yakin(p.muhabirTeslimi ?? p.guncelleme, b, gunSayisi)) continue;
    const baslikId = d.planlar.find((x) => x.id === p.planId)?.basliklar.find((x) => x.id === p.planBaslikId)?.baslikId ?? d.oneriler.find((o) => o.id === p.oneriId)?.baslikId;
    ekle(baslikId, p.muhabirTeslimi ?? p.guncelleme, (s) => s.biten++);
  }
  return [...m.values()].sort((x, y) => y.oneri + y.biten - (x.oneri + x.biten) || y.son.localeCompare(x.son));
}

export type HaberKaynagi = "kendi" | "takip" | "talimat" | "bizden";
/* Öneri nereden doğdu: kendi bulduğu, takipten dönen, talimatla, Planlama'nın ona önerdiği. */
export const haberKaynagi = (o: Oneri): HaberKaynagi =>
  o.yon === "muhabire" || o.kaynakPaketId ? "bizden" : o.talimatVeren ? "talimat" : o.takipId || o.takipTuru || o.durum === "takip" ? "takip" : "kendi";

export function haberKaynaklari(d: Durum, kisiId: string, b: string = bugun(), gunSayisi = 90): Record<HaberKaynagi, number> {
  const r: Record<HaberKaynagi, number> = { kendi: 0, takip: 0, talimat: 0, bizden: 0 };
  for (const o of d.oneriler) if (o.muhabirId === kisiId && !botTakibi(o) && yakin(o.zaman, b, gunSayisi)) r[haberKaynagi(o)]++;
  return r;
}

/* Yapabildiği (Kisi.bicimler) ile son 90 günde yaptığı biçimler: beyan edip hiç yapmadığı da görünür. */
export function bicimKarsilastirmasi(d: Durum, k: Kisi, b: string = bugun(), gunSayisi = 90): { bicim: Bicim | "canli"; sayi: number; beyan: boolean }[] {
  const sayi = new Map<string, number>();
  for (const x of muhasebeIsleri(d, k.id)) if (yakin(x.tarih, b, gunSayisi)) sayi.set(x.tur, (sayi.get(x.tur) ?? 0) + 1);
  const turler = [...new Set<string>([...k.bicimler, ...sayi.keys()])];
  return turler
    .map((t) => ({ bicim: t as Bicim, sayi: sayi.get(t) ?? 0, beyan: (k.bicimler as string[]).includes(t) }))
    .sort((x, y) => y.sayi - x.sayi || Number(y.beyan) - Number(x.beyan));
}

/* Son ret ve düzeltme notları (gerekçe metniyle; ret her zaman muhabirin hatası değil, sayı değil metin okunur). */
export function sonGeriDonusler(d: Durum, kisiId: string, n = 5): { oneri: Oneri; tur: "ret" | "duzeltme"; metin: string }[] {
  return d.oneriler
    .filter((o) => o.muhabirId === kisiId && o.yon !== "muhabire" && ((o.durum === "reddedildi" && o.gerekce?.trim()) || o.duzeltmeNotu?.trim()))
    .sort((x, y) => y.zaman.localeCompare(x.zaman))
    .slice(0, n)
    .map((o) => (o.durum === "reddedildi" && o.gerekce?.trim() ? { oneri: o, tur: "ret" as const, metin: o.gerekce.trim() } : { oneri: o, tur: "duzeltme" as const, metin: o.duzeltmeNotu!.trim() }));
}
