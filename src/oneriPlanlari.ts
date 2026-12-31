import { haftaSonu, stokPlanDurumu } from "./haftalik";
import { bugun, gunEkle, haftaBasi, planlananHafta, yerelGun } from "./tarih";
import { MASA_KOLLARI } from "./veri";
import type { Durum, Gelisme, HaftalikKalem, HaftalikPlan, NextDayPlan, Oneri, Paket } from "./veri";

/*
 * Önerinin hangi planlara düştüğü (saf). Muhabir artık Next Day ya da
 * haftalık seçmiyor; önerinin günü (çok günlüyse aralığı) var. Öneri,
 * Planlama'nın üzerinde çalıştığı planlardan hangisinin günlerine
 * düşüyorsa o planın etiketini alıyor: açık Next Day planı, kesinleşmemiş
 * haftalık plan, özel yayın. Etiket saklanmıyor, her an kayıttan
 * hesaplanıyor: yarın açılan plan bugünkü öneriye de etiket verir.
 * Eski haftalık öneri (`hafta` dolu, günü yok) yalnız haftalık.
 * Karar verilmiş öneri (plana ya da haftalık gündeme girmiş) yalnız girdiği
 * planın etiketini taşır: iki plana düşen öneri gündeme alınınca Next Day
 * etiketi de kalıyor, girdiği yer okunmuyordu.
 */

/*
 * Özel yayın etiketi yok: günü özel yayın gününe denk gelen her öneri o
 * etiketi alıyordu. Özel yayının kendi önerileri (paket önerileri) yayının
 * içinde, genel öneri listesine girmiyor.
 */
export const ONERI_ETIKETLERI = ["nextday", "haftalik"] as const;
export type OneriEtiketi = (typeof ONERI_ETIKETLERI)[number];

/** Önerinin gün aralığı (ilk ve son gün); günü yoksa null. */
export const oneriAraligi = (o: Oneri): [string, string] | null => {
  if (o.hedefTarih) return [o.hedefTarih, o.bitisTarih && o.bitisTarih > o.hedefTarih ? o.bitisTarih : o.hedefTarih];
  if (o.hafta) return o.haftaGunu ? [o.haftaGunu, o.haftaGunu] : [o.hafta, haftaSonu(o.hafta)];
  return null;
};

/** Next Day'in o gününe düşüyor mu: yalnız günü olan öneri (eski haftalık öneri Next Day'e karışmıyor). */
export const oneriGunde = (o: Oneri, tarih: string) => !!o.hedefTarih && o.hedefTarih <= tarih && tarih <= (oneriAraligi(o)?.[1] ?? o.hedefTarih);

/*
 * Başlığa gelişme eklerken seçilebilecek muhabir önerileri: karar bekleyen
 * (yeni, değerlendiriliyor, sonra, takip), haftalık gündemde olmayan, yalnız
 * haftalık eski öneri olmayan. Önce bu planın gününe düşenler, sonra öbür
 * günlerinkiler (muhabir başka güne önermiş olabilir). Talimatta muhabir
 * yok, plana ekleme penceresinde atanıyor; burada yok.
 */
export const gelismeOneriAdaylari = (d: Pick<Durum, "oneriler" | "haftalik" | "paketler">, plan: Pick<NextDayPlan, "tarih">): { buGun: Oneri[]; digerleri: Oneri[] } => {
  const gundemde = new Set(d.haftalik.flatMap((h) => h.kalemler.map((k) => k.oneriId)));
  const adaylar = d.oneriler
    // Saha görevli öneri Stok'tan takip edilir (kullanıcı): Next Day'in adaylarında yok.
    .filter((o) => !!o.muhabirId && !botTakibi(o) && !o.talimatVeren && !o.saha && ["yeni", "degerlendiriliyor", "sonra", "takip"].includes(o.durum) && !(o.hafta && !o.hedefTarih) && !gundemde.has(o.id) && !oneriArsivde(o, bugun()) && !oneriYapildi(d, o))
    .sort((a, b) => b.zaman.localeCompare(a.zaman));
  return { buGun: adaylar.filter((o) => oneriBuGunun(o, plan.tarih)), digerleri: adaylar.filter((o) => !oneriBuGunun(o, plan.tarih)) };
};

/*
 * Haftalık planın haftasına düşüyor mu. Günü olan öneride gün aralığı
 * (ekranda yazılan da o, `oneriAraligi`); yalnız günü olmayan eski haftalık
 * öneride `hafta`. Önce `hafta` önce bakılıyordu: ikisi de doluysa ekranda
 * 15–16 Kasım yazan öneri başka haftanın listesine düşüyor, etiket yine
 * "Weekly" diyordu.
 */
export const oneriHaftada = (o: Oneri, h: Pick<HaftalikPlan, "baslangic">) => {
  if (o.hafta && !o.hedefTarih) return o.hafta === h.baslangic;
  const a = oneriAraligi(o);
  return !!a && a[0] <= haftaSonu(h.baslangic) && a[1] >= h.baslangic;
};

/* Haftalık planın "Bu haftaya gelen öneriler" listesindeki öneri mi: etiket de bu kuraldan, liste ile etiket ayrışmasın. */
export const haftaninOnerisi = (o: Oneri, h: HaftalikPlan) => (oneriHaftada(o, h) && o.durum !== "takip") || h.kalemler.some((k) => k.oneriId === o.id);

