# Dünya masası (harita)

> Kullanıcı: muhabirler farklı yerlerde, bize akan bir haber akışı var; bunu
> harita üzerinde işleyelim, sunum yapalım, ileride toplantıyı haritadan
> yapalım. Gelen haberlerdeki olaylar, krizler, çatışmalar da haritada görülsün.
> Dört görsel taslak (A dünya masası, B toplantı sahnesi, C akan küre, D olay
> haritası) hazırlandı; kullanıcı "D ile A'yı birleştirerek başla, sonra
> sormadan B ve C'yi kur" dedi.

## Sayfa

- Adres `#/harita`, menüde "Dünya masası" (Planlama menüsünde ve yönetici
  menüsünde Yayın planları grubunun sonunda, eski menüde Planlama grubunda).
  Sayfa izni `SAYFA_IZNI.harita`: Planlama, Newsdesk, Newsgathering, Yönetim.
  Muhabir giremez.
- Parça ayrı yüklenir (`App.tsx → lazy`): harita (MapLibre), ülke verisi
  (world-atlas `countries-50m.json`, ayrı dosya, ~240 KB gzip) yalnız bu sayfa
  açılınca iner. Sokaklar OpenFreeMap'ten (ücretsiz, anahtarsız); servis cevap
  vermezse ülkeler kalır.
- Kural `src/harita.ts` (saf); ekran `src/ekranlar/harita/Harita.tsx`, harita
  `MasaHaritasi.tsx`, işaretler `isaretler.tsx`. Hiçbir şey saklanmaz: olaylar gündem akışından, muhabir ve iş
  kayıttan, her açılışta hesaplanır.

## Harita

- Sunumun haritası (kullanıcı: "bizim sunum haritasındaki gibi yap"): ortak taban
  `haritaTabani.ts` (lacivert palet, ülkeler, OpenFreeMap sokakları); toplantı
  sahnesi ve masa aynı tabanı kurar, renk ya da katman orada değişir. Masada ek
  olarak olayın yoğunlaştığı ülke boyanır, ülke ve şehir adları Arapça yazar.
- Elle gezilir (kullanıcı: bölgeye yakınlaşmak kolay olsun): sürükle, tekerlek, iki
  parmak, çift dokunuş, Shift ile kutu, +/−. Döndürme ve eğme kapalı. Hazır
  bölgeler `isaretler.tsx → BOLGELER` (Dünya, Bölge varsayılan, Levant, Körfez,
  Kuzey Afrika, Avrupa). Uçuş en çok 1,7 saniye (sahnenin 6–7 saniyesi izleyene).
- "Yer ara": ülke, şehir, kasaba ve mekân üç dilde (`harita.ts → yerAra`), yazarken
  çıkar; listede yoksa Enter ile OpenStreetMap'te (`sahneYeri.ts → mekanAra`).
  Bulunan yere iğne konur.
- İşaretler haritanın kabının içindeki SVG'de, konumları her karede elle; küme ve
  adlar kamera durunca. 34 pikselden yakın düğümler tek işaret (sayı = olay + iş),
  basınca üyelerin kutusuna yakınlaşır; seçili yer kümeye girmez. Bir yerde birden
  çok olay varsa işaretin köşesinde sayısı.
- Ekran kartı yoksa (`cokus`) aynı işaretler sokaksız SVG çizimde (`SokaksizCizim`).
- Adlar Arapça, önce sola sonra sağa denenir; ikisine de sığmazsa yazılmaz.
- Her işaretin 44 piksellik görünmez dokunma alanı var. Dokununca tarayıcının odak çerçevesi çizilmez
  (telefonda işaretin kutusunu siyah bir yumurtaya çevirip adı örtüyordu); klavyede ince mavi halka.

## Telefon

