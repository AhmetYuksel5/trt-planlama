import { aylar, ct } from "./cikti";
import { ciktiDili, ciktiYani, ciktiYonu } from "./ornekDili";
import { stokDurumu } from "./akis";
import { metin } from "./dil";
import { BICIM_ADI, INHOUSE, TUR_ADI, kisiAr, sehirAr, sehirUlkesi, ulkeAdi } from "./etiketler";
import { masaBirimleri, masaEtiketi } from "./masaEtiketi";
import { oneriYapildi, devredenTeklif, gunlugeDuserMi, oneriHaftada, oneriPlanKaydi } from "./oneriPlanlari";
import { stokArsivAlani, stokKolu, stokTeklifiMi, stoktaMi, uretimAlani } from "./stokSayfasi";
import { paketinMasasi } from "./yetki";
import { kalemYapimTbc, muhabirOnerisi, stokPlanDurumu } from "./haftalik";
import { MASA_KOLLARI } from "./veri";
import { sahaIsleri, sahaKararsizi, sahaPaketTuru, sahaProgrami, sahaPaketiDolu } from "./saha";
import { bugun, gunEkle, haftaBasi, planlananHafta, yerelGun } from "./tarih";
import { kisiBul, type Bicim, type Durum, type HaftalikKalem, type IcerikTuru, type HaftalikPlan, type Masraf, type Oneri, type Paket, type SahaPaketi } from "./veri";

/*
 * Rapor önerileri tablosu (kullanıcı: stok haberlerin sistemi kurumun Google
 * tablosu gibi, sanki Excel dosyasıymış gibi; aynı biçimde çıktı; haftalık için
 * gelen öneriler tabloya doğrudan düşsün). Saklanmaz: haftanın önerileri, Weekly
 * kalemleri ve doğan paketlerden her an kurulur; ikinci bir kayıt yok. Satır
 * tablodan düşmez, durumu ilerler (kurumun tablosunda da satır silinmiyordu).
 * Sütunlar kurumun tablosunun sırasıyla; ekran ekranlar/StokTablosu.tsx.
 */

export type TabloDurumu =
  | "yeni"
  | "duzeltme"
  | "baskasinda"
  | "gundemde"
  | "kabul"
  | "sartli"
  | "bilgi"
  | "nextday"
  | "planda"
  | "ret"
  | "iptal"
  | "alinacak"
  | "uretimde"
  | "stokta"
  | "yayinlandi";

export interface TabloSatiri {
  /** "o-<öneri>" ya da öneriden gelmeyen kalemde "k-<kalem>". */
  id: string;
  oneri?: Oneri;
  kalem?: HaftalikKalem;
  /** Kalemin durduğu Weekly (satırın düzeltmesi ve kararı onun); teslimi başka haftaya düşen kalem de olur. */
  haftaId?: string;
  paket?: Paket;
  muhabirId?: string;
  /* Sütunların metni, kurumun tablosundaki gibi her arayüz dilinde Arapça. */
  muhabir: string;
  ulke: string;
  strap: string;
  jiha: string;
  isleme: string;
  gorsel: string;
  /** YYYY-MM-DD; çıktıda 05.12.2026. */
  teslim?: string;
  masraf: string;
  /** Saha görevi (mekan, km, tarihler, paketler); hücrede düzenlenmez, çıktıda başlığın altına eklenir. */
  saha: string;
  durum: TabloDurumu;
  /** Kaldırılan ya da reddedilen: tabloda soluk ve çizili, çıktıya girmez. */
  dusuk: boolean;
  /** Yayın yerinin rengi (jihaRengi). */
  renk: TabloRengi;
  /** Devreden teklifin asıl haftası (Cumartesi): günü geçmiş ya da haftası kesinleşmişti, bu haftaya geçti. */
  devir?: string;
  /** Yayın yeri programdan ya da masadan değil kolun kendisinden: ekranda arayüz dilinde (Türkçede "Feature"), çıktıda Arapça. */
  jihaTur?: IcerikTuru;
  /** Saha görevinin önerisinde altındaki paket satırlarının sayısı (ek masraf hücresi hepsine ortak). */
  sahaAdet?: number;
  /** Saha görevinin paket satırı: önerinin satırının (ana) altında, sıra numarasıyla; karar ve düzenleme anada. */
  /** sira ekrandaki numara (boş paket atlanır), indeks önerinin `saha.paketler` dizisindeki yeri (düzeltme ona yazılır). */
  sahaAlt?: { ana: string; sira: number; indeks: number; tur: IcerikTuru; bicim: Bicim };
  /** Reddedilen saha paketi: tabloda soluk, yerinde; çıktıya girmez (ciktiSatirlari). */
  sahaRet?: boolean;
}

/*
 * Satırın rengi önerinin gönderildiği yerden (kullanıcı: haber beyaz, القصة وما
 * فيها mor, صباح جديد mavi, iktisat sarı, spor yeşil). Programın renginin kaydı
 * yok: adında "صباح" geçen program mavi, öbür programlar mor.
 */
