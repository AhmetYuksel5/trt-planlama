import { oneriYapildi } from "./oneriPlanlari";
import { BICIM_KODU, bicimEki, INHOUSE, TBC, kisiAr, muhabirParcasi, parcaMetni, satir, sehirAr } from "./etiketler";
import { gunEkle } from "./tarih";
import { MASA_KOLLARI, kisiBul, type Durum, type HaftaDurum, type HaftalikKalem, type HaftalikPlan, type Oneri } from "./veri";

/**
 * Haftalık planın okuma kuralları; kaydı değiştirenler eylemler.ts'te.
 *
 * Kalemin yolu kararından ve kolundan çıkıyor, ayrıca saklanmıyor:
 * - ön incelemede reddedilen gündemden düşüyor (karar beklemiyor, çıktıda yok);
 * - kabul edilen ve günü olan haber o günün Next Day planına gidiyor;
 * - kabul edilen feature, ekonomi, program ve günü olmayan haber plansız,
 *   onaylı paket oluyor; kolun sahibi üretime alıyor;
 * - "bilgi" çıktıda (لا نتابع) ama takip edilmiyor, iş doğurmuyor.
 */

export const haftaGunleri = (bas: string) => Array.from({ length: 7 }, (_, i) => gunEkle(bas, i));
export const haftaSonu = (bas: string) => gunEkle(bas, 6);

/** Haftanın dosya seçimlerinde çıkan başlıklar: bu haftaya eklenenler, kalemlerin ve ana dosyaların başlıkları. */
export const haftaninDosyalari = (h: HaftalikPlan): string[] => [
  ...new Set([...(h.dosyalar ?? []), ...h.kalemler.map((k) => k.baslikId), ...h.anaKonular.map((a) => a.baslikId)].filter((x): x is string => !!x)),
];

/** Listede kalemin adı: olayın adı, yoksa "YER / metin". */
export const kalemAdi = (k: HaftalikKalem) => k.baslik?.trim() || satir(k.yer, k.metin.trim() || k.paketBasligi);

export const gundemde = (k: HaftalikKalem) => k.onInceleme?.durum !== "reddedildi";

/** Kesinleşmiş haftada Next Day'e geçmiş ya da paketi doğmuş kalem: değişikliği oraya gitmez, kilitli. */
/*
 * Stok ve programların (günsüz kalemler) durumu Weekly'den ayrı (kullanıcı: süreç Stok sayfasından; orada
 * toplantıya götür, karar, kesinleştir). Alanı olmayan eski kayıt Weekly'yle birlikte kesinleşmişti.
 */
export const stokPlanDurumu = (h: Pick<HaftalikPlan, "durum" | "stokDurum">): HaftaDurum => h.stokDurum ?? (h.durum === "kesinlesti" ? "kesinlesti" : "hazirlik");
/** Kalemin bağlı olduğu kesinleşme: günü olan Weekly'nin, günsüz Stok'un. */
export const kalemKesin = (h: Pick<HaftalikPlan, "durum" | "stokDurum">, k: Pick<HaftalikKalem, "tarih">) => (k.tarih ? h.durum : stokPlanDurumu(h)) === "kesinlesti";
export const kalemKilitli = (h: Pick<HaftalikPlan, "durum" | "stokDurum">, k: HaftalikKalem) => kalemKesin(h, k) && !!(k.aktarim?.planId || k.aktarim?.paketId);
/* Stok toplantısında kararı verilmemiş günsüz kalem (Stok'un kesinleşmesini bekletir). */
export const stokKararBekleyenler = (h: Pick<HaftalikPlan, "kalemler">) => h.kalemler.filter((k) => !k.tarih && gundemde(k) && k.karar === "bekliyor");

/** Kesinleşince işe dönüşen karar: kabul ve şartlı kabul (paketi taslakta, koşulla). */
export const kabulMu = (k: HaftalikKalem) => k.karar === "kabul" || k.karar === "sartli";
/*
 * Kabul edilmiş ama günü olmayan haber kalemi kesinleşemez (kullanıcı: haber
 * stoka düşmüyor, günü olmayan haber hiçbir yere gitmeden kalıyordu): ya gün
 * verilir ya "Next Day'de karar ver" seçilir; günsüz kalacaksa kolu Feature olur.
 */
