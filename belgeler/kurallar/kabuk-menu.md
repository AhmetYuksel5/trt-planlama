# Kabuk: workspace, üst çubuk, menü, geri

> CLAUDE.md'den bölündü (30 Kasım 2026). Bu alanda çalışmadan önce oku. Yerini yenisine bırakmış eski kararlar ayıklandı; kalan bölümler geçerli kuraldır.

## İçindekiler

- Workspace
- Üst çubuk
- Menü tek tablo
-   Masaüstünde sol menü. Gruplar katlanır
-   Üst çubuktaki ☰ masaüstünde menüyü tamamen gizler
-   Gizleme ve açık gruplar kişiye değil tarayıcıya bağlı…
- Geri

## Workspace

- Workspace (`ekranlar/ortam/`, `#/ortam/:id`): kişinin birkaç sayfayı bir
  arada açtığı çalışma ortamı. Kod adı `ortam`, bölme `Bolme`; `Pano` iş
  akışı panosunun adı.
  - Üst çubukta sekme olarak durur (aşağıda). Menüde ayrı madde değil;
    workspace'teyken menüde vurgulu sayfa yok, etkin olan sekmesi.
  - Adı ve numarası yok: sekmede bölmelerin şimdiki sayfalarının kısa
    adları, ekrandaki sırayla ("Next Day · Öneriler +1";
    `Sekmeler.tsx → useOrtamEtiketi`). Kısa ad menüde zorunlu
    (`AnaMenu.tsx → Madde.kisa`, `dil.ts → ka*`).
  - Boş workspace yok. "+" seçim sayfasını açar (`#/ortam/yeni`,
    `YeniOrtam.tsx`): sayfalar sırayla seçilir (en çok 4), "Aç" tek
    yazışla kurar (`ortamOlustur`). "+"ya basılan sayfa ilk sırada seçili
    gelir. Seçim sayfası ve kapanan workspace tarayıcı geçmişine girmez
    (`yol.ts → yerineGit`).
  - Eylemlerin yeri: workspace'in işleri sekmesinde (▾ yerleşim, sayfa
    ekle, kapat; ×), sayfanın işleri bölme başlığında (geri, yanına sayfa
    aç, büyüt, ⋯, ×), genel işler çubukta. Sayfanın üstünde ayrı satır yok.
  - Sayfa seçimi yerinde (`ModulIzgarasi.tsx`, önce kısayollar, sonra
    menünün grupları). "Yanına sayfa aç" ve "Sayfa ekle" geçici bölme açar;
    bölme kayda girmez (`gorunum.ts → eklemeyiAc`). "Sayfayı değiştir"
    bölmenin üstünde katmandır.
  - Kapatma onaysız, bildirimde "Geri al" (`Sekmeler.tsx → useOrtamKapat`,
    `ortamGeriAc`): aynı yere aynı bölmeler, boyutlar ve iç sayfalar. Yalnız
    bölmede açık pencere (yarım form) varsa sorulur. Orta tık ve Delete de
    kapatır; son bölmeyi kapatmak workspace'i kapatır.
  - Kayıtta `Durum.ortamlar` (kişi → workspace'ler), eylemler
    `eylemler.ts → ortam*/bolme*`, kurallar `ortam.ts` (sınırlar,
    `BOLMEYE_GIRMEZ`, `yerlesim`). Bölmeye kişinin menüde gördüğü sayfalar
    girer (`AnaMenu.tsx → bolmeModulleri`).
  - Bölme uygulamanın kendisi: iframe, `?bolme=1` gömülü kip
    (`yol.ts → GOMULU`, `bilesenler/Gomulu.tsx`).
    - Menü, üst çubuk ve prototip etiketi yok.
    - Giriş ekranı, proje planı, workspace ve seçim sayfası bölmede açılmaz.
    - Yarının planını yalnız üst pencere açar.
    - Bölmedeki Ctrl+K üst pencerenin aramasını açar (`BolmeAramasi`).
  - Bölme geçmişi büyütmeden gezinir. Navigation API geçmişe ekleyen adres
    değişimini yerinde değişime çevirir; önceki yollar bölmenin kendi
    yığınındadır. Bölme yerini `postMessage` ile bildirir
    (`BolmeBildirimi`), üst pencere `BolmeKomutu` gönderir.
  - iframe DOM'da taşınmaz, `src`'i değişmez; taşınırsa yeniden yüklenir,
    içindeki iş gider.
    - Sıra ve yerleşim yalnız ızgara alanından (`gridArea`); geçici bölme
      iframe'lerden sonra çizilir.
    - Arkadaki bölme `visibility: hidden`.
    - Sayfa değişimi bölmeye mesajla gider.
  - Yerleşim: yan yana, alt alta, ızgara 2×2, sekmeli. Telefonda hep
    sekmeli. Ayraç sürüklenir ya da ok tuşuyla kayar; boyut bölmenin
    payında (`Bolme.pay`).
  - Bölmenin içindeki yer, açık sekme ve büyütülen bölme tarayıcıda
    (`trt-planlama-ortam`), kayıtta değil: her tıklama bütün bölmelere
    kaydı yeniden okutmasın.

## Üst çubuk

- Üst çubuk (`bilesenler/UstCubuk.tsx`): bütün sayfaların tek ince satırı
  (`--ust-yukseklik`, 52 piksel). Sayfanın kullanılır alanı geniş kalsın
  diye sayfanın üstüne başka satır (şerit, araç satırı, demo satırı, büyük
  kutucuk) eklenmez. Yeni genel iş çubuğa ikon olarak girer, adı ipucunda
  (`title`, `aria-label`).
  - Sıra: ☰, (menü gizliyken) logo, sekmeler ve "+", kısayollar, prototip
    etiketi, arama, dil (TR ▾), zil, avatar (ad, birim ve görev menünün
    başında).
  - Zilin bildirim paneli açıkken yalnız panel kayar (kullanıcı: panelin
    dışında kaydırınca arkadaki sayfa kayıyordu): `UstCubuk.tsx` panel
    dışındaki `wheel`/`touchmove`'u yutar, panelde `overscroll-behavior:
    contain` (ucuna gelince sayfaya geçmez). Test `testler/bildirim-kaydirma.cjs`.
  - Sekmeler (`ekranlar/ortam/Sekmeler.tsx → UstSekmeler`) tarayıcıdaki
    gibi:
    - sabit ilk sekme bulunulan sayfanın ikonu ve kısa adı; workspace'teyken
      bırakılan sayfaya döner (`gorunum.ts → sonAnaYolu`);
    - sonra workspace'ler, sonda "+";
    - etkin sekme sayfanın zeminiyle birleşir;
    - sığmayınca sekmeler daralır, kayar ve "Bütün workspace'ler" listesi
      çıkar.

    Kayan şeridin içindeki menü üst katmanda açılır
    (`IslemMenusu katman`, popover); yoksa şerit kırpar.
  - Kısayollar (`Kisayollar.tsx → UstKisayollar`): ilk altısı renkli kutu,
    simgenin altında küçük harfle menünün kısa adı (`Madde.kisa`; yalnız
    simge anlaşılmıyordu), kutu yazıya göre genişler (`.kisayol-kutu.yazili`);
    ★ hepsini adıyla ve "Kısayolları düzenle"yi gösterir. Kurallar
    `kisayol.ts`:
    - varsayılan planların beş ana başlığı ve takvim; muhabirde çubukta
      kısayol yok (menüsünün aynısıydı);
    - görebildiği sayfalar, en çok 10.

    Kayıtta `Durum.kisayollar` (kişi → sıralı yol), eylem
    `kisayollariKaydet`. Sabit haber başlığı da kısayol olur
    (`basliklar/<id>`; başlık havuzunda ve başlığın sayfasında 📌,
    `Basliklar.tsx → BaslikKisayolu`): adı başlığın kendisi (içerik).
    Başlığın sayfası (`BaslikSayfasi`) son Next Day planlarındaki
    gelişmeleri, muhabirleri, paketleri ve haftalık kalemleri toplar. Ad, ikon ve renk menüden. Renk yalnız planların
    ana başlıklarında, öbür sayfalar sade (`.renk-genel`).
  - Daralma çubuğun kendi eninden (`@container ust`, sol menüden bağımsız):
    önce prototip yazısı, sonra satırdaki kısayollar ★'a çekilir.
  - Prototip etiketi her sayfada: örnek veri gerçek sanılmasın. Tam cümle
    (`demoSerit`) ipucunda ve basınca; telefonda çubukta etiket yok, tam
    cümle çubuğun altında şerit (`Kabuk → .demo-serit`); şerit nötr renkte ve
    12 piksel (kullanıcı onayı; sarı ve kalındı, ilk ekranı kaplıyordu).
  - Arama penceresi (`bilesenler/KomutPaleti.tsx`, kurallar `arama.ts`):
    - açılış: 🔍, Ctrl/⌘+K ya da yazı alanı dışında "/" (tuş `e.code` ile,
      Arapça klavyede de);
    - arananlar: sayfalar (adlar üç dilde), workspace'ler, paket, öneri,
      kişi; yalnız kişinin görebildikleri (`kayitAra`); kişide birebir sonuç yoksa
      yazım ya da ses benzerliğiyle en çok üç aday "Benzer ad" notuyla (`kisiEslestir.ts`,
      yapay-zeka.md › Asistan);
    - boşken kısayollar ve workspace'ler.
  - Sayfanın adı sabit sekmede (`sekmeAdi.ts → useSekmeAdi`): `SayfaBasi`
    başlığını, plan ekranları planı ve tarihini ("Next Day · 12 Eki Pzt")
    bildirir. Altındaki büyük başlık ve ikon masaüstünde tekrar olduğu için
    görünmez (`.sayfa-adi-tekrar`; h1 ekran okuyucuda kalır); telefonda
    sekme yok, orada görünür. Kaydın kendisini adlandıran başlık (paket,
    öneri, kişi profili, haber başlığı) yerinde kalır.
  - Sınırda düğme pasif görünür ama odaklanabilir kalır (`aria-disabled`);
    nedeni ipucunda, çünkü pasif düğme ipucu göstermiyor.

## Menü tek tablo

- Menü tek tablo: `bilesenler/AnaMenu.tsx → MENU`. Yeni sayfa yalnız
  oraya girer; sol menüde de telefondaki panelde de çıkar. Planların
  menü adları "plan" sözcüğü olmadan: Next Day, Weekly, Aylık, Özel yayın.
  Muhabir listesinde diğer ülkeler, haber türleri ve nitelik puanı
  sütunu yok (süzgeçler duruyor). Personel iki sayfa: "Haber merkezi
  personeli" (`#/personel`, dış muhabir olmayan herkes; birim ağacı ve ünvan
  süzgeci) ve "Dış muhabirler" (`#/muhabirler`, `KOK_DIS` altındakiler);
  Editörler ve Diğer personel kalktı.