/** Üzerinde çalışılan Next Day planları (Newsdesk'e devredilmemiş, geçmemiş). */
export const acikGunPlanlari = (d: Durum): NextDayPlan[] => d.planlar.filter((p) => p.durum !== "devralindi" && p.tarih >= bugun());

/** Önerinin girdiği yer: Next Day planı (plana eklendi) ve/veya haftalık gündemdeki kalemi. */
export interface OneriYeri {
  plan?: NextDayPlan;
  planda: boolean;
  hafta?: HaftalikPlan;
  kalem?: HaftalikKalem;
}

// Next Day'deki yer önerinin kopyasından değil plandaki kayıttan (`oneriPlanKaydi`).
/* Kesinleşmemiş haftanın gündeminde mi: orada karar toplantıda verilir; ret ya da düzeltme kalemi gündemde bırakıyordu, önce "Gündemden çıkar". */
export const acikGundemde = (d: Durum, o: Oneri) => d.haftalik.some((h) => h.durum !== "kesinlesti" && h.kalemler.some((k) => k.oneriId === o.id));

export const oneriYeri = (d: Durum, o: Oneri): OneriYeri | null => {
  const kayit = o.durum === "teklif" ? null : oneriPlanKaydi(d, o);
  const hafta = d.haftalik.find((h) => h.kalemler.some((k) => k.oneriId === o.id));
  if (!kayit && !hafta) return null;
  return {
    planda: !!kayit,
    plan: kayit?.plan,
    hafta,
    kalem: hafta?.kalemler.find((k) => k.oneriId === o.id),
  };
};

/*
 * Next Day'in gelen önerileri: yalnız o güne gönderilen. Gün aralığına bakınca
 * çok günlü öneri ve başka günün planına girmiş öneri her günün listesinde
 * çıkıyordu. Plana girdiyse planın günü, girmediyse önerinin (ilk) günü.
 */
export const oneriPlanGunu = (o: Oneri): string | undefined => o.planTarihi ?? o.hedefTarih;
export const oneriBuGunun = (o: Oneri, tarih: string) => oneriPlanGunu(o) === tarih;

/*
 * Günlük planı kaçıran öneri (kullanıcı: toplantıdan sonra gelen öneriyi bir
 * sonraki güne alabilelim): karar bekleyen (yeni, değerlendiriliyor, sonra),
 * günü olan, hiçbir plana ya da haftalık gündeme girmemiş öneri; son günü
 * geçmiş ya da o günün Next Day planı onaylanmış/devralınmış. Sonraki gün,
 * önerinin son gününden sonraki, yarından erken olmayan, planı onaylanmamış
 * ilk gün (Next Day ertesi günün planı). Saf; bugün dışarıdan da verilir.
 */
const KACAN_DURUMLAR: readonly Oneri["durum"][] = ["yeni", "degerlendiriliyor", "sonra"];
const gunKapali = (d: Pick<Durum, "planlar">, g: string, b: string) =>
  g <= b || d.planlar.some((p) => p.tarih === g && (p.durum === "onayli" || p.durum === "devralindi"));
export const oneriKacti = (d: Durum, o: Oneri, b: string = bugun()) => {
  if (!o.hedefTarih || !KACAN_DURUMLAR.includes(o.durum) || o.planId || o.paketId || o.arsiv || o.kopyaKaynagi) return false;
  if (oneriYeri(d, o) || oneriYapildi(d, o)) return false;
  return gunKapali(d, oneriAraligi(o)![1], b);
};
export const oneriSonrakiGunu = (d: Pick<Durum, "planlar">, o: Oneri, b: string = bugun()) => {
  const son = oneriAraligi(o)?.[1] ?? b;
  let g = gunEkle(son > b ? son : b, 1);
  // Üst sınır: onaylı plan zinciri sonsuz olamaz, yine de döngü kapalı kalsın.
  for (let i = 0; i < 60 && gunKapali(d, g, b); i++) g = gunEkle(g, 1);
  return g;
};

/*
 * WhatsApp botunun eskiden muhabir adına açtığı takip (kullanıcı, 28.12.2026: Muhabir takipleri yalnız muhabirin sisteme
 * yazdıklarından oluşsun, WhatsApp zaten Muhabir hatları'nda). Bot artık yazamıyor (firestore.rules); kalanlar listelere
 * ve sayılara girmez, TAKIP_SILME_GUNU dolunca silinir. Öneriye çevrilmiş ya da plana alınmışı olağan öneridir.
 */
export const botTakibi = (o: Pick<Oneri, "id" | "durum">) => o.durum === "takip" && o.id.startsWith("wa-takip-");

/*
 * Takip öneriye dönüşmüşse (aynı muhabirin aynı Header'lı, takipten sonra
 * açılmış takip olmayan önerisi; Planlama onun adına elle girince ayrı kayıt
 * doğuyor) takip listelerde ikinci kart olarak kalmasın. Sistemin açılış işi
 * onu öneriye katıp siler (eylemler.ts → eskiTakipleriSil).
 */
