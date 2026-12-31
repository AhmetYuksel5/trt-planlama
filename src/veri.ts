import { HAFTA_MASALARI, masaDosyaId, masaDosyalariniIsle, masaDosyasi } from "./masaDosyasi";
import type { MetinVurgusu } from "./metinVurgu";
import type { TakvimAdayi } from "./takvimBotu";
import { asamaIziIsle } from "./asamaIzi";
import type { UretimSablonu, UretimYolu } from "./uretim";
import { useSyncExternalStore } from "react";
import type { Dil, Yazi } from "./dil";
import { izlemede } from "./izleme";
import { GERCEK, sunucuyaEsitMi } from "./kip";
import { arapcaKur, ornekDili } from "./ornekDili";
import { dilDinle } from "./dil";
import { bugun, gunEkle } from "./tarih";
import type { Yapi } from "./yapi";

/**
 * Veri katmanı: kayıt tipleri, depo, yükle/kaydet.
 *
 * Kayıtlar "İlk taslak promptu"nun 7. maddesindeki gibi mantıksal olarak
 * ayrı: başlık havuzu, günlük plan, gelişme, öneri, personel,
 * görevlendirme, paket önerisi (stok haberi dahil), canlı yayın. Aynı merkezi
 * başlık farklı günlerin planlarında kullanılır; o günün gelişmeleri ve
 * atamaları o planın kendi kayıtlarıdır, başlık havuzu kirlenmez.
 *
 * Kayıt içeriği (başlık, gelişme, açıklama, script) düz metin ve Arapça:
 * kanal Arapça yayın yapıyor, planlama hep Arapça yazılıyor. Arayüz dili
 * yalnız menüyü ve etiketleri değiştiriyor, içeriği değil. Latin harfli
 * özel isim içerikte serbest; dil denetimi yok. Tek istisna kişi adı:
 * rehberdeki kimlik, arayüz dilinin yazımıyla (Latin ya da Arapça) okunuyor.
 *
 * Demo kipinde her şey tarayıcıda (localStorage) duruyor ve örnek veriyle
 * açılıyor. Gerçek kipte (kip.ts) kayıt Firestore'da; yalnız bu dosyanın
 * yükle/kaydet kısmı farklı (depo/firebase.ts), ekranlar `useVeri` ve
 * `eylemler.ts`'i aynı biçimde çağırıyor.
 */

/* --- Birimler ve kişiler --- */

/*
 * Ekonomi ayrı birim: haftalık planda ekonomi kolunun stok önerilerine
 * toplantıdan önce bakıyor (ön inceleme). Üretim akışında masası yok;
 * ekonomi paketini Planlama'nın feature/stok ekibi yürütüyor (akis.ts).
 */
export const BIRIMLER = ["planlama", "newsdesk", "newsgathering", "program", "ekonomi", "spor", "output", "scriptEditor", "media", "muhabir", "yonetim", "muhasebe", "grafik"] as const;
export type Birim = (typeof BIRIMLER)[number];
/** Yerleşik birim ya da yöneticinin açtığı birim (yapi.ts). */
export type BirimId = Birim | (string & {});

export type Rol = "yonetici" | "personel";

/* Çalışma ekibi bölümündeki görev ayrımı promptun 4.3 maddesinden; kalanlar birimlerin kendi unvanları. */
export const GOREVLER = [
  "muhabir",
  "editor",
  "tercuman",
  "newsdesk",
  "programEditoru",
  "sunucu",
  "planlamaci",
  "dilDenetmeni",
  "mediaManager",
  "koordinator",
  "yonetici",
  /* Yönetim birimindeki müdürler; sorumlu oldukları birimler yetki.ts → MUDURLUKLER. */
  "inputMuduru",
  "programMuduru",
  /* Planlama'nın feature/stok ekibi: zamana bağlı olmayan paketin üretimini yürütüyor. */
  "stokTakip",
  /* News Gathering'in alt birimi Muhasebe: muhabir anlaşmaları ve aylık döküm. */
  "muhasebeci",
  /* Grafik müdürlüğü (kademe) ve altındaki grafik ekibi: paketin gfx'ini hazırlıyor. */
  "grafikMuduru",
  "grafiker",
] as const;
export type Gorev = (typeof GOREVLER)[number];
/** Yerleşik ünvan ya da yöneticinin açtığı ünvan (yapi.ts). */
export type GorevId = Gorev | (string & {});

export type KisiDurum = "gorevde" | "sahada" | "yolda" | "izinli";

/*
 * Şehir → ülke. Öneri formundaki "ülke" ile paketin "ŞEHİR" alanı
 * aynı tablodan beslensin diye tek yerde.
 */
export const SEHIRLER = {
  gazze: "filistin",
  kudus: "filistin",
  ramallah: "filistin",
  beyrut: "lubnan",
  sam: "suriye",
  halep: "suriye",
  kahire: "misir",
  bagdat: "irak",
  erbil: "irak",
  amman: "urdun",
  doha: "katar",
  riyad: "suudi",
  sana: "yemen",
  hartum: "sudan",
  trablus: "libya",
  tunus: "tunus",
  rabat: "fas",
  istanbul: "turkiye",
  ankara: "turkiye",
  tahran: "iran",
  kiev: "ukrayna",
  washington: "abd",
  newyork: "abd",
  bruksel: "belcika",
  londra: "ingiltere",
  elhalil: "filistin",
  nablus: "filistin",
  musul: "irak",
  portsudan: "sudan",
  maskat: "umman",
  kuveyt: "kuveyt",
  cezayir: "cezayir",
  nuaksot: "moritanya",
  mogadisu: "somali",
  encamena: "cad",
  addisababa: "etiyopya",
  islamabad: "pakistan",
  kabil: "afganistan",
  moskova: "rusya",
  paris: "fransa",
  madrid: "ispanya",
  amsterdam: "hollanda",
  saraybosna: "bosna",
  saopaulo: "brezilya",
  buenosaires: "arjantin",
} as const;
/*
 * Muhabirin şehri olmayan ama çalışabildiği ülkeler ("çalışabildiği diğer
 * ülkeler"): kurumun muhabir listesinde Paris, São Paulo gibi üsler de var.
 */
const EK_ULKELER = ["kuveyt", "bae", "bahreyn", "umman", "cezayir", "fransa", "almanya", "rusya", "brezilya", "azerbaycan"] as const;

export type YerlesikSehir = keyof typeof SEHIRLER;
/* Yerleşik şehir ya da kayda eklenen (`Durum.sehirler`): muhabirin yeri listede yoksa profilinden eklenebiliyor. */
export type Sehir = YerlesikSehir | (string & {});
export type Ulke = (typeof SEHIRLER)[YerlesikSehir] | (typeof EK_ULKELER)[number];
export const ULKELER = [...new Set([...Object.values(SEHIRLER), ...EK_ULKELER])] as Ulke[];

/*
 * Kayda eklenen şehir. Adın Arapçası zorunlu (plan satırı ve çıktı Arapça);
 * Türkçesi ve İngilizcesi yoksa ekranda Arapçası görünüyor.
 */
export interface SehirTanimi {
  id: string;
  ad: { ar: string; tr?: string; en?: string };
  ulke: Ulke;
}

/*
 * Muhabirin üretebildiği haber türleri (biçim). Rapordaki üç kol
 * (haber, feature/ekonomi, program) işin hangi akıştan geçtiğini söylüyor;
 * biçim ise ekrana nasıl çıktığını: aynı kolda PKG de canlı bağlantı da
 * olabilir. Bu yüzden ayrı alan.
 */
/*
 * Seçilebilen haber türleri (kullanıcı: Rushes, GFX, Ulay, SOT, Overlay, Long
 * PKG, Standup eklendi; In-depth kalktı; "Ulay + SOT" önce tek türdü, Ulay ve SOT
 * diye ayrıldı, sonra kullanıcı onu da yeniden seçilebilir istedi: üçü de var).
 */
export const BICIMLER = ["pkg", "longPkg", "canli", "voxpop", "walktalk", "feature", "ozelRoportaj", "hikayem", "videowall", "rushes", "ulay", "sot", "ulaySot", "overlay", "standup", "gfx"] as const;
/* Seçimden kalkmış türler: eski kayıtta yazılı kalır, adı ve kodu tanınır, yeniden seçilmez. */
export const ESKI_BICIMLER = ["derinlemesine"] as const;
export type Bicim = (typeof BICIMLER)[number] | (typeof ESKI_BICIMLER)[number];

/*
 * Öneride haber türünün yanında "Takip": muhabir konuyu yalnız izlediğini
 * bildiriyor, paket önermiyor. Öneri aynı anda muhabirin takiplerine de
 * giriyor (`Oneri.takipId`); Planlama türü değiştirince gerçek haber
 * önerisine dönüşüyor. Muhabirin profilindeki ve paketteki biçim değil,
 * bu yüzden BICIMLER'e girmiyor.
 */
export const TAKIP_BICIMI = "takip";

/*
 * Muhabirin öneri formundaki alanların sınırı (karakter, boşluklar dahil).
 * Kullanıcı "yine de çok değil mi" diye sordu; bir planlama şefi ve bir Arapça
 * metin editörü ajanı ölçtü: iyi yazılmış eksiksiz bir öneri 59 / 233 / 249 / 129
 * karakter; öneri karar belgesi, planlamacı telefonda tek ekranda okuyor, uzun
 * alan ajans metni yapıştırmaya itiyor. Strap plandaki "YER / Strap / ad"
 * satırına tek satırda sığmalı (70). En az: strap 15, gelişme 50 (tek başlık
 * tekrarı gelmesin). Sınır ve en az yalnız muhabirin kendi gönderiminde;
 * yapıştırılan uzun metin kesilmez, kısaltılana dek gönderilmez. E-postadan
 * gelen ve Planlama'nın girdiği öneri kesilmiyor, sayaç aşımı gösteriyor.
 */
export const ONERI_SINIRI = { paketBasligi: 70, gelisme: 300, islemeFikri: 300, gorselIsleme: 200 } as const;
export const ONERI_EN_AZ = { paketBasligi: 15, gelisme: 50 } as const;
export type OneriSinirAlani = keyof typeof ONERI_SINIRI;
export const oneriSinirIcinde = (g: Partial<Record<OneriSinirAlani, string>>) =>
  (Object.keys(ONERI_SINIRI) as OneriSinirAlani[]).every((k) => (g[k] ?? "").trim().length <= ONERI_SINIRI[k]);
/** Muhabirin kendi gönderiminde alt sınır; takipte strap yok, yalnız gelişme. */
export const oneriEnAzIcinde = (g: Partial<Record<OneriSinirAlani, string>>, takip = false) =>
  (takip || (g.paketBasligi ?? "").trim().length >= ONERI_EN_AZ.paketBasligi) && (g.gelisme ?? "").trim().length >= ONERI_EN_AZ.gelisme;
/*
 * Önerideki bağlantılar (kullanıcı: teklifle ilgili link ve görsel eklenebilsin):
 * yalnız http(s), en çok beş; ekranda site adıyla çip.
 */
