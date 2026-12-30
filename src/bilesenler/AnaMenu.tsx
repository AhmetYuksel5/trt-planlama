import { onayBekleyenler } from "./HesapOnayi";
import { useYeniTasarim } from "../tasarimSecimi";
import { birimAdi, gorevAdi, muhabirEkraniMi } from "../yapi";
import { oneriArsivde } from "../oneriPlanlari";
import { AtSign, MessagesSquare, Archive, FileText, Binoculars, Landmark, BookOpen, Globe, ClipboardList, ClipboardCheck, Map as MapIcon, Building, Building2, Calendar, CalendarCheck, CalendarClock, CalendarDays, CalendarFold, CalendarRange, ChartColumn, ChevronDown, CircleUser, Clapperboard, Contact, Film, Gauge, House, Inbox, Layers, Lightbulb, Mail, MapPinned, MessageCircle, MonitorPlay, Newspaper, Package, Plane, Route, Send, Settings, SpellCheck, TrendingUp, Tv, Users, Calculator, Trophy, Workflow, ListTodo, Radio, type LucideIcon, Flame, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useDil, type Anahtar } from "../dil";
import { MASA_YOLU, masaKararlari, type MasaBirimi } from "../programMasasi";
import { kararlariGetir } from "../planlamaKararlari";
import { izinBirimi } from "../yapi";
import { talimatSayisi } from "../talimat";
import { kisininIsleri } from "../gorevler";
import { useVeri, type Durum, type Kisi } from "../veri";
import { bolmeyeGirer } from "../ortam";
import { bekleyenHatirlatmalar, gorunenFaaliyetler } from "../takvim";
import { newsdeskKararlari } from "../newsdesk";
import { bugun } from "../tarih";
import { DilGecmisiMenusu } from "./DilGecmisi";
import { dilDenetmeniMi, kisitliKisi, masaBirimi, newsdeskMasasi, sadeEkranMi, dilParcaSirasi, dilSirasi, paketGorebilir, sayfaGorebilir, siramMi, uretimeAlabilir, yapabilir, yonetimdeMi } from "../yetki";
import { bugunkuYapilacakSayisi } from "../yapilacaklar";
import { GERCEK } from "../kip";
import { okunmamisSayisi } from "../postaOkuma";
import { okunmamisMesajSayisi } from "../mesajlasma";
import { dmOkunmamisSayisi } from "../dogrudanMesaj";

/* Anmalar'ın sayısı: kişinin görmediği anılmaları ve katıldığı işlerin okunmamış yazışmaları. */
const anmaSayisi = (d: Durum, ben: Kisi) =>
  okunmamisMesajSayisi(d, ben, yapabilir(ben, "oneriDegerlendir")) + (d.bahsetmeler ?? []).filter((b) => b.kisiId === ben.id && !b.goruldu).length;
import Logo from "./Logo";

/**
 * Menünün tek tablosu: sol menü (AnaMenu) ve telefondaki Menü paneli
 * (MobilMenu) buradan çiziliyor; yeni sayfa yalnız buraya girer.
 * Gruplar ilk taslak promptunun 2. maddesindeki ana başlıklar:
 * Planlama, Personel, İçerik ve haberler, Görevlendirmeler, İş akışları,
 * Raporlar. Her kişi yalnız yetkisi olan maddeleri görüyor; muhabirin
 * menüsü kendi işlerine daralıyor. Henüz yalnız taslağı olan sayfalar
 * gri bir noktayla işaretli.
 */

export interface Madde {
  sayfa: string;
  ad: Anahtar;
  adMuhabir?: Anahtar;
  /* Kısa ad zorunlu: workspace sekmesi ve arama penceresi onu yazıyor; yeni sayfa kısa adsız derlenmesin. */
  kisa: Anahtar;
  kisaMuhabir?: Anahtar;
  ikon: LucideIcon;
  taslak?: boolean;
  /** Sayfa izninin üstüne kişiye göre ek koşul. */
  goster?: (ben: Kisi) => boolean;
  say?: (d: Durum, ben: Kisi) => number;
}

interface Grup {
  ad?: Anahtar;
  maddeler: Madde[];
}

/** Masaüstü menüsü ve telefondaki Menü paneli aynı kuralla süzüyor. */
/* Birim menüleri sayıları düşürüyor (tablodan); talimatın sayısı her menüde kalır. */
const TALIMATLAR = () => MENU.flatMap((g) => g.maddeler).find((m) => m.sayfa === "talimatlar")!;
export const maddeGorunur = (ben: Kisi, m: Madde) => sayfaGorebilir(ben, m.sayfa) && (m.goster?.(ben) ?? true);

