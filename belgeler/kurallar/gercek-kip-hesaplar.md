# Gerçek kip, hesaplar ve kurallar

> CLAUDE.md'den bölündü (30 Kasım 2026). Bu alanda çalışmadan önce oku. Yerini yenisine bırakmış eski kararlar ayıklandı; kalan bölümler geçerli kuraldır.

## İçindekiler

- Giriş demo
- İzleme
- Gerçek kip
-   Gerçek kipte üst çubukta Demo
-   Hesap davetle açılır
-   E-posta Düzenle penceresinden
-   İkinci yol kayıt bağlantısı
-   Giriş kodu
-   Hesapsız kişi
-   Kurumun muhabir listesi
-   E-posta listesiyle eşleştirme
-   Postadan kişiler
-   Muhabirin görev yaptığı şehir profil formunda
-   Muhabir listesinde ve profilde WhatsApp düğmesi
-   Seçmeli hesap yetkileri
-   Kişi silme
-   Etkinleştirmede Firebase giriş bağlantısı
-   Kurucu
-   Kayıt boş başlar. Durum'un her dizi alanı bir koleksiyon,…
-   Okuma da fark
-   Kurallar
-   Muhabir yalnız kendi işini görür, kural düzeyinde
-   Gerçek kipte prototip etiketi, örnek veri ve Örnek veriye…

## Giriş demo

- Giriş demo: kişi seçiliyor, şifre yok. Muhabir yalnız kendi işini görür.
  Bildirimi de yalnız kendisiyle ilgili (`yetki.ts → muhabirBildirimi`):
  ona yazılan, alıcısı olduğu çağrı, kendi önerisine dönen karar ve yanıt,
  kendi haberinde sıranın ona geçtiği adım ve sonucu (öncelik, iptal,
  yayın); ara işler (kontrol, Media, not) zile düşmez.
  Yetki hem düğmede hem eylemde soruluyor.

## İzleme

- İzleme (`izleme.ts`): tam yönetici Organizasyon › Kişiler'de
  kişinin yanındaki 👁 (`Kullanicilar.tsx → IzleDugmesi`) ile sitenin o kişiye
  göründüğü halini açar: `useBen()` izleneni döndürür (menü, ana sayfa, yetki
  onun), oturum yöneticide kalır (`useGercekBen`). Yazış kapalı: `veri.ts →
  kaydet` izlemede hiçbir şey yazmaz, "değişiklik kaydedilmedi" bildirir;
  sistemin yazışları (yarının planı) da durur, yapay zeka düğmeleri görünmez
  (kapı yöneticinin oturumuyla çalışırdı). Sekmeye bağlı (`sessionStorage`,
  `trt-planlama-izleme`; bölmeler de izler), sekme kapanınca ya da şeritteki
  "Çık"la biter; kişi değişince ya da tam yönetici olmayanda iz silinir.
  Kabukta "X olarak izliyorsun" şeridi.

## Gerçek kip

- Gerçek kip (`kip.ts`, `belgeler/gercek-kip.md`): giriş tanıtımdaki
  "Giriş"ten (`#/gercek-giris`, `ekranlar/GercekGiris.tsx`); demodan
  kullanıcı menüsündeki "Kurum girişi"nden de.

### Gerçek kipte üst çubukta Demo

