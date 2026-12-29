# Üretim akışı ve paket sayfası

> CLAUDE.md'den bölündü (30 Kasım 2026). Bu alanda çalışmadan önce oku. Yerini yenisine bırakmış eski kararlar ayıklandı; kalan bölümler geçerli kuraldır.

## İçindekiler

- Üretim balonu
- Üretim şablonları
- Varsayılan paket yolu
- Parçalı metin
- Aşama kutuları
- Newsdesk
- Muhabir askıda kalmasın
- Biten paket şeridi
- Kapanan paketin sözü tek yerden
- Sade paket sayfası
- Görevlendirme kartı
- Paket sayfasının başı
- Görevlendirme postası
- Ek masraflar
- Harekeler kırmızı
- Davranış durağın kimliğinden değil türünden
- Haber üretimi panosu
- Üretime giren paket akışın sürümünü taşır
- veri.ts kaydı tembel kurar
- Videolar sayfası

## Üretim balonu

- Üretim balonu (kullanıcı: paketin onayından sonra üretimin her aşamasını
  hangi masanın yapacağı tiklerle seçilsin, tekrarlanan düzen bir kez şablon
  olsun; "İş akışları" havada kalıyordu, kullanıcının çizimi; kurallar
  `uretim.ts`, ekran `bilesenler/UretimBalonu.tsx`). Aşamalar: görevlendirme,
  editoryal kontrol (parçalar: metin hep, stand ve gfx "varsa"), dil
  denetimi, gfx hazırlama (gfx varsa; dil denetiminden sonra video
  kontrolüyle yan yana), video kontrolü, yükleme (grafik montajda; gfx'i
  bekler), yayın kararı. Masalar (`URETIM_MASALARI`): Planlama, Newsdesk,
  Program, Ekonomi, Spor, Script Editor, Grafik ya da "Atla". Balon
  (`Pencere`, aşama × masa tik tablosu `UretimTablosu`) paketin şablonuyla
  açılır (`paketSablonu`: stok paketi stok şablonu, öbürü kolunun şablonu);
  şablondan farklı satır sarı "istisna" (`istisnaAsamalari`); "Şablon olarak
  kaydet" (`uretimSablonuKaydet`; ilk kayıtta yerleşikler de kayda geçer).
  "Üretime başlat" (`eylemler.ts → uretimiBaslat`, yetki `yetki.ts →
  uretimYoluBelirleyebilir`: onaylı paket, Planlama [paket değerlendiren],
  tam yönetici ya da plansızı üretime alabilen masa; özel yayın ve masanın
  takibindeki paket değil) yolu pakete yazar (`Paket.uretim`: şablon, yol,
  parçalar, `gfxTamam`), ilk durağı açar. Muhabiri belli (TBC değil)
  paketin görevi kabulde verildi (künyede görevlendiren, muhabire bildirim):
  üretim görev durağını geçip metin durağıyla, sıra muhabirde başlar
  (`uretim.ts → gorevVerilmis`, `ilkDurak`; kullanıcı: kabul edilmiş paket
  üretime başlatınca görevlendirmede havada kalıyordu); muhabir TBC ya da
  boşsa görev durağında atanır. Görev durağında kalmış eskileri sistemin
  açılış işi geçirir (`eylemler.ts → gorevDuragindaKalanlariGecir`). Akış motoru yolu kolun akışı
  yerine okur (`akis.ts → paketAkisi` → `uretimAkisi`: görev, parçalı metin,
  video kontrolü, yükleme, "Yayın kararı" genel işi; atlanan durak yok).
  Editoryal kontrol ve dil denetimi parçalı metnin aşamaları: tetkikçi ve
  dilci yoldan (`parcaYapabilir`), atlanan aşamayı parça geçer
  (`parcaIlkAsama`, `parcaDilSonrasi`). Gfx yan iş: gfx parçası dil denetiminden
  geçince Grafik'e haber (`gfxSirada`, `gfxAcik`; öbür parçaları beklemez), paket sayfasının gfx kutusunda "Gfx
  hazır" (`gfxTamamla`, `gfxYapabilir`), "Sıradaki işlerim"de de; yükleme
  düğmesi o zamana dek pasif (`gfxBekliyor`, eylem de reddeder). Üretimdeki
  pakette "Yolu düzenle" (`uretimYoluDegistir`): geçmiş aşamalar kilitli
  (`gecenAsamalar`), bulunduğu durak yoldan çıkarsa sonrakine
  (`yeniDurak`), hareket `uretimYoluDegisti`. Yol bitmeden "Yapıldı olarak kapat" (kullanıcı: yol yanlışlıkla
  verilmiş, öbür birimler sistemde değil, paket metinde bekliyordu ama
  yayınlandı; metin durağı her yolda olduğu için "Yolu düzenle" kapatamıyor):
  şimdiki aşamanın kutusunda, işin altında (`PaketDetay.tsx → EylemKarti`,
  `UretimiKapatDugmesi`, `data-uretim-kapat`), onaylı; `eylemler.ts →
  uretimiKapat`, yetki `yetki.ts → uretimiKapatabilir` ("Yapıldı"nın onay
  yetkisi `paketOnayi`; masa takibi ve özel yayın değil). Paket tamamlanır,
  künyede onaylayan, masraf onaylanır, hareket `uretimKapatildi` (muhabire);
  kaldığı durak `UretimYolu.kapandi`'da, "Tamamlamayı geri al" paketi oraya
  döndürür. Test `testler/uretim-kapat.cjs`. Ayrı "Üretim yolu" kartı
  kalktı: aşama ve masa kutularda, şablon ve istisna Planlama kutusunda. Listelerdeki ve masa sayfasındaki "Üretime al" balonu açar
  (`UretimeAlDugmesi`). Paket sayfasının "Aşamalar"ı, durum rozeti ve
  listedeki çubuk (`AsamaCubugu`) paketin kendi yolu (`akis.ts → paketYolu`:
  Planlama, masa paketinde masanın üretime alması, durakların balondaki
  adları, Tamamlandı); eski beş sabit aşama (News Gathering, Newsdesk,
  Teknik), "Newsdesk devraldı" adları ve "akış kutusu" kalktı, sıradakinin
  birimi `durakSahibi`'nden. Demoda üretimdeki örnek paketler de balonla
  başlamış (`ornek.ts → balonlaKur`, `BALON_YERI`: eski durak balonun
  yerine, şablon `PaketTanimi.sablon`, parçalar ve hareketler ondan); kayıt
  anahtarı bunun için v25 oldu, eski demo kaydı yeni örnekle açılır.
  Parça formunda tür seçimi (aşağıda, sade paket sayfası). Balonsuz onaylı paket eskisi gibi muhabirin "Yapıldı"sıyla
  kapanır; üretimdeki eski paket kolun akışıyla biter.

## Üretim şablonları

- Üretim şablonları (`organizasyon/UretimSablonlari.tsx`,
  `#/organizasyon/uretim`; eski "İş akışları" sekmesinin ve
  `#/organizasyon/akislar` adresinin yerinde, `Akislar.tsx` silindi):
  kayıtta (`Durum.uretimSablonlari`, koleksiyon `uretimSablonlari`; boşsa
  yerleşik altısı `VARSAYILAN_URETIM_SABLONLARI`: Günlük haber · Newsdesk,
  Günlük haber · Planlama, Stok · Planlama [tetkik Newsdesk, yükleme
  Planlama], Ekonomi, Program, Spor masası). Satırda aşamalar ve masaları;
  "Düzenle" adı, tikleri ve balonun hangi kol ya da stok pakette bu şablonla
  açılacağını değiştirir (`uretimSablonuGuncelle`), silinir (son şablon
  değil). Şablonu Planlama ve tam yönetici yönetir
  (`uretimSablonuDuzenler`); şablonla başlamış paketin yolu kendi kaydında.
  Test `testler/uretim-balonu.cjs`.

## Varsayılan paket yolu

- Varsayılan paket yolu (akış kimliği `yol`, `yapi.ts → VARSAYILAN_DURAKLAR`):
  Newsdesk görev verir → parçalı metin (muhabir) → video kontrolü (Newsdesk,
  revizyona iade: `geriHedefi` video durağına, yoksa metin durağına;
  gerekçe `Paket.videoIade`) → sisteme yükleme (Newsdesk; kod isteğe bağlı,
  `klipKodu`) → yayına hazır (`tamamlandi`). Output'un metin kontrolü,
  iletim, Media Manager ve News Gathering saha görevlendirmesi bu yolda yok.
  Eski yol `uretim` kimliğiyle kolsuz duruyor: damgasız üretimdeki ve eski
  damgalı paket onunla biter (`akis.ts → paketAkisi`); yeni yoldan önce
  yayınlanmış yapıya okurken yeni yol eklenir, kollar ona geçer
  (`yapi.ts → yeniYoluKur`, `tamamla` içinde).

## Parçalı metin

- Parçalı metin (`Durak.parcali`, `Paket.parcalar`, `MetinParcasi`): muhabir
  metni bölüm bölüm gönderir (ad şimdilik serbest; intro, text, PTC türleri
  sonra), PTC çekimden önce denetime girebilsin diye parçalar birbirini
  beklemez. Her parça muhabir → Newsdesk (düzeltip Script Editor'e geçirir
  ya da gerekçeyle iade eder) → Script Editor (yalnız düzeltip ilerletir) →
  hazır (`eylemler.ts → parcaGonder`, `parcaDuzelt`, `parcaIade`,
  `parcaSonHal`; yetki `yetki.ts → parcaYapabilir`, durağın yardımcısı
  yok). Video bağlantısı ancak bütün parçalar hazırken gönderilir
  (`akis.ts → parcalarHazir`, `adimIlerle`), metin parçalardan birleşir.
  Hazır: balonun beklediği parçalar gelmiş (`uretim.ts → eksikParcalar`:
  metin her zaman, intro, metin ya da röportaj türünden en az biri; balonda
  işaretliyse stand ve gfx) ve gönderilen her parça denetimden geçmiş
  (kullanıcı: muhabir intro'yu gönderip o onaylanınca metin bitmiş sayılıyor,
  video açılıyor, Grafik'e haber gidiyordu; balonun stand ve gfx işaretleri
  beklenmiyordu). Gelmeyen parça kartta "bekleniyor" satırı
  (`data-parca-bekleniyor`); balonsuz pakette beklenen yok. Test
  `testler/parca-beklenen.cjs`.
  Kart (`bilesenler/ParcaliMetin.tsx`) paket sayfasında herkese açık, düğme
  sırası gelende; dil denetmeninin sayfasında parça başına kart
  (`dilParcaSirasi`).
  Üstlenme ve çakışma (kullanıcı: Script Editor'de iş paylaştırılmıyordu, aynı parçayı iki
  kişi düzeltirse ilk gönderen geçiyor, ikincinin emeği sessizce kayboluyordu; gerçek kipte
  aynı anda basılınca biri öbürünün üstüne yazıyordu; kurallar `parcaUstlenme.ts`):
  editoryal kontrolde ve dil denetiminde parçanın metnine ilk dokunan (ya da "İade et"e
  basan) üstlenir (`MetinParcasi.ustlenen`: kişi, an, aşama; `eylemler.ts → parcaUstlen`,
  hareket yazılmaz, `guncelleme` değişmez), yazdıkça beş dakikada bir yenilenir, 30 dakika
  dokunulmayan ya da aşaması değişen düşer. Öbürleri "X düzeltiyor · n dk"
  (`data-parca-ustlenen`), alanı ve düğmeleri kapalı; yönetici rolü ya da tam yönetici onayla
  devralır (`data-parca-devral`, `parcaDevralabilir`); üstlenen "Bırak"la bırakır
  (`parcaBirak`). Gönderim (`parcaDuzelt`, `parcaIade`, `parcaSonHal`) başkasının üstlendiği ya
  da açıldığından beri metni değişmiş parçayı yazmaz (`beklenen`); ekranda kimin değiştirdiği
  ve "Metnimi kopyala" (`data-parca-cakisma`, metin panoya da), aşamayı başkası geçirince
  kişinin gönderilmemiş yazısı için de. Test `testler/parca-ustlenme.cjs`.

