# Takvim ve görevler

> CLAUDE.md'den bölündü (30 Kasım 2026). Bu alanda çalışmadan önce oku. Yerini yenisine bırakmış eski kararlar ayıklandı; kalan bölümler geçerli kuraldır.

## Planlama görevleri ve iş taksimi

- Planlama görevleri ve iş taksimi (`ekranlar/Gorevler.tsx`, `#/gorevler`;
  kurallar `gorevler.ts`, eylemler `gorevKaydet`, `gorevDonemSorumlusu`,
  `isKaydet`, `isDurumu`; `Durum.gorevler`, `Durum.isler`): temel görevler
  planların kendisi (Next Day, Weekly, Aylık, Özel yayın; kayıtta görev
  yoksa sorumlusuz varsayılanlar), yan görevler serbest adlı, etiketli,
  istenirse bir temel göreve bağlı. Sorumlu sabit ya da sıralı (her gün /
  Cumartesi başlayan her hafta; formda "İlk kişinin sırası": listenin
  ilki o gün ya da o hafta, sonra dönem sayısıyla; izinli atlanır).
  Pencerede önümüzdeki dört dönemin sorumluları (`donemOnizlemesi`).
  Dönemin sorumlusu elle değişir (`degisiklikler`, dönem
  anahtarı `donemAnahtari`). Sorumlu saklanmaz, kayıttan hesaplanır.
  Sayfada seçilen gün için "Kim ne yapıyor", görevler (etiket süzgeci),
  tek seferlik işler (görev, etiket, kişiler, son tarih, durum). Düzenleme
  Planlama yöneticisi ve tam yöneticide (`gorevleriDuzenler`), iş ekleme
  sayfayı gören herkeste (Planlama, Yönetim); atanana bildirim
  (`isAtandi`), biten işi girene (`isDurumu`). Planlama ana sayfasının ilk
  alanı "Bugünkü görevlerim" (`plGorevlerim`, iş oradan bitirilir); Next
  Day başlığında planın sorumlusu, bir önceki günün Next Day görevlisi
  (planı önceki gün hazırlıyor). Kayıt temizliğinde "Görev işleri" türü.

## Toplantı takvimine

- Toplantı takvimine (`d.toplantilar`) yalnız akışta tanımlı toplantı
  girer (akşam haber toplantısı, Newsdesk sabah toplantısı, Perşembe
  haftalık toplantısı). Planlama takvimi ondan ayrı (aşağıda).

## Planlama takvimi

