import { gunEkle } from "./tarih";
import { HAFTA_DURUM_ADI, ONERI_DURUM_ADI, PAKET_DURUM_ADI, PLAN_DURUM_ADI } from "./etiketler";
import type { Anahtar } from "./dil";
import type { Durum, Is, Kisi, Paket, TalimatAdimi, TalimatBagi } from "./veri";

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
    .filter((x) => x.durum !== "bitti" && !x.silindi && talimatSorumlusuMu(x, kisiId))
    .sort((a, b) => Number(!!b.acil) - Number(!!a.acil) || (a.sonTarih ?? "9").localeCompare(b.sonTarih ?? "9") || b.zaman.localeCompare(a.zaman));

/** Verenin talimatları: onay bekleyen önde, sonra açık, kapananlar sonda. */
export const verdigimTalimatlar = (d: Pick<Durum, "isler">, kisiId: string, bugun: string): Is[] => {
  const sira: Record<TalimatDurumu, number> = { onayBekliyor: 0, gecikti: 1, okunmadi: 2, okundu: 3, suruyor: 4, kapandi: 5 };
  return (d.isler ?? []).filter((x) => x.talimat && !x.silindi && x.olusturan === kisiId).sort((a, b) => sira[talimatDurumu(a, bugun)] - sira[talimatDurumu(b, bugun)] || b.zaman.localeCompare(a.zaman));
};

/*
 * Hatırlatma gereken (kullanıcı: açana kadar her sabah; son tarih yaklaşınca ya da geçince): açık
 * talimatta okumamış sorumlu, ya da son tarihi yakın/geçmiş ve teslim etmemiş sorumlu. Gün başına bir.
 */
