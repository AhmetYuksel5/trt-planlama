/*
 * Yönetici özetlerinin hesabı (yönetim salonu okuyor, ekranlar/yeni/Salon.tsx): planın
 * başlıkları, haftanın dosyaları, özel yayınlar, muhabir istatistikleri. Saf: kayda bakar, yazmaz;
 * her şey kayıttan hesaplanır.
 */
import { muhabirRaporu } from "./muhabirRaporu";
import { ozelGecti, ozelIcerikleri, ozelNafizeleri, ozelPlanda } from "./ozel";
import { paketGunu } from "./bitmisPaket";
import { gunEkle, haftaBasi, yerelGun } from "./tarih";
import type { CanliYayin, Durum, Gelisme, HaftalikKalem, NextDayPlan, OzelYayin, Paket, PlanBasligi } from "./veri";

/* --- Planın başlıkları: başlık önce, ayrıntı seçince --- */

export interface BaslikOzeti {
  pb: PlanBasligi;
  ad: string;
  gelismeler: Gelisme[];
  paketler: Paket[];
  canlilar: CanliYayin[];
  muhabirler: { kisiId: string; yer?: string }[];
  live: boolean;
  /** Özel yayının başlığı (planda kimliği `<plan>-oz-<yayın>`). */
  ozelId?: string;
}

export const planBasliklari = (d: Durum, plan: NextDayPlan): BaslikOzeti[] =>
  plan.basliklar.map((pb) => {
    const gelismeler = d.gelismeler.filter((g) => g.planId === plan.id && g.planBaslikId === pb.id);
    const canlilar = d.canliYayinlar.filter((c) => c.planId === plan.id && c.planBaslikId === pb.id);
    const oz = pb.id.split("-oz-")[1];
    return {
      pb,
      ad: d.basliklar.find((b) => b.id === pb.baslikId)?.ad ?? "",
      gelismeler,
      paketler: d.paketler.filter((p) => p.planId === plan.id && p.planBaslikId === pb.id && p.durum !== "iptal"),
      canlilar,
      muhabirler: pb.muhabirler.map((m) => ({ kisiId: m.kisiId, yer: m.yer })),
      live: !!pb.live || canlilar.length > 0,
      ozelId: oz && d.ozel.some((o) => o.id === oz) ? oz : undefined,
    };
  });

/* --- Haftanın dosyaları: ana dosyalar ve günlerin dosyaları --- */

export interface HaftaDosyaOzeti {
  baslikId: string;
  ad: string;
  kalemler: HaftalikKalem[];
  pkg: number;
}

export const haftaOzeti = (d: Durum, gun: string) => {
  const hafta = d.haftalik.find((h) => h.baslangic === haftaBasi(gun));
  if (!hafta) return undefined;
  const ad = (id?: string) => d.basliklar.find((b) => b.id === id)?.ad ?? "";
  const dosyalar = new Map<string, HaftaDosyaOzeti>();
  for (const k of hafta.kalemler) {
    if (!k.baslikId || k.karar === "ret") continue;
    const x = dosyalar.get(k.baslikId) ?? { baslikId: k.baslikId, ad: ad(k.baslikId), kalemler: [], pkg: 0 };
    x.kalemler.push(k);
    if (k.paketBasligi) x.pkg++;
    dosyalar.set(k.baslikId, x);
  }
  const anaIdler = new Set(hafta.anaKonular.map((a) => a.baslikId).filter(Boolean));
  return {
    hafta,
    anaDosyalar: hafta.anaKonular.map((a) => ({ ...a, ad: a.baslikId ? ad(a.baslikId) || a.baslik : a.baslik, dosya: a.baslikId ? dosyalar.get(a.baslikId) : undefined })),
    dosyalar: [...dosyalar.values()].filter((x) => !anaIdler.has(x.baslikId)).sort((a, b) => b.kalemler.length - a.kalemler.length),
  };
};

/* --- Özel yayınlar: süren ve yaklaşan --- */

export interface OzelKarti {
  o: OzelYayin;
  kalanGun: number;
  planda: boolean;
  nafize: number;
  icerik: number;
  hazir: number;
}

const gunFarki = (a: string, b: string) => Math.round((new Date(b + "T12:00:00").getTime() - new Date(a + "T12:00:00").getTime()) / 86_400_000);

export const ozelKartlari = (d: Durum, gun: string, en = 3): OzelKarti[] =>
  d.ozel
    .filter((o) => !ozelGecti(o, gun))
    .sort((a, b) => a.tarih.localeCompare(b.tarih))
    .slice(0, en)
    .map((o) => {
      const icerikler = ozelIcerikleri(d, o.id);
      return {
        o,
        kalanGun: Math.max(0, gunFarki(gun, o.tarih)),
        planda: ozelPlanda(o),
        nafize: ozelNafizeleri(d, o.id).length,
        icerik: icerikler.length,
        hazir: icerikler.filter((p) => p.durum === "tamamlandi").length,
      };
    });

/* --- Muhabir istatistikleri --- */

/** Ayın en çok iş bitiren muhabirleri (Muhasebe'nin "biten iş" kuralıyla, muhabirRaporu'ndan), önceki ayla. */
export const ilkMuhabirler = (d: Durum, ayi: string, en = 5) =>
  muhabirRaporu(d, ayi)
    .filter((s) => s.bu.biten > 0 || s.onceki.biten > 0)
    .sort((a, b) => b.bu.biten - a.bu.biten || b.onceki.biten - a.onceki.biten)
    .slice(0, en);

/** Son n haftanın öneri ve yayınlanan iş sayısı (haftalar Cumartesi başlar, en eskisi önce). */
export const haftalikSeri = (d: Durum, gun: string, n = 8) => {
  const bu = haftaBasi(gun);
  return Array.from({ length: n }, (_, i) => {
    const bas = gunEkle(bu, -7 * (n - 1 - i));
    const son = gunEkle(bas, 6);
    const icinde = (g?: string) => !!g && g >= bas && g <= son;
    return {
      bas,
      oneri: d.oneriler.filter((o) => o.durum !== "takip" && !o.takipTuru && icinde(yerelGun(o.zaman))).length,
      yayin: d.paketler.filter((p) => p.durum === "tamamlandi" && icinde(paketGunu(d, p))).length,
    };
  });
};
