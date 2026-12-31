# Öneriler

> CLAUDE.md'den bölündü (30 Kasım 2026). Bu alanda çalışmadan önce oku. Yerini yenisine bırakmış eski kararlar ayıklandı; kalan bölümler geçerli kuraldır.

## İçindekiler

- Önerinin üç kaynağı var
-   muhabir
-   yönetici talimatı
-   muhabir dışı kaynak
- Deneme sürecinin e-postayla takibi kalktı
- Yeni öneri düzenine geçiş. Kural
- Muhabire geri bildirim
- Plana eklendinin tek doğru kaynağı plandaki kayıt
- Geri almada aşama seçimi ve ikinci plana kopya
- Muhabirin takipleri
- Plan ekranlarında
-   Kart üç satır
-   Karta basınca tek pencere
-   Next Day'de başlık seçenekleri bütün havuz değil
-   Plana ekleme formu
-   Next Day'in ve haftalığın gelen önerilerinde plana ya da…
-   Haber türü Live olan öneri plana paket değil canlı yayın…
-   Üçüncü karar Düzeltmeye gönder
-   İşin yazışması ve Anmalar
-   Mesajlar, kişiden kişiye
-   Muhabire haber önerisi
-   Kart ya da liste kişinin seçimi, ana sayfa düzeni gibi…
-   Öneri penceresi kısa
-   Öneriler sayfası
- Önerinin masaya sorulması
-   Planlama
-   Masa
-   Alınan öneride Planlama Muhabiri görevlendir
-   Doğrudan görev
-   Masa için görev
-   Paket masanın takibine geçer
- Öneri görselleri

## Önerinin üç kaynağı var

- Önerinin üç kaynağı var:

### muhabir

- muhabir: uygulamadan, e-posta yanıtından ya da Planlama'nın onun adına
  girdiği telefon/mesaj/yüz yüze

### Planlama önerisi

- Planlama'nın elle girdiği öneri varsayılan olarak Planlama'nın (kullanıcı:
  muhabir adına girmek mantıksızdı, muhabir zaten kendi önerisini girebiliyor).
  Formun kaynak sekmeleri "Planlama önerisi" (varsayılan) / "Muhabirden aldım" /
  "Başka kaynak" (`OneriFormu.tsx → KaynakSecimi`, `data-oneri-kaynak`).
  Planlama önerisinde muhabir yalnız işi yapacak kişi: `oneriGonder → planlama`
  kaydı "muhabire teklif" yoluyla aynı (`yon: "muhabire"`, durum `teklif`, kanal
  sistem, çağrıya bağlanmaz, hareket `oneriMuhabireGonderildi` muhabire). Muhabirin
  öneri sayısına, performansına girmez; künyede öneren planlamacı; muhabir
  sayfasında "Planlama önerisi". Fikir gerçekten muhabirden geldiyse (telefon,
  mesaj) "Muhabirden aldım": eskisi gibi muhabirin önerisi, kanal sorulur.
  Takip muhabirin kendi gelişmesi, teklif olmaz.
- Teklifi Planlama düzeltir (kullanıcı: planlamacı kendi teklifini düzeltebilsin):
  `yetki.ts → oneriDuzenleyebilir` teklifte `teklifKarariVerebilir` (Planlama ya da
  gönderen; muhabir değil). Düzeltme hareketi `oneriDuzenlendi` muhabire (`kime`).
- Teklif de plandaki kayda bağlanır (`oneriPlanlari.ts → baglanabilirKayitlar`;
  kullanıcı: plandaki bir gelişme için muhabire paket önerilip öneri o gelişmeye
  bağlanıyor). Teklifte muhabirsiz gelişme de aday (ajans, resmî kaynak); başka
  muhabirin gelişmesi değil. Bağlayınca öneri "plana eklendi", paketi
  `oneriyePaketEkle` ile o gelişmenin altına açılır. Test `testler/planlama-onerisi.cjs`.

### yönetici talimatı

- yönetici talimatı

### muhabir dışı kaynak

- muhabir dışı kaynak: ajans, resmî, medya, kurum içi (`kaynakTuru`,
  `kaynakAdi`)

Önerinin haber başlığının ekrandaki adı "Header", önerilen paket
başlığınınki "Strap" (Arapçada العنوان الإخباري, عنوان التقرير المقترح).
Muhabirin formu kurumun dört alanı (`OneriFormu.tsx → OneriMetinAlanlari`,
sayaçlı alan `bilesenler/SayacliAlan.tsx`; başlıklar her arayüz dilinde
Arapça, `dil.ts → of*`): عنوان التقرير المقترح (strap, 70), تفاصيل
التطور (gelişme, 300), فكرة المعالجة (`Oneri.islemeFikri`, 300), المعالجة
البصرية (`Oneri.gorselIsleme`, 200); sınırlar `veri.ts → ONERI_SINIRI`
(kullanıcı: 100/500/700/500 fazlaydı; iki editör ajanla), karakter
boşluklarla. Muhabirin kendi yazışında en az: strap 15, gelişme 50
(`ONERI_EN_AZ`, `oneriEnAzIcinde`; takipte yok). Alan `maxLength`'le
kesmez (yapıştırılan metin sessizce kayboluyordu): sayaç %80'de sarı
(`yakin`), aşınca kırmızı (`asti`, `aria-invalid`), en azın altında
"en az n" (`az`); Gönder durur, eksikler satırı söyler. Header sorulmuyor,
1. alandan (`oneriFormuGirdisi`). Strap ve gelişme zorunlu, 3 ve 4 isteğe
bağlı; takipte yalnız 1 ve 2 (1. alan takibin başlığı). Eylem de sorar
(`oneriGonder`/`oneriYenidenGonder`: `oneriSinirIcinde`, muhabirde en az).
"Düzelt ve yeniden gönder" aynı dört alan (`KisaOneriFormu strapGerekli`;
eski öneride Header strap'ten ayrıysa korunur). Planlama'nın elle girdiği
ve düzenlediği formda Header kalır, strap isteğe bağlı, en az yok. E-postadan
gelen öneri kesilmez; sınır yalnız muhabirin kendi yazışında. İşleme fikri ve
görsel işleme ayrıntıda ve pencerede (`OneriIslemeMetinleri`). Test
`testler/oneri-formu.cjs`.

Formun düzeni ve ek parçaları (kullanıcı: tarih, bitiş ve teslim üç alan
kafa karıştırıyordu; masa listesindeki "Program" ile ayrı البرنامج alanı
havada kalıyordu; masraf yazıdan ibaret kalmasın; bağlantı ve görsel
eklensin; onaylı öneri sayfası; `oneri/OneriEkleri.tsx`): sıra masa ve
haber türü → (Program masasında) program adayları → zaman → (Planlama'da
Header) → dört alan → katlı "Ek bilgiler". Zaman tek soru
(`OneriZamani`, `zamanVarsayilani`): güncel haber, spor ve takip hep
"olayın günü var" (soru yok), ekonomi olaylı varsayılan, feature "zamana
bağlı değil" varsayılan, programda seçilmeden gönderilmez
(`data-zaman-sec`). Olaylı: olayın günü, "+ Birkaç gün sürüyor" ile son
gün, feature/program/ekonomide "+ Teslim olaydan önce" ile teslim günü.
Zamana bağlı değil: yalnız teslim günü (`teslimTahmini`), öneri o günün
haftasında (`hafta`). Program adayları (`Oneri.programAdaylari`,
`ProgramAdaylari`): Programlar'ın açık programları çip, birden çok
seçilir (kullanıcı: muhabir hangisine uyduğundan emin olamayabilir);
stok tablosunun جهة العرض sütunu Planlama'nın seçtiği `programId` yoksa
adayları " / " ile yazar. Ek bilgiler (`EkBilgiler`, `data-oneri-ek-
bilgiler`; doluysa açık): kalemli masraf (saha görevinde saha kutusunda) (`Oneri.masraflar`,
paketin `Masraf` tipi: çekim, ulaşım, konaklama, harcırah, diğer; tutar,
para birimi), bağlantılar (`Oneri.baglantilar`, yalnız http(s), en çok
`BAGLANTI_SINIRI` 5, yapıştırılan metinden ayıklanır `baglantiAyikla`,
çipte sitenin adı), görseller. Ayrıntıda `OneriEkleriGoster`. Masraf
kalemleri teklifle onaylanır: "Plana ekle"de, "Muhabiri görevlendir"de
işaretli kutu (`MasrafOnayKutusu`, "Ek masrafları da onayla · toplam")
kalemleri doğan pakete kopyalar (`eylemler.ts → oneriMasrafi`; aynı
önerinin başka paketinde varsa ikinci kez değil); öneriden paket açan
öbür yollar (`oneriyePaketEkle`, Weekly aktarımı) da. Pakette onay
yine "Yapıldı"nın onayıyla, Muhasebe'ye oradan. Eski `ekMasraf` metni
eski kayıtta görünür, formda yok. Masanın önerisi ve düzeltme formu aynı
parçaları kullanır. Test `testler/oneri-ekleri.cjs`, `stok-tablosu.cjs`.

Planlamacı önerinin zamanını düzenler (kullanıcı: önerilerin teslim süreleri ve haberin yapılma günü
planlamacı tarafından düzenlenebilsin): öneri ayrıntısındaki kalem (`OneriGovde.tsx → OneriDuzenleFormu`)
içeriğin üstünde "Zaman" bölümüyle açılır, muhabirin formundaki `OneriZamani`'nın aynısı (olay günü,
birkaç gün, teslim günü; zamana bağlı değilde teslim günü ve haftası); geçmiş gün de seçilir (eski
öneri düzeltilir). Plana, Weekly'ye ya da pakete girmiş öneride (`oneriGunuDegisir`) yalnız teslim günü:
günü değişse plandaki yeri öbür günde kalırdı. Eylem `eylemler.ts → oneriZamaniDuzenle` (yetki
`oneriDuzenleyebilir`, hareket `oneriDuzenlendi`), içerikten önce yazılır. Test `testler/oneri-zamani.cjs`.

Öneri formunda ülke sorulmaz, muhabirin şehrinden gelir (muhabiri olmayan
kaynakta sorulur).

