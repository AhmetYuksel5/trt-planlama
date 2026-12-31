# Weekly (haftalık plan)

> CLAUDE.md'den bölündü (30 Kasım 2026). Bu alanda çalışmadan önce oku. Yerini yenisine bırakmış eski kararlar ayıklandı; kalan bölümler geçerli kuraldır.

## İçindekiler

- Serbest belge
- Haftalık plan
-   Üst kısım PlanBasiKalibi
-   Sürükle-bırak
-   Kalemin dosyası merkezi başlık havuzundaki başlık
-   Bir dosyaya istediği kadar PKG
-   PKG gelişmeye bağlanır
-   Dosyanın
-   Gün gündemi Next Day'in başlık altıyla eş
-   Günün canlı yayını ve nafizesi
-   Dosya seçimleri
-   Haftanın ana dosyalarının başlığı da havuzdan
-   Haftalık çağrı e-postasından gelen öneri Oneri.hafta taşır,…
-   Toplantıda karar düğmelerinin yanında Not / ek talep
-   Kararlar
-   Karar hazırlıkta da verilir
-   Şartlı kabul
-   Toplantı görünümü
-   Toplantı notları
-   Kesinleştirme gözden geçirme penceresinden
-   Kesinleşmiş hafta da güncellenir
-   Ön inceleme kalktı
-   Kesinleşince kabul edilen haber Next Day'e onaylı paket…
-   Çıktı kurumun الأجندة الأسبوعية belgesini izler

## Plan listesi

- `#/haftalik` listesi Next Day'inki gibi arşivlenir (kullanıcı; nextday.md, Plan listesi; `ArsivSatirlari.tsx`): biten
  ay ve yıl tek satır. Hafta başladığı ayın altında; iki aya yayılan hafta bittiği ay geçmeden katlanmaz.

## Serbest belge

- Üçüncü görünüm "AP tasarım" (`data-hf-gorunum="ap"`, `haftalik/ApHafta.tsx`; ortak gövde ve düzen nextday.md ›
  AP tasarım görünümü): gündemdeki her kalem kendi gününün bandında bir kart (başlık dosyanın adı, yoksa
  kalemin başlığı ya da Strap'i; açıklama metni; türler biçimlerinden: PKG, canlı, ULAY+SOT, öbürleri adıyla).
  "Güncel" ve "Geçmiş" sekmeleri (günü geçen geçmişte), günsüz kalemler "Günü belirsiz" bandında; plan başı
  (adımlar, ⋯) aynı. "Düzenle" kalem formunu pencerede açar.
- Weekly'nin iki görünümü (kullanıcı: Next Day'deki serbest sistemin aynısı Weekly'de de; bir seçenek
  olarak): plan başlığının araçlarında "Klasik / Serbest" (`data-hf-gorunum`, seçim tarayıcıda
  `trt-planlama-hf-gorunum`). Serbest gövde `haftalik/SerbestHafta.tsx` (Plan.tsx'te `lazy`), çekirdek
  Next Day'inkiyle ortak (`serbest/Cekirdek.tsx`; nextday.md, Serbest belge): Word gibi düzenleme, biçim
  çubuğu (Weekly'de "Gün başlığı" da), aynı anda yazma ve öbür yazanların imleci, temiz kopya. Plan başı
  (adımlar, Sıradaki, ⋯) iki görünümde aynı.
  - Satır tanıma ve otomatik tamamlama çekirdekte, Weekly'de de (nextday.md, Serbest belge › Satır
    tanıma); gün başlığı (h4) ve bölüm başlığı (h2) satır değil, alt başlık bağlamını sıfırlar.
  - Başlıklar kurumun Weekly çıktısınınki (kullanıcı: alışılagelmiş metnimizle aynı): "الأجندة الأسبوعية
    aralık", muhabir hareketleri kilitli bölümde (saha görevlendirmelerinden, aynı yer ve süre tek satır;
    belgede düzenlenmez), "أهم ملفات الأسبوع" (ana dosyalar: başlık ve durum özeti), "الأجندة اليومية",
    gün başlıkları (h4, `gun` tarihi taşır, `ciktiGunu`), dosyalar ara başlık. Ortalı bölüm başlığı kırmızı.
  - Kalem açık metin satırları, klasik belgeyle birebir (4. aşama; kullanıcı: Next Day'deki gibi birebir
    aynısı; `serbestBelge.ts → kalemDugumleri, dosyaDugumleri, haftaIcerigi`). Klasikteki sıra: günün
    dosyaları (ara başlık "d:"; gelişmeler ve altlarına bağlı PKG'ler, dosyanın canlı ve nafizeleri,
    dosyanın muhabirleri, TBC, LIVE, bağsız PKG'ler "PKG" / "PKG PROPOSAL" gruplarında), günün özel
    yayınları, dosyasız kalemler yeşil "متابعات" altında, günün canlı ve nafizeleri. Satırın bağı
    kalemin parçası (`serbestHaftaBag.ts`): "kg:" gelişme ("YER - OLAY / metin 12G"), "kp:" PKG ("YER /
    Strap / muhabir"; muhabir yalnız tek muhabirde), "km:<kalem>:<kişi>" kalemin muhabiri (kişisiz:
    TBC), "kb:" biçim kodları ("PKG + LIVE"), "kn:" not; dosyanın "hm:<gün>~<dosya>:<kişi>" muhabiri,
    "ht:" TBC, "hl:" LIVE. Bağlar elle (kullanıcı: bağları elle yapalım, düğmeyle kayda dönüştürsün; nextday.md,
    Serbest belge › Satır kayda elle): ilk içerik kayıttan bağlı kurulur; sonra imlecin satırındaki düğme
    (`haftalik/SerbestHaftaKayit.ts`): gün başlığının altında ara başlık "Dosya olarak kaydet"
    (`haftaDosyasiBagla`), gelişme "Kalem olarak kaydet" (günü ve üstündeki dosyası; dosya kayıtsızsa o da;
    "متابعات" altında dosyasız), muhabir satırı "Muhabiri kaydet" (dosyanın o günkü muhabiri); kayıtlı
    kalem satırı kalemden ayrılınca "Kaydı güncelle". Kayda yazan `serbestHaftaEsitle`. Basmadan kayda bir
    şey yazılmaz, kayıttan satıra yazılmaz; kalemi silinen satır üstü çizili. Kayıttan çizilen bloklar: dosyanın ya da günün canlı ve nafizeleri (`planCip`
    "hcn", "tarih~dosya"), günün özel yayınları ("hoz"). Klasikteki alt başlıklar türetilmiş satır ("e:";
    `haftaEtiketleri`; nextday.md, Serbest belge › Türetilmiş satırlar): kalemin masası, dosyasız PKG'nin
    PKG / PKG PROPOSAL'ı, bağsız PKG gruplarının etiketi, kalemin ve dosyanın muhabir unvanı (المراسل,
    المراسلون; paketli kalemin kişileri dosyanın unvanının altında da). Tanınan bağsız PKG satırında ✓
    Weekly kalemi açar (`satirdanKalemGirdisi`: günü üstteki gün başlığı, dosyası üstteki ara başlık,
    yoksa açılır; "متابعات" dosya değil; gelişmesi araya muhabir girmeden üstteki gelişme kalemi) ve
    satır ona bağlanır; PKG satırında zemin ve kilit, karar rozeti yok (kullanıcı: serbest metin toplantı
    görünümü gibi olmasın, kabul ve ret burada verilmez). Eski "kalem" çipi yerinde kalır. Sonradan
    eklenen kalemi belgeye yalnız lider ekler (`SerbestEsitleyici.ts → useLider`). Test
    `testler/serbest-hafta-bag.cjs` (klasikle birebir, etiketler dahil; satıra yazılan kendiliğinden
    geçmez; ✓), `testler/serbest-hafta-kayit.cjs` (düğmeyle dosya, kalem, muhabir, Kaydı güncelle).
  - Yeni kalem: çubuktaki "PKG" ve kalem düğmesi ya da "/pkg", "/k" + Enter; günü imlecin üstündeki gün
    başlığı, dosyası o gündeki son ara başlık (`eylemler.ts → haftaDosyasiBagla`: havuzda yoksa açılır,
    haftanın dosyalarına eklenir).
  - Başka yerden eklenen kalem (öneriden "Gündeme ekle", Aylık, klasik görünüm) satırlarıyla kendiliğinden
    gününün bölümüne, dosyasının altına (yoksa ara başlığıyla, "متابعات"tan önce; dosyasız kalem
    "متابعات" altına), Weekly işaretiyle (`serbestBelge.ts →
    haftaKalemEkleri`); alınanlar Yjs'teki `kalemler` haritasında, ikinci kez eklenmez. Yalnız belgenin
    lideri (`useLider`) ekler ve kalem ancak 4 sn eksik kaldıysa (`GEC_EKLEME`; saniyede bir bakılır, liderlik sonradan geçerse
    de): herkes eklerken açık tarayıcıların her biri aynı kalemi ve dosya başlığını bir kez ekliyor, belge çoğalıp
    tarayıcılar arasında ayrışıyordu (dayanıklılık denemesi); açan tarayıcının satırları kaydından sonra gelirse
    lider ikinci kez eklemesin diye bekleme. Next Day'in Weekly'den gelenleri de aynı kuralla. Belgeden silinen
    "Belgede olmayanlar"da. Günsüz kalemler (Stok) belgede yok.
  - İlk açılış haftanın kendi içeriğinden (`haftaIcerigi`); önceki haftanın belgesi aktarılmaz (kalemler
    haftanın, günler değişiyor).
  - Planı gönder serbest görünümde serbest belgeyi gönderir (`HaftaTemiz`, kayıttaki belgeden).
  - Test `testler/serbest-hafta.cjs`.