/*
 * Program, ekonomi ve spor işinin yolu (kullanıcı): muhabirin gününe konmamış
 * önerisi stoka düşer, stokçu takip eder. Haftalık planlamacı onu bir güne
 * koyarsa ya da işi kendisi eklerse (öneriye bağlı olmayan kalem; muhabir
 * dışı kaynak ya da talimatla gelen öneri) iş stoktan ayrı: kabul edilince
 * görevi kesinleşmede planlamacı verir, paket masanın takibine geçer.
 * Planlama'nın muhabir adına (telefon, mesaj) girdiği öneri muhabirin önerisidir.
 */
export const muhabirOnerisi = (o?: Oneri) => !!o && !!o.muhabirId && !o.talimatVeren && (!o.kaynakTuru || o.kaynakTuru === "muhabir");
export const planlamaciMasaIsi = (d: Pick<Durum, "oneriler">, k: HaftalikKalem) =>
  MASA_KOLLARI.includes(k.tur) && (!!k.tarih || !muhabirOnerisi(k.oneriId ? d.oneriler.find((o) => o.id === k.oneriId) : undefined));
/*
 * Görevi kesinleşmede gidecek planlamacı işinde muhabir ve teslim günü olmalı (havada kalmasın):
 * muhabiri seçilmemiş (TBC) ya da günsüz olup teslim günü verilmemiş iş haftayı kesinleştirmez; in-house muhabirsiz eksik değil.
 */
export const planlamaciEksikleri = (d: Pick<Durum, "oneriler">, h: Pick<HaftalikPlan, "kalemler">) =>
  h.kalemler.filter((k) => gundemde(k) && kabulMu(k) && !k.yapimTbc && planlamaciMasaIsi(d, k) && ((!k.muhabirler.length && !k.inhouse) || (!k.tarih && !kalemTeslimGunu(d, k))));
// Saha görevli öneri masası Haber de olsa Stok'tan verilir (kullanıcı): günü aranmaz, yoksa Stok toplantısı kesinleşmiyordu.
export const gunsuzHaberler = (h: Pick<HaftalikPlan, "kalemler">, d: Pick<Durum, "oneriler">) =>
  h.kalemler.filter((k) => k.tur === "haber" && !k.tarih && gundemde(k) && kabulMu(k) && !d.oneriler.some((o) => o.id === k.oneriId && !!o.saha));
/* Kesinleşince plana ya da pakete dönüşen karar: kabul ve şartlıya ek paketsiz takip ve "Next Day'de karar ver". */
export const isDogurur = (k: HaftalikKalem) => kabulMu(k) || k.karar === "bilgi" || k.karar === "nextday";
/* Paket doğuran: paketsiz takip doğurmaz. */
export const paketDogurur = (k: HaftalikKalem) => isDogurur(k) && k.karar !== "bilgi";

/*
 * Teslim günü sorulan kalem: "Stok ve programlar"daki (günü olmayan) paket
 * önerisi. Günü olan kalemin paketi o günle doğuyor (Next Day'e ya da günüyle
 * plansız pakete), teslim günü ayrıca sorulmaz.
 */
/*
 * Kalemin metni ya da PKG'si olmalı (kullanıcı: bir dosyanın altına istediği kadar
 * paket eklemek istiyordu, her kalem tek paket taşıyor): yalnız Strap'i olan
 * kalem dosyanın ek paketi, metni (gelişmesi) yok.
 */
export const kalemIcerigiVar = (k: Pick<HaftalikKalem, "metin" | "bicimler" | "paketBasligi">) =>
  !!k.metin.trim() || (!!k.paketBasligi?.trim() && k.bicimler.some((b) => b !== "canli"));

export const teslimGunuSorulur = (k: Pick<HaftalikKalem, "tarih" | "bicimler">) => !k.tarih && k.bicimler.some((b) => b !== "canli");