### Menünün rolleri: planlamacı, admin, yönetici

- Menü incelemesi (kullanıcı: menüler sade; kullanılmayan ve tekrar eden seçenekler kalksın; admin ile
  planlama ayrı, admin herkesin aynı yetkide olduğunu sanıyordu; kurum yöneticisi işleyişe girmez; üç
  ajanla incelendi, veri kaybı olmadan): yalnız menü, kısayol ve görme izni değişti, sayfa ve kayıt silinmedi.
  - Planlamacı (`planlamaMenusu`): Ana sayfa; Planlar (Next Day, Weekly, Aylık, Özel yayın, Takvim, Dünya
    masası); Gelenler (Öneriler, Takipler, Mesajlar, Anmalar, Posta, WhatsApp); Paketler (Haber paketleri,
    Videolar, Stok haberler / Programlar; Planlama yöneticisi ve stok ekibinde Haber üretimi); Masalar
    (Ekonomi, Programlar, Spor; kullanıcı: kalkmasın, planlamacı sayfalarına menüden ulaşsın); Ekip
    (Görevler, Dış muhabirler, Muhabir hareketleri). Saha görevlendirmeleri ve İzin ve görev durumu
    menüden kalktı (taslak, Hareketler'in süzülmüş hali; adresle ve aramada açık). Videolar planlamacının
    işi (kullanıcı: düşen paket videolarını takip için yapıldı), menüden çıkmaz.
  - Planlama yöneticisi (rolü yönetici): ayrıca Yönetici paneli, Yönetim (Raporlar, Gündem takibi,
    yetkisi varsa Organizasyon).
  - Admin (hesap yöneticisi): planlamacının menüsü aynen ve ayrı, belirgin "Admin · yalnız sizde" grubu
    (`adminGrubu`, `data-menu-admin`; kalkan simgesi, vurgu rengi, kesik ayraç): Organizasyon (hesap onayı
    sayısıyla), Kullanım, Muhasebe; rolü yönetici değilse Yönetici paneli, Haber üretimi, Raporlar, Gündem
    de burada. Menüde olmayan her sayfayı Yönetim'e ekleyen eski kural kalktı (Feature / stok, masa
    sayfaları, Seyahat, Talepler, Metin kontrolü, Video ve yayın aramada ve adresle).
  - Kurum yöneticisi: ana-sayfa-panel.md › Yönetim salonu.
  - Varsayılan üst kısayollar (`kisayol.ts → VARSAYILAN_KISAYOLLAR`): Next Day, Weekly, Aylık, Özel
    yayın, Takvim, Öneriler (Saha çıktı); kişinin kaydettiği kısayollar değişmez. Test `testler/menu-roller.cjs`.
  - Ayarlar avatar menüsünde; masaların sol menüsünde altta ayrıca yok (muhabir ve dil denetmeninde altta
    kalır: muhabir-dil-ekrani.md). Avatar menüsünde "Eski tasarıma dön" yok (tasarim.md).
  - Ücretler sayfası kalktı (Muhasebe'nin işi); `#/ucretler` Muhasebe'yi açar.
  - Telefonun Menü paneli alt çubuktaki sayfaları tekrar etmez (`AltCubuk.tsx → altCubukAdresleri`);
    boşalan grup gösterilmez. Muhabirin panel listesi aynen kalır.

### Masaüstünde sol menü. Gruplar katlanır

- Masaüstünde sol menü. Gruplar katlanır: grup adına basınca açılıp
  kapanır, kapalı grubun yanında maddelerin sayıları toplanır, açık
  sayfanın grubu kendiliğinden açılır. Başlıksız grup (ana sayfa, panel)
  ve kişinin tek maddesini gördüğü grup katlanmaz.

### Üst çubuktaki ☰ masaüstünde menüyü tamamen gizler

- Üst çubuktaki ☰ masaüstünde menüyü tamamen gizler (sayfa tam
  genişlik, logo üst çubuğa geçer), tablette (761–960) çekmeceyi açar.

### Gizleme ve açık gruplar kişiye değil tarayıcıya bağlı…

- Gizleme ve açık gruplar kişiye değil tarayıcıya bağlı görünüm
  tercihi (dil gibi): `localStorage`, `trt-planlama-menu` ve
  `trt-planlama-menu-gruplar`; kayıt şeması değişmez.

## Geri

- Geri (kullanıcı: "geri"ye basınca bazen geldiği yere dönmüyor, başka yerden
  çıkıyordu; `yol.ts`, sonundaki "Geri" bölümü): her tarayıcı geçmişi adımı
  damgalı (`history.state`: kimlik `pf`, uygulama içindeki derinlik `d`).
  Damgasız adım yeni açılmıştır, başa sarılır; damgalıya geri/ileri
  gelinmiştir, bırakılan kaydırma yerine döner (her adımın yeri bellekte;
  içerik geç çizilirse birkaç kare yeniden denenir). Açık katlanır satırlar
  (`main details`) da adımın parçası: çıkarken hangileri açıksa sırasıyla
  saklanır, dönünce önce onlar açılır, sonra kaydırılır (kullanıcı:
  Organizasyon › Kişiler'de kişiye girip dönünce birimler kapalı açılıyor,
  sayfa kısalıp başa düşüyordu). Kaydırma yeri yalnız adres ekrandaki adımın
  adresiyken (`simdikiHash`) ve o adıma (`simdikiPf`) yazılır; tarayıcının
  kendi kaydırma düzeltmesi kapalı (`scrollRestoration = "manual"`): bağlantıda
  ve geri tuşunda adres ekrandan önce değişiyor, o arada gelen kaydırma (başa
  sarma, kısa sayfada kırpma) çıkılan ya da dönülen adımın yerini eziyordu.
  Sayfadaki "←" bağlantısı
  `bilesenler/GeriBag.tsx`: uygulamanın içinden gelindiyse adı "Geri",
  `history.back()` (bölmede `bolmeGeri`); doğrudan açılan sayfada sabit
  listeye (`href`) gider, siteden dışarı atmaz. Önce sabit listeye gidiyordu
  (pakete Ekonomi'den gelinse de paket listesine). `yerineGit` derinliği
  artırmaz, `yerindeDegistir` damgayı korur. Belli bir sayfaya dönen adlı
  düğmeler ("Plana dön", "Panele dön") sabit kalır. Her adım geldiği adresi de taşır (damgada `o`);
  belli bir sayfaya dönen bağlantı (yapım dosyasının "← Paket"i) o sayfadan gelindiyse yeni adım eklemez,
  geri gider (`yol.ts → donenTikla`). Kullanıcı: özel yayın → içerik → yapım dosyası yolunda geri
  dönülemiyordu; "← Paket" pakete yeni adımla gidiyor, paketin "← Geri"si yine yapım dosyasına dönüyordu.
  - Açık pencere (kullanıcı: telefonda geri tuşu pencereyi kapatmıyor,
    sayfadan çıkıyordu): `Pencere` açılınca geçmişe aynı adresli adım ekler
    (`yol.ts → pencereAdimi`, damga kopyalanır); geri tuşu o adımı alınca
    pencere kapanır. ×, Esc ya da kaydetle kapanan pencere kendi adımını
    geri alır, geçmişte boş adım kalmaz; pencereden başka sayfaya gidildiyse
    adıma dokunulmaz. İç içe pencere yığın gibi; bölmede eklenmez. Arama
    penceresi (Ctrl+K) bunun dışında. Pencerenin içinden başka sayfaya giden
    bağlantı `yol.ts → penceredenGit` ile: önce pencere kapanır, geri adımı
    bitince gidilir (bağlantının yeni adresini pencerenin geri adımı siliyor,
    "Sayfayı aç" ana sayfada kalıyordu). Pencere yalnız arka plana
    basınca kapanır, kendi boş alanına değil (`Parcalar.tsx → disarida`):
    tam boy pencerede içeriğin altındaki boşluk da `<dialog>`'un kendisi. İçinde doldurulan alan varsa
    arka plan da kapatmaz (kullanıcı: aylıkta olay eklerken yazılanlar gidiyordu; `DOLDURULAN_ALAN`);
    ×, Vazgeç, Kaydet kapatır. Test `testler/pencere-disari.cjs`.
  - Sayfadaki seçimler (kullanıcı: sekme, süzgeç, ay geri dönünce
    sıfırlanıyordu): `yol.ts → useAdimDurumu(anahtar, varsayılan)` seçimi o
    geçmiş adımının durumuna yazar (`history.state.s`); geri/ileri gelinince
    sayfa bırakıldığı gibi, menüden yeni girişte varsayılanla açılır. Anahtar
    sayfaya özgü ("paketler:durum"; aynı bileşeni kullanan sayfalarda
    sayfanın adıyla). Paketler/Feature/Ekonomi/Programlar, Stok, Öneriler,
    Personel ve Dış muhabirler, Görevler, Özel yayın sekmesi, panelin plan
    sekmesi, Aylık, Gündem arşivi, Organizasyon kişileri ve iş akışı seçimi,
    Next Day yan paneli, Posta'da açık sohbet, takvim araması ve süzgeci,
    Muhasebe. Pencere içindeki seçim bununla tutulmaz. Yeni liste sayfasının
    süzgeci de bununla yazılır. Test `testler/geri.cjs`.

- Sayfa (`.sayfa`) genişlik sınırı yok (özel yayın İçerikler satırları ve In-house/dış öneri grupları 1100 px, sağa yaslı): büyük masaüstü ekranda kenar boş
  kalmasın (kullanıcı). Okuma metni gibi dar kalması gereken öğeler kendi
  `max-inline-size`'ıyla sınırlanır.