Saha görevi (kullanıcı: saha haberi gerektiren işte öneri sayfasının başında kutu; tek iki paket için
saha görevi ve ek masraf yapılmıyor, en az dört paket isteniyor): formun başında (Planlama'nın elle
girişinde kaynak seçiminin altında) `SahaKutusu` (`oneri/SahaKutusu.tsx`, `data-saha-kutusu`) "Bu haber
saha görevi istiyor, görevlendirme gerekiyor"; işaretlenince sırayla en az dört paket uyarısı ve sayaç,
mekan (elle; ülke sorulmuyor), mekanın muhabirin bulunduğu yere uzaklığı (km), görevin tarih aralığı,
ek masraf kalemleri (saha görevinde Ek bilgiler'de değil burada, paketlerden önce), paketler ("+ Paket
ekle", en çok 12). Paketler kapalı satır (numara, strap özeti, doluysa onay işareti), basınca açılır
(`data-saha-paket-ac`); açılınca normal öneri paketinin alanları aynı sınırlarla (kullanıcı: öbür paketler
gibi olsun ki paket tek başına plana alınınca bilgiler kendiliğinden geçsin): strap, gelişme, işleme
fikri, görsel işleme (`SahaPaketi.strap/gelisme/islemeFikri/gorselIsleme`, önerinin `paketBasligi/
gelisme/islemeFikri/gorselIsleme` karşılığı, `ONERI_SINIRI`); ya da "Daha sonra belirlenecek" ve
açıklaması. Dolu sayılmak için strap yeter, öbürleri isteğe bağlı; sınırı aşan paket eksik sayılır
(`sahaPaketiSinirda`). Kayıt `Oneri.saha` (`SahaTalebi`),
`sahaGerekli` de işaretli; kural saf `saha.ts` (`SAHA_EN_AZ_PAKET` 4, `sahaEksikleri`, `sahaTemiz`): mekan,
geçerli tarih aralığı, en az dört dolu paket (açıklamasız "belirlenecek" sayılmaz); eksikse form
göndermez (eksik satırında "Saha görevi: …", basınca kutuya gider) ve eylem (`oneriGonder`,
`oneriYenidenGonder`, `oneriDuzenle`) reddeder. Düzeltme ve düzenleme formunda (`Eposta.tsx` kısa form)
aynı kutu; eski kayıtta yalnız işaret varsa dokunulmadıkça zorunlu değil. Ayrıntıda `SahaGoster`. Öneri havuzunun kartında ve liste satırında başlığın altında saha paketleri numaralı tek satırlar (kullanıcı: havuzda yalnız ilk haber görünüyordu; `OneriKarti.tsx → SahaPaketOzeti`, `data-ok-saha-paket`): başlıkla aynı strap tekrar yazılmaz, numara saha listesindeki sıra, "Daha sonra belirlenecek" açıklamasıyla.
Paketler plana ya da gündeme blok olarak girmez (kullanıcı: tek tek ele alınır, farklı yer ve zamanda
kullanılabilir): öneri eskisi gibi tek kayıtla girer, saha paketleri öneride kalır. Öneri plana
(`oneriPlanaEkle`) ya da Weekly gündemine (`oneriGundemeEkle`) girince muhabire görevlendirme talebi
(`sahaGorevlendirmesi`: tür görevlendirme, yer mekan, tarih aralığı, durum "talep", `Gorevlendirme.oneriId`;
öneri başına bir kez) açılır, Talepler'de onaylanır, onaylanınca günlerine düşen planların hareketlerine
girer; plandan ya da gündemden çıkınca onaylanmamış talep geri çekilir. Görevlendirme postası (müzakere,
düzeltmeler, iş listesi, masraflar ve yazışmalarla) sonra kurulacak. Masa öneri formunda
(`MasaOnerisi.tsx`, `masaOneriGonder`) aynı kutu en başta, masraf içinde.
Saha görevli öneri masası (kolu) ne olursa olsun Stok'a düşer, oradan takip edilir; Next Day'in öneri
adaylarında yok (`gelismeOneriAdaylari`, test `nd-saha-aday.cjs`) (kullanıcı;
`stokSayfasi.ts → stokTeklifiMi`, `stokTablosu.ts → tabloSatirlari`; kararı Weekly kesinleşmesi
değil Stok verir, `haftalikKesinlestir`). Rapor önerileri tablosunda (`stokTablosu.ts`) önerinin
satırında "عنوان التقرير" hücresinin altında soluk saha başı (`TabloSatiri.saha`, `data-st-saha`:
"مهمة ميدانية: mekan (km) · tarihler"; başlık hücresi elle düzeltildiği için ayrı alan), "الدولة"
sütununda ülke yerine mekan. Paketler hemen altında art arda kendi satırları (kullanıcı: dört paket
varsa dördü art arda; `sahaAltSatirlari`, `TabloSatiri.sahaAlt`, `data-st-saha-paket`): strap,
işleme fikri (yoksa gelişme), görsel işleme; muhabir, yer ve yayın yeri önerininki; sıra numarası
alır. Ek masraf hücresi önerinin ve paketlerinin ortak hücresi (rowspan, `masrafYayilimi`,
`data-st-ortak-masraf`); kopya ve baskıda da birleşik, Excel ve düz metinde yalnız ilk satırda. Karar,
durum, düğmeler ve öbür hücreler önerinin satırında; paket satırına basınca öneri seçilir.
Telefonda paketler önerinin kartının altında küçük kartlar. Stok'un teklif sayısı paket satırlarını
saymaz. Görevlendirme postası (`kalemSatiri`) saha metnini numaralı paketleriyle tek hücrede tutar.
Test `testler/oneri-saha.cjs`.

Her saha paketinin kendi masası ve paket türü (kullanıcı; `SahaPaketi.tur`, `bicim`; `saha.ts → sahaPaketTuru`): formda,
paketin düzenlemesinde ve "İşlemler" penceresinde (Stok'tan da; hemen kaydedilir) iki seçim; seçilmezse önerininki
geçerli ve öneriyle birlikte değişir. Stok'ta paket satırının yayın yeri ve rengi kendi masasından (`paketYayinYeri`,
önerinin programı geçmez), türü strap'in altında; görev postasında seçilen satırın sonunda parantezle. Kabul edilen
paket görev kesinleşince o masada ayrı iş (aşağıda, Ayrı işler). Test `testler/saha-paket-turu.cjs`.

Saha paketlerinin tek tek revizyonu (kullanıcı: saha görevinde gönderilen paketler tek tek düzeltilip
güncellenemiyordu; revize edilsin, muhabire dönüp güncelleme istensin; planlamacı ekstra not iletsin, bazılarını
reddetsin; bu paketlerin saha görevi etiketi olsun). Önerinin durumu ve plandaki ya da
Stok'taki yeri değişmez; yalnız `Oneri.saha.paketler[i]` değişir (kural kısıtlı kişiye durumu aynı kalan
öneriyi yazdırıyor, kural değişmedi).
- Planlama (önerinin düzenleme yetkisi, `sahaPaketiDuzenleyebilir`): Stok tablosunda paket satırının strap,
  işleme, görsel hücresi çift tık/Enter'la (`TabloSatiri.sahaAlt.indeks` paketin dizideki yeri; boş paket
  atlandığı için numara ayrı; işleme `islemeFikri`'ne yazılır), öneri sayfasında (`SahaGoster oneriId`) her
  pakette "Düzenle". "Daha sonra belirlenecek" pakete strap yazılınca belirlenmiş olur (`saha.ts →
  sahaPaketiYaz`; boş strap ve sınırı aşan kabul edilmez). Eylem `eylemler.ts → sahaPaketiKaydet`, hareket
  `sahaPaketiDuzenlendi` (muhabirin zilinde).
- İşlemler tek pencerede (`SahaPaketPenceresi`; satır kalabalık olmasın): Stok'ta seçili önerinin paket
  satırında (telefonda paket kartında) "İşlemler", öneri sayfasında her pakette "Düzenle" ve "İşlemler".
  Yetki `sahaGuncellemeIsteyebilir` (muhabiri olan, reddedilmemiş, masanın gizli önerisi olmayan öneri).
- Pencerenin düzeni (kullanıcı): üstte Kabul ve Reddet, altında paketin masası ve türü (planlamacı da belirler, hemen
  kaydedilir), en altta isteğe bağlı "Muhabire": güncelleme iste ya da not ilet. Hiçbiri öbürünü zorunlu kılmaz.
- "Kabul": `SahaPaketi.onay`, basınca hemen; yeniden basınca geri alınır, reddi kaldırır, açık güncelleme isteği
  kalır. Stok satırında ve öneri sayfasında "Kabul edildi", muhabirin Önerilerim'inde "n paket kabul edildi";
  hareket `sahaPaketiKabulEdildi` (zil), telefon `sahaKabul`. Görev kesinleşmeden yalnız karar.
- Ayrı işler (kullanıcı: kabul edilen her saha paketi ayrı iş ve ayrı görevlendirme; `eylemler.ts → haftaliktanPaket`,
  `saha.ts → sahaIsleri`): saha görevi Stok'ta kabul edilip kesinleşince her "Kabul edildi" paket kendi paketi olur
  (`Paket.sahaNo`, `SahaPaketi.paketId`): başlığı, masası ve türü paketin, yeri mekan, muhabiri görevin; Haber de
  olsa stokta takip edilir ve görev "günsüz haber" sayılmaz. Kesinleşmeden sonra kabul edilenin işi hemen açılır; kabul
  geri alınır ya da reddedilirse başlamamış işi iptal olur, başlamışsa karar kilitli (paketin sayfasından). Paket düzeltilince
  üretime girmemiş işi de değişir (`sahaIsleriniEsitle`); önerinin kendi masası ve strap'i işlere geçmez. Kararsız paket
  varken görev Stok tablosunda kalır (`sahaKararsizi`). Tek tek kabul edilmiş paketi olmayan görev eskisi gibi tek iş,
  tek posta; öyle açılmış eski göreve dokunulmaz.
- Ayrı işin postası (`takdir.ts → sahaGorevEpostasi`; öbür stok görevlendirmeleri gibi tablolu, hücreleri düzeltilir ve pakete
  yazılır, `sahaTablosuKaydet`; kullanıcı): CC paketin kendi masasından. Masası Programlar olan pakette program formda,
  İşlemler'de, tabloda ya da postada seçilir (`SahaPaketi.programId`, `saha.ts → sahaProgrami`); CC, metin ve yayın yeri
  o programın. Masraf hücresinde ek masraf yalnız ilk giden postada kalem kalem, sonrakilerde "görevin kapsamında,
  masraf ilk postada" atfı. İlk, sıraya değil
  gönderime göre; listede seçilenlerin ilkinin önizlemesi masraflı. Masraf kaydı da tek işte (`oneriMasrafi`).
  Test `testler/saha-ayri-is.cjs`.
- "Güncelleme iste": not zorunlu. `SahaPaketi.istek` {not, kişi, an},
  hareket `sahaGuncellemeIstendi` (zil), telefon bildirimi `sahaGuncelle` (öneri sayfasını açar). Planlama
  isteği geri alabilir (`sahaGuncellemeIstegiGeriAl`). Stok'ta paket satırının durum hücresinde "Güncelleme
  bekleniyor", yanıttan sonra "Güncellendi · gün" (`SahaIstekRozeti`).
- Muhabir: Yapılacaklar'ın başında "Güncelleme istenen saha paketleri" (`saha.ts → sahaIstekleri`; sayı
  menüye ve kutucuğa eklenir), satır önerinin sayfasına gider; orada yalnız istenen pakette istek notu ve
  "Güncelle" (dört alan), "Gönder"le `istek` kalkar, `guncelleme` {kişi, an} yazılır, hareket
  `sahaPaketiGuncellendi`. İstek yokken muhabir paketi düzenleyemez.
- "Not ilet": `SahaPaketi.notlar` (eklenir, silinmez), muhabirden iş istemez; hareket `sahaPaketNotu`, telefon
  `sahaNot`; öneri sayfasında paketin altında herkese.
- "Reddet": gerekçe isteğe bağlı, `SahaPaketi.ret`; açık istek kapanır, paket düzenlenmez (önce ret geri alınır),
  öneri ve öbür paketler yerinde. Stok'ta satır yerinde soluk ve üstü çizili, "Reddedildi" (`TabloSatiri.sahaRet`);
  kopya, Excel, baskı (`ciktiSatirlari`; ortak masraf hücresi kalan paketlerle yayılır) ve görev postası
  (`sahaMetni`) almaz. Hareket `sahaPaketiReddedildi`, telefon `sahaRet`; "Reddedildi"ye yeniden basınca geri alınır (`sahaPaketiRetGeriAlindi`).
