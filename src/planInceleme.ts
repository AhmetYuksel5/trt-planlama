import { durganGun, DURGUN_GUN } from "./gununNotu";
import { olaylar, olaySonu } from "./aylik";
import { ayniIcerik, esBasliklar, oneriArsivde } from "./oneriPlanlari";
import { surenPaketGunu, bitmisMi, bitmisTarihi } from "./bitmisPaket";
import { kutuMuhabirleri } from "./planBag";
import { aralikOlusumlari, etkin, gorunenFaaliyetler, olusumBaglantilari } from "./takvim";
import { bugun, gunEkle } from "./tarih";
import { baslikBul, kisiBul, planBul, type Durum, type Kisi, type NextDayPlan, type Paket } from "./veri";
import { oneriGorebilir, paketGorebilir } from "./yetki";

/*
 * Next Day planının editör gözüyle incelenmesi (kullanıcı: asistan "planı incele" deyince eksikleri, çift girilen işi,
 * izindeki muhabiri söylesin). Bulguları kod çıkarır, asistan önemine göre anlatır: model kendisi sayıp karşılaştırınca
 * atlıyor. Saf, saklanmaz. Her bulgu kimliğiyle: "bunu düzelt" denince doğru kayda gidilsin.
 */
export type BulguTuru =
  | "izindekiMuhabir"
  | "canliCakismasi"
  | "ciftPaket"
  | "yakindaYapilmis"
  | "ciftGelisme"
  | "muhabirsizPaket"
  | "muhabirsizBaslik"
  | "bosBaslik"
  | "canliEksik"
  | "kararsizPaket"
  | "tbcPaket"
  | "yukluMuhabir"
  | "durganBaslik"
  | "ekipBos"
  | "bekleyenOneri"
  | "plansizFaaliyet"
  | "aylikOlay";
export type BulguAgirligi = "yuksek" | "orta" | "bilgi";
export interface PlanBulgusu {
  tur: BulguTuru;
  agirlik: BulguAgirligi;
  /** Plandaki dosyanın adı. */
  baslik?: string;
  planBaslikId?: string;
  /** Kaydın kendisi: strap, gelişme, konu. */
  metin?: string;
  paketId?: string;
  gelismeId?: string;
  canliId?: string;
  oneriId?: string;
  muhabirId?: string;
  /** Kanıt: eşi, çakışan saat, izin günleri. */
  ayrinti?: Record<string, string | number | undefined>;
}

/* Eş paket bu kadar gün geriye aranır: ertelenen iş eski planda açık kalabiliyor. */
const ES_GUN = 14;
const YAPILMIS_GUN = 30;
/* Bir muhabire aynı gün bundan çok iş (paket + canlı) uyarı. */
const YUK = 3;
const SIRA: Record<BulguAgirligi, number> = { yuksek: 0, orta: 1, bilgi: 2 };
const kisa = (x: string, n = 140) => (x.length > n ? `${x.slice(0, n)}…` : x);

/** İki paketin aynı iş olduğunun dayanağı; yoksa undefined. */
export const ciftDayanagi = (a: Paket, b: Paket): string | undefined => {
  if (a.oneriId && a.oneriId === b.oneriId) return "aynı öneriden açılmış";
  const anar = (x: Paket, kod?: string) => !!kod && (x.notlar ?? []).some((n) => n.metin.includes(kod));
  if (anar(a, b.kod) || anar(b, a.kod)) return "birinin notunda öbürünün kodu geçiyor";
  if (!esBasliklar(a.baslik, b.baslik)) return undefined;
  return a.muhabirId && a.muhabirId === b.muhabirId ? "strap benzer, muhabir aynı" : "strap benzer";
};

