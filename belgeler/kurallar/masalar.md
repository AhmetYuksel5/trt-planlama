# Masalar (Programlar, Ekonomi, Spor)

> CLAUDE.md'den bölündü (30 Kasım 2026). Bu alanda çalışmadan önce oku. Yerini yenisine bırakmış eski kararlar ayıklandı; kalan bölümler geçerli kuraldır.

## İçindekiler

- Masaların sayfası
-   Yayın planları
-   İçerikler
-   Öneriler
-   Masanın önerisi
-   Programlar
-   Arşiv
-   Masanın menüsü
- Masalar
-   Ekonomi menüde ayrı sayfa
-   Masa paketinin aşamaları beş sabit aşama değil, kendi yolu
-   Kolun Planlama'ya düşen adımlarını
-   Adımın ekrandaki adı koldan
-   Paketin yeri
-   Next Day'in Hazır paketler bölümü
- Ekonomi ve Spor ayrı birim, kendi masalarıyla

## Masaların sayfası

- Masaların sayfası (Programlar, Ekonomi, Spor; kullanıcı: program programlamaya
  uygun, masaüstü ve telefona uygun; sonra "Spor ve Ekonomi de aynı mantıkla,
  onlarda program yok; renkleri ayrı: program mor, spor yeşil, ekonomi
  lacivert"; `ekranlar/program/ProgramMasasi.tsx → MasaSayfasi`, kurallar
  `programMasasi.ts`): masanın ana sayfası (`Birimler.tsx → MasaAna`, `AnaSayfa`
  `yetki.ts → masaBirimi` ile: izinlerde program/ekonomi/spor olan, tam yönetici
  ve kademedeki müdür değil; müdür birime inince de) ve `#/programlar`,
  `#/ekonomi`, `#/spor` (`programMasasi.ts → MASA_YOLU`; `#/<masa>/<bölüm>`).
  Kutucuklar bağlantı (`data-prg-kutu`; menü ve alt çubuk adresten vurgulanıyor),
  Programlar'da beş (Yayın planları, İçerikler, Öneriler, Programlar, Arşiv),
  öbürlerinde dört (`masaBolumleri`). Renk `.masa-<birim>` (`--masa-*`
  token'ları; menüde açık tonu). Ana sayfada kutucukların üstünde "Bugün karar
  vereceklerim" (`KararOzeti`, `masaKararlari`: yayına hazır, görüş
  bekleyen soru, programa konmamış hazır içerik; yoksa çizilmez); Ekonomi'de
  Weekly ön incelemesi bekliyorsa onun kartı. Planlama ve yönetim de sayfayı
  açar, karar düğmeleri yok.

### Yayın planları

- Yayın planları: Next Day, Weekly, Aylık, Özel yayın; her birinin yalnız son
  onaylanan çıktısı salt okunur (`sonNextDay` onaylı ya da devredilmiş,
  `sonWeekly` kesinleşmiş, `sonAylik` onaylı, `sonOzel` onaydan sonraki);
  kağıtlar planlarınkiyle aynı bileşen (`NextDayBelgesi`, `HaftalikBelgesi`,
  `AylikBelgesi`, `OzelCikti.tsx → OzelBelgesi`).

### İçerikler

- Kartlar (içerik, masa önerisi, görev talebi) sağdan sola (kullanıcı: içerik Arapça, sağa yaslı;
  `.ar-kart`, Stok kartıyla ortak): tür ve yer sağda, durum rozeti ve düğmeler solda, renkli kenar sağda.