export const MENU: Grup[] = [
  {
    maddeler: [
      {
        sayfa: "ana",
        ad: "mAna",
        kisa: "kaAna",
        ikon: House,
        say: (d, ben) => d.paketler.filter((p) => p.durum === "uretimde" && siramMi(ben, p) && paketGorebilir(ben, p, d)).length,
      },
      // Yönetim biriminde panel zaten ana sayfa; birim yöneticisi ona buradan ulaşıyor.
      { sayfa: "panel", ad: "mPanel", kisa: "kaPanel", ikon: Gauge, goster: (ben) => !yonetimdeMi(ben) },
    ],
  },
  {
    ad: "mgPlanlama",
    maddeler: [
      { sayfa: "nextday", ad: "mNextday", kisa: "kaNextday", ikon: CalendarDays },
      // Sayı: kişinin önündeki ön inceleme (müdür, Ekonomi).
      { sayfa: "haftalik", ad: "mHaftalik", kisa: "kaHaftalik", ikon: CalendarRange },
      { sayfa: "aylik", ad: "mAylik", kisa: "kaAylik", ikon: Calendar },
      { sayfa: "yillik", ad: "mYillik", kisa: "kaYillik", ikon: CalendarFold },
      { sayfa: "ozel", ad: "mOzel", kisa: "kaOzel", ikon: Tv },
      // Sayı: zamanı gelen hatırlatmalar; yalnız takvimi tutanlara ve muhabire (kendi faaliyeti), öbür masalara gürültü olmasın.
      {
        sayfa: "takvim",
        ad: "mTakvim",
        adMuhabir: "mTakvimim",
        kisa: "kaTakvim",
        kisaMuhabir: "kaTakvimim",
        ikon: CalendarCheck,
        say: (d, ben) => (yapabilir(ben, "takvimDuzenle") || muhabirEkraniMi(ben) ? bekleyenHatirlatmalar(gorunenFaaliyetler(d, ben)).length : 0),
      },
      // Planlama görevleri ve iş taksimi; sayı kişinin açık işleri.
      { sayfa: "gorevler", ad: "mGorevler", kisa: "kaGorevler", ikon: ClipboardList, say: (d, ben) => kisininIsleri(d, ben.id).length },
      // Yöneticinin talimatları: veren ve alan aynı sayfada; muhabire talimat verilmez.
      { sayfa: "talimatlar", ad: "mTalimatlar", kisa: "mTalimatlar", ikon: ClipboardCheck, say: (d, ben) => talimatSayisi(d, ben.id), goster: (ben) => ben.birim !== "muhabir" },
      // Gündem takibi yalnız tam yöneticinin (yetki.ts → sayfaGorebilir).
      { sayfa: "gundem", ad: "mGundem", kisa: "kaGundem", ikon: Globe },
      // Dünya masası: olaylar, muhabirler ve plan haritada (harita.ts).
      { sayfa: "harita", ad: "mHarita", kisa: "kaHarita", ikon: MapIcon },
    ],
  },
  {
    ad: "mgPersonel",
    maddeler: [
      { sayfa: "muhabirler", ad: "mMuhabirler", kisa: "kaMuhabirler", ikon: Users },
      { sayfa: "personel", ad: "mPersonel", kisa: "kaPersonel", ikon: Contact },
      { sayfa: "izinler", ad: "mIzinler", kisa: "kaIzinler", ikon: CalendarClock },
    ],
  },
  {
    ad: "mgIcerik",
    maddeler: [
      {
        sayfa: "oneriler",
        ad: "mOneriler",
        adMuhabir: "mOnerilerim",
        kisa: "kaOneriler",
        kisaMuhabir: "kaOnerilerim",
        ikon: Lightbulb,
        // Muhabirin önerileri menüde değil, İşlerim'de "Yeni öneri gönder"in yanında; menüde yerine takipleri.
        goster: (ben) => !muhabirEkraniMi(ben),
        // Öneriler'in "Karar bekleyen" sekmesiyle aynı kural (planlamaKararlari.ts); önce yalnız "yeni"yi sayıyordu.
        say: (d, ben) => kararlariGetir(d, ben).oneri,
      },
      // Muhabirin paket görevleri gün gün (yapilacaklar.ts); sayı bugüne dek sırası onda olan iş.
      // İç muhabirin okuduğu planlar (PlanOkuma.tsx).
      { sayfa: "planlar", ad: "slPlanlar", kisa: "slPlanlar", ikon: CalendarDays },
      { sayfa: "yapilacaklar", ad: "mYapilacaklar", kisa: "kaYapilacaklar", ikon: ListTodo, say: (d, ben) => bugunkuYapilacakSayisi(d, ben) },
      // Gelen posta sohbeti: planlama kutusuna düşen postalar (yetki.ts → SAYFA_IZNI.posta).
      { sayfa: "posta", ad: "mPosta", kisa: "kaPosta", ikon: Mail, say: (d, ben) => okunmamisSayisi(d, ben.id) },
      /*
       * Muhabirlerin WhatsApp grup gönderileri (whatsapp.ts). Menüde yok (kullanıcı: WhatsApp bölümü kalksın,
       * Muhabir takipleri'nde "Muhabir hatları" seçeneği olsun); tanım kısayol ve eski bağlantılar için duruyor.
       */
      { sayfa: "whatsapp", ad: "mWhatsApp", kisa: "kaWhatsApp", ikon: MessageCircle },
      // Kişiden kişiye mesaj (dogrudanMesaj.ts): sayı okunmamış gelen mesaj.
      { sayfa: "mesajlar", ad: "mMesajlar", kisa: "kaMesajlar", ikon: MessagesSquare, say: (d, ben) => dmOkunmamisSayisi(d, ben.id) },
      // Anmalar (kullanıcı: işin yazışmaları aslında anma): görülmemiş anılma ve okunmamış iş yazışması.
      { sayfa: "anmalar", ad: "mAnmalar", kisa: "kaAnmalar", ikon: AtSign, say: anmaSayisi },
      {
        sayfa: "takipler",
        ad: "mMuhabirTakipleri",
        adMuhabir: "mTakiplerim",
        kisa: "kaMuhabirTakipleri",
        kisaMuhabir: "kaTakiplerim",
        ikon: Binoculars,
      },
      { sayfa: "basliklar", ad: "mBasliklar", kisa: "kaBasliklar", ikon: Newspaper },
      { sayfa: "paketler", ad: "mPaketler", adMuhabir: "mPaketlerim", kisa: "kaPaketler", kisaMuhabir: "kaPaketlerim", ikon: Package },
      // Gelen paket videoları video sitesi gibi (vitrin.ts); süresi biten kendiliğinden kalkar.
      { sayfa: "videolar", ad: "mVideolar", adMuhabir: "mVideolarim", kisa: "kaVideolar", kisaMuhabir: "kaVideolarim", ikon: Film },
      { sayfa: "feature", ad: "mFeature", kisa: "kaFeature", ikon: TrendingUp },
      { sayfa: "ekonomi", ad: "mEkonomi", kisa: "kaEkonomi", ikon: Landmark },
      { sayfa: "programlar", ad: "mProgramlar", kisa: "kaProgramlar", ikon: Clapperboard },
      { sayfa: "spor", ad: "mSpor", kisa: "kaSpor", ikon: Trophy },
      // Sayı: kişinin üretime alabileceği paketler (Planlama'da feature/stok ekibi).
      { sayfa: "stok", ad: "mStok", kisa: "kaStok", ikon: Layers, say: (d, ben) => d.paketler.filter((p) => uretimeAlabilir(ben, p)).length },
    ],
  },
  {
    ad: "mgGorevlendirme",
    maddeler: [
      { sayfa: "hareketler", ad: "mHareketler", kisa: "kaHareketler", ikon: Plane },
      { sayfa: "saha", ad: "mSaha", adMuhabir: "mGorevlerim", kisa: "kaSaha", kisaMuhabir: "kaGorevlerim", ikon: MapPinned },
      { sayfa: "seyahat", ad: "mSeyahat", kisa: "kaSeyahat", ikon: Route },
      { sayfa: "talepler", ad: "mTalepler", kisa: "kaTalepler", ikon: Inbox },
    ],
  },
  {
    ad: "mgIsAkisi",
    maddeler: [
      { sayfa: "uretim", ad: "mUretim", kisa: "kaUretim", ikon: Workflow },
      { sayfa: "metinkontrol", ad: "mMetinKontrol", kisa: "kaMetinKontrol", ikon: SpellCheck },
      { sayfa: "video", ad: "mVideo", kisa: "kaVideo", ikon: MonitorPlay },
    ],
  },
  {
    ad: "mgDiger",
    maddeler: [
      // Muhabir ücretleri örnek sayfası yerine Muhasebe (anlaşmalar, aylık döküm; gizli).
      { sayfa: "muhasebe", ad: "mMuhasebe", kisa: "kaMuhasebe", ikon: Calculator },
      { sayfa: "raporlar", ad: "slRaporlar", kisa: "kaRaporlar", ikon: ChartColumn },
      // Kullanım ölçümü ve ısı katmanı (olcum.ts): yalnız tam yönetici (yetki.ts → sayfaGorebilir).
      { sayfa: "olcum", ad: "olcumBaslik", kisa: "olcumBaslik", ikon: Flame },
      { sayfa: "plan", ad: "mProjePlani", kisa: "kaProjePlani", ikon: BookOpen },
      { sayfa: "organizasyon", ad: "mOrganizasyon", kisa: "kaOrganizasyon", ikon: Building2, say: (d, ben) => onayBekleyenler(d.kisiler, ben).length },
      { sayfa: "ayarlar", ad: "mAyarlar", kisa: "kaAyarlar", ikon: Settings },
    ],
  },
];