export const hatirlatmalar = (d: Pick<Durum, "isler">, bugun: string): { is: Is; kisiId: string; neden: "okunmadi" | "yakin" | "gecikti" }[] => {
  const l: { is: Is; kisiId: string; neden: "okunmadi" | "yakin" | "gecikti" }[] = [];
  for (const x of d.isler ?? []) {
    if (!x.talimat || x.silindi || x.durum === "bitti" || x.teslim || x.zaman.slice(0, 10) >= bugun) continue;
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

/*
 * Adımlar (kullanıcı: planlamacı yaptığını talimatın içine koysun, bağlasın; yönetici ne yapılmış, ne eksik görsün).
 * Bağlı işin hali kaydından okunur: paket ilerledikçe talimat kendiliğinden ilerler, ikinci kez işaretlenmez.
 */
export interface AdimHali {
  hal: "bitti" | "suruyor" | "iptal" | "kayip";
  /** Arapça içerik ya da elle yazılan metin; plan ve Weekly'de boş, ekran `tarih`ten yazar. */
  baslik: string;
  durum?: Anahtar;
  tarih?: string;
  href?: string;
}
const OZEL_BITTI = new Set<string>(["onayli", "uygulandi", "hazir"]);
export const adimHali = (d: Durum, a: Pick<TalimatAdimi, "metin" | "bag" | "bitti">): AdimHali => {
  const b = a.bag;
  const yok: AdimHali = { hal: "kayip", baslik: a.metin ?? "" };
  if (!b) return { hal: a.bitti ? "bitti" : "suruyor", baslik: a.metin ?? "" };
  if (b.tur === "adres") return { hal: "bitti", baslik: a.metin || b.id.replace(/^https?:\/\/(www\.)?/i, ""), href: b.id };
  if (b.tur === "paket") {
    const p = d.paketler.find((x) => x.id === b.id);
    return p ? { hal: p.durum === "tamamlandi" ? "bitti" : p.durum === "iptal" ? "iptal" : "suruyor", baslik: p.baslik, durum: PAKET_DURUM_ADI[p.durum], href: `#/paketler/${p.id}` } : yok;
  }
  if (b.tur === "oneri") {
    const o = d.oneriler.find((x) => x.id === b.id);
    if (!o) return yok;
    // Pakete dönen önerinin işi pakette sürüyor.
    const p = d.paketler.find((x) => x.id === o.paketId);
    if (o.durum === "planaEklendi" && p) return adimHali(d, { bag: { tur: "paket", id: p.id } });
    return { hal: o.durum === "planaEklendi" ? "bitti" : o.durum === "reddedildi" || o.durum === "geriCekildi" ? "iptal" : "suruyor", baslik: o.haberBasligi, durum: ONERI_DURUM_ADI[o.durum], href: `#/oneriler/${o.id}` };
  }
  if (b.tur === "nextday") {
    const p = d.planlar.find((x) => x.id === b.id);
    return p ? { hal: p.durum === "onayli" || p.durum === "devralindi" ? "bitti" : "suruyor", baslik: "", tarih: p.tarih, durum: PLAN_DURUM_ADI[p.durum], href: `#/nextday/${p.id}` } : yok;
  }
  if (b.tur === "haftalik") {
    const h = d.haftalik.find((x) => x.id === b.id);
    return h ? { hal: h.durum === "kesinlesti" ? "bitti" : "suruyor", baslik: "", tarih: h.baslangic, durum: HAFTA_DURUM_ADI[h.durum], href: `#/haftalik/${h.id}` } : yok;
  }
  const o = d.ozel.find((x) => x.id === b.id);
  return o ? { hal: o.durum && OZEL_BITTI.has(o.durum) ? "bitti" : "suruyor", baslik: o.ad, tarih: o.tarih, durum: OZEL_BITTI.has(o.durum ?? "") ? "plOnayli" : "hdHazirlik", href: `#/ozel/${o.id}` } : yok;
};

/** Haber talimatında haberin kendisi ilk adım: kimse bağlamadan plana, üretime, yayına ilerler. */
export const talimatAdimlari = (x: Is): TalimatAdimi[] => [
  ...(x.haberOneriId ? [{ id: "haber", bag: { tur: "oneri" as const, id: x.haberOneriId }, ekleyen: x.olusturan, zaman: x.zaman }] : []),
  ...(x.adimlar ?? []),
];

/** Kaçı bitti, hangileri eksik; iptal edilen ve silinmiş iş sayılmaz. */
export const talimatIlerlemesi = (d: Durum, x: Is) => {
  const l = talimatAdimlari(x)
    .map((a) => ({ adim: a, hal: adimHali(d, a) }))
    .filter(({ hal }) => hal.hal === "bitti" || hal.hal === "suruyor");
  return { toplam: l.length, biten: l.filter((y) => y.hal.hal === "bitti").length, eksik: l.filter((y) => y.hal.hal === "suruyor") };
};

/* Adımı talimatı gören herkes koyar: işi yapan çoğu zaman bilgi alan birimdeki planlamacı. Silmek ekleyenin, sorumlunun, verenin. */
export const adimKoyabilir = (x: Is, k: Pick<Kisi, "id" | "birim" | "hesapYoneticisi">) => !x.silindi && x.durum !== "bitti" && talimatiGorebilir(x, k);
export const adimSilebilir = (x: Is, a: TalimatAdimi, k: Pick<Kisi, "id" | "birim" | "hesapYoneticisi">) =>
  a.id !== "haber" && adimKoyabilir(x, k) && (a.ekleyen === k.id || x.olusturan === k.id || talimatSorumlulari(x).includes(k.id));

export const ayniBag = (a?: TalimatBagi, b?: TalimatBagi) => !!a && !!b && a.tur === b.tur && a.id === b.id;

/** Kişinin son dokunduğu işler: bağlarken aramadan önce karşısına çıkar. */
export const sonIslerim = (d: Durum, kisiId: string, x: Is, n = 6): TalimatBagi[] => {
  const l: TalimatBagi[] = [];
  for (const h of d.hareketler) {
    if (h.kisiId !== kisiId) continue;
    const b: TalimatBagi | undefined = h.paketId ? { tur: "paket", id: h.paketId } : h.oneriId ? { tur: "oneri", id: h.oneriId } : h.planId ? { tur: "nextday", id: h.planId } : undefined;
    if (!b || l.some((y) => ayniBag(y, b)) || talimatAdimlari(x).some((a) => ayniBag(a.bag, b)) || adimHali(d, { bag: b }).hal === "kayip") continue;
    l.push(b);
    if (l.length === n) break;
  }
  return l;
};

/** Talimatın gelişmeleri, yenisi önce: kendi kaydındaki izlerden. */
export type TalimatOlayi = { zaman: string; kisiId: string; tur: "verildi" | "okudu" | "yazdi" | "bagladi" | "bitirdi" | "teslim" | "geri" | "kapandi"; metin?: string; adim?: TalimatAdimi };
export const talimatOlaylari = (x: Is): TalimatOlayi[] => {
  const l: TalimatOlayi[] = [{ zaman: x.zaman, kisiId: x.olusturan, tur: "verildi" }];
  for (const [k, z] of Object.entries(x.okuyanlar ?? {})) l.push({ zaman: z, kisiId: k, tur: "okudu" });
  for (const a of x.adimlar ?? []) {
    // Talimatla birlikte yazılan adımlar ayrı gelişme değil.
    if (a.ekleyen !== x.olusturan || Date.parse(a.zaman) - Date.parse(x.zaman) > 5000) l.push({ zaman: a.zaman, kisiId: a.ekleyen, tur: a.bag ? "bagladi" : "yazdi", adim: a });
    if (a.bitti) l.push({ ...a.bitti, tur: "bitirdi", adim: a });
  }
  for (const e of x.eskiTeslimler ?? []) l.push({ zaman: e.teslim.zaman, kisiId: e.teslim.kisiId, tur: "teslim", metin: e.teslim.not }, { zaman: e.geri.zaman, kisiId: e.geri.kisiId, tur: "geri", metin: e.geri.not });
  if (x.geriGonderme && !x.eskiTeslimler?.length) l.push({ zaman: x.geriGonderme.zaman, kisiId: x.geriGonderme.kisiId, tur: "geri", metin: x.geriGonderme.not });
  if (x.teslim) l.push({ zaman: x.teslim.zaman, kisiId: x.teslim.kisiId, tur: "teslim", metin: x.teslim.not });
  if (x.kapanis) l.push({ ...x.kapanis, tur: "kapandi" });
  return l.sort((a, b) => b.zaman.localeCompare(a.zaman));
};

/** Bağlı işlerin hareketleri (kişisel bildirimler dışında). */
export const bagliHareketler = (d: Durum, x: Is) => {
  const paket = new Set<string>(), oneri = new Set<string>(), plan = new Set<string>();
  for (const a of talimatAdimlari(x)) {
    if (a.bag?.tur === "paket") paket.add(a.bag.id);
    if (a.bag?.tur === "nextday") plan.add(a.bag.id);
    if (a.bag?.tur === "oneri") {
      oneri.add(a.bag.id);
      const p = d.oneriler.find((o) => o.id === a.bag!.id)?.paketId;
      if (p) paket.add(p);
    }
  }
  // Planın hareketi yalnız planın kendisininki: içindeki her paketin satırı talimatı boğmasın.
  return d.hareketler.filter((h) => !h.veri?.kime && ((h.paketId && paket.has(h.paketId)) || (h.oneriId && oneri.has(h.oneriId)) || (h.planId && plan.has(h.planId) && !h.paketId && !h.oneriId)));
};

/** Kişinin gördüğü talimatlar (Talimatlar sayfası): süren, biten, kaldırılan. */
export const talimatListesi = (d: Pick<Durum, "isler">, k: Pick<Kisi, "id" | "birim" | "hesapYoneticisi">, sekme: "suren" | "biten" | "kaldirilan"): Is[] =>
  (d.isler ?? [])
    .filter((x) => x.talimat && talimatiGorebilir(x, k))
    .filter((x) => (sekme === "kaldirilan" ? !!x.silindi && (x.olusturan === k.id || !!k.hesapYoneticisi) : !x.silindi && (x.durum === "bitti") === (sekme === "biten")))
    .sort((a, b) => (sekme === "suren" ? Number(!!b.acil) - Number(!!a.acil) || (a.sonTarih ?? "9").localeCompare(b.sonTarih ?? "9") : 0) || (b.kapanis?.zaman ?? b.zaman).localeCompare(a.kapanis?.zaman ?? a.zaman));

/** Menüdeki sayı: sorumlusunda açık talimat, verende kabulünü bekleyen teslim. */
export const talimatSayisi = (d: Pick<Durum, "isler">, kisiId: string) =>
  (d.isler ?? []).filter((x) => x.talimat && !x.silindi && x.durum !== "bitti" && (x.teslim ? x.olusturan === kisiId : talimatSorumlusuMu(x, kisiId))).length;