- Muhabirin Önerilerim'inde önerinin (plana girdiyse paketin) satırında "n paket reddedildi" ve "n paket
  güncelleme bekliyor" (kullanıcı: reddedilen paketi yalnız bildirimde ve önerinin sayfasında görüyordu;
  `Muhabir.tsx → SahaOzeti`); ayrıntı önerinin sayfasında.
- Etiket: saha paketinin Stok satırında ve telefon kartında strap'in önünde, muhabirin istek listesinde
  "Saha görevi" (`SahaEtiketi`; ekranda, çıktıda yok). Önerinin kendi satırında yok (onun saha başı var).
- Önerinin düzenleme formu (`sahaTemiz`) istek, yanıt, not ve ret alanlarını korur. Test `testler/saha-revize.cjs`.

Kolun ekrandaki adı "Masa" (`dil.ts → tur`). "Yeni öneri"
sayfasının başlığı yok, doğrudan form. Formda Next Day / haftalık ayrımı
yok: önerinin günü (`hedefTarih`) ve çok günlü etkinlikte isteğe bağlı
bitişi (`Oneri.bitisTarih`). Öneri, Planlama'nın çalıştığı hangi planın
günlerine düşüyorsa o planın etiketini alır (`oneriPlanlari.ts →
oneriEtiketleri`; saklanmaz, her an hesaplanır): açık Next Day planı
(`acikGunPlanlari`, `oneriGunde`), kesinleşmemiş haftalık plan
(`oneriHaftada`), özel yayın günü. Karar verilmiş öneri (Next Day'e ya
da haftalık gündeme girmiş, `oneriYeri`) yalnız girdiği planın etiketini
taşır; gündemdeki öneri Next Day'e ayrıca eklenmez (kesinleşince
aktarılıyor), plandaki de gündeme. Öneri penceresinde ve ayrıntısında
"Plandan çıkar" / "Gündemden çıkar" (`eylemler.ts → oneriPlandanCikar`):
gelişmesi ve paketi (üretime girmemişse) silinir, onunla gelen muhabir ve
boş kalan başlık plandan kalkar, öneri "değerlendiriliyor"a döner. Plandan
gelişmesi ya da paketi silinen (gelişme sil, paket sil, başlığı çıkar)
öneri de öyle (`oneriBaglariniTazele`). Plana paketsiz girmiş öneriye
sonradan PKG eklenir (öneri ayrıntısında ve penceresinde "Paket önerisi
ekle", `eylemler.ts → oneriyePaketEkle`, `oneriyePaketEklenebilir`; Live
değil, paketi yokken): strap sorulur, paket gelişmenin başlığına
"değerlendiriliyor"da açılır, önerinin paketi olur, plandan çıkarınca o da
gider. Etiketler kartta, listede, ayrıntıda ve formun altında önizleme
olarak (`Tablolar.tsx → OneriPlanEtiketleri`, planın rengiyle); öneriler
sayfasında süzgeç (Bütün planlar / Next Day / Weekly / Özel yayın /
Plana düşmeyen). Next Day planının gelen önerileri yalnız o güne gönderilenler
(`oneriBuGunun`: plana girdiyse planın günü, yoksa önerinin ilk günü;
aralığa bakınca başka günlerin önerisi de çıkıyordu; Next Day etiketi ve
"Önerilerden al"ın "bu gün" ayrımı da bu kuraldan),
haftalık planınki haftasıyla kesişenler; gündeme eklerken gün aralığın
haftadaki ilk günüyle gelir. Çağrı bağı: önce aralıktaki Next Day
çağrısı, yoksa haftasının haftalık çağrısı. Eski haftalık öneri
(`Oneri.hafta`, `haftaGunu`; e-posta yanıtından ve haftalık ekrandan
girilen) olduğu gibi yalnız haftalık.

Etiket ile planın listesi tek kuraldan (`oneriPlanlari.ts →
oneriEtiketPlanlari`, haftalıkta `haftaninOnerisi`; "Bu haftaya gelen
öneriler" de onu kullanır): "Weekly" diyen öneri o planın listesinde.
Günü olan öneride hafta günden (`oneriHaftada`; `hafta` yalnız günü
olmayan eski öneride), ekranda 15–16 Kasım yazan öneri başka haftanın
`hafta`'sıyla listeye düşmüyordu. Etiketin ipucunda düştüğü plan, öneri
ayrıntısında etikete basınca o plan açılır (`OneriPlanEtiketleri bagli`).
Haftalık planın kimliği haftadan (`haftalikOlustur`, `hf-<Cumartesi>`):
iki tarayıcı aynı haftayı açarsa aynı belge. Test `testler/haftalik-oneri.cjs`.

Özel yayın etiketi yok: günü özel yayın gününe denk gelen öneri de
etiketlenmiyordu, özel yayının önerileri yayının içinde
(`ONERI_ETIKETLERI` yalnız Next Day ve Weekly).

Arşiv tek kural (`oneriPlanlari.ts → oneriArsivde`, `oneriSonGunu`;
saklanmaz, bütün sistemde aynı): günü geçen öneri ertesi gün güncel
listelerden kalkar (`ARSIV_GUNU` 0; günü 21'se 22'sinde). Takip arşive
düşmez: öneriye çevrilmeyen takip son gelişmesinden 2 gün sonra
(`TAKIP_SILME_GUNU`) sistemin açılış işiyle izleriyle silinir
(`eylemler.ts → eskiTakipleriSil`). Gün aralığın sonu, plana
girdiyse planın günü, günü yoksa geldiği gün. Açık paket öneriyi tutmaz
(kimsenin kapatmadığı eski onaylı paketler önerileri haftalarca güncelde
bırakıyordu); paketin takibi Paketler sayfasında, onay kuyruğunda ve
muhabirin "Senin sıran"ında. Reddedilen ve geri çekilen günü beklemez. Devreden stok teklifi günü geçince arşive düşmez (haftalik.md, Devreden teklif).

Günlük planı kaçıran öneri sonraki güne alınır (kullanıcı: toplantıdan sonra
gelen öneriyi öneriye tıklayıp bir sonraki güne alabilelim; `oneriPlanlari.ts →
oneriKacti`, `oneriSonrakiGunu`, eylem `oneriSonrakiGuneAl`, yetki
`oneriSonrakiGuneAlinabilir`): karar bekleyen (yeni, değerlendiriliyor, sonra),
günü olan, plana, pakete ve haftalık gündeme girmemiş, elle arşive
gönderilmemiş öneride, son günü geçmiş ya da o günün Next Day planı
onaylanmış/devralınmışsa, ⋯ menüsünde "… gününe al" (`data-oneri-sonraki-gun`,
gün maddede yazılı). Gün: son gününden sonraki, yarından erken olmayan, planı
onaylanmamış ilk gün; çok günlüde bitiş kalkar. Hareket
`oneriSonrakiGuneAlindi` (muhabire). Test `testler/oneri-sonraki-gun.cjs`.
Planlamacı elle arşive gönderir (`oneriArsiveGonder`, `Oneri.arsiv`);
arşivden çıkarma (`oneriArsivdenCikar`, `arsivdenCikarabilir`: hesap
yetkisi `arsivdenCikarma`) günü o andan saydırır
(`arsivdenCikti`), reddedilen/geri çekileni değerlendirmeye açar.
Düğmeler öneri ayrıntısında (`Oneriler.tsx → OneriKapiDugmeleri`), onay
sorularak; ret, plana ve gündeme ekleme de onaylı. Planlama ana sayfası,
menü ve yönetici paneli sayıları, "Önerilerden al" arşivi saymaz.

Öneriler sayfası (kullanıcı: karışıktı, plana giren öneri günü geçene dek
"güncel"de duruyordu, on durum çipi vardı; altı ajanla incelendi, birinci
aşama; `Oneriler.tsx → OnerilerListe`, kurallar `oneriSekmeleri.ts`): beş
sekme, varsayılan "Karar bekleyen" (yeni, değerlendiriliyor); "Muhabire
teklifler" (`teklif`; kullanıcı: "Sırası başkasında"nın içinde planlamacı
bulamıyordu; ana sayfanın "başkasında" sayısı onu da sayar, asistanın
`baskasinda`'sı da kapsar: kapıdaki araç tanımı değişmedi); "Sırası
başkasında" (düzeltme, birimin görüşündeki: `acikSoru`);
"Planda / gündemde" (`oneriYeri` ya da "plana eklendi": gündemdeki öneri
durumda "değerlendiriliyor" olsa da karar listesinden hemen kalkar); "Arşiv"
(`oneriArsivde`, kural aynı; `#/oneriler/arsiv` bu sekmeyle açılır; liste "Son 7
gün" ve "Daha eski", ana sayfanın arşiv kutusu ilk grubu sayar). Başlıkta açık
sekme ("Haber önerileri · Arşiv"; varsayılanda yalnız sayfanın adı). Takip
öneri sayfasında yok, ⋯'de "Muhabir takipleri · n". Durum çipleri ve
Güncel/Arşiv sekmeleri kalktı. Sayılar (sekme ve plan çipi) arama, masa ve
ülke süzgeçlerinden geçmiş listeden; boş sekme ve plan çipi çizilmez (karar
bekleyen ve seçili olan hep). Liste gün gruplarında (Bugün, başlamış çok
günlü dahil; Yarın; İleri günler; Zamana bağlı değil; `oneriGunGrubu`),
bekleyen talimat önde, sonra gün sırası; arşiv yalnız yenisi önce. Üstte tek
birincil "Öneri gir"; Gelen yanıtlar, Öneri çağrısı, Muhabire haber öner ⋯
menüsünde. Kol süzgecinin adı "Tüm masalar". Muhabir kendi ekranında
(aşağıda; kılavuzda `kl4g`). Test `testler/oneri-sekmeleri.cjs`.

Planlama öneriyi her aşamada düzeltir, plana eklendikten sonra da
(`eylemler.ts → oneriDuzenle`, yetki `oneriDuzenleyebilir`; muhabire
gönderilmiş teklif hariç): ayrıntıda ve plan ekranının öneri penceresinde
"Düzenle". Gönderenin yazdığı ilk düzenlemede `Oneri.ilkHali`'nde kalır
("Gönderildiği hal"). Plana eklenmişse gelişme ve paket de güncellenir,
ama yalnız plandaki metin hâlâ önerinin eski metniyse; havuzdaki başlığın
adına dokunulmaz.

Plana ve gündeme yalnız karar bekleyen öneri girer, eylem de sorar
(`eylemler.ts → plandaKarara`: ret, geri çekilmiş, düzeltmede, arşivde
değil). Muhabire teklif de karar bekleyen sayılır (kullanıcı: oradan
doğrudan plana eklensin): ayrıntıda ve listenin hızlı düğmesinde "Plana
ekle" / "Gündeme ekle" (`OneriGovde.tsx → teklifEklenir`), "Değerlendirmeye
al" ara adımı gerekmez; ret, düzeltme ve takip düğmesi teklifte yok (muhabir
reddedemez; vazgeçmek "Geri çek"). Açık haftanın gündemindeki öneri reddedilmez, düzeltmeye
ve takibe gitmez (`oneriPlanlari.ts → acikGundemde`; önce "Gündemden
çıkar"). `oneriDuzenle` devralınmış planın kaydına dokunmaz, paketi yalnız
taslakta tam, onaylıda yalnız metniyle günceller. Öneriden gelen gelişme
ya da canlıyı silmek karar yetkisi ister (`oneriBagiSilinir`; öneriyi
değerlendirmeye döndürüyor). Gelişme başka başlığa ya da متابعات'e
taşınınca PKG'si ve muhabiri de gider. "İzleriyle sil" ve temizlik
boşalan başlığı, önerinin muhabirini ve anılma kayıtlarını da kaldırır.

Eş öneri (`oneriPlanlari.ts → esOneriler`, `esBasliklar`): aynı muhabirin
aynı haberi iki kayıtta. Planlamacı muhabirin gönderdiğini kullanmayıp onun
adına elle yeniden girince doğuyordu: "plana eklendi" elle girilende,
muhabirin kendi önerisi "değerlendiriliyor"da kalıyor, "Plana ekle"
sürüyordu. Header Arapça normalleştirilip karşılaştırılır (aynısı ya da kısa
olanın anlamlı sözcüklerinin üçte ikisi; günleri bir haftadan uzak değil;
talimat, teklif, ret, geri çekilmiş ve "Başka plana da ekle" kopyası dışarıda).
Kendiliğinden birleştirilmez (istisna: aynı önerinin sistem ve çağrı postası
kopyası, posta-cagri.md "Aynı öneri iki yoldan"). Muhabir adına giriş formunda durum satırı
(`OneriFormu.tsx → EsUyarisi`); elle girilen eşi plana eklerken asıl öneri
onay sorusunda (`PlanaEkle`). Ayrıntıda "Aynı haber olabilir" ve "Bu öneriye
kat" (`Oneriler.tsx → EsOneriler`), öneriler sayfasında "N eş öneri" çipi
(`EsCiftleri`, `esCiftleri`); eylem `eylemler.ts → oneriBirlestir` (yetki
`oneriBirlestirebilir`: ikisini de düzenleyen ya da tam yönetici): kopyanın
gelişme, canlı, paket, haftalık kalem, yazışma, hareket ve takip satırları
asıla (muhabirin gönderdiği, `esAsili`) geçer, asıl karar bekliyorsa kopyanın
kararı da; durum kayda göre (`oneriPlanaGore`), kopya silinir, hareket
`onerilerBirlestirildi`. Muhabirin kendi gönderdiği daha yeni öneri katılınca metni
kaybolmaz (kullanıcı: "önceki benzer önerime kat" denince öneri kayboldu): başlık,
gelişme, paket başlığı, tarih ve öbür içerik alanları yeniden, asılın eski metni satırlara
not, bağlantı ve görseller birleşir, zaman yeninin; asıl arşivde, kopya değilse birleşen
öneri arşivden çıkar. Planlamacının elle girdiği kopya (`giren`) muhabirin metnini
değiştirmez. Test `testler/es-oneri.cjs`.

Plandakine bağlama (`oneriPlanlari.ts → baglanabilirKayitlar`,
`paketinOneriAdaylari`; eylem `eylemler.ts → oneriPlandakineBagla`): planlamacı
önerinin yerine planda doğrudan muhabir adına PKG ya da gelişme açınca öneri
"değerlendiriliyor"da kalıyor, muhabir aynı işi hem öneri hem görev olarak
görüyordu. Adaylar son 7 günün (`BAGLAMA_GUNU`) bütün Next Day planlarında,
onaylı ve devredilmiş de: öneriye bağlı olmayan, aynı muhabirin paketi ve
gelişmesi (başlığın muhabiri de), benzer başlıklı önce. Bağlamak kayda yalnız
`oneriId` yazar; plan, paketin durumu ve onayı değişmez, muhabire bildirim
gitmez; öneri kayda göre "plana eklendi" (`oneriPlanaGore`), hareket
`oneriPlandakineBaglandi`. Adaylar yalnız bugünün ve sonraki günlerin
planlarında (`BAGLAMA_GUNU` 0; kullanıcı: geçmiş planlara dokunulmuyor,
önce son 7 gündü). Önceki günden taşınmış dokunulmamış gelişme kopyası (`devir`; bağı kaynakta kalıyor) ve başlığı plandan kalkmış gelişme aday değil; öneri plandan çıkınca sonraki planlardaki dokunulmamış kopyaları (gelişme ve canlı, kimlik `turet` zinciri) da gider (kullanıcı: kaldırdığı öneri bağlama listesinde duruyordu; test `testler/bagla-kopya.cjs`). Önerinin ayrıntısında "Planda bu muhabirin
kayıtları" (`Oneriler.tsx → PlandakineBagla`), plandaki bağsız PKG satırında
benzer başlıklı bekleyen öneri varsa 🔗 (`BaslikKarti.tsx → PaketOneriBagi`);
Planlama (öneri değerlendiren) ve tam yönetici. PKG için plandaki öneri de
aday, iptal edilmemiş paketi yoksa (`paketBaglanabilirOneri`): öneri plana
gelişmeyle girip PKG'si muhabir adına ayrıca açılınca (eş öneri
birleştirmesinden sonra da) muhabir paketi öneriden ayrı satırda görüyordu;
gelişme bağlama yalnız plana girmemiş öneride.

Olay önerisi, muhabir sonra (kullanıcı: öneriyi illa bir muhabir adına girmek
gerekiyordu): Planlama'nın formunda muhabir seçiminin yanında "Muhabir sonra"
(`OneriFormDurumu.muhabirSonra`, `data-oneri-muhabir-sonra`; takipte değil). Öneri
muhabirsiz ve kaynaksız kaydedilir (`oneriGonder → muhabirSonra`), pencerede "Muhabir:
atanmadı" (`data-oneri-muhabirsiz`); ⋯ › "Muhabir ata" (`data-oneri-muhabir-ata`,
`eylemler.ts → oneriMuhabirAta`, yetki `yetki.ts → oneriMuhabirAtanabilir`: öneri
değerlendiren; muhabirsiz, kaynaksız, talimat değil, ret ve geri çekilmiş değil): öneri
o muhabirin adına girilmiş öneri gibi sürer (doğrudan görev, düzeltme, erişim listesi),
ülke muhabirin şehrinden, hareket `oneriMuhabirAtandi` muhabire. "Plana ekle"de muhabir
atanmamış öneriye zaten muhabir seçiliyordu. Test `testler/oneri-muhabir-sonra.cjs`.

