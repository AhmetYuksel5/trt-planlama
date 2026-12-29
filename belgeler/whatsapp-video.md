# WhatsApp videoları: kurumun Drive'ı

Bot, izlenen gruplardan gelen videoyu çalıştığı bilgisayara indirir ve kurumun Google Drive'ına yükler; video
muhabir hatlarında ve Dünya masasında oynar. Kurulum bir kez yapılır, üç adımdır.

- Drive'da `Plannersflow · WhatsApp videoları / <hat ya da grup> / <gün>` klasörleri kendiliğinden açılır.
- Dosya "bağlantıya sahip olan görüntüleyebilir" olur. Bağlantı yalnız Plannersflow'da haber merkezine görünür.
- 30 gün sonra gün klasörü kalıcı silinir (Ayarlar › WhatsApp'taki saklama süresiyle aynı). Saklanması istenen video
  Drive'da başka bir klasöre taşınır.
- Botun bilgisayarında Google şifresi ya da anahtarı durmaz: kurumun hesabındaki betik tek kullanımlık yükleme
  adresi açar, yalnız Plannersflow'un bot hesabını tanır.

## 1. Betik (kurumun Google hesabında)

Drive'ı kullanılacak kurum hesabıyla yapılır.

1. `script.google.com` › **Yeni proje**, adı "Plannersflow WhatsApp videoları".
2. `Code.gs`'in içindekini silip [`whatsapp/drive-betigi.gs`](../whatsapp/drive-betigi.gs) dosyasının tamamını yapıştır,
   kaydet. Videolar bir Ortak Drive'da dursun istenirse `KOK_KLASOR_ID`'ye oradaki klasörün kimliği yazılır.
3. Üstteki işlev listesinden **kur**'u seç, **Çalıştır**. Google izin ister (Drive, dış istek, zamanlayıcı): izin ver.
   Günlükte "Tamam. Klasör: …" yazmalı.
4. **Dağıt › Yeni dağıtım › Web uygulaması**. "Şu kullanıcı olarak çalıştır: **Ben**", "Erişimi olanlar: **Herkes**".
   Çıkan ve `/exec` ile biten adresi kopyala.

"Herkes" seçeneği yoksa ya da dışarı paylaşım kapalıysa kurumun Google yöneticisi (BT) izin vermelidir.

## 2. Plannersflow

Ayarlar › WhatsApp › **Videoların Drive adresi**: adresi yapıştır, Kaydet (yalnız tam yönetici).

## 3. Bot (ofisteki Mac)

Terminal'e tek parça yapıştırılır. `ayar.json` ve `auth` dokunulmaz.

```
cd ~/wa-bot && ./durdur.sh
for f in bot.js cikis.js video.js package.json; do curl -fsSL -o "$f" "https://raw.githubusercontent.com/ahmetyuksel5/trt-planlama/main/whatsapp/$f" && echo "indi: $f"; done
npm install --no-fund --no-audit && node --check bot.js && node --check video.js && echo "kod tamam"
./baslat-hizmet.sh && sleep 90
grep -E 'HAZIR|video|Video|HATA|DIKKAT|BEKLE' bot-log.txt | tail -12
```

`HAZIR. surum 2026-12-29-pf` görünmeli. Ayarlar › WhatsApp'ta adresin altında "Açık, video bekleniyor", ilk videodan
sonra "Son video …" yazar.

## Sorun olursa (Ayarlar'da adresin altında yazar)

| Yazan | Anlamı | Yapılacak |
|---|---|---|
| Bot henüz bu ayarı almadı | Bot eski sürüm ya da kapalı | 3. adım |
| … dışarı paylaşıma izin vermiyor | Video Drive'da, ama yalnız kurum hesapları açabilir | BT'den dışarı paylaşım izni |
| `betikErisim` | Betik adresi Google'ın giriş sayfasını veriyor | Dağıtımda "Erişimi olanlar: Herkes" |
| `oturum` | Betik botu tanımadı | Ayarlar › WhatsApp'ta bot hesabı tanımlı mı |
| `drive 403` | Projede Drive API kapalı | Betikte Hizmetler (+) › **Drive API** ekle, yeniden dağıt |
| `drive 413`, `boyut` | Video çok büyük (500 MB üstü alınmaz) | Yok |

Yüklenemeyen video Mac'te `~/wa-bot/videolar`'da bekler, 10 dakikada bir yeniden denenir, 3 gün sonra bırakılır.
Betiğin kodu değişirse **Dağıtımları yönet › Düzenle › Yeni sürüm**; adres değişmez.