const adNormal = (s: string) => s.replace(/\s+/g, " ").trim();
export const takibinOnerisi = (d: Durum, t: Oneri): Oneri | undefined =>
  t.durum !== "takip" || !t.muhabirId
    ? undefined
    : d.oneriler.find((o) => o.id !== t.id && o.durum !== "takip" && o.durum !== "reddedildi" && o.durum !== "geriCekildi" && !o.arsiv && !o.takipId && o.muhabirId === t.muhabirId && o.zaman >= t.zaman && adNormal(o.haberBasligi) === adNormal(t.haberBasligi));

/*
 * Eş öneri: aynı muhabirin aynı haberi iki kayıtta. Planlamacı muhabirin gönderdiği
 * öneriyi kullanmayıp onun adına elle yeniden girince doğuyordu: "plana eklendi"
 * elle girilende, muhabirin kendi önerisi "değerlendiriliyor"da kalıyor, "Plana ekle"
 * seçenekleri sürüyordu. Header Arapça normalleştirilip karşılaştırılır: aynısı ya da
 * kısa olanın anlamlı sözcüklerinin en az üçte ikisi ötekinde (en az iki sözcük).
 * Günleri bir haftadan uzak öneriler (aynı konunun başka günü) eş sayılmaz; "Başka
 * plana da ekle" kopyası bilerek çift, o da sayılmaz. Kendiliğinden birleştirilmez.
 */
const esNormal = (s: string) =>
  s
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");
const esSozler = (s: string) => new Set(esNormal(s).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 3));
export const esBasliklar = (a: string, b: string): boolean => {
  const x = esNormal(a).replace(/\s+/g, " ").trim();
  const y = esNormal(b).replace(/\s+/g, " ").trim();
  if (!x || !y) return false;
  if (x === y) return true;
  const [k, u] = [esSozler(a), esSozler(b)].sort((p, q) => p.size - q.size);
  if (k.size < 2) return false;
  let n = 0;
  for (const w of k) if (u.has(w)) n++;
  return n * 3 >= k.size * 2;
};
/*
 * Aynı öneri iki yoldan (kullanıcı: bazı muhabirler öneriyi hem sistemden
 * hem çağrı postasına yanıt olarak gönderiyor, liste çift doluyordu). Posta
 * selam, imza ve başka cümlelerle geldiği için Header değil içerik
 * karşılaştırılır: kısa olanın anlamlı sözcüklerinin en az %60'ı ötekinde
 * (en az dört sözcük; tek tük ortak sözcük eşleştirmesin).
 */
export const ayniIcerik = (a: string, b: string): boolean => {
  const [k, u] = [esSozler(a), esSozler(b)].sort((p, q) => p.size - q.size);
  if (k.size < 4) return false;
  let n = 0;
  for (const w of k) if (u.has(w)) n++;
  return n >= k.size * 0.6;
};
export const oneriIcerigi = (o: Pick<Oneri, "haberBasligi" | "paketBasligi" | "gelisme">) => [o.haberBasligi, o.paketBasligi ?? "", o.gelisme].join("\n");

const esGunu = (o: Oneri) => o.hedefTarih ?? yerelGun(o.zaman);
const gunFarki = (a: string, b: string) => Math.abs(Date.parse(a) - Date.parse(b)) / 86_400_000;
const esAday = (o: Oneri) => !!o.muhabirId && !o.talimatVeren && o.durum !== "reddedildi" && o.durum !== "geriCekildi" && o.durum !== "teklif";

/** Formda yazılan Header için muhabirin benzer, güncel önerileri (giriş uyarısı). */
export const muhabirinBenzerOnerileri = (d: Durum, muhabirId: string, header: string, gun = bugun()): Oneri[] =>
  !muhabirId || !header.trim()
    ? []
    : d.oneriler.filter((x) => x.muhabirId === muhabirId && esAday(x) && !oneriArsivde(x) && gunFarki(esGunu(x), gun) <= 7 && esBasliklar(header, x.haberBasligi));

export const esOneriler = (d: Durum, o: Oneri): Oneri[] =>
  !esAday(o)
    ? []
    : d.oneriler.filter(
        (x) =>
          x.id !== o.id &&
          x.muhabirId === o.muhabirId &&
          esAday(x) &&
          x.kopyaKaynagi !== o.id &&
          o.kopyaKaynagi !== x.id &&
          gunFarki(esGunu(x), esGunu(o)) <= 7 &&
          esBasliklar(o.haberBasligi, x.haberBasligi),
      );

/** İkisinden asıl olan: muhabirin kendi gönderdiği (elle girilmemiş), ikisi de öyleyse eskisi. */
export const esAsili = (a: Oneri, b: Oneri): Oneri => (!!a.giren !== !!b.giren ? (a.giren ? b : a) : a.zaman <= b.zaman ? a : b);

/** Güncel eş çiftleri [asıl, kopya]; her çift bir kez. */
export const esCiftleri = (d: Durum): [Oneri, Oneri][] => {
  const gorulen = new Set<string>();
  const ciftler: [Oneri, Oneri][] = [];
  for (const o of d.oneriler) {
    if (oneriArsivde(o)) continue;
    for (const x of esOneriler(d, o)) {
      const a = esAsili(o, x);
      const k = a === o ? x : o;
      const anahtar = `${a.id}|${k.id}`;
      if (gorulen.has(anahtar)) continue;
      gorulen.add(anahtar);
      ciftler.push([a, k]);
    }
  }
  return ciftler;
};

