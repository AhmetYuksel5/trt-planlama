import { olayIsleri, olaySonu } from "./aylik";
import { aySonu, gunEkle } from "./tarih";
import type { AylikOlay, AylikPlan, Durum, YillikOlay, YillikPlan } from "./veri";
import { aylikKarsiligi, yillikSonu } from "./yillik";

/*
 * Yönetici takvimi (kullanıcı: yöneticinin en çok izlediği yer; günlük planın rutini
 * takvimin büyüsünü kaçırır): yalnız aylık ve yıllık plandan devşirilir, planları
 * yapan sorumlu. Aylığa alınmış yıllık olay bir kez, aylıktaki haliyle görünür.
 * Saklanmaz, kayıttan hesaplanır.
 */

export type TakvimKatmani = "olay" | "ozel" | "saha" | "gun" | "yillik";
export const TAKVIM_KATMANLARI: readonly TakvimKatmani[] = ["olay", "ozel", "saha", "gun", "yillik"];

export interface TakvimOgesi {
  id: string;
  kaynak: "aylik" | "yillik";
  baslik: string;
  yer?: string;
  bas: string;
  bit: string;
  /** Birden çok güne yayılan: takvimde şerit; tek gün: günün kutusunda. */
  serit: boolean;
  ana: boolean;
  tbc: boolean;
  /** Yıllıkta günü belli olmayan: şerit bütün ayı kaplar, kesik çizgiyle. */
  yalnizAy: boolean;
  katman: TakvimKatmani;
  aylik?: { plan: AylikPlan; olay: AylikOlay };
  yillik?: { plan: YillikPlan; olay: YillikOlay };
}

/* Katmanı: özel yayın etiketli ya da açılmış, dış görev (saha), uluslararası gün; kalan olay. */
const aylikKatmani = (o: AylikOlay): TakvimKatmani =>
  o.tur === "gun" ? "gun" : o.ozelId || o.etiketler.includes("ozel") ? "ozel" : olayIsleri(o).includes("deployment") ? "saha" : "olay";

/** Aralıkla kesişen takvim öğeleri; aylık olayın kapsam süresi (seçim öncesi günler) şeride katılır. */
export const takvimOgeleri = (d: Pick<Durum, "aylik" | "yillik">, bas: string, bit: string): TakvimOgesi[] => {
  const l: TakvimOgesi[] = [];
  for (const plan of d.aylik)
    for (const o of plan.olaylar ?? []) {
      const b = o.kapsamBas && o.kapsamBas < o.tarih ? o.kapsamBas : o.tarih;
      const s = [olaySonu(o), o.kapsamBit ?? ""].sort().pop()!;
      if (b > bit || s < bas) continue;
      l.push({ id: o.id, kaynak: "aylik", baslik: o.baslik, yer: o.yer, bas: b, bit: s, serit: s > b, ana: !!o.anaKapsam, tbc: !!o.tarihTbc, yalnizAy: false, katman: aylikKatmani(o), aylik: { plan, olay: o } });
    }
  for (const plan of d.yillik ?? [])
    for (const o of plan.olaylar) {
      if (aylikKarsiligi(d, o.id)) continue;
      const s = yillikSonu(o);
      if (o.tarih > bit || s < bas) continue;
      l.push({ id: o.id, kaynak: "yillik", baslik: o.baslik, yer: o.yer, bas: o.tarih, bit: s, serit: s > o.tarih, ana: !!o.anaKapsam, tbc: !!(o.tarihTbc || o.yalnizAy), yalnizAy: !!o.yalnizAy, katman: "yillik", yillik: { plan, olay: o } });
    }
  return l.sort((a, b) => a.bas.localeCompare(b.bas) || +b.ana - +a.ana || b.bit.localeCompare(a.bit) || a.baslik.localeCompare(b.baslik));
};

/** Haftanın pazartesisi: yönetici takvimi pazartesiyle başlar (kurumun haftalığı cumartesi; burada ay görünümü). */
export const pazartesi = (g: string) => {
  const gun = new Date(g + "T12:00:00").getDay();
  return gunEkle(g, -((gun + 6) % 7));
};

/** Ay görünümünün haftaları: ayın ilk gününün pazartesisinden son gününün haftasına. */
export const ayHaftalari = (ay: string): string[] => {
  const l: string[] = [];
  for (let h = pazartesi(ay + "-01"); h <= aySonu(ay + "-01"); h = gunEkle(h, 7)) l.push(h);
  return l;
};

/*
 * Haftanın şeritleri sıra sıra: her şerit ilk boş sıraya (önce ana kapsam, sonra erken başlayan,
 * sonra uzun). Ekranda en çok `enCok` sıra; kalan şeritler sayıyla.
 */