- Planlama takvimi (`ekranlar/takvim/`, `#/takvim/<görünüm>/<gün>`,
  `#/takvim/faaliyet/<id>`): önceden bilinen faaliyetler (seçim, zirve,
  resmî gün…), `d.faaliyetler`.
  - Tekrar saklanmaz; görünüm hangi aralığı çiziyorsa `takvim.ts →
    olusumlar` açar. Tekrarın kimliği faaliyet + başladığı gün.
  - Plana kendiliğinden dönüşmez. Editör "… ekle" deyince planda kayıt
    doğar (Next Day'e gelişme, haftalığa kalem, aylığa onaysız kalem,
    özel yayına yeni yayın ya da hazırlık maddesi), bağlantı faaliyette
    (`baglantilar`, çoka çok); plan tarafı değişmez. Plan ekranlarının
    "Takvimden" bölümü bağlantıyı tersinden okur. Aktarım tek pencereden
    (`takvim/Ayrinti.tsx → FaaliyetAyrintisi`), plan ekranı da onu açar.
  - Plana aktarım planın açık olmasını ister (Next Day yalnız bugün ve
    yarın); değilse düğme pasif, nedeni yazılı.
  - Yetki: `takvimDuzenle` (Planlama ve Yönetim; öbür masalarda yalnız
    birim yöneticisi), aktarım o planın kendi yetkisi. Muhabir yalnız
    sorumlu muhabiri olduğu faaliyeti görür (`faaliyetGorebilir`).
  - Hafta Cumartesi başlar. Renk yalnız öncelikte (`.on-*`); hatırlatma
    uygulama içinde (yan panel, ana sayfa kartı, menü sayısı).
  - Varsayılan kısayollarda (üst çubuk; telefonda ana sayfa ve Menü'deki renkli kutular)
    altıncı; beş ana başlıktan biri olmadığı için altıncı renk değil,
    lacivert (`.renk-takvim`).
  - Sürükle-bırak yalnız fareyle ve tek seferlik faaliyette; taşımada
    süre korunur, kenar tutamacı tek ucu değiştirir.
  - Takvim botu (kullanıcı: gündemdeki zirve, seçim, faaliyetleri bulup
    takvime eklesin; ilk katman yapay zekasız, ücretsiz; kurallar
    `takvimBotu.ts`): Gündem taranınca (`Gundem.tsx`, eşitlenince, izlemede
    değil) haberlerde olay sözcüğüyle (`OLAY_SOZLERI`, türü de oradan) ileri
    tarih geçenler aday olur (`eylemler.ts → takvimAdaylariniTopla`,
    `Durum.takvimAdaylari`). Tarih okuyucu `tarihleriBul`: ay adı + gün
    (Mısır/Körfez, Levant ve İngilizce adlar, Arapça rakam; yıl yoksa haberin
    yılı, geçmişte kalıyorsa ertesi yıl ama yalnız `YIL_ATLAMA_GUNU` 90 gün
    içindeyse), "غدا/tomorrow", "بعد غد", "الأحد المقبل/next Sunday"; "on
    Sunday" ve belirsiz "gelecek hafta" alınmaz (geçmiş haberde de geçiyor,
    tarih uydurulmasın). Ay adlı tarihte metinde ileriye bakan ifade de şart
    (`GELECEK`: سيعقد، من المقرر، المقبل، قبيل، will, to be held, ahead of, "to
    + fiil" manşet kalıbı…; `ileriyeBakar`). Kullanıcı ilk sürümde listenin
    alakasız 2027 tarihleriyle dolduğunu gösterdi: geçmiş seçimi yorumlayan
    haberlerdeki "27 Ekim" ertesi yıla atılıyordu. Sonra liste bugün tarihli
    haberlerle doldu: özetin başındaki yayın tarihi ("Nov 9, 2026 —") olayın
    günü sanılıyordu; haberin kendi günü ve bugün aday olmaz, yarından sonrası
    olur. Bugünden önceki ve
    `UFUK_GUNU` 180 günden ileri tarih alınmaz. Aday bulan kuralın sürümünü
    taşır (`KURAL_SURUMU`); eski sürümün karar bekleyen adayı listede
    görünmez, ilk taramada kayıttan atılır (`adayTemizligi`). Aynı gün aynı olayı veren haberler tek aday
    (`benzer`, haber sayısı); takvimde aynı gün benzer adlı faaliyet ya da
    önceki aday (kararı ne olursa olsun) varsa yazılmaz, "ilgisiz" denen geri
    gelmez; günü bir aydan çok geçen aday atılır. Takvime kendiliğinden
    girmez: takvimi düzenleyene sayfa başında "Bulunan faaliyetler · n"
    (`takvim/Bulunan.tsx`, yalnız bekleyen varken), pencerede tarih, tür,
    ülke, kaynak ↗; "Takvime ekle" faaliyet formunu haberden dolu açar
    (`FaaliyetFormu taslak`, notta kaynak ve bağlantı), kaydedince aday
    "eklendi" (`takvimAdayiKarar`); "İlgisiz". Demoda Gündem'i yalnız tam
    yönetici açtığı için sistemin açılış işi örnek akıştan bir kez doldurur
    (`demoTakvimAdaylari`; `ornek.ts` gündemi yüklerse modül döngüsü açılışı
    bozuyordu). Sonraki katman: yapay zekayla ayıklama ve haftalık internet
    taraması. Test `testler/takvim-botu.cjs`.
