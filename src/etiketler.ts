import type { StokDurumu } from "./akis";
import { ciktiDili } from "./ornekDili";
import { ct, virgul } from "./cikti";
import type { OneriEtiketi } from "./oneriPlanlari";
import { dilSimdi, metin, yaz, type Anahtar, type Dil, type Yazi } from "./dil";
import { SEHIRLER, anlik, type Durum, type Kisi as KisiT, type SehirTanimi, type YerlesikSehir } from "./veri";
import type {
  Bicim,
  IsDurumu,
  TemelGorev,
  Birim,
  Bolge,
  FaaliyetDurum,
  FaaliyetTuru,
  HatirlatmaSuresi,
  Oncelik,
  Potansiyel,
  TekrarSikligi,
  CalismaBicimi,
  EkipGorevi,
  Gorev,
  GorevlendirmeDurum,
  HaftaDurum,
  HareketTuru,
  IcerikTuru,
  Kanal,
  Karar,
  RetNedeni,
  KaynakTuru,
  KisiDurum,
  OneriDurum,
  PaketDurum,
  PlanDurum,
  Sehir,
  Ulke,
  PlanAdi,
  OneriBicimi,
  TakipTuru,
} from "./veri";

/*
 * Kayıtlardaki sabit değerlerin ekrandaki adları. Ekranlar değeri değil
 * buradaki anahtarı çeviriyor; böylece "değerlendiriliyor" her yerde aynı
 * sözcükle ve seçili dilde görünüyor.
 */

export const BIRIM_ADI: Record<Birim, Anahtar> = {
  planlama: "biPlanlama",
  newsdesk: "biNewsdesk",
  newsgathering: "biNewsgathering",
  program: "biProgram",
  ekonomi: "biEkonomi",
  spor: "biSpor",
  muhasebe: "biMuhasebe",
  output: "biOutput",
  scriptEditor: "biScriptEditor",
  media: "biMedia",
  muhabir: "biMuhabir",
  yonetim: "biYonetim",
  grafik: "biGrafik",
};

export const GOREV_ADI: Record<Gorev, Anahtar> = {
  muhabir: "goMuhabir",
  editor: "goEditor",
  tercuman: "goTercuman",
  newsdesk: "goNewsdesk",
  programEditoru: "goProgramEditoru",
  sunucu: "goSunucu",
  planlamaci: "goPlanlamaci",
  dilDenetmeni: "goDilDenetmeni",
  mediaManager: "goMediaManager",
  koordinator: "goKoordinator",
  yonetici: "goYonetici",
  inputMuduru: "goInputMuduru",
  programMuduru: "goProgramMuduru",
  stokTakip: "goStokTakip",
  muhasebeci: "goMuhasebeci",
  grafikMuduru: "goGrafikMuduru",
  grafiker: "goGrafiker",
};

export const EKIP_GOREV_ADI: Record<EkipGorevi, Anahtar> = {
  yapimciSef: "egYapimciSef",
  bultenYapimcisi: "egBultenYapimcisi",
  sunucu: "egSunucu",
  muhabirMasasi: "egMuhabirMasasi",
  roportajYapimcisi: "egRoportajYapimcisi",
  tercuman: "egTercuman",
  editor: "egEditor",
  diger: "egDiger",
};


export const TUR_ADI: Record<IcerikTuru, Anahtar> = {
  haber: "turHaber",
  feature: "turFeature",
  ekonomi: "turEkonomi",
  program: "turProgram",
  spor: "turSpor",
  ozel: "turOzel",
};

/** Muhabirin takibinin türü (takipler sayfası ve öneri formundaki "Takip"). */
export const TAKIP_TUR_ADI: Record<TakipTuru, Anahtar> = { olay: "mt_olay", toplanti: "mt_toplanti", etkinlik: "mt_etkinlik", diger: "mt_diger" };

export const BICIM_ADI = (b: OneriBicimi): Anahtar => `bc_${b}`;
export const BICIM_ACIKLAMA = (b: OneriBicimi): Anahtar => `bcA_${b}`;

export const CALISMA_ADI: Record<CalismaBicimi, Anahtar> = {
  kadrolu: "kadrolu",
  retainer: "retainer",
  serbest: "serbest",
};