- İçerikler: masanın paketleri (`masaIcerikleri`: masanın takibindeki ve kolu
  masaya ait; karar bekleyen görev talebi öneri sayılır) üç alanda
  (`AKTIF_ALANLAR`, `icerikDurumAlani`): Planlamada (talep, taslak, üretime
  alınmamış; "Üretime al" kartta), Görevlendirilen (Planlama'nın masa için
  görevlendirdiği, muhabirde teslim bekleyen), Üretimde (akışta), Yayına
  hazır (teslimi onay bekleyen; Programlar'da bölüme aktarılmamış biten içerik).
  Kartta tür, yer, gün, durum, muhabir; işin muhabirine WhatsApp ve posta
  (kullanıcı: bütün muhabirlere değil, çalıştığı muhabire iş bazında;
  `data-prg-iletisim`, yalnız masanın üyesi; posta `KisiCipi.tsx →
  KisiIletisim`, `posta/Posta.tsx → IsPostasiPenceresi`: yeni posta penceresi Kime muhabirin adresi, konu paketin
  başlığı, kişinin grubu CC'de); "Programa aktar" (Programlar) ve masanın
  masada yayın kararı yok (kullanıcı: kaldırıldı; `MasaYayinDugmeleri`, `masaYayinKarari`
  silindi). Görevlendirilen paket "Yapıldı / Yapılmadı" ve onayla (oneriler.md), masanın kendi
  akışındaki paket yol bitince tamamlanır. Biten paket Arşiv'de ("Tamamlandı"; süzgeç
  Tamamlananlar / Yapılmayanlar); Programlar'ın içeriği bir bölüme aktarılana dek "Yayına
  hazır"da (`icerikDurumAlani`). Eski yayın izli kayıtlar ("Yayınlandı/Yayınlanmadı") okunur.

### Öneriler

- Öneriler: Planlama'dan (masaya sorulan, "Uygundur / Uygun değildir" notla,
  `masaSorusunuYanitla`), Bizim önerilerimiz (masanın Planlama'ya gönderdiği
  öneriler, durumlarıyla; kalmış eski görev talepleri). Görev talebi kabul
  edilince paket masanın takibine geçer (`gorevTalebiKarar`, `masaTakibi`;
  eskileri `masaGorevleriniTakibeAl`).

### Masanın önerisi

- Masanın önerisi (kullanıcı: Programlar'dan gelen öneri doğrudan görevlendirme
  gibi geliyordu, muhabirin önerisi gibi, program etiketiyle gelsin; `oneri/
  MasaOnerisi.tsx`, `eylemler.ts → masaOneriGonder`, yetki
  `masaOneriGonderebilir`): masada "Görev talebi" düğmesinin yerinde "Öneri
  gönder" (`GorevlendirDugmesi`, `data-gorevlendir="oneri"`; masa sayfası ve
  Paketler). Form muhabirinkinin dört alanı (`OneriMetinAlanlari`), gün, haber
  türü, isteğe bağlı muhabir (yoksa kaynak kurum içi, masanın adıyla). Paket
  açılmaz: `Oneri.masa`'lı, kolu masanın, "yeni" öneri Planlama'nın "Karar
  bekleyen"ine düşer, kartın bilgi satırında masanın adı masanın renginde
  (`MasaEtiketi`, `data-oneri-masa`); karar her öneri gibi (plana ekle,
  muhabiri görevlendir [masa varsayılanı kolundan], reddet). Düzeltmeye
  gitmez (muhabir yazmadı). Karar aşamasında (yeni, değerlendirme, ret, geri
  çekilmiş) muhabir görmez (`veri.ts → masaOnerisiGizli`, `oneriGorebilir`,
  gerçek kipte erişim listesi boş), görev talebindeki gibi. Masa kendi önerisinin
  sayfasını açar (`masaOneriyiGorur`). Test `testler/masa-onerisi.cjs`. Gizliyken ona bağlı yazışma, tepki ve hareketin erişim
  listesine de muhabir girmez (`depo/fark.ts → erisimListesi`), konuşmanın katılımcısı değil, bildirim almaz
  (`mesajlasma.ts → konuKatilimcisi`, `mesajAlicilari`; hata avı: ekibin yazışması muhabirin tarayıcısına gidiyordu).

### Programlar

- Programlar (yalnız Programlar; `Durum.programlar`, `ProgramTanimi`,
  koleksiyon `programlar`): ad (Arapça), yayın saati (24 saat), süre, yayın
  günleri (Cumartesi 0); `eylemler.ts → programKaydet`, `programKaldir`
  (pasif), yetki `programDuzenler` (Programlar birimi, tam yönetici). Bölüm
  kayıt değil, günlerden açılır (`haftaninBolumleri`), içerik pakete yazılır
  (`Paket.programBolumu`, `icerikProgramaAktar`, hareket `programaAktarildi`;
  `icerikAktarabilir`). Hafta ‹ › ile değişir; bölümde içerikler, "+ İçerik
  aktar" ve bölümden çıkarma. Konuk ve çekim saati yok (kullanıcı: gerek yok).

### Arşiv