/*
 * Muhabirin menüsü: işi az, seçenekleri az. Gruplar (İçerik ve haberler,
 * Diğer) birer ikişer maddeyle katlanıp maddeleri saklıyordu; muhabire
 * başlıksız tek liste, kendi işlerinin sırasıyla. Ayarlar altta ayrık.
 * Telefondaki panel ve alt çubuk eski haliyle (orada beğenildi).
 */
/*
 * Muhabirin menüsü (kurum kararı, en sade hali): Öneri gönder, Önerilerim,
 * Takiplerim, Haberlerim, Görevlendirmelerim; Ayarlar altta. Ana sayfa
 * Önerilerim'in kendisi, ayrı madde değil; takvim muhabirde yok.
 */
const ONERI_GONDER: Madde = { sayfa: "oneriler/yeni", ad: "mOneriGonder", kisa: "kaOneriGonder", ikon: Send };
export const MUHABIR_MENUSU = ["oneriler/yeni", "yapilacaklar", "oneriler", "takipler", "paketler", "videolar", "saha", "planlar"];
export const MUHABIR_ALT = ["ayarlar"];
export const muhabirMaddeleri = (ben: Kisi, sayfalar: string[]) =>
  sayfalar
    .map((s) => (s === ONERI_GONDER.sayfa ? ONERI_GONDER : MENU.flatMap((g) => g.maddeler).find((m) => m.sayfa === s)))
    .filter((m): m is Madde => !!m && sayfaGorebilir(ben, m.sayfa.split("/")[0]));
/* Muhabirde Önerilerim'in sayısı önündeki iş: düzeltme istenen ve Planlama'nın ona önerdiği. */
const muhabirOneriSayisi = (d: Durum, ben: Kisi) => d.oneriler.filter((o) => o.muhabirId === ben.id && (o.durum === "duzeltme" || (o.durum === "teklif" && !o.teklifKabul)) && !oneriArsivde(o)).length;