export const PAKET_DURUM_ADI: Record<PaketDurum, Anahtar> = {
  taslak: "pdTaslak",
  degerlendiriliyor: "pdDegerlendiriliyor",
  onaylandi: "pdOnaylandi",
  uretimde: "pdUretimde",
  tamamlandi: "pdTamamlandi",
  iptal: "pdIptal",
};

export const ONERI_DURUM_ADI: Record<OneriDurum, Anahtar> = {
  teklif: "odTeklif",
  yeni: "odYeni",
  degerlendiriliyor: "odDegerlendiriliyor",
  duzeltme: "odDuzeltme",
  planaEklendi: "odPlanaEklendi",
  reddedildi: "odReddedildi",
  sonra: "odSonra",
  geriCekildi: "odGeriCekildi",
  takip: "odTakip",
};

export const ONERI_DURUM_TONU: Record<OneriDurum, string> = {
  teklif: "uyari",
  yeni: "vurgu",
  degerlendiriliyor: "uyari",
  duzeltme: "uyari",
  planaEklendi: "iyi",
  reddedildi: "kotu",
  sonra: "",
  geriCekildi: "",
  takip: "vurgu",
};

export const PLAN_DURUM_ADI: Record<PlanDurum, Anahtar> = {
  taslak: "plTaslak",
  toplantida: "plToplantida",
  onayli: "plOnayli",
  devralindi: "plDevralindi",
};

export const PLAN_DURUM_TONU: Record<PlanDurum, string> = {
  taslak: "",
  toplantida: "uyari",
  onayli: "vurgu",
  devralindi: "iyi",
};

export const HAFTA_DURUM_ADI: Record<HaftaDurum, Anahtar> = {
  hazirlik: "hdHazirlik",
  toplantida: "hdToplantida",
  kesinlesti: "hdKesinlesti",
};

export const HAFTA_DURUM_TONU: Record<HaftaDurum, string> = {
  hazirlik: "",
  toplantida: "uyari",
  kesinlesti: "iyi",
};

export const RET_NEDENI_ADI: Record<RetNedeni, Anahtar> = {
  haberDegeri: "rnHaberDegeri",
  tekrar: "rnTekrar",
  zamanlama: "rnZamanlama",
  dogrulama: "rnDogrulama",
  gorsel: "rnGorsel",
  erisim: "rnErisim",
  masraf: "rnMasraf",
  kapasite: "rnKapasite",
  ajans: "rnAjans",
  kapsam: "rnKapsam",
  diger: "rnDiger",
};

export const KARAR_ADI: Record<Karar, Anahtar> = {
  bekliyor: "krBekliyor",
  kabul: "krKabul",
  sartli: "krSartli",
  bilgi: "krBilgi",
  ret: "krRet",
  nextday: "krNextday",
};

export const KARAR_TONU: Record<Karar, string> = {
  bekliyor: "",
  kabul: "iyi",
  sartli: "uyari",
  bilgi: "vurgu",
  ret: "kotu",
  nextday: "uyari",
};

/*
 * Haftalık çıktının biçim satırındaki kısaltmalar (PKG + LIVE, W&T):
 * kurumun belgesindeki gibi Latin ve her dilde aynı; ekrandaki uzun ad
 * BICIM_ADI'nda.
 */
export const BICIM_KODU: Record<Bicim, string> = {
  pkg: "PKG",
  canli: "LIVE",
  voxpop: "Vox Pop",
  walktalk: "W&T",
  feature: "Feature",
  derinlemesine: "In-depth",
  ozelRoportaj: "Interview",
  hikayem: "My Story",
  videowall: "VideoWall",
  rushes: "Rushes",
  ulaySot: "Ulay + SOT",
  gfx: "GFX",
  longPkg: "Long PKG",
  ulay: "Ulay",
  sot: "SOT",
  overlay: "Overlay",
  standup: "Standup",
};

export const STOK_DURUM_ADI: Record<StokDurumu, Anahtar> = {
  bekliyor: "sdBekliyor",
  uretimde: "sdUretimde",
  stokta: "sdStokta",
  yayinlandi: "sdYayinlandi",
};

export const STOK_DURUM_TONU: Record<StokDurumu, string> = {
  bekliyor: "uyari",
  uretimde: "vurgu",
  stokta: "iyi",
  yayinlandi: "",
};

export const KANAL_ADI: Record<Kanal, Anahtar> = {
  sistem: "knSistem",
  eposta: "knEposta",
  telefon: "knTelefon",
  mesaj: "knMesaj",
  yuzYuze: "knYuzYuze",
  whatsapp: "knWhatsApp",
};

