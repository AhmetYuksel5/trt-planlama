# Gerçek kip: kurulum ve işleyiş

Program her açılışta **demo** olarak başlar: örnek veri, kişi seçerek giriş, kayıt tarayıcıda. **Gerçek kip** gerçek bilgilerle ve herkes için ortak kayıtla çalışır:
- hesaplar davetle açılır;
- kişi e-postasındaki bağlantıyla hesabını etkinleştirir ve şifresini belirler;
- kayıt Firebase'de (Firestore) durur.

## Giriş

plannersflow.net çıplak açılınca **tanıtım sayfası** gelir (`#/tanitim` her zaman açar). Üstte iki düğme:
- **Demo**: demo kişi seçimine;
- **Giriş**: kurum girişine (`#/gercek-giris`). Bu tarayıcıda oturumu açık kişi şifre girmeden içeri alınır.

Demonun içinden kurum girişi kullanıcı menüsündeki **Kurum girişi**. Logoya üç tıkla açılan gizli giriş kalktı. Gerçek kipte kalmış kişi adresi açınca tanıtımı görmeden sisteme girer.

Kurum girişinde:
- e-posta ve şifre ile giriş;
- **Şifremi unuttum**: sıfırlama e-postası;
- **Etkinleştirme bağlantısı iste**: ilk yönetici (kurucu) ya da bağlantısının süresi geçen davetli için.

Gerçek kipteyken prototip etiketi ve demo kişi seçimi yoktur. Üst çubuktaki **Demo** (telefonda menüde **Demoyu dene**) oturumu kapatmadan demoya geçer; tanıtımdaki **Giriş** geri getirir. Kullanıcı menüsündeki **Çıkış yap** oturumu kapatır ve tanıtım sayfasına döner.

## Hesaplar: davet ve etkinleştirme

1. **Davet:** hesap yöneticisi *Diğer › Kullanıcılar* sayfasında e-posta, ad, birim, görev ve rolü yazıp davet eder. Firebase kişiye etkinleştirme bağlantısını kendi postasıyla gönderir.
2. **Etkinleştirme:** kişi bağlantıya basar, e-postasını onaylar ve şifresini belirler (en az 8 karakter). Kişi kaydı davetten kurulur; davet "Etkinleşti" olur.
3. **Sonraki girişler** e-posta ve şifreyle yapılır.
4. **Hesap yöneticisi** davetleri yeniden gönderebilir ya da iptal edebilir; hesap kapatabilir, açabilir ve başka kişiyi hesap yöneticisi yapabilir. **Düzenle** ile etkin bir kişinin adını, birimini, görevini ve rolünü değiştirebilir (kendisininki dahil).
   - Kişi kendi hesabını kapatamaz, yöneticiliğini bırakamaz.
5. **Davetsiz e-posta:** bağlantı istese de giremez ("Bu e-posta için davet yok").
6. **Kapalı hesap:** kayda erişemez, açık oturumu da hemen kapanır.

### Kayıt bağlantısı (kişi bilgilerini kendisi girer)

Davetin yanında ikinci yol:

1. Hesap yöneticisi *Kullanıcılar › Kayıt bağlantısı › Yeni bağlantı* der; bağlantı (`…/#/kayit/<kod>`) panoya kopyalanır, istediği yerden paylaşır. Bağlantı 7 gün geçerlidir; **Kapat** ile hemen kapanır.
2. Bağlantıyı açan kişi e-postasını, adını (Türkçe, Arapça, İngilizce), birimini ve görevini girer; e-postasına etkinleştirme bağlantısı gelir. Bilgileri bu bağlantının dönüş adresinde taşınır, başka cihazda açsa da kaybolmaz.
3. Bağlantıyla dönüp şifresini belirler. Hesabı **personel** rolünde ve hesap yöneticisi olmadan açılır.
4. Yöneticinin listesinde "Kendi kaydı · kontrol bekliyor" işaretiyle görünür; yönetici **Düzenle** ile adını ve pozisyonunu düzeltip kaydedince işaret kalkar. Uygun değilse **Hesabı kapat**.

