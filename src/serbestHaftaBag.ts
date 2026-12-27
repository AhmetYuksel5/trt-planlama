import { dosyaBagsizMuhabirleri } from "./planBag";
import { TBC, kisiAr, muhabirUnvani, pkgGruplari, sehirAr } from "./etiketler";
import { metin } from "./dil";
import { masaEtiketi } from "./masaEtiketi";
import { ciktiDili } from "./ornekDili";
import { dosyaDuzeni, gelismeKalemi, kalemPaketli } from "./haftalik";
import { arSade } from "./planAktar";
import { haftaEtiketBagi, paketYazisi, type Etiket } from "./serbestBag";
import { belgelikKalem, haftaTakipBasligi, paragraf, type PmDugum } from "./serbestBelge";
import type { SatirTanimi } from "./serbestTanima";
import { kisiBul, type Durum, type HaftalikKalem, type HaftalikPlan } from "./veri";

/**
 * Weekly serbest belgesinin satırları ile haftanın kaydı arasındaki bağ (Next Day'inki serbestBag.ts). Bağı satıra
 * düğme koyar (kullanıcı: bağları elle yapalım; haftalik/SerbestHaftaKayit.ts, PKG'de ✓); bağlı satır kayıttan geri
 * yazılmaz, kayda kendiliğinden yazmaz.
 * Weekly'de kalem gelişmeyi ve PKG'yi birlikte taşıyabilir; satır hangi parçayı taşıdığını bağında söyler:
 *   "d:<başlık>"                       dosya (gün başlığının altındaki ara başlık; havuzdaki başlık)
 *   "kg:<kalem>"                       kalemin gelişmesi ("YER / metin")
 *   "kp:<kalem>"                       kalemin PKG'si ("YER / Strap / muhabirler PKG")
 *   "hm:<gün>~<dosya>:<kişi,…>"        dosyanın o günkü muhabiri ("YER / ad")
 * Bağlam: gün başlığı (h4) günü, ara başlık dosyayı verir; bölüm başlığı (h2) kapatır (ana dosyalar bölümü
 * bağlanmaz). Gelişme satırı düğmeyle kalem olur (karar toplantıda); PKG satırı ✓ ile (SerbestHafta,
 * satirdanKalemGirdisi).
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

type HBag =
  | { tur: "d"; id: string }
  | { tur: "kg"; id: string }
  | { tur: "kp"; id: string }
  | { tur: "kb"; id: string }
  | { tur: "kn"; id: string }
  | { tur: "km"; id: string; kisi: string }
  | { tur: "ht"; tarih: string; dosya: string }
  | { tur: "hl"; tarih: string; dosya: string }
  | { tur: "hm"; tarih: string; dosya: string; kisiler: string[] };
export const hBagOku = (s: unknown): HBag | null => {
  if (typeof s !== "string") return null;
  const i = s.indexOf(":");
  const tur = s.slice(0, i);
  const geri = s.slice(i + 1);
  if ((tur === "d" || tur === "kg" || tur === "kp" || tur === "kb" || tur === "kn") && geri) return { tur, id: geri };
  if (tur === "km") {
    const [id, kisi] = geri.split(":");
    if (id) return { tur, id, kisi: kisi ?? "" };
  }
  if (tur === "ht" || tur === "hl") {
    const [tarih, dosya] = geri.split("~");
    if (tarih && dosya) return { tur, tarih, dosya };
  }
  if (tur === "hm") {
    const [yer, kisiler] = geri.split(":");
    const [tarih, dosya] = (yer ?? "").split("~");
    if (tarih && dosya && kisiler) return { tur, tarih, dosya, kisiler: kisiler.split(",").filter(Boolean) };
  }
  return null;
};
export const hBagYaz = (b: HBag): string => {
  if (b.tur === "hm") return `hm:${b.tarih}~${b.dosya}:${[...b.kisiler].sort().join(",")}`;
  if (b.tur === "km") return `km:${b.id}:${b.kisi}`;
  if (b.tur === "ht" || b.tur === "hl") return `${b.tur}:${b.tarih}~${b.dosya}`;
  return `${b.tur}:${b.id}`;
};

const gorunenYer = (d: Durum, kisiId: string, yer?: string) => yer?.trim() || sehirAr(kisiBul(d, kisiId)?.sehir);
export const dosyaMuhabirSatiri = (d: Durum, tarih: string, dosya: string, kisiId: string, yer?: string): PmDugum => {
  const y = gorunenYer(d, kisiId, yer);
  const ad = kisiAr(kisiBul(d, kisiId));
  const n = paragraf(y ? `${y} / ${ad}` : ad);
  return { ...n, attrs: { ...(n.attrs ?? {}), bag: `hm:${tarih}~${dosya}:${kisiId}` } };
};

/*
 * Weekly belgesinin türetilmiş satırları, klasikteki gibi (belge/HaftalikBelge.tsx → Kalem, DosyaBolumu; Dosya.tsx →
 * DosyaBilgisi): kalemin masası, dosyasız PKG'nin PKG / PKG PROPOSAL'ı, gelişmenin bağlı ve dosyanın bağsız PKG gruplarının etiketi,
 * kalemin muhabir unvanı, dosyanın muhabir unvanı. `pbId` alanı burada "gün~dosya" bölümü.
 */
