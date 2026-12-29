# Plannersflow WhatsApp botu — Windows kurulumu

> Mac için: `KURULUM-MAC.md`.

Bu belge, ofiste sürekli açık kalacak Windows bilgisayara WhatsApp botunu kurmak içindir. O bilgisayarda komut
çalıştırabilen bir Claude'a ya da kurumun BT'sine olduğu gibi verilebilir. Bot, başka bir kurumda aylardır çalışan
bir kayıt botunun uyarlamasıdır; kodun her satırı yaşanmış bir arızanın düzeltmesi. **Kodu "iyileştirmeye" çalışma.**
Kodun tek kaynağı depodaki `whatsapp/` klasörü; değişiklik orada yapılır, bilgisayara oradan kopyalanır.

## 1. Bot ne yapar, ne yapmaz

**Yapar:**
- İş telefonundaki WhatsApp'a **bağlı cihaz** olarak eklenir (WhatsApp Web gibi). Telefon yanında olmak zorunda değil.
- Tam yöneticinin Plannersflow › Ayarlar › WhatsApp'ta seçtiği **grupların** mesajlarını ve sistemde kayıtlı
  kişilerin **özel** mesajlarını Plannersflow'a yazar: gönderen, grup, zaman, tür, metin. Uygulamada WhatsApp
  sayfasında görünür.
- Seçilmemiş grup ve kayıtsız kişinin özel mesajı **hiç yazılmaz** (kişisel yazışmalar sisteme girmez).
- 10 dakikada bir durumunu (nabız) ve gördüğü grupların listesini yazar. Kopunca toparlanır, kopukken gelenleri
  sonradan alır, telefondan eski mesajları isteyerek kaçanları telafi eder.
- Ayardaki süreden (varsayılan 30 gün) eski mesajları siler.

**Yapmaz:**
- **Mesaj göndermez, cevap vermez, okundu bilgisi göndermez, çevrimiçi görünmez.** Resmî olmayan istemciden mesaj
  göndermek hesabın kapatılma riskini artırır. Gönderme özelliği EKLEME.
- Foto ve belge **indirmez**; yalnız türünü ve açıklamasını yazar. Video yalnız izlenen gruptan ve Ayarlar'da Drive
  adresi girilmişse iner, kurumun Drive'ına yüklenince bilgisayardan silinir (`belgeler/whatsapp-video.md`).
- Durum paylaşımlarını, yayın listelerini, kanalları, çıkartma ve tepkileri işlemez.

## 2. Başlamadan önce

1. **Bot hesabı:** Plannersflow'da tam yönetici Ayarlar › WhatsApp › "Bot hesabı oluştur"a basar. Ekranda bir
   e-posta ve şifre bir kez görünür. Bunları bu bilgisayarda `ayar.json`'a **kullanıcı kendisi** yazar.
   Şifre sohbete, e-postaya, ekran görüntüsüne girmez. Yeniden oluşturulursa eski hesap artık yazamaz.
2. **Telefon:** QR okutulurken iş telefonu elde olmalı. Bağlı cihaz sayısı 4'ü buluyorsa biri çıkarılır.
3. **Bilgisayar:** sürekli açık kalacak mı, Windows güncellemeden sonra oturum kendiliğinden açılıyor mu?

## 3. Güvenlik kuralları (zorunlu)

- `C:\wa-bot\auth` ve `auth.eski-*` klasörleri **WhatsApp oturum anahtarlarıdır**. Okuma, listeleme, kopyalama,
  taşıma, Drive'a ya da GitHub'a koyma. Bu klasörü ele geçiren o hesabın bütün yazışmalarını okur.