export const BAGLANTI_SINIRI = 5;
export const baglantiAyikla = (metin: string): string[] =>
  [...new Set((metin.match(/https?:\/\/[^\s<>"'،]+/gi) ?? []).map((u) => u.replace(/[).,;؛]+$/, "")))].filter((u) => {
    try {
      return /^https?:$/.test(new URL(u).protocol);
    } catch {
      return false;
    }
  });
export type OneriBicimi = Bicim | typeof TAKIP_BICIMI;
/** Paket ve haftalık kalem gerçek biçim taşıyor; takip oraya biçim olarak geçmiyor. */
export const paketBicimi = (b?: OneriBicimi): Bicim | undefined => (b === TAKIP_BICIMI ? undefined : b);

/* Kurumun muhabir listesindeki ayrım: kadrolu, retainer (aylık sabit), serbest (paket başına). */
export const CALISMA_BICIMLERI = ["kadrolu", "retainer", "serbest"] as const;
export type CalismaBicimi = (typeof CALISMA_BICIMLERI)[number];

/** Öneri başına en çok görsel. */
export const GORSEL_SINIRI = 4;

export interface OneriGorseli {
  /** Drive dosya kimliği; demoda "demo-…". */
  id: string;
  ad?: string;
  /** Yalnız demoda: küçültülmüş görselin data adresi. */
  veri?: string;
}

export interface Kisi {
  id: string;
  ad: Yazi;
  /** Planda unvan "المراسلة" yazılsın; kişi Düzenle penceresinde işaretleniyor (Excel'in cinsiyet sütunu okunmuyor). */
  kadin?: true;
  birim: BirimId;
  rol: Rol;
  gorev: GorevId;
  /** Ana görev yeri; ülkesi `SEHIRLER`'den ya da kayda eklenen şehirden (etiketler.ts → sehirUlkesi). */
  sehir: Sehir;
  diller: string[];
  telefon: string;
  /** Kurumsal e-posta; giriş koduyla açılan hesapta posta almayan giriş adresi (girisKodu.ts). */
  eposta: string;
  /** Kod hesabında kurumun adresi: çağrı ve bildirim postası buraya (girisKodu.ts → postaAdresi). */
  kurumEposta?: string;
  kisiselEposta?: string;
  /** Uydu ya da yapım şirketi irtibatı: canlı bağlantıda aranacak masa. */
  irtibat?: string;
  /** Üç harfli kısaltma; slug'ın sonunda (GAZA-HEALTH-PKG-OHA). */
  kisaltma: string;
  calisma: CalismaBicimi;
  /** Küçültülmüş fotoğraf (data URL); sunucu fazında dosya deposuna taşınır. */
  foto?: string;
  digerUlkeler: Ulke[];
  bicimler: Bicim[];
  durum: KisiDurum;
  /** Newsdesk içinde ücret alanlarını görebilen kişi (rapor bölüm 9). */
  ucretYetkisi?: boolean;
  /** Gerçek kip: hesabı kapatılmış kişi; girse de kayda erişemiyor (firestore.rules). */
  pasif?: boolean;
  /** Gerçek kip: davet gönderebilen, hesapları yöneten kişi (Kullanıcılar sayfası). */
  hesapYoneticisi?: boolean;
  /** Gerçek kip: kendini kayıt bağlantısıyla kaydeden kişinin bağlantısı. */
  kayitKodu?: string;
  /** Bilgilerini kendisi girdi, hesap yöneticisi henüz bakmadı; "Düzenle"de kaydedince kalkar. */
  kontrolBekliyor?: boolean;
  /**
   * Gerçek kip, pilot: yalnız adı olan kişi; giriş yapamaz, işini Planlama
   * onun adına görür. "Hesaba bağla" ile davet edilip etkinleşince kaydı
   * hesabına geçer (eylemler.ts → hesabaGecir).
   */
  hesapsiz?: boolean;
  /** Hesaba bağlanırken bırakılan hesapsız kaydın kimliği; geçiş o kimliği her kayıtta bununla değiştiriyor. */
  oncekiKimlik?: string;
  /**
   * Etkin hesabın e-postası değişiyor: yönetici yeni adresi yazdı, o adrese
   * aktivasyon daveti gitti. Kişi yeni adresle etkinleşene kadar eskisiyle
   * giriyor; etkinleşince kaydı yeni hesaba geçiyor (eylemler.ts →
   * hesabaGecir). Kural eski kaydı yalnız bu adresin sahibine sildiriyor.
   */
  yeniEposta?: string;
  /** Tam yöneticinin verdiği seçmeli hesap yetkileri; tam yönetici (hesapYoneticisi) hepsine sahip. */
  yetkiler?: HesapYetkisi[];
  /** Planın ekip satırında yazılan ad parçası (PlanAdi); yoksa tam ad. */
  planAdi?: PlanAdi;
  /** Muhabirin çalıştığı haftanın günleri (0 Pazar … 6 Cumartesi); yoksa belirtilmemiş. */
  calismaGunleri?: number[];
}

/* Kullanıcılar sayfasının parça parça verilebilen işleri; yetki vermek ve tam yönetici yapmak bunların dışında, yalnız tam yöneticide. */
/* Planın ekip satırında adın yazılan parçası; yoksa tam ad. Yazı uzamasın diye kurum adı ya da soyadı yazıyor. */
export type PlanAdi = "ad" | "soyad";

/*
 * Öneri akışının yetkileri (tasarım belgesi, 7. bölüm) de burada: paket
 * işaretinin onayı, geri alma, başka muhabire verme, arşivden çıkarma,
 * öneri silme. Bütün yetki tam yöneticide; o kişi kişi dağıtır. Planlama'nın
 * günlük kararları (ret, takip, plana ekleme…) yetki değil, birim işi.
 */
export const HESAP_YETKILERI = ["davet", "kayitBaglantisi", "kisiDuzenle", "hesapAcKapa", "hesapsizKisi", "kisiSil", "paketOnayi", "geriAlma", "baskaMuhabire", "arsivdenCikarma", "oneriSilme", "muhasebe"] as const;
export type HesapYetkisi = (typeof HESAP_YETKILERI)[number];

/* --- İçerik türü: haftalık akışın üç kolu (rapor bölüm 4) bu alandan ayrılıyor. --- */

export const ICERIK_TURLERI = ["haber", "feature", "ekonomi", "program", "spor", "ozel"] as const;
export type IcerikTuru = (typeof ICERIK_TURLERI)[number];
/*
 * Öneri ve planların formlarında seçilen masalar. "Özel yayın" masası
 * (kullanıcı) yalnız özel yayının kendi görevlendirmesinde: paketi bir
 * yayına bağlı (`ozelId`), yayınsız seçilirse sahipsiz kalırdı.
 */
export const SECILEN_TURLER: readonly IcerikTuru[] = ICERIK_TURLERI.filter((t) => t !== "ozel");
/*
 * Masası olan kollar (kullanıcı: Ekonomi, Program ve Spor kendi bülteni ya da
 * programı için üretimi Newsdesk gibi takip ediyor). Paketleri stoka değil
 * kendi birimine düşer, Next Day'de de Weekly'de de; muhabirin "Yapıldı"
 * işaretiyle değil, akışla biter. Stok yalnız feature ve özel yayın dosyası.
 */
export const MASA_KOLLARI: readonly IcerikTuru[] = ["ekonomi", "program", "spor"];
// Plansız görev paketi masanın değil Planlama'nın stoğunda (kullanıcı): ekonomi kolundan olsa da masa akışına girmez.
/*
 * Eski düzendeki özel yayın paketi: öneri → onay → görevlendirildi → kendi
 * teslimi (paketTamamla). Yeni düzende özel yayının içeriği doğrudan görevle
 * açılıyor (`gorev`, masası "ozel") ve plansız görev paketi gibi işaret,
 * onay ve üretim balonuyla ilerliyor; ayrı kurallar yalnız eskisine.
 */
export const eskiOzelPaket = (p: { ozelId?: string; gorev?: unknown }) => !!p.ozelId && !p.gorev;
/* Yeni düzenin içeriği: Stok'ta yalnız "Special Coverage" kutusunda, günün planında yayının başlığı altında. */
export const ozelIcerikMi = (p: { ozelId?: string; gorev?: unknown }) => !!p.ozelId && !!p.gorev;

export const masaPaketi = (p: { tur: IcerikTuru; ozelId?: string; gorev?: unknown; gorevTalebi?: unknown }) =>
  !p.ozelId && !p.gorev && !p.gorevTalebi && MASA_KOLLARI.includes(p.tur);

/* --- Merkezi haber başlıkları --- */

export interface Baslik {
  id: string;
  ad: string;
  ulke?: Ulke;
  aktif: boolean;
}

/* --- Next Day planı --- */

export const PLAN_DURUMLARI = ["taslak", "toplantida", "onayli", "devralindi"] as const;
export type PlanDurum = (typeof PLAN_DURUMLARI)[number];

/*
 * Çalışma ekibindeki görevler, kurumun bugünkü Next Day çıktısından
 * (الأجندة الإخبارية): منتج تنفيذي، منتج نشرات، مذيعون، قسم المراسلين،
 * منتج مقابلات، مترجم. Vardiya o çıktıdaki gibi GMT başlangıç saati;
 * ekranda "04G", "1145G" biçiminde yazılıyor.
 */
export const EKIP_GOREVLERI = ["yapimciSef", "bultenYapimcisi", "sunucu", "muhabirMasasi", "roportajYapimcisi", "tercuman", "editor", "diger"] as const;
export type EkipGorevi = (typeof EKIP_GOREVLERI)[number];
/** Ekip görevleri artık kurumun yapısında (yapi.ts → Yapi.ekipGorevleri); yerleşikler eski planlarla uyumlu. */
export type EkipGoreviId = EkipGorevi | (string & {});

/*
 * Next Day önceki planın şablonuyla açılıyor. Önceki günden taşınıp henüz
 * dokunulmamış kayıt `onceki` taşıyor; ekranda hafif fonla ayrılıyor ki
 * planlamacı dünün yazısını bugünün yenisiyle karıştırmasın. Düzenlenince,
 * "bugün de geçerli" denince ya da plan onaylanınca kalkıyor.
 */
export interface EkipUyesi {
  kisiId: string;
  gorev: EkipGoreviId;
  vardiya: string;
  onceki?: true;
}

/** Başlık altındaki muhabir: yeri ve canlı saati o güne ait ("القدس / ..."; "06G"). */
export interface PlanMuhabiri {
  kisiId: string;
  yer?: string;
  saat?: string;
  /** Planlamacının muhabire notu (neyi takip edeceği…); plan onaylanınca muhabire gider, çıktıya girmez. */
  not?: string;
  onceki?: true;
  /** Önceki plandan dokunulmadan geldi; onay silmiyor, düzenleme siliyor (yarinPlaniniAc). */
  devir?: true;
}

/** Bir başlığın o günkü plandaki yeri: sıra listedeki yerinden, muhabirler o güne ait. */
export interface PlanBasligi {
  id: string;
  baslikId: string;
  muhabirler: PlanMuhabiri[];
  /** Muhabir henüz belli değil: çıktıda adın yerinde "TBC". Muhabir atanınca kalkıyor. */
  muhabirTbc?: true;
  /** Canlı yayın alınabilir: planda muhabirlerin altında "LIVE". Saati belli canlı yayın (CanliYayin) ayrı. */
  live?: true;
  /*
   * Hiçbir gelişmeye bağlanmamış ekip ve Schedule (kullanıcı: her kutu kendi yerinde doldurulsun, sonra sürükleyip
   * gelişmeyle birleştirilsin). Bağlananlar gelişmenin kendisinde (Gelisme.teams, program); planBag.ts.
   */
  teams?: TeamUyesi[];
  program?: ProgramSatiri[];
  /** Önceki plandan taşındı; o gün yeni eklenen başlıkta yok. */
  devir?: true;
}

/*
 * Serbest belge (kullanıcı: plan şablona bağlı kalınca arkadaşları zorluyor; Word gibi açılıp
 * serbest yazılsın, yalnız takip gereken şey sisteme girsin). Plan kaydının yanında ayrı belge:
 * metin yazımı planın kendisini yazmıyor. İçerik ProseMirror belgesi, kayıtta Yjs durumu (`yjs`,
 * base64; kullanıcı: Google Drive gibi aynı anda yazılsın): iki kişinin değişikliği birbirini
 * ezmeden birleşiyor (ekranlar/nextday/SerbestPlan.tsx). Çip düğümü gerçek kayda bağlı.
 */
/** Birinci sürümün parçaları (metin + çip); yalnız eski kaydı okumak için (serbestBelge.ts → bloklardanIcerik). */
export type SerbestBlok =
  | { id: string; tur: "metin"; metin: string; onceki?: true }
  | { id: string; tur: "pkg"; paketId: string; onceki?: true }
  | { id: string; tur: "hareket"; hareketId: string; onceki?: true };
export interface SerbestBelge {
  /** `sb-<planId>`: iki tarayıcı aynı anda açsa da tek belge. */
  id: string;
  planId: string;
  /** Yjs belgesinin durumu (Y.encodeStateAsUpdate, base64). */
  yjs?: string;
  bloklar?: SerbestBlok[];
  /** Aktarımın kaynağı: önceki planın belgesi ya da (ilk açılışta) planın kendi içeriği. */
  kaynak?: string;
  guncelleyen?: string;
  guncelleme?: string;
}
/*
 * Belgede o an yazanlar (kullanıcı: kimin çalıştığı metin üzerinde görülsün): kişi başına bir kayıt,
 * 15 saniyede bir yenilenir; imleci Yjs'in göreli konumu (yer değişse de doğru yeri gösterir).
 */
export interface SerbestVarlik {
  /** `sv-<planId>-<kisiId>-<istemci>`. */
  id: string;
  planId: string;
  kisiId: string;
  /** Yjs istemci kimliği: imleç onunla eşleşiyor. */
  istemci: number;
  imlec?: unknown;
  zaman: string;
}

/**
 * Önizlemedeki satırın seçimi (kullanıcı: ayarladığımız personel aynı gün içinde başa dönmesin). Kimliği satırın
 * kendisi (görev, ad, saat, ünvan): dizi üç yönlü birleşir, iki planlamacının seçimi birbirini ezmez.
 */
export interface StaffingSecimi {
  id: string;
  kisi?: string;
  secili: boolean;
  /** Ekibe yazıldığı kişi ve vardiya; ekipteki farklıysa elle düzeltilmiştir. */
  yazilan?: { kisi: string; vardiya: string };
}

export interface NextDayPlan {
  id: string;
  tarih: string;
  durum: PlanDurum;
  ekip: EkipUyesi[];
  gorevlendirmeler: string[];
  /** Stoktan seçilen paketler (Paket kimliği); plan Newsdesk'e devredilince yayınlanmış sayılıyor. */
  hazirPaketler: string[];
  /** Beklenen paketlerin elle verilen sırası (paket kimlikleri); yoksa başlıkların sırası (`beklenenSira.ts`). */
  beklenenSira?: string[];
  /** Canlı yayınların elle verilen sırası (canlı kimlikleri); yoksa saat sırası (`beklenenSira.ts` → `planCanliSirasi`). */
  canliSira?: string[];
  basliklar: PlanBasligi[];
  /** Şablonun alındığı önceki plan. */
  kopyaKaynagi?: string;
  /** Önceki günden taşınıp dokunulmamış hareket bağlantıları; hareket ayrı kayıt, işaret plandaki bağlantıda. */
  oncekiHareketler?: string[];
  /** Ekibi yazılan (ya da yoksayılan) staffing postası (staffing.ts); aynı posta için şerit yeniden çıkmasın, düzeltilmiş posta gelince çıksın. */
  staffingPosta?: string;
  /** Rota/staffing önizlemesinde bu gün için yapılan seçimler (staffing.ts → satirSecimi); ertesi günün planına geçmez. */
  staffingSecim?: StaffingSecimi[];
  /** Eski kayıtlarda: rotadan ekibin kendiliğinden yazıldığı son vakit (kendiliğinden yazım kalktı, okunmuyor). */
  rotaVakti?: string;
  /** Onaylanan planın son postayla gönderimi (planGonder.ts). */
  gonderildi?: PlanGonderimi;
  /** Nafizeler (نافذة): başlığın gelişmelerinin altında, "مباشر"da değil; o güne ait, ertesi güne taşınmaz. */
  nafizeler?: PlanNafize[];
  /**
   * Toplantı sahnesinde (harita, TV) şu an gösterilen madde: paket ya da canlı
   * kimliği. Sunucu ekranı ve telefondaki kumanda yazar, sahne okur; başka
   * cihazdaki ekranın aynı maddeyi göstermesi için kayıtta (eylemler.ts → sahneSec).
   */
  sahne?: { ogeId: string; kisiId: string; zaman: string };
  olusturan: string;
  olusturma: string;
}

/**
 * Nafize (kullanıcı: canlı yayın değil, başlığın altında "نافذة / نوافذ"):
 * başlangıç ve bitiş (GMT "SS:DD"), mekan, sunucular, konuklar; belgede her
 * biri kalın etiketle alt alta (ekranlar/nextday/Nafize.tsx → NafizeBilgileri).
 * Sunucu kayıtlı kişi ya da elle yazılan ad, birden çok olur; konuk ad ve
 * sıfatıyla (kullanıcı: ayrı ayrı). İlk sürümde tek sunucu (`sunucu`) ve düz
 * ad listesiydi; okuma `nafizeSunuculari`, `nafizeKonuklari`'ndan.
 */
export type NafizeSunucusu = { kisiId: string } | { ad: string };
export interface NafizeKonugu {
  ad: string;
  unvan?: string;
}
export interface PlanNafize {
  id: string;
  planBaslikId: string;
  saat?: string;
  bitis?: string;
  yer: string;
  sunucular?: NafizeSunucusu[];
  /** İlk sürümün tek sunucusu; yalnız eski kaydı okumak için. */
  sunucu?: NafizeSunucusu;
  konuklar: (string | NafizeKonugu)[];
  /** Nafizedeki muhabirler (kullanıcı: birden çok); kişi kimlikleri. */
  muhabirler?: string[];
}

export const nafizeSunuculari = (n: { sunucular?: NafizeSunucusu[]; sunucu?: NafizeSunucusu }): NafizeSunucusu[] => n.sunucular ?? (n.sunucu ? [n.sunucu] : []);
export const nafizeKonuklari = (n: { konuklar?: (string | NafizeKonugu)[] }): NafizeKonugu[] =>
  (n.konuklar ?? []).map((k) => (typeof k === "string" ? { ad: k } : k)).filter((k) => k.ad.trim());

/* "kurum": başka bir birimin ya da Planlama'nın kendi takibinden çıkan haber; dışarıdan gelmiyor ama muhabirin de değil. */
export const KAYNAK_TURLERI = ["muhabir", "ajans", "resmi", "medya", "kurum", "diger"] as const;
export type KaynakTuru = (typeof KAYNAK_TURLERI)[number];

/**
 * Gelişme: "طهران / ..." satırı. Bir başlığa bağlıysa haber gündeminde o
 * başlığın altında; bağlı değilse çıktının sonundaki "takipler"
 * (متابعات) bölümünde duruyor.
 */
/** Gelişmeye bağlanan muhabir; yer ve saat başlıktaki kaydından kopyalanır (planBag.ts). */
export interface GelismeMuhabiri {
  kisiId: string;
  yer?: string;
  saat?: string;
}
export interface Gelisme {
  id: string;
  planId: string;
  planBaslikId?: string;
  yer?: string;
  metin: string;
  /** Metnin kalın, kırmızı, sarı yerleri (metinVurgu.ts). */
  vurgu?: MetinVurgusu[];
  kaynakTuru: KaynakTuru;
  kaynakAdi: string;
  tarih: string;
  onerenId?: string;
  oneriId?: string;
  /** Haftalık plandan aktarıldıysa kaynağı olan kalem. */
  haftalikKalemId?: string;
  /** Muhabirin takibinden (متابعة) eklendiyse o takip; aynı takip aynı plana iki kez girmesin. */
  takipId?: string;
  /** Başlığın içindeki bu konuyu özel takip eden muhabirler ve o günkü yerleri; başlığın genel muhabirlerinden ayrı, paragrafın altında yazılır. Eski kayıtta düz kimlik (gelismeMuhabirleri). */
  muhabirler?: (string | GelismeMuhabiri)[];
  /**
   * İsteğe bağlı "Teams": gelişmede çalışan ekip; kayıtlı personel (kisiId) ya da kayıtta olmayan için elle yazılan ad,
   * elle yazılan görevle (kullanıcı: kamera, montaj…). Muhabirlerin altında "görev: ad" yazılır.
   */
  teams?: TeamUyesi[];
  /** İsteğe bağlı "Schedule": gelişmenin saat saat programı (ziyaret, zirve…); planda paragrafın altında. */
  program?: ProgramSatiri[];
  /** İsteğe bağlı saat ("SS:DD", kullanıcı): planda metnin sonunda kalın "12G"; yoksa hiçbir şey yazılmaz. */
  saat?: string;
  /**
   * ULAY+SOT (kullanıcı): başlıklı paket değil, gelişmenin kendisi görüntü ve kayıtlı konuşmayla
   * verilecek; planda metnin sonunda kalın "ULAY+SOT", gelişmenin muhabirlerine iş sayılır (muhasebe.ts).
   */
  ulaySot?: true;
  /**
   * In-house takip edilebilir (kullanıcı: gelişmenin altında etiket, tek tik): muhabir gerekmeden masadan
   * izlenebilecek iş. Planda ve çıktıda metnin sonunda kalın "INHOUSE"; yarının planına işaretiyle taşınır.
   */
  inhouse?: true;
  /*
   * Weekly kaleminin sarı notu (kullanıcı: aylık, haftalık ve günlük tamamen uyuşsun; aylık olayın konuk,
   * grafik, kategori, kapsam süresi, bağlantı ve notu Next Day'de görünmüyordu): aktarımda kalemden gelir,
   * gelişmenin altında sarı vurguyla; formda düzenlenir.
   */
  not?: string;
  onceki?: true;
  devir?: true;
}

/** Canlının bütün muhabirleri: `muhabirId` ve özel yayın nafizesinin ek muhabirleri. */
export const canliMuhabirleri = (c: Pick<CanliYayin, "muhabirId" | "ekMuhabirler">): string[] => [...new Set([c.muhabirId, ...(c.ekMuhabirler ?? [])].filter((x): x is string => !!x))];

export interface CanliYayin {
  id: string;
  planId: string;
  /** Boşsa planın genel "canlı yayınlar ve etkinlikler" bölümünde durur. */
  planBaslikId?: string;
  /** Bağlandığı gelişme (planBag.ts): çıktıda onun altında. Gelişme başka başlıktaysa bağ yok sayılır. */
  gelismeId?: string;
  konu: string;
  aciklama: string;
  tarih: string;
  saatGmt: string;
  yer: string;
  muhabirId?: string;
  notlar: string;
  onceki?: true;
  devir?: true;
  /*
   * Haber türü "Live" olan öneri ya da haftalık kalem plana canlı yayın olarak
   * giriyor; bağ, öneri plandan çıkınca ya da silinince canlının da gitmesi için.
   */
  oneriId?: string;
  haftalikKalemId?: string;
  /*
   * Yayının yapılıp yapılmadığı (kullanıcı: Newsdesk işaretlesin). Muhasebe
   * muhabirin canlılarını bundan sayıyor; planlanmış canlı yapılmış sayılmaz.
   */
  sonuc?: { durum: "yapildi" | "yapilmadi"; kisiId: string; zaman: string };
  /** Canlıyı plana koyan (künye; kunye.ts). Eski kayıtta yok. */
  ekleyen?: KunyeIzi;
  /*
   * Özel yayının nafizesi (kullanıcı: nafize canlı etkinlik biçiminde, saati
   * sistemin öbür unsurlarıyla eş zamanlı; günün planına canlı eklemek gibi).
   * Kayıt tek: o günün Next Day planına kendiliğinden bağlanır, plan henüz
   * açılmamışsa `planId` boş bekler (eylemler.ts → ozelCanlilariEsitle).
   * Konuklar ve iki hazırlık işareti yalnız özel yayının ekranında ve çıktısında.
   */
  ozelId?: string;
  konuklar?: Konuk[];
  /** Özel yayının nafizesinde bitiş saati (GMT) ve sunucular: Next Day nafizesiyle aynı alanlar (kullanıcı). */
  bitisGmt?: string;
  sunucular?: NafizeSunucusu[];
  /*
   * Nafizenin ikinci ve sonraki muhabirleri (kullanıcı: nafizeye birden çok muhabir).
   * İlki `muhabirId`'de kalıyor: canlıyı okuyan her yer (Muhasebe, künye, Next Day
   * satırı, sonuç işareti) onu okuyor; bütün liste `canliMuhabirleri`.
   */
  ekMuhabirler?: string[];
  /** Özel yayın nafizesinde elle yazılmış (kayıtta olmayan) muhabir adları; kimlik olmadığı için ayrı: Muhasebe ve künye kişileri okur. */
  elleMuhabirler?: string[];
  rezervasyon?: KunyeIzi;
  /** Özel yayın nafizesinin hazırlık notu (planlanma aşaması); Next Day satırına girmez. */
  hazirlikNotu?: string;
  yerHazir?: KunyeIzi;
}

/*
 * Künye (kullanıcı: biten paketin ve canlının kimlik kartı; işi kim
 * görevlendirdi, metni kim düzeltti, dil denetimini, video kontrolünü kim
 * yaptı, kim yükledi, kim onayladı; "direkt kim yaptıysa onun adı"). Adım
 * yapıldığı an pakete yazılıyor: hareket kaydı sınırlı (son 2000), eski
 * paketin künyesi oradan kurulsa boşalırdı. Kurallar kunye.ts.
 */
export interface KunyeIzi {
  kisiId: string;
  zaman: string;
}
export const KUNYE_ROLLERI = ["gorevlendiren", "metin", "dil", "videoKontrol", "yukleyen", "onaylayan"] as const;
export type KunyeRolu = (typeof KUNYE_ROLLERI)[number];

/* --- Muhasebe (News Gathering'in alt birimi; muhasebe.ts) --- */

/** Anlaşma türü: sabit maaş (retainer, minimum kota), parça başı (freelance), aylık anlaşma (kota, aşımda ek ödeme). */
export const ANLASMA_TURLERI = ["sabit", "parca", "aylik"] as const;
export type AnlasmaTuru = (typeof ANLASMA_TURLERI)[number];
/** Muhasebenin saydığı iş türü: paketin haber türü ya da canlı yayın. */
export type MuhasebeIs = Bicim | "canli";
/** Muhasebenin kendi tanımları: fiyat türü (hangi işleri kapsadığıyla), ödeme aracı, para birimi. */
export interface MuhasebeTanimi {
  id: string;
  tur: "fiyat" | "odeme" | "para";
  ad: string;
  isler?: MuhasebeIs[];
}
/** Muhabirin anlaşması; kimliği muhabirin kimliği. Tutarlar anlaşmanın para biriminde. */
export interface MuhasebeAnlasmasi {
  id: string;
  tur: AnlasmaTuru;
  /** Sabit ve aylık anlaşmada aylık tutar. */
  tutar?: number;
  para?: string;
  odeme?: string;
  /** Aylık kota (sabitte minimum, aylıkta ücrete dahil olan iş sayısı); ayın kapanışında o aya özel değişebilir. */
  kotaPaket?: number;
  kotaCanli?: number;
  /** Fiyat türü (MuhasebeTanimi.id) → iş başına ücret. */
  fiyatlar?: Record<string, number>;
  not?: string;
  degisti?: { kisiId: string; zaman: string };
}
/** Bir muhabirin bir ayı: o aya özel kota, onay ve ödeme işareti. Kimlik "ay~kişi". */
export interface MuhasebeKapanisi {
  id: string;
  ay: string;
  kisiId: string;
  kotaPaket?: number;
  kotaCanli?: number;
  onay?: { kisiId: string; zaman: string };
  odendi?: { kisiId: string; zaman: string };
  not?: string;
}

/* --- Muhabir hareketleri: görevlendirme, seyahat, izin. Planlar bunlara bağlantı tutar. --- */

export const HAREKET_TURLERI = ["gorevlendirme", "seyahat", "izin", "diger"] as const;
export type HareketTuru = (typeof HAREKET_TURLERI)[number];
/** Formda seçilenler (kullanıcı: seyahat ayrı tür değil, kalktı); eski seyahat kaydı adıyla görünür. */
export const SECILEN_HAREKET_TURLERI: readonly HareketTuru[] = ["gorevlendirme", "izin", "diger"];
export type GorevlendirmeDurum = "talep" | "onayli" | "suruyor" | "bitti";

export interface Gorevlendirme {
  id: string;
  kisiId: string;
  tur: HareketTuru;
  yer: string;
  baslangic: string;
  bitis: string;
  aciklama: string;
  durum: GorevlendirmeDurum;
  /** Özel yayın için: genel görevlendirme kaydında, özel yayına bağlı. */
  ozelId?: string;
  /** Aylık olayın görevlendirmesinden doğdu (aylik.ts → olayHareketleri): olay değişince eşitlenir, silinince gider. */
  aylikOlayId?: string;
  /*
   * Ekipli görevlendirme (kullanıcı: özel yayının "Ekip ekle" düzeni görevlendirmede de olsun).
   * Hareketi okuyan her yer (rota, Muhasebe, bildirim, künye) kişi başına kayıt okuyor; ekip bu
   * yüzden kayıtlı kişi başına bir kayıt, hepsi aynı `ekipId`'yle. `gorev` kişinin ekipteki
   * görevi (Arapça, serbest); kayıtta olmayan ve elle yazılan kişiler `ekipElle`'de, grubun her kaydında.
   */
  ekipId?: string;
  gorev?: string;
  ekipElle?: { gorev: string; ad: string }[];
  /** Gidilecek ülke ve şehir (kullanıcı: görevlendirmede ülke ve şehrin adı); `yer` ikisinden "şehir، ülke" yazılır. Eski kayıtta yalnız `yer`. */
  ulke?: Ulke;
  sehir?: Sehir;
  /** Saha görevi isteyen öneriden doğan görevlendirme talebi (saha.ts): öneri başına bir kez. */
  oneriId?: string;
}

/*
 * Yurt içi ya da yurt dışı ayrımı yok: görevlendirme, seyahat ve diğer
 * hareketler aynı işlemle yürüyen saha görevlendirmesi. İzin saha işi
 * değil, yalnız izin listesinde görünüyor.
 */
export const sahaGorevi = (g: Gorevlendirme) => g.tur !== "izin";

/* --- Öneri: muhabirin gönderdiği haliyle korunur, değerlendirme ayrı alanlarda. --- */

/*
 * "duzeltme": Planlama öneriyi notla muhabire geri gönderdi; karar muhabirde
 * bekliyor. Muhabir düzeltip yeniden gönderince öneri "yeni"ye döner.
 */
/*
 * "teklif": Planlama'nın muhabire önerdiği haber. Muhabir reddedemez,
 * "tamam" der (`teklifKabul`) ya da yazışmada konuşur; kararı (plana alma,
 * değerlendirmeye alma, geri çekme) Planlama ya da gönderen verir.
 */
/*
 * "takip": güncel haber, muhabirin bölgesinde süren gelişme. Muhabir
 * Takiplerim'den ya da öneri formunda "Takip" türüyle açar, Planlama
 * öneriyi "takip olarak kalsın" diye buraya alır. Muhabir metni
 * değiştirmez, altına tarihli gelişme satırı ekler (`satirlar`); son
 * satırdan 2 gün sonra arşive düşer. Planlamacı istediği an plana ekler.
 */
/*
 * "geriCekildi": muhabir Planlama dokunmadan önerisini ya da planlamacı
 * muhabire gönderdiği teklifi geri çekti; öneri arşive gider.
 */
export const ONERI_DURUMLARI = ["teklif", "yeni", "degerlendiriliyor", "duzeltme", "takip", "planaEklendi", "reddedildi", "sonra", "geriCekildi"] as const;
export type OneriDurum = (typeof ONERI_DURUMLARI)[number];
export const KANALLAR = ["sistem", "eposta", "telefon", "mesaj", "yuzYuze", "whatsapp"] as const;
export type Kanal = (typeof KANALLAR)[number];

/*
 * Masanın önerisi Planlama karar verene dek muhabirin işi değil (görev talebinde
 * olduğu gibi): muhabir ancak plana girince, görev ya da takip olunca görür.
 */
export const masaOnerisiGizli = (o: Pick<Oneri, "masa" | "durum">): boolean =>
  !!o.masa && ["yeni", "degerlendiriliyor", "reddedildi", "geriCekildi", "sonra"].includes(o.durum);

/*
 * Saha görevi isteyen öneri (kullanıcı: saha haberi gerektiren işte muhabir mekanı, mekanın kendi bulunduğu
 * yere uzaklığını, tarih aralığını ve en az dört paket girsin; belli olmayan paket "daha sonra belirlenecek"
 * açıklamasıyla). Ülke sorulmaz, mekan elle. Plana ya da gündeme alınınca paketler önerinin gelişmesine
 * bağlı PKG'ler, muhabire bu mekan ve tarihlerle görevlendirme talebi açılır (saha.ts, eylemler.ts).
 */
/*
 * Saha görevinin paketi, normal öneri paketinin alanlarıyla (kullanıcı: ayrıntıları öbür paketler gibi olsun ki
 * paket tek başına plana alınınca bilgiler kendiliğinden geçsin): strap önerinin `paketBasligi`'nın, öbürleri
 * önerinin aynı adlı alanlarının karşılığı; sınırları `ONERI_SINIRI`.
 */
export interface SahaPaketi {
  /*
   * Paketin kendi masası ve türü (kullanıcı: saha görevinde her paket için masa ve paket türü seçilebilsin):
   * aynı sahadan bir paket habere, biri ekonomiye gidebilir. Yoksa önerininki.
   */
  tur?: IcerikTuru;
  bicim?: Bicim;
  /** Masası Programlar ise programı: yayın yeri, görev postasının metni ve CC'si o programın. */
  programId?: string;
  /** Paketin Strap'i (önerinin `paketBasligi`); "sonra" işaretliyse boş. */
  strap?: string;
  gelisme?: string;
  islemeFikri?: string;
  gorselIsleme?: string;
  /** Daha sonra belirlenecek: Strap yok, ne olacağı açıklamada. */
  sonra?: true;
  aciklama?: string;
  /*
   * Planlama'nın muhabirden bu paket için güncelleme isteği (kullanıcı: saha paketleri tek tek revize
   * edilsin, muhabire dönüp güncelleme istensin); muhabir paketi gönderince kalkar.
   */
  istek?: { not: string; kisiId: string; zaman: string };
  /** Muhabirin isteğe son yanıtı (Stok'ta "güncellendi" işareti). */
  guncelleme?: { kisiId: string; zaman: string };
  /*
   * Planlama'nın bu pakete notu (kullanıcı: planlamacı ekstra not iletebilsin): muhabirden iş istemez,
   * bilgi verir; eskisi silinmez.
   */
  notlar?: { metin: string; kisiId: string; zaman: string }[];
  /*
   * Paketin reddi (kullanıcı: bazı paketler reddedilebilsin): öneri ve öbür paketler yerinde kalır;
   * reddedilen tabloda soluk durur, çıktıya ve görev postasına girmez. Geri alınabilir.
   */
  ret?: { gerekce?: string; kisiId: string; zaman: string };
  /*
   * Kabul edilen paketin kendi işi (kullanıcı: kabul edilen her saha paketi ayrı iş ve ayrı görevlendirme olsun):
   * saha görevi Stok'ta kesinleşince açılan paketin kimliği.
   */
  paketId?: string;
  /** Paketin tek başına kabulü (kullanıcı: ret gibi onay da olsun); ret ile birlikte durmaz, geri alınabilir. */
  onay?: { kisiId: string; zaman: string };
}
export interface SahaTalebi {
  mekan: string;
  /** Mekanın muhabirin bulunduğu yere uzaklığı (km). */
  uzaklikKm?: number;
  baslangic: string;
  bitis: string;
  paketler: SahaPaketi[];
}

export interface Oneri {
  id: string;
  /** Talimatta ve muhabir dışı kaynakta boş: muhabiri Planlama plana eklerken atıyor. */
  muhabirId?: string;
  /** Haber talimatıysa talimatı veren yönetici; Planlama reddedemiyor, öncelikli. */
  talimatVeren?: string;
  /*
   * Öneri yalnız sistemden gelmiyor: ajans, resmî duyuru, başka bir birim.
   * Muhabir dışı kaynakta tür ve ad burada; plana eklenince gelişmenin
   * kaynağı da bu oluyor.
   */
  kaynakTuru?: KaynakTuru;
  kaynakAdi?: string;
  /** Planlama elle girdiyse giren kişi; muhabirin kendi gönderdiğinde boş. */
  giren?: string;
  /*
   * Öneriyi gönderen masa (kullanıcı: Programlar'ın önerisi doğrudan görev talebi
   * gibi geliyordu, muhabirin önerisi gibi gelsin, masanın etiketiyle). Karar
   * aşamasındayken muhabir görmez (yetki.ts → masaOnerisiGizli).
   */
  masa?: "program" | "ekonomi" | "spor";
  ulke: Ulke;
  haberBasligi: string;
  gelisme: string;
  paketBasligi?: string;
  /** Paketin editoryal yaklaşımı, ele alınacak konular, röportaj önerileri (فكرة المعالجة). */
  islemeFikri?: string;
  /** Saha görüntüsü, arşiv, harita, grafik gibi görsel unsurlar (المعالجة البصرية). */
  gorselIsleme?: string;
  /*
   * Kurumun rapor önerileri tablosunun iki sütunu (kullanıcı: stok haberler Excel
   * tablosu gibi, aynı biçimde çıktı): muhabirin beklediği teslim günü (مدة التسليم
   * المتوقعة) ve ek masraf (تكاليف إضافية, serbest metin "USD 200"). Masraf tahmindir,
   * onaylı masraf değil (Paket.masraflar), Muhasebe'ye girmez.
   */
  teslimTahmini?: string;
  /** İlk sürümün serbest metin masrafı ("USD 200"); yalnız eski kaydı okumak için, yeni öneri `masraflar`. */
  ekMasraf?: string;
  /*
   * Kalemli ek masraf (kullanıcı: masraf yazıdan ibaret kalmasın, hesaplanıp
   * Muhasebe'nin biçimiyle gitsin; çekim, ulaşım, konaklama gibi kalemler;
   * teklif onaylanırken onaya tabi). Paketin masrafıyla aynı yapı: Planlama
   * öneriyi plana ekler ya da görevlendirirken onaylarsa pakete geçer
   * (`Paket.masraflar`), oradan işin onayıyla Muhasebe'ye.
   */
  masraflar?: Masraf[];
  /** Muhabirin eklediği bağlantılar (haber kaynağı, belge, video). */
  baglantilar?: string[];
  /*
   * Muhabirin eklediği görseller (kullanıcı: Cloudflare'in kotasına yük olmasın,
   * Drive'da kişinin klasöründe dursun; gorsel.ts). Kayıtta yalnız Drive dosyasının
   * kimliği; demoda küçültülmüş görselin kendisi (`veri`).
   */
  gorseller?: OneriGorseli[];
  /*
   * Önerilen yayın yeri programın kendisi (kullanıcı: tablonun جهة العرض sütununda
   * "القصة وما فيها" gibi program adı seçilsin; Programlar'ın tanımlarından,
   * `Durum.programlar`). Boşsa sütunda masa adı.
   */
  programId?: string;
  /*
   * Muhabirin "hangi program olabilir" seçimi (kullanıcı: muhabir emin
   * olamayabilir, birden fazla seçebilsin). Kesin program `programId`; onu
   * Programlar ya da Planlama verir. Boşsa masa karar verir.
   */
  programAdaylari?: string[];
  tur: IcerikTuru;
  bicim?: OneriBicimi;
  sahaGerekli: boolean;
  /** Saha görevi isteyen önerinin mekanı, uzaklığı, tarihleri ve paketleri; varsa `sahaGerekli` de işaretli. */
  saha?: SahaTalebi;
  zaman: string;
  kanal: Kanal;
  /** Önerinin günü (çok günlü etkinlikte ilk gün); eski haftalık öneride boş. */
  hedefTarih?: string;
  /** Çok günlü etkinlikte son gün; boşsa tek gün. Hangi gün hangi haberin planlanacağı buradan. */
  bitisTarih?: string;
  /** Haftalık öneride haftanın Cumartesi'si; Next Day planlarına karışmıyor. */
  hafta?: string;
  durum: OneriDurum;
  cagriId?: string;
  baslikId?: string;
  planId?: string;
  /*
   * Girdiği Next Day planının günü. Kısıtlı muhabir planı okuyamıyor; işleri
   * ("Senin sıran") haberin hangi günün planında olduğunu buradan biliyor.
   */
  planTarihi?: string;
  paketId?: string;
  /*
   * Weekly'de paketli kabul edildi, paket o günün Next Day planı açılınca doğacak (kullanıcı: haftalıkta paketli
   * kaydedilen haber muhabirin sayfasında "paketsiz" görünüyordu). Muhabir Weekly'yi okuyamıyor; işaret öneride.
   */
  paketBekleniyor?: true;
  gerekce?: string;
  /** Retin hazır nedeni (RET_NEDENLERI); gerekçe metni ayrıca, "diğer"de zorunlu. Eski retlerde yok. */
  retNedeni?: RetNedeni;
  /** Başka muhabire verilen paketten doğan teklifse o paket; teklif akışına giriyor. */
  kaynakPaketId?: string;
  /**
   * Muhabirin teklife "tamam" dediği an (kullanıcı: muhabirden dönüş yoktu). Durum "teklif"te kalır:
   * reddetme yok, plana alma kararı yine Planlama'da; muhabirin sırası biter, gönderene bildirim gider.
   */
  teklifKabul?: string;
  /** İkinci plana girmek için kopyalandıysa asıl önerinin kimliği; ikisi birbirine bağlı görünüyor. */
  kopyaKaynagi?: string;
  /** Planlamacının elle arşive gönderdiği an; günü beklemeden arşivde. */
  arsiv?: { zaman: string; kisiId: string };
  /*
   * Arşivden çıkarıldığı an: günü geçmiş ya da reddedilmiş öneri yeniden
   * açılınca hemen arşive geri düşmesin; arşiv günü bu andan sayılır.
   */
  arsivdenCikti?: string;
  /*
   * Planlama'nın düzeltme isteği; ret gerekçesinden ayrı, çünkü düzeltilip
   * yeniden gönderilen öneri sonra reddedilirse ikisi de okunmalı. Muhabir
   * yeniden gönderince silinmiyor: neye göre düzeltildiği görünsün.
   */
  duzeltmeNotu?: string;
  /** Takipte muhabirin eklediği tarihli gelişmeler; önceki satırlar kalır, Planlama neyin yeni olduğunu görür. İçerik: Arapça. */
  satirlar?: { zaman: string; metin: string }[];
  /** Takibin türü (olay, toplantı, etkinlik); takip aşamasındaki öneride. */
  takipTuru?: TakipTuru;
  /** Kaç kez düzeltmeye gönderildi. */
  duzeltmeSayisi?: number;
  geriDonus?: boolean;
  /** Muhabire giden geri bildirim e-postası (şablondan); ne zaman, kim, hangi şablonla. */
  geriBildirim?: { zaman: string; kisiId: string; sablonId?: string };
  /*
   * Deneme süreci: geri bildirimle birlikte "takip edilsin" denen haberin
   * uygulaması e-postayla yürüyor; muhabirin işlerinde görünüyor, muhabir ya
   * da Planlama bitince "tamamlandı" işaretliyor.
   */
  takip?: "acik" | "tamamlandi";
  takipBitis?: string;
  takipBitiren?: string;
  /**
   * Plana gelişme olarak girdi, paket istenmedi: muhabir konuyu izliyor
   * ("yalnız takip"). Takip açık açılıyor, gün geçince işlerden düşmüyor,
   * "Tamamlandı"ya kadar kalıyor.
   */
  yalnizTakip?: boolean;
  /** E-postayla geldiyse kaynağı olan yanıt; orijinal metin orada değişmeden duruyor. */
  yanitId?: string;
  /** Planlama'dan muhabire giden öneri (gönderen `giren`); yoksa muhabirden ya da kaynaktan gelen. */
  yon?: "muhabire";
  /** Haftalık öneride muhabirin haberi yapacağı gün; boşsa zamana bağlı değil. Gündeme eklerken gün hazır gelsin. */
  haftaGunu?: string;
  /**
   * Bağlı takip: Planlama'nın takipten işe dönüştürdüğü öneri ya da muhabirin
   * "Takip" türüyle gönderdiği öneri (öneri ile takip aynı işin iki yüzü,
   * tür takip kaldıkça birlikte değişiyor). Takip kartı neye dönüştüğünü gösteriyor.
   */
  takipId?: string;
  /** Planlama düzeltmeden önceki hal (ilk düzenlemede bir kez): gönderenin yazdığı kaybolmasın. */
  ilkHali?: { haberBasligi: string; gelisme: string; paketBasligi?: string };
}

/*
 * Muhabirin takibi: ülkesinde izlediği güncel konu (olay, toplantı,
 * etkinlik). İş önerisi değil, bilgilendirme: Planlama görüyor, gerekirse
 * muhabirle konuşuyor ya da takibi muhabire iş önerisine (paket ya da
 * başka haber türü) dönüştürüyor; öneri `takipId` taşıyor.
 */
export const TAKIP_TURLERI = ["olay", "toplanti", "etkinlik", "diger"] as const;
export type TakipTuru = (typeof TAKIP_TURLERI)[number];

export interface Takip {
  id: string;
  muhabirId: string;
  /** İçerik: Arapça. */
  konu: string;
  aciklama?: string;
  tur: TakipTuru;
  /** Olayın günü; süregelen konuda boş. */
  tarih?: string;
  sehir: Sehir;
  zaman: string;
  /** Muhabir takibi bitirince kapanıyor; geçmişte kalıyor. */
  kapandi?: boolean;
  /** Yeni düzene geçişte takip aşamasındaki öneriye taşındı (gecis.ts); kayıt bilgi olarak kalıyor, listelerde yok. */
  gecti?: string;
}

/**
 * Önerinin kendi yazışması: muhabir ile Planlama arasında, uygulamanın
 * içinde. Her önerinin yazışması ayrı; konu karışmasın. Öneriden ayrı
 * kayıt, çünkü iki taraf aynı anda yazınca öneri belgesi ezilmesin.
 */
/*
 * Muhabire geri bildirim e-postasının şablonu. Ayarlar'da düzenleniyor;
 * metin içerik gibi (Arapça), {muhabir} {header} {strap} {plan} {gerekce}
 * {not} alanları gönderirken dolduruluyor. Kime her zaman muhabir; CC ve
 * BCC virgülle ayrılmış adresler.
 */
export const GERI_BILDIRIM_KARARLARI = ["planaEklendi", "reddedildi", "sonra"] as const;
export type GeriBildirimKarari = (typeof GERI_BILDIRIM_KARARLARI)[number];
export interface GeriBildirimSablonu {
  id: string;
  ad: string;
  /** Hangi kararda kendiliğinden seçili gelir; boşsa elle seçilir. */
  karar?: GeriBildirimKarari;
  konu: string;
  govde: string;
  /** Yalnız "planı gönder" şablonunda (planGonder.ts): planın gideceği adresler. */
  kime?: string;
  /** Yalnız "planı gönder"de: posta bu adresin adına gider (boşsa gönderenin kendi hesabı). */
  gonderen?: string;
  /*
   * Yalnız "planı gönder"de: plan postanın metninde mi, ekte Word dosyası mı
   * (kurum haftalık planı kısa yazı + ekte kesinleşmiş plan olarak gönderiyor).
   */
  ek?: "metin" | "word";
  cc: string;
  bcc: string;
  /*
   * Yalnız PKG geri bildiriminde (takdir.ts): kola göre ek CC/BCC ve kendi konusu ve metni (kullanıcı: program
   * paketinde CC'ye program, ekonomide başkası, feature'da başkaları; kollara ayrı metin). Adresler genele
   * eklenir; boş konu ya da metin genelinkini alır.
   */
  kollar?: Partial<Record<TakdirKolu, TakdirKolAyari>>;
  /*
   * Programa göre şablon (kullanıcı: iki programın şablonları ayrı; قصة وما فيها ile يني صباح): ek CC/BCC
   * program kolununkine eklenir; konu ve metin önce programın, yoksa program kolunun, yoksa genel. Anahtar program kimliği.
   */
  programlar?: Record<string, TakdirKolAyari>;
  /** Eski adı, yalnız okunur (kollar yalnız adresleri tutarken); kaydedilince düşer. */
  kolAdresleri?: Partial<Record<TakdirKolu, { cc: string; bcc: string }>>;
}
export interface TakdirKolAyari {
  cc: string;
  bcc: string;
  konu?: string;
  govde?: string;
}
/* PKG geri bildiriminin kolları (özel yayının kendi şablonu var). */
export type TakdirKolu = Exclude<IcerikTuru, "ozel">;
/** Planın postayla gönderildiği an (planGonder.ts); ikinci gönderimde de yazılır. */
export interface PlanGonderimi {
  zaman: string;
  kisiId: string;
}
/** Deneme süreci ayarı: diğer birimler devreye girince kapatılıyor, takip uygulamadaki akışa dönüyor. */
export interface GeriBildirimAyari {
  epostaIleTakip: boolean;
  /** Takip seçilince önerinin yazışmasına düşen mesaj. */
  takipMesaji: string;
}

export interface Mesaj {
  id: string;
  /** Konu: öneri (pakete dönünce de aynı konuşma) ya da önerisiz paket (`paketId`); mesajlasma.ts. */
  oneriId?: string;
  paketId?: string;
  kisiId: string;
  metin: string;
  zaman: string;
}

/*
 * Kişiden kişiye mesaj (kullanıcı: işin yazışması aslında anma; Mesajlar birebir olsun, Ayşe
 * Ali'ye yazabilsin). İşe bağlı değil, iki kişi arasında (dogrudanMesaj.ts). Gerçek kipte
 * yalnız iki taraf okur (firestore.rules, erişim listesi `m`): personelin bütün kaydı okuduğu
 * genel kural bu koleksiyona uygulanmıyor.
 */
export interface DogrudanMesaj {
  id: string;
  /** Yazan (kural yalnız kendi adıyla açtırıyor, `k`). */
  kisiId: string;
  kime: string;
  metin: string;
  zaman: string;
  /** Alıcının konuşmayı ilk gördüğü an (yazana "Görüldü"); kuralda alıcı yalnız bunu yazabilir. */
  goruldu?: string;
}

/*
 * Mesaja emoji tepkisi (kullanıcı: mesajlara emoji bırakılabilsin). Mesajın içinde değil, kişi
 * başına mesaj başına ayrı kayıt: kural muhabire yalnız kendi adıyla belge yazdırıyor
 * (firestore.rules → yazanGecerli), başkasının mesajını değiştiremezdi. Kaldırmak emojiyi
 * listeden çıkarmak; kayıt kalır (muhabir "silindi" işareti yazamıyor). Mesaj sayılmaz:
 * okunmamışa, kutuya ve bildirime girmez.
 */
export interface MesajTepkisi {
  /** `t-<mesaj>-<kişi>`: aynı kişi aynı mesaja ikinci kayıt açmasın. */
  id: string;
  mesajId: string;
  oneriId?: string;
  paketId?: string;
  kisiId: string;
  emojiler: string[];
  zaman: string;
}

/*
 * Yapay zekanın önerinin haber değeri hakkındaki görüşü (src/yz.ts); yalnız
 * tavsiye, kararı Planlama veriyor. Öneri belgesinden ayrı kayıt (mesaj gibi):
 * görüş alınırken öneri başkasınca değiştirilirse ezilmesin. Öneri başına
 * bir görüş (kimlik öneriden); yenisi eskisinin yerine geçiyor. Bir kez
 * alınınca ekibin hepsi görüyor, hak iki kez yenmiyor.
 */
export type YzGenel = "yuksek" | "orta" | "dusuk";

/*
 * Gündem takibi (gundem.ts): tam yöneticinin izlediği haber akışları ve
 * kişisel araştırma arşivi. Haberlerin kendisi saklanmıyor, akıştan okunuyor.
 */
/* "arama": Google Haberler konu araması (her haberin asıl yayıncısı ayrı kaynak sayılıyor); "telegram": açık kanalın web görünümü. */
export const GUNDEM_KAYNAK_TURLERI = ["ajans", "yayin", "kurum", "bolge", "derin", "arama", "telegram"] as const;
export type GundemKaynakTuru = (typeof GUNDEM_KAYNAK_TURLERI)[number];
export interface GundemKaynagi {
  id: string;
  ad: string;
  /** RSS ya da Atom adresi; kapı yalnız https okur. */
  adres: string;
  dil: "ar" | "en" | "tr" | "he" | "fr";
  tur: GundemKaynakTuru;
  kapali?: boolean;
}
export interface GundemNotu {
  id: string;
  kisiId: string;
  baslik: string;
  baglanti: string;
  kaynak: string;
  /** Haberin düştüğü konu klasörleri (gundem.ts → KONULAR). */
  konular: string[];
  not: string;
  zaman: string;
  haberZamani?: string;
}
/** Gündemden toplanan parça: okuma penceresinden paragraf ya da seçilen metin; sepetten öneriye, satıra ya da nota gider. */
export interface SepetParcasi {
  id: string;
  metin: string;
  baslik: string;
  kaynak: string;
  baglanti: string;
  zaman: string;
}
/*
 * Planlama öneriyi masaya (Ekonomi, Program, Spor) soruyor (kullanıcı: "siz
 * bunu alabilir misiniz, işinize yarar mı"); masa notuyla alır ya da almaz,
 * isterse öneriyi düzenler, kabul edilen öneride muhabiri Planlama
 * görevlendirir. Öneriden ayrı kayıtta: masanın iç notu muhabire gitmesin
 * (muhabirin tarayıcısı bu koleksiyonu dinlemiyor).
 */
/*
 * Toplantının genel notu (Weekly toplantısında o an alınan, kaleme bağlı
 * olmayan not; kullanıcı: Planlama ve yöneticiler görsün, muhabir görmesin).
 * Plandan ayrı kayıtta: muhabirin tarayıcısı bu koleksiyonu dinlemiyor, kural
 * kısıtlı kişiye okutmuyor; iki kişi aynı anda yazınca plan belgesi ezilmesin.
 */
export interface ToplantiNotu {
  id: string;
  /** Notun alındığı plan (haftalık planın kimliği). */
  planId: string;
  kisiId: string;
  zaman: string;
  metin: string;
}

export interface MasaSorusu {
  id: string;
  oneriId: string;
  birim: BirimId;
  soran: string;
  zaman: string;
  not?: string;
  cevap?: { kabul: boolean; kisiId: string; zaman: string; not?: string };
}

export interface YzGorus {
  id: string;
  oneriId: string;
  kisiId: string;
  zaman: string;
  genel: YzGenel;
  ozet: string;
  kriterler: { ad: string; puan: number; gerekce: string }[];
}

/*
 * Öneri çağrısı kurumun bugünkü e-postası gibi: Kime planlama grubu (bütün
 * planlama yazışmayı görsün), muhabirler BCC'de (her muhabirin yazışması
 * müstakil kalsın). Konudaki etiket yanıtları doğru çağrıya bağlıyor.
 */
export type CagriTuru = "nextday" | "haftalik";

export interface Cagri {
  id: string;
  /** Eski kayıtta yok: Next Day. */
  tur?: CagriTuru;
  /** Next Day'de planın günü, haftalıkta haftanın Cumartesi'si. */
  tarih: string;
  metin: string;
  sonSaat: string;
  olusturan: string;
  zaman: string;
  kime: string;
  /** BCC'deki muhabirler (kişi kimliği). */
  bcc: string[];
  /** Konudaki eşleştirme etiketi: ND-20260930, haftalıkta HP-20261003. */
  etiket: string;
  /** Çağrının altına gönderilen hatırlatmalar (kim, ne zaman, kaç muhabire). */
  hatirlatmalar?: { kisiId: string; zaman: string; alici: number }[];
}

/*
 * Çağrıya gelen e-posta yanıtı: olduğu gibi saklanıyor (alıntısız yeni
 * metin ve tam metin). Öneri buradan türüyor; yanıt hiç değişmiyor.
 * Sunucu fazında posta kutusunu izleyen hizmet de aynı kaydı yazacak.
 */
export const YANIT_DURUMLARI = ["oneri", "oneriYok", "eslesmedi"] as const;
export type YanitDurum = (typeof YANIT_DURUMLARI)[number];

export interface Yanit {
  id: string;
  cagriId?: string;
  kisiId?: string;
  kimden: string;
  kimdenAd?: string;
  konu: string;
  /** Alıntı ve imza ayıklanmış yeni metin. */
  metin: string;
  /** E-postanın tam metni; ayıklama yanlış kesse de hiçbir şey kaybolmasın. */
  tamMetin: string;
  zaman: string;
  /** Message-ID: aynı e-posta iki kez gelirse ikinci kez işlenmesin. */
  mesajKimligi?: string;
  ekler: string[];
  durum: YanitDurum;
  /** Nereden geldi: posta kutusu (sunucu) ya da elle içe aktarma. */
  kaynak: "posta" | "iceAktarma";
}

/*
 * Gelen posta sohbeti: planlama kutusuna düşen bütün e-postalar, eklerden
 * arındırılmış ve alıntı/imza ayıklanmış biçimde, konuya göre sohbet
 * iplikçiklerinde. Öneri-yanıt akışından ayrı; çağrıya bağlı değil, her
 * posta burada. Bugün Outlook'tan sürükle-bırakla besleniyor; sunucu fazında
 * posta kutusunu izleyen hizmet (EWS/Graph) aynı kaydı yazacak
 * (belgeler/eposta-entegrasyonu.md). Ekler yalnız ad olarak tutuluyor.
 */
export interface PostaMesaji {
  id: string;
  /*
   * İpliğin kimliği: aynı sohbete düşen postalar. Sunucuda Graph'ın
   * conversationId'si; içe aktarmada konudan türetiliyor ("RE:", "FW:",
   * "رد:" ayıklanıp normalleştirilerek), öyle ki aynı yazışma tek sohbette
   * toplansın.
   */
  konuKimligi: string;
  kimden: string;
  kimdenAd?: string;
  konu: string;
  /** Alıntı ve imza ayıklanmış metin. */
  metin: string;
  /** Tam metin; ayıklama yanlış kesse de hiçbir şey kaybolmasın. */
  tamMetin: string;
  zaman: string;
  /** Message-ID / internetMessageId: aynı posta iki kez işlenmesin. */
  mesajKimligi?: string;
  /** Yalnız ek adları; dosyalar indirilmiyor. */
  ekler: string[];
  kaynak: "posta" | "iceAktarma";
  /** Planlama'nın buradan gönderdiği yanıt; sohbette sağda (giden) balon. */
  giden?: boolean;
  /*
   * Ait olduğu grup adresi (küçük harf): bu postayı hangi birimin grup
   * kutusundan çektik. Posta ekranı kişiye yalnız kendi grubunun sohbetini
   * gösteriyor; biri kendi hesabıyla çekince başka birimin postası ona
   * karışmasın. Eski (etiketsiz) kayıtlar bir kez admin'in grubuna atanıyor.
   */
  grup?: string;
  /* Kime ve CC (küçük harf): balonun altındaki "→ kime · CC" satırı ve "tümünü yanıtla". */
  kime?: string[];
  cc?: string[];
}

/* --- Paket önerisi: birimler arası ortak kayıt (rapor bölüm 7). --- */

export const PAKET_DURUMLARI = ["taslak", "degerlendiriliyor", "onaylandi", "uretimde", "tamamlandi", "iptal"] as const;
export type PaketDurum = (typeof PAKET_DURUMLARI)[number];

export interface Not {
  id: string;
  kisiId: string;
  zaman: string;
  metin: string;
  /** Yöneticinin müdahale notu; listede vurgulu. */
  yonetici?: boolean;
}

export interface Ucret {
  tutar: number;
  para: "USD" | "TRY";
  durum: "bekliyor" | "onaylandi" | "odendi";
}

/*
 * Parçalı metin: muhabir metni bölüm bölüm (intro, text, PTC…) gönderiyor;
 * her parça Newsdesk'ten (düzelt ya da iade) sonra Script Editor'den geçiyor.
 * Muhabir PTC'yi çekimden önce çektiği için parçalar birbirini beklemiyor.
 * Bölüm türleri ve özellikleri sonra belirlenecek; şimdilik ad serbest.
 */
export type ParcaAsamasi = "muhabir" | "newsdesk" | "dil" | "tamam";
/*
 * Parçanın türü (kullanıcı: paketin metni yayındaki sırasıyla okunsun: Strap,
 * intro, metin ve içindeki röportajlar, stand). Eski parçada yok; adından
 * tahmin edilir (paketMetni.ts → parcaTuru).
 */
export type ParcaTuru = "intro" | "metin" | "roportaj" | "stand" | "gfx";
export interface MetinParcasi {
  id: string;
  ad: string;
  metin: string;
  asama: ParcaAsamasi;
  /** Newsdesk'in iade gerekçesi; muhabir yeniden gönderince kalkar. */
  iade?: string;
  /** Muhabirin son gönderdiği metin (kullanıcı kararı, aşama kutuları): editör ve dil denetmeni üzerine yazıyor, fark buna göre. */
  ilk?: string;
  tur?: ParcaTuru;
  /** Röportajda konuşmanın aslı (Türkçe, İngilizce…); metin alanı Arapça çevirisi. */
  asil?: string;
  /** Editörün ya da dil denetmeninin onaylarken muhabire kısa notu (isteğe bağlı; kullanıcı). Son not kalır. */
  not?: string;
  /** Parçayı düzelten (parcaUstlenme.ts): aşamasıyla; aşama değişince ya da süresi dolunca geçersiz. */
  ustlenen?: { kisiId: string; zaman: string; asama: ParcaAsamasi };
  /** Dil denetimini bitiren ve anı (dilGecmisi.ts: Script Editor'ün son 7 günü). Künye kişi başına tek iz tutuyor, parçayı söylemiyor. */
  dilDenetimi?: KunyeIzi;
  /*
   * Postayla geldi ya da kontrolü postayla geçti (kullanıcı: planlama dışında kimse sistemi kullanmasa da
   * aşamalar kayda geçsin; otomatik kayıt hata payı taşır, kimse sorumlu tutulmaz). `gecti`: kontrol
   * yapılmadan, video ya da slug postası gelince hazır sayıldı.
   */
  posta?: { zaman: string; gecti?: true };
}

/*
 * Paketin ek masrafı (kullanıcı: muhabir girer, Planlama "Yapıldı"yı
 * onaylayınca masraf da onaylanmış olur, künyeyle Muhasebe'ye gider).
 */
export type MasrafTuru = "cekim" | "ulasim" | "konaklama" | "harcirah" | "diger";
export const MASRAF_TURLERI: MasrafTuru[] = ["cekim", "ulasim", "konaklama", "harcirah", "diger"];
export interface Masraf {
  id: string;
  tur: MasrafTuru;
  tutar: number;
  /** Para biriminin adı (Muhasebe'nin tanımlarından ya da varsayılanlardan). */
  para: string;
  aciklama?: string;
  /**
   * Günlük kalem (kullanıcı: saha görevinde konaklama, kameraman gibi kalemler günlük giriliyor): günlük
   * tutar ve gün sayısı; `tutar` ikisinin çarpımı olarak saklanır, toplamlar ve Muhasebe onu sayar.
   */
  gunluk?: number;
  gun?: number;
  kisiId: string;
  zaman: string;
}

/*
 * Aşamanın izi (kullanıcı kararı: süre ve iade sayısı kaydedilsin): hareket
 * kaydı son 2000'le sınırlı, eski paketin "ne kadar sürdü, kaç kez döndü"sü
 * oradan kurulamazdı. Durak kimliğine göre; yazışta kendiliğinden
 * (asamaIzi.ts, veri.ts → kaydet), eylemler dokunmuyor.
 */
export interface AsamaIzi {
  /** Son girişin anı; aşamadan çıkınca kalkar. */
  giris?: string;
  /** Aşamada geçen toplam süre (milisaniye; dönüp yeniden girdiyse toplanır). */
  sure: number;
  /** Bu aşamadan geri gönderilen (iade, revizyon) iş sayısı. */
  iade?: number;
}

/*
 * Ekibe özel aşama notu (kullanıcı kararı: muhabir görmez, ayrı kayıt): paket
 * belgesinde olsaydı muhabir okurdu. Kısıtlı kişi koleksiyonu dinlemiyor,
 * kural okutmuyor (catch-all).
 */
/*
 * Rota tablosundan haber merkezi personelinin çalışma programı (kullanıcı: kayıtlı
 * personelin hangi gün, hangi saatte çalıştığı rotadan çekilsin; dönem başında ilk
 * açanın tarayıcısı doldursun). Dönem başına bir kayıt; kişi → gün → işe başlama
 * saati (İstanbul, "SS:DD"). Kayıtta günü olmayan kişi o gün çalışmıyor.
 */
export interface RotaProgrami {
  id: string;
  /** Tablonun sekmesi ("2026: NOV16-DEC13"); dönem değişince değişir. */
  sekme: string;
  bas: string;
  bit: string;
  kisiler: Record<string, Record<string, string>>;
  /** Kayıtlı kişiyle eşleşmeyen adlar (kişisel bilgi değil, rotadaki yazım). */
  eslesmeyen: string[];
  /** Rotadaki bütün personel, ünvanıyla (izinli günü olan da; kullanıcı: haber merkezi personeli rotadan çekilsin). */
  personel?: { ad: string; unvan: string; grup?: string }[];
  /** Kuralın sürümü (rotaProgrami.ts → ROTA_SURUMU); eskisi bir kez yeniden aktarılır. */
  surum?: number;
  kisiId: string;
  zaman: string;
}

export interface AsamaNotu {
  id: string;
  paketId: string;
  /** Aşama kutusunun kimliği (durak kimliği, "planlama", "gfx"…). */
  asama: string;
  kisiId: string;
  zaman: string;
  metin: string;
}

/*
 * "Yapılmadı"nın türü (kullanıcı: ziyaret iptal olunca muhabire verilen paket
 * muhabir raporunda yapılmayan sayılıyordu): "haber" haberin kendisi düştü,
 * muhabirden değil; "muhabir" muhabir yapamadı. Türsüz eski kayıt muhabir sayılır.
 */
/* "ertelendi": olay başka güne kaldı (kullanıcı); öneri yeni günün planına geçer (`ertelemeGunu`). */
export type YapilmamaNedeni = "haber" | "muhabir" | "ertelendi";

export interface Paket {
  /*
   * Saha görevinin ayrı işe dönüşen paketi: önerinin `saha.paketler` listesindeki numarası (1'den). Aynı önerinin
   * bu alanı taşıyan paketleri tek görevin işleri; masraf ortak, ilk giden görev postasında (takdir.ts → sahaGorevEpostasi).
   */
  sahaNo?: number;
  id: string;
  kod: string;
  planId?: string;
  /*
   * Planın günü, paketin üstünde kopya (kullanıcı: muhabire görev ve gün doğru gitsin). Kısıtlı muhabir planı
   * okuyamıyor; günü buradan biliyor. Yazışta kendiliğinden (kaydet → planGunuIsle), elle yazılmaz.
   */
  planGunu?: string;
  planBaslikId?: string;
  /*
   * Başlığın içindeki daha özel konunun paketi (kullanıcı: başlık genel
   * kalıyor, PKG başlığın en altında değil o gelişmenin hemen altında
   * görünsün). Gelişme başlıkta yoksa paket başlığın PKG'sinde görünür.
   */
  gelismeId?: string;
  baslik: string;
  sehir: Sehir;
  /*
   * Özel yayının paket talebi: in-house (Output müdürü dağıtıyor,
   * hazirlayanId) ya da dış muhabirden (muhabirId), son tarihli. Newsdesk
   * henüz yok: teslim edildiğinde "tamamlandi".
   */
  ozelId?: string;
  ozelKaynak?: "inhouse" | "dis";
  /*
   * Paketin günü: özel yayında son tarih, plansız görevde görevin günü, stok ve
   * feature paketinde teslim günü (Weekly kaleminden ya da Stok sayfasından;
   * eylemler.ts → paketTeslimGunu). Stok sayfası ve Yapılacaklar takibi ondan.
   */
  sonTarih?: string;
  hazirlayanId?: string;
  /** İşi yapan hazırlamaya başladığını işaretledi (görevlendirildi → hazırlanıyor). */
  ozelBasladi?: string;
  /**
   * Özel yayının dış muhabir paketi onaylandı ama görev henüz verilmedi:
   * onay görevlendirme sayılmıyor, Planlama ayrıca işaretliyor. O ana dek
   * muhabir paketi görmüyor. Eski kayıtta yok: muhabirliyse görevli sayılır.
   */
  ozelGorevBekliyor?: true;
  /** Özel yayının adı (Arapça): muhabir özel yayın kaydını okuyamıyor, işinin hangi yayın için olduğunu buradan görüyor. */
  ozelAd?: string;
  /*
   * Özel yayının içeriği hangi gün yayında (yayının gün aralığında). Teslim
   * günü (`sonTarih`) ondan ayrı: paket önceden hazırlanabiliyor. Paket o
   * günün Next Day planına bu günle giriyor.
   */
  yayinGunu?: string;
  /** Özel yayının içeriğinde yayın saati (GMT, "SS:DD"): günün saatli tablosunda o satırda (kullanıcı). */
  yayinSaati?: string;
  /**
   * Haftalıkta görevli paketin gelişmesine yapılan düzeltme (haftaMasa.ts → gorevGelismeleri); yoksa önerinin metni.
   * Muhabirin önerisi değişmez. Boş metin: satır haftalıktan çıkarıldı.
   */
  haftaGelismesi?: { metin: string; vurgu?: MetinVurgusu[] };
  /** Listede olmayan yer ("Diğer"; muhabir başka yere gidip oradan yapıyor): Arapça, elle; çıktıda şehrin yerine. */
  yer?: string;
  muhabirId?: string;
  /*
   * Muhabir henüz belli değil: "YER / strap / TBC". Sahte kişi kimliği
   * değil işaret, çünkü paketin muhabiri akışta görev ve bildirim alıyor.
   */
  muhabirTbc?: true;
  /*
   * Paketin yapılıp yapılmayacağı belli değil (kullanıcı: "TBC" tiki bunu söylesin, muhabir belli olabilir): planda
   * "YER / strap / ad TBC", PKG PROPOSAL'da durur; görev, posta ve üretim yok, plan onayı kabul saymaz. Kesinleşince
   * kalkar. Günü geçerse paket yapılmadı olarak kapanır, işaret kalır ki muhabirin sayılarına girmesin.
   */
  yapimTbc?: true;
  /*
   * Listede olmayan muhabir, elle yazılan ad (kullanıcı: paketi başka bir arkadaş yapmışsa ona da
   * gelebilsin). Kişi kaydı yok: görev, bildirim, ödeme almaz; çıktıda ve listelerde adıyla görünür.
   */
  muhabirAdi?: string;
  /*
   * In-house paket (kullanıcı: Planlama görevlendirmiyor, talep geçiyor; Output kendisi organize edip yapıyor,
   * Planlama yalnız plana ekliyor): muhabir yok, görev ve bildirim gitmez, performans ve muhasebeye girmez;
   * çıktıda şehrin yerine "INHOUSE" (etiketler.ts → paketYeri). Hazırlayanın adı bilinirse `muhabirAdi`.
   */
  inhouse?: true;
  /** Haftalık toplantının karar notu ve ek talebi (kalemden); muhabir görüyor. */
  kararNotu?: string;
  ekTalep?: string;
  aciklama: string;
  /** Strap'in (`vurgu`) ve açıklamanın biçimleri (metinVurgu.ts). */
  vurgu?: MetinVurgusu[];
  aciklamaVurgu?: MetinVurgusu[];
  tur: IcerikTuru;
  bicim?: Bicim;
  teslim?: string;
  yayin?: string;
  durum: PaketDurum;
  slug?: string;
  /*
   * Önerinin فكرة المعالجة ve المعالجة البصرية metni, planlamacı plana eklerken
   * isterse (kullanıcı): Next Day'de PKG satırının altında içeriden, italik.
   * Önerinin kendisinden kopya: plandan silinince öneri değişmez.
   */
  planIsleme?: string;
  planGorsel?: string;
  /** Yalnız "üretimde" iken anlamlı; adımlar `akis.ts`'te. */
  adim?: string;
  /** Üretime girdiği akış ve yapı sürümü; sonradan yayınlanan düzen bu pakete uygulanmıyor (yapi.ts). */
  akis?: { id: string; surum: number };
  /**
   * Sonradan eklenen yapılmış paket (kullanıcı: muhabir sözlü ya da yazışmayla "bu konuda şu tarihte
   * paket yaptım" der, planlamacı girer; muhabirin ekranında böyle bir düğme yok). Görev ve teslim
   * akışından geçmedi: performans ve rapor ölçümlerine girmez, plana ve stoğa bağlanmaz; muhasebede
   * ve Haberlerim'de iş olarak sayılır. `oneriId` alanına değil buraya: öneri "plana eklendi" olmasın.
   */
  /**
   * Teslim alındı, yayına hazırlanıyor (kullanıcı): video kontrolü geçince üretim biter, paket
   * tamamlanır (ödeme tahakkuku); Media Manager, montaj, seslendirme ve iNews haber merkezinin iç işi,
   * ayrıntısı tutulmaz. "Yayına hazır" işaretiyle kalkar. Muhabir bu iç aşamayı görmez.
   */
  hazirlaniyor?: true;
  yayinaHazir?: { kisiId: string; zaman: string };
  /** Teslimden sonra teknik sorunla (Media Manager) Newsdesk'in iadesi; performansa girmez, izde kalır. */
  teknikIadeler?: { kisiId: string; zaman: string; neden: string }[];
  /** İade edildiğinde ödemesi kapanmış ayda kalan iş: o günle sayılmaya devam eder, yeniden teslim ikinci kez sayılmaz. */
  kapanmisTeslim?: string;
  sonradan?: { kisiId: string; zaman: string; oneriId?: string };
  sahaGerekli: boolean;
  oneriId?: string;
  metin?: string;
  video?: string;
  /**
   * Video bağlantısının geldiği an (postadan geldiyse postanın saati). Videolar sayfası aktarımın
   * süresini (WeTransfer 7 gün) bununla sayar; hareket kaydı sınırlı, işlenme anı da postanınkinden geç olabilir.
   */
  videoZamani?: string;
  /**
   * Postadan kendiliğinden yazılan videonun bağlantısı: `video` hâlâ buysa aynı işe sonradan gelen bağlantı
   * yerine geçer (kullanıcı: muhabirin ilk postası alınıp kalmasın); elle girilen video değişmez.
   */
  videoPosta?: string;
  /** Parçalı metin durağında metnin bölümleri (yeni yol). */
  parcalar?: MetinParcasi[];
  /*
   * Üretim balonunda seçilen yol (uretim.ts): her aşamanın masası, editoryal
   * parçalar, gfx'in bitişi. Varsa akış kolun akışı yerine bundan kurulur.
   */
  uretim?: UretimYolu;
  /** Newsdesk'in video kontrolünde revizyon gerekçesi; muhabir yeni videoyu gönderince kalkar. */
  videoIade?: string;
  /*
   * Postayla videoyla birlikte gelen öbür bağlantılar (kullanıcı: muhabir paketle birlikte rushes da gönderiyor):
   * ana video `video`, bunlar paket sayfasında listede; "Ana video yap" yer değiştirir (eylemler.ts → anaVideoYap).
   */
  ekVideolar?: { url: string; rushes?: true; kisiId?: string; zaman: string }[];
  /** Bu pakete ait olmadığı söylenip kaldırılan video bağlantıları: postadan gelen video bir daha bu pakete yazılmasın. */
  reddedilenVideolar?: string[];
  /*
   * Postayla kendiliğinden geçen aşamalar (aşama kimliği → an, gönderen): aşama kutusunda "Posta yoluyla ·
   * otomatik", süresi kimseye yazılmaz (eylemler.ts → postaAsamalariniIsle).
   */
  postaIle?: Record<string, { zaman: string; kimden?: string }>;
  /** Haftalıkta şartlı kabul edildi: taslakta bu koşulla bekliyor, Next Day onayı kendiliğinden kabul etmiyor. */
  kosul?: string;
  /** Koşulun son günü (kalemden): geçince bekleyenler listesinde kırmızı. */
  kosulSon?: string;
  /** Aşama başına süre ve iade (asamaIzi.ts). */
  asamaIzi?: Record<string, AsamaIzi>;
  klipKodu?: string;
  ucret?: Ucret;
  /** Tamamlanan pakete Newsdesk'in verdiği nitelik puanı (1–5); ölçütü birimle netleşecek. */
  nitelik?: number;
  /*
   * Performans ölçüm noktaları kaydın kendisinde: hareket kaydı sınırlı
   * tutuluyor, eski işin göstergesi onunla birlikte silinmesin.
   */
  /** Muhabire görevin verildiği an ("görev verildi" adımı). */
  gorevZamani?: string;
  /** Muhabirin kendi payını bitirdiği an (video bağlantısı geldi). */
  muhabirTeslimi?: string;
  /** Metnin kontrolden düzeltmeye kaç kez döndüğü. */
  duzeltmeSayisi?: number;
  /** Yöneticinin müdahalesi: her listede rozetli ve başta. */
  oncelikli?: boolean;
  /*
   * Toplantıda reddedildi: paket iptal, ama kayıt silinmiyor; "Reddedilen
   * paketler" listesinde ve muhabirin sayfasında duruyor. Haber planda
   * paketsiz kalıyor.
   */
  reddedildi?: { zaman: string; kisiId: string };
  /*
   * Newsdesk teslim alınan paketi gerekçesiyle reddetti (kullanıcı): paket
   * "tamamlandı"da kalır ama Muhasebe saymaz, ödeme yapılmaz. Sonra ne
   * olacağı henüz kararlaştırılmadı; Newsdesk geri alabilir.
   */
  newsdeskRed?: { zaman: string; kisiId: string; gerekce: string };
  /*
   * Planlanan ama yayınlanmayan paket Planlama'nın stoğuna döndü (kullanıcı):
   * kimin, hangi plandan, neden. Paket stok paketi oldu, plandan çıktı.
   */
  stogaDondu?: { zaman: string; kisiId: string; planId: string; sebep?: string };
  /*
   * Takdir postası muhabire gitti (src/takdir.ts); bildirim sayfasında "gönderildi", ikinci kez seçili gelmez.
   * Konu ve metin gönderildiği haliyle (kullanıcı: görevlendirmede muhabire ne söylendiği sonradan
   * görülsün; gorevBilgisi.ts). Bu kayıttan önce gidenlerde yalnız an var.
   */
  takdirBildirimi?: { zaman: string; kisiId: string; konu?: string; metin?: string };
  /*
   * Muhabirin "yapıldı" ya da sebebiyle "yapılmadı" işareti, yetkilinin
   * onayını bekliyor. Onaylanınca yapıldı paketi kapatır (tamamlandı),
   * yapılmadı iptal eder ve `yapilmadi`'ya geçer; geri çevrilince silinir.
   */
  isaret?: { tur: "yapildi" | "yapilmadi"; zaman: string; kisiId: string; sebep?: string; neden?: YapilmamaNedeni; ertelemeGunu?: string };
  masraflar?: Masraf[];
  /** Masrafların onayı: "Yapıldı"nın onayıyla birlikte, ya da üretimden biten pakette ayrıca. Sonra masraf değişmez. */
  masrafOnayi?: { kisiId: string; zaman: string };
  /*
   * Başka muhabire verildi: paket iptal, yerine yeni muhabire teklif açıldı
   * (`oneriId`). Eski muhabirin geçmişinde iz olarak kalıyor.
   */
  devredildi?: { muhabirId: string; oneriId: string; zaman: string; kisiId: string };
  /** Onaylanmış "yapılmadı": Yapılmayan paketler listesinde sebebiyle. */
  yapilmadi?: { sebep: string; zaman: string; kisiId: string; onaylayan: string; neden?: YapilmamaNedeni; ertelemeGunu?: string };
  /*
   * Üretimdeyken ertelendi (kullanıcı: "yapılmadı, ertelendi diye işaretleyebiliyor muyum"): paket kapanmaz, gelen
   * metin ve notlar durur; yeni gün `sonTarih`'te, rozet buradan (eylemler.ts → uretimdekiPaketSonucu).
   */
  ertelendi?: { gun: string; kisiId: string; zaman: string; sebep?: string };
  /*
   * Elle iptal (kullanıcı: paket her aşamada iptal edilebilsin, sebep isteğe
   * bağlı; iptal edilen arşive kalksın): kim, ne zaman, neden. Paket sayfasında
   * satır, Paketler'in arşivinde "iptal" sonucu (eylemler.ts → paketIptalEt).
   */
  iptal?: { kisiId: string; zaman: string; sebep?: string };
  /** Haftalık toplantıda kabul edilen kalemden doğduysa: "Haftalık plandan" rozeti. */
  haftalikKalemId?: string;
  /*
   * Stok haberi: bir Next Day planına bağlı olmadan üretiliyor (feature,
   * ekonomi, günü olmayan haber). Bitince stokta bekliyor; bir plana
   * seçilip plan Newsdesk'e devredilince yayınlanmış sayılıyor.
   */
  stok?: boolean;
  /** Künye: adımı yapanlar (kunye.ts). Parçalı metinde bir rolde birden çok kişi olabilir. */
  kunye?: Partial<Record<KunyeRolu, KunyeIzi[]>>;
  /*
   * Plansız görev (kullanıcı): Planlama (ileri tarihe de) ya da Newsdesk
   * (yalnız o gün) muhabire bir plana eklemeden paket görevi veriyor. Stokta
   * takip ediliyor; muhabir "Yapıldı"yla kapatıyor, bitince stokta. Gün
   * `sonTarih`'te. Masa akışına ve "Üretime al"a girmiyor.
   */
  gorev?: { veren: string; zaman: string };
  /*
   * Ekonomi, Program, Spor görev talep ediyor; Planlama onaylayınca göreve
   * dönüyor (taslak → onaylı, `gorev`). Onaya dek muhabir görmüyor.
   */
  gorevTalebi?: { kisiId: string; birim: BirimId; zaman: string; red?: { kisiId: string; zaman: string; gerekce?: string } };
  /** Paketin süresi: 3:20. */
  sure?: string;
  /** Yayına çıktığı Next Day planı ya da (dosya paketi) özel yayın; masanın takibindeki pakette yayınlayan masa. */
  yayinlandi?: { planId?: string; ozelId?: string; tarih: string; masa?: BirimId; kisiId?: string };
  /*
   * Masanın takibi (kullanıcı): Planlama'nın masaya (Ekonomi, Program, Spor)
   * sorduğu, masanın "Uygundur" dediği öneride görevlendirilen paket masanın
   * kendi yayını için. Planlama'nın planlarına, stoğuna ve onay kuyruğuna
   * girmiyor; muhabir teslim ediyor ("Yapıldı"), masa "Yayınlandı" ya da
   * sebebiyle "Yayınlanmadı" diye kapatıyor (masaTakibi.ts).
   */
  masaTakibi?: BirimId;
  /** Planlamacı görevi verirken "Haber merkezi (stok)" seçti: birim "Uygundur" demiş olsa da masanın takibine geçmez. */
  haberMerkezine?: true;
  /**
   * Haftalık planlamacının program/ekonomi/spor işi (haftalik.ts → planlamaciMasaIsi) şartlı kabulle
   * doğdu: şart onaylanınca görevi onaylayan verir ve paket masanın takibine geçer (paketDurum).
   */
  planlamaciGorevi?: true;
  /** Programlar'ın bir programının bölümüne aktarıldı (programMasasi.ts): program ve bölümün günü. */
  programBolumu?: { programId: string; tarih: string };
  /** Masa yayınlamadı: muhabir teslim ettiyse paket tamamlanmış sayılır (Muhasebe sayar), etmediyse iptal. */
  yayinlanmadi?: { sebep: string; zaman: string; kisiId: string };
  notlar: Not[];
  olusturma: string;
  guncelleme: string;
}

/* --- Haftalık plan: Perşembe toplantısında kesinleşen Cumartesi–Cuma gündemi --- */

/*
 * Kurumun haftalık çıktısındaki (الأجندة الأسبوعية) düzen: haftanın ana
 * dosyaları, sonra gün gün gündem. Gündemde her kalem bir dosyanın
 * (merkezi başlık havuzundaki başlık) altında; Next Day'e aktarılınca aynı
 * başlığa düşüyor, havuz ikiye bölünmüyor. Günü olmayan kalem zamana bağlı
 * olmayan (stok) dosyada: feature, ekonomi, program önerileri.
 */
export const HAFTA_DURUMLARI = ["hazirlik", "toplantida", "kesinlesti"] as const;
export type HaftaDurum = (typeof HAFTA_DURUMLARI)[number];

/*
 * Toplantı kararı. "bilgi" paketsiz takip: haber Next Day'e yalnız gelişme
 * olarak geçer, paket istenmez. "nextday": paket Next Day'e PKG PROPOSAL
 * olarak geçer, kararı o günün planı hazırlanırken verilir (kullanıcı).
 * "ret" ekranda "Plandan kaldır": kesinleşince kalem plandan çıkar.
 */
export const KARARLAR = ["bekliyor", "kabul", "sartli", "bilgi", "ret", "nextday"] as const;
export type Karar = (typeof KARARLAR)[number];
/*
 * Retin hazır nedenleri (kullanıcı: retler sınıflandırılsın, raporda görseli olsun). Haber merkezinde
 * önerinin geri çevrilme sebepleri; "diger"de gerekçe metni zorunlu. Sıra formdaki sıra.
 */
export const RET_NEDENLERI = ["haberDegeri", "tekrar", "zamanlama", "dogrulama", "gorsel", "erisim", "masraf", "kapasite", "ajans", "kapsam", "diger"] as const;
export type RetNedeni = (typeof RET_NEDENLERI)[number];

/** Haftanın ana dosyası (أهم ملفات الأسبوع): başlık ve bir paragraf durum özeti. */
export interface AnaKonu {
  id: string;
  /** Başlığın yazısı (çıktı bunu basıyor); havuzdan seçildiyse havuzdaki adı. */
  baslik: string;
  /** Merkezi başlık havuzundaki dosya: ana dosya da gündemle ve Next Day'le aynı başlığı kullansın. Eski kayıtta boş. */
  baslikId?: string;
  metin: string;
}

export interface Gorus {
  kisiId: string;
  zaman: string;
  metin: string;
}

/*
 * Ön inceleme: stok öneri toplantıdan önce o kolun yöneticisine gidiyor.
 * Yönetici görüş yazıyor ya da gerekçeyle reddediyor; reddedilen
 * gündemden düşüyor, kabul kararı yine toplantıda.
 */
export interface OnInceleme {
  durum: "gonderildi" | "reddedildi";
  gonderen: string;
  zaman: string;
  gorusler: Gorus[];
  reddeden?: string;
  gerekce?: string;
}

export type TeamUyesi = ({ kisiId: string } | { ad: string }) & { gorev?: string };

export interface HaftalikKalem {
  id: string;
  /** Boşsa zamana bağlı olmayan (stok) dosyada. */
  tarih?: string;
  /** Dosya: merkezi başlık havuzundaki başlık. */
  baslikId?: string;
  /** Olayın kısa adı; çıktıda "ad - yer / metin". */
  baslik?: string;
  yer?: string;
  metin: string;
  /** Metnin ve Strap'in biçimleri (metinVurgu.ts); Next Day'e gelişmeyle ve paketle geçer. */
  vurgu?: MetinVurgusu[];
  strapVurgu?: MetinVurgusu[];
  tur: IcerikTuru;
  /** Çıktıdaki biçim satırı: PKG + LIVE. */
  bicimler: Bicim[];
  /** Paket önerisinin başlığı (strap): çıktıda "PKG" altında "YER / strap / muhabir". */
  paketBasligi?: string;
  /*
   * "Paket iste" (kullanıcı: paket isteniyor ama henüz belirlenmedi): Strap'siz de paket önerisi; Strap
   * yerinde TBC, karar bekler, kabul edilince Next Day'e TBC başlıklı PKG olarak geçer, Strap orada yazılır.
   */
  paketIstendi?: true;
  muhabirler: string[];
  /** Muhabir henüz belli değil (TBC); Next Day'e geçen pakete de taşınıyor. */
  muhabirTbc?: true;
  /** Paketin yapılıp yapılmayacağı belli değil (Paket.yapimTbc); Next Day'e geçen pakete taşınır. */
  yapimTbc?: true;
  /*
   * In-house PKG (Paket.inhouse): muhabir yok, görev postası yok, yer "INHOUSE"; Next Day'e geçen pakete
   * taşınır. Hazırlayanın adı bilinirse `muhabirAdi`.
   */
  inhouse?: true;
  muhabirAdi?: string;
  /*
   * Toplantıda kararla birlikte söylenen: karar notu (neden, nasıl) ve ek
   * talep (eklenecek röportaj, görüntü…). Çıktıdaki sarı nottan ayrı; kesinleşince
   * pakete geçiyor, muhabir görüyor. Ret notu öneriye gerekçe olarak gidiyor.
   */
  kararNotu?: string;
  /** Toplantıdaki retin hazır nedeni; kesinleşince öneriye geçer. */
  retNedeni?: RetNedeni;
  /** Önerisiz kalemde görevlendirme postasının programı (öneri varsa program öneride: oneriProgramiSec). */
  programId?: string;
  ekTalep?: string;
  /*
   * Şartlı kabulün koşulu ("teyit gelirse", "konuk bulunursa"): toplantıda
   * karar o an verilemiyor. Kesinleşince paket taslak ve bu koşulla açılıyor;
   * muhabir ön bilgi alıyor, görev ancak Planlama onaylayınca.
   */
  kosul?: string;
  /*
   * Koşulun son günü (isteğe bağlı; kullanıcı ajanı: şartlı kabul unutulup
   * haftalarca taslakta kalıyordu). Kendiliğinden karar vermez, yalnız
   * bekleyenler listesinde sıralar ve geçince kırmızı gösterir.
   */
  kosulSon?: string;
  /*
   * "Stok ve programlar" kaleminin (günü olmayan) teslim günü (kullanıcı: stok
   * ve feature zamana bağlı olmayabilir ama teslim süresi mutlaka belirlenir,
   * takip ona göre). Kesinleşince doğan paketin `sonTarih`'i olur; günü olan
   * kalemde paketin günü zaten kalemin günü.
   */
  teslimGunu?: string;
  /** Çıktıda sarı vurgulu not. */
  not?: string;
  oneriId?: string;
  /** Aylık plandan gündeme alındıysa o olay: aylıkta "gündemde" görünsün, ikinci kez alınmasın. */
  aylikOlayId?: string;
  /** Kalemin karşıladığı olay günü: kalem başka güne taşınsa da eşitleme onu tanır, eski gününe yenisini açmaz. */
  aylikGun?: string;
  /** Olaydan en son alınan hal: kalemde bundan farklı alan Planlama'nın kendi yazdığıdır, eşitleme ezmez (aylik.ts → uclu). */
  aylikSon?: import("./aylik").OlayKalemi;
  /** Gündeme alınırken istenmeyenler. */
  aylikHaric?: import("./aylik").AylikParca[];
  karar: Karar;
  onInceleme?: OnInceleme;
  /** Kabul edilip aktarılınca: Next Day planı ve doğan paket. */
  aktarim?: { planId?: string; paketId?: string };
  /*
   * Paket kaleminin gelişmesi (kullanıcı: Next Day'deki gibi başlığın altında gelişme, birden çok PKG, PKG
   * sürüklenip gelişmenin altına; bağlar tutarlı ilerlesin): aynı gün ve dosyadaki gelişme kalemi. Kalem
   * yapısı değişmedi (eski kayıt dönüştürülmez): metni olan paketli kalem kendi gelişmesi; bağlı paket
   * kaleminin metni paketin açıklaması. Next Day'e aktarılınca paket o gelişmenin altına (Paket.gelismeId).
   */
  gelismeKalemId?: string;
  /*
   * Görevlendirme postası gönderildi (takdir.ts, Weekly ⋯ › Kabul edilen paketler).
   * Paket henüz doğmamış olabiliyor (günü gelince Next Day'e geçiyor): iz kalemde,
   * doğan pakete de taşınıyor; Next Day'in bildirim sayfası onu "gönderildi" görür.
   */
  takdirBildirimi?: { zaman: string; kisiId: string; konu?: string; metin?: string };
  /*
   * Bağlı olduğu kesinleşmeden (günsüzde Stok'un) sonra açılan kalem (kullanıcı: kesinleşmiş haftada da karar
   * verilir): Stok tablosunda "Sonradan eklenenler"de kalır, çıktıya girmez (stokTablosu.ts → sonradanMi).
   */
  sonradan?: true;
  /*
   * Next Day gelişmesinin alanları (kullanıcı: haftalıktaki gün gündemi Next Day'in
   * başlık altıyla birebir aynı yetenekte olsun): saat (metnin sonunda "12G"),
   * Schedule, Teams, kaynak ve muhabirin o günkü yeri. Next Day'e geçerken gelişmeye
   * ve başlığın muhabirine taşınır.
   */
  saat?: string;
  program?: ProgramSatiri[];
  teams?: TeamUyesi[];
  muhabirYerleri?: Record<string, string>;
  kaynakTuru?: KaynakTuru;
  kaynakAdi?: string;
  /*
   * Next Day formlarının kalan alanları (kullanıcı: Weekly'nin gün günü Next Day'le tamamen aynı): gelişmenin
   * öneren muhabiri, ULAY+SOT ve in-house takibi; paketin teslimi, yayın saati, slug'ı ve saha işareti.
   * `inhouse` paketin in-house'u olduğu için gelişmeninki ayrı adla.
   */
  onerenId?: string;
  ulaySot?: true;
  inhouseTakip?: true;
  /** ISO; doğan paketin teslimi. */
  teslim?: string;
  /** "SS:DD", kalemin gününde. */
  yayinSaati?: string;
  slug?: string;
  sahaGerekli?: true;
}

/*
 * Günün dosyası Next Day'in başlığı gibi (kullanıcı): başlığın muhabirleri (yer ve
 * muhabire not), TBC ve LIVE. Kayıt gün + dosya başına; Next Day'e geçerken başlığa.
 */
export interface HaftaDosyasi {
  /** "" Stok ve programlar. */
  tarih: string;
  baslikId: string;
  muhabirler: PlanMuhabiri[];
  muhabirTbc?: true;
  live?: true;
  /** Gelişmeye bağlanmamış ekip ve Schedule (PlanBasligi'ndeki gibi). */
  teams?: TeamUyesi[];
  program?: ProgramSatiri[];
}

export interface HaftalikPlan {
  id: string;
  /** Haftanın Cumartesi'si. */
  baslangic: string;
  durum: HaftaDurum;
  /**
   * Stok ve programların (günsüz kalemler) kendi toplantısı ve kesinleşmesi (kullanıcı: süreç Stok
   * sayfasından, Weekly'den ayrı). Yoksa eski kayıt: Weekly'yle birlikte (haftalik.ts → stokPlanDurumu).
   */
  stokDurum?: HaftaDurum;
  /** Kesinleşen haftanın son postayla gönderimi (planGonder.ts). */
  gonderildi?: PlanGonderimi;
  anaKonular: AnaKonu[];
  kalemler: HaftalikKalem[];
  /**
   * Bu haftada eklenen ya da seçilen dosyalar (havuzdaki başlıklar). Haftanın
   * dosya seçimleri yalnız bunları gösteriyor: her hafta boş başlıyor, eski
   * haftaların dosyaları önüne gelmiyor (haftalik.ts → haftaninDosyalari).
   */
  dosyalar?: string[];
  /*
   * Günün gündemine eklenen canlı yayınlar ve nafizeler (kullanıcı: haftadan
   * günün gündemine canlı yayın ve nafize eklensin). Karar beklemez; hafta
   * kesinleşince ya da o günün Next Day planı açılınca oraya geçer (canlı
   * "مباشر"a, dosyası varsa başlığın LIVE'ına da; nafize dosyasının başlığının altına).
   */
  canlilar?: HaftaCanli[];
  nafizeler?: HaftaNafize[];
  dosyaBilgileri?: HaftaDosyasi[];
  /*
   * Plandan çıkarılan gelişmelerin önerileri (kullanıcı: çıkarılan gelişmenin önerisi reddedilmesin, açık
   * kalsın): kesinleşme gündeme alınmamış açık önerileri reddederken bunlara dokunmaz.
   */
  acikKalanlar?: string[];
  /** Aylık olay → gündeme alınırken görülen günleri: seçilmeyen ya da silinen gün eşitlemede geri gelmez. */
  aylikGunler?: Record<string, { gunler: string[]; satirsiz?: true }>;
  /** Bu hafta alınmayacak aylık olaylar (kullanıcı: "almıyoruz" denebilsin). */
  aylikAlinmayan?: string[];
  olusturan: string;
  olusturma: string;
}

export interface HaftaCanli {
  id: string;
  tarih: string;
  baslikId?: string;
  /** Bağlandığı gelişme kalemi (CanliYayin.gelismeId'ye geçer). */
  gelismeKalemId?: string;
  konu: string;
  yer: string;
  /** GMT "SS:DD"; boşsa çıktıda TBC. */
  saat?: string;
  muhabirId?: string;
  aciklama?: string;
  notlar?: string;
  /** Next Day'e geçince o plan: sonraki düzeltme oraya gitmez, kalem kilitlenir. */
  aktarim?: { planId: string };
}

export interface HaftaNafize {
  id: string;
  tarih: string;
  /** Dosya (havuzdaki başlık): Next Day'de o başlığın altına girer. */
  baslikId: string;
  saat?: string;
  bitis?: string;
  yer: string;
  sunucular?: NafizeSunucusu[];
  sunucu?: NafizeSunucusu;
  konuklar: (string | NafizeKonugu)[];
  muhabirler?: string[];
  aktarim?: { planId: string };
}

/* --- Aylık ve özel planlar: Next Day'e karışmayan ayrı kayıtlar. --- */

export interface PlanKalemi {
  id: string;
  tarih?: string;
  baslik: string;
  tur: IcerikTuru;
  ulke?: Ulke;
  onayli: boolean;
}

/*
 * Aylık plan kurumun "الخطة الشهرية المتوقعة" belgesinin kaydı: ayın olayları,
 * her birinde gün gün önerilen kapsam, etiket, ekip ve görev. Takvimden ayrı
 * (takvim not gibi), Next Day'le bağı yok: olaylar Weekly'de yeniden
 * değerlendirilmek üzere öneri olarak duruyor (aylik.ts → haftayaDusenler).
 * Özel yayın işaretli olay Özel yayın bölümünde öneri; açılınca onaya tabi.
 */
export const AYLIK_SATIR_TURLERI = ["pkg", "live", "walktalk", "rebroadcast", "nafize", "konuk", "grafik", "diger"] as const;
export type AylikSatirTuru = (typeof AYLIK_SATIR_TURLERI)[number];
export const AYLIK_ETIKETLERI = ["inhouseOutput", "inhouseInput", "disGorev", "ozel", "ekonomi", "news", "yeniSabah"] as const;
export type AylikEtiketi = (typeof AYLIK_ETIKETLERI)[number];
/*
 * Olayda yapılacak iş (kullanıcı: DEPLOYMENT kategori değil; muhabirlerin yanında Deployment, Live, PKG tikle
 * seçilsin). Eski kayıtta "disGorev" etiketi: okuma `aylik.ts → olayIsleri`.
 */
export const AYLIK_ISLERI = ["deployment", "live", "package"] as const;
export const AYLIK_GOREV_TURLERI = ["dis", "ic"] as const;
export type AylikGorevTuru = (typeof AYLIK_GOREV_TURLERI)[number];
export type AylikIsi = (typeof AYLIK_ISLERI)[number];
export const AYLIK_KATEGORILERI = AYLIK_ETIKETLERI.filter((e) => e !== "disGorev");
export const AYLIK_EKIP_GOREVLERI = ["muhabir", "kameraman", "sunucu", "yapimci"] as const;
export type AylikEkipGorevi = (typeof AYLIK_EKIP_GOREVLERI)[number];

export interface AylikSatir {
  id: string;
  tur: AylikSatirTuru;
  /** İçerik (Arapça); boşsa yalnız türün kodu. */
  metin: string;
  tbc?: true;
}
export interface AylikGun {
  tarih: string;
  satirlar: AylikSatir[];
}
export interface AylikEkip {
  /** Yerleşik görev ya da serbest Arapça adı (özel yayının ekibindeki gibi); yazısı `aylik.ts → aylikGorevAdi`. */
  gorev: AylikEkipGorevi | (string & {});
  kisiId?: string;
  /** Kayıtta olmayan (serbest çalışan…) kişinin Arapça adı. */
  ad?: string;
  tbc?: true;
}
export interface AylikOlay {
  id: string;
  /** Şablonun 2. bölümünde olay ya da "أيام دولية" (uluslararası gün); yoksa olay. */
  tur?: "olay" | "gun";
  /** "ÜLKE / ŞEHİR", Arapça, serbest. */
  yer?: string;
  baslik: string;
  tarih: string;
  bitis?: string;
  /** Günler kesin değil, takdiri (kullanıcı: aylık planda bazen tam belli olmuyor): her yerde "DATE TBC". */
  tarihTbc?: true;
  aciklama?: string;
  /** "وتكمن أهمية…" paragrafı. */
  onem?: string;
  /** Belgenin başındaki "Ana kapsamlar" listesinde; kısa plan cümlesi. */
  anaKapsam?: true;
  anaOzet?: string;
  etiketler: AylikEtiketi[];
  /** "مدة التغطية": kapsamın süresi olayın günlerinden geniş olabilir (seçim öncesi günler). */
  kapsamBas?: string;
  kapsamBit?: string;
  gunler: AylikGun[];
  ekip: AylikEkip[];
  isler?: AylikIsi[];
  /** Görevlendirme, yurt dışı ya da yurt içi (kullanıcı: External / Internal ayrımı); eski kayıtta türü yok. Belgenin sonundaki tablo bundan. */
  gorev?: { tur?: AylikGorevTuru; gidis?: string; donus?: string };
  not?: string;
  /** Eski tek bağlantı; okuma `aylik.ts → olayBaglantilari`, kaydederken listeye geçer. */
  baglanti?: string;
  /** Birden çok bağlantı (kullanıcı: bir olayın birkaç kaynağı oluyor). */
  baglantilar?: string[];
  /** Yıllık plandan alındıysa o olay (aylık.ts; yıllıkta "aylıkta" işareti, takvimde tek şerit). */
  yillikOlayId?: string;
  /** Özel yayın olarak açıldıysa o yayın. */
  ozelId?: string;
}

/*
 * Programlar biriminin programları (kullanıcı: programa yeni program eklensin,
 * günleri girilsin, yapılan paketler bu programlara aktarılsın). Bölüm ayrı
 * kayıt değil: program günlerinden açılıyor (programMasasi.ts → haftaninBolumleri),
 * içerik pakete yazılıyor (`Paket.programBolumu`).
 */
export interface ProgramTanimi {
  id: string;
  /** Programın adı, Arapça (içerik). */
  ad: string;
  /** Yayın saati "SS:DD", 24 saat. */
  saat?: string;
  /** Süre, dakika. */
  sure?: number;
  /** Yayın günleri: haftanın Cumartesi'den sırası (0 Cumartesi … 6 Cuma). */
  gunler: number[];
  pasif?: boolean;
  olusturan: string;
  olusturma: string;
}

export interface AylikPlan {
  id: string;
  ay: string;
  durum: "hazirlik" | "onayli";
  /** Eski düz liste (ilk taslak); yeni plan olaylarla. */
  kalemler: PlanKalemi[];
  olaylar?: AylikOlay[];
  onay?: { kisiId: string; zaman: string };
  /** Planın sorumlusu (kullanıcı: plan başına tek kişi); yönetici takviminin eksik hatırlatması ona. */
  sorumluId?: string;
}

/*
 * Yıllık plan (kullanıcı: aylık plana benzer; kurumun şablonu yok): yıl → olay.
 * Aylıktaki gün gün kapsam, ekip ve görevlendirme yok; onlar olay aylığa
 * alınınca aylıkta doldurulur (`AylikOlay.yillikOlayId`). Yıllıkta günü çoğu
 * zaman belli değil: yalnız ayı (`yalnizAy`, tarih ayın ilk günü) ya da DATE TBC.
 */
export interface YillikOlay {
  id: string;
  baslik: string;
  /** "ÜLKE / ŞEHİR", Arapça, serbest. */
  yer?: string;
  tarih: string;
  bitis?: string;
  /** Günü belli değil, yalnız ayı (bitiş varsa o da ay); tarih ayın ilk günü. */
  yalnizAy?: true;
  tarihTbc?: true;
  aciklama?: string;
  onem?: string;
  anaKapsam?: true;
  anaOzet?: string;
  etiketler: AylikEtiketi[];
  baglantilar?: string[];
  not?: string;
}

export interface YillikPlan {
  id: string;
  /** "2027" */
  yil: string;
  durum: "hazirlik" | "onayli";
  olaylar: YillikOlay[];
  onay?: { kisiId: string; zaman: string };
  sorumluId?: string;
}

/*
 * Özel yayın: başlık, gün (ya da aralık), genel planın paragrafı; altında
 * nafizeler (konuklu canlı yayın), paket talepleri (Paket, ozelId), diğer
 * talepler (grafik…), dış görevlendirmeler (Gorevlendirme, ozelId) ve
 * hazırlık maddeleri. Süreç günlerce sürüyor ve plan bitince takip
 * unutuluyordu: her kalemin kendi durumu ve izi var (kim, ne zaman, ne
 * yaptı, not), özet yapılanı ve yapılacağı ondan sayıyor.
 */
export interface OzelIz {
  kisiId: string;
  zaman: string;
  olay: "eklendi" | "duzenlendi" | "durum" | "not";
  /** Olay "durum"sa yeni durum (kalemin kendi durum listesinden). */
  durum?: string;
  /** Notun düştüğü aşama (kontrol listesinin satırı); yoksa kalemin genel notu. */
  asama?: string;
  not?: string;
}

/*
 * Nafizenin aşamaları sırayla işaretleniyor (kontrol listesi): onay (tek
 * başına ya da planın onayıyla), Satdesk rezervasyonu (yazışma ve işlemler
 * aşamanın notunda), yer hazır, yayınlandı. Durum son işaretlenen aşama.
 * Konuklar bundan bağımsız, sırasız ayarlanıyor.
 */
export const NAFIZE_DURUMLARI = ["planlandi", "onayli", "rezervasyon", "hazir", "yapildi", "iptal"] as const;
export type NafizeDurum = (typeof NAFIZE_DURUMLARI)[number];
export const KONUK_DURUMLARI = ["aday", "davetEdildi", "teyitli", "iptal"] as const;
export type KonukDurum = (typeof KONUK_DURUMLARI)[number];

/** Konuk koordinatörüyle belirlenen konuk; ad ve unvan Arapça. */
export interface Konuk {
  id: string;
  ad: string;
  unvan?: string;
  yer?: string;
  durum: KonukDurum;
}

/** Nafize (نافذة): özel yayın içindeki konuklu canlı yayın; muhabir sahada ya da dış muhabir. */
export interface Nafize {
  id: string;
  konu: string;
  tarih: string;
  saat?: string;
  yer?: string;
  muhabirId?: string;
  muhabirTbc?: true;
  konuklar: Konuk[];
  durum: NafizeDurum;
  iz: OzelIz[];
}

export const TALEP_DURUMLARI = ["acik", "suruyor", "tamam", "iptal"] as const;
export type TalepDurum = (typeof TALEP_DURUMLARI)[number];

/*
 * Paket önerisi: özel yayının içinde, genel önerilerden ayrı. Yazılınca
 * paket doğmuyor; onaylanınca (tek başına ya da planın onayıyla) Paket
 * açılıyor ve görev muhabire ya da Output'a o an gidiyor. Aşama notları
 * burada (paketin ilerleyişi de izine düşüyor).
 */
export interface OzelPaketOnerisi {
  id: string;
  baslik: string;
  aciklama: string;
  kaynak: "inhouse" | "dis";
  muhabirId?: string;
  sonTarih?: string;
  tur: IcerikTuru;
  bicim: Bicim;
  durum: "oneri" | "onaylandi";
  paketId?: string;
  iz: OzelIz[];
}

/*
 * Özel yayının yapılacak işi: hazırlık maddesi ve grafik gibi birime düşen
 * talep artık tek madde (kullanıcı: talepler ve hazırlık ayrı listelerde
 * ikisi de aynı işi görüyordu). Günü verilirse günlük programda o günün
 * altında; birimi verilirse o birime bildirim gidiyor.
 */
export interface OzelMadde {
  id: string;
  metin: string;
  tamam: boolean;
  gun?: string;
  birim?: BirimId;
  iz?: OzelIz[];
}

/** Grafik ve öbür talepler (eski düzen): elle; istenirse bir birime (bildirim ona) ve son tarihle. */
export interface OzelTalep {
  id: string;
  metin: string;
  birim?: BirimId;
  sonTarih?: string;
  durum: TalepDurum;
  iz: OzelIz[];
}

/*
 * Planın aşamaları kontrol listesi: planlama tamam (onayda), onaylandı,
 * uygulama tamam, yayına hazır. Durum son işaretlenen aşama; her biri ayrı
 * işaretleniyor, kim ve ne zaman planın izinde.
 */
export const OZEL_SIRASI = ["hazirlik", "onayda", "onayli", "uygulandi", "hazir"] as const;
export type OzelDurum = (typeof OZEL_SIRASI)[number];

export interface OzelYayin {
  id: string;
  ad: string;
  tarih: string;
  /** Çok günlü yayında son gün. */
  bitis?: string;
  /** Genel olarak nasıl bir yayın planlandığı (Arapça paragraf). */
  aciklama?: string;
  /** Yayının şehri, Arapça (kullanıcı: Weekly'de "ŞEHİR / plan"); listede olmayan yer de yazılır. */
  sehir?: string;
  /*
   * Günün genel planı (kullanıcı: günden güne değişebilir; varsayılan yayının genel planı,
   * değiştirilebilsin). Yalnız değiştirilen günler; boşsa o gün `aciklama`.
   */
  gunPlanlari?: Record<string, string>;
  /**
   * Gün gün SCHEDULE (kullanıcı: Yapılacaklar'da; belgede ekibin altında, Next Day gelişmesinin
   * Schedule biçiminde "SAAT / olay"). Grafik malzemesi SCHEDULE'dan (klip kodu) ayrı.
   */
  programlar?: Record<string, ProgramSatiri[]>;
  /** Genel bakış tablosunun bölüm sırası (kullanıcı: sürükle-bırakla); yoksa varsayılan (OzelYayin.tsx → GENEL_SIRA). */
  genelSira?: string[];
  /** Yoksa hazırlık (eski kayıt). */
  durum?: OzelDurum;
  /** Yapılacaklar: hazırlık maddeleri ve eski "diğer talepler" tek listede (OzelMadde). */
  hazirlik: OzelMadde[];
  nafizeler?: Nafize[];
  /** Eski düzen: açılış işi maddeye çeviriyor (eylemler.ts → ozelTalepleriMaddeyeCevir). */
  talepler?: OzelTalep[];
  paketOnerileri?: OzelPaketOnerisi[];
  /*
   * Yayının ekibi (kullanıcı: özel plana "Ekip ekle"; belgede genel plandan sonra
   * "الفريق" başlığıyla, nafize gibi kalın etiketli satırlar). Görev serbest Arapça
   * metin (المنتج التنفيذي، المخرج…), kişiler kayıtlı kişi ya da elle ad.
   */
  ekip?: OzelEkipGorevi[];
  /** Saatli sunucu (kullanıcı: günün tablosunda saate sunucu): stüdyoda o saatten itibaren yayını sunan. */
  sunucular?: OzelSunucu[];
  /** Kaplama malzemeleri (STING, هيدر, PANORAMA, PROMO, SCHEDULE; kurumun şablonu): klip kodu, hazır, not. */
  malzemeler?: OzelMalzeme[];
  /*
   * Yeni yayın planlara girmeden hazırlanıyor (kullanıcı: aşamalar havada kalıyordu, yerine
   * "Plana ekle"): işaret dururken içerikleri ve nafizeleri Next Day'e, yayın Weekly'ye
   * geçmez; "Plana ekle" işareti kaldırır, sonra eklenenler de kendiliğinden geçer. İşaretsiz
   * eski kayıt planda sayılır.
   */
  planaBekliyor?: true;
  /*
   * Askıda (kullanıcı: askıya alınınca bütün planlardan kalksın, yeniden etkinleşince kendiliğinden
   * gelsin): bugünden sonraki günlerin Next Day planlarından içerik ve nafizeleri çıkar, Weekly'de yok;
   * geçmiş günlerin planı (yayınlanmış) değişmez. Kayıt, içerik ve görevler durur; kalkınca eşitleme geri koyar.
   */
  askida?: { kisiId: string; zaman: string };
  /** Planın kendi izi: açılış, düzenleme, onay. */
  iz?: OzelIz[];
}

/* Header en başta (kullanıcı); Grafik sekmesinin sırası. Belge kurumun şablonundaki sırayı kendi tutar. */
export const OZEL_MALZEMELERI = ["header", "sting", "panorama", "promo", "schedule"] as const;
export type OzelMalzemeTuru = (typeof OZEL_MALZEMELERI)[number];
export interface OzelMalzeme {
  tur: OzelMalzemeTuru;
  klip?: string;
  hazir?: true;
  not?: string;
}

export interface OzelSunucu {
  id: string;
  gun: string;
  /** GMT "SS:DD". */
  saat: string;
  bitis?: string;
  kisiler: NafizeSunucusu[];
}

export interface OzelEkipGorevi {
  id: string;
  gorev: string;
  kisiler: NafizeSunucusu[];
  /*
   * Kişinin o yayındaki yeri (kullanıcı: Next Day'deki gibi muhabirin şehri değiştirilebilsin);
   * anahtar `k:<kisiId>` ya da `a:<ad>` (OzelEkip.tsx → ekipAnahtari). Yoksa kişinin şehri.
   */
  yerler?: Record<string, string>;
}

/*
 * Notta anılan kişi (@ad): bütün notlarda (özel yayın, paket, yönetici
 * notu, haftalık karar notu ve ek talep, öneri yazışması). Anılana
 * bildirim gidiyor; not işler listesinde de duruyor, tıklayınca ilgili
 * sayfa açılıyor. Ayrı kayıt: "gördüm" anılanın kendi işareti, hareket
 * kaydı sınırlı ve paylaşılan.
 */
export interface Bahsetme {
  id: string;
  /** Anılan. */
  kisiId: string;
  yazanId: string;
  zaman: string;
  metin: string;
  /** Notun yazıldığı sayfa (#/…). */
  yol: string;
  /** Kaydın adı (içerik, Arapça): özel yayın, paket, öneri başlığı… */
  baslik?: string;
  goruldu?: string;
}

/*
 * Fikra (kullanıcı: gün içinde muhabire kendi ülkesinden haber, fikir atalım; Arapçası فكرة): görev değil,
 * peşine düşülebilecek bir uç. Planlama gündem akışından gönderir, kısa ömürlü: süresi dolunca muhabirin
 * ekranından düşer, arşive girmez, raporda sayılmaz. Muhabir öneriye çevirir, takibe alır ya da geçer.
 * Muhabir başına ayrı kayıt: erişim listesi tek kişi (fark.ts → erisimListesi).
 */
export type FikraCevabi = "oneri" | "takip" | "gec";
export interface Fikra {
  id: string;
  /** Alan muhabir. */
  kisiId: string;
  yazanId: string;
  zaman: string;
  /** Muhabirin ekranından düştüğü an (ISO). */
  bitis: string;
  /** Haberin başlığı (içerik, kaynağın dilinde). */
  baslik: string;
  kaynak?: string;
  adres?: string;
  /** Planlamacının notu ("yerel tepkisi olur mu?"). */
  not?: string;
  cevap?: FikraCevabi;
  cevapZamani?: string;
  /** Öneriye ya da takibe çevrildiyse o öneri. */
  oneriId?: string;
}

/* --- Planlama takvimi: ileride haber olabilecek faaliyetler --- */

/*
 * Toplantı takviminden (d.toplantilar, akıştaki üç toplantı) ayrı: burası
 * yıl boyunca önceden bilinen seçim, zirve, konferans, resmî gün gibi
 * faaliyetler. Kendiliğinden plana dönüşmüyor; editör "plana ekle" deyince
 * ilgili planda kayıt doğuyor ve bağlantısı burada tutuluyor.
 */
export const FAALIYET_TURLERI = ["secim", "zirve", "konferans", "toplanti", "ziyaret", "parlamento", "dava", "spor", "kultur", "ekonomi", "ozelGun", "yildonumu", "ozelYayin", "gorevlendirme", "diger"] as const;
export type FaaliyetTuru = (typeof FAALIYET_TURLERI)[number];

export const ONCELIKLER = ["dusuk", "normal", "yuksek", "kritik"] as const;
export type Oncelik = (typeof ONCELIKLER)[number];

/** Haber potansiyeli: takipten özel yayın adayına. */
export const POTANSIYELLER = ["takip", "oneri", "kesin", "ozelYayin"] as const;
export type Potansiyel = (typeof POTANSIYELLER)[number];

export const FAALIYET_DURUMLARI = ["taslak", "takipte", "planaAlindi", "tamamlandi", "iptal"] as const;
export type FaaliyetDurum = (typeof FAALIYET_DURUMLARI)[number];

/* Bölge ülkeden çıkıyor ama faaliyette ayrıca tutuluyor: ülkesiz (küresel) ya da bölgesel faaliyet de var. */
export const BOLGELER = ["ortadogu", "korfez", "kuzeyAfrika", "turkiyeCevresi", "avrupa", "amerika", "kuresel"] as const;
export type Bolge = (typeof BOLGELER)[number];

export const ULKE_BOLGESI: Record<Ulke, Bolge> = {
  filistin: "ortadogu",
  lubnan: "ortadogu",
  suriye: "ortadogu",
  irak: "ortadogu",
  urdun: "ortadogu",
  iran: "ortadogu",
  katar: "korfez",
  suudi: "korfez",
  yemen: "korfez",
  kuveyt: "korfez",
  bae: "korfez",
  bahreyn: "korfez",
  umman: "korfez",
  misir: "kuzeyAfrika",
  sudan: "kuzeyAfrika",
  libya: "kuzeyAfrika",
  tunus: "kuzeyAfrika",
  fas: "kuzeyAfrika",
  cezayir: "kuzeyAfrika",
  turkiye: "turkiyeCevresi",
  azerbaycan: "turkiyeCevresi",
  ukrayna: "avrupa",
  belcika: "avrupa",
  ingiltere: "avrupa",
  fransa: "avrupa",
  almanya: "avrupa",
  rusya: "avrupa",
  abd: "amerika",
  brezilya: "amerika",
  pakistan: "kuresel",
  afganistan: "kuresel",
  somali: "kuresel",
  cad: "kuresel",
  etiyopya: "kuresel",
  moritanya: "kuzeyAfrika",
  ispanya: "avrupa",
  hollanda: "avrupa",
  bosna: "avrupa",
  arjantin: "amerika",
};

export const HATIRLATMA_SURELERI = ["1g", "3g", "1h", "1a"] as const;
export type HatirlatmaSuresi = (typeof HATIRLATMA_SURELERI)[number];
export type Hatirlatma = { once: HatirlatmaSuresi } | { zaman: string };

export const TEKRAR_SIKLIKLARI = ["yillik", "aylik", "haftalik"] as const;
export type TekrarSikligi = (typeof TEKRAR_SIKLIKLARI)[number];

export type BaglantiTuru = "nextday" | "haftalik" | "aylik" | "ozel";

/** Faaliyetin bir plandaki karşılığı; çoka çok: faaliyet birçok plana, plan birçok faaliyete. */
export interface FaaliyetBaglantisi {
  tur: BaglantiTuru;
  planId: string;
  /** Planda doğan kayıt (gelişme, kalem, aylık kalem, hazırlık maddesi); özel yayının kendisinde yok. */
  kayitId?: string;
  /** Hangi gün: tekrarlayan faaliyette hangi tekrar olduğu. */
  tarih: string;
  kisiId: string;
  zaman: string;
}

export interface Faaliyet {
  id: string;
  /** İçerik: Arapça, sağdan sola. */
  baslik: string;
  ulke?: Ulke;
  bolge?: Bolge;
  /** İçerik: Arapça şehir adı; muhabir şehirlerinden bağımsız serbest yazı. */
  sehir?: string;
  baslangic: string;
  bitis: string;
  saat?: string;
  bitisSaati?: string;
  tur: FaaliyetTuru;
  oncelik: Oncelik;
  potansiyel: Potansiyel;
  birim?: Birim;
  muhabirId?: string;
  /** Yazıldığı dilde. */
  notlar?: string;
  hatirlatma?: Hatirlatma;
  tekrar?: { siklik: TekrarSikligi; bitis?: string };
  durum: FaaliyetDurum;
  baglantilar: FaaliyetBaglantisi[];
  olusturan: string;
  olusturma: string;
  guncelleme: string;
}

export interface Toplanti {
  id: string;
  ad: string;
  aciklama: string;
  zaman: string;
  birim: Birim;
  onemli?: boolean;
}

export interface Dosya {
  id: string;
  ad: string;
  tur: "docx" | "xlsx" | "pdf";
  guncelleme: string;
}

/* --- Planlama görevleri: iş taksimi (gorevler.ts) --- */

/** Temel görevler planların kendisi; yan görev bunlardan birine bağlanabiliyor. */
export const TEMEL_GOREVLER = ["nextday", "haftalik", "aylik", "ozel"] as const;
export type TemelGorev = (typeof TEMEL_GOREVLER)[number];

/** Sabit: hep aynı kişi(ler). Sıralı: kişiler dönem dönem sırayla (gün ya da Cumartesi başlayan hafta). */
export type GorevDagilimi = { tur: "sabit"; kisiler: string[] } | { tur: "sirali"; kisiler: string[]; periyot: "gun" | "hafta"; baslangic: string };

export interface GorevTanimi {
  id: string;
  tur: "temel" | "yan";
  /** Temel görevde planın kendisi; yan görevde bağlı olduğu temel görev (yoksa bağımsız). */
  temel?: TemelGorev;
  /** Yan görevin adı (yazıldığı dilde); temel görevin adı dil tablosundan. */
  ad: string;
  etiketler: string[];
  dagilim: GorevDagilimi;
  /** Dönemin sorumlusunu elle değiştirmek (izin, nöbet değişimi): dönem anahtarı (gün ya da haftanın Cumartesi'si) → kişi. */
  degisiklikler?: Record<string, string>;
  pasif?: boolean;
}

export const IS_DURUMLARI = ["yapilacak", "suruyor", "bitti"] as const;
export type IsDurumu = (typeof IS_DURUMLARI)[number];

/** Tek seferlik iş: yan görevlerin altına düşen ya da bağımsız küçük iş. */
/*
 * Talimatın adımı (kullanıcı: planlamacı yaptığı şeyleri talimatın içine koyabilsin, bağlayabilsin). Bağlı işin
 * durumu kaydın kendisinden okunur, burada saklanmaz; elle yazılanı kişi işaretler. `baslik`: iş silinirse adı kalsın.
 */
export type TalimatBagi = { tur: "paket" | "oneri" | "nextday" | "haftalik" | "ozel"; id: string } | { tur: "adres"; id: string };
export interface TalimatAdimi {
  id: string;
  metin?: string;
  bag?: TalimatBagi;
  ekleyen: string;
  zaman: string;
  bitti?: { kisiId: string; zaman: string };
}

export interface Is {
  id: string;
  baslik: string;
  etiketler: string[];
  gorevId?: string;
  kisiler: string[];
  /** Ekibe verilen iş (yönetici panelinden): birimin bugünkü ve sonradan gelen herkesi işi görüyor. */
  birimler?: BirimId[];
  aciklama?: string;
  sonTarih?: string;
  durum: IsDurumu;
  olusturan: string;
  zaman: string;
  /*
   * Yöneticinin talimatı (kullanıcı: bildirimden açılsın, tek tuşla kaybolmasın, seçilen kişilere
   * daha özel gitsin; talimat.ts). Seçilen kişiler sorumlu, birim bilgi alır; kişi seçilmezse
   * birimin yöneticisi sorumlu (verilirken `sorumlular`a yazılır). Sorumlu teslim eder (notuyla),
   * veren kabul edince kapanır, geri gönderirse sürer.
   */
  talimat?: true;
  acil?: true;
  sorumlular?: string[];
  /** Haber talimatı: Planlama'ya düşen önerisi (talimatVer); talimat sayfası haberin nerede olduğunu gösterir. */
  haberOneriId?: string;
  /** Sorumlunun açıp okuduğu an (kişi → zaman). */
  okuyanlar?: Record<string, string>;
  /** Yalnız o sorumlunun ve verenin gördüğü ek not (kişi → not). */
  ozelNotlar?: Record<string, string>;
  teslim?: { kisiId: string; zaman: string; not: string };
  geriGonderme?: { kisiId: string; zaman: string; not: string };
  kapanis?: { kisiId: string; zaman: string };
  /** Geri gönderilen teslimler: ne yazılıp neden döndüğü gelişmelerde dursun. */
  eskiTeslimler?: { teslim: { kisiId: string; zaman: string; not: string }; geri: { kisiId: string; zaman: string; not: string } }[];
  /** Yapılanlar ve yapılacaklar: elle yazılan adım ya da bağlanan iş (talimat.ts → adimHali). */
  adimlar?: TalimatAdimi[];
  /** Kaldırılan talimat silinmez; Talimatlar › Kaldırılanlar'dan geri alınır. */
  silindi?: { kisiId: string; zaman: string };
  /** Soru-cevap ipliği: veren ve sorumlular yazar, birim okur. */
  mesajlar?: { id: string; kisiId: string; zaman: string; metin: string }[];
}

/* --- Hareket kaydı: metni saklanmaz, dil tablosundaki şablondan üretilir. --- */

export const HAREKET_TIPLERI = [
  "cagriHazirlandi",
  "oneriGeldi",
  "oneriDegerlendirmede",
  "oneriPlanaEklendi",
  "oneriPlandanCikarildi",
  "oneriReddedildi",
  "oneriSonra",
  "geriDonus",
  "takipTamamlandi",
  "tamamlamaGeriAlindi",
  "planOlusturuldu",
  "planKopyalandi",
  "planGeriAlindi",
  "planYinelendi",
  "planIceAktarildi",
  "imlaDuzeltildi",
  "kisiSilindi",
  "kayitTemizlendi",
  "oneriSilindi",
  "ozelSilindi",
  "onerilerBirlestirildi",
  "oneriPlandakineBaglandi",
  "aylikOlayKaydedildi",
  "aylikFarkUygulandi",
  "aylikGundemeAlindi",
  "aylikHaftaDisi",
  "aylikOnaylandi",
  "aylikHazirligaAlindi",
  "yillikOlayKaydedildi",
  "talimatTeslim",
  "talimatKabul",
  "talimatGeriGonderildi",
  "talimatMesaji",
  "talimatOzelNot",
  "talimatHatirlatma",
  "yillikOnaylandi",
  "yillikHazirligaAlindi",
  "yillikOlayAyligaAlindi",
  "planSorumlusuAtandi",
  "baslikBirlestirildi",
  "planlarBirlestirildi",
  "serbestBelgeAcildi",
  "serbestCipEklendi",
  "serbestCipCikarildi",
  "gorevKaydedildi",
  "isAtandi",
  "isDurumu",
  "kisiTayinEdildi",
  "kayitOnaylandi",
  "yapiYayinlandi",
  "oneriMuhabireGonderildi",
  "oneriMuhabirAtandi",
  "teklifKabulEdildi",
  "teklifReddedildi",
  "oneriGeriCekildi",
  "oneriTakibeAlindi",
  "takipSatiriEklendi",
  "oneriAsamayaDondu",
  "paketReddedildi",
  "paketSartliKabul",
  "paketGorevVerildi",
  "paketTeslimGunu",
  "paketTuruDegisti",
  "sonucHatirlatildi",
  "fikraGeldi",
  "masaYayinladi",
  "programaAktarildi",
  "masaYayinlamadi",
  "gorevTalebiGeldi",
  "gorevTalebiReddedildi",
  "gorevTalebiGeriCekildi",
  "oneriMasayaIletildi",
  "masaOneriyiAldi",
  "masaOneriyiAlmadi",
  "paketBaskaMuhabire",
  "takdirBildirildi",
  "gecisUygulandi",
  "paketIsaretlendi",
  "paketIsaretOnaylandi",
  "paketIsaretGeriCevrildi",
  "oneriKopyalandi",
  "oneriArsiveGonderildi",
  "oneriArsivdenCikarildi",
  "oneriMesaji",
  "dogrudanMesaj",
  "takipEklendi",
  "takipPlanaEklendi",
  "planToplantida",
  "planTaslaga",
  "planOnaylandi",
  "planOnayiGeriAlindi",
  "planaMuhabirEklendi",
  "planDevralindi",
  "paketOlusturuldu",
  "yapilmisPaketEklendi",
  "yayinaHazir",
  "teknikIade",
  "ozelOlusturuldu",
  "ozelOnayaGonderildi",
  "ozelOnaylandi",
  "ozelPlanaEklendi",
  "ozelAskiyaAlindi",
  "ozelAskidanCikti",
  "ozelAsama",
  "bahsedildi",
  "oneriRaporuHazir",
  "ozelHazirliga",
  "ozelPaketTalebi",
  "ozelPaketAtandi",
  "ozelPaketOnaylandi",
  "ozelPaketBasladi",
  "ozelPaketTeslim",
  "ozelTalep",
  "paketDegerlendirmede",
  "paketOnaylandi",
  "paketIptal",
  "gorevlendirildi",
  "gorevVerildi",
  "metinGeldi",
  "kontrolEdildi",
  "geriGonderildi",
  "durakTamamlandi",
  "sonScript",
  "videoGeldi",
  "anaVideoDegisti",
  "videoKaldirildi",
  "mukaddimeAlindi",
  "postaIleGecti",
  "postaIleTamamlandi",
  "mukaddimeKaldirildi",
  "parcaGeldi",
  "parcaDuzeltildi",
  "parcaIade",
  "parcaTamam",
  "parcaStandOnaylandi",
  "gfxHazir",
  "gfxSirada",
  "uretimYoluDegisti",
  "uretimKapatildi",
  "videoOnaylandi",
  "mediayaGonderildi",
  "klipKodu",
  "tamamlandi",
  "notEklendi",
  "notSilindi",
  "nitelikPuanlandi",
  "profilGuncellendi",
  "yanitOneriYok",
  "postaOneriyeBaglandi",
  "oneriSonrakiGuneAlindi",
  "oneriDuzenlendi",
  "oneriDuzeltmeIstendi",
  "sahaGuncellemeIstendi",
  "sahaPaketiGuncellendi",
  "sahaPaketiDuzenlendi",
  "sahaPaketNotu",
  "sahaPaketiReddedildi",
  "sahaPaketiKabulEdildi",
  "sahaPaketiKabulGeriAlindi",
  "sahaPaketiRetGeriAlindi",
  "oneriYenidenGonderildi",
  "talimatVerildi",
  "paketOncelikli",
  "paketOncelikKalkti",
  "yoneticiNotu",
  "haftalikOlusturuldu",
  "haftalikToplantida",
  "haftalikHazirliga",
  "haftalikKesinlesti",
  "stokToplantida",
  "stokHazirliga",
  "stokKesinlesti",
  "onIncelemeyeGonderildi",
  "onIncelemeGorusu",
  "onIncelemedeReddedildi",
  "haftaliktanAktarildi",
  "uretimeAlindi",
  "stokYayinlandi",
  "stogaGeriAlindi",
  "paketStogaAlindi",
  "gorevPlanaEklendi",
  "paketStogaDondu",
  "paketTeslimSaati",
  "paketMuhabirAtandi",
  "paketMuhabirdenAlindi",
  "paketTbcOldu",
  "paketNewsdeskReddetti",
  "newsdeskReddiGeriAlindi",
  "stokPaketiSilindi",
  "planGeriGetirildi",
  "faaliyetEklendi",
  "faaliyetPlanaAlindi",
] as const;
export type HareketTipi = (typeof HAREKET_TIPLERI)[number];

export interface Hareket {
  id: string;
  zaman: string;
  kisiId: string;
  tip: HareketTipi;
  paketId?: string;
  oneriId?: string;
  planId?: string;
  haftaId?: string;
  ozelId?: string;
  veri?: Record<string, string>;
}

/** Plan ekranında gelen öneriler: müstakil kart ya da tek satır. */
export type OneriGorunumu = "kart" | "liste";

/* --- Workspace: birkaç sayfayı bir arada açan kişisel çalışma ortamı --- */

/** Yan yana, alt alta, 2×2 ızgara ya da tek seferde bir bölme (sekmeli). */
export const ORTAM_DUZENLERI = ["yan", "alt", "izgara", "sekme"] as const;
export type OrtamDuzeni = (typeof ORTAM_DUZENLERI)[number];
/** Ayraçla boyutlanan iki yerleşim; payı her biri için ayrı tutuluyor. */
export type BolmeEkseni = "yan" | "alt";

export interface Bolme {
  id: string;
  /** Bölmede açılan sayfa, `#/` olmadan: "nextday", "paketler/p-1". */
  yol: string;
  /*
   * Ayraçla verilen boyut (fr). Bölmenin üstünde duruyor: taşıma ya da
   * kapatmada ayrı bir oranlar dizisi bölmelerle hizasını kaybederdi.
   */
  pay?: Partial<Record<BolmeEkseni, number>>;
}

/*
 * Adı yok: sekmede içindeki sayfaların kısa adları yazıyor (türetiliyor).
 * Eski kayıtta `ad` ve `no` durabilir; okunmuyor, şema değişmiyor.
 */
export interface Ortam {
  id: string;
  duzen: OrtamDuzeni;
  /** Dizideki sıra ekrandaki sıra. */
  bolmeler: Bolme[];
}

/*
 * Haber ajandası (Gündem takibinin "Ajanda" sekmesi, ajanda.ts): ileriye dönük olay takvimi.
 * Kurumun ayrı planlayıcısının (Newsroom Planner) kaydıyla alan alan aynı, içe aktarılabilsin diye;
 * kimlik o kaydın kimliği, tekrar aktarımda güncellenir, çoğalmaz.
 */
export type AjandaMasasi = "world" | "economy" | "sports" | "society" | "climate" | "palestine" | "maghreb" | "turkey" | "mideast" | "africa";
export type AjandaBicimi = "video" | "short" | "carousel" | "live" | "article" | "radio";
export type AjandaDurumu = "idea" | "assigned" | "progress" | "ready" | "published";
export type AjandaIsleme = "PKG" | "PKG PROPOSAL" | "LIVE" | "GFX" | "W&T";
export interface AjandaKaydi {
  id: string;
  baslik: string;
  /** YYYY-AA-GG; çok günlü olayda bitiş. */
  tarih: string;
  bitis?: string;
  /** GMT "SS:DD"; yoksa bütün gün. */
  saat?: string;
  masa: AjandaMasasi;
  bicim: AjandaBicimi;
  durum: AjandaDurumu;
  /** 1 manşet, 2 standart, 3 dolgu. */
  oncelik: 1 | 2 | 3;
  /** Tarih teyit bekliyor. */
  tbc?: boolean;
  yer?: string;
  ozet?: string;
  /** İşleniş açısı (planlayıcıda "angle"). */
  aci?: string;
  kaynak?: string;
  kaynaklar?: { ad: string; url: string }[];
  isleme?: AjandaIsleme[];
  /** Sorumlu kişi (bizim kişi kimliği); içe aktarılanda boş. */
  sahip?: string;
  koken: "takvim" | "arastirma" | "elle";
  olusturma: string;
  guncelleme: string;
}

export interface Durum {
  surum: 18;
  kisiler: Kisi[];
  basliklar: Baslik[];
  planlar: NextDayPlan[];
  gelismeler: Gelisme[];
  canliYayinlar: CanliYayin[];
  gorevlendirmeler: Gorevlendirme[];
  oneriler: Oneri[];
  cagrilar: Cagri[];
  yanitlar: Yanit[];
  /** Gelen posta sohbeti; eski kayıtta yok, boşsa []. */
  postaMesajlari?: PostaMesaji[];
  paketler: Paket[];
  haftalik: HaftalikPlan[];
  aylik: AylikPlan[];
  /** Yıllık plan (YillikPlan); eski kayıtta yok. */
  yillik?: YillikPlan[];
  ozel: OzelYayin[];
  toplantilar: Toplanti[];
  faaliyetler: Faaliyet[];
  dosyalar: Dosya[];
  hareketler: Hareket[];
  mesajlar: Mesaj[];
  mesajTepkileri?: MesajTepkisi[];
  /** Kişiden kişiye mesajlar (dogrudanMesaj.ts). */
  dogrudanMesajlar?: DogrudanMesaj[];
  takipler: Takip[];
  geriBildirimSablonlari: GeriBildirimSablonu[];
  /** Yapay zekanın haber değeri görüşleri; eski kayıtta yok. */
  yzGorusleri?: YzGorus[];
  masaSorulari?: MasaSorusu[];
  toplantiNotlari?: ToplantiNotu[];
  asamaNotlari?: AsamaNotu[];
  rotaProgramlari?: RotaProgrami[];
  /** Next Day'in serbest belgesi (plan başına bir; serbestBelge.ts); eski kayıtta yok. */
  serbestBelgeler?: SerbestBelge[];
  serbestVarliklar?: SerbestVarlik[];
  /** Programlar biriminin programları; eski kayıtta yok. */
  programlar?: ProgramTanimi[];
  /** Üretim balonunun şablonları (uretim.ts); boşsa yerleşikler. */
  uretimSablonlari?: UretimSablonu[];
  /** Yerleşik listede olmayan, sonradan eklenen şehirler. */
  sehirler?: SehirTanimi[];
  /** Planlama görevleri ve iş taksimi; eski kayıtta yok, boşsa varsayılan temel görevler (gorevler.ts). */
  gorevler?: GorevTanimi[];
  isler?: Is[];
  bahsetmeler?: Bahsetme[];
  fikralar?: Fikra[];
  /** Gündem takibinin kaynakları (boşsa gundem.ts → VARSAYILAN_KAYNAKLAR) ve araştırma arşivi. */
  gundemKaynaklari?: GundemKaynagi[];
  gundemArsivi?: GundemNotu[];
  /** Haber ajandası (ajanda.ts); eski kayıtta yok: demoda örnek, gerçek kipte boş. */
  ajanda?: AjandaKaydi[];
  /** Takvim botunun haberlerden bulduğu olay adayları (takvimBotu.ts); Planlama ekler ya da "ilgisiz" der. */
  takvimAdaylari?: TakvimAdayi[];
  /** Gündem takibini tam yönetici dışında görenler: birim (altıyla) ya da kişi. Genel ayar belgesinde. */
  gundemPaylasim?: { birimler: BirimId[]; kisiler: string[] };
  /** Kişinin gündem sepeti (kişi → parçalar); kayıtta, telefonda toplanan bilgisayarda da görünsün. */
  gundemSepetleri?: Record<string, SepetParcasi[]>;
  /** Yayınlanmış kurum yapıları (yapi.ts); boşsa koddaki varsayılan. */
  yapilar: Yapi[];
  /** Yöneticinin yayınlamadığı taslak (kişi → yapı). */
  yapiTaslaklari?: Record<string, Yapi>;
  /** Kişi başına son bildirim bakışı; okunmamış sayısı buradan çıkıyor. */
  okundu: Record<string, string>;
  /** Kişinin posta okundu bilgisi (kişi → taban, grup, iplik başına son bakış; postaOkuma.ts). */
  postaOkunan?: Record<string, import("./postaOkuma").PostaOkuma>;
  /** Kişi başına yazışmalardaki son bakış (mesajlasma.ts → MesajOkuma). */
  mesajOkunan?: Record<string, import("./mesajlasma").MesajOkuma>;
  /** Kişi başına kullanım izi (kullanim.ts): son görülme, açtığı yol, cihaz. Yalnız tam yönetici görür. */
  kullanim?: Record<string, import("./kullanim").KullanimIzi>;
  /** Muhasebe: tanımlar, anlaşmalar, aylık kapanışlar. Gerçek kipte yalnız muhasebe ve yönetim okur (firestore.rules). */
  muhasebeTanimlari?: MuhasebeTanimi[];
  muhasebeAnlasmalari?: MuhasebeAnlasmasi[];
  muhasebeKapanislari?: MuhasebeKapanisi[];
  /** Kişinin kendi ana sayfa düzeni ("kişi:düzen" → alan sırası); yoksa birimin varsayılanı. */
  anaSayfa?: Record<string, string[]>;
  /** Kişinin plan ekranlarındaki öneri görünümü (kişi → kart ya da liste); yoksa kart. */
  oneriGorunumu?: Record<string, OneriGorunumu>;
  /** Kişinin bildirim tercihleri (kişi → olay:kanal; bildirimTercihi.ts); yoksa varsayılan. */
  bildirimTercihleri?: Record<string, import("./bildirimTercihi").BildirimTercihi>;
  /** Asistanın hatırladıkları (kişi → kayıtlar; asistanHafizasi.ts); herkes yalnız kendininkini okur. */
  asistanHafizasi?: Record<string, import("./asistanHafizasi").HafizaKaydi[]>;
  /** Kişinin workspace'leri (kişi → sekme sırasıyla); ana sayfa düzeni gibi kişisel. */
  ortamlar?: Record<string, Ortam[]>;
  /** Kişinin üst çubuktaki kısayolları (kişi → sıralı yol); yoksa birimin varsayılanı. */
  kisayollar?: Record<string, string[]>;
  /*
   * Newsdesk sistemde mi: değilse (şimdilik) iş Planlama'da bitiyor, onaylı
   * paketi muhabir "Tamamlandı" diye kapatıyor. Açılınca devral ve üretim
   * akışı. Gerçek kipte genel ayar belgesinde.
   */
  newsdeskDevrede?: boolean;
  /*
   * Günün notunun saymaya başladığı gün (tam yönetici; gerçek kipte genel
   * ayar belgesinde). Sistem yarım kullanılırken girilen eksik kayıtlar
   * (sonucu işaretlenmemiş paket, sisteme girilmemiş karar) uyarıları ve
   * muhabirin kabul oranını yanıltmasın; tam kullanıma geçilen gün yazılır.
   */
  sayimBaslangici?: string;
  /**
   * Öneri görsellerini Drive'a yazan Apps Script web uygulamasının adresi (tam
   * yönetici, Ayarlar; gerçek kipte genel ayar belgesinde, kural yalnız tam
   * yöneticiye yazdırır). Boşsa görsel eklenmez.
   */
  gorselAdresi?: string;
  /**
   * Üretilmiş haftalık öneri raporları (oneriRaporu.ts): haftanın bittiği
   * Perşembe, "YYYY-AA-GG". Rapor saklanmaz, kayıttan hesaplanır; burada yalnız
   * bildirimi gitmiş haftalar (aynı hafta ikinci kez bildirilmesin). Gerçek kipte
   * genel ayar belgesinde; hareket kaydı sınırlı olduğu için orada değil.
   */
  oneriRaporlari?: string[];
  /** Metnin okuma süresinin hızı, sözcük/dakika (okumaSuresi.ts; iNews'teki "read rate"); yoksa 125 (kurumun iNews süreleri). Genel ayar belgesinde. */
  okumaHizi?: number;
  /**
   * Rota/staffing önizlemesinde kaydedilen seçimler: ad → kişi (kullanıcı: yaptığım
   * seçenekleri kaydet, bir dahakine kayıtlı çıkart); "Ekibe yaz"da işaretli her
   * satır. Anahtar `staffing.ts → staffingSecimAnahtari` ("s2:" önekli; öneksiz eski
   * kayıtlar okunmaz, ilk yazımda silinir).
   * Gerçek kipte genel ayar belgesinde: bütün planlamacılar aynı eşleşmeyi bulsun.
   */
  staffingEslesmeleri?: Record<string, string>;
  /**
   * Öneri çağrısının BCC listesinden kalıcı olarak çıkarılan muhabirler
   * (kullanıcı: çağrının BCC'si programdan güncellenebilsin). Elle çağrının
   * varsayılanı ve otomatik çağrı bundan (`cagriListesi`). Gerçek kipte genel
   * ayar belgesinde: bütün planlamacılara ortak.
   */
  cagriDisi?: string[];
  /** Geri bildirim ve e-postayla takip ayarı (gerçek kipte genel ayar belgesinde). */
  geriBildirimAyari?: GeriBildirimAyari;
  sayac: number;
}

/* --- Saklama ve abonelik --- */

/*
 * Şema değişince anahtar da değişiyor: eski kayıt yeni ekranı bozmasın,
 * örnekten başlansın (v3: içerik Arapça, v4: e-posta yanıtları, v5:
 * görevlendirmede yurt içi/yurt dışı ayrımı yok, hepsi saha görevlendirmesi,
 * v6: yönetici talimatı, öncelik ve yönetici notu, v7: haftalık plan akışı,
 * ön inceleme, Ekonomi birimi, v8: hazır paket ayrı kayıt değil, stok
 * paketi, v9: elle girilen öneri ve muhabir dışı kaynak, v10: Next Day
 * önceki planın şablonuyla açılıyor, taşınan kayıt işaretli, v11: kişiye
 * özel ana sayfa düzeni, v12: kişinin öneri görünümü, v13: planlama
 * takvimi, faaliyetler, v14: workspace, v15: üst şeritte kişinin kısayolları, v16: öneri düzeltmeye
 * gönderilebiliyor, v17: öneri yazışması, muhabire öneri, v18: kurum yapısı (birim, ünvan, akış),
 * v19: muhabirin takipleri, haftalık öneride gün;
 * v20: özel yayının nafizeleri, talepleri, paket talepleri ve izi;
 * v21: özel yayının aşamaları, nafizede Satdesk rezervasyonu, paketin
 * plan/onay/hazırlanıyor adımları; v22: aşamalar kontrol listesi, aşama
 * notları, özel yayının paket önerileri; v23: notta anılanlar, özel yayın
 * paketinde ayrı görevlendirme).
 */
const SAKLA = "trt-planlama-v25";

/*
 * Workspace'in her bölmesi uygulamanın ayrı bir kopyası (iframe) ve aynı
 * kaydı paylaşıyor; iki sekme de öyle. Her kopyanın bellekte kendi `durum`u
 * var, `kaydet` kaydın tamamını yazıyor: bayat kopyayla yazan, öbürünün
 * işini siler. Bu yüzden her yazış yeni bir iz bırakıyor; `getir` iz
 * değişmişse kaydı yeniden okuyor, yani her eylem en taze kayıttan
 * başlıyor. Aynı kökenli çerçeveler tek iş parçacığında çalıştığından
 * oku-değiştir-yaz arada bölünmüyor. `storage` olayı da öbür kopyaları
 * yeniden çizdiriyor.
 */
const IZ = `${SAKLA}-iz`;
const izOku = () => {
  try {
    return localStorage.getItem(IZ);
  } catch {
    return null;
  }
};
const yeniIz = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

let iz = izOku();

const yaz = (d: Durum) => {
  try {
    localStorage.setItem(SAKLA, JSON.stringify(d));
    iz = yeniIz();
    localStorage.setItem(IZ, iz);
  } catch {
    /* saklanamazsa bellekte kalır */
  }
};

/*
 * Kayıt yoksa örnek veri hemen yazılıyor: workspace'in bölmeleri açılırken
 * her biri kendi örneğini kurmasın, hepsi aynı kaydı okusun. Başka bir
 * kopyanın olayıyla tazelerken yazılmıyor; yoksa kopyalar sırayla birbirinin
 * örneğini yazıp durur.
 */
const yukle = (eksikseYaz: boolean): Durum => {
  try {
    const ham = localStorage.getItem(SAKLA);
    if (ham) {
      const d = JSON.parse(ham) as Durum;
      // Dil başka sekmede ya da yeniden açılışta değiştiyse örnek içerik de o dile (ornekCeviri.ts).
      if (d.surum === 18) {
        if (GERCEK) return d;
        const c = ornegiCevir(d, ornekDili());
        if (c !== d) yaz(c);
        return c;
      }
    }
  } catch {
    /* bozuk kayıt: örnekten başla */
  }
  // Örnek içerik demonun içerik dilinde (ornekCeviri.ts).
  const d = ornekKur();
  if (eksikseYaz) yaz(d);
  return d;
};

/*
 * Örnek veri ayrı parçada (kullanıcı: açılış hızı; ornek.ts ana paketin en büyük tek parçasıydı, gerçek kipte hiç
 * kullanılmıyordu): demoda main.tsx uygulamayı çizmeden önce yükleyip buraya verir; gerçek kip hiç indirmez.
 */
let ornekParca: { ORNEK: () => Durum; ornegiCevir: (d: Durum, dil: Dil) => Durum; ornekAjanda: (B: string) => AjandaKaydi[] } | null = null;
export const ornekVeriyiTak = (p: NonNullable<typeof ornekParca>) => {
  ornekParca = p;
};
/* Eski demo kaydında ajanda alanı yok: örnek ajanda parçadan (ajanda.ts → ajandaListesi). */
export const demoAjandasi = (B: string): AjandaKaydi[] => ornekParca?.ornekAjanda(B) ?? [];
/* Örnek içerik demonun içerik diline (ornekCeviri.ts); parça yoksa kayıt olduğu gibi. */
const ornegiCevir = (d: Durum, dil: Dil) => (ornekParca ? ornekParca.ornegiCevir(d, dil) : d);
const ornekKur = () => {
  if (!ornekParca) throw new Error("Örnek veri yüklenmeden kayıt istendi.");
  return ornegiCevir(arapcaKur(ornekParca.ORNEK), ornekDili());
};

/** Örnek kayıtsız iskelet: gerçek kip bununla başlıyor, kişiler davetle, gerisi kullanımla doluyor. */
export const bosDurum = (): Durum => ({
  surum: 18,
  kisiler: [],
  basliklar: [],
  planlar: [],
  gelismeler: [],
  canliYayinlar: [],
  gorevlendirmeler: [],
  oneriler: [],
  cagrilar: [],
  yanitlar: [],
  postaMesajlari: [],
  paketler: [],
  haftalik: [],
  aylik: [],
  ozel: [],
  toplantilar: [],
  faaliyetler: [],
  dosyalar: [],
  hareketler: [],
  mesajlar: [],
  mesajTepkileri: [],
  dogrudanMesajlar: [],
  takipler: [],
  geriBildirimSablonlari: [],
  yzGorusleri: [],
  masaSorulari: [],
  programlar: [],
  toplantiNotlari: [],
  asamaNotlari: [],
  rotaProgramlari: [],
  serbestBelgeler: [],
  serbestVarliklar: [],
  sehirler: [],
  gorevler: [],
  isler: [],
  bahsetmeler: [],
  fikralar: [],
  gundemKaynaklari: [],
  gundemArsivi: [],
  ajanda: [],
  takvimAdaylari: [],
  yapilar: [],
  okundu: {},
  sayac: 0,
});

/**
 * Gerçek kipte davetle gelen kişinin kaydı: davette yalnız ad, e-posta,
 * birim, görev ve rol var; gerisi (şehir, diller, telefon…) kişi ya da
 * yönetici profilden sonra dolduruyor.
 */
export const yeniKisi = (k: { id: string; ad: Yazi; eposta: string; birim: BirimId; gorev: GorevId; rol: Rol; hesapYoneticisi?: boolean }): Kisi => {
  const latin = (typeof k.ad === "string" ? k.ad : k.ad.tr || k.ad.en || k.eposta)
    .normalize("NFD")
    .replace(/[^A-Za-z ]/g, "")
    .trim()
    .split(/ +/)
    .filter(Boolean);
  const ilk = latin[0] ?? k.eposta;
  const son = latin[latin.length - 1] ?? k.eposta;
  return {
    id: k.id,
    ad: k.ad,
    birim: k.birim,
    rol: k.rol,
    gorev: k.gorev,
    sehir: "istanbul",
    diller: [],
    telefon: "",
    eposta: k.eposta,
    kisaltma: (ilk[0] + son.slice(latin.length > 1 ? 0 : 1, latin.length > 1 ? 2 : 3)).toUpperCase(),
    calisma: "kadrolu",
    digerUlkeler: [],
    bicimler: [],
    durum: "gorevde",
    pasif: false,
    hesapYoneticisi: !!k.hesapYoneticisi,
  };
};

/**
 * Gerçek kipin deposu (depo/firebase.ts): kaydı Firestore'dan dinliyor,
 * farkı yazıyor. Bağlanana kadar kayıt boş ve ekran "yükleniyor" diyor.
 */
export interface UzakDepo {
  yaz: (eski: Durum, yeni: Durum) => void;
}
let uzak: UzakDepo | null = null;

/*
 * Tembel: örnek veri akış kurallarını (akis.ts → yapi.ts → veri.ts döngüsü)
 * kullanıyor; kayıt modül açılırken kurulsaydı akış henüz tanımsız olabilirdi.
 */
let durum: Durum | null = null;
let kuruluyor = false;
const simdi = (): Durum => {
  if (!durum) {
    kuruluyor = true;
    try {
      durum = GERCEK ? bosDurum() : masaDosyalariniIsle(yukle(true));
    } finally {
      kuruluyor = false;
    }
  }
  return durum;
};
const dinleyiciler = new Set<() => void>();
const bildir = () => dinleyiciler.forEach((d) => d());

/** Gerçek kip: depo bağlandı; bundan sonra kayıt dışarıdan (başka kişiden) de değişebilir. */
export const uzakDepoyuTak = (d: UzakDepo, ilk: Durum) => {
  uzak = d;
  durum = masaDosyalariniIsle(ilk);
  bildir();
};

/** Gerçek kip: Firestore'dan gelen değişiklik (başka kişi ya da bölme yazdı). */
export const disaridanGeldi = (yeni: Durum) => {
  durum = masaDosyalariniIsle(yeni);
  bildir();
};

/** Başka kopya yazdıysa kaydı yeniden oku; değiştiyse true. */
const tazele = () => {
  if (GERCEK) return false;
  const yeni = izOku();
  if (yeni === iz) return false;
  iz = yeni;
  durum = masaDosyalariniIsle(yukle(false));
  return true;
};

/* Haber vermiyor: çizim sırasında da çağrılıyor (Takvim); yeniden çizim `storage` olayından. */
/** Taze okumadan şimdiki kayıt: çizim sırasında çok kez sorulan yapı (yapi.ts) için; eylemler getir'i kullanır. */
/* Kayıt kurulurken (örnek veri akışı soruyor) null: yapı o sırada varsayılan. */
export const anlik = (): Durum | null => (kuruluyor ? null : simdi());

export const getir = () => {
  tazele();
  return simdi();
};

/*
 * Her yazışı dinleyenler (plan ekranlarının geri alma kaydı, geriAl.ts):
 * eski ve yeni kayıt nesne kimliğiyle karşılaştırılıp yalnız değişen öğe
 * tutuluyor; yazışın kendisine karışmıyorlar.
 */
export const yazisDinleyicileri = new Set<(eski: Durum, yeni: Durum) => void>();

/* Yazıldıysa true: yazılmayan iş (izleme, eşitlenmemiş kayıt) ekranda "kaydedildi" deyip metni silmesin. */
/*
 * Paketin plan günü kopyası (Paket.planGunu) her yazışta kendiliğinden: paket otuzdan çok yerde plana bağlanıyor ya da
 * taşınıyor, her birine elle yazmak tutarsızlık doğururdu. Yalnız bu yazışta değişen paketler ve günü değişen planların
 * paketleri (bütün kaydı bir kerede yazmasın); eski süren paketler açılış onarımında (eylemler.ts → paketPlanGunleriniYaz).
 */
export const planGunuIsle = (eski: Durum, yeni: Durum): Durum => {
  if (yeni.paketler === eski.paketler && yeni.planlar === eski.planlar) return yeni;
  const gun = new Map(yeni.planlar.map((p) => [p.id, p.tarih]));
  const eskiPaket = new Map(eski.paketler.map((p) => [p.id, p]));
  const eskiGun = new Map(eski.planlar.map((p) => [p.id, p.tarih]));
  let degisti = false;
  const paketler = yeni.paketler.map((p) => {
    // Planı bu kayıtta olmayan paket (kısıtlı muhabirin kaydı planları içermiyor): kopyaya dokunulmaz, silinmez.
    if (p.planId && !gun.has(p.planId)) return p;
    const istenen = p.planId ? gun.get(p.planId) : undefined;
    if (p.planGunu === istenen) return p;
    const dokunuldu = eskiPaket.get(p.id) !== p || (!!p.planId && eskiGun.get(p.planId) !== istenen);
    if (!dokunuldu) return p;
    degisti = true;
    if (istenen) return { ...p, planGunu: istenen };
    const { planGunu: _g, ...x } = p;
    return x;
  });
  return degisti ? { ...yeni, paketler } : yeni;
};

export const kaydet = (yeni: Durum): boolean => {
  // İzlemede yönetici başkasının gözüyle bakıyor: hiçbir şey yazılmıyor, sistemin yazışları da.
  if (izlemede()) {
    window.dispatchEvent(new Event("trt-izleme-yazilmadi"));
    return false;
  }
  // Gerçek kipte kayıt sunucuyla eşitlenmeden yazış yok: önbellekten kurulan eski görüntüye dayanan yazış sunucudaki yeni hali eziyordu.
  if (GERCEK && !sunucuyaEsitMi()) {
    window.dispatchEvent(new Event("trt-esitlenmedi"));
    return false;
  }
  const eski = simdi();
  // Aşamanın süresi ve iadesi yazışta kendiliğinden (asamaIzi.ts): adımı değiştiren eylemler ona dokunmuyor.
  yeni = asamaIziIsle(eski, yeni);
  yeni = planGunuIsle(eski, yeni);
  yeni = masaDosyalariniIsle(yeni);
  durum = yeni;
  for (const f of yazisDinleyicileri) f(eski, yeni);
  if (!GERCEK) yaz(yeni);
  // Depo bağlanmadan yazılan (olmamalı: ekran o sırada "yükleniyor") kayda gitmiyor.
  else uzak?.yaz(eski, yeni);
  bildir();
  return true;
};

/* Örnek veriye dönüş yalnız demoda; gerçek kayıt silinmiyor. */
export const sifirla = () => {
  if (!GERCEK) kaydet(ornekKur());
};

/* Demoda arayüz dili değişince örnek içerik de o dile döner; kayıt sıfırlanmaz, kullanıcının yazdığı kalır. */
if (!GERCEK)
  dilDinle(() => {
    const d = getir();
    const c = ornegiCevir(d, ornekDili());
    if (c !== d) kaydet(c);
  });

/* Başka bölme ya da sekme yazınca bu kopya da yeni kayıtla çizilsin; anahtarsız olay localStorage.clear. Gerçek kipte Firestore haber veriyor. */
if (!GERCEK)
  window.addEventListener("storage", (e) => {
    if ((e.key === IZ || e.key === null) && tazele()) bildir();
  });

export function useVeri(): Durum {
  return useSyncExternalStore(
    (d) => {
      dinleyiciler.add(d);
      return () => dinleyiciler.delete(d);
    },
    () => simdi(),
  );
}

export const kimlik = (on: string) => `${on}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/* --- Okuma yardımcıları --- */

export const kisiBul = (d: Durum, id?: string) => d.kisiler.find((k) => k.id === id);
export const baslikBul = (d: Pick<Durum, "basliklar">, id?: string): Baslik | undefined => d.basliklar.find((b) => b.id === id) ?? masaDosyasi(id);
/** Seçim listesi: verilen dosyalar ve haftalıkta her zaman seçilebilen Ekonomi ile Spor (havuzda kaydı yok). */
export const haftaDosyaSecenekleri = (d: Pick<Durum, "basliklar">, idler: ReadonlySet<string | undefined>): Baslik[] => [
  ...d.basliklar.filter((b) => idler.has(b.id)),
  ...HAFTA_MASALARI.map((m) => masaDosyasi(masaDosyaId(m))!).filter((x) => !d.basliklar.some((b) => b.id === x.id)),
];
export const planBul = (d: Durum, id?: string) => d.planlar.find((p) => p.id === id);

/** Tarihten önceki en yakın plan: yeni plan onun şablonuyla açılıyor. */
export const oncekiPlan = (d: Durum, tarih: string) =>
  d.planlar.filter((p) => p.tarih < tarih).sort((a, b) => b.tarih.localeCompare(a.tarih))[0];

/** Kişinin değil sistemin yaptığı iş (yarının planını açmak); hareket kaydında kişi yerine bu. */
export const SISTEM = "sistem";

/** Yarının planı: sistem her gün açtığı için hep var. */
export const yarinPlani = (d: Durum) => d.planlar.find((p) => p.tarih === gunEkle(bugun(), 1));

export const paketBul = (d: Durum, id?: string) => d.paketler.find((p) => p.id === id);
export const oneriBul = (d: Durum, id?: string) => d.oneriler.find((o) => o.id === id);
export const haftaBul = (d: Durum, id?: string) => d.haftalik.find((h) => h.id === id);
export const faaliyetBul = (d: Durum, id?: string) => d.faaliyetler.find((f) => f.id === id);
export const muhabirler = (d: Durum) => d.kisiler.filter((k) => k.birim === "muhabir");

/** Öneri çağrısının BCC listesi: etkin, izinde olmayan, listeden çıkarılmamış muhabirler. */
export const cagriListesi = (d: Pick<Durum, "kisiler" | "cagriDisi">) => {
  const disi = new Set(d.cagriDisi ?? []);
  return d.kisiler.filter((k) => k.birim === "muhabir" && !k.pasif && k.durum !== "izinli" && !disi.has(k.id));
};

/** Çağrının türü; alanı olmayan kayıt Next Day. */
export const cagriTuru = (c: { tur?: CagriTuru }): CagriTuru => c.tur ?? "nextday";

/** Açık çağrı: günü (haftalıkta haftası) henüz gelmemiş, en son hazırlanan. */
export const acikCagri = (d: Durum, tur: CagriTuru, bugun: string) =>
  d.cagrilar.filter((c) => cagriTuru(c) === tur && c.tarih > bugun).sort((a, b) => b.zaman.localeCompare(a.zaman))[0];

/* Gelişme muhabiri ilk sürümde düz kimlikti; yer eklenince nesneye döndü. */
export interface ProgramSatiri {
  saat: string;
  olay: string;
}
/* Saat sırasıyla: planlamacı satırları sonradan araya ekleyebiliyor; saatsiz satır sonda. */
export const gelismeProgrami = (g: Pick<Gelisme, "program">): ProgramSatiri[] =>
  [...(g.program ?? [])].filter((x) => x.olay.trim()).sort((a, b) => (a.saat || "99").localeCompare(b.saat || "99"));
export const gelismeMuhabirleri = (g: Pick<Gelisme, "muhabirler">): GelismeMuhabiri[] =>
  (g.muhabirler ?? []).map((m) => (typeof m === "string" ? { kisiId: m } : m));
