# Plannersflow WhatsApp botu — Mac kurulumu (macOS 11 Big Sur ve sonrası)

Bu belge, ofiste sürekli açık kalacak Mac'e WhatsApp botunu kurmak içindir. O Mac'te komut çalıştırabilen bir
Claude'a ya da kurumun BT'sine olduğu gibi verilebilir. Bot, Windows kurulumundakiyle (`KURULUM.md`) aynı
programdır; yalnız başlatma ve durdurma betikleri Mac'e göre: `.bat`/`.vbs`/`.ps1` yerine `.sh`, `.command` ve
launchd. **Kodu "iyileştirmeye" çalışma.** Kodun tek kaynağı depodaki `whatsapp/` klasörü.

Botun ne yapıp ne yapmadığı, bot hesabı ve telefon hazırlığı `KURULUM.md`'nin 1. ve 2. bölümleriyle aynı:
salt okur, mesaj göndermez, okundu bilgisi göndermez, çevrimiçi görünmez. Medyadan yalnız izlenen gruptaki videoyu indirir, o da Ayarlar'da Drive adresi girilmişse
(`belgeler/whatsapp-video.md`).

## 1. Güvenlik kuralları (zorunlu)

- `~/wa-bot/auth` ve `auth.eski-*` klasörleri **WhatsApp oturum anahtarlarıdır**. Okuma, listeleme, kopyalama,
  taşıma, iCloud'a, Drive'a ya da GitHub'a koyma. Bu klasörü ele geçiren o hesabın bütün yazışmalarını okur.
  Klasör iCloud Drive'ın eşitlediği yerde (Masaüstü, Belgeler) olmasın; bu yüzden ev klasöründe `~/wa-bot`.
- `ayar.json` bot hesabının şifresini taşır: içini sohbete yazma, paylaşma, depoya koyma (`.gitignore`'da).
- QR'ın ekran görüntüsünü hiçbir yere gönderme; QR'ı yalnız kullanıcı kendi telefonuyla okutur.
- `bot-log.txt`'yi bütünüyle sohbete yapıştırma. Yalnız aşağıdaki süzgeçle oku; numaralar zaten son 4 hane.

## 2. Kurulum adımları

> Komutlar Terminal'de (Uygulamalar › İzlenceler › Terminal). Betikler bilerek yalnız ASCII.

**Adım 1 — Node.js (en az 22.12).** `node -v`; yoksa ya da eskiyse nodejs.org'dan **22 LTS** sürümünün
"macOS Installer (.pkg)" dosyasını indirip kur (Big Sur'u destekleyen son ana sürüm çizgisi 22; 24 ve sonrası
macOS 13 ister). Homebrew kullanma: Big Sur'da Node'u kaynaktan derler, saatler sürer. Sonra **yeni** bir
Terminal penceresinde `node -v`.

**Adım 2 — Dosyalar.** Depoyu indir, yalnız `whatsapp` klasörünü `~/wa-bot`'a al (yolda boşluk ve Türkçe harf
olmasın). `curl` ile indirilen dosya Mac'in "internetten indirildi" karantinasına girmez, betikler çift tıkla açılır:
```
cd ~ && curl -L -o wa.zip https://github.com/ahmetyuksel5/trt-planlama/archive/refs/heads/main.zip
unzip -q wa.zip "trt-planlama-main/whatsapp/*" && mkdir -p ~/wa-bot && cp -R trt-planlama-main/whatsapp/. ~/wa-bot/
rm -rf wa.zip trt-planlama-main && cd ~/wa-bot && chmod +x *.sh *.command && ls
```

**Adım 3 — ayar.json.** `cp ayar.ornek.json ayar.json`, sonra `open -e ayar.json` (TextEdit). Kullanıcı `eposta`
ve `sifre`'yi kendisi yazar ve kaydeder. TextEdit "akıllı tırnak" yapmasın diye yalnız tırnakların arasını
değiştirsin. Diğer alanlar `KURULUM.md` Adım 3'teki tabloda. Doğrula:
`node -e "JSON.parse(require('fs').readFileSync(process.env.HOME+'/wa-bot/ayar.json','utf8').replace(/^﻿/,''));console.log('ayar tamam')"`

**Adım 4 — Kütüphaneler.** `cd ~/wa-bot && npm install && node --check bot.js`. Sürümler `package.json`'da sabit
(`^` yok). `npm update` çalıştırma. Derlenen kütüphane yok (sharp, sqlite isteğe bağlı, kurulmuyor), Xcode gerekmez.

**Adım 5 — Uyku.** Bot çalışırken `caffeinate` Mac'i uyutmaz (betiklerin içinde), ekran kapanabilir. Yine de
Sistem Tercihleri › Enerji Tasarrufu'nda "Ekran kapalıyken bilgisayarın otomatik uyumasını engelle" açık,
"Mümkünse sabit diskleri uyut" kapalı olsun; dizüstüyse adaptöre takılı kalsın, kapağı kapatma (kapak kapanınca
Mac uyur). Güvenlik duvarı "node" için sorarsa **İzin Ver**.

