# Veri, kayıt ve bakım

> CLAUDE.md'den bölündü (30 Kasım 2026). Bu alanda çalışmadan önce oku. Yerini yenisine bırakmış eski kararlar ayıklandı; kalan bölümler geçerli kuraldır.

## Haber türü

- Haber türü (biçim: PKG, Long PKG, Live, Vox Pop, Rushes, Ulay, SOT, Overlay,
  Standup, GFX…; `veri.ts → BICIMLER`) kol'dan (haber, feature/ekonomi, program, özel yayın)
  ayrı alan. Kol akışı belirler, biçim ekrana nasıl çıktığını. "Ulay + SOT"
  Ulay ve SOT'un yanında yeniden seçilebilir (kullanıcı; bir süre eski türdü).
  Seçimden kalkan tür (`ESKI_BICIMLER`: In-depth) eski kayıtta adıyla görünür,
  yeniden seçilmez; kapının
  listesi (`worker/src/ozellikler.ts → BICIMLER`) seçilebilenlerle aynı.

## Demoda veri tarayıcıda

- Demoda veri tarayıcıda (`localStorage`, anahtar `trt-planlama-v25`;
  şema değişince anahtar da değişir) ve örnek kayıtla açılıyor. Gerçek
  kipte (aşağıda) kayıt Firestore'da; ekranlar ve eylemler aynı
  `useVeri`/`getir`/`kaydet`'i kullanıyor, fark yalnız `veri.ts`'in
  yükle/kaydet kısmında.
  - Demonun örnek içeriği üç dilde (kullanıcı: demo hangi dilde açılırsa
    içerik de o dilde). `ornek.ts` ve `ornekAjanda.ts` Arapça kurar;
    `ornekCeviri.ts → ornegiCevir` sözlükle (`ornekSozluk.ts`: [ar, tr, en])
    içerik diline (`ornekDili.ts`) çevirir: yalnız sözlükte birebir duran
    metin (kullanıcının yazdığı kalır), çok satırlı metinde satır satır,
    noktalı başlık satırı, şehir adı yerleşen kalıp (`{س}`, yerleşik
    şehirlerin üç dilli adıyla), "YER / ad" satırının parçalarında kişi ve
    şehir adları (kayıttaki yazımlarıyla; tek başına duran ad, staffing
    postasındaki Latin yazım gibi, kendi yazımıyla kalır); kurumun posta
    kalıplarının (dil.ts: çağrının konusu ve metni, haftalık çağrı) satırları
    üç dilde hizalı eşleşir, yer tutucudaki gün ve ay adları çevrilir, konunun
    [ND-…] etiketi kalır; Latin ön ekli satır ("PKG: …", "RE: …") ön ekiyle;
    "@ad" anması adın o dildeki yazımıyla. Kayıtta Arapça kalan yalnız
    gündemin dış kaynaklı haberinden doğan takvim adayı (orijinal dilinde). Kimlik ve kod alanlarına, kişi adının
    yazımlarına (`Yazi`) bakılmaz. Örnek kurulurken, kayıt yüklenirken ve
    arayüz dili değişince (`dil.ts → dilDinle`) yerinde; kayıt sıfırlanmaz.
    Kurumun posta kalıbı (çağrı, yanıt konusu) Arapça kalır. Örneğe yeni
    Arapça metin eklenince sözlüğe de eklenir. Test `testler/demo-dili.cjs`.
  - Aynı kaydı birden çok kopya paylaşıyor (workspace bölmeleri, sekmeler).
    Her yazış bir iz bırakır (`trt-planlama-v25-iz`); `getir` iz
    değişmişse kaydı yeniden okur, yani her eylem en taze kayıttan başlar.
  - `storage` olayı öbür kopyaları yeniden çizer; dil ve oturum da öyle.
  - Eylem kaydı yazarken temeli `getir()`'den alır; ekrandaki `useVeri`
    kopyası bayat olabilir, onunla yazma.
  - Yazışta kendiliğinden işlenen türetilmiş alanlar (`veri.ts → kaydet`): aşama izi (`asamaIziIsle`) ve
    paketin plan günü kopyası (`planGunuIsle → Paket.planGunu`; kullanıcı: muhabire görev ve gün doğru gitsin,
    kısıtlı muhabir planı okuyamadığı için plana doğrudan giren paket gerçek kipte "Teslim günü belirlenmedi"ye
    düşüyordu). Yalnız o yazışta değişen paketler ve günü değişen planların paketleri işlenir (bütün kayıt bir
    kerede yazılmasın); planı kayıtta olmayan pakette (muhabirin kaydı) kopyaya dokunulmaz. Eski süren paketler
    açılışta (`eylemler.ts → paketPlanGunleriniYaz`). Gün kuralları (`bitmisPaket.ts → surenPaketGunu`,
    `paketGunu`) plan bulunamazsa kopyaya düşer. Test `testler/paket-plan-gunu.cjs`.

## Kaydın yedeği

- Kaydın yedeği (Ayarlar, yalnız tam yönetici; `ekranlar/KayitYedegi.tsx`):
  bütün `Durum` tek JSON (`tur: "plannersflow-yedek"`); gerçek kipte sunucuyla
  eşitlenmeden düğme pasif. Davetler ve kayıt başvuruları `Durum`'da değil,
  yedekte yok.

## Kayıt temizliği

