import type { EditorState } from "@tiptap/pm/state";
import type { Node as PmNode } from "@tiptap/pm/model";
import { haftaDosyasiBagla, serbestHaftaEsitle } from "../../eylemler";
import { arSade } from "../../planAktar";
import { yerAyir } from "../../serbestBag";
import { hBagOku, hBagYaz } from "../../serbestHaftaBag";
import { haftaTakipBasligi } from "../../serbestBelge";
import type { SatirTanimi } from "../../serbestTanima";
import { getir, haftaBul, kimlik, type HaftalikPlan, type Kisi } from "../../veri";
import type { Anahtar } from "../../dil";
import { TANIMA, tanimaBlogu } from "../serbest/Cekirdek";

/**
 * Weekly serbest belgesinde satırı elle kayda dönüştürme (Next Day'inki nextday/SerbestKayit.ts; düğme
 * serbest/KayitDugmesi.ts). Gün başlığının (h4) altında: ara başlık dosya (havuzdaki aynı adlı başlık), gelişme
 * satırı dosyanın kalemi (karar toplantıda), muhabir satırı dosyanın o günkü muhabiri. Üstteki dosya henüz
 * kayıtlı değilse onu da kaydeder; "متابعات" dosya değil (altındaki kalem dosyasız). Kayıtlı kalem satırı
 * kalemden ayrıldıysa "Kaydı güncelle". PKG'nin ✓'si ayrı (SerbestHafta).
 */
type Sonuc = { baglar: { i: number; bag: string }[]; kalem?: string } | { hata: Anahtar };

/* Satırın bağlamı: gün (h4) ve üstündeki dosya (kayıtlıysa kimliği, değilse adı). */
const baglam = (doc: PmNode, tanimlar: SatirTanimi[], i: number) => {
  let dosya: { j: number; id?: string; ad: string } | undefined;
  for (let j = i - 1; j >= 0; j--) {
    const x = doc.child(j);
    if (x.type.name === "heading" && x.attrs.level === 4) return { tarih: x.attrs.gun ? String(x.attrs.gun) : undefined, dosya };
    if (x.type.name === "heading" && x.attrs.level !== 3) return { tarih: undefined, dosya };
    if (dosya) continue;
    const bag = hBagOku(x.attrs.bag);
    if (bag?.tur === "d") dosya = { j, id: bag.id, ad: x.textContent.trim() };
    else if ((x.type.name === "heading" && x.attrs.level === 3) || tanimlar[j]?.tur === "baslik") dosya = { j, ad: x.textContent.trim() };
  }
  return { tarih: undefined, dosya };
};

const kalemBul = (haftaId: string, id: string) => haftaBul(getir(), haftaId)?.kalemler.find((k) => k.id === id);

export const haftaKayitDugmesi = (haftaId: string) => (st: EditorState, i: number): { etiket: Anahtar; tur: string } | null => {
  const n = st.doc.child(i);
  if (n.attrs.bag) {
    const b = hBagOku(n.attrs.bag);
    if (b?.tur !== "kg") return null;
    const k = kalemBul(haftaId, b.id);
    if (!k) return null;
    const y = yerAyir(tanimaBlogu(n).metin);
    return arSade(y.metin) !== arSade(k.metin) || arSade(y.yer ?? "") !== arSade(k.yer ?? "") ? { etiket: "sbKayitGuncelle", tur: "guncelle" } : null;
  }
  const tur = TANIMA.getState(st)?.tanimlar[i]?.tur;
  if (tur === "baslik") return arSade(n.textContent) === arSade(haftaTakipBasligi()) ? null : { etiket: "sbKayitDosya", tur };
  if (tur === "gelisme") return { etiket: "sbKayitKalem", tur };
  if (tur === "muhabir") return { etiket: "sbKayitMuhabir", tur };
  return null;
};

/* Kalemi silinmiş bağlı satır (gelişme, PKG, biçim, not yüzü). */
export const haftaYetimi = (haftaId: string) => (bag: string) => {
  const b = hBagOku(bag);
  const h = haftaBul(getir(), haftaId);
  if (!b || !h) return false;
  return (b.tur === "kg" || b.tur === "kp" || b.tur === "kb" || b.tur === "kn") && !h.kalemler.some((k) => k.id === b.id);
};