export type TabloRengi = "beyaz" | "mor" | "mavi" | "sari" | "yesil";
export const TABLO_RENKLERI: readonly TabloRengi[] = ["beyaz", "mor", "mavi", "sari", "yesil"];

/** Kurumun tablosundaki biçim: 05.12.2026. */
export const tabloTarihi = (g?: string) => (g ? g.split("-").reverse().join(".") : "");

/* Öneri tabloya aday: stok ve programlar teklifi; muhabire giden teklif, geri çekilen, takip ve kopya değil. Haftası aşağıda, tarihten. */
const tablodaMi = (o: Oneri, hepsi: boolean) =>
  (hepsi || stokTeklifiMi(o)) &&
  o.yon !== "muhabire" &&
  o.durum !== "teklif" &&
  o.durum !== "geriCekildi" &&
  o.durum !== "takip" &&
  !o.kopyaKaynagi;

const durumBul = (d: Durum, o: Oneri | undefined, k: HaftalikKalem | undefined, p: Paket | undefined): TabloDurumu => {
  // İptal edilen paket (kullanıcı: üretimden iptal edilen paket tekliflerde kabul gibi duruyordu): kalemin
  // kararına dönmez, kaldırılanlara iner (çıktıya, masrafa ve görev postasına girmez).
  if (p?.durum === "iptal") return "iptal";
  if (p) {
    const s = stokDurumu(p);
    if (s === "yayinlandi") return "yayinlandi";
    if (s === "stokta") return "stokta";
    if (s === "uretimde") return "uretimde";
    if (s === "bekliyor") return "alinacak";
    // Stok dışı (masa) paket de stoktaki gibi (kullanıcı: aynı durum feature'da "Üretime alınacak", masada "Kabul"
    // yazıyordu): onaylı paket üretime alınacak; görevi verilmiş (masanın takibindeki) paket üretimde.
    if (p.durum === "onaylandi") return p.gorev ? "uretimde" : "alinacak";
    if (p.durum === "uretimde") return "uretimde";
    if (p.durum === "tamamlandi") return "stokta";
  }
  if (k) return k.karar === "bekliyor" ? "gundemde" : k.karar;
  if (o?.durum === "reddedildi") return "ret";
  if (o?.durum === "planaEklendi") return "planda";
  if (o?.durum === "duzeltme") return "duzeltme";
  if (o && (d.masaSorulari ?? []).some((s) => s.oneriId === o.id && !s.cevap)) return "baskasinda";
  return "yeni";
};

/*
 * Satırın kontrol listesi (kullanıcı: bu hafta ne yapıldığına dönüp bakılsın): paketi doğmuş satırda
 * Kabul → Görev postası → Üretimde → Hazır → Yayında; feature, ekonomi ve program aynı merdiven.
 * Tarih kayıttan: paketin doğuşu, postanın izi, üretime alınma hareketi (yoksa görevin zamanı), yayın.
 * Karar bekleyen, şartlı ya da Next Day'e bırakılan satırda yok (durum etiketi kalır).
 * Görev postası merdivenin basamağı değil, yan bilgi (`yan`; kullanıcı: kabul görevlendirmedir, posta
 * gitmeyince içerik planda takılı gibi görünüyordu): sıradaki adım sayılmaz.
 */
export type AdimAdi = "kabul" | "posta" | "uretim" | "hazir" | "yayin";
export interface SatirAdimi {
  ad: AdimAdi;
  tamam: boolean;
  /** YYYY-MM-DD */
  tarih?: string;
  /** Yan bilgi: merdivenin basamağı değil, sıradaki adım sayılmaz. */
  yan?: boolean;
}
export const satirAdimlari = (d: Pick<Durum, "hareketler">, s: Pick<TabloSatiri, "paket" | "kalem">): SatirAdimi[] | null => {
  const p = s.paket;
  if (!p || p.durum === "iptal" || p.durum === "taslak" || p.durum === "degerlendiriliyor") return null;
  const posta = p.takdirBildirimi ?? s.kalem?.takdirBildirimi;
  const uretimeAlindi = d.hareketler.find((h) => h.paketId === p.id && h.tip === "uretimeAlindi")?.zaman ?? p.gorevZamani;
  const calisiyor = p.durum === "uretimde" || p.durum === "tamamlandi" || !!p.gorev;
  const gun = (z?: string) => (z ? (z.length > 10 ? yerelGun(z) : z) : undefined);
  return [
    { ad: "kabul", tamam: true, tarih: gun(p.olusturma) },
    { ad: "posta", tamam: !!posta, tarih: gun(posta?.zaman), yan: true },
    { ad: "uretim", tamam: calisiyor, tarih: calisiyor ? gun(uretimeAlindi) : undefined },
    { ad: "hazir", tamam: p.durum === "tamamlandi" },
    { ad: "yayin", tamam: !!p.yayinlandi, tarih: gun(p.yayinlandi?.tarih) },
  ];
};

