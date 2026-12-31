# Stok, plansız görev, künye, paket kapanışı

> CLAUDE.md'den bölündü (30 Kasım 2026). Bu alanda çalışmadan önce oku. Yerini yenisine bırakmış eski kararlar ayıklandı; kalan bölümler geçerli kuraldır.

## İçindekiler

- Stok haberi ayrı kayıt değil, Paket
-   Teklifler
-   Üretim
-   Teslim günü
-   Stokta
-   Programlar
-   Arşiv
-   Sıra
-   Rapor önerileri tablosu
- Plansız paket görevi
- Plansız kalmış haber görevi
- Künye
- Onaylı paketin kapanışı
-   Toplantıda paket başına karar
-   Onaylı paketin sonucu muhabirden
-   Yapılmadının türü
-   Sonuç saklanmaz
-   Paketler sayfasının sekmeleri
-   Başka muhabire ver
-   Plan devri
-   Özel yayın paketi kendi teslimiyle
-   Ekran bu pakete üç adım gösterir
-   Paket yalnız işaret ve onayla kapanır
-   Onaylı paketin
-   Paket iptal edilince
-   Onaylanmış Yapıldı geri alınır

## Stok haberi ayrı kayıt değil, Paket

- Stok ve programlara düşen (kullanıcının kuralı): "Feature olarak
  seçilenler, programlara, ekonomiye, spora yani haber dışına gelen
  teklifler, özel yayın içinde açılan içerikler". Haber kolu günü olmasa da
  düşmez; haftalık plan ve önerileri stoktan ayrı (`stokSayfasi.ts →
  stokKolu`, `stokTeklifiMi`, `stokSayfasinda`). Yeri kol belirler: öneride
  ya da Weekly kaleminde kol değişince stoka girer ya da çıkar; paket
  doğduktan sonra kolu değişmiyor. Havada kalan olmasın diye:
  - Weekly'de kabul edilen günsüz haber kalemi kesinleşmez (`haftalik.ts →
    gunsuzHaberler`; gözden geçirmede sayısı ve satırında "Günü yok"): gün ya
    da "Next Day'de karar ver"; günsüz kalacaksa kolu Feature.
  - Next Day'deki "Hazır pakete al" (`paketStogaAl`) haber paketini o planın
    hazır paketlerine koyar; Stok sayfasında görünmez.
  - Doğrudan verilen haber görevi (`paketGorevVer`, kolu verilmezse haber)
    verilen günün Next Day planına girer (`gorevleriPlanaBagla`; plan
    açılmadıysa sistemin açılış işi bağlar). Stok sayfasının "Görevlendir"i
    Feature görevi verir, stoka düşer (`GorevlendirDugmesi tur`).
  - Öneriden görevlendirilen haber paketi plana kendiliğinden girmez, planlamacı ekler ("Plansız kalmış haber
    görevi", aşağıda).
  - Eski kuralla stoka düşmüş haber paketleri Stok sayfasından çıkar,
    Paketler'de ve arşivde kalır.
- Program, ekonomi ve spor işinin yolu (kullanıcı; `haftalik.ts → planlamaciMasaIsi`):
  muhabirin gününe konmamış önerisi stoka düşer (stok tablosu, Programlar; olay günü olan öneri
  haftalığı kesinleşmiş haftadaysa düşmez, Next Day'de, haftalik.md), stokçu takip
  eder. Hazırlanan haftalıktan (gelecek Cumartesi) önceye düşen Feature, Ekonomi, Program ve Spor önerisi
  Stok tablosunda değil Next Day'de (kullanıcı: haftalığın sınırına girmeyen paketler günlüğe düşsün, planlamacı
  oradan organize etsin; `oneriPlanlari.ts → gunlugeDuserMi`; günü `isGunu`: teslim, yoksa olay günü, yoksa
  haftasının son günü): "Öneri" penceresinin üstünde, kola göre gruplarda (`gunlukTeklifler`, nextday.md).
  Saha görevli, talimatlı ve Weekly kalemi olan değil. Kararsız kalıp günü geçen devreden teklif olarak açık
  haftanın Stok'una geçer (haftalik.md). Karar almış feature'ın paketi Üretim'den izlenir (aşağıda, Görevlendirilmiş iş tabloda yok).
  Test `testler/masa-gunluk.cjs`. Haftalık planlamacı onu Weekly'de bir güne koyarsa ya da işi kendisi eklerse
  (Stok tablosundan da çıkar: günü verilmiş her stok kolu işi, feature dahil, planda; kullanıcı:
  plana alınan bir daha stokta görünmesin, günsüz kalan stokta tartışılmaya devam eder)
  (öneriye bağlı olmayan kalem; muhabir dışı kaynak ya da talimatla gelen öneri) iş
  stoktan ayrıdır: kabulde görevi kesinleşmede kesinleştiren verir (`haftaliktanPaket`:
  `gorev`, `masaTakibi`, `paketGorevVerildi`), paket masanın takibine geçer. Planlama'nın
  muhabir adına (telefon, mesaj) girdiği öneri muhabirin önerisidir.
  - Havada kalmasın: muhabiri seçilmemiş (TBC) ya da günsüz olup teslim günü verilmemiş
    planlamacı işi haftayı kesinleştirmez (`planlamaciEksikleri`; gözden geçirmede sayı,
    satırda "Muhabir yok" / "Teslim günü yok").
  - Şartlı ya da Next Day'e bırakılan planlamacı işi `Paket.planlamaciGorevi` taşır; şartı
    onaylayan (`paketDurum` → onaylandi) görevi verir, paket masanın takibine geçer.
  - Günsüz olanı Stok tablosunda (kullanıcı; kararı ve kesinleşmesi Stok toplantısında, eksik
    muhabir ya da teslim günü Stok'un kesinleşmesini durdurur); günü verilmiş olan Weekly'de.
    Kalemi olmayan masa ya da talimat önerisi tabloda değil. Test `testler/planlamaci-masa.cjs`.
- Stok haberi ayrı kayıt değil, `Paket` (`stok: true`): haftalıkta kabul
  edilen plansız feature, Next Day'de hazır pakete alınan paket ve özel
  yayının dosya paketi (`ozelId`; kullanıcı: önceden hazırlanıp yayın günü
  stoktan veriliyor). Ekonomi, program ve spor stoka düşmez, masasına
  (aşağıda). Durumu saklanmaz, kayıttan çıkar
  (`akis.ts → stokDurumu`): üretime alınacak → üretimde → stokta
  (Stok sayfasının Stokta kutusu) → yayınlandı. Özel yayın
  paketi kendi görevlendirmesiyle ilerler (onaylıysa "üretimde"), yayının
  "yayına hazır" aşaması işaretlenince stoktaki dosya paketleri o yayınla
  yayınlandı (`Paket.yayinlandi.ozelId`; aşama geri alınınca stoka döner;
  `eylemler.ts → ozelAsamaIsaretle`). Özel yayının in-house dağıtımı (stok
  ekibinin hazırlayana verdiği liste, `OzelTalepAlani`, Output'un `ouOzel` kutusu)
  kalktı (kullanıcı: görevlendiren Output, Planlama yalnız plana ekliyor): yerine
  in-house içerik (nextday.md › In-house paket, aylik-ozel.md).
  Sayfanın adı "Stok haberler / Programlar" (kullanıcı: Weekly'nin günsüz bölümü
  "Stok ve programlar" oldu, feature ve program önerileri düzenlenip oraya giriyor,
  toplantıda aynı kararlarla değerlendiriliyor). Gün seçimlerindeki günsüz seçenek
  (kalem formu, "Gündeme ekle") ve kalemin gün etiketi de bu adla (`stokVeProgramlar`;
  kullanıcı: eski "Zamana bağlı olmayan dosya" adı kalmıştı). Programlar masasının kalıbıyla
  (kullanıcı: tıklanınca altında açılan kutucuklar; orada çalışan bir yandan gelecek
  haftanın tekliflerini topluyor, bir yandan daha önce planladığının üretimini
  izliyor, bir yandan stoktaki paketleri kontrol edip planlara ekliyor; sıralama
  tarih ya da muhabir; her grubun içinde iş durumu (kullanıcı: özel yayının
  içerikleri gibi önce tamamlananlar, sonra üretimdekiler, en altta
  başlanmamışlar; `stokSayfasi.ts → paketIsSirasi`, `grupla → durum`, aynı
  durumdakiler tarih sırasında; Üretim, Stokta, Programlar ve Special
  Coverage kutusunda, arşivde değil); `ekranlar/StokSayfasi.tsx`, kurallar `stokSayfasi.ts`; önce
  "Haber merkezi / Programlar" seçimi ve sekmeli tablolardı). Beş kutucuk bağlantı
  (`#/stok/<bölüm>`, `data-stok-kutu`; geri tuşu bölümler arasında, menü vurgusu
  kalır), Planlama'nın renginde (`.prg-masa.masa-planlama`); telefonda üç sütun,
  alt yazısız (alt çubukta bölümleri yok). Varsayılan Üretim.