## Haftalık plan

- Haftalık plan (`ekranlar/haftalik/`): Cumartesi–Cuma, Perşembe
  toplantısı. Hazırlık → haftalık toplantıda → kesinleşti.

### Üst kısım PlanBasiKalibi

- Üst kısım `PlanBasiKalibi` (Next Day'deki gibi): "Weekly · aralık", ↶ ve
  ⋯ (çıktı, belge, haftalık çağrı, gelen yanıtlar); "Sıradaki" kartında
  hazırlıkta "Haftalık toplantıya götür", toplantıda "Hazırlığa geri al",
  "Kalanları kabul et" ve dolu "Planı kesinleştir" (karar bekleyen varken
  pasif, sayısı kartta), kesinleşmişte bekleyen aktarım; künye ve Takip.
  Önce büyük ikon, ortalı düğmeler ve ayrı durum kartı vardı.

### Sürükle-bırak

- Sürükle-bırak (kullanıcı: Next Day'deki gibi; `haftalik/haftaSurukle.ts`,
  kalıbı `nextday/planSurukle.ts`): kalem başka kalemin üstüne bırakılınca
  onun gününü ve dosyasını alıp yerine geçer, dosya grubuna bırakılınca o gün
  ve dosyanın sonuna, günün kendisine bırakılınca dosyası kalır ve gün değişir,
  "Stok ve programlar"a bırakılınca günsüz (`eylemler.ts → kalemSurukle`;
  haftalık düzenleyen, gündemdeki ve kilitli olmayan kalem; teslim günü
  `kalemKaydet`'in kuralıyla). Ana dosyalar birbirinin yerine
  (`anaKonuYerine`). Öneri kartı güne ya da dosyaya bırakılınca "Gündeme ekle"
  o yerle pencerede açılır (`GundemeEkle yer`), kayıt formdan. Satır
  `haftaSuruklenir` (`data-hf-sur`), yer `hfYer` (`data-hf-gun`, dosya grubunda
  `data-hf-dosya`, dosyasız ""), tek dinleyici `haftaSurukleKabi` (plan
  ekranında `.plan-surukle`, belgede `<article>`). Test `testler/hafta-surukle.cjs`.
- Weekly belgesinde dosyanın kutuları da düzenlenir (kullanıcı: belge ile plan ekranı eşit; nextday.md, Belge
  görünümü): muhabir, ekip, Schedule, LIVE ve TBC satırlarında şerit (`Dosya.tsx → DosyaBilgisi duzen`), dosyanın
  altında ekleme çubuğu (`data-dosya-cubuk`), şeridinde sıra, çıkar ve Paylaş (`dosyaSirasi`, `DosyaPaylas`; kartla
  ortak). Yalnız canlısı olan dosya düzenlerken başlığıyla durur. Next Day'e geçmiş dosyada kilitli. Dosyanın
  muhabirinin saati belgede ve çıktıda da yazılır. Test `testler/belge-esit.cjs`.

### Kalemin dosyası merkezi başlık havuzundaki başlık

- Kalemin dosyası merkezi başlık havuzundaki başlık; Next Day'e aynı
  başlıkla geçer, havuz ikiye bölünmez.

### Bir dosyaya istediği kadar PKG

- Bir dosyaya istediği kadar PKG (kullanıcı: gündemde başlığa yalnız bir paket
  ekleyebiliyordu): kalem tek paket taşır, bu yüzden dosya grubunun altında
  "Bu dosyaya PKG ekle" (`data-dosya-pkg-ekle`; plan ekranında `DosyaGruplari`,
  belgede dosya satırının şeridinde) aynı gün ve dosyada yeni kalem açar
  (`KalemFormu pkg`: Strap önde ve zorunlu, metin isteğe bağlı); plan ekranında dosya başlığının simge satırında da 📦 (`DosyaAraclari pkg`, `data-dosya-pkg-ust`; alttaki düğme uzun dosyada gözden kaçıyordu). Kalemin metni ya
  da Strap'li PKG'si olmalı (`haftalik.ts → kalemIcerigiVar`, `kalemKaydet`);
  metinsiz kalem ekranda, belgede ve çıktıda yalnız PKG satırıyla, Next Day'e
  gelişmesiz, ayrı paketle (her biri kendi kararıyla) geçer. Test
  `testler/haftalik-coklu-pkg.cjs`. Düğme dosyasız grupta da; günün ve "Stok ve programlar"ın
  ekleme çubuğunda "PKG ekle" (`data-gun-pkg-ekle`, plan ekranı ve belge; formda dosya
  seçilir); kalem formunda Strap yazılınca metin "varsa" (kullanıcı: gün gün planda
  başlığın altına metinsiz başka paket ekleyemiyordu, düğme yalnız dolu dosya grubundaydı).
  Test `testler/haftalik-gun-pkg.cjs`.

### PKG gelişmeye bağlanır

- PKG gelişmeye bağlanır (kullanıcı: Next Day'in başlık modülü gibi; bir gelişmenin altında birden
  fazla PKG, sürükleyip gelişmenin altına bağlamak): `HaftalikKalem.gelismeKalemId` aynı gün ve
  dosyadaki gelişme kalemini gösterir. Eklemeli: eski kayıtlar çevrilmez, bağsız kalem eskisi gibi
  (metinli paketli "birleşik" kalem kendi gelişmesi, PKG'si dosyanın PKG bölümünde; Next Day'de de
  başlığın PKG'sinde). Düzen `haftalik.ts → dosyaDuzeni` (gelişme + bağlı PKG'leri, sonra bağsızlar;
  `gelismeKalemi`, `kalemPaketli` aynı yerde): plan ekranında `data-hf-gelisme-grubu` içinde bağlı
  PKG'ler girintili (`data-hf-gelisme-pkg`) ve "Gelişmeye PKG ekle" (`data-gelisme-pkg-ekle`; eski
  birleşik kalemde de, kullanıcı: PKG bölümündeki kartının altında, bağ kurulunca kalem gruba geçer;
  belgede gelişme satırının şeridinde 📦);
  belgede ve çıktıda bağlı PKG'ler girintisiz, gelişmenin (ve muhabirinin) altında kendi "PKG" / "PKG PROPOSAL"
  başlığıyla, Next Day'deki gibi (kullanıcı: muhabirin altında içeriye girmiş duruyordu; serbest belgede
  `haftaEtiketBagi.gelismeGrubu`);
  belgede (`HaftalikBelge → DosyaBolumu`) ve modern kartta (`Modern.tsx`, gelişme satırının hemen
  altında) aynı sıra; Weekly serbest belgesinin ilk içeriği de bu sırayla (`serbestBelge.ts →
  haftaIcerigi`). Bağ üç yoldan: gelişmenin altındaki düğme, kalem formunda "Gelişmesi" seçimi
  (`data-kalem-gelisme`; "Gelişmesiz" bağı kaldırır), metinsiz PKG'yi gelişmenin üstüne sürüklemek
  (`kalemSurukle`: arkasına dizer ve bağlar; başka yere sürüklenen bağlı PKG'nin bağı düşer).
  Bağlı kalemin metni ayrı gelişme açmaz, paketin açıklaması olur. Kesinleşince
  (`haftaliktanAktar` → `kalemPaketiAc`) paket `Paket.gelismeId` ile o gelişmenin altına geçer
  (kimlik `turet(plan.id, gelismeKalemId)`, gelişme sonra aktarılsa da aynı; `eksikKalemPaketi` de
  yalnız gelişme planda varsa bağlar). Test `testler/hafta-gelisme-pkg.cjs`.
  Bağlı PKG kaleminde öneri yazmaz; önerisi gelişme kaleminin (`haftalik.ts → kalemOneriId`; kullanıcı: haftalıkta
  paketli kaydedilip görevlendirilen haber muhabirin sayfasında "paketsiz" göründü, çünkü paket öneriye
  bağlanmıyordu). Paket açan her yol (`kalemPaketiAc`, `eksikKalemPaketi`, `haftaliktanPaket`) paketin `oneriId`'sini,
  masrafını, teslim tahminini oradan alır; önerinin `paketId`'si boşsa yazılır (`oneriyePaketYaz`). Eski kayıt açılışta
  onarılır (`haftalikAktarimlariniTamamla → kalemPaketleriniOneriyeBagla`). Test `testler/hafta-pkg-oneri.cjs`.
  Bağlı PKG kaleminin muhabiri yoksa gelişme kaleminin muhabiri (`kalemPaketMuhabiri`; kullanıcı: gelişmenin içinde
  görevlendirilen paket muhabire iş olarak düşmüyordu, dosyada birden çok muhabir varken TBC açılıyordu); öncesinden
  muhabirsiz kalmış paket açılışta ona verilir, onaylıysa görev bildirimi (`gelismePaketMuhabirleriniYaz`).
  Planı henüz açılmamış güne giden paketli kalemin paketi kesinleşmede planı olmadan açılır (kullanıcı: paketle
  görevlendirilen muhabire görev düşmüyordu; paket o günün planı açılınca doğuyordu, plan yalnız yarına açılıyor):
  `erkenKalemPaketi` → `kalemPaketiAc(plan yok)`: `sonTarih` kalemin günü, muhabire "paketOnaylandi", kalemde
  `aktarim.paketId`. Plan açılınca aktarım (`haftaliktanAktar`) aynı paketi plana bağlar (planId, başlık, gelişme;
  ikinci paket açılmaz). Bu kuraldan önce kesinleşmiş haftalar açılışta (`haftalikAktarimlariniTamamla`) aynı yoldan.
  Kesinleşmede paketli kabul edilen (kalemi ya da ona bağlı PKG kalemi paketli, `kalemPaketBekler`) önerinin paketi o
  günün Next Day planı açılınca doğuyordu; işaret olarak öneride `paketBekleniyor` (kullanıcı: haber 20'sinde, plan yalnız
  yarına açık; muhabirin ekranı "Gelişme olarak · paketsiz" diyordu). Muhabirin ekranının iki "paketsiz" kuralı
  (`Tablolar.tsx → OneriDurumRozeti`, `OneriKarti.tsx`) hiç paketi olmayan işaretli öneride susar. Eski kesinleşmeler
  açılışta işaretlenir (`paketBekleyenOnerileriIsaretle`). Demoda muhabir Weekly'yi okuyabildiği için rozet gizli
  kalıyordu; test muhabiri izleme kipinde, Weekly'siz kayıtla açar (gerçek kipteki görüşü). İşaret yalnız paketi
  henüz doğmamış öneride: paket doğunca (`oneriyePaketYaz`) kalkar, paketi olan öneriye kesinleşme de onarım da
  koymaz; plandan dönen öneriden (`plandanDonmus`) ve kopyadan (`oneriKopyala`) düşer.
- Next Day'e gitmeyen kalemin (stok, masa kolları) paketi `haftaliktanPaket`'te kalemden türetilmiş kimlikle
  (`ph-` + `turet(haftaId, kalemId)`): iki tarayıcı aynı anda kesinleştirince ya da sonradan karar iki kez
  verilince aynı belge yazılır, ikinci paket doğmaz; açık paket varsa yeniden açılmaz, iptal edilmişse yenisi
  kendi kimliğiyle. Next Day yolu da böyle (`kalemPaketiAc`).
- O günün planı Newsdesk'e devredilmişse (bugün ya da ileri) kesinleşen ya da sonradan kabul edilen haber kalemi
  yine o plana aktarılır (`haftaAktarimaAcik`; önce ne plana geçiyor ne paket açıyordu, muhabire hiçbir şey
  düşmüyordu); paketi devir kuralıyla üretime girer (`devirdekiPaket`, `plandakiKarar` da onu kullanıyor),
  Newsdesk'e `planDevralindi`. Geçmiş günün devredilmiş planına ve kayıp başlık onarımına dokunulmaz
  (`planAktarimaAcik`). Test `testler/hafta-tutarlilik.cjs`.
- Serbest belgede PKG'nin gelişmeye bağı satırın yerinden kendiliğinden kurulmaz (kullanıcı: bağları elle yapalım;
  eskiden satır bir gelişmenin altına taşınınca kalem o gelişmeye bağlanıyordu): ✓ ile açılan PKG kalemi
  açıldığı anda araya muhabir girmeden üstteki gelişme kalemine bağlanır (`satirdanKalemGirdisi`); sonra bağ
  klasik görünümden (sürükleme) ya da kalem formundan değişir. Kesip yapıştırınca satırın bağı yeni yere gelir
  (çekirdek `handlePaste`), kopyalamada gelmez.

