# Dünya masası (harita)

> Kullanıcı: muhabirler farklı yerlerde, bize akan bir haber akışı var; bunu
> harita üzerinde işleyelim, sunum yapalım, ileride toplantıyı haritadan
> yapalım. Gelen haberlerdeki olaylar, krizler, çatışmalar da haritada görülsün.
> Dört görsel taslak (A dünya masası, B toplantı sahnesi, C akan küre, D olay
> haritası) hazırlandı; kullanıcı "D ile A'yı birleştirerek başla, sonra
> sormadan B ve C'yi kur" dedi.

## Sayfa

- Adres `#/harita`, menüde "Dünya masası" (Planlama menüsünde ve yönetici
  menüsünde Yayın planları grubunun sonunda, eski menüde Planlama grubunda).
  Sayfa izni `SAYFA_IZNI.harita`: Planlama, Newsdesk, Newsgathering, Yönetim.
  Muhabir giremez.
- Parça ayrı yüklenir (`App.tsx → lazy`): harita çizimi (d3-geo, topojson-client)
  ve ülke verisi (world-atlas `countries-50m.json`, ayrı dosya, ~240 KB gzip)
  yalnız bu sayfa açılınca iner. Ücretli harita servisi, anahtar, dış istek yok.
- Kural `src/harita.ts` (saf); ekran `src/ekranlar/harita/Harita.tsx`, çizim
  `cizim.ts`. Hiçbir şey saklanmaz: olaylar gündem akışından, muhabir ve iş
  kayıttan, her açılışta hesaplanır.

## Çizim

- Sabit izdüşüm (Natural Earth, dünya 1600 birim). Yakınlaşma izdüşümü değil
  SVG viewBox'ı değiştirir; işaretlerin boyu ekran pikselinde sabit (birim =
  piksel × ölçek). Antarktika çizilmez.
- Ön ayarlar Dünya / Bölge (varsayılan; -18..62 boylam, 5..56 enlem) / Levant.
  Tekerlek, sürükleme, iki parmak, +/− düğmeleri. Seçime ve kümeye uçuş
  (önce hafif uzaklaşıp yaklaşan geçiş, 650 ms).
- Kümeleme ekran pikselinde: 34 pikselden yakın düğümler tek işaret (sayı =
  olay + iş). Kümeye basınca üyelerin kutusuna yakınlaşır. Seçili yer kümeye
  girmez (açılan panelin yeri görünsün). Levant'taki yere seçimle 34 birim
  genişliğe inilir; Gazze ile Han Yunus ancak orada ayrışıyor.
- Adlar Arapça, önce sola sonra sağa denenir; ikisine de sığmazsa yazılmaz.
- Her işaretin 44 piksellik görünmez dokunma alanı var. Dokununca tarayıcının odak çerçevesi çizilmez
  (telefonda işaretin kutusunu siyah bir yumurtaya çevirip adı örtüyordu); klavyede ince mavi halka.

## Üç katman (açılıp kapanır, seçim tarayıcıda `trt-planlama-harita`)

1. **Olaylar** (yalnız gündemi görebilene: `gundemGorebilir`; görmeyenin
   haber taraması da yapılmaz, `useGundemHaberleri(etkin)`).
   - Kaynak gündem takibinin olayları (`olaylariKur`); pencere son 24 ya da 72 saat.
   - Yer metinden (`olayYeri`): başlıklarda geçen yer adı (yerleşik şehirler ve
     `EK_YERLER` kasabaları, Arapça ve İngilizce, `icerir` sözcük sınırıyla);
     en çok başlıkta geçen, eşitse kasaba (daha belirli), sonra ilk geçen.
     Başlıkta yoksa özet, sonra kayda eklenen şehir. Hiç yoksa konunun ülkesi:
     ülke düzeyi, nokta konmaz, ülkenin ortasında kesik halka ve sayı.
   - Başka anlamı olan adlar listeye yazılmaz ("صور" resimler, "الأبيض" beyaz).
   - Derece `olayDerecesi` (gündemin ağırlığı: ≥11 ağır, ≥6 gelişen, gerisi
     izlenen); renk ağır kırmızı, gelişen mürekkep, izlenen içi boş. Büyüklük
     kaynak sayısı. Son bir saatteki olay nabız atar.
   - Tür `olayTuru` sözcüklerle: afet, çatışma, insani, siyasi, diğer.
   - Ülke boyama `sicakUlkeler`: puan (ağır 3, gelişen 2, izlenen 1) ≥3 hafif,
     ≥6 koyu; tek izlenen olay boyamaz.
   - Son dakika şeridi: son bir saatte gelen ağır ya da gelişen en yeni olay.
