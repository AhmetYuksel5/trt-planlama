# Yapay zeka ve asistan

> CLAUDE.md'den bölündü (30 Kasım 2026). Bu alanda çalışmadan önce oku. Yerini yenisine bırakmış eski kararlar ayıklandı; kalan bölümler geçerli kuraldır.

## İçindekiler

- Yapay zeka
-   **Kapı
-   Kişi kaydı kapıda önbellekte
-   **Ayar kapının KV deposunda, Firestore'da değil:**…
-   **İstemci
-   **İlk özellik Kısalt:** Next Day gelişme formunda, haftalık…
-   **Biçimle**
-   **Haber değeri**
-   **Son gelişmeler**
-   **Asistan**
-   **İmla denetimi**
-   **Arapça düzelt**
-   **Doğal yazım**
-   Ayarlar'da her özelliğe yöneticinin yönergesi
-   **Dağıtım:** .github/workflows/yz-yayin.yml. Gizli değerler
-   **Testler:** cd worker && npm test

## Yapay zeka

- Yapay zeka (`belgeler/yapay-zeka.md`): Cloudflare Workers'ta yapay zeka
  kapısı (`worker/`, `yz.plannersflow.net`); veritabanı Firebase'de kalıyor.

### Haritada haberin yeri

- `haritaYer` (harita.md › Yerin okunması): kendi ucu `/harita-yer`. Ayarı hiç yazılmamışken de açık (kullanıcı onayladı):
  ilk etkin Claude sağlayıcısı, modeli `claude-haiku-5-5`, günde 1000 haber (`ayar.ts → HARITA_VARSAYILAN`; ekrandaki
  karşılığı `YapayZeka.tsx → varsayilan`). Model sağlayıcınınkinden ayrı seçilir (küçük, orta, büyük).
- Sınır kişi başına değil kurum toplamı ve haber sayısıyla. Sayaç önbellekte, KV'ye onda bir yazılır (KV günde 1000 yazma,
  bir dakika eski değer). Çağrıdan önce artar. Kısıtlı kişiye kapalı.
- "Örnek mesajlarla dene": 18 kurgusal mesaj eski ve yeni yöntemle yan yana, hiçbir şey saklanmaz; kayıtlı modelle.

### **Kapı

- **Kapı (`worker/`):**
  - Firebase oturum belgesini Google'ın açık anahtarlarıyla doğrular
    (`dogrula.ts`).
  - Kişi kaydını Firestore REST'ten kişinin kendi oturumuyla okur
    (pasif, `hesapYoneticisi`, birim).
  - Sağlayıcıyı çağırır (`saglayici.ts`): Claude resmî SDK'yla (düşük
    effort, destekleyen modelde `fallbacks: "default"`), öbürleri OpenAI
    uyumlu uçla.

### Kişi kaydı kapıda önbellekte

- Kişi kaydı kapıda önbellekte (`index.ts → kisiGetir`, Cache API, 10 dakika
  taze): her istekte Firestore'dan okuyordu, ücretsiz planın günlük okuma kotası
  dolunca (429) posta ve yapay zeka bütünüyle kilitleniyordu. Firestore kota,
  sunucu ya da bağlantı yüzünden yanıt vermezse son 24 saatte okunmuş kayıt
  kullanılır; "pasif" ve bulunamayan kişi önbelleğe girmez. Önbellekte kaydı
  olmayan kişiye kotada `hata: "kota"` (503); ekran "kapıya ulaşılamadı" yerine
  kotanın dolduğunu ve yenilenme saatini yazar (`yz.ts → kapiHatasi`,
  `dil.ts → kapiKota`; kota ABD Pasifik gece yarısı, İstanbul 11:00/yazın 10:00).

### **Ayar kapının KV deposunda, Firestore'da değil:**…

