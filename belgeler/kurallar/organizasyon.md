# Organizasyon

> CLAUDE.md'den bölündü (30 Kasım 2026). Bu alanda çalışmadan önce oku. Yerini yenisine bırakmış eski kararlar ayıklandı; kalan bölümler geçerli kuraldır.

## İçindekiler

- Organizasyon
-   Birimler ve ünvanlar
-   Birimler ağaç
-   Yönetim kademesi
-   Birim kartındaki Düzenle birimin kendisini açar
-   Değişikliğin Plan ekibine etkisi
-   Plan ekibi
-   İç muhabir
-   Kişi formları
-   Dış muhabirin ünvanı şehrinden, kendiliğinden
-   Yerleşik birim ve ünvan silinmez, gizlenir
-   Ekranda birim ve ünvan adı birimAdi/gorevAdi, seçimler
-   Plan yetkileri
-   Hesaplar Kişiler'de
-   Kişiler
-   Bulma ve güvenli tayin
-   Yöneticiler süzgeci

## Organizasyon

- Organizasyon (`ekranlar/organizasyon/Organizasyon.tsx`, `#/organizasyon/<sekme>`;
  menüde Kullanıcılar'ın yerinde, eski adres Kişiler'i açar): kurumun
  yapısı veri (`yapi.ts`). Varsayılan yapı koddaki sabitlerin birebir karşılığı.

### Birimler ve ünvanlar

