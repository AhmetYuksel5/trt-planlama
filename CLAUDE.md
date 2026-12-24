# TRT Arapça · Planlama ve Koordinasyon

TRT Arapça haber merkezi için planlama merkezli, birimler arası koordinasyon
prototipi. Kaynak kökte, derlenmiş çıktı `docs/` altında ve depoda.

- React + TypeScript + Vite. `npm install` bir kez; `npm run build`
  çıktıyı `docs/` içine üretiyor. **Derlemeden gönderme:** `docs/` elle
  düzenlenmez, kaynak değişince yeniden derlenir.
- Yayın iki yerde, ikisi de `main`'deki `docs/`'tan:
  - Firebase Hosting, `plannersflow.net` (projenin kendi sitesi
    `planners-flow-2026.web.app`; alan adı Cloudflare'de, DNS kaydı
    "DNS only")
    (`.github/workflows/firebase-yayin.yml`; `firebase.json` hedefi
    `uygulama`). Aynı iş Firestore kurallarını da depodakiyle eşitler.
    Anahtar depo gizli değeri `FIREBASE_SERVICE_ACCOUNT`; yoksa iş
    uyarıyla atlanır. `index.html` önbelleğe alınmaz, sürüm hemen görünür.
  - GitHub Pages (eski adres, kapatılana kadar).

  `base` göreli (`./`); depo adı ya da alan adı değişse de yapılandırma
  değişmiyor. Demo verisi tarayıcıda adrese bağlı: yeni adreste demo
  örnek kayıtla baştan açılır.
- Dayanağı dört belge:
  - notlardaki beş aşama ve birimler
  - "Görselli Kapsamlı Rapor": Next Day'in on kutusu, haftalık akış ve üç
    kol, birim pencereleri, ortak kayıt, yetki, mimari
  - "İlk Taslak Promptu": ilk teslimatın kapsamı, Next Day ekranı, menü
  - kurumun Next Day çıktısı (الأجندة الإخبارية): çıktı ekranı onun bölüm
    sırasını ve biçimini izliyor

  Eşlemeler `src/akis.ts` ve `src/veri.ts` başındaki yorumlarda.
