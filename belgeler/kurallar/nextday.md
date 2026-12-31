# Next Day

> CLAUDE.md'den bölündü (30 Kasım 2026). Bu alanda çalışmadan önce oku. Yerini yenisine bırakmış eski kararlar ayıklandı; kalan bölümler geçerli kuraldır.

## İçindekiler

- Next Day her gün kesintisiz sürer
- Next Day'in iki görünümü
- Serbest belge
- Next Day plan ekranı
-   Tek satır başlık
-   Altında Sıradaki kartı
-   Künye ve sayılı Öneri / Takip / Takvim düğmeleri
-   ⋯
-   Akış adımları tek kancada
-   Toplantı görünümü
-   Başlığa gelişme muhabir önerisinden ve takibinden de eklenir
-   Gelişme başka başlığa ya da başlıksız متابعات'e taşınır
-   Başlık başka başlığa katılır
-   Başlık kartının satırı ve açılınca içindeki kutular her…
-   Geri al
-   Geçmiş plandan aktar
-   Geçmiş planları toplu yükleme
-   Muhabir henüz belli değilse TBC
-   In-house paket
-   Başlıkta LIVE kutusu
-   Canlı yayın satırı
-   Başlığa bağlı canlı yayın
-   Kutular ve aralarındaki bağ
-   Gelişmeye özel muhabir
-   Gelişmeye isteğe bağlı Teams
-   Başlığın altındaki paketler iki alt başlıkta
-   Gelişmeye bağlı PKG
-   Gelişme ve PKG formunda gün varsayılan olarak planın günü
-   Gelişmeye isteğe bağlı Schedule
-   Haber türü PKG değilse Next Day'de haberin satırının…
-   Masanın işi plan metninde etiketli
-   Nafize
-   Pakete eklenen notlar
-   Önerinin فكرة المعالجة ve المعالجة البصرية metni
-   Başlıktaki muhabire planlamacının notu
-   Muhabirin plandaki yeri her yerde değişir
-   Ekip staffing postasından
-   Ekip satırında ad uzamasın diye kurum kişinin adını ya da…
-   Muhabir hareketi tek kayıt
-   Muhabir hareketleri
-   Dosyasız kayıt çıktının sonundaki yeşil متابعات bölümünde
-   1–6 bölüm adları kurumun terimi
- Next Day çıktısında baskı tasarımları
- Belge görünümü

## Next Day her gün kesintisiz sürer

- Next Day her gün kesintisiz sürer: yarının planını kullanıcı değil sistem
  açar (`eylemler.ts → yarinPlaniniAc`, `App.tsx`'te açılışta ve arada bir;
  hareket kaydında kişi `SISTEM`). Plan açma düğmesi ve neyin taşınacağını
  seçtiren form yok; plan önceki planın şablonuyla gelir. Yalnız önceki gün
  kullanılan başlık taşınır (`yarinPlaniniAc → kullanildi`): o gün eklenen,
  ya da gelişmesi, muhabiri, canlısı eklenen/düzenlenen/"bugün de geçerli"
  denen, paketi olan. Dokunulmadan devreden başlık düşer; yoksa eski
  başlıklar her gün birikiyordu. Bunun için taşınan kayıtta ayrıca `devir`
  (başlık, muhabir, gelişme, canlı): onay silmez (`onceki`yi siler),
  düzenleme ve "bugün de geçerli" siler. Taşınan kayıt `onceki` işaretli
  (hareket bağlantısında `NextDayPlan.oncekiHareketler`) ve ekranda
  `.onceki` fonuyla ve başında mavi kenar şeridiyle (`--onceki-serit`)
  görünür (kullanıcı: hafif fon seçilmiyordu). Fon düzenleyince, "Bugün de geçerli"
  (`oncekiOnayla`) deyince ya da plan onaylanınca kalkar; çıktıda yoktur.
  Paket önerisi ve hazır paket taşınmaz.
  - Gün başına tek plan. Sistemin açtığı planın kimliği tarihten
    (`eylemler.ts → gunPlaniKimligi`, `nd-<tarih>`); içindeki taşınan
    kayıtların kimliği plandan ve kaynağından (`turet`, özetli). Gün dönünce
    açık duran her tarayıcı yarının planını yokluyor; rastgele kimlikle her
    biri ayrı plan açıyordu, şimdi aynı belgeyi yazıyorlar. Haftalıktan
    aktarılanlar da öyle. Eskiden birikmiş çiftleri açılışta sistem toplar
    (`planCiftleri.ts`, `planCiftleriniTopla`, hareket
    `planlarBirlestirildi`): en ilerideki plan kalır, öbürünün başlıkları
    (aynı başlık birleşir), gelişmeleri (şablondan ikisinde olan bir kez),
    canlıları, paketleri ve ona bağlı kayıtlar (öneri, hareket, takvim,
    haftalık aktarım) ona geçer.
  - "Plana ekle" (`oneri/PlanaEkle.tsx`): plan ekranından açılınca yalnız o
    plan (seçim yok); öneriler sayfasından önerinin günlerine düşen çalışılan
    Next Day planları (gün başına bir; düşmüyorsa bugün ve yarın) ve haftası
    kesişen haftalık plan, ikisi de varsa üstte Next Day / Weekly seçimi.
    Haftalıkta "Gündeme ekle": haftanın günü ve dosya
    (`haftalik/Plan.tsx → GundemeEkle`).

## Haftalıktan önceki işler

- "Öneri" penceresinde (iki görünümde de) günün önerilerinin üstünde, kola göre gruplarda haftalıktan önce
  teslim Feature, Ekonomi, Program ve Spor (kullanıcı; `Plan.tsx → GelenOneriler`, `oneriPlanlari.ts →
  gunlukTeklifler`, `data-oneri-grup="gunluk-<kol>"`): planın gününe tam denk gelmeyen ya da yalnız teslimi
  olan iş hiçbir günde görünmüyordu. Açık planların hepsinde durur, birine eklenince ya da karar alınca düşer;
  "Öneri" düğmesinin sayısına girer. Kural stok-paket.md'de. Test `testler/masa-gunluk.cjs`.

## Plan listesi

- `#/nextday` listesi arşivlenir (kullanıcı: kalabalık olmasın, kolay aransın): içinde bulunulan ay gün gün, biten ay
  tek satır ("Kasım 2026", plan sayısı), basınca günleri; biten yıl tek satır, basınca ayları, aydan günleri
  (`src/planArsivi.ts`, saf; `bilesenler/ArsivSatirlari.tsx`, `data-plan-grubu`; Weekly listesi de aynı). Ayın son günü açılan yarının planı güncel sayılır.
  Açık satırlar plandan geri dönünce açık kalır (`useAdimDurumu`). Test `testler/plan-arsivi.cjs`.

## Next Day'in iki görünümü