2. **Muhabirler**: aktif muhabir kendi şehrinde eşkenar dörtgen. Hal:
   izinde (`kisiBugunDurumu`), sıra onda (`muhabirDurumu.sende`, amber),
   görevde (onaylı ya da üretimde paketi var, lacivert), boşta (içi boş).
3. **Plan**: aralık Bugün / Yarın · Next Day / Bu hafta · Weekly.
   - Paket: onaylı, üretimde, teslim; günü planının günü, yoksa son tarih, yoksa
     teslim günü; yeri paketin şehri.
   - Canlı yayın: günü; yeri muhabirinin şehri (canlının şehri kayıtta yok).
   - Karar bekleyen öneri (yeni, değerlendiriliyor, düzeltme): her aralıkta;
     yeri muhabirinin şehri.
   - Açık takip: günü aralıkta, günsüz ya da geçmişte kalmış (Yarın hariç).
   - Kayda eklenen şehrin konumu yok: ülkesinin ortasına, panelde "yaklaşık".

## Kapsam (olay × plan × muhabir)

- Sıra: **Planda** (gündemin "planda var" kuralı `bizdeki`, ya da olayın
  yerinde veya 40 km içinde `YAKIN_KM` aralıkta paket/canlı) → **Takipte** (o
  yerde açık takip) → **Fırsat** (500 km `FIRSAT_KM` içinde izinde olmayan
  muhabir var ve olay ağır ya da gelişen) → **Muhabirimiz yok**.
- 1200 km denendi: 18 olayın 16'sı fırsat çıkıyordu.
- Fırsatta haritada muhabirden olaya kesik amber çizgi; listede "Muhabir yakın
  · planda yok" süzgeci.

## Liste ve paneller

- Sağda (telefonda altta) iki sekme: Olay akışı (derece, ağırlık, yenilik
  sırası; tür süzgeci ve fırsat süzgeci) ve Şimdi ne oluyor (işi olan yerler,
  iş sayısına göre; başında muhabirler halleriyle).
- Satır "YER / başlık" tek içerik parçası; başlık Arapça değilse yer alt
  satırda.
- Olay paneli: derece, tür, ilk–son saat; yerin nereden bulunduğu (şehir ya da
  ülke düzeyi); son 72 saatin 6 saatlik gidişi (son 12 saat öncekinden çoksa
  "Yükseliyor"); kaynak haberler; kapsam ve en yakın muhabir (mesafe).
  Eylemler gündemdekiyle aynı: Muhabire at (fikra), Öneriye çevir, Oku.
- Şehir paneli: muhabirler (kişi kartı, hal), işler (bağlantı), olaylar.
- Telefonda lejant bir düğmenin arkasında.

## Toplantı sahnesi (taslak B)

- Next Day toplantısı haritada (`ekranlar/harita/Sahne.tsx`, ayrı parça).
  `#/nextday/:id/sahne` TV ya da projeksiyon için: kabuğun üstüne tam sayfa,
  koyu lacivert; "Tam ekran" düğmesi tarayıcının tam ekranı. `#/nextday/:id/kumanda`
  telefon için: büyük ileri/geri, Kabul/Reddet, küçük harita, sıradaki madde.
  Toplantı ekranının üstünde "Sahne" (yeni sekmede) ve "Kumanda".
- Maddeler (`harita.ts → sahneOgeleri`) belgenin sırasıyla: başlıkların sırasıyla
  PKG'ler, sonra başlığın canlıları; başlıksızlar sonda. Hazır (stoktan)
  paket karar konusu değil, sahnede yok. Reddedilen PKG iptal olur, belgeden
  çıkar; sahnede yerinde "ret" kalır (başlığı duruyorsa). Canlıda karar yok
  ("yok"): durum yerine LIVE ve saat.