Kurallar bağlantının açık ve süresinin geçmemiş olmasını, e-postanın bağlantıyla doğrulanmasını ve hesabın yönetici olmamasını denetler (`firestore.rules → kayitGecerli`). Bağlantı Firestore'da `kayitBaglantilari` koleksiyonunda; kodu bilen yalnız o belgeyi okuyabilir.

### Giriş kodu (e-postasız hesap)

Kurum postası ulaşmıyorsa ya da kişi özel adres vermek istemiyorsa:

1. Hesap yöneticisi (davet yetkisi olan) *Kullanıcılar › Kişi ekle › Giriş kodu* der: kullanıcı adı (Latin addan önerilir; küçük harf, rakam, nokta, tire), ad, birim, görev. Hesapsız kişide satırdaki **Hesaba bağla › Giriş kodu** da aynısı.
2. Pencerede kod (XXXX-XXXX), kullanıcı adı ve son geçerlilik (48 saat) çıkar. **Mesajı kopyala** ya da **WhatsApp** ile kişiye gönderilir ya da yüz yüze okunur. Mesajdaki bağlantı (`…/#/kod/<kod>`) kodu girilmiş açar.
3. Kişi kodla girer (girişte "Giriş kodum var"), kendi şifresini belirler. Kod tek kullanımlıktır; sonraki girişler kullanıcı adı ve şifreyle.
4. Kod ulaşmadıysa ya da süresi geçtiyse Davetler listesinde **Yeni kod**. Şifresini unutana e-posta gitmez: Hesaplar satırındaki **Yeni kod** yeni kullanıcı adıyla (ör. ali.kaya2) yeni kod verir; kişi onunla girince kaydı, yetkileri ve geçmişi yeni hesaba geçer.

Firebase arkada kullanıcı adını posta almayan `<kullanıcı adı>@giris.plannersflow.net` adresine çevirir; kişi bunu görmez. Kurum adresi varsa **Düzenle**'deki e-posta alanına yazılır, çağrı ve bildirim postası oraya gider. Kod Firestore'da `girisKodlari` koleksiyonunda; kodu bilen yalnız o belgeyi okur, liste okunamaz.

### Hesapsız kişi (pilot)

Sistemi henüz kullanmayan personel yalnız adıyla kayıtta durur:

1. *Kullanıcılar › Kişi ekle › Hesapsız kişi*: ad (üç dilde), birim, görev; e-posta ve telefon isteğe bağlı.
2. Kişi her seçimde (muhabir, ekip, plan satırı) görünür, giriş yapamaz. Listede "Hesap yok". İşini Planlama onun adına görür: öneriyi onun adına girer, e-posta adresi varsa öneri çağrısı ona da gider.
3. Sisteme geçeceği zaman satırdaki **Hesaba bağla** e-posta adresine davet gönderir. Kişi etkinleşince eski kaydı (ve ona verilmiş işler, önerileri, hareketler) yeni hesabına geçer; ayrı bir kayıt kalmaz.

### Muhabir listesini içe aktarma

*Kullanıcılar › Kişi ekle › Excel'den muhabir aktar*: kurumun muhabir listesi (.xlsx) seçilir, önizlemede kaç muhabirin yeni, kaçının zaten kayıtlı olduğu ve tanınmayan konumlar görünür; **N muhabiri ekle** ile hepsi tek seferde hesapsız muhabir olarak eklenir.

- Okunan sütunlar: ad soyad, Arapça ad, ülke/şehir, kısaltma, telefon, kişisel ve kurumsal e-posta, uydu/yapım şirketi, retainer. Pasaport, cinsiyet, doğum tarihi ve yeri **okunmaz**.
- Dosya tarayıcıda okunur; depoya ya da sitenin koduna girmez.
- Davet adresi kurumsal e-posta, yoksa kişisel e-posta. Muhabirler zamanla **Hesaba bağla** ile davet edilip etkinleşir.
- Liste ikinci kez yüklenirse kayıtlı olanlar atlanır.

