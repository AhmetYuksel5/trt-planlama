import { TBC, kisiAr, sehirAr } from "./etiketler";
import { gelismeKalemi, kalemKilitli, kalemPaketli } from "./haftalik";
import { arSade } from "./planAktar";
import { kodlariAyikla, paketYazisi, yerAyir, type BagBlogu } from "./serbestBag";
import { belgelikKalem, kalemDugumleri, kalemGelismeMetni, kalemPaketMetni, kalemPaketMuhabiri, kalemPaketYeri, paragraf, type PmDugum } from "./serbestBelge";
import type { SatirTanimi } from "./serbestTanima";
import { kisiBul, type Durum, type HaftalikKalem, type HaftalikPlan } from "./veri";

/**
 * Weekly serbest belgesinin satırları ile haftanın kaydı arasındaki bağ (4. aşama; Next Day'inki serbestBag.ts,
 * aynı ilke: son eşitlenen değer, ilk okumada kayıt kazanır, imleçli satıra dokunulmaz, tek eşitleyici).
 * Weekly'de kalem gelişmeyi ve PKG'yi birlikte taşıyabilir; satır hangi parçayı taşıdığını bağında söyler:
 *   "d:<başlık>"                       dosya (gün başlığının altındaki ara başlık; havuzdaki başlık)
 *   "kg:<kalem>"                       kalemin gelişmesi ("YER / metin")
 *   "kp:<kalem>"                       kalemin PKG'si ("YER / Strap / muhabirler PKG")
 *   "hm:<gün>~<dosya>:<kişi,…>"        dosyanın o günkü muhabiri ("YER / ad")
 * Bağlam: gün başlığı (h4) günü, ara başlık dosyayı verir; bölüm başlığı (h2) kapatır (ana dosyalar bölümü
 * bağlanmaz). Gelişme satırı yazılınca kalem açılır (Next Day'in gelişmesi gibi; karar toplantıda);
 * PKG satırı ✓ ile (SerbestHafta, satirdanKalem). Next Day'e aktarılmış kalem satırdan değişmez.
 */

export type HaftaIslemi =
  | { tur: "dosya"; baslikId: string; ad: string }
  | { tur: "kalemEkle"; id: string; tarih: string; baslikId?: string; yer?: string; metin: string; eski?: HaftalikKalem }
  | { tur: "kalemGuncelle"; id: string; alanlar: Partial<HaftalikKalem> }
  | { tur: "kalemSil"; id: string }
  | { tur: "muhabirEkle"; tarih: string; baslikId: string; kisiId: string; yer?: string }
  | { tur: "muhabirCikar"; tarih: string; baslikId: string; kisiId: string }
  | { tur: "muhabirYer"; tarih: string; baslikId: string; kisiId: string; yer?: string };

export interface HaftaEsitlemesi {
  islemler: HaftaIslemi[];
  baglar: Map<number, string | null>;
  yazilar: Map<number, PmDugum>;
  degistir: Map<number, PmDugum | PmDugum[]>;
  silinecek: number[];
  eklenecek: { once: number; dugum: PmDugum }[];
  son: Map<string, string>;
  silinen: Map<string, unknown>;
}

type HBag = { tur: "d"; id: string } | { tur: "kg"; id: string } | { tur: "kp"; id: string } | { tur: "hm"; tarih: string; dosya: string; kisiler: string[] };
export const hBagOku = (s: unknown): HBag | null => {
  if (typeof s !== "string") return null;
  const i = s.indexOf(":");
  const tur = s.slice(0, i);
  const geri = s.slice(i + 1);
  if ((tur === "d" || tur === "kg" || tur === "kp") && geri) return { tur, id: geri };
  if (tur === "hm") {
    const [yer, kisiler] = geri.split(":");
    const [tarih, dosya] = (yer ?? "").split("~");
    if (tarih && dosya && kisiler) return { tur, tarih, dosya, kisiler: kisiler.split(",").filter(Boolean) };
  }
  return null;
};
export const hBagYaz = (b: HBag) => (b.tur === "hm" ? `hm:${b.tarih}~${b.dosya}:${[...b.kisiler].sort().join(",")}` : `${b.tur}:${b.id}`);
const BAG_TURU = { d: "baslik", kg: "gelisme", kp: "pkg", hm: "muhabir" } as const;

