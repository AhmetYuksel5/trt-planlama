import { MuhabirPlanlari } from "./ekranlar/PlanOkuma";
import { SonGuncellemeler } from "./bilesenler/SonGuncellemeler";
import { muhabirEkraniMi } from "./yapi";
import { Building } from "lucide-react";
import { SayfaBasi } from "./ekranlar/ana/Planlama";
import { PAKET_SEKMELERI, type PaketSekmesi } from "./paketSekmeleri";
import { Suspense, lazy, useEffect, useState, type ReactNode } from "react";
import { BolmeUyarisi, GomuluKabuk } from "./bilesenler/Gomulu";
import Kabuk from "./bilesenler/Kabuk";
import { MuhabirCerceve, MuhabirHaberlerim, MuhabirOnerilerim, MuhabirYapilacaklar } from "./ekranlar/ana/Muhabir";
import AnaSayfa from "./ekranlar/AnaSayfa";
import { DilIsiSayfasi } from "./bilesenler/DilGecmisi";
import { Yetkisiz } from "./bilesenler/Yetkisiz";
// Ayarlar ve öneri ekranları ilk açıldıklarında iner (açılış hızı).
const Ayarlar = lazy(() => import("./ekranlar/Ayarlar").then((m) => ({ default: m.Ayarlar })));
import Giris from "./ekranlar/Giris";
import GercekGiris from "./ekranlar/GercekGiris";
/* Dünya masası ayrı parça: harita çizimi (d3-geo) ve ülke verisi yalnız bu sayfada iner. */
/*
 * Açılışı hızlandırmak için (kullanıcı: sayfa geç yükleniyor) ekranlar ilk açıldıklarında iner: açılışta yalnız
 * kabuk, ana sayfa ve muhabirin ekranı gelir; ana dosya 3,2 MB'tı. Kabuk içeriği Suspense'le bekler.
 */