### Teklifler

- Kesinleştirdikten sonra tablonun bilgileri görev postasının içindeki tablodan düzeltilir (posta-cagri.md › Mailin tablosundan düzeltme).
- Teklifler: yalnız tablo (kullanıcı: kart ve liste görünümü kalktı; haftalık
  plan ve önerileri stoktan ayrı): Rapor önerileri tablosu (aşağıda), haftası
  `teklifHaftasi` (Perşembe toplantısının gelecek haftası, `planlananHafta`;
  kesinleştiyse bir sonraki), ‹ › ile değişir. Satırlar stoka düşen teklifler
  ve Weekly'ye giren stok ve program kalemleri, muhabire göre gruplu; "Bütün
  teklifler" kapsamı ve ayrı "Weekly gündeminde" kartı yok. Haftanın Weekly'si
  yoksa "Yeni haftalık plan" (`haftalikOlustur`). Yayın yeri koldan geliyorsa
  ekranda arayüz dilinde (Türkçede "Feature"), kopya ve Excel'de Arapça
  (`stokTablosu.ts → jihaTur`). Satır rengi yayın yerinden: haber ve feature
  beyaz, القصة وما فيها mor, صباح جديد mavi, iktisat sarı, spor yeşil. Kaldırılan (reddedilen)
  satır tabloda durmaz (kullanıcı): en altta kapalı "Kaldırılanlar (n)" grubunda, karar oradan geri alınır.
- Görevlendirilmiş iş tabloda yok, yalnız yeni teklifler (kullanıcı: zaten Üretim'de görünüyor, oradan takip
  ediliyor; `stokTablosu.ts → gorevliYeri`, `tabloBolumleri`; ekran, sayı ve çıktı aynı kuraldan). İş ancak başka
  yerde göründüğü kesinse çıkar: Üretim (alınacak ve üretimde), Stokta, Programlar (masanın paketi), Next Day
  (plana giren), Arşiv. Görevi verilmemiş olan kalır (şartlı kabul, "Next Day'de karar", kabul edilip hafta
  kesinleşmemiş kalem) ve karşılığı hiçbir yerde görünmeyen paket kalır. Tablonun altında "Görevlendirilen n iş"
  yerlerine bağlantıyla (`data-st-gorevli`). Paketi iptal edilen satır kaldırılanlarda; yerine yenisi verildiyse
  görevlidir. Çıktı: açık haftada ekrandaki teklifler; kesinleşmiş haftada toplantının kabul ettikleri durur (yoksa
  haftanın belgesi boşalırdı). Haftanın ek masrafı görevlendirilmişi de sayar. Test `testler/stok-gorevli.cjs`.
- Haftalık metnin çıktısında "Stok ve programlar" plan ekranındaki gibi bu tablonun
  satırlarıyla (kural haftalik.md, Çıktı); tablonun kendi baskısı, Excel'i ve kopyası ayrıca.

### Stok toplantısı

