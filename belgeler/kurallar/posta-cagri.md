# Posta, çağrı ve plan postaları

> CLAUDE.md'den bölündü (30 Kasım 2026). Bu alanda çalışmadan önce oku. Yerini yenisine bırakmış eski kararlar ayıklandı; kalan bölümler geçerli kuraldır.

## İçindekiler

- Gelen posta sohbeti
-   Yanıtta
-   Sohbetlerin yanında + yeni posta
-   Adres girdisi çip + yazı alanı
-   Kim kime yazdı
-   Gönderim kapıda EWS CreateItem
-   Grup CC'de olduğu için gönderilen posta kutuya geri düşer
-   Çağrı yanıtı öneriye de aktarılır
-   İçe aktarma kartı
-   Sohbet gruba göre ayrı
-   Gerçek kipte otomatik besleme EWS köprüsüyle
-   Otomatik öneri çağrısı
- Çağrıya hatırlatma
- PKG geri bildirimi
- Planı gönder

## Gelen posta sohbeti

- Gelen posta sohbeti (`ekranlar/posta/Posta.tsx`, `#/posta`; dış muhabir ve
  onay bekleyen dışında haber merkezinin herkesi, `yetki.ts → postaGorebilir`,
  `SAYFA_IZNI.posta` `MASA`): kişinin grup kutusuna düşen postalar, eklerinden arındırılmış (yalnız ad) ve alıntı/imza
  ayıklanmış (`eposta.ts → yeniMetin`; kapıda `ews.ts → yeniMetin` aynı kurallar,
  iletilen posta ayracı "Forwarded Message" ve Yahoo imzası da; ekran eski kayda
  da yeniden uygular) biçimde, konuya göre sohbet
  iplikçiklerinde. Öneri-yanıt akışından ayrı (`Durum.postaMesajlari`,
  `PostaMesaji`, `eylemler.ts → postaIsle`, `postaSil`); çağrıya bağlı değil,
  öneri doğurmuyor. İplik `konuKimligi`: sunucuda Graph'ın conversationId'si,
  içe aktarmada konu çekirdeğinden. Yahoo'dan ya da Rusça Outlook'tan gelen
  yanıt yeni yazışma kimliğiyle geliyor, ayrı sohbet açıyordu: kimliği yeni
  olan posta aynı konu çekirdeğiyle (12+ harf) var olan sohbete katılır
  (`postaIsle → ayniKonu`), ekranda da aynı çekirdekli iplikler tek sohbet
  (`Posta.tsx → sohbetleriKur`, `kimlikler`; silme hepsini). Konu öneki
  Rusça "Отв.:", Almanca "AW:", Türkçe "YNT:" de (`KONU_ON_EK`). İmza
  kuyruğunda Rusça "Отправлено из Yahoo Почты" (`IMZA`, kapıda da) ve dört
  sözcüklü Latin ad (`adGibiSatir`; balona adın Latin yazımı da gider). Aynı Message-ID iki kez işlenmiyor.
  Görünüm (kullanıcının gösterdiği örnekten; `.posta-govde`/`.posta-balon`/`.posta-yaz`):
  gelen balon başta, giden sonda, aralarında girinti; her gönderenin hafif tonu
  (`Posta.tsx → gonderenTonu`, `--ton`; giden kırmızımsı, gelen o tona düşmez),
  az yuvarlak köşe; gönderenin adı grup başına bir kez (adres görünmez: kayıtlı
  kişiyse adı, yoksa `kimdenAd`/adresin yerel kısmı; `gonderenAdi`), altta gün
  ve saat (gün ayracı yok). Ek balonda türünün renkli ikonuyla (`DosyaIkonu`:
  PDF kırmızı, XLS yeşil, DOC mavi; .xlsx da "XLS"). Sohbetin dosyaları yanda
  dikey sütunda (`SohbetDosyalari`, `.posta-dosyalar`; kullanıcı: üstte yatay
  şerit değil), en yenisi üstte, basınca mesajına kayar; telefonda dar sütun. Balonda gövde ekranda
  `eposta.ts → postaMetniSadelestir` ile daha da sadeleşiyor: gömülü görsel
  izleri ([cid:…], <logo.png>), yasal uyarı/tarama footer'ı ve sondaki imza
  bloğu atılıyor; tam metin `tamMetin`'de duruyor. İmza bloğu "bölge" olarak
  kesiliyor: en alttaki kesintisiz blok (boş / güçlü çıpa / gönderen adı / kısa
  ad-gibi / yalnız-bağlantı satırları) toplanır, blokta gerçek bir çıpa varsa
  atılır; yoksa hiçbir şey kesilmez (içerik korunur). Çıpa: e-posta, telefon,
  sosyal, kurum [TRT/قناة], ünvan/iletişim sözcüğü, kapanış selamı [مع التحية/
  Saygılarımla] ya da gönderen adı (adın sözcükleriyle bulanık eşleşme, altında
  ünvan/telefon olmasa da en sondaki ismi yakalar). JS `\b` yalnız ASCII sınırı
  olduğu için sözcük sınırı Unicode harf/rakam lookaround'u (`(?<![\p{L}\p{N}])`).
  İçerik sözcüğü taşıyan satır isim sanılıp kesilmiyor. **Bağlantılar koşulsuz
  silinmiyor:** ana metindeki bağlantı içeriktir, korunuyor; yalnız imza
  bölgesindeki (neredeyse tümüyle linkten ibaret) site/sosyal bağlantısı
  atılıyor (`baglantiSatiri`). Gövde tümüyle imza çıkarsa (ör. muhabir metni
  mail üzerinden düzeltip yalnız imzasıyla dönmüş) ham imza dökülmüyor: bölgede
  "sert çıpa" (e-posta, telefon, bağlantı, ünvan, kurum) varsa gövde boş
  bırakılıp ekranda sönük "yalnızca imza" işareti (`.posta-bos`, `postaBosGovde`)
  çıkıyor; yalnız kapanış/ad ise (ör. "شكرا") kısa metin korunuyor. Yeni metin
  boşsa düzeltilip dönen metin alıntıdadır: `postaAlintiMetni` tamMetin'deki ilk
  alıntı bloğunu çıkarıyor (From/Sent/To/Subject başlıkları ve "> " ön ekleri
  atılır, ikinci/iç içe alıntıda durulur, kalan imza temizliğinden geçer) ve
  balonda ince kenarlı alıntı stiliyle (`.posta-alinti`) gösteriliyor; böylece
  muhabirin mail üzerinden harekeleyip/düzeltip döndüğü metin görünüyor. Ekler başlıksız, dosya
  biçiminde kutu (`.posta-ek`, dosya ikonu + ad; basınca dosya iner, aşağıda "Ekin kendisi");
  ek standardı (`eposta.ts → ekGorunur`, `gizliEkMi` tersi; kullanıcı:
  1x1 piksellik "pastedImage" ek diye görünüyordu, standarda uymayan hiç
  görünmesin): belge, tablo, sunum, arşiv, ses, video ve iletilmiş posta her
  zaman görünür; fotoğraf (jpg, png, heic) yalnız adı otomatik ad
  (image001, image, pastedImage, Outlook-…, clip_image, unnamed, part1, GUID'li)
  ya da imza/sosyal/logo/çevre/ünvan görseli değilse (telefonun IMG_1234.JPG'si
  görünür); gerisi (gif, svg, bmp, webp, ico, tiff, winmail.dat, ics, uzantısız)
  hiç görünmez. Kapı gövdeye gömülü (IsInline) ya da 30 KB'tan küçük görseli
  ek saymıyor (`worker/src/ews.ts → imzaGorseliMi`; 5-10 KB'lık imza
  görselleri, fotoğraf büyük olduğu için kalır). Standart Posta balonu,
  sohbetin dosya sütunu ve Orijinal e-posta kartında aynı. Sohbet listesi kontürlü ayrı kartlar
  (`.posta-sohbet`: renkli avatar harfi, başlık, `@gönderen`, mesaj sayısı). Telefonda tek ekran:
  sohbet seçilince liste gizlenir, "← Sohbetler"le dönülür (`.posta-duzen.secili`).
  Boşluksuz uzun konu ve gönderen adı (gerçek postada "RE:FW:TRT_Arabi_…",
  adsız gönderenin adresi) kırılır (kullanıcı: telefonda Posta sağa taşıyordu;
  `.posta-duzen { overflow-wrap: anywhere }`, esnek öğeler `min-inline-size: 0`),
  saat ve sayılar tek satırda. Demonun örnek postaları boşluklu olduğu için
  testler yakalamıyordu; `testler/posta.cjs` uzun konulu posta ekliyor.
  Telefonda (kullanıcının düzeltmeleri): balon alanı boşa daralmaz (en çok
  genişlik, gelen/gideni ayıran %8 girinti); yenile "Gelen posta"
  başlığının sağında yazısız simge (`posta-basi`, `data-posta-cek`);
  "← Sohbetler" düğme görünümünde (`.posta-geri`); başlık altındaki ara,
  okunmadı ve sil yalnız simge, ilk balona boşluk az; tarih/saat ve kime/CC
  satırı küçük ve sönük; bağlantı arayüz yazı tipinde ve biraz küçük; yanıt
  kutusu Gönder'le aynı boyda (44 px) başlar, yazdıkça uzar, boşken ipucu
  arayüzün yönünde (Türkçede solda, Arapçada sağda), dikeyde ortada.
  Sohbetin başlığında 🔍 (kullanıcı: sohbet içinde arama; `Posta.tsx →
  useSohbetAramasi`, `SohbetAramaCubugu`): balonda görünen metin, gönderenin
  adı ve ek adları aranır (`balonIcerigi`, `arama.ts → sozcuklerUyar`: hareke
  ve hemze fark etmez; gizli imza ya da alıntı eşleşip boş görünen balonu
  işaretlemesin diye ham metin değil). Eşleşen balon çerçeveli, gezilen dolu;
  en yeni eşleşmeden başlar, sayaç "1/n", oklar ve Enter/Shift+Enter gezer,
  Esc kapatır; başka sohbete geçince kapanır.
  Bütün postalarda arama (kullanıcı: sohbet içi değil, hepsinde; "Sohbetler"
  kartının başlığında "+"nın hemen solunda 🔍, `Posta.tsx → useGenelArama`):
  konu, balonun metni, gönderen ve ek adları; liste eşleşen sohbetlere süzülür,
  satırda eşleşen son mesaj ve eşleşme sayısı; açılan sohbette aynı sorgu sohbet
  içi aramada açık gelir (`useSohbetAramasi(…, onSorgu)`).
  Okunmamış (kullanıcı: hangisi okunmuş görünmüyordu; kurallar `postaOkuma.ts`):
  kişiye bağlı harita `Durum.postaOkunan` (`HARITA_ALANLARI`, kuralda
  `kendiAyari`): taban, grup ve iplik başına son bakış; ondan yeni gelen posta
  okunmamış, giden sayılmaz. İlk açılışta taban dün (`ILK_TABAN_SAAT`): eski
  postalar birden okunmamış görünmesin. Açılan sohbet okunmuş sayılır; sohbette
  "Okunmadı yap", listede "Okunmamış · n" süzgeci ve "Hepsini okundu say".
  Okunmamış sohbet kalın, kenarı vurgulu, sayılı; menüde Posta'nın sayısı
  (`okunmamisSayisi`, grubu kayıttan: kapıyı beklemesin). Bakış kendiliğinden
  yazıldığı için izlemede ve eşitlenmeden sessizce yazılmaz
  (`eylemler.ts → postaOkumaYaz`). Outlook'la eşit
  (kullanıcı: ana sayfadaki Posta sayısı okunmamışlar olsun; postalar Outlook'ta okununca burada
  okunmamış kalıyor, sayı her postayla büyüyüp toplam gibi görünüyordu): çekişte kapı kişinin gelen
  kutusundaki okunmamışların Message-ID'lerini de sorar (`worker/src/ews.ts → okunmamisIstegi`,
  `IsRead=false`, en çok 200; aynı doğrulanmış bağlantıda tek deneme, `okumaOturumu → iste(…, tek)`;
  reddedilirse yok sayılır), tarayıcı kayıttakilerle kesişenleri okuma kaydına yazar
  (`PostaOkuma.outlook`, `eylemler.ts → postaOutlookOkunmamis`; küme değişmedikçe ve yeni posta
  yokken yazılmaz). Okunmamış: burada açılmamış ve Outlook'ta da okunmamış; Message-ID'siz ya da son
  çekişten sonra gelen posta yalnız ilk kurala göre (`okunmamisMi`). "Okunmadı yap" Outlook'ta
  okunmuşu da okunmamış yapar. Planlama'nın ana sayfası açılınca kutu sessizce çekilir (Next Day'le
  ortak, 15 dakikada bir; `bilesenler/sessizPosta.ts → useSessizPosta`). Test `testler/posta-okuma.cjs`,
  kapıda `ews.test.ts`.
  Basit mesaj mantığı (kullanıcı: "karmaşık olmasın, ama kim kime yazdı
  bilinsin"):

### Yanıtta

- Yanıtta (`Yazma`, `.posta-yaz-alani`) alıcılar metne yazılır (kullanıcı):
  "@Ali, Veli" satırı Kime, "cc: …" (ya da "cc …") CC, "bcc: …" BCC; Arapça
  klavyede "نسخة:" CC, "مخفية:" BCC (iki nokta şart: "نسخة من التقرير…"
  cümlesi CC sanılmasın). Virgülle (Arapça "،", ";") birden çok, satır
  nerede olursa olsun; bu satırlar postanın metnine girmez (`eposta.ts →
  postaKomutlari`, `komutSatiri`). Ad ya da adres: `adresCoz` (tam ad
  Arapça/Latin/yerel kısım, yoksa adın geçtiği tek kişi; birden çok uyarsa
  yazışmadakiler öncelikli, yine çoksa bulunamadı). Satırda yazarken öneri
  (`yarimOge`; önce yazışmadakiler), seçilen satıra yazılır (ad tek kişiye
  çözülüyorsa ad, değilse adres). @ yoksa "tümünü yanıtla" (`yanitAlicilari`:
  son gelen postanın göndereni ve Kime'si Kime'ye, CC'si CC'ye; kendi adresi
  ve grup çıkar; gelen yoksa gidenin alıcıları). @ varsa Kime o; yazışmanın
  CC'si kalır, cc satırı eklenir. Kime/CC/BCC kutunun üstünde çip satırında
  (`data-posta-alicilar`); bulunamayan ad kırmızı çip, gönder pasif
  (`aria-disabled`, nedeni ipucunda ve basınca). BCC kayda yazılmaz: kayıt
  grupta ortak, CC'deki grup BCC'yi görürdü. Konu "RE: …".

### Sohbetlerin yanında + yeni posta

- "Sohbetler"in yanında "+" yeni posta (`YeniPosta`, `Pencere`): Kime, CC
  (grup kilitli çip), "BCC ekle"yle BCC, konu, metin; alıcısız gönderilmez.
  Sohbet konunun çekirdeğiyle açılır.

### Adres girdisi çip + yazı alanı

- Adres girdisi çip + yazı alanı; Enter/virgül çipe çevirir, geçersiz adres
  çip olmaz ve bildirilir; öneriler (e-postası olan kayıtlı kişiler ve
  yazışmalarda geçen adresler; Arapça, Latin ad ya da adresle) kutunun
  altında düğme (`datalist` değil, Android).

### Kim kime yazdı

- Kim kime yazdı: her balonun altında sönük "→ kime · CC: …"
  (`AliciSatiri`, `PostaMesaji.kime`/`cc`; adres yerine kayıtlı kişinin adı,
  yoksa yerel kısmı, tamamı ipucunda). Kapı gelen postanın To ve Cc'sini ayrı
  okuyor (`ews.ts → getItemCoz`, `EwsMesaj.kime`/`cc`).

### Gönderim kapıda EWS CreateItem

- Gönderim kapıda EWS `CreateItem` (`SendAndSaveCopy`; `worker/src/ews.ts →
  createItemIstegi`, `GidenPosta`: çoklu Kime, CC, BCC; şema sırası To, Cc,
  Bcc). Gövde her zaman HTML: düz metin `ews.ts → metinHtml` ile satır
  satır yönlü (`satirYonu`: harflerin çoğunluğu Arapçaysa `dir="rtl"` ve sağa
  yaslı, değilse sola, eşitlikte ilk harf; harfsiz satır öncekinin yönünde;
  kullanıcı: karışık postada Latin satırlar sağa yaslanıyordu). Satır `<p>`,
  yönü `dir`, `align` ve `direction`/`text-align` ile (`satirHtml`): Arapça
  çağrıya yanıtta Outlook'un Word motoru div'in hizasını ezebiliyor; plan
  postasının metni de aynı kuralla (`planGonder.ts → govdeliHtml`), süzgeç
  `align`'ı tutar. Düz metin gövdede
  Outlook Arapça postayı karşıya sola yaslı gönderiyordu; PKG geri
  bildirimi de bu yoldan, `POST /posta/gonder` (dış muhabir ve onay bekleyen hariç).
  **Grup adresini kapı her zaman CC'ye ekler** (tarayıcıya bırakılmıyor:
  yazışma grupta kalsın, yanıtlar kutudan geri gelsin); adreslerden biri
  bile geçersizse gönderim reddedilir (`index.ts → adresListesi`), en çok 50
  alıcı; Planlama ve hesap yöneticisinde BCC ile toplam 500'e kadar
  (`POSTA_TOPLU_SINIR`, Exchange'in varsayılan sınırı; duyuru için). Kapı gerçekten gönderdiği Kime/CC'yi döndürür; giden balon onunla
  eklenir (`eylemler.ts → postaGidenEkle`, `PostaMesaji.giden`, sağda yeşil).
  Demoda yalnız ekrana.

### Grup CC'de olduğu için gönderilen posta kutuya geri düşer

- Grup CC'de olduğu için gönderilen posta kutuya geri düşer:
  `postaIsle` onu Message-ID'siz giden balonla (metnin başı aynı, 6 saat
  içinde) eşleştirip yeni mesaj saymaz, yalnız Message-ID'sini ve sunucudaki
  yazışma kimliğini öğrenir; konudan açılmış iplik o kimliğe taşınır. Kendi
  postası dönmeden yanıt gelirse sunucu kimliğinde sohbet yoksa aynı konuyla
  buradan açılmış sohbete katılır.