- Next Day'in iki görünümü (deneme; `nextday/Plan.tsx → PlanEkrani`): plan
  başlığındaki "Klasik / Yeni" geçişi, seçim tarayıcıda (`trt-planlama-nd-gorunum`).
  Yeni görünüm (`YeniPlan`, `belgeler/kimlik.md`): tek yüzey, ortada planın
  belgesi düzenleme kipinde (`NextDayBelgesi`, satır yerinde yazılır), solda
  içindekiler (başlıklar, sayılarıyla, `data-nd-baslik`'a kayar), sağda sekmeli
  panel (gelen öneriler, takipler, takvim, plan durumu); ayrıntı penceresi
  ortada değil yandan açılan panel (`.yeni-plan dialog.pencere`). Klasiğin
  özellikleri eksilmesin diye içindekilerde her başlığın ⋯ düğmesi klasik
  başlık kartını (`BaslikKarti acik`: paket kararları, LIVE/TBC, muhabire not,
  başlık menüsü, 🔗, stok paket) yan panelde açar; başlıkta sorumlu, öneri
  çağrısı ve geçmiş plandan aktar da var. Belgede her başlığın altında hızlı
  ekleme satırı (`NdDuzen.hizli`, `NextDayBelge.tsx → HizliEkle`): yazıp Enter
  gelişme ("YER / metin" ise yer ayrılır, kaynak ajans), "/" menüsü gelişme,
  PKG, muhabir ve canlı pencerelerini açar. Sağ paneldeki öneri kartı
  sürüklenip belgedeki başlığa bırakılır (`OneriKarti.tsx → ONERI_TURU`):
  "Plana ekle" o başlık seçili açılır (`PlanaEkle baslikId`), PKG/canlı kararı
  ve onay formda kalır. Ekranda
  içerik Naskh, başlık Kufi; baskı ve Word klasik çıktıdan, Calibri'yle.
  Beğenilirse klasik görünüm (`KlasikPlan`) ve ayrı belge sayfası silinecek.
  Üçüncü deneme "Sütunlu" (kullanıcının çizimi; `YeniPlan sutunlu`): aynı
  sade belge iki sütunda (`NextDayBelgesi sutunlu`, `.cikti-sutunlu`):
  başlıklar ve beklenen paketler geniş alanda, her başlık ince çizgili
  kutuda; ekip, hareketler, canlı, hazır paketler ve متابعات sağda dar,
  yapışkan sütunda. İçindekiler yok; öneriler, takipler, takvim ve durum
  "Öneriler ve takvim" çekmecesinde (kipsiz, öneri belgeye sürüklenir).
  Çıktı, baskı ve Word tek sütunda kalır.

## AP tasarım görünümü

- Beşinci görünüm "AP tasarım" (kullanıcı: AP Newsroom'un planlama sayfası çok sade ve şık; Next Day ve haftalıkta
  aynısı olsun, renkler bizim). Seçim öbür görünümlerin seçicisinde (`NdGorunum "ap"`, klasikte ⋯ menüsünde),
  tarayıcıda. Ortak gövde `ekranlar/ap/ApPlan.tsx`, Next Day ucu `nextday/ApNextDay.tsx`, Weekly ucu
  `haftalik/ApHafta.tsx` (haftalik.md). Yalnız düzen alındı; AP'nin markası ve logosu yok.
  - Düzen AP'ninki: açık tonlu başlık bandı (bölümün sis rengi), beyaz araç satırı (Filtreler, "Planlarda ara",
    "n kayıt", sıralama: plandaki sıra / saate göre), gri gün bandı ("Cumartesi, 19 Ara"), ince çizgili sade
    kartlar: öncelik noktası (1 dolu, 2 yarım, 3 boş), kalın başlık, gün ve GMT saat, üç satır açıklama, gri yer,
    sağda renkli tür çipleri. Seçilen kart bölüm renginde çerçeve; masaüstünde (1100+) yanda yapışık ayrıntı:
    öncelik, başlık, saat, açıklama, "Düzenle" ve "Paylaş" (başlık, açıklama, yer ve adres panoya), "Biçimler"
    sekmeleri türün simgesi ve sayısıyla, altında maddeler. Telefonda araçlar tek satır, kartta çipler metnin
    altında, ayrıntı tam ekran (Kapat, Esc ve geri tuşu: `pencereAdimi`).
  - Next Day'de her başlık bir kart: açıklama ilk gelişme, yer ilk gelişmenin ya da muhabirin yeri, saat en erken
    gelişme/canlı/nafize saati; türler gelişme, PKG, canlı, nafize, ULAY+SOT. Başlığa bağlı olmayan takipler
    (متابعات) ve genel canlılar kendi kartında. Öncelik: öncelikli paket ya da canlı/LIVE 1, PKG 2, öbürü 3.
    "Düzenle" klasiğin başlık kartını pencerede açar: görünüm yalnız gösterir, özellik eksilmez.
  - Tür renkleri bölüm ve masa renklerinden: gelişme petrol (`--masa-planlama`), PKG Next Day mavisi, canlı özel
    yayın kırmızısı, nafize saha moru, ULAY+SOT aylık turuncusu, öbür biçimler haftalık yeşili. CSS
    `tasarim.css`'in sonunda `.ap-*`. Test `testler/ap-tasarim.cjs`.
  - Masaüstünde de "Kapat" (AP'deki gibi): ayrıntı kapanır, liste tam genişlik (`.ap-govde:has(> .ap-ayrinti)`),
    karta basınca geri gelir. Telefonda gün şeridi (AP'nin "All upcoming / Today" bandı, `data-ap-gun-serit`):
    "Tüm günler" ya da tek gün, "Bugün"; sekme değişince tüm günlere döner. Weekly'de de Next Day'deki açık tonlu
    başlık bandı (`data-ap-hafta-bas`). AP'nin "Follow this plan"ı alınmadı: bizde başlık izleme yok (bizim
    "Takip" muhabir takibi), sahibi ve muhabiri zaten bildirim alıyor.

## Paylaş

- Paylaş (kullanıcı: AP'deki Paylaş etkin olsun, öbür plan yerlerinde de; WhatsApp, posta, PDF, metin):
  ortak `bilesenler/Paylas.tsx → PaylasMenusu`. Yollar: WhatsApp (`wa.me/?text=`, kişi sohbeti kendi seçer),
  E-posta (bilgisayarda Outlook taslağı `.eml`, `eposta.ts → emlUret`; telefonda mailto), PDF (yeni pencerede
  yazdırılacak belge, "PDF olarak kaydet"; Arapçada sağdan sola, kitaplık yok), Metni kopyala, telefonda
  sistemin paylaşma penceresi (`navigator.share`). Kayıt değişmez; adres ya da numara sorulmaz.
  Yerleri: AP ayrıntısı (kartın maddeleri türüyle) ve AP araç satırı (görünen kartların tamamı, planın
  başlığıyla), Next Day başlık kartı (gelişme, PKG, LIVE), Weekly kalem kartı (herkese; düzenle/sil yetkiliye).
  Test `testler/paylas.cjs`.

## Serbest belge

- Dördüncü görünüm "Serbest" (kullanıcı: planı şablon zorluyor; Word dosyası gibi açılıp serbest
  yazılsın, sistemin zorunlu istediği şey otomasyonla girsin; bir seçenek olarak). Öbür üç görünüm
  olduğu gibi; plan kaydı aynı. Çekirdek `serbest/Cekirdek.tsx` (Next Day ve Weekly ortak: düzenleyici,
  Yjs eşitlemesi, yazanlar, biçim çubuğu, temiz kopya; `useSerbestBelge`), Next Day'e özgü olan
  `nextday/SerbestPlan.tsx` (Plan.tsx'te `lazy`: düzenleyici ve yjs yalnız serbest görünümde yükleniyor),
  okuma kuralları `serbestBelge.ts` (saf, yjs'siz), eylemler `eylemler.ts → serbestDurumYaz /
  serbestVarlikYaz / serbestVarlikSil / serbestBaslikBagla` (sahibi plan ya da Weekly, `serbestYazar`).
  Başlık kurumun Next Day çıktısınınki (kullanıcı: alışılagelmiş metnimizle aynı olsun, farklı başlık
  verme): "الأجندة الإخبارية tarih", ekip "فريق العمل". Weekly'de aynı sistem: haftalik.md.
  - Düzenleyici TipTap (ProseMirror; kullanıcı: tıklayınca kutu açılmasın, belge Word gibi olsun):
    kağıdın kendisi düzenleniyor. Üstte biçim çubuğu (kullanıcı: genel geçer şeyler): geri al/yinele,
    Metin / Ara başlık (h3, kurumun altı çizili başlığı) / Bölüm başlığı (h2, yeşil), kalın, italik,
    altı çizili, madde ve numaralı liste, sağa/orta/sola hizalama. Kod, alıntı, bağlantı yok.
    Çubuk yapışık (üst çubuğun altında); telefonda tek satır, kendi içinde yana kayar, 44 px.
  - Aynı anda yazma (kullanıcı: Google Drive'daki mantık, kimin çalıştığı metin üzerinde görünsün):
    içerik Yjs belgesi, kayıtta `SerbestBelge.yjs` (base64 durum). Yerel değişiklik 0,7 sn beklemeyle
    yazılır; yazılan, kayıttakiyle bizimkinin birleşimi (`Y.mergeUpdates`); gelen durumda bizdeki bir
    şey eksikse (sunucuda son yazan kazandı) yeniden yazılır, iki taraf aynı belgeye varır. Geri al
    yalnız kendi yazdığını geri alır. Yazanlar `Durum.serbestVarliklar` (sekme başına kayıt
    `sv-<plan>-<kişi>-<istemci>`, 15 sn'de bir ve imleç değişince; 45 sn yenilenmeyen ayrılmış,
    10 dk'lık bayat kaydı yazan temizler): imleç Yjs göreli konumu, CollaborationCaret adıyla ve
    kişinin renginde (`yazanRengi`) çiziyor; çubukta yazanların rozeti. Demoda iki sekme aynı
    localStorage'ı eziyor (Chromium'da eşzamansız), aynı anda yazma gerçek kipte sınanır:
    `testler/gercek-serbest.mjs` (emülatör).
  - Muhabir hareketi çip düğümü (`planCip`, blok, bölünmez): gerçek kayda bağlı, içeriği kayıttan çiziliyor.
    PKG 3. aşamadan beri çip değil, açık metin satırı (aşağıda).
    Çubuktaki "PKG" ve ✈ ya da satıra "/pkg" ("/p") veya "/h" yazıp Enter plan ekranının formunu
    açar; çip imlecin bloğunun altına, imleç boş satırdaysa onun yerine. Paket imlecin üstündeki son
    başlığa bağlanır (kullanıcı: yeni paket hangi başlığın altındaysa klasikte de orada):
    `serbestBaslikBagla` adından plan başlığını bulur, yoksa havuzdaki aynı adlı (yoksa yeni) başlığı
    plana ekler. Başlıksız yerde paket متابعات'te. Değerlendirmedeki paketin çipi formu açar, ilerlemişin
    paket sayfası bağı; hareket çipi ekibin tamamını görevleriyle gösterir.
  - Çipi silmek kaydı silmez, iptal etmez (kullanıcı: kendiliğinden iptal olmasın): "Belgede
    olmayanlar"a düşer; başka görünümde eklenen PKG ve hareket de orada, "Belgeye ekle" imlecin yerine.
  - Ekip kilitli (kullanıcı: ekipler otomatik gelir, değişmez): staffing ya da rotadan plana yazılan
    ekip, düzenleyicinin dışında, kağıdın başında kesik çizgili kutuda.
  - İlk içerik planın kaydından, klasik belgeyle birebir (kullanıcı: yeni açılan planda serbestte fazlalık
    var, birebir aynısı olacak; `serbestBelge.ts → yapidanIcerik`). Dünün serbest belgesi kopyalanmaz:
    önce kopyalanıyordu, klasiğin düşürdüğü başlıklar, bağsız satırlar ve dünün bölümleri yeni güne
    geçiyordu. Dünden taşınan, plan açılırken kayda taşınandır (`yarinPlaniniAc`). Sıra çıktınınki:
    "تحركات وإجازات المراسلين" (hareket çipleri), "مباشر" (canlı çipleri, genel bölümün kuralıyla),
    "التقارير الجاهزة" (hazır paket çipleri), "التقارير المتوقعة" (beklenen paketler), "الأحداث الإخبارية";
    başlık altında gelişmeler (gelişmeye bağlı PKG'ler hemen altında, grup etiketiyle), "المراسلون /
    المراسل" ve muhabirler ("YER / ad 06G", saat klasikteki gibi), "LIVE" ve başlığın canlıları, "PKG" ve
    "PKG PROPOSAL" grupları (önce kabul edilenler), her PKG'nin altında slug'ı; PKG satırında muhabir yoksa
    klasikteki gibi "غير محدد", TBC işaretliyse "TBC" (`muhabirYeri`; satıra "غير محدد" yazmak atamayı kaldırır); "متابعات"; dosyasız
    paketler sonda. Gelişmenin yeri boşsa başlık altında öneren muhabirin şehri (`gelismeGorunumu`). Dünden devreden kayıt soluk (`onceki`), klasikteki gibi. Canlı
    çipi (`planCip` tur "canli") kayıttan "YER / etkinlik / saat". İlk durum sabit Yjs istemcisiyle (1)
    yazılır: iki tarayıcı aynı anda kurarsa çift içerik olmaz. Birinci sürümün (metin parçası + çip) kaydı
    bir kez Yjs'e çevrilir (`bloklardanIcerik`). Test `testler/serbest-esit.cjs` (serbestte klasikte
    olmayan satır yok; klasikteki her "YER /" satırı ve başlıkların bölümündeki her satır, etiketler ve
    slug dahil, serbestte, aynı sırayla).
  - Türetilmiş satırlar (kullanıcı kurumun güncel Next Day metnini yükledi: etiketler ve slug onunla
    birebir olacak): kurumun alt başlıkları ve slug bağı "e:" olan satır (`serbestBag.ts → etiketBagi,
    planEtiketleri`), kalın (slug değil). Kayıttan yazılır, kayıt kazanır, kayda bir şey yazmaz; tanımada
    türsüz (PKG önerisi, ✓ ya da yeni gelişme olmaz). İlk içerikte kayıttan yazılır; sonra kendiliğinden
    güncellenmez (elle model: "Satır kayda elle" aşağıda).
  - Beklenen paketler (التقارير المتوقعة): kabul edilmiş, hazıra ve stoka geçmemiş paketler, klasik
    belgenin sırasıyla (`beklenenSira.ts → planBeklenenleri`, klasik de bunu kullanır). Satırları başlık
    altındakilerin kopyası olduğu için kayıttan çizilen tek blok (`planCip` tur "bkl", kayıt plan;
    düzenleme başlığın altındaki satırda), bölüm başlığı türetilmiş h2 ("e:bh"), ilk içerikte "الأحداث الإخبارية"nın
    üstünde; bloğun içeriği kayıttan çizildiği için güncel. Temiz kopyada çok
    satırlı bloklar (bkl, Weekly'nin hcn ve hoz'u) paragraf içinde değil.
  - Satır sonunda Enter yeni satıra bağı taşımaz (`bag` `keepOnSplit: false`): taşıyordu, yeni yazılan
    ara başlık ve satır üstteki kayda bağlı sanılıp kalemin metni oluyordu.
  - Weekly'dekiler kendiliğinden gelir (kullanıcı: olmazsa olmaz): Weekly'den plana aktarılmış
    (`haftaliktanAktar`) ve belgede olmayan kalemin gelişmeleri ve paket çipi (`haftalikEkler`),
    aktarımın başlığının bölümünün sonuna (başlık belgede yoksa sona, başlığıyla), `kaynak: "haftalik"`
    (yeşil şerit). Alınanlar Yjs'teki `haftalik` haritasında: ikinci kez eklenmez, silinen geri gelmez.
  - Çıktı temiz kopyadan (`.belge-temiz`, `SerbestIcerik`): yazdır, Word, e-posta için kopyala ve
    Planı gönder (kullanıcı: Planı gönder serbest belgeye bağlansın; `PlanGonderDugmesi onizleme`).
    Çip satırı çıktının satırı ("YER / Strap / muhabir PKG", hareket "YER / kişiler / tür / süre").
  - Satır tanıma (kullanıcı: serbest yazım planın öbür öğeleri ve araçlarıyla koordineli olsun, ayrı
    çalışıyor gibi durmasın; kurumun çıktı biçimini tanısın). Aşamalar: 1) tanıma ve tamamlama, kayda
    yazmaz; 2) başlık, gelişme, muhabir iki yönlü kayda bağlı (satır silinince gelişme de silinir, geri
    al döner); 3) PKG ve hareket satırı açık metin (yeşil zemin kalır, kilitli kutu değil), tanınan PKG
    "PKG önerisi", tek tıkla (✓) kesinleşir; kendiliğinden açılmaz çünkü görevlendirme postası,
    bildirim, masraf başlatıyor; silinen PKG "Belgede olmayanlar"a düşer; 4) Weekly. Şu an 4.
    Satır türü etiketleri (Gelişme, PKG, Muhabir…) ve kayıtta olmayan adın altı çizgisi varsayılan gizli
    (kullanıcı: ekranda kalabalık yapmasın, ama denetleyebileyim): belgede 1,5 sn basılı tutunca görünür,
    bırakınca 4 sn sonra gider (`Cekirdek.tsx → Duzenleyici`, `.sb-etiket-goster`); basarken kayan parmak
    açmaz, açıkken telefonun bağlam menüsü çıkmaz. Alt tuşu kullanılmadı (Windows'ta tarayıcı menüsünü
    açar). PKG önerisinin ✓'si ve yeşil zemin etiket değil, iş: hep görünür. aşama.
    Kural saf `serbestTanima.ts → belgeTanimasi` ("Geçmiş plandan aktar"ın ölçüleri, `planAktar.ts →
    arSade`, `bolumBul`); satıra tek başına değil akışın içinde bakılır (kullanıcı: bir başlığı tanıdıktan
    sonra ondan sonra geleceklerin türü belli). Bölüm başlığı (h2, ya da bölüm adlı paragraf) bölümün türünü
    verir: متابعات takip (gelişme; "PKG" yazmadıkça PKG değil), hazır ve beklenen paketler PKG, canlı, ekip,
    hareket ve Weekly'nin ana dosyaları satır değil, öbürü ve bölümsüz belge gündem; Weekly'nin gün başlığı
    (h4) gündemi açar. Ara başlık (h3) ya da tamamı altı çizili çizgisiz satır başlıktır (havuzla eşleşir) ve
    gündeme döndürür. Gündemde başlığın altında akış ileri gider: gelişmeler, muhabirler ("المراسلون" ya da
    tanınan "ad /", "YER / ad"), PKG'ler ("PKG" alt başlığı, "PKG" kelimesi, "YER / Strap / ad"). Muhabir
    satırından önceki kısa "YER / metin" gelişmedir (şehirle başlaması PKG yapmaz); muhabirlerden ya da
    PKG'den sonra kısa satır PKG, kayıtlı olmayan iki parçalı kısa ad yalnız "المراسلون" listesinde muhabir;
    uzun cümle (Strap 8+ sözcük) her yerde gelişme, başlığın yeni gelişmesi. Çizgisiz satır not (etiketsiz),
    "YER /" henüz yazılıyor (türsüz). Düzenleyicide satırın başında tür etiketi (yalnız düzenlenirken;
    `data-sb-etiket`), başlıkta etiket yok (kullanıcı: başlık zaten başlık; önemli olan klasikte de başlık
    olması, 2. aşama), kayıtta olmayan ad noktalı altı çizgili (`.sb-bilinmeyen`).
    Yanlışsa çubuktaki "Satır türü" (`data-sb-satir-turu`; "Otomatik · tanınan") düzeltir: düğümün
    `tanim` özniteliği, belgeyle eşitlenir. Otomatik tamamlama (`Tamamlama`, kendi küçük bileşeni,
    yeni bağımlılık yok): imlecin parçasında ("/"dan sonra ya da satır başı, en çok 3 kelime) ilk
    parçada şehir ve kişi, sonrakilerde kişi, ara başlıkta başlık havuzu; ok tuşları, Enter/Tab, Esc
    (kapatılan aynı parçada açılmaz), dokunarak; ilk parçada seçilenin arkasına " / ". Öneri satırı 44 px.
    Düzenleyicide `overflow-x: clip` (öbür yazanın imleç adı Arapçada sayfayı kaydırıyordu). Test
    `testler/serbest-tanima.cjs`, akış `testler/serbest-akis.cjs`.
  - Satır kayda elle (kullanıcı: serbest düzen çok yere bağlanmaya çalışıyor, stabil değil; bağları elle yapalım,
    düğmeyle kayda dönüştürsün). Eskiden tek eşitleyici satırları kendiliğinden bağlıyor, kayda yazıyor, kayıttan
    geri yazıyor, silinen kaydın satırını siliyor, türetilmiş etiketleri tutuyordu (dayanıklılık denemesinde
    ayrışma ve gecikme); kalktı. Düğümün `bag` özniteliği kaydı taşır ("b:<planBaşlığı>", "g:<gelişme>",
    "m:<planBaşlığı>:<kişiler>", "p:<paket>"); ilk içerik (`yapidanIcerik`) kayıttan bağlı kurulur. Sonra:
    imlecin satırında tek düğme (`serbest/KayitDugmesi.ts`, `data-sb-kaydet`; ekranda kalabalık olmasın diye
    yalnız orada): tanınan kayıtsız başlıkta "Başlık olarak kaydet" (`serbestBaslikBagla`: plandaki aynı adlı,
    yoksa havuzdaki, yoksa yeni), gelişmede "Gelişme olarak kaydet" (üstündeki başlığa; başlık kayıtsızsa o da
    kaydedilir; bölüm başlığının altında başlıksız takip), muhabir satırında "Muhabiri kaydet" (tanınan kişiler
    üstündeki başlığa, yeriyle; başlık yoksa "Önce üstüne bir başlık yaz"). Kayıtlı gelişme satırı kaydından
    ayrılınca "Kaydı güncelle". Kural `nextday/SerbestKayit.ts`, kayda yazan `eylemler.ts →
    serbestPlanEsitle` (her işlem kendi yetkisiyle; yazılmadıysa "Bu kaydı yazma yetkin yok"). Basmadan kayda
    bir şey yazılmaz; kayıttaki değişiklik satıra yazılmaz; satırı silmek kaydı silmez. Kaydı başka yerde
    silinen ya da iptal edilen bağlı satır (kullanıcı: klasikte sildiğim paket serbestte yazılı kalıyordu)
    üstü çizili ve soluk (`sb-kayitsiz`, "Kaydı silinmiş"); belgeye dokunulmaz, kişi siler. Türetilmiş
    etiketler ve التقارير المتوقعة başlığı ilk içerikte yazılır, sonra kendiliğinden güncellenmez (beklenenler
    bloğu kayıttan çizildiği için içeriği güncel). Belgeye kendiliğinden satır ekleyen tek iş Weekly'den
    gelenler; onu yalnız "lider" ekler (`SerbestEsitleyici.ts → useLider`: belgeyi düzenleyebilen ve son 20
    sn'de varlığını yenilemiş yazanlardan istemci kimliği en küçüğü). Test `testler/serbest-kayit.cjs`,
    `testler/gercek-serbest.mjs` (üç tarayıcıda düğmeyle tek kayıt).
  - PKG satırı açık metin (3. aşama; kullanıcı: yeşil zemin kalsın, dışarıya kapalı kutu olmasın): bağ
    "p:<paket>", metin kurumun yazımı "YER / Strap / muhabir" (`serbestBelge.ts → paketSatirMetni`,
    `paketDugumu`; klasik belge ve çıktı gibi, sonda biçim kodu yok: kullanıcı birebir istedi; biçim
    formdan, satırdan değişmez; elle yazılan satırdaki "PKG" tanımada ayıklanır). İlk içerik, Weekly'den gelen, formdan ya da
    "Belgeye ekle"den giren PKG bu satırla (çekirdekte `dugumEkle`); eski belgenin PKG çipi yerinde kalır.
    Satır ile paket kendiliğinden eşitlenmez (elle model): satıra yazılan pakete, paketteki değişiklik satıra
    geçmez; onaydan sonra satır `data-sb-pkg-kilitli`. İptal edilen ya da silinen paketin satırı üstü çizili
    (belgeye dokunulmaz); silinen satır paketi silmez, "Belgede olmayanlar"a düşer. Kopyala-yapıştır bağ
    taşımaz (yapıştırılan kopya, aslı belgede dolu duruyorsa; çekirdek `transformPasted`), kesip yapıştırınca
    bağ yeni yere gelir (`handlePaste`). Görünüm `nextday/SerbestPaket.ts`: yeşil zemin, sonda
    aşama rozeti (`adimAdi` ya da `PAKET_DURUM_ADI`) ve paketi açma (↗); tanınan bağsız PKG satırı kesik
    çizgili zeminle öneri, sonunda ✓ (`satirdanPaket`): TASLAK paket açılır (posta ve bildirim plan
    onayından sonra), başlığı üstteki başlık, gelişmesi araya muhabir satırı girmeden üstteki gelişme
    (başlık modülü gibi), yer şehirse şehir, muhabir tanınan ad. Planda aynı metinli gelişmesi olan satırda
    ✓ yok (başlıksız takip "القاهرة / kısa metin" PKG sanılıp yanlışlıkla paket açılmasın). Süsleme durum kurulduktan sonra
    (`props.decorations`, önbellekli): eklentilerin işlenme sırasına bağlı değil. Tanıma sondaki biçim kodunu
    adın parçası saymaz; şehirle başlayan satır PKG için en az bir sözcük strap ister. Hareket çipi metne
    çevrilmedi (tarih, tür ve ekip satırdan güvenle okunamıyor): kayıttan çizilir, kutusuz ve soluk
    denetimli. Test `testler/serbest-pkg.cjs`, `testler/gercek-serbest.mjs` (✓ gerçek kayda bir kez).
  - Test `testler/serbest-belge.cjs` (demo), `testler/gercek-serbest.mjs` (aynı anda yazma, emülatör).
  - Dayanıklılık denemesi `testler/serbest-dayaniklilik.mjs` (emülatör; kullanıcı: 3 planlamacı Weekly ile
    Next Day arasında geçişli, absürt şeyler dahil, uyumu ölç): üç tarayıcı farklı huylarla rastgele senaryolar
    (kes-yapıştır, geri al fırtınası, tümünü sil, ağ kesme, sayfa kapatma, etiket satırına yazma, ortak saldırı);
    aralıklarla yakınsama, kararlılık, klasikle birebir, çift bağ, çift kayıt ölçülür. `SURE_DK`, `TOHUM`.
    Elle modelden beri "klasikle birebir" ölçüsü serbestte yazılan satırlar için beklenmez (satır basmadan kayda
    geçmiyor); yakınsama, kararlılık, çift bağ ve çift kayıt geçerli. Demo kipinde kapanan sekmenin varlık kaydı
    silinmez: aynı tarayıcıda yeniden açılan belgede o hayalet sekme kimliği küçükse 20 sn lider sayılır, Weekly'den
    gelen satırların eklenmesi o sürede bekler (testler varlığı uygulamasız sayfada temizler).

## Next Day plan ekranı

- Next Day plan ekranı (`nextday/Plan.tsx`) doğrudan doldurulan
  bölümlerle (1–6) başlar. Üst kısım klasik görünümde `PlanBasi` (kullanıcı:
  "üstte gereksiz kalabalık"; üç tasarım önerisinin birleşimi). Kalıp ortak:
  `bilesenler/PlanBasi.tsx → PlanBasiKalibi` (başlık, `uc`, `adimlar`
  [`adimlariKur`, `DurumAdimlari`], `metin`, `dugmeler`, `kunye`, `araclar`);
  Weekly, Aylık ve Özel yayın da onu kullanır (aşağıda):

### Tek satır başlık

- Tek satır başlık (telefonda; masaüstünde sekmede), sağda ↶ ve ⋯.

### Altında Sıradaki kartı

- Altında "Sıradaki" kartı (`SiradakiKarti`): kısa durum çizgisi
  (`DurumCizgisi kisa`; Newsdesk sistemde değilken "devraldı" adımı yok) ve
  planın o anki tek işi. Taslakta "Toplantıya götür"; toplantıda "Kararsız n PKG · m muhabire görev · Planı onayla"
  (+ Taslağa geri al); onaylıda "Kabul edilen n paket · PKG geri bildirimi"
  (+ devral). Rutin iş yumuşak düğme (`.dugme-yumusak`, mavinin açık tonu),
  dolu mavi yalnız onayda; akış düğmeleri önce sayfanın dibindeydi.
  "Hepsini bugüne al" kalktı (kullanıcı: dünden gelenler renkli duruyor,
  yeter); `.onceki` fonu düzenleyince, satırdaki "bugün de geçerli"yle ya da
  onayla kalkar.

### Künye ve sayılı Öneri / Takip / Takvim düğmeleri

- Künye ve sayılı Öneri / Takip / Takvim düğmeleri (pencerede açılır):
  Öneri "bekleyen/toplam", kırmızı yalnız karar bekleyen varken.

### ⋯

- ⋯ (`PlanMenusu`, `IslemMenusu katman`): çıktı önizleme
  (`data-arac="cikti"`), belgede düzenle, öneri çağrısı, geçmiş plandan
  aktar, onayı geri al (`data-onay-geri`), Klasik/Yeni/Sütunlu seçimi.

### Akış adımları tek kancada

- Akış adımları tek kancada (`usePlanAkisi`): kart ve yeni görünümün durum
  sekmesi (`PlanDurumKarti`) aynı eylemi aynı soruyla çağırır.

### Toplantı görünümü

- Toplantı görünümü (kullanıcı: Weekly için yapılanlar Next Day'de de;
  `nextday/Toplanti.tsx`, `#/nextday/:id/toplanti`): toplantıdaki planın
  "Sıradaki" kartında (`data-toplanti-ac`) ve ⋯'de (taslak dışında).
  Ortada planın tam belgesi (`NextDayBelgesi toplanti`): PKG satırı
  (`paketSatiri` → `ToplantiPaketi`, `data-toplanti-kalem`, `data-karar`
  bekliyor/kabul, `paketKarari`) tıklanınca seçilir, altında durum rozeti
  ve notları; yanda seçili paketin kartı (`PaketKarari`: Kabul et / Reddet
  onay sorularak, toplantıda ve `paketDegerlendir`; "Not / ek talep"
  `Paket.kararNotu`/`ekTalep`, `eylemler.ts → paketKararNotu`, onaydan
  sonra da) ve toplantı notları (`ToplantiNotlari planId`; `toplantiNotuEkle`
  Next Day planını da tanır, kayıt temizliğinde planla gider). Klavye ↑/↓
  (j/k), 1 kabul, 4 ret, N not; kararla sonraki pakete. Üstte ilerleme
  (belgede çizilen PKG'lerden), Hepsi / Karar bekleyen, "Planı onayla"
  (`usePlanAkisi`). Reddedilen paket iptal olduğu için belgeden çıkar.
  Onaydan sonra kabul edilen paketin solunda zarf (`haftalik/Takdir.tsx →
  ZarfDugmesi`, Weekly'yle ortak; `takdirPaketleri`, `takdirBildirildi`);
  ⋯'de "Kabul edilen paketler" planın bildirim sayfasını açar. Notlar
  çıktıya girmez. Şartlı kabul Next Day'de yok. Test `testler/nd-toplanti.cjs`.
  Üstte "Sahne" ve "Kumanda": toplantı haritada (harita.md › Toplantı
  sahnesi); seçilen paket sahneye yazılır (`sahneSec`).

### Başlığa gelişme muhabir önerisinden ve takibinden de eklenir

- Başlığa gelişme muhabir önerisinden ve takibinden de eklenir: "Gelişme ekle"nin
  sağında ve gelişme formunun sağ üstünde "Öneri ve takiplerden al" (sayısıyla;
  `Formlar.tsx → OneridenAl`), `Pencere`de öneri kartları, her birinde
  "Ekle". Adaylar `oneriPlanlari.ts → gelismeOneriAdaylari`: karar bekleyen
  muhabir önerileri, önce bu planın gününe düşenler, sonra öbür
  günlerinkiler; talimat ve gündemdeki yok. "Ekle" "Plana ekle" ile aynı
  eylem (`oneriPlanaEkle`: öneri plana eklendi, başlığa bağlı, muhabir
  başlıkta, muhabire bildirim, PKG önerisi). PKG'nin adı
  `oneriPlanlari.ts → oneriPaketBasligi`: strap, yoksa muhabirin kendi
  önerisinde (uygulama, e-posta yanıtı) Header; e-posta yanıtında strap
  yok, paket hiç açılmıyordu. Planlama'nın elle girdiği strap'siz öneri
  yalnız gelişme; Live canlı yayın, takip paket değil. "Plana ekle"
  formundaki PKG işareti de aynı kuraldan. Formun içinde
  seçim kutusu denendi, beğenilmedi; form yalnız elle yazma.

### Gelişme başka başlığa ya da başlıksız متابعات'e taşınır

- Gelişme başka başlığa ya da başlıksız متابعات'e taşınır
  (`eylemler.ts → gelismeBasligaTasi`, `Bolumler.tsx →
  BaslikaTasiPenceresi`; plan ekranında gelişmenin yanında, belgede
  şeritte): hedefin sonuna; öneriden geldiyse önerinin başlığı ve bu
  plandaki PKG'si (eski başlıktaysa) de gider.

### Başlık başka başlığa katılır

- Başlık başka başlığa katılır (`eylemler.ts → planBaslikBirlestir`):
  başlığın "+" menüsünde "Başka başlığa kat" (hedef pencereden); onay
  sorulur, ↶ geri alır. Başlığı sürükleyip bırakmak katmaz, sıralar:
  bırakıldığı başlığın yerine geçer (`eylemler.ts → planBaslikYerine`). Belgede de (Yeni,
  Sütunlu, belge sayfası; kullanıcı: başlıktan tutunca içeriğiyle bütün
  bölgesi taşınsın, belli olsun, başka başlığın içine girmesin): başlık
  satırında tutamak (`NextDayBelge.tsx → BaslikTutamagi`, satır `suruklenir
  ("baslik")`), sürüklenen görüntü ve işaret bölgenin kendisi
  (`.baslik-tasiniyor`), hedefte içi değil geçeceği kenar (`.sur-araya-ust`/
  `-alt`; `planSurukle.ts`). Alt satırlar (gelişme, muhabir, canlı, PKG)
  başka başlığın içine yine taşınır. Test `testler/belge-baslik-surukle.cjs`.
  Gelişmeler, PKG önerileri ve canlılar hedefin kendi kayıtlarının
  arkasına (kendi sıralarıyla), muhabirler yoksa saat ve yerleriyle;
  bu plandaki öneriler hedef başlığa bağlanır. Pencere kartın dışında
  çizilir (kapalı `<details>` içini göstermiyor).

### Başlık kartının satırı ve açılınca içindeki kutular her…

- Başlık kartının satırı ve açılınca içindeki kutular her arayüz dilinde
  sağdan sola (`.baslik-karti > summary`, `.baslik-govde { direction: rtl }`,
  kutunun içi arayüzün yönünde): numara başlığın sağında, Gelişmeler sağda.
  Telefonda sayaçlar başlığın altında, düğmeler kenarda 2×2. Düğmeleri 36
  piksele sabitleyen kural "+" menüsünün satırlarına uymaz (`:not(.acilir *)`;
  kullanıcı: menü dar şeride sıkışıp yazılar kesiliyordu; `testler/baslik-menusu.cjs`).

### Geri al

- Geri al (↶, Ctrl/⌘+Z yazı alanı dışında; `bilesenler/GeriAl.tsx`)
  Next Day, haftalık ve belge görünümünde. Kişinin o plandaki son
  düzenlemesini geri alır (`geriAl.ts`, `eylemler.ts → planGeriAl`):
  kaydın tamamı değil, yalnız o yazışta değişen öğeler eski haline
  döner; öğe o arada başkasınca değiştiyse geri alınmaz. Yığın bellekte,
  pencereye bağlı; hareket kaydı geri alınmaz, geri alma ayrı hareket.
  Sistemin yazışı (yarının planı) yığına girmez.
  Kayıt silecek (iç içe dizide de: Weekly kalemi planın içinde) ya da paket, öneri,
  görevlendirmeye dokunacak geri alma önce sorulur (kullanıcı: Weekly'de paket ekleyip
  görevlendirdi, ↶ sormadan hepsini sildi; `geriAl.ts → adimOzeti`, `sorulmali`; soru kaç
  kaydın gideceğini ve giden bildirimlerin geri alınmadığını söyler); yalnız plan içindeki
  silmeyen düzeltme sorulmaz. Geri alınan "Yinele"yle döner (bildirimdeki düğme, ↶'nin yanında
  yalnız yinelenecek varken `data-yinele`, Ctrl/⌘+Shift+Z ve Ctrl+Y; `eylemler.ts →
  planYinele`, hareket `planYinelendi`); yeni düzenleme ileri yığını boşaltır. Posta izi
  (`takdirBildirimi`, planın `gonderildi`'si, çağrının `hatirlatmalar`'ı; `geriAl.ts → POSTA_IZI`)
  geri alınmaz (kullanıcı: geri alma görevlendirme postasının "gitti" işaretini siliyordu, posta
  geri alınmıyor): yalnız izi değiştiren yazış yığına girmez, eski haline dönen öğe izi şimdiki
  halinden alır (iç içe dizilerde de, `izleriKoru`), sonradan giden posta geri almayı
  engellemez; postası gitmiş kaydı silecek geri almanın sorusu bunu söyler (`postaGitti`, kaydın
  şimdiki halinden). Test `testler/geri-al-onay.cjs`.

### Geçmiş plandan aktar

- Geçmiş plandan aktar (yalnız simge; `nextday/IceAktar.tsx`,
  `planAktar.ts`, `eylemler.ts → planIceAktar`): kurumun eski
  الأجندة الإخبارية belgesi (.docx) ya da Plannersflow'un Word/HTML
  çıktısı satırlarına ayrılıp bölüm adlarıyla eşlenir. Ekip, canlı,
  başlık (havuzda aynı adla varsa o), gelişme, muhabir ve takip gelir;
  hareket ve paket gelmez. Kişi Arapça adla eşleşir, bulunamayan
  önizlemede yazılır. Gelenler şablondan gelen gibi `onceki` işaretli;
  eski ikili .doc okunmaz, .docx istenir. Haber başlığı satırı belgede
  biçimle ayrılır: .docx'te altı çizili paragraf, HTML'de h3, düz
  metinde "## " (`BASLIK_ISARETI`); işaretli satır varsa yalnız onlar
  başlık, yoksa eğik çizgisiz satır başlık.

### Geçmiş planları toplu yükleme

- Geçmiş planları toplu yükleme (tek seferlik, gerçek kip; Next Day
  planları sayfasında simge; `eylemler.ts → gecmisPlanlariYukle`):
  dosya `{tur: "plannersflow-gecmis-planlar", gunler: [{tarih,
  satirlar}]}`, satırlar belgenin kendisi ve aynı okuyucudan geçer.
  Ekipte adı geçip kayıtta olmayan hesapsız kişi olarak açılır
  (`kontrolBekliyor`; birimi ve görevi ekip görevinden, `ekipKisisi`),
  yönetici tam adını Kullanıcılar'da düzeltir. Günün planı yoksa açılır
  (geçmiş gün devredilmiş), varsa içine eklenir; ikinci yüklemede kişi,
  başlık, gelişme ve canlı çoğalmaz. Muhabir yalnız kayıttakiyle eşleşir:
  önce muhabir listesi (Excel), sonra planlar. Gerçek adlar depoya ve
  demoya girmez; dosya gerçek sitede yüklenir.

### Muhabir henüz belli değilse TBC

- Muhabirin belli olmadığı muhabir listesinden seçilir: "TBC (muhabir belli değil)" (`Formlar.tsx → MuhabirSecici tbc`,
  `TBC_SECIMI`): Next Day'de başlığın muhabirleri (`PlanBasligi.muhabirTbc`, `planMuhabirTbc`) ve PKG formu
  (`Paket.muhabirTbc`), Weekly'de kalem formu ve dosyanın muhabirleri. Çıktıda adın yerinde ince "TBC"; muhabir
  atanınca kalkar. Sahte kişi değil işaret: paketin muhabiri akışta görev ve bildirim alıyor. Weekly'den Next Day'e
  geçen kalemde başlığa ve pakete taşınır.

### Paketin yapılması belli değilse TBC

- TBC kutusu (`TbcKutusu`, paket başlığının altında) paketin yapılıp yapılmayacağının belli olmadığını söyler, muhabir
  belli olabilir (kullanıcı 25 Aralık 2026: ikisi ayrı şey). Kayıt `Paket.yapimTbc`, Weekly'de `HaftalikKalem.yapimTbc`;
  doğan pakete taşınır, sonra ikisi birlikte değişir (`kalemTbcEsitle`).
- Her çıktıda "YER / başlık / ad **TBC**" (`etiketler.ts → muhabirParcasi`, `MuhabirParcasi`, düz satırda `TbcliSatir`,
  serbest belgede `tbcKalin`; satırdan okuma `paketYazisi`). Muhabir de belli değilse tek kalın TBC. Rozeti "TBC".
- Görev yok: plan onayı ve toplu kabul onu kabul saymaz, "PKG PROPOSAL"da durur; Weekly'de kabul edilse de paketi
  değerlendirmede doğar, posta listelerine girmez, üretime ve Newsdesk'e düşmez. Kararı verilmemiş TBC kalem haftayı
  bekletmez, Next Day'e gider.
- "Kesinleşti" (paket sayfası, plan satırı, toplantı, Weekly satırı) ya da formda kutuyu kaldırmak: planı onaylı ya da
  Weekly'de kabullüyse o an kabul, görev muhabire ve görev postası dolu açılır (`tbcKesinlestir`, `tbcKalkti`); plan
  onaylanmamışsa kutu kalkınca planın onayını bekler.
- Kabul edilmiş, üretime girmemiş paket yeniden TBC olabilir (İşlemler › "TBC olarak işaretle", metin formu;
  `paketTbcYaz`, `yetki.ts → paketTbcDegisebilir`): görev geri çekilir, muhabire bildirilir (`paketTbcOldu`).
- Planının günü geçen TBC paket açılış işinde yapılmadı olarak kapanır (`gecenTbcPaketleriKapat`; neden "haber",
  bildirimsiz, muhabirin sayılarına girmez). Plansız stok ve masa işi bekler. Özel yayının paketlerinde bu işaret yok.
- Test `testler/paket-tbc.cjs`.

### In-house paket

- In-house paket (kullanıcı: Planlama görevlendirmiyor, talep geçiyor; Output kendisi organize edip
  yapıyor, Planlama yalnız plana ekliyor; her planda): muhabir seçicinin sonunda "In-house (Output)"
  (`Formlar.tsx → MuhabirSecici inhouse`, değer `INHOUSE_SECIMI`, `data-inhouse-secenek`): Next Day PKG
  formu, özel yayın içerik formu, Weekly kalem formu (yalnız PKG'li kalemde). Seçilince şehir kutusu ve
  muhabir TBC'si kalkar, "Hazırlayan (isteğe bağlı)" ad kutusu (`data-inhouse-adi`). Kayıtta `Paket.inhouse`
  (Weekly'de `HaftalikKalem.inhouse`, Next Day'e geçen pakete taşınır), ad `muhabirAdi`; muhabir yok:
  görev, bildirim, görev postası gitmez, muhabir ataması (`paketMuhabirAtayabilir`) yok, performans ve
  muhasebeye girmez (muhabirId'ye bakıyorlar). Çıktıda (Next Day, Weekly, özel yayın, Word, posta,
  serbest belge) yer "INHOUSE" (`etiketler.ts → paketYeri`, Weekly `haftalik.ts → kalemPaketParcalari`),
  muhabir yerinde ad, ad yoksa satır "INHOUSE / başlık" (`paketMuhabirYeri`; "atanmadı"/TBC yazmaz).
  TBC sayılmaz (`paketTbcMi`; Newsdesk, haftalık `pkgNotu`, `planlamaciEksikleri`). Listelerde
  `InhouseEtiketi` rozeti. Hazır/beklenen bugünkü gibi: plana PKG olarak giren beklenen, "Yapıldı"yla hazır.
  Test `testler/inhouse.cjs`.

### Başlıkta LIVE kutusu

- Başlıkta "LIVE" kutusu (`LiveKutusu`, muhabirlerin altında, muhabir olsa
  da; `PlanBasligi.live`, `eylemler.ts → planBaslikLive`): o haberden canlı
  yayın alınabilir. Belgede ve çıktıda muhabirlerin altında "LIVE" satırı.
  Saatli canlı yayın (`CanliYayin`, "مباشر" bölümü) ayrı; işaret ertesi güne
  taşınmaz.

### Canlı yayın satırı

- Canlı yayın satırı ("مباشر" ve başlığın altındaki LIVE) "YER / etkinlik /
  saat" (kullanıcı; saat kalın, "16G" biçiminde `vardiyaYaz`, yoksa "TBC";
  önce "ŞEHİR / saat / konu / ayrıntı / muhabir"dı). Klasik plan ekranında da.

### Başlığa bağlı canlı yayın

- Başlığa bağlı canlı yayın (`CanliYayin.planBaslikId`) belgede ve çıktıda
  üstteki "مباشر" bölümünde ve başlığın altında "LIVE" alt başlığıyla, iki
  yerde de.

### Kutular ve aralarındaki bağ

- Başlığın kutuları ayrı ayrı doldurulur, sonra sürükleyip birleştirilir (kullanıcı: "modüler"; `src/planBag.ts` kural,
  `nextday/Kutular.tsx` ekran, Weekly dosyasıyla ortak: `planBagi`, `haftaBagi`):
  - Gelişme formu yalnız gelişme: yer, metin, tarih, saat, ULAY+SOT, in-house, not. Muhabir, Teams, Schedule ve
    "Öneren muhabir" formda yok (öneren öneriden gelir, kayıtta kalır); form kaydı bu alanlara dokunmaz.
  - Muhabir kutusu: muhabirler ve Teams (`TeamsKutusu`). Canlı kutusu: canlılar ve Schedule (`ProgramKutusu`).
    Bağsız ekip ve Schedule `PlanBasligi.teams`/`program` (Weekly'de `HaftaDosyasi`).
  - Bağ gelişmenin eski alanlarında (`muhabirler`, `teams`, `program`), canlıda `CanliYayin.gelismeId`
    (`HaftaCanli.gelismeKalemId`): eski kayıt çevrilmeden bağlı görünür. Muhabir kutusunda kalır, birden çok gelişmeye
    bağlanır; ekip üyesi ve Schedule tek yerde. Kutudaki satır bağlandığı gelişmeyi gösterir (`.bag-etiketi`).
  - Gelişmenin üstüne (`data-bag-gelisme`) bırakınca bağlanır, gelişmenin altındaki satır (`.bag-satiri`) dışarı
    bırakılınca bağı kalkar; kayıt silinmez (`planBagTasi`, `haftaBagTasi`). Düğmesi: kutudaki satırda "Gelişmeye bağla"
    (`BaglaDugmesi`), gelişmenin satırında tek pencere (`GelismeBagDugmesi`; belge, Modern ve başlıksız gelişmede de).
  - Çıktıda bağlı muhabir ve canlı yalnız gelişmenin altında, başlıkta tekrar etmez (`bagsizMuhabirler`,
    `canliGelismesi`); sıra: Schedule, muhabir (saatiyle), TEAMS, LIVE, not, PKG. Bağsızlar başlığın altında. Genel
    "مباشر" bütün canlıları yazmaya devam eder.
  - Kutuda muhabirin yeri ya da saati değişince bağlı gelişmelere de yazılır; kutudan çıkarılan gelişmelerden de çıkar.
    Gelişme başka başlığa (Weekly'de güne, dosyaya) gidince bağlı canlısı ve muhabiri de gider; silinince bağlıları
    kutuya döner. Yarının planı, başlık birleştirme ve Weekly'den aktarım bağları taşır.
  Test `testler/kutu-bagi.cjs`.

### Gelişmeye özel muhabir

- Gelişmeye özel muhabir (`Gelisme.muhabirler`, muhabir kutusundan bağlanır, her muhabire o günkü yer): başlığın içindeki ayrı
  konuyu takip eden muhabir plan ekranında, belgede ve çıktıda o paragrafın
  hemen altında, kurumun biçimiyle: unvan satırı "المراسل" (kişide `kadin`
  işaretliyse "المراسلة", birden çoksa çoğul; `etiketler.ts →
  muhabirUnvani`), altında "YER / ad". `kadin` kişi Düzenle penceresinde
  (`kisiPozisyonu`); Excel'in cinsiyet sütunu yine okunmuyor. İlk sürümde
  kayıt düz kimlikti, okuma `veri.ts → gelismeMuhabirleri`'nden. Başlığın
  genel muhabirleri (`PlanBasligi.muhabirler`) ayrı kalır.

### Gelişmeye isteğe bağlı Teams

- Gelişmeye isteğe bağlı "Teams" (`Gelisme.teams`, `TeamUyesi`, muhabir kutusundan):
  görev elle yazılır (kullanıcı: kamera, montaj…; öneri listesi kayıtlarda
  kullanılanlar ve yaygın olanlar, çıktıda aynı yazılsın diye), kişi kayıtlı
  personelden seçilir (dış muhabir değil), kayıtta yoksa ad elle yazılır
  (`{ ad }`). Plan ekranında, belgede ve çıktıda muhabirlerin altında kalın
  "TEAMS", altında her satır "görev: ad" (`Bolumler.tsx → gelismeTeamAdlari`,
  `GelismeTeamSatirlari`).
- Gelişme formunda kaynak türü ve adı yok (kullanıcı: kullanılmıyor, hiçbir
  istisnası olmadan); eski kayıttaki kaynak veride kalır, plan ekranında
  rozeti de yok. Önerinin kaynağı (kimden geldiği) ayrı, o kalır.

### Başlığın altındaki paketler iki alt başlıkta

- Başlığın altındaki paketler iki alt başlıkta (`etiketler.ts →
  pkgGruplari`; belge ve çıktı): kabul edilenler "PKG", karar bekleyenler
  (taslak, değerlendirmede) "PKG PROPOSAL"; boş grup yazılmaz. Beklenen
  paketler (التقارير المتوقعة) yalnız kabul edilenler (`pkgOnerisiMi` değil;
  kullanıcı): öneri yalnız başlığının ya da gelişmesinin altında.
  Beklenenlerin sırası aşağıdaki başlıklarınki (kullanıcı; `NextDayBelge.tsx →
  beklenenSirasi`): başlık sırası, başlığın içinde gelişme altındakiler
  gelişme sırasıyla, sonra başlığın PKG'leri; başlıksız sonda. Saklanmaz,
  başlık ya da PKG yer değiştirince kendiliğinden. Test `testler/beklenen-sira.cjs`.
  Planlamacı sırayı belgede elle değiştirir (kullanıcı: varsayılan başlık
  sırası kalsın ama sürükle-bırakla değişsin): satır `suruklenir("beklenen")`,
  oklar da; planın elle sırası `NextDayPlan.beklenenSira` (`eylemler.ts →
  beklenenSiraKaydet`, kural `beklenenSira.ts → beklenenDuzeni`: sonradan
  eklenen paket varsayılandaki yerine, kendinden önceki paketin arkasına;
  plandan çıkan düşer). Elle sıra varken bölüm başlığında "Başlık sırasına
  dön" (`data-beklenen-varsayilan`). Beklenendeki satır aşağıdaki PKG'yle
  aynı kayıt, belgede yerinde düzenlenir (taslakta `paketKaydet`, onaylıda
  `paketMetniDuzenle`; şeritte düzenle penceresi), aşağısı da düzelir. Test
  `testler/beklenen-elle.cjs`.
  Canlı yayınlar (مباشر ve başlıkların LIVE satırları) arasında öncelik
  (kullanıcı: mübaşirler sürüklenerek sıralansın): varsayılan gün ve saat,
  planın elle sırası `NextDayPlan.canliSira` (`eylemler.ts → canliSiraTasi`,
  kural `beklenenSira.ts → planCanliSirasi`, beklenenDuzeni gibi: sonradan
  eklenen saatteki yerine). Aynı listedeki canlının üstüne bırakılınca
  yerine geçer (`planSurukle.ts`, kaynak satırın listesi); مباشر başlığa
  bağlı canlıları da gösterdiğinden aralarında sıralamak bağı değiştirmez,
  bağ yalnız bölümün boş yerine ya da başlığa bırakınca. Belgede oklar da;
  klasik ekran, belge ve serbest belge aynı sırayı okur. Test
  `testler/canli-sira.cjs`.

### Gelişmeye bağlı PKG

- Gelişmenin altına eklenen yeni PKG'nin muhabiri formda gelişmenin muhabiriyle, yoksa başlığın tek muhabiriyle
  dolu gelir (`Formlar.tsx → PaketFormu ilkMuhabir`; kullanıcı: gelişmenin içinde görevlendirilen paket muhabire
  düşmüyordu, form boş açılıyor, seçilmezse paket TBC kalıyordu). Weekly'de karşılığı `kalemPaketMuhabiri`.
- Onaylı ya da devredilmiş plana sonradan eklenen paket (elle, öneriden plana ekle, öneriye paket ekle) beklemez
  (`eylemler.ts → plandakiKarar`; kullanıcı: plan onayının toplu kararı geçmişti, paket "taslak"ta kalıp muhabire
  gitmiyordu): onaylı planda onaylı açılır ve muhabire görev bildirimi; devredilmiş planda üretime de alınır. Şartlı
  paket ve Weekly'nin "Next Day'de karar"ı bekler. Test `testler/nd-onayli-paket.cjs`.
- Gelişmeye bağlı PKG (kullanıcı: başlık bazen genel, altında daha özel
  konular var; PKG başlığın en altında değil o gelişmenin altında görünsün;
  `Paket.gelismeId`): gelişmenin satırında "Bu gelişmeye PKG ekle" (plan
  ekranı ve belgede şerit), paket formunda "Planda yeri" (başlığın PKG
  bölümü ya da başlığın gelişmelerinden biri, `data-paket-gelisme`). Plan
  ekranında gelişmenin hemen altında (`GelismeListesi gelismeAlti`,
  `BaslikKarti → paketSatiri`, `.gelisme-alti`), belgede ve çıktıda
  paragrafın (schedule, muhabir, teams) ardından "PKG"/"PKG PROPOSAL" alt
  başlığıyla (`NextDayBelge.tsx → gelismeSatiri`, ortak `paketSatiri`);
  başlığın PKG bölümünde yalnız öbürleri. Gelişme silinince paket başlığın
  PKG'sine iner (`gelismeSil`), başka başlığa taşınınca onunla gider
  (`gelismeBasligaTasi`); sıralama aynı yerdeki paketler arasında
  (`paketTasi`). Beklenen paketler (التقارير المتوقعة) listesinde kabul
  edilmiş her PKG yine var. Test `testler/gelisme-pkg.cjs`.
  Yeri sürükle-bırakla da değişir (kullanıcı: geri almak da kolay olsun;
  `nextday/paketSurukle.ts`, eylem `eylemler.ts → paketYerineTasi`, plan
  içeriğini düzenleyen): PKG satırı (`data-pkg-surukle`) gelişmenin üstüne
  bırakılınca onun altına, başlığın başka yerine (klasikte PKG bölümü
  `data-pkg-bolum`, belgede başlık satırı) bırakılınca başlığın PKG'sine;
  başka başlığa da (o başlığın PKG'si), başka PKG'nin üstüne bırakılınca onun
  yerine (sıralama); durum ve onay değişmez. Belgede gelişme ve altı
  `.pkg-hedef` (yalnız düzenlerken; çıktı ve Word'de sarmal yok), bırakılacak
  yer kesik çizgiyle (`.pkg-birakilir`). Telefonda sürükleme yok, formdaki
  "Planda yeri" kalır. Test `testler/pkg-surukle.cjs`.
  Planın öbür satırları da sürüklenir (kullanıcı: plan hazırlarken her işlem
  sürükle-bırakla; `nextday/planSurukle.ts`): gelişme başka gelişmenin yerine
  (sıralama), başka başlığa ya da متابعات'e (`eylemler.ts → gelismeSurukle`,
  taşımada "Başka başlığa taşı"nın kuralı, PKG'si de gider); başlığın muhabiri
  yeri ve notuyla başka başlığa ya da başka muhabirin yerine
  (`planMuhabirSurukle`, plan içeriğini düzenleyen); canlı yayın başlığa,
  başlıktan "مباشر"a (`canliBasligaBagla`). Satır yalnız işaret taşır
  (`suruklenir`: `data-sur`, `data-sur-id`, `data-sur-pb`), hedefi planın kabındaki
  tek dinleyici çözer (`planSurukleKabi`; klasikte `.plan-surukle`, belgede
  `<article>`): başlık `[data-plan-baslik]`/`[data-nd-baslik]`, متابعات
  `[data-sur-takip]`, مباشر `[data-sur-canli]`; hedef `.sur-hedef`. Yazı
  alanında başlayan sürükleme (muhabirin yeri, yerinde yazılan metin) metin
  seçimidir, satırı taşımaz. Taşınan kaydın "önceki gün" izi kalkar. Test
  `testler/plan-surukle.cjs`.

### Gelişme ve PKG formunda gün varsayılan olarak planın günü

- Gelişme ve PKG formunda gün varsayılan olarak planın günü (kullanıcı:
  Next Day ertesi günün planı, eklenen bugünün tarihini taşıyordu): gelişmede
  `TarihGirdisi` ve ayrı, isteğe bağlı saat (`Gelisme.saat`, "SS:DD"); boş
  tarihle kaydedilen (hızlı ekleme, "Son gelişmeler") planın gününü alır
  (`eylemler.ts → gelismeKaydet`). Saat girildiyse plan ekranında, belgede ve
  çıktıda metnin sonunda kalın "12G" (`vardiyaYaz`, `data-gelisme-saat-eki`),
  girilmediyse hiçbir şey; kayıt satırında yalnız gün. PKG'de teslim günü
  planın günüyle açılır, saati boş; saatsiz teslim yazılmaz. Test
  `testler/gelisme-saat.cjs`.

### Gelişmeye isteğe bağlı Schedule

- Gelişmeye isteğe bağlı "Schedule" (`Gelisme.program`, saat + olay
  satırları; canlı kutusundan ya da gelişmenin "Bağla" penceresinden): ziyaret, zirve
  gibi olayın saat saat programı. Plan ekranında, belgede ve çıktıda
  paragrafın hemen altında kalın "SCHEDULE" satırı, sonra "SAAT / olay" (saat kalın), saat
  sırasıyla (`veri.ts → gelismeProgrami`, `Bolumler.tsx → GelismeProgrami`).

### Haber türü PKG değilse Next Day'de haberin satırının…

- Haber türü PKG değilse Next Day'de haberin satırının sonunda kodu
  (`etiketler.ts → bicimEki`, `BICIM_KODU`: "… / ad VideoWall"): paket
  satırında paketin türü; paketsiz plana giren önerinin gelişmesinde
  önerinin türü (`gelismeBicimEki`; paketi varsa yalnız pakette). PKG
  yazılmaz, bölümün adı zaten o.

### Masanın işi plan metninde etiketli

- Masanın işi plan metninde etiketli (kullanıcı: plana eklenen öneri ekonomi için
  yapılıyorsa ekonomi etiketiyle plan metnine girsin, öbür birimler için de; sonra:
  paketin yer, başlık, muhabir satırı bittikten sonra tire ve kalın): PKG satırının
  ("YER / Strap / muhabir") arkasında " - " ve kalın birimin Arapça adı (الاقتصاد، البرامج، الرياضة; `masaEtiketi.ts`, `nextday/MasaEki.tsx`,
  `data-plan-masa`; klasik plan ekranı, belge, çıktı, beklenen paketler, متابعات, Word ve
  kopya). Kural tek (Weekly de onu kullanır, orada alt başlık): kolu masanınsa kolun
  sahibi, masanın önerisiyse (`Oneri.masa`) o masa, öneri bir masaya sorulup "Uygundur"
  dendiyse o masa. Aynı öneriden (ya da Weekly kaleminden) gelen PKG aynı başlıkta
  etiketi taşıyorsa gelişmede tekrar edilmez; paketsiz gelişmede metnin sonunda
  (`gelismeMasaEtiketi`). Saklanmaz. Test `testler/plan-masa-etiketi.cjs`.

### Nafize

- Nafize (kullanıcı: "Nafize ekle" başlığın canlı yayın kutusunda, "Canlı yayın ekle"nin
  yanında; üstteki "مباشر" bölümünde değil, onunla ilgisi yok; belgede başlığın ekleme
  çubuğunda): `NextDayPlan.nafizeler` (`PlanNafize`: başlık, başlangıç ve bitiş GMT "SS:DD"
  [`saat`, `bitis`], mekan, sunucular [birden çok; kayıtlı kişi ya da elle ad], konuklar [birden
  çok, ad ve sıfat ayrı, `NafizeKonugu`]; kullanıcı), planın kendi kaydında; ertesi güne
  taşınmaz. Sunucu seçiminde sunucular ve muhabirler (kullanıcı: sunucu yerinde muhabir de
  olur), adlar kayıttaki tam Arapça yazımla, ekip satırının kısa adıyla değil. Başlıktan
  açılınca başlık sorulmaz; birkaç saat satır satır girilir (yeni satır
  öncekinin sunucusu ve mekanıyla; her satır ayrı nafize; `eylemler.ts →
  planNafizeleriEkle`, `planNafizeKaydet`, `planNafizeSil`, plan içeriğini düzenleyen).
  Plan ekranında, belgede ve çıktıda başlığın gelişmelerinin altında "نافذة" (birden çoksa
  "نوافذ") alt başlığı, saat sırasıyla her biri iki satır: "**08:00G** - mekan", altında
  "**المذيع:** ad / **الضيف:** ad" idi; şimdi her bilgi kalın etiketiyle kendi satırında (kullanıcı:
  belge görünümünde başlıklar kalın, bilgiler alt alta; `Nafize.tsx → nafizeSatirlari`,
  `NafizeBilgileri`): **التوقيت:** 08:00G - 09:00G, **المكان:**, **المذيع/المذيعون:** (virgülle),
  **الضيف:** "ad - sıfat" ya da **الضيوف:** ve her konuk kendi satırında. Plan ekranı, belge, çıktı,
  Weekly'nin günü (üstte **الملف:**) ve özel yayının nafizesi aynı satırlar. Formda sunucu ve konuk
  listeleri ortak (`SunucuAlanlari`, `KonukAlanlari`, `SaatAraligi`; "+ Sunucu ekle", "+ Konuk ekle").
  İlk sürümün tek `sunucu`'su ve düz ad konukları okurken çevrilir (`veri.ts → nafizeSunuculari`,
  `nafizeKonuklari`); yazışta `sunucular` ve nesne konuk. Asistanın aracında konuk "ad - sıfat".
  Başlık çıkınca nafizesi gider, başka başlığa katılınca onunla. `nextday/Nafize.tsx`; test
  `testler/nafize.cjs`.

### Pakete eklenen notlar

- Pakete eklenen notlar (`Paket.notlar`: paket formundaki "Not" alanı,
  kimliği `eylemler.ts → formNotuKimligi`, düzenlemede o not değişir;
  not, yönetici notu, durak notu)
  planda paket satırının sonunda parantez içinde (`etiketler.ts →
  paketNotEki`; PKG, başlıksız ve hazır paket; plan ekranı, belge, çıktı).
  Not silinir (kullanıcı: onaylı paketin planda basılan notu hiçbir yerden silinemiyordu): kalemle açılan formlarda
  ve paket sayfasının görevlendirme kartında notun yanında × (`bilesenler/PaketNotlari.tsx`, `eylemler.ts →
  paketNotuSil`): yazan ya da planı düzenleyen, her aşamada. Test `testler/paket-notu-sil.cjs`.

### Önerinin فكرة المعالجة ve المعالجة البصرية metni

- Önerinin فكرة المعالجة ve المعالجة البصرية metni (kullanıcı: plana yalnız
  gelişme giriyordu): "Plana ekle" formunda paket açılıyorsa iki işaretsiz
  kutu (`data-pe-isleme`, `data-pe-gorsel`), işaretlenen pakete kopyalanır
  (`Paket.planIsleme`, `planGorsel`; `oneriPlanaEkle(…, { isleme, gorsel })`).
  Plan ekranında, belgede ve çıktıda PKG satırının (ve kodunun) altında
  içeriden, italik, alt alta (`nextday/PaketPlanNotlari.tsx`, `.cikti-pkg-not`,
  Word ve e-posta kopyasında da); plan içeriğini düzenleyen satırın ×'iyle
  kaldırır (`eylemler.ts → paketPlanNotuSil`), öneri değişmez. Test
  `testler/pkg-isleme.cjs`.

### Başlıktaki muhabire planlamacının notu

- Başlıktaki muhabire planlamacının notu (`PlanMuhabiri.not`; plan ekranında
  çipteki not simgesi, doluysa ipucunda notun kendisi; belgede muhabir
  penceresinde): neyi takip edeceği, işiyle ilgili. Çıktıya girmez. Plan
  onaylanınca başlıktaki ve başlığın gelişmelerindeki her muhabire
  `planaMuhabirEklendi` hareketi (`eylemler.ts → planMuhabirBildirimleri`;
  `veri.kime`, başlığın adı ve not içinde: kısıtlı muhabir planı okuyamıyor);
  zilde ve muhabirin Takiplerim'inde "Planda eklendiklerin"
  (`Takipler.tsx → PlandaEklendiklerim`; başlık başına son kayıt, en yenisi
  üstte, eklenişinden 7 gün sonra listeden düşer). Planı göremeyene (muhabir) başlık ve
  plan bağlantı değil (kullanıcı: "başlığa eklendi"deki başlığa basınca "erişimin yok"
  açılıyordu): öneri penceresinin "Plana eklendi" satırı ve plan etiketi düz yazı
  (`sayfaGorebilir`), bildirim Takiplerim'e, öbür plan bildirimleri ana sayfaya
  (`Hareket.tsx → useHareketKonusu`). Onay geri alınıp yeniden verilince aynı başlık aynı
  notla ikinci kez gitmez; not değiştiyse yenisi gider. Onaylı planda yazılan, değişen ya da
  kaldırılan not kaydedildiği an gider (kullanıcı, 29.12.2026; `planMuhabirGuncelle`,
  `veri.notDurumu`); pencerede notun durumu yazar (gönderildi, onaylanınca gidecek, hesabı yok).
- Gelişmeye bağlı muhabire yalnız o gelişmenin metni gider (kullanıcı: eklendiği gelişmenin metni gönderilsin, yalnız
  o): "YER / metin" hareketin içinde (`veri.metin`, `veri.gelisme` gidenlerin kimliği), zilde ve Takiplerim'de başlığın
  adı yerine. Bağsız eklenen muhabire eskisi gibi başlığın adı. Not yine yanında. Onaylı planda gelişmeye sonradan
  bağlanana o an gider (`baglananaMetin`); aynı gelişme ikinci kez gitmez, metin sonradan düzeltilince yenisi gitmez.
  Test `testler/gelisme-metni.cjs`.

### Muhabirin plandaki yeri her yerde değişir

- Muhabirin plandaki yeri her yerde değişir: başlık muhabirinin çipinde yazı
  alanı (plan ekranı, çıkınca kaydedilir; belgede muhabir penceresinde),
  gelişme muhabirinde formda; boşsa muhabirin şehri.
- Her yerde ve her hâlükârda (kullanıcı): haftalıkta paketten gelen muhabirde ve Next Day'e geçmiş, öbür alanları
  kilitli dosyada da (`eylemler.ts → haftaMuhabirSehri`; aynı yeri gösteren paketin yeri ve geçtiği planın başlığı da
  yazılır), her iki belgede satırın üstünde (`YerindeMetin`). Paketin "YER /"i iptal ve in-house dışında her aşamada:
  belgede satırda, plan ekranında ve paket sayfasında 📍 düğmesi (`bilesenler/PaketYeri.tsx`, `paketYeriYaz`). Boş
  bırakılınca kendi şehrine döner. Test `testler/haftalik-masa.cjs`.

### Ekip staffing postasından

- Ekip staffing postasından (kullanıcı: kurumun her gün gelen "TRT Arabi News
  Staffing <gün> <17th Nov 2026>" postası; `staffing.ts`, ekran
  `nextday/Staffing.tsx`): posta Posta'ya düşünce konudaki tarihin Next Day
  planında, ekibin üstünde "Staffing postası · n kişi" şeridi
  (`data-staffing-seridi`; plan içeriğini düzenleyen, klasik ve yeni
  görünüm). Gövde HTML tablosundan düz metne inmiş: PRESENTER (saat, ad;
  program satırı ve "SB" girmez), NEWSROOM (grup başlığı ardından tek "1",
  ünvan, saat, ad), NEWSGATHERING ve VISUAL TEAM (büyük harfli grup, ünvan,
  ad, durum "0900+", "OFF"…). Postada bütün personel yok; yalnız eşlemesi
  olan gruplar ekibe (`staffingGorevi`): PRESENTER → مذيعون, EP TEAM → منتج
  تنفيذي, PE … TEAM (siyasi programlar hariç) → منتج نشرات, Interpreter →
  مترجم, INTERVIEW TEAM → منتج مقابلات, NEWSDESK → قسم
  المراسلين (kullanıcı: önce PLANNING'den alınıyordu, yanlıştı). محرر (SCRIPT EDITORS) rotadan ve
  postadan alınmaz, boş kalır (kullanıcı: o satıra yazılanlar yanlıştı; doğrusu sonra verilecek); izinli/rapor/telafi ve saatsiz girmez. Saat İstanbul,
  vardiya GMT (−3). Ad Latin yazımla kayıttaki kişiye (`staffingKisisi`: en az
  iki parça, en iyisi tek; yoksa "Kayıtta yok", elle seçilir). Kişinin Latin
  adı, e-postalarının yerel kısmı ve Arapça adının ünsüz iskeleti (`iskelet`:
  ünlüler, و ve ي düşer, aynı sesin harfleri birleşir; "عبد الرحمن" bileşik
  okunuşlarıyla) karşılaştırılır (kullanıcı: plana ekli kişiler eşleşmiyordu,
  kayıtta çoğunun yalnız Arapça adı var); eşit adaylardan yalnız biri planın
  ekibindeyse o. Önizlemede elle seçilen ya da değiştirilen kişi öğrenilir
  (kullanıcı: bilinmeyeni bir kez seçeyim, sonra hep o gelsin; `Durum.
  staffingEslesmeleri`, anahtar `staffingAdAnahtari`, gerçek kipte genel ayar
  belgesinde, bütün planlamacılara ortak; `ekipPostadanYaz(…, ogren)`): o ad
  bir daha gelince tahmin yerine o kişi (`data-ogrenildi`); sistemin kendi
  bulduğu öğrenilmez. Satırın kişi seçiminde yalnız görevin Plan ekibi kuralına
  uyanlar (`ekipAdayi`; kullanıcı: sunucu satırında bütün personel değil
  sunucular), seçili olan uymasa da kalır; eşit adaylardan yalnız biri kurala
  uyuyorsa o. Kendiliğinden
  yazılmaz: önizlemede işaretlenenler "Ekibe yaz"la (`eylemler.ts →
  ekipPostadanYaz`): postadaki görevlerin ekibi postadakiyle değişir, öbür
  görevler kalır; "Yoksay" yalnız işaretler (`NextDayPlan.staffingPosta`,
  düzeltilmiş posta gelince şerit yeniden). Gerçek adlar depoya girmez;
  posta grup adresine değil kurumun dağıtım listesine gidiyor: kapı konusunda "News Staffing" geçen postayı grup süzgecinden geçirir (`worker/src/ews.ts → STAFFING_KONUSU`, `grubaUygun`). Kapı kutunun en yeni 25 postasını okuyor; staffing postası üstüne daha çok posta gelince okunmuyordu (kullanıcı: grup CC'de olsa da Posta'ya düşmedi): son 36 saatte gelen, konusunda "News Staffing" geçen postalar (en çok altı) ayrıca aranır (FindItem sıralamıyor; tarihsiz aramada kutuda biriken eski staffing postaları günün postasını örtüyordu) (`staffingAramaIstegi`, sunucu reddederse yok sayılır) ve her biri tek başına, önce okunur (gövdesi büyük tablo). Okunamayan GetItem grubu bırakılmaz: postalar tek tek denenir, sonraki gruplara geçilir; arka arkaya iki bağlantı kopmasında durur, alınanlar uyarıyla döner. GetItem'in posta başına hatası (`ResponseClass="Error"`, yanıt yine 200) da uyarıya yazılır (`getItemHatalari`; önce posta sessizce düşüyordu), staffing aramasının hatası da; metne çevrilemeyen staffing postası HTML olarak istenip kapıda satır satır metne çevrilir (`htmlMetin`). Arama yalnız gelen kutusunda, tek deneme: gereksiz (junk) klasörünü de kapsayan arama kurumun sunucusunda çekişi bütünüyle düşürdü (kullanıcı: posta çekilemiyor). Her "Postaları çek" bildiriminde tanı satırı (kullanıcı: düzeltmelere rağmen posta gelmiyordu, nedeni görünmüyordu; kapıda `StaffingDurumu`, istemcide `posta-kapi.ts → StaffingTanisi`, `dil.ts → bStaffingTani`): kutuda kaç staffing postası bulundu, kaçı okundu, kaçı kayda yeni girdi, arama hatası. Staffing postası herkese gittiği ve Message-ID'si bir kez işlendiği için önce çekenin grubuna yazılıyordu; Posta listesi, menü sayısı ve ana sayfa onu her grupta gösterir (`postaOkuma.ts → gorunenPostalar`). Postalar yalnız Posta'yı açan tarayıcıda yüklendiği için Next Day'i düzenleyen planı açınca postalar yüklenir, posta kimliği olan kişide kutu sessizce çekilir, tarayıcıda 15 dakikada bir (`Staffing.tsx → useStaffingPostasi` → `bilesenler/sessizPosta.ts`, `trt-planlama-nd-posta-cek`; kullanıcı: Posta'ya girmeyen planlamacı şeridi hiç görmüyordu); demoda kurgusal posta (`staffing.ts → staffingOrnegi`; yarının planına, önceden kurulmuş demo kaydına sistemin açılış işi ekler: `eylemler.ts → demoStaffingPostasi`, kullanıcı demoda şeridi göremedi). Gerçek kipte posta
  yalnız Posta'yı kullanan tarayıcıda yüklü. Rota tablosu (kullanıcı: staffing'i haber merkezinin Google tablosundan, "Newsroom Rota", günde bir okuyarak çeksin): tablo herkese açılmaz, Google Cloud'daki yalnız okuma yetkili hizmet hesabıyla "Görüntüleyici" olarak paylaşılır; tam yönetici Ayarlar › "Rota tablosu"nda (`ekranlar/RotaAyari.tsx`) tablonun adresini ve hesabın JSON anahtarını bir kez girer (kapının KV'sinde `rota-ayar`, özel anahtar `POSTA_ANAHTARI`yla şifreli, ekrana yalnız hesabın adresi; "Yarını dene"). Kapı (`worker/src/rota.ts`, `POST /rota`, kısıtlı kişi hariç) hizmet hesabının JWT'siyle (RS256, WebCrypto, kapsam yalnız okuma) erişim alır, sekmeyi adından seçer (`sekmeAraligi`: "2026: NOV16-DEC13", yıl dönen "2026: DEC14-2027:JAN10"), 1. satırdaki tarihle günün sütununu bulur, yalnız [ünvan, vardiya, o günün hücresi] satırlarını döndürür (tablonun gerisi tarayıcıya gitmez); sonuç kapıda 6 saat önbellekte (Google'a gün başına bir iki okuma, ücretsiz). Tarayıcı (`staffing.ts → rotaKayitlari`: grup başlığı A dolu B (vardiya) boş satır, gün hücresinde not olsa da (kullanıcı: rota yanlış bilgilerle çekiliyordu; başlıkta "Training day" gibi not varsa sonraki kişiler önceki gruba yazılıyordu); vardiya kısa da olabilir ("7-16", `ROTA_ARALIK`; postanın kalıbı ayrı); izin "COMP/OFF/Sick/Annual/Leave/Holiday/Training/…" ve tek başına "AL/UL/BH/TOIL" (`ROTA_IZIN`); bir hücrede birden çok kişi "/", "&", "،" ya da alt alta (`hucreAdlari`), her biri ayrı kayıt; `kayitlardanOneriler` postayla ortak eşleme ve öğrenme) "Rotadan çek"le okunan günün önizlemesini kurar; kimlik `rotaKimligi`. Sunucular ayrı tablodan (kullanıcı; aynı hizmet hesabıyla paylaşılır, Ayarlar'da ikinci adres "Sunucular tablosu", `RotaAyar.sunucuTabloId`, `POST /rota {tur: "sunucu"}`): tarih satırı ilk on satırda aranır ("16 November" yılsız, `gunSutunu`), altında A vardiya ("05.00-15.00"), hücrede günün sunucusu; yedek (SB) satırları tarihin üstünde, program satırları ("20.00-20.25 - …"), izin ve COMP vardiya biçiminde olmadığı için girmez (`staffing.ts → sunucuKayitlari`); ilk günün sütunu B olduğu için kapı B'yi boş döndürür. Asıl tabloyu paylaşamayan (yalnız görüntüleyici) kendi kopyasını verir: IMPORTRANGE'li "Bu dönem" / "Sonraki dönem" sekmeleri, sekme adı formülde tarihten (28 günlük dönem); adı tarih aralığı olmayan sekmelerde kapı günü tek tek arar (`rotaOku`, en çok dört sekme). Sunucular tablosu varsa مذيعون yalnız ondan, rota ya da postanın sunucu satırları düşer (`kayitlariBirlestir`). Kapı testi `worker/test/rota.test.ts`. Test `testler/staffing.cjs`. Rotadan çalışma programı (kullanıcı: kayıtlı haber merkezi personelinin hangi gün, hangi saatte çalıştığı rotadan çekilsin; rota ayda bir ya da iki haftada bir değişiyor, dönemin ilk günü sistemi ilk açanın tarayıcısı doldursun; `rotaProgrami.ts`, saf; `rotaAktar.ts`): `Durum.rotaProgramlari` (`RotaProgrami`, dönem başına bir kayıt, koleksiyon `rotaProgramlari`; kişi → gün → işe başlama saati İstanbul; o gün yoksa çalışmıyor; kayıtla eşleşmeyen adlar `eslesmeyen`). Açılışta (`App.tsx`, Planlama ya da tam yönetici, `rotaAktarabilir`) bugünü kapsayan dönem kayıtta yoksa bugünden başlayıp rotanın sekmesi değişene (en çok 35 gün, `EN_COK_GUN`) gün gün okunur (`rotaGunleriniOku`; sunucular tablosu ilk günün okumasıyla anlaşılır, rota ayarını yalnız tam yönetici okuyabiliyor), kişiler staffing şeridinin eşlemesi ve öğrenilmiş eşleşmelerle (`rotaDonemiKur`: yalnız kesin eşleşen yazılır; kişi aynı gün iki satırdaysa erken saat) kayda yazılır (`eylemler.ts → rotaProgramiKaydet`; son üç dönem kalır). Dönem içinde yeniden okunmaz; okunamayan gün o tarayıcıda o gün yeniden denenmez (`trt-planlama-rota-denendi`). Değer vardiyanın kendisi ("07:00-16:00", `StaffingKaydi.bitis`). Dönem kuralın sürümünü taşır (`RotaProgrami.surum`, `ROTA_SURUMU` 2); yalnız başlangıç saatli eski dönem `rotaGuncel` sayılmaz, bir kez yeniden aktarılır (kullanıcı: bitiş görünmüyordu); kart aynı günü kapsayan dönemlerden en son aktarılanı okur. Profilde personelin "Çalışma programı" kartı (`bilesenler/RotaProgrami.tsx`, `rotaProgrami.ts → calismaOzeti`; kullanıcı: izin günleri düzenli, gün gün cetvel gereksiz): bugünün dönemi, yoksa en yenisi; izin günleri (haftanın o gününün yarısından azında çalışıyorsa), en sık vardiya, ondan farklı saatler gün sayısıyla, altta rotanın dönemi. Ayarlar › Rota tablosu'nda son dönem, kişi sayısı, eşleşmeyen adlar ve "Programı şimdi aktar". Ad eşleştirme (`staffing.ts → staffingKisisi`, rota ekibi, rota programı ve posta ortak; kullanıcı: rota karmaşık değil, herkesin Türkçe tam adı belli, onu alıp sistemdeki Arapça adını yazacaksın): rotadaki tam ad kayıttaki kişinin tam adıyla (tr, en ya da Arapça yazılmışsa ar) birebir aynı olmalı; büyük-küçük harf, Türkçe harf ve aksan, noktalama, boşluk ve parçaların sırası sayılmaz (`staffingAdAnahtari`, `ayniAd`). Benzetme yok (eskiden ünsüz iskeleti ve yazım ailesiyle tahmin ediliyordu; Mahmoud/Mohamed, Hassan/Hussein aynı sayılıyor, kayıtsız kişi sessizce başka birine yazılıyordu). Önizlemede yapılan seçimler kaydedilir (kullanıcı: yaptığım seçenekleri kaydet, bir dahakine kayıtlı şekilde çıkart): "Ekibe yaz"da işaretli her satır (sistemin bulup onaylanan da) ad → kişi (`staffingEslesmeleri`, anahtar `staffingSecimAnahtari`, "s2:" önekli); bir dahakine kayıtlı seçim her şeyden önce gelir, satırda "Kayıtlı seçim · boşaltırsan silinir" (`data-staffing-onceki`), seçimi boşaltılıp yazılınca silinir. Öneksiz eski kayıtlar okunmaz, ilk yazımda silinir: pencerede seçimler satır sırasına bağlıydı, liste değişince başka ada kayıyor, yanlış "ad → kişi" yazılıyordu; seçim artık satırın kendisine (görev, ad, saat, ünvan) bağlı. Kayıtlı seçim yoksa tam ad, o da yoksa "bulunamadı". kartı yalnız Arapça adlı kişi bir kez elle seçilince kartına rotadaki Türkçe tam adı yazılır (`kartLatinAdi`), sonra birebir tutar. Aynı tam adlı iki kişiden yalnız biri ekipteyse ya da göreve uyuyorsa o. Önizlemede seçim listesi göreve uyanlarla (sunucu satırında bütün personel değil); kişi Kişiler'de göreve uymayan birim/ünvanla kayıtlıysa hiç çıkmıyordu: listenin sonunda "Diğer personel…" (`stDigerPersonel`), seçilince o satırda bütün etkin personel, uyanlar önde. Test `testler/rota-eslestirme.cjs`.  "Ekibe yaz" kişinin kartının Latin adını da yazar (kullanıcı: rotadaki "Imad Eltavaşi" kartta görünsün, ekip satırında Arapça kısa ad "عماد" kalsın): kayıtta Latin ad yoksa (yalnız Arapça) ya da kayıttaki Latin ad rotadaki/postadakinin kısasıysa (`postaKisileri.ts → kartLatinAdi`); satırda "Kartın adı: …" (`data-staffing-kart-adi`), `ekipPostadanYaz(…, adlar)`. Ardından Arapça tam ad yapay zekadan (kullanıcı: Arapça tam ad da kartta görünsün; `arapcaAd.ts → arapcaAdlariTamamla`, kapı özelliği `arapcaAd`, Ayarlar › Yapay zeka'da açılır): kayıtlı kısa ad başta, yalnız onu tamamlayan sonuç yazılır (`eylemler.ts → kisiArapcaAdiTamamla`, `dahaTamAd`); kişide "Planda: ad/soyad" seçimi yoksa "ad" olur, ekip satırında kısa ad kalır. Demoda kapı yok, test sahte okumayla (`window.__rotaGetir`): `testler/rota-programi.cjs`. Rotadan ekip yalnız basınca (kullanıcı: otomatik çekme olmasın, ne zaman basarsam o zaman gelsin, daha sağlıklı; eskiden plan açılınca okunuyor, 08:00 ve 16:00'da ekibe onaysız yazılıyordu): ekibin üstünde "Rotadan çek" (`Staffing.tsx → StaffingSeridi`, `data-rota-cek`; planı düzenleyebilene, gerçek kipte). Basınca rota ve sunucular tablosu o an okunur (kapının 6 saatlik önbelleği atlanır, `yenile`), önizleme açılır, "Ekibe yaz"la yazılır; plan rotanın o anki halini tutar (`staffingPosta`, `rotaKimligi`). Günü tabloda yoksa "Rota tablosunda bu gün bulunamadı". Staffing postası (rota yokken) eskisi gibi şerit ve önizleme, yanında "Rotadan çek". Test sahte okumayla (okuma sayılır): `testler/rota-ekip.cjs`.

- Önizlemede ayarlanan personel o gün başa dönmez (kullanıcı: rotadan alacağımızı ayarlıyoruz, aynı gün yeniden
  başa dönüyor): işaret ve kişi seçimi yapıldığı an plana yazılır (`NextDayPlan.staffingSecim`, `eylemler.ts →
  staffingSecimKaydet`), pencere kapansa da, başka planlamacı çekse de aynen gelir. Satırda saat değişse de o görevde
  ad tekse seçim geçerli (`staffing.ts → satirSecimi`); rotaya yeni giren kişi işaretli gelir. Bir kez yazıldıktan
  sonra ekipteki elle değişiklik korunur: düzeltilen saat ve görev (saat rotada da değişmişse rotanınki), elle
  eklenen kişi; ekipten çıkarılan işaretsiz gelir, işareti kaldırılan ekipten çıkar (`yazilacakUye`, `secimIsle`,
  `staffingEkibi`). Seçim ertesi günün planına geçmez. Test `testler/rota-ekip.cjs`.

### Ekip satırında ad uzamasın diye kurum kişinin adını ya da…

- Ekip satırında ad uzamasın diye kurum kişinin adını ya da soyadını
  yazar: `Kisi.planAdi` ("ad" | "soyad", yoksa tam ad), `etiketler.ts →
  ekipAdi`; "عبد المنعم", "أبو جهاد" gibi bileşik ad tek parça. Bütün
  planlamacılar seçer (`kisiPlanAdi`, `planDuzenle`): ekip çipinde ve
  belgedeki ekip penceresinde, seçenekler adın kendisiyle.

### Muhabir hareketi tek kayıt

- Muhabir hareketi tek kayıt (`Durum.gorevlendirmeler`; kullanıcı: menüde
  ayrı başlık, Next Day ve Weekly aynı yeri açsın, hareket güncellenip
  silinsin): sayfa `#/hareketler` (`ekranlar/Hareketler.tsx`, menüde
  Görevlendirme grubunda ve Planlama menüsünün Ekip'inde; izin
  `SAYFA_IZNI.hareketler`: Planlama, News Gathering, Yönetim; News Gathering
  etkinleşince onun da işi), "Süren ve yaklaşan" / "Geçmiş" sekmeleri. Ekleme,
  düzeltme ve silme tek pencerede (`nextday/Formlar.tsx → HareketPenceresi`,
  `GorevlendirmeFormu`): sayfa, Next Day'in hareket bölümü (yeni ve satırdaki
  ✎) ve Weekly'nin bölümü (`haftalik/Plan.tsx → MuhabirHareketleri`, ✎ ve
  "Yeni hareket") aynısını açar; her iki bölümde "Bütün hareketler". Eylemler
  `eylemler.ts → hareketKaydet` (yeni/düzelt; yetki `yetki.ts →
  hareketDuzenleyebilir` ya da Next Day'den açılınca planı düzenleyen),
  `hareketSil` (kayıt ve bütün planlardaki bağı). Hareket gününe düşen açık
  Next Day planlarına (bugün ve sonrası, devredilmemiş) kendiliğinden girer,
  tarihi değişince düşmeyenden çıkar (`hareketPlanlariEsitle`; talep girmez);
  yarının planı önceki günden süreni taşır, o gün başlayanı da alır
  (`yarinPlaniniAc`). Weekly kayıttan okur. Test `testler/hareketler.cjs`.
- Görevlendirme formu ekipli (kullanıcı: özel yayının "Ekip ekle" düzeni muhabir görevlendirmesinde de
  olsun; gidilecek ülke ve şehrin adı da): görev satırları ve kişi kutucukları özel yayınınkiyle aynı parça
  (`OzelEkip.tsx → EkipSatirDuzeni`, `KisiKutulari`; kayıtlı kişi ya da elle ad). Yer ülke ve şehir
  seçimi: ülke seçilince şehir listesi o ülkenin, şehir seçilince ülke onun; listede olmayan şehir
  "Diğer…" ile elle. Kayıtta `ulke`, `sehir` ve `yer` "şehir، ülke" (Arapça; Next Day satırı, rota ve
  liste `yer`'i okuyor). Kayıt `eylemler.ts → hareketEkibiKaydet`: hareketi okuyan her yer kişi başına
  okuduğu için kayıtlı kişi başına bir hareket, hepsi aynı `ekipId`; kişinin görevi `gorev`, elle
  yazılanlar grubun her kaydında `ekipElle`. Düzenleme grubun hepsini satırlarıyla açar; çıkan
  kişinin kaydı silinir (planlardan da), kalanın kimliği değişmez; ekipsiz eski kayıt kaydedince
  ekibe döner, yalnız yazılı yeri "Diğer"de durur. "Sil" ekibin hepsini siler (`hareketEkibiSil`).
  En az bir kayıtlı kişi ve şehir yoksa kaydet kapalı. Serbest belgede çip ekibin tamamı, görevleriyle.
  Test `testler/hareket-ekibi.cjs`.

### Muhabir hareketleri

- Muhabir hareketleri (تحركات وإجازات المراسلين) belgede ve çıktıda
  "مكان / اسم / نوع / تاريخ" (Next Day ve Weekly; kullanıcı): tür Arapça
  adıyla (مهمة، إجازة، أخرى), süre tek günse o gün, değilse aralık
  (`dil.ts → sureYaz`); açıklama satıra yazılmaz, formda kalır. Yalnız
  "diğer"de açıklama doluysa türün yerine o yazılır, boşsa أخرى
  (`etiketler.ts → hareketTuruBelge`; kullanıcı). Türler
  görevlendirme, izin, diğer (`veri.ts → SECILEN_HAREKET_TURLERI`; seyahat
  kalktı, eski seyahat kaydı adıyla görünür). Test `testler/canli-satiri.cjs`.

### Dosyasız kayıt çıktının sonundaki yeşil متابعات bölümünde

- Dosyasız kayıt çıktının sonundaki yeşil "متابعات" bölümünde: başlıksız
  gelişmeler ve plana başlıksız giren haberler (paket, "YER / haber /
  muhabir"; hazır paketler kendi bölümünde).
- Plan ekranının متابعات bölümündeki başlıksız paket başlıktaki PKG satırıyla aynı satır
  (`BaslikKarti.tsx → PaketSatiri`): düzenle (Strap, muhabir; açık pakette tam form, onaylıda metin), karar
  ve sil düğmeleri, sürükleyip başlığa taşıma. Kullanıcı: Weekly'den dosyasız gelen PKG TBC'nin Strap'i ve
  muhabiri atanamıyordu; satır yalnız kod ve Strap'ti.

### 1–6 bölüm adları kurumun terimi

- 1–6 bölüm adları kurumun terimi: her arayüz dilinde çıktıdaki
  Arapçasıyla (`Bolum ar`, `metin(k, "ar")`); çevrilmez. Başlık satırı
  da çıktıdaki gibi sağdan başlar (`.bolum.ar > summary`), gövde
  arayüz dilinde kalır.

## Next Day çıktısında baskı tasarımları

- Next Day çıktısında baskı tasarımları (kullanıcı kurumun çıktısının görselinden
  memnun değil; `nextday/Cikti.tsx`, `NextDayBelgesi baski`, CSS `.cikti.baski-1…4`):
  "Kurum" (eski düzen) · 1 klasik (ölçülü aralık, numaralı başlık, alt başlık
  altındakinden ayrılmaz) · 2 manşetli iki sütun (sağda ekip, hareketler, canlı,
  hazır; solda beklenen ve başlıklar; متابعات sonda tam genişlikte; `Manset`) ·
  3 gazete akışı (künye bandı, canlı yayın zaman çizgisi, başlıklar iki sütunda) ·
  4 künye bandı ve üç sütun (sayfa sütunlara bölününce ilk bakılan ekip, hareketler
  ve canlı en üstte üç kutuda; başlıklar üç sütunda akar). Plan ekranındaki
  "Çıktı" önizleme penceresi açar (`CiktiOnizleme`: küçültülmüş kağıt, üstte
  seçim; "Yazdır" tam sayfaya gidip baskıyı açar, `trt-planlama-hemen-yazdir`).
  Seçim tarayıcıda (`trt-planlama-baski`). Ekranda ve baskıda aynı; `@page`
  kenarı seçilince eklenen `<style>`da. Sütunlu akışta başlık bölünebilir, başlık
  satırı gövdesinden ayrılmaz; ızgara içinde sütun kullanılmaz (Chrome sayfaya
  bölmüyor). Word ve "metni kopyala" her zaman kurumun düz kopyasından
  (`.word-kaynagi`, gizli). Bölümler `data-bolum` (ekip, hareket, canlı) ile seçilir.
  Her sayfanın altında "n / toplam" (kullanıcı; bütün planlar ve tablolar için tek kural: `tasarim.css → @page
  @bottom-center`, Chrome ve Edge; Safari ve Firefox desteklemiyor). Kenar boşluğu numaraya yer bıraksın diye sabit,
  baskı tasarımının `@page`'i kendi boşluğunu yazar ve altta en az 10 mm bırakır. Word dosyasında altbilgi
  (`indir.ts → WORD_ALTBILGI`, yalnız Word'ün okuduğu koşullu yorumda). Test `testler/baski-sayfa.cjs`.
  Baskılarda kurumun logosu TRT عربي (`varliklar/trt-arabi.svg`, manşette
  `trt-arabi-beyaz.svg`); kurum düzeninde ve Word'de yok. Test `testler/baski.cjs`.
  Weekly de aynı seçeneklerle (kullanıcı: Next Day'in çıktı seçenekleri
  Weekly'de de olsun): seçim, önizleme penceresi ("Tam sayfa" ve "Yazdır"
  pencereyi kapatmadan gider: kapanan pencere geçmiş adımını geri alıp gidişi
  iptal ediyordu, `baski.cjs` bu yüzden kırıktı), `@page` ve hemen yazdır
  ortak parçada (`belge/Baski.tsx`: `BaskiSecimi`, `useBaski`, `BaskiOnizleme`,
  `useHemenYazdir`; seçim iki planda aynı), Weekly'nin ⋯ › "Çıktı önizleme"
  pencere açar (`haftalik/Cikti.tsx → HaftalikCiktiOnizleme`).
  `HaftalikBelgesi baski` (`.cikti.hf.baski-N`): 2'de manşet (`HaftaManset`:
  haftanın günleri, dosya, PKG, LIVE sayısı) ve iki sütun (sağda hareketler
  ve zamana bağlı olmayanlar); numara yalnız ana dosyalarda (`data-bolum="ana"`); 3 ve 4'te günler sütunlara akar; hareketler `data-bolum`.
  Test `testler/haftalik-baski.cjs`.

## Belge görünümü

- Belge görünümü (`ekranlar/belge/`, `#/nextday/:id/belge`,
  `#/haftalik/:id/belge`): plan çıktı belgesinin üzerinde düzenleniyor;
  girişi çıktı önizlemesinde ve plan başlığında "Belgede düzenle".
  - Belge bileşeni tek (`NextDayBelgesi`, `HaftalikBelgesi`): `duzen`
    verilmezse çıktı, verilirse aynı kağıt düzenlenebilir. Çıktı sayfaları
    da bunu çağırır; belge ile çıktı ayrışmaz. Bileşenin içinde bileşen
    tanımlanmaz, yoksa yazı kutusu her kayıtta sıfırlanır.
  - Belge ile plan ekranının işlemleri aynı (kullanıcı: eşitlensin). Satırın
    işi iki yerde ayrı yazılmaz, ortak bileşenden (`nextday/SatirIslemleri.tsx`):
    PKG kararı (değerlendirmeye al, kabul, ret, iptal: `PaketKararDugmeleri`),
    öneriye bağlama (`PaketOneriBagi`), canlının yapıldı/yapılmadı
    (`CanliSonucDugmeleri`), başlığa gelen öneriler (`BaslikOnerileri`; belgede
    şeritte sayılı simge), başka başlığa katma, son gelişmeler, başlığın adı
    (pencereleri). Belgede ayrıca onaylı paketin metni ("Düzenle" →
    `PaketMetniFormu`), başlığa canlı ekleme ve "Öneri ve takiplerden al"
    (ekleme çubuğunda), canlıda "bugün de geçerli", belge sayfasında hızlı ekleme
    satırı; klasikte başlığın adı (+ menüsü), gelişmede ✨, muhabirde "bugün de
    geçerli". Weekly'de belgenin kalemi kartın kurallarıyla: seçili karara
    basmak kararı kaldırır, karar notu ve ek talep (kilitli
    kalemde de, `kalemGirdisi` ortak), görüşler ve teslim günü düzenlerken;
    klasikte kalem ve ana dosyada ✨. Yeni işlem iki yüzeye birden girer. Test
    `testler/belge-esit.cjs`.
  - Kutular da aynı (kullanıcı: "ikisini de kullanan aynı imkânlara sahip olsun"). Muhabir kutusu tek bileşen
    (`nextday/MuhabirKutusu.tsx`; Weekly `haftalik/DosyaMuhabirleri.tsx`): plan ekranının kartında ve belgenin
    "Muhabir ata" penceresinde. Pencere atayınca kapanmaz: gelişmeye bağlı muhabir belgede başlıkta yazılmadığından
    (çıktı kuralı) ekleme olmamış sanılıyordu; kutuda bağıyla görünür. Zaten kutudaki kişi yeniden seçilince uyarı,
    kaydı değişmez (Weekly'de yeri, saati, notu siliniyordu). Muhabir, ekip, Schedule ve başlığın canlısının
    şeridinde "Gelişmeye bağla" (`Kutular.tsx → Bagla`) ve çıkar; penceresini belge açar (`BaglaPenceresi`), satır
    gelişmenin altına geçince kapanmasın. Gelişmeye bağlı satıra basınca kendi penceresi; muhabirinkinde bağ, notun
    durumu ve çıkar. Başlığın şeridinde Paylaş (`BaslikPaylas`). Başlıklar bölümü tek yerde yazılı
    (`olaylarBolumu`; tek ve iki sütunda aynı).
  - Belgenin içinden açılan pencere kağıdın yönünü ve yazı tipini almaz: `Pencere` arayüzün `lang`/`dir`'ini taşır.
  - Satır `BelgeSatiri` + `SatirSeridi` (taşı, altına ekle, düzenle, bugün
    de geçerli, çıkar); yazılar `YerindeMetin`, seçimler plan ekranının
    formlarıyla `Pencere`de. Yeni satır türü eklenince hem belgeye hem
    şeride girer; eylemi plan ekranınınki.
  - Sıra dizinin sırası: taşıma aynı grubun komşusuyla yer değiştirir
    (`komsuylaDegis`), "altına ekle" `sonra` ile satırın arkasına koyar
    (`arkasina`). Canlı yayın saatle sıralı, taşınmaz; ekip de (sunucular
    dahil) görevin içinde vardiya saatiyle (`nextday/Bolumler.tsx →
    gorevEkibi`; plan ekranı, belge, çıktı; saatsiz sonda), saat değişince
    yerine geçer; haftalık hareketler
    saha görevlendirmelerinden türer, belgede salt.
  - Yetki plan ekranıyla aynı (`planIcerikDuzenler`/`planOperasyonDuzenler`,
    `haftalikDuzenler`, toplantıda `kararVerebilir`). Haftalıkta belgede
    yedi gün ve karar bekleyen kalem de var, kararlıyla aynı tonda (kullanıcı: onaylanmamış metin soluk olmasın).
  - Baskı, Word ve kopya ekranda görünmeyen temiz kopyadan (`.belge-temiz`);
    Word ortak (`bilesenler/indir.ts → wordIndir`), Next Day'de de var.
  - "E-posta için kopyala" (`CiktiAraclari`; Next Day, Weekly, Özel yayın):
    panoya Word'ün biçimi satır içi stil olarak yazılmış HTML ve düz metin
    birlikte (`indir.ts → epostaHtml`, `zenginKopyala`; Clipboard API, olmazsa
    seçip kopyalama). E-posta istemcisi stil dosyasını almıyor; düz metin
    kopyası ve sayfadan seçme biçimi bozuyordu, Word'e indirip oradan
    kopyalanıyordu. Biçimin tek kaynağı Word'ünki (`WORD_BICIMI`; önce elle tutulan
    ikinci liste `EPOSTA_STILI` vardı): belge o biçimle görünmez çerçevede çizilir,
    her öğenin hesaplanmış biçimi kendi style'ına yazılır; yazı tipi ve punto her
    paragrafta, başlıklar aynı biçimle paragrafa, `bdi`/`mark` span'e (kullanıcı:
    yapıştırınca boyut ve biçim değişiyordu: biçim yalnız dış kutudaydı, Outlook
    paragraflara kendi varsayılanını, başlıklara mavi "Başlık" stilini veriyordu).
    Planı gönder de bu HTML'le gider. Test `testler/kopya.cjs`.
  - Aralık kurumun kuralı: aynı başlığın altındaki satırlar 1,15; başlıklar
    ve bölümler arasında tek boş satır (kullanıcı: satır aralığını artırarak
    değil, birer boş satırla; önce 1,30 satırdı). Word dosyasında ve e-posta
    kopyasında başlığın (h2, h3, h4) önüne gerçek boş paragraf girer, başlığın
    üst boşluğu yok (`indir.ts → bosSatirlaAyir`; belgenin ilk satırında
    değil); ekranda ve baskıda bir gövde satırı (`--cikti-bos`, 16px × 1,5: Word
    1,15'i yazı tipinin kendi satırıyla çarpar, CSS puntoyla; CSS'te 1,15 satırları
    üst üste bindiriyordu). Ekranda ve baskıda Arapça Noto Sans Arabic, Latin ve rakam
    Calibri (kullanıcı: noktalar karışıyor, yazılar birbirine giriyor; Calibri'nin
    Arapçası küçük puntoda birleşiyor); Word ve e-posta Calibri. Test `testler/cikti-okunur.cjs`. Satırlar arasına başka boşluk girmez. Test `testler/bos-satir.cjs`.

- Gelişmeye ULAY+SOT (kullanıcı: başlıklı paket değil, gelişmenin kendisi; `Gelisme.ulaySot`):
  gelişme formunda saatin yanında kutu (`data-gelisme-ulaysot`). Planda, belgede ve çıktıda metnin
  altında, kendi satırında kalın "ULAY+SOT" (kullanıcı: "07G ULAY+SOT" yan yana o saatte yapılacak gibi
  okunuyordu; önerinin türü ULAY, SOT ya da ikisiyse o da altta; saat metnin sonunda kalır;
  `BicimliMetin.tsx → GelismeSonu`, plan, belge, çıktı ve Weekly). O günün işi: ertesi güne devredilen kopyaya taşınmaz.
  Gelişmenin muhabirlerine (yoksa öneren muhabire) iş sayılır: muhasebe.md.
- Gelişmede "In-house takip edilebilir" (kullanıcı: tek tik, sade; yalnız etiket, liste ya da bildirim
  yok; `Gelisme.inhouse`): gelişme formunda kutu (`data-gelisme-inhouse`), satırın işlemlerinde aç/kapa
  (`data-gelisme-inhouse-dugme`, `eylemler.ts → gelismeInhouse`, gelişmeyi düzenleyen). Planda ve çıktıda
  (Word, posta dahil) metnin sonunda, saatten sonra kalın "INHOUSE"; ayrı başlık yok. Haberin
  özelliği: yarının planına işaretiyle taşınır. Test `testler/gelisme-inhouse.cjs`.

- Gelişme metninin biçimi (kullanıcı; `bilesenler/BicimliMetin.tsx`): formda Enter'la geçilen satır
  plan ekranında, belgede, çıktıda (Word ve e-posta da) alt satır. Satırın başından ilk boşluklu "/"
  işaretine kadar olan kısım "/" ile kalın (yer satır başında; iki kelimelik yer de bütün: "جنوب لبنان /");
  satırın ilerisindeki "/", bağlantıdaki (https://) ve "5/6" gibi bitişik eğik çizgi kalın olmaz. Belgede düzenlenebilir metin (`YerindeMetin bicimli`) düzenlerken düz.
  Test `testler/gelisme-bicim.cjs`.
- Kutucuklarda biçim (kullanıcı: kalın, kırmızı, sarı fosforlu; üç araç): gelişme metni, paketin Strap'i ve
  açıklaması, Weekly kalemi (`bilesenler/VurguluAlan.tsx`, `data-vurgu-arac`). Metin düz kalır (arama, imla,
  asistan onu okur); biçim yanında ayrı alan (`vurgu`, `aciklamaVurgu`, kalemde `strapVurgu`; kural
  `metinVurgu.ts`): yeri ve sözüyle, metin başka yerden değişince söz en yakın geçtiği yerde bulunur, yoksa düşer.
  Seçim yoksa imlecin satırı. Kutu olağan yazı kutusu, renkler arkasındaki eş metinde. Weekly'den gelişmeye ve pakete
  geçer. Hazır paketin açıklaması çıktıda da alt alta (`BicimliMetin yersiz`). Serbest belgenin kendi araçları var,
  bunlar oraya geçmez. Test `testler/metin-vurgu.cjs`.
- Gelişme formunda gün varsayılan olarak ertesi gün (kullanıcı: Next Day'de ertesi günün planı yapılır):
  yarının planında planın günü, bugünün ya da geçmiş günün planında yarın (`Formlar.tsx`). Test
  `testler/gelisme-saat.cjs`.
- Next Day'de gelişme ve paket ayrı kayıt; öneriden (ya da Weekly'den) giren paketin açıklaması gelişmenin kopyasıdır.
  Gelişme düzelince aynı kalmış kopya da düzelir (`gelismeKaydet`), elle yazılan açıklama ve biten paket değişmez.
  Test `testler/nextday-gelisme-yeri.cjs`.
- Onaylı paketin yeri de düzeltilir (kullanıcı: önceden belirlenmiş paketin yeri değiştirilemiyordu):
  `BaslikKarti.tsx → PaketMetniFormu`'nda Strap ve açıklamanın yanında şehir listesi ve "Diğer" ile
  elle yer (`data-paket-metni-sehir`, `data-paket-metni-yer`); `paketMetniDuzenle` `sehir` ve `yer`'i
  yazar (listeden şehir seçilince elle yer kalkar), çıktıdaki "YER /" değişir. Test `testler/paket-yer-duzelt.cjs`.

- Gelişmenin notu (`Gelisme.not`; kullanıcı: aylık, haftalık ve günlük tamamen uyuşsun, aylık olayın konuk,
  grafik, kategori, kapsam süresi, bağlantı ve notu Next Day'de görünmüyordu): Weekly kaleminin sarı notu
  aktarımda gelişmeye geçer; plan ekranında gelişmenin altında (`kalem-notu`, `data-gelisme-not`), belgede
  Weekly'deki gibi sarı vurgulu (`<mark>`); gelişme formunda "Not" alanıyla düzenlenir.