/*
 * Ek masraf kalem kalem (kullanıcı: ek masraflar hücresine kalem kalem yazsın): her satırda tür (çıktının
 * dilinde), açıklaması, para ve tutar; birden çok kalemde altta para birimine göre toplam.
 */
/** Satırın masraf kalemleri: paketin (onaylanınca geçen), yoksa önerinin; serbest metin yazılmışsa kalem yok. */
export const masrafKalemleri = (s: { oneri?: Oneri; paket?: Paket }): Masraf[] =>
  s.oneri?.ekMasraf ? [] : s.paket?.masraflar?.length ? s.paket.masraflar : (s.oneri?.masraflar ?? []);

/** Para birimine göre toplam (USD ile TRY toplanmaz), ilk geçen sırayla. */
export const paraToplami = (m: Masraf[]): [string, number][] => {
  const t = new Map<string, number>();
  for (const x of m) t.set(x.para, (t.get(x.para) ?? 0) + x.tutar);
  return [...t];
};

/*
 * Haftanın ek masrafı (tablonun altındaki toplam): kalemli satırlar; reddedilen ya da kaldırılan sayılmaz,
 * saha görevinin ortak masrafı bir kez (paket satırları önerininkini paylaşır).
 */
export const haftaMasrafi = (l: TabloSatiri[]) => {
  const ic = l.filter((s) => !s.sahaAlt && !s.dusuk && masrafKalemleri(s).length);
  return { adet: ic.length, toplam: paraToplami(ic.flatMap(masrafKalemleri)) };
};

/** Masrafın metni (tablo, kopya, Excel ve görev postaları): kalem kalem, birden çoksa toplamla. */
export const masrafMetni = (o?: Oneri, p?: Paket) => {
  if (o?.ekMasraf) return o.ekMasraf;
  // Paketin (onaylanınca geçen) kalemleri, yoksa önerinin kalemli masrafı.
  const m = masrafKalemleri({ oneri: o, paket: p });
  if (!m.length) return "";
  // Para ile tutar bölünmesin (dar sütunda "USD" ile "300" ayrı satıra düşüyordu): bölünmez boşluk.
  const tutar = (para: string, n: number) => `${para}\u00a0${n}`;
  // Günlük kalem hesabıyla: "إقامة: USD 100 × 4 أيام = USD 400".
  const satirlar = m.map(
    (x) =>
      `${metin(`ms_${x.tur}`, ciktiDili())}${x.aciklama?.trim() ? ` (${x.aciklama.trim()})` : ""}: ${x.gunluk && x.gun ? `${tutar(x.para, x.gunluk)} ×\u00a0${x.gun}\u00a0${ct("أيام")} = ` : ""}${tutar(x.para, x.tutar)}`,
  );
  if (m.length < 2) return satirlar.join("\n");
  return [...satirlar, `${ct("المجموع")}: ${paraToplami(m).map(([para, n]) => tutar(para, n)).join(" · ")}`].join("\n");
};

const ulkeMetni = (d: Durum, o: Oneri | undefined, k: HaftalikKalem | undefined, muhabirId?: string) => {
  if (k?.yer?.trim()) return k.yer.trim();
  // Saha görevinde ülke sorulmuyor; yerini elle yazılan mekan tutar.
  if (o?.saha?.mekan.trim()) return o.saha.mekan.trim();
  const kisi = kisiBul(d, muhabirId);
  const u = o?.ulke ?? (kisi ? sehirUlkesi(kisi.sehir, d) : undefined);
  if (!u) return "";
  const ulke = metin(ulkeAdi(u), ciktiDili());
  // Muhabir o ülkedeyse şehri de (kurumun tablosunda "العراق - بغداد").
  return kisi && sehirUlkesi(kisi.sehir, d) === u ? `${ulke} - ${sehirAr(kisi.sehir)}` : ulke;
};

/* Saha görevinin satırı, kurumun Arapçasıyla: ayrı alan, çünkü başlık hücresi elle düzeltilebiliyor ve
 * görev bilgisi o düzeltmeye karışmamalı. */
const sahaMetni = (o?: Oneri) => {
  const s = o?.saha;
  if (!s) return "";
  const km = s.uzaklikKm != null ? ` (${s.uzaklikKm} ${ct("كم")})` : "";
  const bas = `${ct("مهمة ميدانية")}: ${s.mekan.trim()}${km} · ${tabloTarihi(s.baslangic)} - ${tabloTarihi(s.bitis)}`;
  // Reddedilen paket görev postasına ve çıktıya girmez (kullanıcı: bazı paketler reddedilebilsin).
  const paketler = s.paketler.filter((p) => !p.ret).map((p, i) => `${i + 1}- ${p.sonra ? `${ct("يُحدَّد لاحقًا")}${p.aciklama?.trim() ? `: ${p.aciklama.trim()}` : ""}` : (p.strap ?? "").trim()}${paketSecimi(p) && ` (${paketSecimi(p)})`}`);
  return [bas, ...paketler].join("\n");
};