- Arşiv (kullanıcı: programlar, kullanılan paketler; bilgi yığını değil
  kullanışlı, aranır; `masaArsivi`, saklanmaz): kapanan içerikler
  (yayınlanan, yayınlanmayan, iptal; tarih yayın ya da bölüm günü), yanıtlanan
  sorular, göreve dönmemiş talepler (Planlama'nın gerekçesiyle). Arama başlık,
  kod, muhabir (Arapça ve Latin), program adı (`sozcuklerUyar`); süzgeç Hepsi /
  Yayınlananlar / Yayınlanmayanlar / Öneriler (`ARSIV_SUZGECLERI`);
  Programlar'da program seçimi (arşivde geçenler); aylara bölünür, en yenisi
  önce, 40'ar ("Daha fazla"). Satırda gün, başlık, sonuç, program, muhabir.
Eski kartlar (program masası, haftalık program planı, program önerileri,
konuk organizasyonu, üretim durumu; Ekonomi ve Spor'un masa kartı ve
"Takibimizdeki paketler"i) kalktı, ana sayfa düzen çizmiyor; katalogda
`prSayfa`, `ekSayfa`, `spSayfa` (müdürün birim görünümü için düzen).
Ekonomi'nin eski paket listesi (`#/ekonomi`, `Listeler.tsx → ICERIK_SAYFASI`)
yerine bu sayfa; Spor'a ayrı sayfa açıldı (`SAYFA_IZNI.spor`), Planlama'nın
menüsünde de. Demoda kurgusal üç program ve iki Spor kişisi (`sp1`, `sp2`,
listenin sonunda). Test `testler/programlar.cjs`.

### Masanın menüsü

- Masanın menüsü (kullanıcı: menü de programcılara özel, yalnız kendi
  çalışma alanlarına, ihtiyaçlarına ve görev çerçevelerine uygun; iki
  programcı ve bir planlamacı ajanla brifing): `AnaMenu.tsx → masaMenusu`
  (`menuGruplari`, telefondaki panel de): Ana sayfa; Masam (İçerikler ·
  yayına hazır sayısı, Öneriler · görüş bekleyen sayısı, Programlar
  [yalnız Programlar], Arşiv, Üretim panosu [kullanıcı: kalsın]); Planlar
  (Yayın planları, Weekly yalnız yöneticiye ve Ekonomi'ye [ön inceleme],
  Takvim); İletişim (Posta, İzinler); Ayarlar altta. Gruplar katlanmıyor,
  etkin madde masanın renginde. Üst çubukta plan kısayolları yok (muhabir
  gibi). Telefonda alt çubuk Ana sayfa, İçerikler, Öneriler, Programlar (öbür
  masada Arşiv), Menü, sayılarıyla (`AltCubuk.tsx → masaSekmeleri`).
  Haber merkezinin havuzları masaya kapalı (`yetki.ts → HABER_MERKEZI`): dış
  muhabirler, personel, feature, stok, başlıklar (adresle de). Next Day,
  Weekly, Aylık, Özel yayın ve paket sayfası açık kalır: Yayın planlarının
  "Aç"ı ve bildirimler oraya gidiyor; düzenleme eylemde zaten Planlama'da.
  Posta zaten açıktı (kişi kendi grup adresini Ayarlar'da girer).

## Masalar

- Masalar (kullanıcı: Ekonomi, Program ve Spor kendi bülteni ya da programı
  için üretimi Newsdesk gibi takip ediyor; `veri.ts → MASA_KOLLARI`,
  `masaPaketi`): kolun sahibi kendi birimi (`akis.ts → KOL_SAHIBI`, yapıda
  `kolSahibi`; ekonomi önce Planlama'daydı). Paket Weekly'den de Next Day'den
  de masasına düşer (`paketSahibi`: onaylı masa paketi planı olsa da kol
  sahibinde), masası "Üretime al"ı yapar (`uretimeAlabilir`), akış
  Organizasyon'daki yol, "kol" durakları masanın. Muhabirin "Yapıldı /
  Yapılmadı"sı ve sade akış yok (`sadeAkis`, `paketTamamlayabilir`), Günün
  notunun "sonuç bekleyen"ine girmez. Masanın paketleri masa sayfasının
  İçerikler'inde (yukarıda, Masaların sayfası; eski `MasaPaketleri` kartı
  kalktı). Bitmiş masa paketi Next Day "Hazır
  paketler"den seçilir (`akis.ts → hazirSecilebilir`; stoktakiyle birlikte,
  `StoktanSecici`, `hazirPaketEkle`, devirde yayınlandı). Spor yeni yerleşik
  birim ve kol, Output'un altında, ünvanları yönetici ve editör; onsuz
  yayınlanmış yapıda okurken eklenir, ekonominin sahibi Planlama'ysa
  Ekonomi'ye geçer, spor kolu ekonominin akışına katılır (`yapi.ts →
  masalariKur`, `tamamla` içinde). Eski kayıtta üretime alınmamış ekonomi
  stok paketi masasına geçer (`eylemler.ts → masaPaketleriniStoktanAyir`,
  sistemin açılış işi); bitmiş olan stokta kalır. Muhabir kılavuzunda `kl7d`.
  Test `testler/masa-stok.cjs`.

### Ekonomi menüde ayrı sayfa

- Ekonomi menüde ayrı sayfa (`#/ekonomi`; kullanıcı: ekonomi ayrı birim,
  "Feature / ekonomi" tek sayfaydı); şimdi masa sayfası (yukarıda).
  "Feature / stok" yalnız feature.

