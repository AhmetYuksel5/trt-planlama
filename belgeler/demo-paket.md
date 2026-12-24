# Kuruma verilen demo paketi

Kullanıcı: demo önce kurumun kendi sistemine yüklenip denenecek.

- Üretmek: `node demo-paket.mjs <klasör>`. Çıktı: `site/` (sunucuya kopyalanacak hazır dosyalar) ve `KURULUM.txt`.
- Derleme `vite --mode yalniz-demo`: `__YALNIZ_DEMO__` sabiti (`kip.ts → YALNIZ_DEMO`). Gerçek giriş düğmeleri ve
  sayfaları yok, Firebase parçası derlemeye girmez, `firebase-ayar.ts` ve `yz.ts` adresleri boştur: paket bizim
  veritabanımıza ve hizmetimize bağlanamaz, adreslerini de taşımaz.
- Yazı tipleri pakettedir (`site/yazitipleri/`), internetsiz iç ağda da aynı görünür. Uygulama indirme, APK ve
  anket sayfaları çıkarılır. IIS için `web.config`.
- `docs/` (yayındaki site) bu kipten etkilenmez.
- Yeni bir dış adres eklenirse pakette de boş olmalı; üretince `grep` ile bakılır, internet kapalı denenir.