Elle girilen öneride `giren` dolu. Plan ekranlarındaki "Öneri ekle" ile
öneri sayfası aynı formu kullanır (`oneri/OneriFormu.tsx`). Ekranda
kaynak her yerde `OneriKaynagi` / `OneriAvatari` ile gösterilir
(`bilesenler/Tablolar.tsx`); muhabir/talimat ayrımı elle yazılmaz.
Muhabir dışı kaynağın öneri çağrısıyla bağı ve geri dönüşü yoktur;
plana eklenince gelişmenin kaynağı önerinin kaynağı olur.

## Deneme sürecinin e-postayla takibi kalktı

- Deneme sürecinin e-postayla takibi kalktı (tasarım 9. bölüm): yerini
  görev ve "yapıldı" akışı aldı; kodu da silindi ("Takipteki haberlerim",
  "Tamamlandı", "Yalnız takip", ayar). Paketsiz eklemek zaten takip olarak.
  Eski kayıttaki izleri açılıştaki geçiş temizler (aşağıda). `Durum.
  geriBildirimAyari` ve öneri alanları (`takip`, `yalnizTakip`…) yalnız
  eski kaydı okumak için tipte.

## Yeni öneri düzenine geçiş. Kural

- Yeni öneri düzenine geçiş. Kural: eski düzende öneri kalmaz. Sistemin
  açılış işi (`eylemler.ts → eskiOnerileriCevir`, `App.tsx → yokla`) eski
  biçimde ne kaldıysa kendiliğinden çevirir (örnek veri de ilk açılışta);
  Ayarlar'daki elle geçiş kartı kalktı (kullanıcı).
  Kurallar `gecis.ts`. Öneri üzerindeki e-postayla takip izleri (`takip`,
  `yalnizTakip`, `takipBitis`, `takipBitiren`) silinir: plana paketsiz giren
  haber zaten takip olarak plandadır, paket "Yapıldı" ve onayla kapanır;
  eski "Tamamlandı" ve onu geri açan yol bu izlerle canlı kalıyordu. Eski
  takip kaydının ikinci yüzü olan "yeni" durumdaki takip türü öneri (eskiden
  açılış işi `takipOnerileriniAyikla` siliyordu) izleriyle silinir. "Sonra"
  değerlendirilecek öneri takibe (muhabirsizse değerlendirmeye); eski takip
  kaydı takipteki öneriye (`o-<takip>`, `takipId`; bitmiş takip arşivde,
  planda gelişmesi olan gelişmenin `oneriId` bağıyla "plana eklendi"),
  takip kaydı `gecti` işaretiyle bilgi olarak kalır, listelerde görünmez
  (`takipGorebilir`). İkinci kez çalışınca değişiklik yok; eski alanlar ve
  hareketler yerinde; tek hareket `gecisUygulandi` (açılışta kişisi `SISTEM`).
  Eski takip kayıtlarının ekranları ve eylemleri (kart, öneriye çevir, muhabire
  öner, takipten gelişme, düzelt/bitir/sil) silindi; `Durum.takipler` yalnız
  geçiş, kayıt temizliği ve eski hareketlerin metni için. Gerçek kipte eşitlenmeden
  pasif; önce yedek kartı.

## Muhabire geri bildirim

