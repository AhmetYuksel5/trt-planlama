import type { EditorState } from "@tiptap/pm/state";
import type { Node as PmNode } from "@tiptap/pm/model";
import { serbestBaslikBagla, serbestPlanEsitle } from "../../eylemler";
import { arSade } from "../../planAktar";
import { bagOku, bagYaz, yerAyir } from "../../serbestBag";
import type { SatirTanimi } from "../../serbestTanima";
import { getir, kimlik, type Kisi, type NextDayPlan } from "../../veri";
import type { Anahtar } from "../../dil";
import { TANIMA, tanimaBlogu } from "../serbest/Cekirdek";

/**
 * Next Day serbest belgesinde satırı elle kayda dönüştürme (serbest/KayitDugmesi.ts). Tanınan ve kayıtlı olmayan
 * satır: başlık plana (havuzdaki aynı adlı başlık, yoksa yeni), gelişme üstündeki başlığa, muhabir satırındaki
 * kişiler üstündeki başlığa. Üstteki başlık henüz kayıtlı değilse onu da kaydeder. Kayıtlı gelişme satırı
 * kaydındaki metinden ayrıldıysa "Kaydı güncelle". PKG'nin ✓'si ayrı (SerbestPaket.ts).
 */
type Sonuc = { baglar: { i: number; bag: string }[] } | { hata: Anahtar };

/* Satırın üstündeki başlık: kayıtlıysa bağı, değilse adı. Bölüm başlığı (h2) bağlamı kapatır. */
const ustBaslik = (doc: PmNode, tanimlar: SatirTanimi[], i: number): { j: number; pbId?: string; ad?: string } | null => {
  for (let j = i - 1; j >= 0; j--) {
    const x = doc.child(j);
    if (x.type.name === "heading" && x.attrs.level !== 3) return null;
    const bag = bagOku(x.attrs.bag);
    if (bag?.tur === "b") return { j, pbId: bag.pbId };
    if ((x.type.name === "heading" && x.attrs.level === 3) || tanimlar[j]?.tur === "baslik") return { j, ad: x.textContent.trim() };
  }
  return null;
};

const gelismeKaydi = (planId: string, id: string) => getir().gelismeler.find((g) => g.id === id && g.planId === planId);

export const planKayitDugmesi = (planId: string) => (st: EditorState, i: number): { etiket: Anahtar; tur: string } | null => {
  const n = st.doc.child(i);
  const bag = n.attrs.bag ? String(n.attrs.bag) : "";
  if (bag) {
    // Kayıtlı gelişme kaydından ayrıldıysa güncellenebilir; öbür kayıtlı satırlar düğmesiz.
    const b = bagOku(bag);
    if (b?.tur !== "g") return null;
    const g = gelismeKaydi(planId, b.id);
    if (!g) return null;
    const y = yerAyir(tanimaBlogu(n).metin);
    return arSade(y.metin) !== arSade(g.metin) || arSade(y.yer ?? "") !== arSade(g.yer ?? "") ? { etiket: "sbKayitGuncelle", tur: "guncelle" } : null;
  }
  const tur = TANIMA.getState(st)?.tanimlar[i]?.tur;
  if (tur === "baslik") return { etiket: "sbKayitBaslik", tur };
  if (tur === "gelisme") return { etiket: "sbKayitGelisme", tur };
  if (tur === "muhabir") return { etiket: "sbKayitMuhabir", tur };
  return null;
};

/* Kaydı silinmiş ya da iptal edilmiş bağlı satır (başlık plandan çıkmış, gelişme ya da paket yok). */
export const planYetimi = (planId: string) => (bag: string) => {
  const b = bagOku(bag);
  const d = getir();
  const plan = d.planlar.find((x) => x.id === planId);
  if (!b || !plan) return false;
  if (b.tur === "b") return !plan.basliklar.some((x) => x.id === b.pbId);
  if (b.tur === "g") return !d.gelismeler.some((g) => g.id === b.id && g.planId === planId);
  if (b.tur === "p") {
    const p = d.paketler.find((x) => x.id === b.id);
    return !p || p.durum === "iptal";
  }
  return false;
};