### Dosyanın

- Dosyanın (başlığın) altı Next Day'in başlığı gibi (kullanıcı: başlık tek paketin işi gibi
  görünüyordu): önce gelişmeler (kalemlerin metni, saati, Schedule'ı, Teams'i; paketsiz kalemin
  muhabirleri altında), sonra dosyanın muhabirleri (المراسل/المراسلون; paketlere eklenen
  muhabirler de burada, kullanıcı: Next Day'deki gibi; paketsiz gelişmenin muhabiri kendi altında,
  burada tekrar etmez; `Dosya.tsx → DosyaBilgisi`,
  test `testler/hafta-dosya-muhabir.cjs`), TBC ve LIVE, en sonda
  dosyanın bütün paketleri "PKG" (kabul) ve "PKG PROPOSAL" (öbürleri) grup başlığı altında
  (`HaftalikBelge.tsx → DosyaBolumu`, `Kalem parca`; plan ekranında `Plan.tsx → DosyaGrubu`,
  `data-pkg-grubu`). Metni ve Strap'i olan kalem iki yerde çizilir: gelişme yüzü yalnız metin,
  karar, toplantı seçimi, muhabir ve notlar paket satırında. Dosyasız (متابعات) kalem bütün. Dosyada
  "Gelişme ekle" (`data-dosya-gelisme-ekle`, `KalemFormu gelisme`: Strap sorulmaz) ve "Bu dosyaya
  PKG ekle" ayrı. Gün gündeminin kalemi Next Day'e geçerken paket yalnız Strap'li kalemden doğar
  (`eylemler.ts → haftaliktanAktar`, `kalemStrapPaketi`: kalemin ya da önerinin Strap'i; önce
  muhabirli gelişme dosya adıyla paket açıyordu); gelişme gelişme olarak geçer, muhabirine bağlı.
  Stok ve programlar kalemi (günsüz) eskisi gibi paket. Test `testler/haftalik-baslik-duzeni.cjs`.
  Muhabirine görevlendirme postası gitmiş kalem Strap'siz de paketle geçer (kullanıcı: muhabir
  Weekly'de paket için görevlendirildi, Next Day'de paket çıkmadı; "Kabul edilen paketler" Strap'siz
  muhabirli kabulün postasını da gönderiyordu; `kalemPaketAcar`, `kalemPaketiAc`). Bu düzeltmeden önce
  paketsiz geçmiş böyle kalemin paketini sistemin açılış işi açar (`haftalikAktarimlariniTamamla →
  eksikKalemPaketi`). Paketin muhabiri kalemin, yoksa dosyanın tek muhabiri, yoksa TBC
  (`kalemPaketMuhabiri`; kullanıcı: muhabir dosyaya yazılıp PKG dosyanın altına eklenince kalemde
  muhabir yoktu, paket Next Day'e geçmiyordu); Strap'li kalem muhabirsiz de TBC paketle geçer.
  Sonradan açılan paketin başlığı kalemin Next Day'e geçmiş gelişmesinin başlığı, yoksa dosyası
  (`kalemPlanBasligi`; kullanıcı: paket beklenenlerde çıkıp başlığın altında görünmüyordu, dosya
  kimliğiyle bulunamayan başlıkta başlıksız kalıyordu); başlıksız açılmış kalem paketini açılış işi
  bağlar (`basliksizKalemPaketleriniBagla`). Test `testler/haftalik-gorev-paket.cjs`. Kalemin gelişmesi o planda başlıksız
  (متابعات) duruyorsa paket bağlanmaz: planlamacının taşıması her açılışta geri alınıyordu. `haftaDosyaKat` Next
  Day'e geçmiş (kilitli) dosyanın muhabir, TBC ve LIVE bilgisine dokunmaz.

### Gün gündemi Next Day'in başlık altıyla eş

- Plan ekranında gün gün gündemin görünümü de Next Day'inki (kullanıcı: "tamamen Next Day'deki aynı düzen ve
  tasarım"; önceki "Weekly'nin tasarımı kalsın" kararı plan ekranı için kalktı, belge ve çıktı değişmedi):
  günün her dosyası `nextday/BaslikKarti.tsx`'in kalıbında katlanır kart (`haftalik/DosyaKarti.tsx`; kapalı gelir):
  sıra no, ad, sayaçlar, "+" menüsü (PKG ekle, başka dosyaya kat, dosya adı, son gelişmeler; telefonda sırala ve
  çıkar), paylaş, yukarı/aşağı (`dosyaSurukle`), günden çıkar (`haftaDosyaCikar`: paketi ya da Next Day'e geçmiş
  kaydı olan dosya çıkmaz); içinde Gelişmeler (altında bağlı PKG'leri, nafize), Takip edecek muhabirler (yer, saat,
  not, TBC, LIVE yerinde), Paket önerileri (kabul edilen önce), Canlı yayınlar, varsa gelen öneriler. Dosyası seçili
  canlı günün sonunda değil kartında (`DosyaCanlilari`). Satır `KalemKarti satirda` Next Day'in paket
  satırıyla aynı (kullanıcı: iki sıra simge ve etiketler karmaşaydı): işlemler tek satır simge (posta, öneri, düzenle,
  kabul, ret, sil), verilen kararın düğmesi çizilmez; geri alması (`data-karar-geri`), şartlı, paketsiz takip, "Next
  Day'de karar ver", not ve paylaş "⋯" menüsünde (`SatirKararlari`). "PKG PROPOSAL ·" öneki ve "Haber / güncel" etiketi
  yok, durum rozette; çıktıda başlık kalır. Telefonda hızlı gelişme satırı Next Day'inki (`HizliGelisme`), düğmelerin altında. Dosyasız kalemler ve günün özel
  yayını aynı kartta. Gün başlığı ve iki ton kalır.

- Kartın satırları ve formları da Next Day'inkiyle aynı (kullanıcı: "tamamen aynı hale getir"). Formlar ayrı yazılmaz,
  ortak bileşenden çizilir: `nextday/Formlar.tsx → GelismeAlanlari`, `PaketAlanlari`, `CanliAlanlari`; Next Day'in
  `GelismeFormu`/`PaketFormu`/`CanliFormu`'su ile Weekly'nin `KalemFormu`'su ve `HaftaCanliFormu`'su yalnız kaydı
  bilir. Next Day formuna alan eklenince Weekly'de de çıkar; kalemde karşılığı yoksa eklenir ve `haftaliktanAktar` /
  `kalemPaketiAc` / `kesinlestir` yoluyla taşınır. Bu yüzden kalemde `onerenId`, `ulaySot`, `inhouseTakip`
  (gelişmenin in-house'u; `inhouse` paketinki), `teslim`, `yayinSaati`, `slug`, `sahaGerekli`, canlıda `aciklama`,
  `notlar`. Gelişmenin muhabiri, Teams'i, Schedule'u ve canlısı formda değil kutulardan bağlanır (nextday.md › Kutular ve
  aralarındaki bağ); bağlar kesinleşince Next Day'e de geçer. Dosya başka güne sürüklenince kutuları da gider.
  Karttan açılan form (`kart`) yalnız Next Day'in alanları; PKG kutusu yok, paket satırın PKG simgesinden. Günün
  "Kalem ekle"si, takvim, belge ve Modern aynı formu gün, dosya ve PKG seçimiyle açar. Paketin muhabiri ve türü tek;
  birden çok muhabirli ya da biçimli eski kalem dokunulmadıkça aynen kalır. Şehir elle seçilmedikçe kaleme yer
  yazılmaz. Strap boş bırakılabilir ("PKG TBC" notu). Canlı kartın içinde düzenlenir (`DosyaCanlilari`). Weekly'ye
  özgü kalan: "Karar bekliyor" rozeti, pakette şartlı kabul ve öbür kararlar, not, taşı ve paylaş "⋯" menüsünde.
  Test `testler/haftalik-nextday-ayni.cjs` iki formun alanlarını ve sırasını karşılaştırır.

- Gün gündemi Next Day'in başlık altıyla eş (kullanıcı: Weekly'nin tasarımı kalsın, özellik ve
  yetenekler birebir aynı olsun): kalemde saat (metnin sonunda kalın "12G"), Schedule, Teams
  (`nextday/Formlar.tsx → TeamsAlani`, `ScheduleAlani`, iki form ortak) ve muhabirin o günkü
  yeri (`HaftalikKalem.saat`, `program`, `teams`, `muhabirYerleri`; düzeltmede verilmeyen alan kalır). Kaynak
  türü ve adı formlarda yok (kullanıcı: kullanılmıyor; eski kayıttaki `kaynakTuru`/`kaynakAdi` veride
  kalır, görünmez; önerinin kaynağı ayrı, o kalır). Günün
  dosyası Next Day başlığı gibi (`haftalik/Dosya.tsx`): başlığın muhabirleri yer ve muhabire notla,
  TBC, LIVE (`HaftalikPlan.dosyaBilgileri`, `HaftaDosyasi`, gün + dosya başına; `eylemler.ts →
  haftaDosyasiDegistir`, `haftaDosyaMuhabiri`; dosyanın kalemi Next Day'e geçtiyse kilitli); dosya
  araçları (`DosyaAraclari`; plan ekranında dosya adının yanında, belgede şeritte): bu dosyaya gelen
  öneriler, öneri ve takiplerden al (seçilen öneri o gün ve dosyayla "Gündeme ekle"), muhabir,
  canlı ve nafize (dosya seçili), son gelişmeler (kalem olarak, kaynak medya), başka dosyaya kat
  (`haftaDosyaKat`: kalemler, canlı ve nafizeler, muhabirler; geçmiş kayıt kalır); dosyanın altında
  hızlı ekleme satırı (`HizliKalem`: "YER / metin" + Enter, "/" menüsü). Kalemsiz ama bilgisi olan
  dosya da görünür. Kesinleşince (`haftaliktanAktar`) dosyanın muhabirleri, TBC ve LIVE başlığa,
  bağsız Teams ve Schedule başlığa; gelişmenin muhabiri yeriyle hem başlığın kutusuna hem gelişmesine, saat, Schedule
  ve Teams gelişmeye geçer. Test
  `testler/haftalik-esit.cjs`.

### Günün canlı yayını ve nafizesi

- Günün canlı yayını ve nafizesi (kullanıcı: haftadan gün gündemine canlı yayın ve nafize
  eklensin; `haftalik/CanliNafize.tsx`, `HaftalikPlan.canlilar`/`nafizeler`, `HaftaCanli`,
  `HaftaNafize`): günün "Kalem ekle"sinin yanında "Canlı yayın / etkinlik ekle" (konu, yer, saat
  GMT, muhabir, isteğe bağlı dosya) ve "Nafize ekle" (Next Day'in formu `nextday/Nafize.tsx →
  NafizeFormu`, başlık yerine haftanın dosyası, "+ Yeni dosya"; birkaç saat tek formda). Karar
  kalemi değil; plan ekranında, belgede ve çıktıda günün altında "مباشر" ("YER / konu / **saatG**",
  TBC) ve dosyasız "نافذة/نوافذ". Dosyası seçili nafize doğrudan o dosyanın gelişmelerinin altında
  (kullanıcı: en altta "الملف: …" diye değil; `GunCanliNafize dosya`, `data-hf-dosya-cn`), yalnız
  nafizesi olan dosya da günde açılır. Eylemler `eylemler.ts → haftaCanliKaydet`,
  `haftaNafizeleriEkle`, `haftaNafizeKaydet`, `haftaCanliNafizeSil` (haftalık düzenleyen).
  Hafta kesinleşince, kesinleşmiş haftaya eklenince, yarının planı açılınca ve sistemin açılış
  işinde o günün Next Day planına geçer (`haftaCanliNafizeAktar`; kimlik plandan ve kayıttan):
  canlı "مباشر"a, dosyası varsa başlığın LIVE'ına; nafize dosyanın başlığının altına (başlık
  planda yoksa açılır). Geçen kayıt haftada `aktarim`'lı, kilitli. Test
  `testler/haftalik-canli-nafize.cjs`.

### Dosya seçimleri

- Dosya seçimleri (kalem formu, "Gündeme ekle", ana dosya) her hafta boş
  başlar: yalnız o haftanın dosyaları (`haftalik.ts → haftaninDosyalari`:
  `HaftalikPlan.dosyalar`, kalemlerin ve ana dosyaların başlıkları) ve
  "+ Yeni dosya". Haftada eklenen ya da seçilen dosya o haftanın kaydına
  girer (`eylemler.ts → haftayaDosya`), kalemi silinse de o hafta kalır;
  bir sonraki haftaya geçmez. Önce bütün başlık havuzu geliyordu, eski
  haftaların dosyaları birikiyordu. Havuz yine tek: yeni dosyanın adı
  havuzda varsa o başlık kullanılır (`dosyaAc`, pasifse yeniden etkin),
  Next Day'e aynı başlıkla geçer. "Gündeme ekle"de önerinin kendi dosyası
  da seçilebilir.

### Haftanın ana dosyalarının başlığı da havuzdan

- "Haftanın ana dosyaları"nın başlığı da havuzdan (`AnaKonu.baslikId`,
  `eylemler.ts → anaKonuKaydet`): seçicide bu haftanın dosyaları, en sonda
  "+ Yeni başlık" (havuza girer; aynı adlı varsa o). Haftada zaten ana
  dosya olan başlık seçilemez. Eski kayıttaki havuzda olmayan başlık
  "yeni"de yazısıyla gelir. Belgede başlık yazıyla değişmez, "Düzenle"
  penceresinden; durum özeti yerinde.

### Haftalık çağrı e-postasından gelen öneri Oneri.hafta taşır,…

- Haftalık çağrı e-postasından gelen öneri `Oneri.hafta` taşır, Next Day
  ekranlarına karışmaz; günü olan öneri haftasıyla kesişen haftalık plana da
  düşer (yukarıda, öneri etiketleri). "Bu haftaya gelen öneriler"deki "Öneri
  ekle"de (`OneriFormu.tsx → ElleOneriFormu hafta`) gün sorulur (kullanıcı:
  önerinin hangi günün olduğu belli olmuyordu): haftanın yedi günü ve
  "Zamana bağlı değil", seçilmeden kaydedilmez, istenirse bitiş günü.
  Seçilen gün `hedefTarih`/`bitisTarih` olur (hafta günden), "Gündeme ekle"
  o günle açılır; "Zamana bağlı değil" eskisi gibi yalnız `hafta`. Kartın
  bilgi satırında günsüz haftalık öneride `haftaGunu` ya da "Zamana bağlı
  değil" (`useKisaGun`). Test `testler/haftalik-oneri-gun.cjs`.

### Toplantıda karar düğmelerinin yanında Not / ek talep

- Toplantıda karar düğmelerinin yanında "Not / ek talep" (`Kalem.tsx →
  KararNotuFormu`, `eylemler.ts → kalemKararNotu`, yetki `kararNotuYazabilir`;
  kalem formunda da, belgede "Düzenle" penceresinden): `HaftalikKalem.kararNotu`
  ve `ekTalep`, çıktıdaki sarı nottan ayrı, kurumun çıktısına girmez (belgede
  yalnız düzenlerken). Kesinleşince pakete geçer (`toplantidan`), muhabire
  "paketOnaylandi" bildirimi gider (paket doğduğu an: kesinleşmede ya da
  günlük plan açılınca). Ret notu öneriye gerekçe olur.

### Kararlar

- Kararlar (kullanıcı; `veri.ts → KARARLAR`, `haftalik.ts → isDogurur`,
  `paketDogurur`): Kabul, Şartlı kabul (aşağıda), "Paketsiz takip" (`bilgi`;
  önce "Bilgi (takip yok)", çıktıda "لا نتابع"): günü olan haber Next Day'e
  yalnız gelişme olarak geçer, paket doğmaz, kalemin strap ve PKG satırı
  yazılmaz (`kalemPaketli`); "Next Day'de karar ver" (`nextday`, 5. tuş): paket
  Next Day'e "değerlendiriliyor" olarak, PKG PROPOSAL alt başlığıyla geçer;
  görevlendiren yazılmaz, muhabire bildirim gitmez, kabul, ret ya da paketsiz
  bırakmak o günün planında (plan onayı kararsız paketi kabul sayar); günü
  olmayan kalemde plansız paket "Karar bekleyen"de. "Plandan kaldır" (`ret`,
  önce "Ret"): kesinleşince kalem gelişmesi ve paket önerisiyle plandan çıkar,
  öneri reddedilir ve muhabirine sebebiyle zil düşer (kullanıcı: yalnız uygulama içinde, posta ve telefon bildirimi yok;
  Stok'ta ve kesinleşmiş haftada sonradan verilen rette de; `eylemler.ts → retleriBildir`, test
  `testler/ret-bildirimi.cjs`). Test `testler/haftalik-karar.cjs`.
  Karar yalnız paket önerisinde gerekir (kullanıcı: paket önerisi olmayan gelişmenin onaylanmasına gerek yok;
  `haftalik.ts → kararGerekir`: Strap'li ve Live dışı biçimli, görevlendirme postası gitmiş ya da günsüz kalem):
  `kararBekleyenler` yalnız onları sayar; kararı verilmemiş paketsiz gelişme kesinleşirken kabul sayılır ve
  Next Day'e geçer (`haftalikKesinlestir`). Kararı bekleyenlerin adları sayının altında çip olarak
  (`bilesenler/BekleyenListesi.tsx`; plan ekranı, toplantı görünümü, Next Day toplantısındaki kararsız
  PKG'ler): basınca kalemine kayar, kapalı bölüm açılır. Test `testler/haftalik-gelisme-karar.cjs`.
- Kalem formu (`haftalik/Kalem.tsx → KalemFormu`; klasik, Modern ve belge görünümü ortak, telefon ve
  masaüstü aynı) sırası: gün (ve karttan açılınca dosya) başta yalnız yazı, Yer + Saat, Metin, Muhabirler/TBC,
  PKG düğmesi (açılınca Strap, biçim, Masa), Not, Diğer ayrıntılar (Teams, Schedule; düzenlemede gün ve
  dosya burada, taşımak için), toplantıda karar notu ve ek talep. Kullanıcı: hafta gün gün yapılırken yeni
  kalemde gün yeniden sorulmaz; yalnız gün verilmeden açılan formda (takvimden haftanın dışındaki gün) seçim var.
  "Olayın adı" alanı yok (dosya başlığı ve Yer var; olay gerekirse Yer'e "YER / OLAY"): eski kaydın adı
  düzenlemede Yer'e katılır ve silinir (`yerOlay`), aylıktan gelen olayın adı Yer'de (`aylik.ts →
  olaydanKalem`), takvimden gelende metin zaten ad. Masa (`tur`) yalnız PKG açıkken (kullanıcı: masa yalnız
  paketi kimin yapacağıyla ilgili; şablon, kol, masa takibi ona bağlı): PKG'siz satır "haber"
  kaydedilir; PKG açılınca varsayılan önerinin masası ya da öneri sorulup "Uygundur" diyen masa
  (`masaEtiketi.ts → oneriMasaKolu`). LIVE kalemin biçiminde seçilmez (kullanıcı: iki yerde görünüyordu;
  dosyanın LIVE'ı ve "Canlı yayın ekle" var); eski kalemdeki ve aylıktan gelen LIVE veride kalır.
- Tek PKG düğmesi ("Yalnız gelişme / Paket iste" yerine; `HaftalikKalem.paketIstendi`). "PKG ekle" ve günsüz
  kalem hep paket. Paket olarak gönderilen öneri "Gündeme ekle"yle paket isteği gelir. İki durum (kullanıcı):
  öneriden gelen ya da Strap'i ve muhabiri yazılmış PKG görevlendirmedir, Weekly'de karar bekler; öneriden
  gelmeyen, Strap'i ya da muhabiri olmayan (TBC dahil) PKG "PKG … TBC" notudur (`haftalik.ts → pkgNotu`; bir
  gelişmeye bağlı Strap'li PKG not değildir, muhabiri ve önerisi gelişmenin, kararı toplantı verir: kullanıcı,
  gelişmenin içinde görevlendirilen paket kendiliğinden "Next Day'de karar" olup muhabire görev olarak düşmüyordu):
  paket istenecek ama plan olgunlaşmamış. Not Weekly'de karar beklemez (`kararGerekir`), kesinleşirken
  "Next Day'de karar ver" olur (`haftalikKesinlestir`) ve o günün planında PKG PROPOSAL olarak planlamacının
  önüne düşer: Strap ve muhabir orada eklenir, görev orada verilir ya da silinir. Strap'siz paketin Strap'i
  TBC (`Haftalik.tsx → kalemStrapYazisi`; `eylemler.ts → kalemStrapPaketi`, `strapBekleniyor`), Strap orada
  paketin kaleminden yazılır. Muhabir kalemin, yoksa
  dosyanın tek muhabiri, yoksa TBC (`kalemPaketMuhabiri`, rastgele değil); sonradan paketin "Muhabiri
  değiştir"iyle. Test `testler/haftalik-paket-iste.cjs`.
- Karar gerektirmeyen kalemin (paketsiz gelişme kabul, "PKG … TBC" notu Next Day'e) kendiliğinden kararı tek
  kural (`haftalik.ts → kendiligindenKarar`): kesinleştirmede, kesinleşmiş haftada kalem kaydedilince
  (`kalemKaydet` → `sonradanKarar`: günün planı açıksa hemen geçer, Weekly'de kilitlenir) ve sistemin açılış
  işinde (`haftalikAktarimlariniTamamla`). Kullanıcı: Weekly'de TBC bırakılan paket Next Day'e gelmiyor,
  Weekly'de değiştirilen yansımıyordu; kesinleştikten sonra eklenen kalem "bekliyor"da takılıp hiç geçmiyor,
  kilitlenmediği için Weekly'de düzenlenmeye devam ediyordu. Test `testler/haftalik-sonradan-tbc.cjs`.

### Karar hazırlıkta da verilir

- Karar hazırlıkta da verilir (kullanıcı: gün gündemine eklenen paket toplantıdan önce de onaylanabilsin;
  `yetki.ts → kararVerebilir` haftanın durumuna bakmaz, yalnız Plan yetkilerinin `hfKarar`'ı): karar
  kalemde durur, toplantıda yerinde gelir ve değiştirilebilir, kesinleşmede işlenir (paket o zaman
  doğar). Plan ekranında (Modern dahil), belgede ve stok tablosunda aynı. Kabul edilen günlü paketin görev postası da
  toplantıdan önce gönderilir (posta-cagri.md). "Kalanları kabul et" yalnız toplantıda.
  Test `testler/haftalik-hazirlik-karar.cjs`.

### Yalnız gelişme karar almaz

- Kabul ve ret yalnız paket önerisinin (kullanıcı: yalnız gelişme olarak eklenen içerik toplantıda kabul edilmez;
  gerekirse plandan tamamen çıkarılır, not alır; `haftalik.ts → kararAlir`: günsüz, Strap'li ya da "Paket iste"li,
  postası gitmiş kalem). Gelişmede her görünümde (plan, belge, Modern, toplantı, gözden geçirme) iki düğme:
  "Plandan çıkar" (`GelismeCikar`, `data-gelisme-cikar`; haftayı düzenleyen ya da karar veren) ve "Not". Karar
  rozeti yok; eskiden "Plandan kaldır" denmişse rozeti ve "Geri al" (`data-gelisme-geri`) durur, kesinleşince düşer.
  Kendi paketi olan kalemin kararı PKG satırında. `kalemKarar` gelişmede yalnız kararı kaldırır.
- Çıkarma (`eylemler.ts → kalemiCikar`; çöp düğmesi ve serbest belge de): bağlı PKG'ler planda kalır, muhabir ve
  öneri onlara geçer (öneri ilk PKG'ye, öbürleri ona bağlı). Öneri kimseye geçmediyse yeniden açık;
  `HaftalikPlan.acikKalanlar` sayesinde kesinleşmenin açık önerileri reddi ona dokunmaz.
- Not (`kararNotu`) yalnız ekranda; Next Day'deki gelişmenin altında Weekly kaleminden okunur, kopyalanmaz
  (`gelismeninKalemi`, `GelismeHaftaNotu`): muhabir gelişme kaydını okuyabiliyor, iç not ona düşmesin. Çıktıda yok.
- Gelişme pakete (ya da paket gelişmeye) dönünce karar sıfırlanır (`kararSifirla`): gelişmenin kabulü pakete geçmesin.
- Sayılar (toplantı ilerlemesi, ana sayfa, panel, liste) yalnız paket önerilerinden (`kararSayisi`,
  `kararKalemleri`). Gözden geçirmede ve tutanakta ayrı "Gelişmeler" grubu. Toplantıda gelişme seçiliyken 1, 2, 3, 5
  çalışmaz, 4 çıkarır, N not. Test `testler/haftalik-yalniz-gelisme.cjs`.

### Şartlı kabul

- Şartlı kabul (kullanıcı: toplantıda paket bazen o an onaylanmıyor,
  "duruma göre onaylayalım" deniyor; karar `sartli`, `HaftalikKalem.kosul`,
  `haftalik.ts → kabulMu`): kalem kartında ve belgede "Şartlı kabul" koşul
  formunu açar (`Kalem.tsx → KosulFormu`), koşulsuz verilmez (eylem de
  sorar). Kesinleşince iş kabul gibi doğar ama paket taslakta ve koşullu
  (`Paket.kosul`; `eylemler.ts → kalemPaketDurumu`): günü belli haber Next
  Day'e "PKG PROPOSAL" olarak geçer, gerisi plansız taslak; görevlendiren
  künyeye yazılmaz. Şartlı kabul haber merkezinin iç işi (kullanıcı: şartı muhabire
  asla görünmesin, bildirim gitmesin): `paketSartliKabul` hareketi alıcısız, muhabirin
  bildirim listesinde yok; koşulu yalnız `yetki.ts → sartGorur` görür (muhabir ekranı
  ve paketin muhabiri görmez: paket sayfası, görevlendirme kartı). Next Day onayı şartlı paketi kabul saymaz
  (`planDurum`, onay sorusunun sayısı da). Kararı Planlama verir: Paketler ve
  Stok'ta "Şartlı kabul bekleyenler" (`PaketGorevi.tsx → SartliPaketler`,
  `sartliBekleyen`), Stok › Teklifler'de kesinleşmiş haftanın şartlı satırında (şart yazılı, satır seçilmeden;
  `StokTablosu → sartKutusu`), ana sayfada ve paket sayfasında aynı iki düğme (`GorevlendirmeKarti.tsx → SartDugmeleri`;
  kullanıcı: şart karşılanınca doğrudan kabul olsun, görevlendirme postası orada hazır olsun): "Şart karşılandı" paketi
  ve haftalıktaki kararı kabul yapar, posta olduğu yerde dolu açılır (`GorevPostasiPenceresi`, App'te tek; stok işinde
  öbür stok görevlendirmeleriyle aynı tablolu posta). Kapatılırsa iş "Görevlendirme ve postalar" listesinde bekler
  (`haftalik.ts → kalemKabulMu`). Test `testler/stok-sartli.cjs`. Koşul planın metninde ve çıktısında yok (`paketNotEki` yalnız
  paketin notları; Weekly belgesinde sarı not yalnız kalemin notu). Test `testler/sartli-kabul.cjs`.

### Toplantı görünümü

- Toplantı görünümü (`haftalik/Toplanti.tsx`, `#/haftalik/:id/toplanti`;
  kullanıcı: toplantıda anlık not alıp paketleri onaylayacağı, sonra gözden
  geçirip son hali vereceği arayüz): toplantıdaki planın "Sıradaki"
  kartında ve ⋯'de "Toplantı görünümü" (karar verebilen ya da notları
  gören). Ortada planın tam metni (kullanıcı: yalnız karar bekleyen liste
  yetmedi, toplantı ana dosyalar dahil bütün metinden takip edilsin):
  `HaftalikBelgesi toplanti` (hareketler, ana dosyalar, günler, dosyalar,
  zamana bağlı olmayanlar; reddedilen de görünür, karar geri alınsın);
  kalem tıklanınca seçilir (`ToplantiSecimi` bağlamı, `data-toplanti-kalem`,
  `.toplanti-kalem.secili`), altında karar rozeti ve notları. Sağda yapışkan
  sütunda seçili kalemin kartı (`KalemKarti kisayol`: karar, şartlı kabulün
  koşulu, karar notu ve ek talep, plan ekranınınkiyle aynı) ve genel notlar;
  1100 pikselden darda kalem dokununca kart pencerede. Klavye (yazı alanı ve
  açık pencere dışında): ↑/↓ (j/k) belgedeki sırayla kalem, 1 kabul, 2
  şartlı (koşul formu), 3 paketsiz takip, 4 plandan kaldır, 5 Next Day'de karar ver, 0 kararı kaldırır, N karar notu;
  karar verince sonraki kaleme geçer. Üstte ilerleme ("n/m"), Hepsi / Karar
  bekleyen (`useAdimDurumu`; belge yerinde kalır, kararı verilmiş kalem soluk
  ve gezinmede atlanır), "Planı kesinleştir" gözden geçirme penceresini
  açar. Test `testler/toplanti.cjs`.

### Toplantı notları

- Toplantı notları (kaleme bağlı olmayan, o an alınan not; kullanıcı:
  Planlama ve yöneticiler görsün, muhabir görmesin): ayrı kayıtta
  (`Durum.toplantiNotlari`, `ToplantiNotu`, koleksiyon `toplantiNotlari`;
  kısıtlı kişi dinlemiyor, kural okutmuyor), `eylemler.ts →
  toplantiNotuEkle`, `toplantiNotuSil` (yazan, Planlama yöneticisi, tam
  yönetici). Görür ve yazar `yetki.ts → toplantiNotuGorur`: tam yönetici,
  Planlama, kademe, rolü yönetici olan. `AnmaGirdisi` (Ctrl/⌘+Enter
  ekler, `bahset`). Toplantı görünümünde ve plan ekranında "Toplantı
  notları" bölümü; gözden geçirmenin tutanağının sonunda. Kayıt
  temizliğinde haftalık planla gider. Notlar kesinleşmeden sonra da
  düzenlenir (kullanıcı: toplantı görünümünde kalsın, çıktıda görünmesin):
  kalemin karar notu ve ek talebi (`yetki.ts → kararNotuYazabilir`,
  kesinleşmişte haftalık düzenleyen ya da karar yetkilisi; karar düğmeleri
  yok), genel not kalemle (`eylemler.ts → toplantiNotuDuzenle`, silmenin
  yetkisi). Sonraki düzeltme doğmuş pakete gitmez; çıktılara hiç girmez.
  Test `testler/toplanti-notu-sonra.cjs`.

### Kesinleştirme gözden geçirme penceresinden

- Kesinleştirme gözden geçirme penceresinden (`haftalik/GozdenGecirme.tsx`;
  kullanıcı: toplantıdan sonra gözden geçirip plana son hali verilsin; önce
  iki ardışık onay sorusuydu, kararlar görünmüyordu): kalemler kararlarına
  göre gruplu, notları ve koşuluyla; karar burada da değişir (yeni şartlı
  kabul kalemin kartından); özet satırı (`kesinlesmeOzeti`: Next Day'e
  geçecek haber, açılacak paket, şartlı, reddedilecek öneri); "Tutanağı
  kopyala" düz metin; gündeme alınmamış açık haftalık öneri varsa bir
  kutu, işaretsiz gelir ve işaretlenmezse açık kalır (`haftalikKesinlestir(…, acikReddet)`);
  "Planı kesinleştir" en altta. Weekly yalnız günü olan kalemleri kesinleştirir
  (günsüzler Stok sayfasında, stok-paket.md "Stok toplantısı"); stok teklifi
  (haber dışı, günsüz) Weekly'nin kesinleşmesinde açık kalır. Kesinleşince toplantıda reddedilen kalem
  plandan çıkar (kullanıcı: ret kalemi kesinleşen planda durmasın;
  `haftalikKesinlestir`, özette "n reddedilen plandan çıkacak"); öneriden
  geldiyse öneri reddedilir, karar notu gerekçesi olur. Önceden kesinleşmiş
  haftalarda kalanları sistemin açılış işi siler (`kesinlesmisRetleriCikar`).
  Test `testler/ret-cikar.cjs`. "Kalanları kabul et" ön
  incelemedeki kalemi almaz (`topluKabulAdaylari`), onay sorar. Next Day'de
  toplantıya götürme ve onay da sorar; onay kararsız paket sayısını ve görev
  gidecek muhabiri yazar. Özel yayının onayı birlikte onaylanacak nafize ve
  paket önerisi sayısını yazar.

### Kesinleşmiş hafta da güncellenir

- Kesinleşmiş hafta da güncellenir (kullanıcı: haftalık program
  güncellenebilmeli, toplantı bir durak; orada onaylananlar onaylanır,
  sonradan eklenenler sonradan): `yetki.ts → haftalikDuzenler` duruma
  bakmaz, `kararVerebilir` kesinleşmişte de. Sonradan eklenen kalem karar
  bekler ("Sıradaki" kartında "Sonradan eklenen n kalem karar bekliyor",
  `data-sonradan-bekleyen`; çıktıya girmez); karar kesinleşmenin o kaleme
  yaptığını hemen yapar (`eylemler.ts → sonradanKarar`: kabul günü olan
  haberi günün açık Next Day planına geçirir, plan yoksa açılınca çekilir;
  öbürünün paketini açar; ret kalemi çıkarır, öneriyi reddeder). Next Day'e
  ya da pakete geçmiş kalem kilitli (`haftalik.ts → kalemKilitli`:
  düzenleme, silme, karar; değişikliği oraya gitmezdi). "Kalanları kabul
  et" yalnız toplantıda. Test `testler/haftalik-sonradan.cjs`.

### Ön inceleme kalktı

- Weekly'nin ön incelemesi kalktı (kullanıcı: saçmaydı, tamamen kaldır): stok kalemi müdüre ya da
  Ekonomi'ye gönderilmez, görüş ve ön inceleme reddi yok, kartı ve sayaçları yok; karar toplantıda.
  Veri kaybı yok: kalemin `onInceleme` alanı ve eski hareketleri kayıtta kalır; eski görüşler kalemde
  salt okunur (`Haftalik.tsx → Gorusler`), ön incelemede reddedilmiş eski kalem gündemde değil (rozeti
  kalır). Eski ön inceleme hareketleri zile düşmez (`yetki.ts → bildirimAni`), hareket listesinde durur.

### Kesinleşince kabul edilen haber Next Day'e onaylı paket…

- Kesinleşince kabul edilen haber Next Day'e onaylı paket olarak geçer
  (`haftalikKalemId`, "Haftalık plandan" rozeti); feature, ekonomi ve
  program plansız onaylı paket olur (teslim günü kalemin teslim günü ya da günü;
  yukarıda, Stok sayfası › Teslim günü). Paketin başlığı strap
  (`eylemler.ts → kalemStrapi`: kalemin, yoksa önerinin strap'i, yoksa
  dosyanın adı, sonra olay adı); kalemin metni açıklama, başlığa yazılınca
  PKG satırında gelişmenin aynısı çıkıyordu. Kalemde elle yazılan yer
  muhabirin şehri değilse `Paket.yer`'e geçer. Eskiden metinle aktarılmış
  paketi sistemin açılış işi düzeltir (`haftalikPaketBasliklariniDuzelt`;
  başlık hâlâ açıklamanın aynısıysa). Günün Next Day planı onaylanınca
  planındaki Weekly paketinin muhabirine hatırlatma (`paketOnaylandi`,
  `veri.hatirlatma`, `kime`; "hrPaketHatirlatma"). Aktarım tek yerde
  (`eylemler.ts → haftaliktanAktar`); kesinleştirmede, yarının planı
  açılınca ve sistemin açılış işinde (`haftalikAktarimlariniTamamla`:
  ikisini de kaçıran, aktarımı olmayan haber günün planına geçer) çağrılır.
  Hedef plan taslak, toplantıda ya da onaylı (`planAktarimaAcik`; onaylı
  plana önce girmiyordu, haber kayboluyordu), devredilmiş değil.
  Dosyasız kalem önerinin başlığına, yoksa Header'ıyla açılan başlığa girer
  (önce "متابعات"e düşüyordu). Next Day'de çıkarılır: Weekly'den gelen onaylı
  PKG "Plandan kaldır"la iptal edilir, gelişme kalır (aşağıda, paketi plandan
  kaldırmanın tek kuralı); öneri "Plandan çıkar"la bütünüyle çıkar, kesinleşmiş haftanın kalemi kayıt olarak kalır
  (`aktarim` durur, yeniden aktarılmaz), öneri yeniden Next Day'e eklenebilir.

### Çıktı kurumun الأجندة الأسبوعية belgesini izler

- Çıktı kurumun "الأجندة الأسبوعية" belgesini izler; yazdır/PDF ve Word
  (HTML tabanlı `.doc`). E-postayı planlamacı kendisi gönderir.
  Çıktı plan kâğıdıyla birebir (kullanıcı: plana eklenen her iş çıktıya aynen, aynı sırayla):
  plan ekranında görünen her kalem (reddedilen dışında; karar bekleyen, ekonomi, spor, feature,
  program dahil), günler ve dosyalar aynı sırada. Stok ve programlar çıktıda da yok (aşağıda; ayrı
  çıktısı Stok sayfasının tablosunda). Yalnız toplantı görünümü
  reddedileni de gösterir. Test `testler/haftalik-cikti-esit.cjs`.
  Kalem: "YER / metin" (eski kayıtta olayın adı varsa "YER - OLAY / metin");
  sonra muhabirler, biçim, not. Muhabirler Next Day'deki gibi
  (kullanıcı: ikinci muhabir paket satırının yanına yazılıyordu): pakette
  tek muhabir "YER / strap / ad"; birden çoksa paket satırı "YER / strap",
  altında unvan (`etiketler.ts → muhabirUnvani`: المراسل, المراسلة,
  المراسلون) ve her muhabir kendi satırında "YER / ad"; paketsiz kalemde de
  unvan ve "YER / ad" (önce "ad / YER"di). Plan ekranının kalemi de aynı
  (`Kalem.tsx`). Test `testler/haftalik-muhabir.cjs`. Masaya önerilen kalemin üstünde
  o birimin Arapça adı kalın alt başlıkla (kullanıcı; `bilesenler/Haftalik.tsx →
  kalemMasaEtiketi`: kalemin kolu Ekonomi/Program/Spor ise kolun
  sahibi, önerisi bir masaya sorulup "Uygundur" dendiyse o masa; belge, çıktı ve
  plan ekranı). Paketli kalemin alt başlığı kabul edilmişse "PKG", değilse
  (bekleyen, şartlı, bilgi) "PKG PROPOSAL" (`kalemPkgEtiketi`, Next Day'deki
  gibi). Test `testler/haftalik-etiket.cjs`. Dosyasız kalemler bölümün (günün, zamana
  bağlı olmayanların) en altında yeşil, kalın "متابعات" başlığıyla
  (`HaftalikBelge.tsx → Dosyalar`). Belgede boş alan
  (yer, konu, not) satır kaplamaz; "Düzenle" penceresinden girilir.

## Öneriden gelen kalemin gelişmesi ve paketi ayrı yüz

- Öneriden gelen kalem tek kayıtta gelişme (`metin`) ve pakettir. Dosyadaysa her görünümde iki yüz (`haftalik.ts →
  gelismesiAyri`; kullanıcı: belgede yazılan gelişme plan ekranında paketin açıklaması görünüyordu): gelişme
  Gelişmeler'de kendi formuyla (`GelismeYuzu.tsx`, belgede ✎ ve Modern'de de), paket pakette; paket formunda açıklama
  sorulmaz. Gelişmeyi çıkarmak paketi silmez. Test `testler/gelisme-yuzu.cjs`.