- **Ayar kapının KV deposunda, Firestore'da değil:** sağlayıcılar,
  anahtarlar, uç nokta adresleri, özellikler (açık, sağlayıcı, birimler,
  kişi başına günlük sınır).
  - Firestore'u her etkin kişi yazabildiği için adres oradan okunsaydı
    anahtar başka sunucuya yönlendirilebilirdi.
  - Model sağlayıcının listesinden seçilir (`/modeller`, "Modelleri getir";
    formdaki yeni anahtar yalnız o istekte kullanılır). Kayıtlı anahtar yalnız
    kayıtlı adrese ve türe gider; istekteki adres yalnız yeni anahtarla. Hata metinleri
    sağlayıcının kendi iletisiyle (`ayrinti`).
  - Claude sağlayıcısında isteğe bağlı "Çalışma alanı kimliği"
    (`Saglayici.calismaAlani`): anahtar Console'da bir çalışma alanına bağlı
    değilse Anthropic `anthropic-workspace-id` başlığını istiyor (400);
    kapı onu sohbete ve model listesine ekler (`saglayici.ts →
    claudeIstemcisi`, SDK `defaultHeaders`). Gizli değil; yalnız harf,
    rakam, `-`, `_` (başlığa başka şey sızmasın).
  - Beklenmeyen hata (KV yazışı reddedildi…) de izin başlığıyla `kapi` ve
    nedeniyle döner (`index.ts → isle`): Cloudflare'in kendi 500'ünü
    tarayıcı okuyamıyor, ekran "kapıya ulaşılamadı" diyordu. Ayar
    kaydetmede ekran kodu ve ayrıntıyı olduğu gibi yazar.
  - Anahtar yalnız yazılır, ekrana son dört hanesi gelir. Anahtar alanı
    gönderilmezse eskisi kalır, boş metin siler (`ayar.ts →
    ayarBirlestir`).

### **İstemci

- **İstemci (`src/yz.ts`):** `useYz(ozellik)` (açık mı, kalan hak),
  `yzCalistir`; tam yöneticiye Ayarlar › Yapay zeka (`ekranlar/
  YapayZeka.tsx`, yalnız gerçek kipte; demoda durum satırı).
  - Kapıya ulaşılamazsa özellik görünmez.
  - Demoda kapıya gidilmez, "Kısalt" ilk cümleyi verir.

### **İlk özellik Kısalt:** Next Day gelişme formunda, haftalık…

- **İlk özellik "Kısalt":** Next Day gelişme formunda, haftalık kalem ve
  ana dosya formunda (`bilesenler/YzKisalt.tsx`).
  Sonuç forma gelir, kişi kaydeder; "Önceki metin" geri alır. Belgede
  (Next Day gelişmesi, haftalık kalem ve ana dosya) satır yerinde
  düzenlendiği için satırın şeridinde ✨ (`YzKisaltSerit`):
  sonuç hemen kaydedilir, ↶ geri alır. Ayarlar'da özelliğin yanında "senin
  için açık/kapalı"; kapalı görünen durum sekmeye dönünce yeniden sorulur.

### **Biçimle**

- **"Biçimle"** (`bilesenler/YzOneri.tsx → YzBicimle`): öneri formlarında
  (yeni öneri `OneriAlanlari`, düzenle ve yeniden gönder `KisaOneriFormu`)
  Header, Strap, gelişme ve haber türü önerir; alan alan "Uygula" ya da
  "Hepsini uygula", "Önceki metin" geri alır, kişi kaydeder. Kapıya başlık
  havuzu (uyan dosya aynı adla gelsin) ve Planlama'nın son düzeltmeleri
  gider (`ilkHali` → havuzdaki başlık, plandaki gelişme): kurumun biçimi
  örnekten, eğitimsiz.

### **Haber değeri**

- **"Haber değeri"** (`YzHaberDegeri`): öneri penceresinde ve ayrıntının
  değerlendirme kartında ölçüt başına 1–5 puan, gerekçe (isteyenin arayüz
  dilinde) ve genel kanaat; öneri kartında rozet yok (kullanıcı: kararı
  yönlendiriyordu, kart kalabalıktı). Yalnız tavsiye,
  kararı değiştirmez. Görüş öneriden ayrı kayıtta (`Durum.yzGorusleri`,
  öneri başına bir, `eylemler.ts → yzGorusKaydet`), ekibin hepsi görür,
  muhabir görmez (`yetki.ts → yzGorusuGorur`); öneri silinince izi gider.
  Değerlendirme bölümünde sonda (kullanıcı: kiremit düğme bölümü kaplıyordu; tasarım
  ajanının önerisi; sıra insandan makineye: birim görüşü, düzeltme, gerekçe, geri
  bildirim, yapay zeka): tek satır "✦ Haber değeri" ve sönük "Görüş al" (`.deg-satir`),
  yüklenirken yerinde "Alınıyor"; görüş gelince kanaat düz yazı (`.yz-kanaat`, renkli
  rozet değil), puan noktaları mürekkep, boşlar çizgi rengi, gerekçe ölçütün altında,
  yenileme simge düğmesi. "Arşivde" bölümün başlığında. Test `testler/yz-degerlendirme.cjs`.
  Paper'ın birincil düğme kuralı yalnız birincil düğmeye (sade, ikincil, yumuşak, kötü ve
  iyi değil): telefonda dokunulan sade düğme kiremit zemine sönük yazıyla kalıyordu.