/* Bağlı satırın kaydı öneriden geldiyse önerinin kimliği (gelişme, PKG). */
export const planOnerisi = (planId: string) => (bag: string) => {
  const b = bagOku(bag);
  const d = getir();
  if (b?.tur === "g") return d.gelismeler.find((g) => g.id === b.id && g.planId === planId)?.oneriId;
  if (b?.tur === "p") return d.paketler.find((x) => x.id === b.id)?.oneriId;
  return undefined;
};

export const satirdanKayit = (ben: Kisi, plan: NextDayPlan, st: EditorState, i: number): Sonuc => {
  const doc = st.doc;
  const n = doc.child(i);
  const tanimlar = TANIMA.getState(st)?.tanimlar ?? [];
  const metin = tanimaBlogu(n).metin.trim();
  const bag = bagOku(n.attrs.bag);
  if (bag?.tur === "g") {
    const g = gelismeKaydi(plan.id, bag.id);
    if (!g) return { hata: "sbKayitYapilamadi" };
    const y = yerAyir(metin);
    return serbestPlanEsitle(ben, plan.id, [{ tur: "gelismeGuncelle", id: g.id, pbId: g.planBaslikId, ...(y.yer && { yer: y.yer }), metin: y.metin }]) ? { baglar: [] } : { hata: "sbKayitYetki" };
  }
  const tur = tanimlar[i]?.tur;
  if (tur === "baslik") {
    const pbId = serbestBaslikBagla(ben, plan.id, metin);
    return pbId ? { baglar: [{ i, bag: bagYaz({ tur: "b", pbId }) }] } : { hata: "sbKayitYetki" };
  }
  // Gelişme ve muhabir üstteki başlığa; başlık kayıtlı değilse o da kaydedilir.
  const ust = ustBaslik(doc, tanimlar, i);
  const baglar: { i: number; bag: string }[] = [];
  let pbId = ust?.pbId;
  if (ust && !pbId && ust.ad) {
    pbId = serbestBaslikBagla(ben, plan.id, ust.ad) ?? undefined;
    if (!pbId) return { hata: "sbKayitYetki" };
    baglar.push({ i: ust.j, bag: bagYaz({ tur: "b", pbId }) });
  }
  if (tur === "gelisme") {
    const y = yerAyir(metin);
    if (!y.metin) return { hata: "sbKayitYapilamadi" };
    const id = kimlik("g");
    if (!serbestPlanEsitle(ben, plan.id, [{ tur: "gelismeEkle", id, ...(pbId && { pbId }), ...(y.yer && { yer: y.yer }), metin: y.metin }]) || !gelismeKaydi(plan.id, id)) return { hata: "sbKayitYetki" };
    return { baglar: [...baglar, { i, bag: bagYaz({ tur: "g", id }) }] };
  }
  if (tur === "muhabir") {
    if (!pbId) return { hata: "sbKayitBaslikYok" };
    const kisiler = tanimlar[i]?.kisiIdleri ?? [];
    if (!kisiler.length) return { hata: "sbKayitKisiYok" };
    const yer = tanimlar[i]?.yer;
    serbestPlanEsitle(ben, plan.id, kisiler.map((kisiId) => ({ tur: "muhabirEkle" as const, pbId: pbId!, kisiId, ...(yer && { yer }) })));
    // Eylem yetkisiz işlemi atlıyor: kişilerin gerçekten yazıldığı kayıttan.
    const pb = getir().planlar.find((x) => x.id === plan.id)?.basliklar.find((x) => x.id === pbId);
    if (!kisiler.every((k) => pb?.muhabirler.some((m) => m.kisiId === k))) return { hata: "sbKayitYetki" };
    return { baglar: [...baglar, { i, bag: bagYaz({ tur: "m", pbId, kisiler }) }] };
  }
  return { hata: "sbKayitYapilamadi" };
};
