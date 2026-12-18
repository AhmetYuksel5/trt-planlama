# Ana sayfa, panel ve kokpit

> CLAUDE.md'den bölündü (30 Kasım 2026). Bu alanda çalışmadan önce oku. Yerini yenisine bırakmış eski kararlar ayıklandı; kalan bölümler geçerli kuraldır.

## Ana sayfa çalışma alanlarından oluşur

- Ana sayfa çalışma alanlarından oluşur (`ekranlar/ana/Calisma.tsx`):
  her kart bir `Alan` (kimlik, ad, geniş mi, grup, `sayfa`), birimin
  varsayılan düzeni `VARSAYILAN`'da. Kişi "Sayfayı düzenle" ile alan
  kaldırır, sıralar, ekler, varsayılana döner; düzeni `Durum.anaSayfa`
  (`kişi:düzen`). Alan eklemek için alanın `sayfa`'sını görebilmek gerekir
  ("muhabir" yalnız muhabirin kendi işi, "panel" kapsamı olan yönetici).
  Müdür birime inince birimin varsayılanını görür (`kisisel={false}`).
  "Sayfayı düzenle" sayfanın sonunda sakin bir düğme; düzenlerken üstte
  yapışkan düzen çubuğu (not, Varsayılana dön, Bitti), sayfadan çıkınca
  düzen kipi kapanır. Planlama'nın sayfasında başlık yok; varsayılanı üç
  alan (muhabir önerileri, muhabirlerin durumu, son hareketler). Plan
  kısayolları alan değil, üst çubukta (aşağıda).
  Yeni kart da böyle eklenir: birim dosyasındaki `*_ALANLARI` listesine.
  Katalog çizimde kurulur; alan dosyaları `Calisma.tsx`'i içe aktardığı
  için açılışta okunursa döngüde tanımsız kalır.

## Günün notu

- Günün notu (kullanıcı: sitenin işleyişinden öğrenip öneri yapan asistan
  istedi; ilk adım yapay zekasız, ücretsiz katman): Planlama ana sayfasının
  alanı (`plGunNotu`, `Planlama.tsx → GununNotu`); varsayılan düzende ve yeni
  tasarımın kutularında yok (kullanıcı), isteyen "Sayfayı düzenle"den ekler. Kurallar `gununNotu.ts`, saklanmaz: günü bugün
  ya da yarın olup karar verilmemiş öneri; bir günden (`CEVAPSIZ_SAAT`) uzun
  yanıt bekleyen öneri (öncekinde sayılan tekrar edilmez); çalışılan planda
  (yarınınki, yoksa bugününki) en az `DURGUN_GUN` gündür aynı gelişmelerle
  duran başlık (`durganGun`: "devir" işareti "bugün de geçerli"yle kalktığı
  için gelişme metinleri karşılaştırılır); günü geçmiş, sonucu bildirilmemiş
  onaylı paket; geciken paket; bugün ve yarın plana aktarılmamış takvim
  faaliyeti; açık Next Day çağrısına yanıt vermemiş, son 30 günde önerilerinin
  en az yarısı plana girmiş (en az 3 öneri) muhabir. Her satır sayı, ilk üç
  örnek ve işin sayfasına bağlantı. Sayım başlangıcı (kullanıcı: sistem tam
  faal değilken bot yanlış şey öğrenir mi; Ayarlar › Günün notu, tam yönetici,
  `Durum.sayimBaslangici`, gerçek kipte genel ayar belgesinde, `eylemler.ts →
  sayimBaslangiciKaydet`): o günden önce girilen öneri, öncesindeki plan ve
  paket, kabul oranındaki öneriler sayılmaz; takvim ve gecikme bugüne baktığı
  için etkilenmez; boşsa hepsi sayılır. Sonraki adımda yapay zeka bu notu okuyup
  yorum yazacak; kurallar yine buradan. Test `testler/gunun-notu.cjs`.

## Yönetici paneli