/*
 * Muhabirin menüsü masaların kalıbıyla (kullanıcı: muhabir sayfası program
 * birimi gibi): ana sayfa (kutucuklar ve Yapılacaklar) ve Öneri gönder başta;
 * İşlerim; Haberlerim ayrı grupta. Ayarlar altta ayrık (AnaMenu).
 */
export const muhabirMenusu = (ben: Kisi): Grup[] => {
  const bul = (s: string) => muhabirMaddeleri(ben, [s])[0];
  const ana = bul("ana");
  return [
    { ad: undefined, maddeler: [ana && { ...ana, say: undefined }, bul("oneriler/yeni")] },
    { ad: "mgIslerim" as Anahtar, maddeler: [bul("yapilacaklar"), bul("oneriler"), bul("takipler"), bul("mesajlar"), bul("anmalar"), bul("saha")] },
    { ad: "mgHaberlerimGrubu" as Anahtar, maddeler: [bul("paketler"), bul("videolar")] },
    { ad: "mgYayinPlanlari" as Anahtar, maddeler: [bul("planlar")] },
  ]
    .map((g) => ({ ...g, maddeler: g.maddeler.filter((m): m is Madde => !!m) }))
    .filter((g) => g.maddeler.length > 0);
};

/*
 * Masaların menüsü (Programlar, Ekonomi, Spor; kullanıcı: kendi çalışma
 * alanlarına ve görevlerine özel). Masam: masanın sayfasının bölümleri ve
 * Üretim panosu; Planlar: son onaylı planlar (salt okunur), takvim, Weekly
 * yalnız ön inceleme yapana (yönetici, Ekonomi); İletişim: posta ve izinler.
 * Muhabir listesi yok: işin muhabirine iş kartından ulaşılıyor. Sayılar
 * masanın önündeki karar (yayın kararı, yanıt bekleyen soru).
 */
export const masaMenusu = (ben: Kisi, birim: MasaBirimi): Grup[] => {
  const y = MASA_YOLU[birim];
  const tablodan = (s: string) => MENU.flatMap((g) => g.maddeler).find((m) => m.sayfa === s);
  const grup = (ad: Anahtar | undefined, maddeler: (Madde | false | undefined)[]): Grup => ({
    ad,
    maddeler: maddeler.filter((m): m is Madde => !!m && sayfaGorebilir(ben, m.sayfa.split("/")[0]) && (m.goster?.(ben) ?? true)),
  });
  return [
    grup(undefined, [tablodan("ana"), tablodan("talimatlar")]),
    grup("mgMasam", [
      { sayfa: `${y}/icerikler`, ad: "pmIcerikler", kisa: "pmIcerikler", ikon: Clapperboard, say: (d) => masaKararlari(d, birim).yayin },
      { sayfa: `${y}/oneriler`, ad: "pmOneriler", kisa: "pmOneriler", ikon: Lightbulb, say: (d) => masaKararlari(d, birim).soru },
      birim === "program" && { sayfa: `${y}/programlar`, ad: "kaProgramlar", kisa: "kaProgramlar", ikon: Tv },
      { sayfa: `${y}/arsiv`, ad: "pmArsiv", kisa: "pmArsiv", ikon: Archive },
      tablodan("uretim"),
    ]),
    grup("mgYayinPlanlari", [
      { sayfa: `${y}/planlar`, ad: "pmPlanlar", kisa: "pmPlanlar", ikon: FileText },
      (ben.rol === "yonetici" || birim === "ekonomi") && tablodan("haftalik"),
      tablodan("takvim"),
    ]),
    grup("mgIletisim", [tablodan("mesajlar"), tablodan("anmalar"), tablodan("posta"), tablodan("izinler")]),
  ].filter((g) => g.maddeler.length > 0);
};

/*
 * Newsdesk'in menüsü masaların kalıbıyla (kullanıcı: Programlar'ın tasarım
 * dili): Masam (sayfanın bölümleri, sayıları kararda; Üretim panosu, metin
 * kontrol, video), Yayın planları (Next Day onaydan sonra Newsdesk'in), Ekip
 * (muhabir atadığı için dış muhabirler), İletişim.
 */
export const newsdeskMenusu = (ben: Kisi): Grup[] => {
  const tablodan = (s: string) => {
    const m = MENU.flatMap((g) => g.maddeler).find((x) => x.sayfa === s);
    return m && { ...m, say: undefined };
  };
  const k = (f: (x: ReturnType<typeof newsdeskKararlari>) => number) => (d: Durum, b: Kisi) => f(newsdeskKararlari(d, b, bugun()));
  const grup = (ad: Anahtar | undefined, maddeler: (Madde | false | undefined)[]): Grup => ({
    ad,
    maddeler: maddeler.filter((m): m is Madde => !!m && sayfaGorebilir(ben, m.sayfa.split("/")[0]) && (m.goster?.(ben) ?? true)),
  });
  return [
    grup(undefined, [tablodan("ana"), TALIMATLAR()]),
    grup("mgMasam", [
      { sayfa: "newsdesk/sira", ad: "siradakiIslerim", kisa: "nkKisaSira", ikon: ListTodo, say: k((x) => x.sira) },
      { sayfa: "newsdesk/yayin", ad: "nkYayin", kisa: "nkKisaYayin", ikon: Send, say: k((x) => x.tbc) },
      { sayfa: "newsdesk/canli", ad: "nkCanlilar", kisa: "nkKisaCanli", ikon: Radio, say: k((x) => x.canli) },
      { sayfa: "newsdesk/arsiv", ad: "pmArsiv", kisa: "pmArsiv", ikon: Archive },
      tablodan("uretim"),
      tablodan("metinkontrol"),
      tablodan("video"),
      tablodan("videolar"),
    ]),
    grup("mgYayinPlanlari", [tablodan("nextday"), tablodan("haftalik"), tablodan("takvim")]),
    grup("mgEkip", [tablodan("muhabirler"), tablodan("hareketler"), tablodan("izinler")]),
    grup("mgIletisim", [tablodan("mesajlar"), tablodan("anmalar"), tablodan("posta")]),
  ].filter((g) => g.maddeler.length > 0);
};

