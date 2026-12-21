# Genel arayüz kuralları

> CLAUDE.md'den bölündü (30 Kasım 2026). Bu alanda çalışmadan önce oku. Yerini yenisine bırakmış eski kararlar ayıklandı; kalan bölümler geçerli kuraldır.

## Dil

- Dil: arayüz üç dilli (Türkçe, Arapça, İngilizce). Bütün metinler
  `src/dil.ts` içinde tek tabloda ve üç dil zorunlu; eksik çeviri derlemeyi
  kırar. Ekranlara çıplak metin yazılmaz.
  Arapça arayüz iki dil denetmeni ve bir uluslararası medya ajanıyla gözden
  geçirildi (kullanıcı: önce muhabir kısmı; ~300 düzeltme). Terim kararları
  `belgeler/arapca-sozluk.md`: öneri مقترح, paket تقرير, masa قسم (مكتب büro
  demek), birim وحدة, özel yayın التغطية الخاصة, yayınlandı بُث (نُشر değil),
  gündem الأجندة, haber merkezi (bütün kurum) غرفة الأخبار (kullanıcı; denetim
  مركز الأخبار önermişti), Newsdesk birimi adıyla Latin "Newsdesk" (kullanıcı),
  uygulama içi yazışma المحادثة (المراسلة kadın muhabir). Kurumun alan adları
  (فكرة المعالجة، المعالجة البصرية…) ve Latin terimler (Next Day, PKG…)
  bilinçli olarak korundu. Yeni Arapça metin bu sözlüğe uyar.

## İçerik her zaman Arapça ve her arayüz dilinde sağdan sola.…

- İçerik her zaman Arapça ve her arayüz dilinde sağdan sola. İçerik: başlık,
  gelişme, paket, canlı yayın, plan kalemi, script; düz `string`.
  - Ekranda `<Icerik>` (satır içi, `bdi`) ya da `<Icerik blok>` (kendi
    satırı, hücresi, paragrafı; sağa yaslı) ile gösterilir. Tablo sütunu
    `icerik-sutun`. Ekranlar `dir`/`lang` elle yazmaz.
  - Form alanı `{...icerikAlani}` alır, yer tutucu örneği Arapça.
  - Demoda içerik arayüzün dilinde (kullanıcı: demo hangi dilde açılırsa
    içerik de o dilde; `ornekDili.ts`): `Icerik` ve `icerikAlani` yönü ve
    dili ondan alır, Arapça değilse `dir="auto"` (yazılana göre) ve o dilin
    `lang`'ı; `icerikAlani` getter'lı, her açılışta okunur. Gerçek kipte
    hep Arapça, sağdan sola. Belge ve çıktı ekranlarının sabit `dir="rtl"`'i
    (kurumun Arapça biçimi) değişmez. Otomatik testte (`navigator.webdriver`)
    içerik Arapça; `trt-planlama-ornek-dil` bir dili ya da "arayuz"u zorlar.
  - Demoda belgeler ve çıktılar da arayüzün dilinde (kullanıcı: "komple";
    `ornekDili.ts → ciktiDili`, `ciktiYonu`, `ciktiYani`): aşağıda "her dilde
    Arapça" denen kurumun biçimi (bölüm adları, ekip görev adları, plan
    satırındaki şehir ve kişi adı, tarih ve ay adları, Word/baskı/posta HTML'inin
    yönü, posta kalıpları) gerçek kipte Arapça, demoda çıktının dilinde.
    `metin(k, "ar")` yerine `metin(k, ciktiDili())`; koda gömülü Arapça etiket
    `cikti.ts → ct("…")` ile (sözlük `ciktiSozlugu.ts`), ad listesi ayıracı
    `virgul()`, ay adları `aylar()`, varsayılan posta kalıbı `kalipDilde`.
    dil.ts'te her dilde Arapça bırakılmış terimler (`ofStrap`, `oyMawadd`…)
    demoda `metin` kancasıyla (`arapcaTerimCevirici`) çevrilir. Kökte
    `data-icerik`: kurumun biçimine göre sabit sağdan sola sınıflar (bölüm ve
    başlık kartı başlığı, Stok tablosu, Weekly şeridi) Arapça değilken soldan
    sağa (tasarim.css). Örnek veri hep Arapça kurulur (`arapcaKur`), sonra
    içerik diline çevrilir. Tanıma ve eşleştirme için yazılmış Arapça (posta
    ayıklama, çağrı konusu eşleştirmesi, içe aktarma başlıkları, harf
    sadeleştirme, imla listesi) ve gündemin kaynak dilleri değişmez. Test
    `testler/demo-dili.cjs` (çıktılarda Arapça harf yok, soldan sağa).
  - Dil denetimi yok: Latin harfli özel isim (NATO, OPEC+) serbest.
  - Next Day çalışma ekibindeki görev adları (منتج تنفيذي…) her arayüz
    dilinde çıktıdaki Arapçasıyla, form seçiminde de.
  - Planın "ŞEHİR / BAŞLIK / MUHABİR" satırı çıktıdaki gibi baştan sona
    Arapça (`satir`, `sehirAr`, `kisiAr`, `etiketler.ts`).
  - Kişi adı arayüzde arayüzün dilinde (`useDil().ad`, `dil.ts →
    kisiAdiDilde`; kullanıcı: önce her dilde Arapçaydı): Türkçede Türkçe,
    İngilizcede İngilizce (yoksa Türkçe) yazım, Arapçada Arapça; o dilde
    yazımı yoksa Arapçası. Plan metninde (çıktı, belge, "YER / ad" satırları)
    ve posta şablonlarında her zaman Arapça (`etiketler.ts → kisiAr`). Profilde
    ve kişi kartında adın altında öbür yazımı (`oburAd`). Avatarın baş harfi
    Latin yazımdan. Kişi formlarında (davet, hesapsız, kayıt, düzenle) Arapça ad
    önde ve zorunlu. Notlar ve gerekçeler yazıldığı dilde (`dir="auto"`).