/*
 * Kalemin teslim günü tek kuraldan (kullanıcı: toplantıda teslim günü belirlendiği hâlde kesinleştirirken
 * "teslim günü belirlenmedi" çıkıyordu): kalemin kendi günü, yoksa önerinin teslim tahmini, o da yoksa
 * önerinin günü. Stok tablosu teslim sütununda önerininkini gösteriyordu, kesinleşme yalnız kalemin
 * kendi gününe bakıyordu; doğan paket de bu günle doğar.
 */
export const kalemTeslimGunu = (d: Pick<Durum, "oneriler">, k: Pick<HaftalikKalem, "teslimGunu" | "oneriId">): string | undefined => {
  if (k.teslimGunu) return k.teslimGunu;
  const o = k.oneriId ? d.oneriler.find((x) => x.id === k.oneriId) : undefined;
  return o?.teslimTahmini || o?.hedefTarih || undefined;
};

/*
 * Kararı gereken kalem: paket önerisi (Strap'li, Live dışı biçimli), görevlendirme postası gitmiş ya da
 * günsüz ("Stok ve programlar", paket). Paketsiz gelişme karar beklemez (kullanıcı: planın kesinleşmesi
 * için paket önerisi olmayan gelişmenin onaylanmasına gerek yok); kesinleşince kabul sayılır.
 */
export const kararGerekir = (k: HaftalikKalem) =>
  // Günsüz (Stok ve programlar) kalemin kararı Stok sayfasında (kullanıcı: Weekly'den çıktı); haftayı bekletmez.
  !!k.tarih && (!!k.takdirBildirimi || (paketIstenen(k) && !pkgNotu(k) && !k.yapimTbc));
const paketIstenen = (k: HaftalikKalem) => (!!k.paketBasligi?.trim() || !!k.paketIstendi) && k.bicimler.some((b) => b !== "canli");
/*
 * "PKG … TBC" notu (kullanıcı): bu konuda paket istenecek ama Strap ya da muhabir belli değil, plan olgunlaşmamış.
 * Öneriden gelmeyen, Strap'i ya da muhabiri olmayan PKG. Weekly'de karar beklemez; kesinleşince "Next Day'de karar
 * ver" olur (eylemler.ts → haftalikKesinlestir), o günün planında PKG PROPOSAL olarak planlamacının önüne düşer:
 * Strap ve muhabir orada eklenir, görev orada verilir ya da silinir. Muhabiri TBC işaretlemek de aynısı.
 */
// Gelişmeye bağlı Strap'li PKG TBC değil (kullanıcı: gelişmenin içinde görevlendirilen paket muhabire düşmüyordu): muhabiri
// ve önerisi gelişme kaleminde (kalemPaketMuhabiri, kalemOneriId); kendi muhabiri yok diye kararı kendiliğinden Next Day'e
// gidiyor, paket "değerlendiriliyor" açılıp görev olmuyordu. Kararı toplantı verir.
export const pkgNotu = (k: HaftalikKalem) =>
  !!k.tarih && !k.oneriId && !k.takdirBildirimi && paketIstenen(k) && (!k.paketBasligi?.trim() || (!k.muhabirler.length && !k.inhouse && !k.gelismeKalemId));
/* Yapılması kesin olmayan paket (HaftalikKalem.yapimTbc) da haftayı bekletmez, kararı yoksa Next Day'e gider. */
/*
 * Kabul ve ret yalnız paket önerisinin (kullanıcı: yalnız gelişme olarak eklenen içerik toplantıda kabul edilmez,
 * gerekirse plandan çıkarılır, not alır). Paketsiz takibe alınmış öneri de paket önerisidir, kararı geri alınabilsin.
 * Günsüz kalem Stok toplantısının, orada kural ayrı.
 */
