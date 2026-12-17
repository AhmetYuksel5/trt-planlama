# Gündem takibi

> CLAUDE.md'den bölündü (30 Kasım 2026). Bu alanda çalışmadan önce oku. Yerini yenisine bırakmış eski kararlar ayıklandı; kalan bölümler geçerli kuraldır.

## Gündem takibi

- Gündem takibi (`ekranlar/Gundem.tsx`, `#/gundem/<sekme>`, kurallar `gundem.ts`;
  tam yönetici ve paylaştıkları, `yetki.ts → gundemGorebilir`): haber akışlarından (RSS,
  Atom) jeopolitik izleme. Yapay zeka yok, her tarama ücretsiz.

### Paylaşım

- Paylaşım: tam yönetici sayfadaki paylaş düğmesinden birim (alt birimleriyle)
  ve kişi seçer (`Durum.gundemPaylasim`, genel ayar belgesinde; `eylemler.ts →
  gundemPaylasimKaydet`). Muhabir ve onay bekleyen paylaşılmaz. Paylaşılan sayfayı tam
  kullanır (tarar, arşive not düşer, fırsatı öneriye çevirir; `oneriGonder` her birimde); kaynakları ve paylaşımı yalnız tam yönetici değiştirir. Kural
  genel belgede `gundemPaylasim`'ı yalnız tam yöneticiye yazdırır (herkes sayacı
  yazıyor, kendini ekleyemesin); kapı `/rss`'te genel belgeyi kişinin oturumuyla
  okuyup kişiyi ya da birimini arar (`index.ts → gundemPaylasildi`; alt birim
  kapıda tanınmaz, seçilen birimin kendisi).

### Haber akışı ajans ekranı gibi

