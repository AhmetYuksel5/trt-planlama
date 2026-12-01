/*
 * Haber ajandası: Gündem takibinin "Ajanda" sekmesi (ekranlar/Ajanda.tsx). Kurumun ayrı
 * planlayıcısının (Newsroom Planner) yerine, uygulamanın içinde; gün, hafta ve ay görünümü,
 * masa süzgeci, yaklaşanlar, brifing. Okuma kuralları burada ve saf; kayıt eylemler.ts'te.
 */
import type { AjandaBicimi, AjandaDurumu, AjandaIsleme, AjandaKaydi, AjandaMasasi, Durum } from "./veri";
import { ORNEK_AJANDA } from "./ornekAjanda";
import { gunEkle } from "./tarih";

/* Masalar planlayıcıdaki sırayla; renk tonu (hue) da onunki, iki ekranda aynı masa aynı renk. */
export const AJANDA_MASALARI: { id: AjandaMasasi; ton: number }[] = [
  { id: "world", ton: 215 },
  { id: "economy", ton: 145 },
  { id: "sports", ton: 25 },
  { id: "society", ton: 300 },
  { id: "climate", ton: 185 },
  { id: "palestine", ton: 345 },
  { id: "maghreb", ton: 75 },
  { id: "turkey", ton: 260 },
  { id: "mideast", ton: 35 },
  { id: "africa", ton: 110 },
];
export const AJANDA_BICIMLERI: AjandaBicimi[] = ["video", "short", "carousel", "live", "article", "radio"];
export const AJANDA_DURUMLARI: AjandaDurumu[] = ["idea", "assigned", "progress", "ready", "published"];
/* Kartta ve brifingde bu sırayla: önce canlı, sonra paket. */
export const AJANDA_ISLEMELERI: AjandaIsleme[] = ["LIVE", "PKG", "PKG PROPOSAL", "W&T", "GFX"];

export const masaTonu = (m: AjandaMasasi) => AJANDA_MASALARI.find((x) => x.id === m)?.ton ?? 215;

/* Demo: örnek kayıtların günleri bugüne göre (1 Aralık 2026 farkıyla tutuluyor). */
export const ornekAjanda = (B: string): AjandaKaydi[] =>
  ORNEK_AJANDA.map(({ gun, bitis, ...x }) => ({
    ...x,
    tarih: gunEkle(B, gun),
    bitis: bitis === undefined ? undefined : gunEkle(B, bitis),
    durum: "idea",
    olusturma: `${gunEkle(B, Math.min(gun, 0) - 7)}T09:00:00.000Z`,
    guncelleme: `${gunEkle(B, Math.min(gun, 0) - 7)}T09:00:00.000Z`,
  }));

/* Eski kayıtta alan yok: demoda örnek, gerçek kipte boş (içe aktarılınca dolar). */
export const ajandaListesi = (d: Pick<Durum, "ajanda">, demo: boolean, B: string): AjandaKaydi[] =>
  d.ajanda ?? (demo ? ornekAjanda(B) : []);

export const sonGunu = (k: AjandaKaydi) => (k.bitis && k.bitis > k.tarih ? k.bitis : k.tarih);
export const gundeMi = (k: AjandaKaydi, g: string) => k.tarih <= g && sonGunu(k) >= g;
export const aralikta = (k: AjandaKaydi, bas: string, son: string) => k.tarih <= son && sonGunu(k) >= bas;

const gunFarki = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 864e5);
/** Çok günlü olayda o gün kaçıncı gün ("2/3"); tek günlükte yok. */
export const kacinciGun = (k: AjandaKaydi, g: string): [number, number] | undefined =>
  sonGunu(k) > k.tarih ? [gunFarki(k.tarih, g) + 1, gunFarki(k.tarih, sonGunu(k)) + 1] : undefined;

