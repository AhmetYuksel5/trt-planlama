# Muhabir ve dil denetmeni ekranları

> CLAUDE.md'den bölündü (30 Kasım 2026). Bu alanda çalışmadan önce oku. Yerini yenisine bırakmış eski kararlar ayıklandı; kalan bölümler geçerli kuraldır.

## Muhabirin ekranı masaların kalıbıyla

- Muhabirin ekranı masaların kalıbıyla (kullanıcı: "muhabir sayfasının tasarımı
  program birimi gibi"; önce en sade haliydi, ana sayfa yoktu; `ekranlar/ana/
  Muhabir.tsx → MuhabirCerceve`): kendi rengi turuncu (`.masa-muhabir`,
  `--masa-muhabir*`). Ana sayfa ve bölüm sayfaları (Yapılacaklar, Önerilerim,
  Takiplerim, Haberlerim, Görevlendirmelerim; `App.tsx` sarar) beş kutucuğun
  altında (`data-mb-kutu`, bağlantı, sayısıyla); telefonda bölüm sayfasında
  kutucuklar gizli. Ana sayfa kutucuklar ve Yapılacaklar; Yapılacaklar'ın başında Planlama'nın
  gönderdiği fikralar ("Bugünün fikirleri", gundem.md → Fikra; yoksa görünmez). Menü gruplu
  (`AnaMenu.tsx → muhabirMenusu`, `birimMenusu` tür "muhabir"): Ana sayfa ve
  Öneri gönder; İşlerim (Yapılacaklar, Önerilerim, Takiplerim,
  Görevlendirmelerim); Yayınlananlar (Haberlerim, Videolarım: uretim-paket-sayfasi.md); Ayarlar altta. Birim kutusu
  yok; adı ve ünvanı sayfanın üstünde ince satırda (`Kabuk → .muhabir-adi`).
  Üst çubukta sekme, "+" ve kısayol yok; zil kalır, yeni bildirimde ses
  (`bilesenler/Ses.ts`, Ayarlar'da açılıp kapanır, tarayıcıda
  `trt-planlama-ses`). Sayaç, çağrı ve bildirim kartı yok (çağrı bildirim
  olarak gelir). Test `testler/muhabir-sayfasi.cjs`.
  - Yapılacaklar (`#/yapilacaklar`, `SAYFA_IZNI` yalnız muhabir; kurallar
    `yapilacaklar.ts`, saklanmaz; kullanıcı: öneri paket görevine dönünce
    yapılacaklara düşsün, bugün, yarın ve yakın gelecek; yapım aşamasındaki
    işler buradan izlensin): muhabirin onaylı ve üretimdeki paketleri (özel
    yayın görevi dahil, görevi verilmemişi değil), paketin teslim günüyle
    (`surenPaketGunu`) Geciken, Bugün, Yarın, Yakında (7 gün), İleride; teslim
    günü yoksa sonda "Teslim günü belirlenmedi" (önce son değişikliğin günüyle
    "Geciken"di). Satırda
    gün, teslim, şimdiki aşama ve sıra başkasındaysa birimi, paketin yolu
    çubukta (`AsamaCubugu`); sıra muhabirdeyse adımın düğmesi (sonuç
    bildirme, metin/video), değilse "İzle". Menüde ve alt çubukta sayı:
    bugüne dek sırası muhabirde olan iş (`bugunkuYapilacakSayisi`).
  - Tema rengi (Ayarlar; `tema.ts`, kullanıcı): renkli kabuğu olan kişide
    (muhabir, masalar, Planlama'nın yeni menüsü) birimin rengi yerine seçilen
    renk (menünün etkin maddesi, kutucuklar, seçimler); "Birimin rengi" geri
    döner. Tarayıcıda (`trt-planlama-tema`), `<html data-tema>` ve `--tema*`;
    planların ve durumların renkleri değişmez.
  - Önerilerim: Güncel sekmesinde "Senin sıran" (kabul edilmemiş teklif, düzeltme isteği,
    sonucu bildirilecek paket, özel yayın görevi; plana girmiş öneri de,
    onaylı paketi yoksa ve planın günü geçmemişse: gün öneride,
    `Oneri.planTarihi`, kısıtlı muhabir planı okuyamıyor), anıldığı notlar
    başta, Yakında (günü iki gün
    içinde) ve İleride; Arşiv'de Kabul edilmeyenler ve Tamamlananlar
    (`oneriPlanlari.ts → muhabirBolumu`; "yapılmadı" onaylı paket kabul
    edilmeyende). Önerisiz paket (plana doğrudan girmiş) de arşivde: iptal
    olan kabul edilmeyenlerde, tamamlanan tamamlananlarda (paketin
    sayfasına gider). Takip burada değil, Takiplerim'de. Önerilerim'de
    işin düğmesi yok (Yapıldı/Yapılmadı, metin/video): onaylı paket satırında
    yalnız Yapılacaklar'a bağlantı (`data-oneri-ise`); iş tek sayfada.
  - Yapılacaklar'ın başında güncelleme istenen saha paketleri (oneriler.md › Saha paketlerinin tek tek
    revizyonu); sayı menüdeki Yapılacaklar sayısına eklenir.
  - Haberlerim (`#/paketler`, `MuhabirHaberlerim`): tamamlanan paketlerin
    yalnız başlıkları, önerinin (yoksa paketin) sayfasına gider; paketsiz
    plana giren haber tamamlanmış sayılır ama burada yok. Aylık, haftalık
    (Cumartesi başlar) ya da tek liste gruplanır (kullanıcı; `data-haber-grup`,
    `useAdimDurumu`), en yenisi önce.
    ULAY+SOT gelişmeleri de burada (kullanıcı; `muhasebe.ts → ulaySotIsleri`,
    muhasebeyle aynı kural, günü gelince): sayfası yok, tür, metin, gün tek satır
    (`data-haber-ulaysot`).
  - Takiplerim'de kendi takibine "Öneriye çevir" (`eylemler.ts →
    takipOneriyeCevir`: strap, haber türü, gün; satırlar gelişmeye eklenir,
    öneri "yeni"). Çevrilmeyen takip son satırından 2 gün sonra izleriyle
    silinir (`eskiTakipleriSil`, sistemin açılış işi; `TAKIP_SILME_GUNU`).
    Öneriye dönüşmüş takip (aynı muhabirin aynı Header'lı, sonradan açılmış
    önerisi; Planlama onun adına elle girince ayrı kayıt doğuyor,
    `oneriPlanlari.ts → takibinOnerisi`) listelerde ikinci kart olmaz,
    açılış işi satırlarını öneriye katıp takibi siler.
  - Görevlendirmelerim'de yalnız saha görevlendirmeleri; özel yayın görevi
    Önerilerim'in "Senin sıran"ında.
  - Ayarlar'da kişisel bilgiler (profile bağlantı), çalışma günleri
    (`Kisi.calismaGunleri`, `eylemler.ts → kisiCalismaGunleri`), ses ve
    kılavuz. İstatistik sonra.
  - Telefonda alt çubuk Ana sayfa, Yapılacaklar, Öneri gönder, Önerilerim,
    Menü (`AltCubuk.tsx → MUHABIR_SEKMELERI`; Takiplerim ve Haberlerim
    kutucuklarda ve Menü'de); Menü paneli muhabirin
    menüsünü gösterir (`data-mobil-muhabir`).
  - Temel, geri dönülemeyen ya da yöneticinin düzeltmesini gerektiren
    adımda (öneri ve takip gönderme, düzeltip yeniden gönderme, öneriye
    çevirme, teslim, davet) "Emin misin?" sorulur (`eminMisin`).

## Dil denetmeninin ekranı da en sade hali

- Dil denetmeninin ekranı da en sade hali (kurumun isteği; `yetki.ts →
  dilDenetmeniMi`: görevi dil denetmeni, yönetici değil): ana sayfası
  `ekranlar/ana/DilDenetimi.tsx`, sırası gelen (dil durağındaki) metinler
  düzenlenebilir alanda, "Düzelt ve gönder" düzeltilmiş metni pakete yazıp
  işi sonraki durağa geçirir (`adimIlerle(…, { metin })`). Menüde yalnız bu
  sayfa (sayısı `dilSirasi`) ve Ayarlar; üst çubukta sekme ve kısayol yok,
  telefonda alt çubukta yalnız Menü. Başka ayrıntı yok.
  Son 7 gün (kullanıcı: kontrol edilen işler 7 gün saklansın, sol menüde gün gün, basınca açılsın;
  `dilGecmisi.ts`, saf, saklanmaz; `bilesenler/DilGecmisi.tsx`): menüde ana sayfanın altında
  (telefonda menü panelinde) yedi gün, sayılarıyla; güne basınca o günün işleri açılır (bugün açık,
  boş gün sönük), işe basınca `#/dil/<paket>~<parça>` (`SAYFA_IZNI.dil`): kontrol edilmiş son metin,
  parça, muhabir, kontrol eden ve saat, başlık paketin sayfasına. Ekibin hepsinin işi, yapanın adıyla.
  Kaynak parçanın izi (`MetinParcasi.dilDenetimi`, `parcaSonHal` yazar; künye kişi başına tek iz
  tutuyor, parçayı söylemiyor); izden önce bitmiş parçada "parcaTamam" hareketi, parçasız eski yolda
  künyenin dil satırları. Test `testler/dil-gecmisi.cjs`.