### Çağrı yanıtı öneriye de aktarılır

- Çağrı yanıtı öneriye de aktarılır (kullanıcı: sohbet olduğu gibi dursun,
  işe yarayan öneriye geçsin; öneri her halükarda Planlama'nın
  kontrolünden geçiyor): kutudan çekilen her posta sohbete yazıldıktan
  sonra `eylemler.ts → cagriYanitiysaIsle`'den geçer, çağrıya verilmiş
  muhabir yanıtıysa mevcut yanıt akışına (`epostaYanitiIsle`, "Gelen
  yanıtlar", `yanittanOneriTaslagi`) girer. Konuda `ND-`/`HP-` etiketi
  varsa o çağrı: gönderen tanınmıyorsa "eşleşmedi" (elle bağlanır),
  tanınıyor ama çağrının BCC'sinde değil ve muhabir (dış ya da iç) değilse
  alınmaz (planlamacının kendi yanıtı, grubun geri dönen postası onun adına
  öneri açardı). Etiket silinmişse gönderen o çağrının BCC'sinde ve konu
  çağrının konusuyla (`cagriKonusu`, etiketsiz çekirdek; kurumun başlığı "طلب خطة اليوم التالي / 06 نوفمبر - الجمعة", "طلب الخطة الأسبوعية للفترة بين 14 - 20 نوفمبر", önceki başlık da `cagriKonulari`'nda) aynı olmalı; yoksa
  muhabirin her postası öneri olurdu. Aynı muhabirin aynı çağrıya sonraki
  postası (reddedilmemiş, geri çekilmemiş e-posta önerisi varken) yeni öneri
  açmaz: metni önerinin `satirlar`'ına girer, hareket `takipSatiriEklendi`
  (Planlama'ya); elle içe aktarmada da aynı. "Önerim yok" önerisiz.
  Aynı öneri iki yoldan (kullanıcı: bazı muhabirler öneriyi hem sistemden
  hem postayla gönderiyor, liste çift doluyordu): içerik karşılaştırılır
  (`oneriPlanlari.ts → ayniIcerik`: kısa olanın anlamlı sözcüklerinin en az
  %60'ı ötekinde, en az dört sözcük; postada imza `postaMetniSadelestir`le
  atılıp). Önce sistem, sonra posta: posta aynı muhabirin o çağrının
  (bağlı değilse aynı gün/hafta) sistem önerisine bağlanır, yeni öneri
  açılmaz (`yanitiYerlestir → sistemde`; öneride `yanitId` boşsa yazılır,
  hareket `postaOneriyeBaglandi`). Önce posta, sonra sistem: postanın açtığı
  öneri Planlama dokunmamışsa (yeni, satırsız, arşivde değil) sistemden
  gelenle yer değiştirir, kimliği ve `yanitId`'si kalır (`oneriGonder →
  postada`); değerlendirmeye girmişse eş öneri kuralı sürer. Postada başka
  öneri de varsa "Bu yanıttan öneri ayır". Test `testler/posta-cift-oneri.cjs`.
  Önerinin "Orijinal e-posta" kartı (`Eposta.tsx → EpostaKaynagi`;
  kullanıcı: altındaki bilgiler çöp gibiydi): gönderen, adres, gün ve konu
  ayrı satırlarda, adın dışındakiler sönük; gövde Posta balonu gibi
  sadeleşmiş, imza altında küçük ve sönük, her bilgisi ayrı satırda
  (`imzaSatirlari`, `imzaSatiriTemizle`: Outlook'un "<mailto:…>" kopyası ve
  "mailto:" atılır); ekler ad listesi değil Posta'daki dosya kutusu
  (`bilesenler/PostaEki.tsx`: `DosyaIkonu`, `useEkIndir`; basınca iner),
  imza görselleri (`gizliEkMi`) hiç görünmez.
  Postadaki bağlantılar tıklanabilir (kullanıcı): Posta balonu, kartın
  gövdesi, imzası ve tam metni `bilesenler/BaglantiliMetin.tsx`'ten geçer;
  http(s):// ve www. adresleri yeni sekmede açılan bağlantı, sondaki
  noktalama (Arapça virgül dahil) adrese katılmaz. İşin yazışması
  (`oneri/Yazisma.tsx`) ve doğrudan mesajlar da (kullanıcı: yazışmadaki
  WeTransfer bağlantısı tıklanmıyordu).
  Dosya aktarım bağlantıları (kullanıcı: muhabirler dosyayı WeTransfer ya da
  benzeriyle gönderiyor; aşırı sistem kurmadan, yer harcatmadan önizleme):
  `src/transfer.ts` WeTransfer, Smash, OneDrive, Google Drive ve Dropbox
  bağlantısını tanır, `bilesenler/TransferKarti.tsx` metnin altında kart
  gösterir (servis, ad, "Aç"). Dosya kayda ya da depoya girmez (WeTransfer'de yalnız liste kapıdan):
  Drive'da herkese açık dosyanın küçük resmi (`thumbnail?id=`, gelmezse
  gizlenir) ve "Önizle"de Drive'ın oynatıcısı (`/preview`), klasörde gömülü
  klasör görünümü; Dropbox'ta `raw=1` doğrudan dosya, görsel küçük resim,
  video/ses "Önizle"de tarayıcının oynatıcısında. Çerçeve ve video yalnız
  basınca yüklenir. WeTransfer (kullanıcı: WeTransfer'le gelen videoların da önizlemesi olsun):
  açık önizleme yolu ve köken izni yok; kapı (`worker/src/aktarim.ts`, `POST /aktarim`; kısıtlı kişi
  yalnız kendi paketinin videosu için, uretim-paket-sayfasi.md "Videolarım") WeTransfer'in kendi indirme sayfasının iki isteğini yapar: `prepare-download` (dosyalar: ad,
  boyut; 10 dk önbellek) ve tek dosya için `download` (geçici doğrudan adres, önbelleksiz). we.tl
  çözülür; yalnız wetransfer.com/we.tl'ye gidilir. Video kapıdan geçmez, kayda girmez: tarayıcı
  WeTransfer'den oynatır. Aktarımda birden çok video varsa haber paketinin dosyası açılır (kullanıcı:
  bağlantıda birden fazla video var, seçilemiyor; "تقرير" gibi aramalarla haber paketi hangisiyse o ana
  sayfaya gelsin, geçmişler için de): `TransferKarti.tsx → paketDosyasi`, adı paketi söyleyen (تقرير, report,
  PKG, final, نهائي, مونتاج…) önde, ham görüntüyü söyleyen (rushes, خام, لقطات, مقابلة, SOT…) geride; tek video,
  eşitlik ya da adı bir şey söylemiyorsa oynayan ilk dosya. Paketin oynatıcısında ve Videolar'da açılır, çiplerde
  "Haber paketi" diye önde; kartın dosya listesinde kendiliğinden açılır. Ekranda seçildiği için kayda yazılmaz,
  geçmiş paketlerde de geçerli. Kartta "Önizle" (`TransferKarti.tsx → WeTransferDosyalari`, `aktarimKapi.ts`;
  yalnız gerçek kipte, dış muhabirde yok): basınca dosya listesi, oynatılabilir dosyada (video, ses,
  görsel) "Önizle"; tek dosyalı aktarım hemen açılır; silinmiş aktarımda "bulunamadı ya da süresi
  dolmuş"; aktarımın son günü (`expires_at`). Ham yayın/kamera biçimi (MXF, AVCHD, RAW…; `HAM_VIDEO`;
  kullanıcı: MXF'te önce deneyip uyarı veriyordu; WeTransfer de bunları önizlemiyor, `previewable: false`):
  "Önizle" yok, "Ham video (MXF) · tarayıcıda önizlenemez" notu ve "İndir" (tek dosyanın geçici adresi
  yeni sekmede; pencere basışta açılır, telefon tarayıcısı sonradan açılanı engelliyor). Oynatma hatası
  veren dosyada da uyarı ve "İndir". MXF film şeridi (kullanıcı: "paralı bir şey istemiyorum, sadece önizleme"; `src/mxfSerit.ts`,
  `TransferKarti.tsx → MxfSeridi`): "Önizle"ye basınca dosyanın başındaki bilgi kısmı (ilk görüntü verisi
  anahtarına dek, ~30 KB) ve videonun 6 noktasından (%4…%95) 4'er MB kapıdan alınır (`POST /aktarim
  {adres, dosya, bas, uzunluk}`, `aktarim.ts → aktarimParcasi`, Range; WeTransfer'in indirme sunucusu köken
  izni vermiyor; geçici adres 2 dk önbellekte, reddedilirse yenisi); tarayıcı ffmpeg.wasm (çekirdek
  @ffmpeg/core 0.12.10, jsDelivr'den yalnız basınca, ~30 MB, tarayıcı saklar) ile her parçadan bir tam kare
  çıkarır (yalnız ilk görüntü kanalı, `-skip_frame nokey`; kare PNG: wasm'ın MJPEG kodlayıcısı gerçek XDCAM
  karesinde çöküyordu). Kareler süreden (bilgi kısmındaki Duration) zamanla etiketli, basınca büyür. Gerçek
  XDCAM HD422 (50 Mbit/s, 1,2 GB) dosyada ~25 MB veriyle 6 kare. Test sentetik MXF'le, çekirdek yerelden.
  MXF'in oynayan önizlemesi (kullanıcı: muhabire "MXF göndermeyin" demeden MXF'i önizlemede görebilmek; yayın
  dosyasına dokunulmaz; sunucu ve ücret yok; `src/mxfVekil.ts`, `TransferKarti.tsx → MxfOynatici`): şeridin
  Kendiliğinden başlar (kullanıcı: ayrı şeylere basmak zorunda kalmayalım, Wi-Fi'de kendisi yapsın, yüksek
  harcamada değil; `mxfVekil.ts → mxfKendiligindenKural`): Wi-Fi/kablo ya da bağlantı türünü söylemeyen
  tarayıcıda bilgisayar evet; mobil veri, veri tasarrufu ya da türü bilinmeyen telefon hayır, o zaman şerit ve
  "Videoyu oynat · <boyut> indirilir" (`data-mxf-oynat`). MediaSource yoksa (iPhone) yalnız şerit. Dosya
  kapıdan 4 MB'lık parçalarla, aynı anda 4 istek iner (izleyende dosyanın tamamı iner: 50 Mbit/s'te dakikası
  ~400 MB). Video çerçevesinde (Videolar, paket sayfası; `TransferKarti.tsx → MxfCerceve`; kullanıcı: öbür
  videolar gibi düzgün görünsün) çerçeveyi doldurur: hazırlanırken kapak ve "Video hazırlanıyor %n", oynarken
  üstte ince indirme çubuğu, "İndir" köşede yuvarlak simge (boyutu ipucunda); posta ve öneri kartında
  (`MxfOynatici`) kartın içinde. GOP başından (`gopKesimi`: tam kareyle başlayan resim öğesi, önündeki
  sistem öğesinden) kesilen parçalar (ilk 12 MB, sonra 48 MB) bilgi kısmıyla birleşip ffmpeg.wasm'da küçük
  videoya çevrilir: MPEG-2 dörtte bir boyda çözülür (`-lowres 2`, 1920x1080 → 480x270; başka sıkıştırmada
  küçültmeyle), ilk iki ses kanalı birlikte (`amerge`; XDCAM'de muhabir sesi ve ortam sesi), H.264+AAC parçalı
  MP4; tarayıcı H.264'ü MediaSource'ta açmıyorsa VP8+Vorbis WebM (Opus ses birleştirilince wasm'da sekmeyi
  çöktürüyordu). Parçalar MediaSource'a "segments" kipinde öncekinin sonuna iki kare (`BINDIRME` 0,08 sn)
  bindirilerek eklenir: açık GOP'ta kesimde bir iki kare düşüyor, boşlukta oynatma takılıyordu. İlk parça
  hazır olunca oynar, arkası oynarken gelir, altında yüzde. Ölçüm (sentetik XDCAM, 1080, 4 ses): 30 sn'lik
  206 MB ~8 sn'de çevrildi (~4 kat hız), darboğaz indirme. Sayfadan çıkınca indirme durur. Test
  `testler/transfer-wetransfer.cjs` (iki sesli, iki parçalı sentetik MXF; sınırda takılmadan oynama).
  Posta güvenliğinin sardığı bağlantılar (kullanıcı: WeTransfer bağlantısının yanında uzun trendmicro.com
  adresi ve "<…>" parçaları, Arapça satırda karışıyordu): Trend Micro "clicktime" ve Microsoft Safe Links,
  asıl adres `url=`'de. Gösterimde açılır (`BaglantiliMetin.tsx → sarmalayicilariAc`, bağlantı ayrıştırıcısının
  girişi; kayda dokunulmaz, eski postalar da düzelir): asıl adres hemen önünde yazılıysa ("asıl<sarılı>")
  sarmalayıcı silinir, değilse yerine asıl adres. Kapı HTML'de de açar (`ews.ts → sarmalayiciAc`): sarılı
  "Dosyaları al" adresi aktarım sayılmıyordu. Testler `worker/test/ews.test.ts`, `testler/transfer.cjs`. Resmî hizmet değil: WeTransfer değiştirirse
  "ulaşılamıyor" der, "Aç" yerinde. Testler `worker/test/aktarim.test.ts`, `testler/transfer-wetransfer.cjs`
  (sahte okuma `window.__aktarimGetir`, sentetik `testler/ornek.webm`). WeTransfer/Smash 7 günden eski postada "süresi dolmuş
  olabilir" (sönük). Kartlar: Posta balonu, Orijinal e-posta kartı, işin
  yazışması, doğrudan mesaj, önerinin bağlantıları (öbür bağlantılar çip),
  paket sayfası. Aktarım bağlantısı imza sayılmaz (`eposta.ts →
  AKTARIM_BAGLANTISI`: yalnız bağlantıdan oluşan yanıt "yalnızca imza"
  görünüyordu, bağlantıdaki uzun sayı telefon sanılıyordu); kapı HTML'i
  metne çevirirken aktarım bağlantısının adresini yazının yanında tutar
  (`ews.ts → htmlMetin`). Test `testler/transfer.cjs`.
  Görev postasının yanıtındaki video bağlantısı pakete kendiliğinden yazılıyor: kural
  uretim-paket-sayfasi.md › Görevlendirme postası.
  Yalnız selam ya da teşekkürden oluşan kısa yanıt ("günaydın", "صباح الخير",
  "شكرا"; `eposta.ts → selamMi`, `bosYanitMi` içinde) öneri olmaz, "önerisi
  yok" sayılır. E-postadan doğmuş, karara girmemiş öneriyi (yeni ya da
  değerlendirmede, planda kaydı yok) planlamacı her yerde "Sil"le izsiz
  siler (`Tablolar.tsx → EpostaOneriSil`: kartta ve satırda çöp simgesi, ana
  sayfa tablosunda, plan ekranının öneri penceresinde, ayrıntıda; ilk sürümde
  yalnız ayrıntıdaydı, Planlama orada aramıyordu; `eylemler.ts →
  epostaOnerisiSil`, `epostaOnerisiSilinir`; öneri değerlendiren ya da
  `oneriSilme` yetkili): öneri, yazışması ve hareketleri gider, "silindi"
  hareketi yazılmaz; e-posta Gelen yanıtlar'da "önerisi yok" olarak kalır.
  Bildirimde "N yeni posta · M öneriye aktarıldı". Gerçek kipte, Node'da
  denendi; e2e'ye girmiyor (demoda kutu yok).

### İçe aktarma kartı

- İçe aktarma kartı (Outlook'tan sürükle-bırak, `.eml`, yapıştır) kalktı:
  posta kutudan geliyor. Demoda örnek yazışmalar `ornek.ts → ornekPosta`
  (kurgusal). Kısıtlı muhabir görmez (koleksiyon `KISITLI_OKUR`'da değil;
  kural catch-all'u kapsıyor). Test `testler/posta.cjs`; `postaIsle`'nin
  geri dönüş ve iplik kuralı gerçek kipte, e2e'ye girmiyor.

### Sohbet gruba göre ayrı

- Sohbet gruba göre ayrı (gerçek kip): her mesaj çekildiği grup adresine
  etiketleniyor (`PostaMesaji.grup`, küçük harf; `postaIsle`/`postaGidenEkle`/
  `postalariCek` grubu yazıyor, giden yanıt ipliğin grubuna); Posta ekranı
  yalnız kişinin kendi grubunu (`postaKimlikGetir().grupAdresi`) gösteriyor,
  biri kendi hesabıyla çekince başka birimin postası karışmasın. Koleksiyon
  hâlâ ortak (herkes okuyabiliyor), ayrım ekranda süzgeçle; demoda süzgeç
  yok. Kişiye özel kimliğe geçmeden önce admin hesabından çekilip ortak
  havuzda kalan etiketsiz mesajları, admin Posta'yı açınca bir kez kendi
  grubuna mal ediyor (`eylemler.ts → postaEtiketsizleriGruba`, yalnız tam
  yönetici, yalnız etiketsize dokunur).

### Gerçek kipte otomatik besleme EWS köprüsüyle

- Gerçek kipte otomatik besleme EWS köprüsüyle (`worker/src/ews.ts`,
  `ntlm.ts`, `posta-ayar.ts`): kurumun Exchange'i (posta.trt.net.tr) yalnız
  NTLM/Negotiate kabul ettiği ve Worker'ın fetch'i NTLM el sıkışmasını tek
  bağlantıya sabitleyemediği için ham TLS soketinde (`cloudflare:sockets`)
  elle NTLMv2 + minimal HTTP/1.1 yürütülüyor. Worker FindItem+GetItem ile
  gelen kutusunu okuyor (GetItem küçük gruplar hâlinde, aynı bağlantıda:
  tek büyük yanıt okuma zaman aşımına düşüyordu; her okumada 20 sn sınır;
  sunucu bağlantıyı yanıtsız kapatırsa ya da okuma zaman aşımına düşerse
  `ews.ts → okumaOturumu` yeni bağlantıda el sıkışıp aynı isteği yineler
  (en çok iki kez), "Connection: close"da sonraki istek yeni bağlantıda; "bağlantı
  yanıt gelmeden kapandı" uyarısı böyle çıkıyordu. Hata adımıyla döner
  ("GetItem 2/5: … (0 bayt) · 3 bağlantı denendi"): sunucu mu kesiyor görülsün.
  Bir grup alınamazsa alınan postalar `uyari`yla yine döner, bildirimde
  "bir kısmı alınamadı"; bağlantı kopunca hepsi gitmiyor. Gönderim yinelenmez,
  posta iki kez gidebilirdi),
  planlama grubu adresine (To/Cc) gelenleri süzüyor,
  ekleri ad olarak bırakıp gövdeyi `yeniMetin`le temizliyor. **Servis hesabı
  istemiyoruz:** Worker Firestore'a kendi yazmıyor, çektiğini döndürüyor;
  tarayıcı (`src/posta-kapi.ts → postalariCek`) kişinin kendi oturumuyla
  `postaIsle` ile yazıyor. Yani otomatik çekme bir Planlama tarayıcısı
  açıkken olur (bilgisayar tümüyle kapalıyken değil). Posta ekranı gerçek
  kipte açılışta bir kez ve "Postaları çek" düğmesiyle çekiyor. **Kimlik
  kişiye özel:** ortak ayar (sunucu, alan, açık/kapalı) tam yöneticide
  (`posta-ayar` KV; Ayarlar › "E-posta kutusu (EWS)", `ekranlar/PostaAyari.tsx`);
  kullanıcı adı, parola ve grup adresi herkesin kendisinde (kapının KV'sinde
  uid'ye bağlı `posta-kimlik:<uid>`, parola tarayıcıya hiç gelmiyor). Parola
  KV'de AES-GCM ile şifreli (`worker/src/gizli.ts`; kullanıcı: şifreler düz mü
  duruyor): anahtar Worker'ın gizli değeri `POSTA_ANAHTARI`, dağıtım işi yoksa
  rastgele üretip yazar, varsa dokunmaz (değişse kayıtlı şifreler çözülemez,
  çözülemeyen boş sayılır, kişi yeniden girer). Düz kalmış eski kayıt anahtar
  varken ilk okumada şifrelenir. Test `worker/test/gizli.test.ts`. Şifre reddi (kullanıcı: şifresi değişen kişi yeni şifreyi girip kaydedince kabul edilmiyordu):
  "Bağlantıyı dene" kayıtlı eski şifreyi deniyordu, kapı da eskisiyle her 15 dakikada iki kez giriş
  deneyip kurumun sunucusunda hesabı kilitleyebiliyordu. Exchange 401 dönünce kimlik işaretlenir
  (`PostaKimlik.reddedildi`, `index.ts → kimlikReddiniYaz`), işaret dururken çekme, gönderme, ek ve
  otomatik çağrı o şifreyle denemez (`kimlikReddedildi`, ekranda `kapiParolaReddi`); yanıt gönderiminde
  iki yolda da reddedilen şifreyle yeni posta denenmez. Yeni şifre ya da kullanıcı adı işareti kaldırır
  (`postaKimlikBirlestir`). "Bağlantıyı dene" formda yazılmış, kaydedilmemiş şifreyi dener
  (`/posta/dene {kullanici, parola}`, kaydetmez); kayıtlı şifreyle denemede başarı işareti kaldırır.
  Kaydet yeni şifreyi hemen sınar, kart reddi satırla söyler (`data-posta-parola-reddi`). Her kişi
  kendi kurumsal hesabını ve kendi biriminin grup adresini girer (planlamacı
  planlama grubunu, Newsdesk kendi grubunu), böylece herkes kendi grubunun
  yazışmalarını görür. Kimlik formu Ayarlar'da (`ekranlar/posta/
  PostaKimlik.tsx`, Ayarlar'da `GERCEK && postaGorebilir(ben)`); dileyen
  girer, zorlama ve hatırlatma yok (Posta sayfasındaki zorunlu kart, zilde
  hatırlatma ve `posta-kimlik-durum.ts` kalktı). Posta sayfası açılışta parola
  varsa sessizce çeker, yoksa hiçbir şey yapmaz; kimliksiz kişi Ayarlar'dan
  girer. `/posta/cek`, `/posta/gonder`, `/posta/dene` çağıranın
  kendi kimliğini (uid) + ortak sunucu/alanı kullanır, çağıranın grup
  adresiyle süzer. Worker uçları: `GET/PUT /posta/ayar` (tam yönetici, ortak),
  `GET/PUT /posta/kimlik` ve `POST /posta/dene` (Planlama/yönetici, kendi),
  `POST /posta/cek` (Planlama/yönetici).
  Ekin kendisi (`POST /posta/ek`, `ews.ts → ekIndir`, istemcide `posta-kapi.ts →
  postaEkiGetir`, `Posta.tsx → useEkIndir`): kayıtta yalnız adı var; kişi
  ekte ya da yandaki dosya sütununda basınca kapı postayı onun kendi
  kutusunda (gelen kutusu) Message-ID'siyle bulur (EWS kimlikleri kutuya
  özgü, sohbet ortak), ekleri listeler, adı tutanı GetAttachment ile çekip
  olduğu gibi döndürür; tarayıcı indirir, hiçbir yere saklanmaz. 20 MB üstü
  reddedilir (Worker belleği); kişinin kutusunda olmayan posta "bulunamadı".
  Yanıt okuyucu parçaları biriktirip yalnız tamamlanınca birleştiriyor
  (`yanitOku`): her parçada bütün tamponu kopyalamak büyük ekte işlemciyi
  bitiriyordu. Demoda kutu yok, iner yerine bildirim.
  NTLMv2 kriptosu MS-NLMP §4.2.4 vektörleriyle sınanıyor; testler
  `worker/test/ntlm.test.ts`, `ews.test.ts`, `posta-ayar.test.ts`
  (`cd worker && npm test`). Microsoft Graph yolu (dinleyici kutu +
  abonelik) ileride aynı `postaIsle`'yi besleyebilir
  (`belgeler/eposta-entegrasyonu.md`).

### Otomatik öneri çağrısı

- Otomatik öneri çağrısı (kullanıcı: çağrıyı her gün elle göndermek
  istemiyor; sonra: metin, saat ve takvimde kimin göndereceği ayarlansın,
  ekran kalabalık olmasın; `src/otoCagri.ts`, kapıda `worker/src/oto-cagri.ts`):
  Next Day her gün ertesi günün planı için, haftalık haftada bir sonraki
  haftadan sonraki hafta için (`hpHaftasi`; Cuma'dan 8 gün sonraki
  Cumartesi). Ayar kapının KV'sinde (`OtoCagriAyar`): `zaman` (Next Day
  saati, haftalığın günü ve saati, yanıt için son saat; varsayılan 09:00,
  Cuma 10:00, 15:00), `sablon` (Next Day ve Weekly metni; boşsa kurumun
  metni `cagriGovdesi`/`haftalikGovde`, yer tutucular {gun} {tarih} {saat},
  {aralik} {adres}). Next Day şablonunda süslü parantez içinde yazılmış gün adı,
  tarih ve saat de yer tutucu sayılır (`cagriSablonu.ts → ndYerTutuculari`;
  kullanıcı: kurumun postasından yapıştırılan şablonda "{الخميس}" "{10.12.2026}"
  kalmış, konu 12 Aralık iken her gün 10 Aralık gidiyor, parantez Arapçayı
  bozuyordu); ayar formunda da yer tutucu olarak görünür, kaydedince düzelir.
  Paket açılışta yeniden kurulduğu için kapıdaki sonraki çağrılar da düzelir.
  Test `testler/cagri-sablonu.cjs`. Gönderen o çağrının görevlisi (kullanıcı: ayrı gönderen
  takvimi, istisna günleri ve tek tek "gönderme" işaretleri çok karışıktı;
  Görevler'de zaten görevli var): Next Day çağrısında gönderildiği günün Next
  Day görevlisi (o gün ertesi günün planını o hazırlıyor), haftalıkta Weekly
  görevlisi (`otoCagri.ts → cagriGorevlisi`, `gorevler.ts → temelSorumlular`).
  Tarayıcı paketi kurarken görevliyi kaleme yazar (`OtoKalem.gorevli`, "" yok);
  kapı yalnız "Görevli olduğum gün çağrı benim hesabımdan gitsin" diyene
  gönderir (`gonderenler`, kişi yalnız kendini ekler/çıkarır, `katil`): posta
  o kişinin EWS kimliğiyle gider; izin vermemiş görevlide geçmişe `izinsiz`
  (adıyla), görevli yoksa `gonderen` yazılır, başkasına düşmez. Görevlisi
  yazılmamış eski pakette eski takvim (`haftalik`, `istisna`) geçerli
  (`worker/src/oto-cagri.ts → gununGondereni`); ilk sürümün tek göndereni
  (`uid`) okurken her günün göndereni olur (`otoCagriNormal`). "Bunu gönderme"
  (`atla`) kalktı, paket bırakılırken eski işaretler silinir.
  Kime gönderenin grup adresi, muhabirler BCC'de (çağrı listesindeki; kurumsal ve
  kişisel adresi ikisi de, kullanıcı; `muhabirIletisim.ts → muhabirlerinAdresleri`, hatırlatma ve elle çağrı da; ekranda sayı
  adresin değil muhabirin; adresler listede adın ipucunda); HTML gövde. Çağrı listesi (kullanıcı: çağrının BCC'si programdan
  güncellenebilsin; `veri.ts → cagriListesi`): etkin, izinde olmayan ve listeden
  çıkarılmamış muhabirler; çıkarılanlar `Durum.cagriDisi` (gerçek kipte genel ayar
  belgesinde, planlamacılara ortak; `eylemler.ts → cagriListesiKaydet`, `cagriHazirla`).
  Elle çağrının (Next Day ve Weekly) varsayılan BCC'si ve otomatik çağrı aynı listeden;
  çağrı penceresinde "Alıcıları düzenle"deki seçim "Bu seçimi kalıcı yap"la
  (`data-cagri-listesi-kaydet`) listeye yazılır, listede olmayan "Listede değil"
  işaretli; Ayarlar › Otomatik öneri çağrısı'nda katlı "Çağrı listesi · n"
  (`CagriListesi`, değişiklik hemen kaydedilir). Test `testler/cagri-listesi.cjs`. Zamanlayıcı 15 dakikada bir (`wrangler.toml`,
  `index.ts → CRON_OTO`): saati gelmiş kalemi gönderir (`gununKalemi`,
  İstanbul saati), başarısızı üç kez dener (istek sunucuya yazıldıktan sonra kopan gönderim `belirsiz`, yeniden denenmez: çağrı iki kez gidebilirdi), görevli yoksa ya da izin
  vermemişse ve liste bayatsa geçmişe bir kez yazar. Kapı veritabanını okuyamıyor: gönderen
  listesindeki planlamacının tarayıcısı önümüzdeki 14 günün çağrılarını
  (saatiyle) ve BCC listesini kapıya bırakır (`otoPaketiBirak`; açılışta ve
  saatte bir, değişmediyse yazmaz; zaman ya da metin kaydedilince yeniden
  kurulur). Kayıtta çağrısı olan etiket (elle gönderilmiş) gitmez. Gönderilen çağrıyı kayda uygulamayı açan
  planlamacının tarayıcısı yazar (`otoCagrilariKaydet`, kimlik `oc-<etiket>`,
  hareket `cagriHazirlandi`; `postalariCek` postayı çekmeden önce de): yanıt
  ND-/HP- etiketiyle ona bağlanır. Gönderilemeyen gönderen listesindekilere
  bir kez bildirilir. Ekran Ayarlar › "Otomatik öneri çağrısı"
  (`ekranlar/posta/OtoCagri.tsx`; gerçek kip, çağrı hazırlayan): açık anahtarı,
  kişinin kendi izni (`data-oto-izin`), sıradaki iki çağrı kutuda (tür, gün ve
  saat; "Gönderecek: X", yoksa "Bu gün görevli yok" ve Görevler'e bağlantı ya
  da "X izin vermedi"; konu tek satır); altında katlı "Zaman ve metin" ve
  "Geçmiş". Testler
  `worker/test/oto-cagri.test.ts`.
- Elle çağrı (kullanıcı: otomatiğe ek, istenen an; başlık otomatikle aynı şablonda): aynı kartta
  "Elle gönder" (`data-oto-elle-gonder`: Next Day, haftalık; anahtar kapalıyken de, `cagriHazirla`).
  Kalem otomatiğinki bugünden (`otoCagri.ts → elleCagriKalemi`: Next Day yarının, haftalık
  `hpHaftasi`'nin): konu `cagriKonusu`, metin ayardaki şablon, HTML, BCC `otoBcc` aynı. Düğme
  önizleme penceresi açar (kullanıcı: tıklayınca metin gelsin, tek dokunuşla gitsin; "zaten gönderilmiş"
  onayında hangi haftanın gittiği belli değildi): konu (gün ya da hafta aralığı), alıcı sayısı, metnin
  tamamı (`data-ec-metin`); etiket kayıttaysa ne zaman ve kimin gönderdiği (`data-ec-onceki`, düğme
  "Yine de gönder"); altta tek "Gönder" (`data-ec-gonder`). Cuma'nın haftalık çağrısı ertesi haftanın
  değil ondan sonrakinin (`hpHaftasi`): otomatik o sabah gittiyse elle gönderilen aynı haftadır. Kişinin EWS'iyle 45'erli (`elleCagriGonder`),
  kayda otomatiğinki gibi (`otoCagrilariKaydet`, `oc-<etiket>`), sonra kapıdaki paket tazelenir: o etiket
  otomatikte ikinci kez gitmez, yanıt etiketle öneriye düşer. Saf deneme: konu/etiket otomatikle aynı.

## Çağrıya hatırlatma

- Çağrıya hatırlatma (kullanıcı: haftalık çağrıdan sonra haftanın belli
  vakitlerinde aynı postanın altına iri, kalın, kırmızı "تذكير"; yanıtları
  öneriye düşmeye devam etsin): Weekly ⋯ › "Hatırlatma" (`data-arac="hatirlatma"`;
  çağrısı olan, kesinleşmemiş hafta, `cagriHazirla`), pencere
  `haftalik/Cagri.tsx → HatirlatmaPenceresi` (önizleme, isteğe bağlı not, alıcı
  sayısı, önceki hatırlatmalar). Kişinin EWS kimliğiyle `POST /posta/gonder`:
  Kime çağrının Kime'si, BCC çağrının muhabirleri (kapı sınırı 50, 45'lik
  parçalar), konu `eposta.ts → hatirlatmaKonusu` ("RE: " + çağrının konusu,
  HP- etiketi yerinde: yanıt `cagriYanitiysaIsle`'den öneriye), gövde not ve
  çağrının metni (`hatirlatmaMetni`). Kırmızı başlığı kapı kurar (`baslik`,
  `ews.ts → baslikliHtml`; tarayıcıdan HTML alınmaz). Çağrı Posta'daysa
  (grup Kime'de, kutuya düşüyor) en eski aynı etiketli postanın Message-ID'si
  `yanitlanan` (`cagriMesajKimligi`): kapı `InReplyTo` ve `References` yazar,
  muhabirin posta programında çağrının altına düşer; sunucu şemada reddederse
  bağsız bir kez daha (posta gitmemişti). Kayıt `Cagri.hatirlatmalar`
  (`eylemler.ts → cagriHatirlatildi`), menüde sayısı. Demoda posta gitmez,
  yalnız kayıt. Gönderim tek yerde (`hatirlatmaGonder.ts →
  cagriHatirlatmasiGonder`): pencere de asistan da onu çağırır. Asistanda
  `cagriHatirlat` aracı (kullanıcı: "hatırlatma gönder" deyince asistan ayrı
  posta yazıyordu): onay kartında hafta (çağrısı olan açık haftalar) ve isteğe
  bağlı not, metin kurumun hatırlatması; kapının araç tanımı ve `postaGonder`'in
  açıklaması onu gösterir. Test `testler/hatirlatma.cjs`, `testler/asistan.cjs`,
  kapıda `ews.test.ts`.

## PKG geri bildirimi

- PKG geri bildirimi (kodda "takdir"; ekrandaki adı kullanıcının isteğiyle
  "PKG geri bildirimi", önce "Takdir bildirimi"ydi; kullanıcı: plan onaylanınca kabul edilen paketin
  muhabirine hazır şablonla posta; kendiliğinden gitmesin, tek tek işaretleyip
  göndereyim; `src/takdir.ts`, sayfa `nextday/Takdir.tsx`,
  `#/nextday/:id/takdir`): Next Day "Planı onayla"dan sonra (planlamacıda,
  kabul edilen paket varsa) sayfa açılır; onaylı planda "Takdir bildirimi"
  düğmesiyle sonradan da. Satır başına paket (onaylı ya da üretimde, muhabiri
  belli, TBC ve özel yayın değil; `takdirPaketleri`), her biri ayrı posta;
  adresi (kurumsal, yoksa kişisel) olmayan seçilemez, gönderilmiş olan
  işaretsiz gelir ve "gönderildi · saat" (`Paket.takdirBildirimi`,
  `eylemler.ts → takdirBildirildi`, hareket `takdirBildirildi`). Gönderim
  kişinin EWS kimliğiyle `POST /posta/gonder` (grup CC'de, kapı ekliyor),
  sırayla; demoda yalnız işaret. Şablon (konu "تكليف تقرير {jiha} من {ulke} |
  {strap}", her görev postasında aynı, kullanıcı; ülke önerinin, yoksa paketin yerinin, `takdir.ts → paketUlkesi`; metin "sen" diliyle ama cinsiyetsiz: "مرحبًا", emir kipi yok,
  "نرجو منك" + mastar, sonda "غرفة الأخبار ile iletişim") Ayarlar › "Muhabire
  geri bildirim" kartının ilk satırı "PKG geri bildirimi" (kullanıcı: ayrı
  kartı aynı işi görüyordu, birleşti; `GeriBildirimSablonlari.tsx →
  TakdirFormu`, pencerede; konu, metin, CC, BCC, varsayılana dön; silinmez):
  geri bildirim şablonlarının koleksiyonunda sabit kimlikle (`TAKDIR_SABLONU`),
  öbür şablonların arasında ikinci kez görünmez, onlar yazılırken düşmez. Değeri boş alanın satırı düşer (notsuz "ملاحظة:" yok).
  Kola göre şablon (kullanıcı: program paketinde CC'ye program, ekonomide başkası, haber merkezinin
  feature paketinde başkaları; kollara ayrı metin de): formda sekmeler Genel, Haber, Feature, Program,
  Ekonomi, Spor (`GeriBildirimSablonu.kollar`: ek CC, ek BCC, konu, metin; eski kayıttaki adı
  `kolAdresleri`, okunur, kaydedilince `kollar`a geçer). Genel CC/BCC her postada, kolunkiler üstüne
  eklenir, aynı adres bir kez (`takdir.ts → takdirAdresleri`); kolun boş konusu ya da metni genelinkini
  alır (`takdirKolMetni`; yer tutucuda genel), "Genel metni kopyala" / "Genel metne dön"; kendi metni olan
  kol sekmede noktalı. Önizlemenin başında postanın başlığı gibi Kime, CC (boşsa —) ve varsa BCC (kullanıcı:
  metnin görüldüğü yerde üstte CC de görünsün; `Takdir.tsx → PostaKopyalari`). Kapının kendiliğinden
  eklediği grup adresi de CC'nin başında kilitli ve soluk (kullanıcı; `posta/grupAdresi.ts → useGrupAdresi`,
  posta kimliğinden bir kez okunur; demoda yok). Planlama'nın adresi her görev postasının CC'sinde sabit (kullanıcı;
  `geriBildirim.ts → planlamaAdresleri`, `takdirAdresleri`, özel yayın dahil): kapı yalnız gönderenin kendi grubunu
  ekliyor. Yazılan posta penceresinde kilitli, asistanın kartında 🔒; aynı adres bir kez.
- Ekonomi, Spor ve Programlar görevi stok görevlendirmesinin şablonuyla (kullanıcı: stok görevlendirme
  mailini beğeniyorum, üçünde de aynı şablon; stok dışında kullanılmayan tablonun yerine öbür bilgiler):
  paket sayfası, Next Day, günü olan Weekly kalemi, belge görünümündeki zarf ve asistan. Masa: masanın takibi,
  program bölümü, paketin ya da önerisinin kolu (`takdir.ts → gorevMasasi`). `{tablo}` yerine satırlar
  (`bilgiSatirlari`): عنوان التقرير, الملف, التفاصيل, زاوية المعالجة, المعادل البصري, المكان, يوم البث (plandaysa),
  نوع التقرير (PKG değilse), تكاليف إضافية, ملاحظات; boş olan ve aynı metin yazılmaz, etiketler HTML'de kalın.
  Satırlar metnin içinde, gönderen görür ve düzeltir. Şablonda `{tablo}` silinmişse kapanıştan önceye girer.
  Teslim: paketin günü, önerinin tahmini, plan günü. Programlar'ın ayrı şablonu (`program-gorev`) kalktı;
  orada kayıtlı CC/BCC sürer (`eskiProgramKopyalari`), stok şablonunun Program sekmesinde görünür, kaydedilince
  oraya geçer. PKG geri bildirimi formunda bu üç kolun yalnız adresleri var. Haber ve Feature PKG geri
  bildirimiyle. Test `testler/gorev-postasi.cjs`.
- Stok görevlendirmesi (kullanıcı: kurumun stoktan birimlere giden postaları; şablonu onlardan): günsüz
  (Stok ve programlar) kalemin postası (`takdir.ts → stokGorevEpostasi`; `kalemTakdirEpostasi` günsüzü
  buna verir), Ayarlar'da ayrı sabit şablon "Stok, Ekonomi, Spor, Programlar görevi" (`STOK_GOREV_SABLONU`; kollar
  sekmeleri; Program sekmesinde "Tüm programlar" ve her program kendi alt sekmesinde, kullanıcı: iki
  programın şablonları ayrı; `GeriBildirimSablonu.programlar`: ek CC/BCC, konu, metin; konu ve metin
  önce programın, yoksa program kolunun, yoksa genel, `takdirKolMetni`; PKG geri bildiriminde de
  Programlar'a konmuş pakette `programBolumu`; gönderim
  penceresinin Stok sekmesindeki "Şablonu düzenle" de bunu açar). Varsayılan kurumun metni: konu
  "تكليف تقرير {jiha} من {ulke} | {strap}" (kullanıcı: başlık standart olarak böyle; önceki varsayılanla kaydedilmiş konu da yenisiyle okunur), "{hitap} {ad}" (ilk ad; kişi kadın işaretliyse
  الزميلة العزيزة), "تحية طيبة", "يرجى إنجاز… {jiha}…", "موعد التسليم {teslim}" (09 نوفمبر 2026), ملاحظة
  satırları, `{tablo}`, "تحياتي". {jiha}: للأخبار (haber ve feature), للاقتصاد, للرياضة, "لبرنامج <ad>".
  {tablo}: Stok tablosunun o satırı, sıra no ve başlık satırı olmadan, tablodaki renginde, masrafsızsa
  "لاتوجد" (`stokTablosu.ts → postaTablosu`); posta HTML (`postaGovdesi`: "{tablo}" satırı tablo, düz
  metinde sütun: değer; kurumun postasındaki biçimler: "ملاحظة:" kırmızı, "حصراً" sarı, metindeki yayın
  yeri haber, feature ve ekonomide kırmızı yazı, sporda yeşil, programda sarı, sabah programında
  (tablodaki mavi satır) camgöbeği vurgu; `TakdirEpostasi.vurgular`), tablo ve biçimler yazı alanının
  içinde, gideceği haliyle (aşağıda, Biçimli gövde). Adresler depoda yok,
  Ayarlar'dan girilir. Test `testler/takdir-kol.cjs`.