## Metin kutusu

- Metin kutusu (`bilesenler/MetinKutusu.tsx`; kullanıcı: muhabirden Newsdesk'e gelen metne
  erişilebilirlik ayarı ulaşmıyordu, seçilip kopyalanamıyordu): parçalı metin, Paket metni
  kartı ve biten paketin metni. Köşede (içerik her dilde sağa yaslı olduğu için solda)
  tümünü kopyala; altında iNews'teki gibi yaklaşık okuma süresi ve sözcük sayısı
  (`OkumaSuresi`; düzenlenen yazı alanının altında da).
- Okuma süresi (`okumaSuresi.ts`): iNews'in yöntemi, okunacak sözcük ÷ okuma hızı
  (sözcük/dakika). Hız kurumun iNews ayarıyla aynı olmalı: Ayarlar › "Okuma hızı (iNews)"
  (tam yönetici, `Durum.okumaHizi`, genel ayar belgesi; yoksa 125: kurumun iNews sürelerinden, kullanıcının beş örneği 305 sözcük 2:27). Sayılmayan: köşeli ve
  süslü parantez içi talimat, satır başındaki SOT:/VO:/NAT: gibi teknik işaret, hareke.
- "Metin boyu" (aşama kutularının görünüm ayarı) paket sayfasındaki bütün metin
  kutularına: sayfa açıkken kökte `--ak-metin`, çıkınca kalkar.
- Düzenlenen yazı alanı (`Hareke.tsx → HarekeliAlan`): yazarken de hareke kırmızı, kaymadan
  (kullanıcı: eski iki tam katman, hareke yer kaplayan yazı tipinde satırı farklı kırıp yazıları üst
  üste bindiriyordu). Alan saydam; arkada tek katman, alanla aynı harekeli metin (satırlar aynı
  kırılır); harekeli kelime kırmızı, harekesiz hali harekelerin bittiği yerden parçalara bölünüp her
  parça kırmızı parçanın ölçülen sağ kenarına (`.hareke-ustler`, uçlarda ZWJ harf biçimi için).
  Ölçüler alandan kopyalanır, "Metin boyu" ve pencere değişince yeniden; alan metinle uzar.
- Harekeli metnin üst katmanı (`.hareke-ust`) fareyi ve dokunuşu almıyor: seçim alttaki tam
  metinde. Test `testler/metin-kutusu.cjs`.

## Aşama kutuları

- Aşama kutuları (kullanıcı: kutular yalnız aşamayı göstermesin, iş kutunun
  içinde olsun, ilerleyince iş hangi kutudaysa oraya gidilsin; on iki ajanla
  brifing `belgeler/asama-kutulari-brifing.md`, 1. parti; `bilesenler/
  AsamaKutulari.tsx`): paket sayfasının "Aşamalar"ı dikey liste
  (`asamaListesi`: balonlu, masa ve üretimdeki pakette `paketYolu`, balonsuz
  onaylıda sade akışın üç adımı; `GorunenAsama.id`, `masa`), tek kutu açık.
  Kabul görevlendirmedir (kullanıcı: kabul edilmiş stok içerik planlamada görünüyordu): onaylı paket
  hiçbir yolda Planlama kutusunda durmaz (`paketYolu`: masa paketi masada, öbürü yolun ilk durağında);
  "şimdi kimde" muhabiri belli onaylı pakette muhabir (`gorunenSahip`; iş akışının sahibi `paketSahibi`
  aynı, "Üretime al" ona bakıyor). Görevlendirme kesinleşme anında bir kez; toplantıdaki kabul/ret
  taslak, gidip gelme muhabire bildirim göndermez.
  Masaüstünde (961+) liste solda, içerik sağda; telefonda içerik açık kutunun
  içinde, açık kutuya basınca kapanır. Şimdiki kutuda kimde satırı, teslim ve
  sayfanın işlem kartı (`EylemKarti`, çerçevesiz); geçmiş kutuda adımı yapanlar
  (künye satırları adımın türünden, `TUR_ROLLERI`), yoksa "Yapıldı"; gelecekte
  "<birim> yapacak". Seçim geçmiş adımında (`paket:<id>:asama`); seçim yokken
  şimdiki kutu açık, iş ilerleyince yeni kutuya kayılır. Eski `AsamaBuyuk` ve
  "Şimdi kimde" bloğu kalktı. Test `testler/asama-kutu.cjs`.
  2. parti, içerikler: adımın bilgisi yalnız kendi kutusunda, Bilgiler
  kartında tekrar edilmez (`bilgi`): Planlama kutusunda öneri, plan ve
  başlık, karar notu ve ek talep, balonun şablonu ve istisnaları, "Yolu
  düzenle"; video kutusunda bağlantı (kontrolde katlı birleşik metin ve
  revizyonda dönülecek adım, `iadeDonecek`); yükleme kutusunda klip kodu ve
  "gfx bekleniyor"; son kutuda yayın ya da stok satırı, işlem (geri alma, masa
  kararı) ve bütün künye (yan sütundaki künye kartı ve ayrı "Üretim yolu"
  kartı kalktı). Gfx yan iş kutusu (`gfx`, kesik kenarlı, numarasız "+"):
  metin durağının arkasında, yolun şimdisini değiştirmez; içinde dil
  denetiminden geçmiş gfx parçası salt okunur ve kopyalanır, "Gfx hazır"
  (`gfxYapabilir`) ya da kimin bitirdiği; sırası grafikteyse varsayılan kutu
  o. Özel yayın paketi kendi beş aşamasıyla (`oz-*`, `ozelPaketAsamasi`).
  İptal pakette kutular sönük, açılmaz. Parçanın satırı (`ParcaliMetin.tsx →
  ParcaSatiri`) dil denetmeninin sayfasında da aynısı; editörün, dil
  denetmeninin ve muhabirin parça adımında onay sorulmaz (video gönderiminde
  sorulur).
  3. parti, iz ve bağlantı: aşamanın süresi ve iade sayısı pakette
  (`Paket.asamaIzi`, durak başına `giris`, `sure`, `iade`): adımı değiştiren
  eylemlere dokunulmadan `veri.ts → kaydet` yazıştan önce eski ve yeni paketi
  karşılaştırır (`asamaIzi.ts → asamaIziIsle`, saf): çıkışta süre eklenir,
  girişte an, yolda geriye gidişte ve parça iadesinde çıkılan aşamanın iadesi
  artar; kutu satırında süre ("25 dk", "3 sa", "2 gün") ve ↶ iade. Ekibe özel
  aşama notu ayrı kayıtta (`Durum.asamaNotlari`, `AsamaNotu`, koleksiyon
  `asamaNotlari`; kısıtlı kişi dinlemiyor, kural okutmuyor; `yetki.ts →
  asamaNotuGorur`, `eylemler.ts → asamaNotuEkle`, `asamaNotuSil`; anma
  çalışır, temizlikte paketle gider): her açık kutunun altında, muhabirde
  yok. Parçada muhabirin gönderdiği hal (`MetinParcasi.ilk`, `parcaGonder`)
  ve editörde/dilde "Değişiklikleri göster" (`metinFarki.ts → sozcukFarki`,
  sözcükler harekesiz karşılaştırılır: harekeleme fark sayılmaz). Bildirimden
  kutuya: `#/paketler/<id>/<kutu>` (`akis.ts → hareketKutusu`: gfx haberi gfx,
  parça haberi metin durağı; ekip notunun anması da). Kişi başka kutuya
  bakarken üstte "Şimdi: X ›" (`data-asama-simdi`); açık tuttuğu kutuyu
  başkası geçirince "az önce X tarafından geçildi", sayfa kaymaz. Parça
  metni taslak olarak tarayıcıda kalır (`bilesenler/metinTaslagi.ts`,
  `trt-planlama-taslak:<paket>:<parça>:<aşama>`; gönderilince silinir).
  Masaüstünde görünüm ayarları (⚙ `data-ak-gorunum`: yazı boyu, Arapça metin
  boyu, sıklık, adım sütunu, karşıtlık; tarayıcıda
  `trt-planlama-asama-gorunum`).

## Newsdesk

