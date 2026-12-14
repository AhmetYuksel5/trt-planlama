# Bildirimler ve anma

> CLAUDE.md'den bölündü (30 Kasım 2026). Bu alanda çalışmadan önce oku. Yerini yenisine bırakmış eski kararlar ayıklandı; kalan bölümler geçerli kuraldır.

## Mesaiye göre bildirim

- Mesaiye göre bildirim (kullanıcı: personelin çalışma vakitleri belli, bildirim yalnız o an
  mesaide olana gitsin; şimdilik yalnız Script Editor ve Newsdesk; kurallar `mesai.ts`, saf):
  birime düşen bildirim (`veri.sahip`; `yetki.ts → bildirimAni`, `MESAI_BIRIMLERI`) o an
  vardiyası süren kişilere görünür; vardiyalar rotadan aktarılan çalışma programından
  (`Durum.rotaProgramlari`, İstanbul saati, gece yarısını geçen vardiya ertesi güne sayılır,
  bitişi okunmamış eski vardiya 9 saat). Mesaide kimse yoksa ilk vardiyaya girene (aynı saatte
  girenlerin hepsine), vardiyası başlarken (`birimBildirimAni`; zil dakikada bir yenilenir) ve
  okunmamış sayılır (okunmamış görünme anıyla, vardiyadan önce zile bakılmış olsa da). Rotada
  olmayan kişi (dönem aktarılmamış, ad eşleşmemiş) her bildirimi alır; kimsenin sonraki vardiyası
  bulunamazsa herkes. Kişiye yazılan (`kime`) ve öbür birimler mesaiye bakmaz. İş sırada bekler,
  "Sıradaki işlerim" değişmez. Telefon bildirimi bu birimlere zaten gitmiyor. Test `testler/mesai.cjs`.

## Notta kişi anma

- Notta kişi anma (`@`; `bahsetme.ts`, `bilesenler/Anma.tsx`): bütün not
  alanları `AnmaGirdisi` (özel yayın notları, paket notu, durak notu,
  yönetici notu, haftalık kalemin notu, karar notu ve ek talep, öneri
  yazışması). "@" yazınca kişi listesi açılır (ok, Enter, Esc), seçilen
  kişinin Arapça adı nota yazılır; not düz metin kalır. Kimin anıldığını
  eylem metinden çıkarır (`anilanlar`: Arapça ve Latin ad, uzun ad önce,
  sözcük sınırında); her not eylemi `eylemler.ts → bahset` çağırır,
  düzenlenen notta yalnız yeni anılanlar (`yeniAnilanlar`), kendini anma
  sayılmaz. Anılana kayıt (`Durum.bahsetmeler`: notun metni, yazdığı sayfa
  `yol`, kaydın adı) ve bildirim (`bahsedildi`, `kime`; konusu `veri.yol`).
  Kayıt kişinin ana sayfasının başında, düzenden bağımsız, ve Görevler
  sayfasında "Senden bahsedilen notlar" (`AnildigimNotlar`): tıklayınca
  görüldü sayılıp sayfa açılır, "Gördüm" listeden kaldırır
  (`bahsetmeGoruldu`, yalnız kendi kaydı). Gerçek kipte `bahsetmeler`
  koleksiyonu kısıtlı okurlarda: erişim listesi anılan ve yazan; muhabir
  yazışmada Planlama'yı anabilir. Yeni not alanı da `AnmaGirdisi` alır ve
  eyleminde `bahset` çağırır.

## Bildirimler