/* Paketin yalnız kendisi için seçilmiş masası ve türü, çıktının dilinde. */
const paketSecimi = (p: SahaPaketi) => [p.tur && (p.tur === "feature" ? "Feature" : metin(TUR_ADI[p.tur], ciktiDili())), p.bicim && metin(BICIM_ADI(p.bicim), ciktiDili())].filter(Boolean).join(" · ");

/* Tabloda saha görevinin yalnız başı (paketler ayrı satır): "مهمة ميدانية: mekan (km) · tarihler". */
export const sahaBasi = (o?: Oneri) => sahaMetni(o).split("\n")[0];

/*
 * Saha görevinin paketleri ayrı satırlar (kullanıcı: dört paket varsa dördü art arda görünsün; ek masraf
 * hepsine ortak): önerinin satırının hemen altında, her biri kendi strap'i, işleme fikri ve görsel
 * işlemesiyle. Muhabir, yer ve yayın yeri önerininki; teslim saha başındaki tarih aralığında. Karar,
 * durum ve hücre düzeltmesi önerinin satırında (paket öneride kalıyor, oneriler.md › Saha görevi).
 */
const sahaAltSatirlari = (d: Durum, ana: TabloSatiri): TabloSatiri[] =>
  (ana.oneri?.saha?.paketler ?? [])
    .map((p, indeks) => ({ p, indeks }))
    .filter(({ p }) => sahaPaketiDolu(p))
    .map(({ p, indeks }, i) => ({
    ...ana,
    id: `${ana.id}~${i + 1}`,
    strap: p.sonra ? `${ct("يُحدَّد لاحقًا")}${p.aciklama?.trim() ? `: ${p.aciklama.trim()}` : ""}` : (p.strap ?? "").trim(),
    isleme: (p.islemeFikri || p.gelisme || "").trim(),
    gorsel: (p.gorselIsleme ?? "").trim(),
    teslim: undefined,
    saha: "",
    sahaAdet: undefined,
    sahaAlt: { ana: ana.id, sira: i + 1, indeks, ...sahaPaketTuru(p, ana.oneri!) },
    // Kendi masası seçilmiş paketin yayın yeri ve rengi o masanın; yoksa önerininki (programı dahil).
    ...(((p.tur && p.tur !== ana.oneri!.tur) || p.programId) && paketYayinYeri(d, sahaPaketTuru(p, ana.oneri!).tur, sahaProgrami(p, ana.oneri!))),
    ...(p.ret && { sahaRet: true }),
    devir: undefined,
  }));

/* Önerilen yayın yeri: masanın Arapça adı (kolu, sorusu, önerisi), yoksa haber merkezi. */
/* Kesin program: önerinin seçilen programı, yoksa paketin konduğu program bölümü (Programlar; kullanıcı: program seçildiyse adı yazılsın). */
const kesinProgram = (o: Oneri | undefined, p: Paket | undefined) => o?.programId ?? p?.programBolumu?.programId;

const jihaMetni = (d: Durum, o: Oneri | undefined, k: HaftalikKalem | undefined, pk?: Paket) => {
  const pid = kesinProgram(o, pk);
  const program = pid ? (d.programlar ?? []).find((p) => p.id === pid) : undefined;
  if (program) return program.ad;
  // Kesin program yoksa muhabirin işaretlediği adaylar (kullanıcı: emin değilse birden çok seçer).
  const adaylar = (o?.programAdaylari ?? []).map((id) => (d.programlar ?? []).find((p) => p.id === id)?.ad).filter((x): x is string => !!x);
  if (adaylar.length) return adaylar.join(" / ");
  const tur = k?.tur ?? o?.tur ?? "haber";
  const masa = masaEtiketi(d, tur, o?.id ?? k?.oneriId);
  if (masa) return masa;
  // Feature çıktıda da "Feature" (kullanıcı: Stok'ta Feature yazarken çıktıda "تقرير منوع" yazıyordu).
  return tur === "haber" ? ct("الأخبار") : tur === "feature" ? "Feature" : metin(TUR_ADI[tur], ciktiDili());
};

const jihaKoldan = (d: Durum, o: Oneri | undefined, k: HaftalikKalem | undefined, pk?: Paket) =>
  !(kesinProgram(o, pk) || o?.programAdaylari?.length) && !masaEtiketi(d, k?.tur ?? o?.tur ?? "haber", o?.id ?? k?.oneriId);

/* Saha paketinin kendi masasının yayın yeri: önerinin programı ve masa kabulü bu pakete geçmez. */
export const paketYayinYeri = (d: Durum, tur: IcerikTuru, programId?: string): Pick<TabloSatiri, "jiha" | "renk" | "jihaTur"> => {
  const o = programId ? ({ programId, tur } as Oneri) : undefined;
  const k = { tur } as HaftalikKalem;
  return { jiha: jihaMetni(d, o, k), renk: jihaRengi(d, o, k), jihaTur: jihaKoldan(d, o, k) ? tur : undefined };
};