export const KAYNAK_ADI: Record<KaynakTuru, Anahtar> = {
  muhabir: "kyMuhabir",
  ajans: "kyAjans",
  resmi: "kyResmi",
  medya: "kyMedya",
  kurum: "kyKurum",
  diger: "kyDiger",
};

export const HAREKET_TURU_ADI: Record<HareketTuru, Anahtar> = {
  gorevlendirme: "htGorevlendirme",
  seyahat: "htSeyahat",
  izin: "htIzin",
  diger: "htDiger",
};

/** Belgede ve çıktıda hareketin türü: "diğer" seçildiyse altına yazılan
 *  açıklama türün yerine geçer (kullanıcı; "أخرى" okura bir şey söylemiyor),
 *  açıklama boşsa türün Arapça adı. */
export function hareketTuruBelge(g: { tur: HareketTuru; aciklama?: string }): string {
  const a = g.tur === "diger" ? (g.aciklama ?? "").trim() : "";
  return a || metin(HAREKET_TURU_ADI[g.tur], ciktiDili());
}

export const GOREVLENDIRME_DURUM_ADI: Record<GorevlendirmeDurum, Anahtar> = {
  talep: "gdTalep",
  onayli: "gdOnayli",
  suruyor: "gdSuruyor",
  bitti: "gdBitti",
};

export const KISI_DURUM_ADI: Record<KisiDurum, Anahtar> = {
  gorevde: "kdGorevde",
  sahada: "kdSahada",
  yolda: "kdYolda",
  izinli: "kdIzinli",
};

/*
 * Şehir yerleşik listede (adı dil tablosunda) ya da kayıtta (`Durum.sehirler`).
 * Ad ve ülke buradan sorulur; `SEHIRLER[...]`a doğrudan bakılırsa eklenen
 * şehrin ülkesi boş kalır.
 */
export const yerlesikSehirMi = (s: string): s is YerlesikSehir => Object.prototype.hasOwnProperty.call(SEHIRLER, s);
export const sehirTanimi = (s: Sehir, d: Durum | null = anlik()): SehirTanimi | undefined => d?.sehirler?.find((x) => x.id === s);
export const sehirAdi = (s: Sehir, d: Dil = dilSimdi(), v: Durum | null = anlik()): string => {
  if (yerlesikSehirMi(s)) return metin(`s_${s}`, d);
  const t = sehirTanimi(s, v);
  return t ? t.ad[d]?.trim() || t.ad.ar : s;
};
/** Şehrin ülkesi, tanınmıyorsa yok: kuruma giden metinde (görev postasının konusu) yanlış ülke yazmaktansa hiç yazılmaz. */
export const bilinenSehirUlkesi = (s: Sehir, v: Durum | null = anlik()): Ulke | undefined => (yerlesikSehirMi(s) ? SEHIRLER[s] : sehirTanimi(s, v)?.ulke);
export const sehirUlkesi = (s: Sehir, v: Durum | null = anlik()): Ulke => bilinenSehirUlkesi(s, v) ?? "turkiye";
/** Seçimlerdeki şehirler: yerleşikler, sonra eklenenler. */
export const sehirListesi = (v: Durum | null = anlik()): Sehir[] => [...(Object.keys(SEHIRLER) as Sehir[]), ...(v?.sehirler ?? []).map((x) => x.id)];

/* Planlama takvimi */
export const faaliyetTuruAdi = (t: FaaliyetTuru): Anahtar => `ft_${t}`;
export const oncelikAdi = (o: Oncelik): Anahtar => `on_${o}`;
export const potansiyelAdi = (p: Potansiyel): Anahtar => `pt_${p}`;
export const faaliyetDurumAdi = (d: FaaliyetDurum): Anahtar => `fd_${d}`;
export const bolgeAdi = (b: Bolge): Anahtar => `bl_${b}`;
export const hatirlatmaAdi = (h: HatirlatmaSuresi): Anahtar => `ht_${h}`;
export const tekrarAdi = (t: TekrarSikligi): Anahtar => `tk_${t}`;
export const ulkeAdi = (u: Ulke): Anahtar => `u_${u}`;