/*
 * Planlama'nın menüsü (yeni tasarımda; belgeler/planlama-yeni-mimari.md): 30
 * madde, 7 grup ve başka masaların sayfaları yerine planlamacının işinin
 * sırasıyla gruplar, katlanmaz. Sayı yalnız karar bekleyen işte ve hepsi tek
 * kaynaktan (planlamaKararlari.ts). Masalar (Ekonomi, Programlar, Spor) kendi grubunda.
 * Menüden kalkan sayfalar (Feature, Başlıklar, Personel, Seyahat, Talepler, Metin kontrol,
 * Video, Proje planı) aramada ve adresle açılır; `MENU` katalog olarak kalır.
 */
export const planlamaMenusu = (ben: Kisi): Grup[] => {
  const tablodan = (s: string, ek: Partial<Madde> = {}): Madde | undefined => {
    const m = MENU.flatMap((g) => g.maddeler).find((x) => x.sayfa === s);
    return m && { ...m, say: undefined, ...ek };
  };
  const k = (f: (x: ReturnType<typeof kararlariGetir>) => number) => (d: Durum, b: Kisi) => f(kararlariGetir(d, b));
  const grup = (ad: Anahtar | undefined, maddeler: (Madde | false | undefined)[]): Grup => ({
    ad,
    maddeler: maddeler.filter((m): m is Madde => !!m && maddeGorunur(ben, m)),
  });
  // Rolü yönetici olanın maddeleri Yönetim'de; rolü yönetici olmayan admin aynılarını Admin grubunda görür (kullanıcı: admin ile
  // planlama ayrı, fazladan gördüğü her madde yalnız kendisinde olduğu belli olsun).
  const yonetici = ben.rol === "yonetici";
  const adminYoneticiMaddeleri = !yonetici && ben.hesapYoneticisi ? [MENU[0].maddeler.find((m) => m.sayfa === "panel"), tablodan("uretim"), tablodan("raporlar"), tablodan("gundem")] : [];
  const gruplar = [
    grup(undefined, [tablodan("ana"), yonetici && MENU[0].maddeler.find((m) => m.sayfa === "panel")]),
    grup("mgYayinPlanlari", [tablodan("nextday"), tablodan("haftalik"), tablodan("aylik"), tablodan("yillik"), tablodan("ozel"), tablodan("takvim"), tablodan("harita")]),
    grup("mgGelenler", [tablodan("oneriler", { say: k((x) => x.oneri) }), tablodan("takipler"), tablodan("mesajlar"), tablodan("anmalar"), tablodan("posta", { say: k((x) => x.posta) })]),
    grup("mgPaketlerGrubu", [
      tablodan("paketler", { say: k((x) => x.onay + x.sartli + x.gorevTalebi) }),
      tablodan("videolar"),
      tablodan("stok", { say: k((x) => x.uretim) }),
      (yonetici || ben.gorev === "stokTakip") && tablodan("uretim"),
    ]),
    // Masaların sayfaları (kullanıcı: planlamacı Ekonomi, Spor, Programlar sayfalarına menüden ulaşsın; yeni tasarımda kalkmıştı).
    grup("mgMasalar", [tablodan("ekonomi"), tablodan("programlar"), tablodan("spor")]),
    grup("mgEkip", [TALIMATLAR(), tablodan("gorevler", { say: k((x) => x.isler) }), tablodan("muhabirler"), tablodan("hareketler")]),
    // Organizasyon admin'de Admin grubunda (iki yerde olmasın); kişi düzenleme yetkili Planlama yöneticisinde burada.
    grup("mgYonetim", yonetici ? [tablodan("raporlar"), tablodan("gundem"), !ben.hesapYoneticisi && tablodan("organizasyon", { say: k((x) => x.hesapOnayi) })] : []),
    adminGrubu(ben, tablodan("organizasyon", { say: k((x) => x.hesapOnayi) }), adminYoneticiMaddeleri),
  ];
  return gruplar.filter((g) => g.maddeler.length > 0);
};

/*
 * Admin grubu (kullanıcı: admin ile planlamayı ayır; admin herkesin aynı yetkide olduğunu sanıyordu, hangi
 * maddenin yalnız kendisinde olduğunu bilsin): yalnız hesap yöneticisinin gördüğü sistem sayfaları, ayrı ve
 * belirgin grupta. Menüde olmayan her sayfayı Yönetim'e ekleyen eski kural kalktı; öbür sayfalar aramada ve adresle.
 */