- Stok ve programların kendi toplantısı (kullanıcı: "Weekly'yi aç" ve "Hazırlık"
  düğmesine gerek yok; Weekly'deki gibi toplantıya götür, kabul/ret, kesinleştir;
  sonra görevlendirme ve otomatik posta): Teklifler'in hafta satırında
  `StokSayfasi.tsx → StokToplantiDugmeleri`. Durum haftalık kaydın `stokDurum`'u,
  Weekly'nin `durum`'undan ayrı (`haftalik.ts → stokPlanDurumu`; alanı olmayan
  kesinleşmiş eski hafta Weekly'yle kesinleşmiş sayılır, Weekly kesinleşirken alanı
  "hazirlik" yazar). Kalemin bağlı olduğu kesinleşme `kalemKesin`: günü olan
  Weekly'nin, günsüz Stok'un (kilit, sonradan karar, retlerin çıkışı, posta listesi).
  Toplantıya götür / hazırlığa geri al `eylemler.ts → stokToplantiDurumu`
  (`hfToplanti`); toplantıda her satırda karar düğmeleri (`StokTablosu.tsx →
  toplantiKarari`): her satırda aynı standart karar düğmeleri (yukarıda, Rapor önerileri tablosu).
  Kesinleştir Weekly'nin gözden geçirme penceresi `stok` kipinde (`GozdenGecirme stok`;
  günsüz kalemler, açık öneri reddi sorulmaz) → `stokKesinlestir` (`hfKesinlestir`;
  karar bekleyen günsüz kalem, günsüz kabul haber ve eksik planlamacı işi engeller;
  kararı bekleyenler pencerenin başında "Karar bekliyor" grubunda, kararı orada verilir (kullanıcı:
  kesinleştir deyince tepki vermiyordu: pencere yalnız kararı verilmişleri listeliyor, eylem sessizce
  reddediyordu); engel varken düğme sebebini söyler, başka sebeple olmazsa "Plan kesinleşmedi" der
  (test `testler/stok-kesinlestir-bekleyen.cjs`);
  kabul/şartlı paket doğar `haftaliktanPaket`, ret çıkar, öneri kararını alır).
  Kesinleşince "Görevlendirme ve postalar" (`HaftalikTakdirPenceresi stok`: yalnız
  günsüz kabul paketler, Next Day'in PKG geri bildirimiyle aynı liste ve gönderim)
  kendiliğinden açılır, sonra düğmeyle. Kesinleşmiş haftada da karar düğmeleri çalışır (kullanıcı
  sordu): karar kesinleşmedeki gibi hemen işlenir (`sonradanKarar`: kabulde paket doğar, retle öneri
  sebebiyle reddedilir, kalem çıkar), paketi doğmuş satır kilitli. Sonradan kabul edilen işin görev postası da
  kesinleşmiş haftanın "Görevlendirme" düğmesinin penceresinde (muhabiri atanmışsa; TBC'de muhabir atanınca). Kesinleşmeden sonra açılan kalem
  `HaftalikKalem.sonradan` taşır: satır "Sonradan eklenenler"de kalır, çıktıya girmez. Test `testler/stok-toplanti.cjs`.

### Üretim

- Toplu üretime alma (kullanıcı): "Üretime alınacak"ta kartta seçim kutusu, üstte "Tümünü seç" ve
  "Seçilenleri üretime al" (`StokSayfasi.tsx → TopluUretim`); her paket kendi türünün varsayılan
  yoluyla (`uretim.ts → paketSablonu`, tek tek "Üretime al"ın seçili gelen şablonu), farklı yol
  isteyen tek tek alır. Test `testler/stok-toplu.cjs`.
- Üretim: üretime alınacak ve üretimde (`uretimAlani`, `akis.ts → stokDurumu`);
  kartta tür, yer, aşama · kimde, muhabire ulaşma, "Üretime al" ve teslim günü
  satırı (aşağıda). Başta şartlı kabul bekleyenler ve özel yayın paket talepleri
  (`OzelTalepAlani bosGizle`). Kutucuğun sayısı kişinin işi: üretime alacağı ve
  teslim gününü belirleyeceği paketler.

### Teslim günü

- Kalemin teslim günü tek kuraldan (`haftalik.ts → kalemTeslimGunu`; kullanıcı: toplantı sonrası teslim tarihi
  belirlenmesine rağmen kesinleştirirken "Teslim günü belirlenmedi" çıkıyordu): kalemin kendi günü, yoksa
  önerinin teslim tahmini, o da yoksa önerinin günü. Stok tablosunun teslim sütunu önerininkini gösterirken
  kesinleşme yalnız kalemin gününe bakıyordu; uyarı (`KalemTeslimGunu`), planlamacı işinin eksiği
  (`planlamaciEksikleri`) ve doğan paketin `sonTarih`'i (`haftaliktanPaket`) aynı kuralla. Test
  `testler/stok-teslim-oneriden.cjs`.
- Teslim günü (kullanıcı: stok ve feature zamana bağlı olmayabilir ama teslim
  süresi mutlaka belirlenir, takip ona göre; önce günsüz paket "Zamana bağlı
  değil" grubundaydı): paketin `sonTarih`'i (plansız görevde görevin günü, özel
  yayında son tarih de o). Weekly'de "Stok ve programlar"daki paket önerisi
  (`haftalik.ts → teslimGunuSorulur`) kalem formunda ve "Gündeme ekle"de teslim
  günü alır (`HaftalikKalem.teslimGunu`; kalem bir güne geçince düşer), kalem
  kartında, gözden geçirmede ve "Weekly gündeminde"de görünür; kabul edilip günü
  verilmemişse "Teslim günü belirlenmedi" uyarısı (`bilesenler/Haftalik.tsx →
  KalemTeslimGunu`). Kesinleşince paketin `sonTarih`'i olur (`haftaliktanPaket`;
  günü olan feature, ekonomi… kaleminde kalemin günü). Süren paketin günü
  `bitmisPaket.ts → surenPaketGunu` (`sonTarih`, planın günü, saatli teslimin günü;
  sıra `paketGunu`'nunki; yoksa yok): Stok sayfasında günsüz paket başta, uyarı
  renginde "Teslim günü belirlenmedi" grubunda (`grupla bosOnce`; Üretim ve
  Programlar), kartta
  `bilesenler/TeslimGunu.tsx → TeslimSatiri`: gün ve "n gün kaldı / Bugün teslim /
  n gün gecikti" (bir gün kala turuncu, geçince kırmızı), yoksa uyarı rozeti;
  yetkiliye "Teslim günü belirle" ya da ✎, pencerede gün (bugünden önce değil).
  Eylem `eylemler.ts → paketTeslimGunu` (yetki `yetki.ts → teslimGunuBelirleyebilir`:
  ileri tarihe görev verebilen [Planlama, tam yönetici]; plansız, süren, özel
  yayın değil; saatli teslimin saati kalır, günü değişir), hareket `paketTeslimGunu`
  (muhabire `kime`, masa paketinde masaya `sahip`; önceki gün `kaynak`'ta, metni
  "… yerine … yaptı"). Paket sayfasının başında da (`.paket-teslim`; görevde günü
  görev künyesinde). Muhabirin Yapılacaklar'ı ve ana panonun "geciken"i aynı
  günden: günsüz iş gecikmiş sayılmaz. Örnek veride plansız paketlerin teslim günü
  var, Bağdat'taki sahaf paketi bilerek günsüz (`PaketTanimi.sonGun`). Test
  `testler/teslim-gunu.cjs`.

### Stokta

- Stokta: yalnız plana alınmamış paket (`stoktaMi`); Next Day'in hazır
  paketlerine giren arşive geçer (aşağıda; "Plana alınan" alanı kalktı). Kartta "n gündür
  stokta" (`stoktaGun`, `STOK_BAYAT_GUN` 14'ten sonra uyarı rengi). "Plana ekle"
  penceresi açık Next Day planlarını listeler (`eklenebilirPlanlar`: bugün ve
  sonrası, içeriği düzenlenebilen), seçilen planın hazır paketlerine
  (`hazirPaketEkle`, planın "Stoktan seç"iyle aynı eylem).

### Programlar

- Programlar: masaların (Programlar, Ekonomi, Spor) paketleri, masa sayfasının
  İçerikler'iyle aynı alanlar, kural ve kart (`masaIcerikleri`,
  `icerikDurumAlani`, `ProgramMasasi.tsx → IcerikKarti`), takibi masada; başta
  masaların görev talepleri (`GorevTalepleri`).

### Arşiv

- Arşiv: plana alınan ve yapılmayan stok paketleri (`stokArsivAlani`), ay ay,
  aranır, 40'ar. Plana alınan satırda "Stoka geri al" (`data-stoga-geri-al`,
  `eylemler.ts → stogaGeriAl`, `stogaGeriAlinabilir`; yetki `yetki.ts →
  stokGeriAlabilir`: Planlama ve tam yönetici; kullanıcı): onay sorularak paket
  planların hazırından çıkar, yayın izi silinir, yeniden Stokta; hareket
  `stogaGeriAlindi`.

### Sıra