const jihaRengi = (d: Durum, o: Oneri | undefined, k: HaftalikKalem | undefined, pk?: Paket): TabloRengi => {
  const pid = kesinProgram(o, pk) ?? o?.programAdaylari?.[0];
  const program = pid ? (d.programlar ?? []).find((p) => p.id === pid) : undefined;
  if (program) return /صباح|sabah/i.test(program.ad) ? "mavi" : "mor";
  const tur = k?.tur ?? o?.tur ?? "haber";
  const masa = masaBirimleri(d, tur, o?.id ?? k?.oneriId);
  if (masa.includes("ekonomi")) return "sari";
  if (masa.includes("spor")) return "yesil";
  if (masa.includes("program") || tur === "program") return "mor";
  return "beyaz";
};

const satirKur = (d: Durum, o: Oneri | undefined, k: HaftalikKalem | undefined, haftaId?: string, pk?: Paket): TabloSatiri => {
  const pid = k?.aktarim?.paketId ?? o?.paketId;
  // Ayrı işlere dönüşmüş saha görevinin satırı görevin kendisi: işlerin durumu ve teslimi paket satırlarında değil, kendi yerlerinde.
  const bagli = pk ?? (pid ? d.paketler.find((x) => x.id === pid) : undefined);
  const p = pk || !bagli?.sahaNo ? bagli : undefined;
  const muhabirId = k?.muhabirler[0] ?? o?.muhabirId ?? p?.muhabirId;
  const durum = durumBul(d, o, k, p);
  return {
    id: o ? `o-${o.id}` : k ? `k-${k.id}` : `p-${p!.id}`,
    oneri: o,
    kalem: k,
    haftaId: k ? haftaId : undefined,
    paket: p,
    muhabirId,
    muhabir: [muhabirId ? kisiAr(kisiBul(d, muhabirId)) : p?.inhouse ? p.muhabirAdi || INHOUSE : p?.muhabirAdi ? p.muhabirAdi : k?.muhabirTbc ? "TBC" : (o?.kaynakAdi ?? ""), (k ? kalemYapimTbc(d, k) : p?.yapimTbc) && !(k?.muhabirTbc && !muhabirId) && "TBC"].filter(Boolean).join(" "),
    ulke: ulkeMetni(d, o, k, muhabirId),
    // Kalem doğduktan sonra kalemin metni geçerli (Weekly ile tablo ayrışmasın).
    strap: (k?.paketBasligi || o?.paketBasligi || o?.haberBasligi || k?.metin || "").trim(),
    jiha: jihaMetni(d, o, k, p),
    isleme: (o?.islemeFikri || o?.gelisme || (o ? "" : k?.metin) || "").trim(),
    gorsel: (o?.gorselIsleme ?? "").trim(),
    teslim: (p && p.durum !== "iptal" ? p.sonTarih : undefined) ?? k?.teslimGunu ?? k?.tarih ?? o?.teslimTahmini ?? o?.hedefTarih,
    masraf: masrafMetni(o, p),
    saha: sahaMetni(o),
    durum,
    dusuk: durum === "ret" || durum === "iptal",
    renk: jihaRengi(d, o, k, p),
    ...(jihaKoldan(d, o, k, p) && { jihaTur: k?.tur ?? o?.tur ?? "haber" }),
  };
};

/*
 * Haftanın satırları (kullanıcı: tarih olarak o haftalık dilime giren işler
 * girsin, yalnız onlar): teslim günü (doğmuş paketin, kalemin, önerinin
 * tahmini; yoksa günü) haftanın içindeyse satır o haftanın, öneri başka haftaya
 * gönderilmiş olsa da. Tarihi hiç olmayan satır önerinin (ya da kalemin)
 * haftasında kalır, kaybolmasın. Muhabire göre gruplu (kurumun tablosunda her
 * muhabirin satırları bir arada, aynı tonda): grup sırası muhabirin Arapça adı,
 * muhabirsiz sonda; grup içinde teslim günü.
 */
/*
 * Devreden teklifin haftası (oneriPlanlari.ts → devredenTeklif): günü (teslimi)
 * geçmiş, kararı verilmemiş teklif Stok'u kesinleşmemiş ilk planlanan haftaya
 * geçer, toplantıya girsin. Günü gelmemişken eski kural sürer (haftası
 * kesinleşmişse günlük; Next Day'in adaylarında), iki yerde görünmesin.
 */
export const teklifHaftasi = (d: Pick<Durum, "haftalik">, b: string = bugun()) => {
  const acik = (h: string) => {
    const p = d.haftalik.find((x) => x.baslangic === h);
    return !p || stokPlanDurumu(p) !== "kesinlesti";
  };
  let h = planlananHafta(b);
  // Üst sınır: kesinleşmiş hafta zinciri sonsuz olamaz, yine de döngü kapalı kalsın.
  for (let i = 0; i < 52 && !acik(h); i++) h = gunEkle(h, 7);
  return h;
};