const Raporlar = lazy(() => import("./ekranlar/Raporlar"));
const Takipler = lazy(() => import("./ekranlar/Takipler"));
const Gorevler = lazy(() => import("./ekranlar/Gorevler"));
const Hareketler = lazy(() => import("./ekranlar/Hareketler"));
const Videolar = lazy(() => import("./ekranlar/Videolar"));
const KayitSayfasi = lazy(() => import("./ekranlar/KayitSayfasi"));
const KodlaGiris = lazy(() => import("./ekranlar/KodlaGiris"));
const NdToplanti = lazy(() => import("./ekranlar/nextday/Toplanti"));
const Organizasyon = lazy(() => import("./ekranlar/organizasyon/Organizasyon"));
const Gundem = lazy(() => import("./ekranlar/Gundem"));
const Cikti = lazy(() => import("./ekranlar/nextday/Cikti"));
const TakdirBildirimi = lazy(() => import("./ekranlar/nextday/Takdir"));
const NextDayBelge = lazy(() => import("./ekranlar/belge/NextDayBelge"));
const HaftalikBelge = lazy(() => import("./ekranlar/belge/HaftalikBelge"));
const NextDayListe = lazy(() => import("./ekranlar/nextday/Liste"));
const PlanEkrani = lazy(() => import("./ekranlar/nextday/Plan"));
const PaketDetay = lazy(() => import("./ekranlar/PaketDetay"));
const OzelCikti = lazy(() => import("./ekranlar/OzelCikti"));
const HaftalikCagri = lazy(() => import("./ekranlar/haftalik/Cagri"));
const HaftalikCikti = lazy(() => import("./ekranlar/haftalik/Cikti"));
const HaftalikListe = lazy(() => import("./ekranlar/haftalik/Liste"));
const HaftalikPlanEkrani = lazy(() => import("./ekranlar/haftalik/Plan"));
const HaftalikToplanti = lazy(() => import("./ekranlar/haftalik/Toplanti"));
const ProjePlani = lazy(() => import("./ekranlar/ProjePlani"));
const Egitim = lazy(() => import("./ekranlar/Egitim"));
const OrtamSayfasi = lazy(() => import("./ekranlar/ortam/Ortam"));
const YeniOrtam = lazy(() => import("./ekranlar/ortam/YeniOrtam"));
const Takvim = lazy(() => import("./ekranlar/takvim/Takvim"));
const YoneticiPaneli = lazy(() => import("./ekranlar/YoneticiPaneli"));
const DilDenetimi = lazy(() => import("./ekranlar/ana/DilDenetimi"));
const Tanitim = lazy(() => import("./ekranlar/Tanitim"));
const StokSayfasi = lazy(() => import("./ekranlar/StokSayfasi").then((m) => ({ default: m.StokSayfasi })));
const Muhasebe = lazy(() => import("./ekranlar/Muhasebe").then((m) => ({ default: m.Muhasebe })));
const Cagri = lazy(() => import("./ekranlar/oneri/Eposta").then((m) => ({ default: m.Cagri })));
const Duyuru = lazy(() => import("./ekranlar/Duyuru").then((m) => ({ default: m.Duyuru })));
const Yanitlar = lazy(() => import("./ekranlar/oneri/Eposta").then((m) => ({ default: m.Yanitlar })));
const Posta = lazy(() => import("./ekranlar/posta/Posta").then((m) => ({ default: m.Posta })));
const Mesajlar = lazy(() => import("./ekranlar/Mesajlar").then((m) => ({ default: m.Mesajlar })));
const Anmalar = lazy(() => import("./ekranlar/Anmalar").then((m) => ({ default: m.Anmalar })));
const Aylik = lazy(() => import("./ekranlar/aylik/Aylik").then((m) => ({ default: m.Aylik })));
import { YoneticidenSeridi } from "./bilesenler/YoneticidenSeridi";
const Talimatlar = lazy(() => import("./ekranlar/Talimatlar"));
const TalimatSayfasi = lazy(() => import("./ekranlar/Talimat"));
const Yillik = lazy(() => import("./ekranlar/yillik/Yillik").then((m) => ({ default: m.Yillik })));
const OzelListe = lazy(() => import("./ekranlar/OzelYayin").then((m) => ({ default: m.OzelListe })));
const OzelSayfa = lazy(() => import("./ekranlar/OzelYayin").then((m) => ({ default: m.OzelSayfa })));
const OneriRaporuSayfasi = lazy(() => import("./ekranlar/OneriRaporu").then((m) => ({ default: m.OneriRaporuSayfasi })));
const RaporDriveYukleyici = lazy(() => import("./ekranlar/OneriRaporu").then((m) => ({ default: m.RaporDriveYukleyici })));
const Karakutu = lazy(() => import("./ekranlar/Karakutu").then((m) => ({ default: m.Karakutu })));
import type { SalonBolumu } from "./ekranlar/yeni/Salon";
const Salon = lazy(() => import("./ekranlar/yeni/Salon"));
const OlcumSayfasi = lazy(() => import("./ekranlar/Olcum").then((m) => ({ default: m.OlcumSayfasi })));
// Isı katmanı yalnız açıkken iner (olcum.ts → isiKatmani).
const IsiKatmani = lazy(() => import("./bilesenler/IsiKatmani").then((m) => ({ default: m.IsiKatmani })));
const Basliklar = lazy(() => import("./ekranlar/Basliklar"));
const BaslikSayfasi = lazy(() => import("./ekranlar/Basliklar").then((m) => ({ default: m.BaslikSayfasi })));
const MasaSayfasi = lazy(() => import("./ekranlar/program/ProgramMasasi").then((m) => ({ default: m.MasaSayfasi })));
const GorevPostasiPenceresi = lazy(() => import("./ekranlar/GorevPostasiPenceresi").then((m) => ({ default: m.GorevPostasiPenceresi })));
const PaketKartiPenceresi = lazy(() => import("./ekranlar/PaketKartiPenceresi").then((m) => ({ default: m.PaketKartiPenceresi })));
const Harita = lazy(() => import("./ekranlar/harita/Harita"));
const Sahne = lazy(() => import("./ekranlar/harita/Sahne"));
const Kumanda = lazy(() => import("./ekranlar/harita/Sahne").then((m) => ({ default: m.Kumanda })));
import { IsAkisi, Paketler, SonucBekleyenler } from "./ekranlar/Listeler";
const OneriDetay = lazy(() => import("./ekranlar/oneri/Oneriler").then((m) => ({ default: m.OneriDetay })));
const OnerilerListe = lazy(() => import("./ekranlar/oneri/Oneriler").then((m) => ({ default: m.OnerilerListe })));
const YeniOneri = lazy(() => import("./ekranlar/oneri/Oneriler").then((m) => ({ default: m.YeniOneri })));
// Kişiler ekranı ilk açıldığında iner (Kullanıcılar ve toplu iletişim penceresiyle birlikte ağır).
const Gorevlendirmeler = lazy(() => import("./ekranlar/Personel").then((m) => ({ default: m.Gorevlendirmeler })));
const KisiDetay = lazy(() => import("./ekranlar/Personel").then((m) => ({ default: m.KisiDetay })));
const PersonelListe = lazy(() => import("./ekranlar/Personel").then((m) => ({ default: m.PersonelListe })));
import { Bos, bildir } from "./bilesenler/Parcalar";
import { useDil } from "./dil";
import { gercekKipKurulu } from "./firebase-ayar";
import { bugun, gunEkle } from "./tarih";
import { eskiSurumMu, surumDenetle } from "./surum";
import { GERCEK, YALNIZ_DEMO, firebaseYukle, useGercekDurum, baglantiCanliMi, useSunucuyaEsit } from "./kip";
import { sistemIsiyle } from "./karakutu";
import { aktarimBilgisiGetir, aktarimOnizlenebilir } from "./aktarimKapi";
import { videosuzDosyalar } from "./transfer";
import { demoOlcumDeposu, isSayildi, isiKatmaniAcik, olcumBaslat, olcumKapali } from "./olcum";
import { useBen } from "./oturum";
import {
  haftaBul,
  kisiBul,
  oneriBul,
  paketBul,
  planBul,
  useVeri,
  yarinPlani,
  yazisDinleyicileri,
  getir,
} from "./veri";
// veri.ts eylemler.ts'ten önce yüklenmeli: açılışta örnek veriyi kurarken eposta.ts'e dayanıyor (döngü).
import { MASA_ADI, MASA_IKONU } from "./ekranlar/program/masaAdlari";
import { NewsdeskSayfasi } from "./ekranlar/ana/Newsdesk";
import { NEWSDESK_BOLUMLERI, type NewsdeskBolumu } from "./newsdesk";
import { MASA_YOLU, PROGRAM_BOLUMLERI, type MasaBirimi, type ProgramBolumu } from "./programMasasi";
import { rotaAktarabilir, rotaDoneminiAktar } from "./rotaAktar";
import { gunPlaniKimligi, ekimOzelPaketleriniKapat, gecenTbcPaketleriKapat, demoStaffingPostasi, demoTakvimAdaylari, dilDenetmenleriniTasi, eskiOnerileriCevir, eskiTakipleriSil, haftalikAktarimlariniTamamla, kayipBasliklariOnar, kapanmisPaketleriOnar, haftalikPaketBasliklariniDuzelt, masaPaketleriniStoktanAyir, kunyeleriDoldur, stokPaketleriniHazirlaraAl, hazirYayinlariniEsitle, kesinlesmisRetleriCikar, masaGorevleriniTakibeAl, gorevDuragindaKalanlariGecir, geriAlinanGorevleriTemizle, muhabirUnvanlariniEsitle, ozelNafizeleriCevir, ozelCanlilariniBagla, ozelTalepleriMaddeyeCevir, ozelEskiPaketleriCevir, ozelYayinlananlariIsaretle, yetimOzelKayitlariniTemizle, onerileriPlanlaEsitle, planCiftleriniTopla, yarinPlaniniAc, yonetimiAgacaTasi, kullanimYaz, aktarimDogrulayiciKur, oneriRaporuHazirla, gorevleriPlanaBagla, yuklemeDuraklariniKapat, sonucHatirlat, fikralariTemizle, aylikBicimFarklariniEsitle, eskiTalimatlariCevir, talimatHatirlatmalariniYaz, yazismaVideolariniIsle } from "./eylemler";
import { izlemede } from "./izleme";
import { cihazAlgila, kanalAlgila } from "./kullanim";
import { otoCagriEsitle, otoHataYeni } from "./otoCagri";
import { otoHataMetni } from "./otoCagriHata";
import {
  kisitliKisi,
  oneriGorebilir,
  paketGorebilir,
  postaGorebilir,
  sayfaGorebilir,
  yapabilir,
  dilDenetmeniMi,
  muhasebeciMi,
  masaOneriyiGorur,
  hesapYetkisi,
} from "./yetki";
import { GOMULU, useYol } from "./yol";