export const kararAlir = (k: HaftalikKalem) => !k.tarih || !!k.takdirBildirimi || paketIstenen(k);
/** Toplantının önünde kararı beklenen kalem; sayaçlar, süzgeç ve etiket aynı kuraldan. */
export const karariBekler = (k: HaftalikKalem) => gundemde(k) && k.karar === "bekliyor" && kararGerekir(k);
/** Plan ekranlarında kararıyla sayılan kalemler: ilerleme ve kabul sayıları gelişmeleri katmaz. */
export const kararKalemleri = (h: Pick<HaftalikPlan, "kalemler">) => h.kalemler.filter((k) => gundemde(k) && kararAlir(k));
/** Kararı verilenlerin oranı için pay ve payda; TBC notu karar almadıkça beklemez, sayılmaz. */
export const kararSayisi = (h: Pick<HaftalikPlan, "kalemler">) => {
  const l = kararKalemleri(h).filter((k) => k.karar !== "bekliyor" || kararGerekir(k));
  return { verilen: l.filter((k) => k.karar !== "bekliyor").length, toplam: l.length };
};
/*
 * Karar gerektirmeyen kalemin kendiliğinden kararı: paketsiz gelişme kabul, "PKG … TBC" notu Next Day'e. Kesinleştirmede
 * verilir; kesinleşmiş haftaya sonradan eklenen ya da düzeltilen kalemde de (kullanıcı: Weekly'de TBC bırakılan paket
 * Next Day'e hiç gelmiyordu, Weekly'de değiştirilen de yansımıyordu: kalem "bekliyor"da takılıyordu).
 */
export const kendiligindenKarar = (k: HaftalikKalem): "kabul" | "nextday" | null =>
  !k.tarih || !gundemde(k)
    ? null
    : !kararAlir(k)
      ? // Gelişmeye eskiden verilmiş şartlı ya da "Next Day'de" kararı da düz geçiş; "plandan kaldır" durur.
        k.karar === "bekliyor" || k.karar === "sartli" || k.karar === "nextday"
        ? "kabul"
        : null
      : k.karar === "bekliyor" && !kararGerekir(k)
        ? pkgNotu(k) || k.yapimTbc
          ? "nextday"
          : "kabul"
        : null;
/** Kalemin kesinleşmedeki kararı: verilmemişse kendiliğinden alacağı. */
export const sonKarar = (k: HaftalikKalem) => kendiligindenKarar(k) ?? k.karar;
export const kararBekleyenler = (h: Pick<HaftalikPlan, "kalemler">) => h.kalemler.filter(karariBekler);

/* "Kalanları kabul et" ön incelemedeki kalemi almaz: kararı inceleyenin görüşü gelince, tek tek verilir. */
export const topluKabulAdaylari = (h: HaftalikPlan) => kararBekleyenler(h);

/*
 * Kesinleştirmenin sonucu, onay penceresinde sayıyla: Next Day'e geçecek
 * haber, açılacak plansız paket, reddedilecek öneri ve gündeme hiç alınmamış
 * açık öneri. Önce sessizce oluyordu; muhabir düzeltme beklerken ret alıyordu.
 */
// `stok`: Stok sayfasının kesinleşmesi (günsüz kalemler); yoksa Weekly'ninki (günü olanlar).
export const kesinlesmeOzeti = (d: Durum, h: HaftalikPlan, stok = false) => {
  // Kararsız gelişme kesinleşince geçecek: sayıda kendiliğinden alacağı kararla.
  const kalemler = h.kalemler.filter((k) => !k.tarih === stok).map((k) => ({ ...k, karar: sonKarar(k) }));
  const kabul = kalemler.filter((k) => gundemde(k) && isDogurur(k));
  const kalemli = new Set(h.kalemler.map((k) => k.oneriId).filter(Boolean));
  return {
    nextDay: kabul.filter((k) => k.tur === "haber" && k.tarih).length,
    paket: kabul.filter((k) => paketDogurur(k) && !(k.tur === "haber" && k.tarih)).length,
    sartli: kabul.filter((k) => k.karar === "sartli").length,
    // Reddedilen kalem kesinleşince plandan çıkıyor (eylemler.ts → haftalikKesinlestir).
    ret: kalemler.filter((k) => k.karar === "ret").length,
    // Stok teklifi (haber dışı, günsüz) Weekly'nin kesinleşmesinde açık kalır, kararı Stok'ta (eylemler.ts → haftalikKesinlestir).
    acik: stok
      ? 0
      : d.oneriler.filter((o) => o.hafta === h.baslangic && !kalemli.has(o.id) && !h.acikKalanlar?.includes(o.id) && !(o.tur !== "haber" && !o.hedefTarih) && (o.durum === "yeni" || o.durum === "degerlendiriliyor" || o.durum === "duzeltme") && !oneriYapildi(d, o)).length,
  };
};