**Adım 6 — Açılışta başlatma hizmeti.** `./acilis-kur.sh` (launchd hizmet dosyasını yazar, henüz başlatmaz).

**Adım 7 — İlk bağlantı (QR).** `open qr-baglan.command` (ya da Finder'da çift tık). Kullanıcıya:
1. Telefonda WhatsApp › Ayarlar › **Bağlı Cihazlar** › **Cihaz Bağla**.
2. Terminal penceresindeki ya da tarayıcıda açılan `qr.html`'deki en son QR'ı okut (20 saniyede bir yenilenir).
3. Pencereyi kapatma. "QR TAMAM"dan 2 dakika sonra bot kendiliğinden arka plana geçer ("Bot arka planda
   başlatıldı"); ondan sonra Terminal penceresi kapatılabilir.

**Adım 8 — Grupları seç ve test.** `KURULUM.md` Adım 7 ve 8 ile aynı: Plannersflow › Ayarlar › WhatsApp'ta
durum "Bağlı", izlenecek grupları işaretle, bir metin, bağlantı ve fotoğrafla dene. Log:
`grep -E 'HAZIR|Kaydedildi|DIKKAT|HATA|BEKLE' ~/wa-bot/bot-log.txt | tail -8`

**Adım 9 — Yeniden başlatma denemesi.** Mac yeniden başlatılsın; oturum açıldıktan 3 dakika sonra durum yine
"Bağlı" olmalı. Hizmet kullanıcı oturumunda çalışır: güncellemeden sonra biri oturum açana kadar bot çalışmaz.
Otomatik oturum açmayı (Sistem Tercihleri › Kullanıcılar ve Gruplar) kullanıcı isterse kendisi ayarlar; sen
yapma, şifre isteme.

## 3. Günlük kullanım

| İş | Nasıl |
|---|---|
| Bot çalışıyor mu? | Plannersflow › Ayarlar › WhatsApp: durum ve "son haber"; Terminal'de `launchctl print gui/$(id -u)/net.plannersflow.wabot \| grep state` |
| Yeniden başlat | `~/wa-bot/durdur.sh`, sonra `~/wa-bot/baslat-hizmet.sh` |
| "Yeniden eşleştirme gerekli" | `qr-baglan.command`'a çift tık, QR'ı okut, kendiliğinden bitene kadar bekle |
| Bot hiç olmasın | `durdur.sh` + `rm ~/Library/LaunchAgents/net.plannersflow.wabot.plist` + telefonda Bağlı Cihazlar'dan botu çıkar |
| Telefon | En az **14 günde bir** internete bağlanmalı, yoksa WhatsApp bağlı cihazları düşürür |

## 4. Arıza tablosu

Log'u yalnız süzgeçle oku:
`grep -E 'baslatiliyor|HAZIR|koptu|DIKKAT|HATA|BEKCI|BEKLE|UYARI' ~/wa-bot/bot-log.txt | tail -20`

Satırların anlamı ve yapılacak `KURULUM.md` 6. bölümdeki tabloyla aynı; Windows dosyalarının Mac karşılıkları:
`qr-baglan.bat` → `qr-baglan.command`, `durdur.ps1` → `durdur.sh`, `gizli.vbs` → `baslat-hizmet.sh`,
Başlangıç kısayolu → `~/Library/LaunchAgents/net.plannersflow.wabot.plist`. Mac'e özgü:

| Görülen | Anlamı | Yapılacak |
|---|---|---|
| Çift tıklayınca "açılamıyor, geliştirici doğrulanamadı" | Dosyalar tarayıcıyla indirilmiş (karantina) | `xattr -dr com.apple.quarantine ~/wa-bot` ya da Adım 2'deki `curl` ile yeniden |
| `node: command not found` (log'da) | Node başka yerde | `which node`; `/usr/local/bin` ya da `/opt/homebrew/bin` değilse betiklerdeki PATH satırına ekle |
| Durum gece "çalışmıyor" | Mac uyudu ya da kapak kapandı | Adım 5 |

## 5. Bakım

`KURULUM.md` 7. bölümle aynı (kütüphane yükseltmede `durdur.ps1` yerine `durdur.sh`, `gizli.vbs` yerine
`baslat-hizmet.sh`). **Bilgisayar değişirse** (Windows'tan Mac'e de): eski bilgisayarda botu durdur ve
başlatıcısını sil (Windows'ta `durdur.ps1` + Başlangıç kısayolu), telefondan eski cihazı çıkar, yenisine bu
belgeyle sıfırdan kur. `auth` klasörünü taşıma; aynı oturumla iki bot birbirini düşürür, yeni QR daha güvenli.

## 6. Bitince kısa rapor

- `node -v`; QR okutuldu mu; Ayarlar › WhatsApp'ta durum ve grup sayısı
- Test mesajları sayfaya düştü mü
- Yeniden başlatmadan sonra bot kendiliğinden kalktı mı
- Seçilen `bekciSaat` ve nedeni; otomatik oturum açma durumu