### Seçmeli yetkiler

Tam yönetici (hesap yöneticisi) satırdaki **Yetkiler** penceresinden başkasına şunları ayrı ayrı verebilir:

- davet gönderme,
- kayıt bağlantısı açma,
- kişi bilgilerini düzenleme,
- hesap kapatma ve açma,
- hesapsız kişi ekleme.

Aynı pencerede "Tam yönetici" seçilirse kişi hepsine ve yetki vermeye sahip olur. Yetkisi olan kişi Kullanıcılar sayfasında yalnız kendisine verilen kısmı görür. Sınırlar kurallarda da var: davet yetkisiyle yönetici davet edilemez, tam yöneticinin hesabı yalnız tam yöneticice kapatılır, yetki yalnız tam yöneticiden verilir.

### Kurucu (ilk yönetici)

Boş sistemde ilk kişi kurucudur. Adresi iki yerde yazılıdır:
- `src/firebase-ayar.ts` → `kurucu`;
- `firestore.rules` → `kurucuEposta()`.

Kurucu girişte **Etkinleştirme bağlantısı iste** ile bağlantı alır, şifresini belirler ve *Planlama* biriminde (planlamacı, yönetici rolü) hesap yöneticisi olarak açılır; pozisyonu Kullanıcılar sayfasındaki **Düzenle** ile değişir. Sonra öbür kişileri davet eder.

## Firebase konsolunda yapılacaklar