/*
 * Plandakine bağlama: Planlamacı muhabirin önerisini kullanmayıp planda doğrudan
 * onun adına PKG ya da gelişme açınca öneri "değerlendiriliyor"da kalıyor,
 * muhabir aynı işi hem öneri hem görev olarak görüyordu. Bugünün ve sonraki
 * günlerin Next Day planlarında (onaylı da: bağlamak planın içeriğini
 * değiştirmiyor) öneriye bağlı olmayan, aynı muhabirin paketi ve gelişmesi
 * aday. Önce son 7 gün aranıyordu; kullanıcı: geçmiş planlara artık dokunulmuyor,
 * listede eski planlar kalabalık ediyordu. Benzer başlıklı önce. Bağlamak
 * kaydın yalnız `oneriId`'sini doldurur.
 */
export const BAGLAMA_GUNU = 0;
export interface BaglanabilirKayit {
  tur: "paket" | "gelisme";
  id: string;
  plan: NextDayPlan;
  metin: string;
  benzer: boolean;
}
/*
 * Planlama'nın muhabire teklifi (yon "muhabire") de bağlanır (kullanıcı: planlamacı
 * plandaki bir gelişme için muhabire paket önerir, öneriyi o gelişmeye bağlar).
 */
const baglanabilirOneri = (d: Pick<Durum, "planlar" | "gelismeler" | "paketler" | "canliYayinlar">, o: Oneri) =>
  !!o.muhabirId && !o.talimatVeren && !["reddedildi", "geriCekildi"].includes(o.durum) && !oneriPlanKaydi(d, o);
/*
 * Paket bağlamada plandaki öneri de aday, yeter ki iptal edilmemiş paketi
 * olmasın: öneri plana gelişmeyle girip PKG'si planda muhabir adına ayrıca
 * açılınca (eş öneri birleştirmesinden sonra da) muhabir paketi öneriden
 * ayrı satırda görüyordu, bağlayacak yol yoktu.
 */
const paketBaglanabilirOneri = (d: Pick<Durum, "planlar" | "gelismeler" | "paketler" | "canliYayinlar">, o: Oneri) =>
  !!o.muhabirId && !o.talimatVeren && !["reddedildi", "geriCekildi"].includes(o.durum) && !d.paketler.some((x) => x.oneriId === o.id && x.durum !== "iptal");
const yakinPlanlar = (d: Durum, b = bugun()) => new Map(d.planlar.filter((p) => p.tarih >= gunEkle(b, -BAGLAMA_GUNU)).map((p) => [p.id, p]));
const gelismeninMuhabirleri = (g: Gelisme, p: NextDayPlan) => [
  ...(g.muhabirler ?? []).map((m) => (typeof m === "string" ? m : m.kisiId)),
  ...(p.basliklar.find((x) => x.id === g.planBaslikId)?.muhabirler.map((m) => m.kisiId) ?? []),
];
const oneriBasliklari = (o: Oneri) => [o.haberBasligi, o.paketBasligi ?? ""].filter(Boolean);

export const baglanabilirKayitlar = (d: Durum, o: Oneri): BaglanabilirKayit[] => {
  const pkt = paketBaglanabilirOneri(d, o);
  const glm = baglanabilirOneri(d, o);
  if (!pkt && !glm) return [];
  const planlar = yakinPlanlar(d);
  const benzer = (m: string) => oneriBasliklari(o).some((b) => esBasliklar(b, m));
  /*
   * Gelişme muhabirinki olmalı; Planlama'nın teklifinde muhabirsiz gelişme de aday
   * (ajanstan, resmî kaynaktan gelen gelişmeye muhabire paket önerilir). Başka
   * muhabirin gelişmesi değil: o onun işi.
   */
  const gelismeAday = (g: Gelisme, p: NextDayPlan) => {
    const m = gelismeninMuhabirleri(g, p);
    return m.includes(o.muhabirId!) || (o.yon === "muhabire" && !m.length);
  };
  const l: BaglanabilirKayit[] = [
    ...(pkt ? d.paketler : [])
      .filter((x) => !x.oneriId && x.planId && planlar.has(x.planId) && x.durum !== "iptal" && x.muhabirId === o.muhabirId)
      .map((x) => ({ tur: "paket" as const, id: x.id, plan: planlar.get(x.planId!)!, metin: x.baslik, benzer: benzer(x.baslik) })),
    ...(glm ? d.gelismeler : [])
      // Önceki günden taşınmış dokunulmamış kopya (bağı kaynakta) ve başlığı plandan kalkmış gelişme aday değil.
      .filter((g) => !g.oneriId && !g.devir && planlar.has(g.planId) && (!g.planBaslikId || planlar.get(g.planId)!.basliklar.some((b) => b.id === g.planBaslikId)) && gelismeAday(g, planlar.get(g.planId)!))
      .map((g) => ({ tur: "gelisme" as const, id: g.id, plan: planlar.get(g.planId)!, metin: g.metin, benzer: benzer(g.metin) })),
  ];
  return l.sort((a, b) => Number(b.benzer) - Number(a.benzer) || b.plan.tarih.localeCompare(a.plan.tarih));
};