- Biçimli gövde (kullanıcı: mailde kalın, renk, fon gibi temel biçimler; işler karışmasın): görev postalarında ve
  Posta'nın yeni yazışmasında metin düz kâğıtta yazılır (`bilesenler/PostaMetni.tsx`, TipTap yalnız o an yüklenir).
  Araçlar bilerek altı tane: kalın, italik, altı çizili, yazı rengi, fon, biçimi temizle; renkler sabit beşer.
  Belge biçimi ve postanın HTML'i `postaBicim.ts` (saf): yapıştırılan yabancı biçim ve renk postaya geçmez, HTML
  yalnız biçim ya da tablo varsa gider. Şablon düz metin kalır, biçim o postaya özel.
- Mailin tablosundan düzeltme (kullanıcı: tablodaki değişiklik paketin aslına da işlesin): stok görevlendirmesinde
  tablo metnin içinde (`ekranlar/PostaTablosu.tsx`), hücreye basınca alanı açılır, `eylemler.ts →
  gorevTablosuKaydet` öneriyi, kalemi ve paketi birlikte yazar (strap, işleme, görsel, teslim, masraf, program);
  ayrı kopya yok, tablo kayıttan yeniden çizilir. Kesinleşince Teklifler tablosu kilitli olsa da postası
  gitmemiş işte burası açık; posta gidince ya da paket bitince kapanır. Muhabir ve ülke buradan değişmez (posta o
  kişiye); kalem kalem yazılmış masraf da öneriden. Elle düzeltilmiş metindeki strap, teslim günü ve yayın yeri
  de tabloyla değişir, verilmiş biçim kalır. Tablo metinle silinmez. Test `testler/posta-bicim.cjs`.