const ADMIN_SAYFALARI = ["olcum", "muhasebe"];
export const adminGrubu = (ben: Kisi, organizasyon?: Madde, ek: (Madde | undefined)[] = []): Grup => {
  if (!ben.hesapYoneticisi) return { ad: "mgAdmin", maddeler: [] };
  const katalog = MENU.flatMap((g) => g.maddeler);
  const maddeler = [organizasyon ?? katalog.find((m) => m.sayfa === "organizasyon"), ...ADMIN_SAYFALARI.map((s) => katalog.find((m) => m.sayfa === s)), ...ek]
    .filter((m): m is Madde => !!m && maddeGorunur(ben, m))
    .map((m) => ({ ...m, say: m.sayfa === "organizasyon" ? organizasyon?.say : undefined }));
  return { ad: "mgAdmin", maddeler };
};

/*
 * Yöneticinin menüsü (yeni tasarımda kademedeki müdür ve koordinatör; kullanıcı:
 * yönetici karmaşık bölmeye ilgi göstermez; üç yönetici asistanı ajanla): ana
 * sayfa kokpit ("Kanal"); yayın planları; ekip (görevlendirmeler önde); yönetim
 * (raporlar, üretim panosu, görevler, yetkiliyse organizasyon ve muhasebe).
 * Öneriler, posta, stok ve paketler aramada (Ctrl+K) ve adresle.
 */
/*
 * Yönetim salonunun menüsü (kullanıcı: menüler olabildiğince sade; kalabalık menü ve iş akışı ayrıntısı
 * yok): beş bölüm, salonla aynı (Özet, Planlar, İçerikler, Ekip, Raporlar), Planlar'ın altında Takvim. Planların ve paketlerin
 * çalışma sayfaları aramada ve salonun "Planın kendisini aç" bağlantısında. Altta yalnız yetkisi olanın
 * yönetim sayfaları (organizasyon, muhasebe; tam yönetici hesap sayfaları da).
 */
export const yoneticiMenusu = (ben: Kisi): Grup[] => {
  const tablodan = (s: string): Madde | undefined => {
    const m = MENU.flatMap((g) => g.maddeler).find((x) => x.sayfa === s);
    return m && maddeGorunur(ben, m) ? { ...m, say: undefined } : undefined;
  };
  const salon = sayfaGorebilir(ben, "salon");
  const bolum = (sayfa: string, ad: Anahtar, ikon: LucideIcon): Madde | undefined => (salon ? { sayfa, ad, kisa: ad, ikon } : undefined);
  const ana: Madde[] = [
    { sayfa: "ana", ad: "slOzet", kisa: "slOzet", ikon: House },
    bolum("salon/planlar", "slPlanlar", CalendarDays),
    // Yönetici takvimi (kullanıcı: yöneticinin en önemli takip yeri; aylık ve yıllık plandan). Planlama takvimi onun içinden.
    bolum("salon/takvim", "slTakvim", Calendar),
    bolum("salon/icerikler", "slIcerikler", Clapperboard),
    bolum("salon/ekip", "slEkip", Users),
    bolum("salon/raporlar", "slRaporlar", ChartColumn),
    TALIMATLAR(),
  ].filter((m): m is Madde => !!m);
  // Kurum yöneticisi işleyişe girmez (kullanıcı): menüde salonun beş bölümü; Muhasebe kademedeki müdürün (muhasebe.md),
  // kişi düzenleme yetkisi varsa Organizasyon. Tam yönetici (koordinatör) bunları ayrı Admin grubunda görür.
  const yonetim = ben.hesapYoneticisi ? [] : [tablodan("organizasyon"), tablodan("muhasebe")].filter((m): m is Madde => !!m);
  return [{ ad: undefined, maddeler: ana }, ...(yonetim.length ? [{ ad: "mgYonetim" as Anahtar, maddeler: yonetim }] : []), adminGrubu(ben)].filter((g) => g.maddeler.length > 0);
};

/* Yeni tasarımda Planlama'nın kendi menüsü ve ana sayfası: Planlama (ve onun "gibi" çalışan birim) ve tam yönetici (kullanıcı isteği; önce tam yönetici eski menüde kalıyordu). */
export const planlamaYeniMi = (ben: Kisi, yeni: boolean) => yeni && !kisitliKisi(ben) && (!!ben.hesapYoneticisi || izinBirimi(ben.birim) === "planlama");

/** Birime özel menü (masa ya da yeni tasarımda Planlama); yoksa tablonun kendisi. */
export const birimMenusu = (ben: Kisi, yeni: boolean): { tur: string; gruplar: Grup[] } | undefined => {
  if (muhabirEkraniMi(ben)) return { tur: "muhabir", gruplar: muhabirMenusu(ben) };
  const masa = masaBirimi(ben);
  if (masa) return { tur: masa, gruplar: masaMenusu(ben, masa) };
  if (newsdeskMasasi(ben)) return { tur: "newsdesk", gruplar: newsdeskMenusu(ben) };
  // Kademedeki kişi (tam yönetici de: kullanıcı, Input müdürü yönetici gibi değildi) yöneticinin menüsünde; kademe dışındaki tam yönetici Planlama'nınkinde.
  if (yeni && yonetimdeMi(ben)) return { tur: "yonetim", gruplar: yoneticiMenusu(ben) };
  if (planlamaYeniMi(ben, yeni)) return { tur: "planlama", gruplar: planlamaMenusu(ben) };
  return undefined;
};