1. [console.firebase.google.com](https://console.firebase.google.com) üzerinden bir proje açın; bir **web uygulaması** ekleyin.
2. **Authentication › Sign-in method** bölümünde **Email/Password**'ü açın. **Email link (passwordless sign-in)** artık yeni davet ve kayıt için kullanılmıyor (ücretsiz planda günde yalnız 5 e-posta); açık kalması yalnız daha önce gönderilmiş bağlantıların çalışması için.
   - Davet: davetliye rastgele şifreli hesap açılır ve "şifreni belirle" (şifre sıfırlama) e-postası gider (ücretsiz planda günde 150). Kişi şifresini Firebase'in sayfasında belirler, `?giris=sifre` ile giriş ekranına döner, şifresiyle girer; kaydı davetten kurulur.
   - Kayıt bağlantısı: kişi formda şifresini de belirler; bilgileri önce `kayitBasvurulari/<e-posta>` belgesine yazılır, hesabı açılır, doğrulama e-postası gider (günde 1000). Doğrulamadan girerse kayıt kurulmaz, "doğrula" ekranı ve yeniden gönderme çıkar. Hesap önceden varsa (davetten ya da önceki denemeden): şifre aynı ve e-posta doğrulanmışsa form kaydı kurup kişiyi doğrudan içeri alır; değilse şifre belirleme e-postasını kendisi gönderir, kişi yeni şifresiyle girince kaydı başvurudan kurulur (sıfırlama bağlantısı e-postayı da doğrulanmış sayar).
   - Davet ve "Şifremi unuttum" e-postası Firebase'in "Password reset" şablonuyla, İngilizce (`languageCode: "en"`) gidiyor. Şablon API'yle değiştirilemiyor (Firebase `EMAIL_TEMPLATE_UPDATE_NOT_ALLOWED` döndürüyor); konsoldan elle: Authentication › *Templates* › *Password reset* › kalem. Kullanılan metin:
     - Sender name: `Plannersflow`
     - Subject: `Set your Plannersflow password`
     - Message:

       ```
       <p>Hello,</p>
       <p>Use the link below to set the password for your Plannersflow account (%EMAIL%).</p>
       <p>If you were invited to Plannersflow, this activates your account. If you asked to reset your password, this sets a new one.</p>
       <p><a href='%LINK%'>Set your password</a></p>
       <p>After setting your password, sign in with your email address and your new password.</p>
       <p>If you did not expect this email, you can ignore it.</p>
       <p>Plannersflow</p>
       ```
     - Şablon dili (*Template language*) English.
3. **Authentication › Settings › Authorized domains** listesine `ahmetyuksel5.github.io` adresini ekleyin. Depo adı değişirse aynı alan adı kalır.
4. **Authentication › Templates** bölümünde e-posta şablonlarının dilini Türkçe yapın; isterseniz gönderen adını da değiştirin.
5. **Firestore Database** oluşturun (production mode).
6. Kuralları yayımlayın (kurucunun adresi `firestore.rules`'ta yazılı). İki yol var:
   - **Firestore › Rules** sekmesine dosyanın içeriğini yapıştırıp yayımlamak;
   - `firebase deploy --only firestore:rules` komutunu çalıştırmak.
7. Web uygulamasının `apiKey`, `authDomain`, `projectId` ve `appId` değerleri ve kurucunun e-postası `src/firebase-ayar.ts`'te. Şu anki proje: `planners-flow-2026`, kurucu `adminplannersflow@gmail.com`.

Bu değerler gizli değildir: tarayıcıya giden web uygulaması kimliğidir. Erişimi değerler değil, kurallar sınırlar.

## Kayıt düzeni

- `Durum`'un her dizi alanı (planlar, paketler, öneriler, kişiler, hareketler…) bir Firestore koleksiyonudur; her öğe bir belgedir. Kişiye bağlı ayarlar (ana sayfa düzeni, kısayollar, workspace'ler…) kişi başına birer belgedir.
- Program değişikliği kayıt kayıt yazar (`src/depo/fark.ts`). İki kişinin farklı kayıtlardaki işi birbirini ezmez; aynı kayıtta son yazan kazanır.
- Ekranlar yenilemeden güncellenir; bağlantı koparsa iş tarayıcı önbelleğinde bekler, bağlantı gelince yazılır.
- **Okuma maliyeti (fark okuma):** Firebase ücretsiz planda günde 50.000 belge okuması veriyor ve tarayıcı 30 dakikadan uzun kapalı kaldıysa açılışta bütün kayıt yeniden okunmuş sayılıyor; bu, her açılışta kaydın tamamı demekti. Şimdi kişiler dışındaki her belgede sunucu zamanı (`z`) var. Bir tarayıcıda bir kez tam okunan koleksiyon (`trt-planlama-tam-okunan:<proje>`) sonraki açılışta Firestore'un tarayıcı önbelleğinden kurulur, sunucudan yalnız `z`'si önbellekteki en son zamandan (5 dakika payla) yeni olanlar istenir. Silinen belge kalkmaz, `silindi` işaretiyle yazılır ki fark sorgusu silindiğini görsün. Önbellek sınırsız: Firestore eskiyi kendiliğinden atmasın. Önbellek boşsa (temizlenmiş tarayıcı, yeni cihaz) tam okunur. Kişiler tam okunur: kuralı yazılacak alanları sayıyor, koleksiyon da küçük.
- Gerçek kayıt boş başlar, örnek veri yüklenmez. Ayarlar'daki "Örnek veriye dön" gerçek kipte yoktur.

## Muhabirin erişimi

- Muhabirin tarayıcısına yalnız kendi işi iner: kendi önerileri ve yazışmaları, paketleri, takipleri, görevlendirmeleri, takvimdeki faaliyetleri, alıcısı olduğu çağrılar ve onu ilgilendiren hareketler. Planlar, başlık havuzu, başka muhabirlerin işi ve kişi kayıtları inmez; personelin adı ve iletişimi iner.
- Bunu Firestore kuralları sağlıyor, ekrandaki süzme değil: muhabir başka bir kaydı doğrudan istese de sunucu vermez. Her belgede "erişim listesi" (`m`) var; kural muhabire yalnız listesinde adı geçeni verir.
- Muhabir kendi birimini değiştiremez (birim değişikliği kişi düzenleme yetkisiyle). Kayıt bağlantısıyla gelen kişi, yönetici "Düzenle"de onaylayana kadar aynı kısıtla açılır; kendini Planlama diye kaydetse de onaya kadar hiçbir kaydı görmez.
- **Yayından sonra bir kez:** tam yönetici siteye bir kez girmeli. Açılışı eski belgelere erişim listesini ve kişilere kısıt işaretini yazar; o zamana kadar muhabir kendi eski kayıtlarını ve personelin adlarını göremez.

## Bilinen sınırlar

- **Yetkiler:** muhabir (ve kayıt bağlantısıyla gelip onay bekleyen) kural düzeyinde kısıtlı: yalnız kendi işini okur ve yazar (aşağıda "Muhabirin erişimi"). Personel arasındaki birim ve görev yetkisi (kim neyi düzenler) bugün programda (`src/yetki.ts`) soruluyor; teknik bilgisi olan etkin bir personel bunu atlatabilir. Personel içi ince yetkinin kurallara taşınması sonraki adımdır.
- **Paket kodu sayacı:** paket kodundaki sıra numarası tek sayaçtan geliyor. İki kişi aynı anda paket açarsa aynı numarayı alabilir; sunucu tarafında sayaç sonraki adımdır.
- **Fotoğraflar:** profil fotoğrafları kayıtta küçük resim olarak duruyor; dosya deposuna taşınması sonraki adımdır.
- **KVKK:** gerçek kişi verisi Google bulutunda (Firebase) duracak. Kullanıma açmadan önce kurumun bilgi güvenliği ve hukuk birimiyle konuşulmalı. Kurumun kendi sunucusuna geçişte yalnız `src/depo/firebase.ts` değişir.

## Deneme (geliştirici)

Firebase emülatörüyle denenebilir:

```
firebase emulators:start --only auth,firestore --project demo-trt
```

Tarayıcıda `localStorage["trt-planlama-firebase"]` alanına deneme yapılandırması yazılır:
- `apiKey`, `projectId`, `kurucu`;
- `emulator: { auth: "http://127.0.0.1:9099", firestoreHost: "127.0.0.1", firestorePort: 8080 }`.

Etkinleştirme bağlantıları emülatörün `oobCodes` uç noktasında görünür.

Kuralların testi (`testler/kurallar.mjs`): güvenlik incelemesindeki saldırılar
(kişinin kendi kaydına yöneticilik, rol ya da birim yazması; muhabirin
önerisini "plana eklendi", paketini "tamamlandı" yapması; başkası adına
hareket; etkin muhabiri gösteren davet) reddediliyor, olağan yazışlar
geçiyor. Depoya bağımlılık eklememek için geçici klasörde:

```
mkdir -p /tmp/kt && cd /tmp/kt && npm i firebase-tools@13 @firebase/rules-unit-testing@3 firebase@10
cp <depo>/testler/kurallar.mjs <depo>/firestore.rules . && sed -i 's|new URL("../firestore.rules", import.meta.url)|"firestore.rules"|' kurallar.mjs
echo '{"firestore":{"rules":"firestore.rules"}}' > firebase.json
npx firebase emulators:exec --only firestore --project demo-trt "node kurallar.mjs"
```

Muhabirin yazışları (`testler/muhabir-yazisi.mjs`): programın kendi eylemleri muhabirin gördüğü kayıtla
çalıştırılır, çıkan yazışlar kurala muhabirin kimliğiyle gönderilir; reddedilen işlem kırmızıdır. Muhabirin
yapabildiği yeni bir işlem ya da kuralın kısıtlı kişi bölümü değişince koşulur. Kökten, emülatör açıkken
(`ONCEKI=1` hesaba bağlanmış muhabirle, gerçekteki gibi):

```
cd /tmp/kt && npx firebase emulators:start --only firestore --project demo-trt &
KT=/tmp/kt node testler/muhabir-yazisi.mjs && ONCEKI=1 KT=/tmp/kt node testler/muhabir-yazisi.mjs
```

Giriş kodunun uçtan uca testi (`testler/giris-kodu.mjs`): yönetici kod verir,
kişi kodla girip şifresini belirler, kullanıcı adıyla yeniden girer, kullanılmış
kod reddedilir, yeni kodla kayıt yeni hesaba taşınır; e-postayla açılmış hesap giriş
koduna çevrilir, kodla girince kaydı taşınır, eski adres kurum adresi olarak kalır. Önizleme açıkken
(`npx vite preview --port 4173`), aynı klasörde auth emülatörüyle:

```
cp <depo>/testler/giris-kodu.mjs .
echo '{"firestore":{"rules":"firestore.rules"},"emulators":{"auth":{"host":"127.0.0.1","port":9099},"firestore":{"host":"127.0.0.1","port":8080},"ui":{"enabled":false}}}' > firebase.json
npx firebase emulators:exec --only auth,firestore --project demo-trt "node giris-kodu.mjs"
```

## Yayın: Firebase Hosting

Uygulama `https://plannersflow.net` adresinde (projenin kendi sitesi `planners-flow-2026.web.app`; alan adı Cloudflare'de kayıtlı, DNS kayıtları gri bulut "DNS only"). `main`'e her gönderimde GitHub Actions (`.github/workflows/firebase-yayin.yml`) derlenmiş `docs/` klasörünü bu siteye yayınlar ve Firestore kurallarını depodaki `firestore.rules` ile eşitler; kuralları konsola elle yapıştırmak gerekmez.

Bir kez yapılacaklar:

1. **Anahtar:** Firebase konsolu › Proje ayarları (dişli) › *Hizmet hesapları* › **Yeni özel anahtar oluştur**. İnen JSON dosyasının içeriğinin tamamı GitHub'da depo › *Settings* › *Secrets and variables* › *Actions* › **New repository secret** ile `FIREBASE_SERVICE_ACCOUNT` adıyla eklenir. Dosya kimseyle paylaşılmaz, sohbete yapıştırılmaz; eklendikten sonra bilgisayardan silinir.
2. **İzinli adres:** Firebase konsolu › Authentication › *Settings* › *Authorized domains* › `plannersflow.net` (ve gerekirse `www.plannersflow.net`) eklenir; `planners-flow-2026.web.app` zaten izinli. Yoksa e-posta bağlantısıyla giriş bu adreste çalışmaz.
3. **Kural yetkisi:** Google Cloud › IAM (`console.cloud.google.com/iam-admin/iam?project=planners-flow-2026`) › `firebase-adminsdk-…` hizmet hesabı › kalem › **Add another role** › **Firebase Rules Admin** › Save. Yoksa yayının "Firestore kuralları" adımı 403 ("The caller does not have permission") verir; site yine yayınlanır.
4. **İlk yayın:** GitHub › *Actions* › *Firebase yayın* › **Run workflow**.
5. **Alan adı:** ilk yayından sonra Firebase konsolu › Hosting › **Add custom domain** › `plannersflow.net`. Firebase'in verdiği A ve TXT kayıtları Cloudflare › plannersflow.net › DNS › Records'a girilir; *Proxy status* gri bulut (**DNS only**) olmalı, turuncu bulutta Firebase sertifika veremez. Cloudflare'in eski A/AAAA kayıtları silinir. `www.plannersflow.net` ayrı alan adı olarak eklenir, "Redirect" ile ana adrese yönlenir; Cloudflare'de `www` → `planners-flow-2026.web.app` CNAME kaydı, yine DNS only.

Anahtar eklenmeden iş uyarıyla atlanır. GitHub Pages yeni adres denendikten sonra kapatılabilir (depo › *Settings* › *Pages*).

