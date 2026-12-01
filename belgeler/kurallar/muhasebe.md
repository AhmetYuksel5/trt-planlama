# Muhasebe

> CLAUDE.md'den bölündü (30 Kasım 2026). Bu alanda çalışmadan önce oku. Yerini yenisine bırakmış eski kararlar ayıklandı; kalan bölümler geçerli kuraldır.

## Muhasebe

- Muhasebe (kullanıcının çizimi; News Gathering'in alt birimi, yerleşik birim
  `muhasebe`, ünvanlar yönetici ve `muhasebeci`; onsuz yayınlanmış yapıda
  okurken eklenir, `yapi.ts → muhasebeyiKur`). Sayfa `ekranlar/Muhasebe.tsx`
  (`#/muhasebe/<sekme>`), kurallar `muhasebe.ts`, eylemler `eylemler.ts →
  muhasebe*`:
  - Kendine özel, sade ekran (`yetki.ts → muhasebeciMi`, `sadeEkranMi`; dil
    denetmeni gibi): ana sayfası Muhasebe, menüde yalnız o ve Ayarlar; masa
    sayfaları ona açık değil (`MASA` muhasebesiz).
  - Gizli (`muhasebeGorebilir`, kuralda `muhasebeci`, ikisi aynı kural:
    `depo/fark.ts → muhasebeOkur`): muhasebe birimi, tam yönetici, kademedeki
    müdürler (koordinatör, Input, Output, Program düğümleri ve eski Yönetim;
    kurumun açtığı kademeye hesap yetkisi `muhasebe` verilir). Koleksiyonlar
    (`MUHASEBE_ALANLARI`: tanımlar, anlaşmalar, kapanışlar) catch-all'dan
    çıkarıldı; tarayıcı yetkisizde dinlemiyor (red bütün dinlemeyi durdururdu),
    hak değişince sayfa yenilenir. Hareket yazılmaz (hareketleri herkes okur).
    Muhabir ücretleri örnek sayfası menüden kalktı, yerine Muhasebe.
  - Sekmeler: Aylık döküm (ay seçilir; muhabir başına PKG, öbür türler, canlı,
    kota, ödeme; ayrıntı satırın içinde katlanır: tarih tarih işler; o aya
    özel kota; "Ayı onayla" ve "Ödendi"; Excel'e CSV), Muhabirler ve
    anlaşmalar (Excel gibi tablo, satırda düzenle; ilk kurulumda "Excel'den
    aktar": başlık adıyla sütun, kişi e-postayla ya da adla, bilinmeyen para
    birimi ve ödeme aracı tanım olur; gerçek bilgi depoya girmez), Tanımlar
    (fiyat türleri ve kapsadığı iş türleri, ödeme araçları, para birimleri;
    hepsini muhasebe girer).
  - Muhabir sekmesi (`#/muhasebe/muhabir/<kişi>`, `Muhasebe.tsx →
    MuhabirSayfasi`; kullanıcı: muhabiri tek tek seçip işlerini görmek istedi,
    döküm bütün muhabirleri tek ayda gösteriyordu): seçici, dökümün açılan
    satırından ve anlaşmalar tablosundan da (`MuhabireGit`). Künyede anlaşma ve
    toplam iş; ay ay tablo ilk işinden (ya da kapanışından) bu aya, en çok 24
    ay (`muhasebe.ts → muhabirAylari`); seçilen ayın işleri tür süzgeciyle,
    kota, onay ve ödendi dökümle aynı gövdeden (`DokumAyrintisi`).
  - Anlaşma: sabit maaş (aylık tutar, minimum kota; altında kalan kırmızı),
    parça başı (fiyat türü başına ücret), aylık anlaşma (tutar + kotayı aşan
    iş başına ek ücret). Kota aylık, ayın kapanışında o aya özel değişir.
  - Sayılan iş (saklanmaz): tamamlanmış paket (yapılmadı, reddedilen, iptal,
    Newsdesk'in reddettiği teslim [`newsdeskRed`, ödeme yapılmaz] değil; türü haber türü), Newsdesk'in "yapıldı" işaretlediği canlı
    (`CanliYayin.sonuc`, `eylemler.ts → canliSonuc`, yetki
    `canliSonucIsaretleyebilir`: Newsdesk ve tam yönetici; plan ekranındaki
    canlı satırında ✓/✕, plan kilitliyken de), yayınlanmış nafize.
    Next Day gelişmesinin ULAY+SOT'u (`Gelisme.ulaySot`, tür "Ulay + SOT"): gelişmenin
    muhabirlerine, yoksa öneren muhabire, planın günü; işaret yok, gün gelince sayılır
    (`kaynak: "gelisme"`).
    İşaretlenmemiş geçmiş canlı sayılmaz, dökümde uyarı.
  - Günü olmayan paketin ayı kapanış anından (teslim, onay, üretimin kapanışı,
    yayın; yerel günle), son değişiklikten (`guncelleme`) değil: düzenlenen
    paket kapanmış aydan sonraki aya kayıyordu (kod incelemesi 4.1). `sonTarih`
    yalnız plansız görevde ve özel yayında işin günü; stok ve feature paketinde
    teslim günü (son gün), orada da kapanış anı: erken teslim sonraki aya, geç
    teslim kapanmış (ödenmiş) aya düşmesin.
  - Demoda kurgusal `mh1` ve örnek anlaşmalar. Test `testler/muhasebe.cjs`,
    kural testleri `testler/kurallar.mjs`.