/* Bağlı satırın kalemi öneriden geldiyse önerinin kimliği (gelişme, PKG, biçim, not yüzü). */
export const haftaOnerisi = (haftaId: string) => (bag: string) => {
  const b = hBagOku(bag);
  if (!b || !(b.tur === "kg" || b.tur === "kp" || b.tur === "kb" || b.tur === "kn")) return undefined;
  return kalemBul(haftaId, b.id)?.oneriId;
};

export const haftaSatirdanKayit = (ben: Kisi, hafta: HaftalikPlan, st: EditorState, i: number): Sonuc => {
  const doc = st.doc;
  const n = doc.child(i);
  const tanimlar = TANIMA.getState(st)?.tanimlar ?? [];
  const metin = tanimaBlogu(n).metin.trim();
  const bag = hBagOku(n.attrs.bag);
  if (bag?.tur === "kg") {
    const k = kalemBul(hafta.id, bag.id);
    if (!k) return { hata: "sbKayitYapilamadi" };
    const y = yerAyir(metin);
    serbestHaftaEsitle(ben, hafta.id, [{ tur: "kalemGuncelle", id: k.id, alanlar: { metin: y.metin, yer: y.yer } }]);
    return arSade(kalemBul(hafta.id, k.id)?.metin ?? "") === arSade(y.metin) ? { baglar: [] } : { hata: "sbKayitYetki" };
  }
  const tur = tanimlar[i]?.tur;
  if (tur === "baslik") {
    const id = haftaDosyasiBagla(ben, hafta.id, metin);
    return id ? { baglar: [{ i, bag: hBagYaz({ tur: "d", id }) }] } : { hata: "sbKayitYetki" };
  }
  const c = baglam(doc, tanimlar, i);
  if (!c.tarih) return { hata: "sbKayitGunYok" };
  const baglar: { i: number; bag: string }[] = [];
  let dosyaId = c.dosya?.id;
  const takip = c.dosya && arSade(c.dosya.ad) === arSade(haftaTakipBasligi());
  if (c.dosya && !dosyaId && !takip) {
    dosyaId = haftaDosyasiBagla(ben, hafta.id, c.dosya.ad) ?? undefined;
    if (!dosyaId) return { hata: "sbKayitYetki" };
    baglar.push({ i: c.dosya.j, bag: hBagYaz({ tur: "d", id: dosyaId }) });
  }
  if (takip) dosyaId = undefined;
  if (tur === "gelisme") {
    const y = yerAyir(metin);
    if (!y.metin) return { hata: "sbKayitYapilamadi" };
    const id = kimlik("hk");
    serbestHaftaEsitle(ben, hafta.id, [{ tur: "kalemEkle", id, tarih: c.tarih, ...(dosyaId && { baslikId: dosyaId }), ...(y.yer && { yer: y.yer }), metin: y.metin }]);
    if (!kalemBul(hafta.id, id)) return { hata: "sbKayitYetki" };
    return { baglar: [...baglar, { i, bag: hBagYaz({ tur: "kg", id }) }], kalem: id };
  }
  if (tur === "muhabir") {
    if (!dosyaId) return { hata: "sbKayitBaslikYok" };
    const kisiler = tanimlar[i]?.kisiIdleri ?? [];
    if (!kisiler.length) return { hata: "sbKayitKisiYok" };
    const yer = tanimlar[i]?.yer;
    serbestHaftaEsitle(ben, hafta.id, kisiler.map((kisiId) => ({ tur: "muhabirEkle" as const, tarih: c.tarih!, baslikId: dosyaId!, kisiId, ...(yer && { yer }) })));
    const dosya = (haftaBul(getir(), hafta.id)?.dosyaBilgileri ?? []).find((x) => x.tarih === c.tarih && x.baslikId === dosyaId);
    if (!kisiler.every((k) => dosya?.muhabirler.some((m) => m.kisiId === k))) return { hata: "sbKayitYetki" };
    return { baglar: [...baglar, { i, bag: hBagYaz({ tur: "hm", tarih: c.tarih, dosya: dosyaId, kisiler }) }] };
  }
  return { hata: "sbKayitYapilamadi" };
};
