# Tanıtım, eğitim, indirme

> CLAUDE.md'den bölündü (30 Kasım 2026). Bu alanda çalışmadan önce oku. Yerini yenisine bırakmış eski kararlar ayıklandı; kalan bölümler geçerli kuraldır.

## Eğitim sahnesi

- Eğitim sahnesi (kullanıcı: eğitim ve sunumda aşamaları rol rol, eş zamanlı
  göstermek; tek başına anlatırken adım adım; `ekranlar/Egitim.tsx`,
  `#/egitim`, yalnız demoda, oturumsuz da açılır; avatar menüsünde "Eğitim
  sahnesi"). Ekran bölmelere ayrılır, her bölme uygulamanın kendisi
  (`?bolme=1&kim=<kişi>`: `oturum.ts → BOLME_KISISI`, bölmenin kişisi
  tarayıcının oturumuna yazılmaz, öbür bölmeleri değiştirmez); kayıt ortak,
  muhabirin gönderdiği öneri Planlama'nın bölmesine hemen düşer. Düzen "Roller
  yan yana" (senaryonun kişileri, en çok dört: muhabir, Planlama ve yolun
  masaları, `senaryoKisileri`) ya da "Tek ekran" (tek bölme, kişisi sıradaki
  adımınki). "Örnek veriyle baştan başlat" demo kaydını örnek veriyle kurar
  (onaylı), senaryonun başlangıcını tarayıcının sekmesine yazar
  (`sessionStorage`, `trt-planlama-egitim`). Senaryo "Öneriden yayına"
  (`egitim.ts`, saf): kayda bakar, yazmaz; sıradaki adım her an kayıttan çıkar
  (öneri gönderildi mi, plana PKG'yle girdi mi, kabul, üretim başladı mı,
  sonra paketin yolu: `asamaListesi`), adım yapılınca kendiliğinden geçilir.
  Üretimden sonraki adımlar paketin yolundan, kişi masadan (`masaKisisi`:
  örnek veride o birimin kişisi); metin durağında parçaların hâlinden
  (muhabir, editör, dil, iade, video), gfx bekleniyorsa grafik. Adımın
  bölmesi mavi çerçeveli, sayfası mesajla açılır (`trt-bolme-git`), basılacak
  düğme bölmenin içinde yanıp sönen halkayla (`egitimVurgu.ts`, `.egitim-vurgu`;
  bölme yer değiştirdikçe ve pencere açıldıkça yeniden aranır). Üretim adımı
  balonda "Günlük haber · Newsdesk" şablonunu gösterir (daha çok rol). Anlatım
  metni burada yazılı (`dil.ts → eg*`): tanıtım sayfası gibi işi anlatan sayfa.
  Test `testler/egitim.cjs`. Sonraki adım çok bilgisayarlı eğitim odası
  (kayıt Firebase'de ayrı alanda).

## Tanıtım sayfası

- Tanıtım sayfası (`ekranlar/Tanitim.tsx`): adres çıplak açılınca (hash
  yok) demoda tanıtım gelir; `#/tanitim` her kipte açar. Üstte Demo
  (demo kişi seçimi) ve Giriş (`#/gercek-giris`). Gerçek kipte kalmış
  kişi çıplak adreste doğrudan sisteme girer. Sayfa içi bağlantı `#…`
  olamaz (hash yönlendirmesi), bölümlere düğmeyle kayılır. Logoya üç tık
  kalktı. İçerik bugünkü akışla (kullanıcı: eskimişti, beş sabit aşamayı ve
  Newsdesk devrini anlatıyordu): beş adım öneri, plan ve toplantı, görev,
  üretim yolu, yayın ve künye (`ADIMLAR`); on iki özellik kartı (Posta,
  Masalar, Stok ve programlar, Takvim ve gündem, Muhasebe ve künye da);
  dört ilke ("Telefonda da tam"). Sayfa girişsiz okunduğu için metin genel:
  kurumun altyapısının adı (posta sunucusu, yayın sistemi), adres ve kişi
  geçmez; birimler varsayılan yapıdan. Test `testler/tanitim.cjs`.

## Proje planı

- Proje planı (`ekranlar/ProjePlani.tsx`, `#/plan`) kurumun iç tartışma
  notları (açık sorular, altyapı, yol haritası): yalnız gerçek kipte giriş
  yapmış kişiye (`yetki.ts → sayfaGorebilir`, `App.tsx`'te giriş denetiminin
  arkasında; kullanıcı: tanıtımda mahrem olabilecek bilgi). Demo şifresiz ve
  herkese açık, orada menüde, avatar menüsünde ve telefon panelinde yok,
  adres "erişimin yok" açar; tanıtımın altındaki ve demo girişindeki
  bağlantı kalktı.

## İndirme sayfası

- İndirme sayfası (kullanıcı: plannersflow.net/download, Android indir, iPhone'a yol göster;
  `public/download/index.html`, uygulamanın dışında statik sayfa, girişsiz, kurumun iç bilgisi yok):
  Kart başında Android ve Apple simgesi, her adımın sonunda işin simgesi (`<symbol>` kümesi).
  Android kartında APK düğmesi (`../indir/plannersflow.apk`) ve kurulum adımları (bilinmeyen kaynak
  izni, Play Protect), iPhone kartında "App Store uygulaması hazırlanıyor" şeridi (kullanıcı: şimdilik ana ekrana ekleyin, profesyonel dille) ve Safari › Paylaş › Ana Ekrana Ekle; cihazın kartı başta ve
  "Bu cihaz" işaretli, iPhone'da başka tarayıcıdaysa Safari uyarısı. Üç dil (metinler sayfanın
  kendi tablosunda, `dil.ts`'te değil: uygulama yüklenmiyor), tarayıcının dilinden, seçim
  `plannersflow-indir-dil`. `firebase.json`'da yönlendirme yok (Firebase eşleşmede sondaki "/"ı yok sayıyor; `/download` → `/download/` kuralı kendine dönüp ERR_TOO_MANY_REDIRECTS verdi, klasör sayfasına "/"ı Firebase kendisi ekliyor); sayfa ve APK
  önbelleksiz. Test `testler/indir.cjs`.

## Uygulama olarak yükleme

- Uygulama olarak yükleme (kullanıcı: Android'de ana ekrana eklenen site adres
  çubuğuyla açılıyordu): `public/manifest.webmanifest` (`display: standalone`,
  göreli `start_url`/`scope`), simgeler `public/uygulama-192.png`, `-512.png`.
  Manifest yokken Chrome uygulama değil kısayol kuruyordu. Android uygulaması
  (kullanıcı: APK olarak, herkese açık indirme): `android/`, Trusted Web Activity
  (`androidbrowserhelper`, paket `net.plannersflow.app`), indirme
  `public/indir/plannersflow.apk` (plannersflow.net/indir/… ve repoda `docs/indir/`).
  Adres çubuğu çıkmasın diye site imzanın parmak izini yayınlar
  (`public/.well-known/assetlinks.json`; `firebase.json` noktalı klasörleri artık
  dışlamıyor). İmza anahtarı repoda değil (repo herkese açık), yöneticide; derleme
  `android/README.md`. Site güncellenince uygulama da güncel; APK yalnız kabuğu.