- Muhabire geri bildirim (`geriBildirim.ts`, `oneri/GeriBildirim.tsx`):
  toplu "geri dönüş" düğmesi yok; her öneride değerlendirme bölümünden,
  karar verilmiş muhabir önerisinde. Şablondan e-posta (Outlook taslağı /
  mailto, CC ve BCC'li); metin, alıcılar ve not pencerede değişir.
  Şablonlar (onaylandı, reddedildi, sonra; `{muhabir} {header} {strap}
  {plan} {gerekce} {not}`) Ayarlar › "Muhabire geri bildirim"de
  (`Durum.geriBildirimSablonlari`, boşsa varsayılanlar; yetki
  `geriBildirimSablonuDuzenler`). Planlama CC'de sabit (kullanıcı): kutunun üstünde kilitli, taslağa kendiliğinden
  eklenir (`geriBildirim.ts → planlamaAdresleri`: son çağrının Kime'si); posta Outlook'ta açıldığından kapının grup
  CC'si buraya hiç gelmiyordu. Görev postalarında da aynı adres sabit (posta-cagri.md).

## Plana eklendinin tek doğru kaynağı plandaki kayıt

- "Plana eklendi"nin tek doğru kaynağı plandaki kayıt
  (`oneriPlanlari.ts → oneriPlanKaydi`): önerinin gelişmesi, canlısı ya da
  iptal edilmemiş paketi, var olan Next Day planında. Önerideki durum,
  `planId`, `planTarihi`, `paketId` kopya (kısıtlı muhabir planı okuyamıyor,
  ekranı öneriden okuyor); `oneriPlanaGore` kopyayı kayda göre kurar,
  sistemin açılış işi `onerileriPlanlaEsitle` kaymış kopyaları yazar
  (plana girip çıkan öneri planda dururken "değerlendiriliyor" kalıyor,
  muhabire onay gönderilemiyordu). Kaydı kalmamış "plana eklendi"
  değerlendirmeye döner, kesinleşmiş haftada kabul ya da plansız paket
  hariç (`oneriPlansizKabul`); teklife dokunulmaz. `oneriYeri` ve geri
  bildirim kayda bakar. Yeni öneri akışının (tasarım belgesi, dört aşama)
  ilk adımı.

## Geri almada aşama seçimi ve ikinci plana kopya

- Geri almada aşama seçimi ve ikinci plana kopya (tasarım 2c; öneri
  ayrıntısındaki `OneriKapiDugmeleri`, onaylı):
  - "Geri al" (hesap yetkisi `geriAlma`): dönülebilecek geçerli önceki aşamalar sorulur
    (`oneriPlanlari.ts → oneriGeriHedefleri`: plandaki/gündemdeki,
    reddedilen ve eski "sonra" değerlendirmeye ya da takibe; takipteki ve
    düzeltmedeki değerlendirmeye; takip muhabirsiz ve talimatta yok).
    `eylemler.ts → oneriAsamayaDon` plandaki kayıtları plandan çıkarmayla
    aynı kuralla kaldırır (`plandanCikarilmis`, `oneriPlandanCikar` da onu
    kullanıyor; üretime girmiş paket varsa durur), ret gerekçesini siler;
    plana girmeden görevlendirilmiş önerinin plansız görev paketini de geri
    alır (kullanıcı: Programlar için görevlendirdiği öneride aşamayı geri aldı,
    "Programlar · Görevlendirildi" kalıyordu, ⋯'de "Muhabiri görevlendir"
    çıkmıyordu: paket planda olmadığı için dokunulmuyor, canlı kaldığından öneri
    görevli sayılıyordu): başlamamış paket iptal, muhabire ve masaya
    `paketIptal` (`gorevPaketiniIptal`), üretime ya da sonuca girmişse durur;
    bu düzeltmeden önce geri alınıp paketi canlı kalanları sistemin açılış işi
    geri alır (`geriAlinanGorevleriTemizle`: görevden sonra geri alma hareketi
    varsa, arada mesaj gelse de; önce yalnız son hareketine bakıyordu, muhabir
    yazışmaya yazınca atlanıyordu; başlamışsa öneri "plana eklendi"ye döner). Test `testler/gorev-geri-al.cjs`;
    tek hareket `oneriAsamayaDondu` (`veri.sonuc` hedef), muhabire bildirim.
  - "Başka plana da ekle": öneri ikinci plana girecekse çoğaltılır
    (`oneriKopyala`): kopya değerlendirmeden başlar, `kopyaKaynagi` asılı
    gösterir; plan bağı, takip, satırlar, arşiv, geri bildirim geçmez.
    İkisi ayrıntıda "Bağlı öneriler"de (`BagliOneriler`).
    Plana ekleme formu (`PlanaEkle.tsx`) haftalık öneride de (haftası olan, günü olmayan) o
    haftanın açık Next Day planlarını sunar, üstte Next Day / Weekly seçimi (kullanıcı: kopya
    asılın haftasını taşıyor, form yalnız Weekly gündemini sunuyordu; Next Day'e istenen gün
    Weekly'nin gün gündemine giriyordu). Varsayılan hedef haftalık öneride Weekly, kopyada
    (`kopyaKaynagi`) Next Day. Test `testler/kopya-plana.cjs`.

## Muhabirin takipleri

- Muhabirin takipleri (`ekranlar/Takipler.tsx`, `#/takipler`): muhabirin
  izlediği güncel konu (olay, toplantı, etkinlik). Muhabir menüsünde
  "Takiplerim"; Planlama ve Yönetim'de "Muhabir takipleri",
  muhabirin profilinde de (`ProfilTakipleri`). Kılavuzda `kl2b`.
  Takip önerinin aşaması (durum `takip`; tasarım belgesi, 2b): yeni takip
  ayrı kayıt değil öneri. Muhabir Takiplerim'deki "Yeni takip"ten
  (`takipKaydet`) ya da öneri formunda haber türü "Takip"le (`veri.ts →
  TAKIP_BICIMI`, `BICIMLER`'e girmez; Strap sorulmaz, takip türü
  `Oneri.takipTuru`) açar; `oneriGonder` doğrudan `takip` durumunda açar,
  çağrıya bağlamaz, hareket `takipEklendi`. Planlama değerlendirmedeki
  muhabir önerisini "Takip olarak kalsın"la, teklifi "Takibe al"la buraya
  alır (`oneriDurum(…, "takip")`, hareket `oneriTakibeAlindi`, muhabire);
  "Sonra değerlendirilecek" düğmesi bunun yerinde kalktı (eski "sonra"
  kayıtlar rozetle duruyor). Muhabir metni değiştirmez, öneri ayrıntısında
  altına tarihli gelişme satırı ekler (`Oneri.satirlar`, `takipSatiriEkle`,
  `yetki.ts → takipSatiriEkleyebilir`: takipte ya da takip türü plana
  girdikten sonra; `Oneriler.tsx → TakipSatirlari`, yenisi üstte;
  Planlama'ya `takipSatiriEklendi`). Arşiv günü son satırın günü
  (`oneriSonGunu`): son satırdan 2 gün sonra silinir. Takiplerim ve plan
  ekranlarının "Muhabir takipleri" penceresi takip önerilerini
  (`Takipler.tsx → takipOnerileri`, `TakipOnerileri`) eski takip
  kayıtlarının yanında gösterir; sayılar ikisini toplar. Pencerede kartta
  "Plana ekle" (`PlanaEkle`, o planla): takip paketsiz gelir, istenirse PKG
  işaretlenir (adı strap, yoksa takibin konusu; `oneriPlanaEkle`).
  "Öneri ve takiplerden al" adaylarında da (`gelismeOneriAdaylari`).
  Paketsiz (canlısız) giren önerinin "Plana eklendi" notunun ve rozetinin
  yanında "Gelişme olarak · paketsiz" (kullanıcı: paket olmadığı belli
  değildi, haber türü "PKG" de görünüyordu; `OneriKarti.tsx →
  PlanaEklendiNotu`, `Tablolar.tsx → OneriDurumRozeti`; muhabirin ekranında
  da). Test `testler/oneri-paketsiz.cjs`.
  Plana paketsiz (canlısız) giren her muhabir haberinde hareket
  `veri.takip` (`eylemler.ts → oneriPaketsizGirer`): muhabire "takip olarak
  plana eklendi; paket beklenmiyor"; "Plana ekle" ve "Önerilerden al" onay
  sorusunda bunu söyler (`takipPaketsizOnay`). Muhabir dışı kaynakta
  "Takip" yok.

## Plan ekranlarında

- Plan ekranlarında (Next Day, haftalık) gelen öneri müstakil kart
  (`oneri/OneriGovde.tsx → OneriListesi`, kart `OneriKarti.tsx`).
  Kullanıcı kartı ve pencereyi karışık, yer kaplayan buldu, örnek verdi;
  iki planlamacı ve iki tasarımcı ajanla tekrarlar ayıklandı:

### Kart üç satır

- Kart üç satır: başlık (önerilen paket, yoksa Header; iki satırda kesilir)
  ve tek durum rozeti; bilgi satırı (`OneriMetaSatiri`: kısa gün, plan
  etiketi, ülke, haber türü, saha, birim görüşü rozeti; plana girmişse
  etiket ve gün yerine yeşil "Plana eklendi · plan gün · başlık",
  "plana eklendi" rozeti o zaman çizilmez, `OneriDurumRozeti planaGizle`);
  avatar, kaynak (giren yok, `OneriKaynagi girensiz`), geçen süre ve
  hızlı karar: "Plana ekle" / "Gündeme ekle" ve ret simgesi
  (`data-oneri-ekle`, `data-oneri-hizli-ret`; kullanıcı ikisini istedi).
  Kol rengi yalnız şeritte, adı ipucunda. Gelişme, arka plan haberi,
  gerekçe, yapay zeka rozeti ve silme kartta yok (kullanıcı kararı).
  Liste görünümü (`OneriSatiri`) aynı bilgi tek satırlık başlıkla.

### Karta basınca tek pencere

- Karta basınca tek pencere (`OneriAyrinti`; ayrıntı sayfası ve öneriler
  sayfasının penceresi de aynısı, önce plan ekranındaki ayrı ve eksikti:
  birim görüşü, takip satırları, eş öneri yoktu): başlık ve rozet, altında
  bilgi satırı; katlanır bölümler (`data-oneri-bolum`): Özet (açık; şimdiki
  düzeltme notu ya da gerekçe, "Düzenle", Header, gelişme, takip
  satırları ve materyal: işleme fikri, görsel işleme, ilk hali, orijinal
  e-posta; kullanıcı: ayrı "Materyal" bölümü özeti tekrar ediyordu), Plan ve öneri (gün ve etiketler, plan, dosya, paket, kol,
  saha, kaynak, giren, kanal ve geliş; eş, bağlı ve plandakine bağla;
  bunlardan biri varsa açık), Değerlendirme (yapay zeka, birim görüşü,
  önceki düzeltme, gerekçe, geri bildirim, arşiv), Yazışma · n, Hareket
  geçmişi · n. Boş bölüm çizilmez (CSS `:has`). Ayrıntı sayfasında
  bölümler açık. Altta (`data-oneri-alt`; sayfada başlığın altında)
  kişi (ad, "Muhabir · şehir"), ⋯ menüsü, "Plandan çıkar", "Paket önerisi
  ekle", "Reddet" ve "Plana ekle". ⋯: birimin görüşüne sun, teklifte
  değerlendirmeye/takibe al, değerlendirmeye al (Next Day'de), düzeltmeye
  gönder, takip olarak kalsın, Weekly'de değerlendir, başka plana ekle,
  aşamayı geri al, geri çek, arşive gönder/çıkar, sil. Seçilen kararın
  formu bölümlerin üstünde (`data-oneri-mod`); açılınca forma kayılır
  (kullanıcı: telefonda "Gündeme ekle"ye basınca form yukarıda, görünmeden
  açılıyordu), fareli cihazda ilk alana odaklanılır, form açıkken alttaki
  karar düğmeleri gizlenir. Karttaki hızlı düğmeyle açılan form bitince
  pencere kapanır. Ayrı muhabir kartı ve süreç
  çizgisi kalktı (durum rozetinin ve adın tekrarı). Plan ekranı kendi
  ekleme formunu verir (`ekleFormu`).

### Next Day'de başlık seçenekleri bütün havuz değil

- Next Day'de başlık seçenekleri bütün havuz değil (`baslikSecimi.ts →
  ndBaslikSecenekleri`): planın kendi başlıkları ve bir önceki günün
  planlarındakiler ("Plana ekle" formu, plandaki "Başlık ekle"; Plana
  ekle'de önerinin kendi dosyası da). Yeni yazılan ad havuzda varsa o
  başlık kullanılır (`dosyaAc`, `baslikEkle`, `adiylaBaslik`); havuz tek.

### Plana ekleme formu

- Plana ekleme formu (`oneri/PlanaEkle.tsx`) önerinin bağlı olduğu
  başlıkla, yoksa plandaki aynı adlı başlıkla, o da yoksa önerinin kendi
  Header'ıyla yeni başlıkla açılır. Aynı
  ülkenin plandaki başlığı varsayılan değil: başka muhabirin haberi
  olabilir, fark edilmeden eklenen öneri onun başlığına giriyordu.
  Önerinin başlığı pasifse (listede yoksa) yine yeni başlık: seçici
  başka seçeneği gösterip kayıt görünmeyen başlığa gitmesin; haftalık
  gündem formunda da aynısı. Öneri penceresi ve ayrıntı sayfası öneriye
  göre yeniden kurulur (`key`), form bir öneriden ötekine iz taşımaz.
- Plana eklenen önerinin paketi (yeni PKG ya da bekleyen görev paketi) ve
  sonradan "PKG ekle"yle açılanı önerinin gelişmesinin altına bağlanır
  (`gelismeId`), Weekly aktarımı ve Next Day formu gibi: bağsız paket
  başlığın PKG bölümüne düşüyor, gelişme başka başlığa taşınınca onunla
  gitmiyordu. Eski paketler için toplu onarım yok: planlamacı paketi
  gelişmenin altından bilerek çıkarabiliyor.

### Next Day'in ve haftalığın gelen önerilerinde plana ya da…

- Next Day'in ve haftalığın gelen önerilerinde plana ya da gündeme eklenen
  öneri kalır, en sonda, altında "Plana eklendi / Gündeme eklendi · plan,
  gün · başlık" notuyla. Öneri plana kurumun düzeniyle
  girer: dosyanın (başlığın) altında "YER / gelişme" (gelişme önerinin
  açıklaması, boşsa Header; yer muhabirin şehri; `eylemler.ts →
  planMetni`, producer'lar planda kısaltıyor), paket önerisiyse "PKG"
  altında "YER / strap / muhabir" (`oneriPlanaEkle`, `oneriDuzenle`).
  Haftalık gündemde de aynısı (`oneriGundemeEkle`): kalem `yer` muhabirin
  şehri, `metin` açıklama, strap `HaftalikKalem.paketBasligi`; ekranda ve
  çıktıda paketli kalemde "PKG" ve "YER / strap / muhabir"
  (`bilesenler/Haftalik.tsx → kalemPaketli`), muhabir ve o biçim ayrıca
  yazılmaz. Next Day'e aktarılan paketin başlığı strap; kalem formunda
  paketli kalemde Strap alanı.

### Haber türü Live olan öneri plana paket değil canlı yayın…

- Haber türü "Live" olan öneri plana paket değil canlı yayın olarak girer
  (formda PKG yerine "Canlı yayın olarak ekle"; `oneriPlanaEkle → canliAc`):
  başlığın altında `CanliYayin` (konu strap, yoksa Header; yer muhabirin
  şehri; saat boş, çıktıda "TBC"), `CanliYayin.oneriId`. Paket önerisi
  doğsaydı çıktının "مباشر" bölümünde görünmüyordu. Plandan çıkınca,
  öneri silinince (temizlik) canlı da gider; canlıyı silmek öneriyi
  `oneriBaglariniTazele`'den geçirir. Ertesi güne taşınan canlıda öneri ve
  Weekly kalemi bağı kaynakta kalır, gelişmedeki gibi (`yarinPlaniniAc`;
  taşınan kopya öneriyi her gün "bugünün planında" tutuyordu). Weekly'de LIVE işaretli kalem de
  Next Day'e geçerken başlığın canlısı olur (`haftaliktanAktar`,
  `haftalikKalemId`, kimlik `cy-<turet>`); yalnız LIVE kalemden paket doğmaz.

### Üçüncü karar Düzeltmeye gönder

- Üçüncü karar "Düzeltmeye gönder": yalnız muhabirin önerisinde (talimat
  ve muhabir dışı kaynak değil), ne değişmesi gerektiği yazılmadan
  gitmez (`DuzeltmeFormu`, `eylemler.ts → oneriDuzeltmeIste`). Durum
  `duzeltme`, not `duzeltmeNotu` (ret `gerekce`'sinden ayrı). Sıra
  muhabirde: öneri ayrıntısında notu görür, "Düzelt ve yeniden gönder"
  (`oneriYenidenGonder`) aynı öneriyi günceller ve "yeni"ye döndürür;
  önceki hal hareketin verisinde. Kurallar `yetki.ts →
  oneriDuzeltmeyeGider`, `oneriYenidenGonderebilir`.

### İşin yazışması ve Anmalar

- İşin yazışması ve Anmalar (kullanıcı: muhabir görevlendirilen paketi için
  yazdı, Programlar'a bildirim gitti ama mesaj bulunamadı; yazışma yalnız
  önerinin penceresinde katlıydı; Posta'ya karışmasın; kurallar
  `mesajlasma.ts`, kart `oneri/Yazisma.tsx → IsYazismasi`): konu öneri, öneri
  pakete dönünce aynı konuşma sürer; önerisiz paketin konusu paket
  (`Mesaj.oneriId` ya da `paketId`, anahtar `konuAnahtari`: "o-…"/"p-…").
  Mesaj öneriden ayrı kayıt (`Durum.mesajlar`, gerçek kipte `mesajlar`
  koleksiyonu; erişim listesi önerinin ya da paketin muhabiri). Katılan
  (`konuKatilimcisi`): muhabir, öneriyi giren ya da talimatı veren, Planlama
  (öneri değerlendiren) ve tam yönetici, paket masanın takibindeyse ya da
  masa kolundaysa o masa (`konuMasasi` → `paketinMasasi`). Eylem
  `eylemler.ts → mesajGonder` (hareket `oneriMesaji`, `oneriMesajiGonder`
  sarmalı): bildirim öbür taraflara (`mesajAlicilari`; muhabir yazınca
  Planlama ve masa birim olarak, `veri.sahip` virgülle, `yetki.ts →
  bildirimAni`; öbürü yazınca muhabire ve yazanın birimi olmayan Planlama/masaya),
  bildirim konuşmanın kendisine götürür (`#/anmalar/<konu>`,
  `Hareket.tsx → useHareketKonusu`). Kart önerinin penceresinde ve paket
  sayfasında (katılımcıya ya da mesajı varsa). Anmalar sayfası (kullanıcı: önce "Mesajlar"dı; işin
  yazışması aslında anma, Mesajlar birebir yazışmaya geçti; `ekranlar/Anmalar.tsx`,
  `#/anmalar/<konu>`, `SAYFA_IZNI.anmalar` herkes; başında "Senden bahsedilen notlar",
  `AnildigimNotlar`):
  kişinin katıldığı konuşmalar en yeni mesaj önce, okunmamış kalın ve sayılı,
  Hepsi / Okunmamış (`useAdimDurumu`), sağda konuşma ve "İşi aç"
  (`konuSayfasi`); telefonda tek ekran. Menüde "Anmalar · okunmamış yazışma + görülmemiş anma"
  (Planlama'da Gelenler, masada İletişim, muhabirde İşlerim). Okunmamış kişiye
  bağlı harita `Durum.mesajOkunan` (`HARITA_ALANLARI`, kuralda `kendiAyari`,
  kısıtlı kişi kendi belgesini dinler; taban ilk kayıtta dün): konuşma ekranda
  göründüğünde okunmuş sayılır (`IntersectionObserver`; katlı bölümdeyken değil,
  `eylemler.ts → mesajOkundu`, izlemede ve eşitlenmeden yazılmaz; gözlemci eşitlenince yeniden kurulur,
  `useSunucuyaEsit`: yoksa yenilenip açık gelen konuşma her seferinde okunmamış dönüyordu, kullanıcı), yazan kendi
  konuşmasını okumuş sayılır. İş kartlarında mesaj simgesi
  (`bilesenler/MesajRozeti.tsx`: masanın İçerikler'i, Stok, muhabirin
  Yapılacaklar'ı; okunmamış sayısı vurgulu, basınca konuşma). Geri almaya
  girmez. Test `testler/mesajlar.cjs`.
  Kutu (kullanıcı: sayfa iş akışının devamlılığı için önemli ama düz ve vurgusuz; beş tasarımcı ajanın
  ortak önerisi; kurallar `mesajKutusu.ts`, saf): Hepsi/Okunmamış sekmeleri yerine sıra kimde üç bölüm:
  "Yanıt sende" (en uzun bekleyen üstte), "Karşı tarafta", katlı "Kapalı". Taraf ikidir, muhabir ve ekip
  (muhabir dışındaki herkes; `ayniTaraf`): ekipten biri yanıtlayınca konu bütün ekipte karşı tarafa geçer.
  Bekleme sondaki aynı taraflı mesaj dizisinin ilkinden; vurgu (`beklemeTonu`) yanıt sende 2 saatte amber,
  24 saatte kırmızı, karşı tarafta 24 saatte amber. Kapalı: "Yanıt gerekmez" (kişinin okuma kaydında
  `MesajOkuma.kapali`, son mesajın zamanıyla; yeni mesaj gelince kendiliğinden açılır; `eylemler.ts →
  mesajKonusuKapat`, `mesajOkundu` alanı korur), yalnız teşekkür ya da selamla biten (`eposta.ts →
  selamMi`) ve işi bitmiş, son sözü bizde olan konu. Satır: karşı tarafın avatarı, adı ve yeri (dış
  muhabirde şehir, ekipte birim), bekleme, Arapça başlık (`Icerik blok`, iki satır), işin çizgisi
  (`konuIsi`: tür [Öneri ya da biçim kodu], masa noktası, yolun mini çubuğu, aşama, kimde · süre, teslim
  yakınsa çip; süren pakette `muhabirDurumu`/`paketYolu`, öneride `oneriYolu`, kısıtlı kişide öneri durum
  rozeti), son mesaj (metin `dir="auto"`, `text-align: start`: Arapça her arayüz dilinde sağdan sola ve
  sağa yaslı). Okunmamış yalnız mavi (kalın başlık, sayı). Konuşmanın başında karşı taraf, büyük Arapça
  başlık, işin çizgisinin geniş hali, "Yanıt gerekmez" / "Yeniden aç", "İşi aç". `IsYazismasi` (her
  yerde): gün ayracı, aynı kişinin on dakika içindeki mesajları tek grup, açılıştaki bakışa göre "n yeni"
  çizgisi, baloncukta saat, yazma kutusunun altında bildirimin kime gideceği (`mesajAlicilari`), liste
  dibe kayar; Anmalar sayfasında (`olaylar`) konuşma başladıktan sonra işe düşen hareketler mesajların
  arasında ince satır. Okundu işareti, satır kaydırma ve hızlı metin çipleri bilerek yok. Test
  `testler/mesaj-kutusu.cjs`.
  Emoji tepkisi (kullanıcı: mesajlara emoji bırakılabilsin): balonun saat satırında çipler (emoji ve
  sayı, ipucunda kimler, kişinin kendisininki vurgulu, basınca kalkar) ve 😊+ (fareli ekranda mesajın
  üstündeyken) yerinde açılan altı emoji (`eylemler.ts → TEPKI_EMOJILERI`, `mesajTepkisi`; konunun
  katılımcısı, kendi mesajına da). Mesajın içinde değil, kişi başına mesaj başına ayrı kayıt
  (`Durum.mesajTepkileri`, `MesajTepkisi`, kimlik `t-<mesaj>-<kişi>`, koleksiyon `mesajTepkileri`):
  kural muhabire yalnız kendi adıyla belge yazdırıyor (`yazanGecerli`, düz `k`), başkasının mesajını
  değiştiremezdi; erişim listesi mesajınki. Kaldırmak emojiyi listeden çıkarır, kayıt kalır (muhabir
  "silindi" işareti yazamıyor). Hareket ve bildirim yok, okunmamışa ve kutuya girmez; temizlikte
  mesajla gider, eş öneri birleşince asıla geçer. Test `testler/mesaj-tepki.cjs`, kural `kurallar.mjs`.

### Mesajlar, kişiden kişiye

- Mesajlar, kişiden kişiye (kullanıcı: "Ayşe Ali'ye mesaj gönderebilsin"; kurallar `dogrudanMesaj.ts`,
  saf; ekran `ekranlar/Mesajlar.tsx`, `#/mesajlar/<kişi>`, `SAYFA_IZNI.mesajlar` herkes): işe bağlı değil,
  konu iki kişi. Solda konuşmalar (en yeni önce, okunmamış sayılı, `data-dm-konu`), arama ve "Yeni mesaj"
  (`data-dm-yeni`, kişi penceresi `data-dm-kisi-sec`); sağda konuşma (`data-dm-konusma`: gün ayracı, "n yeni"
  çizgisi, Ctrl/⌘+Enter gönderir, `useEsitYazis`); telefonda tek ekran. Kime yazılır `dmYazabilir`: etkin,
  hesabı olan başka kişi; kısıtlı kişi (dış muhabir, onay bekleyen) yalnız personele. Kayıt
  `Durum.dogrudanMesajlar` (`DogrudanMesaj`: yazan, kime, metin, zaman; koleksiyon `dogrudanMesajlar`,
  `eylemler.ts → dogrudanMesajGonder`): erişim listesi iki taraf, herkes "suz" kipinde yalnız kendi
  konuşmalarını dinler; kural catch-all'dan çıkarıldı, okuma `erisir`, açış yalnız kendi adıyla
  (`yazanGecerli`), tam yönetici de başkasının yazışmasını okuyamaz. Hareket yazılmaz (kullanıcı: maliyet;
  hareketleri her personelin tarayıcısı dinliyor, her mesaj açık bütün tarayıcılarda okuma yiyordu): alıcının
  zili gelen mesajdan, hareket biçiminde kurulur (`UstCubuk.tsx → gelenMesajlar`, `data-bildirim="dm-<id>"`,
  metni ve bağlantısı `Hareket.tsx`'in `dogrudanMesaj`ından; ilk sürümün hareketleri zilde ikinci kez
  çıkmaz). Telefona Web Push (genel anahtar açık ve alıcı abone ise): kapıda `POST /bildirim/mesaj`
  (`worker/src/bildirim.ts → mesajYuku`: başlık gönderenin adı abonenin dilinde, kapı kişi kaydından okur,
  taklit edilemez; metin mesajın başı; etiket `dm-<gönderen>`, aynı kişinin mesajları tek bildirimde,
  `sw.js → renotify` ile yenisi de çalar; kısıtlı kişi kısıtlı aboneye göndermez; mesaj başına bir kez,
  çağıran başına günde 300), tarayıcıda `bildirim.ts → mesajBildir`. Okunmamış işin yazışmasıyla aynı okuma
  kaydında (`mesajOkunan`, anahtar `d-<karşı kişi>`); menüde "Mesajlar · okunmamış" (`dmOkunmamisSayisi`).
  Görüldü (kullanıcı): alıcı konuşmayı görünce (`eylemler.ts → dmOkundu`, okuma kaydıyla tek yazış) karşının
  mesajlarına `DogrudanMesaj.goruldu`; yazanın son mesajının altında "Görüldü · saat" (`data-dm-goruldu`).
  Kural alıcıya yalnız bunu yazdırır (`dmJ`: j'den goruldu ayıklanınca eskisiyle aynı; `m` ve `k`
  değişmez); önce alıcı gönderenin metnini de değiştirebiliyordu. Test `testler/dogrudan-mesaj.cjs`, kural
  `kurallar.mjs`, kapıda `bildirim.test.ts`.

### Muhabire haber önerisi

- Muhabire haber önerisi (`muhabireOneriGonder`): Planlama (onun "gibi"
  çalışan birim de) ve tam yönetici (`yetki.ts → muhabireOneriGonderebilir`;
  Ayarlar'daki birim seçimi kalktı, kullanıcı: havada kalıyordu) öneriler sayfasından
  ya da muhabirin profilinden öneri gönderir. Öneri `yon: "muhabire"`,
  durum `teklif` ("Muhabire teklif"). Muhabir reddedemez; "Tamam, yaparım"
  der (kullanıcı: dönüş yolu yoktu; `eylemler.ts → teklifiKabulEt`, yetki
  `teklifKabulEdebilir`, bir kez) ya da yazışmada konuşur (`TeklifNotu`).
  Kabulde durum teklifte kalır (Firestore kuralı muhabire durum değiştirtmiyor;
  karar Planlama'da), `Oneri.teklifKabul` yazılır, hareket `teklifKabulEdildi`
  gönderene (`kime`; göndereni yoksa Planlama birimine), rozet "Muhabir kabul
  etti" (`data-oneri-teklif-kabul`), sıra Planlama'ya geçer (`oneriYolu`),
  muhabirin "Senin sıran"ından ve menü sayısından düşer. Test
  `testler/teklif-kabul.cjs`.
  Karar: kararı gönderen ya da Planlama verir
  (`yetki.ts → teklifKarariVerebilir`): Planlama doğrudan plana ya da
  gündeme ekler, değerlendirmeye alır (`oneriDurum`) ya da geri çeker (`oneriGeriCek`, durum `geriCekildi`, arşive). Muhabir
  de önerisini Planlama dokunmadıysa geri çeker (`oneriGeriCekebilir`:
  "yeni", elle girilmemiş, düzeltme istenmemiş). Öneriler sayfasını görmeyen
  gönderen önerisini ve yazışmasını muhabirin profilinde izler
  (`MuhabireOnerilenler`).

### Kart ya da liste kişinin seçimi, ana sayfa düzeni gibi…

- Kart ya da liste kişinin seçimi, ana sayfa düzeni gibi kayıtta
  (`Durum.oneriGorunumu`, `eylemler.ts → oneriGorunumuKaydet`); aynı
  tarayıcıda başka biri girince kendi seçimini görür, seçmeyen kart görür.

### Öneri penceresi kısa

- Öneri penceresi kısa (kullanıcı: aşağı çok uzuyordu): satırsız öneride
  "Gelişmeler" kartı yerine "Gelişme ekle" düğmesi, boş yazışmada "mesaj
  yok" satırı yok, bölümler katlanır, alanlar dar sütunda
  (`dialog.pencere .alanlar`).

### Öneriler sayfası

- Öneriler sayfası (`oneri/Oneriler.tsx → OnerilerListe`) da aynı seçimi
  izler: kartta karta basınca aynı pencere (`OneriAyrinti`), listede
  bugünkü tablo. Başlık kartındaki küçük liste bu kalıba girmez.

## Önerinin masaya sorulması

- Önerinin masaya sorulması (kullanıcı: ekonomi ya da programla ilgili
  öneriyi Planlama o birime iletir, "alırız" derlerse notlarıyla ya da öneriyi
  kendileri düzenleyerek, muhabiri Planlama görevlendirir; başka öneriyi de
  "işinize yarar mı" diye sorar). Kurallar `masaSorusu.ts`, ekran
  `oneri/MasaSorusu.tsx`: sorma formu önerinin ⋯ menüsünde ("Birimin
  görüşüne sun", `MasayaSorFormu`, `data-masaya-sor-ac`), durum bilgi
  satırında tek rozet (`MasaRozeti`: "Ekonomi · görüş bekleniyor"), soru
  geçmişi, yanıt ve görevlendirme Değerlendirme bölümünde (`MasaBolumu`).
  Kullanıcı: büyük kart yer kaplıyordu, Next Day ve Weekly'de çalışırken de
  yönlendirilsin; tek pencere olduğu için plan ekranlarında da var,
  eylemler `eylemler.ts → oneriMasayaSor`, `masaSorusunuYanitla`,
  `oneriGorevlendir`. Soru öneriden ayrı kayıtta (`Durum.masaSorulari`,
  `MasaSorusu`; yapay zeka görüşü gibi): masanın notu muhabirin ekranına girmez
  (yalnız görevlendirme postasında "رأي القسم", uretim-paket-sayfasi.md);
  kısıtlı kişi koleksiyonu dinlemiyor, kural okutmuyor, soru hareketleri
  (`MASA_HAREKETLERI`) muhabirin erişim listesine ve öneri geçmişine girmez.

### Planlama

- Planlama (öneri değerlendiren, tam yönetici) karar aşamasındaki muhabir
  önerisini (`SORULABILIR_DURUM`) Ekonomi, Program ya da Spor'a
  (`SORU_MASALARI`) notla iletir (`masayaSorabilir`; açık sorusu ya da
  görevi olmayan; "yeni" öneri "değerlendiriliyor"a geçer), masaya
  `oneriMasayaIletildi` (`sahip`). Tek açık soru; almayan masadan sonra
  başka masaya sorulur, geçmiş kartta. Soru da "görevlendirme bekliyor" da
  yalnız öneri karar aşamasındayken listede (`masaninSorulari`:
  `SORULABILIR_DURUM`; kullanıcı: birimin uygun bulduğu öneri
  Planlama'ca reddedilince "görevlendirme bekliyor" etiketiyle kalıyordu);
  "görevlendirme bekliyor" arşive düşünce kalkar, cevap bekleyen soru arşive
  bakmaz (elle arşive gönderilen hariç; kullanıcı: günü geçmiş öneri birime
  soruldu, birim hiç görmedi, "Görüş bekleniyor"da kaldı). Arşivdeki öneri
  sorulunca arşivden çıkar (`oneriMasayaSor`, `arsivdenCikti`, hareket
  `oneriArsivdenCikarildi`). Ana sayfanın birim görüşü sayısı da bu kuraldan.
  Test `testler/devreden-teklif.cjs`.

### Masa

- Masa (`masaYanitlar`, birimi ya da "gibi" çalıştığı birim) notla "Uygundur" /
  "Uygun değildir" (kullanıcı: "Alırız / Almayız" profesyonel durmadı; kart
  "Birim görüşü", düğme "Birimin görüşüne sun"); Planlama'ya `masaOneriyiAldi` / `masaOneriyiAlmadi`. Masa
  öneriyi sorulduğundan görevlendirilene dek düzenler (`oneriDuzenleyebilir`
  → `masaOneriyiDuzenler`). Öneriler sayfası masanın menüsünde yok; yalnız
  sorulan önerinin sayfası açık (`App.tsx`, `masaOneriyiGorur`). Masanın
  listesi masa sayfasının Öneriler bölümünde (aşağıda; eski `MasaOnerileri`
  kartı Paketler'de kaldı); Planlama'nınki
  "Birim görüşündeki öneriler" (`MasalardakiOneriler`) öneriler sayfasında.
  Orada liste açık durunca sayfa kalabalıklaşıyordu (kullanıcı): sayfanın
  üstünde eş öneriyle aynı sırada küçük çip ("Birim görüşünde N", `katli`,
  `.ust-cipler`), basınca liste altında açılır; yönetici panelinin "birim"
  sekmesinde kart olarak kalır.

### Alınan öneride Planlama Muhabiri görevlendir

- Alınan öneride Planlama "Muhabiri görevlendir" (`oneriGorevlendirebilir`,
  gün ileri tarih de): plansız görev paketi (yukarıda), öneriye bağlı
  (`oneriId`, öneri "plana eklendi", `oneriPlansizKabul`), kolu masanın,
  Strap önerinin; muhabire ve masaya tek `paketGorevVerildi`. Test
  `testler/masa-sorusu.cjs`.

### Doğrudan görev

- Doğrudan görev (kullanıcı: masaya sormadan da, plana eklemeden muhabire
  görev; sonra plana eklenince onaylı paket olarak girsin): önerinin ⋯
  menüsünde "Muhabiri görevlendir" (`data-oneri-dogrudan-gorev`, form
  `MasaSorusu.tsx → GorevlendirFormu`, eylem yine `oneriGorevlendir`: masa
  sorusu yoksa doğrudan yol). Yetki `yetki.ts →
  oneriDogrudanGorevlendirebilir`: ileri tarihe görev verebilen (Planlama,
  tam yönetici), karar aşamasındaki muhabir önerisi, masaya sorulmamış,
  planda ve açık haftanın gündeminde değil, canlı ve takip değil. Paket
  plansız onaylı görev paketi (stok, kolu önerinin), öneri "plana eklendi"
  (plansız kabul). Plana eklenince (`oneriPlanaEkle`, `oneriPlanlari.ts →
  oneriBekleyenGorevPaketi`) yeni PKG açılmaz: aynı paket başlığa onaylı
  girer, stoktan çıkar; formda PKG sorusu yerine görevli paketin satırı
  (`data-pe-gorevli`), öneri penceresinde "Plana ekle" o zamana dek durur.
  Test `testler/dogrudan-gorev.cjs`.

### Masa için görev

- Masa için görev (kullanıcı: birimin "Uygundur" dediği öneride doğrudan
  görevlendirme bulunmuyordu, yalnız Değerlendirme bölümünün içindeydi;
  Planlama haber merkezi için planladığı gibi Programlar, Ekonomi ve Spor
  için de planlar, onlar için görevlendirilen masanın sayfasında durur,
  takibi ve yayını masada): ⋯ menüsündeki "Muhabiri görevlendir" masanın
  aldığı öneride de (`oneriDogrudanGorevlendirebilir ||
  oneriGorevlendirebilir`). Formda "Kimin için" (`data-oneri-gorev-masa`):
  Haber merkezi (stok) ya da Programlar, Ekonomi, Spor; varsayılan birimin
  aldığı sorudan, yoksa önerinin masa kolundan (`oneriGorevlendir(…,
  masa)`). Masa seçilince paket stok değil masanın takibinde (`masaTakibi`,
  kolu masanın), masaya `paketGorevVerildi` (`sahip`). Masa sayfasının
  İçerikler'inde yeni ilk alan "Görevlendirilen" (`icerikDurumAlani →
  gorevli`: muhabire verilmiş, teslim bekleyen; sayfa dolu ilk alanla, önce bununla açılır), teslim
  edilince "Yayına hazır". Birimin yanıtı beklenmez (kullanıcı: Ekonomi'ye sorulmuş, "görüş bekleniyor"daki öneriye görev verilemiyordu; `oneriGorevlendirebilir` açık soruda da): görev soruyu geçer, masa varsayılanı sorulan birim, rozet "görevlendirildi". "Haber merkezi (stok)" seçimi `Paket.haberMerkezine` ile yazılır: birim "Uygundur" demişse
  açılış işi (`masaGorevleriniTakibeAl`) paketi masaya geri veriyordu. Ekonomi ve Spor'un paketi haftalığın gün
  gündeminde de (haftalik.md). Test `testler/masa-gorev.cjs`.

### Paket masanın takibine geçer

- Paket masanın takibine geçer (kullanıcı: masanın paketi Planlama'nın
  günlük ve haftalık planına girmiyor, masa yayınlıyor ve takip ediyor;
  `Paket.masaTakibi`, stok değil): Planlama'nın Stok'unda, Next Day "Hazır
  paketler"inde yok. Sonucu öbür paketler gibi (kullanıcı: Spor'un görev
  paketi eski düzenle "Yayınlandı / Yayınlanmadı" soruyordu; masanın yayın
  kararı bu pakette kalktı, `masaYayinKarariVerebilir` false): muhabir ya da
  onun adına Planlama "Yapıldı / Yapılmadı" der (`paketTamamlayabilir`), işaret
  "paket onayı" yetkilisinin onayına (`paketIsaretOnaylayabilir`, onay
  kuyruğu, "Sonucu girilmemiş", sabah hatırlatması), sonuç masaya da
  (`paketIsaretlendi` `sahip`). Onaylanınca tamamlandı ya da iptal; masa
  sayfasında Arşiv'de, süzgeçte yapılanlarla (`icerikDurumAlani`,
  `masaArsivi`). İptal ve "Tamamlamayı geri al" masada da. Eski yayın izli
  (`yayinlandi.masa`, `yayinlanmadi`) kayıtlar olduğu gibi okunur. Masa paketleri masa sayfasının İçerikler'inde, kapananlar
  Arşiv'de (aşağıda; eski "Takibimizdeki paketler" kartı ana sayfadan
  kalktı). Bu kuraldan önce görevlendirilmiş paketi sistemin açılış işi
  takibe alır (`masaGorevleriniTakibeAl`). Test `testler/masa-takibi.cjs`.

## Öneri görselleri

- Öneri görselleri (kullanıcı: muhabir öneriye görsel eklesin; Cloudflare kotasını
  patlatmasın, Drive'da kişi adına klasörde toplansın): `Oneri.gorseller`
  (`OneriGorseli`: Drive dosya kimliği; demoda küçültülmüş görselin kendisi), en çok
  `GORSEL_SINIRI` 4. Tarayıcı küçültür (1600 piksel, JPEG; `gorsel.ts`), kişinin
  Firebase oturum belgesiyle kurumun Apps Script web uygulamasına gönderir; betik
  belgeyi Google'da doğrular, "Plannersflow · Öneri görselleri / <kişi>" klasörüne
  yazar, bağlantıyla görülebilir yapar (betik ve Cowork promptu
  `belgeler/gorsel-apps-script.md`). Kapıya uğramaz. Adres Ayarlar › "Öneri
  görselleri (Google Drive)" (tam yönetici; `Durum.gorselAdresi`, genel ayar
  belgesinde, kural yalnız tam yöneticiye yazdırır; yalnız `script.google.com/
  macros/s/…/exec`); boşken "Görsel ekle" çizilmez. Formda `bilesenler/
  OneriGorselleri.tsx → GorselEkleAlani` (öneri formu; önerinin "Düzenle"si ve muhabirin "Düzelt ve
  yeniden gönder"i de, `KisaOneriFormu`, kullanıcı: düzenlemede görsel ekleme yoktu; `oneriDuzenle` ve
  `oneriYenidenGonder` görselleri yazar; klasör Planlama düzenlese de muhabirin, `klasor`), öneri penceresinin Özet'inde
  `GorselListesi` (basınca büyük hali). Test `testler/gorsel-bildirim.cjs`.

- Birim görüşünün soru ve yanıt notu (`MasaSorusu.tsx → MasaNotu`; kullanıcı: masanın yanıtı satırda
  "…" ile kesiliyordu, telefonda tamamı görünmüyordu): bilgi satırının altında kendi satırında, iki
  satıra kadar; basınca tamamı açılır, yeniden basınca kapanır. Test `testler/masa-notu.cjs`.
- Paket sayfasında da birim görüşü (`MasaSorusu.tsx → PaketMasaGorusu`, `PaketDetay.tsx`; kullanıcı:
  masaya sorulup görevlendirilen paketin sayfasında yanıt görünmüyordu): paketin önerisinin
  (`Paket.oneriId`) soruları ve yanıtları, salt okunur, başlığın altında; muhabire gösterilmez.

### Haftalık gündemdeki önerinin etiketi

- Haftalık gündeme eklenen öneri kayıtta "değerlendiriliyor" kalır (sekmeler ve karar bekleyen ona bağlı)
  ama rozeti "Haftalık plana eklendi" (kullanıcı: "Değerlendirme" kafa karıştırıyordu;
  `Tablolar.tsx → OneriDurumRozeti`, `data-oneri-haftalikta`): kalemi reddedilmemişse. "Değerlendirme"
  yalnız değerlendirmeye alınıp plana girmemiş öneride. Muhabir haftalık planı okuyamadığı için onun
  ekranında değişmez. Test `testler/oneri-haftalikta.cjs`.
- Öneri kartında durum rozeti kartın altında, kendi satırında, arayüz dili ne olursa olsun sağda (kullanıcı:
  başlık Arapça; üstte rozet başlığı daraltıyordu; `OneriKarti.tsx → .ok-durum`). Liste görünümünde yerinde.

## Plandaki kaydın önerisi (💡)

Kullanıcı: plandaki gelişme ya da paketin hangi öneriden geldiğini her
görünümde görmek istiyor. Öneriden gelen gelişme, PKG, canlı ve Weekly kalemi
her görünümde aynı çiple: amber "💡 Öneri · muhabir" (`OneriyiAc`, `.oneri-cipi`,
`data-plan-oneri`; yalnız simge soluk ve küçüktü, Weekly'de gözden kaçtı). Dar yerlerde (satırın araç şeridi, belge görünümü, klasik Next Day'in işlem sırası)
yazısız amber yuvarlak (`kisa`, adı ipucunda): yazılı çip şeridi genişletip alttaki satırı örtüyordu,
sürükle-bırakta hedef kapanıyordu: Next Day
klasik, serbest ve belge; Weekly klasik (eski "Öneri · kaynak" yazı bağı yerine) ve Modern,
serbest, belge ve toplantı. Basınca önerinin penceresi (`OneriAyrinti`) planın
üstünde açılır, sayfa değişmez. Serbest belgede simge bağlı satırın sonunda
(`serbest/KayitDugmesi.ts → oneriSimgeleri`; kayıttan öneriyi `planOnerisi`,
`haftaOnerisi` okur). Eski ve yeni tasarımda aynı; kısıtlı kişi görmez
(`useOneriSimgesi`). Temiz kopya ve baskıda yok. Test `testler/oneri-simgesi.cjs`.

### Plandaki kaydı silinen öneri

- PKG'si, gelişmesi, canlısı silinen ya da başlığı plandan çıkarılan öneri değerlendirmeye döner
  (`eylemler.ts → oneriBaglariniTazele`) ve kişinin eyleminde geçmişine "öneriyi plandan çıkardı (gün)" yazılır
  (`oneriPlandanCikarildi`, Planlama'ya bildirim). Kullanıcı: öneri geçmişinde "plana ekledi" görünüyordu ama planda
  yoktu, karar alınmamıştı; PKG silinip boş başlık çıkarılınca öneri iz bırakmadan dönüyordu. Sistemin eşitleme işi
  (`onerileriPlanlaEsitle`) hareket yazmaz.