/** Çıktıya giren: kabul, şartlı kabul (koşul notuyla), paketsiz takip ve Next Day'de karar verilecek. */
export const ciktida = (k: HaftalikKalem) => gundemde(k) && isDogurur(k);

export const nextDayeGider = (k: HaftalikKalem) => isDogurur(k) && k.tur === "haber" && !!k.tarih;

/** Planlama'nın kararını bekleyen şartlı paket: taslakta, koşullu, iptal edilmemiş. */
/*
 * Kalem kabul mü: şartlı kabul edilip şartı karşılanan (paketi onaylanan) da kabuldür (kullanıcı: şart karşılanınca
 * doğrudan kabul olsun). Karar kalemde "şartlı" kalmış olabilir (eski kayıt, haftalığı yazamayan birinin kabulü).
 */
export const kalemKabulMu = (d: Pick<Durum, "paketler">, k: HaftalikKalem) =>
  k.karar === "kabul" || (k.karar === "sartli" && d.paketler.some((p) => p.haftalikKalemId === k.id && (p.durum === "onaylandi" || p.durum === "uretimde")));
export const sartliBekleyen = (p: { kosul?: string; durum: string }) => !!p.kosul && (p.durum === "taslak" || p.durum === "degerlendiriliyor");

export const kalemPaketli = (k: HaftalikKalem) => (!!k.paketBasligi || !!k.paketIstendi) && k.karar !== "bilgi" && k.bicimler.some((b) => b !== "canli");
/*
 * Paketin muhabiri: kalemin, yoksa bağlı olduğu gelişmenin, yoksa dosyanın tek muhabiri. Paketi açan (eylemler.ts →
 * kalemPaketMuhabiri) ve görev postasını yazan (takdir.ts) aynı kuraldan: posta paketin gideceği kişiye gitsin.
 */
export const kalemMuhabiri = (h: Pick<HaftalikPlan, "kalemler" | "dosyaBilgileri">, k: HaftalikKalem): string | undefined => {
  if (k.inhouse) return undefined;
  if (k.muhabirler[0]) return k.muhabirler[0];
  const gelisme = k.gelismeKalemId ? h.kalemler.find((x) => x.id === k.gelismeKalemId) : undefined;
  if (gelisme?.muhabirler[0]) return gelisme.muhabirler[0];
  const dosya = k.baslikId ? h.dosyaBilgileri?.find((x) => x.tarih === (k.tarih ?? "") && x.baslikId === k.baslikId) : undefined;
  if (!dosya) return undefined;
  const bagli = h.kalemler.filter((x) => (x.tarih ?? "") === dosya.tarih && x.baslikId === dosya.baslikId && gundemde(x) && x.karar !== "ret" && !kalemPaketli(x)).flatMap((x) => x.muhabirler);
  return tekMuhabir(dosya.muhabirler.map((m) => m.kisiId), bagli);
};
/*
 * Başlığın tek muhabiri: kutuda tek kişi ya da gelişmeye bağlanmamış tek kişi. Bağlananlar da kutuda durduğu için
 * (planBag.ts) yalnız kutudakileri saymak, bir gelişmeye muhabir bağlanınca başlığın kendi muhabirini belirsiz yapardı.
 */