/* Gelişme satırının değeri: yer ve metin (paketsiz kalemin sondaki biçimi ayıklanır). */
const kgYazi = (s: string) => {
  const y = yerAyir(kodlariAyikla(s) || s);
  return { yer: y.yer, metin: y.metin };
};
const kgDeger = (s: string) => {
  const y = kgYazi(s);
  return `${arSade(y.yer ?? "")}|${arSade(y.metin)}`;
};
const kgKayit = (k: HaftalikKalem) => kgDeger(kalemGelismeMetni(k));
const kpDeger = (s: string) => {
  const y = paketYazisi(s);
  return `${arSade(y.yer ?? "")}|${arSade(y.strap)}|${arSade(y.muhabir)}`;
};
const kpKayit = (d: Durum, k: HaftalikKalem) => `${arSade(kalemPaketYeri(d, k))}|${arSade(k.paketBasligi?.trim() || TBC)}|${arSade(kalemPaketMuhabiri(d, k))}`;
const mDeger = (kisiler: string[], yer?: string) => `${[...kisiler].sort().join(",")}|${arSade(yer ?? "")}`;
const gorunenYer = (d: Durum, kisiId: string, yer?: string) => yer?.trim() || sehirAr(kisiBul(d, kisiId)?.sehir);
export const dosyaMuhabirSatiri = (d: Durum, tarih: string, dosya: string, kisiId: string, yer?: string): PmDugum => {
  const y = gorunenYer(d, kisiId, yer);
  const ad = kisiAr(kisiBul(d, kisiId));
  const n = paragraf(y ? `${y} / ${ad}` : ad);
  return { ...n, attrs: { ...(n.attrs ?? {}), bag: `hm:${tarih}~${dosya}:${kisiId}` } };
};
const kalemSatiri = (d: Durum, k: HaftalikKalem, parca: "kg" | "kp") => kalemDugumleri(d, k).find((x) => String(x.attrs?.bag).startsWith(`${parca}:`));