- `ayar.json` bot hesabının şifresini taşır: içini sohbete yazma, paylaşma, depoya koyma (`.gitignore`'da).
- QR'ın ekran görüntüsünü hiçbir yere gönderme; QR'ı yalnız kullanıcı kendi telefonuyla okutur.
- `bot-log.txt`'yi bütünüyle sohbete yapıştırma. Yalnız aşağıdaki süzgeçle oku; numaralar zaten son 4 hane.

## 4. Kurulum adımları

> Komutlar PowerShell. `.bat`, `.vbs`, `.ps1` dosyaları bilerek yalnız ASCII; Türkçe harf ekleme.

**Adım 1 — Node.js (en az 22.12).** `node -v`; yoksa ya da eskiyse:
`winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements`, sonra **yeni**
bir PowerShell'de `node -v`. (baileys 7.x ES modülü; `require()` için Node 22.12 gerekir.)

**Adım 2 — Dosyalar.** `C:\wa-bot` klasörünü aç (yolda boşluk ve Türkçe harf olmasın). Depodaki `whatsapp/`
klasörünün içindekileri buraya kopyala: `package.json`, `bot.js`, `cikis.js`, `ayar.ornek.json`, `baslat.bat`,
`gizli.vbs`, `durdur.ps1`, `qr-baglan.bat`. (GitHub'dan zip olarak indirip yalnız bu klasörü almak yeter.)

**Adım 3 — ayar.json.** `ayar.ornek.json`'u `ayar.json` adıyla kopyala. Kullanıcı Not Defteri'yle açıp `eposta` ve
`sifre`'yi 2. bölümdeki değerlerle doldurur. Diğer alanlar:

| Alan | Anlamı |
|---|---|
| `cihazAdi` | Telefonda Bağlı Cihazlar'da görünen ad |
| `telefon` | Boş = QR. Doluysa (ülke koduyla yalnız rakam) QR yerine 8 haneli eşleştirme kodu |
| `telafi` | Telefondan eski mesaj isteyerek kaçanı alma; geriye yalnız son 1 gün (kullanıcı kararı, sabit) |
| `mesaiGunleri`, `mesaiBas`, `mesaiBit` | Canlı mesaj bekçisinin çalıştığı zaman (0 = Pazar; haber merkezi her gün) |
| `bekciSaat` | Mesai içinde bu kadar saat canlı mesaj gelmezse bot kendini temiz yeniden başlatır. Gruplar her 1-2 saatte yazıyorsa 2, seyrekse 4, günde birkaç mesajsa 0 (kapalı) |

Doğrula: `node -e "JSON.parse(require('fs').readFileSync('C:/wa-bot/ayar.json','utf8').replace(/^\uFEFF/,''));console.log('ayar tamam')"`

**Adım 4 — Kütüphaneler.** `cd C:\wa-bot ; npm install ; node --check bot.js`. Sürümler `package.json`'da sabit
(`^` yok). `npm update` çalıştırma.

**Adım 5 — Uyku.** Yönetici PowerShell: `powercfg /change standby-timeout-ac 0`,
`powercfg /change hibernate-timeout-ac 0`, `powercfg /change monitor-timeout-ac 15`. Dizüstüyse "Kapağı
kapattığımda: Hiçbir şey yapma". Güvenlik duvarı node.exe için sorarsa **İzin ver**.

**Adım 6 — İlk bağlantı (QR).** `Start-Process -FilePath "C:\wa-bot\qr-baglan.bat"`. Kullanıcıya:
1. Telefonda WhatsApp › Ayarlar › **Bağlı Cihazlar** › **Cihaz Bağla**.
2. Siyah penceredeki ya da tarayıcıda açılan `qr.html`'deki en son QR'ı okut (20 saniyede bir yenilenir).
3. Pencereye tıklama, X ile kapatma. "QR TAMAM"dan 2 dakika sonra kendiliğinden kapanır, bot arka planda sürer.

**Adım 7 — Grupları seç.** Bağlandıktan birkaç dakika sonra bot grup listesini bildirir. Tam yönetici
Plannersflow › Ayarlar › WhatsApp'ta durumun "Bağlı" olduğunu görür, izlenecek grupları işaretler, gerekirse
kapsamı "Yalnız kayıtlı kişiler" yapar. İşaretlenmeyen grup kaydedilmez.

**Adım 8 — Test.** İzlenen bir gruba ya da kayıtlı bir kişiden iş telefonuna bir metin, bir bağlantı ve bir
fotoğraf gönderilsin. Birkaç saniye içinde Plannersflow › WhatsApp sayfasında görünmeli (fotoğraf "Fotoğraf"
türüyle). Log: `Select-String -Path C:\wa-bot\bot-log.txt -Pattern 'HAZIR|Kaydedildi|DIKKAT|HATA|BEKLE' | Select-Object -Last 8 | ForEach-Object { $_.Line }`

**Adım 9 — Açılışta kendiliğinden başlasın.**
```
$s = (New-Object -ComObject WScript.Shell).CreateShortcut("$env:APPDATA\Microsoft\Windows\Start Menu\Programs\Startup\Plannersflow WhatsApp.lnk")
$s.TargetPath = "C:\wa-bot\gizli.vbs"; $s.WorkingDirectory = "C:\wa-bot"; $s.Save()
```
**pm2, NSSM ya da Görev Zamanlayıcı ekleme.** Tek başlatıcı bu kısayol; iki başlatıcı iki bot demek, aynı oturumla
iki bot birbirini düşürür. Oturum şifre bekliyorsa güncellemeden sonra biri oturum açana kadar bot çalışmaz
(otomatik oturum açmayı kullanıcı isterse kendisi ayarlar; sen yapma, şifre isteme).

**Adım 10 — Yeniden başlatma denemesi.** Bilgisayar yeniden başlatılsın; oturum açıldıktan 3 dakika sonra
Ayarlar › WhatsApp'ta durum "Bağlı" olmalı, bir test mesajı daha sayfaya düşmeli.

## 5. Günlük kullanım

| İş | Nasıl |
|---|---|
| Bot çalışıyor mu? | Plannersflow › Ayarlar › WhatsApp: durum ve "son haber"; sorun varsa WhatsApp sayfasında uyarı |
| Yeniden başlat | `C:\wa-bot\durdur.ps1` (sağ tık › PowerShell ile çalıştır), sonra `gizli.vbs`'e çift tık |
| "Yeniden eşleştirme gerekli" | `qr-baglan.bat`'a çift tık, QR'ı okut, pencere kendi kapanana kadar bekle |
| Bot hiç olmasın | `durdur.ps1` + Başlangıç kısayolunu sil + telefonda Bağlı Cihazlar'dan botu çıkar |
| Telefon | En az **14 günde bir** internete bağlanmalı, yoksa WhatsApp bağlı cihazları düşürür |

## 6. Arıza tablosu

Log'u yalnız süzgeçle oku:
`Select-String -Path C:\wa-bot\bot-log.txt -Pattern 'baslatiliyor|HAZIR|koptu|DIKKAT|HATA|BEKCI|BEKLE|UYARI' | Select-Object -Last 20 | ForEach-Object { $_.Line }`

| Görülen | Anlamı | Yapılacak |
|---|---|---|
| `Node.js … eski` | Node 22.12'den eski | Adım 1 |
| `ayar.json okunamadi` / `eposta/sifre bos` | JSON bozuk ya da bot hesabı yazılmamış | Adım 3 |
| `[BEKLE] Firestore'a girilemedi … auth/invalid-credential` | E-posta ya da şifre yanlış, ya da hesap yeniden oluşturulmuş | Ayarlar'da yeni hesap, `ayar.json`'a yaz |
| `[HATA] Grup ayari okunamadi … permission-denied` / `Mesaj yazilamadi … permission-denied` | Bu hesap artık bot değil (yeniden oluşturulmuş) | Ayarlar'daki son hesabı `ayar.json`'a yaz |
| `[BEKLE] Baska bir bot zaten calisiyor` | İkinci kopya bekliyor (doğru davranış) | İki başlatıcı var mı (Adım 9) |
| `[DIKKAT] Oturum yok: qr-baglan.bat…` | Hiç eşleşmemiş ya da oturum silinmiş | `qr-baglan.bat` |
| `[DIKKAT] Oturum kapatilmis` | Telefondan çıkış ya da 14 gün çevrimdışı | `qr-baglan.bat` |
| `Baglanti koptu (…)` tek tük | İnternet dalgalanması | Hiçbir şey |
| `Baglanti koptu (405)` çok sık ya da canlı mesaj ~8 saatte bir kesiliyor | WhatsApp protokolü değişti, kütüphane eski | 7. bölüm: kütüphane yükseltme |
| `[BEKCI] … canli mesaj yok` | Bağlı ama canlı mesaj gelmiyor, bot kendini yeniledi | Ara sıra normal; sıksa `bekciSaat` |
| `[UYARI] Numara cozulemedi, LID…` | WhatsApp numarayı gizli kimlikle verdi | Mesaj yine yazılır; kişi eşleşmez |
| `[UYARI] Grup mesaji suzgecte kaldi …` | Grup Ayarlar'da izlenmiyor ya da kapsamı "yalnız kayıtlı" ve gönderen Kişiler'de yok | Ayarlar › WhatsApp'ta grubu işaretle ya da kapsamı "herkes" yap |
| `[UYARI] Grup mesaji cozulemedi (anahtar yok)` sık; özel mesaj geliyor, grup gelmiyor | Grubun şifre anahtarı bota ulaşmıyor; kütüphane eski ya da eşleşme bozulmuş | 7. bölüm: kütüphane yükseltme; sürmezse `qr-baglan.bat` ile yeniden eşleştir |
| Mesaj sayfada yok ama log'da da yok | Grup izlenmiyor ya da kişi kayıtlı değil | Ayarlar › WhatsApp'ta grup; Kişiler'de telefon |
| QR penceresi donmuş | Pencereye tıklanmış | Pencerede Esc |

## 7. Bakım

**Kütüphane yükseltme** (yalnız 405 ya da canlı mesaj belirtisinde): `npm view baileys versions --json`; `-rc`,
`-beta` olmayan, en az bir hafta önce çıkmış sürümü depodaki `whatsapp/package.json`'a yaz, bilgisayara kopyala,
`durdur.ps1`, `npm install`, `node --check bot.js`, `wscript gizli.vbs`; 3 dakika sonra durum "Bağlı" ve bir test
mesajı. Bozulursa eski sürüme dön.

**Eski oturum klasörleri** (`auth.eski-*`): yeni bağlantı bir hafta sorunsuz çalıştıktan sonra sil.

**Bilgisayar değişirse:** yenisine bu belgeyle sıfırdan kur; eskide `durdur.ps1` ve Başlangıç kısayolunu sil,
telefondan eski cihazı çıkar. `auth` klasörünü taşıma; yeni QR daha güvenli.

## 8. Bitince kısa rapor

- `node -v`; QR okutuldu mu; Ayarlar › WhatsApp'ta durum ve grup sayısı
- Test mesajları sayfaya düştü mü
- Yeniden başlatmadan sonra bot kendiliğinden kalktı mı
- Seçilen `bekciSaat` ve nedeni; otomatik oturum açma durumu