- Masraf her görev postasında (kullanıcı: masraf belirtilen paketin masraf miktarı postada her türlü
  yazılsın; `takdir.ts → masrafiYaz`): PKG geri bildirimi (Next Day ve Weekly'nin günlü kalemi), özel
  yayın, Ekonomi, Spor ve Programlar görevi (bilgi satırlarının içinde). Metin tablonunkiyle aynı (`stokTablosu.ts → masrafMetni`: kalem kalem, birden
  çoksa toplam; elle yazılmış ek masraf olduğu gibi). Şablonda `{masraf}` varsa oraya; yoksa
  "تكاليف إضافية:" satırı kapanışın ("مع التحية", "تحياتي") önüne, o da yoksa sona. Masrafsız pakette satır
  yok. Stok görevlendirmesi masrafı tablosunun sütununda yazıyor (masrafsızsa "لاتوجد").
  Test `testler/gorev-postasi.cjs`.
- Masanın (kol, program) ek CC/BCC'si hangi görevlendirme şablonuna (PKG geri bildirimi, Stok
  görevlendirmesi) girildiyse PKG geri bildirimi, stok ve Programlar görevi postalarının hepsinde geçerli
  (kullanıcı: programın CC'si kayıtlı olduğu halde eklenmemişti; adres şablonun değil masanın;
  `takdir.ts → takdirAdresleri`). Postanın programı `postaProgrami`: paketin program bölümü, Planlama'nın
  seçtiği program, yoksa muhabirin tek adayı (birden çok aday varsa program belli değil). Test
  `testler/takdir-kol.cjs`, `testler/gorev-postasi.cjs`.