/** Kişinin menü grupları: birime özel menü ya da tablonun görünür maddeleri (telefondaki panel de). */
export const menuGruplari = (ben: Kisi, yeni = false): Grup[] =>
  birimMenusu(ben, yeni)?.gruplar ?? MENU.map((g) => ({ ad: g.ad, maddeler: g.maddeler.filter((m) => maddeGorunur(ben, m)) })).filter((g) => g.maddeler.length > 0);

/** Maddenin kişiye göre adı: muhabirin menüsü kendi işine daralıyor ("İşlerim", "Önerilerim"). */
export const maddeAdi = (ben: Kisi, m: Madde): Anahtar => (muhabirEkraniMi(ben) && m.adMuhabir ? m.adMuhabir : m.ad);

/** Maddenin kısa adı (workspace sekmesi, arama penceresi); muhabirde kendi işi. */
export const kisaAdi = (ben: Kisi, m: Madde): Anahtar => (muhabirEkraniMi(ben) && m.kisaMuhabir ? m.kisaMuhabir : m.kisa);

/* Menüde olmayan ama adresle açılan sayfa; workspace bölmesinin başlığı onu da adlandırsın. */
const PROFIL: Madde = { sayfa: "profil", ad: "profilim", kisa: "kaProfil", ikon: CircleUser };

/** Sayfanın menü maddesi: workspace bölmesi adını ve ikonunu buradan alıyor. */
export const sayfaMaddesi = (sayfa: string): Madde | undefined =>
  sayfa === PROFIL.sayfa ? PROFIL : MENU.flatMap((g) => g.maddeler).find((m) => m.sayfa === sayfa);

/** Workspace'e eklenebilecek sayfalar, menünün gruplarıyla; kişi menüde ne görüyorsa o. */
export const bolmeModulleri = (ben: Kisi) =>
  MENU.map((g) => ({ ad: g.ad, maddeler: g.maddeler.filter((m) => maddeGorunur(ben, m) && bolmeyeGirer(ben, m.sayfa)) })).filter((g) => g.maddeler.length > 0);

/*
 * Açık gruplar tarayıcıda hatırlanıyor (dil seçimi gibi kişiye değil
 * tarayıcıya bağlı bir görünüm tercihi; kayıt şeması değişmiyor). Özel
 * pencerede saklanamazsa yalnız açık sayfanın grubu açık kalır.
 */
const GRUPLAR_SAKLA = "trt-planlama-menu-gruplar";
const acikGruplariOku = (): string[] => {
  try {
    const ham = localStorage.getItem(GRUPLAR_SAKLA);
    return ham ? (JSON.parse(ham) as string[]) : [];
  } catch {
    return [];
  }
};
const acikGruplariYaz = (gruplar: string[]) => {
  try {
    localStorage.setItem(GRUPLAR_SAKLA, JSON.stringify(gruplar));
  } catch {
    /* saklanamıyorsa yalnız bu oturumda geçerli */
  }
};

/** Sayfanın başlıklı grubu; ana sayfa ve panelin grubu yok. */
const sayfaGrubu = (sayfa: string) => MENU.find((g) => g.ad && g.maddeler.some((m) => m.sayfa === sayfa))?.ad;

function MenuBagi({ m, ben, acik }: { m: Madde; ben: Kisi; acik: string }) {
  const { t } = useDil();
  const v = useVeri();
  const sayi = muhabirEkraniMi(ben) && m.sayfa === "oneriler" ? muhabirOneriSayisi(v, ben) : dilDenetmeniMi(ben) && m.sayfa === "ana" ? dilSirasi(v, ben).length + dilParcaSirasi(v, ben).length : (m.say?.(v, ben) ?? 0);
  const Ikon = m.ikon;
  // "Öneri gönder" Önerilerim'in alt adresi: ikisi aynı anda vurgulanmasın.
  const yeni = typeof location !== "undefined" && location.hash.startsWith("#/oneriler/yeni");
  // Masanın bölümleri alt adres ("#/programlar/arsiv"); çıplak masa adresi İçerikler'i açıyor.
  const hash = typeof location !== "undefined" ? location.hash : "";
  const etkin =
    m.sayfa === ONERI_GONDER.sayfa ? yeni
    : m.sayfa.includes("/") ? hash.startsWith(`#/${m.sayfa}`) || (m.sayfa.endsWith("/icerikler") && hash === `#/${m.sayfa.split("/")[0]}`)
    : acik === m.sayfa && !(m.sayfa === "oneriler" && yeni);
  return (
    <a href={`#/${m.sayfa}`} className={etkin ? "acik" : ""} aria-current={etkin ? "page" : undefined}>
      <Ikon size={18} />
      {t(maddeAdi(ben, m))}
      {sayi > 0 ? <span className="say">{sayi}</span> : m.taslak ? <span className="taslak-nokta" title={t("taslakAkis")} /> : null}
    </a>
  );
}

/**
 * Sol menü. Bütün maddeler hep açık dururken kalabalık görünüyordu;
 * gruplar artık basınca açılıp kapanıyor ve kapalı grubun yanında
 * maddelerin iş sayıları toplanıyor ki neyin beklediği yine görünsün.
 * Açık sayfanın grubu her sayfa değişiminde kendiliğinden açılıyor.
 * Başlıksız grup (ana sayfa, panel) ve kişinin tek maddesini gördüğü grup
 * (muhabirde "Takvimim") katlanmıyor: tek seçenek için grup açtırmak
 * boşuna bir basış. Menünün tamamı üst çubuktaki düğmeyle gizleniyor
 * (Kabuk); `id` o düğmenin hedefi.
 */