export const tabloSatirlari = (d: Durum, hafta: string, hepsi = false): TabloSatiri[] => {
  const son = gunEkle(hafta, 6);
  const icinde = (g?: string) => !!g && g >= hafta && g <= son;
  // Önerinin kalemi hangi Weekly'de olursa olsun (teslimi başka haftaya düşebilir).
  const kalemi = new Map<string, { k: HaftalikKalem; h: HaftalikPlan }>();
  for (const h of d.haftalik) for (const k of h.kalemler) if (k.oneriId && !kalemi.has(k.oneriId)) kalemi.set(k.oneriId, { k, h });
  // Bu karar Stok'un kesinleşmesine bağlı (stokPlanDurumu; Weekly'den ayrı).
  const hp = d.haftalik.find((h) => h.baslangic === hafta);
  const kesin = !!hp && stokPlanDurumu(hp) === "kesinlesti";
  const satirlar: TabloSatiri[] = [];
  const goruldu = new Set<string>();
  for (const o of d.oneriler) {
    if (!tablodaMi(o, true)) continue;
    const bag = kalemi.get(o.id);
    // Kalemin kolu önerininkinin yerine geçer: Weekly'de kolu değişen teklif stoka girer ya da çıkar.
    // Saha görevli öneri kolu ne olursa olsun Stok'ta (kullanıcı: görevlendirme olarak gönderilen öneri doğrudan Stok'a düşsün).
    if (!hepsi && !stokKolu(bag?.k.tur ?? o.tur) && !o.saha) continue;
    // Kalemi olmayan masa ya da talimat önerisi (muhabir dışından) stokta değil. Planlamacının günsüz işi
    // (haftalik.ts → planlamaciMasaIsi) tabloda (kullanıcı): kararı ve kesinleşmesi Stok'ta.
    if (!hepsi && !bag && MASA_KOLLARI.includes(o.tur) && !muhabirOnerisi(o)) continue;
    // Haftalık planlamacı bir güne koyduysa (feature dahil) iş planda: stokta bir daha görünmez (kullanıcı).
    if (!hepsi && bag?.k.tarih) continue;
    // Haftalığı kesinleşmiş haftaya düşen, olay günü olan ve haftalığa girmemiş öneri günlüktür: Next Day'in
    // adaylarında (gelismeOneriAdaylari), stokta değil (kullanıcı: haftalığa girmeyen günlük öneri günlüğe düşmeli).
    // İşi yapılmış teklif karar beklemez, devretmez.
    if (!hepsi && !bag && oneriYapildi(d, o)) continue;
    const s = satirKur(d, o, bag?.k, bag?.h.id);
    if (bag) goruldu.add(bag.k.id);
    // Devreden teklif günü geçmiş ya da kesinleşmiş haftasından açık haftaya geçer (devir).
    // Günsüz (yalnız haftası olan) teklifin günü haftasının son günü.
    const gunu = s.teslim ?? (!o.hedefTarih && o.hafta ? gunEkle(o.hafta, 6) : undefined);
    if (!bag && gunu && gunu < bugun() && devredenTeklif(o)) {
      if (teklifHaftasi(d) === hafta) satirlar.push({ ...s, devir: haftaBasi(gunu) });
      continue;
    }
    if (!hepsi && !bag && o.hedefTarih && kesin) continue;
    // Hazırlanan haftalıktan önceye düşen iş Next Day'in (gunlugeDuserMi; kullanıcı).
    if (!hepsi && !bag && gunlugeDuserMi(o)) continue;
    if (s.teslim ? icinde(s.teslim) : oneriHaftada(o, { baslangic: hafta }) || bag?.h.baslangic === hafta) satirlar.push(s);
  }
  // Öneriden gelmeyen (Planlama'nın elle eklediği) kalem kendi satırı.
  for (const h of d.haftalik)
    for (const k of h.kalemler) {
      if (goruldu.has(k.id) || (k.oneriId && d.oneriler.some((o) => o.id === k.oneriId))) continue;
      if (!hepsi && (!stokKolu(k.tur) || !!k.tarih)) continue;
      const s = satirKur(d, undefined, k, h.id);
      if (s.teslim ? icinde(s.teslim) : h.baslangic === hafta) satirlar.push(s);
    }
  return satirlar
    .sort(
      (a, b) =>
        Number(!a.muhabir) - Number(!b.muhabir) ||
        a.muhabir.localeCompare(b.muhabir, "ar") ||
        (a.teslim ?? "9").localeCompare(b.teslim ?? "9") ||
        a.strap.localeCompare(b.strap, "ar"),
    )
    .flatMap((x) => {
      const alt = sahaAltSatirlari(d, x);
      return alt.length ? [{ ...x, saha: sahaBasi(x.oneri), sahaAdet: alt.length }, ...alt] : [x];
    });
};

/** Grubun ilk satırı mı: ayraç çizgisi ve telefonda grubun başlığı orada (ad tabloda her satırda). */
export const grupBasiMi = (satirlar: TabloSatiri[], i: number) =>
  i === 0 || (satirlar[i].muhabirId ?? satirlar[i].muhabir) !== (satirlar[i - 1].muhabirId ?? satirlar[i - 1].muhabir);