- **Ekonomi'nin CC'si zorunlu** (kullanıcı: Ekonomi için giden her görev postası mutlaka Ekonomi'nin CC'sini
  taşısın, asistandan gidende de; olmazsa olmaz): `takdir.ts → ekonomiCcli`, posta `zorunluCc` taşır. Ekonomi işi
  paketin kolu, masa takibi ya da önerisinin kolu (`ekonomiPaketi`). Adres dört görev şablonundan hangisinin
  Ekonomi sekmesine girildiyse geçerli (`ekonomiAdresleri`). Gönderim penceresinde kilitli, çıkarılamaz; adres hiç
  girilmemişse posta gitmez, nereye yazılacağı söylenir (`ekonomiCcEksik`). Şablonsuz yazılan postada (Posta'da
  yeni posta, asistanın `postaGonder`'i) alıcı muhabirin Ekonomi paketinin adı ya da Ekonomi görevi geçiyorsa yine
  eklenir (`ekonomiGoreviYazisi`; yanıtta değil). Asistanda görev postası `paketGorevPostasi` aracı (paket sayfasındaki
  düğmenin aynısı, her masada), `paketGorevVer` masayı sorar. Kartta yalnız Ekonomi'nin adresi sabit; şablonun
  genel CC'si (Newsdesk) düzenlenir alanda, sözle de çıkar (`ccCikar`; kullanıcı: Newsdesk'i çıkaramıyordu).
  Newsdesk adresi Ekonomi sekmesinde yazılı olsa da sabit sayılmaz.
  Şablon yalnız varsayılan (kullanıcı: illa şablona oturmasın, asistana anlatayım, dilediğim kişiye göndersin):
  `paketGorevPostasi` alıcı (`kimeKisiler`, `kime`), CC, konu ve metni modelden alır, verilmeyen şablondan;
  hepsi kartta düzenlenir. Masraf satırı serbest metne de girer, stok tablosu girmez; muhabire gitmeyen
  posta pakette "gönderildi" sayılmaz. Yeni bir görev postası yolu eklenirse aynı kural
  sorulur. Test `testler/ekonomi-cc.cjs`.