export default function AnaMenu({ ben, acik }: { ben: Kisi; acik: string }) {
  const { t, ad } = useDil();
  // Yeni tasarımda menü açık zeminde: lacivert yazılı logo.
  const yeniTasarim = useYeniTasarim();
  const muhabir = muhabirEkraniMi(ben);
  // Sade ekranlılar (dil denetmeni, muhasebe): kendi sayfası ve Ayarlar.
  const dilci = sadeEkranMi(ben);
  const ozel = birimMenusu(ben, yeniTasarim);
  const masa = ozel?.tur;
  const v = useVeri();
  const [acikGruplar, setAcikGruplar] = useState<string[]>(acikGruplariOku);

  useEffect(() => {
    const g = sayfaGrubu(acik);
    if (g) setAcikGruplar((x) => (x.includes(g) ? x : [...x, g]));
  }, [acik]);
  useEffect(() => acikGruplariYaz(acikGruplar), [acikGruplar]);

  const degistir = (g: string) => setAcikGruplar((x) => (x.includes(g) ? x.filter((y) => y !== g) : [...x, g]));

  return (
    <nav className={`menu${masa ? ` masa-${masa}` : ""}`} id="ana-menu" aria-label={t("anaMenu")}>
      <a className="marka" href="#/" aria-label={t("uygulama")}>
        {/* Yönetim salonunda menü lacivert: açık yazılı logo, altında salonun adı. */}
        <Logo koyu={!yeniTasarim || masa === "yonetim"} />
      </a>
      <span className="marka-alt">{t(masa === "yonetim" ? "slMarkaAlt" : "markaAlt")}</span>
      {/* Muhabirin adı sayfanın üstünde tek satırda (Kabuk); menüde ayrıca kutu yok. */}
      {!muhabir && masa !== "yonetim" && <div className="birim-kutusu">
        <Building size={20} />
        <div>
          {muhabir ? ad(ben) : birimAdi(ben.birim)}
          <small>{gorevAdi(ben.gorev)}</small>
        </div>
      </div>}
      {dilci && (
        <>
          <div className="menu-grup" data-dil-menusu>
            {muhabirMaddeleri(ben, dilDenetmeniMi(ben) ? ["ana"] : ["muhasebe"]).map((m) => (
              <MenuBagi key={m.sayfa} m={m} ben={ben} acik={acik} />
            ))}
          </div>
          {dilDenetmeniMi(ben) && <DilGecmisiMenusu />}
          <div className="menu-grup menu-alta">
            {muhabirMaddeleri(ben, MUHABIR_ALT).map((m) => (
              <MenuBagi key={m.sayfa} m={m} ben={ben} acik={acik} />
            ))}
          </div>
        </>
      )}
      {masa && (
        <>
          {ozel!.gruplar.map((g, i) => (
            <div className={`menu-grup${g.ad === "mgAdmin" ? " menu-grup-admin" : ""}`} key={i} data-masa-menusu={i === 0 && !muhabir ? masa : undefined} data-birim-menusu={i === 0 ? masa : undefined} data-muhabir-menusu={i === 0 && muhabir ? "" : undefined} data-menu-admin={g.ad === "mgAdmin" || undefined}>
              {g.ad && (
                <div className="menu-grup-ad">
                  {g.ad === "mgAdmin" && <ShieldCheck size={13} aria-hidden="true" />}
                  {t(g.ad)}
                </div>
              )}
              {g.maddeler.map((m) => (
                <MenuBagi key={m.sayfa} m={m} ben={ben} acik={acik} />
              ))}
            </div>
          ))}
          {/* Ayarlar muhabirde altta (muhabir-dil-ekrani.md); öbür masalarda avatar menüsünde, sol menüde tekrarı yok. */}
          {muhabir && (
            <div className="menu-grup menu-alta">
              {muhabirMaddeleri(ben, MUHABIR_ALT).map((m) => (
                <MenuBagi key={m.sayfa} m={m} ben={ben} acik={acik} />
              ))}
            </div>
          )}
        </>
      )}
      {!muhabir && !dilci && !masa && MENU.map((g, i) => {
        const maddeler = g.maddeler.filter((m) => maddeGorunur(ben, m));
        if (!maddeler.length) return null;
        if (!g.ad || maddeler.length === 1) {
          return (
            <div className="menu-grup" key={i}>
              {maddeler.map((m) => (
                <MenuBagi key={m.sayfa} m={m} ben={ben} acik={acik} />
              ))}
            </div>
          );
        }
        const grupAcik = acikGruplar.includes(g.ad);
        const sayi = maddeler.reduce((s, m) => s + (m.say?.(v, ben) ?? 0), 0);
        const id = `menu-grup-${i}`;
        return (
          <div className="menu-grup" key={i}>
            <button type="button" className="menu-grup-bas" aria-expanded={grupAcik} aria-controls={id} onClick={() => degistir(g.ad!)}>
              {t(g.ad)}
              {!grupAcik && sayi > 0 && <span className="say">{sayi}</span>}
              <ChevronDown size={14} className="ok" aria-hidden="true" />
            </button>
            <div className="menu-grup-maddeler" id={id} hidden={!grupAcik}>
              {maddeler.map((m) => (
                <MenuBagi key={m.sayfa} m={m} ben={ben} acik={acik} />
              ))}
            </div>
          </div>
        );
      })}
      <div className="menu-alt">
        {!GERCEK && t("ornekVeriKisa")}
      </div>
    </nav>
  );
}