/**
 * Uygulamanın girişi: oturum yoksa demo giriş, varsa kabuk ve sayfa.
 *
 * Proje planı girişsiz açılıyor; yöneticilere bağlantıyla gösterilecek.
 * Her sayfa önce birim iznine (yetki.ts → SAYFA_IZNI), kayıt sayfaları
 * ayrıca kaydın görünürlüğüne bakıyor: muhabir başka muhabirin paketinin
 * adresini elle yazsa da "yetkisiz" görüyor.
 *
 * Workspace bölmesinde (GOMULU) aynı sayfalar kabuksuz çiziliyor; menü ve
 * üst çubuk üst pencerede bir kez duruyor.
 *
 * Gerçek kipte (kip.ts) kayıt Firebase'den geliyor: oturum ve kayıt hazır
 * olana kadar "yükleniyor", oturum yoksa gerçek giriş. Demo giriş ekranı
 * yalnız demoda.
 */
/* Gün dönümünü yakalamak için arada bir: uygulama gece açık kalsa da sabah yarının planı hazır. */
const GUN_YOKLAMA = 10 * 60 * 1000;
const UYANMA_PAYI = 2 * 60 * 1000;

/*
 * E-postadan dönüş: eski giriş bağlantısı (baglanti), şifre belirleme ve
 * doğrulama (sifre; depo/firebase.ts → sifreDonusu). İkisi de giriş ekranını açar.
 */
const BAGLANTI_DONUSU = !YALNIZ_DEMO && ["baglanti", "sifre"].includes(new URLSearchParams(location.search).get("giris") ?? "");