## Marka Plannersflow

- Marka Plannersflow (`bilesenler/Logo.tsx`; dosyalar `src/varliklar/
  logo-plannersflow*.png`). Her dilde aynı, aynalanmaz. Yatay düzen (işaret
  solda, yazı sağda): menünün ve üst çubuğun alçak satırında alt alta
  düzenin yazısı okunmaz. Koyu zeminde (sol menü, giriş, proje planı)
  `<Logo koyu />` ("Planners" beyaz), açık zeminde düz `<Logo />`. Boyu
  yerine göre `--logo-*` token'larından. Favicon işaretin kendisi
  (`varliklar/simge.png`, `simge-180.png`). Kurumun eski logosu arayüzden kalktı (TRT عربي logosu yalnız çıktının baskı tasarımlarında);
  paket ve klip kodlarındaki `TRT-AR`, `TRTA_` kurum kodu, marka değil.

## Yeni sürüm kendiliğinden

- Yeni sürüm kendiliğinden (kullanıcı: güncellemeler yapılıyor ama kullanıcılar
  sayfayı yenilemiyor; `src/surum.ts`): derleme kimliği uygulamada (`__SURUM__`,
  `vite.config.ts → surumDosyasi`) ve `docs/surum.json`'da (Firebase'de önbelleksiz).
  Açık sayfa dosyayı beş dakikada bir, sekmeye dönünce ve ağ gelince okur; farklıysa
  yarım iş yokken (açık pencere, odaktaki yazı alanı, son üç dakikada yazılan metin
  değil) sekme arka plandayken ya da beş dakika dokunulmayınca kendini yeniler; yarım
  işte üst çubukta "Yeni sürüm" (`data-yeni-surum`, telefonda yalnız simge), basınca
  yenilenir. Firestore okuması değil, kota yemez; bölmede ve geliştirmede çalışmaz.
  Test `testler/surum.cjs`.