/*
 * Kesinleşmiş haftalıkta o haftalığın kalemi olmayan satır sonradan gelmiştir (kullanıcı: plan bittikten
 * sonra gelen öneri teslim günü tuttuğu için tabloya düşüyordu): tabloda ayrı bölümde, çıktıda yok.
 */
export const sonradanMi = (s: TabloSatiri, plan?: Pick<HaftalikPlan, "id" | "durum" | "stokDurum">) =>
  // Kesinleşmeden sonra bu haftaya açılan kalem de sonradandır (HaftalikKalem.sonradan): karar alınca çıktıya karışmasın.
  !!plan && stokPlanDurumu(plan) === "kesinlesti" && (s.haftaId !== plan.id || !!s.kalem?.sonradan);

/*
 * Görevlendirilmiş işin takip edildiği yer (kullanıcı: görevlendirilmesi yapılmış içerik Teklifler'in tablosunda
 * görünmesin, zaten Üretim'den takip ediliyor; tabloda yalnız yeni teklifler). İş tablodan ancak başka bir yerde
 * göründüğü kesinse çıkar: null dönen satır (şartlı kabul, "Next Day'de karar", karşılığı olmayan paket) tabloda
 * kalır, hiçbir yerde görünmeyen iş kalmasın. Önerinin yeniden verilen paketi varsa iptal edilen eskisine bakılmaz.
 */
export const GOREVLI_YERLERI = ["uretim", "stokta", "programlar", "nextday", "arsiv"] as const;
export type GorevliYeri = (typeof GOREVLI_YERLERI)[number];
export const gorevliYeri = (d: Durum, s: TabloSatiri): GorevliYeri | null => {
  const o = s.oneri;
  const canli = (x: Paket) => x.durum !== "iptal";
  if (sahaIsleri(d, o?.id).some(canli) && sahaKararsizi(o)) return null;
  const p =
    s.paket && canli(s.paket)
      ? s.paket
      : d.paketler.find((x) => canli(x) && ((!!o && x.oneriId === o.id) || (!!s.kalem && x.haftalikKalemId === s.kalem.id)));
  if (!p) return !s.kalem && !s.paket && o?.durum === "planaEklendi" && oneriPlanKaydi(d, o) ? "nextday" : null;
  const planda = !!p.planId && d.planlar.some((x) => x.id === p.planId);
  // Kararı verilmemiş paket görevlendirme değil; Next Day planındaysa kararı orada.
  if (p.durum === "taslak" || p.durum === "degerlendiriliyor") return planda ? "nextday" : null;
  if (uretimAlani(p)) return "uretim";
  if (stoktaMi(p)) return "stokta";
  if (stokArsivAlani(p)) return "arsiv";
  if (paketinMasasi(p)) return "programlar";
  return planda ? "nextday" : null;
};

/*
 * Tablonun bölümleri tek kuraldan (ekran, sayı ve çıktı ayrışmasın). Görevli satır listelenmez, yalnız sayılır;
 * saha görevinin paket satırları önerisiyle birlikte gider.
 */
export const tabloBolumleri = (d: Durum, satirlar: TabloSatiri[], plan?: Pick<HaftalikPlan, "id" | "durum" | "stokDurum">) => {
  const gorevli: { s: TabloSatiri; yer: GorevliYeri }[] = [];
  const gorevliAnalar = new Set<string>();
  for (const s of satirlar) {
    const yer = s.sahaAlt ? null : gorevliYeri(d, s);
    if (yer) {
      gorevli.push({ s, yer });
      gorevliAnalar.add(s.id);
    }
  }
  const kalan = satirlar.filter((s) => !gorevliAnalar.has(s.sahaAlt?.ana ?? s.id));
  return {
    aktif: kalan.filter((s) => !s.dusuk && !sonradanMi(s, plan)),
    sonradan: kalan.filter((s) => !s.dusuk && sonradanMi(s, plan)),
    kaldirilan: kalan.filter((s) => s.dusuk),
    gorevli,
    // Kesinleşmiş haftanın çıktısı toplantının sonucu: kabul edilip paketi doğan satırlar onda durur, yoksa boş çıkardı.
    cikti: ciktiSatirlari(!!plan && stokPlanDurumu(plan) === "kesinlesti" ? satirlar : kalan, plan),
  };
};

/** Çıktıya giren satırlar: kaldırılan, reddedilen ve kesinleşmeden sonra gelen girmez. */
const ciktiSatirlari = (satirlar: TabloSatiri[], plan?: Pick<HaftalikPlan, "id" | "durum" | "stokDurum">) => {
  // Reddedilen saha paketi de girmez; önerinin ortak masraf hücresi kalan paketlerle yayılır.
  const l = satirlar.filter((s) => !s.dusuk && !s.sahaRet && !sonradanMi(s, plan));
  return l.map((s) => (s.sahaAdet ? { ...s, sahaAdet: l.filter((x) => x.sahaAlt?.ana === s.id).length } : s));
};