- Yönetici paneli (`ekranlar/YoneticiPaneli.tsx`) iş akışı ayrıntısı
  göstermez: sayılar, birim ışıkları (gerekçesi yazılı), planlar,
  talimatlar; ayrıntı için birimin kendi ekranına iner. "Dikkat
  gerektirenler" kartı kalktı: geciken paket, onay bekleyen plan, saha
  talebi gibi operasyonel satırlar yönetici için fazla ayrıntıydı.
  Müdahale yalnız öncelik, yönetici notu, haber talimatı ve görev. Tek
  "Talimat ver" düğmesi, içinde tür seçimi (`TalimatVer`): haber talimatı
  ayrı akış değil, Planlama'ya reddedilemeyen öneri olarak düşer; görev
  (`ekranlar/GorevVer.tsx`) iş taksimi kaydına (`Durum.isler`) bir ekibe
  (birim, `Is.birimler`), bir ya da birkaç kişiye iş olarak girer.
  Planlama kapsamı olmayan yönetici yalnız görev verir. Ekip ve kişi
  yöneticinin kapsamından (`isVerilebilecekBirimler`, `isAlabilir`;
  muhabir yok). Ekibe verilen işi ekibin herkesi görür, sonradan katılan
  da (`gorevler.ts → isKisinin`); bildirim o anki her alıcıya bir kez.
  Panelde "Verdiğim görevler". Planlama dışındaki birimlerde iş ana
  sayfanın ilk alanında, "Bana verilen işler" (`genIslerim`; açık iş
  yoksa çizilmez), oradan bitirilir.

## Yönetici panelindeki Planların durumu kartı sekmeli

- Yönetici panelindeki "Planların durumu" kartı sekmeli (günlük, haftalık,
  özel yayın, saha); satırda yalnız ad, durum, ilerleme, ayrıntı
  `Pencere`de (yerleşik `<dialog>`). Panele yeni bilgi eklenecekse de bu
  kalıp: önce kısa satır, ayrıntı pencerede.

## Yönetici kokpiti

