# Tasarım ve kimlik

> CLAUDE.md'den bölündü (30 Kasım 2026). Bu alanda çalışmadan önce oku. Yerini yenisine bırakmış eski kararlar ayıklandı; kalan bölümler geçerli kuraldır.

## İçindekiler

- Kimlik belgeler/kimlik.md
- Yeni tasarım
-   Tasarım dili
-   Planlama'nın yeni mimarisi bu anahtarın arkasında
- Etkileşim ilkeleri
- Tasarım dili src/tasarim.css
- Ekranlarda kullanımı anlatan metin yok

## Kimlik belgeler/kimlik.md

- Kimlik `belgeler/kimlik.md`: konum (Newsroom Operations Platform), üç soru
  (şu an ne oluyor, kimde bekliyor, sıradaki ne), ilkeler, renk/yazı sistemi,
  ses ve yapılmayacaklar. Tasarım kararları ona dayanır; çelişen istek gelirse
  önce belge güncellenir.

## Yeni tasarım

- Yeni tasarım (kullanıcı: Linear'ın görünüşü, Monday'in işlevi;
  `belgeler/kimlik.md`): varsayılan (kullanıcı); eski tasarım silinmeden
  yanında, Ayarlar'da "Eski tasarıma dön" (avatar menüsünde yalnız eskidekine
  "Yeni tasarımı aç"; kullanıcı: menüde arka kapı gibiydi); seçim tarayıcıda
  (yalnız "eski" yazılıysa eskisi). Eski tasarımın sayfalarını sınayan testler
  "eski"yi kendisi yazar
  (`tasarimSecimi.ts`, `trt-planlama-tasarim`), açıkken `<html>`'de
  `yeni-tasarim` sınıfı (ilk çizimden önce, `main.tsx` içe aktarıyor).
  Bütün değişiklik `tasarim.css`'in sonundaki `html.yeni-tasarim` bloğunda:
  kimliğin token'ları (nötrler, tek mavi, planların renkleri lacivert,
  durum renkleri, gölgesiz 8 piksel kart, 12·13·15·17·20·28 ölçeği, Arapça
  içerik Naskh), açık zeminli menü (logo `koyu={!yeniTasarim}`), sade
  kısayollar, üst çubukta GMT/İstanbul saati (`UstCubuk.tsx → UstSaat`,
  IBM Plex Mono), lacivert birincil düğme, sağdan açılan pencere, şeritsiz
  öneri kartı. Sonraki adımlar sayfa sayfa (durum dairesi, grup + sütun
  tablosu, Liste/Pano görünümü, klavye). Beğenilirse token'lar `:root`'a
  taşınır, eski blok ve anahtar kalkar. Test `testler/yeni-tasarim.cjs`.

### Tasarım dili

