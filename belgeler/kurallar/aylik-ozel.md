# Aylık plan ve özel yayın

> CLAUDE.md'den bölündü (30 Kasım 2026). Bu alanda çalışmadan önce oku. Yerini yenisine bırakmış eski kararlar ayıklandı; kalan bölümler geçerli kuraldır.

## İçindekiler

- Aylık plan
- Yıllık plan
- Özel yayın
-   Plana ekle
-   Yeniden tasarım
-   Üst kısım PlanBasiKalibi
-   Sayfa Programlar'ın kalıbıyla
-   Sekmelerde bölümler
-   Kontrol listesi
-   Paket önerisi
-   Dış görevlendirme genel kayıtta
-   İlerleme ve yönetici panelinin sayıları kalem kalem…
-   Çıktı
-   Eski hazırlık maddeleri
-   Silme
- Özel yayında konuk listesi

## Aylık plan

- Aylık plan (`ekranlar/aylik/Aylik.tsx`, kurallar `aylik.ts`, eylemler
  `eylemler.ts → aylik*`): kurumun "الخطة الشهرية المتوقعة" şablonu. Takvimden
  ayrı (takvim not gibi), kesin plan ama bağlayıcı değil; Next Day'le bağı yok.
  - Hiyerarşi şablondan: ay planı → bölüm → olay → kapsam günü → satır
    (PKG / LIVE / WALK & TALK…). Bölümler: 1. ana kapsamlar (ayrı kayıt değil,
    `anaKapsam` işaretli olay; özet cümlesiyle), 2. öne çıkan olaylar ve
    etkinlikler (gün gün; olay ya da uluslararası gün, `AylikOlay.tur`), 3.
    görevlendirmeler (olayın `gorev`'inden türer; yurt dışı ve yurt içi ayrı).
  - "Plan" görünümü çalışma ekranı: üç numaralı bölüm, her birinin kendi "Ekle"
    düğmesi (türü eklendiği yer belirler), satıra basınca olayın tek düzenleme
    penceresi. Pencere şablonun başlıklarıyla alt alta: künye (kategori kodları
    dahil), önemi, önerilen kapsam (kapsam süresi `kapsamBas`/`kapsamBit`, gün gün
    satırlar), ekip, bağlantı ve not; boş isteğe bağlı bölüm "+"
    düğmesiyle açılır. Bağlantı birden çok (`AylikOlay.baglantilar`, "+ Bağlantı
    ekle"; ilk sürümün tek `baglanti`'sı `aylik.ts → olayBaglantilari` ile okunur,
    kaydedince listeye geçer); çıktıda "الرابط :" satırının altında her biri
    ayrı satırda (kullanıcı: başlığın yanında değil), sola yaslı (Latin
    harfli adres; `dir="ltr"`, Word'de de). Adım adım form denendi, ciddi plan gibi durmadı.
  - "Çıktı" görünümü şablonun kağıdı, her arayüz dilinde Arapça: gri bant
    başlık ve kırmızı kategori kodu, sarı tarih kutusu, "**" önem, التغطية
    المقترحة / مدة التغطية, الفريق المعتمد للتغطية, ayraç; sonda görevlendirme
    tablosu. Kopyala, Word, yazdır.
  - Onay Plan yetkilerinde (`ayOnay`, varsayılan Planlama yöneticisi); onaylı
    plan düzenlenmez, "Hazırlığa al" açar. Üst kısım `PlanBasiKalibi`: ‹ "Aylık ·
    ay" ›, "Sıradaki" kartında Hazırlanıyor/Onaylandı ve onay düğmesi
    (`data-ay-onayla`, `data-ay-geri-al`), altında Plan/Çıktı ve belge araçları.
  - Ekip özel yayındaki düzenle seçilir (kullanıcı: "tıpkı özel yayındaki ekip seçmedeki gibi"): görev
    satırları ve kişi kutucukları (`OzelEkip.tsx → EkipSatirDuzeni`, burada görev başına TBC işareti de).
    Kayıtta kişi kişi durur (`AylikOlay.ekip`), "المراسلون" `muhabir` koduyla, serbest görev adıyla
    (`aylik.ts → aylikGorevAdi`); çıktıda görev başına tek satır.
  - DEPLOYMENT kategori değil (kullanıcı): ekibin altında EXTERNAL DEPLOYMENT / INTERNAL DEPLOYMENT / LIVE / PKG tikle seçilir
    (`AylikOlay.isler`, `data-ay-is`), listede ve çıktıda ekibin yanında yazar. Deployment seçilince
    gidiş-dönüş açılır ve olay görevlendirme tablosuna girer. Live ve PKG, o türden kapsam satırı
    yoksa Weekly kaleminin biçimi olur. Eski kaydın `disGorev` etiketi Deployment okunur (`olayIsleri`);
    yıllık planda da yeni olaya verilmez.
  - Görevlendirme yurt dışı ve yurt içi (kullanıcı: External / Internal ayrımı): `AylikOlay.gorev.tur`
    ("dis" | "ic"), biri öbürünün yerine geçer. 3. bölüm ve çıktının tabloları türe göre ayrı
    (`gorevKumeleri`). Türü olmayan eski kayıt DEPLOYMENT yazar, türü seçilince değişir; yerden tahmin edilmez.
  - Kaydedilemeyen olayın sebebi yazılı (kullanıcı: hatanın sebebi yazmıyordu): günü onaylı aya düşen olayda
    pencerede "… planı onaylı" (`eylemler.ts → aylikKilitliPlan`, `data-ay-kilitli`), onay yetkilisine yanında
    "Hazırlığa geri al" (`data-ay-kilit-ac`; pencere açık kalır, sonra kaydedilir). Kaydet hep basılır: adı ya da günü
    eksikse onu söyler. Kayıt yazılmadıysa pencere kapanmaz. Takvimden aylığa almada da. Sunucunun
    reddi sebebiyle (yetki, günlük sınır, bağlantı; `App.tsx`, `trt-kayit-hatasi`). Test `testler/aylik-onayli-ay.cjs`.
  - DATE TBC (kullanıcı: aylık planda günler bazen kesin değil, takdiri): `AylikOlay.tarihTbc`,
    formda başlangıç ve bitişin yanında; yer, başlangıç, bitiş ve DATE TBC tek satırda dört kolon
    (`.ay-tarih-satiri`, dar ekranda iki). Listede, çıktıda ("(DATE TBC)"), Weekly'nin "Aylık plandan"
    bölümünde, Özel yayın önerisinde ve Weekly kaleminin notunda yazar. Test `testler/aylik-tbc.cjs`.
  - Weekly'de "Aylık plandan" bölümü (`haftalik/Ayliktan.tsx`, `haftayaDusenler`; kullanıcı, 29.12.2026: üstüne basınca
    aylıktaki ayrıntılar görünsün, aktarma sağlıklı olsun): haftayla kesişen olaylar; önce karar bekleyenler, sonra
    gündemdekiler (günleriyle), altta kapalı "Bu hafta alınmayacak" (`HaftalikPlan.aylikAlinmayan`, `aylikHaftaDisi`, geri
    alınır). Aylık plan onaylı değilse yazar. Satıra basınca olayın çıktıdaki kaydı pencerede (`aylik/OlayBelgesi.tsx`,
    çıktıyla tek kaynak; görevlendirme günleri ve basılan bağlantılar), "Aylıkta aç" (`#/aylik/<plan>/<olay>`). Ayrıntıyı
    aylığı görebilen ya da haftayı düzenleyen açar. Kalemde "Aylık" çipi (`AyligiAc`) aynı pencereyi açar.
  - "Gündeme ekle" o pencerede (`aylikOlayiGundemeEkle`): günler (kapsamı yazılmış günler, yoksa yalnız ilk gün işaretli),
    dosya (haftanınkiler, dosyasız, yeni), PKG / Canlı / Ekip (istenmeyen `HaftalikKalem.aylikHaric`; ekip istenmezse
    muhabir hareketi de açılmaz). Her gün ayrı kalem (kullanıcı onayladı: Next Day'e gün gün geçer). Gündemdeki olaya
    pencereden gün eklenir. Test `testler/aylik-haftaya.cjs`.
  - Olayın Weekly karşılığı (kullanıcı: aylıkta girilen bilgilerin haftalıkta karşılığı
    olsun, aylıkta değişen haftalığa da yansısın; `aylik.ts → olayKalemGunleri`,
    `olaydanKalem`, `olayHareketleri`): kapsam satırı olan her gün ayrı kalem, satırsız
    olayda haftaya düşen her gün (bitiş kaybolmasın). Metin açıklama + önem; PKG/LIVE/W&T
    biçimde, ilk PKG satırı paket başlığı; kayıtlı muhabir kalemde, TBC işaretle; ECONOMY
    türde. Muhabir dışı ekip ve kayıtta olmayan muhabir kalemin Teams'inde (kayıtlı kişi
    kimliğiyle, öbürü adıyla, TBC "TBC"; kullanıcı: aylık, haftalık ve günlük tamamen uyuşsun,
    notta kalınca Next Day'e geçmiyordu; Teams gelişmeye taşınır). Kalem alanı olmayanlar sarı
    notta, kurum kodlarıyla: olayın notu, öbür kapsam satırları, öbür kategoriler, kapsam
    süresi ("مدة التغطية: 20.12.2026 – 24.12.2026"), bağlantılar, kayıtlı kişisi olmayan
    görevlendirme. Görevlendirme ekipteki kayıtlı kişilere onaylı muhabir hareketi
    (`Gorevlendirme.aylikOlayId`). ECONOMY türlü kalem kesinleşince Ekonomi masasının paketi
    olur, Next Day'e girmez (masalar.md).
  - Eşitleme (`eylemler.ts → aylikKalemleriEsitle`; olay kaydı, silme ve gündeme ekleme): Planlama'nın Weekly'de yazdığı
    ezilmez (kullanıcı). Kalem olaydan en son alınan hali taşır (`aylikSon`); ondan farklı alan elle yazılmıştır ve kalır,
    öbürleri olaydan güncellenir (`aylik.ts → uclu`). Kalemin olay günü ayrı tutulur (`aylikGun`): başka güne taşınan kalem
    izlenir. Olaya sonradan eklenen gün kalem açar; seçilmemiş ya da silinmiş gün açmaz (`HaftalikPlan.aylikGunler`). Günü
    düşen ya da olayı silinen kalem karar bekliyor ve dokunulmamışsa kalkar. `aylikSon`'u olmayan eski kalemde neyin elle
    yazıldığı olayın kayıttan önceki halinden anlaşılır. Next Day'e aktarılmış ya da kilitli kalem olduğu gibi kalır. Olay
    gündemde değilse ya da görevlendirme kalkınca hareket de gider. Test `testler/aylik-weekly.cjs`, `aylik-haftaya.cjs`.
  - Aylık planla farklı (kullanıcı: aktarılmış ya da kesinleşmiş kalem aylıktaki değişikliği
    almıyordu; Weekly'de elle yazılan alan aylıkta da değişince de burada bekler, iki hal yan yana, "Benimki kalsın" farkı
    kapatır, `aylikFarkiKalsin`; yalnız Weekly'de değişen alan fark değil): bugün ve sonrasındaki böyle kalem olayın bugünkü haliyle karşılaştırılır
    (`eylemler.ts → aylikKalemFarki`: metin, yer, Strap, biçim, muhabir, ekip, not, gün; olay
    silindiyse bilgi). Weekly'nin her görünümünün üstünde "Aylık planla farklı" şeridi
    (`haftalik/AylikFark.tsx`, `data-hf-aylik-fark`); "Aylıktakini uygula"
    (`aylikFarkiniUygula`, hareket `aylikFarkUygulandi`) kalemin metnini, yerini, Strap'ini,
    ekibini ve notunu yazar; Next Day'deki gelişme (metin, yer, Teams) ve paket (Strap,
    açıklama) yalnız elle değiştirilmemişse (değeri kalemden geçtiği gibiyse) güncellenir.
    Next Day'e geçmişte gün, muhabir ve biçim elle (`ELLE_FARKLAR`: görev ve paket/canlı açar). Farkı yalnız ekip ve
    not olan kalem sistemin açılış işinde sessizce yazılır (`aylikBicimFarklariniEsitle`; ekip
    Teams'e geçince eski kalemler yalnız biçimden "farklı" görünüyordu). Kalemin notu Next Day
    gelişmesine geçer (`Gelisme.not`, nextday.md). Test `testler/aylik-uyum.cjs`.
  - "SPECIAL COVERAGE" etiketli olay Özel yayın sayfasında öneri
    (`ozelOnerileri`); "Özel yayın olarak aç" yayını açar (`aylikOlaydanOzel`),
    yayın kendi onayına (`ozOnay`) tabi.


## Yıllık plan

- Yıllık plan (`ekranlar/yillik/Yillik.tsx`, kurallar `yillik.ts`, eylemler `eylemler.ts →
  yillik*`; kullanıcı: aylık plana benzer, kurumun şablonu yok; yönetici takvimi aylık ve yıllıktan
  devşirilir): yıl → olay (`YillikPlan`, `Durum.yillik`, eski kayıtta yok). Sayfa `#/yillik[/<plan>]`,
  izin aylıkla aynı birimler; menüde Aylık'ın altında.
  - Olayda künye (ad, yer, kategori kodları, açıklama), önem, ana kapsam ve özeti, bağlantılar, not.
    Kapsam, ekip ve görevlendirme yok: aylığa alınınca aylıkta doldurulur. Zaman: gün ya da aralık,
    "Günü belli değil, yalnız ayı" (`yalnizAy`; tarih ayın ilk günü, bitişi varsa ay; ekranda ay adı),
    DATE TBC. Olay başladığı yılın planına girer.
  - Plan görünümü: on iki aylık yıl şeridi (ayda olay sayısı ve ilk iki başlık, basınca o aya), 1. ana
    kapsamlar, 2. ay ay olaylar. Çıktı aylığın kâğıdına benzer, Arapça: ana kapsamlar, sonra ay ay.
    Onay aylıkla aynı adım (`ayOnay`); onaylı yıl düzenlenmez.
  - Aylığa alma (`yillikOlayiAyligaAl`, `yillik.ts → yillikOlaydanAylik`): künye, önem, ana kapsam,
    bağlantı ve not aylık olaya geçer, olay bağlı kalır (`AylikOlay.yillikOlayId`; aylıkta "Yıllık"
    rozeti, yıllıkta "Aylıkta · ay"). Yalnız ayı belli olay ayın ilk gününe DATE TBC'yle yazılır.
    Yıllık sayfada düğme yalnız bu ay ve gelecek ay için; aylık sayfada o aya düşen, alınmamış yıllık
    olaylar "Yıllık plandan" kartında (`ayinYillikAdaylari`). Birkaç aya yayılan olay bir kez alınır.
    Yıllık olay silinirse aylıktaki hali kalır, yalnız bağı düşer.
  - Aylıktan yıllığa (kullanıcı 26 Aralık 2026: Ocak aylıkta planlanmış, yıllıkta görünmüyordu): yıllık sayfa ve
    çıktısı aylık planların olaylarını da gösterir (`yillik.ts → yilinOlaylari`). Kopya yazılmaz, her açılışta
    aylıktan okunur; "Aylıkta" rozetli satır aylık planı açar, orada düzenlenir. Aylığa alınmış olay aylıktaki adı
    ve günüyle. İki plana ayrı ayrı yazılmış aynı adlı, aynı aydaki olay bir kez (`aylikKarsiligi`).
- Plan sorumlusu (kullanıcı: plan başına tek kişi; aylık ve yıllığı yapan takvimden de sorumlu):
  `AylikPlan.sorumluId`, `YillikPlan.sorumluId`, sayfanın başında seçilir (`PlanSorumlusu`,
  `planSorumlusuAta`; plan yoksa açılır). Yönetici takviminin kartında ve eksik kalanlarda adı yazar
  (ana-sayfa-panel.md › Takvim).

## Özel yayın

- Özel yayın (`ekranlar/OzelYayin.tsx`, `#/ozel`, `#/ozel/:id`,
  `#/ozel/:id/cikti`; kurallar `ozel.ts`, eylemler `eylemler.ts → ozel*`,
  `nafize*`, `konuk*`): Planlama'nın denetiminde hazırlanır. Künye: başlık,
  gün (ya da `bitis`), genel planın Arapça paragrafı (`aciklama`).

### Plana ekle

- Next Day'de özel yayın Weekly'deki gibi (kullanıcı: aktif yayın Weekly'de görünüyor, Next Day'e yalnız
  canlı olarak geliyordu): bugün ve sonraki her yayın gününde, o günün devredilmemiş planında yayının adıyla
  başlık (`<plan>-oz-<yayın>`; havuzda aynı adlı dosya varsa o) içeriği olmasa da açılır, gün dolu olduğunda
  (günün planı, nafize ya da içerik; `eylemler.ts → ozelBasliklariKur`, `ozelGunuDolu`). Başlığın altında
  günün planı (yazıldığı gibi) ve ekip özel yayından okunur, kopyalanmaz (`ekranlar/OzelGunOzeti.tsx`; belgede,
  çıktıda, klasik planda). Nafize yayının başlığına bağlı
  (`ozelCanlilariEsitle`), özel yayın planındaki biçimde yazılır (kullanıcı; `OzelNafizeKaydi`: "0900G / yer",
  المذيع, الضيف, المراسلون, الملاحظة; özette "نافذة/نوافذ" alt başlığıyla): başlığın LIVE satırında, genel
  "مباشر"da (`NextDayBelge.tsx → genelCanlilar`) ve klasik planın canlı listesinde yok. Belgede ve klasik
  planda yanında yayının sayfası ve Newsdesk'in yapıldı/yapılmadı düğmeleri; düzenleme ve silme yayının sayfasında. Askıya alınan, plana eklenmeyen ya da boşalan yayının başlığı,
  planlamacının eklediği bir şey yoksa kalkar (`ozelBasliklariTemizle`); geçmiş günlerin planına
  dokunulmaz; yarına taşınmaz. Test `testler/ozel-nextday.cjs`.

- Plana ekle (kullanıcı: Planlama, Onay, Uygulama, Teslim, Yayına hazır aşamaları ve "Planı
  onayla" kartı havada kalan, ne işe yaradığı belli olmayan süreçlerdi, tamamen kalktı; aşağıdaki
  4. adımın aşamaları yerine): yeni yayın `OzelYayin.planaBekliyor` işaretiyle açılır (`ozelOlustur`,
  takvimden, aylık olaydan); işaret dururken içerikleri ve nafizeleri hiçbir plana geçmez
  (`ozelPaketleriEsitle`, `ozelCanlilariEsitle`), Weekly'nin özel yayın bölümü onu saymaz. ⋯ menüsünde
  ve masaüstünde başlıkta "Plana ekle" (`data-ozel-plana-ekle`, onay sorulur; `eylemler.ts →
  ozelPlanaEkle`, yetki `ozelPlanaEklenebilir`: özel yayını düzenleyen ya da `ozOnay`): işaret kalkar,
  yayın günlerinin Next Day planına ve Weekly'ye geçer, sonradan eklenen de kendiliğinden; eski düzenin onay bekleyen paket önerileri
  onaylanır; hareket `ozelPlanaEklendi`. İşaretsiz eski kayıt planda sayılır (`ozel.ts → ozelPlanda`).
  Künyede "Planda: Next Day <gün>…" (`ozelPlanlari`, `data-ozel-plan-durumu`) ya da "Plana eklenmedi";
  listede, yönetici panelinde aynı durum (aşama çubuğu kalktı). `ozelOnayla`
  yalnız asistan için duruyor, onaylayınca işareti de kaldırır. Test `testler/ozel-plana-ekle.cjs`.
- Askıya alma (kullanıcı: askıya alınınca bütün planlardan kalksın, yeniden etkinleşince kendiliğinden
  gelsin): ⋯ › "Askıya al" / "Aktif et" (kullanıcı: "Askıdan çıkar" yerine) (`data-ozel-aski`; plana eklenmiş yayında, `ozelAskiDegistirebilir`:
  düzenleyen ya da `ozOnay`; askıya alırken onay sorulur). `OzelYayin.askida` (`kisiId`, `zaman`);
  eylem `ozelAskiyaAl` eşitlemeyi çalıştırır, hareket `ozelAskiyaAlindi` / `ozelAskidanCikti`. Askıda
  yayın bugün ve sonraki günlerin Next Day planından çıkar (içerik, nafize, boş kalan yayın başlığı;
  `ozel.ts → ozelGunPlanDisi`), Weekly'nin bölümünde yok (`ozelPlanda`); geçmiş günlerin planı
  değişmez, içerik, görev ve kayıt silinmez. Aktif edilince eşitleme yerlerine koyar. Künyede,
  listede ve panelde "Askıda". Test `testler/ozel-aski.cjs`.

### Yeniden tasarım

- Yeniden tasarım (kullanıcı: özel yayın öbür planlarla tamamen uyumlu
  olsun; beş adım, onaylı öneri; içerikleri genel kayıtlarda, yayının
  kimliğiyle). 1. adım: masa listesinde "Özel yayın" (`IcerikTuru`
  `ozel`, sahibi Planlama, `TUR_ADI → turOzel`); öneri ve plan formlarında
  seçilmez (`veri.ts → SECILEN_TURLER`; paketi bir yayına bağlı). İçerik
  sekmesinde "Görevlendir" (`data-ozel-icerik-ekle`, `IcerikPenceresi`):
  muhabir (listede Output birimindeki kişiler de, adının yanında "Output";
  kullanıcı: Output'un prodüksiyonları; `Formlar.tsx → MuhabirSecici output`),
  Strap, yayın günü (`Paket.yayinGunu`, yayının aralığında,
  `ozelIcerikGunuUygun`), teslim günü (`sonTarih`, yayın gününden sonra
  değil; boşsa yayın günü), haber türü, not; `eylemler.ts →
  ozelIcerikGorevlendir` (yetki `ileriGorevVerebilir`: Planlama, tam
  yönetici) paketi onaylı, `gorev`'li, stokta açar, muhabire
  `paketGorevVerildi`. Plansız görev paketi gibi ilerler (muhabirin
  "Yapıldı"sı ve onay, üretim balonu: yerleşik şablon `u-ozel`, stokun yolu;
  `paketSablonu` özel yayın paketine önce onu). Kalıp posta (`takdir.ts →
  VARSAYILAN_OZEL_GOREV`, `ozelGorevEpostasi`; yer tutucular {yayin} {gun}
  {teslim}…) kendiliğinden gitmez (kullanıcı: görevlendirmede posta
  gitmesin, karttaki posta düğmesinde şablon olsun): içeriğin kartındaki
  posta düğmesi (yayının İçerik sekmesi ve Stok'un Special Coverage
  kutusu; `OzelYayin.tsx → ozelGorevSablonlari`, `StokKarti sablonlar` →
  `KisiIletisim sablonlar` → `IsPostasiPenceresi`) yeni posta penceresinde
  gövdenin üstünde "Şablon · Özel yayın görevi" (`posta/Posta.tsx →
  PostaSablonu`, `data-posta-sablon`): seçilince konu, metin, CC ve BCC
  şablondan; kişinin EWS kimliğiyle gider, iz `takdirBildirimi`
  (`ozelGorevPostasiGitti`, kartta "gitti"), demoda yalnız iz. Şablon
  yanındaki kalemle düzenlenip kaydedilir (`GeriBildirimSablonlari.tsx →
  TakdirFormu`, yetki `geriBildirimSablonuDuzenler`); Ayarlar › "Muhabire
  geri bildirim"de de PKG geri bildiriminin altında (`ozel-gorev`,
  `SABIT_SABLONLAR`). Eski düzenin paketi (öneri → onay → görevlendirildi →
  kendi teslimi) `veri.ts → eskiOzelPaket` (`ozelId` var, `gorev` yok): ayrı
  kurallar yalnız ona; yeni paket öbür paketlerin kurallarıyla. Eski "Paket
  talebi" düğmesi kalktı, var olan öneriler düzenlenir. Plansız açılmış
  görev (kullanıcı: asistan yayın için plansız paket görevi açmıştı, İçerik'te
  görünmüyordu) İçerik sekmesindeki "Var olan görevi bağla · n"
  (`data-ozel-gorev-bagla`) ile yeniden açılmadan yayına alınır
  (`eylemler.ts → paketiOzeleBagla`, `ozeleBaglanabilir`: ileri görev veren;
  plansız, görevli, masa takibinde ve hazırda değil): stoktan çıkar, yayın günü
  seçilen gün ya da TBC, teslim yayının son gününe çekilir, hareket
  `paketTeslimGunu` (`veri.bag`, `hrOzeleBaglandi`). Asistanda
  `ozelYayinlariListele`, `ozelIcerikGorevlendir`, `paketiOzeleBagla` ve
  `ozelGorevPostasi` (kullanıcı: "görevlendirme maili gönder" deyince asistan
  kendi postasını yazıyordu): kartın posta düğmesinin şablonu
  (`ozelGorevEpostasi`), konu ve metin onay kartında şablonla dolu, gidince
  `ozelGorevPostasiGitti`; kapıda `postaGonder`'in açıklaması onu gösterir. Test
  `testler/ozel-icerik.cjs`.
  Nafizenin alanları Next Day nafizesininkiyle aynı (kullanıcı: ikisi aynı olsun): formda başlangıç
  ve bitiş (`CanliYayin.bitisGmt`), konu ve konuk zorunlu değil (kullanıcı; yalnız gün), sunucular (`CanliYayin.sunucular`), muhabirler, konuklar ad ve sıfat ayrı
  (`nafizeKaydet(…, { sunucular, muhabirler, konuklar })`; var olan konuğun durumu kimliğiyle korunur, yenisi
  "aday"); kalemde ve çıktıda aynı kalın etiketli satırlar, başlıkta "16G-17G". Test `testler/ozel-nafize.cjs`.
  Birden çok muhabir (kullanıcı): Next Day ve Weekly formunda `Nafize.tsx → MuhabirAlanlari`; özel yayının nafize
  formunda Ekip'teki kişi kutuları (kullanıcı: "aynı ekiplerdeki düzen gibi"; sunucular da, saatli sunucu
  penceresi dahil: `sunucu` ile "Sunucular" kutusu en başta; `OzelEkip.tsx → EkipKisiAlani`: herkes
  seçilebilir, elle ad `CanliYayin.elleMuhabirler`'de, kimlikli alanlar değişmez, ekrana `nafizeMuhabirleri` yazar),
  satırda "**المراسل/المراسلون:** ad، ad" (`muhabirUnvani`). Next Day ve Weekly nafizesinde `muhabirler`
  (kişi kimlikleri); özel yayının canlısında ilk muhabir `muhabirId`'de kalır (canlıyı okuyan her yer onu
  okuyor), gerisi `ekMuhabirler`, bütün liste `veri.ts → canliMuhabirleri`: Muhasebe ve rapor işi her
  muhabire sayar, künye ve muhabirin "Şimdi"si hepsini gösterir.
  Ekip (kullanıcı: özel plana "Ekip ekle"): `OzelYayin.ekip` (`OzelEkipGorevi`: görev serbest Arapça metin,
  kişiler kayıtlı kişi ya da elle ad), Genel bakış'ta Ekip kartı ve penceresi (`ekranlar/OzelEkip.tsx`;
  görev seçiminde Plan ekibinin görev adları ve "Başka görev…"; kişi seçimi Next Day'in plan ekibinden
  ayrı, kutucuklarla, kullanıcı: Dış muhabirler, İç muhabirler, Output, Diğer; tıklanınca kişiler şehir
  ve birimle, adlar arayüz dilinde, kayıtta ve belgede Arapça; "Elle ekle" kayıtsız ad, yazılıp eklenmemiş ad da Kaydet'te girer (kullanıcı: aynı göreve ikinci kişi kabul edilmiyordu; `Satir.taslak`); `KisiKutulari`), tek yazış `eylemler.ts → ozelEkipKaydet`
  (`ozelDuzenler`; boş satır ve aynı kişi düşer). Satırların düzenleyicisi ortak (`EkipSatirDuzeni`): muhabir
  görevlendirme formu da aynısını kullanır (nextday.md, ekipli görevlendirme); muhabirin yayındaki yer kutusu
  yalnız özel yayında (`muhabirYeri`).
  Belge (`OzelCikti.tsx → OzelBelgesi`): bütün yayının planı kurumun şablonu (kullanıcı: "Özel
  yayının şablonu tam olarak bu şekilde", Word şablonu): başlık "خطة التغطية الخاصة <ad> (8-9 ديسمبر
  2026)", açıklama paragrafları; **الفريق الميداني** (ekip görevleri kalın etiketle girildiği sırayla,
  en sonda "المراسلون : yer / ad – yer / ad" tek satır); **مواد التغطية**: STING, هيدر, PANORAMA,
  PROMO (yalnız girilen malzeme ve içerik varsa PKGS; hepsi boşsa bölüm başlığı da yok, kullanıcı: veri verilmemiş başlık olmasın. Kaplama malzemeleri kutusundan: klip kodu yalnız girildiyse yazılır, STING ve
  هيدر yalnız başlık; not varsa altında), PKGS ("**YER /** strap / muhabir - 07
  ديسمبر", günsüzde TBC; altında paketin klip kodu (yalnız girildiyse; yer tutucu yok)), VIDEOWALLS (videowall
  türü), SCHEDULE (kutudan, boşsa TBC); **النوافذ** gün gün (altı çizili "08 ديسمبر 2026"; her nafize
  "**0800G** / yer", المذيع, الضيف, المراسلون, الملاحظة; kullanıcı: not ve muhabir boşsa satırı yazılmaz,
  konuk zorunlu değil, yoksa "الضيف: TBC"; `OzelCikti.tsx → OzelNafizeKaydi`, Weekly ve Next Day de aynı parçayı
  kaydın kendisinden okur, yayındaki değişiklik hepsine birden yansır).
  SCHEDULE (kullanıcı: Yapılacaklar'da; belgede ekibin altında, genel planın biçiminde): gün gün
  `OzelYayin.programlar` (gün → `ProgramSatiri[]`, saat GMT isteğe bağlı; `eylemler.ts → ozelProgramKaydet`,
  yetki `ozelDuzenler`, satırsız gün kalkar; `ozel.ts → ozelGunProgrami` saat sırasıyla). Yapılacaklar
  sekmesinde ilk kart (`OzelYayin.tsx → OzelSchedule`, pencere `SchedulePenceresi`). Çizim Next Day
  gelişmesinin Schedule'ı gibi (`OzelCikti.tsx → OzelScheduleSatirlari`): kalın "SCHEDULE", altında
  "**SAAT /** olay"; bütün belgede ekipten hemen sonra (birden çok günlü yayında gün tarihi altı çizili
  üstte), günün belgesinde, Weekly'nin gün bölümünde ve Next Day özetinde o günün satırları ekipten sonra
  (önünde boş satır). Grafik malzemesi SCHEDULE'dan (klip kodu) ayrı. Next Day çıktısı özel yayının
  başlığını boş saymaz (`ozelBasligininYayini`; yalnız günün planı, ekip ya da SCHEDULE olsa da görünür).
  Test `testler/ozel-schedule.cjs`.
  Grafik (eski adı Kaplama malzemeleri; `OzelYayin.tsx → KaplamaMalzemeleri`, kendi sekmesi, son
  kutucuk `#/ozel/<id>/grafik`; telefonda yatay tablo değil, alt alta kartlar `.ozel-malzeme-kart`; kullanıcı):
  Header (هيدر) en başta (kullanıcı; belgede şablonun sırası, STING önce), STING, PANORAMA, PROMO, SCHEDULE; satırında klip kodu, hazır, not, alandan çıkınca
  kaydedilir (`OzelYayin.malzemeler`, `eylemler.ts → ozelMalzemeKaydet`, yetki `ozelDuzenler`). Test
  `testler/ozel-malzeme.cjs`. Bölümler ve
  nafizeler arası boş satır gerçek paragraf (Word). Genel planda olmayanlar günün belgesinde
  (`gun`: sunucu vardiyaları, saatli paketler, dış görevlendirmeler, yapılacaklar, hazır/beklenen
  ayrımı). Test `testler/ozel-belge.cjs` (sayfanın kutucukları ve gün tablosu da).
  2. adım, nafize canlı yayın (kullanıcı: nafize canlı etkinlik biçiminde,
  saati sistemin öbür unsurlarıyla eş zamanlı; günün planına canlı eklemek
  gibi): nafize `CanliYayin` kaydı (`ozelId`, `konuklar`, `rezervasyon`,
  `yerHazir`; `eylemler.ts → nafizeKaydet`, `nafizeIsaret`, `nafizeSil`,
  `konukKaydet`, `konukSil`, yetki `ozelDuzenler`), saat GMT. Günün Next
  Day planı açıksa ona bağlanır, açılmamışsa `planId` boş bekler
  (`ozelCanlilariEsitle`: nafize kaydında, plandaki canlı düzenlemesinde,
  `yarinPlaniniAc`'ta ve sistemin açılış işi `ozelCanlilariniBagla`'da); günü
  değişen yeni gününün planına geçer, eski başlık bağı düşer. Next Day'de
  yayının başlığında aynı kayıt (yukarıda, Plana ekle; başlığı yoksa "مباشر"da özel yayının adı rozetle,
  `data-canli-ozel`), Newsdesk "yapıldı/yapılmadı" der, Muhasebe canlı olarak sayar; plandan silinmez
  (`canliSil` reddeder, düğme yok), yarının planına kopyalanmaz. Kayıt
  temizliği planı silince nafize kalır (bağı düşer), `kayipPlanlar` onu
  saymaz; özel yayın silinince gider. Durum kayıttan (`OzelYayin.tsx →
  nafizeDurumu`): yapıldı / yapılmadı, yoksa rezervasyon ve yer hazır;
  onay ve iptal aşaması kalktı (silmek iptal). Eski düzenin nafizesini
  sistemin açılış işi bir kez canlıya çevirir (`ozelNafizeleriCevir`, kimlik
  `cy-<nafize>`, iptal edilen gelmez, aşama işaretleri izden). Liste
  `ozel.ts → ozelNafizeleri`, hazır `nafizeHazir`. Test `testler/ozel-nafize.cjs`.
  3. adım, içerik planlarda (kullanıcı: paketler özel yayının uygulanacağı
  günün planına, haftalıkta haftalığa eklenecek; stokta "special coverage"
  olarak görülecek, takibi oradan da): yeni düzenin içeriği
  (`veri.ts → ozelIcerikMi`: `ozelId` ve `gorev`) stok paketi değil; yayın
  gününün Next Day planına yayının adıyla açılan başlığın (havuzda aynı adlı
  varsa o, `dosyaAc`; planda kimliği `<plan>-oz-<yayın>`) altında onaylı PKG
  olarak girer, plan açılmamışsa plansız bekler, açılınca bağlanır
  (`eylemler.ts → ozelPaketleriEsitle`, nafizeyle birlikte
  `ozelKayitlariEsitle`). Plandan silinmez (`paketSil` reddeder); başlık
  altında paket varken çıkarılamıyor. Stok'ta altıncı kutucuk "Special
  Coverage" (`#/stok/ozel`, `StokSayfasi.tsx → OzelKutusu`, kural
  `stokSayfasi.ts → ozelStokAlani`: süren / biten; yayının başlık satırı ve kartlar sağdan sola,
  kullanıcı: içerik Arapça, sağa yaslı; `.stok-ozel-baslik`, `.ar-kart`): yayın yayın, Stok'un
  kartıyla (aşama, kimde, teslim, muhabire ulaşma) ve "Üretime al" balonu;
  Üretim, Stokta ve Arşiv'de ikinci kez yok. Weekly'de salt okunur
  "التغطيات الخاصة" (`HaftalikBelge.tsx → HaftaOzelBolumu`; belge, çıktı,
  toplantı ve plan ekranında `OzelYayinBolumu`): yayın yayın, bütün olarak,
  özel yayının genel belgesinin aynısı (kullanıcı: "genel belgeyle aynı olsun";
  `OzelBelgesi` gün verilmeden, `.hf-ozel-yayin` içinde kâğıt çerçevesiz);
  karar kalemi değil. Gün bölümlerinde de (kullanıcı: rafa kalkmıştı, yeniden açıldı; planın genel biçemine
  uyumlu, bir bütün olarak): o güne düşen yayın gündemin dosyası gibi (`HaftalikBelge.tsx → GunOzelIcerikleri`):
  yayının adı dosya başlığı (h3); günün planı yazıldığı gibi, önüne yer eklenmez (günün planı yoksa
  genel plan, `ozelGunPlani`); varsa ekip (الفريق, muhabirler son satır); varsa içerikler planlandığı gibi (kullanıcı): yayın saati
  sırasında, saatsiz sonda, "PKG" / "PKG PROPOSAL" ile "0900G - YER / strap / muhabir", videowall ayrı "VIDEOWALLS"
  (`gunOzelPaketleri`, `gunOzelGruplari`, `gunOzelPaketYeri`; Modern ve AP görünümü aynı işlevlerden, AP'de yayın o günün
  kartı; Serbest belgede yayının bloğu belge kurulduktan sonra da gününe girer, `haftaOzelEkleri`, elle silinen geri
  gelmez; yayın günü TBC içerik yalnız alttaki bütün bölümde); varsa nafizeler, özel yayın çıktısının biçiminde (ekip ve nafize başlığından önce bir boş satır, başlıkla ilk satır arasında yok, nafizeler arasında var; Next Day özeti de böyle; `OzelNafizeKaydi bosluksuz`; kullanıcı; ortak
  `OzelCikti.tsx → OzelNafizeKaydi`: "SAAT / YER", المذيع, الضيف, المراسلون, الملاحظة); متابعات'ın üstünde, salt okunur. Plan ekranında öbür dosyalar gibi (kullanıcı: belgenin kâğıt biçimiyle kartların arasında bağımsız duruyordu;
  `Plan.tsx → GunOzelKutusu`): başlık satırında yayının adı ve yayının sayfasına bağlantı, içerik kartta
  (`GunOzelIcerikleri klasik`). Alttaki bölüm de kalır. Test
  `testler/ozel-weekly-gun.cjs`.
  Biten içerik (kullanıcı: özel yayının belgesindeki gibi) Next Day'de hazır raporlarda (التقارير الجاهزة),
  beklenenlerde değil: planın hazır listesine yazılmaz (yayın izi ve stoka geri alma stok paketinin kuralı),
  plan ekranında ve belgede gösterimde katılır (`NextDayBelge.tsx → ozelHazirlar`, `Bolumler.tsx`); taşınmaz,
  çıkarılmaz. Stok'ta rozeti "Hazır" ("stoka girdi" değil). Strap, açıklama, yer ve kod (slug) her aşamada
  (onaylı, üretimde, biten; planın günü geçmeden) düzeltilir (`eylemler.ts → paketMetniDuzenlenebilir`,
  `PaketMetniFormu`): Next Day'deki kalemden ve Stok kartındaki kalemden (`data-ozel-metni`). Test
  `testler/ozel-biten-hazir.cjs`. Test
  `testler/ozel-plan.cjs`.
  4. adım (aşamalar sonra kalktı, yukarıda "Plana ekle"), aşamalar kayıttan (kullanıcı: aşamaları işaretliyorum, programa
  etki ediyor mu, havada mı; elle işaretlenenler hiçbir şeye bağlı değildi,
  iş bitse de "Planlama"da kalıyordu): `ozel.ts → ozelAsamaDurumlari`,
  saklanmaz. Planlama (genel plan yazılmış, en az bir nafize ya da içerik),
  Onay (elle verilen tek adım: `eylemler.ts → ozelOnayla`, Plan yetkileri
  `ozOnay`; eski düzenin onay bekleyen paket önerilerini de onaylar, "Onayı
  geri al" `data-ozel-onay-geri`), Uygulama (nafizenin rezervasyonu ve yeri,
  dış görevlendirmenin News Gathering onayı, eski paketin görevi, açık
  yapılacak maddeler), Teslim (içerikler), hepsi tamamsa "Yayına hazır".
  Şimdiki aşama tamamlanmamış ilk aşama (`ozelAsamasi(o, d)`); Genel
  bakış'ta her aşamanın altında eksikleri (`EksikListesi`, `data-eksik`,
  günü geçen kırmızı), basınca işin sekmesi açılır (genel plan eksiği
  künyeyi). Kontrol kutusu yok; eski kayıttaki "uygulandı", "hazır" onaylı
  sayılır. "Yayına hazır"ın eski etkisi (bitmiş paketler yayınlandı)
  yayının son günü geçince sistemin açılış işinde
  (`ozelYayinlananlariIsaretle`). "Diğer talepler" ve hazırlık maddeleri
  tek "Yapılacaklar" listesi (`OzelMadde`: metin, isteğe bağlı gün ve
  birim, iz; `ozelMaddeKaydet` birime bildirim `ozelTalep`, `ozelMaddeSil`,
  `ozelHazirlikIsaretle`): sekmede gün gün gruplu, günsüzler sonda;
  eski talepleri açılış işi maddeye çevirir (`ozelTalepleriMaddeyeCevir`:
  son tarih gün olur, iptal taşınmaz). Günün kayıtları (`ozel.ts → ozelGunu`,
  `yayinGunleri`): nafizeler, o gün yayınlanacak içerikler, sahadakiler,
  maddeler, saatli sunucular; Genel bakış'ın gün tablosu bunlardan (aşağıda),
  gün düğmesinde toplam.
  5. adım, geçiş ve aylık bağı: eski düzende görevi verilmiş, süren paket
  (`eskiOzelPaket`, onaylı, muhabiri ya da hazırlayanı belli, görevi
  bekleyen değil) sistemin açılış işiyle yeni içerik olur
  (`eylemler.ts → ozelEskiPaketleriCevir`: masası "Özel yayın", görevi veren
  son atama ya da onay hareketinden, işi in-house'ta hazırlayana, yayın günü
  son tarih yayının aralığına çekilerek; günün planına bağlanır). Ekim'de biten yayının görevi hiç işaretlenmemiş 10
  paketi tek seferlik işle içerik olup "yapıldı, yayınlandı" kapandı (kullanıcı onayıyla; `ekimOzelPaketleriniKapat`,
  yalnız Ekim'de açılmış paket ve bitmiş yayın, bildirimsiz; test `testler/ozel-ekim-kapat.cjs`). Görevi verilmemiş
  özel yayın paketi Stok'un Üretim'inde sayılmaz (`akis.ts → stokDurumu`). Görevi
  verilmemiş ya da onaylanmamış olan eski akışta kalır (stok ekibinin
  listesi `OzelTalepAlani` yalnız onları gösterir), görevi verilince
  sonraki açılışta çevrilir; bitmiş olan geçmiş kayıt. Önerisi eski listede
  ikinci kez görünmez (`ozelPaketSatirlari`). Aylık olaydan açılan yayında
  PKG ve Walk & Talk satırı artık eski paket önerisi değil, o günün yapılacak
  maddesi ("PKG · başlık · muhabir"; içerik İçerik sekmesinden görevlendirilir),
  öbür satırlar da günüyle madde (`aylik.ts → olaydanOzele`). Çıktıda
  içerikler yayın günüyle. Test `testler/ozel-gecis.cjs`, aylık bağı
  `testler/planlama-3.cjs`.
  Geri alma ve kart (kullanıcı: onaylanan paketler özel yayın planında geri
  alınabilsin; içerikteki görevlendirme tasarımı standart stoklardaki
  gibi): İçerik sekmesinde içerik Stok'un kartıyla (`StokSayfasi.tsx →
  StokKarti`, `yayinsiz`: yayının adı kartta tekrar edilmez; `.icerik-sarma`
  `display: contents`), yayın günü yayın günü kart ızgarasında, her günün
  içinde iş durumuna göre (kullanıcı: önce tamamlananlar, sonra üretimdekiler,
  en altta başlanmamışlar; `ozel.ts → ozelIcerikSirasi`, aynı durumdakiler
  teslim sırasında; çıktı belgesi bu sırayı kullanmaz; test
  `testler/ozel-icerik-sira.cjs`); altta görev
  postası, "Üretime al", "Görevi geri al" (`eylemler.ts → ozelIcerikGeriAl`,
  `ozelIcerikGeriAlinabilir`: ileri görev veren, onaylı, üretime ve sonuç
  işaretine girmemiş; iptal, plandan düşer, boş kalan yayın başlığı kalkar,
  muhabire `paketIptal`) ve biten içerikte "Tamamlamayı geri al". Eski
  düzenin onaylı paketinde görevi verilmemişse "Onayı geri al"
  (`ozelPaketOnayGeriAl`, `ozelPaketOnayiGeriAlinabilir`, ozOnay; kontrol
  listesinde "Onaylandı" kutusu da kalkar): öneriden doğan paket silinir,
  öneri yeniden onay bekler; önerisiz paket taslağa döner. Testler
  `testler/ozel-plan.cjs`, `testler/ozel-gecis.cjs`.
  Yayın günü TBC (kullanıcı: yayın günü sonradan ayarlanabiliyor):
  görevlendirme formunda yayın gününün yanında TBC (`TbcKutusu`,
  `data-ozel-yayin-tbc`); `Paket.yayinGunu` boş kalır, içerik hiçbir günün
  planına girmez, teslim yayının son gününe dek (boşsa yayının ilk günü).
  Kartta "Yayın gününü belirle" (`data-ozel-yayin-gunu-ac`, pencerede
  yayının günleri ya da TBC; `eylemler.ts → ozelIcerikYayinGunu`, yetki
  `ozelIcerikYayinGunuDegisebilir`; onaylı, üretimde ve bitmiş içerikte;
  kullanıcı: hazır takrir en çok yayın gününü bekliyor, plana yazılıp o gün
  yayına giremeyen içeriğe yeniden gün verilir): gün verilince o günün planına geçer,
  TBC'ye dönünce plandan çıkar (`ozelPaketleriEsitle`; boş kalan yayın
  başlığı `ozelBaslikTemizle` ile kalkar), teslim yeni günden sonraysa ona
  çekilir; muhabire `paketTeslimGunu` (`veri.yayin`, metin
  `hrOzelYayinGunu`/`hrOzelYayinGunuTbc`). Bitmiş içerikte teslim günü kaydı
  kalır, hareket muhabire bildirim olmadan yazılır; yayın bitince "yayınlandı"
  sayılmış içeriğe yeni gün verilince iz kalkar, yeni gün geçince yeniden
  işaretlenir (`ozelYayinlananlariIsaretle`). İçerik sekmesinde TBC grubu
  sonda, Uygulama aşamasında eksik "Yayın günü belirlenmedi"
  (`oyEkYayinGunu`), çıktıda "TBC". Test `testler/ozel-plan.cjs`.

### Üst kısım PlanBasiKalibi

- Yayınlanan içerikler ayrı bölümde (kullanıcı: özel yayın sürerken yayınlandıkça oraya gitsin, renkle fark
  edilsin, genel tasarım bozulmasın): `yayinlandi`'si olan içerik yayın günü gruplarından çıkar, İçerikler'in
  altında "Yayınlanan içerikler · n" (`data-ozel-yayinlananlar`, en yeni yayın üstte). Kart aynı kart; yeşil
  ton ve kenar çizgisi (`.icerik-sarma.yayinlandi`; satırın bütünü, içteki kutu beyaz kalmaz: kullanıcı koyu ton istedi) ve "Yayınlandı · tarih" rozeti; Stok'un Special Coverage
  kutusunda da aynı renk. Yayın sürerken hazır içeriğin yayın günü geçince (ertesi gün) yayınlanmış sayılır
  (`paketSonucu.ts → ozelYayinTarihi`; saklanmaz, günü ileri alınırsa bekleyene döner): işaret yalnız yayının son günü
  geçince konduğundan süren yayında hiçbiri boyanmıyordu. Genel bakış ve gün tablosundaki paket kutusu da aynı tonda ve
  "Yayınlandı" rozetli (`.ozel-tablo-kutu.yayinlandi`). Yayın günü bugün olup yayınlanmamış paket aynı yerlerde
  hafif turuncu (kullanıcı; `ozelFonSinifi`, `.bugun-yayin`), yayınlanınca yeşil. Test `testler/ozel-yayinlanan.cjs`.
- Üst kısım `PlanBasiKalibi` (`OzelYayin.tsx → OzelBasi`; `adimlar`sız, "Sıradaki" kartı
  çizilmez): yayının adı, ⋯ (Plana ekle, çıktı `data-ozel-cikti`, künyeyi düzenle, sil), künyede
  tarih ve plan durumu.

### Sayfa Programlar'ın kalıbıyla

- Sayfa Programlar'ın kalıbıyla (kullanıcı; `.prg-masa.masa-ozel`, rengi özel yayının):
  altı kutucuk bağlantı (`#/ozel/<id>/<bölüm>`, `OZEL_BOLUMLERI`, `data-prg-kutu` ve
  `data-ozel-sekme`): Genel bakış ("n gün"), Nafizeler, İçerikler, Ekip ("n görev"; kullanıcı:
  ekip ve ekip ekleme Genel bakış'tan buraya, `OzelEkipKarti`; ilk görev "المراسلون":
  yayını takip edecek muhabirler, `OzelEkip.tsx → OZEL_MUHABIR_GOREVI`, `ozelEkipMuhabirleri`;
  kullanıcı: paketi yapan ayrı, yayını takip eden muhabir ayrı; muhabirler içerikten ya da
  nafizeden kendiliğinden eklenmez, herkesten ya da elle adla seçilir, belgede ekipte değil
  "المراسلون" bölümünde; paketi yapanın adı paket satırında; muhabirin yeri Next Day'deki gibi
  değiştirilir: kişinin yanında yer kutusu, boşsa şehri, `OzelEkipGorevi.yerler`, satır
  `ozelMuhabirSatiri` "yer / ad"), Yapılacaklar, Grafik; ayrı sekme
  düğmeleri ve künyedeki sayı kutuları kalktı. Genel bakış (`GenelBakis`, `GenelTablo`,
  `data-ozel-genel-tablo`; kullanıcı: belge görünümü olmasın, belge çıktının işi; Nafizeler'in
  tasarımıyla): solda günler, en üstte "Tüm plan" (seçim adımda, `ozel:gun:<id>`); tabloda satır
  başına bir bölüm, sağda bölümün Arapça adı, solda ayrıntısı kutu kutu: genel plan (günde
  `ozelGunPlani`; kutuya basınca günün planı penceresi, varsayılan yayınınki, gün gün
  değiştirilir `OzelYayin.gunPlanlari`, `eylemler.ts → ozelGunPlaniKaydet`; boş ya da genel planla
  aynıysa varsayılana döner), ekip, التقارير المتوقعة / الجاهزة (üretimi biten kendiliğinden),
  nafizeler (günde başlıkta tarih yok, `nafizeGunBasligi`), sunucular, muhabirler, dış
  görevlendirmeler, yapılacaklar; boş bölüm çizilmez. Gün seçilince yalnız o günün kayıtları,
  başlıkta tarih ve kaçıncı gün (`ozel.ts → ozelGunSirasiAr`, "اليوم الثاني"). Bölümlerin sırası
  sürükle-bırak (`data-ozel-genel-tasi` tutamacı, işaretçi olaylarıyla: fare ve dokunma aynı;
  `OzelYayin.genelSira`, `eylemler.ts → ozelGenelSiraKaydet`, yetki `ozelDuzenler`; okuma
  `genelSirasi`, eksik bölüm varsayılan sırayla sona). Tablonun başlığında çıktı ve posta,
  seçili kapsamın (tüm plan ya da gün; kullanıcı): yazıcı simgesi "Çıktı önizleme"
  (`OzelCikti.tsx → OzelOnizleme`, `data-ozel-onizleme`): kağıt pencerede, "Word indir"
  (`data-ozel-word`, dosya `PlanGonder.tsx → ozelWordAdi`) ve "PDF indir" (`data-ozel-pdf`:
  tam sayfa `#/ozel/<id>/cikti-<gün>` ya da `/cikti`, baskı penceresi kendiliğinden,
  `Baski.tsx → hemenYazdirIste`; Arapça PDF'i tarayıcının baskısı dizer), "Tam sayfa"; zarf
  (`data-ozel-posta`, yetki `planGonderebilir(…, "ozel")` = `ozelDuzenler`) Planı gönder
  penceresi (`PlanGonderPenceresi` hedef `ozel`, gövde `OzelBelgesi gun`; gönderim işareti
  tutulmaz). Şablon Ayarlar › "Planların postası"nda "Özel yayın" satırı (`plan-gonder-oz`,
  yer tutucular {yayin} {tarih}: günde gün, tüm planda aralık; varsayılan konu
  "{yayin} - {tarih}", metinde).
  Nafizeler kutucuğu günün saatli tablosu (kullanıcı: önce Genel bakış'ta günün tablosuydu;
  `NafizeTablosu`, solda günler, `ozel:nafizeGun:<id>`, ilk açılışta nafizesi olan ilk gün;
  `GunTablosu`): satır başına bir kayıt saat sırasıyla, saati olmayan en üstte, her arayüz dilinde
  sağdan sola. Sağ sütunda saat, altında yeri, altında süresi Arapça (`sureAr`: "20 دقيقة",
  "ساعة"…; başlangıç ve bitişten); ortada kutu: konu, kalın المذيع ve sunucular, kalın الضيف ve
  konuklar "ad - unvan" (iptal değil), muhabirler; altında ince hazırlık şeridi (`data-nafize-serit`:
  durum, rezervasyon, yer hazır, hazırlık notu `CanliYayin.hazirlikNotu`, `nafizeHazirlikNotu`; Next
  Day satırına girmez). Soldaki "+" sütunu kalktı. Kutuya basınca nafizenin penceresi
  (`NafizeAyrintisi`, `data-nafize`: bilgiler, plan, rezervasyon ve yer, hazırlık notu, konuklar,
  düzenle, sil); sunucu kutusu sunucu penceresini açar (sil orada). Ayrı nafize listesi kalktı.
  Başlıktaki "+ Nafize / Paket / Sunucu" (`data-gun-ekle`) saati formda sorar:
  nafize (canlı yayın kaydı), paket (içerik görevlendirmesi,
  `Paket.yayinSaati` GMT; İçerikler'de, belgede saatiyle; yayın günü penceresinde de
  değişir, `ozelIcerikYayinGunu(…, saat)`) ya da sunucu (`OzelYayin.sunucular`,
  `OzelSunucu`: gün, saat, bitiş, sunucular; `eylemler.ts → ozelSunucuKaydet`,
  `ozelSunucuSil`; belgenin günlük planında المذيع/المذيعون satırı) ekler. Yapılacaklar
  şimdilik taslak (kullanıcı: sonra işlevsel geliştirilecek): maddeler ve dış
  görevlendirmeler. Telefonda günler yatay şerit.

### Sekmelerde bölümler

- Sekmelerde bölümler (nafizeler, paketler, görevlendirmeler, yapılacaklar)
  ve içlerindeki her kalem kapalı gelir
  (`Bolum`, `Kalem`; `<details>`); kapalıyken başlık, sayı, aşama. Pencere
  bölümün dışında çizilir (kapalı `<details>` içini göstermiyor).

### Kontrol listesi

- Kontrol listesi (`KontrolListesi`; sıra `ozel.ts → isaretli`)
  yalnız eski düzenin paket önerilerinde: sırayla
  işaretlenir, yalnız sonuncu geri alınır; işaretleyen ve zaman izden
  (`isaretIzi`), her aşamanın notu kendi satırında (`OzelIz.asama`,
  `asamaNotlari`). Planın aşamaları kayıttan (yukarıda, 4. adım).
  - Nafize (eski düzen, açılış işi canlıya çevirdi): onay (tek başına da, `ozOnay`), Satdesk
    rezervasyonu, yer hazır, yayınlandı; iptal ayrı (`nafizeIptal`).
    Başlığı her dilde Arapça "25 أكتوبر - تل أبيب - 10G" (`nafizeBasligi`,
    `dil.ts → gunAy`); konu, muhabir (ya da TBC) ve konuklar içeride.
    Konuklar (aday, davet edildi, teyitli, iptal) sırasız, aşamaya bağlı
    değil.

### Paket önerisi

- Paket önerisi (`OzelYayin.paketOnerileri`) özel yayının içinde, genel
  önerilere karışmaz; yazılınca paket doğmaz. Onayla (tek başına
  `ozelPaketOnerisiOnayla` ya da planın onayıyla) `Paket` açılır
  (`ozelId`, `ozelKaynak`, `sonTarih` zorunlu, `ozelAd`: muhabir özel
  yayının kaydını okuyamıyor). Onay görevlendirme sayılmaz: dış muhabirin
  paketi `ozelGorevBekliyor` ile onaylıda bekler, muhabir onu görmez
  (`paketGorebilir`, `ozelPaketTeslimEdebilir`); Planlama "Görevlendirildi"yi
  ayrıca işaretler (`ozelPaketGorevVer`, `ozelGorevVerebilir`; başlamadan
  geri alınır), görev ve bildirim muhabire o an, yayının adıyla
  (`ozelPaketAtandi`). In-house'ta dağıtım yok (aşağıda: in-house içerik).
  Aşamaları (`ozelPaketAsamasi`): öneri → onaylandı →
  görevlendirildi (muhabir ya da hazırlayan) → hazırlanıyor (`ozelBasladi`,
  işi yapan ya da Planlama) → hazır (`tamamlandi`); ilerleyiş önerinin
  izine de düşer (`paketOnerisiIzi`), notlar öneride. Öneri kaydından önce
  doğrudan açılmış taslak paket önerisiz satır olarak sürer
  (`ozelPaketSatirlari`, `ozelPaketOnayla`). In-house paket (kullanıcı: Planlama
  görevlendirmiyor, Output organize ediyor) içerik formunda "In-house (Output)"
  (`eylemler.ts → ozelIcerikInhouse`): muhabirsiz içerik, görev postası yok, adı isteğe
  bağlı; kartta "Hazır / Hazır değil" (`inhouseHazirIsaretle`, `ileriGorevVerebilir`;
  hazır olan belgede التقارير الجاهزة'da), "Üretime al" yok. Eski stok ekibi dağıtımı
  kalktı: kimseye verilmemiş eski in-house talep açılışta in-house içerik olur
  (`ozelEskiPaketleriCevir`); ayrıntı nextday.md › In-house paket. Dış muhabir görevi
  muhabirin kendi işi ("Senin sıran"da yayının adıyla; Görevlendirmelerim
  kartında ve `#/saha`'da da, `ozel.ts → ozelGorevleri`,
  `bilesenler/OzelGorevler.tsx`: bildirimi "görevlendirdi" diyor, muhabir
  orada arıyordu). Teslimi işi yapan
  ya da Planlama `paketTamamla` ile işler (`ozelPaketTeslimEdebilir`;
  Newsdesk şimdilik bu akışta yok). Plansız onaylı paket kuralları
  (üretime alma, kolun sahibi) bu pakete uygulanmaz.

### Dış görevlendirme genel kayıtta

- Dış görevlendirme genel kayıtta (`Gorevlendirme.ozelId`), "talep":
  News Gathering'in görevlendirmeleriyle aynı yerden onaylanır; planın
  önünde ya da arkasında açılabilir. Özel yayında iki aşama: talepteyken
  planlama, onaylanınca hazır (`gorevHazir`).

### İlerleme ve yönetici panelinin sayıları kalem kalem…

- İlerleme ve yönetici panelinin sayıları kalem kalem yapılanı sayar
  (`ozelOzeti`, `yapilacaklar`; saklanmaz).

### Çıktı

- Çıktı (`ekranlar/OzelCikti.tsx`) Next Day ve Weekly'nin kağıdıyla aynı
  biçim ve araç çubuğu (`CiktiAraclari`: kopyala, Word, yazdır/PDF), her
  arayüz dilinde Arapça: genel plan, ekip, muhabirler, raporlar, nafizeler,
  günlük uygulama planı, görevlendirmeler, yapılacaklar. Nafizeler gün gün
  (kullanıcı: tarih günün başlığında, nafizenin başlığında yalnız yer ve saat,
  `nafizeGunBasligi`; Nafizeler kutucuğundaki pencerenin başlığı da). Raporlar öbür
  planlardaki gibi (kullanıcı): üretimi bitmeyen "التقارير المتوقعة", biten
  (`durum` tamamlandı) kendiliğinden "التقارير الجاهزة" (`data-bolum`
  `paketler-beklenen` / `paketler-hazir`), içinde türüne göre. İptal basılmaz,
  onay bekleyen öneri basılır. Test `testler/ozel-belge.cjs`.

### Eski hazırlık maddeleri

- Eski hazırlık maddeleri (`hazirlik`, takvimden aktarılan da) yerinde.
  Kayıt temizliğinde özel yayınla paketleri ve görevlendirmeleri de
  gider. Hareketin özel yayına bağı `Hareket.ozelId`.

### Silme

- Silme (kullanıcı: özel yayınlar silinemiyordu, komple silinsin): yayının ⋯ menüsünde "Yayını sil"
  (`data-ozel-sil`; yetki `yetki.ts → ozelSilebilir`: planı düzenleyen ya da tam yönetici), onay
  sorusunda kaç kayıt gideceği (`eylemler.ts → ozelSilmeSayisi`). `ozelSil` kayıt temizliğinin kuralını
  yalnız o yayına uygular (`temizle(…, { turler: ["aylikOzel"], idler })`): içerik paketleri, nafizeler,
  görevlendirmeler, yayına değen hareketler; ayrıca Next Day'de yayının adıyla açılmış başlık
  (`<plan>-oz-<yayın>`) içindekilerle (gelişme, muhabir, LIVE, canlı, nafize) kalkar (kullanıcı: özel plan
  silinince ilgili planlardan kalksın; önce yalnız boşsa kalkıyordu, `ozelBasliklariniSil`), yayına ait
  olmayan paket silinmez, başlıksız (متابعات) kalır; aylık olayın `ozelId`'si düşer. Süren işin muhabirine hareket
  `ozelSilindi` (`kime`); geri alınamaz, liste sayfasına dönülür. Yayını silinmiş ama kalmış izleri (içerik,
  nafize, görevlendirme, yayın başlığı; kullanıcı: silinen yayının bilgileri Weekly'de duruyordu) sistemin
  açılış işi aynı kuralla temizler (`eylemler.ts → yetimOzelKayitlariniTemizle`); Weekly'nin "Özel yayın"
  bölümü yalnız var olan yayını sayar. Test `testler/ozel-sil.cjs`. Yayının Next Day başlığı yarının planına içeriği ya da nafizesi yüzünden taşınmaz; planlamacının
  eklediği gelişme, muhabir, canlı ya da özel olmayan paket yüzünden taşınırsa kimliği yine `<plan>-oz-<yayın>`
  (`yarinPlaniniAc → ozelEki`; hata avı: `turet` kimliğiyle her gün boş taşınıyor, yayın silinince kalıyordu).
  `ozelBaslikTemizle` başlığın muhabirini, TBC, LIVE ve nafizesini de dolu sayar.

## Özel yayında konuk listesi

- Özel yayında konuk listesi: ad kalın, unvan altında sönük, durum rozet gibi
  hap seçici (`.durum-secimi`), ekleme satırı `girdi` alanlarıyla
  (`.konuk-ekle`, telefonda alt alta).

- Özel yayın genel belgesi kurumun Word şablonunu birebir izler: tek aralık
  (paragraflar arası boşluk yok, `.sik` sarmalayıcı; Word'de `p` zaten
  boşluksuz), boş satırlar yalnız şablondaki yerlerde (başlıktan sonra,
  النوافذ öncesi, tarihler arası, her nafizeden önce). Bölüm başlıkları
  70AD47 kalın, النوافذ 4F7A28, PKG tarihi/TBC kırmızı, muhabir satırı ve
  "الضيف" etiketi 11pt, هيدر ve VIDEOWALLS kalın değil; bir öğenin
  klip kodu girilmemişse satırı hiç basılmaz. LibreOffice HTML'deki paragraf boşluğunu yok sayar;
  denetim Word'de ya da ekranda yapılır.

- Özel yayının Nafizeler sekmesinde yalnız nafizeler (ve saatli sunucular)
  durur; paket ne satır ne "+ Paket" düğmesi olarak orada yok, İçerikler'de.
  İçerikler nafize satırı düzeninde (`StokKarti` `satir`): sağ kutuda içeriğin
  türü, altında muhabir, altında şehir/yer; solda başlık, altında açıklaması;
  teslim satırı ve düğmeler altında.
  Yayının İçerikler'i ve Stok'un Special Coverage kutusu tek kart ve tek kural (kullanıcı: özel
  yayında reddedilen paket Stok'a yansımıyordu, iki yer bağımsızdı; Stok'taki düzenleme özel yayında
  da olsun, her yerden eş zamanlı düzenlensin): kart `OzelYayin.tsx → OzelIcerikKarti` (yayında
  `satir`, Stok'ta kart; düğmeler aynı: görev postası, strap/şehir/açıklama/slug düzenle
  `StokSayfasi.tsx → OzelMetniDugmesi` → `PaketMetniFormu`, Üretime al, yayın günü, görevi geri al,
  tamamlamayı geri al; yeni ilerleme noktası ikisinde). Liste kuralı aynı: görevi geri alınan (iptal)
  içerik ikisinde de yok (`ozel.ts → ozelIcerikleri`, `stokSayfasi.ts → ozelStokAlani`; Stok'ta önce
  "biten"de kalıyordu). İkisi aynı kayıttan okur: biri düzenleyince öbürü de değişir. Başlık paketin
  sayfasına gider. Test `testler/ozel-stok-esit.cjs`.

- Özel yayının gün belgesinde muhabirler ayrı bölüm değil, ekibin son
  satırı ("المراسلون: yer / ad – ..."), genel belgedeki gibi. Günün
  nafizelerinde saat ve yer başlıkta (`nafizeGunBasligi`); altındaki
  satırlarda التوقيت ve المكان tekrar edilmez.

- Özel yayın içeriğinde yeni ilerleme (kullanıcı: görevlendirilen içeriğin adımında ilerleme olunca
  küçük, rahatsız etmeyen işaret; `ozelIlerleme.ts`): İçerikler satırında aşama rozetinin yanında 8 px
  kırmızı nokta (`data-ilerleme-yeni`, yanıp sönmez). Ölçü paketin hareketi: başkasının son hareketi
  kişinin son bakışından yeniyse; kişinin kendi işi işaret değil. Paket sayfası açılınca kalkar. Son
  bakış kişiye özel, tarayıcıda (kayda yazılsa her paket açılışı bir yazış olurdu): başka cihazda
  ayrı; ilk görüşte işaret yok, o an taban. Test `testler/ozel-ilerleme.cjs`.
- Özel yayının giriş metninin (genel plan, günün planı) önüne hiçbir yerde yer yazılmaz (kullanıcı: "mekan / olmasın,
  introda ne yazdıysa o"): Weekly, Next Day, yayının belgesi. Künyede şehir alanı da yok; eski kayıttaki
  `OzelYayin.sehir` durur, okunmaz. Test `testler/ozel-weekly-gun.cjs`.