- Yönetici kokpiti (kullanıcı: yöneticiler yoğun, karmaşık bölmeye ilgi göstermez; basit, havalı, genel
  akışı ve kim ne yapıyor onu görsün, kontrol hissi versin; planın yalnız başlıkları, seçince ayrıntı;
  muhabir görevlendirmeleri, özel yayınlar ve muhabir istatistikleri önemli; üç yönetici asistanı ajanla,
  taslak sayfası yayında; kurallar `kokpit.ts`, saf; ekran `ekranlar/yeni/Kokpit.tsx`): yeni tasarımda
  yönetici panelinin yerinde (`YoneticiPaneli` yeni tasarımda kokpiti çizer, eski tasarımda eski panel;
  `#/panel/<birim>`'e inme aynı). Sabit sayfa, "Sayfayı düzenle" yok. Üstte kanalın nabzı (`nabiz`: kapsamdaki
  birim ışıklarının en kötüsü, `birimDurumu`; cümlede geciken, karar bekleyen, sahadaki muhabir) ve tek
  "Talimat ver"; ön inceleme kartı yalnız varken; günün zaman çizgisi (`GunCizgisi`). Planın başlıkları
  (`planBasliklari`; Bugün · Yarın · Bu hafta, `useAdimDurumu`): başlık tek satır, gelişme/PKG/LIVE sayısı,
  basınca yerinde gelişmeler, muhabirler, PKG'ler kararıyla, canlılar; "Planda aç" `baslikaGit`, özel yayının
  başlığı (`<plan>-oz-<yayın>`) yayına götürür; haftada ana dosyalar ve günlerin dosyaları (`haftaOzeti`,
  reddedilen kalem girmez). Özel yayınlar (`ozelKartlari`: geçmemiş ilk üç; kalan gün, plan durumu (önce
  dört aşamanın çubuğuydu), nafize, hazır içerik). Görevlendirmeler (`haftaninGorevleri`: haftanın
  Cumartesi–Cuma şeridi, talep girmez; görev, özel yayın görevi, izin ayrı renk; telefonda liste) ve bugün
  sahada/yolda/izinde (`kisiBugunDurumu`). İstatistikler: ayın ilk beşi önceki ayla (`ilkMuhabirler`,
  muhabirRaporu'nun "biten"i), son 8 haftanın öneri ve yayınlanan çizgisi (`haftalikSeri`, yayın
  `paketGunu`'yla), kabul halkası (`ayinKabulu`). Altta birimler (`.birim-kartlari`, birime inme), üretim
  hattı (`uretimHatti`, kapsamdaki paketler; 180 dakikayı aşan istasyon kırmızı; bugün biten `paketGunu`'yla,
  son değişiklikle değil), son 7 günün göstergeleri (`rapor`); en altta verdikleri (açık talimatlar ve
  görevler, kimde). Karar düğmesi yok. Renk `--masa-yonetim` (petrol) ve `-acik` (logo yeşili). Menü
  (`AnaMenu.tsx → yoneticiMenusu`, `birimMenusu` tür "yonetim"; yeni tasarımda kademedeki müdür ve
  koordinatör, tam yönetici değil): Kanal (ana sayfa), Yayın planları, Ekip (görevlendirmeler önde),
  Yönetim (raporlar, üretim panosu, görevler, yetkiliyse organizasyon ve muhasebe); öneriler, posta,
  stok, paketler aramada. Kademedeki tam yönetici de (kullanıcı: Input müdürü yönetici gibi tasarlanmamıştı,
  Planlama'nın kutulu sayfasını görüyordu) kokpitte ve bu menüde, hesap sayfaları Yönetim'in sonunda
  (`yoneticiMenusu`, Planlama menüsündeki gibi); kademe dışındaki tam yöneticinin (kurucu Planlama'da) ana
  sayfası Planlama'nınki kaldı (kullanıcı isteği), kokpit `#/panel`'de. Bölümler sorumluluktan (kullanıcı:
  Program müdürü Next Day başlıklarını görüyordu, onun işi programlar; başlıktaki "Sorumlu olduğu birimler"
  satırı kalktı): plan başlıkları ve özel yayın kapsamda Planlama varsa, görevlendirme ve istatistik muhabir
  varsa (nabzın "sahada"sı da); kapsamdaki her masaya (Programlar, Ekonomi, Spor) masa paneli
  (`Kokpit.tsx → MasaPaneli`, `data-kp-masa`: masanın dört içerik alanının sayısı, yayın kararı, görüş
  bekleyen soru, programa konmamış içerik, Programlar'da bugün yayında olan programlar; "Masayı aç"). Sonraki partiler: telefonun alt çubuğu, yönetici bildirimleri ve akşam özeti, toplantı
  odası ekranı. Başlık ve dosya satırları her arayüz dilinde sağdan dizilir (kullanıcı: Arapça başlık
  satırın ortasında, numara solda duruyordu; Next Day başlık kartının kuralı): numara sağda, başlık sağa
  yaslı, sayılar solda; sayılar, çipler ve "Planda aç" arayüzün yönünde. Planlama ana sayfasının Next Day
  başlık listesi (`.ap-basliklar`) de. Test `testler/kokpit.cjs`.

## Haftalık öneri raporu

- Haftalık öneri raporu (kullanıcı: her Perşembe 15:00, yönetici panelinde üstte,
  basınca açılsın, PDF indirilsin, yöneticiye bildirim, Drive'da "Muhabir
  raporları" klasörüne haftalık insin): `oneriRaporu.ts` (hesap),
  `ekranlar/OneriRaporu.tsx` (sayfa `#/oneri-raporu/<Perşembe>`, panel kartı
  `OneriRaporuKarti`, Drive yükleyici). Hafta önceki Perşembe 15:00 → bu Perşembe
  15:00, İstanbul saati; kimliği bittiği Perşembe.
  - Saklanmaz, kayıttan hesaplanır. Bildirimi gitmiş haftalar `Durum.oneriRaporlari`
    (genel ayar belgesi; hareket kaydı sınırlı olduğu için orada değil).
  - Sunucu zamanlayıcısı yok: sistem işi (`eylemler.ts → oneriRaporuHazirla`,
    `App.tsx` yoklaması) saati gelmiş son haftayı işaretler, `oneriRaporuHazir`
    hareketiyle yöneticilere (kapsamı olan ve tam yönetici) zil bildirimi yazar.
    İşareti yazan tarayıcı raporu ekran dışında çizip Drive'a gönderir
    (`RaporDriveYukleyici`); olmazsa tam yönetici sayfadan "Drive'a kaydet".
    Betik `belgeler/gorsel-apps-script.md`.
  - İçerik sırası kullanıcının seçtiği şablon: özet (önceki hafta ve 4 haftalık
    ortalamayla), dikkat gerektirenler, süreç ve eğilim (önerinin yolu, güne,
    masaya, kaynağa ve kanala göre), muhabirlerin öneri performansı (göstergeler,
    ayrıntılı tablo, öne çıkanlar, muhabir kartları), gözlemler; ekler: bütün
    öneriler gün gün, retler ve gerekçeleri, karar bekleyenler, en sonda bütün
    öneriler gönderildiği gibi. Karar süresi yok (kullanıcı: gereksiz).
  - Sayfa izni `yetki.ts → sayfaGorebilir("oneri-raporu")`: kapsamı olan yönetici
    ya da tam yönetici; muhabir değil. Test `testler/oneri-raporu.cjs`.
  - Ekranda "kol" yazılmaz, "masa" (kullanıcı: kolu nereden çıkardın; kod adları `kol`
    kaldı, metin `orKolaGore` "Masaya göre", `orKollar` "Masalar").
  - Düzen tasarım ilkeleri sunumundan (kullanıcı: hepsini uygula): özet bir manşet cümlesi ve
    dört sayılık şerit (gelen, plana giren, pakete dönen, gönderen muhabir; geçen hafta açık
    yazıyla). Karar bekleyen raporda yok, ne özette ne dikkatte ne ekte (kullanıcı: toplantının
    işi, sayısının anlamı yok). Dikkat satırları sayı ve tek cümle, adlar "Listeyi aç"ta.
  - Önerinin yolu yalnız gelen → plana giren → pakete dönen (kullanıcı: değerlendirilen ve
    tamamlananın orada önemi yok). Biçim iki ajan araştırmasıyla: konik huni değil, soldan
    hizalı basamak çubuk (`AdimCubuklari`): ilk aşama kadar soluk iz, elenen taralı, aralarda
    geçiş oranı, son aşama koyu; üstte "son / ilk".
  - Tablolar telefonda da tablo (`.tablo.or-matris`, isim sütunu yapışık): masaya göre, kaynak ve
    kanal (iki ayrı tablo), muhabirler, öne çıkanlar (Ölçüt | Muhabir | Değer), muhabirlerin
    önerileri. Muhabir tablosu beş sütun (gönderdi, plana giren, pakete dönen, geçen haftaya
    göre); ayrıntı satıra basınca, göndermeyenler tek açılır satır. "Önerilerin kimden geldiği"
    sıralı çubuk, önerilerin yarısında kesik çizgi. Rapor numaralı "Sonuç"la biter; ekler
    (A bütün öneriler, B retler, C gönderildiği gibi) kapalı, yazdırmada açılır.
  - Ekranda "kol" yazılmaz, "masa" (kullanıcı: kolu nereden çıkardın).
  - Ret nedeni (`Oneri.retNedeni`, `HaftalikKalem.retNedeni`, `veri.ts → RET_NEDENLERI`):
    kayıt ve eylem hazır (`oneriDurum`, `kalemKarar`, kesinleşmede öneriye geçer); listeyi
    kullanıcı onaylayacak, o zamana kadar ret formlarında seçici yok. Raporda "Ret nedenlerine
    göre" kartı nedeni seçilmiş ret olunca çizilir. Test `testler/oneri-raporu-tablo.cjs`.
