import { bitmisMi, bitmisTarihi, paketGunu } from "./bitmisPaket";
import { sade } from "./sade";
import { gorunenFaaliyetler } from "./takvim";
import { baslikBul, type Durum, type Kisi } from "./veri";
import { oneriGorebilir, paketGorebilir, sayfaGorebilir } from "./yetki";

/*
 * Geçmişte arama (kullanıcı: "bu konuyu daha önce kim yaptı, ne zaman yayınlandı"). Sayfa araması bütün sözcükleri
 * arayıp türden birkaç sonuç veriyor; burada bütün kayıt, sözcüklerin bir kısmı da tutsa bulunur, çok tutan ve
 * yeni olan önde. Saf; kişinin göremediği kayıt ve sayfa aranmaz.
 */
export const GECMIS_TURLERI = ["paket", "oneri", "gelisme", "canli", "weekly", "aylik", "yillik", "ozel", "takvim"] as const;
export type GecmisTuru = (typeof GECMIS_TURLERI)[number];
export interface GecmisKaydi {
  tur: GecmisTuru;
  id: string;
  tarih: string;
  metin: string;
  /** Plandaki dosya, yayının adı. */
  dosya?: string;
  yer?: string;
  muhabirId?: string;
  muhabirAdi?: string;
  durum?: string;
  /** Bitmiş pakette: yayın, stok, yapılmadı. */
  bitti?: string;
  yol: string;
  /** Sorgudaki sözcüklerden kaçı tuttu (0–1). */
  uyum: number;
}
export interface GecmisSuzgeci {
  /** Her öge bir kavram; eş yazımları "|" ile ("السودان|سوداني"). */
  sozcukler: string[];
  turler?: GecmisTuru[];
  muhabirId?: string;
  baslangic?: string;
  bitis?: string;
}

/* Arapça önekler (و ف ب ل ك + ال) atılır; "بالسودان" ile "السودان" aynı sözcük. */
const kok = (w: string) => {
  const x = sade(w).replace(/[أإآٱ]/g, "ا");
  const y = x.replace(/^[وفبلك]?ال/, "");
  return y.length >= 3 ? y : x;
};
export const kavramlar = (sozcukler: string[]): string[][] =>
  sozcukler
    .map((k) => k.split("|").map((e) => e.trim().split(/\s+/).map(kok).filter((x) => x.length >= 2).join(" ")).filter(Boolean))
    .filter((k) => k.length);

/* Kavramın bir eş yazımı: bütün sözcükleri metinde, sözcük başında (önekten sonra) geçmeli; "عمان" "سليمان"da çıkmasın. */
const gecer = (sozler: string[], es: string) => es.split(" ").every((s) => sozler.some((x) => x.startsWith(s)));

