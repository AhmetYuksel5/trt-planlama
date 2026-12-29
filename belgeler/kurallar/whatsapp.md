# WhatsApp

Kullanıcı: muhabirler gün boyu gelişmeleri WhatsApp gruplarına yazıyor; gruplarda kimin ne gönderdiği önemli,
bunlar her muhabir için takip olarak toplanıp günlük ve haftalık planda kullanılsın. Resmî Cloud API grupları
almadığı için ofis bilgisayarındaki bot; kurumun deneyimli kurulum belgesinin (Baileys, salt okur) uyarlaması.

## Bot ve kimliği

- Bot iş telefonundaki WhatsApp'a bağlı cihaz olarak eklenir; salt okur, mesaj göndermez, okundu bilgisi
  göndermez, çevrimiçi görünmez. Telefon 14 günde bir internete çıkmalı (WhatsApp bağlı cihazları düşürür).
- Bot kişi kaydı olmayan ayrı bir Firebase hesabı: genel "etkin personel" kuralları ona işlemez. Tam yönetici
  Ayarlar › WhatsApp'ta "Bot hesabı oluştur" (`depo/firebase.ts → waBotHesabiOlustur`, ikinci oturumla;
  şifre bir kez gösterilir, kayda girmez); kimlik `ayar/whatsapp.botUid`. Yeniden oluşturmak eskisini geçersiz
  kılar. Hizmet hesabı kullanılmadı: kuralları atlıyor.