export default function App() {
  const { t } = useDil();
  const yol = useYol();
  const ben = useBen();
  const v = useVeri();
  const gd = useGercekDurum();
  const kayitHazir = !GERCEK || gd.tur === "hazir";
  // Sistemin yazışları önbellekten kurulan ilk görüntüyle değil, sunucuyla eşitlenmiş kayıtla (kip.ts → sunucuyaEsitlendi).
  const esit = useSunucuyaEsit();
  const sistemHazir = kayitHazir && (!GERCEK || esit);

  // Gerçek kipte Firebase sonradan yükleniyor; oturum ve kayıt gelince ekran açılıyor.
  useEffect(() => {
    if (GERCEK && gercekKipKurulu())
      firebaseYukle().then((f) => f.gercekKipiBaslat());
  }, []);
  // Ortak kayda yazılamadıysa (bağlantı, yetki) kişi bilsin; iş ekranda kaldı ama kayda gitmedi.
  useEffect(() => {
    // Sebep yazılı (kullanıcı: "hatanın sebebi yazmıyor, sadece kaydedilemiyor"): Firestore'un hata kodundan.
    const f = (e: Event) => {
      const kod = String((e as CustomEvent).detail ?? "").replace("firestore/", "");
      const neden = { "permission-denied": "kayitHatasiYetki", unauthenticated: "kayitHatasiYetki", "resource-exhausted": "kayitHatasiKota", unavailable: "kayitHatasiBaglanti", "deadline-exceeded": "kayitHatasiBaglanti", "invalid-argument": "kayitHatasiBuyuk" } as const;
      bildir(t(neden[kod as keyof typeof neden] ?? "kayitHatasi", { kod }));
    };
    window.addEventListener("trt-kayit-hatasi", f);
    return () => window.removeEventListener("trt-kayit-hatasi", f);
  }, [t]);
  // Kayıt henüz sunucuyla eşitlenmedi (açılışın ilk saniyeleri): eylem yazılmadı, kişi bilsin.
  useEffect(() => {
    const f = () => setTimeout(() => bildir(t("esitlenmediYazilmadi")));
    window.addEventListener("trt-esitlenmedi", f);
    return () => window.removeEventListener("trt-esitlenmedi", f);
  }, [t]);
  // İzlemede eylem yazmadı; eylemin kendi "kaydedildi" bildirimi ardından gelmesin diye bir tur sonra.
  useEffect(() => {
    const f = () => setTimeout(() => bildir(t("izlemeYazilmadi")));
    window.addEventListener("trt-izleme-yazilmadi", f);
    return () => window.removeEventListener("trt-izleme-yazilmadi", f);
  }, [t]);
  // Next Day her gün sürüyor: yarının planı yoksa sistem önceki planın şablonuyla açıyor.
  // Bölmeler değil üst pencere yokluyor: dört bölme aynı işi dört kez yapmasın. Gerçek kipte kayıt gelince.
  // Gerçek kipte kısıtlı kişi (muhabir) kaydın yalnız kendi parçasını görüyor: planı yok sanıp gerçeğinin üstüne boş plan yazardı.
  const [driveHafta, setDriveHafta] = useState<string | null>(null);
  const sistemYazar = !GERCEK || (!!ben && !kisitliKisi(ben));
  // Kişi taşıyan işler (birim değişir) gerçek kipte yalnız kişi düzenleme yetkilisinde: kural öbürünün yazışını reddediyor, her yoklamada "kayıt hatası" çıkıyordu.
  const kisiTasir = !GERCEK || (!!ben && hesapYetkisi(ben, "kisiDuzenle"));
  useEffect(() => {
    if (GOMULU || !sistemHazir || !sistemYazar) return;
    /*
     * Uyuyan bilgisayarın sekmesi uyanınca kaydı günlerce eski, bağlantısı bir an canlı görünüyor; sistem işleri o an
     * çalışıp kesinleşmiş planı eski şablonla yeniden kurmuştu (kullanıcı). Zamanlayıcı atlamışsa bu tur geçilir, kayıt
     * tazelensin diye iki dakika beklenir; sekme eski sürümse hiç çalışmaz.
     */
    let sonTur = Date.now();
    let bekle = 0;
    let erken: ReturnType<typeof setTimeout> | undefined;
    const uyandi = () => {
      const an = Date.now();
      const ara = an - sonTur;
      sonTur = an;
      if (ara > GUN_YOKLAMA * 1.5) {
        bekle = an + UYANMA_PAYI;
        void surumDenetle();
        clearTimeout(erken);
        erken = setTimeout(yokla, UYANMA_PAYI + 1000);
      }
      return an < bekle;
    };
    // Gerçek kipte plan ancak sunucuda da yoksa kurulur.
    const planiAc = () => {
      if (!GERCEK) return yarinPlaniniAc();
      const tarih = gunEkle(bugun(), 1);
      if (getir().planlar.some((p) => p.tarih === tarih)) return;
      void firebaseYukle()
        .then((f) => f.sunucudaPlanVar(gunPlaniKimligi(tarih)))
        .then((var_) => !var_ && !eskiSurumMu() && sistemIsiyle("yarinPlaniniAc", yarinPlaniniAc))
        .catch((hata) => console.error("yarinPlaniniAc", hata));
    };
    const yokla = () => {
      if (GERCEK && (uyandi() || eskiSurumMu())) return;
      // İzlemede yazış kapalı; plan, yöneticinin kendi sekmesinde ya da başkasınınkinde açılır.
      if (izlemede()) return;
      // Bağlantı kopukken sistem yazmaz: önbellekteki görüntü bayat olabilir (kip.ts → baglantiCanliMi).
      if (GERCEK && !baglantiCanliMi()) return;
      /*
       * Her iş ayrı korumada: biri kayıttaki beklenmedik bir öğede hata
       * fırlatınca bütün uygulama beyaz kalıyordu (gizli pencerede, yani
       * kayıtsız açılınca sorun yoktu). Bozulan iş atlanıyor, öbürleri ve
       * sayfa çalışıyor; hata konsolda.
       */
      // Adları nesnenin anahtarında: kara kutu sistemin işini adıyla yazıyor (karakutu.ts → sistemIsiyle); fonksiyon adı derlemede kısalıyor.
      const isler: Record<string, () => unknown> = { ozelNafizeleriCevir, ozelTalepleriMaddeyeCevir, ozelEskiPaketleriCevir, ekimOzelPaketleriniKapat, gecenTbcPaketleriKapat, ozelCanlilariniBagla, ozelYayinlananlariIsaretle, yetimOzelKayitlariniTemizle, planCiftleriniTopla, haftalikPaketBasliklariniDuzelt, masaPaketleriniStoktanAyir, yarinPlaniniAc: planiAc, haftalikAktarimlariniTamamla, kayipBasliklariOnar, kapanmisPaketleriOnar, eskiOnerileriCevir, eskiTakipleriSil, onerileriPlanlaEsitle, muhabirUnvanlariniEsitle, dilDenetmenleriniTasi, yonetimiAgacaTasi, demoTakvimAdaylari, demoStaffingPostasi, kunyeleriDoldur, stokPaketleriniHazirlaraAl, hazirYayinlariniEsitle, kesinlesmisRetleriCikar, masaGorevleriniTakibeAl, gorevDuragindaKalanlariGecir, geriAlinanGorevleriTemizle, gorevleriPlanaBagla, yuklemeDuraklariniKapat, sonucHatirlat, fikralariTemizle, aylikBicimFarklariniEsitle, eskiTalimatlariCevir, talimatHatirlatmalariniYaz, yazismaVideolariniIsle };
      for (const [ad, is] of Object.entries(isler)) {
        if (!kisiTasir && (is === dilDenetmenleriniTasi || is === yonetimiAgacaTasi)) continue;
        try {
          sistemIsiyle(ad, is);
        } catch (hata) {
          console.error(ad, hata);
        }
      }
      // Haftalık öneri raporu: Perşembe 15:00'ten sonra yöneticilere bildirim; işareti bu tarayıcı yazdıysa Drive kopyası da buradan.
      try {
        const hafta = sistemIsiyle("oneriRaporuHazirla", oneriRaporuHazirla);
        if (hafta && GERCEK) setDriveHafta(hafta);
      } catch (hata) {
        console.error("oneriRaporuHazirla", hata);
      }
    };
    yokla();
    const z = setInterval(yokla, GUN_YOKLAMA);
    return () => (clearInterval(z), clearTimeout(erken));
  }, [sistemHazir, sistemYazar, kisiTasir]);

  /*
   * Otomatik çağrı (otoCagri.ts): kapının gönderdiği çağrı kayda girsin (yanıtlar
   * ona bağlanır), gönderen muhabir listesini tazelesin; saatte bir. Gönderim
   * olmadıysa gönderen bir kez bildirim görür.
   */
  const otoKisi = GERCEK && !!ben && postaGorebilir(ben) && yapabilir(ben, "cagriHazirla") ? ben : null;
  const otoId = otoKisi?.id;
  useEffect(() => {
    if (GOMULU || !sistemHazir || !otoKisi) return;
    const yokla = () => {
      if (izlemede() || !baglantiCanliMi()) return;
      otoCagriEsitle(otoKisi)
        .then((d) => {
          // Kendi hesabından gidemeyen ya da kimsenin göndermediği çağrı gönderen listesindekilere bildirilir.
          const son = d?.izinli && (!d.gecmis[0]?.uid || d.gecmis[0].uid === otoKisi.id) ? d.gecmis[0] : undefined;
          if (son && !son.tamam && otoHataYeni(son.zaman)) bildir(t("otoCagriHata", { hata: otoHataMetni(t, son.hata) }));
        })
        .catch((hata) => console.error("otoCagriEsitle", hata));
    };
    yokla();
    const z = setInterval(yokla, 3600_000);
    return () => clearInterval(z);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sistemHazir, otoId]);

  /*
   * Rotadan çalışma programı (rotaAktar.ts): dönem başına bir kez, o dönemde sistemi ilk açan
   * Planlama ya da tam yöneticinin tarayıcısı okur, kayda yazar; bugünü kapsayan dönem
   * kayıttaysa hiçbir şey yapmaz. Demoda yalnız testin sahte okumasıyla.
   */
  /*
   * Kullanım izi (kullanim.ts): kişi kendi belgesine, kısıtlı muhabir de. Bölmede
   * değil (üst pencere yazıyor), izlemede değil (yönetici başkasının adına yazmasın).
   */
  const benId = ben?.id;
  useEffect(() => {
    if (GOMULU || !sistemHazir || !ben || izlemede()) return;
    kullanimYaz(ben, kanalAlgila(), cihazAlgila());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sistemHazir, benId]);

  /*
   * Kullanım ölçümü (olcum.ts): sayfa, tık ve iş sayaçları, metinsiz, birim düzeyinde. Bölmede değil (üst pencere
   * sayıyor), izlemede ve ısı katmanı açıkken sayılmaz. Kişinin kaydettiği hareket iş sayılır; sistemin işi değil.
   * İlk açılışta bir kez bilgi (kullanıcı: kişiler bilsin, Ayarlar'dan kapatabilsin).
   */
  // Isı katmanı açık mı (olcum.ts; sekmeye bağlı, panodan açılır).
  const [isiAcik, setIsiAcik] = useState(isiKatmaniAcik);
  useEffect(() => {
    const f = () => setIsiAcik(isiKatmaniAcik());
    addEventListener("trt-isi-katmani", f);
    return () => removeEventListener("trt-isi-katmani", f);
  }, []);
  // Postadan gelen WeTransfer bağlantısı yazılmadan önce içinde video var mı (eylemler.ts → aktarimDogrulayiciKur).
  useEffect(() => {
    if (!aktarimOnizlenebilir()) return;
    aktarimDogrulayiciKur(async (url) => {
      const r = await aktarimBilgisiGetir(url);
      return r.tamam ? !videosuzDosyalar(r.veri.dosyalar.map((x) => x.ad)) : null;
    });
  }, []);
  const benBirim = ben?.birim;
  useEffect(() => {
    if (GOMULU || !sistemHazir || !ben) return;
    const benimId = ben.id;
    const depo = GERCEK ? firebaseYukle().then((f) => f.olcumDeposu) : Promise.resolve(demoOlcumDeposu);
    void depo.then((d) => olcumBaslat(ben.birim, d, () => izlemede() || isiKatmaniAcik()));
    const dinle = (eski: { hareketler: { id: string }[] }, yeni: { hareketler: { id: string; kisiId: string; tip: string }[] }) => {
      if (eski.hareketler === yeni.hareketler) return;
      const once = new Set(eski.hareketler.map((h) => h.id));
      for (const h of yeni.hareketler) if (!once.has(h.id) && h.kisiId === benimId) isSayildi(h.tip);
    };
    yazisDinleyicileri.add(dinle);
    try {
      if (!olcumKapali() && !localStorage.getItem("trt-planlama-olcum-bildirildi")) {
        localStorage.setItem("trt-planlama-olcum-bildirildi", "1");
        setTimeout(() => bildir(t("olcumBilgi")), 4000);
      }
    } catch {
      /* özel pencerede bilgi her açılışta değil, hiç gösterilmez */
    }
    return () => void yazisDinleyicileri.delete(dinle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sistemHazir, benId, benBirim]);

  const rotaKisi = sistemYazar && rotaAktarabilir(ben) ? ben : null;
  const rotaKisiId = rotaKisi?.id;
  useEffect(() => {
    if (GOMULU || !sistemHazir || !rotaKisi || izlemede()) return;
    if (GERCEK && !baglantiCanliMi()) return;
    rotaDoneminiAktar(rotaKisi).catch((hata) => console.error("rotaDoneminiAktar", hata));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sistemHazir, rotaKisiId]);

  // Tanıtım: adres çıplak açılınca (demoda; gerçek kipte kalmış kişi doğrudan sisteme) ya da `#/tanitim`.
  if (!GOMULU && !BAGLANTI_DONUSU && (yol.sayfa === "tanitim" || (!GERCEK && location.hash.length <= 1))) return <Tanitim />;
  // Kayıt bağlantısı (hesap yöneticisinin paylaştığı); demo açıkken de, bölmede değil.
  if (yol.sayfa === "kayit" && !YALNIZ_DEMO && !GOMULU && !BAGLANTI_DONUSU) return <KayitSayfasi kod={yol.id ?? ""} />;
  // Giriş kodu (yöneticinin verdiği, e-postasız hesap): kayıt bağlantısı gibi demo açıkken de.
  if (yol.sayfa === "kod" && !YALNIZ_DEMO && !GOMULU && !BAGLANTI_DONUSU) return <KodlaGiris kod={yol.id ?? ""} />;
  // Gerçek giriş (tanıtımdaki "Giriş") ve e-posta bağlantısının dönüşü; bölmede açılmıyor.
  if ((yol.sayfa === "gercek-giris" && !YALNIZ_DEMO) || BAGLANTI_DONUSU)
    return GOMULU ? (
      <GomuluKabuk>
        <BolmeUyarisi tur="oturumYok" />
      </GomuluKabuk>
    ) : (
      <GercekGiris />
    );
  if (GERCEK && !kayitHazir) {
    if (gd.tur === "yukleniyor" && gercekKipKurulu())
      return (
        <div className="yukleniyor-sayfa">
          <Bos metin={t("yukleniyor")} />
        </div>
      );
    return GOMULU ? (
      <GomuluKabuk>
        <BolmeUyarisi tur="oturumYok" />
      </GomuluKabuk>
    ) : (
      <GercekGiris />
    );
  }

  // Eğitim sahnesi: yalnız demoda, oturumsuz da; bölmeleri kendi kişileriyle açılıyor.
  if (yol.sayfa === "egitim" && !GERCEK && !GOMULU) return <Egitim />;
  // Bölmede giriş ekranı yok: oradan kişi seçmek bütün pencerenin oturumunu değiştirirdi.
  if (!ben)
    return GOMULU ? (
      <GomuluKabuk>
        <BolmeUyarisi tur="oturumYok" />
      </GomuluKabuk>
    ) : GERCEK ? (
      <GercekGiris />
    ) : (
      <Giris />
    );
  // Proje planı giriş yapmış kişiye ve yalnız gerçek kipte (yetki.ts → sayfaGorebilir); önce girişsiz açılıyordu.
  if (yol.sayfa === "plan" && sayfaGorebilir(ben, "plan"))
    return GOMULU ? (
      <GomuluKabuk>
        <BolmeUyarisi tur="projePlani" />
      </GomuluKabuk>
    ) : (
      <ProjePlani />
    );

  // Ücretler sayfası Muhasebe'ye katıldı; eski adres Muhasebe'yi açar.
  const sayfa = yol.sayfa === "ucretler" ? "muhasebe" : yol.sayfa;
  let icerik: ReactNode;
  // Masaya sorulan öneri, öneriler sayfası menüsünde olmayan masaya da açık (yalnız o önerinin sayfası).
  const masaninOnerisi = sayfa === "oneriler" && yol.id ? oneriBul(v, yol.id) : undefined;
  const masaOnerisi = !!masaninOnerisi && masaOneriyiGorur(ben, masaninOnerisi, v);
  if (!sayfaGorebilir(ben, sayfa) && !masaOnerisi) {
    icerik = <Yetkisiz />;
  } else {
    switch (sayfa) {
      case "ana":
        // Yöneticiden şeridi her ana sayfanın tepesinde (kullanıcı: talimat görünür olsun, kapanmadan kalkmasın).
        icerik = (
          <>
            <YoneticidenSeridi ben={ben} />
            {dilDenetmeniMi(ben) ? <DilDenetimi ben={ben} /> : muhasebeciMi(ben) ? <Muhasebe ben={ben} sekme="" /> : <AnaSayfa ben={ben} />}
          </>
        );
        break;
      case "ortam":
        icerik = GOMULU ? (
          <BolmeUyarisi tur="icIce" />
        ) : yol.id === "yeni" ? (
          <YeniOrtam ben={ben} />
        ) : (
          <OrtamSayfasi ben={ben} id={yol.id} />
        );
        break;
      case "panel":
        icerik = <YoneticiPaneli ben={ben} birim={yol.id} />;
        break;
      case "oneri-raporu":
        icerik = <OneriRaporuSayfasi ben={ben} hafta={yol.id} />;
        break;
      case "karakutu":
        icerik = <Karakutu ben={ben} />;
        break;
      case "salon":
        icerik = <Salon ben={ben} bolum={yol.id as SalonBolumu | undefined} alt={yol.alt} />;
        break;
      case "olcum":
        icerik = <OlcumSayfasi ben={ben} />;
        break;
      case "nextday": {
        // "yarin": ana sayfadaki kısayol hangi kimlik olduğunu bilmeden yarının planına gidiyor.
        const plan = yol.id === "yarin" ? yarinPlani(v) : planBul(v, yol.id);
        // Yarının planı yoksa (henüz açılmadı ya da kaydı kayboldu) liste: kayıp plan şeridi orada, "erişimin yok" yanıltıyordu.
        if (yol.id && yol.id !== "yarin" && !plan) icerik = <Yetkisiz />;
        else if (plan && yol.alt === "cikti") icerik = <Cikti plan={plan} />;
        else if (plan && yol.alt === "takdir") icerik = <TakdirBildirimi ben={ben} plan={plan} />;
        else if (plan && yol.alt === "toplanti") icerik = <NdToplanti ben={ben} plan={plan} />;
        // Toplantı sahnesi (harita, TV) ve telefondaki kumandası: harita.md.
        else if (plan && (yol.alt === "sahne" || yol.alt === "kumanda"))
          icerik = <Suspense fallback={null}>{yol.alt === "sahne" ? <Sahne ben={ben} plan={plan} /> : <Kumanda ben={ben} plan={plan} />}</Suspense>;
        else if (plan && yol.alt === "belge")
          icerik = <NextDayBelge ben={ben} plan={plan} />;
        else if (plan) icerik = <PlanEkrani ben={ben} plan={plan} />;
        else icerik = <NextDayListe ben={ben} />;
        break;
      }
      case "haftalik": {
        const hafta = haftaBul(v, yol.id);
        if (yol.id && !hafta) icerik = <Yetkisiz />;
        else if (hafta && yol.alt === "cikti")
          icerik = <HaftalikCikti hafta={hafta} />;
        else if (hafta && yol.alt === "belge")
          icerik = <HaftalikBelge ben={ben} hafta={hafta} />;
        else if (hafta && yol.alt === "toplanti")
          icerik = <HaftalikToplanti ben={ben} hafta={hafta} />;
        else if (hafta && yol.alt === "cagri")
          icerik = yapabilir(ben, "cagriHazirla") ? (
            <HaftalikCagri ben={ben} hafta={hafta} />
          ) : (
            <Yetkisiz />
          );
        else if (hafta) icerik = <HaftalikPlanEkrani ben={ben} hafta={hafta} />;
        else icerik = <HaftalikListe ben={ben} />;
        break;
      }
      case "aylik":
        icerik = <Aylik key={yol.alt ?? ""} ben={ben} planId={yol.id} olayId={yol.alt} />;
        break;
      case "yillik":
        icerik = <Yillik ben={ben} planId={yol.id} />;
        break;
      case "takvim":
        icerik = <Takvim ben={ben} yol={yol} />;
        break;
      case "ozel":
        icerik = !yol.id ? <OzelListe ben={ben} /> : yol.alt?.startsWith("cikti") ? <OzelCikti id={yol.id} gun={/^cikti-(\d{4}-\d{2}-\d{2})$/.exec(yol.alt)?.[1]} /> : <OzelSayfa ben={ben} id={yol.id} bolum={yol.alt} />;
        break;
      case "takipler":
        icerik = <Takipler ben={ben} sekme={yol.id} hatId={yol.alt} />;
        break;
      case "dil":
        icerik = <DilIsiSayfasi anahtar={yol.id ?? ""} />;
        break;
      case "planlar":
        icerik = <MuhabirPlanlari sekme={yol.id} />;
        break;
      case "yapilacaklar":
        icerik = <MuhabirYapilacaklar ben={ben} />;
        break;
      case "gorevler":
        icerik = <Gorevler ben={ben} />;
        break;
      case "talimatlar":
        icerik = <Talimatlar ben={ben} />;
        break;
      case "talimat":
        icerik = <TalimatSayfasi ben={ben} id={yol.id} />;
        break;
      case "hareketler":
        icerik = <Hareketler ben={ben} />;
        break;
      case "videolar":
        icerik = <Videolar ben={ben} />;
        break;
      case "mesajlar":
        icerik = <Mesajlar ben={ben} secili={yol.id} />;
        break;
      case "anmalar":
        icerik = <Anmalar ben={ben} secili={yol.id} />;
        break;
      case "posta":
        icerik = postaGorebilir(ben) ? <Posta ben={ben} /> : <Yetkisiz />;
        break;
      // Eski bağlantı: WhatsApp artık Muhabir takipleri › Muhabir hatları (`#/takipler/hatlar/<hat>`).
      case "whatsapp":
        icerik = <Takipler ben={ben} sekme="hatlar" hatId={yol.id} />;
        break;
      case "oneriler": {
        if (yol.id === "yeni")
          icerik = <YeniOneri key={yol.alt ?? ""} ben={ben} haftalik={yol.alt === "haftalik"} fikraId={yol.alt?.startsWith("fk") ? yol.alt : undefined} />;
        else if (yol.id === "arsiv") icerik = muhabirEkraniMi(ben) ? <MuhabirOnerilerim ben={ben} arsiv /> : <OnerilerListe ben={ben} arsiv />;
        else if (yol.id === "cagri")
          icerik = yapabilir(ben, "cagriHazirla") ? (
            <Cagri ben={ben} tarih={yol.alt} />
          ) : (
            <Yetkisiz />
          );
        else if (yol.id === "yanitlar")
          icerik = yapabilir(ben, "cagriHazirla") ? (
            <Yanitlar ben={ben} cagriId={yol.alt} />
          ) : (
            <Yetkisiz />
          );
        else if (yol.id) {
          const o = oneriBul(v, yol.id);
          icerik =
            o && oneriGorebilir(ben, o) ? (
              // Öneriden öneriye geçince sayfa baştan kuruluyor: açık form ve pencere öncekinin içeriğini taşımasın.
              <OneriDetay key={o.id} ben={ben} oneri={o} />
            ) : (
              <Yetkisiz />
            );
        } else icerik = muhabirEkraniMi(ben) ? <MuhabirOnerilerim ben={ben} /> : <OnerilerListe ben={ben} />;
        break;
      }
      case "basliklar":
        icerik = yol.id ? <BaslikSayfasi ben={ben} id={yol.id} /> : <Basliklar ben={ben} />;
        break;
      case "paketler":
        // "#/paketler/<sekme>" sayfanın sekmesi (ana sayfanın akış kutuları), paket kimliği değil.
        if (yol.id === "sonuc" && !muhabirEkraniMi(ben)) icerik = <SonucBekleyenler ben={ben} />;
        else if (yol.id && (PAKET_SEKMELERI as readonly string[]).includes(yol.id))
          icerik = muhabirEkraniMi(ben) ? <MuhabirHaberlerim ben={ben} /> : <Paketler key={yol.id} ben={ben} sayfa="paketler" acilis={yol.id as PaketSekmesi} />;
        else if (yol.id) {
          const p = paketBul(v, yol.id);
          icerik =
            p && paketGorebilir(ben, p, v) ? (
              <PaketDetay ben={ben} paket={p} kutu={yol.alt} />
            ) : (
              <Yetkisiz />
            );
        } else icerik = muhabirEkraniMi(ben) ? <MuhabirHaberlerim ben={ben} /> : <Paketler ben={ben} sayfa="paketler" />;
        break;
      case "feature":
        icerik = <Paketler ben={ben} sayfa={sayfa} />;
        break;
      // Masaların sayfası (Programlar, Ekonomi, Spor; ProgramMasasi.tsx); "#/<masa>/<bölüm>" o bölümle açılır.
      case "programlar":
      case "ekonomi":
      case "spor": {
        const masa = (Object.keys(MASA_YOLU) as MasaBirimi[]).find((b) => MASA_YOLU[b] === sayfa)!;
        icerik = (
          <>
            <SayfaBasi ikon={MASA_IKONU[masa]} baslik={t(MASA_ADI[masa])} />
            <MasaSayfasi key={yol.id ?? ""} ben={ben} birim={masa} ilk={(PROGRAM_BOLUMLERI as readonly string[]).includes(yol.id ?? "") ? (yol.id as ProgramBolumu) : undefined} />
          </>
        );
        break;
      }
      // Newsdesk'in sayfası masaların kalıbıyla (ekranlar/ana/Newsdesk.tsx); "#/newsdesk/<bölüm>".
      case "newsdesk":
        icerik = (
          <>
            <SayfaBasi ikon={<Building size={26} />} baslik={t("biNewsdesk")} />
            <NewsdeskSayfasi key={yol.id ?? ""} ben={ben} ilk={(NEWSDESK_BOLUMLERI as readonly string[]).includes(yol.id ?? "") ? (yol.id as NewsdeskBolumu) : undefined} />
          </>
        );
        break;
      // Kutucuklu sayfa (StokSayfasi.tsx); "#/stok/<bölüm>" o kutuyla açılır.
      case "stok":
        icerik = <StokSayfasi key={yol.id ?? ""} ben={ben} ilk={yol.id} />;
        break;
      case "profil":
        icerik = <KisiDetay ben={ben} kisi={ben} />;
        break;
      case "muhabirler":
      case "editorler":
      case "personel":
        if (sayfa === "muhabirler" && yol.id === "duyuru") icerik = yapabilir(ben, "cagriHazirla") ? <Duyuru /> : <Yetkisiz />;
        else if (yol.id) {
          const k = kisiBul(v, yol.id);
          icerik = k ? <KisiDetay key={k.id} ben={ben} kisi={k} bolum={yol.alt} /> : <Yetkisiz />;
        } else icerik = <PersonelListe ben={ben} sayfa={sayfa} />;
        break;
      case "izinler":
      case "saha":
      case "seyahat":
      case "talepler":
        icerik = <Gorevlendirmeler ben={ben} sayfa={sayfa} />;
        break;
      case "uretim":
      case "metinkontrol":
      case "video":
        icerik = <IsAkisi sayfa={sayfa} />;
        break;
      case "muhasebe":
        icerik = <Muhasebe ben={ben} sekme={yol.id ?? ""} kisiId={yol.alt} />;
        break;
      case "raporlar":
        icerik = <Raporlar ben={ben} />;
        break;
      case "ayarlar":
        icerik = <Ayarlar ben={ben} />;
        break;
      case "gundem":
        icerik = <Gundem ben={ben} sekme={yol.id} />;
        break;
      case "harita":
        icerik = (
          <Suspense fallback={null}>
            <Harita ben={ben} />
          </Suspense>
        );
        break;
      case "organizasyon":
        icerik = <Organizasyon ben={ben} sekme={yol.id} />;
        break;
      /* Eski adres: hesaplar Organizasyon › Kişiler'de. */
      case "kullanicilar":
        icerik = <Organizasyon ben={ben} sekme="kisiler" />;
        break;
      default:
        icerik = <Yetkisiz />;
    }
    /*
     * Muhabirin bölüm sayfaları masalardaki gibi kutucukların altında (kullanıcı: muhabir sayfası program birimi
     * gibi); kutucuklar telefonda bölüm sayfasında gizli. Kaydın kendi sayfası (öneri, paket) ve form değil.
     */
    const bolum = sayfa as "yapilacaklar" | "oneriler" | "takipler" | "paketler" | "saha" | "planlar";
    if (muhabirEkraniMi(ben) && (sayfa === "planlar" || (["yapilacaklar", "oneriler", "takipler", "paketler", "saha"].includes(sayfa) && (!yol.id || (sayfa === "oneriler" && yol.id === "arsiv")))))
      icerik = (
        <MuhabirCerceve ben={ben} bolum={bolum}>
          {icerik}
        </MuhabirCerceve>
      );
  }

  // Ekran inerken kabuk yerinde kalır; içeriğin yeri kısa süre boş (yükleme yazısı yok, çoğu zaman göz kırpımı).
  const bekle = <Suspense fallback={<div className="ekran-iniyor" aria-busy="true" />}>{icerik}</Suspense>;
  return GOMULU ? (
    <GomuluKabuk>{bekle}</GomuluKabuk>
  ) : (
    <Kabuk
      ben={ben}
      sayfa={sayfa}
      ortamAcik={sayfa === "ortam" && yol.id !== "yeni"}
    >
      <SonGuncellemeler ben={ben} />
      {bekle}
      <Suspense fallback={null}>
        <PaketKartiPenceresi ben={ben} />
        <GorevPostasiPenceresi ben={ben} />
      </Suspense>
      {driveHafta && v.gorselAdresi && (
        <Suspense fallback={null}>
          <RaporDriveYukleyici hafta={driveHafta} adres={v.gorselAdresi} bitti={() => setDriveHafta(null)} />
        </Suspense>
      )}
      {isiAcik && !GOMULU && sayfaGorebilir(ben, "olcum") && (
        <Suspense fallback={null}>
          <IsiKatmani />
        </Suspense>
      )}
    </Kabuk>
  );
}