- Gerçek kipte üst çubukta "Demo" (ve kullanıcı menüsünde "Demoyu
  dene"; `kip.ts → demoyuAc`): Firebase oturumu kapanmadan demoya geçer.
  Girişe dönen kişinin oturumu tarayıcıda açıksa şifre sorulmaz
  (`depo/firebase.ts → sakliOturum`). Çıkış oturumu kapatıp tanıtıma döner.

### Hesap davetle açılır

- Hesap davetle açılır (Organizasyon › Kişiler, `ekranlar/Kullanicilar.tsx`; yalnız hesap
  yöneticisi). Etkin kişinin adı, birimi, görevi ve rolü aynı sayfada
  "Düzenle" ile değişir (`eylemler.ts → kisiPozisyonu`, kendisininki
  dahil). Kişi e-postadaki Firebase bağlantısıyla etkinleşir, şifre
  belirler; kişi kaydı davetten kurulur, kimliği Firebase uid'si.

### E-posta Düzenle penceresinden

- E-posta "Düzenle" penceresinden (`eylemler.ts → kisiEpostasi`, yetki
  `yetki.ts → epostaDegistirebilir`): hesapsız kişide (ve demoda) doğrudan
  değişir. Etkin hesapta giriş adresi Firebase'de: yeni adres kişide
  `yeniEposta` olarak işaretlenir, o adrese `kisiId`'li aktivasyon daveti
  gider (yöneticilik ve yetkiler davette, `Davet.yetkiler`); listede
  "aktivasyon bekleniyor". Kişi yeni adresle etkinleşince `hesabaGecir`
  kaydı yeni hesaba taşır, eski kaydı siler; o zamana kadar eskisiyle
  girer. Kural eski kaydı yalnız `yeniEposta` adresinin sahibine, aynı
  yetkilerle sildirir. Yöneticinin ya da yetkili kişinin adresini yalnız
  tam yönetici değiştirir.

### İkinci yol kayıt bağlantısı

- İkinci yol kayıt bağlantısı: yönetici paylaşılabilir, 7 günlük bağlantı
  açar (`kayitBaglantilari` koleksiyonu, `#/kayit/<kod>`,
  `ekranlar/KayitSayfasi.tsx`; demo açıkken de çalışır). Kişi adını,
  birimini, görevini ve şifresini kendisi girer; bilgiler başvuru belgesinde
  (`kayitBasvurulari/<e-posta>`, kural yalnız açık bağlantının koduyla
  yazdırır), doğrulama e-postasının dönüş adresinde (`kayit=`) ve
  tarayıcıda taşınır; `ilkKayit` kaydı hangisi varsa onunla kurar. Hesap
  önceden açılmışsa: şifre aynı ve e-posta doğrulanmışsa form kaydı kurup
  içeri alır; değilse şifre belirleme e-postasını kendisi gönderir
  (`kayit/sifre-gitti`), kişi yeni şifresiyle girince kaydı başvurudan kurulur. Personel,
  hesap yöneticisi değil, `kontrolBekliyor` işaretli; yönetici
  "Düzenle"de kaydedince ya da "Onayla"yla (`eylemler.ts → kayitOnayla`,
  hareket `kayitOnaylandi`, kişiye bildirim) işaret kalkar. Onay bekleyenler
  kişi düzenleme yetkilisinin ana sayfasının başında (düzenden bağımsız),
  Organizasyon'un her sekmesinin üstünde kart (`bilesenler/HesapOnayi.tsx →
  OnayBekleyenHesaplar`), menüde Organizasyon'un sayısı; önce yalnız
  Hesaplar listesinde rozetti, yönetici bekleyen kişiyi görmüyordu. Kural `kayitGecerli` (açık,
  süresi geçmemiş, e-posta doğrulanmış, yöneticisiz).

### Giriş kodu

- Giriş kodu (kullanıcı: kurum postası kayboluyor, kişiler özel adres
  vermiyor; `girisKodu.ts`): e-postasız hesap. Yönetici Kullanıcılar'da
  "Giriş kodu" sekmesinden (davet yetkisi; hesapsız kişide "Hesaba bağla"da
  da) kullanıcı adı (Latin addan önerilir) ve ad girer; `depo/firebase.ts →
  kodlaDavetEt` ikinci örnekte hesabı `<ad>@giris.plannersflow.net` sahte
  adresiyle, şifresi koddan (`kodSifresi`) açar, daveti (kod, `bitis` 48
  saat) ve kodun okuma belgesini (`girisKodlari/<kod>`: adres, kullanıcı adı,
  süre) yazar. Pencerede kod (XXXX-XXXX), kullanıcı adı, süre; "Mesajı
  kopyala" ve WhatsApp (kod gömülü `#/kod/<kod>` bağlantısıyla). Kişi
  `#/kod`'da (`ekranlar/KodlaGiris.tsx`; girişte "Giriş kodum var") kodu
  girer, koddan girilir, kayıt davetten kurulur (`ilkKayit`; kod davetinde
  e-posta doğrulaması yok), kendi şifresini belirler, kod belgesi silinir:
  kod tek kullanımlık, şifre değişince girmez. Sonra kullanıcı adı ve
  şifreyle (`girisAdresi`: "@" yoksa sahte adres). Şifre sıfırlama e-postası
  yok ("Şifremi unuttum" nedenini yazar): yönetici satırdaki "Yeni kod"la aynı
  kullanıcı adıyla yeni kod verir (kullanıcı: ada 1, 2, 3 eklemek saçmaydı; önce
  ali.kaya → ali.kaya2'ydi). Başkasının şifresi tarayıcıdan değişmediği için
  arkada yeni Firebase hesabı açılır, adresi `ad+n@giris.plannersflow.net`
  (`girisKodu.ts → hesapAdresi`; "+" kullanıcı adında geçemez, çakışmaz; dolu
  sıra atlanır, `kodlaDavetEt(…, { isaretle })`), `girisAdi` "+n"yi göstermez.
  Adın şu anki hesabı `kullaniciAdlari/<ad>` belgesinde (kural: herkes `get`,
  liste yok, davet yetkilisi yalnız aynı adın giriş adresine yazar); giriş
  (`depo/firebase.ts → sifreyleGir`, `girisAdayAdresleri`) önce oradaki hesabı,
  sonra eski adresi dener: kişi yeni kodu kullanmadıysa eskisiyle girer. Eski
  kayıt `yeniEposta` işaretlenir (hesap açılınca, davetten önce; yazılamazsa
  davet ve kod yazılmaz, `kisiEpostasi` yazılmayan kayıtta başarı dönmez), kişi
  yeni kodla girince kaydı `hesabaGecir`'le taşınır. E-postayla açılmış hesap da
  aynı yoldan koda çevrilir (kullanıcı: kurum postası kayboluyor; satırın ⋯'sinde "Giriş koduna
  çevir", `data-koda-cevir`, yetkisi "Yeni kod"unki): kullanıcı adı Latin addan önerilir, kişi kodu
  kullanana dek eski adresle girer, kodla girince kaydı taşınır, eski adresi kurum adresi
  (`kurumEposta`) olur. Kod kişiye kendiliğinden
  gitmez, yöneticinin penceresinde çıkar, kopyala ya da WhatsApp'la verilir; hata
  pencerede kalır (`data-yeni-kod-hata`; kullanıcı: "yeni kod gelmiyor", hata
  kısa bildirimle kayboluyordu). Önceden numaralı ad almış kişi bir sonraki yeni
  kodda yönetici eski adını yazarsa ona döner. Kullanılmamış kodun
  yenisi `kodYenile` (eski kodla girip şifreyi yeni koda çevirir).
  Kurallar: `girisKodlari` herkes `get`, liste yok, yalnız davet yetkilisi
  yalnız giriş adresine yazar, sahibi siler; davetle kayıt `bitis`'ten
  sonra kurulmaz. Kod hesabında kayıttaki `eposta` giriş adresi: posta
  gönderen her yer `postaAdresi` (kurum adresi `Kisi.kurumEposta`;
  hesaba bağlanan hesapsızın eski adresi oraya geçer, "Düzenle" ve profil
  formundaki e-posta onu değiştirir). Testler `testler/kurallar.mjs`,
  emülatörle uçtan uca `testler/giris-kodu.mjs` (`belgeler/gercek-kip.md`).

### Hesapsız kişi

- Hesapsız kişi (pilot; sistemi kullanmayan personel): yalnız adı var
  (`Kisi.hesapsiz`), her seçimde görünür, giriş yapamaz; işini Planlama
  onun adına görür. Kullanıcılar'daki "Kişi ekle" kartından
  (`eylemler.ts → hesapsizKisiEkle`). "Hesaba bağla" davete `kisiId`
  koyar; kişi etkinleşince `oncekiKimlik` taşır ve açılışta
  `hesabaGecir` eski kimliği bütün kayıtlarda yenisiyle değiştirir,
  eski kaydın profilini alır, eski kişi belgesini siler (kural bunu
  yalnız `oncekiKimlik`'i onu gösterene izin verir).

### Kurumun muhabir listesi

- Kurumun muhabir listesi (Excel) Kullanıcılar › "Excel'den muhabir
  aktar" ile hesapsız muhabir olarak girer (`iceAktar.ts`: kitaplıksız
  .xlsx okuyucu ve başlık adıyla sütun eşleştirme; `eylemler.ts →
  muhabirleriIceAktar`). Gerçek kişi bilgisi depoya ve koda girmez,
  dosya tarayıcıda okunur. Pasaport, cinsiyet, doğum sütunları okunmaz.
  Aynı e-posta ya da Arapça ad kayıtlıysa atlanır; liste ikinci kez
  yüklenince çoğalmaz. Listedeki konum yazımları `KONUM` tablosuyla
  şehre bağlanır; tanınmayan İstanbul'a yazılır ve önizlemede uyarılır.
  Kayıtlı kişinin adı (kullanıcı: kişiler kısa adla kayıtlıydı, her yerde kısa görünüyordu;
  ekip satırının kısalığı `Kisi.planAdi`'nin işi): e-postayla (iş ya da kişisel) eşleşen
  kişinin listedeki tam adı farklıysa önizlemede "Ad farklı" (eski → yeni), kutu
  "Kayıtlı n kişinin adını güncelle" (`data-aktar-ad-guncelle`) işaretlenince Arapça ve
  Latin ad yazılır (Latin boşsa eskisi kalır; `eylemler.ts → adGuncellemeleri`,
  `muhabirleriIceAktar(…, adGuncelle)`). Ada göre eşleşme yok.

### E-posta listesiyle eşleştirme

- E-posta listesiyle eşleştirme (kullanıcı: çağrının CC'sindeki muhabir
  adreslerini teker teker girmek istemiyor; `epostaEslestir.ts`, pencere
  `Kullanicilar.tsx → EslestirPenceresi`, Dış muhabirler sayfasının başında
  ve Organizasyon › Kişiler'in ⋯'sinde). Liste yapıştırılır (virgül, noktalı
  virgül, satır, "Ad <adres>"), adresin yerel kısmı muhabirin Latin adının
  parçalarıyla (Türkçe/aksanlı harf Latin'e; kayıtlı adreslerin yerel
  kısmı da parça) karşılaştırılır: noktalı, bitişik, rakamlı yazım tutar.
  En az iki parça tutan ve ikinciden açıkça iyi olan "eşleşti" (işaretli);
  tek parça ya da eşit adaylar "seçilecek" (adaylar önce), hiç tutmayan
  "bulunamadı", başkasında kayıtlı "zaten kayıtlı". Yanlış kişiye yazılan
  adres çağrı yanıtını başkasının önerisi yapardı; bu yüzden kesin olmayan
  işaretsiz. Alan: boşsa kurumsal (çağrının BCC'si oradan), sonra kişisel;
  aynı kişinin listedeki ikinci adresi öbür alana, üçüncüsü "alanlar
  dolu". Hesabı açık kişinin kurumsal adresi giriş adresi, buradan yazılmaz
  (kişisele; değişimi "Düzenle"deki aktivasyon akışı). Kayıt
  `eylemler.ts → epostaListesiUygula` (kişi düzenleme yetkisi; başkasında
  kayıtlı adres atlanır). Gerçek adresler depoya girmez: liste tarayıcıda.
  Test `testler/eposta-eslestir.cjs` (kurgusal adresler).

### Postadan kişiler

- Postadan kişiler (kullanıcı: posta çoğunlukla haber merkezi
  çalışanlarından geliyor, onları personele eklemek, kayıtlıların eksiğini
  tamamlamak, birimini kolayca vermek istiyor; Organizasyon › Kişiler'de
  düğme, `organizasyon/PostaKisileri.tsx`, kurallar `postaKisileri.ts`):
  kayıtlı postalardaki kurum adresleri (`KURUM_ALANLARI`: trt.net.tr,
  trtarabi.com; demoda ornek.local) gönderen, Kime ve CC'den toplanır;
  grup kutuları (`PostaMesaji.grup`, `GRUP_ADRESI` deseni) ve otomatik
  adresler girmez. İmzadan (`eposta.ts → imzaSatirlari`, `imzaBilgisi`;
  sadeleştirmeyle aynı imza bölgesi, `imzaBolgesi`) telefon (cep önce),
  ünvan satırı (kurum adı ayıklanır) ve Arapça ad okunur; ünvan ve birim
  Organizasyon'daki adlarla üç dilde eşlenir (`birimUnvanTahmini`: önce
  ünvan, adı metinden atılıp birim; birim yoksa ünvanı taşıyan ilk haber
  merkezi birimi). Kayıtlı kişiyle eşleme e-posta eşleştirmesinin kuralıyla;
  tek sözcük tutan (yaygın ad) aday yalnız öneri, satır "yeni". Kümeler:
  yeni, eksik bilgi, seçilecek, kayıtlı. Birim ve ünvan satırda seçilir,
  işaretli satırlara üstteki çubuktan toplu verilir. "Seçilenleri kaydet"
  tek yazış (`eylemler.ts → postaKisileriUygula`): yeni kişi hesapsız
  (gerçek kipte), Arapça adı zorunlu, `hesapsizKisi` yetkisi; kayıtlı
  kişide yalnız boş alan dolar (adres `bosAlan` kuralıyla, telefon), birim
  ya da ünvan değiştiyse tayin (`kisiTayinEdildi`), `kisiDuzenle` yetkisi.
  Kayıtlı kişinin kısa adı tamamlanır (kullanıcı: Excel'deki gibi postadan da): imzadaki Arapça
  ad ya da gönderenin görünen Latin adı kayıttakinden daha tamsa (daha çok sözcük, kayıttaki her
  sözcük içinde; `postaKisileri.ts → dahaTamAd`, `PostaKisisi.yeniAd`, eksik "ad") satır "eksik
  bilgi"de, "Ad tamamlanacak: …"; kaydedince yazılır (`PostaKisiKaydi.yeniAd`). Takma ya da
  başka ad önerilmez. Gerçek bilgiler depoya girmez, kayıtta kalır. Testler
  `testler/posta-kisileri.cjs`, `testler/posta-ad.cjs`.

### Rotadan personel

- Rotadan personel (kullanıcı: haber merkezi personeli rota tablosundan çekilsin; Organizasyon ›
  Kişiler'de "Postadan kişiler"in yanında, `organizasyon/RotaPersoneli.tsx`, kurallar
  `rotaProgrami.ts → rotaPersoneli`): rotanın son dönemindeki her ad ünvanıyla (dönem
  `RotaProgrami.personel`, izinli olan da; `ROTA_SURUMU` 4). Kayıtlı kişi rotanın eşleştirmesiyle
  (öğrenilenler dahil), yoksa kayıttaki kısa adı tamamlayan tek adayla; kümeler yeni, adı
  tamamlanacak (`kartLatinAdi`), kayıtlı. Yeni kişide birim ve ünvan rotadaki ünvandan tahmin
  (`birimUnvanTahmini`), satırda değişir. "Seçilenleri kaydet" tek yazış (`eylemler.ts →
  rotaPersoneliUygula`): yeni kişi hesapsız (gerçek kipte, `hesapsizKisi`), Latin adıyla; kayıtlıda
  Latin ad (`kisiDuzenle`); Arapça adlar sonra yapay zekadan (`arapcaAd.ts`, yapay-zeka.md).
  Düğme rota dönemi varken. Test `testler/rota-programi.cjs`.

### Muhabirin görev yaptığı şehir profil formunda

- Muhabirin görev yaptığı şehir profil formunda ("Profili düzenle"; kişinin
  kendisi ve `profilDuzenle` yetkisi): listede yoksa "+ Yeni şehir…" ile
  Arapça adı (zorunlu), Türkçe ve İngilizce adı, ülkesi girilir. Yerleşik
  şehirler `veri.ts → SEHIRLER`, eklenenler kayıtta (`Durum.sehirler`,
  `profilGuncelle(…, yeniSehir)`); aynı Arapça adlı şehir varsa (yerleşik
  de) o kullanılır, liste çoğalmaz. Ad, ülke ve seçim listesi
  `etiketler.ts → sehirAdi`, `sehirUlkesi`, `sehirListesi`'nden;
  `SEHIRLER[...]`'a ve `s_<şehir>` anahtarına doğrudan bakılmaz (eklenen
  şehirde boş kalır). Gerçek kipte `sehirler` koleksiyonunu herkes okur,
  kısıtlı muhabir yalnız yeni şehir ekler (kural), var olanı değiştiremez.
  Excel aktarımı eklenen şehrin adlarını da tanır.
  Hesaplar sekmesinin satırındaki şehir seçimi Kişiler'e taşınmadı, şehir "Düzenle"de;
  `bilesenler/SehirSecimi.tsx → SatirSehirSecimi` duruyor: seçilen hemen kaydedilir (`eylemler.ts → kisiSehri`;
  profili düzenleyebilen ya da `kisiDuzenle` yetkili), "+ Yeni şehir…"
  küçük pencerede; "Düzenle" penceresinde de şehir. Seçenekler ve yeni şehir
  alanları her yerde aynı bileşenden (`SehirSecenekleri`, `YeniSehirAlanlari`).

### Muhabir listesinde ve profilde WhatsApp düğmesi

- Muhabir listesinde ve profilde WhatsApp düğmesi (`bilesenler/
  WhatsApp.tsx`): telefonda `wa.me`; numara uluslararası biçime çevrilir
  ("00…", başta tek sıfır Türkiye). Bilgisayarda önce masaüstü uygulaması
  (`whatsapp://`; kurum onu kullanıyor, açık uygulamada sohbet açılır).
  Uygulama açılınca sayfa odağı kaybeder; 1,5 saniyede kaybetmezse
  uygulama yok sayılır, WhatsApp Web açılır. Seçim ayarı yok (kullanıcı:
  "Bilgisayarda WhatsApp" ayarı gereksizdi, kalktı): hep önce uygulama.
  Web sabit adlı pencereye açılır (`plannersflow-whatsapp`, `rel` yok);
  kişinin kendi açtığı WhatsApp Web sekmesine site ulaşamaz.

### Seçmeli hesap yetkileri

- Seçmeli hesap yetkileri (`veri.ts → HESAP_YETKILERI`, `Kisi.yetkiler`):
  davet, kayıt bağlantısı, kişi düzenleme, hesap kapatma/açma, hesapsız
  kişi ekleme; öneri akışının yetkileri (tasarım 7. bölüm): paket işaretinin
  onayı (`paketOnayi`), aşamayı geri alma (`geriAlma`), başka muhabire verme
  (`baskaMuhabire`), arşivden çıkarma (`arsivdenCikarma`), öneriyi izleriyle
  silme (`oneriSilme`); `yetki.ts → paketIsaretOnaylayabilir`, `geriAlabilir`,
  `baskaMuhabireVerebilir`, `arsivdenCikarabilir`, `oneriSilebilir`. Bunlar
  programda, kuralda değil. Tam yönetici (`hesapYoneticisi`) hepsine sahip; yetki
  vermek ve tam yönetici yapmak yalnız onda ("Yetkiler" penceresi,
  `kisiYetkileri`); kişi silme de bu listede. Programda `yetki.ts → hesapYetkisi`, kuralda
  `yetkiVar`; davet yetkisiyle yönetici davet edilemez, tam yöneticinin
  hesabı yalnız tam yöneticice kapatılır. Kişi belgesinde bu alanlar
  yalnız doluyken yazılır (`depo/fark.ts`), yoksa eski belgeye yazış
  yetki alanı değişmiş sayılır.

### Kişi silme

- Kişi silme (`eylemler.ts → kisiSil`, yetki `kisiSil`): tam yönetici ya
  da yetkili (tam yöneticiyi değil); kimse kendini silemez. Açık
  planlarda (taslak, toplantıda) ekipten ve başlık muhabirlerinden
  çıkar, kişiye bağlı görünüm kayıtları gider; geçmiş kayıtlar kimliği
  tutar. Kural `kisiler` silmede aynısını sorar. Kişinin bekleyen davetleri (kişiye bağlı ya da adresine), giriş kodu ve
  kullanıcı adı eşlemesi de gider (`depo/firebase.ts → kisiIzleriniTemizle`; kullanıcı: silinen
  muhabir yenileyince "aktivasyon bekleniyor" satırıyla geri geliyordu, daveti kullanıp kaydını
  yeniden kurabilirdi). Test `testler/kisi-sil.mjs` (emülatör). Firebase'deki giriş
  hesabı kalır ama kişi kaydı olmadan giremez.

### Etkinleştirmede Firebase giriş bağlantısı

- Etkinleştirmede Firebase giriş bağlantısı (e-posta linki) kullanılmıyor:
  ücretsiz planda günde 5. Davette davetliye ikinci Firebase örneğinde
  (`hesap-acici`, yöneticinin oturumu değişmesin) rastgele şifreli hesap
  açılır, "şifreni belirle" e-postası gider (`baglantiGonder`, günde 150);
  kişi şifreyle girer (`?giris=sifre`). Kayıt bağlantısında kişi şifresini
  formda belirler, doğrulama e-postası gider (`kayitOl`, günde 1000);
  doğrulamadan kayıt kurulmaz (`ilkKayit → "dogrulanmadi"`). Eski
  bağlantılar (`?giris=baglanti`) çalışmaya devam eder. Sınır dolarsa
  `auth/quota-exceeded` açık mesajla; tanınmayan kod mesajda yazılır
  (`GercekGiris.tsx → hataKodu`).

### Kurucu

- Kurucu (ilk yönetici; Planlama'da planlamacı, yönetici rolü) davetsiz
  girebilen tek adres:
  `firebase-ayar.ts → kurucu` ve `firestore.rules → kurucuEposta()`.

### Kayıt boş başlar. Durum'un her dizi alanı bir koleksiyon,…

- Kayıt boş başlar. `Durum`'un her dizi alanı bir koleksiyon, her öğe bir
  belge (`{s: sıra, j: JSON}`); kişiye bağlı haritalarda anahtar başına
  belge. `kaydet` yalnız farkı yazar (`depo/fark.ts`); eylemler değişmeyen
  öğenin nesnesine dokunmamalı, fark nesne kimliğiyle çıkıyor.

### Okuma da fark

- Okuma da fark (`depo/fark.ts → farkAlaniMi`, `depo/firebase.ts`;
  ücretsiz planın günlük 50.000 okuması her açılışta bütün kaydı okumakla
  doluyordu): kişiler dışındaki belgede sunucu zamanı `z`; silme belgeyi
  kaldırmaz, `silindi` işaretiyle yazar. Bir tarayıcıda bir kez tam okunan
  koleksiyon (`trt-planlama-tam-okunan:<proje>`) açılışta Firestore
  önbelleğinden kurulur, sunucudan yalnız `z`'si yeni olanlar gelir.
  Önbellek sınırsız; boşsa tam okunur. Kayda REST ya da başka yoldan
  yazan da `z` yazmalı, yoksa sonradan açılan tarayıcı o değişikliği görmez.
  "Silindi" işaretleri birikmesin diye tam yöneticinin tarayıcısı 30 günden
  eskilerini haftada bir siler (`depo/firebase.ts → eskiIzleriSil`); 20
  gündür sunucuyla eşitlenmemiş tarayıcı önbelleğe güvenmeyip baştan tam okur
  (`bayatsaTamOku`, `trt-planlama-son-esitlik:<proje>`): işareti kaçıran
  tarayıcı silmeyi öğrenemezdi.
  Günlük okuma kotası (50.000) kurum tam kullanmadan doldu, posta ve yapay
  zeka durdu (kullanıcı): kişiye bağlı ayarlar (`HARITA_ALANLARI`, fark
  sorgusu yok) her açılışta herkesinkiyle baştan okunuyordu; artık kişi
  yalnız kendi belgesini (ana sayfa düzeninde `<uid>:` önekli belgeleri)
  dinler, tam yönetici hepsini (kayıt temizliği ve hesap geçişi
  başkalarınınkine bakıyor). Posta mesajları yalnız postayı kullanan sekmede
  (`depo/firebase.ts → postaDinle`; bu tarayıcıda Posta ya da Postadan
  kişiler açıldıysa açılıştan, `trt-planlama-posta-kullanir`); sayfa
  çekmeden önce listenin sunucudan gelmesini bekler (yarım listeyle aynı
  posta ikinci kez eklenirdi). Ayarlar › "Okuma sayacı" (tam yönetici,
  gerçek kip; `okumaSayilari`): bu tarayıcının kota günü boyunca
  sunucudan aldığı belgeler, koleksiyon başına; bütün sekme ve açılışlarda
  birikir (`trt-planlama-okuma:<proje>`), kota günü (ABD Pasifik) değişince
  sıfırlanır, kartta sıfırlanma saati (kullanıcı: sekmeye bağlıyken her
  açılışta sıfırlanıyordu). Kurumun toplamı değil, bu tarayıcınınki;
  faturanın birebiri değil, tüketeni gösteriyor.
  Sistemin yazışları (`App.tsx → yokla`: yarının planı, aktarımlar, çift
  plan toplama) "hazır"da değil, bütün koleksiyonlar sunucudan bir kez
  teyit edilince başlar (`depo/firebase.ts → sunucuGeldi`, `kip.ts →
  sunucuyaEsitlendi`, `useSunucuyaEsit`; dinleyiciler
  `includeMetadataChanges`). İlk görüntü önbellekten geliyor: bayat
  önbellekli tarayıcı başka cihazda açılmış planı "yok" sanıp aynı
  kimlikle şablondan yeniden yazıyor, gün içindeki düzenleme ve silmeler
  gidiyordu. Kişinin kendi yazışı da öyle: eşitlenmeden `veri.ts → kaydet`
  yazmaz, "eşitleniyor, kaydedilmedi" bildirir (`trt-esitlenmedi`); eşitlik
  bütün dinlenenlerden (kısıtlı kişinin tek belgeleri, genel ayar dahil)
  sunucu teyidiyle, bir kez olunca bağlantı kopsa da sürer. Hesap
  geçişleri de eşitlenince (`kip.ts → sunucuyaEsitOlunca`).
  Açılış hızı (kullanıcı: ilk sayfaya gelme yavaş; altmış koleksiyonun ilk görüntüsü tek sırada
  bekleniyordu): Firebase kitaplığı ve oturum çizimle paralel başlar (`main.tsx`; `gercekKipiBaslat` bir
  kez kurar). Kendi kişi kaydı önce önbellekten, sunucu teyidi arkadan (pasif ya da silinmişse oturum
  kapanır). Ekran öncelikli takım gelince açılır (`depo/firebase.ts → ONCELIKLI`: kişiler, genel ayar,
  yapı, şehirler, başlıklar, plan başlıkları, planlar, gelişmeler, öneriler, paketler, haftalık, kişinin
  kendi ayarları); öbür koleksiyonlar ekran açılınca dinlenir ve gelince ekranı günceller. Eşitlik
  (yazış kapısı) onları da bekler: ertelenenler baştan `dinlenen`e yazılır. Kısıtlı kişide hepsi beklenir.
  Her koleksiyonun ilk görüntüsü değişiklik gelmese de listeye kurulur (`isle → ilkKurulan`): farkla okunanda
  önbellek önceden işleniyor, ekran önce açılınca liste hiç kurulmuyordu (kullanıcı: özel yayın komple gitmiş
  görünüyordu; yeniden açılışta ertelenen bütün koleksiyonlar boştu). Test `testler/gercek-ertelenen.mjs`.
  Bu hatanın sonucu (19.12.2026, 07:37–08:17 UTC): açılış onarımı `yetimOzelKayitlariniTemizle` boş özel yayın
  listesini görüp özel yayın paketlerini, canlı yayınlarını, görevlendirmelerini ve plan başlıklarını sildi.
  Kurtarma: `.github/workflows/kurtarma.yml` (elle; Firestore readTime ile eski sürüm, yalnız bir saat geriye:
  PITR kapalı) 25 canlı yayını geri yazdı; paketler o saatten önce silinmişti. Uygulamada tek seferlik cihaz
  önbelleği kurtarması (`depo/firebase.ts → hataliSilmeleriKurtar`, `KURTARILACAK`, `HATA_BAS/SON`): o saatten beri
  açılmamış cihazda pencerede silinmiş, özel yayına bağlı belge önbellekteki haliyle eşitlenince geri yazılır.
  Muhabir (kısıtlı) paketi geri yazamadığı için her cihaz kopyayı ayrıca `kurtarma` kasasına bırakır (kural:
  yalnız ekleme, okuma yok); `kurtarma.yml` `kasa` sayar, `kasa-evet` hâlâ silinmiş olanları en dolu kopyadan yazar.
  Sunucudaki izlerden: `izden` (eski düzen paket önerisi, 15 paket) ve `postadan` (yeni düzen içerik: planlamanın
  görevlendirme postası, muhabir adı ve paketin doğduğu an ile eşleşir; 22 içerik) yazıldı, kod `TRT-AR-2026-Knn`.
  Kalan 14 (zirve paketleri, postası olmayan) başlıksız; yalnız kasadan gelebilir.
  Yedek (kullanıcı: veritabanı otomatik yedeklensin): `veritabani-yedek.yml` altı saatte bir bütün kök
  koleksiyonları okur (`.github/yedek/al.mjs`), sıkıştırıp AES-256-GCM ile şifreler, iş çıktısı 30 gün durur.
  Depo açık: anahtar hizmet hesabının özel anahtarından türetilir (`coz.mjs → yedekAnahtari`, ayrı gizli
  değer yok); hizmet hesabının anahtarı yenilenirse eski yedekler açılmaz (YEDEK_ANAHTARI ile eski anahtar
  verilebilir). Geri: `yedekten-geri.yml` (yedek işinin run id'si, koleksiyonlar; `evet` olmadan sayar)
  yalnız şimdi silinmiş ya da olmayan belgeyi yazar, değişmiş belgeye dokunmaz. Plan metni depoya ve
  günlüğe girmez: eşleme önizlemesi `oku`/`postadan` kipinde verilen açık anahtarla şifreli.
  Ders: sistemin silen açılış işi, dayandığı liste boşken çalışmaz (`yetimOzelKayitlariniTemizle` boş listede 0);
  sistem işleri ancak bütün koleksiyonların ilk görüntüsü kurulmuşken (`ilkKurulan`) güvenli.
  Açılış adımları `performance.mark("pf:…")` (firebase, oturum, kendi, ilk:<koleksiyon>, kayit-hazir).
  `kaydet` yazıp yazmadığını döndürür; metin yazılan yer (takip satırı, yeni
  takip, işin yazışması) eşitlenmemiş kayıtta işi bekletir, düğme "Eşitleniyor ·
  eşitlenince kaydedilecek" der, eşitlenince en taze kayıtla yazar, metin ancak
  yazılınca silinir (`bilesenler/esitYazis.ts → useEsitYazis`; kullanıcı:
  muhabirler takipte mesajı çoğu zaman kaydedemiyordu: telefonda sekme yeniden
  yüklenince eşitlenme uzuyor, metin silinip "eklendi" deniyor, satır hiç
  yazılmıyordu). Emülatörle `testler/takip-gercek.mjs` (sunucu yanıtı
  geciktirilerek).
  `yarinPlaniniAc` ayrıca planın izi (açılış hareketi, ona bağlı
  gelişme, canlı, paket) varken de açmaz. O ezilmede düşen başlıkların
  gelişme, PKG ve canlıları ayrı belgelerde kaldı: Next Day ekranında
  "Başlığı kaybolmuş N kayıt" şeridi (`nextday/Plan.tsx → KayipSeridi`,
  kural `kayipKayitlar.ts`, eylem `kayipBaslikGeriGetir`; plan içeriğini
  düzenleyen), grup grup başlık seçilip geri konur: başlık planda yoksa
  kayıtların gösterdiği kimlikle eklenir, varsa kayıtlar ona geçer;
  önerinin ya da Weekly kaleminin dosyası önerilir. Başlık çıkarma
  altındakileri sildiği için şerit olağan akışta çıkmaz.
- Plan başlıkları ayrı belgelerde (kullanıcı: Weekly'den aktarılan işlerin
  başlığı plandan düştü, "Başlığı kaybolmuş 12 kayıt"; başlıklar ayrı
  kayıtlara taşınsın). Uygulamanın içi değişmedi (`plan.basliklar`); depo
  planı başlıksız, her başlığı `planBasliklari` koleksiyonunda bir belge
  yazar (kimlik `<plan>~<başlık>`, sıra `s`; `depo/fark.ts → depoHali`,
  `farkCikar`). Bir tarayıcı yalnız eklediği, değiştirdiği, taşıdığı ya da
  çıkardığı başlığın belgesini yazar (çıkarılan "silindi" işaretli): görmediği
  başlığı silemez. Okurken başlıklar plana takılır (`depo/firebase.ts →
  planlariKur`). Kural ayrı satır istemez: listede olmayan koleksiyon gibi
  personel okur-yazar, kısıtlı kişi okumaz.
- Geçiş: başlıkları hâlâ plan belgesinde duran eski plan okunur (belgesi
  olan başlık belgedeki haliyle, silinmiş işaretli düşer). İlk yazışta
  sırası bilinmeyen başlıkların belgeleri yazılır; plan belgesi yazılırken
  sunucudaki belgede kalan başlıklar (eski sürümün yazdığı dahil) aynı
  işlemde belgelere geçer, plan belgesi başlıksız yazılır.
- Plan, haftalık, paket ve öneri belgesi birleşerek yazılır (`fark.ts →
  BIRLESEN_ALANLAR`; paket ve öneri, kullanıcı: kapanmış paket eski haliyle
  yazılıp yeniden açık göründü). İşlemle (transaction),
  `depo/fark.ts → belgeBirlestir` üç yönlü; temel bu tarayıcının yazmadan
  önceki hali, değiştirmediği alan sunucudakidir, değiştirdiği kimlikli
  dizide (nafizeler, kalemler) kendi eklediği, çıkardığı, değiştirdiği
  uygulanır, başkasının eklediği kalır. Belgeyi ilk kez yazan tarayıcıda
  (yarının planını iki tarayıcı birlikte açtı) temel boş: birleşim. İşlem
  kurulamazsa doğrudan yazılır.
- Test `testler/gercek-plan-birlesme.mjs` (emülatör, 18): bayat tarayıcı
  planı yazarken araya giren başlık ve eski sürümün plan belgesine yazdığı
  başlık korunur; eski düzendeki plan okunur, ilk yazışta başlıkları
  belgelere geçer; taşıma ve çıkarma belgelerde.
- Önceden düşmüş başlıklar için açılış işi `kayipBasliklariOnar`: dosyası
  bilinen grubu (öneriden ya da kalemden; bağı olmayan kayıtta başlık
  kimliğinden: `turet(plan, dosya)` Weekly'nin açtığı, `turet(plan, önceki
  planın başlığı)` önceki günden taşınan) aynı kuralla kendiliğinden geri
  koyar (devralınmamış plan); şeritte yalnız dosyası bilinmeyen kalır. Test
  `testler/kayip-baslik.cjs`.
  Plan belgesi kaybolup bağlı gelişme, canlı ya da paketi kalırsa
  (`kayipPlanlar.ts`; gün `nd-<tarih>` kimliğinden ya da açılış
  hareketinden) sistem o günü yeniden açmaz, plan hiç görünmüyordu: Next
  Day listesinde (ve plansız `#/nextday/yarin`'de) "kaydı kaybolmuş" şeridi,
  "Planı geri getir" (`eylemler.ts → kayipPlaniGeriGetir`, `planDuzenle`)
  aynı kimlikle boş plan açar, kayıtlar ona döner, başlıkları "Başlığı
  kaybolmuş" şeridi geri koyar; ekip önceki planın şablonundan.
  Sistemin yazışları bağlantı canlıyken çalışır (`kip.ts → baglantiCanliMi`:
  dinlenenlerden biri bile önbellekten geliyorsa değil): eşitlik bir kez
  olunca sürüyor, uyuyup bağlantısız uyanan dizüstü yarının planını bayat
  görüntüyle kurup düzenlenmiş planı eziyordu.
  Bu yetmedi (kullanıcı, 28.12.2026: kesinleşmiş plan 11 Aralık şablonuyla yeniden kuruldu; onay, ekip gitti, eski
  başlık ve gelişmeler girdi): iki haftadır açık, düzeltmeyi almamış eski sürüm sekme uyanınca. Dört kapı:
  uyanınca (zamanlayıcı atlamışsa) sistem işleri iki dakika bekler ve eski sürümde hiç çalışmaz (`App.tsx → uyandi`,
  `surum.ts → eskiSurumMu`); plan kurulmadan sunucuya sorulur (`firebase.ts → sunucudaPlanVar`); bu tarayıcının
  görmediği plan sunucuda varsa sunucudaki kalır; kural duran planın `olusturma`sını değiştirtmez, kod sayacını
  20'den çok geriletmez (`firestore.rules → planYenidenKurulur`, `sayacGeriler`), eski sekmenin toplu yazışı
  bütünüyle reddedilir. Test `testler/kurallar.mjs`, olayın kendisi `testler/gercek-bayat-sekme.mjs` (emülatör). Hangi kaydın bozulduğu iki yedekten çıkarılır
  (`.github/kurtarma/bayat.mjs`, kurtarma.yml "bayat").
  Zaman sorgusunda `removed` silme sayılmaz (`diziDinle → isle(alan,
  true)`): kendi yazışımız sunucuya varana dek `z` bekleyen sunucu zamanı,
  belge sorgudan bir an çıkıyor; silinmiş sayılınca kayıt ekrandan kalkıp
  sayfa başa dönüyordu (haftalık toplantıda her kararda).

### Kurallar

- Kurallar (`firestore.rules`) "etkin kişi"yi, hesap alanlarını
  (`pasif`, `hesapYoneticisi`, `eposta`) ve kısıtlı kişiyi denetliyor;
  öbür birim yetkisi programda.
  - Kişi kaydının metni (`j`) düz alanlarla tutarlı olmalı (`jTutarli`):
    program kişiyi `j`'den kuruyor, kişi kendi `j`'sini yazabiliyor; içine
    "hesapYoneticisi": true yazıp yöneticinin tarayıcısı onu düz alana
    taşıyınca tam yönetici oluyordu. Okumada yetki alanları düz alandan
    (`depo/fark.ts → kisiBelgedenOku`); birim, rol, görev düz alanda da
    (`ogeBelgesi`) ve `j`'de bir kez. Bunları ve `ucretYetkisi`'ni yalnız tam
    yönetici ve kişi düzenleme yetkilisi değiştirir (`pozisyonAyni`; şehirden
    gelen muhabir ünvanı hariç). Yetkili dallar kuralda önce: pozisyon
    karşılaştırması pahalı, reddedilen dal 1000 ifade sınırını doldurup
    meşru yazışı düşürüyordu.
    Metin programın yazdığı biçimde olmalı (`jDuz`; saldırı testi `testler/saldiri.mjs`): JSON.parse anahtarın
    çevresindeki boşluğu yok sayıyor, anahtardaki `\u` kaçışını çözüyor, aynı anahtarın sonuncusunu alıyor;
    '"rol" :"yonetici"' ya da ikinci bir "kontrolBekliyor" desenlerden kaçıp programda geçerli oluyordu. Anahtarın
    çevresinde boşluk ve anahtarda (ya da dizideki metinde) `\u` reddedilir; kısıtlı içerikte ve doğrudan mesajda da.
    Yalnız anahtarın yerine (`{` ya da `,` sonrası) bakılır: iki noktayla başlayan metin (": نص") meşrudur.
  - Kısıtlı kişinin yazdığı içerik (`kisitliIcerik`): önerinin durumu yalnız
    yeni/takip açma, düzeltip yeniden gönderme, takibi öneriye çevirme ve
    geri çekmeyle; paketin durumu iki yer dışında değişmez: özel yayın paketinin teslimi ve üretim yolunda video
    kontrolü atlanmış pakette muhabirin videosu (metin son durak, `adimIlerle` paketi teslim alınmış yazar;
    kullanıcı: muhabir "تعذّر حفظ التغيير" uyarısı gönderdi, kural bu geçişi tanımıyordu). Yolu muhabir değiştiremez
    (`yolAyni`). Eylemlerde muhabirin yazdığı bir durum ya da alan değişirse kural da birlikte değişir ve
    `testler/muhabir-yazisi.mjs` koşulur: muhabirin yapabildiği her işlem kuralla sınanır. Durum metinden bir kez
    çıkarılıp karşılaştırılır (`durumu`), her durumu ayrı aramak 1000 ifade sınırını dolduruyordu; hareket ve mesaj yalnız kendi adıyla (düz `k`, `ogeBelgesi`). Var olan kaydı kendi adına çeviremez: eski yazan da kendisi
    olmalı (`yazanGecerli`; muhabir listesinde adı geçen başkasının hareketini, mesajını, tepkisini eziyordu).
  - Davetle ilk kayıt (kod incelemesi, `belgeler/kod-inceleme.md`): adres doğrulanmış olmalı (giriş kodu
    adresi hariç); davet edilecek adresle önceden hesap açan daveti üstleniyordu. Şifre belirleme bağlantısı
    doğruluyor; doğrulanmamış hesap `ilkKayit → "dogrulanmadi"`. Rol ve görev de davetteki (davetli kendini
    yönetici kurabiliyordu). Özel yayın teslimi yalnız eski belgede de `ozelId` olan pakette.
  - Önceki kimlik yalnız o kayıt hesapsızsa, e-postası bu hesaba
    taşınıyorsa ya da silinmişse (geçişi tam yönetici tamamlamış) geçerli
    (`oncekiGecerli`; silinince sayılmıyordu, tarayıcı iki kimlikle
    sorguladığı için muhabir "permission-denied"la hiç giremiyordu; kişi
    önceki kimliği kendisi yazamıyor, kayıt bağlantısında boş); davetteki `kisiId` hesapsız kişiyi
    ya da kişi düzenleme yetkilisinde yöneticisiz, yetkisiz kişiyi gösterir
    (`davetKisisi`). Test `testler/kurallar.mjs` (`belgeler/gercek-kip.md`). Davetler `Durum`'da değil, `davetler`
  koleksiyonunda.

### Muhabir yalnız kendi işini görür, kural düzeyinde

- Muhabir yalnız kendi işini görür, kural düzeyinde (`depo/fark.ts →
  kisitliJson`, `KISITLI_OKUR`, `erisimListesi`; `yetki.ts → kisitliKisi`).
  Kısıtlı kişi: dış muhabir (`birim === "muhabir"`) ve kayıt bağlantısıyla
  gelip yönetici onayı bekleyen (`kontrolBekliyor`; kabukta "onay
  bekliyor" satırı). Kural onu kişi kaydının metninden aynı desenle tanır.
  - Kısıtlı kişinin okuduğu koleksiyonlarda (öneri, paket, takip,
    görevlendirme, faaliyet, mesaj, yanıt, çağrı, hareket) her belgede
    erişim listesi `m`: muhabirin kendi işi ve ona bağlı olanlar
    (önerisinin mesajı, paketinin hareketi, alıcısı olduğu çağrı). Liste
    yazışta kayıttan hesaplanır, "silindi" işaretinde de kalır.
    Gelişme yalnız ULAY+SOT ise (`Gelisme.ulaySot`) muhabirlerine, yoksa
    öneren muhabire açılır (Haberlerim); öbür gelişmenin `m`'si boş. Muhabir
    gelişme yazamaz. Kural testi `kurallar.mjs`.
  - Tarayıcısı yalnız `m`'sinde kendisi (ya da hesaba bağlanmadan önceki
    kaydı) olanları, kısıtsız kişileri (`kisiler.kisitli == false`) ve
    kendi kaydını, yapıyı, genel ayarı ve kendi ayar belgelerini dinler
    (`depo/firebase.ts → kayitBagla`). Planları, başlıkları, öbür
    muhabirleri hiç almaz.
  - Bu süzülü okuma da yalnız yenileri alır (kullanıcı: Firestore okuma
    faturasının tamamı okumaydı, "yalnız yenilerini okusun"; muhabir her
    açılışta kendi bütün kaydını baştan okuyordu): bir kez tam okununca
    (işaret kişiye bağlı, `suz:<uid>:<alan>` aynı `tam-okunan` listesinde)
    açılışta önbellekteki kendi belgeleri (`getDocsFromCache` aynı süzgeçle,
    paylaşılan tarayıcıda başkasınınki girmez), sunucudan yalnız `m` + `z`
    sorgusu. Kişiden kişiye mesaj herkeste böyle. Sorgu bileşik dizin ister
    (`firestore.indexes.json`, yayın işinin "Firestore dizinleri" adımı,
    başarısızsa yayını durdurmaz); dizin yoksa (`failed-precondition`) eski
    tam okumaya döner. Dinlerken listesinden çıkılan belge ("removed",
    bekleyen yazış değil) silinir. Tam yöneticinin erişim listesi
    düzeltmesi (`erisimiTazele`) fark koleksiyonunda `z` de yazar: yoksa
    muhabir kendisine sonradan açılan kaydı görmezdi. Emülatörle
    `testler/okuma-fark.mjs`.
  - Yazış: yalnız öneri, paket, takip, mesaj, hareket (listesinde adı
    kalan) ve kendi ayarları; kendi kişi kaydında kısıtı değiştiremez
    (birim, onay işareti yalnız kişi düzenleme yetkisiyle).
  - Sistemin yazışları (yarının planı, plan çiftleri) kısıtlı kişide
    çalışmaz (`App.tsx`): planı göremeyen boş plan yazardı.
  - Hesaba bağlanan muhabir yalnız gördüğünü taşır (`kendiKayitlariniTasi`);
    gerisini ve eski kaydın silinmesini tam yöneticinin tarayıcısı yapar
    (`bekleyenGecisleriTamamla`, açılışta ve kişi listesi değişince).
  - Tam yönetici açılışta erişim listelerini ve kişilerin `kisitli`
    işaretini kayıtla eşitler (`erisimiTazele`): listeden önce yazılmış
    belgeler ve öneriye sonradan bağlanan kayıt muhabire böyle görünür.
  - Paketin ya da önerinin muhabiri (önerinin masada gizliliği) değişince
    bağlı, kendisi değişmemiş belgeler (önerinin paketi, paketin ve önerinin
    hareketi, mesajı, tepkisi) listesi farklıysa aynı yazışta yeniden yazılır
    (`fark.ts → bagliDegisenler`); tam yöneticinin açılışını beklemez. Yalnız
    personel tarayıcısında: listesinden çıkan belgeyi kural muhabire
    yazdırmaz, toplu yazışın tamamı reddedilirdi. Saf test
    `testler/erisim-bagli.mjs` (`node testler/erisim-bagli.mjs`).

### Gerçek kipte prototip etiketi, örnek veri ve Örnek veriye…

- Gerçek kipte prototip etiketi, örnek veri ve "Örnek veriye dön" yok;
  çıkış tanıtıma döner. Firebase yapılandırması boşsa giriş ekranı nedenini
  yazar, demo etkilenmez.