/* Kurumun tablosunun sütunları, sağdan sola sırasıyla; başlıklar kurumun Arapçası, gösterilirken çıktının dilinde (cikti.ts → ct). */
export const TABLO_SUTUNLARI = [
  ["n", "ن"],
  ["muhabir", "اسم المراسل"],
  ["ulke", "الدولة"],
  ["strap", "عنوان التقرير"],
  ["jiha", "جهة العرض المقترحة"],
  ["isleme", "زاوية المعالجة ومحاور التقرير"],
  ["gorsel", "المعادل البصري أو الخطة التصويرية"],
  ["teslim", "مدة التسليم المتوقعة"],
  ["masraf", "تكاليف إضافية"],
] as const;
export type TabloSutunu = (typeof TABLO_SUTUNLARI)[number][0];

export { aylar } from "./cikti";

/* Bandın başlığı, kurumunki gibi: "مقترحات تقارير 28 نوفمبر - 04 ديسمبر 2026". */
export const tabloBasligi = (hafta: string, son: string) => {
  const [y1, a1, g1] = hafta.split("-");
  const [y2, a2, g2] = son.split("-");
  const bas = a1 === a2 ? g1 : `${g1} ${aylar()[+a1 - 1]}${y1 !== y2 ? ` ${y1}` : ""}`;
  return ct("مقترحات تقارير {aralik}").replace("{aralik}", `${bas} - ${g2} ${aylar()[+a2 - 1]} ${y2}`);
};

/** Hücrenin çıktıdaki metni (sıra no dışarıdan). */
export const hucreMetni = (s: TabloSatiri, c: TabloSutunu, n: number): string =>
  c === "n"
    ? String(n)
    : c === "teslim"
      ? tabloTarihi(s.teslim)
      : c === "strap" && s.saha
        ? `${s.strap}\n${s.saha}`
        : // Saha paketinin ek masrafı önerininkiyle ortak: birleşik hücre (kopya, baskı) ya da yalnız ilk satırda (Excel, metin).
          c === "masraf" && s.sahaAlt
          ? ""
          : s[c];

/** Ek masraf hücresinin kaç satır kapladığı: saha önerisinde kendisi ve paketleri; paket satırında hücre yok (0). */
export const masrafYayilimi = (s: TabloSatiri) => (s.sahaAlt ? 0 : 1 + (s.sahaAdet ?? 0));

/* Kalemin tablodaki satırı (görevlendirme postası, takdir.ts): öneriden geldiyse önerisiyle. */
export const kalemSatiri = (d: Durum, k: HaftalikKalem, haftaId?: string): TabloSatiri =>
  satirKur(d, k.oneriId ? d.oneriler.find((o) => o.id === k.oneriId) : undefined, k, haftaId);

/* Masanın görev paketinin satırı (takdir.ts → masaGorevEpostasi): önerisi ve paketin kendisiyle. */
export const paketSatiri = (d: Durum, p: Paket): TabloSatiri => satirKur(d, p.oneriId ? d.oneriler.find((o) => o.id === p.oneriId) : undefined, undefined, undefined, p);

/* Kopya, baskı ve posta için satırın açık tonu (xlsx.ts → TONLAR ile aynı). */
export const TON_RENGI: Record<TabloRengi, string> = { beyaz: "#ffffff", mor: "#ece2f7", mavi: "#e1ecfb", sari: "#fdf2c8", yesil: "#e2f1df" };

/*
 * Görevlendirme postasındaki tablo (kullanıcı: kurumun stok postası; satır, sıra numarası ve başlık
 * satırı olmadan, tablodaki renginde, sağdan sola). Metin karşılığı düz metinli posta için.
 */
export const POSTA_SUTUNLARI = TABLO_SUTUNLARI.filter(([c]) => c !== "n");
/* Masrafı olmayan satırda kurumun postası "لاتوجد" yazıyor. */
export const postaSatiri = (s: TabloSatiri): TabloSatiri => (s.masraf.trim() ? s : { ...s, masraf: ct("لاتوجد") });
export const postaTablosu = (satir: TabloSatiri): { html: string; metin: string } => {
  const s = postaSatiri(satir);
  const kacis = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const hucre = `border:1px solid #000;padding:4px 6px;vertical-align:middle;text-align:${ciktiYani()};white-space:pre-wrap;font-family:Arial,sans-serif;font-size:11pt;background:${TON_RENGI[s.renk]};`;
  const html = `<table dir="${ciktiYonu()}" style="border-collapse:collapse;direction:${ciktiYonu()};"><tr>${POSTA_SUTUNLARI.map(([c]) => `<td style="${hucre}${c === "teslim" ? "text-align:center;" : ""}">${kacis(hucreMetni(s, c, 1))}</td>`).join("")}</tr></table>`;
  const metin = POSTA_SUTUNLARI.map(([c, ad]) => [ct(ad), hucreMetni(s, c, 1)] as const)
    .filter(([, x]) => x.trim())
    .map(([ad, x]) => `${ad}: ${x}`)
    .join("\n");
  return { html, metin };
};