### **Son gelişmeler**

- **"Son gelişmeler"** (`bilesenler/YzTakip.tsx → YzSonGelismeler`,
  kapıda `takipMetni`): başlık için internette arayıp kısa Arapça takip
  paragrafı (son 24 saat / 3 gün / 7 gün). Next Day'de başlığın "+"
  menüsünden pencere, "Gelişme olarak ekle" (kaynak türü medya, adı
  alıntılanan siteler); belge görünümünde ayrıca gelişmelerin altındaki
  ekleme çubuğunda düğme (`data-nd-son-gelismeler`) ve hızlı ekleme
  satırının "/" menüsünde madde (kullanıcı: Weekly'deki gibi günlük planda
  da; `NdPencere` "sonGelismeler", test `testler/nd-son-gelismeler.cjs`); Weekly'de ana dosya formunda "Durum özetine
  yaz"; başlığın sayfasında yalnız kopyala. Bizdeki son satırlar gider
  (`baslikGecmisi`), model yenisini yazsın. Kaynak bağlantıları modelin
  yazdığı değil, sağlayıcının alıntıları; metne sızan bağlantı ayıklanır.
  Arama: Claude'da `web_search` aracı (`pause_turn` sürdürülür), OpenAI'da
  Responses API `web_search` (yoksa "arama" hatası); Ayarlar'da site
  listesi (`alanlar`, alan adına indirgenir; tanımayan uçta süzgeçsiz).

### **Asistan**