/*
 * Planın içerik satırı ("ŞEHİR / BAŞLIK / MUHABİR") kurumun çıktısındaki
 * gibi baştan sona Arapça; şehir ve kişi adı da (demoda çıktının dilinde, ornekDili.ts → ciktiDili). Satır sağdan sola tek
 * parça akıyor; araya arayüz dilinde bir ad girse sıra okuyana ters
 * görünürdü. Çıktı ve düzenleme ekranı satırı buradan kuruyor.
 */
export const sehirAr = (s?: Sehir) => (s ? sehirAdi(s, ciktiDili()) : "");
/* Paketin "YER /"u: elle yazılan yer varsa o, yoksa şehrin Arapçası. */
/* In-house paketin yeri şehir değil "INHOUSE" (kullanıcı); gelişmenin INHOUSE etiketiyle aynı yazım. */
export const INHOUSE = "INHOUSE";
export const paketYeri = (p: { sehir: Sehir; yer?: string; inhouse?: boolean }) => (p.inhouse ? INHOUSE : p.yer || sehirAr(p.sehir));
export const kisiAr = (k?: { ad: Yazi }) => (k ? yaz(k.ad, ciktiDili()) : "");
/* Arapça adın parçaları: "عبد المنعم", "أبو بكر" gibi bileşik ad tek parça sayılıyor, yoksa "عبد" tek başına yazılırdı. */
const BILESIK = new Set(["عبد", "أبو", "ابو", "أبي", "بن", "ابن", "بنت"]);
export const adParcalari = (tam: string) => {
  const s = tam.trim().split(/\s+/).filter(Boolean);
  const p: string[] = [];
  for (let i = 0; i < s.length; i++) {
    if (BILESIK.has(s[i]) && i + 1 < s.length) p.push(`${s[i]} ${s[++i]}`);
    else p.push(s[i]);
  }
  return p;
};
export const planAdiYaz = (tam: string, secim?: PlanAdi) => {
  const p = adParcalari(tam);
  if (!secim || p.length < 2) return tam;
  return secim === "ad" ? p[0] : p[p.length - 1];
};
/** Planın ekip satırındaki ad: kurum yazı uzamasın diye adı ya da soyadı yazıyor (Kisi.planAdi). */
export const ekipAdi = (k?: { ad: Yazi; planAdi?: PlanAdi }) => (k ? planAdiYaz(yaz(k.ad, ciktiDili()), k.planAdi) : "");
export const satir = (...parcalar: (string | undefined)[]) => parcalar.filter(Boolean).join(" / ");

/* Planlama görevleri: temel görevin adı menüdeki planın adı; işin durumu. */
export const TEMEL_GOREV_ADI: Record<TemelGorev, Anahtar> = { nextday: "mNextday", haftalik: "mHaftalik", aylik: "mAylik", ozel: "mOzel" };
/** Önerinin düştüğü plan etiketi (oneriPlanlari.ts); planların menü adlarıyla. */
export const ONERI_ETIKET_ADI: Record<OneriEtiketi, Anahtar> = { nextday: "mNextday", haftalik: "mHaftalik" };
export const IS_DURUM_ADI: Record<IsDurumu, Anahtar> = { yapilacak: "gvYapilacak", suruyor: "gvSuruyor", bitti: "gvBitti" };

/* Muhabir henüz belli değil: kurumun planında adın yerine "TBC" (to be confirmed); her dilde aynı. */
export const TBC = "TBC";
/** Planın muhabir yeri: adlar; yoksa TBC işaretliyse TBC, değilse "atanmadı". */
/** Paketin muhabirinin adı: kişi kaydı, yoksa elle yazılan ad. */
export const paketMuhabirAdi = (p: { muhabirId?: string; muhabirAdi?: string }, kisiAdi: (id: string) => string) =>
  p.muhabirId ? kisiAdi(p.muhabirId) : (p.muhabirAdi ?? "");
export const muhabirYeri = (adlar: string[], tbc?: boolean) => adlar.filter(Boolean).join(virgul()) || (tbc ? TBC : metin("atanmadi", ciktiDili()));
type MuhabirliPaket = { muhabirId?: string; muhabirAdi?: string; muhabirTbc?: boolean; inhouse?: boolean; yapimTbc?: boolean };
/*
 * Paket satırının muhabir yeri: in-house pakette hazırlayanın adı, ad yoksa boş (satır "INHOUSE / başlık";
 * "atanmadı" ya da TBC yazmaz, muhabiri olmaması eksik değil). Öbür pakette muhabirYeri. `tbc`: paketin yapılması
 * kesin değil, adın yanında kalın TBC (kullanıcı); muhabir de belli değilse tek TBC. `ince`: ad yerindeki TBC yalnız
 * muhabirin belli olmadığını söyler, kalın yazılmaz.
 */