/** Ters yön: plandaki öneriye bağlı olmayan paketin muhabirinin bekleyen, benzer başlıklı önerileri. */
export const paketinOneriAdaylari = (d: Durum, p: Paket): Oneri[] =>
  p.oneriId || !p.muhabirId || p.durum === "iptal" || !p.planId || !yakinPlanlar(d).has(p.planId)
    ? []
    : d.oneriler.filter((o) => o.muhabirId === p.muhabirId && paketBaglanabilirOneri(d, o) && oneriBasliklari(o).some((b) => esBasliklar(b, p.baslik)));

/*
 * Hazırlanan haftalıktan önceye düşen iş günlüğündür (kullanıcı: haftalığın sınırına giren feature, ekonomi,
 * program, spor Stok tablosuna düşüyor, ondan önceki günlere düşenlerin yeri belli değildi; günlüğe düşsün,
 * planlamacı oradan organize etsin). Günü teslimi, yoksa olay günü, o da yoksa yazıldığı haftanın son günü.
 * Saha görevli öneri Stok'ta kalır, talimatın kendi yolu var, Weekly kalemi olan iş kalemin yolunda.
 * Karar almış masa önerisi de (muhabirin, olay günlü) Stok'a geri dönmez; karar almış feature'ın paketini
 * Stok izlediği için o tabloda kalır.
 */
const GUNLUK_DURUMLAR: readonly Oneri["durum"][] = ["yeni", "degerlendiriliyor", "sonra", "duzeltme"];
export const isGunu = (o: Oneri): string | undefined => o.teslimTahmini ?? o.hedefTarih ?? o.haftaGunu ?? (o.hafta ? haftaSonu(o.hafta) : undefined);
const kararBekler = (o: Oneri) => GUNLUK_DURUMLAR.includes(o.durum) && !o.planId && !o.paketId;
export const gunlugeDuserMi = (o: Oneri, b: string = bugun()): boolean => {
  const g = isGunu(o);
  if (o.tur === "haber" || o.saha || o.talimatVeren || !g || g >= planlananHafta(b)) return false;
  // Günü geçen kararsız teklif burada değil: devreden teklif açık haftanın Stok'una geçer (devredenTeklif).
  return (kararBekler(o) && g >= b) || (MASA_KOLLARI.includes(o.tur) && !!o.muhabirId && !!o.hedefTarih);
};

/*
 * Next Day'in "Öneri" penceresinde günün önerilerinden ayrı duran işler: günlüğe düşen, kararı bekleyen ve o
 * planın gününe yazılmamış olanlar. Yalnız günü tutan öneri listelenince iki planın arasındaki güne düşen ya da
 * yalnız teslim günü olan iş hiçbir planda görünmüyordu. Stok'u kesinleşmiş haftaya sonradan gelen olay günlü
 * iş de burada (stokTablosu.ts onu Stok'tan çıkarır).
 */
export const gunlukTeklifler = (d: Pick<Durum, "oneriler" | "haftalik" | "paketler">, plan: Pick<NextDayPlan, "tarih" | "durum">, b: string = bugun()): Oneri[] => {
  if (plan.durum === "devralindi" || plan.tarih < b) return [];
  const gundemde = new Set(d.haftalik.flatMap((h) => h.kalemler.map((k) => k.oneriId)));
  const stokKesin = new Set(d.haftalik.filter((h) => stokPlanDurumu(h) === "kesinlesti").map((h) => h.baslangic));
  return d.oneriler
    .filter((o) => {
      const g = isGunu(o);
      if (o.tur === "haber" || !g || g < b || !kararBekler(o) || gundemde.has(o.id) || oneriBuGunun(o, plan.tarih)) return false;
      if (o.yon === "muhabire" || o.kopyaKaynagi || oneriArsivde(o, b) || oneriYapildi(d, o)) return false;
      return gunlugeDuserMi(o, b) || (!o.saha && !o.talimatVeren && !!o.hedefTarih && stokKesin.has(haftaBasi(g)));
    })
    .sort((x, y) => isGunu(x)!.localeCompare(isGunu(y)!) || y.zaman.localeCompare(x.zaman));
};

/*
 * Etiketin gösterdiği planlar: etiket "Weekly" diyorsa öneri o planın
 * listesinde olmalı. Etiket ayrı kuraldan hesaplanınca (eski haftalık
 * öneride planı olmasa da) listede bulunmayan öneri "Weekly" görünüyordu;
 * şimdi etiket planın kendisinden, ipucunda ve bağlantıda o plan.
 */
export const oneriEtiketPlanlari = (d: Durum, o: Oneri): { nextday: NextDayPlan[]; haftalik: HaftalikPlan[] } => {
  const yer = oneriYeri(d, o);
  if (yer) return { nextday: yer.planda && yer.plan ? [yer.plan] : [], haftalik: yer.hafta ? [yer.hafta] : [] };
  return {
    nextday: acikGunPlanlari(d).filter((p) => oneriBuGunun(o, p.tarih) || (o.tur !== "haber" && gunlukTeklifler({ oneriler: [o], haftalik: d.haftalik, paketler: d.paketler }, p).length > 0)),
    haftalik: d.haftalik.filter((h) => h.durum !== "kesinlesti" && haftaninOnerisi(o, h)),
  };
};

export const oneriEtiketleri = (d: Durum, o: Oneri): OneriEtiketi[] => {
  const p = oneriEtiketPlanlari(d, o);
  const yer = oneriYeri(d, o);
  return [...(p.nextday.length || yer?.planda ? (["nextday"] as const) : []), ...(p.haftalik.length ? (["haftalik"] as const) : [])];
};