- Kural (`firestore.rules`, `botMu`): bot yalnız `whatsappMesajlari`'na ve `ayar/whatsappDurum`'a yazar
  (yalnız `j` ve sunucu zamanı `z`; mesajda metin < 100 000, durumda < 400 000: grup listesi iş telefonunun
  yüzlerce grubunda 20 000'i aşıyor, bağlı görünüp gruplar gelmiyordu), `ayar/whatsapp`'ı okur, eski mesajı siler. Personel
  mesajları ve durumu okur, yazamaz (genel kuraldan dışarıda); `ayar/whatsapp`'ı yalnız tam yönetici yazar;
  muhabir hiçbirini okumaz. Test `kurallar.mjs`.

## Bot kodu (whatsapp/)

- Kurumun kurulum belgesindeki bot (Baileys sürümü sabit, şimdi 7.2.2: kullanıcı: özel mesaj geliyor, grup
  gelmiyordu; 7.2.0'dan sonraki yamalarda grubun şifre anahtarı düşünce yeniden isteme düzeltmesi var) temel alındı: log güvenliği (oturum anahtarı
  log'a düşmez), Node 22.12 denetimi, LID çözme, bağlantı ve QR akışı, tek kopya kilidi, canlı mesaj bekçisi,
  geçmiş telafi, `.bat`/`.vbs`/`.ps1` (yalnız ASCII) aynen. Değişen çıkış: Drive'a dosya ve .txt yerine
  Firestore (`whatsapp/cikis.js`), medyadan yalnız izlenen gruptaki video iner (aşağıda, Videolar), öbürünün tür ve açıklaması yazılır, grup listesi ve nabız
  `ayar/whatsappDurum`'da, saklama silmesi 6 saatte bir. Grup listesi (kullanıcı: bağlı ama gruplar gelmedi): toplu istek
  (`groupFetchAllParticipating`) alınamaz ya da boş gelirse 2, 5, 10, 20, sonra 30 dk arayla yeniden; yedek yol
  olarak mesajı gelen grup adı öğrenilince listeye girer (30 sn toplanıp nabızla yazılır). Toplu liste en çok 10 dakikada bir (`GRUP_EN_SIK`; kullanıcı log'u: istek kendi `groups.update` olayını yayıyor, olayda yeniden istemek 3-4 sn'lik döngü kurup WhatsApp'tan "rate-overlimit" alıyordu): `groups.update`'te yalnız gelen ad işlenir, `groups.upsert`'te liste ertelenerek istenir. Telafi yalnız izlenen gruplarda istenir; geriye 1 gün, sabit (kullanıcı: eski mesajları istemiyor, son bir günün mesajları yeter; ayar.json'daki `telafiGun` yok sayılır).
- Gönderen numarası (kullanıcı: numaraları kayıtlı muhabirlerin çoğu eşleşmiyordu): WhatsApp gruplarda gönderenin çoğunu iç kimlikle (LID) veriyor. Grup bilgisi her üyenin LID'sini ve numarasını birlikte taşıyor ama kütüphane saklamıyor; bot toplu listede ve tek grup bilgisinde bu eşleşmeyi tutar (`bot.js → katilimcilariIsle`, `lidPn`) ve kütüphanenin deposuna yazar (`storeLIDPNMappings`). Grup bilgisinde numarası olmayan üye LID kalır (`[UYARI] Numara cozulemedi`). Daha önce LID'yle yazılmış son 1 günün kayıtları, eşleşme öğrenilince bir kez numarayla yeniden yazılır, muhabirinse takibine eklenir (`cikis.js → lidKayitlariniDuzelt`; telafi yazılmış mesajı yeniden istemediği için).
- Teşhis satırları (`bot.js → teshis`, grup başına saatte bir, içerik ve grup adı yazılmaz, grup kimliğinin son 4
  hanesi): grupta içeriği çözülemeyen mesaj (`[UYARI] Grup mesaji cozulemedi`) ve süzgeçte kalan grup mesajı
  (`[UYARI] Grup mesaji suzgecte kaldi`); kurulum belgesinin arıza tablosunda ne yapılacağı.
- `cikis.js` ayrı: Baileys olmadan emülatörde sınanır (`testler/whatsapp-bot.mjs`: gerçek giriş akışı, süzgecin
  bütün durumları, tek belge, durum, silme; `--only firestore,auth`). Belge kimliği sohbet ve mesaj kimliğinden
  (sha1): telafi ya da yeniden bağlanmada aynı mesaj tek belge.
- Kurulum `whatsapp/KURULUM.md` (Windows) ve `whatsapp/KURULUM-MAC.md` (kullanıcı: ofisteki Mac, macOS 11 Big
  Sur; Node 22 LTS bu sürümü destekleyen son çizgi). Mac'te aynı bot, başlatıcılar ayrı: `baslat.sh` (döngü,
  `caffeinate -is` ile uyku yok), `durdur.sh`, `baslat-hizmet.sh`, `qr-baglan.command` (Finder'da çift tık),
  açılışta launchd kullanıcı hizmeti `net.plannersflow.wabot` (`acilis-kur.sh`; tek başlatıcı). Klasör
  `~/wa-bot` (iCloud'un eşitlediği Masaüstü/Belgeler değil: `auth` buluta çıkmasın); dosyalar `curl` ile
  indirilir (tarayıcı karantinası çift tıkı engelliyordu). bot.js'te yalnız platform eki: Mac'te kilit sahibi
  `ps` ile, QR sayfası QR penceresinde `open` ile. Bilgisayarlar arasında `auth` taşınmaz, yeni QR.
  Her iki kurulum belgesi bilgisayardaki Claude'a ya da BT'ye verilir. `ayar.json` (bot hesabının
  şifresi), `auth/` ve durum dosyaları depoya girmez (`whatsapp/.gitignore`).

## Sahadaki bot ve güncelleme

- Kullanıcının botu ofisteki Mac'te (`~/wa-bot`, KURULUM-MAC.md), Windows'ta değil: talimat Mac Terminal'ine göre
  verilir. Bu bulut oturumu o Mac'e bağlanamıyor (Remote Control listesinde yok); kullanıcı komutu kendisi çalıştırıp
  ekranın fotoğrafını gönderir.
- Güncelleme tek komutla, her adım ekrana yazılarak (kullanıcı: adım adım komutlarda nerede takıldığı belli olmuyordu):
  `cd ~/wa-bot`, `./durdur.sh`, `bot.js cikis.js video.js package.json`'ı depodan `curl` ile indir, sürüm satırı
  (`grep -c 'teshis' bot.js` ve `package.json`'daki baileys), `npm install --no-fund --no-audit`, `node --check bot.js`,
  `./baslat-hizmet.sh`, 90 sn bekle, log süzgeçle (`Grup listesi|HAZIR|BEKLE|HATA|DIKKAT|UYARI`, son 12 satır).
  `ayar.json` ve `auth` dokunulmaz. Doğrulama deneme mesajıyla değil (kullanıcı: gruba bir şey yazılmasın): bot yeniden
  başlayınca izlenen grupların son 1 günü telafiyle gelir, WhatsApp sayfasında bakılır.
- 18 Aralık güncellemesi Mac'te yapılmadan kaldı (eski kod "gruplar gelmiyor"un sebebiydi); 21 Aralık'ta aynı komut
  7.2.2 ile yeniden verildi.

## Videolar (Drive)

- Kullanıcı kararı (29 Aralık 2026): izlenen gruptan gelen video kurumun Drive'ına, bağlantıyı bilen açabilsin, 30 gün
  saklansın; muhabir hatlarında ve Dünya masasında basınca oynasın. Kurulum ve arıza `belgeler/whatsapp-video.md`.
- Yalnız grup, yalnız gelen (bizim gönderdiğimiz değil), en çok 500 MB; özel sohbetten ve "tek seferlik" gönderilenden
  alınmaz. Fotoğraf ve ses inmez. `WaAyar.videoAdresi` boşsa hiçbir şey inmez.
- `whatsapp/video.js` (Baileys'siz, sınanır): önce `videolar/`a iner, betikten yükleme adresi alınır, dosya doğrudan
  Google'a gider, sonra mesaj kaydına `drive` kimliği yazılır (`cikis.js → videoYaz`), yerel kopya silinir. Olmazsa 10
  dakikada bir yeniden, 3 günde bırakılır; yüklenmiş dosya ikinci kez yüklenmez (`video-bitti.json`).
- `whatsapp/drive-betigi.gs` kurumun hesabında: yalnız bot hesabını kabul eder (oturum Google'da doğrulanır, kimlik
  `ayar/whatsapp.botUid` ile karşılaştırılır), yalnız kendi klasöründeki dosyayı paylaşıma açar, her gece süresi dolan gün
  klasörünü kalıcı siler. Botun bilgisayarında Google anahtarı yok. Bot yalnız `script.google.com` adresine belge gönderir.
- Ekranda `bilesenler/WaVideo.tsx`: haberin penceresi, habersiz dosyalar, mesaj akışı, Dünya masasındaki olay kartı
  (`haritaKaynak.ts → Haber.videolar`). Botun durumu Ayarlar'da adresin altında (`WaNabiz.video`).
- Test `testler/whatsapp-video.mjs` (bot ve betik birlikte, sahte Google), `testler/wa-video.cjs` (ekran),
  `testler/whatsapp-bot.mjs` (kayda yazış, emülatör). Gerçek WhatsApp ve Drive ile buradan denenemiyor.

## Kaynakta süzgeç (bot)

- Grup listesi botun durum belgesinde (`WaDurum.gruplar`); tam yönetici izlenecekleri işaretler
  (`WaAyar.gruplar[id].izle`), varsayılan kapalı (kişisel gruplar sisteme girmez). Grup başına kapsam:
  herkesin mesajı ya da yalnız kayıtlı kişiler.
- Özel sohbet yalnız kayıtlı kişiden. Kayıtlı mı: kişilerin telefonunun son 10 hanesinin özeti
  (`whatsapp.ts → numaraOzeti`, SHA-256 "wa:"+numara, ilk 16 hane) `WaAyar.numaralar`'da; ham numara ayar
  belgesine yazılmaz. Tam yönetici Ayarlar › WhatsApp'ı açınca kişilerle eşitlenir (`waNumaralariEsitle`).
- Ham kayıt `WaAyar.saklamaGun` gün (kullanıcı: 30), sonra bot siler.

## Uygulama

- Mesajlar ortak kayda (`Durum`) girmez: yalnız WhatsApp sayfası açıkken dinlenir (`waVeri.ts →
  useWaMesajlari`, `depo/firebase.ts → waMesajlariDinle`): önce tarayıcının Firestore önbelleğinden, sunucudan
  yalnız önbellekteki en yeniden sonrası; pencere 2 gün, "Daha eski günler" 7 ve 30 (okuma kotası: geçmiş bir
  kerede yüklenmez). Botun durumu da yalnız sayfa ya da ayar açıkken.
- Yeri (kullanıcı 22 Aralık 2026: WhatsApp bölümü kalksın, Muhabir takipleri'ne "Muhabir hatları" seçeneği
  eklensin): menüde WhatsApp yok; Muhabir takipleri'nin üstünde "Muhabir takipleri · Muhabir hatları"
  sekmeleri (`Takipler.tsx`, yalnız WhatsApp iznindekilere, muhabirde yok), sekme `#/takipler/hatlar`, hat
  `#/takipler/hatlar/<hatId>`; WhatsApp sayfası orada gömülü (`gomulu`, `taban`). Eski `#/whatsapp` ve
  `#/whatsapp/<hat>` bağlantıları aynı sekmeyi açar.
- Sayfa `#/whatsapp` (`ekranlar/WhatsAppSayfasi.tsx`; izin Planlama, Newsdesk;
  yeri bir üstteki maddede). Gönderen numarayla kişiye (`numaraHaritasi`, son 10 hane; Türkiye'de 0 ya da 90 ile
  yazılan aynı); kayıtsızda WhatsApp adı ve son dört hane (`maskeliNumara`). Süzgeç: grup (Ayarlar'da izlenen gruplar, adı botun listesinden, ve mesajı gelen gruplar; kullanıcı: gruplar
  Ayarlar'da seçiliyordu ama sayfada yoktu), kişi
  (ya da kayıtsızlar), tür, "işe yarar" (`isimeYarar`; varsayılan açık: selam, teşekkür, kısa yanıt ve sesli
  mesaj gizli), arama. Görünüm haberler (varsayılan; tür ve "işe yarar" orada yok), mesajlar (gün gün) ya da kişiye göre. Bağlantıda aktarım kartı.
- Botun nabzından uyarı (`nabizUyarisi`, kurulum belgesinin sahadaki eşikleri): 45 dakikadır nabız yoksa
  "çalışmıyor", 30 dakikadır kopuksa "kopuk", oturum kapalıysa "yeniden eşleştir", canlı mesaj yoksa uyarı.
- Ayarlar › WhatsApp (`ekranlar/WhatsAppAyari.tsx`, yalnız tam yönetici): durum, bot hesabı, gruplar ve
  kapsam, saklama süresi, paylaşılan numara özeti sayısı.
- Demo kurgusal (`waVeri.ts → demoMesajlari`: üç grup, örnek muhabirlerin sıfırlı numaraları, bir kayıtsız,
  bir giden); ayar tarayıcıda. Test `testler/whatsapp.cjs`.

## Muhabir takibine yazılmaz

- Kullanıcı kararı (28 Aralık 2026): Muhabir takipleri yalnız muhabirin sisteme kendi yazdığı takiplerden oluşur;
  WhatsApp gönderisi yalnız Muhabir hatları'nda. Bot önerilere yazmaz, kural da vermez (güncellenmemiş bot açamasın).
- Eskiden botun açtığı `oneriler/wa-takip-*` takipleri listelere, plan ve Weekly pencerelerine, sayılara girmez
  (`oneriPlanlari.ts → botTakibi`), son gelişmesinden iki gün sonra takip kuralıyla silinir. Planlamacının öneriye
  çevirdiği ya da plana aldığı olağan öneridir. Test `testler/takip-whatsapp.cjs`, kural `testler/whatsapp-bot.mjs`.

## Muhabir hatları

- İzlenen gruplar konuya göre "hat"ta toplanır (Filistin, Sudan…). "Masa" denmez: haber merkezinin
  masalarıyla (Ekonomi, Spor) karışıyordu. Arapçası خطوط المراسلين.
- Tanım `ayar/whatsapp` içinde `hatlar` (ad + grup kimlikleri); Ayarlar › WhatsApp'ta tam yönetici
  ekler, adını değiştirir, izlenen gruplardan seçer, siler. Hat silinince gruplar izlenmeye devam eder.
  Bot hatları okumaz.
- Her hattın kendi bağlantısı `#/takipler/hatlar/<hatId>`; akışın üstünde "Tümü" + hat sekmeleri.
- Sunum haber sitesi (kullanıcı 24 Aralık 2026: orası haber kaynaklarımdan biri, forum gibi olmasın; aynı haberler,
  aynı temadakiler, ülkeye göre ayrılmış, kullanıma hazır). Kurallar `waHaber.ts` (saf, saklanmaz), ekran
  `ekranlar/whatsapp/HaberSitesi.tsx`; Tümü'nde ve her hatta varsayılan görünüm. Yanında "Mesajlar" ve "Kişiye göre".
  - Parça: gönderenin haber metni (en az altı sözcük; selam, kısa soru, rica ve dosya bildirimi haber değil). 15
    dakika içindeki fotoğrafı (metinden önce gelen de), bağlantısı ve "وأضاف…" devamı aynı parçada. Yıldız, simge,
    selam ve "عاجل" metinden ayıklanır; "عاجل" son dakika işareti olur. Haberi olmayan dosya atılmaz, altta
    "Habersiz dosya ve bağlantılar"da. Kayıtlı ama muhabir olmayanın mesajı haber sayılmaz, kayıtsızınki sayılır.
  - Haber: aynı olayı yazan parçalar Gündem'in olay kuralıyla (`olaylariKur`) tek haberde. Ülke metindeki yerden,
    yoksa konudan, yoksa muhabirin ülkesinden (Avrupa, BM geneli haberde son adım atlanır, "Diğer"). Tema haritanın
    olay türü, yoksa ekonomi ve siyaset sözcükleri.
  - Ön sayfa: künye, "Ülkeye göre / Konuya göre", bölüm adları ve sayıları; manşet ve dört haber (tazelik, ağırlık,
    muhabir sayısı, son dakika: `haberPuani`), yanında "Son haberler"; altta ülke ya da konu sütunları, üsttekiler
    sütunda yinelenmez. Sayfa Arapça gazete gibi sağdan akar (yön tasarim.css'te).
  - Haber penceresi: gelişmeler gönderenleriyle, dosyalar, ilgili haberler. "Plana ekle" hazır yer ve metinle, aynı
    konudaki başlık önerilir, gelişme muhabirin adına (`planIcerikDuzenler`); "Öneriye çevir" muhabirin adına,
    kanal WhatsApp; "Metni kopyala" "yer / metin". Açık planda varsa "Planda" yazar.
  - Test `testler/wa-haber.cjs`.

- Mesaj önbelleği: tarayıcı yalnız yeni mesajı okur; önbelleğin nereye kadar geri gittiği `trt-planlama-wa-kapsam`'da.
  Kısa pencereyle açan ekrandan (Dünya masası, 2 gün) sonra uzun pencere istenince aradaki günler sunucudan
  tamamlanır; işaret yokken pencere baştan okunur (`depo/firebase.ts → waMesajlariDinle`).
- Asistan hatları okur ve analiz eder (yapay-zeka.md › Muhabir hatları).
- Hatlardan gelen haber Dünya masasında da (kural harita.md › Muhabir hatları, `src/haritaKaynak.ts`).