- "Birimler ve ünvanlar": her birim bir kart, ünvanları içinde kıdem
  sırasıyla (`BirimTanimi.unvanlar`; ör. Newsdesk'te Executive Producer,
  Program Editor, Senior Producer…). Ünvan yazılıp eklenir (başka birimdeki
  ünvanın adı yazılırsa aynı ünvan eklenir, çoğalmaz; benzeyenler kutunun
  altında düğme, `datalist` değil: Android'de klavye dili değişince klavyeyi kapatıyordu), oklarla sıralanır,
  kalemle adı (üç dilde) ve "muhabir ünvanı" işareti değişir, birimden çıkarılır
  (kişisi ya da durağı varsa çıkmaz). Seçimler (`unvanListesi(birim)`) ve
  Kişiler ağacı bu sırayı izler; birimin ünvanı yoksa bütün ünvanlar.
  Birim: ad üç dilde, gizle, sil. Hepsi taslakta düzenlenir (`Durum.yapiTaslaklari`, yönetici başına),
  "Yayınla" yeni sürüm açar (`Durum.yapilar`); Sürümler'de eskisi taslağa
  alınıp geri getirilir. Yalnız tam yönetici (`yetki.ts → yapiDuzenleyebilir`,
  kuralda `yapilar`/`yapiTaslaklari` yazımı); demoda kurgusal yönetici `yo3`
  (örnek kişi listesinin sonunda: örnek veri sıradan türüyor).

### Birimler ağaç

- Birimler ağaç (`BirimTanimi.ust`, derinlik serbest): iki kök, "Haber
  merkezi" (`KOK_MERKEZ`) ve "Dış muhabirler" (`KOK_DIS`); varsayılanda
  Input (Planlama, Newsdesk, News Gathering, Ekonomi), Output (Output,
  Script Editor, Media, Spor), Program, Grafik (grafik ekibi, yerleşik birim
  `grafik`, ünvanlar yönetici ve grafiker; kullanıcı: Input, Output gibi kendi
  müdürlüğü olan bölüm; onsuz yayınlanmış yapıda okurken eklenir, `yapi.ts →
  grafigiKur`; demoda kurgusal `gr1`), Yönetim ve Dış muhabirler › Muhabir.
  Script Editor dil denetmenlerinin birimi; dil durağının sorumlusu o.
  Sonradan yerleşik oldu: onsuz yayınlanmış yapıda okurken birim Output'un
  yanına, dil denetmeni ünvanı ve Output'a verilmiş dil durağı ona geçer
  (`yapi.ts → scriptEditoruKur`, `tamamla` içinde); Output'ta kalan dil
  denetmenlerini sistemin işi taşır (`eylemler.ts → dilDenetmenleriniTasi`,
  açılışta ve gerçek kipte tam yöneticinin tarayıcısında). Grup düğümünün
  ünvanı yalnız yöneticisininki (aşağıda). Birim penceresinde üst birim seçilir, oklar kardeşler arasında
  sıralar; her kartta "Alt birim ekle" (`data-alt-birim-ekle`; kullanıcı:
  alt birim eklemenin yolu bulunmuyordu, yalnız pencerenin seçimindeydi):
  pencere o birim üst seçili, çalışma biçimi üstünün (yerleşikse kendisi,
  değilse örneği) gibi açılır, ikisi de değişir. Test `testler/alt-birim.cjs`; altında birim olan silinmez (`orgAltBirimVar`). Yardımcılar
  `birimAgaci`, `ustBirimler`, `altindaMi`, `disMuhabirMi`. Eski yayın
  okunurken `tamamla` ağacı ve ekip görevlerini varsayılandan doldurur.

### Yönetim kademesi

- Yönetim kademesi (kullanıcı: kurumda Yönetim ayrı birim değil; en üstte
  kanalın müdürü koordinatör, altında Input, Output, Program, Creative ve
  müdürleri; "Yönetim" ayrı birim gibi görünüp karışıklık yapıyordu):
  müdür kendi grup düğümünde durur. Altında birim olan yerleşik olmayan
  düğüm kademe (`yapi.ts → kademeMi`); izinlerde "yonetim" sayılır
  (`izinBirimi`; izin listeleri, plan yetkileri, ana sayfa [yönetici
  paneli], menü bu adla kaldı, `yetki.ts → yonetimdeMi`). Düğümün kendi
  ünvanı müdürünki: Haber merkezi koordinatör, Input Input müdürü, Program
  Program müdürü, Grafik Grafik müdürü (`KADEME_UNVANLARI`); kademeye eklenen ünvan yönetici
  ünvanı, Output ve Creative'in müdür ünvanını kurum ekler. Ünvanı olan
  düğüm `grupMu` değil, kişi formlarında seçilir (yalnız kendi ünvanıyla).
  Sorumluluk ağaçtan (`yetki.ts → kademeKapsami`): altındaki bütün birimler,
  kolları `BIRIM_KOLLARI`'ndan; Planlama'yı kapsayan muhabirleri de; kökteki
  (koordinatör) her şey; müdür kolundaki ve altındaki masada duran paketten
  sorumlu (`paketKapsamda`). Ekonomi Output'a taşınınca Output müdürü
  kendiliğinden görür. Yönetim birimi gizli; önceden yayınlanmış yapıda
  okurken Yönetim'in ünvanları gruplara iner, Yönetim gizlenir
  (`yonetimiKademeyeKur`, `tamamla` içinde); kişileri sistemin açılış işi
  taşır (`eylemler.ts → yonetimiAgacaTasi`, `kademeHedefi`; gerçek kipte
  tam yöneticinin tarayıcısında da). Yöneticinin taslağı da okurken
  tamamlanır (`eylemler.ts → yapiTaslagi`, yayında `tamamla(taslak)`;
  `tamamla` sürüm 0'ı ayrıca geçmez): değişiklikten önce kaydedilmiş taslak
  Organizasyon ekranında eski hali gösteriyordu, kullanıcı "bende hiçbir şey
  değişmedi" dedi. Test `testler/yonetim-kademe.cjs`.

### Birim kartındaki Düzenle birimin kendisini açar

- Birim kartındaki "Düzenle" birimin kendisini açar; alt birim eklemenin
  işareti ayrı (`{ altBirimUst }`): birim kaydının da `ust` alanı olduğu için
  alt birimin (Muhasebe, Planlama…) "Düzenle"si "Alt birim ekle" açıyordu.

### Değişikliğin Plan ekibine etkisi

- Değişikliğin Plan ekibine etkisi (kullanıcı: burada yapılan değişiklik
  plan ekibi gibi başka yerleri de etkileyebilir, sonra sorup teyit al;
  kurallar `yapiEtkisi.ts`, pencere `Organizasyon.tsx →
  EkipEtkisiPenceresi`, `useTaslak(ben, true)`: birim kartı, birim ve ünvan
  penceresi): değişiklikten sonra her ekip görevinin kapsadığı kişiler
  önceki ve sonraki taslakla karşılaştırılır ("n kişi göreve girecek /
  çıkacak", adlarıyla); birime yeni giren ünvan, o birimin ünvanlarını
  tek tek seçmiş göreve eklensin mi diye işaretlenir. "Böyle kalsın" /
  "Seçilenleri ekle" ya da "Değişikliği geri al" (önceki taslağa döner).
  Etkisiz değişiklikte sorulmaz; Plan ekibi sekmesindeki düzenleme sormaz.
  Test `testler/org-etki.cjs`.

### Plan ekibi

- Plan ekibi (`organizasyon/EkipSekmesi.tsx`, `Yapi.ekipGorevleri`): Next
  Day ekibindeki görevler (منتج تنفيذي…) ve kuralları. Görev adı Arapça
  zorunlu; kural birim + ünvan seçimi (boşsa hepsi; birim seçimi altını da
  kapsar), pencerede kurala uyan kişi sayısı. Ekibe ekleme formu ve belge
  penceresi adayı `ekipAdayi(kisi, gorev)` ile süzer; sıra ve ad
  `ekipGorevListesi`/`ekipGorevAdi`. Belgede ekip üyesinin penceresinde
  kişi de değişir (`eylemler.ts → ekipKisiDegistir`; seçenekler görevin
  kuralına uyan, ekipte olmayanlar; görev ve vardiya kalır). Geçmiş plan yüklemesinde açılan kişi
  görevin kuralındaki ilk birim/ünvanla (`eylemler.ts → ekipKisisi`).

### İç muhabir

- İç muhabir: haber merkezindeki birimde "muhabir ünvanı" işaretli ünvan
  (`UnvanTanimi.muhabir`, `icMuhabirMi`). Plan ve paket muhabir seçicisinde
  (`MuhabirSecici`) dış muhabirlerden ayrı grupta; öneri, e-posta çağrısı
  ve yazışma seçicilerinde yok (`ic={false}`).
- Diğer personel: plan ve paket muhabir seçicisinin (`MuhabirSecici`, `diger` varsayılan `ic`)
  en altında "Diğer personel…" (kullanıcı: paket görevini haber merkezindeki herhangi birine de
  verebileyim). Seçilince aynı kutu birimlere göre gruplu bütün etkin personele döner (dış
  muhabir ve listedekiler tekrar etmez), başta "Muhabirlere dön". Muhabir olmayan biri seçiliyse
  kutu o listede açılır. Test `testler/diger-personel.cjs`.
- İç muhabirin ekranı dış muhabirinki gibi (kullanıcı; `yapi.ts → muhabirEkraniMi`): açılışta muhabir
  ekranı (kutucuklar, Yapılacaklar), muhabirin menüsü, alt çubuğu, Önerilerim, Takiplerim, Haberlerim,
  kısayolları; sayfa izni Yapılacaklar, Önerilerim, Takiplerim. Yalnız ekran: kısıtlı okuma ve
  yetkiler dış muhabirin (`birim === "muhabir"`), iç muhabir personel olarak okur. Kendi önerisini
  kendi adına açar (`yetki.ts → oneriGonderebilir`; önce izin birime baktığı için öneri sessizce
  gitmiyordu), takip de açar (`takipEkleyebilir`; Takiplerim yalnız kendi takipleri, `Takipler.tsx`), önerisinin sonucu ziline düşer. Gönderilemeyen
  öneri formda kalır, neden söylenir. Test `testler/ic-muhabir-oneri.cjs`, `testler/ic-muhabir-ekrani.cjs`.
- İç muhabir planları okur (kullanıcı: plan çıktılarını yöneticiler gibi görsün): menüsünde ve kutucuklarında
  "Planlar" (`#/planlar/<sekme>`, `ekranlar/PlanOkuma.tsx`): yarın, bugün, haftalık ve yaklaşan özel yayınlar,
  kurumun kağıdıyla, son haliyle (taslak dahil), düzenleme yok. Yönetim salonunun Planlar'ı aynı bileşen. İzin
  `sayfaGorebilir("planlar")` yalnız `icMuhabirMi`; dış muhabirde yok, kayıt ona sunucudan da verilmiyor. Test
  `testler/ic-muhabir-ekrani.cjs`.

### Kişi formları

- Kişi formları (davet, hesapsız, düzenle/tayin, kayıt bağlantısı) birim ve
  görevi `bilesenler/BirimSecimi.tsx`'ten alır: birim ağaç sırasıyla, ünvansız
  grup seçilemez (`grupMu`, `kisiBirimSecenekleri`; müdür ünvanlı kademe
  seçilir); görev yalnız birimin
  ünvanları, birim değişince birimin ilk ünvanına geçer (`birimeUygunUnvan`).
  Rol seçilmez, ünvandan gelir (`UnvanTanimi.yonetici`, "yönetici ünvanı";
  yerleşikte yönetici ve müdürler): yönetici ünvanına gelen yönetici,
  ayrılan personel olur, öbür tayinde rol değişmez (`unvandanRol`).

### Dış muhabirin ünvanı şehrinden, kendiliğinden

- Dış muhabirin ünvanı şehrinden, kendiliğinden: "<Şehir> muhabiri"
  (`muhabir-s-<şehir>`, `yapi.ts → sehirMuhabirUnvaniId`). Adı `gorevAdi`
  şehirden türetir, yapıda kaydı gerekmez; şehir sonradan eklense ya da adı
  değişse de doğru çıkar. Kişi düzenleme penceresinde ve "Kişi ekle"de
  (davet, giriş kodu, hesapsız; kullanıcı: eski yer ünvanları listesi ekleme
  formunda çıkıyordu) dış muhabire görev sorulmaz, şehir seçilir ("+ Yeni
  şehir…" de; altında çıkacak ünvan yazılı; davet şehri taşır, `Davet.sehir`,
  kayıt onunla kurulur; yeni şehir önce `eylemler.ts → sehirEkle`); öbür
  personelde şehir sorulmaz. Görev seçen öbür formlarda (kayıt bağlantısı,
  postadan kişiler) dış muhabirin seçeneği yalnız genel "Muhabir"
  (`BirimSecimi.tsx → UnvanSecenekleri`, `birimeUygunUnvan`), yer ünvanını
  şehri verir. Test `testler/giris-kodu.mjs` (emülatör). Şehir nerede değişirse (profil,
  düzenleme) ünvan da değişir (`yapi.ts → yerUnvaniUygula`; sistemin verdiği
  ünvan, yani genel "Muhabir" ya da `muhabir-…`; elle verilene dokunmaz).
  Eski kayıtları açılışta sistemin işi eşitler (`eylemler.ts →
  muhabirUnvanlariniEsitle`), gerçek kipte kişi listesi değişince tam
  yöneticinin tarayıcısı da. Önce ülkede tek muhabir varsa ülke adı
  veriliyordu; kurum şehri istedi. Excel aktarımı şehrin ünvanıyla açar.
  Kişiler sekmesindeki "Muhabirlere yer ünvanı ver" (`muhabirlereUlkeUnvaniVer`)
  yapıdaki eski yer ünvanlarını toplar. Yer birim değil ünvan: yetki ve
  ekranlar birimin "muhabir" olmasına bakıyor.

### Yerleşik birim ve ünvan silinmez, gizlenir

- Yerleşik birim ve ünvan silinmez, gizlenir; kişisi ya da durağı bağlı olan
  da (`birimEtkisi`; ünvanın kişisi ve durağı kartta sayılır). Birime özel davranış (Planlama planı
  yapar…) yerleşikte kalır; yeni birim seçilen yerleşik birim "gibi" çalışır
  (`BirimTanimi.ornek`, `izinBirimi`: sayfa ve işlem izinleri, ana sayfanın
  varsayılanı), örneksizse yalnız herkese açık sayfalar (`SAYFA_IZNI` `HERKES`;
  ana sayfa da bunlardan, `GenelAna`: yoksa örneksiz birimdeki kişi girince
  "erişimin yok"ta kalıyordu).

### Ekranda birim ve ünvan adı birimAdi/gorevAdi, seçimler

- Ekranda birim ve ünvan adı `birimAdi`/`gorevAdi`, seçimler
  `birimListesi`/`unvanListesi` (gizli olan yalnız şimdiki değerse görünür).
  `BIRIM_ADI`/`GOREV_ADI`'yı ekrana doğrudan yazma.

### Plan yetkileri

- Plan yetkileri (`organizasyon/PlanYetkileri.tsx`, `#/organizasyon/planlar`;
  Ayarlar › İş akışı kartından da): Next Day'i toplantıya götürme/taslağa
  alma, onay, onayı geri alma (`ndOnayGeri`: yanlış onaylanan plan toplantı
  aşamasına döner, onayla kabul edilen paketler kabullü kalır; varsayılan
  Planlama yöneticisi, tam yönetici kuraldan bağımsız her zaman; devredilmiş
  plan geri alınmaz, paketler üretimde); Weekly'yi toplantıya götürme/hazırlığa alma,
  toplantıda karar, kesinleştirme; Aylık'ın onayı ve hazırlığa alınması; özel yayının onayı (plana ekleme ve eski paket önerileri).
  Plan devri kalktığı için "devralma" adımı listede yok (kullanıcı: sekme güncel mi;
  Newsdesk ana sayfasında eylemi reddeden ölü "Planı devral" düğmesi de kalktı; kayıttaki
  `ndDevral` kuralı eski yapıyla uyum için tipte). Test `testler/plan-yetkileri.cjs`. Kural yapıda (`Yapi.planYetkileri`,
  taslak ve "Yayınla"; yoksa `VARSAYILAN_PLAN_YETKILERI`, bugünkü
  davranış): satırlar (birim alt birimleriyle ve örnek aldığı yerleşik
  birim "gibi", istenirse ünvan, "yalnız yöneticiler"; birimsiz satır
  bütün haber merkezi) ya da adıyla kişiler (`adimYetkilisi`). Kimseyi
  kapsamayan kural kaydedilmez, adım kilitlenirdi. Düğme de eylem de
  `yetki.ts → planAdimiYapabilir` sorar; `planOnayla`, `planDevral`,
  `haftalikKesinlestir` artık `IZINLER`'de yok (proje planının matrisi
  varsayılan kuraldan). Yetkisi olmayan planlamacı Weekly'de kimin
  kesinleştirdiğini görür (`AdimYetkilileri`). Plan içeriğini düzenleme
  (`planDuzenle`, `haftalikDuzenle`) ayrı, değişmedi.

### Hesaplar Kişiler'de

- Hesaplar Kişiler'de (kullanıcı: Hesaplar ve Kişiler aynı kişileri iki ayrı yerde
  gösteriyordu, fazlalıktı; aktivasyonu kişinin satırından yapmak istedi): Hesaplar
  sekmesi kalktı, `#/organizasyon/hesaplar` ve `#/kullanicilar` Kişiler'i açar
  (izni Organizasyon'unki). Hesap işleri `Kullanicilar.tsx → HesapIsleriSaglayici`
  bağlamında (davetleri bir kez dinler, pencereleri tutar): başlıkta "Kişi ekle"
  (davet, giriş kodu, hesapsız kişi aynı pencerede, `data-kisi-ekle-ac`) ve ⋯
  (Excel'den muhabir aktar, e-posta eşleştir, kayıt bağlantıları penceresi);
  kişinin satırında ⋯ (`KisiHesapMenusu`: hesaba bağla, bekleyen davetin kodu /
  yeni kodu / yeniden gönderimi / iptali, yeni kod, giriş koduna çevir, şifre yenileme bağlantısı, yetkiler,
  hesabı kapat/aç, sil; yalnız yetkili maddeler, gerçek kipte). Şifre yenileme
  (kullanıcı: kullanıcılara şifre yenileme bağlantısı gönderebileyim; `data-sifre-yenile`,
  `depo/firebase.ts → sifreYenilemeGonder`): açık, e-postalı hesapta (kod hesabının adresi
  posta almıyor, ona "Yeni kod"), onay sorularak Firebase'in şifre sıfırlama postası kişinin
  giriş adresine, davetinkiyle aynı şablon ve dönüş adresi; yetki adres değiştirmeninki
  (`epostaDegistirebilir` ve davet yetkisi; yöneticinin ve yetkilinin hesabına yalnız tam
  yönetici), kişi kendine de. Test `testler/sifre-yenile.mjs` (emülatör, `giris-kodu.mjs` gibi). Hesap durumu satırın tonunda
  (`hesapDurumu`): hesabı yok soluk (`.hesap-yok`), aktivasyon bekleyen sarımsı
  (`yeniEposta` ya da kişiye bağlı bekleyen davet), kapalı gri ve adı çizili;
  kod hesabında kullanıcı adı satırda. Kaydı henüz kurulmamış davet kendi biriminde
  ve ünvanında "aktivasyon bekleniyor" satırı (`DavetSatiri`, `data-davet`).
  Başlıkta süzgeç "Aktivasyon bekleyen · n" ve "Hesabı yok · n" (`data-org-hesap-suz`,
  `useAdimDurumu`; düz liste). Kullanım izi (kullanıcı: hangi kullanıcıların sistemi, hangilerinin
  uygulamayı indirip kullandığını tam yönetici anlasın; `kullanim.ts`): kişi açılışta kendi
  ayar belgesine yazar (`Durum.kullanim`, kişiye bağlı harita, kuralda `kendiAyari`; kısıtlı
  muhabir de; `App.tsx`, `eylemler.ts → kullanimYaz`): son görülme, ilk görülme, açtığı yol
  (tarayıcı, ana ekran uygulaması `display-mode: standalone`, Android uygulaması: yönlendiren
  `android-app://net.plannersflow.app`, ilk yüklemede sekmeye yazılır `kanalHatirla`), sistem
  (Android, iOS, PC; `cihazAlgila`, eski izde telefon/bilgisayar `cihazGorunumu`),
  şimdiye dek kullandığı yollar. Aynı gün aynı yol ve cihazla yeniden yazılmaz; bölmede,
  izlemede ve eşitlenmeden yazılmaz; ileriye dönük (geçmiş yok). Yalnız tam yönetici görür:
  satırda kısa "13 dk · Android" (kullanıcı: uzun satır telefonda sayfayı yana kaydırıyordu;
  uygulamayla girdiyse simgesi, yol ve tam zaman ipucunda) ya da "Hiç girmedi" (`KullanimSatiri`,
  `data-kullanim`; ağacın sütunu `minmax(0, 1fr)`, uzun satır sayfayı genişletmesin),
  süzgeç "Hiç girmemiş · n" ve "Uygulamayla giren · n" (`data-org-hesap-suz` girmedi/uygulama).
  Test `testler/kullanim.cjs`, kural `testler/kurallar.mjs`. Ayrı davetler tablosu kalktı. Test
  `testler/org-hesap.cjs`; gerçek kip emülatörle `testler/giris-kodu.mjs`.

### Kullanım ölçümü ve ısı katmanı

- Kullanım ölçümü (kullanıcı: nereler çok giriliyor, işler hangi yollarla yapılıyor, nerede takılınıyor;
  ısı haritası; teknik olmasın): `olcum.ts`. Dış araç (ekran kaydı) yok: Arapça plan metnini ve adları dışarı
  taşır. Kişi kimliği ve metin yok; günlük, birim ve cihaz sınıfı (telefon ≤ 600 px "m", masaüstü "d")
  düzeyinde sayaç: sayfa açılışı (`s`, yol kalıbı, kimlikler ":id"), tık (`t`, öğenin adı: `data-olcum` ya da
  ilk anlamlı `data-*` özniteliğinin ADI; değer ve yazı alınmaz; "?" düğme olmayan yere, "!" 1 sn'de 3. tık),
  iş (`i`, kişinin kaydettiği hareket tipi; `yazisDinleyicileri`, sistem işi değil), işin yolu (`y`, işten
  önceki 20 sn'de tıklanan öğe). Bellekte birikir, iki dakikada bir ve sayfa gizlenince tek yazış: gerçek
  kipte `olcum/<gün>~<birim>` (`increment`, `depo/firebase.ts → olcumDeposu`), demoda tarayıcı
  (`demoOlcumDeposu`). Kural: kişi yalnız kendi biriminin belgesini artırır (birim kişi belgesinden), okuyan
  tam yönetici, genel kuralın dışında (`kurtarma` da). Bölmede, izlemede, ısı katmanı açıkken ve kişi
  Ayarlar'dan kapattıysa (`OlcumAyari`, bu cihazda, varsayılan açık) sayılmaz; ilk açılışta bir kez bilgi.
- Pano `#/olcum` (`ekranlar/Olcum.tsx`, menüde Yönetim'de, yalnız tam yönetici): bugün / 7 / 30 gün, cihaz,
  birim; sayılar (açılış, iş, tık, telefon payı), en çok açılan sayfalar, en sık işler ve hangi düğmeden,
  sorun sinyalleri (düğme sanılan, arka arkaya basılan), dönemde açılmayan menü sayfaları.
- Isı katmanı (`bilesenler/IsiKatmani.tsx`): panodan sayfa seçilip açılır, sekmede açık kalır, gezilen her
  sayfada o sayfanın tıkları. Piksel değil öğe haritası (ekran boyu, sağdan sola, bölme sonucu bozmaz):
  aynı adlı her öğenin çevresinde renkli çerçeve (mavi az, kırmızı çok) ve köşede payı; büyük öğede (kart)
  dolgu yok; düğme sanılan yer kesik çizgili "?". Üstte şerit: sayfa, özet, cihaz, Kapat (44 px).
  Test `testler/olcum.cjs`, kural `testler/kurallar.mjs`.

### Kişiler

- Kişiler: birim ağacı → ünvan (sayılar alt birimleri de toplar), "Tayin et" (`kisiPozisyonu`; birim ya da ünvan
  değişince `kisiTayinEdildi` hareketi, kişiye bildirim).

### Bulma ve güvenli tayin

- Bulma ve güvenli tayin (kullanıcı: Organizasyon karmaşık, isim bulmak ve işlem
  yapmak zor; üç yönetici ajanıyla incelendi, `belgeler/organizasyon-brifing.md`,
  1. parti): Kişiler araması `arama.ts → kisiUyar` (ad üç dilde, e-postalar,
  birim, ünvan, şehir; hemze ve hareke fark etmez, Latin sözcük sonunda t/d aynı:
  Ahmet/Ahmed); arama varken ağaç yerine düz liste (`data-org-sonuclar`, satırda
  "Birim › Ünvan · Şehir", onay bekleyen rozetli). Birimler ve ünvanlar'da arama
  (birim ve ünvan adı üç dilde, `yapi.ts → birimAdiDilde`, `gorevAdiDilde`;
  yalnız uyan kartlar, uyan ünvan `.eslesti`). Kişi formlarında aynı adlı birim
  üstüyle ("Output › Output", `ayirtEdiciBirimAdi`). Birim değişince görev
  birimin yönetici olmayan ilk ünvanı (`birimeUygunUnvan`; ilk ünvan çoğu birimde
  "Birim yöneticisi", muhabir Spor'a tayinde sorulmadan yönetici oluyordu; davet,
  hesapsız kişi, kayıt bağlantısı ve postadan kişiler formları da birim seçilince
  ona geçtiği için kurumda gerçek kipte kişiler "rastgele" yönetici görünüyordu;
  geçmiş plan yüklemesinin açtığı ekip üyesi de, `eylemler.ts → ekipKisisi`);
  yöneticiye çıkış onay sorar, tayin hemen geçerli olduğu için bildirimde "Geri
  al" (önceki birim, ünvan ve rol, `kisiPozisyonu(…, { rol })`). Kökü, alt birimi
  ya da kişisi olan birimi gizlemek onaylı; taslağın ilk değişikliği "Taslağa
  eklendi, henüz yayınlanmadı" bildirir, taslak yokken sekmelerde "Yayında ·
  Sürüm n". Test `testler/org-bulma.cjs`.

### Yöneticiler süzgeci

- Yöneticiler süzgeci (kullanıcı: kurumda yönetici yalnız koordinatör, müdürler ve
  tam yöneticinin yetki verdiği kişi; eski formlar birim seçilince "Birim yöneticisi"
  veriyordu): Kişiler'in başlığında "Yöneticiler · n" (`data-org-yoneticiler`,
  `useAdimDurumu`), yönetici rolü, yönetici ünvanı ya da tam yöneticiliği olanlar düz
  listede; kademe dışındakiler (`yapi.ts → kademeDisiYonetici`: kademede değil, eski
  Yönetim'de değil, tam yönetici değil) önde ve işaretli, "Personele çevir" onayla
  (`eylemler.ts → yoneticiligiKaldir`: rol personel, yönetici ünvanındaysa birimin
  yönetici olmayan ilk ünvanı; tek yazış `kisilerPozisyonu`), bildirimde "Geri al".
  Kendiliğinden çevrilmez. Test `testler/org-yoneticiler.cjs`.

- Dış muhabirler tablosunda WhatsApp ikonu adın hemen yanında değil,
  hücrenin sonunda: ikonlar alt alta tek sırada durur.