export const haftaEsitle = (o: {
  bloklar: BagBlogu[];
  tanimlar: SatirTanimi[];
  d: Durum;
  hafta: HaftalikPlan;
  son: ReadonlyMap<string, string>;
  silinen: ReadonlyMap<string, unknown>;
  ilkMetinler: ReadonlySet<string>;
  kimlik: (on: string) => string;
}): HaftaEsitlemesi => {
  const { bloklar, tanimlar, d, hafta: h } = o;
  const e: HaftaEsitlemesi = { islemler: [], baglar: new Map(), yazilar: new Map(), degistir: new Map(), silinecek: [], eklenecek: [], son: new Map(o.son), silinen: new Map(o.silinen) };
  const kalemler = new Map(h.kalemler.map((k) => [k.id, k]));
  const havuzda = new Map<string, string>();
  for (const b of d.basliklar) if (!havuzda.has(arSade(b.ad))) havuzda.set(arSade(b.ad), b.id);
  const baslikAdi = (id: string) => arSade(d.basliklar.find((b) => b.id === id)?.ad ?? yeniDosyalar.get(id) ?? "");
  const yeniDosyalar = new Map<string, string>();
  // Dosyanın o günkü muhabirleri bu turun işlemleriyle güncel.
  const muhabirler = new Map<string, Map<string, string | undefined>>();
  const dosyaM = (tarih: string, dosya: string) => {
    const k = `${tarih}~${dosya}`;
    if (!muhabirler.has(k)) muhabirler.set(k, new Map((h.dosyaBilgileri ?? []).find((x) => x.tarih === tarih && x.baslikId === dosya)?.muhabirler.map((m) => [m.kisiId, m.yer]) ?? []));
    return muhabirler.get(k)!;
  };
  const kilitli = (k: HaftalikKalem) => kalemKilitli(h, k);

  const sahip = new Map<string, number>();
  bloklar.forEach((b, i) => {
    const x = hBagOku(b.bag);
    if (!x) return;
    const k = hBagYaz(x);
    if (!sahip.has(k) || (!bloklar[sahip.get(k)!].metin.trim() && b.metin.trim())) sahip.set(k, i);
  });
  const gecerli = (x: HBag | null): boolean => {
    if (!x) return false;
    if (x.tur === "d") return d.basliklar.some((b) => b.id === x.id);
    if (x.tur === "hm") return true;
    const k = kalemler.get(x.id);
    return !!k && belgelikKalem(h, k) && (x.tur === "kp" ? kalemPaketli(k) : true);
  };
  const bagla = (i: number, bag: HBag | null, eski: string | null | undefined) => {
    const yeni = bag ? hBagYaz(bag) : null;
    if ((eski ?? null) !== yeni) e.baglar.set(i, yeni);
  };
  const bagliKalem = new Set<string>();
  const bagliMuhabir = new Map<string, Set<string>>();
  const muhabirBagla = (tarih: string, dosya: string, kisiler: string[]) => {
    const k = `${tarih}~${dosya}`;
    const s = bagliMuhabir.get(k) ?? new Set<string>();
    for (const x of kisiler) s.add(x);
    bagliMuhabir.set(k, s);
  };
  bloklar.forEach((b, i) => {
    const x = hBagOku(b.bag);
    if (!x || sahip.get(hBagYaz(x)) !== i || !gecerli(x)) return;
    if (x.tur === "kg" || x.tur === "kp") bagliKalem.add(`${x.tur}:${x.id}`);
    if (x.tur === "hm") muhabirBagla(x.tarih, x.dosya, x.kisiler);
  });
  const mEkle = (tarih: string, dosya: string, kisiId: string, yer?: string) => {
    e.islemler.push({ tur: "muhabirEkle", tarih, baslikId: dosya, kisiId, ...(yer && { yer }) });
    dosyaM(tarih, dosya).set(kisiId, yer);
  };
  const mCikar = (tarih: string, dosya: string, kisiId: string) => {
    if (!dosyaM(tarih, dosya).has(kisiId)) return;
    e.islemler.push({ tur: "muhabirCikar", tarih, baslikId: dosya, kisiId });
    dosyaM(tarih, dosya).delete(kisiId);
  };

  let gun: string | undefined;
  let dosya: string | undefined;
  const bolumBasi = new Map<string, number>();
  bloklar.forEach((b, i) => {
    const t = tanimlar[i] ?? { tur: null };
    const ham = hBagOku(b.bag);
    const anahtar = ham ? hBagYaz(ham) : "";
    const sahibi = !!ham && sahip.get(anahtar) === i;
    const elleBaska = !!ham && t.elle && t.tur !== BAG_TURU[ham.tur];
    const bag = sahibi && !elleBaska && gecerli(ham) ? ham : null;
    const geriGelebilir = !!ham && !elleBaska && o.silinen.has(anahtar);

    // Eski kalem çipi açık metin satırlarına (birleşik kalem iki satır).
    if (b.cip?.tur === "kalem") {
      const k = kalemler.get(b.cip.id);
      if (k && belgelikKalem(h, k)) {
        const n = kalemDugumleri(d, k, (b.kaynak as "onceki" | "haftalik" | null) ?? undefined);
        if (n.length) {
          e.degistir.set(i, n);
          if (n.some((x) => String(x.attrs?.bag).startsWith("kg:"))) e.son.set(`kg:${k.id}`, kgKayit(k));
          if (kalemPaketli(k)) e.son.set(`kp:${k.id}`, kpKayit(d, k));
        }
      }
      return;
    }
    // Kalemi gündemden düşen (ret, ön incelemede red, başka haftaya) satır gider.
    if (ham && sahibi && (ham.tur === "kg" || ham.tur === "kp") && kalemler.has(ham.id) && !gecerli(ham) && !geriGelebilir) {
      e.silinecek.push(i);
      e.son.delete(anahtar);
      return;
    }
    if (ham && !bag && !geriGelebilir) bagla(i, null, b.bag);
    if (b.tur === "diger") return;
    if (b.tur === "heading" && b.seviye !== 3) {
      gun = b.seviye === 4 && b.gun ? b.gun : undefined;
      dosya = undefined;
      return;
    }
    const bagTuru = bag ?? (geriGelebilir ? ham : null);
    const tur = bagTuru ? BAG_TURU[bagTuru.tur] : t.tur;
    const metin = b.metin.trim();

    if (tur === "baslik") {
      dosya = undefined;
      if (!gun || !metin) return;
      if (bag?.tur === "d" && baslikAdi(bag.id) === arSade(metin)) {
        dosya = bag.id;
        bolumBasi.set(`${gun}~${dosya}`, i);
        return;
      }
      if (b.imlecli) {
        dosya = bag?.tur === "d" ? bag.id : undefined;
        if (dosya) bolumBasi.set(`${gun}~${dosya}`, i);
        return;
      }
      const ad = arSade(metin);
      let id = havuzda.get(ad);
      if (!id) {
        if (b.kaynak || o.ilkMetinler.has(metin)) return;
        id = o.kimlik("b");
        havuzda.set(ad, id);
        yeniDosyalar.set(id, metin);
      }
      if (!h.dosyalar?.includes(id)) e.islemler.push({ tur: "dosya", baslikId: id, ad: metin });
      dosya = id;
      bolumBasi.set(`${gun}~${dosya}`, i);
      return bagla(i, { tur: "d", id }, b.bag);
    }

    if (tur === "gelisme") {
      const yazi = kgYazi(b.metin);
      const deger = kgDeger(b.metin);
      if (bag?.tur === "kg") {
        const k = hBagYaz(bag);
        const rec = kalemler.get(bag.id)!;
        if (b.imlecli) return;
        const son = o.son.get(k);
        const kayit = kgKayit(rec);
        const yeniden = () => {
          const n = kalemSatiri(d, rec, "kg");
          if (n) e.yazilar.set(i, n);
          e.son.set(k, kayit);
        };
        if (!yazi.metin) {
          if (kilitli(rec)) return yeniden();
          // Satırın yazısı silindi: PKG'si varsa kalem PKG olarak kalır, yoksa silinir.
          if (kalemPaketli(rec)) e.islemler.push({ tur: "kalemGuncelle", id: rec.id, alanlar: { metin: "", baslik: undefined } });
          else e.islemler.push({ tur: "kalemSil", id: rec.id });
          e.silinen.set(k, rec);
          e.son.delete(k);
          return;
        }
        if (son === undefined) return deger !== kayit ? yeniden() : void e.son.set(k, kayit);
        if (deger !== son) {
          if (kilitli(rec)) return yeniden();
          e.islemler.push({ tur: "kalemGuncelle", id: rec.id, alanlar: { yer: yazi.yer, metin: yazi.metin, baslik: undefined, ...(gun && { tarih: gun, baslikId: dosya }) } });
          e.son.set(k, deger);
          return;
        }
        if (kayit !== son) return yeniden();
        if (gun && (rec.tarih !== gun || rec.baslikId !== dosya) && !kilitli(rec)) e.islemler.push({ tur: "kalemGuncelle", id: rec.id, alanlar: { tarih: gun, baslikId: dosya } });
        return;
      }
      if (!gun || !yazi.metin || b.imlecli) return;
      if (ham?.tur === "kg" && !kalemler.has(ham.id)) {
        const eski = o.silinen.get(hBagYaz(ham)) as HaftalikKalem | undefined;
        if (eski) {
          e.islemler.push({ tur: "kalemEkle", id: eski.id, tarih: gun, baslikId: dosya, ...(yazi.yer && { yer: yazi.yer }), metin: yazi.metin, eski });
          e.silinen.delete(hBagYaz(ham));
          e.son.set(hBagYaz(ham), deger);
          return bagla(i, ham, b.bag);
        }
      }
      const uyan = h.kalemler.find((k) => !bagliKalem.has(`kg:${k.id}`) && belgelikKalem(h, k) && k.tarih === gun && k.baslikId === dosya && gelismeKalemi(k) && arSade(k.metin || k.baslik || "") === arSade(yazi.metin));
      if (uyan) {
        bagliKalem.add(`kg:${uyan.id}`);
        e.son.set(`kg:${uyan.id}`, kgKayit(uyan));
        return bagla(i, { tur: "kg", id: uyan.id }, b.bag);
      }
      if (b.kaynak || o.ilkMetinler.has(metin)) return;
      const id = o.kimlik("hk");
      e.islemler.push({ tur: "kalemEkle", id, tarih: gun, baslikId: dosya, ...(yazi.yer && { yer: yazi.yer }), metin: yazi.metin });
      bagliKalem.add(`kg:${id}`);
      e.son.set(`kg:${id}`, deger);
      return bagla(i, { tur: "kg", id }, b.bag);
    }

    if (tur === "pkg" && bag?.tur === "kp") {
      const k = hBagYaz(bag);
      const rec = kalemler.get(bag.id)!;
      if (b.imlecli) return;
      const son = o.son.get(k);
      const kayit = kpKayit(d, rec);
      const deger = kpDeger(b.metin);
      const yeniden = () => {
        const n = kalemSatiri(d, rec, "kp");
        if (n) e.yazilar.set(i, n);
        e.son.set(k, kayit);
      };
      if (son === undefined) return arSade(b.metin) !== arSade(kalemPaketMetni(d, rec)) ? yeniden() : void e.son.set(k, kayit);
      if (deger !== son) {
        if (kilitli(rec)) return yeniden();
        const y = paketYazisi(b.metin);
        if (!y.strap) return yeniden();
        const alanlar: Partial<HaftalikKalem> = {};
        if (arSade(y.strap) === arSade(TBC)) Object.assign(alanlar, { paketBasligi: undefined, paketIstendi: true });
        else if (arSade(y.strap) !== arSade(rec.paketBasligi ?? "")) Object.assign(alanlar, { paketBasligi: y.strap, paketIstendi: undefined });
        if (y.yer && arSade(y.yer) !== arSade(kalemPaketYeri(d, rec))) alanlar.yer = y.yer;
        if (arSade(y.muhabir) !== arSade(kalemPaketMuhabiri(d, rec))) {
          if (!y.muhabir) Object.assign(alanlar, { muhabirler: [], muhabirTbc: undefined });
          else if (arSade(y.muhabir) === arSade(TBC)) Object.assign(alanlar, { muhabirler: [], muhabirTbc: true });
          else if (t.kisiIdleri?.length) Object.assign(alanlar, { muhabirler: [...new Set(t.kisiIdleri)], muhabirTbc: undefined });
        }
        if (gun && (rec.tarih !== gun || rec.baslikId !== dosya)) Object.assign(alanlar, { tarih: gun, baslikId: dosya });
        if (Object.keys(alanlar).length) e.islemler.push({ tur: "kalemGuncelle", id: rec.id, alanlar });
        e.son.set(k, deger);
        return;
      }
      if (kayit !== son) return yeniden();
      return;
    }

    if (tur === "muhabir") {
      const kisiler = [...new Set(t.kisiIdleri ?? [])];
      const yer = t.yer;
      if (bag?.tur === "hm") {
        const k = hBagYaz(bag);
        const m = dosyaM(bag.tarih, bag.dosya);
        if (b.imlecli) return muhabirBagla(bag.tarih, bag.dosya, bag.kisiler);
        const deger = mDeger(kisiler, yer);
        const son = o.son.get(k);
        if (!kisiler.length) {
          for (const x of bag.kisiler) mCikar(bag.tarih, bag.dosya, x);
          e.silinen.set(k, bag);
          e.son.delete(k);
          return bagla(i, null, b.bag);
        }
        if (son === undefined || deger === son) {
          const kalan = bag.kisiler.filter((x) => m.has(x));
          if (!kalan.length) {
            e.silinecek.push(i);
            e.son.delete(k);
            return;
          }
          muhabirBagla(bag.tarih, bag.dosya, kalan);
          e.son.set(k, son ?? deger);
          return;
        }
        const hedefGun = gun ?? bag.tarih;
        const hedefDosya = dosya ?? bag.dosya;
        const tasindi = hedefGun !== bag.tarih || hedefDosya !== bag.dosya;
        for (const x of bag.kisiler) if (!kisiler.includes(x) || tasindi) mCikar(bag.tarih, bag.dosya, x);
        for (const x of kisiler) {
          const hm = dosyaM(hedefGun, hedefDosya);
          if (!hm.has(x)) mEkle(hedefGun, hedefDosya, x, yer);
          else if (yer && arSade(hm.get(x) ?? "") !== arSade(yer)) {
            e.islemler.push({ tur: "muhabirYer", tarih: hedefGun, baslikId: hedefDosya, kisiId: x, yer });
            hm.set(x, yer);
          }
        }
        const yeni: HBag = { tur: "hm", tarih: hedefGun, dosya: hedefDosya, kisiler };
        e.son.delete(k);
        e.son.set(hBagYaz(yeni), deger);
        muhabirBagla(hedefGun, hedefDosya, kisiler);
        return bagla(i, yeni, b.bag);
      }
      if (!gun || !dosya || !kisiler.length || b.imlecli) return;
      const m = dosyaM(gun, dosya);
      const tumuVar = kisiler.every((x) => m.has(x));
      const eski = ham?.tur === "hm" ? o.silinen.get(hBagYaz(ham)) : undefined;
      if (!tumuVar && (b.kaynak || o.ilkMetinler.has(metin)) && !eski) return;
      for (const x of kisiler) if (!m.has(x)) mEkle(gun, dosya, x, yer);
      if (eski) e.silinen.delete(hBagYaz(ham!));
      const yeni: HBag = { tur: "hm", tarih: gun, dosya, kisiler };
      e.son.set(hBagYaz(yeni), mDeger(kisiler, yer));
      muhabirBagla(gun, dosya, kisiler);
      return bagla(i, yeni, b.bag);
    }
  });

  // Belgeden kalkan bağlı satırlar: kayıt başkası tarafından değiştirilmediyse gelişme kalemi silinir
  // (PKG'si varsa metni boşalır), muhabir dosyadan çıkar. PKG satırı silinmek kalemi silmez.
  const belgedekiler = new Set<string>();
  bloklar.forEach((b, i) => {
    const x = hBagOku(e.baglar.has(i) ? e.baglar.get(i) : b.bag);
    if (x && !e.silinecek.includes(i)) belgedekiler.add(hBagYaz(x));
    if (e.degistir.has(i)) for (const n of [e.degistir.get(i)!].flat()) if (n.attrs?.bag) belgedekiler.add(String(n.attrs.bag));
  });
  for (const [k, deger] of o.son) {
    if (belgedekiler.has(k) || !e.son.has(k)) continue;
    const bag = hBagOku(k);
    e.son.delete(k);
    if (bag?.tur === "kg") {
      const rec = kalemler.get(bag.id);
      if (rec && belgelikKalem(h, rec) && !kilitli(rec) && kgKayit(rec) === deger) {
        if (kalemPaketli(rec)) {
          // Yalnız gelişme satırı silindi, PKG satırı belgede: kalem PKG olarak kalır.
          if (belgedekiler.has(`kp:${rec.id}`)) e.islemler.push({ tur: "kalemGuncelle", id: rec.id, alanlar: { metin: "", baslik: undefined } });
        } else e.islemler.push({ tur: "kalemSil", id: rec.id });
        e.silinen.set(k, rec);
      }
    } else if (bag?.tur === "hm") {
      for (const x of bag.kisiler) mCikar(bag.tarih, bag.dosya, x);
      e.silinen.set(k, bag);
    }
  }

  // Klasikte dosyaya eklenen muhabir: dosyanın bölümünün sonuna (PKG satırlarından önce).
  for (const [yer, bas] of bolumBasi) {
    const [tarih, dosyaId] = yer.split("~");
    let son = bas + 1;
    let pkgBas = -1;
    for (let j = bas + 1; j < bloklar.length && bloklar[j].tur !== "heading"; j++) {
      son = j + 1;
      if (pkgBas < 0 && (hBagOku(bloklar[j].bag)?.tur === "kp" || tanimlar[j]?.tur === "pkg")) pkgBas = j;
    }
    const bagli = bagliMuhabir.get(yer) ?? new Set<string>();
    for (const [kisiId, myer] of dosyaM(tarih, dosyaId)) {
      if (bagli.has(kisiId) || e.islemler.some((x) => x.tur === "muhabirCikar" && x.tarih === tarih && x.baslikId === dosyaId && x.kisiId === kisiId)) continue;
      const n = dosyaMuhabirSatiri(d, tarih, dosyaId, kisiId, myer);
      e.eklenecek.push({ once: pkgBas >= 0 ? pkgBas : son, dugum: n });
      e.son.set(String(n.attrs?.bag), mDeger([kisiId], gorunenYer(d, kisiId, myer)));
    }
  }
  return e;
};