### Masa paketinin aşamaları beş sabit aşama değil, kendi yolu

- Masa paketinin aşamaları beş sabit aşama değil, kendi yolu (`akis.ts →
  paketYolu`, `Parcalar.tsx → AsamaCubugu`, `data-masa-asama`):
  Planlama → "<masa> · üretime alma" → akışın durakları → Tamamlandı
  (kullanıcı: işin Planlama'dan sonra doğrudan masaya gittiği görünmüyordu,
  News Gathering ve Newsdesk "sırada" duruyordu). Kolun "newsdesk" türlü
  durağının adı "<masa> görev verecek" (`adMasaGorev`), yükleme durağı stok
  kolundaki gibi. Örnek veride üretimdeki masa paketi yeni yolun damgasıyla.

### Kolun Planlama'ya düşen adımlarını

- Kolun Planlama'ya düşen adımlarını (görev verme, Media'ya iletme,
  montaj kontrolü ve yükleme) yalnız feature/stok ekibi (`stokTakip`)
  ve Planlama yöneticisi yapar (`yetki.ts → adimYapabilir`).

### Adımın ekrandaki adı koldan

- Adımın ekrandaki adı koldan: `akis.ts → adimAdi(adim, paket)`;
  `ADIM_ADI`'yı doğrudan pakete yazma.

### Paketin yeri

- Paketin yeri (`etiketler.ts → paketYeri`): listede olmayan yer
  formdaki şehir seçiminin "Diğer…"iyle elle, Arapça (`Paket.yer`); "YER /"
  da, paket listesinde ve ayrıntıda şehrin yerine o. Şehir alanı kalır
  (muhabirinki; ülke ve süzgeçler ondan).

### Next Day'in Hazır paketler bölümü