- Haber akışı ajans ekranı gibi (kullanıcının gösterdiği AFP Forum, bizim
  renklerle; `Gundem.tsx → AkisIkili`): başta haber sayısı ve sayfa (50'şer),
  solda saatli liste (seçili satır lacivert, ağır olay [`agirlik` ≥ 12]
  kırmızı), sağda seçili haberin okuyucusu (`OkumaIcerik bant`: lacivert
  başlık bandı, etiket satırı, "kaynak | tarih · saat | sözcük" künyesi,
  metin; araçlar üstte). Ok tuşları haberler arasında gezer. İki sütun
  1100 pikselden genişte; daha darda haber okuma penceresinde açılır.
  Sabah brifingi de aynı düzende (`Brifing`, ortak `AjansSatiri`,
  `useAjansSecimi`): solda A, B, C bölüm bantları ve konu grupları (ad,
  seviye, satırlar ya da "değişiklik yok", altında izlenecekler), sağda
  okuyucu; D (editoryal fırsatlar) haber değil öneri, altta kendi kartında.

### Okuma penceresi

- Okuma penceresi (`Gundem.tsx → OkumaPenceresi`, içi `OkumaIcerik`, akışın okuyucusuyla aynı): haberin başlığı siteyi değil
  pencereyi açar (siteye gidip dönmek uzundu; site ↗'da). Tam metni kapı okur
  (`worker/src/makale.ts`, `POST /makale`, yalnız basınca, tek adres, 10 dakika
  önbellek): `<article>` önce, menü/yan sütun/betik atılır, paragraflar; Google
  Haberler yönlendirmesi sayfadaki asıl adresten (`yonlendirmeCoz`). Okunamayan
  sitede özet ve "tam metin yok" satırı; Telegram'da ve demoda kapıya gidilmez.
  Tam metin kayda girmez. Pencerede kaynaklar arasında geçilir, paragrafın "+"sı
  ya da seçili metin sepete gider; not ve "Öneriye çevir" de oradan. Haber
  satırında da "Öneriye çevir" (`OneriyeCevir` fırsat, satır, pencere ve sepette
  ortak). Planda benzeyen başlık varsa satırda ve pencerede "Next Day'de var"
  (`bizdeki`: açık Next Day başlığının adı ve gelişmeleriyle en az iki ortak
  anlamlı sözcük; yalnız bildirir).

### Sepet

- Sepet (`Durum.gundemSepetleri`, kişiye bağlı harita, kayıtta: telefonda toplanan
  bilgisayarda da; `eylemler.ts → gundemSepeteEkle`, `gundemSepettenCikar`; aynı
  parça çoğalmaz). Sayfanın altında yapışık "Sepet · n"; pencerede üç hedef: yeni
  öneri (gelişme parçaların kendisi), var olan öneriye gelişme satırı
  (`oneriyeSatirlarEkle`, satır sonunda kaynak adı), tek not. Boşaltınca temizlenir.

### Öneriye gelişme satırını muhabir kendi takibine, Planlama

- Öneriye gelişme satırını muhabir kendi takibine, Planlama (öneriyi
  düzenleyebilen) ve tam yönetici her güncel öneriye ekler (`yetki.ts →
  oneriSatiriEkleyebilir`; reddedilen, geri çekilen ve teklif hariç); ayrıntıdaki
  satır formu da bu kuralla.

### Akışı kapı okur

- Akışı kapı okur (`worker/src/rss.ts`, `POST /rss`, tam yönetici ve paylaştıkları,
  yalnız https, 10 dakika Cloudflare önbelleği, Cache API; KV değil:
  ücretsiz planda KV'ye günde 1000 yazma, her tarama 60'ı aşkın akış
  yazıyordu; önbelleğe yazılamasa da haber döner): tarayıcı haber
  sitelerini doğrudan okuyamıyor. Haberin fotoğrafı da okunur (`gorsel`, harita.md › Haberin görseli). Demoda kapıya gidilmez, kurgusal örnek akış
  (`demoHaberleri`).

### Kaynaklar kayıtta

- Kaynaklar kayıtta (`Durum.gundemKaynaklari`, boşsa
  `VARSAYILAN_KAYNAKLAR`: canlı denenip seçilmiş siteler ve konu başına
  Arapça/İngilizce Google Haberler araması, `aramaAdresi`, "when:1d";
  Reuters, AP ve bot korumalı siteler yok (akışsız ya da bot korumalı
  site, kullanıcının eklettikleri gibi, Google Haberler'in o siteye özel
  aramasıyla: `siteAramasi`, 3 günlük pencere, İbranice dahil; koruma
  aşılmaya çalışılmaz); Telegram'ın açık haber
  kanalları, `t.me/s/<kanal>` web görünümü, kapıda `telegramCoz`: ilk
  cümle başlık, "عاجل", işaret, bağlantı ve imza atılır; kapalı grup ve
  özel kanal okunamaz), ⚙ penceresinde eklenir (`@kanal` ya da
  `t.me/kanal`, `telegramAdresi`),
  kapatılır, okunamayan hatasıyla; kullanıcı kendi aramasını ekler,
  kayıtlı listede olmayan kurulu kaynaklar "eksik"ten eklenir
  (`eksikVarsayilanlar`). Toplayıcıda haberin kaynağı asıl yayıncı (kapı
  `<source>`'u okuyor, başlıktaki " - Yayıncı" atılıyor): ağırlık farklı
  kaynak sayısından. Tarama 30'luk paketler (Cloudflare ücretsizde istek
  başına 50 dış çağrı). Tarihsiz, bir haftadan eski ve ileri tarihli haber
  alınmaz; bu yıldan değilse tarih yılıyla yazılır. Okunan haberler ve günlük skor
  geçmişi tarayıcıda (`trt-planlama-gundem`, `-skor`; bir hafta), kayıtta değil.

### Konular KONULAR

- Konular `KONULAR` (Arapça ve İngilizce anahtar sözcük; Arapça
  normalleştirilmiş, Latin sözcük başında): Orta Doğu ve çatışma coğrafyası
  ana bölge; Etiyopya dosyası alt başlıklarıyla (Tigray, Amhara/Fano,
  Oromia/OLA, Afar, federal, Eritre, Somali, Sudan sınırı, GERD, Mısır,
  Kızıldeniz/Assab); Türkiye ve ABD'de `sart` (dış politika, bölge) iç
  gündemi dışarıda tutar. Bölgeler arası bağlar `BAGLAR`: olay ikisine
  düşerse iki klasörde de aynı kayıt, "Bölgeler arası"nda da.

### Sınıflandırma başlığa dayanır

- Sınıflandırma başlığa dayanır (`siniflandir(baslik, ozet)`,
  `haberSiniflandir`): konu başlıkta geçer ya da özette o konunun en az iki
  ayrı sözcüğü geçer; özetten başlık tekrarı ve yayıncı adı atılır
  (`temizOzet`). Özetteki tek sözcük ve yayıncı adı (ör. "…السودانية")
  Fransa haberini Sudan'a düşürüyordu. Kişi adları konudan dışlanır
  (`haric`: Irak başbakanı "شياع السوداني" Sudan değil).

### Aynı olayı veren haberler başlık sözcükleri örtüşünce

- Aynı olayı veren haberler başlık sözcükleri örtüşünce (36 saat) tek olay
  (`olaylariKur`); başlık konuları ortaksız iki haber birleşmez. Konu klasörleri kalktı (kullanıcı: klasöre bölünme iyi
  işlemiyor): "Haber akışı" tek liste, en yenisi üstte, her haber
  etiketleriyle (`olayEtiketleri`: konu, alt başlık `konu:alt`, bağ
  `bag:…`; ad `etiketAdi`). Çubuktan ya da haberin etiketinden süzülür,
  birden çok etiket birine uyanı gösterir (`akisOlaylari`); alt başlık
  yalnız kendisini. Yıldızla takip edilen etiketler tarayıcıda
  (`trt-planlama-gundem-etiket`, `takipEtiketleri`), "Takip ettiğim
  etiketler" açıkken bütün akış onlarla süzülür. Çubukta yalnız son 24
  saatte geçen, takip edilen ya da seçili etiketler, sayılarıyla. Öncelik
  (brifing ve fırsatlarda) haber sayısından değil: olayın ağırlığı farklı
  kaynak sayısı, ağır sözcükler (`AGIR`), ana bölge ve bağ; konunun skoru
  son 24 saatin en ağır üç olayı (`konuSkoru`, `seviye`).

### Sekmeler

- Sekmeler: sabah brifingi, haber akışı, yaklaşan etkinlikler, editoryal
  fırsatlar, araştırma arşivi (`GUNDEM_BOLUMLERI`). Sabah brifingi
  A–D: her konu için son 24 saat ve önümüzdeki 24–72 saat (ileriye bakan
  olaylar `ILERI`, takvimin önümüzdeki 3 günü); değişiklik yoksa açıkça
  yazar. Editoryal fırsatlar kurallardan (`firsatlar`: paket, saha
  muhabiri [o ülkedeki muhabir], röportaj, açıklayıcı, özel yayın);
  "Öneriye çevir" muhabir dışı kaynak (medya) önerisi açar (tam yönetici
  her birimde girebilir, `oneriGonder`). Haberi araştırma arşivine not
  düşerek ekler (`Durum.gundemArsivi`, `gundemNotuKaydet`; aynı haber
  çoğalmaz, kişinin kendi notları).

## Fikra (muhabire fikir)

- Fikra (kullanıcı: gün içinde muhabirlere kendi ülkelerinden haber, fikir atalım; görev değil, kalıcı
  değil, sürekli değişen; Arapçası فكرة, kutu «أفكار اليوم»: üç dil ajanı «أفكار لك»yı "for you"
  çevirisi, reklam kokulu buldu; `veri.ts → Fikra`, kurallar `fikra.ts`, ekranlar `bilesenler/Fikra.tsx`):
  gündem okuyucusunda ve brifing satırında "Muhabire at" (`fikraGonderebilir`: Planlama, tam
  yönetici). Pencerede haberin ülkesindeki muhabirler seçili gelir (`fikraMuhabirleri`, hesapsız
  dışarıda), öbürleri katlanır; izinde, aynı haber elinde (süresi dolmamış, adres ya da başlık) ya da
  bugün beş fikra almış muhabir seçilemez (`fikraEngeli`). Not isteğe bağlı, süre bugün (24 saat) ya
  da 3 gün. Muhabir başına kayıt (erişim listesi muhabir ve gönderen), zile `fikraGeldi`, telefona
  `fikra` (yalnız İstanbul 08–22; kapıda yolu `#/`). Muhabirin Yapılacaklar'ının başında "Bugünün
  fikirleri" (yoksa görünmez): Öneriye çevir (form fikrayla dolu, `#/oneriler/yeni/<fikra>`;
  başlık ve not gelişmede, bağlantı bağlantılarda; gönderilince `fikraCevapla(…, "oneri", id)`),
  Takibe al (takip burada açılır), Geç. Süresi dolan düşer, arşive girmez, raporda sayılmaz; iki gün
  sonra kayıttan silinir (`fikralariTemizle`, sistem işi). Planlama gündem sayfasının başında yalnız
  bugün gönderilenleri görür (`BugunGidenFikralar`: kime, ne oldu). Kural: muhabir yalnız kendine
  geleni okur ve cevaplar, yenisini açamaz (firestore.rules, `testler/kurallar.mjs`). Test
  `testler/fikra.cjs`. Sonraki adım (onay bekliyor): kendiliğinden gelen fikralar ve muhabir
  sayfasında özet.

## Haber ajandası (6. sekme)

- Gündem takibinin yanında, onun yerine değil (kullanıcı: "bu dursun, alternatifini yapacağız,
  ayrı sekme"): `#/gundem/ajanda`, `ekranlar/Ajanda.tsx`, kurallar `ajanda.ts`, kayıt
  `Durum.ajanda` (gerçek kipte `ajanda` koleksiyonu, fark.ts'te genel kural). Görme ve yazma
  gündemle aynı: `gundemGorebilir`.
- Kurumun ayrı planlayıcısının (Newsroom Planner, claude.ai sayfası) düzeni: Gün / Hafta / Ay,
  önceki-bugün-sonraki, arama (hareke ve aksan yok sayılır), masa çipleri (planlayıcının on
  masası ve renk tonu, `AJANDA_MASALARI`). Gün: sayılar, öncelik grupları (Manşet, Standart,
  Dolgu), yanda Yaklaşanlar (üç hafta, P1–P2). Hafta Cumartesi başlar, yedi sütun. Ay ızgarası;
  güne basınca gün görünümü. Karta basınca düzenleme penceresi.
- Kayıt alanları planlayıcının alanlarıyla bire bir (`ajandaKaydiCevir`): title, date, endDate,
  time (GMT), desk, format, status, priority, tbc, place, summary, angle, source, sources, treat.
  "İçe aktar" planlayıcının dışa aktarımını (`{ collection, documents }`) alır; aynı kimlik
  güncellenir, çoğalmaz; burada sonradan düzenlenen (daha yeni `guncelleme`) korunur, sorumlu ve
  ilerlemiş durum bizde kalır. Tarihi ya da başlığı olmayan kayıt alınmaz.
- Brifing (panoya metin) ve Word aynı sıradan, Arapça: gün gün, gün içinde öncelik ve saat.
- Demo: eski kayıtta alan yoksa örnek (planlayıcının 150 kamuya açık olayı, `ornekAjanda.ts`,
  günler 1 Aralık 2026'ya göre fark, demo bugüne kayar); ilk yazışta örnekler kayda geçer.
  Gerçek kipte boş başlar, içe aktarmayla dolar.