export const muhabirParcasi = (p: MuhabirliPaket, kisiAdi: (id: string) => string, muhabirTbc = !!p.muhabirTbc): { ad: string; ince: boolean; tbc: boolean } => {
  const ad = paketMuhabirAdi(p, kisiAdi);
  const tbc = !!p.yapimTbc;
  if (ad || p.inhouse || tbc) return { ad, ince: false, tbc };
  return { ad: muhabirYeri([], muhabirTbc), ince: muhabirTbc, tbc };
};
export const parcaMetni = (x: { ad: string; tbc: boolean }) => [x.ad, x.tbc && TBC].filter(Boolean).join(" ");
export const paketMuhabirYeri = (p: MuhabirliPaket, kisiAdi: (id: string) => string, tbc?: boolean) => parcaMetni(muhabirParcasi(p, kisiAdi, tbc));
/* Muhabiri olmayan paket TBC sayılır; in-house sayılmaz (Newsdesk ve paket işlemlerinde "muhabir ata" uyarısı). */
export const paketTbcMi = (p: { muhabirId?: string; muhabirAdi?: string; muhabirTbc?: boolean; inhouse?: boolean }) => !p.inhouse && (!!p.muhabirTbc || (!p.muhabirId && !p.muhabirAdi));

/* Gelişmenin altındaki muhabir satırının unvanı, çıktıdaki gibi Arapça: kadınsa المراسلة, birden çoksa çoğul. */
export const muhabirUnvani = (kisiler: (KisiT | undefined)[]) => {
  const kadinlar = kisiler.every((k) => k?.kadin);
  if (kisiler.length > 1) return ct(kadinlar ? "المراسلات" : "المراسلون");
  return ct(kadinlar ? "المراسلة" : "المراسل");
};

/* Haber türü PKG değilse planda haberin sonuna kodu yazılıyor (kurumun çıktısı: "… / ad VideoWall"); PKG zaten bölümün adı. */
export const bicimEki = (b?: string) => (b && b !== "pkg" && b in BICIM_KODU ? BICIM_KODU[b as Bicim] : "");

/* Paketsiz plana giren önerinin türü gelişmenin sonunda; paketi varsa tür paketin satırında, iki kez yazılmasın. */
export const gelismeBicimEki = (d: Durum, g: { oneriId?: string }) => {
  const o = g.oneriId ? d.oneriler.find((x) => x.id === g.oneriId) : undefined;
  if (!o || (o.paketId && d.paketler.some((p) => p.id === o.paketId && p.durum !== "iptal"))) return "";
  return bicimEki(o.bicim);
};

/* Pakete eklenen notlar planda satırın sonunda parantez içinde: plan metni paketin son halini de söylesin. */
// Şartlı kabulün koşulu planda ve çıktıda yok (kullanıcı: toplantı notu planın çıktısında asla görünmesin, şart
// muhabire görünmesin); Planlama onu paketin sayfasında ve "Şartlı kabul bekleyenler"de görür.
export const paketNotEki = (p: { notlar?: { metin: string }[] }) => {
  const n = (p.notlar ?? []).map((x) => x.metin.trim()).filter(Boolean);
  return n.length ? ` (${n.join(" - ")})` : "";
};

/** Kararı verilmemiş (taslak, değerlendirmede) paket planda öneri sayılır. */
export const pkgOnerisiMi = (p: { durum: string }) => p.durum === "taslak" || p.durum === "degerlendiriliyor";

/** Plan metninde paketler iki alt başlıkta: kabul edilenler "PKG", karar bekleyenler "PKG PROPOSAL"; boş grup yazılmaz. */
export function pkgGruplari<T extends { durum: string }>(l: T[]): [string, T[]][] {
  const gruplar: [string, T[]][] = [
    ["PKG", l.filter((p) => !pkgOnerisiMi(p))],
    ["PKG PROPOSAL", l.filter(pkgOnerisiMi)],
  ];
  return gruplar.filter(([, g]) => g.length > 0);
}