export const planInceleme = (d: Durum, ben: Kisi, plan: NextDayPlan, b = bugun()): PlanBulgusu[] => {
  const l: PlanBulgusu[] = [];
  const dosya = (pbId?: string) => {
    const pb = pbId ? plan.basliklar.find((x) => x.id === pbId) : undefined;
    return pb ? { baslik: baslikBul(d, pb.baslikId)?.ad ?? "", planBaslikId: pb.id } : {};
  };
  const gelismeler = d.gelismeler.filter((g) => g.planId === plan.id);
  const paketler = d.paketler.filter((p) => p.planId === plan.id && p.durum !== "iptal");
  const canlilar = d.canliYayinlar.filter((c) => c.planId === plan.id);
  const muhabirli = (p: Paket) => !!(p.muhabirId || p.muhabirAdi || p.inhouse);

  // Başlıklar
  for (const pb of plan.basliklar) {
    const kendi = gelismeler.filter((g) => g.planBaslikId === pb.id);
    const pk = paketler.filter((p) => p.planBaslikId === pb.id);
    const cy = canlilar.filter((c) => c.planBaslikId === pb.id);
    if (!kendi.length && !pk.length && !cy.length) l.push({ tur: "bosBaslik", agirlik: "orta", ...dosya(pb.id) });
    // In-house takip edilen gelişme muhabir istemez.
    else if (!kutuMuhabirleri(kendi, pb).length && !pk.some(muhabirli) && !cy.some((c) => c.muhabirId) && !kendi.some((g) => g.inhouse))
      l.push({ tur: "muhabirsizBaslik", agirlik: "orta", ...dosya(pb.id), ayrinti: { tbc: pb.muhabirTbc ? "TBC işaretli" : undefined } });
    const gun = durganGun(d, plan, pb.baslikId, d.sayimBaslangici ?? "");
    if (kendi.length && gun >= DURGUN_GUN) l.push({ tur: "durganBaslik", agirlik: "bilgi", ...dosya(pb.id), ayrinti: { gun } });
  }

  // Paketler: muhabir, karar, kesinlik
  for (const p of paketler) {
    const k = { ...dosya(p.planBaslikId), metin: p.baslik, paketId: p.id };
    if (!muhabirli(p)) l.push({ tur: "muhabirsizPaket", agirlik: "yuksek", ...k });
    if (p.durum === "taslak" || p.durum === "degerlendiriliyor") l.push({ tur: "kararsizPaket", agirlik: "orta", ...k });
    if (p.yapimTbc) l.push({ tur: "tbcPaket", agirlik: "bilgi", ...k });
  }

  // Aynı iş iki kez: planın içinde, yakın planlarda, plansız süren paketlerde, yakında bitmişlerde
  const buPlanda = new Set(paketler.map((p) => p.id));
  const adaylar = d.paketler.filter((p) => p.durum !== "iptal" && paketGorebilir(ben, p, d));
  const gorulen = new Set<string>();
  for (const p of paketler)
    for (const q of adaylar) {
      if (q.id === p.id || gorulen.has(`${q.id}|${p.id}`)) continue;
      const bitti = bitmisMi(q);
      const gun = bitti ? bitmisTarihi(q) : (surenPaketGunu(d, q) ?? q.olusturma.slice(0, 10));
      if (gun < gunEkle(plan.tarih, -(bitti ? YAPILMIS_GUN : ES_GUN))) continue;
      const neden = ciftDayanagi(p, q);
      if (!neden) continue;
      gorulen.add(`${p.id}|${q.id}`);
      l.push({
        tur: bitti && !buPlanda.has(q.id) ? "yakindaYapilmis" : "ciftPaket",
        // Yalnız strap benzerliği aynı konunun iki ayrı işi de olabilir.
        agirlik: bitti ? "bilgi" : neden === "strap benzer" ? "orta" : "yuksek",
        ...dosya(p.planBaslikId),
        metin: p.baslik,
        paketId: p.id,
        ayrinti: { kod: p.kod, esPaketId: q.id, esKod: q.kod, esStrap: kisa(q.baslik), esDurum: q.durum, esGun: gun, neden },
      });
    }
  for (let i = 0; i < gelismeler.length; i++)
    for (let j = i + 1; j < gelismeler.length; j++)
      if (ayniIcerik(gelismeler[i].metin, gelismeler[j].metin))
        l.push({ tur: "ciftGelisme", agirlik: "orta", ...dosya(gelismeler[i].planBaslikId), metin: kisa(gelismeler[i].metin), gelismeId: gelismeler[i].id, ayrinti: { esGelismeId: gelismeler[j].id, esBaslik: dosya(gelismeler[j].planBaslikId).baslik, esMetin: kisa(gelismeler[j].metin) } });

  // Muhabirler: izin, yük, aynı saatte iki canlı
  const isler = new Map<string, { paket: number; canli: number }>();
  const say = (id: string | undefined, a: "paket" | "canli") => {
    if (!id) return;
    const x = isler.get(id) ?? { paket: 0, canli: 0 };
    x[a]++;
    isler.set(id, x);
  };
  for (const p of paketler) say(p.muhabirId, "paket");
  for (const c of canlilar) say(c.muhabirId, "canli");
  const planda = new Set([
    ...isler.keys(),
    ...plan.basliklar.flatMap((pb) => kutuMuhabirleri(gelismeler.filter((g) => g.planBaslikId === pb.id), pb).map((m) => m.kisiId)),
    ...plan.ekip.map((e) => e.kisiId),
  ]);
  for (const id of planda) {
    // Yalnız izin kaydı: kişideki "izinli" alanı bugünü anlatır, planın gününü değil.
    const izin = d.gorevlendirmeler.find((g) => g.kisiId === id && g.tur === "izin" && g.durum !== "talep" && g.baslangic.slice(0, 10) <= plan.tarih && g.bitis.slice(0, 10) >= plan.tarih);
    if (!izin) continue;
    const yer = plan.basliklar.filter((pb) => pb.muhabirler.some((m) => m.kisiId === id) || paketler.some((p) => p.planBaslikId === pb.id && p.muhabirId === id)).map((pb) => baslikBul(d, pb.baslikId)?.ad ?? "");
    l.push({ tur: "izindekiMuhabir", agirlik: "yuksek", muhabirId: id, ...(yer.length && { baslik: yer.join(", ") }), ayrinti: { izin: `${izin.baslangic.slice(0, 10)} – ${izin.bitis.slice(0, 10)}`, ekipte: plan.ekip.some((e) => e.kisiId === id) ? "evet" : undefined } });
  }
  for (const [id, x] of isler) if (x.paket + x.canli > YUK && kisiBul(d, id)) l.push({ tur: "yukluMuhabir", agirlik: "bilgi", muhabirId: id, ayrinti: { ...x } });
  canlilar.forEach((c, i) => {
    const k = { ...dosya(c.planBaslikId), metin: c.konu, canliId: c.id };
    const es = c.muhabirId && c.saatGmt ? canlilar.slice(i + 1).find((x) => x.muhabirId === c.muhabirId && x.saatGmt === c.saatGmt) : undefined;
    if (es) l.push({ tur: "canliCakismasi", agirlik: "yuksek", ...k, muhabirId: c.muhabirId, ayrinti: { saatGmt: c.saatGmt, esKonu: es.konu, esCanliId: es.id } });
    if (!c.saatGmt || !c.muhabirId) l.push({ tur: "canliEksik", agirlik: "orta", ...k, ayrinti: { eksik: [!c.saatGmt && "saat", !c.muhabirId && "muhabir"].filter(Boolean).join(", ") } });
  });
  if (!plan.ekip.length) l.push({ tur: "ekipBos", agirlik: "orta" });

  // Güne düşüp planda olmayanlar. Geçmiş planda karar bekleyen aranmaz.
  if (plan.tarih >= b)
    for (const o of d.oneriler)
      if (oneriGorebilir(ben, o) && (o.durum === "yeni" || o.durum === "degerlendiriliyor") && !oneriArsivde(o, b) && !!o.hedefTarih && o.hedefTarih <= plan.tarih && (o.bitisTarih ?? o.hedefTarih) >= plan.tarih)
        l.push({ tur: "bekleyenOneri", agirlik: "orta", metin: o.paketBasligi || o.haberBasligi, oneriId: o.id, muhabirId: o.muhabirId });
  for (const o of aralikOlusumlari(gorunenFaaliyetler(d, ben), plan.tarih, plan.tarih))
    if (etkin(o) && !olusumBaglantilari(o).length) l.push({ tur: "plansizFaaliyet", agirlik: o.f.oncelik === "yuksek" ? "orta" : "bilgi", metin: o.f.baslik, ayrinti: { faaliyetId: o.f.id, saat: o.f.saat, sehir: o.f.sehir } });
  const planMetni = [...plan.basliklar.map((x) => baslikBul(d, x.baslikId)?.ad ?? ""), ...gelismeler.map((g) => g.metin), ...paketler.map((p) => p.baslik), ...canlilar.map((c) => c.konu)];
  for (const a of d.aylik)
    for (const o of olaylar(a))
      if (o.tarih <= plan.tarih && olaySonu(o) >= plan.tarih && !planMetni.some((m) => esBasliklar(m, o.baslik))) l.push({ tur: "aylikOlay", agirlik: "bilgi", metin: o.baslik, ayrinti: { yer: o.yer, tarih: o.tarih, bitis: o.bitis } });

  return l.sort((x, y) => SIRA[x.agirlik] - SIRA[y.agirlik]);
};

/** Aynı güne iki plan açılmışsa inceleme ilerideki plana bakar (planBul yoksa tarihten). */
export const incelenecekPlan = (d: Durum, id: string, tarih: string): NextDayPlan | undefined => planBul(d, id) ?? d.planlar.filter((p) => p.tarih === tarih).sort((x, y) => y.id.localeCompare(x.id))[0];