- Next Day'in "Hazır paketler" bölümü (`hazirPaketler`) stoktan seçer;
  seçildiği an `yayinlandi` alır ve Stok'un arşivine geçer (kullanıcı: Next Day
  planında yer almış stok artık arşivliktir; önce plan onaylanınca ya da günü
  geçince yayınlandı sayılıyordu, kurumda plan çoğu zaman onaylanmadığı için
  plana alınan stok yayınlanmamış gibi stokta bekliyordu). Onay ve onayın geri
  alınması değiştirmez; paket hazırdan çıkınca ya da "Stoka geri al"la stoka
  döner (`eylemler.ts → hazirYayiniEsitle`, tek kural). Yayın izi olmadan
  hazırda kalmışları sistemin açılış işi eşitler (`hazirYayinlariniEsitle`).
  Planın günü gelmeden hazır paketin metni yine düzeltilir
  (`paketMetniDuzenlenebilir`). Başka planın
  hazırında duran paket ikinci plana seçilmez (`akis.ts → baskaPlandaHazir`).
  Test `testler/hazir-yayin.cjs`.
  Planın beklenen paketi (PKG) yapılmışsa satırındaki "Stok paket olarak
  ekle" (plan ekranında ve belgede; `eylemler.ts → paketStogaAl`,
  `paketStogaAlinabilir`: plan içeriğini düzenleyen, üretimde, iptal ve özel
  yayın paketi değil) onu stok paketi yapar (`tamamlandi`): bu planın hazır
  paketlerine (التقارير الجاهزة) girer, Stok'un arşivinde durur (plana
  alınan); hareket `paketStogaAlindi`. Bir süre (10–12 Kasım) yalnız Stok'a
  gidiyordu: hazır listesinde olmayan paket "beklenen" sayılıp التقارير
  المتوقعة'da basılıyordu (kullanıcı: hazır paketlerde görünmeli); o arada
  alınanları sistemin açılış işi kendi planının hazırına koyar
  (`stokPaketleriniHazirlaraAl`, bugün ve sonrası, açık plan). Stoktaki
  paket hazırdan çıkarılsa da beklenenlerde ve متابعات'ta basılmaz. Beklenen
  paketlerde (التقارير المتوقعة) basılmaz; başlığın altında kalıp kalmayacağı sorulur (`stokBaslikta`,
  `paketStogaAl(…, baslikta)`), hayırsa başlıktan ayrılır. Hazır pakette açıklama ve kod (slug) satırın hemen
  altında; PKG satırında da kod altında.
  Stoka alınan paket sonradan düzenlenir ve silinir (kullanıcı: ikisi de
  yapılamıyordu; çöp simgesi yalnız plandan çıkarıp stoka bırakıyordu):
  hazır paket satırında (plan ekranı ve belge) "Düzenle" Strap, açıklama ve
  kod (`paketMetniDuzenlenebilir` stokta ve yayınlanmamış paketi de kapsar,
  `PaketMetniFormu`'nda stokta slug alanı; slug her zaman büyük harf, yazarken ve eylemde, kullanıcı:
  `paketKaydet`, `paketMetniDuzenle`, `toLocaleUpperCase("en")` ki "i" "İ" olmasın), "Plandan çıkar" (×, stoka geri
  bırakır) ve bu planda stoka alınmışsa "Sil" (`eylemler.ts → stokPaketiSil`,
  `stokPaketiSilinebilir`: başka planın hazırında değil; onaylı, paket ve
  hazır listelerindeki izi gider, planın tarihçesinde hareket
  `stokPaketiSilindi`, bildirimsiz; başlığın altında da kalan stok paket
  başlığın PKG satırından da, plan ekranında ve belgede; kullanıcı: yalnız
  yukarıdan siliniyordu). Testler `testler/stok-paket.cjs`,
  `testler/stok-paket-baslikta.cjs`.
  Paketi plandan kaldırmanın tek kuralı (kullanıcı: stok, normal ve özel
  yayın paketinin eklenip çıkarılması, silinmesi karışmasın; onaylı paket
  hiçbir yoldan izsiz kaybolmasın; `yetki.ts → paketSilinebilir`,
  `paketPlandanKaldirilir`): karar verilmemiş PKG (taslak, değerlendirmede)
  "Sil"le gider, kaydı kalmaz (`paketSil`); onaylı PKG (Weekly'den gelen de)
  silinmez, satırdaki "Plandan kaldır" (`SatirIslemleri.tsx →
  PaketKararDugmeleri`, `data-paket-kaldir`; eski "İptal et") onu iptal
  eder: plandan düşer, kaydı tarihçede kalır, muhabire `paketIptal` (`kime`;
  `paketDurum(…, "iptal")`, onaylı ve üretimdeki pakette), onay sorusu
  bildirimi söyler. Önerinin "Plandan çıkar"ı (ve aşamayı geri alma,
  `plandanCikarilmis`) onaylı paketi aynı biçimde iptal eder, kararsızı
  siler; üretime ya da parçalı metne girmiş pakette durur. Özel yayının
  içeriği yalnız özel yayından geri alınır (`ozelIcerikGeriAl`; `paketDurum`
  reddeder). Stok paketin "Plandan çıkar"ı ve "Sil"i yukarıdaki gibi
  (geçici çözüm, bildirimsiz). Bir süre (24 Kasım) onaylı PKG "Sil"le
  kaydıyla gidiyordu. Test `testler/paket-sil.cjs`.

## Ekonomi ve Spor ayrı birim, kendi masalarıyla

- Ekonomi ve Spor ayrı birim, kendi masalarıyla (yukarıda, Masalar).
  Yöneticilerinin kapsamı kola göre (`yetki.ts → KOL_BIRIMLERI`).
