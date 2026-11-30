# Telefon düzeni ve mobil denetim

> CLAUDE.md'den bölündü (30 Kasım 2026). Bu alanda çalışmadan önce oku. Yerini yenisine bırakmış eski kararlar ayıklandı; kalan bölümler geçerli kuraldır.

## İçindekiler

- Telefon düzeni
- Mobil denetim
- Telefonda kayıt kutusunda
- iPhone'da sabit öğeler
- Telefonda sayfalar arası geri
- Tablolar telefonda karta dönüyor
- Dokunma hedefi en az 44 piksel. Telefonda yazı alanları 16…
- Telefonda üst çubuğun açılır panelleri
- Pencerenin gövdesi tek sütunlu ızgara, sütunu minmax(0, 1fr)

## Telefon düzeni

- Telefon düzeni (760 piksel ve altı) masaüstünün küçültülmüşü değil, ayrı
  bir düzen. Workspace ve üst çubuk değişikliklerinden önceki haliyle
  duruyor; o değişiklikler telefonda beğenilmedi:
  - sol menü kalkıyor, alta sekme çubuğu (`AltCubuk`) geliyor; Planlama'da
    (ve onun "gibi" çalışan birimde) Next Day yerine Görevler, Next Day
    Menü'de
  - üst çubukta yalnız logo, arama ve zil (çerçeveli, 44 piksel) ve
    avatar; altında prototip şeridi
  - ana sayfanın başında kısayollar renkli plan kutuları (`KisayolKutulari`,
    `.yalniz-telefon`; muhabirde yok, işleri alt çubukta)
  - "Menü" (`MobilMenu`) kişiyi, aynı renkli kutuları, bütün sayfaları ve
    dili bir panelde topluyor. Workspace telefonda yok (bağlantıyla açılan
    çalışır); kısayol düzenleme masaüstünde

## Mobil denetim

