import type { Durum, RotaProgrami } from "./veri";

/*
 * Mesai (kullanıcı: personelin çalışma vakitleri belli, birime düşen bildirim yalnız o an mesaide
 * olana gitsin; kimse yoksa ilk vardiyaya girene). Vardiyalar rotadan aktarılan çalışma
 * programında (`Durum.rotaProgramlari`, rotaProgrami.ts): kişi → gün → "07:00-16:00", İstanbul
 * saati. Saf, saklanmaz; bütün tarayıcılar aynı kayıttan aynı sonucu çıkarır.
 *
 * Şimdilik yalnız Script Editor ve Newsdesk (kullanıcı). Rotada olmayan kişi (aktarılmamış dönem,
 * eşleşmemiş ad) "bilinmiyor": ona bildirim her zaman gider, bugünkü gibi.
 */
export const MESAI_BIRIMLERI: readonly string[] = ["scriptEditor", "newsdesk"];

/* İstanbul 2016'dan beri yaz saatine geçmiyor: sabit +03:00. */
const IST_MS = 3 * 3600_000;
const GUN_MS = 24 * 3600_000;
/* Bitişi okunmamış eski vardiya ("07:00"): kurumun olağan vardiyası kadar sürer sayılır. */
const VARSAYILAN_SURE_MS = 9 * 3600_000;
/* Sonraki vardiya en çok bu kadar ileride aranır (hafta sonu izni iki gün). */
const ARAMA_GUNU = 4;

const istGunu = (an: number) => new Date(an + IST_MS).toISOString().slice(0, 10);
const gunKaydir = (gun: string, n: number) => new Date(Date.parse(`${gun}T12:00:00Z`) + n * GUN_MS).toISOString().slice(0, 10);

/* "7:00", "07.00", "0700" → dakika; okunamayan null. */
const dakika = (s: string | undefined): number | null => {
  const m = s?.trim().match(/^(\d{1,2})[:.]?(\d{2})$/);
  if (!m) return null;
  const sa = +m[1], dk = +m[2];
  return sa < 24 && dk < 60 ? sa * 60 + dk : null;
};

/* O günü kapsayan dönemlerden en son aktarılanı (rota değişince yeniden aktarılıyor). */
const gununDonemi = (programlar: RotaProgrami[], gun: string) => {
  let secili: RotaProgrami | undefined;
  for (const p of programlar) if (p.bas <= gun && gun <= p.bit && (!secili || p.zaman > secili.zaman)) secili = p;
  return secili;
};

/**
 * Kişinin o günkü vardiyası, ms cinsinden [başlangıç, bitiş): null o gün çalışmıyor, undefined
 * bilinmiyor (o günün dönemi yok ya da kişi o dönemde hiç yok). Bitiş başlangıçtan önceyse
 * vardiya gece yarısını geçiyor.
 */
export const vardiyaAraligi = (d: Pick<Durum, "rotaProgramlari">, kisiId: string, gun: string): [number, number] | null | undefined => {
  const p = gununDonemi(d.rotaProgramlari ?? [], gun);
  const program = p?.kisiler[kisiId];
  if (!program) return undefined;
  const v = program[gun];
  if (!v) return null;
  const [b, s] = v.split("-");
  const bas = dakika(b);
  if (bas === null) return undefined;
  const gece = Date.parse(`${gun}T00:00:00Z`) - IST_MS;
  const basMs = gece + bas * 60_000;
  const son = dakika(s);
  let bitMs = son === null ? basMs + VARSAYILAN_SURE_MS : gece + son * 60_000;
  if (bitMs <= basMs) bitMs += GUN_MS;
  return [basMs, bitMs];
};

/** O an mesaide mi: önceki günün gece vardiyası da sayılır; undefined bilinmiyor. */
export const mesaideMi = (d: Pick<Durum, "rotaProgramlari">, kisiId: string, an: number): boolean | undefined => {
  const gun = istGunu(an);
  const bugun = vardiyaAraligi(d, kisiId, gun);
  const dun = vardiyaAraligi(d, kisiId, gunKaydir(gun, -1));
  if (bugun === undefined && dun === undefined) return undefined;
  return [bugun, dun].some((a) => !!a && a[0] <= an && an < a[1]);
};

/** O andan sonraki ilk vardiyanın başlangıcı (ms); bulunamazsa undefined. */
export const sonrakiGiris = (d: Pick<Durum, "rotaProgramlari">, kisiId: string, an: number): number | undefined => {
  const gun = istGunu(an);
  for (let i = 0; i <= ARAMA_GUNU; i++) {
    const a = vardiyaAraligi(d, kisiId, gunKaydir(gun, i));
    if (a && a[0] > an) return a[0];
  }
  return undefined;
};

/*
 * Birime düşen bildirimin bu kişiye görünmeye başladığı an (ms); null görünmez. Hareket ve rota
 * nesnesine bağlı önbellek: zil her çizimde son hareketleri baştan süzüyor.
 */
const onbellek = new WeakMap<object, { rota: readonly RotaProgrami[]; anlar: Map<string, number | null> }>();

const gorunmeAni = (d: Pick<Durum, "rotaProgramlari">, kisiId: string, alicilar: readonly string[], zaman: string): number | null => {
  const t = Date.parse(zaman);
  const ben = mesaideMi(d, kisiId, t);
  // Mesaide ya da rotası bilinmeyen kişi bildirimi o an alır.
  if (ben !== false) return t;
  // Mesaide biri varsa mesai dışındakine gitmez; iş sırada bekliyor, vardiyaya giren orada görür.
  if (alicilar.some((id) => mesaideMi(d, id, t) === true)) return null;
  // Kimse yoksa: ilk vardiyaya girene (aynı saatte girenlerin hepsine), vardiyası başlarken.
  const girisler = alicilar.map((id) => sonrakiGiris(d, id, t)).filter((x): x is number => x !== undefined);
  if (!girisler.length) return t;
  const ilk = Math.min(...girisler);
  return sonrakiGiris(d, kisiId, t) === ilk ? ilk : null;
};

/**
 * Bildirim bu kişiye hangi an itibarıyla görünür (ISO); null görünmez. `alicilar`: birimin
 * bildirimi alabilecek kişileri (yazan hariç). Gecikmeli görünen bildirim (ilk vardiya) o andan
 * önce null; okunmamış sayımı bu anla yapılır, vardiyadan önce zile bakmış kişide okunmuş
 * görünmesin.
 */
export const birimBildirimAni = (
  d: Pick<Durum, "rotaProgramlari">,
  kisiId: string,
  alicilar: readonly string[],
  h: { zaman: string },
  simdi = Date.now(),
): string | null => {
  const rota = d.rotaProgramlari ?? [];
  let k = onbellek.get(h);
  // Rota yeniden aktarılınca kayıt yeni dizi: önbellek o hareket için baştan kurulur.
  if (!k || k.rota !== rota) onbellek.set(h, (k = { rota, anlar: new Map() }));
  const anahtar = `${kisiId}|${alicilar.join(",")}`;
  let an = k.anlar.get(anahtar);
  if (an === undefined) {
    an = gorunmeAni(d, kisiId, alicilar, h.zaman);
    k.anlar.set(anahtar, an);
  }
  if (an === null || simdi < an) return null;
  return an === Date.parse(h.zaman) ? h.zaman : new Date(an).toISOString();
};