## Gün gündeminde Ekonomi, Spor ve Programlar başlıkları

- Ekonomi, Spor ve Programlar gün gün gündemde hazır dosya (`masaDosyasi.ts`, kimlik `masa-ekonomi`, `masa-spor`,
  `masa-program`; kullanıcı:
  paketin yanında gelişme ve muhabir de olsun): öbür dosyaların kartı, belge bölümü, çıktısı ve Modern kartı aynen
  (gelişmeler, takip edecek muhabirler, paketler, canlı, nafize, Teams, Schedule). Başlık havuzunda kaydı yok, adını
  `baslikBul` verir: başlık adı okuyan kod havuzda doğrudan aramaz. Öbür dosyalardan sonra, متابعات'tan önce;
  adı, sırası değişmez, başka başlığa katılmaz. Dosya seçiminde her zaman var (`haftaDosyaSecenekleri`), boş gün
  "Kalem ekle"den açılır.
- Dosyasız Ekonomi/Spor/Program kalemi kendi masasının dosyasına düşer (`masaDosyalariniIsle`: kayıt okunurken ve yazılırken;
  eski kalem ayrıca yazılmaz); dosyası seçilmiş kalem dosyasında kalır. Buradaki gelişme haberdir: hafta kesinleşince
  Next Day'e الاقتصاد / الرياضة / البرامج başlığıyla, muhabiriyle geçer. Buradan açılan PKG'nin masası hazır gelir.