export const tekMuhabir = (kutudaki: string[], bagli: string[]): string | undefined => {
  const bagsiz = kutudaki.filter((k) => !bagli.includes(k));
  return kutudaki.length === 1 ? kutudaki[0] : bagsiz.length === 1 ? bagsiz[0] : undefined;
};
/* Gelişme satırı olan kalem: paketsiz, ya da metni olan ve bir gelişmeye bağlanmamış paketli kalem (kendi gelişmesi). */
export const gelismeKalemi = (k: HaftalikKalem) => !kalemPaketli(k) || ((!!k.metin.trim() || !!k.baslik) && !k.gelismeKalemId);
/** Dosyadaki paketli kalemin kendi gelişmesi (öneriden gelen): her görünümde gelişme satırı ayrı, paketi ayrı çizilir. */
export const gelismesiAyri = (k: HaftalikKalem) => !!k.baslikId && !!k.tarih && kalemPaketli(k) && gelismeKalemi(k);
/*
 * Dosyanın düzeni Next Day'in başlığı gibi (kullanıcı): gelişmeler sırayla, her birinin altında paketleri
 * (kendi paketi ve ona bağlanan paket kalemleri); bağı olmayan paketler dosyanın PKG bölümünde. Bağ yalnız
 * aynı listedeki (gün ve dosya) gelişmeye; gelişme silinir ya da taşınırsa paket bağsız kalır.
 */
export const dosyaDuzeni = (ks: HaftalikKalem[]) => {
  const gelismeler = ks.filter(gelismeKalemi);
  const paketler = ks.filter(kalemPaketli);
  const yerlesen = new Set<string>();
  const gruplar = gelismeler.map((g) => {
    // Yalnız açıkça bağlanan PKG'ler; eski birleşik kalemin kendi PKG'si eskisi gibi dosyanın PKG bölümünde.
    const altinda = paketler.filter((p) => !gelismeKalemi(p) && p.gelismeKalemId === g.id);
    for (const p of altinda) yerlesen.add(p.id);
    return { gelisme: g, paketler: altinda };
  });
  return { gruplar, bagsiz: paketler.filter((p) => !yerlesen.has(p.id)) };
};

/*
 * Kalemin biçim satırı ("PKG + LIVE"): paketli kalemde paketin biçimi PKG satırında yazılı, burada tekrar
 * edilmez (canlı dışındaki ilk biçim); öbürleri kalır. Klasik belge ve Weekly'nin serbest belgesi aynı satır.
 */
export const kalanBicimler = (k: HaftalikKalem) => {
  if (!kalemPaketli(k)) return k.bicimler;
  const i = k.bicimler.findIndex((b) => b !== "canli");
  return k.bicimler.filter((_, j) => j !== i);
};
/*
 * PKG satırının sonundaki tür (kullanıcı: haftalıkta hangi tür seçilirse seçilsin metinde çıkmıyordu): yukarıdaki
 * satırın "zaten yazılı" saydığı ilk biçim, PKG değilse Next Day'deki gibi kodla ("… / ad Long PKG").
 */
export const kalemBicimEki = (k: HaftalikKalem) => (kalemPaketli(k) ? bicimEki(k.bicimler.find((b) => b !== "canli")) : "");
export const bicimSatiri = (k: HaftalikKalem) => kalanBicimler(k).map((b) => BICIM_KODU[b]).join(" + ");

/*
 * Kalemin önerisi: kendisinin, yoksa bağlandığı gelişme kaleminin (kullanıcı: Weekly'de "Bu gelişmeye PKG ekle"yle
 * açılan PKG kaleminde öneri yazmıyordu; paket öneriye bağlanmadı, muhabirin ekranında haber "paketsiz" göründü).
 * Paket açan her yol ve açılıştaki onarım buradan okur.
 */
export const kalemOneriId = (d: Pick<Durum, "haftalik">, k: Pick<HaftalikKalem, "oneriId" | "gelismeKalemId">): string | undefined =>
  k.oneriId ?? (k.gelismeKalemId ? d.haftalik.flatMap((h) => h.kalemler).find((x) => x.id === k.gelismeKalemId)?.oneriId : undefined);

/*
 * Next Day gelişmesinin Weekly'deki notu (kullanıcı: not Next Day'deki gelişmeye de taşınsın, çıktıya girmesin).
 * Kopyalanmaz, kaleminden okunur: Weekly'de sonradan düzeltilen not burada da güncel; muhabir haftalığı okuyamadığı
 * için iç not onun okuyabildiği gelişme kaydına da düşmez. Paketli kalemin notu paketinde.
 */