- Mobil denetim (kullanıcı: altı uzman ajanla kapsamlı denetim, yeni tasarım
  üzerinden; birleşik rapor `belgeler/mobil-denetim.md`, M-01…M-69, Konsept
  A "Sakin liste" onaylandı, yol haritası beş adım). 1. adım: yeni
  tasarımda `.dugme-yumusak` açıkça tanımlı (lacivert `.dugme` onu eziyor,
  "Sıradaki" düğmesi 1,72:1 okunmuyordu); menünün zemini (gradyan) yalnız
  961 pikselden genişte ve menü açıkken (telefonda 244 piksellik iki tonlu
  zemin kalıyordu); girdi kenarı `--cizgi-girdi` #868fa0 (3,26:1; `--cizgi`
  1,24:1); ⋯ menüsü (`IslemMenusu`) altta yer yoksa yukarı açılır, iki
  yönde de sığmazsa kısalıp kayar (öneri penceresinin ⋯'si Pixel 7'de
  ekranın altında kalıyordu, kararlar verilemiyordu); tam boy pencerede
  gövde alanı doldurur, alt satır dipte; telefonda bildirim alt çubuğun
  üstünde; gönderilen öneri formu geçmişte kalmaz (`yerineGit`); Posta'nın
  "← Sohbetler" düğmesi biçimli ve 44 piksel. Test `testler/mobil-1.cjs`
  (iPhone 13 ve Pixel 7, Türkçe ve Arapça).
  Akış önerileri (kullanıcı onayladı): ana sayfanın "Karar bekleyen" paneli
  plan ekranlarının listesi (`OneriListesi`, `ekleFormu`'suz: "Plana ekle"
  önerinin günlerine düşen planları sorar), kartta "Plana ekle" ve ret
  simgesi; pencerede verilen karar (plana ekle, reddet, düzeltmeye gönder)
  pencereyi de kapatır, vazgeçilen form kapatmaz (`OneriGovde.tsx →
  kararIzi`: önerinin durumu, plandaki yeri, planı ve paketi); telefonda
  klasik Next Day başlık kartında tek satırlık gelişme (`BaslikKarti.tsx →
  HizliGelisme`, "YER / metin", Enter ya da ➤; Yeni görünümün hızlı
  satırıyla aynı kural). Test `testler/mobil-akis.cjs`.
  2. adım, geri tuşunun tek kuralı: üstte açılan her şey geçmiş adımı,
  geri tuşu onu kapatır (`yol.ts → useGeriKapatir`, pencerenin
  `pencereAdimi`'si): Menü paneli (açıkken sayfa `inert`, odak panelde),
  telefonda zil, avatar ve prototip panelleri, arama, telefonda Posta'da
  açık sohbet ("← Sohbetler" de `history.back()`). Katmandaki bağlantı
  `katmanBaglantisi`/`penceredenGit` ile: önce katman kapanır, sonra
  gidilir, geçmişte boş adım kalmaz. Telefonda üst çubuk paneli açıkken
  saydam perde (`.ust-perde`, body'de: çubuk CSS kapsayıcısı, içindeki
  sabit öğe ekranı kaplamıyor): dışarı ilk dokunuş yalnız kapatır, alttaki
  bağlantıyı çalıştırıyordu. Posta yanıtı sohbete bağlı taslak
  (`sessionStorage`, `trt-planlama-posta-taslak:<konu>`), gönderince silinir.
  Test `testler/mobil-geri.cjs`.
  3. adım, ölçek ve dokunma: yeni tasarımın puntoları rem (tarayıcının yazı
  büyütmesi uyar; piksel puntolar büyümüyordu); telefonda roller bir basamak
  büyür (gövde 15, meta 13, satır başlığı 17; ölçek kimliğin aynı 12·13·15·
  17·20·28), Arapça içerik en az 16, Arapça arayüz yazısı en az 13; iç içe
  `small` küçülmez. Avatar nötr (`--yuzey-3`/`--sonuk`, harf en az 11;
  kişi başına ton durum renkleriyle karışıyordu). Dokunma kuralları
  `(pointer: coarse)` için de (yatay telefon ve tablet tablet düzeni
  alıyordu): düğme ve ikon düğmesi 44, onay kutusu ve radyo 24, geri
  bağlantısı 44; Organizasyon'da kişinin satırı bağlantının dokunma alanı.
  Test `testler/mobil-olcek.cjs`.
  4. adım, Konsept A sayfa yerleşimleri (ilk parti): Öneriler telefonda
  arama ve "Süzgeç · n" tek satır (`Oneriler.tsx → useTelefon`), masa,
  ülke, plan ve görünüm pencerede, etkin süzgeç kaldırılabilen çip, sekmeler
  yapışkan (ilk öneri 565 pikselden ~400'e); telefonda sayfa başlığının ikon
  karosu yok; birincil "Plana ekle" lacivert (yeşil yalnız durum); yeni
  tasarımda kapalı katlanır kart 48 piksel; Planlama ana sayfasında boş kutu
  (Görevlerim ve Posta da) adı ve kesik çizgi (aşağıda, delik bırakmadan), vurgu yalnız
  sayıda, başlık iki satıra kırılır; masa sayfasının bölüm adresinde
  (`#/programlar/oneriler`…) telefonda kutucuklar yok (alt çubuğu
  tekrarlıyordu); muhabirin öneri formunda içerik alanları önde (CSS
  `order`), telefonda Gönder yapışık, pasifken eksik alanlar yazılı, basınca
  ilk eksiğe gider; Dış muhabirler telefonda iki satırlık satır (263 → 85
  piksel; performans sayıları profilde), WhatsApp ikincil; Next Day başlık
  kartında sıfır sayaç çizilmez (sayacın adı ipucunda), telefonda sırala ve
  çıkar ⋯ menüsünde (`.telefon-satiri`); Weekly listesinin anlatım kartları
  kalktı (ekranda kullanım anlatımı yok). Test `testler/mobil-sayfa.cjs`.
  İkinci parti: Next Day'in gelişme ve PKG formu telefonda asıl alanla başlar
  (gelişmede metin ve yer, PKG'de Strap ve muhabir), öbürleri "Diğer
  ayrıntılar"da katlı (`Formlar.tsx → FormAyrintilari`; doldurulmuş isteğe bağlı
  alan varsa açık, masaüstünde katlanmaz), form açılınca ekrana kayar
  (`useFormaKay`, pencerede değil), `.form-kutu`'nun İptal/Kaydet satırı
  telefonda yapışık (sayfada alt çubuğun üstünde, pencerede dipte). Ekip
  telefonda salt okunur çip (ad, vardiya); düzenleyende dokununca pencere
  (`Bolumler.tsx → EkipUyesiPenceresi`: plandaki ad, vardiya, görev, çıkar;
  her değişiklik hemen kaydedilir). Yeni tasarımda plan adı (`.rozet-plan`)
  çerçevesiz meta metni (kimlik: planlar renkli kutu taşımaz). Muhabirin
  Önerilerim'i tek kart, grup başlıklı (`.muhabir-gruplari`, `.grup-basligi`):
  "Senin sıran" ilk grup, sayısı lacivert dolu; boş grup çizilmez, hepsi boşsa
  tek "öneri yok". Kartın ızgara sütunu `minmax(0, 1fr)`: içeriğe göre açılınca
  uzun Arapça başlık satırları telefonda kartın dışına taşıyordu, başlık görünmüyordu
  (kullanıcı; `testler/muhabir-tasma.cjs`). Test `testler/mobil-form.cjs`.
  Üçüncü parti: telefonda yazı alanı odaktayken (klavye açık) alt çubuk gizli;
  `--alt-cubuk` sıfırlanmaz (düğmeye dokununca önce odak gidip çubuk geri
  geliyor, yapışık Gönder kayıp dokunuş boşa düşüyordu); tarih seçici
  altta da üstte de sığmazsa ekranın içine sabitlenir; öneri kartının yol
  şeridi dokunmatikte (`pointer: coarse`) aynı özetin meta metni
  (`.oy-metin`; ipucu orada görünmüyor); takibe satır ekleyen düğme "Ekle"
  (açan "Gelişme ekle"yle aynı addı); muhabirin takibi açıkken alt çubukta
  Takiplerim vurgulu; `Pencere` açıldıktan sonraki 350 ms gövdesi dokunuş
  almaz (`data-yeni-acildi`; kutuya çift dokunuş panelin ilk önerisini
  açıyordu); Raporlar'da soluk satır opaklıkla değil renkle; az hareket
  tercihinde geçiş ve kaydırma yumuşatması yok. Kısayolun "Special Coverage"
  adı bilinçli (Next Day, Weekly gibi kurumun terimi). Test
  `testler/mobil-ince.cjs`.
  Dördüncü parti, 320 piksel (yazısı büyütülmüş telefon): Öneriler'in arama +
  Süzgeç satırında arama daralır (`.suzgec-telefon .arama-kutu`); `.form` ve
  proje planının adım listesi `minmax(0, 1fr)` sütunlu, telefonda formun alt
  düğmeleri ve adım düğmesi satıra kırılır; paket geçmişinin rozeti kırılır;
  kart başının araçları sığmayınca alta iner (Programlar'ın hafta gezgini);
  proje planının üst satırında logo daralır. Programlar'da Arapça gün adı tek
  harf (`dil.ts → darGunAdi`, tam adı ipucunda `uzunGunAdi`; tarih seçici de
  onu kullanıyor; kısa ad Arapçada tam addı, yedili ızgarada kesiliyordu,
  M-66); yayın planının kağıdı telefonda iç içe kaymaz (M-65). Test
  `testler/mobil-dar.cjs` (isMobile'sız: Chrome sayfayı sığdırıp taşmayı
  gizliyor).
  Planlama ana sayfasının kutuları aralarında delik bırakmadan dolar
  (kullanıcı: boş kutu tek satıra iniyor, yanında ve geniş kutudan önce boşluk
  kalıyordu, "düzensiz"; satır listesi denendi, istenmedi: kutular kalsın):
  boş kutu da öbürleriyle aynı yükseklikte, soluk ve kesik çizgili; tek kalan
  yeri sonraki tek kutu doldurur (`grid-auto-flow: dense`).
  Telefonda boşluk ve hiza (kullanıcı: kutu içinde kutuyla içerik ortada dar şeride
  sıkışıyordu; Gönder yazı kutusundan aşağıda başlıyordu): sayfanın, kartın ve
  pencerenin yan boşluğu 12 (`:root body` ile, yeni tasarımın kuralını ezsin);
  arama kutularının yer tutucusu her yerde yalnız "Ara" (açıklayıcı adı
  `aria-label`'da); Öneriler'in süzgeci yalnız simge, adı "Filtre" ipucunda;
  sekme "Planda", durum rozeti "Değerlendirme" ("Değerlendiriliyor" kartın yarısını kaplıyordu). Tam boy pencerenin gövdesi `align-content: start` (kapalı
  katlanır bölümün başlığı kutunun üstüne yapışıyordu). Yazı kutusu ile yanındaki
  düğme üstten hizalı (`.mesaj-yaz`, `.asistan-yaz`; anma kutusunun textarea'sı
  blok). Öneri kartında kişi satırı ve yol satırı sönük ve küçük; Arapça başlık
  sağa yaslı (düğmenin varsayılanı ortalıyordu). Öneri penceresinde başlık sağda,
  kapatma solda (`Pencere icerikBasligi`); Özet'in "Düzenle"si başlığın köşesinde
  kalem (`.ozet-kalem`); Özet'in altındaki "Gelişme ekle" yalnız muhabirin kendi
  takibinde. Plana girmiş önerinin kartında yeşil "Plana eklendi · … · başlık"
  satırı yerine meta satırında sönük çip: planın simgesi (Next Day `CalendarDays`,
  Weekly `CalendarRange`), adı ve günü; tam cümle ipucunda, başlık pencerede
  (tasarım ajanının kararı: yeşil yalnız durum rozetinde).

## Telefonda kayıt kutusunda

- Telefonda kayıt kutusunda (gelişme, paket, canlı…; `.kayit > .kayit-bas`)
  işlem simgeleri metnin üstünde yatay satır, metin bütün genişlikte; başlık
  kartının iç kutularında kenar boşluğu dar (kullanıcı: simgeler yan sütunda
  metni dar şeride sıkıştırıyordu).

## iPhone'da sabit öğeler

- iPhone'da sabit öğeler (alt çubuk, asistan düğmesi) kaydırma ya da bir katmanın
  kapanmasıyla sayfa kısalınca ekranın ortasında çizili kalıyordu (kullanıcı; Safari'nin
  görünüm alanı eşitlenmiyor): `iosSabit.ts` (yalnız iOS) sayfa kısalınca ve kaydırma
  durunca, alt çubuk görünüm alanının dibinde değilse bir piksel gidip dönüp yeniden
  çizdirir. Yakınlaştırılmış sayfada dokunmaz. Chromium'da sınanamıyor, gerçek cihazda bakılır.

## Telefonda sayfalar arası geri

- Telefonda sayfalar arası geri (kullanıcı: mobil uygulamada geri düğmesi ya da hareketi
  yoktu; sonra: üstte geri düğmesi olmasın, ekran kaydırılınca geri gitsin;
  `bilesenler/GeriKaydirma.tsx`): ekranın sol ya da sağ kenarından içeri doğru yatay, en az
  72 piksel kaydırma bir önceki sayfaya döner; parmakla gelen ok işareti eşiği geçince
  dolar; kenardan başlamayan ve dikey kaydırma karışmaz, yazı alanında çalışmaz. Android'de
  her yerde (sistemin kenar hareketi açıksa dokunuşu sistem alır), iPhone'da yalnız ana
  ekran uygulamasında (Safari'nin sekmesinde kendi hareketi var, iki kez geri giderdi).
  Açık pencere geçmiş adımı olduğu için önce o kapanır. Test `testler/mobil-geri-dugme.cjs`
  (`window.__geriKaydirmaDene`).

## Tablolar telefonda karta dönüyor

- Tablolar telefonda karta dönüyor: `tablo kartli` sınıfı, her hücrede
  `data-etiket`, başlık hücresinde `birincil`. Yeni tablo da böyle yazılır.
  Tek istisna yetki matrisi; o bir ızgara, yatay kayıyor.

## Dokunma hedefi en az 44 piksel. Telefonda yazı alanları 16…

- Dokunma hedefi en az 44 piksel. Telefonda yazı alanları 16 piksel; daha
  küçüğünde iPhone sayfayı yakınlaştırıyor, sayfa genişleyip yana kayıyor.
  Kural bilerek ağır seçicili (`html body :is(...)`): özgül kurallar (ekip
  çipindeki görev seçici, süzgeç) onu eziyordu.

## Telefonda üst çubuğun açılır panelleri

- Telefonda üst çubuğun açılır panelleri (bildirimler, kullanıcı menüsü)
  düğmeye değil çubuğa göre, iki yanda 16 piksel boşlukla açılır: zilin
  sağında avatar olduğu için panel ekranın solundan taşıyordu.

## Pencerenin gövdesi tek sütunlu ızgara, sütunu minmax(0, 1fr)

- Pencerenin gövdesi tek sütunlu ızgara, sütunu `minmax(0, 1fr)`: içerik
  pencereyi genişletemez (liste görünümündeki tek satırlık gelişme telefonda
  pencereyi açıp başlığı ekran dışına itiyordu). Öneri liste satırında alt
  satır kırılır, karar düğmeleri dar yerde yazının altına iner. Telefon
  denetimi kart ve liste görünümünün ikisinde de yapılır (`oneriGorunumu`).