- Masa tek yoldan (kullanıcı: Stok'ta haberi programa çevirince postanın metni yeniydi, CC'si muhabirin ilk
  masasında kalıyordu; masa nereden değişirse değişsin hepsi aynı yola çıksın): öneri düzenlenince
  (`oneriDuzenle`) ya da kalem kaydedilince (`kalemKaydet`) `eylemler.ts → masaYay` öneriyi, bütün Weekly/Stok
  kalemlerini ve üretime girmemiş paketi (taslak, değerlendirmede, görevsiz onaylı) aynı masaya çevirir;
  üretimdeki paketin masası değişmez (akışı masaya bağlı). Kalemin postası masayı önerinin son halinden
  okur (`stokGorevEpostasi`, `kalemTakdirEpostasi`; eskiden ayrışmış kayıtta öneri kazanır): metin, CC ve BCC
  aynı masadan. Program masasında program belli değilse (Ayarlar'da adresler program başına girilir) "Kabul
  edilen paketler" penceresinde önizlemenin üstünde program sorulur (`TakdirSatiri.programSec`,
  `eylemler.ts → oneriProgramiSec`, öneriye yazılır, bir daha sorulmaz); CC, konu ve metin o programdan
  (kullanıcı: görevlendirme programa olduğu halde CC'de programın adresi yoktu). Test `testler/masa-tek-yol.mjs`.
- Muhabirin adresi (kullanıcı: adres eklendiği halde görev postası "e-posta yok" diyordu): `muhabirAdresi` kaydın her
  adresine bakar: giriş adresi, kurum adresi, kişisel, "Düzenle"den yazılıp etkinleştirmesi beklenen (`yeniEposta`; giriş
  kodu adresi değil). Hesabı açık kişinin profiline yazılan adres atılmaz, `kurumEposta` olur. Adressiz satırda adres
  aynı yerden eklenir (`AdresEkle`, `muhabirAdresiEkle`; paket sayfasındaki "Bildir"de de), liste açıkken adresi
  gelen iş kendiliğinden seçilir. Test `testler/adres-ekle.cjs`.
- Görevlendirme postalarının (PKG geri bildirimi, stok, özel yayın, Programlar) Kime'si muhabirin iki
  adresi de (kullanıcı: iki adresi olan muhabire ikisine de; `muhabirIletisim.ts → muhabirAdresleri`,
  kurumsal ve kişisel, aynısı bir kez); listede ve zarfın ipucunda ikisi de yazar.
  Gönderim ekranında da düzenlenir (kullanıcı: planlardan sonra aynı ekrandan,
  varsayılan şablonun üstüne): listenin başında "Şablonu düzenle"
  (`TakdirListesi`, `data-takdir-sablon-ac`; Next Day sayfası ve Weekly'nin
  penceresi, `geriBildirimSablonuDuzenler`) aynı formu (`TakdirFormu`) yerinde
  açar; kaydedilen önizlemeye ve gönderime hemen geçer.
  Postanın kendisi de düzenlenir (kullanıcı: görevlendirmede şablondan gelen metin değişebilsin):
  gönderilmemiş satırın önizlemesinde konu ve metin şablonla dolu yazı alanı (`data-takdir-posta-konu`,
  `-metin`), değişiklik yalnız o postaya, şablon değişmez; "Şablona dön" (`data-takdir-sifirla`) geri
  alır; gidince izde (`takdirBildirimi.konu`/`metin`) gönderilen hal. Weekly'nin penceresinde de.
  Test `testler/takdir.cjs`.
  Weekly'de de (kullanıcı: ⋯ menüsünde "Kabul edilen
  paketler", dilediğine posta; gönderilmeyen Next Day hazırlanırken karşıma
  çıksın; `haftalik/Takdir.tsx → HaftalikTakdirPenceresi`): kabul edilen
  (şartlı değil), muhabiri belli, yalnız canlı olmayan kalemler gün sırasıyla
  (`takdir.ts → haftalikTakdirKalemleri`), aynı şablon ve liste
  (`nextday/Takdir.tsx → TakdirListesi`, iki sayfa ortak). Paket henüz
  doğmamış olabildiği için iz kalemde (`HaftalikKalem.takdirBildirimi`,
  `eylemler.ts → haftalikTakdirBildirildi`; doğmuş paketine de yazılır, sonra
  doğan pakete taşınır). Next Day taslak ve toplantıdayken postası gitmemiş
  Weekly paketi "Sıradaki" kartında "Weekly · n paketin postası gitmedi"
  (`bildirilmemisHaftalik`, `data-haftalik-takdir`), basınca planın bildirim
  sayfası. Reddedilene posta yok; muhabir önerisinin sayfasında görür.
  Test `testler/haftalik-takdir.cjs`. Toplantıdan önce de (kullanıcı: toplantıdan önce onaylanan paketlerin
  postası gönderilebilsin): günü olan pakete "Kabul" verilmesi yeter, haftanın kesinleşmesi beklenmez. Günsüz
  (Stok) kalem kesinleşince. Paketsiz gelişme (Ekonomi gibi masanınki ve yalnız canlı da) listede ve zarfta yok, ona
  paket de açılmaz (kullanıcı: paketle ilgisi olmayanlara çıkıyordu; gelişme kesinleşince kendiliğinden kabul sayılıyor):
  posta ve paket açma aynı kuraldan, `haftalik.ts → paketIsi`; biçimsiz eski öneri Strap'iyle paket sayılır. Zarf kalemin kartında (klasik ve Modern), pencere ⋯'de; paket yine
  kesinleşmede doğar, izi taşır. Gelişmeye bağlı PKG'nin muhabiri, önerisi ve metni gelişmesinden
  (`haftalik.ts → kalemMuhabiri`, paketi açanla aynı kural; `takdir.ts → postaKalemi`), o gelişme ayrıca listelenmez.
  Postası gitmiş kalemin kabulü geri alınırken, reddedilirken ya da silinirken sorulur (`postaliyiBirakir`); muhabiri
  değişirse iz düşer, zarf yeniden açılır (`eylemler.ts → eskiPostaIziniDus`). Test `testler/haftalik-erken-posta.cjs`.
  Toplantı görünümünde de (kullanıcı: geri bildirim orada da olsun, e-posta ikonu,
  basınca onaylansın gitsin): kabul edilen paketin satırının solunda zarf
  (`haftalik/Takdir.tsx → KalemPostaDugmesi`, `.kalem-posta`; belge sağdan
  sola, satırın sonu boş): onay sorulur, tek posta aynı şablonla gider,
  kalemi seçmez; gönderilmişse yeşil işaret, ipucunda saat; adresi yoksa pasif.
  Test `testler/toplanti-posta.cjs`.