- Newsdesk (kullanıcı: Next Day planlamadan çıkınca Newsdesk'in kontrolüne giriyor, güncellemek onun işi,
  Planlama yine müdahale edebilsin; Newsdesk'te EP yok; ücret ve nitelik puanı kalktı; kurallar
  `newsdesk.ts`, ana sayfa `ekranlar/ana/Newsdesk.tsx`, düğmeler `bilesenler/NewsdeskIslemleri.tsx`):
  onaylı (ve eski devralınmış) planın içeriğini Newsdesk (`operasyon`) de Planlama da düzenler
  (`yetki.ts → newsdeskteMi`, `planIcerikDuzenler`; önce onaylı plan kimseye açık değildi), PKG kararı
  da (`paketKararVerebilir`: onaydan sonra eklenen PKG kararsız kalmasın). Sayfa masaların kalıbıyla
  (kullanıcı: Programlar'ın tasarım dili; Planlama'daki gibi sabit ana sayfa, ama özelleştirilebilir de;
  `Newsdesk.tsx → NewsdeskSayfasi`, `.prg-masa.masa-newsdesk`, rengi üretim balonunun mavisi
  `--masa-newsdesk`): kendi menüsü (`AnaMenu.tsx → newsdeskMenusu`, `yetki.ts → newsdeskMasasi`: birimi
  Newsdesk olan, tam yönetici değil; Masam, Yayın planları, Ekip, İletişim) ve telefonda alt çubuğu
  (`AltCubuk.tsx → newsdeskSekmeleri`). Dört kutucuk bağlantı (`#/newsdesk/<bölüm>`, `SAYFA_IZNI.newsdesk`,
  `data-nd-kutu`): Sıradaki işlerim (`newsdeskSirasi`: Newsdesk'in durağı ya da editoryal denetimdeki
  parça), Planın paketleri (bugün/yarın; sekmeler muhabiri belli değil, sürüyor, teslim edildi,
  reddedilen, stoka dönen; ilk açılışta dolu ilk sekme), Canlı yayınlar (bugünün, ✓/✕, konuya basınca
  form), Arşiv (son 7 günün planlarında teslim edilen, reddedilen, stoka dönen; `newsdeskArsivi`);
  paketler masaların içerik kartı biçiminde (`NdPaketKarti`, `.prg-icerik`), satır düğmeleri simge (adı
  ipucunda). Sayılar tek kuraldan (`newsdeskKararlari`: sırada iş, bugün ve yarın TBC paket, sonucu
  işaretsiz canlı). Ana sayfa sabit: "Bugün karar vereceklerim" (`KararOzeti`), Planlama'nın zaman
  çizgisi beklenen paketlerle (`gunOlaylari(…, { paketler })`: bugünün planının, teslimi bugün olan
  paketi), kutucuklar ve Sıradaki işlerim; altında "Kendi alanım" (`data-nd-kendi`, `CalismaAlani`,
  "Sayfayı düzenle"yle kişinin alanları; varsayılan verilen işler, uygulanacak plan, geciken). Çizgide
  canlıya basınca formu ve ✓/✕, pakete basınca pencerede teslim saati (`eylemler.ts →
  paketTeslimSaati`, GMT, muhabire bildirim), muhabir, aşama, stok ve ret; telefonda ray okunmadığı için
  yerine şimdiden sonraki olayların listesi (`.ap-cizgi-liste`), aynı yerinde düzenleme. Muhabir atama (`paketMuhabirAta`, `paketMuhabirAtayabilir`:
  Newsdesk'e gelen paket [onaylı planın ya da üretimde]; TBC kalkar, künyede görevlendiren, yeni ve
  önceki muhabire bildirim) paket sayfasında da. Planlanan ama yayınlanmayan paket Planlama'nın
  stoğuna döner (`paketStogaDondur`, isteğe bağlı sebep; stok paketi olur, başlıktan ve hazırlardan
  çıkar, `Paket.stogaDondu`; Planlama'ya [`sahip`] ve muhabire bildirim, paket sayfasında satır).
  Teslim alınan paket gerekçeyle reddedilir (`paketNewsdeskReddet`, `Paket.newsdeskRed`; gerekçesiz
  olmaz, Muhasebe saymaz, ödeme yapılmaz; geri alınır; sonra ne olacağı sonra konuşulacak). Stoka dönüş
  sürmekte olan pakette de (kullanıcı). Görüş
  nitelik puanının yerinde (`newsdeskGorusEkle`: aşama notu, kutusu `gorus`, muhabir görmez); rapor ve
  profilde nitelik yerine "Newsdesk reddetti" sayısı. Test `testler/newsdesk.cjs`.

## Muhabir askıda kalmasın

- Muhabir askıda kalmasın (kullanıcı: muhabir metni gönderiyor, sonra ne olacağı, işin kimde olduğu
  belli değildi; tasarımcı, planlamacı ve sistem mühendisi ajanlarıyla; kararlar: süre vaadi yok,
  yalnız olgu; telefona bildirim; PTC onayı ayrı bildirim; onayda kısa not; fark muhabire de):
  "sıra kimde" tek kural `muhabirDurumu.ts` (saf): metin durağında paketin adımı muhabirin durağı
  kalıyor, sıra parçalardan: iade edilen ya da beklenip gelmeyen parça varsa ya da metin hazırsa
  (video) muhabirde, yoksa en geride kalan parçanın masasında (editoryal, sonra dil); "x itibarıyla"
  son parça hareketinden; öbür duraklarda `paketYolu` ve `asamaIzi`. Yapılacaklar'ın `sirasi`'si ve
  menü sayısı ondan (önce parçalar Newsdesk'teyken de "sıra sende" ve "Metni gönder" görünüyordu),
  satırda birim, aşama, olgu, "metin n/m hazır"; aşama kutusunun "Şimdi kimde"si de. Paket sayfasının
  başında muhabire şerit (`bilesenler/MuhabirDurumSeridi.tsx`, `data-muhabir-durum`: sende/baska;
  sıra sende ve iş, değilse birim · aşama · olgu, "Sonra: …", "Sana dönünce: video bağlantısı").
  Parça ve video gönderiminde bildirim "Gönderildi · Şimdi: X · Sonra: Y" (`useGonderimBildirimi`).
  Editör ve dil denetmeni onaylarken isteğe bağlı "Muhabire not" (`data-parca-not`,
  `MetinParcasi.not`, `parcaDuzelt`/`parcaSonHal(…, not)`): parçanın altında (`data-parca-onay-notu`),
  hareket muhabire de (`veri.kime`, ayrı bildirim değil). Stand metni hazır olunca (bütün metin hazır
  değilse) ayrı hareket `parcaStandOnaylandi` (muhabire, "çekebilirsin"); video kontrolü geçince
  (`videoOnaylandi`) muhabirin ziline. "Değişiklikleri göster" parçada herkese, muhabire de.
  Telefona (Web Push, genel anahtar açıksa ve muhabir abone olduysa): kapıda `POST /bildirim/kisi`
  (`worker/src/bildirim.ts → KISI_OLAYLARI`: parça iadesi, stand onayı, metin hazır/video sende,
  video iadesi, paket tamamlandı, haber türü değişti; başlık abonenin dilinde sabit listeden, tarayıcı yalnız olayı ve
  Strap'i gönderir; kısıtlı kişi çağıramaz, olay başına tek anahtar, çağıran başına günde 300),
  tarayıcıda `bildirim.ts → kisiyeBildir`, eylemlerde `muhabireTelefon`. Test
  `testler/muhabir-sira.cjs`, kapıda `worker/test/bildirim.test.ts`.
- Tür değişince muhabire (kullanıcı: masa türü değiştirince muhabir bilsin, önceki türe göre
  çekime çıkmasın): plandaki paket formunda (`paketKaydet`, düzenleme) haber türü (`bicim`) ya da
  masa (`tur`) değişirse hareket `paketTuruDegisti` (`veri.kime` muhabir; `eskiBicim`/`yeniBicim`,
  `eskiKol`/`yeniKol`) zile, telefona `turDegisti`. Yalnız muhabir aynı kalıp değiştiren başkasıysa;
  başlık, not, saat düzeltmesi gitmez. Test `testler/tur-degisti.cjs`.

## Biten paket şeridi

- Biten paket şeridi (kullanıcı: aşama bittikten sonra kutular yerine ince,
  düzenli şerit; başlık, muhabir, tarih; `bilesenler/BitmisPaket.tsx`, kurallar
  `bitmisPaket.ts`): tamamlanan ya da "yapılmadı"yla kapanan paket
  (`bitmisMi`). Şeride basınca paketin sayfası açılır (kullanıcı: aşağı açılan
  aşamalar tekrardı, sayfada aşamalara giden yol var; `data-dogrudan`, planlamacıda
  da kart penceresi araya girmez); şerit aşağı açılmaz. Yapım dosyasında aşama
  kutularının listesi (`listeKur`) zaman çizgisi olarak, birim ne kadar görmeliyse o kadar: yapan künyeden (`TUR_ROLLERI`), saat,
  süre ve ↶ iade (`asamaIzi`), son metin, video, klip kodu, ekip notları.
  Görünürlük `bitmisGorunum`: süre Planlama, kademe ve tam
  yöneticide hepsi, masada yalnız kendi aşaması; ekip notu `asamaNotuGorur`;
  muhabir süre ve not görmez; muhasebeci yalnız yapanlar. Paket sayfasında
  yalnız Yapım dosyasında (`#/paketler/<id>/yapim`) aynı içerik ve tam künye; muhabirin
  Haberlerim'inde şerit listesi. Paketler sayfasının her sekmesi de şerit
  (kullanıcı: paketler dağınık durmasın, yalnız başlık, gün, muhabir;
  öneriden ayırt edilsin, muhabire ve güne göre sıralansın; `PaketSeridi`,
  `PaketListesi`; Paketler'in her sekmesi ve muhabirin Haberlerim'i aynı bileşen): her paket
  ayrı kutu, kenarı ve tür etiketi durumunun renginde (`paketSeritTuru`: süren mavi, yayın
  yeşil, stok gri, yapılmadı ve iptal kırmızı). Baştaki etiket paketin türü (`BICIM_KODU`:
  PKG, W&T…; kullanıcı: paket simgesi kargo kutusu gibi duruyordu): 60 px sabit genişlik,
  kelime ortadan bölünmez, uzun tek kelime küçülür, çok kelimeli ad alt alta; `lang="en"`
  (Türkçede büyük harf "İ" olmasın). Şerit her dilde Arapçadaki gibi sağdan dizilir (kullanıcı:
  Türkçe ve İngilizcede de; `.bp-serit` rtl): etiket ve renkli kenar sağda, başlık sağa dayalı,
  ok solda, altındaki ince aşama çizgisi sağdan başlar; Latin ad ve tarih kendi yönünde
  ("25 Ara"); gün
  `paketGunu` (biten pakette bittiği gün, sürende teslim günü, yoksa planın günü). "Sırala"
  (`data-paket-sira`, `useAdimDurumu`): güne (gruplu; her sekmede yeniden
  eskiye, aşağı doğru; kullanıcı, önce Aktif'te yakından uzağaydı), muhabire, aşamaya (gruplu),
  başlığa, son değişene. Tablo kalktı. Test `testler/bitmis-paket.cjs`.

## Kapanan paketin sözü tek yerden

- Kullanıcı: paket görünümleri standart olsun, fazlalık ve karmaşa kalmasın (üç ajanla incelendi, taslağı onayladı).
  Kapanmış paketin (tamamlandı ya da iptal, `kapandiMi`) adı, tonu, günü ve sebebi yalnız `paketSonucu.ts →
  paketKapanisi`: rozet, kart, şerit ve sayfa onu okur, kendi sözünü yazmaz (yayınlanmış haber kartta "Üretimde",
  yayınlanmamışı şeritte "Yayınlandı" görünüyordu). Sonuçlar: Yayınlandı, Yayına hazırlanıyor (muhabire "Teslim alındı"),
  Stokta, Hazır (özel yayın içeriği), Yayın bekliyor, Newsdesk reddetti, Haber düştü, Muhabir yapamadı, Yapılmadı (türsüz
  eski kayıt), Ertelendi → gün, Reddedildi, Başka muhabire verildi, İptal edildi.
- Sayfa: sonuç ve günü imzada, sebep başlığın altında (`data-pk-sebep`); künyede yukarıda yazan biçim, tür ve yayın
  yinelenmez, yapılmayan pakette teslim yok. İptal, ret ve devir de aynı sade sayfa ve yapım dosyası (altı boş aşama
  kutusu çıkıyordu). Yapım dosyası (`BitmisPaket.tsx → YapimAsamalari`): yapılmayan pakette yalnız geçilmiş aşamalar,
  künyede yalnız aşamada adı geçmeyen roller; video sayfada, klip kodu yalnız sayfada oynamıyorsa.
- Yapılmayan paketin günü her yerde kapandığı gün (`bitmisTarihi`). Şerit rengi: yayınlanan yeşil, bekleyen turuncu,
  stoktaki gri, reddedilen ve yapılmayan kırmızı.
- Biten paketin bağlantısı kart penceresini atlar, doğrudan sayfa (`kartAtlanir`; kullanıcı onayladı): kartta yapılacak iş
  yok, video ve metin bir tık ötede kalıyordu. Süren pakette, stokta ya da özel yayınını bekleyende kart açılır.
  Test `testler/kapanis-tek-dil.cjs`.

## Sade paket sayfası

- Biten paketin sayfası haber öğesi (kullanıcı, üç tur taslaktan sonra: kartta çok düğme var; paket
  ortaya çıktıktan sonra yapım aşamalarının fiili işlevi kalmıyor, ortaya çıkanın temiz çıktısı olsun,
  süreç ana ekranda olmasın; "ajans haber öğesi" taslağı seçildi; `ekranlar/PaketOgesi.tsx`): kod satırı
  (biçim · tür · şehir · süre), imza (muhabir bir kez, sonuç ve günü), Arapça başlık, video (`Videolar.tsx → PaketOynaticisi`, yerinde oynar), metin senaryo
  düzeninde (`PaketMetniKarti sade`: parça etiketi, okuma süresi, parça kopyala, "Tümünü kopyala"), künye
  (aynı kişinin rolleri tek satır `birlesikKunye`, muhabir imzada; teslim, slug (video değil;
  kullanıcı: video yukarıda görünüyor, slug paketin yayındaki adı, video silinse de onunla ulaşılıyor), "Yapım dosyası ·
  n aşama · süre · iade" özeti `yapimOzeti`, süre/iade `bitmisGorunum`'e göre). Telefonda video, metin,
  künye; masaüstünde (961+) başlık boydan, solda video ve künye, sağda metin. Düğme yok; sağ üstte yalnız
  "İşlemler" menüsü. Yapım dosyası ve Görev yalnız künyenin en altında (kullanıcı: aynı giriş iki yerde
  olmasın, her pakette standart): "Görev" satırı (`GorevSatiri`, `data-gorevlendirme-ac`, "Görevlendirme
  nasıl yapıldı" → `GorevlendirmePenceresi`; taslak ve değerlendirilen pakette yok), sonra "Yapım
  dosyası" özeti (`data-pk-yapim-ozet`). Sağ üstteki ve süren pakette şeritteki Yapım dosyası bağlantıları
  kalktı; yayına hazırlık sürüyorsa onun satırı; teslimin Newsdesk reddi
  ve stoka dönüş paketin sonucu olduğu için imzanın altında (`NewsdeskSatirlari`, muhabir de görür).
- Pakete her yerden aynı giriş (kullanıcı: özel yayında, Next Day'de, listede, nerede tıklanırsa önce
  Special Coverage'daki kart; bilgi ve işlev her yerde aynı, ikilik olmasın; `ekranlar/
  PaketKartiPenceresi.tsx`, `App.tsx`'te bir kez): planlamacı ve yöneticide (`yetki.ts →
  paketKartiylaAcar`) `#/paketler/<id>` bağlantısına tıklama belgede yakalanır, sayfa yerine pencerede
  standart kart açılır (özel yayın içeriğinde `OzelIcerikKarti`, ötekinde `StokKarti` + kalem
  `OzelMetniDugmesi`). Koddan gidenler (tablo satırı, öneri yolu) `yol.ts → paketiAc` ile aynı yoldan.
  Kartın başlığı bağlantı değil; paketin sayfasına tek giriş kartın en altındaki "Paket sayfası" kutusu
  (`StokSayfasi.tsx → PaketSayfasiKutusu`, `data-paket-sayfasi`, `data-dogrudan` yakalanmaz). Kartta
  kalem yayına yansıyan metin (strap, şehir, slug); yayın günü düğmesi yalnız özel yayın içeriğinde,
  Next Day/Weekly paketinin günü planın (kartta yazar, değiştirmesi planın ekranında). Muhabir ve sade
  ekranlı (dil denetmeni) doğrudan sayfaya gider. Yakalanmayan: alt sayfalar (`/yapim`, aşama kutusu),
  listenin sekmeleri (`#/paketler/<sekme>`, kayıtta olmayan kimlik), değiştirici tuş, zaten o paketin
  sayfasındayken, `target`li ve kendi işini yapıp yönlendirmeyi kesen bağlantı; görev postasına gitme
  (`gorevPostasinaGit`) sayfaya.
- Süresi dolan video (`vitrin.ts → paketVideosu`: WeTransfer/Smash 7 gün; kullanıcı: işe yaramayan koca
  alan kalmasın): kutu çizilmez, künyede klip kodu ve "<servis> bağlantısının süresi doldu". Süresiz
  bağlantı (Drive, Dropbox) sayfada hep oynar; vitrinin 30 günü yalnız Videolar'ın.
- YouTube bağlantısı paketin videosu sayılmaz (kullanıcı: "YouTube linkleri video olarak kabul
  edilmesin"; muhabirler haberi YouTube'dan göndermiyor, bağlantı kaynak ya da kanal): `vitrin.ts →
  youtubeMu`. Videolar'da, paket sayfasında, salonda çıkmaz, oynatılmaz; video kutusuna girilince uyarı
  ve düğme kapalı, video aşamasını geçirmez. Kayıttaki eski bağlantı silinmez, yalnız gösterilmez.
- Yapım dosyası (`#/paketler/<id>/yapim`; bildirimin aşama kutusu bağlantısı da buraya düşer): ürüne
  geri bağlantı, muhabir çipi, işlemler, görev künyesi, yapım aşamaları (`YapimAsamalari`) ve tam
  künye, karar düğmeleri (geri alma, stoka dönüş, Newsdesk reddi, yapılmadı), Newsdesk notları,
  gönderilen dosyalar, yazışma, ek masraf, hareket geçmişi. Metin yalnız ürün sayfasında.
- Süren paketin ana ekranı da haber öğesi (kullanıcı: standart kart her yerde, süren pakette de):
  imzada aşama rozeti (`PaketDurumRozeti`), kod satırında teslim günü, başlığın altında durum şeridi
  (`data-pk-suren`: aşama, gecikti, teslim; Yapım dosyası künyenin altında); künyede
  yayın satırı yok. Üretimin işleri (aşama kutuları, parça, video, onay) Yapım dosyasında
  (`#/paketler/<id>/yapim`, geri bağ "Pakete" `data-pk-urune`); bildirimin aşama kutusu bağlantısı
  (`#/paketler/<id>/<kutu>`) ve eğitim sahnesi (`egitim.ts`) doğrudan oraya. "yapim" aşama kutusu
  seçimi değil (`AsamaKutulari kutu`'ya geçmez: geri gelince seçili kutu korunur). Test `testler/paket-suren.cjs`.
- Süren paketin yapım dosyası eski düzende (aşama kutuları iş tezgahı); koordinasyon notları, "Bilgiler" kartı, Strap
  düzenleme kartı ve "Başka muhabire ver" sayfadan kalktı (eylemleri yerinde), hareket geçmişi katlı
  (`data-paket-gecmis`). "Paket metni" kartı (`bilesenler/PaketMetni.tsx → PaketMetniKarti`, kurallar
  `paketMetni.ts → paketSenaryosu`): Strap → intro → metin (röportajlar girildiği yerde, aslı sönük
  üstte) → stand; gfx grafiğin içeriği, kendi kutusunda. Parçanın türü `MetinParcasi.tur` (intro, metin,
  röportaj, stand, balonda gfx seçildiyse gfx; formda düğme, adı türden gelir, serbest), röportajda
  konuşmanın aslı `asil`; eski parçada addan tahmin (`parcaTuru`: INTRO, PTC, SOT, مقابلة…). Test
  `testler/paket-ogesi.cjs`.

## Görevlendirme kartı

- Görevlendirme kartı (kullanıcı: paket yapılırken ya da sonra muhabire görevlendirmede ne söylendiği,
  ne üzerine görevlendirildiği istenince görülsün; `gorevBilgisi.ts`, saf, saklanmaz;
  `bilesenler/GorevlendirmeKarti.tsx`): paket sayfasının başında "Görevlendirme" (`data-gorevlendirme-ac`;
  taslak ve değerlendirmede değil), pencerede görevlendiren ve anı (künye, yoksa `Paket.gorev`), nereden
  (Next Day günü ve başlığı, Weekly, özel yayın, plansız görev, öneriye bağlantı), Strap, yer, açıklama,
  teslim ve yayın günü, فكرة المعالجة/المعالجة البصرية (paketten, yoksa öneriden), planlamacının başlıktaki
  muhabire notu, karar notu, ek talep, koşul, paket notları ve görevlendirme postası. Muhabir planı ve
  başlık havuzunu okuyamadığı için başlığın adı ve not onay hareketinden (`planaMuhabirEklendi`). Postanın
  konusu ve metni gönderildiği haliyle izde (`Paket.takdirBildirimi.konu`/`metin`; PKG geri bildirimi, Weekly
  zarfı, özel yayın görev postası, asistan); önceki postalarda yalnız an, "metni kaydedilmemiş". Test
  `testler/gorevlendirme.cjs`.

## Paket sayfasının başı

- Paket sayfasının başı (kullanıcı: Arapça başlık sağa yaslansın, TRT-AR koduna gerek yok, muhabirin adı
  kesilmesin; dört düğme basınca açılan tek menüde, postası Bildir olsun; iptal de gelsin): başlık
  `Icerik blok` (sağa yaslı), kod başlıkta yok, muhabirin adı tek satırda kesilmeden (`.paket-basi`).
  Muhabir ata/değiştir, Bildir (görevlendirme postası,
  gitmişse "Bildirildi"), teslim günü ve "Paketi iptal et" tek "İşlemler" menüsünde (`bilesenler/
  PaketIslemleri.tsx`, `data-paket-islemler`; yalnız yapabildikleri, hiçbiri yoksa düğme yok); pencereleri
  dışarı açık (`MuhabirAtaPenceresi`, `TeslimGunuPenceresi`, posta
  `GorevlendirmeKarti.tsx → useGorevPostasi`), teslim satırı yalnız durumu söyler (`TeslimSatiri dugmesiz`).
  İptal (kullanıcı: herhangi bir aşamada, sebep isteğe bağlı, genel işleyişe uysun, havada durmasın,
  arşive kalksın; `eylemler.ts → paketIptalEt`, yetki `yetki.ts → paketIptalEdilebilir`: karar veren
  [Planlama, kendi planında Newsdesk], tam yönetici, masanın takibindekinde masa; biten ve özel yayın
  paketi değil): paket iptal (`Paket.iptal`: kim, ne zaman, sebep), bekleyen işaret silinir, hazır
  paketlerden çıkar, plan çizmez; önerinin planda başka canlı izi yoksa öneri karar listesine dönmesin diye
  arşive (`Oneri.arsiv`); muhabire ve masaya `paketIptal` (sebep `veri.not`, metin `hrPaketIptalSebep`).
  Sayfada iptal satırı (`IptalSatiri`, `data-paket-iptal-satiri`), Paketler › Arşiv'de "iptal" sonucu.
  Test `testler/paket-iptal.cjs`.

## Görevlendirme postası

- Paket sayfasında "Gönderilen dosyalar" (`PaketDetay.tsx`, `transfer.ts →
  paketTransferleri`): önerinin bağlantıları ve postası ile görevlendirme
  postasının yazışmasındaki aktarım bağlantıları (muhabir dosyayı çoğu zaman
  o postaya yanıtla gönderiyor; `takdirBildirimi.konu`'nun konu çekirdeğiyle
  aynı gelen postalar). Kart ve önizleme kuralı posta-cagri.md'de.

- Görevlendirme postası (kullanıcı: Weekly'de şartlı kabul edilip sonra kabul edilen, Programlar için
  görevlendirilen paketin postası hiçbir yerden gönderilemiyordu: Next Day'in bildirim sayfası yalnız
  plandakini, Weekly'nin penceresi yalnız doğrudan kabulü alıyor; paket sayfası tek yer):
  Görevlendirme düğmesinin yanında "Görevlendirme postası" (`GorevlendirmeKarti.tsx →
  useGorevPostasi`, bugün paketin İşlemler menüsünde "Bildir", `data-gorev-postasi` yok/gitti; yetki `eylemler.ts → gorevPostasiGonderebilir`:
  muhabiri belli, onaylı ya da üretimdeki paket, Planlama ve tam yönetici). Posta penceresi şablon seçili
  açılır (`YeniPosta secili`), şablon paketin masasından (`takdir.ts → gorevPostasi`): özel yayın
  içeriği kendi şablonu; Ekonomi, Spor ve Programlar paketi stok görevlendirmesinin şablonu, tablo yerine
  bilgi satırlarıyla (posta-cagri.md); öbürü PKG geri bildirimi (plansız pakette gün teslim
  günü). Birimin görüşü (masanın "Uygundur" notu, `birimGorusu`) her görev postasında kapanıştan önce
  "رأي القسم:" ile (kullanıcı; `gorusuYaz`), gönderen pencerede silebilir. Ayarlar › Muhabire geri bildirim'de ve pencerede düzenlenir (`TakdirFormu tur`). Gidince iz
  `Paket.takdirBildirimi` (`gorevPostasiGitti`, hareket `takdirBildirildi`), düğme yeşil, yeniden
  gönderim sorulur. Şartlı paket kabul edilince (Şartlı kabul bekleyenler, ana pano, paket sayfası;
  `sartliKabulEt`) bildirimde "Görevlendirme postası" düğmesi paketin sayfasına gidip pencereyi açar
  (`gorevPostasinaGit`). Test `testler/gorev-postasi.cjs`.

- Görev postasının yanıtındaki video pakete (kullanıcı: muhabir videonun bağlantısını görevlendirme
  yazışmasının sonunda gönderiyor; konu paketle eşleşince pakete kendiliğinden yazılsın;
  `postaVideo.ts → postaVideoEslesmesi`, `eylemler.ts → postaVideosunuIsle`, her yeni gelen postada
  `postaIsle`'den). Kural dar, yanlış bağlantı kaçırılandan zararlı: gönderen paketin muhabiri
  (`muhabirAdresleri`); konu çekirdeği gönderilen görev postasının konusu (`takdirBildirimi.konu`) ya da
  şablonun bugünkü konusu, olmazsa konuda strap geçiyor (en az 8 harf); onaylı, üretimde ya da
  tamamlanmış, reddedilmemiş paket; görev 45 günden eski değil, görev postası yanıttan sonra değil;
  metnin yeni yazılan kısmında (alıntı/imza hariç) video bağlantısı: aktarım servisleri
  "Gönderilen dosyalar"ın kuralından (`transferCoz`; Google Docs belgesi, Dropbox görseli/belgesi
  değil), video siteleri (YouTube değil: kullanıcı, muhabirler haberi YouTube'dan göndermiyor; yanıttaki
  YouTube bağlantısı kaynak ya da kanal, video sanılıyordu) ve video dosya uzantısı. Konuda eşleşen birden çok paket ya da dolu video
  alanı (Newsdesk iade etmediyse) → yazılmaz, posta Posta'da kalır. Konu hiçbir paketle tutmazsa
  (kullanıcı: görevli muhabirin her postası izlensin, yalnız görev postasının yanıtı değil) gönderenden:
  muhabirin video bekleyen paketi (onaylı ya da üretimde, videosu yok ya da iade, görev postadan önce,
  pencerede) tekse ona (hareket `konusuz`, geçmişte "konu görevle eşleşmedi"); birden çoksa belirsiz, tahmin
  edilmez. Bağlantı muhabirin bir paketinde (ana ya da ek) zaten varsa "zaten pakette": ikinci pakete gitmez.
  Birden çok bağlantıda ana video postadaki ifadeden (kullanıcı: muhabir paketle rushes da gönderiyor, ana
  videoyu bir ifadeyle söylüyor; `postaVideo.ts → baglantiTurleri`, `anaVideoSec`): bağlantının satırında ya
  da hemen üstünde ve dosya adında rushes işareti (rush, raw, خام, لقطات…) paketinkinden (PKG, تقرير, نهائي,
  مونتاج…) önce sayılır; ifade yoksa ilk bağlantı. Boyut ölçüt değil (ham görüntü çoğu zaman paketten büyük).
  Karşılık bulunmayan ifade çıkarsa listeler güncellenir. Öbürleri `Paket.ekVideolar` (rushes işaretiyle):
  paket sayfasında ana videonun altında "Ek bağlantılar", "Ana video yap" (`anaVideoYap`, planlama ve
  Newsdesk; hareket `anaVideoDegisti`, "video geldi" bildirimi tetiklemesin diye ayrı tür) yer değiştirir. Paket muhabirin video durağındaysa (ya da parçalı
  metnin parçaları dönmüşse) muhabir sistemden göndermiş gibi `adimIlerle`: teslim anı postanın
  saati (`postaZamani`), sıradaki masaya bildirim; değilse yalnız `Paket.video` (balonsuz pakette
  muhabirin kutusunda görünür). İki yolda da görevi gönderene (`takdirBildirimi.kisiId`, yoksa
  postayı çeken) zil ve tercihine göre telefon (bildirimler-anma.md › Bildirim tercihleri).
  Özellikten önce düşen ya da takılan postalar için Posta başlığında "Geçmiş postalardaki videoları
  pakete yaz" (`data-posta-video-tara`, `gecmisPostaVideolari`; kullanıcı: halihazırdaki postaları
  görmüyordu, hangisi neden takıldı görünsün): son 45 günün gelen postaları aynı kuralla, en yeni
  önce (sonradan düzeltilmiş bağlantı yazılsın, eskisi "dolu" kalsın); telefon çalmaz, zilde kayıt
  kalır. Pencerede yazılanlar önce, sonra neden (`postaVideoIncele`: gönderen muhabir değil, konu
  tutmadı, iki paket, video alanı dolu, paket uygun değil, zaten pakette); paketi belli satır
  pakete gider. Belirsiz satırda gönderenin aday paketlerinden biri seçilip "Pakete yaz"
  (`postaVideosunuPaketeYaz`; kuralın adayı ya da kuralın zaten götürdüğü paket; hareket `secen`). Yeniden basmak zararsız (yazılan "zaten pakette"). Hareket
  `videoGeldi`, muhabirin adıyla, `veri.posta` ("görev postasına yanıtla gönderdi").
  Yanlış pakete yazılmış video (kullanıcı: postadan otomatik yazıldı, planlamacı yanlış olduğunu görünce
  silebilsin): paket sayfasının İşlemler menüsünde "Bu video bu pakete ait değil" (planlama ve Newsdesk,
  `paketGorevVer`; sayfada ayrı düğme yok). Pencerede "Yalnız kaldır" ya da muhabirin video bekleyen öbür
  paketi (`yanlisVideoAdaylari`). `videoYanlisPaket`: ana video ve aynı postayla gelen ek bağlantılar
  (aynı geliş anı) çıkar, bağlantı `Paket.reddedilenVideolar`'a yazılır (`postaVideoIncele` o pakete bir
  daha yazmaz, geçmiş tarama da); video paketi video durağından (parçalıda metin durağından) ilerletmişse
  paket o durağa döner, teslim anı ve yayına hazırlık silinir (geçersiz teslim performansa sayılmaz);
  yayınlanmış ya da balonsuz paketin aşaması değişmez. Taşımada seçilen pakete muhabir postayla göndermiş
  gibi yazılır (video durağındaysa ilerler). Hareketler `videoKaldirildi` (taşındıysa hedefin başlığı) ve
  hedefte `videoGeldi` `veri.tasiyan`. Test `testler/video-yanlis.cjs`, `testler/video-yanlis.mjs`.
  Çekme yalnız
  bir Planlama tarayıcısı açıkken (EWS köprüsü). Test `testler/posta-video.cjs` (kutu
  `window.__postaCek` ile sahte; verilince demoda da çekme düğmesi çıkar).

## Ek masraflar

  Pencerede konusu hiçbir pakete uymayan, muhabirin birden çok paketi video beklerken gelen posta
  (`PostaVideoIncelemesi.konusuz`: plan isteği, metin kontrolü…) kapalı "Paket seçilecek" grubunda
  (`data-pv-secilecek`; kullanıcı: her satırda tek tek seçmek karmaşık); aynı Strap'li iki pakete uyan belirsiz
  açıkta. Özet "daha önce yazılmış" sayısını da söyler (ikinci taramada "0 yazıldı" yanıltıyordu).
- Ek masraflar (kullanıcı: muhabir girer, Planlama onaylar; "Yapıldı"nın onayı
  masrafı da onaylar, künyeyle Muhasebe'ye; `Paket.masraflar`, `Masraf`: çekim,
  ulaşım, konaklama, harcırah, diğer [açıklama zorunlu]; tutar, para birimi
  [Muhasebe'nin tanımları, muhabir okuyamadığı için yoksa USD/EUR/TRY,
  `paraBirimleri`], açıklama). Paket sayfasında `MasrafKarti`; girer/siler
  `yetki.ts → masrafGirebilir` (onaylı ya da üretimdeki paketin muhabiri, onun
  adına paket değerlendiren; onaydan sonra kimse). Onay `Paket.masrafOnayi`:
  `isaretUygula` "yapıldı"yı onaylarken yazar; üretimden (işaretsiz) biten pakette
  "Masrafları onayla" (`masrafOnaylayabilir`, hesap yetkisi `paketOnayi`). Onay
  kuyruğunda ve panonun onay satırında tutar görünür. Muhasebe: onaylı masraf işin
  satırında ve künyesinin altında (`MuhasebeIsi.masraflar`), ayın satırında para
  birimine göre toplam (`AylikDokum.masraf`, ödemeye katılmaz), CSV'de sütun. Kural:
  kısıtlı kişi `masrafOnayi`'ni yazamaz, onaylanmış masrafı değiştiremez
  (`firestore.rules → masrafAyni`, j'den desenle). Test `testler/paket-metni.cjs`.

## Harekeler kırmızı

- Harekeler kırmızı (kullanıcı: dil denetimi harekeliyor; `bilesenler/
  Hareke.tsx`): harekeyi ayrı `<span>`'da boyamak Chrome'da çalışmıyor (harf
  ve hareke tek parça çiziliyor), bu yüzden iki katman üst üste: altta tam
  metin `--hareke` renginde, üstte harekesiz metin (`harekesiz`) yazı
  renginde; hareke eni sıfır, harfler çakışır, açıkta harekeler kalır.
  Okunur metin `HarekeliMetin` (parçanın okunur hali, paket metni; ekran
  okuyucu ve kopya alttaki tam metni alır), yazı alanı `HarekeliAlan`
  (parçalı metnin denetim alanı, dil denetmeni ekranı; düzeni yukarıda). Yalnız
  ekranda; kayıt, çıktı, Word ve posta düz metin. Test `testler/hareke.cjs`.

## Davranış durağın kimliğinden değil türünden

- Davranış durağın kimliğinden değil türünden: ekran ve eylem `adimTuru(p)`
  sorar, `p.adim === "kontrol"` yazılmaz. Geri gönderilen iş geride kalan son
  metin durağına, yoksa bir öncekine döner (`geriHedefi`). Genel iş
  `adimIlerle` ile ilerler, notu pakete, `durakTamamlandi` hareketi.

## Haber üretimi panosu

- Haber üretimi panosu (`#/uretim`, `Listeler.tsx → UretimPanosu`; kullanıcı:
  güncel sisteme göre, önce yapının eski akış durakları sütundu): sütunlar
  üretim balonunun aşamaları (`uretim.ts → PANO_SUTUNLARI`, `panoSutunu`):
  görevlendirme, muhabir, editoryal kontrol, dil, video, (gfx sırası varsa)
  grafik, yükleme, yayın kararı; metin durağındaki paket en geride kalan
  parçasının aşamasında, bütün parçalar hazırsa muhabirde (video). Kartta
  işin masası (`panoMasasi`) ve aşamada geçen süre (`asamaIzi`, 180 dakikayı
  aşan kırmızı); balonsuz eski üretim paketi "Eski akışla süren" sütununda.
  Metin kontrolü ve video panoları yapının durakları. Test
  `testler/uretim-panosu.cjs`. Sırası gelen işler her birimin
  kataloğunda "Sıradaki işlerim" (`genSiram`); örneksiz yeni birimin ana
  sayfası onunla açılır.

## Üretime giren paket akışın sürümünü taşır

- Üretime giren paket akışın sürümünü taşır (`Paket.akis`, `akisDamgasi`):
  sonradan yayınlanan düzen yalnız yeni paketlere uygulanır. Damgasız ama
  üretimdeki paket (damgadan önce girmiş) başlangıç düzeniyle (sürüm 0) sürer.

## veri.ts kaydı tembel kurar

- `veri.ts` kaydı tembel kurar: örnek veri akış kurallarını kullanıyor,
  `akis → yapi → veri` döngüsünde açılışta akış henüz tanımsız olurdu.
  Kurulurken `anlik()` null döner, yapı o an varsayılan.

## Üretim teslimle biter (teslim alındı, yayına hazırlık, teknik iade)

- Kullanıcı: muhabir için son kısım paketinin teslim alınması, ödeme tahakkuku orada; Media Manager'a
  link, yükleme, montaj, seslendirme ve iNews haber merkezinin iç işi, ayrıntısı sisteme aktarılmaz;
  "yayın kararı" aşama değil, paketin sonraki hayatı (plana girerse yayınlandı, girmezse stokta).
- Balonun ve yolun aşamaları `uretim.ts → BALON_ASAMALARI` (görev, editoryal, dil, grafik, video):
  "yukleme" ve "yayin" eski şablon ve kayıtlarda kalır, yola, balona, panoya girmez. Son durak video
  kontrolü; geçince paket tamamlanır ve `Paket.hazirlaniyor` (yayına hazırlanıyor). Aşama kutularının
  son kutusu "Teslim alındı". Grafik yan iş, teslimi beklemez.
- Paket sayfasında "Yayına hazırlık" (`bilesenler/YayinHazirligi.tsx`; Newsdesk, Planlama, tam yönetici;
  muhabir görmez): tek satır, "Yayına hazır" (`yayinaHazirIsaretle`, `Paket.yayinaHazir`) ve "Teknik
  sorunla iade et" (yalnız Newsdesk ve tam yönetici, `teknikIade`; Media Manager sistemde değil). İade
  nedeni zorunlu; paket muhabirin metin durağına döner (`videoIade` montaj formunun üstünde), yeniden
  teslim video kontrolünden geçer; düzeltme sayısı artmaz (performansa girmez), `teknikIadeler` izde.
  Yalnız yayına hazırlanırken; "Yayına hazır"dan sonra iade yok.
- Ödemesi kapanmış (onaylı) ayda teslim alınmış paket iade edilirse iş o ayda sayılı kalır
  (`Paket.kapanmisTeslim`, `muhasebe.ts → muhabirIsleri`), yeniden teslim ikinci kez sayılmaz;
  sayfada uyarı. Kapanmamış ayda iade edilen iş sayımdan düşer, yeniden teslimde girer.
- Muhabirin aşama kutularında Planlama, masa ve gfx kutusu yok; rozet muhabire "Teslim alındı",
  öbürlerine "Yayına hazırlanıyor". Eski yolun yükleme/yayın durağındaki paket sistemin açılış işinde
  bir kez teslim alınmış olur (`yuklemeDuraklariniKapat`). Next Day'in "hazır" listesi planlamacının
  seçimi, değişmedi. Testler `uretim-balonu.cjs`, `teslim-hazirlik.cjs`.
- Sonraki adım (kullanıcı): yayına hazırlıkta Media Manager'a e-posta şablonu, gelen yanıta göre işaret.

- Parçanın düzeltilmiş hali (kullanıcı: muhabir editörün düzelttiğini görsün, metinler birbirine
  girmesin; `ParcaliMetin.tsx → DuzeltilmisMetin`): okuyanın (muhabir dahil) tek metin kutusu; düzeltme
  varsa üstünde "Temiz metin" (varsayılan) / "Değişiklikler". Değişikliklerde muhabirin gönderdiğine
  (`ilk`) göre çıkarılan kırmızı üstü çizili, eklenen yeşil; altında küçük açıklama. Kopyala hep temiz
  metni. Silinenin ardından eklenen gelince araya boşluk (`FarkYazisi`; sözcükler yapışıyordu).
  Düzelten kişi yazarken fark eskisi gibi katlanır "Değişiklikleri göster". Test `muhabir-sira.cjs`.

## Videolar sayfası

- Videoya basınca doğrudan oynar (kullanıcı: ikinci dokunuş istemesin; Videolar, paket sayfası, salon aynı
  oynatıcı): doğrudan oynayan video (WeTransfer, Dropbox, doğrudan dosya) önce sesli başlatılır;
  bağlantı kapıdan geç gelince tarayıcı basışın iznini düşürüp sesli oynatmayı reddediyor, o zaman sessiz
  başlar ve videonun üstünde "Sesi aç" (`Videolar.tsx → KendiligindenVideo`, `data-vt-ses-ac`). Drive kendi
  oynatıcısında (orada oynat'a ayrıca basılır): Google dosyayı başka siteye vermiyor (403), doğrudan
  `<video>` denemesi hiç tutmuyordu, kaldırıldı. Test `testler/video-otomatik.cjs`.

- Videolar (`#/videolar`, menüde Paketler grubunda; kullanıcı: gelen paketlerin videoları bir video sitesi gibi,
  başlık, kısa açıklama ve yapanla; ekstra bir şey değil, elimizdekinin başka gösterimi; süresi biten
  kendiliğinden kalksın). Kural `src/vitrin.ts` (saf, saklanmaz), ekran `ekranlar/Videolar.tsx`.
  Kaynak paketin video bağlantısı (`Paket.video`); iptal paket ve görülemeyen paket (`paketGorebilir`) yok.
  İzin `SAYFA_IZNI.videolar` (üretimi izleyen birimler ve muhabir). Menü: Planlama
  (Paketler grubu), Newsdesk (Masam), yönetici (Yönetim).
- Muhabirde "Videolarım" (kullanıcı: muhabir kendi videosunun önizlemesini görsün): muhabir ekranında
  (dış ve iç muhabir, `muhabirEkraniMi`) menüde Yayınlananlar grubunda, sayfa başlığı da; liste yalnız
  kendi paketleri (`vitrinVideolari`: paketin ya da önerisinin muhabiri; iç muhabir bütün paketleri
  görebildiği için ayrıca süzülür). Gerçek kipte Firestore başkasının paketini dış muhabire zaten vermiyor.
  WeTransfer önizlemesi muhabirde de: kapı (`POST /aktarim`) kısıtlı kişide istekte paketin kimliğini
  ister (`aktarimKapi.ts → aktarimPaketi`; oynatıcı adresin paketini bildirir, MXF şeridi aynı adresle),
  paket belgesini muhabirin kendi oturumuyla okur ve adres o paketin ana ya da ek video bağlantısı mı
  bakar (`worker/src/aktarim.ts → paketteAktarimVar`; kapı herhangi bir WeTransfer bağlantısını kurum
  adına çözen açık aracıya dönmesin). İzin 10 dk önbellekte; önbelleksiz denetim kişi başına günde 300
  (`AKTARIM_SINIRI`). Test `videolar.cjs`, `worker/test/worker.test.ts`.
- Geliş anı `Paket.videoZamani` (adimIlerle'nin video yazışı ve postadan gelen video; postadan geldiyse
  postanın saati: geçmiş tarama günler önceki postayı işleyebiliyor); eski kayıtta teslim anı
  (`muhabirTeslimi`), son "video geldi" hareketi, en son paketin son değişikliği. Sıra yenisi önce.
- Kalkma: WeTransfer ve Smash geldiği günden 7 gün sonra (`transfer.ts → SURE_GUN`,
  `suresiDolmusOlabilir`); kartta "n gün kaldı" (2 ve altı sarı). Süresi olmayan bağlantı (Drive,
  Dropbox, diğer) vitrin kalsın diye 30 gün sonra (`VITRIN_GUN`); paket sayfasında durur.
- Tasarım (kullanıcı: üç tasarımcı ajanın taslağından karışımı seçti; önce kart ızgarası ve pencere vardı,
  küçük resimsiz kart boş lacivert kutuydu, açıklama kesilmiyordu, karta basınca pencere açılıyordu):
  - Sık satırlı liste (`VideoSatiri`, `data-vitrin-paket`): solda 112 px kapak karosu, yanında Arapça başlık
    ve açıklama (ikişer satır; `.icerik.vt-…`, `.icerik.blok` daha güçlü olduğu için iki sınıflı seçici),
    altta iki kenara dayalı Türkçe künye (muhabir ve zaman / "n gün kaldı" ve paketin aşaması,
    `newsdesk.ts → paketKimde`). İzlenmemişte mavi nokta.
  - Video olmayan aktarım girmez (kullanıcı: WeTransfer'le gelen JPEG'ler Videolar'a düşmüştü). WeTransfer, Drive,
    Smash, OneDrive adresinde dosya türü görünmüyor: (1) postada yalnız fotoğraf/belge dosya adları geçiyorsa (video
    adı yoksa) bu bağlantılar video sayılmaz (`postaVideo.ts → fotografliPosta`, `transfer.ts → videosuzDosyalar`);
    (2) postadan gelen WeTransfer yazılmadan kapıdan dosyaları okunur, hiç video yoksa yazılmaz, bilinemezse (kapı,
    süre) eskisi gibi yazılır (`eylemler.ts → aktarimDogrulayiciKur`, App kurar); (3) Videolar sayfası WeTransfer
    kartlarının dosyalarına arka planda bakar (sonuç tarayıcıda `trt-planlama-videosuz`), videosuzu listeden düşürür;
    yetkilide bağlantı ana videodan ek bağlantılara geçer (`videosuzBaglantiyiAyir`, videoYanlisPaket'in yolu).
    Test `testler/video-jpeg.cjs`, `video-yanlis.mjs`.
  - Gruplar (`vitrin.ts → VITRIN_GRUPLARI`; kullanıcı: en güncel en üstte, silinmeye yakın olanlar en altta):
    Bugün, Dün, Önceki günler, en sonda "Yakında silinecek" (2 gün ve altı, `SILINIYOR_GUN`). Süzgeç çipleri Tümü, İzlenmedi, Siliniyor, Üretimde, Tamamlandı ve
    arama (başlık, açıklama, muhabir, yer).
  - Kapak (`Kapak`) Reuters'ın açılış karesi gibi, markanın renkleriyle (kullanıcı örnek kareyi gönderdi: ondan
    ilhamla, bizim renklerimizle): lacivert ve petrolden logo yeşiline geçen zemin, köşede açık ışık. Başta kod · biçim
    ve slug (açık yeşil), altında başlık (en çok iki satır), "Yer / Muhabir / Süre / Geliş (GMT) / Aşama" satırları
    (2 gün ve altı kalmışsa aşama yerine servis ve "n gün kaldı", sarı), dipte logo. Oynat düğmesi ışığın önünde.
    Arapçada ayna. Büyük kapakta servisin küçük resmi yok (hepsi tek düzende); küçük karoda (liste, yönetim salonu)
    resim varsa resim, yoksa aynı zemin, yazı yalnız kod, yer ve süre (dar karoda kod da yok). Yazı kapağın
    genişliğiyle büyür (`cqw`).
  - Basınca pencere açılmaz. Masaüstünde (1100 px ve üstü) liste ve yanında yapışık panel
    (`data-vt-panel`): seçili yoksa ilk videonun kapağı, basınca orada oynar. Telefonda satır yerinde
    oynatıcıya döner (`IzlemeAlani satirIci`, `data-vt-izleme`): oynatıcı öğe boyunca üst çubuğun altında
    yapışık (grup `overflow: clip`; `hidden` yapışkanlığı bozuyordu), öğeden çıkınca alt çubuğun üstünde
    mini şerit (aynı öğe sabitlenir, oynatma kesilmez; başlığa basınca öğeye döner), geri tuşu önce
    oynatıcıyı kapatır (`pencereAdimi`). Ayrıntı: başlık, künye, "Paketi aç", kaynağın bağlantısı,
    üç satır + "devamı" açıklama, paketin yolu (`asamaListesi`).
  - Oynatıcı (`Oynatici`): Drive çerçevesi (kutusu 16:9 artı
    72 px: Drive kendi üst çubuğunu ve denetimlerini ekliyor, 16:9'da denetimler kesiliyordu; `.drive`). Drive'ın telefon görünümü dar kutuda düğmelerini taşırıyor (kullanıcı):
    çerçeve en az 640 px açılıp kutuya küçültülür (`bilesenler/DriveCercevesi.tsx`, aktarım kartında da); telefonda
    çarpı videonun üstünde ayrı satırda (`.kapatli`), Drive'ın köşe düğmesine binmez, Dropbox videosu
    doğrudan; WeTransfer kapıdan (`WeTransferOynatici`: yüklenirken soluk levha ve "Hazırlanıyor",
    oynayan ilk dosya kendiliğinden, birden çok dosyada üstte çipler, ham MXF'te film şeridi,
    "Videoyu oynat" (tarayıcıda çevrilen önizleme, posta-cagri.md) ve "İndir" boyutuyla; silinmişte "Kaynakta aç"); demoda ve dış muhabirde ve tanınmayan bağlantıda
    "Kaynakta aç". Liste açılınca video ya da çerçeve yüklenmez.
  - SwissTransfer (kullanıcı: "Kaynakta aç" kalmasın, ama kalan hak varsa oynasın): kapı
    (`worker/src/aktarim.ts → swissBaglantisi, swissOku`) SwissTransfer'in indirme sayfasının isteğiyle
    (`isPasswordValid`) dosyaları, son günü ve kalan indirme hakkını alır; oynatıcı WeTransfer'inki.
    Her izleme haktan düşebilir, hak biterse Newsdesk indiremez: kalan hak 20 ve altındaysa (`HAK_ESIGI`,
    kapı da denetler) oynatılmaz, "Kaynakta aç" ve kalan hak yazar. Şifreli bağlantı, MXF şeridi yok.
    Silinme 30 gün (`SURE_GUN`). Gerçek bağlantıyla denenmedi: yanıt tanınmazsa "Kaynakta aç"a düşer.
  - Mobil veri notu (kullanıcı: kota; önce uyarı ya da düğme yok, oynatma başladıktan sonra altında
    sönük tek satır): `vitrin.ts → veriNotu`. Tarayıcı mobil verideyse (yalnız Android Chrome söylüyor)
    ya da veri tasarrufu açıksa boyutu bilinmeyen ya da 50 MB üstü dosyada "1.8 GB · mobil veride
    izleniyor"; bağlantı türü bilinmiyorsa (iPhone) yalnız telefonda ve 200 MB üstünde "kotadan düşer";
    Wi-Fi'da yok.
  - İzlenenler kişinin tarayıcısında (`trt-planlama-izlenen-<kişi>`, en çok 500): kayda yazılmaz.
  Test `testler/videolar.cjs`.

### Günlük masraf

- Kullanıcı: saha görevinde konaklama, kameraman gibi kalemler günlük giriliyor; toplam hesaplansın.
  Masraf kaleminde "Günlük" (`Masraf.gunluk`, `Masraf.gun`): günlük tutar × gün; `tutar` çarpım olarak
  saklanır (toplamlar, onay ve Muhasebe onu sayar; eski kalem değişmez). Eylem hesabı yeniden yapar
  (`eylemler.ts → gunlukUygula`; formdakine güvenilmez), gün 1–366.
- Öneri, masa ve düzenleme formunun masraf kaleminde (`OneriEkleri.tsx → MasrafKalemleri`) "Günlük"
  düğmesi; gün sayısı saha görevinin gün sayısıyla başlar (`saha.ts → sahaGunSayisi`, iki uç dahil),
  elle değişir; altta "100 USD × 4 gün = 400 USD". Paketin masraf formunda (`PaketMetni.tsx →
  MasrafFormu`) aynı düğme, gün elle (varsayılan 1).
- Gösterim: masraf listesi (`MasrafListesi`), Stok tablosunun ek masraf hücresi, öneri raporu.
- Test `testler/masraf-gunluk.cjs`.

## Postadan al: mukaddime ve slug

- Paketin Düzenle penceresinde (`BaslikKarti.tsx → PaketMetniFormu`; kullanıcı: görev metni genel kalınca,
  istenince; ana sayfa temiz kalsın diye Videolar'da değil burada) Açıklama ve Slug'ın yanında "Postadan
  al": muhabirin görev yazışmasından adaylar, "Bunu kullan" kutuya doldurur, Kaydet'le yazılır (yetki
  `paketMetniDuzenle`ninki, adaylar posta görene). Kutudakiyle aynı aday gösterilmez. Düğme posta görende
  hep durur (kullanıcı: aday yokken gizlenince seçenek kaybolmuş sanılıyordu); aday sayısı yanında, yoksa basınca
  "Bu paketin yazışmasında bulunamadı" (`data-postadan-yok`).
- Paketin kendi sayfasında da (`PaketOgesi.tsx → PostadanAciklama`, `data-pk-postadan`; kullanıcı: daha önce
  yapılan haberlerin, özellikle stok haberlerin açıklaması postadan çekilemiyordu, Düzenle yayınlanmış pakette
  açılmıyor): aday varsa "Açıklama" ve "Postadan al"; "Bunu kullan" açıklamayı doğrudan yazar (onayla;
  `eylemler.ts → paketAciklamasiniPostadanAl`, planDuzenle ve posta gören, iptal değil; hareket
  `mukaddimeAlindi`, eski açıklama `veri.not`'ta).
- Aday posta (`postaVideo.ts → postadakiMukaddimeler`, `postadakiSluglar`): paketin muhabirinden, konusu
  paketle eşleşen (görev postasının konusu ya da strapı; `konuDerecesi`; ya da konuda Strap'in 3 harften uzun
  sözcüklerinin en az %70'i, `strapaYakin`: muhabir konuyu biraz değiştiriyor), görevden sonra; yenisi önce.
  Gevşek eşleşme yalnız bu adaylarda; kendiliğinden işleyen aşama ve video kuralı dar kalır.
  - Biçimler gerçek postalarda sayıldı (kullanıcının izniyle; metin saklanmadı): başlıklı 292 postanın
    256'sından mukaddime alınıyor, ortası ~310 harf.
  - Mukaddime: "المقدمة", "مقدمة:", "المقدمة //", "مقدمة التقرير :", "مقدمة المذيع", "الانتروو//", "Intro:"
    başlıklı bölüm (başlık satırda yalnız ya da ayraçla: iki nokta, tire, "/", ".."); sonraki bölüm başına
    (metin, stand/PTC, strap, SOT/VO, röportaj, çeviri, ekip/kod satırı, selamlama) ya da bağlantıya kadar;
    1500 harfi geçerse ilk paragraf. "المقدمة مرفقة" gibi cümle ve "انترو استاند أب" (muhabirin girişteki
    stand-up'ı) mukaddime değil.
  - Slug: "Slug:/السلاغ:/kod:" satırı, yoksa metinde ya da ek adında tireli en az üç parçalı, PKG'li kod.
    Postalarda çoğunlukla küçük harfle ve başlıksız (sonunda gün-ay ya da "_TR1" gibi ek olabilir); büyük
    harfe çevrilir, uzantı atılır, bağlantının içi sayılmaz.
  - Başlıksız mukaddime (kullanıcı: muhabirler çoğu zaman başlıksız tek paragraf yazıyor; gerçek veride
    stok haberlerin yazışmalarında görüldü): yeni yazılan kısım tek paragraf, 80–1500 harf, bağlantısız
    (`basliksizParagraf`); "تم الاستلام" gibi kısa yanıt sayılmaz. Raporun tam metni gönderilmişse ("نص التقرير
    للمراجعة", Special Coverage içeriklerinde) giriş paragrafı: baştaki kısa istek/selam satırları ve "صور…"
    çekim listesi atlanır, ilk uzun satır (`raporGirisi`). Planlamacı seçer, kendiliğinden yazılmaz.
    Kalıba uymayan kod alınmaz. Test `testler/postadan-al.cjs`.
- Bir süre Videolar'da ayrı alanla (`mukaddime`) gösteriliyordu; kalktı. Hareket türleri
  `mukaddimeAlindi`/`mukaddimeKaldirildi` eski kayıtlar için duruyor.

## Üretim aşamaları postadan

- **Yazışmadaki video bağlantısı önce gelir** (kullanıcı 22 Aralık 2026: muhabir bazen videonun linkini
  paketle ilgili yazışmaya atıyor; hiçbir şey aranmasın, link doğrudan video olsun): paketin ya da önerisinin
  yazışmasına (`mesajGonder`, Yapım dosyasındaki "Yazışma") yazılan video bağlantısı o paketin videosu
  (`eylemler.ts → yazismadakiVideo`). Öneri konuşmasında birden çok paket varsa yazanın kendi paketi; tek değilse
  yazılmaz. Önceki video ek listede kalır; `videoPosta` silinir, sonraki postalar değiştirmez. Yazan paketin
  muhabiriyse ve paket video durağındaysa muhabirin teslimi gibi ilerler; değilse hareket `videoGeldi`
  (`veri.yazisma`). Kuraldan önce yazılmış mesajlar açılış işiyle (`yazismaVideolariniIsle`; kullanıcı:
  muhabir yazışmaya göndermiş, ana sayfaya taşınmamış): bağlantı pakette varsa, paketin videosu mesajdan
  yeniyse ya da mesaj görevden önceyse (öneri aşamasındaki kaynak görüntü) dokunulmaz. Test
  `testler/yazisma-video.cjs`.
- **Postadan video: önce gönderen, sonra konu** (kullanıcı 21 Aralık 2026; tahmin kuralları sağlıklı
  çalışmadığı için bir süre askıya alınmıştı; planlamacıya iş düşmemeli, Newsdesk sistemi kullanmıyor):
  `postaVideo.ts → postaVideoIncele`.
  1. Görev yazışması: konu gönderilen görev postasının konusu (`takdirBildirimi.konu`), kesin bağ.
  2. Değilse gönderen muhabirin takipteki paketleri (görevden plan/teslim gününün iki gün sonrasına; ikisi yoksa
     görevden 7 gün) arasında konu: postanın konusu ve ilk 400 harfi paketin başlığı, görev konusu ve şehriyle
     en az iki sözcük ortak (`konuPuani`, `KONU_ESIGI`; genel sözler sayılmaz) ve en iyisi öbürlerinden önde.
     Tek aday da bu şartla (kullanıcı: ilk atılan maili sallamasyon alma). Eşitse ya da tutmazsa yazılmaz.
  3. Postadan yazılan video (`Paket.videoPosta`) aynı işe sonradan gelen bağlantıyla değişir, eskisi ek
     listede; elle girilen video değişmez.
  - Gerçek veride (videosu kayıtlı 77 paket) 40 doğru, kesin yanlış yok; önceki kurallarla 23 doğruydu.
    Kalkan tahminler: şablonun tahmini konusu, strap benzerliği, "bekleyen tek paket", slug'da muhabir kodu+gün.
- Slug'ın paketi kesin bağla (`eylemler.ts → slugKapanisi`):
  1. Postadaki video bağlantısı (alıntı dahil) tek bir paketin ana ya da ek videosu (`postaVideo.ts →
     videoBaglantisininPaketi`; kullanıcı: görevlendirilen raporun video linkinin bulunduğu mailler izlensin).
     Gerçek veride 43 slug postası tek pakete düştü, slug'ı kayıtlı 23 pakette 23'ü aynı iş. Media Manager'ın
     adresi şart değil (15 farklı adres). Video pakete yazıldıkça bu yol da çoğalır.
  2. Değilse görev yazışması (konu gönderilen görev postasınınki) ya da paketin kayıtlı slug'ı.
  Bağlantı birden çok pakette ya da hiçbirinde yoksa yazılmaz. Gönderen elemesi slug'da işe yaramaz
  (slug'ı Newsdesk gönderiyor).
- Geçmiş postalar yeni kurallarla (kullanıcı 22 Aralık 2026: eski paketlere de uygulansın): Posta'daki
  "Geçmiş postalardan üretim aşamalarını işle" açık; onayda "en az" sayı (videolar yazıldıkça bağlantıdan yeni
  slug'lar da bulunuyor). Gerçek veride bellekte denendi: 34 pakete video, 26 pakete slug, 11 paket posta
  yoluyla kapanıyor; elle girilen video ve slug değişmiyor, ikinci basış bir şey değiştirmiyor.
- Elle girilmiş slug değişmez; postanın değiştirebildiği yalnız postanın yazdığı (`postaIle.slug`).
- Askıda (`postaVideo.ts → postaTaramaAcik`): Posta'daki geçmiş video tarama penceresi, Düzenle'deki slug
  "Postadan al". Testler anahtarı o tarayıcıda açar
  (`trt-planlama-posta-video-slug` = `ac`, kayda girmez).
- Ek kimlik gerekmiyor: Exchange'in yazışma kimliğiyle takip konuyla takiple aynı sonucu verdi (gerçek veride
  ölçüldü); sistem yazışma kimliğini zaten saklıyor.

- Kullanıcı: planlama dışında kimse sistemi kullanmasa da aşamalar kayda geçsin; görev yazışması üretimin
  kendisi (metin, video, en son slug). Posta gelince kendiliğinden işlenir (`eylemler.ts → postaGeldi`:
  sırayla `postaMetniniIsle`, `postaVideosunuIsle`, `postaSlugunuIsle`). Paket `postaVideo.ts →
  postaninPaketi`: konusu görev postasının konusu ya da strapıyla eşleşen, görevden sonra; en iyi eşleşen
  tek değilse dokunulmaz.
- Stok ve özel yayın paketi ayrı yürür: yalnız yayın günüyle bir planın hazır paketlerine girmişse bu yoldan
  geçer (kullanıcı: karıştırma). Plana girmemişte (`postaVideo.ts → ayriPaket`) yalnız slug yazılır (kullanıcı:
  Special Coverage içeriğinin yazışmasında slug görünüyor, neden çekilmiyor; `slugKapanisi` `yalniz`): kapanış,
  "Posta yoluyla" işareti ve yayın plana girince.
- Paket sayfasında "Video · Postadan al" (`PostadanAciklama`, `postadakiVideolar`, `paketVideosunuPostadanAl`):
  paketin videosu yoksa ya da iade edildiyse, yazışmadaki video bağlantıları gönderen kim olursa olsun
  (muhabirin bağlantısı çoğu zaman Newsdesk'in yanıtında alıntı; `videoBaglantilari(…, alintiDahil)`, fotoğraf
  süzgeci yok); planlamacı seçer, kendiliğinden yazılmaz (alıntıda başka işin bağlantısı olabilir).
- Metin: muhabirin postasındaki mukaddime, metin (röportajlar içinde), stand (`postaParcalari`) paket metin
  durağındayken parça olarak ilgili kontrole düşer (`parcaIlkAsama`); aynı türden parça zaten gönderilmişse
  yazılmaz, iade edilmişin yerine geçer. Parçada "Postadan" (`MetinParcasi.posta`).
- Video: metin kontrolleri bitmemişken video postayla gelirse bekleyen parçalar "kontrol posta yoluyla
  geçildi" (`posta.gecti`) sayılır, metin durağı geçilir (`adimIlerle` `postaIle`); hareket
  `postaIleGecti`, sistemin adıyla. Geçmiş tarama bunu yapmaz, yalnız yeni posta.
- Slug (`eylemler.ts → slugKapanisi`): gerçek yazışmalarda sıra muhabir metni ve video, Newsdesk slug,
  Media Manager slug (son hali). Kapanış Newsdesk'in, Media Manager'ın ya da başka bir masanın postasıyla;
  planlamanın (görev postasında slug'ı baştan yazabiliyor) ve paketin muhabirinin postası kapatmaz. Paketin
  slug'ı yazılır, kalan aşamalar postayla geçilir, üretim tamamlanır (yayına hazır, sistem). Plandaki paket
  yayınlandı (`yayinlandi.kisiId` sistem); gün slug'daki günden (`…-PKG-MAH-1200-18`: 18'i; `slugGunu`),
  yoksa postanın günü. Planın hazır paket eşitlemesi planın kendi paketinin bu izine dokunmaz. Hareket
  `postaIleTamamlandi`, paket başına bir kez (`postaIle.slug`); sonra gelen düzeltilmiş slug yalnız yazılır.
  - Birden çok farklı kod geçen posta listedir (planlamanın plan postası): slug sayılmaz.
  - Slug kayıttaki bir paketinkiyle aynıysa konu aranmaz (`postaninPaketi(…, slug)`).
  - Ad kısmı benzemeyen slug (aynı iplikte başka işin kodu) paketin slug'ının üstüne yazılmaz
    (`ayniIsinSlugu`: PKG'den önceki adın ilk dört harfi).
- Geçmiş postalar (kullanıcı: kayıtlı paketler de güncellensin): Posta sayfasında "Geçmiş postalardan
  üretim aşamalarını işle" (`data-posta-asama-isle`, `paketGorevVer`): önce kapanacak paket sayısını sorar
  (`gecmisPostaAsamaSayisi`), onayla bütün gelen postaları en eskiden yeniye aynı kuralla işler
  (`gecmisPostaAsamalari`); ikinci kez basmak bir şey değiştirmez. Gerçek veride önce bellekte denendi
  (4.234 posta, 476 paket): 24 paket slug'la kapanıyor, 8 pakete video yazılıyor; metin parçası işlenmiyor,
  çünkü gerçek paketlerin çoğu üretim balonundan geçmiyor (metin durağında paket yok).
- Sorumluluk (kullanıcı: otomatik kayıt hata payı taşır, kimse sorumlu tutulmasın): postayla geçen aşama
  `Paket.postaIle`'de; kutuda "Posta yoluyla · otomatik" ve not, süre ve iade yazılmaz, künye yazılmaz,
  hareket sistemin adıyla. Biten pakette (aşamalar sade görünür) yapım çizgisinin altında tek satır.
  Muhabirin kendi gönderdiği (parça, video) onun adıyla kalır. Test `testler/posta-asamalar.cjs`.