- Kayıt temizliği (Ayarlar, yalnız tam yönetici; `temizlik.ts`,
  `eylemler.ts → kayitlariTemizle`, `ekranlar/KayitTemizligi.tsx`):
  deneme sürecinde girilenler tarih aralığı ve türle (öneri, Next Day,
  paket, haftalık, aylık/özel, çağrı ve yanıt, takip, takvim,
  görevlendirme, hareket ve bildirim, kullanılmayan başlık) izleriyle
  silinir. İz: önerinin yazışması, gelişmesi, paketi, haftalık kalemi;
  planın gelişmesi, canlı yayını, paketi; çağrının yanıtı; silinen kayda
  değen hareket. Kalan kayıttaki bağlantı kopar (önerinin planı, planın
  hazır paketi, takvim bağlantısı…). Sayılar silmeden önce aynı kuraldan;
  temizliğin kendisi tek hareket (`kayitTemizlendi`). Kişiler, kurum
  yapısı ve ayarlar girmez. Geri alınamaz, onay sorulur. Tek tek silme
  öneri sayfasında: tam yöneticiye ayrıntıda (sayfa ve pencere) "İzleriyle
  sil" (`eylemler.ts → oneriSil`, hesap yetkisi `oneriSilme`, aynı kural `idler` ile); onayda kaç kayıt
  gideceği yazılı, hareketi `oneriSilindi` (başlık verisinde, öneriye bağlı
  değil; bağlansa iz sayılıp giderdi).

## Kod incelemesi

- Kod incelemesi (`belgeler/kod-inceleme.md`, Kasım 2026; 26 bulgu, 23'ü
  düzeltildi, üçü nedeniyle bırakıldı). Ondan kalan kurallar: eylem, ekranın
  gizlediği düğmenin koşulunu kendisi de sorar (onaylı aylık plana olay
  yazılmaz, düzenlenen gelişme/canlı/PKG yetkinin sorulduğu planın olmalı, tam
  yöneticinin pozisyonunu yalnız tam yönetici değiştirir); kişi taşıyan açılış
  işleri gerçek kipte yalnız kişi düzenleme yetkilisinin tarayıcısında
  (`App.tsx → kisiTasir`); `yarinPlaniniAc` İstanbul'un yarınından ileri günü
  açmaz; sıralı görevde izin, izin kaydından ve sorulan günden
  (`gorevler.ts → izinde`); birime düşen bildirim "gibi" çalışan birime de
  (`bildirimAni`); kayıttan gelen bağlantı `bahsetme.ts → icYol`'dan geçer.
- Karakutu (`src/karakutu.ts`, gizli sayfa `#/karakutu`, `ekranlar/Karakutu.tsx`):
  muhabir önerilerinin silinmez kaydı; uluorta değil, sıkıntıda dönüp bakmak
  için. Yalnız gerçek kipte, Firestore'da ayrı `karakutu` koleksiyonu.
  - Eylemler yamanmıyor: `depo/firebase.ts → yaz` eski ve yeni kaydı nesne
    kimliğiyle karşılaştırır (`karakutuSatirlari`); muhabire bağlı her öneri
    için eklendi/değişti/silindi/hareket satırı, önerinin o anki tam
    kopyası, hareket tipleri, yapan, yazan uid ve sunucu zamanı.
  - Kural yalnız ekleme: değiştirme ve silme kimseye yok, tam yöneticiye de;
    okuma yalnız tam yönetici. Kayıt temizliği, öneri silme ve hareket
    sınırı ona dokunmaz. Menüde ve aramada yok; Ayarlar'dan gizli giriş:
    hiçbir şey seçili değilken Kayıt temizliği'nin pasif "Seçilenleri sil"
    düğmesine 1,5 saniyede üç tık (düğme bu yüzden aria-disabled) (yalnız
    gerçek kipte tam yönetici, öbüründe tepkisiz).
  - Öneri dışı kayıtlar da (kullanıcı: 19.12.2026'da 51 özel yayın paketi silindi, kara kutuda izi yoktu;
    kişi ve yetki değişiklikleri bilerek dışarıda): satırda koleksiyon `a` ve belge kimliği `b`.
    - Silinen her kaydın tam kopyası (`depo/firebase.ts → silmeSatirlari`, yazışın silme işlemlerinden);
      hareket kaydı dışarıda (sınırı aşınca her gün toplu siliniyor), muhabirli öneri zaten öneri satırında.
    - Paket eklenince ve önemli alanı değişince (`karakutu.ts → paketSatirlari`, `PAKET_ALANLARI`: durum,
      başlık, muhabir, in-house, video, teslim, yayın günü, yayın, plan, ret); `h` değişen alanlar, `o`
      paketin önerisi (öneriyle süzülünce paketi de çıkar). Aşama, sıra gibi sık değişen alan satır üretmez.
    - Sistem işi ayrı: açılış işleri (`App.tsx → yokla`) `karakutu.ts → sistemIsiyle` içinde adlarıyla
      çalışır (adlar nesne anahtarında: fonksiyon adı derlemede kısalıyor); o sırada yazılan satırda yapan
      `sistem:<iş>`, ekranda "Sistem · iş". Önce o an programı açan kişinin üstüne yazılıyordu.
    - Kural: `a` verilirse `b` de metin. Ekranda "Kayıt" sütunu (öneri, paket, özel yayın, ya da koleksiyon).
    Test `testler/karakutu-paket.mjs`, kural `testler/kurallar.mjs`.
  - Okuma elle, dinleme yok (kota). Süzgeç için `o`+`z`, `m`+`z` ve `k`+`z` dizinleri.
  - Personel süzgeci (kullanıcı: personel bazlı arama, adlar birimlere göre ayrılsın): seçici
    birimlere göre gruplu (`optgroup`), üstünde adla daraltan arama kutusu. Muhabir seçilince
    onun önerilerinin kaydı (`m`), başka personel seçilince onun yaptığı işlemler (`k`).