export const haftaEtiketleri = (d: Durum, h: HaftalikPlan): Etiket[] => {
  const dil = ciktiDili();
  const l: Etiket[] = [];
  const ks = h.kalemler.filter((k) => belgelikKalem(h, k));
  const unvan = (ids: string[]) => muhabirUnvani(ids.map((id) => kisiBul(d, id)));
  for (const k of ks) {
    const bolum = `${k.tarih}~${k.baslikId ?? ""}`;
    const paketli = kalemPaketli(k);
    const masa = masaEtiketi(d, k.tur, k.oneriId);
    if (masa) {
      const ilk = !k.baslikId || !paketli ? [`kg:${k.id}`, `kp:${k.id}`] : [`kp:${k.id}`];
      l.push({ bag: haftaEtiketBagi.masa(k.id), metin: masa, kalin: true, pbId: bolum, capa: (x) => ilk.includes(x) });
    }
    if (!k.baslikId && paketli) l.push({ bag: haftaEtiketBagi.pkg(k.id), metin: k.karar === "kabul" ? "PKG" : "PKG PROPOSAL", kalin: true, pbId: bolum, capa: (x) => x === `kp:${k.id}` });
    if (!paketli && !k.muhabirler.length && k.muhabirTbc)
      l.push({ bag: haftaEtiketBagi.kalemMuhabir(k.id), metin: metin("ciktiMuhabir", dil), kalin: true, pbId: bolum, capa: (x) => x === `km:${k.id}:` });
    else if (k.muhabirler.length > (paketli ? 1 : 0))
      l.push({
        bag: haftaEtiketBagi.kalemMuhabir(k.id),
        metin: unvan(k.muhabirler),
        kalin: true,
        pbId: bolum,
        capa: (x) => x.startsWith(`km:${k.id}:`) && x !== `km:${k.id}:`,
        // Paketli kalemin kişileri dosyanın muhabirlerinde de: kalemin kendi satırları PKG satırının altında.
        ...(paketli && { sonrasinda: `kp:${k.id}` }),
      });
  }
  const dosyalar = new Map<string, HaftalikKalem[]>();
  for (const k of ks) if (k.baslikId) dosyalar.set(`${k.tarih}~${k.baslikId}`, [...(dosyalar.get(`${k.tarih}~${k.baslikId}`) ?? []), k]);
  for (const b of h.dosyaBilgileri ?? []) if (!dosyalar.has(`${b.tarih}~${b.baslikId}`)) dosyalar.set(`${b.tarih}~${b.baslikId}`, []);
  for (const [bolum, dks] of dosyalar) {
    const [tarih, dosya] = bolum.split("~");
    const { gruplar, bagsiz } = dosyaDuzeni(dks);
    for (const g of gruplar)
      for (const [ad, grup] of pkgGruplari(g.paketler.map((k) => ({ k, durum: k.karar === "kabul" ? "onaylandi" : "taslak" })))) {
        const ids = new Set(grup.map((x) => `kp:${x.k.id}`));
        l.push({ bag: haftaEtiketBagi.gelismeGrubu(g.gelisme.id, ad), metin: ad, kalin: true, pbId: bolum, capa: (x) => ids.has(x) });
      }
    for (const [ad, grup] of pkgGruplari(bagsiz.map((k) => ({ k, durum: k.karar === "kabul" ? "onaylandi" : "taslak" })))) {
      const ids = new Set(grup.map((x) => `kp:${x.k.id}`));
      l.push({ bag: haftaEtiketBagi.grup(tarih, dosya, ad), metin: ad, kalin: true, pbId: bolum, capa: (x) => ids.has(x) });
    }
    const bilgi = (h.dosyaBilgileri ?? []).find((x) => x.tarih === tarih && x.baslikId === dosya);
    const kendi = bilgi ? dosyaBagsizMuhabirleri(h, bilgi).map((m) => m.kisiId) : [];
    const paketliler = dks.filter((k) => k.karar !== "ret" && kalemPaketli(k));
    const hepsi = [...new Set([...kendi, ...paketliler.flatMap((k) => k.muhabirler)])];
    // Dosyanın satırları: kendi muhabirleri ("hm:") ve tek muhabirli PKG'lerin kişisi (çok muhabirlinin satırları kalemde de var).
    const tekli = new Set(paketliler.filter((k) => k.muhabirler.length < 2).flatMap((k) => k.muhabirler.map((id) => `km:${k.id}:${id}`)));
    if (hepsi.length) l.push({ bag: haftaEtiketBagi.dosyaMuhabir(tarih, dosya), metin: unvan(hepsi), kalin: true, pbId: bolum, capa: (x) => x.startsWith(`hm:${bolum}:`) || tekli.has(x) });
    else if (bilgi?.muhabirTbc) l.push({ bag: haftaEtiketBagi.dosyaMuhabir(tarih, dosya), metin: metin("ciktiMuhabir", dil), kalin: true, pbId: bolum, capa: (x) => x === `ht:${bolum}` });
  }
  return l;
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
): { tarih: string; dosyaAdi?: string; dosyaId?: string; yer?: string; strap: string; muhabirler: string[]; tbc: boolean; yapimTbc?: true; gelismeKalemId?: string } | null => {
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
  // "متابعات" ara başlığı dosya değil: altındaki satır dosyasız kalem.
  if (dosyaAdi && arSade(dosyaAdi) === arSade(haftaTakipBasligi())) dosyaAdi = dosyaId = gelismeKalemId = undefined;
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
    ...(y.yapimTbc && { yapimTbc: true as const }),
    ...(dosyaAdi && gelismeKalemId && { gelismeKalemId }),
  };
};