export const gecmisAra = (d: Durum, ben: Kisi, s: GecmisSuzgeci): GecmisKaydi[] => {
  const ks = kavramlar(s.sozcukler);
  if (!ks.length && !s.muhabirId && !s.baslangic && !s.bitis) return [];
  const l: GecmisKaydi[] = [];
  const turde = (t: GecmisTuru) => !s.turler?.length || s.turler.includes(t);
  const ekle = (k: Omit<GecmisKaydi, "uyum">, ...aranan: (string | undefined)[]) => {
    if (s.muhabirId && k.muhabirId !== s.muhabirId) return;
    if ((s.baslangic && k.tarih < s.baslangic) || (s.bitis && k.tarih > s.bitis)) return;
    let uyum = 1;
    if (ks.length) {
      const sozler = [k.metin, k.dosya, k.yer, ...aranan].filter(Boolean).join(" ").split(/[^\p{L}\p{N}\p{M}]+/u).map(kok);
      uyum = ks.filter((k2) => k2.some((e) => gecer(sozler, e))).length / ks.length;
      if (uyum < 0.5) return;
    }
    l.push({ ...k, uyum: Math.round(uyum * 100) / 100 });
  };
  const planlar = new Map(d.planlar.map((p) => [p.id, p]));
  const dosyaAdi = (planId?: string, pbId?: string) => baslikBul(d, planlar.get(planId ?? "")?.basliklar.find((b) => b.id === pbId)?.baslikId)?.ad;

  if (turde("paket"))
    for (const p of d.paketler)
      if (paketGorebilir(ben, p, d))
        ekle(
          { tur: "paket", id: p.id, tarih: bitmisMi(p) ? bitmisTarihi(p) : paketGunu(d, p), metin: p.baslik, dosya: dosyaAdi(p.planId, p.planBaslikId), yer: p.yer, muhabirId: p.muhabirId, muhabirAdi: p.muhabirAdi, durum: p.durum, bitti: p.yapilmadi ? "yapılmadı" : p.yayinlandi ? `yayınlandı ${p.yayinlandi.tarih}` : p.yayinlanmadi ? "yayınlanmadı" : p.durum === "tamamlandi" ? (p.stok ? "stokta" : "tamamlandı") : undefined, yol: `#/paketler/${p.id}` },
          p.aciklama, p.slug, p.kod,
        );
  if (turde("oneri") && sayfaGorebilir(ben, "oneriler"))
    for (const o of d.oneriler)
      if (oneriGorebilir(ben, o))
        ekle({ tur: "oneri", id: o.id, tarih: (o.hedefTarih ?? o.zaman).slice(0, 10), metin: o.paketBasligi || o.haberBasligi, muhabirId: o.muhabirId, durum: o.durum, yol: `#/oneriler/${o.id}` }, o.haberBasligi, o.gelisme);
  if (sayfaGorebilir(ben, "nextday")) {
    if (turde("gelisme"))
      for (const g of d.gelismeler) {
        const p = planlar.get(g.planId);
        const m = g.muhabirler?.[0];
        // Ertesi güne taşınan gelişme her günün planında: yalnız ilk yazıldığı gün.
        if (p && !g.onceki) ekle({ tur: "gelisme", id: g.id, tarih: p.tarih, metin: g.metin, dosya: dosyaAdi(p.id, g.planBaslikId), yer: g.yer, muhabirId: typeof m === "string" ? m : m?.kisiId, yol: `#/nextday/${p.id}` });
      }
    if (turde("canli"))
      for (const c of d.canliYayinlar) {
        const p = planlar.get(c.planId);
        if (p && !c.onceki) ekle({ tur: "canli", id: c.id, tarih: p.tarih, metin: c.konu, dosya: dosyaAdi(p.id, c.planBaslikId), yer: c.yer, muhabirId: c.muhabirId, durum: c.sonuc?.durum, yol: `#/nextday/${p.id}` }, c.aciklama);
      }
  }
  if (turde("weekly") && sayfaGorebilir(ben, "haftalik"))
    for (const h of d.haftalik)
      for (const k of h.kalemler) ekle({ tur: "weekly", id: k.id, tarih: k.tarih ?? h.baslangic, metin: k.paketBasligi || k.metin, dosya: baslikBul(d, k.baslikId)?.ad, yer: k.yer, muhabirId: k.muhabirler[0], durum: k.karar, yol: `#/haftalik/${h.id}` }, k.metin);
  if (turde("aylik") && sayfaGorebilir(ben, "aylik"))
    for (const a of d.aylik) for (const o of a.olaylar ?? []) ekle({ tur: "aylik", id: o.id, tarih: o.tarih, metin: o.baslik, yer: o.yer, yol: `#/aylik/${a.id}` }, o.aciklama, o.onem);
  if (turde("yillik") && sayfaGorebilir(ben, "yillik"))
    for (const y of d.yillik ?? []) for (const o of y.olaylar) ekle({ tur: "yillik", id: o.id, tarih: o.tarih, metin: o.baslik, yer: o.yer, yol: "#/yillik" }, o.aciklama, o.onem);
  if (turde("ozel") && sayfaGorebilir(ben, "ozel"))
    for (const o of d.ozel) ekle({ tur: "ozel", id: o.id, tarih: o.tarih, metin: o.ad, yol: `#/ozel/${o.id}` });
  if (turde("takvim"))
    for (const f of gorunenFaaliyetler(d, ben)) ekle({ tur: "takvim", id: f.id, tarih: f.baslangic.slice(0, 10), metin: f.baslik, yer: f.sehir, muhabirId: f.muhabirId, durum: f.durum, yol: `#/takvim/faaliyet/${f.id}` });
  return l.sort((x, y) => y.uyum - x.uyum || y.tarih.localeCompare(x.tarih));
};