- Katmanlar:
  - `veri.ts`: tipler, depo, yükle/kaydet
  - `akis.ts`: adımlar, aşamalar, adım sahipleri
  - `yetki.ts`: birim/rol/alan yetkisi, görünürlük, sayfa izinleri;
    yönetici kapsamı (`kapsam`): kademedeki müdür ağaçta altındaki
    birimlerden (aşağıda, Yönetim kademesi), birim yöneticisi kendi
    biriminden sorumlu; `MUDURLUKLER` yalnız eski Yönetim birimindeki kişi için
  - `eylemler.ts`: kaydı değiştiren her şey; önce yetki, sonra hareket kaydı
  - `performans.ts`: muhabir göstergeleri; saklanmaz, paket kaydındaki
    ölçüm noktalarından (gorevZamani, muhabirTeslimi, duzeltmeSayisi,
    newsdeskRed) hesaplanır, sınırlı hareket kaydından değil
  - `rapor.ts`: raporlar; performans gibi saklanmaz, aynı ölçümle
    (`olcumler`) kayıtlardan hesaplanır
  - `eposta.ts`: çağrı e-postası ("Outlook'ta aç" `.eml` taslak dosyası;
    dosyasız mailto denendi, bilgisayarda sessizce açılmadı. "Telefonda aç"
    mailto, BCC sığmazsa panoya) ve gelen yanıtı
    eşleştirme kuralları; saf, sunucu fazında posta kutusunu izleyen hizmet
    de aynısını kullanacak (`belgeler/eposta-entegrasyonu.md`). Next Day
    etiketi `ND-`, haftalık `HP-` (haftanın Cumartesi'si). Ayrıca gelen posta
    sohbetinin konu çekirdeği (`postaKonuCekirdegi`, "RE:/FW:/رد:" ayıklanıp
    normalleştirilir; aynı yazışma tek iplik) ve ekrandaki başlığı
    (`postaKonuBasligi`)
  - `haftalik.ts`: haftalık planın okuma kuralları (gündemde mi, karar
    bekleyen, Next Day'e gider mi, ön inceleme bekleyenler)
  - `ajanda.ts`: haber ajandasının okuma kuralları ve planlayıcı içe aktarımı
  - `yillik.ts`: yıllık planın okuma kuralları (aya düşenler, aylığa alınan)
  - `yoneticiTakvimi.ts`: yönetici takviminin öğeleri (aylık ve yıllıktan), şeritler, eksikler
  - `takvim.ts`: planlama takviminin okuma kuralları (tekrarların açılımı,
    yaklaşanlar, hatırlatma, yıllık yoğunluk, arama ve süzgeç)
  - `oturum.ts`: oturumdaki kişi (demoda seçim, gerçek kipte Firebase)
  - `kip.ts`: demo/gerçek kip ve gerçek kipin açılış durumu
  - `depo/fark.ts`: gerçek kipte eski ve yeni `Durum` arasındaki yazılacak
    belgeler (saf); `depo/firebase.ts`: Auth, davet, Firestore (yalnız
    gerçek kipte, sonradan yüklenen parça)
  - `ornek.ts`: örnek veri

## Alan dosyaları — belgeler/kurallar/

Bir alanda çalışmadan önce tablodan ilgili dosyayı OKU. (Kullanıcı
docs/kurallar/ dedi; docs/ derleme çıktısı, her derlemede silinip siteye
yayınlanıyor, bu yüzden belgeler/kurallar/.)

**Genel**

| Dosya | Kapsam |
|---|---|
| arayuz-genel.md | dil.ts üç dil, Arapça içerik/RTL, Icerik, kişi adı yazımı, marka/logo, yeni sürüm, hata sınırı, TarihSaat, Ayarlar katlanır |
| tasarim.md | kimlik.md, yeni tasarım, Paper/Logo yeşili, Planlama yeni mimari (aşama 1–5), etkileşim ilkeleri, tasarim.css, kullanım metni yok |
| kabuk-menu.md | workspace (ortam/bölme), üst çubuk, sekmeler, kısayollar, arama, MENU, sol menü, geri (useAdimDurumu, pencereAdimi) |
| mobil.md | telefon düzeni, alt çubuk, mobil denetim M-xx, 44 px, 16 px, kart tablo, iOS sabit öğe, kenardan geri kaydırma |
| veri-kayit.md | haber türü/BICIMLER, localStorage demo kaydı, iz, yedek, kayıt temizliği, kod incelemesi kuralları |
| gercek-kip-hesaplar.md | Firebase, davet, kayıt bağlantısı, giriş kodu, hesapsız kişi, Excel, e-posta eşleştir, postadan kişiler, şehir, WhatsApp, hesap yetkileri, kişi silme, fark okuma/yazma, eşitlenme, firestore.rules, kısıtlı muhabir, izleme |
| bildirimler-anma.md | mesaiye göre bildirim, Web Push, bildirim tercihleri, @ anma (bahsetme) |
| whatsapp.md | WhatsApp botu, bot hesabı ve kuralı, grup süzgeci, numara özeti, WhatsApp sayfası, nabız |
| tanitim-egitim-indirme.md | tanıtım sayfası, eğitim sahnesi, proje planı, /download, APK/TWA, manifest; kuruma verilen demo paketi `belgeler/demo-paket.md` |
| yapay-zeka.md | kapı (worker), Kısalt, Biçimle, Haber değeri, Son gelişmeler, asistan, imla denetimi |
| gundem.md | gündem takibi, RSS/Telegram, brifing, sepet, okuma penceresi, etiketler, fırsatlar, arşiv, haber ajandası (Newsroom Planner yerine) |

**Planlama**

| Dosya | Kapsam |
|---|---|
| nextday.md | yarinPlaniniAc, görünümler, plan ekranı, toplantı, başlık/gelişme/PKG/canlı/nafize, TBC, LIVE, staffing/rota, hareketler, geri al, baskı tasarımları, belge görünümü, e-posta kopyası |
| haftalik.md | Weekly: dosyalar, sürükle, çoklu PKG, kararlar, şartlı kabul, toplantı, kesinleştirme, aktarım, çıktı |
| aylik-ozel.md | aylık plan, özel yayın (plana ekle, içerik, nafize, ekip, belge, silme), konuk listesi |
| oneriler.md | öneri kaynakları, form, etiketler, arşiv, sekmeler, eş öneri, bağlama, masaya sorma, takip, öneri kartı/penceresi, geri bildirim, görseller |
| posta-cagri.md | Posta sohbeti, EWS, imza ayıklama, okunmamış, otomatik çağrı, hatırlatma, PKG geri bildirimi (takdir), planı gönder |
| takvim-gorevler.md | planlama takvimi, takvim botu, toplantı takvimi, görevler ve iş taksimi |
| ana-sayfa-panel.md | çalışma alanları, günün notu, yönetici paneli, yönetici kokpiti |
| harita.md | Dünya masası: olay haritası (gündemden yer), muhabir ve plan katmanı, kapsam/fırsat, kümeleme, toplantı sahnesi, akan küre |

**Paket, üretim, masalar**

| Dosya | Kapsam |
|---|---|
| uretim-paket-sayfasi.md | üretim balonu ve şablonları, paket yolu, parçalı metin, aşama kutuları, Newsdesk, muhabir sırası, biten paket şeridi, paket sayfası, görevlendirme kartı/postası, ek masraf, hareke, üretim panosu, Videolar sayfası |
| stok-paket.md | stok sayfası, teslim günü, rapor önerileri tablosu, plansız görev, görev talebi, künye, paket kapanışı/iptal/plandan kaldırma, sonradan yapılmış paket |
| masalar.md | Programlar/Ekonomi/Spor sayfası, masa takibi, masa önerisi, masa menüsü |
| organizasyon.md | birimler/ünvanlar, ağaç, yönetim kademesi, plan ekibi, iç/dış muhabir ünvanı, plan yetkileri, Kişiler/hesap işleri, kullanım izi, tayin, yöneticiler |
| muhasebe.md | Muhasebe birimi, anlaşmalar, döküm, sayılan iş |
| muhabir-dil-ekrani.md | muhabirin ekranı (Yapılacaklar, Önerilerim, Takiplerim, Haberlerim), tema, dil denetmeni ekranı ve son 7 gün |

**Alanlar arası bağ:** değiştireceğin fonksiyonun ya da ekranın adını
`grep -rn <ad> belgeler/kurallar` ile de ara; ilgili kural başka alanın
dosyasında olabilir.

**Yeni kural:** yeni bir kural ya da karar öğrenince ilgili alan dosyasına
yaz (yeni alan gerekiyorsa dosya aç ve tabloya ekle); CLAUDE.md'ye yalnız
her işte geçerli kural girer. Yerini yenisine bırakan kararı sil, tarihçe tutma.

## Her işte geçerli

- Derlemeden gönderme; `docs/` elle düzenlenmez.
- Ekranlara çıplak metin yazılmaz, metin `dil.ts`'te üç dilde; içerik Arapça
  ve sağdan sola (`<Icerik>`), ekranlar `dir`/`lang` elle yazmaz
  (ayrıntı arayuz-genel.md). Ekranlarda kullanım anlatımı yok (tasarim.md).
- Yetki hem düğmede hem eylemde sorulur; eylem önce yetki, sonra hareket
  kaydı; eylem temeli `getir()`'den alır, değişmeyen öğenin nesnesine dokunmaz.
- Telefon: 44 piksel dokunma, 390 pikselde yatay taşma sıfır (mobil.md).

- Doğrulama: `npx vite preview` ile açıp 390 piksel genişlikte her sayfada
  yatay taşmanın sıfır olduğuna bakılır, Arapçada da. Uçtan uca testler
  depoda (`testler/`, `testler/calistir.sh`; önizleme açıkken): geçici
  klasördeki eski takım ortam yenilenince silindi, test depoda tutulur.
  `sayfalar.cjs` her birimden bir kişiyle menüdeki her sayfayı açar (hata,
  hata sınırı, 390 pikselde taşma; Türkçe ve Arapça). Gerçek kip Firebase
  emülatörüyle denenir (`belgeler/gercek-kip.md`).
- Örnek veri kurgusal; kurumun belgelerindeki adlar dahil gerçek personel
  adı yazılmaz.
- Yorumlar Türkçe ve "neden" anlatır, "ne" değil.
- Commit iletisi maddeli: kısa başlık, sonra her madde ne değişti ve neden.
- Kullanıcının fark edeceği önemli ya da orta önemli bir iş gönderilirken
  `src/guncellemeler.ts`'e 6-7 kelimelik tek satır eklenir (üç dilde, `kime` ile);
  hata düzeltmesi, rötuş, test, belge eklenmez (arayuz-genel.md › Son güncellemeler).
- Bir şey yapmadan önce ne yapacağını söyle.