/*
 * ✓: tanınan PKG satırından Weekly kalemi (TASLAK değil: karar toplantıda, Next Day'e kesinleşince geçer).
 * Günü ve dosyası üstteki gün ve ara başlıktan; gelişmesi aynı dosyada, araya muhabir satırı girmeden üstteki
 * gelişme kalemi (gelismeKalemId; Weekly'deki gelişme–PKG bağı).
 */
export const satirdanKalemGirdisi = (
  hafta: HaftalikPlan,
  bloklar: { tur: string; seviye?: number; gun?: string; metin: string; bag?: string | null }[],
  tanimlar: SatirTanimi[],
  i: number,
): { tarih: string; dosyaAdi?: string; dosyaId?: string; yer?: string; strap: string; muhabirler: string[]; tbc: boolean; gelismeKalemId?: string } | null => {
  const y = paketYazisi(bloklar[i].metin);
  if (!y.strap) return null;
  let tarih: string | undefined;
  let dosyaAdi: string | undefined;
  let dosyaId: string | undefined;
  let gelismeKalemId: string | undefined;
  let muhabirGecti = false;
  for (let j = i - 1; j >= 0; j--) {
    const x = bloklar[j];
    const bag = hBagOku(x.bag);
    if (x.tur === "heading" && x.seviye === 4) {
      tarih = x.gun;
      break;
    }
    if (x.tur === "heading" && x.seviye !== 3) break;
    if (!dosyaAdi && (bag?.tur === "d" || tanimlar[j]?.tur === "baslik")) {
      dosyaAdi = x.metin.trim();
      dosyaId = bag?.tur === "d" ? bag.id : undefined;
      continue;
    }
    if (dosyaAdi) continue;
    if (bag?.tur === "hm" || tanimlar[j]?.tur === "muhabir") muhabirGecti = true;
    if (!gelismeKalemId && !muhabirGecti && bag?.tur === "kg") {
      const k = hafta.kalemler.find((z) => z.id === bag.id);
      if (k && gelismeKalemi(k)) gelismeKalemId = k.id;
    }
  }
  if (!tarih) return null;
  const t = tanimlar[i];
  const tbc = arSade(y.muhabir) === arSade(TBC);
  return {
    tarih,
    dosyaAdi,
    dosyaId,
    ...(y.yer && { yer: y.yer }),
    strap: arSade(y.strap) === arSade(TBC) ? "" : y.strap,
    muhabirler: y.muhabir && !tbc ? [...new Set(t?.kisiIdleri ?? [])] : [],
    tbc,
    ...(dosyaAdi && gelismeKalemId && { gelismeKalemId }),
  };
};