- Bildirimler (kullanıcı: bazı olaylarda bildirim; ilk deneme yeni haber önerisi;
  herkese gitsin ama varsayılan kapalı, tam yönetici açar): Web Push, ücretli
  hizmetsiz. Kapı `worker/src/bildirim.ts` (VAPID anahtarını kendisi üretir, KV'de
  `POSTA_ANAHTARI` ile şifreli; RFC 8291 şifreleme; abonelikler tek KV kaydında,
  kişi başına en çok beş cihaz; gönderim istek başına 45, ücretsiz planın 50 dış
  çağrı sınırı; 404/410 dönen abonelik silinir; yalnız bilinen push servisleri),
  uçlar `/bildirim`, `/bildirim/ayar` (tam yönetici, `acik`), `/bildirim/abone`,
  `/bildirim/birak`, `/bildirim/dene`, `/bildirim/oneri` (genel anahtar kapalıysa
  göndermez; aynı öneri bir kez, kişi başına günde 100, sayaç Cache API'de).
  Tarayıcı `src/bildirim.ts`, servis betiği `public/sw.js` (yalnız push ve
  bildirime basınca işin sayfası; istek yakalamaz, önbellek tutmaz), açılışta
  kaydedilir (bölmede değil). Ayarlar › "Bildirimler" (gerçek kip;
  `ekranlar/BildirimAyari.tsx`): tam yöneticide "Herkes için bildirimler", herkeste
  "Bu cihazda bildirim al" (tarayıcı izni cihaza bağlı) ve "Deneme bildirimi".
  `oneriGonder` yazınca (takip değil) `oneriBildir`: gönderen ve kısıtlı kişiler
  almaz; demoda ve izlemede gitmez. Kişiden kişiye mesaj da (`/bildirim/mesaj`, yukarıda Mesajlar). Bildirimin başlığı abonenin dilinde. iPhone'da
  yalnız ana ekrana eklenmiş uygulamada. Kapı testi `worker/test/bildirim.test.ts`.

## Bildirim tercihleri

- Bildirim tercihleri (kullanıcı: bildirimlerin içinden isteyen seçsin, ona gelsin;
  `bildirimTercihi.ts`, Ayarlar › Bildirimler `BildirimAyari.tsx`, `data-bildirim-tercihleri`):
  olaylar Video geldi (`videoGeldi`), Yeni haber önerisi (`oneriGeldi`), Haberin sonucu girildi
  (`paketIsaretlendi`), Mesaj; satırda zil ve telefon kutusu. Varsayılan eski davranış (zil hep
  açık; telefon öneri ve mesajda açık, videoda kapalı): kimse seçmeden bir şey değişmez. Liste
  muhabir ekranı olmayanda (muhabirin işindeki bildirimler hep gider); seçilecek kanalı olmayan
  satır yok (demoda telefon sütunu yok, mesajın zili yok: kendi okunmamış sayısı var).
  - Zil: `Durum.bildirimTercihleri` (kişi → "olay:kanal"), kişiye bağlı ayar belgesi
    (`HARITA_ALANLARI`, firestore.rules `kendiAyari`: yalnız kendisi okur/yazar), geri al dışı,
    kişi silinince düşer. `yetki.ts → bildirimAni` kapalı olayı süzer; tercih yalnız kendi
    tarayıcısında yüklü, başkası için varsayılan. Demoda da.
  - Telefon: başkasının tarayıcısı tetikliyor, kapı kaydı okuyamıyor: tercih kapıda
    aboneliğin içinde (`Abonelik.tercih`, `TELEFON_VARSAYILAN`, `telefonAcik`; tek KV kaydı,
    göndermek ek okuma istemiyor). Değişince `PUT /bildirim/tercih` kişinin bütün cihazlarına
    (`bildirimTercihiKaydet` → `telefonTercihiniKapiyaYaz`), abone olurken de gönderilir;
    tercihsiz yeniden abone olan eski tercihi korur. `/bildirim/oneri`, `/bildirim/mesaj`,
    `/bildirim/kisi` süzer; listede olmayan olay (muhabirin işi) hep gider. Kutu cihaz
    açıkken seçilir. Muhabirin tarayıcısı kısıtlı, kişi olayı gönderemez: "sonuç girildi"
    yalnız zilde.
  - Görev postasına yanıtla gelen video (`postaVideosunuIsle`) görevi verene (`kime`) her iki
    yolda: zil, telefonu `videoGeldi` kişi olayıyla (tercihe bağlı). Video durağındaki pakette
    sıradaki masa da alır.
  Testler `testler/bildirim-tercihi.cjs`, `worker/test/bildirim.test.ts`, `testler/kurallar.mjs`.