- Eski sürümün parçası (kullanıcı: arada "Sayfa açılamadı · Failed to fetch dynamically imported
  module"): sayfa açıkken yayınlanan sürüm eski parçaları kaldırıyor, eski sürüm sayfa değiştirirken
  olmayan dosyayı istiyor. Parça yüklenemezse (`vite:preloadError` ya da hata sınırına düşen parça
  hatası, `surum.ts → parcaHatasiMi`) sayfa bir kez kendiliğinden yenilenir; o an sayfa değiştiği
  için yarım iş yok. Döngü olmasın diye dakikada bir kez (`sessionStorage`), ikincisinde hata sınırı.
  Test `testler/parca-hatasi.cjs`.

## Son güncellemeler

- Son güncellemeler (kullanıcı: güncelleme gelince her sabah tek satırlık, 6-7 kelimelik
  maddeler; yalnız önemli ve orta önemli işler, minör yok): liste elle, `src/guncellemeler.ts`
  (`GUNCELLEMELER`, yeni satır en üste, tarih gönderildiği gün, `kime` herkes/planlama/muhabir).
  `kime` "herkes" yalnız muhabirin de gördüğü yerdeki işte (muhabir ekranı, Videolar, kendi paketi ve
  görevi, genel uygulama); muhabirin görmediği sayfanın işi "planlama" (kullanıcı: muhabirle ilgisiz
  güncelleme muhabire gitmesin).
  Günün ilk açılışında kişinin görmediği önceki günlerin satırları (o gün yapılan ertesi sabah;
  hiç görmemişe yalnız son gün; en çok yedi) köşede kart olarak (`bilesenler/SonGuncellemeler.tsx`,
  sayfa akışına girmez, telefonda alt çubuğun üstünde); kapatınca o gün çıkmaz (tarayıcıda
  `trt-planlama-guncelleme-gorulen`). Otomatik test tarayıcısında (`navigator.webdriver`) çizilmez,
  kendi testi `trt-planlama-guncelleme-testi` ile açar. Test `testler/son-guncellemeler.cjs`.

## Açılış hızı

- Açılış hızı (kullanıcı: sayfa geç yükleniyor): ekranlar ilk açıldıklarında iner (`App.tsx` başında `lazy`;
  kabuk, ana sayfa ve muhabirin ekranı hemen). İçerik `Suspense` içinde, inerken yeri `.ekran-iniyor`
  (yazı yok). Asistan (`Kabuk.tsx`), paket kartı penceresi ve masa sayfası (`ana/Birimler.tsx`) sonradan
  iner; masa adları `program/masaAdlari.tsx`, otomatik çağrı hata metni `otoCagriHata.ts` ayrı dosyada ki
  açılış onlar için ağır ekranları çekmesin. Google yazı tipleri sayfayı bekletmez (`index.html`, preload +
  onload; `display=swap`). Yeni ekran App'e tembel (`lazy`) eklenir; açılıştaki dosyadan (kabuk, ana sayfa)
  ağır ekran doğrudan içe aktarılmaz. `assets/` bir yıl önbellekte, Firebase br ile sıkıştırıyor.
  Demonun ayrı parçası `ornekParcasi.ts` (örnek veri `ornek.ts`, örnek ajanda `ornekAjanda.ts`, örnek
  içeriğin sözlüğü ve çevirmeni `ornekCeviri.ts`/`ornekSozluk.ts`): demoda `main.tsx` çizimden önce yükleyip
  `veri.ts → ornekVeriyiTak`'a verir, gerçek kip hiç indirmez. Bu dosyalar başka yerden içe aktarılmaz (ana
  pakete geri çekilir); eski demo kaydının ajandası `veri.ts → demoAjandasi`.
  Açılışta yüklenen dosyalar (App, ana sayfa, kabuk, Newsdesk ve muhabir ekranı, ortak bileşenler) ağır
  ekrandan küçük parça istiyorsa o parça ayrı küçük dosyada (`OneriRaporuKarti.tsx`, `program/masaAdlari.tsx →
  ALAN_ADI`, `OzelCikti.tsx → ozelWordAdi`, `bilesenler/Yetkisiz.tsx`, `ekranlar/sablonBasligi.ts`) ya da
  pencere tembel iner (`bilesenler/IsPostasi.tsx`, hesap onayının pozisyon penceresi, Birimler'in özel yayın
  talepleri, öneri penceresinin haftalığa ekleme formu, takvimin faaliyet ayrıntısı, görev postasının şablon
  formu; Kişiler, Ayarlar ve öneri ekranları App'te, yönetici paneli AnaSayfa'da `lazy`). Zincir denetimi:
  main.tsx'ten yalnız doğrudan içe aktarmalar izlenince NextDayBelge, HaftalikBelge, ÖzelYayın, Stok, program
  masası, Aylık, Posta, Kullanıcılar, Organizasyon, Personel, Ayarlar, geri bildirim şablonları ve öneri
  raporu açılışta olmamalı. Tembel inen ekranı bekleyen test sabit süre yerine öğesini bekler.

## Hata sınırı

- Hata sınırı (`bilesenler/HataSiniri.tsx`, `main.tsx`): çizimde fırlatılan
  hata sayfayı beyaz bırakmaz, hatanın metni, "Yeniden yükle", "Ana sayfaya
  dön" ve "Hatayı kopyala" çıkar (normal pencerede beyaz, gizli pencerede
  açık kalan sayfa: tarayıcıda kalan kayıt bozuk bir yola giriyordu). Açılışta
  sistemin işleri (`App.tsx → yokla`) tek tek korumada; biri hata verirse
  atlanır, konsola yazılır.

## Tarih ve saat alanları

- Tarih ve saat alanları (`bilesenler/TarihSaat.tsx`; kullanıcı: muhabirin
  öneri formundaki takvim hep Türkçe, plandaki saatler AM/PM): tarayıcının
  kendi `date`/`time`/`datetime-local` kutusu sayfanın dilini değil
  bilgisayarın dil ve bölge ayarını izliyor, ekranlarda kullanılmaz.
  `TarihGirdisi` arayüzün dilinde gün yazan düğme ve üst katmanda açılan ay
  takvimi (hafta Cumartesi başlar; ay ve gün adları `dil.ts`'in biçimiyle,
  Arapçada tek harflik gün adı; `min`/`max` dışı gün pasif; "Bugün",
  zorunlu değilse "Temizle"); yerleşik alan görünmez biçimde yerinde kalır,
  değer, `data-*` ve aria onda (testler ona yazar). `SaatGirdisi` her dilde
  24 saatlik yazı alanı ("SS:DD"; "1430", "9", Arapça rakam `saatCoz`'la
  tamamlanır, geçersizi eski değere döner; yazarken yalnız tam saat
  kaydedilir). `TarihSaatGirdisi` ikisi yan yana. Değer biçimi ve
  `onChange(e.target.value)` yerleşik alanla aynı. Yeni tarih ya da saat
  alanı da bunlarla yazılır. Test `testler/tarih-saat.cjs`.

## Ayarlar sayfası başlık satırlarından oluşur

- Ayarlar sayfası başlık satırlarından oluşur (kullanıcı: kartlar bütün
  sayfayı kaplamasın): her `Kart` katlanır satır, basınca açılır
  (`Parcalar.tsx → KatlanirKartlar` bağlamı; sayfa açar, içteki kartlar
  katlanmaz).