/*
 * Arşiv: tek kural, bütün sistemde. Günü geçen öneri ertesi gün arşivde
 * (günü 21'se 22'sinde). Gün: plana girdiyse planın günü, girmediyse
 * önerinin günü (çok günlüde bitişi), günü yoksa geldiği gün. Reddedilen ve
 * geri çekilen öneri günü beklemez; planlamacının elle gönderdiği de. Açık
 * paket öneriyi tutmuyor: kimsenin kapatmadığı eski paketler önerileri
 * haftalarca güncelde bırakıyordu. Takip arşive düşmez, son gelişmesinden
 * TAKIP_SILME_GUNU sonra silinir (eylemler.ts → eskiTakipleriSil).
 * Arşivden çıkarılan öneri o andan yeniden sayılır. Saklanmıyor, her an kayıttan.
 */
export const ARSIV_GUNU = 0;
export const TAKIP_SILME_GUNU = 2;

export const oneriSonGunu = (o: Oneri): string => {
  const g = oneriAraligi(o)?.[1] ?? yerelGun(o.zaman);
  // Takipte gün son gelişme satırının günü: muhabir yeni satır ekledikçe takip canlı kalıyor.
  const s = o.satirlar?.length ? yerelGun(o.satirlar[o.satirlar.length - 1].zaman) : "";
  const gs = s > g ? s : g;
  const p = o.planTarihi && o.planTarihi > gs ? o.planTarihi : gs;
  const c = o.arsivdenCikti && yerelGun(o.arsivdenCikti);
  return c && c > p ? c : p;
};

/*
 * Devreden stok teklifi (kullanıcı: Programlar'a giden, kararı verilmemiş paket
 * önerisi günü geçince kayboluyordu; haftalığı kesinleşmiş haftaya düşen
 * röportaj ne Stok'a ne toplantıya girdi): muhabirin stok kolundaki (haber
 * dışı) önerisi karar aşamasındayken ve hiçbir plana ya da pakete girmemişken
 * günü geçti diye arşive düşmez; Stok tablosunda açık ilk haftaya geçer
 * (stokTablosu.ts → teklifHaftasi). Reddedilince ya da elle arşive gönderilince
 * kalkar. Haftalık kalemi olan önerinin yerini kalem belirler, burada sorulmaz.
 */
export const DEVREDEN_DURUMLAR: readonly Oneri["durum"][] = ["yeni", "degerlendiriliyor", "sonra"];
export const devredenTeklif = (o: Oneri) =>
  o.tur !== "haber" &&
  !!o.muhabirId &&
  !o.talimatVeren &&
  (!o.kaynakTuru || o.kaynakTuru === "muhabir") &&
  o.yon !== "muhabire" &&
  !o.kopyaKaynagi &&
  // Elle arşive gönderilen teklif devretmez: Stok'tan kalkar, arşivde kalır (kullanıcı).
  !o.arsiv &&
  DEVREDEN_DURUMLAR.includes(o.durum) &&
  !o.planId &&
  !o.planTarihi &&
  !o.paketId;

export const oneriArsivde = (o: Oneri, b: string = bugun()): boolean => {
  if (o.arsiv) return true;
  if (o.durum === "takip") return false;
  if (!o.arsivdenCikti && (o.durum === "reddedildi" || o.durum === "geriCekildi")) return true;
  if (devredenTeklif(o)) return false;
  return gunEkle(oneriSonGunu(o), ARSIV_GUNU) < b;
};

/*
 * Önerinin işi yapılmış (kullanıcı: Newsdesk'in görevlendirdiği işi "yapılmış paket" olarak ekliyor, sayfası hâlâ
 * "Plana ekle" diyordu): açık öneriye sonradan yapılmış, tamamlanmış paket bağlı (Paket.sonradan). Saklanmaz,
 * paketten okunur: eski kayıtlar da düzelir, paketin tamamlanması geri alınınca öneri yeniden karar bekler.
 * Takip sürer (konu bitmedi), karara bağlanmış önerinin durumu kendi kararı.
 */
const YAPILABILIR: readonly Oneri["durum"][] = ["yeni", "degerlendiriliyor", "sonra", "duzeltme", "teklif"];
const yapilanlar = new WeakMap<Paket[], Map<string, Paket>>();
export const oneriYapilmisPaketi = (d: Pick<Durum, "paketler">, o: Pick<Oneri, "id" | "durum">): Paket | undefined => {
  if (!YAPILABILIR.includes(o.durum)) return undefined;
  let m = yapilanlar.get(d.paketler);
  if (!m) yapilanlar.set(d.paketler, (m = new Map(d.paketler.filter((p) => p.sonradan?.oneriId && p.durum === "tamamlandi").map((p) => [p.sonradan!.oneriId!, p]))));
  return m.get(o.id);
};
export const oneriYapildi = (d: Pick<Durum, "paketler">, o: Pick<Oneri, "id" | "durum">) => !!oneriYapilmisPaketi(d, o);
/** Yapılan iş de günü geçince arşive iner; devreden teklif kuralı (Stok'ta bekler) ona uygulanmaz. */
export const yapilanArsivde = (o: Oneri, b: string = bugun()) => !!o.arsiv || gunEkle(oneriSonGunu(o), ARSIV_GUNU) < b;