- Sıra (`data-stok-sira`): tarihe göre (teklifler gün gün, paketler hafta hafta:
  "Bu hafta", "Gelecek hafta", "Geçen hafta" ve aralık; arşiv ay ay; ileriye bakan
  listede yakından uzağa, stok ve arşivde yeniden eskiye) ya da muhabire göre
  (`grupla`; muhabirsiz sonda). Muhabire göre gruplar gazete sütunu gibi yan yana
  akar (`.stok-kolonlu`; grupların çoğu bir-iki kart, alt alta sayfa çok uzuyordu).
  Seçim tarayıcıda (`trt-planlama-stok-sira`): kutucuklar arasında sıfırlanmasın.

### Rapor önerileri tablosu

- Saha görevli öneri kolu ne olursa olsun burada; paketleri önerinin altında art arda satırlar, ek masraf ortak hücre (oneriler.md › Saha görevi). Paket satırının strap, işleme, görsel hücresi pakete yazılır; "İşlemler" (güncelleme iste, not, ret), durum ve "Saha görevi" etiketi paket satırında; reddedilen paket yerinde soluk, çıktıda yok (oneriler.md › Saha paketlerinin tek tek revizyonu).
- Ek masraf hücresi ekranda "küçük defter" (kullanıcının seçtiği karma tasarım; `ekranlar/MasrafDefteri.tsx`):
  her kalem tür (çıktının dilinde, tek satırda kısalır) ve tutar, günlükte tutarın yanında "×gün"; birden çok
  kalemde altta "المجموع" para birimine göre. Sütun dar (13 birim, genel düzen değişmez): tek para biriminde
  satırlarda yalnız sayı, birim toplamda sayının üstünde. Açıklama ve günlük hesap hücreye girmez, hücreye
  basınca açılan döküm kartında (ekrana sabit; tablonun kaydırma kutusu kesmez, hücreyle kayar; Esc, × ya da
  dışarı tıklayınca kapanır). Telefonda kartta tek katlanır satır (44 px): ad ve toplam, açılınca döküm.
- Tablonun altında haftanın ek masrafı (`stokTablosu.ts → haftaMasrafi`): para birimine göre toplam ve kaç iş;
  sonradan eklenenler dahil, reddedilen ve kaldırılan sayılmaz, saha görevinin ortak masrafı bir kez.
- Kopya, Excel ve çıktıda masraf metin olarak (`masrafMetni`): her satırda tür, açıklaması, para ve tutar
  (bölünmez boşlukla); birden çok kalemde altta "المجموع"; günlük kalem hesabıyla: "إقامة: USD 100 × 4 أيام =
  USD 400" (uretim-paket-sayfasi.md › Günlük masraf). Elle yazılmış ek masraf (`Oneri.ekMasraf`) her yerde
  olduğu gibi, düz metin.