- Kullanıcı: telefonda aşırı kullanışsız ve takılıyor (ekranın yarıdan fazlası düğmeydi, harita küçük kalıyor, sayfayı
  kaydıran parmak haritayı oynatıyordu). Görüntüsünü onayladığı düzen, 760 piksel ve altında (`Harita.tsx`, `.hr-tel`):
  harita üst çubuktan alt menüye kadar; üstte "Yer ara" ve "Süzgeç" (görünüm, gün, katmanlar, saat, ülke; varsayılandan
  ayrılan seçim sayısı düğmede), altında bölge düğmeleri; +/− yok (iki parmak, çift dokunuş). Sayfanın kendisi kaymaz.
- Liste alttan çekilen çekmecede (`AltListe.tsx`): kapalı, yarım, tam; tutamak sürüklenir ya da basılır. Seçim çekmeceyi
  yarıma açar, kamera örtülmeyen alanı ortalar (`Ortu`), geri tuşu önce seçimi kapatır. Asistan düğmesi çekmece
  kapalıyken üstünde, açıkken gizli.
- Hafif çizim (`telefon`, `tabanKur → hafif`): keskinlik en çok 1,5, bina, park, akarsu, ray, pist çizilmez, ülke sınırı
  sadeleşir, nabız üç kez atar. Kaydırırken işaretler tek katman olarak taşınır, ölçek değişince tek tek. Küre de 1,5.
  Dört kat yavaş işlemcide kare 83 ms'den 33 ms'ye indi. Yeni katman ya da sürekli canlandırma eklerken burada ölçülür.
- Kilitlenme (kullanıcı: hâlâ takılıyor; 3000 haberle açılış 12,6 sn, her kayıt değişiminde 5–6 sn donuyordu): haberin
  sınıfı, imzası, olayı ve yeri bir kez hesaplanıp saklanır (`gundem.ts → siniflandir, imza, olaylariKur`, `harita.ts →
  olayYeri`); dönen `Olay` paylaşılır, üstüne yazılmaz. Harita kaydı `useSakinVeri`'den okur (`sakinVeri.ts`): okundu,
  mesaj, hareket gibi alanlar (`ILGISIZ`) onu uyandırmaz, telefonda ilgili değişiklik de parmak kalkınca geçer. Ölçüm çok
  haberle ve yavaş işlemciyle yapılır; demodaki on haberle bu görünmüyor.
- Test `testler/harita-telefon.cjs`, `testler/harita-sakin.cjs`.

## Yer: şehrin hangi bölgesi

- Kullanıcı: "bir gösteri şehrin hangi bölgesinde olduysa orada işaretlensin". `olayYeri` önce şehri bulur, sonra
  haberde geçen mekânı (`mekanlar.ts`: ~110 hastane, meydan, kamp, sınır kapısı, havalimanı, kurum; ~105 kasaba).
  Konumlar OpenStreetMap'ten bir kez alınıp gözden geçirildi, ağsız kullanılır.