## Planı gönder

- Planı gönder (kullanıcı: onaylanan plan üstteki zarfla, plan metnindeki
  biçimiyle postaya gitsin; CC ve başlık Ayarlar'da bir kez; `planGonder.ts`,
  `bilesenler/PlanGonder.tsx`): onaylı (ya da devralınmış) Next Day'in (klasik ve
  yeni görünüm) ve kesinleşmiş Weekly'nin başlığında zarf (`data-plan-gonder`;
  yetki `yetki.ts → planGonderebilir`: planDuzenle / haftalikDuzenle). Pencerede
  Kime, CC, BCC ve konu şablondan (konu değişir), altında planın temiz kopyası;
  gövde "E-posta için kopyala"nın biçimi (`indir.ts → epostaHtml`), şablonun metni
  varsa planın üstünde (`govdeliHtml`). Kişinin EWS kimliğiyle `POST /posta/gonder`
  `html`'le: kapı tarayıcıdan gelen HTML'i izin listesiyle süzer (`ews.ts →
  guvenliHtml`: biçim etiketleri ve style/dir/lang; betik, bağlantı, resim, olay
  özniteliği, url() atılır; önce kapı tarayıcıdan HTML hiç almıyordu); öznitelik değerindeki "<" ve ">" kaçar, tam etiket
  olmayan her "<" metin olur: kapanmamış `<img … onerror` sarmalayan `</body>`la tamamlanıyordu; grup yine
  CC'de, Kime boşsa grup Kime'ye. Gönderilince planda `gonderildi` (zaman, kişi;
  `eylemler.ts → planGonderildi`), zarf yeşil, saati ipucunda; yeniden gönderim
  sorulur. Demoda posta gitmez, yalnız iz. Şablonlar Ayarlar › "Planların postası"
  kartında (`GeriBildirimSablonlari.tsx → PlanPostasiAyarlari`, `data-plan-postasi`;
  kullanıcı: önce "Muhabire geri bildirim" kartının içindeydi, bulunmuyordu)
  Next Day, Weekly ve Özel yayın satırları (`PlanGonderFormu`; özel yayın Genel bakış'ın
  zarfından, aylik-ozel.md): Gönderen (`GeriBildirimSablonu.gonderen`;
  boşsa gönderenin kendi hesabı, doluysa posta o adresin adına gider: kapı EWS
  `From` yazar, `ews.ts → createItemIstegi`; Exchange "farklı gönder" yetkisini
  sorar, yoksa `gonderenYetki` ve açık bildirim `pgGonderenYetki`), Kime, CC, BCC,
  konu, metin; geri bildirim koleksiyonunda sabit kimlikle
  (`plan-gonder-nd`, `plan-gonder-hf`; `geriBildirim.ts → SABIT_SABLONLAR`, PKG
  geri bildirimiyle aynı yol), `GeriBildirimSablonu.kime`, yer tutucular {tarih}
  {gun}, {aralik} ve {aralikEn} (İngilizce, büyük harf: "21 - 27 NOVEMBER");
  varsayılan konu "الأجندة الإخبارية - {tarih}" ve "الأجندة الأسبوعية {aralik}".
  "Plan nasıl gitsin" (`GeriBildirimSablonu.ek`, `data-pg-sablon-ek`): postanın
  metninde ya da ekte Word dosyası (kullanıcı: kurum haftalık planı kısa iki dilli
  yazı ve ekte kesinleşmiş planla gönderiyor); Next Day metinde, Weekly ekte, Weekly'nin
  varsayılan metni kurumunki (`HAFTALIK_METIN`). Ek "Word indir"in dosyasının aynısı
  (`indir.ts → wordBelgesi`, base64 `base64Metin`), pencerede "Ek" satırı
  (`data-pg-ek`); gövde yalnız şablonun metni, satır satır yönlü (`govdeliHtml`:
  Arapça satır sağa, İngilizce sola). PDF eki yok: tarayıcıda Arapçayı düzgün dizmek
  kütüphane ister. Kapı eki `CreateItem`'da Body'nin ardında `Attachments`'a yazar
  (`ews.ts → GidenPosta.ekler`); `/posta/gonder` yalnız .doc/.docx/.pdf, Word ya da
  PDF türü, en çok üç ek, toplam 4 MB kabul eder (`index.ts → ekListesi`).
  Test `testler/plan-gonder.cjs`, kapıda `ews.test.ts`.

## Duyuru e-postası

- Genel duyuru için hazır şablon (kullanıcı: plan maili gibi). Muhabirler sayfasında "Duyuru e-postası"
  düğmesi, `#/muhabirler/duyuru`; yetki çağrıyla aynı (`cagriHazirla`, Planlama).
- Kime son çağrının adresi (planlama), BCC'de pasif olmayan bütün muhabirler, izinliler dahil
  (duyuru herkese). Konu ve gövde Arapça, düzenlenir.
- Gönderim doğrudan sistemin postasıyla (kullanıcı: "direkt sistemdeki posta aracılığı ile"):
  `POST /posta/gonder`, tek ileti, alıcılar BCC'de; plan postası gibi Next Day plan şablonundaki
  gönderen adresinden (boşsa kendi hesabı), grup CC'yi kapı ekler. Onayda alıcı sayısı sorulur.
  "Outlook ya da telefonda aç" katlanır yedek yol (çağrıdakiyle aynı düğmeler).
- Çağrıdan farkı: yanıt beklenmez, kayıt ve etiket yok; alıcı seçimi çağrı listesine yazılmaz
  (`AliciAlanlari kalici={false}`).