- **Asistan** (kullanıcı: kişi düğmeye basmadan, yalnız doğal dille, yazarak ya da konuşarak iş
  yaptırsın; sonra: planlamacının bütün işleri, ekranlar olmasa da panelden; plan `belgeler/asistan.md`):
  yüzen düğme ve Ctrl/⌘+J (`bilesenler/Asistan.tsx`, kabukta; kısıtlı kişide ve izlemede yok), mikrofon
  tarayıcının konuşma tanımasıyla (söylenen doğrudan gider). Kapı yazmaz: `/asistan` ucu
  (`worker/src/asistan.ts`: araç tanımları `ARACLAR`, yönerge, konuşma denetimi `asistanIstegiCoz`;
  `saglayici.ts → asistanCagir`, şimdilik yalnız Claude, araç listesi önbellekte) konuşmayı modele
  götürür, araç isteklerini döndürür; araçları tarayıcı kişinin kendi yetkisiyle var olan eylemlerle
  çalıştırır (`src/asistan/araclar.ts`, `OKUMA` ve `YAZMA`; adlar kapıdakiyle aynı). Döngü
  `src/asistan/motor.ts` (en çok 8 tur; konuşma sekmede, `trt-planlama-asistan`). Okuma araçları
  (öneri, plan, Weekly, paket, kişi, takvim, iş, hareket) hemen; yazma araçları (öneriler, Next Day,
  Weekly, paketler, iş, takvim, posta; tam liste belgede) onay kartı açar: işin formu (`Form`: alanlar,
  seçenekler kayıttan, plan → başlık bağlı seçim, "+ Yeni başlık"ta ad), değerler modelin doldurduğu;
  kişi değiştirir (`onayDegeri`), "Onayla" (postada "Gönder") ya da "evet/tamam/نعم/yes" yazar ya da
  söyler, iş formun son haliyle yapılır; zorunlu alan boşsa bekler (`eksikAlanlar`), başka bir şey
  vazgeçirir (`onayYaniti`). Asistanın yanıtı biçimli çizilir (kullanıcı: "**…**" yıldızlarıyla görünüyordu; `bilesenler/AsistanMetni.tsx`: kalın, eğik, kod, madde ve sıralı liste, başlık satırı; HTML enjekte edilmez). Ekranın düğmeyi göstermediği halde araç form açmaz, nedenini döner. Kapıda
  "YAZMA" açıklı araç tarayıcıda formlu tarafta olmak zorunda (kapı testi). Asistan da yapay zeka
  özelliği (`asistan`; Ayarlar › Yapay zeka'da açılır, birimler, günlük sınır yalnız kişinin kendi
  iletisinde artar); kapı kısıtlı kişiye 403 döner (ekranın gizlemesi yetmez, birimsiz özellik herkese açık), araç turları da
  sayılır: günlük sınır × 12 (`worker/src/asistan.ts → ARAC_TURU_CARPANI`, motorun en çok turu), sayaç önbellekte
  (KV yazma kotası; hata avı: uydurma araç sonucuyla sınır hiç dolmuyordu). Demoda kapıya gidilmez ("gerçek kipte çalışır"); test sahte modelle
  (`window.__asistanModeli`): `testler/asistan.cjs` (form, düzeltme, eksik alan, bağlı seçim, çoklu
  seçim, her yazma aracının formu), kapıda `worker/test/asistan.test.ts`.
  Yeni araçlar (kullanıcı: asistan muhabir ekleyebilsin, yetenekleri artsın): `muhabirEkle` (hesapsız dış
  muhabir, Arapça ad zorunlu, aynı Arapça adla kayıtlıysa "zatenKayitli", şehir adından da çözülür;
  `hesapsizKisiEkle` artık demoda da çalışır ve ünvanı şehirden kurar), `muhabirBilgisiDuzenle`,
  `takipSatiriEkle`, Next Day'e `nafizeEkle` ve `ekibeEkle`, Weekly'ye `haftaCanliEkle` ve
  `haftaNafizeEkle`; okuma `gununNotu`, `muhabirRaporu`. Nafize formu ortak değil, araçta saatler
  virgülle ("8, 11:30", `saatCoz`), her saat ayrı nafize. `kalemEkle`'de Strap varsa metin isteğe bağlı
  (kullanıcı: asistana metinsiz paket ekletemiyordu; form alanının `yeter`'i: o alan doluysa zorunluluk
  düşer), kapının tanımı bir dosyaya birden çok PKG'yi ayrı kalem diye anlatır. Test `testler/asistan-yeni.cjs`.
  Güçlendirme (kullanıcı: asistanın yetenekleri artsın; muhabirin asistanı ve demoda çalışma hariç):
  ekran bağlamı (`src/asistan/ekran.ts`: adresin kaydı ve sayfaların `useEkranKaydi`'yle bildirdiği seçim,
  açık öneri penceresi, toplantıda seçili kalem/paket; istekte `baglam.ekran`, yönergede "Ekranda şu an";
  "bunu plana ekle" kimlikle gider); toplu onay (aynı yanıttaki birkaç yazma aracı tek kartta,
  `Gorunen.isler`, iş başına seçim kutusu, "Seçilenleri onayla · n"; seçilmeyen `vazgecti`, eksik alanı
  olan seçili iş kartı bekletir; okuma araçları eşzamansız da olabilir); yeni araçlar: okuma `stokListele`,
  `postaOzeti` (kişinin grubunun son sohbetleri, gerçek kipte postayı yükler), `gundemOzeti` (bu tarayıcıdaki
  son taramadan olaylar, `gundemGorebilir`), `arastirmaArsivi` (kullanıcı: asistan araştırma arşivimi kullanabiliyor mu; kişinin kendi `gundemArsivi` notları, sözcük, konu ve eklendiği gün aralığıyla, en çok 30); pencere açanlar (`src/asistan/pencere.ts →
  asistanPencereIste`, kendi penceresi zaten onay ekranı) `planGonder`, `staffingEkibeYaz`, `imlaDenetimi`
  (imla ve plan postası pencereleri asistan panelinde, her görünümde); yazma `hazirPaketEkle`,
  `uretimeBaslat` (şablonla), `pkgGeriBildirimi` (kurumun şablonu, paket başına posta), `oneriDuzenle`
  (kısalt/biçimle: metni model yazar, kişi formda görür), `aylikOlayEkle`, `ozelNafizeEkle`,
  `ozelMaddeEkle`, `ozelOnayla`. Boş panelde "seni bekleyenler" çipleri (`Asistan.tsx → Bekleyenler`,
  sayılar `planlamaKararlari.ts`'ten; basınca soru olarak gider). Çaba aşağıda, Düşünme. Test `testler/asistan-guclu.cjs`.

  **Düşünme** (kullanıcı: asistan daha akıllı olsun): effort medium; uzun istekte, iki araç turundan sonra ve yorum
  isteyen araç okununca (`worker/src/asistan.ts → derinMi`, `YORUM_ARACLARI`) high; max_tokens 16 000. Modelin düşünme
  blokları (`thinking`, metni boş, imzalı) konuşmada saklanır ve aynı sorunun araç turlarında geri gider: önce
  atılıyordu, model her turda baştan düşünüyordu. Önceki sorununkileri kapı atar (yönerge değişti), panelde görünmez.
  Model düşünme ayarını reddederse istek onsuz yeniden gider (`saglayici.ts → asistanCagir`). Gerçek modelle buradan
  denenemiyor (anahtar kapıda); kapı testleri sahte sağlayıcıyla.

  **Plan incelemesi** (kullanıcı: "planı incele" deyince eksikler, çift girilen iş, izindeki muhabir): okuma aracı
  `planIncele`; bulguları kod çıkarır (`src/planInceleme.ts`, saf; ağırlık yuksek/orta/bilgi, her bulgu kimliğiyle),
  model önemine göre en çok beş altısını anlatır. Çift paketin dayanağı (`ciftDayanagi`): aynı öneri, notta öbürünün
  kodu, ya da benzer strap; yalnız strap benzerse "orta", model kesin demez. İzin yalnız izin kaydından (kişideki
  alan bugünü anlatır). In-house muhabirsiz sayılmaz. Yetkisi olana hatlarda olup planda olmayan haberler de gelir.

  **Geçmiş arama** (kullanıcı: "bunu daha önce kim yaptı, ne zaman yayınlandı"): `gecmisAra` (`src/gecmisArama.ts`,
  saf): paket, öneri, gelişme, canlı, Weekly, aylık, yıllık, özel yayın, takvim; kavram listesi, eş yazım "|" ile,
  kavramların yarısı tutan döner, uyumu ve yenisi önde; Arapça önek atılır, sözcük başı eşleşir. Taşınan gelişme yalnız
  ilk gününde. Kişinin göremediği sayfa ve kayıt aranmaz. `aylikOzeti`, `yillikOzeti` planın kendisini okur.
  Test `testler/asistan-inceleme.cjs`.

  **Hafıza** (kullanıcı: asistana hafıza eklensin; `src/asistanHafizasi.ts`): kişi "hatırla", "bundan sonra" deyince
  `hafizayaAl`, "unut" deyince `hafizadanSil`. Okuma tarafında, onay kartı açmaz (kurumun kaydı değil, kişinin tercihi):
  panelde "Hafızaya alındı: …" satırı kalır, Ayarlar › Asistanın hatırladıkları'nda tek tek silinir. Kişi başına 25 kayıt,
  280 karakter; dolunca eskisi düşmez, sorulur. Her soruda `baglam.hafiza` ile yönergeye girer (kapıda en çok 8000 karakter),
  tercih sayılır: yetkiyi ve onayı değiştirmez. Kayıt `Durum.asistanHafizasi` (kişi → liste); gerçek kipte yalnız kişinin
  kendisi okur ve yazar, tam yönetici de okuyamaz (`firestore.rules`), bu yüzden `depo/firebase.ts` yöneticide de bu alanı
  yalnız kendi belgesinden dinler (koleksiyon dinlense kural reddi bütün dinlemeyi durdururdu). Dışarıdan metin okunan
  soruda (`motor.ts → DIS_KAYNAK`: internet, posta, gündem, hatlar) hafızaya yazılmaz (`disKaynak`): sayfaya saklanmış
  "şunu hatırla" kalıcı olmasın. Dış metin getiren yeni araç bu kümeye eklenir.

  **İnternet araması** (kullanıcı): `internetteAra` → kapı `/asistan-ara` (`worker/src/asistan.ts → aramaIstegi`, asistanın
  sağlayıcısı ve izni, bütün web). Ayrı çağrı: ham sayfalar asıl konuşmaya girmez, bulgu ve en çok 10 kaynak döner. Günlük
  arama sınırı asistanın soru sınırı kadar, ayrı sayaç (arama ayrıca ücretli). Kaynaklar panelde modelin atfından bağımsız
  "Kaynaklar (n)" satırında; yanıttaki `[ad](https://…)` ve çıplak adres bağlantı olur, yalnız http(s) (`AsistanMetni.tsx →
  webAdresi`). Soruya personel adı, yayınlanmamış plan yazılmaz (araç tanımında). Test `testler/asistan-hafiza.cjs`
  (`window.__asistanAramasi`), kapıda `asistan.test.ts`, `worker.test.ts`.

  **Muhabir hatları** (kullanıcı: asistan hatları çok iyi takip edebilsin, analiz edebilsin): dört okuma aracı,
  WhatsApp sayfasını görebilene. `hatHaberleri` (dönemdeki haberler, planda mı, gündemde kaç kaynak; `yeni: true` son
  bakıştan beri, işaret tarayıcıda, on dakika içindeki sorular aynı andan sayar), `hatHaberi` (bütün gelişmeleri,
  plana hazır metin), `hatAnalizi` (sayılar önceki eşit dönemle; ülke, tema, muhabir, planda olmayan, gündemde
  olmayan, dönemde yazmayan muhabir, altı saat yanıtsız görünen soru), `hatMesajlari` (ham mesaj). Sayıları kod
  hesaplar (`src/waAnaliz.ts`, haberin tanımı `waHaber.ts`), model yorumlar: yönerge dayanağını (muhabir, saat)
  yazmayı, tek kaynağı söylemeyi, veride olmayan artışı söylememeyi ister. Önceki dönem 30 günlük saklama sınırını
  aşıyorsa karşılaştırma yok. Bot kopuksa ya da sunucu yanıt vermediyse sonuçta `uyarilar`: mesaj gelmemesi haber
  yok demek değil. Mesajdaki telefon ve e-posta modele gitmez (`kisiselsiz`), kayıtsız gönderenin yalnız adı gider.
  Sonuç 12 000 karaktere sığdırılır, kalanı `atla` ile. Planda ve gündem eşlemesi ülkesi farklı olayı saymaz.
  Kapı sınırı aşan konuşmada önce eski araç sonuçlarını kısaltır, kişinin sorusu kalır. Araç çalışırken ya da onay
  beklerken sayfa yenilenirse yarım kalan araç isteğini kapı tamamlar (`eslestir`): yoksa sağlayıcı sonraki her iletiyi
  reddediyordu. Hata panelde nedeniyle yazar (yoğun, süre, bağlantı, oturum, kod); geçici hata bir kez kendiliğinden
  yeniden denenir (`motor.ts → TEKRAR`). İlk mesaj okuması 25 saniyede bitmezse arkada sürer, sonraki soru hazır bulur. Boş panelde iki çip. Haberi
  plana `gelismeEkle` muhabirin adına ekler (`muhabirId`). Test `testler/asistan-hat.cjs`.
  Weekly kalemi Next Day gelişmesinin alanlarıyla (`kalemEkle`: saat, Teams virgülle, Schedule satır
  satır "SS:DD olay") ve günün dosyasına muhabir, yer, not, TBC, LIVE (`haftaDosyaMuhabiri`).
  Kişi adı eşleştirme (kullanıcı: sesle "Neciye" dedi, "Veciye" demek istiyordu; hem yazarak hem sesle
  kullanıyor; başkalarının yolu uyarlandı): `src/kisiEslestir.ts` (saf). Ad üç dilde, sözcük sözcük:
  birebir 1; baştan (en az 3 harf) 0,97; ses anahtarı (Arapça adın Latin yazımları için ünsüz iskeleti,
  kh→h, q→k, sh→s, w→v, j→c, sonda t→d; Khaled = Halid, Mohammed = Muhammet) 0,93; yazım mesafesi
  (Damerau-Levenshtein, 3–5 harfte 1, 6–9'da 2 hata) ve Jaro-Winkler. Sorgunun her sözcüğü eşini
  bulmalı, en zayıfı belirler. 0,97 ve üstü "tam", 0,82 ve üstü "tahmini"; tam varsa yalnız tamlar.
  Unvanlar (hanım, bey, hoca, السيد, الأستاذ…) ve kesmeden sonrası atılır; kesmesiz Türkçe ek
  ("Veciyenin") 0,96 (tahmini: "Halide" gibi ayrı ad da bu kalıba uyuyor). `kisileriListele` sorguda
  bununla arar, `eslesme` (tam / tahmini / yok), `benzerlik` ve tahminide "sor" notu döner; yönerge
  tahminide "X'i mi demek istediniz?" sordurur, onaysız işlem yaptırmaz (`worker/src/asistan.ts`).
  `sade` ayrı dosyada (`src/sade.ts`): arama.ts ile döngüsel içe aktarma açılışta çökertiyordu.
  Test `testler/kisi-eslestir.cjs`, kapıda `asistan.test.ts`.

### **İmla denetimi**

- **"İmla denetimi"** (kullanıcı: plan metinlerinde imla düzeltilsin ama tatsız
  sürpriz olmasın; özellik `imla`): Next Day ve Weekly'nin ⋯ menüsünde
  (`data-arac="imla"`, `bilesenler/YzImla.tsx → ImlaPenceresi`). Satırlar
  `imla.ts → ndImlaSatirlari` (gelişme, PKG Strap ve açıklaması, canlının konusu;
  başlık adı havuzda ortak, girmez) ve `hfImlaSatirlari` (kalemin metni ve Strap'i,
  ana dosyanın özeti); kimlik "<tür>:<kayıt>". Model düzeltilmiş satırı yazar,
  öneriye neyin geçeceğine kapının süzgeci karar verir (`worker/src/imla.ts`,
  yönergeye bırakılmaz): sözcük sayısı değişen ya da dörtten çok sözcüğü değişen
  satır bütünüyle atılır; hemze, ة/ه, ى/ي kendi aralarında serbest, başka harf
  değişikliği kısa sözcükte hiç, uzunda bir-iki harf; rakam ve Latin harf taşıyan
  sözcüğe dokunulmaz; yalnız hareke ekleyen sayılmaz. Tarayıcı aynı kuralı
  (`imla.ts → sozcukDuzeltmesiMi`) uygulamadan önce yeniden sorar. Pencerede satır
  satır, değişen sözcük işaretli, öneriler işaretsiz gelir ("Hepsini seç" var);
  yalnız seçilenler "Seçilenleri uygula"yla tek yazışta (`eylemler.ts →
  imlaUygula`, hareket `imlaDuzeltildi`), satır o arada değiştiyse öneri atlanır,
  ↶ geri alır. Yetki plan ekranındaki düzenlemeyle aynı (onaylı PKG'de paket metni,
  kilitli Weekly kalemi değil); "önceki gün" işareti kalmaz. Demoda kapıya
  gidilmez, sık hemze hataları sabit listeden (`demoImla`). Test `testler/imla.cjs`,
  kapıda `worker/test/imla.test.ts`.

### **Arapça düzelt**

- **"Arapça düzelt"** (kullanıcı: birimin görüşüne sunarken, muhabire yazarken Arapça düzeltilsin, istenince;
  yalnız imla değil cümle de; doğal dil korunarak; özellik `duzelt`): `bilesenler/YzDuzelt.tsx`.
  - Nerede: not ve mesaj yazılan her yerde aynı düğme. Ortak not alanının (`AnmaGirdisi`) çok satırlısında
    kendiliğinden (birimin görüşüne sun, masa yanıtı, yazışma, karar notu, ek talep, görev notu,
    Newsdesk/aşama notu…); ayrıca posta yanıtı ve yeni posta, doğrudan mesaj, geri bildirim metni ve notu,
    görev açıklaması, muhabire haber önerisinin gelişmesi, öneri postası, WhatsApp metni, PKG takdir postası.
    Yeni bir yazışma alanı açılırsa düğme oraya da konur.
  - Düğme yalnız metinde Arapça harf varken çıkar: Türkçe notun altı kalabalıklaşmasın.
  - Sonuç alana gelir, kişi bakıp gönderir; "Önceki metin" geri alır. Metin sonuçtan saptığı anda geri alma
    unutulur (sonradan yazılan silinmesin). Değişiklik yoksa "Düzeltilecek bir şey bulunmadı".
  - Kapıda (`ozellikler.ts → duzelt`) imla süzgeci yok, bozuk cümle yeniden kurulabilir; ama yönerge en az
    müdahale ister: yazanın sözcükleri, üslubu ve uzunluğu kalır, resmîleştirme, haber ajansı dili, süs
    sözcük, özet ya da ekleme yok; ad, sayı, saat, @anma, bağlantı ve Latin harfli sözcük olduğu gibi,
    satır sonları korunur.
  - Demoda kapıya gidilmez, imla demosunun sabit hemze listesiyle (`imla.ts → demoDuzelt`).
  - Ayarlar › Yapay zeka'da açılmadan görünmez. Test `testler/yz-duzelt.cjs`, kapıda
    `worker/test/duzelt.test.ts`.

### **Doğal yazım**

- **Doğal yazım** (kullanıcı: Wikipedia'nın "Signs of AI writing" kalıpları Arapçaya ve Türkçeye uyarlanıp sistemdeki
  yapay zekaya eklensin): kural tek yerde, `worker/src/uslup.ts → dogalYazim(...diller)`; genel kural ve yalnız
  yazılacak dilin kalıpları gider. Metin üreten her özellik onu okur: Kısalt, Biçimle, Son gelişmeler (Arapça),
  Haber değeri (isteyenin dili; önemi değerlendirmek orada işin kendisi, yalnız süsü istenmez), asistan (Arapça ve
  kişinin dili). Yeni metin üreten özelliğe de eklenir.
  - "Arapça düzelt"e yalnız "yazanda olmayan kalıbı ekleme" girer, yazanın dili kalır; imla ve Arapça ad almaz.
  - Yasak sözcük listesi değil: bilgi, ad, sayı, alıntı ve adı verilen kaynak üslup uğruna düşmez. Yöneticinin
    yönergesi arkasında, çelişirse o geçerli. Asistan kişinin yazdığına ve hazır posta şablonuna dokunmaz.
  - Test `worker/test/uslup.test.ts`.

### Ayarlar'da her özelliğe yöneticinin yönergesi

- Ayarlar'da her özelliğe yöneticinin yönergesi (`yonerge`, varsayılan
  yönergenin arkasına; çelişirse o geçerli) ve haber değerine ölçütler
  (`kriterler`, boşsa `dil.ts → yzVarsayilanKriterler`, kapıdakiyle aynı).
  Alanlı sonuçlar JSON; kapı ayıklar (`ozellikler.ts → sonucCoz`), biçimi
  bozuk yanıt hak yemez. OpenAI'da JSON kipi, tanımayan uçta onsuz.

### **Dağıtım:** .github/workflows/yz-yayin.yml. Gizli değerler

- **Dağıtım:** `.github/workflows/yz-yayin.yml`. Gizli değerler
  `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`; yoksa uyarıyla atlanır.
  KV kimliği dağıtımda yazılır (`wrangler.toml`'da `KV_KIMLIGI` yer
  tutucu).

### **Testler:** cd worker && npm test

- **Testler:** `cd worker && npm test`.

## Personelin Arapça tam adı

- Personelin Arapça tam adı (`arapcaAd`; kullanıcı: kişi kısa Arapça adla kayıtlı, rotadan Latin tam ad
  geldi, Arapça tam ad da kartta görünsün): girdi Latin ad ve kayıtlı kısa Arapça ad, yanıt yalnız Arapça
  harfli ad (kapıda `ozellikler.ts`: 80 harfe dek, başka metin geçmez). Rotadan ekip ve Rotadan personel'den sonra
  çağrılır (`arapcaAd.ts`); özellik kapalıysa ad değişmez. Demoda sabit
  ek. Kapı testi `worker/test/arapcaAd.test.ts`, akış `testler/staffing.cjs`.

## Girişsiz anket

- Girişsiz anket (kullanıcı: claude.ai'deki ret gerekçeleri anketi giriş istiyor, insanları yorar):
  sayfa `public/anket/ret.html` (plannersflow.net/anket/ret.html; uygulamayı yüklemez), oylar kapıda
  `worker/src/anket.ts` (`GET/POST /anket/ret`, oturumsuz, yalnız `KOKENLER`'den). Kişi adını yazar; kimlik
  tarayıcıda (`ret-anketi-kimlik`), kendi oyunu görür ve değiştirir; başkasının kimliği dışarı verilmez.
  KV'de kişi başına anahtar (`anket:ret:v:<kimlik>`), en çok 500 kişi; gerekçe kimlikleri `RET_ANKETI`
  ile sayfadaki liste aynı sırada. Sayfa üç dilli (TR, AR, EN; seçim tarayıcıda, ilk açılışta tarayıcının
  dili; Arapçada sağdan sola). Başta tek kısa paragrafla amaç (kullanıcı: uzun ve yersizdi; ajan, editör anılmaz); Türkçe ve İngilizcede gerekçenin yanında Arapçası
  da, Arapçada yalnız Arapça ve açıklaması (kullanıcı). Gruplar "Editoryal değerlendirme" (önerinin kendisiyle
  ilgili) ve "Dış koşullar" (öneriden bağımsız); "muhabir düzeltebilir" denmez (kullanıcı: haber değerini muhabir
  artıramaz). Notlar ve oy verenler adlarıyla herkese açık. "Anketten gelen öneriler" (kullanıcı: notlara yazılan
  yeni gerekçeler de oylamaya girsin; notların çoğu öneri değil): ayrı "Yeni gerekçe öner" kutusu ve "Öner" düğmesi,
  oy vermeden de, geri dönen de önerir (`POST` yalnız `oneri` ile); öneri `anket:ret:o:<kimlik>` (kimlik sunucuda,
  en çok 40, 3–160 harf, aynı metin ikinci kez açılmaz), notların altında listede, oyu isteğe bağlı (`osecim`),
  önerenin oyu "kalsın". İlk öneri, nottaki propaganda gerekçesi (kullanıcı). Test `worker/test/anket.test.ts`,
  sayfa `testler/anket-oneri.cjs`.