- Birim görüşünden sonra görevlendirilen paket (`oneriGorevlendir`, masanın takibinde) teslim gününde bu dosyanın
  paketlerinde, önerisindeki gelişme metni Gelişmeler'de kendiliğinden (kullanıcı; `gorevGelismeleri`: düzeltilmedikçe
  öneriden okunur, önerisiz görevde açıklaması; haftalıkta düzenlenir ya da çıkarılır, düzeltme `Paket.haftaGelismesi`,
  öneri değişmez, çıkarılan paket satırındaki düğmeyle geri gelir; aynısı elle yazılmışsa çıkmaz), muhabiri dosyanın muhabir kutusunda (kullanıcı: ne Stok'ta ne haftalıkta görünüyordu). Saklanmaz
  (`haftaMasa.ts → gunMasaPaketleri`): onaylı, üretimde ya da biten, teslimi o gün; Next Day planına girmiş ve haftanın
  kaleminde olan ikinci kez yazılmaz. AP'nin kartında yalnız bu paketler; Serbest'in
  günün bloğunda paketler ve muhabirleri (`GunMasa.tsx → MasaMuhabirleri`). Programlar
  masasının paketi de girer (kullanıcı: üç masaya görev verildi, haftalıkta yalnız Spor'unki göründü). Takip masada.
- Gündemdeki öneriye görev verilince paket kaleme bağlanır (`haftalikKalemId`), karar bekleyen kalem kabul olur:
  kesinleşince ikinci paket açılmaz. Bağsız eski görev paketi de kesinleşmede kalemin paketi sayılır
  (`goreviKalemeBagla`). Test `testler/haftalik-masa.cjs`.

## Stok ve programlar Weekly'de yok, yalnız haber süzgeci

- Günü belli, görevlendirilmiş program paketi gün gündemindedir (yukarıda); aşağıdaki günsüz teklifler ve planlaması içindir.
- Stok ve programların planlaması Weekly'de yok (kullanıcı: o süreç tamamen Stok sayfasından yürür):
  plan ekranında, belgede, çıktıda ve toplantıda "Stok ve programlar" bölümü yok; kalem formunda ve
  "Gündeme ekle"de "Stok ve programlar" seçeneği yalnız Stok sayfasından açılınca (ya da eski günsüz
  kalem düzenlenirken). Kurumun tablosu (`StokTablosu`) yalnız Stok sayfasında (`#/stok/teklifler`).
  Günsüz kalemin kararı Stok sayfasında; Weekly'nin kesinleşmesini bekletmez (`haftalik.ts →
  kararGerekir` yalnız günlü kalem) ve kesinleşirken kendiliğinden kabul sayılmaz.
- Kesinleşmiş haftalıkta o haftalığın kalemi olmayan satır (kesinleştikten sonra gelen, teslim günü
  haftaya düşen öneri) ana tabloda değil, kapalı "Sonradan eklenenler" grubunda (kullanıcı;
  `stokTablosu.ts → sonradanMi`, `data-st-sonradan`); çıktıda ve kopyada yok. Olay günü olan (günlük)
  öneri haftalığı kesinleşmiş haftaya düşüp haftalığa girmemişse stokta hiç yok, Next Day'in adaylarında
  (kullanıcı: haftalığa girmeyen günlük öneri günlüğe düşer; kol ne olursa olsun). Test `testler/stok-sonradan.cjs`.
- Devreden teklif (kullanıcı: Programlar'a giden, günü geçmiş paket önerisi ne Stok'a ne toplantıya girdi;
  `oneriPlanlari.ts → devredenTeklif`, `stokTablosu.ts → teklifHaftasi`): muhabirin stok kolundaki (haber
  dışı), karar aşamasındaki (yeni, değerlendiriliyor, sonra), plana ve pakete girmemiş, Weekly kalemi olmayan
  önerisi günü (teslimi) geçince arşive düşmez; Stok'u kesinleşmemiş ilk planlanan haftanın tablosuna geçer,
  satırda "… haftasından devretti" (`data-st-devir`), eski haftada yok. Günü gelmemişken yukarıdaki kural
  sürer (iki yerde görünmesin). Karar düğmesi onu o haftanın günsüz kalemi yapar; reddedilince arşive düşer. Elle arşive gönderilen (`arsiv`) devretmez: Stok'tan kalkar, arşivde kalır (kullanıcı).
  Test `testler/devreden-teklif.cjs`.
- Feature'a çevrilen haber teklifi (kullanıcı: günlük plana haber paketi teklifi olarak gelen öneri
  feature'a çevrilince sonraki haftanın stoğuna gitsin; `eylemler.ts → oneriDuzenle`): karar aşamasındaki,
  plana, pakete ve haftalık gündeme girmemiş haber önerisi düzenlemede feature yapılınca günü (hedefTarih,
  bitisTarih) kalkar, `hafta`sı `teklifHaftasi` olur: Next Day adaylarından çıkar, o haftanın Stok
  tablosunda. Haftası geçen günsüz teklif de yukarıdaki gibi devreder (günü haftanın son günü sayılır).
  Test `testler/feature-stoga.cjs`.
- "Bu haftaya gelen öneriler" tür tür (kullanıcı: bütün hâlinde değil, bölümlere ayrılmış): başta Haber, Feature,
  Ekonomi, Program, Spor kutucukları (`data-hf-oneri-turu`, bekleyen sayısıyla), yalnız seçilenin önerileri. Haberle
  açılır, bekleyen haber yoksa bekleyeni olan ilk tür; seçim adımda (`useAdimDurumu`). Başlıktaki sayı hepsinin.
  Hiçbiri gözden ve değerlendirmeden kaçmaz (kullanıcı; `oneriPlanlari.ts → haftaninBekleyenleri`): bekleyen sayısı
  her kutuda kırmızı, türü bilinmeyen Haber'de, görevlendirilmiş iş bekleyen sayılmaz; toplantıya götürürken tür tür
  sayısıyla sorulur; kesinleştirme penceresinde adlarıyla listelenir ve toplu ret kutusu işaretsiz gelir. Elle girilen
  öneri kendi türünü açar. Haber dışındakiler aynı anda Stok'un tablosunda; bir güne konunca oradan çıkar.

- "Bu haftanın planı" şeridinde kalem tek satır, sağdan sola, uzunsa "…" ile
  kısalır (`.hafta li span` min-width 0, gün sütunu overflow hidden); tam metin `title`'da. Uzun başlık
  yan güne taşmaz.

- Paketin türü PKG değilse satırın sonunda kalın kodla ("… / ad Long PKG"; kullanıcı: haftalıkta seçilen tür metinde
  çıkmıyordu): belge, çıktı, Word, klasik, Modern, AP, serbest belge ve Ekonomi/Spor/Programlar ile özel yayın
  paketleri (`haftalik.ts → kalemBicimEki`, `BicimEki`; Next Day'in `bicimEki` kuralı). Canlı bu ekte yok, kendi
  satırında. Yazılmış serbest belge kendiliğinden değişmez. Test `testler/haftalik-tur.cjs`.
- Metin biçimi Next Day gelişmesiyle aynı (`bilesenler/BicimliMetin.tsx`, nextday.md): ana dosyanın
  durum özeti ve gündem kaleminin metni plan ekranında, belgede ve çıktıda satır sonuyla, satır
  başından ilk boşluklu "/" işaretine kadar kalın. Test `testler/haftalik-bicim.cjs`.
- Dosya başlığı da sürüklenir (kullanıcı: başlıktan tutunca altındaki konularla birlikte taşınsın;
  tür "dosya", kimlik "gün|dosya", plan ekranında `.dosya-basi`, belgede başlık satırı):
  başka dosyanın üstüne bırakılınca o günde onun önüne, güne bırakılınca günün sonuna; o gün o
  dosyadaki gündemdeki kilitsiz kalemler birlikte gider, hedef günde aynı dosya varsa birleşir
  (`eylemler.ts → dosyaSurukle`). Test `testler/hafta-dosya-surukle.cjs`.
- Toplantının notları (`Kalem.tsx → KararNotlari`: koşul, karar notu, ek talep) planların
  çıktısında asla yok (kullanıcı): yalnız plan ekranında, belgeyi düzenlerken ve toplantı
  görünümünde; önizleme, baskı, Word ve gönderilen plan almaz (`yazdirma-gizle` ayrıca). Test `testler/karar-notu-baski.cjs`.
- Ret sebebi (kullanıcı: reddedildiğinde sebep yazılabilsin): "Plandan kaldır" önce sebep sorar
  (`Kalem.tsx → RetFormu`; toplantıda düğme ve "4" kısayolu), sebep karar notu olur, hafta
  kesinleşince öneriye gerekçe olarak geçer. Stok tablosunun satırında toplantının seçenekleri
  (`KararSecici`: kabul, şartlı kabul koşuluyla, plandan kaldır sebebiyle, Next Day'de karar;
  seçiliye basınca karar kalkar), dar sütunda simgeli. Test `testler/stok-karar.cjs`.
- Plan ekranının günlük gündeminde günler sırayla iki tonda (kullanıcı: uzun planda hangi dosyanın hangi günde
  olduğu ayırt edilsin; `Plan.tsx → GunlukGundem`, `.gun-blogu.gun-ton`); belgede ve çıktıda yok.
- Plan ekranının günlük gündemi (klasik görünüm) sağa yaslı (kullanıcı: içerik Arapça; `.gun-blogu` CSS'te
  `direction: rtl`, ekranda `dir` yazılmaz): kartlar, karar ve ekleme düğmeleri sağdan sola; gün başlığındaki
  Türkçe tarih kendi yönünde (`unicode-bidi: plaintext`).

- Modern Weekly'de satırın işlem sütunu 208 piksel (`.mh-satir`): en kalabalık satırın beş düğmesi 170
  pikselde sütundan taşıp yanına biniyordu (kullanıcı); yine sığmazsa alta iner. Öneriden gelen gelişme ve
  PKG satırında öneri çipi (`OneriyiAc`, oneriler.md). Test `testler/oneri-simgesi.cjs`.

- Aktarımda başlık: planda aynı dosya yoksa aynı adlı başlık kullanılır (`eylemler.ts → plandakiBaslik`; kullanıcı:
  havuzda aynı adla birkaç dosya birikmiş, planda "الأجندة التركية" iki kez açılıyordu). Test
  `testler/ayni-adli-baslik.cjs`.