- Gösterilen madde kayıtta (`NextDayPlan.sahne`, `eylemler.ts → sahneSec`):
  sunucunun toplantı ekranında seçtiği paket, sahnede ← → ya da kumandada
  ileri/geri; TV, telefon ve sunucu ekranı başka cihazlarda da aynı maddeyi
  gösterir. Yazan `planDuzenle` ya da `paketDegerlendir` yetkisi olan;
  yetkisiz izleyici kendi ekranında gezer, kayda yazmaz. Gösterim olduğu için
  hareket kaydı yok; geri al da onu görmez (`geriAl.ts → IZ`: seçim adım
  açmaz, geri alma onu çevirmez).
- Karar bugünkü eylemlerle, onay sorularak (`paketDurum` onaylandı,
  `paketReddet`), yalnız toplantıdaki planda ve `paketDegerlendir`le;
  kararla sonraki maddeye geçer. Sahnede klavye 1 kabul, 4 ret (toplantı
  ekranıyla aynı).
- Sahne: harita maddenin yerine uçar (uzak maddeler arasında yolun ortasında
  uzaklaşır); Levant'ta 46 birim genişliğe iner. Kart sağda (telefonda altta):
  PKG PROPOSAL / PKG / LIVE, "YER / başlık", muhabir (Arapça adı), durum,
  teslim saati (GMT). Üstte karar sayacı ve GMT–İstanbul saati, altta
  madde şeridi (karar noktalı) ve Özet.
- Özet (son madde): "{k} paket kabul edildi, {m} muhabire görev gidecek, {b}
  karar bekliyor"; kabul edilenler, bekleyenler, reddedilenler. Haritada aynı
  yer tek işaret (en iyi karar, sayı), adlar çakışmadan; kartın altına düşen
  ad yazılmaz. Noktalar ekranın sol yarısına sığdırılır.
- Renkler koyu zeminde durum renklerinin açık tonu (kimlik.md): tamam
  #32D583, ret #F97066, bekliyor #FDB022.
- Test `testler/nd-sahne.cjs`.

## Akan küre (taslak C)

- Dünya masasının ikinci görünümü: üstte "Harita / Akış" (`ekranlar/harita/Kure.tsx`).
  Küre canvas'ta (d3-geo ortografik); kara verisi hafif (world-atlas `land-110m.json`,
  ~21 KB gzip, ayrı dosya). Boşta İstanbul çevresinde hafif salınır (bölge hep
  görünür, tam dönmez), sürüklenince durur; sürükle döndür, tekerlek ve iki
  parmak yakınlaştır (0,8–8 kat). Hareket azaltma tercihinde salınım, ışık ve nabız yok.
- Akış (`harita.ts → akisOlaylari`): şehri olan (İstanbul dışı, yay olmaz)
  paket; videosu pencerede gelen (`videoZamani`, yoksa `muhabirTeslimi`) ya da
  videosu yokken teslimi pencerede olan. Taslak ve iptal yok. Yay büyük daire
  boyunca İstanbul'a (`MERKEZ`).
- Durum (`akisDurumu`): teslim (tamamlandı); gecikmiş (video planlanan
  teslimden 15 dakikadan geç geldi ya da gelmedi ve teslim geçti); işlemde
  (video geldi); beklenen (video yok; kesik yay). Renk anlam taşır: teslim
  yeşil, gecikmiş amber, işlemde nötr, beklenen kesik; seçili tek mavi.
- Son üç saatte gelen videoda yay boyunca ışık akar, şehirde nabız atar.
  Aynı şehir tek nokta (büyüklük paket sayısı); adlar çakışmadan.
- Pencere Gün (bugün 00–24) ya da Hafta (Cumartesi–Cuma, haftalık akışın
  günü). Zaman kaydırıcısı: üstünde dilim yoğunluğu (saat ya da gün),
  "şimdi" kesik çizgi; kaydırınca küre, sayılar ve akış günlüğü o ana göre
  (beklenen hep görünür). Oynat pencerenin başından şimdiye 8 saniyede.
- Akış günlüğü (sağda, telefonda altta): saat, muhabir, PKG, durum, "YER /
  başlık"; paketin sayfasına gider. Küredeki şehre basınca günlük o şehre
  süzülür (sürükleme seçmez).
- Sunum: Weekly toplantısının açılışı, koyu tam sayfa (Esc kapatır): küre ve
  bu haftanın paket, şehir, muhabir sayısı; durum dağılımı; en yoğun beş
  şehir; gün gün yoğunluk (bugün açık, gelecek kesik).
- Test `testler/harita-akis.cjs`.