/*
 * Muhabirin Önerilerim'indeki bölüm (saf; kısıtlı muhabir planı okuyamadığı
 * için yalnız önerisinden ve paketlerinden). Güncel: günü (son günü) 2 gün
 * içindeyse "yakında", daha uzaksa "ileride". Arşiv: plana girmiş olan
 * "tamamlanan" (paketsiz girse de), öbürü "kabul edilmeyen". Paketi açık
 * (onaylı, sonucu henüz onaylanmamış) haber arşive düşmez, "yakında"da
 * kalır: "Yapıldı / Yapılmadı" orada; düşseydi muhabir sonucu bildiremezdi.
 * Sonucu "yapılmadı" onaylanan paket kabul edilmeyenlerde.
 */
export const MUHABIR_BOLUMLERI = ["yakinda", "ileride", "kabulEdilmeyen", "tamamlanan"] as const;
export type MuhabirBolumu = (typeof MUHABIR_BOLUMLERI)[number];
export const YAKIN_GUN = 2;
const ACIK_PAKET = new Set(["taslak", "degerlendiriliyor", "onaylandi", "uretimde"]);

export const muhabirBolumu = (d: Pick<Durum, "paketler">, o: Oneri, b: string = bugun()): MuhabirBolumu => {
  if (oneriYapildi(d, o)) return "tamamlanan";
  const paketler = d.paketler.filter((p) => p.oneriId === o.id);
  const acikPaket = o.durum === "planaEklendi" && paketler.some((p) => p.durum !== "taslak" && p.durum !== "degerlendiriliyor" && ACIK_PAKET.has(p.durum));
  if (!oneriArsivde(o, b) || acikPaket) return oneriSonGunu(o) <= gunEkle(b, YAKIN_GUN) ? "yakinda" : "ileride";
  const yapilmadi = paketler.some((p) => p.durum === "iptal" && !!p.yapilmadi);
  return o.durum === "planaEklendi" && !yapilmadi ? "tamamlanan" : "kabulEdilmeyen";
};

/*
 * Plana eklenince doğacak PKG önerisinin başlığı: strap, yoksa muhabirin
 * kendi önerisinde Header. E-posta yanıtından düşen öneride strap yok;
 * paket hiç açılmıyordu, Planlama her birini elle ekliyordu. Planlama'nın
 * elle girdiği strap'siz öneri yalnız gelişme kalıyor. Live canlı yayın,
 * takip paket değil.
 */
export const oneriPaketBasligi = (o: Oneri): string | undefined => {
  if (o.bicim === "canli" || o.bicim === "takip") return undefined;
  if (o.paketBasligi?.trim()) return o.paketBasligi.trim();
  return o.muhabirId && !o.giren && !o.talimatVeren ? o.haberBasligi.trim() || undefined : undefined;
};

/*
 * Önerinin plandaki kaydı: "plana eklendi" bilgisinin tek doğru kaynağı.
 * Önerideki durum, plan ve gün bu kayıttan türeyen kopya; ekleme, çıkarma,
 * geri alma ve bayat yazışlar onu ayrı ayrı düzeltmek zorunda kalınca
 * planda duran öneri "değerlendiriliyor" görünebiliyordu (geri bildirim
 * gönderilemiyordu). Kayıt: önerinin gelişmesi, canlı yayını ya da iptal
 * edilmemiş paketi, var olan bir Next Day planında. Birden çok plandaysa
 * önerinin kendi planı, yoksa en geç günlü plan.
 */
export interface OneriPlanKaydi {
  plan: NextDayPlan;
  paketId?: string;
}

export const oneriPlanKaydi = (d: Pick<Durum, "planlar" | "gelismeler" | "paketler" | "canliYayinlar">, o: Oneri): OneriPlanKaydi | null => {
  const idler = new Set<string>();
  for (const x of d.gelismeler) if (x.oneriId === o.id && x.planId) idler.add(x.planId);
  for (const x of d.canliYayinlar) if (x.oneriId === o.id && x.planId) idler.add(x.planId);
  for (const x of d.paketler) if (x.oneriId === o.id && x.planId && x.durum !== "iptal") idler.add(x.planId);
  const planlar = d.planlar.filter((p) => idler.has(p.id));
  if (!planlar.length) return null;
  const plan = planlar.find((p) => p.id === o.planId) ?? planlar.reduce((a, b) => (b.tarih > a.tarih ? b : a));
  return { plan, paketId: d.paketler.find((x) => x.oneriId === o.id && x.planId === plan.id && x.durum !== "iptal")?.id };
};

/*
 * Next Day kaydı olmadan da plana girmiş sayılan öneri: kesinleşmiş haftada
 * kabul (ya da bilgi) kalemi, ya da plansız onaylı paketi (feature, ekonomi).
 * Bunlar Next Day'e hiç geçmeyebiliyor; "plana eklendi" kalmalı.
 */
export const oneriPlansizKabul = (d: Pick<Durum, "haftalik" | "paketler">, o: Oneri): boolean =>
  d.haftalik.some((h) => h.durum === "kesinlesti" && h.kalemler.some((k) => k.oneriId === o.id && k.karar !== "ret")) ||
  d.paketler.some((x) => x.oneriId === o.id && !x.planId && x.durum !== "iptal");