- Mekân haberin şehrine 60 km'den uzaksa sayılmaz ("إسطنبول … الأزهر" İstanbul'da kalır). `sehirli` mekân ("ساحة
  التحرير") şehri yazılmadan sayılmaz; `kurum` ("البيت الأبيض") yalnız "في، أمام، قرب" gibi sözden sonra yerdir.
- Listede olmayan mekân ("ملعب …"), köy ("بلدة …") ve İngilizce "X Square/Hospital" sonradan aranır
  (`sahneYeri.ts → olayMekani`): bir açılışta ilk 15 olay, saniyede bir istek, sonuç (bulunamayan da) tarayıcıda
  saklanır, dışarı yalnız yerin adı gider.
- Başka anlamı olan ad yalın yazılmaz (`mekanlar.ts` başındaki liste); "الحد الأقصى", "طوفان الأقصى" Kudüs değildir.
- Panelde yerin nereden bilindiği: mekân, şehir ya da ülke düzeyi. "YER /" yazısında mekânın değil şehrinin adı
  (`yerSehri`).

## Yerin okunması (haberden, yapay zekâyla)

- Kullanıcı: muhabir "şurada bir olay oldu" deyince haritada tam orada görünsün; küçük modelle, günde en çok 1000 haber.
- Model yalnız adı okur (`worker/src/harita-yer.ts`, `/harita-yer`, en çok 10 haber): tür, Arapça ve İngilizce ad, şehir,
  bölge, ülke. Koordinat istenmez, uydurma nokta gerçek sanılır. Konum önce hazır listeden (`harita.ts → adliYer`, ülkesi
  tutmalı), sonra OpenStreetMap'ten (`sahneYeri.ts → okunanKonumu`): aynı adlılardan şehrine ya da bölgesine yakın olan;
  hiçbiri uymuyorsa şehrinin ya da bölgesinin çevresi (`Yer.cap`, km): haritada geniş daire, listede "Yer yaklaşık".
- Kurallar `src/haritaYeri.ts` (saf), iş ve saklama `src/haritaYerVeri.ts`. Sıra: elle konan → okunan → ad listesi
  (`olayYeri`, okunmamışsa ya da özellik kapalıysa). Okuma "yer yok" dediyse ad listesine dönülmez.
- Her hat haberi bir kez okunur; gündemden yalnız yeri listede bulunamayan ağır ve gelişen olayın son haberi. Metin olay
  arşivinin kırptığı özetten değil hattın kendisinden (yer çoğu kez ikinci cümlede). Telefon ve e-posta gitmez
  (`kisiselsiz`); muhabirin şehri yalnız aynı adlı yerleri ayırmak için gider.
- Sonuç herkes için Firestore `haritaYerleri`: `g-<gün>` (v okunan, e elle; anahtar haberin özeti, metin saklanmaz),
  `k-<ay>` (ad → konum), `elle` (öğretilen adlar). Yalnız harita açılınca okunur, dinlenmez. Gün belgesi 40 günde silinir.
  Belge okunamadıysa kapıya sorulmaz: aynı haber yeniden ücretlenirdi. Demoda tarayıcıda; okuma yalnız testte
  (`window.__haritaYerModeli`).
- Elle düzeltme olay panelinde (`YerDuzelt`): yer aranır ya da haritaya dokunulur. "Bu ad hep burada" yalnız adın yeri
  bulunamamışken önseçili: Ramallah okunmuş haberi köye taşımak bütün Ramallah haberlerini oraya götürmesin. Geri alınır.
- Yeri hiç bilinmeyen hat haberi listede "Yeri belirsiz" (gündeminki eskisi gibi haritaya girmez). Kayıtta olmayan ülkedeki
  olayda `ulke` boş; nokta konur, ülke kartı yok.
- Ayar: Ayarlar › Yapay zeka › "Haritada haberin yeri" (yapay-zeka.md). Testler `testler/harita-yer.cjs`,
  `testler/harita-yer-gercek.mjs` (emülatör).

## Katmanlar (açılıp kapanır, seçim tarayıcıda `trt-planlama-harita`)

1. **Olaylar** (yalnız gündemi görebilene: `gundemGorebilir`; görmeyenin
   haber taraması da yapılmaz, `useGundemHaberleri(etkin)`; sayfa açıkken on dakikada bir tazelenir).
   - Kaynak gündem takibinin olayları (`olaylariKur`) ve olay arşivi (aşağıda,
     Zaman); pencere 24 saat, 3, 7 ya da 30 gün.
   - Yer metinden (`olayYeri`): başlıklarda geçen yer adı (yerleşik şehirler ve
     `EK_YERLER` ile `KASABALAR`, Arapça ve İngilizce, `icerir` sözcük sınırıyla);
     en çok başlıkta geçen, eşitse kasaba (daha belirli), sonra "في / in" ile
     geçen ("Gaza talks in Cairo" Kahire'de), sonra ilk geçen.
     Başlıkta yoksa özet, sonra kayda eklenen şehir. Hiç yoksa konunun ülkesi:
     ülke düzeyi, nokta konmaz, ülkenin ortasında kesik halka ve sayı.
   - Başka anlamı olan adlar listeye yazılmaz ("صور" resimler, "الأبيض" beyaz).
   - Derece `olayDerecesi` (gündemin ağırlığı: ≥11 ağır, ≥6 gelişen, gerisi
     izlenen); renk ağır kırmızı, gelişen beyaz, izlenen içi boş. Büyüklük
     kaynak sayısı. Son bir saatteki olay nabız atar.
   - Tür `olayTuru` (`metinTuru`) sözcüklerle, sırayla: afet, gösteri, çatışma,
     insani, toplantı, faaliyet, diğer (kullanıcı: çatışma, toplantı, gösteri,
     faaliyet haritada ayrı biçimde). Gösteri çatışmadan önce (gösteride ölü
     olsa da olay gösteri); "مسيرة" insansız hava aracı da demek, yalnız
     "مسيرة احتجاجية" gösteri. Eski "siyasi" toplantı ile faaliyete ayrıldı.
     Her türün simgesi (`TUR_SIMGE`) işaretin içinde, listede, süzgeçte ve
     lejantta; renk türü değil derecesini söyler.
   - Ülke boyama `sicakUlkeler`: puan (ağır 3, gelişen 2, izlenen 1) ≥3 hafif,
     ≥6 koyu; tek izlenen olay boyamaz.
   - Son dakika şeridi: son bir saatte gelen ağır ya da gelişen en yeni olay.
   - **Muhabir hatları** ikinci kaynak (kullanıcı: WhatsApp'taki muhabir takiplerini de haber kaynaklarına ekle;
     `haritaKaynak.ts`), ayrı katman düğmesi; WhatsApp sayfasını görebilene (gündemi görmeyen planlamacıda da).
     Neyin haber olduğu haber sitesinin kuralı (`haberParcalari`). Aynı olayı gündem de yazdıysa tek olayda
     birleşir. İşaretin köşesinde yeşil nokta, listede "Muhabir hattından" çipi ve süzgeci. Yeri metinden çıkmayan
     haber yazan muhabirin ülkesinde. Kaynak satırı `#/takipler/hatlar`'a açılır; "Oku" ve "Muhabire at" yalnız
     gündem haberi varsa. Grup yazışması olay arşivine yazılmaz. En çok 7 gün okunur.
2. **Muhabirler**: aktif muhabir kendi şehrinde eşkenar dörtgen. Hal:
   izinde (`kisiBugunDurumu`), sıra onda (`muhabirDurumu.sende`, amber),
   görevde (onaylı ya da üretimde paketi var, mavi), boşta (içi boş).
3. **Plan**: aralık Bugün / Yarın · Next Day / Bu hafta · Weekly.
   - Paket: onaylı, üretimde, teslim; günü planının günü, yoksa son tarih, yoksa
     teslim günü; yeri paketin şehri.
   - Canlı yayın: günü; yeri muhabirinin şehri (canlının şehri kayıtta yok).
   - Karar bekleyen öneri (yeni, değerlendiriliyor, düzeltme): her aralıkta;
     yeri muhabirinin şehri.
   - Açık takip: günü aralıkta, günsüz ya da geçmişte kalmış (Yarın hariç).
   - Kayda eklenen şehrin konumu yok: ülkesinin ortasına, panelde "yaklaşık".

## Zaman (olaylar zamana bağlı kalır)

- Kullanıcı: olaylar haritada zamana bağlı kalsın, güncellensin. Gündem
  haberleri tarayıcıda bir hafta (`haberleriSakla`); olay arşivi otuz gün
  (`olayArsivi.ts`, kural `harita.ts → olayArsivle`). Her açılışta bu haftanın
  olayları arşive katılır: kimliği ya da bir haberi ortak olan eski kayıt
  yenisiyle değişir (güncellenir), gerisi yaşlanır; en çok 600, haber başına 8.
  Kişinin tarayıcısında, kayıt değil; sunucu fazında aynı kural ortak tutulur.
  Demoda arşiv yazılmaz, kurgusal eski olaylar (2–26 gün) konur.
- Yaşlanma `olayYasi`: bir günden, üç günden, bir haftadan eski olay solar
  (saydamlık .8, .6, .42). Listede bugünkü olay saatle, eskisi günle.

## Yaklaşan (takvim ve ajanda)

- Dördüncü katman "Yaklaşan": önümüzdeki 7 gün (`yaklasanOlaylar`). Takvimde
  kişinin görebildiği faaliyetler (tekrarlar açılmış; özel gün, yıl dönümü,
  görevlendirme ve özel yayın hariç) ve gündemi görenin ajandası.
- Yer kaydın şehrinden ya da yerinden, yoksa başlığından (`metinYeri`, olay
  yeriyle aynı ad listesi); faaliyette yer bulunmazsa ülkesi (yalnız ülke
  kartında). Tür faaliyetin türünden (zirve, toplantı, ziyaret toplantı; gerisi
  faaliyet), ajandada başlığın sözcüklerinden.
- Haritada: yalnız yaklaşanı olan yerde kesik mavi halka ve simge; olayı ya da
  işi olan yerde dışta kesik halka. Listede "Yaklaşan" sekmesi (gündemi
  görmeyen planlamacıda da); satıra basınca yerin paneli, kaynak çipi takvime
  ya da ajandaya götürür.

## Ülke kartı

- Uzak görünümde kayıttaki ülkeye basınca (`ISO_ULKE`; sokak ölçeğinde ülke seçilmez) ya da üst çubuktaki ülke
  seçicisiyle (haritada bir şeyi olan ülkeler, olay sayısına göre) ülke kartı
  açılır; harita ülkenin en büyük parçasının kutusuna yakınlaşır
  (`cizim.ts → ulkeSiniri`), ülke vurgulanır.
- Kart (`ulkeOzeti`): türlere göre sayılar, muhabirlerimiz (hal), işlerimiz,
  yaklaşanlar, olaylar (şehirdekiler ve ülke düzeyindekiler), son 30 günde
  tamamlanan paketlerimiz (en çok beş).

## Haberin görseli

- Kapı akıştan haberin fotoğrafını da okur (`worker/src/rss.ts → gorselAdresi`:
  media:content, media:thumbnail, resim türündeki enclosure, özetteki ilk
  resim; Telegram'da mesajın fotoğrafı). Yalnız https, 600 karakter.
- Olay panelinde ilk görsel (`HaberGorseli`): tembel yükleme, yönlendiren adres
  gönderilmez, yüklenemezse yer kaplamaz. Toplantı sahnesi de kullanır.

## Kapsam (olay × plan × muhabir)

- Sıra: **Planda** (gündemin "planda var" kuralı `bizdeki`, ya da olayın
  yerinde veya 40 km içinde `YAKIN_KM` aralıkta paket/canlı) → **Takipte** (o
  yerde açık takip) → **Fırsat** (500 km `FIRSAT_KM` içinde izinde olmayan
  muhabir var ve olay ağır ya da gelişen) → **Muhabirimiz yok**.
- 1200 km denendi: 18 olayın 16'sı fırsat çıkıyordu.
- Fırsatta haritada muhabirden olaya kesik amber çizgi; listede "Muhabir yakın
  · planda yok" süzgeci.

## Liste ve paneller

- Sağda (telefonda çekmecede) iki sekme: Olay akışı (derece, ağırlık, yenilik
  sırası; tür süzgeci ve fırsat süzgeci) ve Şimdi ne oluyor (işi olan yerler,
  iş sayısına göre; başında muhabirler halleriyle).
- Satır "YER / başlık" tek içerik parçası; başlık Arapça değilse yer alt
  satırda.
- Olay paneli: derece, tür, ilk–son saat; yerin nereden bulunduğu (şehir ya da
  ülke düzeyi); son 72 saatin 6 saatlik gidişi (son 12 saat öncekinden çoksa
  "Yükseliyor"); kaynak haberler; kapsam ve en yakın muhabir (mesafe).
  Eylemler gündemdekiyle aynı: Muhabire at (fikra), Öneriye çevir, Oku.
- Şehir paneli: muhabirler (kişi kartı, hal), işler (bağlantı), olaylar.
- Telefonda lejant bir düğmenin arkasında. Lejantta türlerin simgeleri,
  yaklaşan ve soluk eski olay.
- Testler `testler/harita.cjs`, `testler/harita-zaman.cjs`.

## Toplantı sahnesi (taslak B)

- Next Day toplantısı haritada (`ekranlar/harita/Sahne.tsx`, ayrı parça).
  `#/nextday/:id/sahne` TV ya da projeksiyon için: kabuğun üstüne tam sayfa,
  koyu lacivert; "Tam ekran" düğmesi tarayıcının tam ekranı. `#/nextday/:id/kumanda`
  telefon için: büyük ileri/geri, Kabul/Reddet, küçük harita, sıradaki madde.
  Toplantı ekranının üstünde "Sahne" (yeni sekmede) ve "Kumanda".
- Maddeler (`harita.ts → sahneOgeleri`) belgenin sırasıyla ve bütün toplantı
  (kullanıcı: yalnız paket önerileri değil, haber toplantısının bütün sunumu
  buradan; başlıkların mekânları var, gelişmeler haritada, harita ve görselle
  desteklensin): her başlık için önce başlık (dosya) kartı (`pb:`), sonra
  gelişmeleri (`g:`), PKG'leri (paketin kimliği; toplantı ekranında seçilen
  paket sahneye yazılır), canlıları; başlıksızlar sonda. Hazır (stoktan)
  paket karar konusu değil, sahnede yok. Reddedilen PKG iptal olur, belgeden
  çıkar; sahnede yerinde "ret" kalır (başlığı duruyorsa). Başlık, gelişme ve
  canlıda karar yok ("yok").
- Yer: gelişmede "YER /" başından (`metinYeri`), bulunamazsa dosyanın yeri;
  dosyanın yeri ilk yerli gelişmesi ya da paketi, yoksa başlığın ülkesinin
  ortası (`ulkeYeri`, yaklaşık).
- Başlık kartı (`Sahne.tsx → DosyaGovdesi`): gelişme, PKG, LIVE sayıları;
  sahadaki muhabirler; gündemi görebilen kişide dosyanın son 72 saatteki
  olayları (`planBaslikOlaylari`: gündemin "planda var" ölçüsü, iki ortak
  sözcük, ama yalnız bu plana; sözcükle düşmeyen olay ülkesi başlığın ülkesi
  olan başlığa): türlere göre sayılar, zaman şeridi (72 saat önce → şimdi,
  türün simgesiyle), son üç olay, haber yoğunluğu (12 dilim, "Yükseliyor").
  Haritada dosyanın bütün noktalarına yakınlaşılır; dosyanın yeri kesik
  halkayla, olaylar türünün simgesiyle (renk derece).
- Gelişme kartı: "YER / metin", başlığın adı, sahadaki muhabirler, saat;
  aynı yerdeki gündem olayları (en çok iki). Haritada gelişme noktaları yalnız
  kendi dosyası gösterilirken (açık mavi).
- Görsel (`maddeGorselleri`, `SahneFotografi`): her madde için sıra muhabirin
  görseli, haber fotoğrafı (dosyanın aynı yerdeki olayı), Wikimedia Commons
  arşivi (`sahneYeri.ts → arsivGorselleri`: mekân, şehirdeki faaliyet, şehrin
  görünümü; çatışma, afet ve insani olayda faaliyet aranmaz, eski fotoğraf o
  olay sanılır; harita, bayrak, logo elenir). Görsel kartın dışında, noktanın
  hemen üstünde; etiketi (Muhabirin görseli / Haber fotoğrafı / Arşiv) ve
  arşivde yıl, sahibi, lisans. "Başka görsel" ile değişir (seçim tarayıcıda
  `trt-planlama-sahne-gorsel`), gizlenir.
- Gündem haberleri plan metnine karışmaz (kullanıcı): kartta yalnız planın
  metni; haberler ayrı renkli "Gündemden · son 72 saat" panelinde, kaynak ve
  GMT saatiyle.
- Gündemi göremeyen kişide (izin kuralı) sahne başlık, gelişme ve öneri
  görselleriyle çalışır; olay katmanı yok.
- Gösterilen madde kayıtta (`NextDayPlan.sahne`, `eylemler.ts → sahneSec`):
  sunucunun toplantı ekranında seçtiği paket, sahnede ← → ya da kumandada
  ileri/geri; TV, telefon ve sunucu ekranı başka cihazlarda da aynı maddeyi
  gösterir. Yazan `planDuzenle` ya da `paketDegerlendir` yetkisi olan;
  yetkisiz izleyici kendi ekranında gezer, kayda yazmaz. Gösterim olduğu için
  hareket kaydı yok; geri al da onu görmez (`geriAl.ts → IZ`: seçim adım
  açmaz, geri alma onu çevirmez).
- Karar bugünkü eylemlerle, onay sorularak (`paketDurum` onaylandı,
  `paketReddet`), yalnız toplantıdaki planda ve `paketDegerlendir`le;
  kararla sonraki maddeye geçer. Sahnede klavye 1 kabul, 4 ret (toplantı
  ekranıyla aynı).
- Harita (`SokakHaritasi.tsx`, MapLibre, ayrı parça): dünyadan sokağa tek
  harita, zıplamadan (kullanıcı: "Berlin'e, oradan olayın yerine insin, oradan
  fotoğraf gelsin"). Uzakta bizim ülke çizimimiz, şehre inince OpenFreeMap
  sokakları (ücretsiz, anahtarsız) koyu lacivertte belirir; servisin sınırı ve
  ülke adı çizilmez, yalnız Arapça adı olan semt yazılır; kaynak satırı
  "OpenFreeMap © OpenMapTiles · OpenStreetMap". Uçuş 6–7 saniye, uzaklık
  arttıkça 7'ye yakın (`cizim.ts → ucusSuresi`; kullanıcı: 1–2 saniyede
  izleyen bölgenin dünyada nerede durduğunu takip edemiyor). Konu değişince
  kart (okunacak metin) ve özet hemen gelir, uçuşu beklemez (kullanıcı);
  karar tuşları da hemen çalışır. Görsel kamera varınca gelir, uçuşu örtmesin
  (süre sayılır, `moveend` beklenmez: arka sekmede kareler durur). Değişiklik yalnız
  sahnede; Dünya masası ve akan küre eski çizimde.
- Odak (`sahneYeri.ts → odakBul`): metinde mekân (مطار، ميدان، بوابة…) varsa
  oraya, yoksa şehrin merkezine; tahmini nokta gösterilmez. Kayıtta olmayan
  yer OpenStreetMap ad aramasından (Nominatim; kural: saniyede en çok bir
  istek, sıraya girer; sonuç `trt-planlama-sahne-yer`'de saklanır). Dışarı
  yalnız yerin adı ve konu sözcüğü gider, planın metni asla (test bakar).
  Listede olmayan yazılı yer bulunamazsa ülke düzeyinde kalınır, dosyanın
  şehrine inilmez. Şerit ve satırlar gelişmenin yazılan yerini gösterir
  (`maddeYeri`), kartla aynı.
- Yedekler: sokak servisi cevap vermez ya da karolar gelmezse ülke haritasıyla
  sürer (bölgeye kadar iner); WebGL yoksa eski SVG çizim (`cokus`). Kart sağda (telefonda altta):
  PKG PROPOSAL / PKG / LIVE, "YER / başlık", muhabir (Arapça adı), durum,
  teslim saati (GMT). Üstte karar sayacı ve GMT–İstanbul saati, altta
  madde şeridi (karar noktalı) ve Özet.
- Özet (son madde): "{k} paket kabul edildi, {m} muhabire görev gidecek, {b}
  karar bekliyor"; kabul edilenler, bekleyenler, reddedilenler. Haritada aynı
  yer tek işaret (en iyi karar, sayı), adlar çakışmadan; kartın altına düşen
  ad yazılmaz. Noktalar ekranın sol yarısına sığdırılır.
- Renkler koyu zeminde durum renklerinin açık tonu (kimlik.md): tamam
  #32D583, ret #F97066, bekliyor #FDB022.
- Testler `testler/nd-sahne.cjs`, `testler/sahne-toplanti.cjs`,
  `testler/sahne-harita.cjs` (dış servisler taklit; ağsız, WebGL'siz yedek).

## Akan küre (taslak C)

- Dünya masasının ikinci görünümü: üstte "Harita / Akış" (`ekranlar/harita/Kure.tsx`).
  Küre canvas'ta (d3-geo ortografik); kara verisi hafif (world-atlas `land-110m.json`,
  ~21 KB gzip, ayrı dosya). Boşta İstanbul çevresinde hafif salınır (bölge hep
  görünür, tam dönmez), sürüklenince durur; sürükle döndür, tekerlek ve iki
  parmak yakınlaştır (0,8–8 kat). Hareket azaltma tercihinde salınım, ışık ve nabız yok.
- Akış (`harita.ts → akisOlaylari`): şehri olan (İstanbul dışı, yay olmaz)
  paket; videosu pencerede gelen (`videoZamani`, yoksa `muhabirTeslimi`) ya da
  videosu yokken teslimi pencerede olan. Taslak ve iptal yok. Yay büyük daire
  boyunca İstanbul'a (`MERKEZ`).
- Durum (`akisDurumu`): teslim (tamamlandı); gecikmiş (video planlanan
  teslimden 15 dakikadan geç geldi ya da gelmedi ve teslim geçti); işlemde
  (video geldi); beklenen (video yok; kesik yay). Renk anlam taşır: teslim
  yeşil, gecikmiş amber, işlemde nötr, beklenen kesik; seçili tek mavi.
- Son üç saatte gelen videoda yay boyunca ışık akar, şehirde nabız atar.
  Aynı şehir tek nokta (büyüklük paket sayısı); adlar çakışmadan.
- Pencere Gün (bugün 00–24) ya da Hafta (Cumartesi–Cuma, haftalık akışın
  günü). Zaman kaydırıcısı: üstünde dilim yoğunluğu (saat ya da gün),
  "şimdi" kesik çizgi; kaydırınca küre, sayılar ve akış günlüğü o ana göre
  (beklenen hep görünür). Oynat pencerenin başından şimdiye 8 saniyede.
- Akış günlüğü (sağda, telefonda altta): saat, muhabir, PKG, durum, "YER /
  başlık"; paketin sayfasına gider. Küredeki şehre basınca günlük o şehre
  süzülür (sürükleme seçmez).
- Sunum: Weekly toplantısının açılışı, koyu tam sayfa (Esc kapatır): küre ve
  bu haftanın paket, şehir, muhabir sayısı; durum dağılımı; en yoğun beş
  şehir; gün gün yoğunluk (bugün açık, gelecek kesik).
- Test `testler/harita-akis.cjs`.