- Rapor önerileri tablosu (kullanıcı: stok haberlerin sistemi kurumun Google/Excel
  tablosu gibi, aynı biçimde çıktı, planlamacıya karmaşıklaştırmayan düğmeler, haftalık
  öneriler tabloya doğrudan düşsün; üç tasarımcı ajanla; kurallar `stokTablosu.ts`, ekran
  `ekranlar/StokTablosu.tsx`): Teklifler'de "Tablo | Kartlar" (`data-stok-gorunum-sec`,
  tarayıcıda `trt-planlama-stok-tablo`, varsayılan tablo). Saklanmaz: stok ve programlar
  teklifleri (kapsam "Bütün teklifler"de hepsi; teklif, geri çekilen, takip, kopya değil),
  Weekly kalemi ve doğan paket birleşir; öneriden gelmeyen günsüz kalem kendi satırı. Hafta
  tarihten (kullanıcı: tarih olarak o haftalık dilime giren işler, yalnız onlar): teslim
  günü (doğmuş paketin, kalemin, önerinin tahmini; yoksa günü) haftanın içindeyse satır o
  haftanın, öneri başka haftaya gönderilmiş ya da kalemi başka haftanın Weekly'sinde olsa da
  (satırın kararı ve düzeltmesi kalemin kendi Weekly'si, `TabloSatiri.haftaId`); tarihi hiç
  olmayan satır önerinin ya da kalemin haftasında. Görevlendirilince tablodan çıkar (yukarıda, Teklifler);
  kaldırılan çizili, çıktıya girmez. Kurumun dokuz sütunu sırasıyla
  (`TABLO_SUTUNLARI`, başlıklar her dilde Arapça), sonda ekranda Durum. Paketi doğmuş ama tabloda kalan
  satırda Durum bir kontrol listesi (önce aynı durum feature'da
  "Üretime alınacak", masada "Kabul" yazıyordu): Kabul → Görev postası → Üretimde → Hazır → Yayında
  (`stokTablosu.ts → satirAdimlari`; feature, ekonomi, program aynı; tarih paketin doğuşu, postanın izi,
  üretime alınma hareketi ya da görevin zamanı, yayın), sıradaki adım vurgulu (`data-st-adim`,
  `data-tamam`). Görev postası basamak değil yan bilgi (`SatirAdimi.yan`, sönük; kullanıcı: kabul
  görevlendirmedir, posta gitmeyince içerik planda takılı görünüyordu): gitmediyse "Posta gitmedi",
  sıradaki adım sayılmaz; kabulden sonra sırada Üretimde.
  İptal edilen paketin satırı (kullanıcı: üretimden iptal edilen paket tekliflerde kabul gibi ve görev
  postası listesinde duruyordu) kalemin kararına dönmez: "İptal edildi" (`TabloDurumu` "iptal", `dusuk`),
  reddedilenler gibi kaldırılanlara iner; çıktıya ve masrafa girmez. Doğan paketlerinin hepsi iptal
  edilmiş kalem görev postası listesinden düşer (`takdir.ts → haftalikTakdirKalemleri(h, d)`). karar bekleyen, şartlı, Next Day'e bırakılan ve kaldırılan satırda durum etiketi. Masa
  paketinin durumu da stoktaki gibi (`durumBul`: onaylı "Üretime alınacak", görevi verilmiş üretimde). Muhabire göre gruplu,
  ad her satırda (kullanıcı: aynı muhabirin ikinci teklifinde boş kalıyordu; telefonun kart görünümünde de
  her kartın bilgi satırında, grup başlığı yok), grup ayracı çizgide; satırın rengi yayın yerinden (kullanıcı; `stokTablosu.ts → jihaRengi`,
  `TabloSatiri.renk`; ekran, kopya ve Excel aynı açık tonlar): haber beyaz, ekonomi sarı, spor yeşil,
  adında "صباح" geçen program (صباح جديد) mavi, öbür programlar (القصة وما فيها) mor; programın renk
  kaydı yok, ad kuralı; uzun metin üç satırda kesik, seçili satır açılır, düğmeler yalnız onda (toplantıda her
  satırda): standart karar düğmeleri (`KararSecici`: kabul, şartlı, ret, Next Day'de karar; hazırlıkta
  da), görev postası (`Takdir.tsx → KalemPostaDugmesi`), "Üretime al" (kullanıcı: Planlama da alır,
  aşamaları o belirler; `uretimYoluBelirleyebilir`, Üretim balonu; masanın takibindeki paket masanın), ⋯
  önerinin penceresi. "+ Weekly" yok (kullanıcı: stok teklifleri burada takip
  edilip karara bağlanıyor): Weekly'ye alınmamış teklifte karar düğmesi önce günsüz kalemi açar
  (`KararSecici hazirla` → `oneriGundemeEkle`, teslim günü önerinin tahmini), kararı ona yazar. Birimin
  görüşündeki teklif de (masaya sorulmuş, cevap gelmemiş; kullanıcı: birimin görüşü bağlayıcı değil) aynı
  düğmeleri alır; muhabire teklif ya da düzeltme bekleyen öneri almaz. Açık soru kapanmaz, birim görüşünü yine yazabilir. Hücre çift tık ya da Enter'la yerinde
  düzeltilir (Enter kaydeder, Shift+Enter alt satır, Esc vazgeçer; `eylemler.ts →
  tabloHucresiKaydet`): teslim günü doğmuş paketin (`paketTeslimGunu`), yoksa günsüz kalemin,
  yoksa önerinin tahmini; strap kalem varsa kalemin (Weekly ile ayrışmasın); işleme, görsel,
  masraf önerinin (`oneriDuzenle`, ilkHali). جهة العرض sütununda Programlar'ın programı seçilir
  (kullanıcı; `Oneri.programId`, `Durum.programlar`, kapanan program seçilmez; hücrede seçim,
  program yoksa düzenlenmez); öneride program yoksa paketin konduğu program bölümü
  (`Paket.programBolumu`, `stokTablosu.ts → kesinProgram`); seçilmemişse masanın Arapça adı; feature
  kolu çıktıda da "Feature" (kullanıcı: "تقرير منوع" yazıyordu). Çıktı: "Tabloya kopyala" (satır içi stilli HTML
  ve sekmeli düz metin; Google Tablolar bandı, renkleri alıyor), "Excel" (gerçek .xlsx,
  kitaplıksız yazıcı `xlsx.ts`: sıkıştırmasız zip, sağdan sola, bant birleşik, başlık
  sabit ve her sayfada, yatay A4; dosya adı Latin `muqtarahat-taqarir_<hafta>_<son>.xlsx`:
  Arapça adı tarayıcı almıyor, uzantısız "download" iniyordu), "Yazdır" (saha görevinin ortak masraf hücresi sayfa bölünmesini engellemez, görev satır arasından bölünür; temiz kopya,
  `html.tablo-baskisi`). Telefonda muhabire göre gruplu kartlar, açık kartta metinler ve
  düğmeler. Önerinin teslim tahmini (`Oneri.teslimTahmini`, مدة التسليم المتوقعة) formun
  zaman sorusundan, masraf sütunu (تكاليف إضافية) kalemli masraftan (eski kayıtta `ekMasraf`
  metni; kalemli öneride hücre düzenlenmez), program adaylardan (yukarıda, öneri formu). Test
  `testler/stok-tablosu.cjs`.
  Teslim tahmini akışta (kullanıcı: havada kalmasın, postada "bu teslim gününe kadar"
  densin; `eylemler.ts → oneriTeslimi`): öneriden doğan paketin teslim günü (`sonTarih`)
  olur ("Plana ekle", "Paket önerisi ekle", Weekly'den aktarım; kalemin teslim günü ya
  da günü önce); "Muhabiri görevlendir" formu o günle açılır (yoksa olayın günü). Oradan
  Yapılacaklar, Stok'un teslim satırı ve gecikme okuyor. PKG geri bildirimi postasında
  "موعد التسليم: {teslim}" (paketin teslim günü, yoksa önerinin tahmini; yayın günüyle
  aynıysa satır düşer; kurumun kaydettiği eski şablona elle eklenir). Test
  `testler/teslim-tahmini.cjs`.
Test `testler/stok-sayfasi.cjs`. Weekly'nin "Kabul edilen paketler" penceresi iki
sekme: Günlük ve Stok ve programlar (günsüz kalemler; `data-takdir-sekme`). Test
`testler/stok-programlar.cjs`.

## Plansız paket görevi

- Plansız paket görevi (kullanıcı: planlamacı muhabire bir plana eklemeden
  paket görevi verebilsin; `bilesenler/PaketGorevi.tsx`, eylemler
  `eylemler.ts → paketGorevVer`, `gorevTalebiGonder`, `gorevTalebiKarar`,
  `gorevTalebiGeriCek`). "Görevlendir" düğmesi Paketler (Ekonomi ve Programlar
  da), Stok ve muhabirin profilinde (`GorevlendirDugmesi`): muhabir, gün,
  haber türü, Strap, açıklama, not. Yetki `yetki.ts → paketGorevVerebilir`
  (izin `paketGorevVer`: Planlama, Newsdesk; tam yönetici); Newsdesk yalnız o
  güne, Planlama ileri tarihe de (`ileriGorevVerebilir`, `gorevTarihiUygun`).
  Paket `stok`, onaylı, plansız, `Paket.gorev` (veren), gün `sonTarih`;
  muhabire `paketGorevVerildi`. Stokta "üretimde" (`stokDurumu`), "Üretime
  al" yok, sahibi muhabir (`paketSahibi`); muhabir "Yapıldı / Yapılmadı"yla
  kapatır, Newsdesk sistemdeyken de (`paketTamamlayabilir`, `sadeAkis`);
  onaylanınca stokta, Next Day "Hazır paketler"den seçilir. Masa kolundan
  olsa da masa akışına girmez (`masaPaketi`).
  - Kimin için (kullanıcı: muhabire paket görevi verilirken masa da seçilsin; `data-gorev-masa`,
    `PaketGorevGirdisi.masa`): Haber merkezi (varsayılan) ya da Programlar, Ekonomi, Spor. Masa seçilince
    öneriden görevlendirmedeki gibi (`oneriGorevlendir`) paketin kolu masanın, `masaTakibi`, stokta değil,
    masaya `paketGorevVerildi` (`sahip`). Görev talebinde sorulmaz (talebin masası talep edenin birimi).
    Test `testler/paket-gorevi.cjs`.
  - Görev talebi (eski; masa artık öneri gönderiyor, aşağıda Masaların sayfası;
    kayıttaki talepler aynı kurallarla sürer): Ekonomi, Program, Spor (izin `gorevTalebi`,
    `gorevTalebiVerebilir`) aynı formla "Görev talebi"; paket taslak,
    `Paket.gorevTalebi` (talep eden, birimi), kol talep edenin masası.
    Planlama'ya `gorevTalebiGeldi`. Yalnız Planlama (ve tam yönetici) karar
    verir (`gorevTalebiKarariVerebilir`): "Göreve çevir" (günü değişebilir)
    ya da gerekçeyle "Reddet" (iptal, `gorevTalebi.red`, talep edene
    `gorevTalebiReddedildi`); talep eden kararsızken geri çeker. "Görev
    talepleri" kartı (`GorevTalepleri`) Stok'ta ve Paketler'de: Planlama'ya
    bekleyenler, talep edene kendi bekleyenleri ve bir haftada reddedilenler.
  - Onaya dek muhabir talebi görmez: `paketGorebilir`, gerçek kipte erişim
    listesinde de (`depo/fark.ts → erisimListesi`, `talepte`; talebin
    hareketi de). Paket sayfasında künye (`GorevKunyesi`). Test
    `testler/paket-gorevi.cjs`.

## Plansız kalmış haber görevi

- Haber görevi stoka düşmediği için planda da yoksa hiçbir listede görünmüyordu (kullanıcı: öneriden görevlendirilen
  haber paketi stokta üretimde bile yok). Kural `plansizGorev.ts → plansizHaberGorevi`: haber kolu, görevli, plansız,
  masanın takibinde değil, Weekly'den doğmamış (onu sistem bağlar), hiçbir planın hazırında ya da yayınlanmış değil.
  - Paket sayfasında "Henüz planda değil" ve "Plana ekle" (`PaketPlanaEkle.tsx → PlansizUyarisi`; planı düzenleyene,
    muhabire değil). Önerisi bekliyorsa önerinin formuyla (`PlanaEkle`, gelişmesi de girer), değilse plan ve başlık
    (`eylemler.ts → gorevPaketiniPlanaEkle`, hareket `gorevPlanaEklendi`).
  - Next Day'in "Sıradaki" kartında o güne verilmiş olanlar "Bu günün görevli n paketi planda değil"
    (`PlansizGorevler`, `gununPlansizGorevleri`; taslakta ve toplantıda): pencerede satır satır "Plana ekle".
  - Yapılmış olan Hazır paketler'e: `akis.ts → hazirSecilebilir` onu da sayar ("Stoktan seç", paket sayfası, Sıradaki);
    plandan çıkarılınca yeniden seçilebilir. "Yapılmış paket ekle"yle girilen kayıt bu listeye girmez.
  - Görevi verilmiş öneri arşive düşse de plana girer (`oneriPlanaEkle`); formda önce görevin günü seçili gelir, Weekly
    seçeneği çıkmaz. Test `testler/plansiz-plana.cjs`.

## Künye

- Künye (kullanıcı: biten paketin ve canlının kimlik kartı, kısa; "direkt kim
  yaptıysa onun adı", birim değil; Muhasebe'ye de gitsin). Kurallar
  `kunye.ts`, kart `bilesenler/Kunye.tsx`. Adım yapıldığı an pakete yazılır
  (`Paket.kunye`, `KUNYE_ROLLERI`, `kunyeYaz`): hareket kaydı son 2000'le
  sınırlı (`EN_COK_HAREKET`), eski paketin künyesi oradan kurulsa boşalırdı.
  - Roller: görevlendiren (tek, son veren: Newsdesk/görevlendirme adımı,
    toplantıda "Kabul et", plan onayı, haftalığın kesinleşmesi, özel yayın
    görevi ve ataması; plansız görevde `Paket.gorev`), metni düzelten (kontrol
    adımı, `parcaDuzelt`), dil denetimi (dil adımı, `parcaSonHal`), video
    kontrolü, sisteme yükleyen (media, inews), onaylayan (tek: "Yapıldı"nın
    onayı `isaretUygula`, özel yayında teslimi alan); metin ve dil parça
    parça başka kişilere düşebildiği için liste. Adım rolü `ADIM_ROLU`;
    muhabirin kendi adımları ve iletim girmez, sistemin işi (`SISTEM`) yazılmaz.
    Öneren ve muhabir (teslim saatiyle) kayıttan okunur (`paketKunyesi`).
  - Canlı: `CanliYayin.ekleyen` (`canliKaydet`, öneriden ve haftalıktan açılan),
    muhabir, yapıldı işaretleyen (`sonuc`; `canliKunyesi`).
  - Görünür: paket sayfasında biten paketin aşama listesinde (künye kartı kalktı), plan
    ekranında yapılmış canlının satırında katlanır (`CanliKunyesi`), Muhasebe
    dökümünde ve muhabir sekmesinde iş satırı açılınca (`IsKunyesi`;
    muhasebeci paket sayfasını açamıyor, kart satırın içinde). Ücret yok, yalnız
    ad ve saat; muhabir kendi paketininkini görür. Boş rol çizilmez.
  - Künyeden önce bitmiş paketi sistemin açılış işi bir kez hareket kaydından
    doldurur (`eylemler.ts → kunyeleriDoldur`, `hareketlerdenKunye`); izi
    silinmiş eski pakette yalnız bilinen satırlar. Test `testler/kunye.cjs`.

## Onaylı paketin kapanışı

- Onaylı paketin kapanışı (tasarım belgesi 3. aşama). "Newsdesk sistemde"
  anahtarı (`Durum.newsdeskDevrede`) kalktı (kullanıcı: Newsdesk aktif değil
  diye bütün düzeni dondurmaya gerek yok; paketin Newsdesk'ten geçip
  geçmeyeceği üretim balonunda seçiliyor): `yetki.ts → yalnizPlanlama` hep
  doğru, kayıttaki eski değer okunmuyor, Ayarlar'daki kutu yok. Aşağıdaki
  "Newsdesk sistemde değilken" kuralları her zaman geçerli:

### Toplantıda paket başına karar

- Toplantıda paket başına karar: plan ekranında ve paket sayfasında
  "Kabul et" (`paketDurum(…, "onaylandi")`, muhabire görev) ve "Reddet"
  (`eylemler.ts → paketReddet`: paket iptal, `Paket.reddedildi` izi, haber
  planda paketsiz, muhabire `paketReddedildi`); ikisi onaylı. Öneri plana
  eklendi kalır (gelişmesi planda); rozetinin yanında "PKG reddedildi"
  (`Tablolar.tsx → OneriDurumRozeti`; yoksa ret hiçbir yerde görünmüyordu). Plan
  onaylanınca kararsız paketler kabul sayılır (`planDurum`).
- Değerlendirmedeki (taslak/değerlendiriliyor) pakette Reddet görünürken
  İşlemler'deki "Paketi iptal et" gizli (`yetki.ts → paketReddedilebilir`,
  `paketIptalEdilebilir` içinde; iki "reddet" kafa karıştırıyordu). İptal
  kabulden sonrası için; Reddet düğmesi yetkisi olmayan iptal yetkilisi için
  iptal kalır.

### Onaylı paketin sonucu muhabirden

- Onaylı paketin sonucu muhabirden ("Senin sıran", paket sayfası;
  `bilesenler/PaketSonucu.tsx → PaketSonucDugmeleri`): "Yapıldı" ya da
  sebebiyle "Yapılmadı" (`paketIsaretle`, `Paket.isaret`, yetki
  `paketIsaretleyebilir`; Planlama'ya `paketIsaretlendi`). İşaret yetkili
  onaylayana dek "Onay bekliyor"; onay ya da geri çevirme
  `paketIsaretKarar` (yetki `paketIsaretOnaylayabilir`, hesap yetkisi
  `paketOnayi`). Bildirim onaylayabilenlere (`kime`), onay kuyruğu
  yetkilinin ana sayfasının başında (`PaketSonucu.tsx → OnayKuyrugu`,
  `Calisma.tsx`, düzenden bağımsız). Onaylanan
  yapıldı paketi kapatır (`tamamlandi`, `muhabirTeslimi` işaretin anı,
  önerinin e-posta takibi de), yapılmadı iptal eder (`Paket.yapilmadi`
  sebebiyle); geri çevrilen işaret silinir. Yetkilinin kendi işareti onay
  beklemez. Muhabire `paketIsaretOnaylandi` / `paketIsaretGeriCevrildi`.
- Kapanmış paket yeniden açık görünmez (kullanıcı: "yapılmadı" onaylanmış
  paketin sayfası yine "Yapıldı / Yapılmadı" soruyordu). Weekly kaleminin
  paketi kalemden türeyen kimlikle; kalem yeniden aktarılınca var olan paket
  ezilmez (`eylemler.ts → kalemPaketiAc`; gelişme de ikinci kez eklenmez).
  Açılış işi `kapanmisPaketleriOnar`: son hareketi işaretin onayı olan, onaylı
  ve işaretsiz paket onaya göre yeniden kapanır (yapılmadı → iptal, sebep boş;
  yapıldı → tamamlandı); sonrasında hareketi olana dokunulmaz. Gerçek kipte
  paket ve öneri de birleşerek yazılır (gercek-kip-hesaplar.md). Test
  `testler/paket-kapanis-onar.cjs`.

- Sonucu girilmemiş pakette hatırlatma (kullanıcı: muhabir sonucu sisteme girmiyor, Görevli
  birikiyor; `sonucHatirlatma.ts`, `eylemler.ts → sonucHatirlat`, sistem işi App.tsx): teslim
  gününden sonraki sabah (İstanbul 08:00'den sonra) muhabire zil (`sonucHatirlatildi`, kimlik
  `h-sh-<paket>`, pakete bir kez) ve telefon (`sonucGir`). Yalnız son iki günün paketleri (yeni
  sürümde birikmiş eskilere yağmasın; onlar "Sonucu girilmemiş" listesinde), izindekine ve
  kendi işaretleyemediği pakete gitmez. Kapı kaydı okuyamadığı için sistemi yazan tarayıcı yoklar.
  Listede muhabirin son girişi (`data-son-giris`, gün olarak) yalnız tam yöneticide (kullanım izi
  organizasyon.md). Test `testler/sonuc-hatirlatma.cjs`, `testler/sonuc-bekleyen.cjs`.

### Yapılmadının türü

- "Yapılmadı"nın türü (kullanıcı: ziyaret iptal olunca muhabire verilen paket
  muhabir raporunda yapılmayan sayılıyordu; `YapilmamaNedeni`): formda sebebin
  üstünde "Haber düştü" / "Muhabir yapamadı", seçilmeden gönderilmez
  (`PaketSonucu.tsx → NedenSecimi`, `Paket.isaret.neden`, onayla
  `yapilmadi.neden`'e). Muhabir raporu yalnız "muhabir yapamadı"yı (ve türsüz
  eskiyi) yapılmayan sayar (`muhabirRaporu.ts`). Paket sayfasında biten paketin
  altında satır (`YapilmadiSatiri`, `data-yapilmadi-satiri`): tür, sebep, kim
  dedi; onay yetkilisi türü sonradan değiştirir (`eylemler.ts →
  yapilmamaNedeni`). Plana dokunulmaz (kullanıcı: plan Newsdesk'in alanı).
  Rozet "Haber düştü". Test `testler/yapilmadi-neden.cjs`.
- "Ertelendi" (kullanıcı: olay ertesi güne kaldı, haber önerisiyle yeni güne aktarılabilsin):
  önerisi olan pakette türlerin üçüncüsü, seçilince yeni gün sorulur (`data-erteleme-gunu`,
  yarından önce olamaz; `Paket.isaret.ertelemeGunu`, kapanışta `yapilmadi.ertelemeGunu`).
  Onaylanınca paket kapanır (`iptal`) ve `eylemler.ts → ertelemeyiUygula`: öneri yeni günün
  önerisi (`hedefTarih`), plandaki tek kaydı bu paketse "plana eklendi"den çıkar; o günün Next
  Day planı açıksa öneri aynı dosyayla yeni paketle girer (`oneriPlanaEkle`; yetki onaylayanın:
  öneri değerlendirme ve planı düzenleme yoksa öneri bekler), açık değilse o günü bekler.
  Öneri eski planda gelişme ya da canlıyla da duruyorsa yeni plana girmez. Rozet "Ertelendi →
  gün" (uyarı rengi), türü sonradan değiştirilmez. Muhabir raporu yalnız "muhabir yapamadı"yı
  (ve türsüz eskiyi) yapılmayan sayar (`muhabirRaporu.ts`). Test `testler/erteleme.cjs`.

### Üretimdeki pakette yapılmadı, ertelendi

- Kullanıcı: üretimdeki pakette "yapılmadı, ertelendi" seçeneği yoktu (işaret yalnız onaylı pakette). İşlemler ›
  "Yapılmadı / Ertelendi" (`PaketIslemleri.tsx → YapilmadiPenceresi`, `eylemler.ts → uretimdekiPaketSonucu`, yetki
  `uretimdeYapilmadiDiyebilir`: iptal edebilen; ertelemek `uretimdeErteleyebilir`: ileri tarihe görev verebilen). Sebep
  isteğe bağlı, ayrıca onay beklemez.
- "Haber düştü" ve "Muhabir yapamadı" iptaldeki gibi kapatır (`surenPaketiKapat`), ama `yapilmadi` iziyle: Arşiv'de
  yapılmayan, raporda yalnız "muhabir yapamadı" sayılır.
- "Ertelendi" burada paketi kapatmaz (onaylı pakettekinden farkı): metin ve notlar durur, `sonTarih` yeni gün olur
  (planlı pakette de planın gününün önüne geçer), rozet "Ertelendi → gün" (`Paket.ertelendi`). Teslim günü sonradan değişirse
  rozet de. Muhabire bildirim. Test `testler/uretim-yapilmadi.cjs`.

### Sonuç saklanmaz

- Sonuç saklanmaz (`paketSonucu.ts`): onay bekleyen, yapılan, yapılmayan,
  reddedilen; rozet `PaketDurumRozeti`.

### Paketler sayfasının sekmeleri

- Paketler sayfasının sekmeleri (kullanıcı: ana sayfanın "Görevlendirilmiş" ve
  "Arşiv · paket" kutusu "Aktif" sekmesine düşüyordu, on sekme üç ayrı mantıktan
  karışıktı; `paketSekmeleri.ts`, `Listeler.tsx → Paketler`): üç sekme, çizimdeki
  akışın paket yarısı: Karar bekleyen (taslak, değerlendirmede, şartlı),
  Görevlendirilmiş (onaylı ve üretimde; görevi verilmemiş özel yayın paketi
  değil), Arşiv (tamamlanan ve iptal; içinde sonuç süzgeci `ARSIV_SONUCLARI`:
  yapıldı, yapılmadı, reddedildi, iptal; `data-paket-sonucu`, liste "Son 7 gün" ve
  "Daha eski", `arsivdeYeni`). `#/paketler/<sekme>` o sekmeyle açar (App.tsx;
  paket kimliği değil), varsayılan Görevlendirilmiş; başlıkta açık sekme
  ("Haber paketleri · Arşiv"). Sayılar arama ve tür süzgecinden geçmiş listeden.
  Muhabirde Haberlerim.

### Başka muhabire ver

- "Başka muhabire ver" (düğmesi sade paket sayfasında kalktı;
  `eylemler.ts → paketBaskaMuhabireVer`, hesap yetkisi `baskaMuhabire`):
  onaylı paket yeni muhabire teklif olarak gider (`Oneri.kaynakPaketId`,
  teklif akışı); eski paket iptal, `Paket.devredildi` iziyle eski muhabirin
  geçmişinde; iki muhabire bildirim.

### Plan devri

- Plan devri ("Planı Newsdesk olarak devral") yok (anahtar kalktı):
  düğme (`nextday/Plan.tsx`) ve eylem (`planDurum`, `yalnizPlanlama`)
  kapalı. Devredilen planın onaylı paketleri üretim akışına düşüyor, Newsdesk
  sistemde olmadığı için orada sahipsiz kalıyordu. Paket üretime yalnız
  üretim balonuyla girer (yolu paket paket seçiliyor).

### Özel yayın paketi kendi teslimiyle

- Özel yayın paketi kendi teslimiyle (`paketTamamla`). Hesapsız muhabir
  için Planlama paket ayrıntısından onun adına kapatır.

### Ekran bu pakete üç adım gösterir

- Ekran bu pakete üç adım gösterir (`akis.ts → sadeAkis`, `SADE_ASAMA_ADI`):
  plana eklendi, muhabirde, tamamlandı; "şimdi kimde" onaydan sonra
  muhabir (`gorunenSahip`; iş akışının sahibi `paketSahibi` değişmez).
  Beş aşama ve üretim adımları yalnız üretime girmiş pakette.

### Paket yalnız işaret ve onayla kapanır

- Paket yalnız işaret ve onayla kapanır (özel yayın dışında `paketTamamla`
  eylemi de reddeder). Haberi biten önerinin rozeti "Tamamlandı"
  (`OneriDurumRozeti`, paketinden).

### Onaylı paketin

- Onaylı paketin (Weekly'den gelen de) yalnız metni sonradan düzeltilir:
  Strap ve açıklama (`eylemler.ts → paketMetniDuzenle`,
  `paketMetniDuzenlenebilir`: plan düzenleyen, onaylı, özel yayın değil,
  planı devralınmamış; plan ekranında paketin kalemi, paket sayfasında
  kart). Durum, muhabir, akış ve onay değişmez; paket formu yalnız
  taslakta açık kalır. Stok paketinde (`stok`) üretim sürerken ve yayına kadar da açık (kullanıcı: yayına
  çıkacak başlık, açıklama, yer ve slug üretimde düzenlenemiyordu); haber paketi üretime geçince kilitli.
  Test `testler/stok-uretim-metni.cjs`.

### Paket iptal edilince

- Paket iptal edilince (`paketDurum`) bekleyen işaret silinir; onay yalnız
  onaylı pakete uygulanır, kuyruk ve "onay bekliyor" yalnız onaylı paketi
  gösterir (iptal paketi "tamamlandı"ya dönüyordu).

### Onaylanmış Yapıldı geri alınır

- Onaylanmış "Yapıldı" geri alınır (yanlışlıkla onaylanınca; `eylemler.ts →
  tamamlamaGeriAl`, yetki `tamamlamaGeriAlabilir`: yalnız onay yetkilisi
  `paketOnayi`, muhabir onaylanmış sonucu bozamaz): onaydan sonra çıkan
  bildirimde "Geri al", sonradan paket sayfasında "Tamamlamayı geri al"
  (`bilesenler/TamamlamaGeriAl.tsx`). Paket yeniden onaylı; muhabirin teslim
  zamanı yalnız o kapanışta yazıldıysa silinir. Hareketi
  `tamamlamaGeriAlindi`, muhabire bildirim. Özel yayın paketi kendi aşama
  listesinde geri alınır.

## Sonradan yapılmış paket

- Muhabir sözlü ya da yazışmayla "bu konuda şu tarihte paket yaptım" der; kaydı yalnız Planlama
  girer (kullanıcı: muhabirin sistemden beyanı işi sulandırır; muhabirin ekranında düğme yok,
  `yetki.ts → yapilmisPaketEkleyebilir`: muhabir ve kısıtlı kişi değil, `oneriDegerlendir`).
  Öneri ya da takip penceresinin ⋯ menüsünde "Yapılmış paket ekle", görevlendirmeden ayrı satır
  (`OneriGovde.tsx → YapilmisPaketFormu`): gün (bugün ya da geçmiş), haber türü, strap, not.
- Kayıt (`eylemler.ts → yapilmisPaketEkle`, `Paket.sonradan`): hemen tamamlanmış, plansız, haber
  kolu (stoğa düşmez), görev zamanı yok, `sonTarih` ve `muhabirTeslimi` verilen gün; hareket
  `yapilmisPaketEklendi`. Öneriyle bağ `oneriId`'de değil `sonradan.oneriId`'de: öneri "plana
  eklendi" olmaz, kayıttaki durumu değişmez; öneri penceresinde "Bu öneri için sonradan eklenen paket".
- Açık öneri (takip değil) bundan sonra "Yapıldı" okunur (kullanıcı: ekledikten sonra sayfası hâlâ "Plana ekle"
  diyordu; `oneriPlanlari.ts → oneriYapildi`, paketten hesaplanır, eski kayıtlar da): rozet ve yolun son adımı
  "Yapıldı", "Plana ekle" ve "Reddet" yok, karar bekleyenlerde, sayaçlarda, Stok tablosunda ve plan adaylarında
  sayılmaz, muhabirde "tamamlanan". Paketin tamamlanması geri alınırsa öneri yeniden karar bekler.
- Sayılır: muhasebe, Haberlerim, paket listeleri ("Sonradan eklendi" rozeti, `PaketDurumRozeti`).
  Sayılmaz: performans ve rapor ölçümleri (`performans.ts → olcumler`), Planlama panelinin "son 7
  gün tamamlanan" sayacı. Test `testler/yapilmis-paket.cjs`.

## Paketin muhabirini atama ve elle yazma

- Muhabir ata penceresi (`NewsdeskIslemleri.tsx → MuhabirAtaPenceresi`; paket sayfasının İşlemler
  menüsü ve Newsdesk): dış ve iç muhabirler listede, sonda "Elle yaz…" (kullanıcı: listede olmayan,
  paketi yapan başka bir arkadaş). Elle yazılan ad `Paket.muhabirAdi` (`eylemler.ts → paketMuhabirElle`):
  kişi kaydı yok, görev, bildirim, ödeme almaz; TBC kalkar, Next Day kartında, belgede, stok
  tablosunda ve Newsdesk'te adıyla. Listeden atama elle adı siler. Kayıt reddedilirse uyarı
  ("Muhabir atanamadı"). Test `testler/paket-muhabir-elle.cjs`.