export interface SeritYeri {
  oge: TakvimOgesi;
  sira: number;
  /** Haftanın içinde 0–6 arası başlangıç sütunu ve kapladığı gün. */
  sutun: number;
  gun: number;
  /** Şerit haftadan önce başlıyor ya da sonra bitiyor (ucu açık çizilir). */
  oncedenGelir: boolean;
  sonraGider: boolean;
}
export const haftaSeritleri = (ogeler: TakvimOgesi[], hafta: string, enCok = 4): { yerler: SeritYeri[]; gizli: TakvimOgesi[] } => {
  const son = gunEkle(hafta, 6);
  const seritler = ogeler
    .filter((o) => o.serit && o.bas <= son && o.bit >= hafta)
    .sort((a, b) => +b.ana - +a.ana || a.bas.localeCompare(b.bas) || b.bit.localeCompare(a.bit));
  const siralar: string[][] = [];
  const yerler: SeritYeri[] = [];
  const gizli: TakvimOgesi[] = [];
  for (const o of seritler) {
    const b = o.bas > hafta ? o.bas : hafta;
    const s = o.bit < son ? o.bit : son;
    const gunler: string[] = [];
    for (let g = b; g <= s; g = gunEkle(g, 1)) gunler.push(g);
    let sira = siralar.findIndex((dolu) => !gunler.some((g) => dolu.includes(g)));
    if (sira < 0) sira = siralar.push([]) - 1;
    if (sira >= enCok) {
      gizli.push(o);
      continue;
    }
    siralar[sira].push(...gunler);
    const sutun = Math.round((new Date(b + "T12:00:00").getTime() - new Date(hafta + "T12:00:00").getTime()) / 864e5);
    yerler.push({ oge: o, sira, sutun, gun: gunler.length, oncedenGelir: o.bas < hafta, sonraGider: o.bit > son });
  }
  return { yerler, gizli };
};

/** Günün kutusundaki tek günlük öğeler. */
export const gununOgeleri = (ogeler: TakvimOgesi[], gun: string) => ogeler.filter((o) => !o.serit && o.bas === gun);

/*
 * Plandan gerçekleşen (kullanıcı: yönetici işin yapılıp yapılmadığını da görsün; rutin satırlar
 * takvime gelmez, sayısı kartta): Weekly'de gündeme alınan günler ve Next Day'e geçenler.
 */
export const gerceklesen = (d: Pick<Durum, "haftalik">, aylikOlayId: string) => {
  const kalemler = d.haftalik.flatMap((h) => h.kalemler).filter((k) => k.aylikOlayId === aylikOlayId);
  return { weekly: kalemler.length, nextDay: kalemler.filter((k) => k.aktarim).length };
};

/*
 * Eksik kalanlar (kullanıcı: sorumluya hatırlatma): `gun` gün içinde başlayan aylık olayın ekibi
 * yoksa ya da dış görevinde gidiş-dönüş yoksa; yıllıkta bu ay ya da gelecek ay olup aylığa
 * alınmamışsa. Her eksik planın sorumlusuyla.
 */
export type EksikTuru = "ekip" | "gorev" | "aylikYok";
export interface Eksik {
  oge: TakvimOgesi;
  tur: EksikTuru;
  sorumluId?: string;
}
export const eksikler = (d: Pick<Durum, "aylik" | "yillik">, bugun: string, gun = 7): Eksik[] => {
  const l: Eksik[] = [];
  const ufuk = gunEkle(bugun, gun);
  for (const o of takvimOgeleri(d, bugun, aySonu(gunEkle(aySonu(bugun), 1)))) {
    if (o.aylik) {
      const a = o.aylik.olay;
      if (a.tur === "gun" || o.bas > ufuk || o.bit < bugun) continue;
      if (!a.ekip.length) l.push({ oge: o, tur: "ekip", sorumluId: o.aylik.plan.sorumluId });
      else if (olayIsleri(a).includes("deployment") && !(a.gorev?.gidis && a.gorev?.donus)) l.push({ oge: o, tur: "gorev", sorumluId: o.aylik.plan.sorumluId });
    } else if (o.yillik && o.bas <= aySonu(gunEkle(aySonu(bugun), 1))) {
      // Yıllıktaki olay ayı gelince aylık planda olmalı; sorumlu aylığın sorumlusu (yoksa yıllığın).
      const ay = (o.bas > bugun ? o.bas : bugun).slice(0, 7);
      const aylikPlan = d.aylik.find((p) => p.ay === ay);
      l.push({ oge: o, tur: "aylikYok", sorumluId: aylikPlan?.sorumluId ?? o.yillik.plan.sorumluId });
    }
  }
  return l;
};