/** Haftanın başı: planlayıcıdaki gibi Cumartesi (6); Pazar 0, Pazartesi 1 da olur. */
export const haftaBasiAjanda = (g: string, ilkGun = 6) => {
  const gun = new Date(`${g}T00:00:00Z`).getUTCDay();
  return gunEkle(g, -((gun - ilkGun + 7) % 7));
};
export const ayBasi = (g: string) => `${g.slice(0, 7)}-01`;
export const aySonu = (g: string) => gunEkle(`${ayKaydir(g, 1).slice(0, 7)}-01`, -1);
export const ayKaydir = (g: string, n: number) => {
  const [y, a] = g.split("-").map(Number);
  const t = new Date(Date.UTC(y, a - 1 + n, 1));
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, "0")}-01`;
};

const kucuk = (s: string) => s.toLocaleLowerCase("tr").normalize("NFKD").replace(/[ً-ٰٟ̀-ͯ]/g, "");
/** Başlık, özet, açı ve yerde arar; Arapça harekeyi ve Latin aksanı yok sayar. */
export const ajandadaAra = (k: AjandaKaydi, q: string) => {
  const s = kucuk(q.trim());
  return !s || kucuk([k.baslik, k.ozet, k.aci, k.yer].filter(Boolean).join(" ")).includes(s);
};

/** Gün içinde: önce öncelik, sonra saat (saatsiz başta, bütün gün), sonra başlık. */
export const ajandaSirasi = (a: AjandaKaydi, b: AjandaKaydi) =>
  a.oncelik - b.oncelik || (a.saat ?? "").localeCompare(b.saat ?? "") || a.baslik.localeCompare(b.baslik);

export const islemeSirali = (k: AjandaKaydi) => AJANDA_ISLEMELERI.filter((x) => k.isleme?.includes(x));

/** Yaklaşanlar: önümüzdeki üç hafta, manşet ve standart (dolgu değil), en yakın önce. */
export const ajandaYaklasanlar = (l: AjandaKaydi[], B: string, sinir = 8) =>
  l
    .filter((k) => k.tarih > B && k.tarih <= gunEkle(B, 21) && k.oncelik <= 2)
    .sort((a, b) => a.tarih.localeCompare(b.tarih) || ajandaSirasi(a, b))
    .slice(0, sinir);

/* --- İçe aktarma: planlayıcının dışa aktarımı ({ collection, documents }) ya da dizi --- */

const MASA = new Set<string>(AJANDA_MASALARI.map((x) => x.id));
const BICIM = new Set<string>(AJANDA_BICIMLERI);
const DURUM = new Set<string>(AJANDA_DURUMLARI);
const ISLEME = new Set<string>(AJANDA_ISLEMELERI);
const GUN = /^\d{4}-\d{2}-\d{2}$/;
const metin = (x: unknown) => (typeof x === "string" ? x.trim() : "");
const zamanDamgasi = (x: unknown, yedek: string) =>
  typeof x === "number" && Number.isFinite(x) ? new Date(x).toISOString() : typeof x === "string" && !Number.isNaN(Date.parse(x)) ? new Date(x).toISOString() : yedek;

/** Tek ham kayıt; tarihi ya da başlığı olmayan alınmaz (takvimde yeri yok). */
export const ajandaKaydiCevir = (id: string, r: Record<string, unknown>, simdi: string): AjandaKaydi | null => {
  const tarih = metin(r.date);
  const baslik = metin(r.title);
  if (!GUN.test(tarih) || !baslik || !id) return null;
  const bitis = metin(r.endDate);
  const saat = metin(r.time);
  const oncelik = Number(r.priority);
  const kaynaklar = Array.isArray(r.sources)
    ? (r.sources as Record<string, unknown>[]).map((x) => ({ ad: metin(x?.name), url: metin(x?.url) })).filter((x) => x.url)
    : [];
  const isleme = Array.isArray(r.treat) ? (r.treat as unknown[]).filter((x): x is AjandaIsleme => typeof x === "string" && ISLEME.has(x)) : [];
  return {
    id,
    baslik,
    tarih,
    bitis: GUN.test(bitis) && bitis > tarih ? bitis : undefined,
    saat: /^\d{2}:\d{2}$/.test(saat) ? saat : undefined,
    masa: (MASA.has(metin(r.desk)) ? metin(r.desk) : "world") as AjandaMasasi,
    bicim: (BICIM.has(metin(r.format)) ? metin(r.format) : "article") as AjandaBicimi,
    durum: (DURUM.has(metin(r.status)) ? metin(r.status) : "idea") as AjandaDurumu,
    oncelik: oncelik === 1 || oncelik === 2 ? oncelik : 3,
    tbc: r.tbc === true || undefined,
    yer: metin(r.place) || undefined,
    ozet: metin(r.summary) || undefined,
    aci: metin(r.angle) || undefined,
    kaynak: metin(r.source) || undefined,
    kaynaklar: kaynaklar.length ? kaynaklar : undefined,
    isleme: isleme.length ? isleme : undefined,
    koken: r.origin === "scheduled" ? "takvim" : r.origin === "research" ? "arastirma" : "elle",
    olusturma: zamanDamgasi(r.createdAt, simdi),
    guncelleme: zamanDamgasi(r.updatedAt, simdi),
  };
};

/** Dosyanın metni → kayıtlar; biçim tanınmazsa null. */
export const ajandaDosyasiOku = (yazi: string, simdi: string): AjandaKaydi[] | null => {
  let j: unknown;
  try {
    j = JSON.parse(yazi);
  } catch {
    return null;
  }
  const o = j as Record<string, unknown>;
  const kaynak = Array.isArray(j)
    ? Object.fromEntries((j as Record<string, unknown>[]).map((x) => [metin(x?.id), x]))
    : o && typeof o === "object"
      ? ((o.documents ?? o.items ?? null) as Record<string, Record<string, unknown>> | null)
      : null;
  if (!kaynak || typeof kaynak !== "object") return null;
  return Object.entries(kaynak)
    .map(([id, r]) => (r && typeof r === "object" ? ajandaKaydiCevir(id, r, simdi) : null))
    .filter((x): x is AjandaKaydi => !!x);
};

/**
 * Var olanla birleştirme: aynı kimlik güncellenir, ama burada sonradan düzenlenmiş kayıt
 * (bizdeki `guncelleme` dosyadakinden yeni) korunur; sorumlu kişi ve durum bizde kalır.
 */
export const ajandaBirlestir = (eski: AjandaKaydi[], gelen: AjandaKaydi[]) => {
  const harita = new Map(eski.map((k) => [k.id, k]));
  let yeni = 0;
  let guncel = 0;
  for (const g of gelen) {
    const e = harita.get(g.id);
    if (!e) {
      harita.set(g.id, g);
      yeni++;
    } else if (g.guncelleme > e.guncelleme) {
      harita.set(g.id, { ...g, sahip: e.sahip, durum: e.durum === "idea" ? g.durum : e.durum });
      guncel++;
    }
  }
  return { liste: [...harita.values()], yeni, guncel };
};