- Tasarım dili (kullanıcı: Ayarlar'da tema olsun ama renkten çok tasarım dili;
  öbür uygulamasının "kâğıt" ekranlarını gösterip "renk tonlarını çek, uyarla"
  dedi): Ayarlar › "Tasarım dili" üç seçenek, her biri kendi küçük örneğiyle
  (`Ayarlar.tsx → TasarimAyari`, `.tasarim-ornek`): Yeni (varsayılan), Paper,
  Eski (`tasarimSecimi.ts → TasarimDili`, `tasarimDiliKaydet`,
  `useTasarimDili`; aynı anahtar `trt-planlama-tasarim`, değer "paper").
  Paper yeni tasarımın düzeni üstüne `<html>`'de `paper` sınıfı; bütün
  değişiklik `tasarim.css`'in sonundaki `html.yeni-tasarim.paper` bloğunda,
  değerler ekranlardan: kâğıt zemin #f3efe7, krem kart, kahverengiye çalan
  mürekkep, kiremit vurgu #c4623f (birincil düğme, seçili menü), hardal uyarı,
  yaprak yeşili iyi, 3 piksel köşe, hafif kâğıt gölgesi, yazı serif (Source
  Serif 4; Arapça arayüz Naskh), küçük etiketler aralıklı büyük harf. Planların
  renkleri mürekkep. Avatar menüsündeki eski/yeni geçişi Paper'ı yeni sayar.
  Tema rengi ayrı kalır (renkli kabuklarda). Test `testler/paper.cjs`.
  Dördüncü dil "Logo yeşili" (kullanıcı: logonun yeşiliyle, yeşile boğmadan, kararında; iki
  ajana onaylatıldı): `<html>`'de `yesil`, blok `html.yeni-tasarim.yesil`. Renkler logodan
  ölçüldü: yeşil #389480 (`--marka-yesil`, yalnız süs ve simge), yazıdaki vurgu bir tık koyusu
  #237a68, petrol `--petrol` #0e4250, mürekkep #0f1d2b. Yeşil yalnız: seçili menü (sis ve başta
  3 piksel çizgi), birincil düğme (yeşilden petrole geçiş; varyantlar dışarıda, `:not(...)`),
  üst çubuğun bitişinde 1,5 piksel şerit (RTL'de yansır), "Sıradaki" kartının ve staffing
  şeridinin başında ince çizgi, kart başı simgesi, asistan düğmesi. Durum yeşili markayla
  karışmasın diye zeytin (`--iyi` #3d7524), süren paket, şimdiki adım ve bilgi rozeti mavi
  (`--bilgi` #2f63a8), geçilen adım petrolün %60 soluğu, görevlendirilmiş sayısı nötr; WhatsApp düğmeleri nötr, gün daireleri nötr.

### Planlama'nın yeni mimarisi bu anahtarın arkasında

- Planlama'nın yeni mimarisi bu anahtarın arkasında (kullanıcı: ana sayfa
  çok işlevsel olsun, planların iç akışı sürsün ve iyileşsin, muhabirle
  iletişim ve raporlama pratikleşsin; iki tur ajan görüşü, brifing ve ham
  notlar `belgeler/planlama-yeni-mimari.md`, aşamaları orada). Kapsam
  `AnaMenu.tsx → planlamaYeniMi`: anahtar açık, izinlerde Planlama (onun
  "gibi" çalışan birim de) ya da tam yönetici (kullanıcı isteği; önce eski
  menüde kalıyordu); kademedeki müdür panelinde. Tam yöneticinin ana sayfası
  kademede dursa da kutulu sayfa (`AnaSayfa.tsx`), yönetici paneli menüde;
  eski menüde görüp Planlama menüsünde olmayan sayfaları (Muhasebe, proje
  planı, masalar, başlıklar…) Yönetim grubunun sonunda (`planlamaMenusu`).
  1. aşama:
  - Sayıların tek kaynağı `planlamaKararlari.ts` (`kararlariGetir`: kayıt
    nesnesine bağlı önbellek, menü, alt çubuk ve ana sayfa aynı sonucu
    okuyor). Menüdeki öneri sayısı artık her düzende Öneriler'in "Karar
    bekleyen" sekmesinin kuralı (önce yalnız "yeni"yi sayıyordu).
  - Menü `planlamaMenusu` (`birimMenusu`, masaların menüsüyle aynı çizim,
    `data-birim-menusu`): Planlar, Gelenler, Paketler (Üretim panosu
    yönetici ve stok ekibinde), Ekip, Yönetim (yöneticide); katlanmaz,
    sayı yalnız kararda. Kalkan sayfalar aramada ve adresle. Rengi
    camgöbeği (`--masa-planlama`), yalnız birimin kabuğunda. Telefonda alt
    çubuk Ana sayfa, Öneriler, Next Day (doğrudan `#/nextday/yarin`), Posta
    (okunmamış sayısıyla; kullanıcı onayladı: gün içinde en sık dönülen yer,
    Muhabirler Menü'de ve kişi çipinden); Menü panelinde kısayol kutuları
    yok, Ayarlar satırı var (birimin menüsünde Ayarlar alttaki ayrı satırda,
    panelde hiç yoktu). Üst çubuk kısayolları şimdilik yerinde.
  - Ana sayfa `ekranlar/yeni/PlanlamaAna.tsx`: kutular (başlık, büyük sayı,
    tek satır durum; yeri sabit, boşken sönük). Kısa karar kutuları
    (karar bekleyen öneriler, paket kararları [onay kuyruğu, şartlı, görev
    talebi], birim görüşleri, görevlerim, hesap onayı) sağdan açılan
    pencerede (yeni tasarımda `Pencere` zaten
    sağdan), içinde var olan bileşenler; öneri kartına basınca önerinin
    penceresi üstüne açılır, kapatınca panele dönülür, geri tuşu paneli
    kapatır; altta "Sayfayı aç". Uzun işler (Next Day, Weekly, Aylık, Özel,
    Posta) kendi sayfasına götürür. Kullanıcı modal düzeni sordu: kısa
    kararlar için uygun, uzun işler için değil (iç içe pencere, dar alan).
  - Kişi çipi `bilesenler/KisiCipi.tsx` (her düzende): ada basınca kart
    (şehir, ünvan, bugünkü durum, açık işler, WhatsApp, posta, kişinin
    sayfası); `KisiIletisim` yalnız düğmeler. Öneri penceresinin kişi
    satırı, paket sayfası, onay kuyruğu, masaların içerik kartı. Kısıtlı
    kişi yalnız adı görür. Kurallar `muhabirIletisim.ts`: tek adres kuralı
    `muhabirAdresi` (kurumsal, yoksa kişisel; PKG geri bildirimi, muhabire
    geri bildirim ve iş postası onu kullanıyor), `kisiBugunDurumu` (onaylı
    izin ve saha kaydı kişideki sabit alandan önce), `kisiOzeti`. Posta
    penceresi `posta/Posta.tsx → IsPostasiPenceresi` (açılır kart kapanınca
    gitmesin diye ayrı). WhatsApp'a basış kaydedilmez.
    E-postayla gelen önerinin penceresinde ve yolunun kimde satırında
    muhabirin posta düğmesi yanıt (kullanıcı: yeni posta değil, muhabirin
    gönderdiği postaya yanıt gitsin; `muhabirIletisim.ts → oneriPostaYaniti`,
    `KisiIletisim yanit`, `data-is-postasi="yanit"`): kime postayı gönderen
    adres, konu "RE: …", yanıtın Message-ID'si kapıda InReplyTo/References
    (`postaGonder yanitlanan`), giden balon postanın Posta'daki sohbetine.
    Kapı yanıtlananı gönderenin gelen kutusunda Message-ID'siyle bulur ve
    EWS `ReplyToItem`'la gerçek yanıt gönderir (`ews.ts → yanitIstegi`,
    `kutudaBul`; kullanıcı: yalnız InReplyTo'lu yeni posta ayrı posta
    olarak gitti, Outlook sohbeti ConversationIndex'ten kuruyor); konu
    sunucunun "RE: …"su, eski metin altta alıntı; hatırlatma da öyle.
    Kutuda yoksa ya da yanıt reddedilirse InReplyTo'lu yeni posta.
    Test `testler/oneri-posta-yanit.cjs`.
  Test `testler/yeni-planlama.cjs`.
  2. aşama (kişi çipinden sonrakiler de yalnız yeni tasarımda, kısıtlı
  olmayan kişide):
  - Önerinin yolu (`oneriYolu.ts`, saf): geldi → değerlendirme → plan ya da
    gündem → PKG → muhabirde → sonuç; plandaki kayıt ve paket doğru kaynak,
    önerinin durumu yalnız karar aşamasında. Paketsiz plana giren öneri
    planla biter. "Kimde" (Planlama, masa sorusundaki birim, teklif ve
    düzeltmede muhabir, paketin `gorunenSahip`'i) ve "ne zamandan beri"
    (öneriye ya da paketine düşen son hareket). Ekranda
    `bilesenler/OneriYolu.tsx`: kartta etiketsiz şerit (ipucunda adım,
    kimde, süre), pencerede adlı çizgi (`data-yol-adim`, `data-yol-durum`),
    plan adımı başlığa, PKG ve sonuç paketin sayfasına; altında kimde
    satırı (kişiyse `KisiCipi`).
  - Öneriden başlığa (`bilesenler/baslikaGit.ts`): plan açılır, başlık ve
    üstündeki kapalı bölümler açılıp kayılır, bir an vurgulanır
    (`.hedef-vurgu`); hedef sekmede (hash sorgu taşımıyor), plan zaten
    açıksa olayla. Yolun plan adımı ve pencerenin "Plana eklendi" notu
    (`PlanaEklendiNotu bagli`) bunu kullanır, pencereyi kapatarak.
  - Plandan öneriye (`oneri/OneriyiAc.tsx`): Next Day'de `oneriId`'li
    gelişme, PKG ve canlı satırında öneri simgesi (`data-plan-oneri`; plan
    ekranı ve belge), basınca önerinin penceresi.
  - Kişi çipi `sade` (yalnız avatar; satırda ad zaten "YER / ad"): Next Day
    başlığının muhabirleri, PKG satırı, Weekly kalemi. Çıktıda yok.
  - Muhabirin sayfası (kullanıcı: kimlik kartı değil iş dosyası; "neler yaptığını, ne önerdiğini hızlıca
    görelim, kalabalık olmasın, ilk giren anlasın"; künye kalktı; iki planlamacı ve bir gazeteci
    gözüyle kuruldu): `ekranlar/MuhabirSayfasi.tsx`, hesaplar `muhabirSayfasi.ts`. Başkasının muhabir
    sayfasında (`KisiDetay`, kendisi ve kısıtlı kişi hariç; kendi profili ve personel eski düzende).
    Masa kalıbı (`prg-masa masa-muhabir`, `prg-kutu prg-k-ms-*`): sade başlık (küçük avatar, ad, öbür
    yazımı, şehir ve biçimler, durum rozeti; birincil Görevlendir, WhatsApp ve posta; ⋯ menüsünde haber
    öner, profili düzenle, fotoğraf; masaüstünde "haber öner" görünür), dört kutucuk, her biri kendi
    adresinde (`#/muhabirler/<id>/<bölüm>`, App.tsx `yol.alt`; telefonda 2×2 sık):
    - Bugün (açılış): 7 günlük müsaitlik şeridi (`musaitlikSeridi`: izin, saha görevi, çalışma günü
      dışı; bugün kayıt yoksa kişinin durumu), Elinde (onaylı/üretimdeki paketler teslim gününe göre,
      Yapılacaklar'ın kovası `surenPaketGunu` ile; geciken başta, kaç gün; sırası onda olan öneriler),
      sırası bizde, bugün ve yarın planda (başlığa götürür), takipleri (`muhabirDosyasi.ts`), Temas
      (son görev, son teslim, son yazışma, son 5 çağrıya yanıt ✓✗). Kutucukta geciken sayısı.
    - İşleri: ay ay biten işler (Muhasebe'nin `muhabirIsleri`: paket, canlı, nafize, ULAY+SOT; son 6 ay,
      "daha eski aylar"), altında görevlendirmeler.
    - Rapor (yalnız `performansGorebilir`): dönem (bu hafta, bu ay, son 3 ay, bu yıl), önceki aynı
      uzunlukta dönemle ▲▼; yapılan iş (türlere göre), öneri → plan (`oneriRaporu.ts → kabulMu`),
      zamanında teslim (ortanca süre), ilk seferde geçen (`performans.ts → olcumler` gibi; görev
      verilen güne göre). 3 işin altında oran yok, pay/payda (`ORAN_ESIGI`). Son 12 ay yığılmış çubuk
      (PKG, LIVE, nafize; kütüphane yok, CSS), öneriden yayına akışı. Sıralama ve puan yok.
    - Dosyaları: peşinde olduğu başlıklar (son 90 gün, `Oneri.baslikId` ve paketin plan başlığı),
      haberi nereden buluyor (kendi, takip, talimat, Planlama önerisi), yapabildiği (Kisi.bicimler) ile
      yaptığı (beyan edip hiç yapmadığı da), son ret/düzeltme notları metinle; muhabir takipleri, ona
      önerilenler, öneri geçmişi.
    Test `testler/muhabir-sayfasi.cjs`.
  - Durum rozeti her düzende kayıttan (`KisiDurumRozeti`, `kisiBugunDurumu`):
    personel ve muhabir listesi, profil. Önce kişideki alan, izindeki
    muhabir "görevde" görünüyordu.
  Test `testler/oneri-yolu.cjs`.
  3. aşama:
  - Muhabir raporu (`muhabirRaporu.ts`, `ekranlar/yeni/MuhabirRaporu.tsx`;
    yeni tasarımda Raporlar'ın ilk sekmesi, "Genel" eski rapor): ay seçici
    (`useAdimDurumu`), bir önceki ayla fark (▲▼), başlığa basınca sıralanan
    tablo (öneri, kabul oranı, verilen, biten, yapılmayan, çağrıya yanıt,
    son iş). Dış ve iç muhabirler, işi olmayan soluk; ada basınca kişi
    kartı. Biten iş Muhasebe'nin kuralıyla (`muhasebe.ts → muhabirIsleri`:
    paket, "yapıldı" canlı, nafize), iki sayfa ayrışmasın; kabul oranı
    kabul / (kabul + ret), takip sayılmaz. CSV ekrandaki tablo, sırasıyla.
    CSV ortak `csv.ts → csvMetni` (BOM; Türkçede noktalı virgül): Raporlar
    ve Muhasebe kullanıyor, Muhasebe önce her dilde virgül yazıyordu.
  - Toplu iletişim (`bilesenler/TopluIletisim.tsx`): Dış muhabirler
    listesinde seçim kutuları (`data-toplu-sec`, "hepsini seç"), yapışık
    çubukta "Posta · n" ve WhatsApp. Posta adresleri BCC'de
    (`posta/Posta.tsx → TopluPostaPenceresi`; Kime boş kalabilir, kapı
    grubu Kime'ye yazar), en çok 49 adres. WhatsApp tarayıcıdan toplu
    gitmez: metin bir kez yazılır, her kişinin düğmesi sohbeti metin yazılı
    açar (`WhatsAppDugmesi metin`, `whatsappAdresi(telefon, metin)`);
    basılanlar yalnız pencerede işaretli, kaydedilmez.
  - Şartlı kabule isteğe bağlı son gün (`HaftalikKalem.kosulSon`,
    `Paket.kosulSon`; koşul formunda, `kalemKarar(…, kosulSon)`,
    kesinleşince pakete): "Şartlı kabul bekleyenler" son günü yakın olanı
    önce gösterir, geçeni kırmızı (`data-kosul-son`). Kendiliğinden karar
    vermez.
  - Aylık olaydan özel yayın (`aylik.ts → olaydanOzele`,
    `eylemler.ts → aylikOlaydanOzel`): PKG ve Walk & Talk satırı o günün
    yapılacak maddesi (muhabiriyle; içerik özel yayının İçerik sekmesinden
    görevlendirilir), LIVE ve نافذة nafize (o gün), öbür satırlar günüyle,
    ekip ve görevlendirme günsüz yapılacak madde. Önce yalnız ad, gün ve açıklama
    geçiyordu.
  - Çok günlü aylık olay Weekly'de gün gün (`aylikOlayiGundemeEkle`): haftaya
    düşen, satırı olan her kapsam günü kendi kalemi, o günün satırlarıyla;
    tek günde eskisi gibi tek kalem.
  Test `testler/planlama-3.cjs`; şartlı kabulün son günü `sartli-kabul.cjs`.
  4. aşama, masaüstü ana sayfa (kullanıcı: ortada rastgele kutular, alan iyi
  kullanılmıyor; sabit sayfa, bütün alan dolu, sağdan/soldan açılan panel yok,
  açtıkça yerinde büyüsün; beş tasarımcıya danışıldı, ortak öneri; `ekranlar/yeni/
  AnaPano.tsx`, kurallar `anaPano.ts`): 961 pikselden genişte `PlanlamaAna` panoyu
  çizer, dar ekranda kutular ve sağ panel (mobil denetimde onaylı) kalır. Üstte
  bugünün zaman çizgisi (`bilesenler/GunCizgisi.tsx`, Newsdesk'le ortak; GMT, başlıkta yazılı; 04–21, en geç olay geceyse 24'e dek;
  olaylar etiketleri çakışmasın diye sıralara dağılır (en çok 16; 6 iken yoğun saatte sığmayanlar son sırada üst
  üste biniyor, pakete basılamıyordu; ray sıra sayısıyla uzar; `newsdesk.cjs` saati 10:30 GMT'ye sabitler), sağ uçtakinin etiketi sola açılır, toplantılar, yarının çağrısının
  son saati, canlılar kayıttaki GMT saatiyle, "şimdi" çizgisi; kullanıcı: 16 GMT girilen canlı
  İstanbul'a çevrilip dilimsiz "19:00" görünüyordu; `anaPano.ts → gunOlaylari`; test
  `testler/zaman-cizgisi.cjs`; `gunOlaylari`, `siradakiOlay`: "Sıradaki: X · 2 sa
  sonra", bir saatten azsa kırmızı). Altında üç sütun (1400 altında iki: kararlar
  solda, öbürleri sağda alt alta); sayfa ekranı doldurur, sütun kendi içinde kayar
  (720 piksel altında sayfa uzar). Sıradaki kararlar tek kuyruk (`kararKuyrugu`:
  karar bekleyen öneri, birimin yanıtladığı soru, "Yapıldı" onayı, şartlı kabul, görev
  talebi, anılan not, kayıt onayı; "Bugün ve yarın" önce, son gün ve bekleme
  süresine göre): satır yerinde açılır, aynı anda bir satır, Esc kapatır, j/k gezer;
  öneri `OneriAyrinti yerinde` (pencere değil, karar verilince satır kapanır), onayda
  masraf ve sonuç düğmeleri, şartlıda kabul/ret, talepte `TalepSatiri`. Planlar:
  Next Day (başlık sayısı, kararsız PKG, çağrı yanıtı; başlıkları yerinde açılır,
  toplantıdaysa toplantı görünümü), Weekly, Aylık, Özel, önümüzdeki 7 günün takvimi,
  üretimdeki paketler (`uretimdekiler`: aşama · kimde · süre, `UZUN_DAKIKA` 180'i
  aşan turuncu). Muhabirler: çağrıya yanıt vermeyenler (`cagriDurumu`, WhatsApp),
  sahada ve izinde olanlar, okunmamış posta iplikleri. Kişisel alan ("+" ile kendi
  kutuları) sonraki adım. Üst çubuktaki saat 1100 pikselden dar çubukta gizli
  (1280 ekranda avatarı dışarı itiyordu). Test `testler/ana-pano.cjs`.
  5. aşama, öneri akışı (kullanıcının çizimi: ham öneri, görevlendirilmiş, takip;
  telefonda bütün temel girişler tek ekranda): her kutu açtığı sekmenin kuralıyla sayar
  (`anaPano.ts → oneriAkisi`): ham öneri Öneriler › Karar bekleyen (menüyle aynı), yanında
  "sırası başkasında"; Görevli yalnız süren iş, Paketler › Görevlendirilmiş
  (`#/paketler/gorevli`, `paketSekmeleri.ts`, Paketler'in gördüğü paketler); "Sonucu
  girilmemiş" ayrı kutu (kullanıcı: Görevli'de birikmiş paketler, kimisi yapılmış ama
  muhabir girmemiş; `anaPano.ts → sonucBekliyor`: görevli, teslim günü geçmiş, sonucu bu
  kişi işaretleyebiliyor; onay bekleyen işaret sayılmaz), sıfır değilken kırmızı, kendi
  listesini açar (`#/paketler/sonuc`, `Listeler.tsx → SonucBekleyenler`: teslim gününe göre,
  en yeni üstte, satırda paket sayfasının sonuç düğmeleri); Görevlendirilmiş sekmesi
  bunları saymaz, başında bağlantı (`data-sonuc-bagi`). Takip Takiplerim'in kuralı. Arşiv
  kutuları kalktı (kullanıcı: arşive günlük ihtiyacım yok; menüye de eklenmedi): arşiv
  Öneriler › Arşiv ve Paketler › Arşiv sekmelerinde ve aramada. Test
  `testler/sonuc-bekleyen.cjs`.
  Masaüstünde zaman çizgisinin altında ince şerit (`AnaPano.tsx → OneriSeridi`,
  `.ap-serit`, her kutu kendi sekmesini açar); zaman çizgisi, Sıradaki ve üç sütun yerinde (kullanıcı:
  yerli yerindelik bozulmasın, Sıradaki masaüstünde kalsın). Telefon ve tablette
  `KutuluAna` tek ekran (`.py-tek`, Sıradaki yok): Öneriler (ham öneri satırı panel
  açar, altında akışın üç kutusu), Kararlar ve işlerim (paket, birim görüşü,
  görevlerim, anmalar, varsa hesap onayı; küçük sayı kutuları, panelde), Planlar
  2×2, altında Stok (üretime alınacak ve stokta, `stokSayfasi.ts`'in kuralı), Paketler (Karar bekleyen
  sekmesi) ve iki sütunu kaplayan Planlama takvimi; Ekip ikili ızgara: Muhabirler (doğrudan Dış muhabirler sayfası,
  `#/muhabirler`; kullanıcı: önce ad ve durum listesi panelde açılıyor, sayfaya oradan geçiliyordu, iki adım
  saçmaydı; panel kalktı), Mesajlar
  (okunmamış birebir mesaj; anma kutusu Anmalar'ı açar ve okunmamış yazışmayı da sayar), Posta, Hareketler (bugün süren) (kullanıcı: kutular düzensiz olmasın, simetrik).
  Sayılar `anaPano.ts → oneriAkisi`'nde. Önce iPhone 13'te kaydırmasızdı; eklenen kutularla sayfa biraz
  kayıyor, öneriler, kararlar ve dört plan ilk ekranda. Test `testler/oneri-akisi.cjs`.

## Etkileşim ilkeleri

- Etkileşim ilkeleri (kullanıcı: dokuz ilkeden bizde olanlar, gerçek kullanımlardan örnek sayfa;
  `bilesenler/Etkilesim.tsx`, stiller `tasarim.css`'in sonunda "Etkileşim ilkeleri"): yerinde
  onaylanan işte satır bir kez nabız atar (`nabizAt`, `satiraNabiz`; "Bugün de geçerli" belgede ve
  klasikte; işaret React'in yönetmediği `data-nabiz`'de, satırın sınıfı yeniden yazılsa da sürer);
  durum değiştiren simge bulanık geçişle döner (`SimgeGecisi`: "E-posta için kopyala" 1,6 sn onay,
  planı gönder zarfı); toplantı görünümlerinde verilen kararın rozeti sıçrar (`Sicra`, son değer
  kimliğe bağlı modül belleğinde: kabul edilen paket PKG grubuna geçerken satırı yeniden kuruluyor;
  ilk görülüş sayılmaz) ve seçili kalem öne çıkar, öbürleri .62 soluk ("Karar bekleyen"
  süzgecinde eski .45 kuralı geçerli); yapay zekâ görüşü beklenirken boş satır yerine iskelet
  (`data-yz-iskelet`), yenilenirken eski görüş sönük; katlanan paket şeridi ve ana sayfa
  kuyruğunun satırı yerinde açılırken kısa belirme. Az hareket tercihinde animasyon yok. Esneme ve
  maskeyle belirme yapılmadı. Test `testler/etkilesim.cjs`.

## Tasarım dili src/tasarim.css

- Tasarım dili `src/tasarim.css`: lacivert, beyaz, açık gri. Beş ana
  başlığın her birinin kendi rengi var, kalan her şey tek vurgu rengi.
  Ekranlarda çıplak değer yok. Yerleşim mantıksal CSS özellikleriyle;
  Arapçada sağdan sola kendiliğinden. Tek bilinçli istisna içerik
  hizası: içerik her dilde sağa yaslı.

## Ekranlarda kullanımı anlatan metin yok

- Ekranlarda kullanımı anlatan metin yok: açıklama paragrafı, yönerge
  kutusu, ipucu, sayfa alt yazısı. Anlaşılmayan yer olursa kullanıcı
  kendisi ekletir. Kalan kısa satırlar durum bildirir (onay bekleniyor,
  sınır doldu, adım başka birimde). Simge düğmesinin adı `title` ve
  `aria-label`'da kalır. Kullanım anlatımı birim birim kılavuzda (PDF).
  İstisnalar: tanıtım sayfası (işi sistemi anlatmak), eğitim sahnesi ve muhabir kılavuzu
  (kullanıcının isteği; `ekranlar/ana/MuhabirKilavuzu.tsx`): muhabirin
  Ayarlar sayfasının altında katlanır kart, ilk girişte açık, kapalılığı tarayıcıda
  (`trt-planlama-kilavuz`); metinler `dil.ts → kl*`. "PDF indir"
  kılavuzun temiz kopyasını `body`'ye koyup yazdırmayı açar
  (`html.kilavuz-baskisi`, baskıda yalnız o; belge adı PDF'in adı). Başta "Kısaca" (`kl0`, kullanıcı: muhabire
  sistemin kısa Arapça anlatımı kılavuza da girsin); öneri formu dört alanla (`kl1b`), e-posta yanıtı
  (`kl1e`), parçalı metin ve masraf (`kl7e`), Mesajlar (`kl6a`), "eşitleniyor" düğmesi (`kl9d`). Paket
  kapanışı anlatımı `kl7b` (Newsdesk anahtarıyla birlikte `kl7bNewsdesk` kalktı);
  muhabirin akışı değişince kılavuz da güncellenir.

### Modern tasarım dili (Weekly)

- "Modern" (kullanıcı: Weekly'nin tasarımı özel yayın sayfasının dilinde olsun; önce bu başlıkla denensin, öbür
  yerler bugünkü sistem): Ayarlar › Tasarım dili'nde beşinci seçenek (`tasarimSecimi.ts → "modern"`, `<html>`'de
  `yeni-tasarim modern`; yeni tasarımın düzeni). Şimdilik yalnız Weekly'nin gövdesi değişir
  (`haftalik/Modern.tsx → ModernHaftalik`; başlık, aşama, ana düğmeler ve ⋯ menüsü ortak): üstte kutucuklar
  (muhabir hareketleri, gelen öneriler, takvim/aylık, özel yayın, toplantı notları, hareket geçmişi; her biri
  pencerede bugünkü bölümüyle, bölüm açık gelir (`Bolumler.tsx → BolumAcik`); hareket, bekleyen öneri ve not
  sayılı; muhabir takipleri kutucuğu yok, başlıktaki "Takip" aynı pencereyi açıyor, kullanıcı: o kalsın), solda gün seçimi (Tüm hafta: önce haftanın ana dosyaları, sonra
  günler; gün seçilince yalnız o gün), ortada dosya kartı: sağda dosyanın adı ve özeti, ortada alt alta yalnız
  dolu satırlar (gelişme, muhabir, PKG/PKG PROPOSAL, nafize, LIVE), solda satırın işlevleri ve kendi "+"sı
  (ilk satırında); boş satır yok, kartta olmayan tür için altta tek ince "+" sırası. Toplantıda karar ve not
  satırın içinde. İşlevler bugünkü formlar ve eylemler. Stiller `tasarim.css` sonundaki `.mh-` bloğu.
  Sürükle-bırak bugünkü düzenekle (kullanıcı; `haftaSurukle.ts`, gövdede `haftaSurukleKabi`): gelişme ve PKG
  satırı başka kalemin yerine, dosyaya ya da güne; dosya adından tutunca dosya bütünüyle; ana dosyalar
  kendi aralarında; gelen öneri kartı güne ya da dosyaya ("Gündeme ekle" o yerle). Gelen öneriler bu yüzden
  pencerede değil, günlerin üstünde açılır panelde (açık pencerenin arkasına sürüklenemiyor).
  Günün özel yayını da aynı kart düzeninde (`MhOzel`, kullanıcı): sağda yayının adı, ortada satır satır
  Plan ("ŞEHİR / plan"), Ekip, içerikler (PKG grupları), nafizeler (özel yayın çıktısının biçimi); salt
  okunur, ilk satırın solunda özel yayını açan düğme. Test `testler/ozel-weekly-gun.cjs`.
  Telefon (kullanıcı: Modern'in mobili kullanışsızdı; aynı ekolden iki tasarımcının ortak bulguları, kullanıcı
  onayladı; yalnız 760 px altı, masaüstü aynı): kutucuklar tek sıra, yana kayan sayılı çip; gün şeridi üst
  çubuğun altında sabit, tek satır (kısa gün, gün numarası, kalem sayısı; "Tümü"), gün seçilince içeriğin
  başına; Tüm hafta'da dosya kartı kapalı (ad ve özet tek satır, dokununca açılır), gün seçiliyken açık;
  satırın işlevleri ve kartın eksik sırası yalnız dokunulan (etkin) satırda (sayfada tek etkin satır,
  `MhBaglam`), düğmeler solda; toplantıda karar düğmeleri adlı (Kabul, Şartlı, Ret, ND; `KararSecici adli`);
  açılan form, not formu ve öneri paneli ekrana kaydırılır, kapanınca karta dönülür; karttan açılan yeni
  kalemde gün ve dosya sorulmaz (`KalemFormu yerSabit`).
  Test `testler/modern-haftalik.cjs` (sürükleme fareyle adım adım; `dragTo` bu düzende başlatmıyor).