/* Plandan çıkan öneri yeniden öneri olur: plan bağı silinir, durum "değerlendiriliyor". */
export const plandanDonmus = (o: Oneri): Oneri => {
  // Weekly'nin "paket bekleniyor" işareti de: plandan dönen öneri artık paket beklemiyor.
  const { planId: _p, planTarihi: _t, paketId: _k, paketBekleniyor: _pb, ...x } = o;
  return { ...x, durum: "degerlendiriliyor" };
};

/*
 * Önerinin plandaki kayda göre hali: planda kaydı olan "plana eklendi"
 * (planı, günü, paketi kayıttan); kaydı kalmamış ve plansız da kabul
 * edilmemiş "plana eklendi" değerlendirmeye döner. Değişmiyorsa aynı nesne
 * (fark nesne kimliğiyle çıkıyor). Teklif muhabirin kararında, dokunulmuyor.
 * Sistemin eşitleme işi ve "plana eklendi"ye bakan kararlar (geri bildirim)
 * bunu kullanıyor: kopya kaysa da karar kayda göre.
 */
export const oneriPlanaGore = (d: Pick<Durum, "planlar" | "gelismeler" | "paketler" | "canliYayinlar" | "haftalik">, o: Oneri): Oneri => {
  if (o.durum === "teklif") return o;
  const k = oneriPlanKaydi(d, o);
  if (k) {
    if (o.durum === "planaEklendi" && o.planId === k.plan.id && o.planTarihi === k.plan.tarih && (!k.paketId || o.paketId === k.paketId)) return o;
    return { ...o, durum: "planaEklendi", planId: k.plan.id, planTarihi: k.plan.tarih, ...(k.paketId && { paketId: k.paketId }) };
  }
  return o.durum !== "planaEklendi" || oneriPlansizKabul(d, o) ? o : plandanDonmus(o);
};

/*
 * Geri almada dönülebilecek aşamalar: yalnız geçerli önceki aşamalar.
 * Plandaki (ya da gündemdeki), reddedilen ve eski "sonra" öneri
 * değerlendirmeye ya da takibe; takipteki ve düzeltmedeki değerlendirmeye.
 * Takip muhabirsiz ve talimatta yok. Henüz karar verilmemiş öneride
 * (yeni, değerlendiriliyor, teklif) geri alınacak bir şey yok.
 */
export const ONERI_GERI_HEDEFLERI = ["degerlendiriliyor", "takip"] as const;
export type OneriGeriHedefi = (typeof ONERI_GERI_HEDEFLERI)[number];

export const oneriGeriHedefleri = (d: Durum, o: Oneri): OneriGeriHedefi[] => {
  const takipOlur = !!o.muhabirId && !o.talimatVeren;
  if (oneriYeri(d, o) || o.durum === "planaEklendi" || o.durum === "reddedildi" || o.durum === "sonra") return takipOlur ? ["degerlendiriliyor", "takip"] : ["degerlendiriliyor"];
  if (o.durum === "takip" || o.durum === "duzeltme") return ["degerlendiriliyor"];
  return [];
};

/*
 * Öneriden doğrudan görevlendirilmiş paket (kullanıcı: plana eklemeden
 * muhabire görev; sonra plana eklenince onaylı paket olarak girsin): plansız,
 * görevli, masanın takibinde değil. Plana eklenince aynı paket o başlığa
 * yerleşir (`oneriPlanaEkle`), yeni PKG açılmaz.
 */
export const oneriBekleyenGorevPaketi = (d: Pick<Durum, "paketler">, o: Oneri): Paket | undefined =>
  d.paketler.find((p) => p.oneriId === o.id && !p.planId && !!p.gorev && !p.masaTakibi && p.durum !== "iptal");

/*
 * Haftanın değerlendirilmemiş önerileri (kullanıcı: hiçbir haber gözden ve değerlendirmeden kaçmasın): gündeme, plana ya da
 * göreve girmemiş, reddedilmemiş her öneri. Kutucuk sayıları, toplantıya götürme ve kesinleştirme uyarısı aynı listeden.
 * Türü bilinmeyen öneri de bir kutuya düşer (haber), listede görünmeyen kalmaz.
 */
export const ONERI_BOLUMLERI: readonly Oneri["tur"][] = ["haber", "feature", "ekonomi", "program", "spor", "ozel"];
export const oneriBolumu = (o: Pick<Oneri, "tur">): Oneri["tur"] => (ONERI_BOLUMLERI.includes(o.tur) ? o.tur : "haber");
export const oneriDegerlendirilmedi = (d: Durum, o: Oneri): boolean =>
  !oneriYeri(d, o) && (["yeni", "degerlendiriliyor", "sonra", "duzeltme"] as Oneri["durum"][]).includes(o.durum) && !oneriYapildi(d, o);
export const haftaninBekleyenleri = (d: Durum, h: HaftalikPlan): Oneri[] => d.oneriler.filter((o) => haftaninOnerisi(o, h) && oneriDegerlendirilmedi(d, o));
/** [tür, öneriler]; boş tür yok. */
export const bolumBolum = (l: Oneri[]): [Oneri["tur"], Oneri[]][] => ONERI_BOLUMLERI.map((x): [Oneri["tur"], Oneri[]] => [x, l.filter((o) => oneriBolumu(o) === x)]).filter(([, y]) => y.length > 0);