export const gelismeninKalemi = (d: Pick<Durum, "haftalik">, g: { haftalikKalemId?: string }): HaftalikKalem | undefined => {
  const k = g.haftalikKalemId ? d.haftalik.flatMap((h) => h.kalemler).find((x) => x.id === g.haftalikKalemId) : undefined;
  return k && !kararAlir(k) ? k : undefined;
};

/* Kalemden paket doğacak mı: kendisi paketli ya da ona bağlı, reddedilmemiş PKG kalemi var (önerinin paketBekleniyor işareti). */
export const kalemPaketBekler = (h: Pick<HaftalikPlan, "kalemler">, k: HaftalikKalem) =>
  k.karar !== "ret" && (kalemPaketli(k) || h.kalemler.some((x) => x.gelismeKalemId === k.id && x.karar !== "ret" && kalemPaketli(x)));

/*
 * Kalemin işi paket mi (kullanıcı: toplantıdan sonra paketle ilgisi olmayan gelişmelere de "Kabul edilen paketler" ve
 * görev postası çıkıyordu): gelişme kesinleşince kendiliğinden kabul sayılıyor, kabul olması paket olduğunu göstermez.
 * Görev postası (takdir.ts) ve kesinleşmede paket açma (eylemler.ts) aynı kuraldan. Günsüz kalem Stok'un, hep paket.
 * Biçimi hiç yazılmamış eski öneri Strap'iyle paket sayılır; ona bağlı PKG varsa iş o PKG'nin.
 */
export const paketIsi = (d: Pick<Durum, "oneriler">, h: Pick<HaftalikPlan, "kalemler"> | undefined, k: HaftalikKalem): boolean => {
  if (!k.tarih || k.takdirBildirimi || k.bicimler.some((b) => b !== "canli")) return true;
  if (k.bicimler.length) return false;
  if (k.paketBasligi?.trim() || k.paketIstendi) return true;
  const o = k.oneriId ? d.oneriler.find((x) => x.id === k.oneriId) : undefined;
  return !!o && !o.bicim && !!o.paketBasligi?.trim() && !h?.kalemler.some((x) => x.gelismeKalemId === k.id && kalemPaketli(x));
};

/* Weekly PKG satırının parçaları, klasikteki gibi: yer (kalemin, yoksa ilk muhabirin yeri ya da şehri), Strap (yoksa TBC), muhabir (tek muhabirde). */
/* Kalemin TBC'si: paketi başka yerden kesinleşmişse (Newsdesk, haftalığı yazamayan) kalemdeki işaret geçersiz. */
export const kalemYapimTbc = (d: Pick<Durum, "paketler">, k: HaftalikKalem) =>
  !!k.yapimTbc && !d.paketler.some((p) => p.haftalikKalemId === k.id && ["onaylandi", "uretimde", "tamamlandi"].includes(p.durum));
export const kalemMuhabirParcasi = (d: Durum, k: HaftalikKalem) => {
  const tbc = kalemYapimTbc(d, k);
  // Birden çok muhabirde adlar satırın altında unvanla; satırda yalnız (varsa) paketin TBC'si.
  if (!k.inhouse && k.muhabirler.length > 1) return { ad: "", ince: false, tbc };
  return muhabirParcasi({ muhabirId: k.muhabirler[0], muhabirAdi: k.inhouse ? k.muhabirAdi : undefined, muhabirTbc: k.muhabirTbc, inhouse: k.inhouse, yapimTbc: tbc }, (id) => kisiAr(kisiBul(d, id)));
};
export const kalemPaketParcalari = (d: Durum, k: HaftalikKalem) => ({
  // In-house PKG: yer INHOUSE, muhabir yerinde (varsa) hazırlayanın adı (Paket.inhouse ile aynı).
  yer: k.inhouse ? INHOUSE : k.yer || k.muhabirYerleri?.[k.muhabirler[0]] || sehirAr(kisiBul(d, k.muhabirler[0])?.sehir),
  strap: k.paketBasligi?.trim() || TBC,
  muhabir: parcaMetni(kalemMuhabirParcasi(d, k)),
});
