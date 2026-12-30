# Ana sayfa, panel ve yönetim salonu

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
- Talimat (yöneticinin "Görev"i; `Is.talimat`, kurallar `talimat.ts`, sayfa `ekranlar/Talimat.tsx`,
  `#/talimat/<id>`; kullanıcı: bildirimden ayrıntısı açılmıyordu, işaretleyince bitti sayılıp
  kayboluyordu, seçilen kişilere daha özel gitsin):
  - Seçilen kişiler sorumlu, seçilen birim bilgi alır; kişi seçilmezse birimin yöneticisi (yoksa
    birimin herkesi) sorumlu, verilirken `sorumlular`a yazılır. Bildirim sorumluya "size talimat
    verdi", birime "(bilgi)"; ikisi de talimatın sayfasına iner (`veri.isId`). "Acil" işaretlenebilir.
  - Sorumlu sayfayı açınca okundu (`okuyanlar`); veren kimin okuduğunu görür. Sorumlu "Başladım"
    der, ne yapıldığını yazıp "Tamamladım"la teslim eder (not zorunlu); kapanmaz, "Onay bekliyor".
    Veren kabul edince kapanır, notla geri gönderince sorumluya döner. Listelerde talimat
    işaretle kapanmaz, sayfasına bağlıdır (`isDurumu` talimatı bitirmez); bilgi alan değiştiremez,
    yalnız okur. Metni ve alıcıları yalnız veren değiştirir, siler.
  - Kişiye özel not (`ozelNotlar`): veren her sorumluya ayrı yazar, yalnız o sorumlu görür.
    Soru-cevap ipliği (`mesajlar`): veren ve sorumlular yazar, karşı tarafa bildirim.
  - Yöneticiden şeridi (`bilesenler/YoneticidenSeridi.tsx`): sorumlunun açık talimatları her ana
    sayfanın tepesinde, altın çerçeveli, kapatma düğmesi yok; acil ve son günü geçmiş kırmızı,
    bugün ya da yarın sarı.
  - Hatırlatma (açılış işi `talimatHatirlatmalariniYaz`, `talimat.ts → hatirlatmalar`): verildiği
    günden sonra her gün, açmamış sorumluya; açmışsa son günü yakın ya da geçmişse; teslim
    edilmişse yok. Kimliği talimat, kişi ve günden: iki tarayıcı tek bildirim yazar.
  - Durum tek sözcük (`talimatDurumu`): okunmadı, okundu, sürüyor, gecikti, onay bekliyor, kapandı.
    Salonun "Talimatlarınız"ında görev talimatları önde (onay bekleyen, geciken, okunmayan…; son
    kapanan), sorumluların adı ve okuma işaretiyle; panelin "Verdiğim görevler"inde de bu durum.
  - Haber talimatı da aynı akışla (kullanıcı: "haber talimatını da aynı şekilde"): öneri eskisi gibi
    Planlama'ya reddedilemeyen öneri olarak düşer, yanında öneriye bağlı talimat kaydı açılır
    (`eylemler.ts → talimatVer`, `Is.haberOneriId`, birim Planlama, son gün hedef gün). Formda isteğe
    bağlı sorumlu Planlama kişileri ve "Acil"; seçilmezse Planlama'nın yöneticisi. Planlama'nın
    bildirimi (`talimatVerildi`) ve sorumlunun kişisel bildirimi talimatın sayfasına iner. Sayfada
    haberin yeri (`talimat.ts → haberinYeri`: Planlama'da, planda, üretimde, yayına girdi, iptal) ve
    öneriye ya da pakete bağlantı. Salonun eski haber talimatı listesinde yalnız kaydı olmayan eskiler.
  - Adımlar (kullanıcı: planlamacı yaptığını talimatın içine kendisi koysun, bağlasın; yönetici ne yapılmış, ne eksik
    görsün): `Is.adimlar`, sayfada "Yapılanlar ve adımlar" (`ekranlar/TalimatAdimlari.tsx`). Elle yazılan adım
    işaretlenir; bağlanan işin (paket, öneri, Next Day, Weekly, özel yayın, link) hali kaydından okunur, saklanmaz
    (`talimat.ts → adimHali`): paket bitince talimat kendiliğinden ilerler. İptal ve silinmiş iş sayılmaz. Haber
    talimatında haber kendiliğinden ilk adım. Talimatı gören herkes ekler (işi yapan çoğu zaman bilgi alan
    planlamacı); siler: ekleyen, sorumlu, veren. "İş bağla" önce kişinin son işlerini ve yakın planları gösterir;
    paket sayfasında İşlemler › Talimata bağla. Yönetici verirken de adım yazar (her satır bir adım). Adım için
    bildirim gitmez, yönetici bunalmasın.
  - Gelişmeler: talimatın izleri ve bağlı işlerin hareketleri tek sırada (`talimatOlaylari`, `bagliHareketler`);
    geri gönderilen teslim de durur (`eskiTeslimler`).
  - Talimatlar sayfası (`#/talimatlar`, muhabir dışında herkesin menüsünde; kullanıcı: siliniyor, bir daha
    bulamıyorum): Süren, Biten, Kaldırılan. Talimat silinmez, veren kaldırır (`Is.silindi`) ve geri alır; listeler
    `silindi`yi süzer. Yöneticinin talimat düzeninden önce verdiği işler açılış işiyle talimata döner
    (`eskiTalimatlariCevir`).
  - Test `testler/talimat.cjs`, `testler/talimat-adim.cjs`.
  Panelde "Verdiğim görevler". Planlama dışındaki birimlerde iş ana
  sayfanın ilk alanında, "Bana verilen işler" (`genIslerim`; açık iş
  yoksa çizilmez), oradan bitirilir.

## Yönetici panelindeki Planların durumu kartı sekmeli

- Yönetici panelindeki "Planların durumu" kartı sekmeli (günlük, haftalık,
  özel yayın, saha); satırda yalnız ad, durum, ilerleme, ayrıntı
  `Pencere`de (yerleşik `<dialog>`). Panele yeni bilgi eklenecekse de bu
  kalıp: önce kısa satır, ayrıntı pencerede.

## Yönetim salonu

- Yönetim salonu (kullanıcı: yöneticinin sayfası acemi işi görünüyordu; lüks, elit, "kral dairesi"
  gibi; kalabalık menü ve uygulamanın işleyişiyle ilgili ayrıntı yok; karar bekleyen yok, kararlar
  toplantıda; panik yaptıracak "çok iş var" görüntüsü yok; raporların, planların ve içeriklerin son
  hali, personelin performansı, küçük bir tuşla talimat): kurallar `salon.ts` (saf; plan, özel yayın,
  istatistik hesabı `kokpit.ts`'ten), ekran `ekranlar/yeni/Salon.tsx`. Yeni tasarımda yönetici
  panelinin yerinde (`YoneticiPaneli` salonu çizer, eski tasarımda eski panel; `#/panel/<birim>`'e
  inme aynı). Önceki kokpit (nabız ışığı, üretim hattı, birim ışıkları, ön inceleme, görevlendirme
  şeridi) kalktı.
  - Altı bölüm, menüyle aynı: Özet (`#/`), Planlar, Takvim, İçerikler, Ekip, Raporlar (`#/salon/<bölüm>`,
    izin `sayfaGorebilir("salon")`: kapsamı olan). Menü (`AnaMenu.tsx → yoneticiMenusu`, tür "yonetim";
    kademedeki müdür ve tam yönetici) bunlar; altında "Yönetim"de kademedeki müdürün Muhasebe'si
    (muhasebe.md) ve yetkisi varsa Organizasyon; tam yönetici bunları ayrı Admin grubunda görür
    (kabuk-menu.md › Menünün rolleri). Next Day, Weekly, paketler, öneriler menüde değil: salonun
    "Planın kendisini aç" bağlantısında. Telefonun alt çubuğu Özet, Takvim, Planlar, İçerikler (öbür
    rollerdeki gibi dört sekme ve Menü); Ekip ve Raporlar Menü'de. Yöneticide üst çubukta plan kısayolları ve workspace yok, telefon panelinde "Kısayollarım"
    yok (salonun Planlar'ıyla tekrardı). Kurum yöneticisi işleyişe girmez: WhatsApp, Posta, Stok,
    Üretim, Metin kontrolü, Video, Seyahat, Talepler yönetim birimine kapalı (`yetki.ts →
    ISLEYIS_SAYFALARI`; hesap yöneticisi istisna); Görevler ve Hareketler açık (verdiği görevler ve
    bildirim bağlantıları).
  - Takvim (`#/salon/takvim[/<ay|yıl>]`, `ekranlar/yeni/YoneticiTakvimi.tsx`, kurallar
    `yoneticiTakvimi.ts`; kullanıcı: yöneticinin en önemli takip yeri, tam sayfa; günlük planın rutini
    takvimin büyüsünü kaçırır): yalnız aylık ve yıllık plandan devşirilir, planları yapan sorumlu
    (aylik-ozel.md › Yıllık plan, Plan sorumlusu). Next Day başlıkları ve gelişmeleri gelmez.
    - Öğeler `takvimOgeleri`: aylık olay (kapsam süresi şeride katılır) ve aylığa alınmamış yıllık olay;
      aylığa alınmış yıllık olay bir kez, aylıktaki haliyle. Katmanlar: olay, özel yayın (etiketi ya da
      açılmış yayını), saha (dış görev ya da görevlendirme), uluslararası gün, yıllık plan; açılıp kapanır.
    - Ay görünümü pazartesiyle başlar; birkaç güne yayılan olay tek şerit (`haftaSeritleri`: önce ana
      kapsam, ilk boş sıra, haftada en çok dört sıra), tek günlük olay günün kutusunda en çok üç; fazlası
      "+n" ile günün penceresinde. Ana kapsam kalın ve yıldızlı; günü belli olmayan yıllık olay bütün
      ayı kaplayan kesik çizgili şerit. Güne basınca günün penceresi (telefonda şerit ve nokta 44
      pikselden küçük, dokunma güne düşer). Yıl görünümünde on iki ay, basınca o ay.
    - Öğeye basınca takip kartı (genişte yanda, dar ekranda pencerede): katman, zaman, yer, eksik
      uyarısı, plan sorumlusu, önem, açıklama, ekip, görevlendirme, plandan gerçekleşen (`gerceklesen`:
      Weekly'de gündeme alınan günler, Next Day'e geçenler; satırlar takvime gelmez, sayısı kartta),
      kaynağın bağlantısı. Seçim yokken yanda eksik kalanlar (`eksikler`: yedi gün içinde başlayan aylık
      olayın ekibi yoksa ya da dış görevinde gidiş-dönüş yoksa; yıllıkta bu ay ya da gelecek ay olup
      aylığa alınmamışsa), her biri planın sorumlusuyla. Altta Planlama takvimine bağlantı.
  - Özet: tarih ve Talimat; karşılama ve cümle yok (kullanıcı: "günaydın" ve cümle okutma, göz kısa,
    öz, hap bilgiye gitsin; başlık yalnız ekran okuyucuya). Dört sayı tek şeritte (yayına giren geçen
    haftayla açık yazıyla, zamanında teslim, öneri kabulü, sahada; muhabir kapsamı yoksa ilk seferde
    kabul); her sayı düğme, basınca salonun penceresi (`SalonPenceresi`: <dialog>, solarak ve hafif
    yükselerek açılır, sağ üstte yuvarlak çarpı, çarpı/Esc/perde kibarca solarak kapatır, geri tuşu da;
    az hareket isteyende anında). İçerik sakin: yayına giren (sayı, yedi günün çubukları, son beş
    içerik), zamanında teslim ve öneri kabulü (sayı, son 7 ve 30 günün kıyası: teslim, ilk seferde,
    ortalama süre, tamamlanan; ya da gelen, plana giren, reddedilen), sahada (bugün sahadakiler yer ve
    tarihle, önümüzdeki 7 günün görevleri). Karar bekleyen sayısı yok. Sonra numaralı bölümler (I, II…): planlar son hali (Next Day
    yarının başlıkları, Weekly'nin dosyaları, sıradaki özel yayın; "oku" belgeyi açar), kapsamdaki
    masalar (dört alanın sayısı, bugünkü programlar; karar yok), yayına giren içerikler (kapak,
    muhabir, yer, gün; kapak Videolar'ınki: `Videolar.tsx → Kapak`, biçim, süre, yer bandı, videoluda ortada oynat; kullanıcı: düz degrade eski görünüyordu), ekip (ayın en
    çok iş bitirenleri, son 8 haftanın çizgisi, bugün sahada), raporlar (kapak), en altta
    talimatlarınız tek sözcük sonuçla ("Planlama'da", "planda", "üretimde", "yayına girdi").
    Bölümler sorumluluktan: plan ve özel yayın Planlama kapsamdaysa, ekip ve sahada muhabir varsa.
  - Planlar: kurumun belgesi son haliyle (`NextDayBelgesi`, `HaftalikBelgesi`, `OzelBelgesi`;
    sekmeler yarın, bugün, Weekly, yaklaşan özel yayınlar), düzenleme yok. İçerikler: son 30 gün gün
    gün; içerik kartında kapak ve yazı ayrı düğme (kullanıcı: kapağa basınca ara sayfa değil video
    açılsın, yazıya basınca doğrudan paketin bilgileri, videosuz): kapak salonun geniş penceresinde
    videoyu hemen oynatır (`PaketOynaticisi hemen`; videosu yoksa kapak da bilgiyi açar), yazı
    paketin bilgilerini (muhabir ve yer, yayın günü, süre, açıklama, metin `PaketMetniKarti sade`;
    altta "Paket sayfası", `data-dogrudan`). Ekip: ayın tablosu (biten iş, öneri, kabul, geçen ay; telefonda üç sütun), önce dış sonra iç
    muhabirler; satır kişinin sayfasının performans bölümünü açar (`#/muhabirler/<id>/rapor`; kullanıcı:
    yönetici ekibi tek tek açıp performansına baksın, karman çorman olmasın), bu ay işi olmayanlar grubun
    altında katlı.
  - Masalar (Özet): önce Haber masası (kullanıcı: en büyük masa), sonra kapsamdaki Programlar, Ekonomi, Spor;
    hepsi aynı kartta dört alanla. Haber masası yöneticiye özel sade sayfa (`#/salon/haber/<alan>`;
    Planlama'nın sayfası yöneticiye karmakarışık), masa sayfalarının kalıbında: Görevli, Üretimde, Hazır,
    Yayında (son yedi gün) kutuları ve alanın paketleri, salt okunur (`salon.ts → haberMasasi`: Next Day
    planlarının haber paketleri; masa, stok, özel yayın değil; "yayında" salonun yayına giren tanımıyla).
    Output müdürü de görür (kullanıcı: Haber masası Output'u doğrudan ilgilendiriyor): kapsamında Output olan
    müdürde Haber masası ve Ekip (muhabirler, performans sayfası) açık (`Salon.tsx → useKapsam`: `haberli`,
    `muhabirli`); masanın kolları her müdürde haber, feature, özel.
  - Görünüm birliği (kullanıcı: masalar ve öbür sayfalar ortak içerikten gelip eklenmiş gibi duruyordu):
    yöneticinin açtığı her sayfa salonun temasında (`Kabuk.tsx`: `salon-sayfasi` her sayfada; fildişi ya da
    gece zemin, lacivert vurgu, altın işaret, serif sayfa adı; masanın kendi rengi yerine altın; kutu ve
    kartlar salonun kartı gibi). Yalnız görünüm: sayfaların işlevi aynı. Raporlar: son
    dört haftalık öneri raporu ve "Ekip ve üretim" (`#/raporlar`) kapakları.
  - Talimat: başlığın sağında küçük altın çerçeveli tuş (telefonda yalnız simge), `Pencere`de
    `TalimatVer` (haber talimatı ya da görev).
  - Görünüş: menü her sayfada lacivert (`--sl-ray`), vurgu altın (`--sl-altin`; yalnız bu sayfanın
    vurgusu, durum rengi değil). Salonun sayfalarında (`Kabuk` › `salon-sayfasi`) zemin cihaza göre:
    açık kipte fildişi, koyu kipte gece (`prefers-color-scheme`; token'lar salonun içinde yeniden
    tanımlı, üst çubuk ve pencere de geçer); planın belgesi her iki tonda kâğıt (`.sl-kagit`).
    Başlıklar serif (Cormorant Garamond; Arapça arayüzde Naskh), Arapça başlıklar sade Kufi (Noto Kufi
    Arabic 500; kullanıcı: Reem Kufi abartılıydı). Düzen haftalık öneri raporunun tasarım ilkelerinden
    (baş ve son, yakınlık, kademeli açılım, tanıma, ortak alan, sade biçim). Test `testler/salon.cjs`.

## Haftalık öneri raporu

- Haftalık öneri raporu (kullanıcı: her Perşembe 15:00, yöneticinin sayfasında,
  basınca açılsın, PDF indirilsin, yöneticiye bildirim, Drive'da "Muhabir
  raporları" klasörüne haftalık insin): `oneriRaporu.ts` (hesap),
  `ekranlar/OneriRaporu.tsx` (sayfa `#/oneri-raporu/<Perşembe>`, yönetim salonunda kapak, eski panelde kart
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
  - Öneri metninde boşluksuz uzun bağlantı olur: raporun ızgarası `minmax(0, 1fr)`, metin her yerden kırılır
    (kullanıcı: telefonda sayfa ekrandan genişti). Salonun talimat listesi de öyle. Test `testler/rapor-uzun-metin.cjs`.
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
