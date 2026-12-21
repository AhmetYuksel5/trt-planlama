// WhatsApp botunun Firestore katmani (kaynakta suzgec ve yazis). bot.js'ten ayri: Baileys olmadan, emulatorde
// sahte mesajla sinanabilsin (whatsapp/test-cikis.js). Uygulamadaki karsiligi src/whatsapp.ts; kural
// firestore.rules → botMu. Bot kisi kaydi olmayan ayri bir hesapla girer: yalniz whatsappMesajlari ve
// ayar/whatsappDurum'a yazar, ayar/whatsapp'i okur.
'use strict';
const crypto = require('crypto');
const { initializeApp } = require('firebase/app');
const { getAuth, signInWithEmailAndPassword, connectAuthEmulator } = require('firebase/auth');
const {
  initializeFirestore, connectFirestoreEmulator, doc, setDoc, onSnapshot, serverTimestamp,
  collection, query, where, getDocs, writeBatch, limit, Timestamp, runTransaction,
} = require('firebase/firestore');

// Uygulamanin herkese acik Firebase kimligi (src/firebase-ayar.ts ile ayni; erisimi kurallar sinirliyor).
const VARSAYILAN_FIREBASE = {
  apiKey: 'AIzaSyB2HmZgg1J_kXqszuBuRAUA7vAZ_X3OyHM',
  authDomain: 'planners-flow-2026.firebaseapp.com',
  projectId: 'planners-flow-2026',
  appId: '1:293900578655:web:7bde04c1c93d314f1990ea',
};

const digits = (s) => String(s || '').replace(/\D/g, '');
// Uygulamayla ayni ozet (src/whatsapp.ts → numaraOzeti): son 10 hane, "wa:" onekli SHA-256, ilk 16 hane.
// Ham numara ayar belgesine yazilmiyor; bot gelen numarayi ozetleyip karsilastiriyor.
function numaraOzeti(numara) {
  const a = digits(numara);
  if (a.length < 10) return '';
  return crypto.createHash('sha256').update('wa:' + a.slice(-10)).digest('hex').slice(0, 16);
}
// Belge kimligi: ayni mesaj ikinci kez gelse (telafi, yeniden baglanma) ayni belgeye yazilsin.
const belgeKimligi = (sohbet, id) => crypto.createHash('sha1').update(String(sohbet) + '|' + String(id)).digest('hex').slice(0, 24);

// Uygulama ve veritabani bir kez kurulur: giris basarisiz olup yeniden denenince ayni adla ikinci kez kurmak hata veriyordu.
let kurulu = null;
function kur(ayar) {
  if (kurulu) return kurulu;
  const app = initializeApp(Object.assign({}, VARSAYILAN_FIREBASE, ayar.firebase || {}), 'wa-bot');
  const auth = getAuth(app);
  const db = initializeFirestore(app, {});
  if (ayar.emulator) {
    connectAuthEmulator(auth, 'http://' + ayar.emulator.auth, { disableWarnings: true });
    const [h, p] = String(ayar.emulator.firestore).split(':');
    connectFirestoreEmulator(db, h, Number(p));
  }
  kurulu = { auth, db };
  return kurulu;
}

async function baglan(ayar, log) {
  const { auth, db } = kur(ayar);
  await signInWithEmailAndPassword(auth, String(ayar.eposta || ''), String(ayar.sifre || ''));

  // Tam yoneticinin ayari: izlenen gruplar, kapsam, kayitli numara ozetleri, saklama suresi. Canli dinlenir.
  const durum = { gruplar: {}, numaralar: new Set(), saklamaGun: 30, muhabirler: {}, geldi: false };
  let hazir;
  const ilk = new Promise((r) => (hazir = r));
  onSnapshot(doc(db, 'ayar', 'whatsapp'), (s) => {
    const d = s.exists() ? s.data() : {};
    durum.gruplar = d.gruplar || {};
    durum.numaralar = new Set(Array.isArray(d.numaralar) ? d.numaralar : []);
    durum.saklamaGun = Math.max(1, Number(d.saklamaGun || 30));
    durum.muhabirler = d.muhabirler || {};
    if (!durum.geldi) { durum.geldi = true; hazir(); }
  }, (e) => log('[HATA] Grup ayari okunamadi (bot hesabi tanimli mi?):', (e && e.code) || e));

  const kayitli = (numara) => !!numara && durum.numaralar.has(numaraOzeti(numara));

  /*
   * Kaynakta suzgec (kullanici: kisisel gruplar sisteme girmesin; gruplarda kimin ne gonderdigi onemli):
   * grupta yalniz izlenen grup; kapsam "kayitli"ysa gonderen kayitli olmali (bizim gonderdigimiz hep yazilir).
   * Ozel sohbette karsi taraf kayitli olmali (iki yonde de).
   */
  function izinli(m) {
    if (m.grup) {
      const g = durum.gruplar[m.sohbet];
      if (!g || !g.izle) return false;
      if (g.kapsam === 'kayitli' && !m.giden && !kayitli(m.numara)) return false;
      return true;
    }
    return kayitli(m.karsiNumara);
  }

  async function mesajYaz(m) {
    if (!izinli(m)) return false;
    const kayit = { id: m.id, zaman: m.zaman, sohbet: m.sohbet, grup: !!m.grup, numara: digits(m.numara), tur: m.tur };
    if (m.sohbetAdi) kayit.sohbetAdi = m.sohbetAdi;
    if (m.lid) kayit.lid = true;
    if (m.ad) kayit.ad = String(m.ad).slice(0, 120);
    if (m.giden) kayit.giden = true;
    if (m.metin) kayit.metin = String(m.metin).slice(0, 8000);
    if (m.dosyaAdi) kayit.dosyaAdi = String(m.dosyaAdi).slice(0, 200);
    await setDoc(doc(db, 'whatsappMesajlari', belgeKimligi(m.sohbet, m.id)), { j: JSON.stringify(kayit), z: serverTimestamp() });
    return true;
  }

  /*
   * Numarasi cozulemeden (LID) yazilmis mesajlar (kullanici: muhabirlerin cogu eslesmiyordu; bot uye numaralarini
   * ogrendikten sonra da eski kayitlar oyle kaliyordu, telafi zaten yazilmis mesaji yeniden istemiyor). `coz` LID
   * rakamlarindan numarayi verir; cozulen kayit ayni belgeye numarayla yeniden yazilir ve muhabirinse takibine eklenir
   * (takipYaz ayni satiri ikinci kez yazmaz). Yalniz son `gun` gun (varsayilan 1); 300'er.
   */
  async function lidKayitlariniDuzelt(coz, gun = 1) {
    // Kullanici: eski mesajlar istenmiyor, son bir gun yeter; yalniz o kadar geriye bakilir.
    const sinir = Timestamp.fromMillis(Date.now() - Math.min(gun, durum.saklamaGun) * 86400000);
    const s = await getDocs(query(collection(db, 'whatsappMesajlari'), where('z', '>=', sinir)));
    const duzelenler = [];
    for (const d of s.docs) {
      let k;
      try { k = JSON.parse(d.data().j); } catch (e) { continue; }
      if (!k || !k.lid || !k.numara) continue;
      const pn = digits(coz(k.numara));
      if (!pn) continue;
      const yeni = Object.assign({}, k, { numara: pn });
      delete yeni.lid;
      duzelenler.push({ ref: d.ref, kayit: yeni });
    }
    for (let i = 0; i < duzelenler.length; i += 300) {
      const b = writeBatch(db);
      duzelenler.slice(i, i + 300).forEach((x) => b.set(x.ref, { j: JSON.stringify(x.kayit), z: serverTimestamp() }));
      await b.commit();
    }
    let takip = 0;
    for (const x of duzelenler) {
      const tk = await takipYaz(x.kayit).catch(() => null);
      if (tk) takip++;
    }
    return { duzelen: duzelenler.length, takip };
  }

  // Botun durumu: nabiz ve gordugu gruplar (Ayarlar > WhatsApp'taki secim listesi). Numara yazilmaz.
  async function durumYaz(nabiz, gruplar) {
    await setDoc(doc(db, 'ayar', 'whatsappDurum'), { j: JSON.stringify({ nabiz, gruplar }), z: serverTimestamp() });
  }

  // Saklama suresi dolanlar (kullanici: 30 gun). Toplu, 300'er.
  async function eskileriSil() {
    const sinir = Timestamp.fromMillis(Date.now() - durum.saklamaGun * 86400000);
    let toplam = 0;
    for (;;) {
      const s = await getDocs(query(collection(db, 'whatsappMesajlari'), where('z', '<', sinir), limit(300)));
      if (s.empty) break;
      const b = writeBatch(db);
      s.docs.forEach((d) => b.delete(d.ref));
      await b.commit();
      toplam += s.size;
      if (s.size < 300) break;
    }
    return toplam;
  }

  /*
   * Muhabirin gonderisi onun gunluk takibine (kullanici: gonderiler her muhabir icin takip olarak toplanip
   * planda kullanilsin; "bot kendisi yazsin"). Takip uygulamadaki muhabir takibiyle ayni kayit (oneriler,
   * durum "takip", gelisme satirlari): plan ekranindaki "Muhabir takipleri" penceresinde gorunur, uygulama
   * son satirindan 2 gun sonra kendiliginden siler. Belge Istanbul gunune gore muhabir basina bir; ilk gonderi
   * basligi kurar. Planlamaci oneriye cevirdiyse ya da silindiyse ayni gunun yenisi acilir (kural eskisine
   * yazdirmiyor). Okuma ve yazma tek islemde: planlamacinin o arada yaptigi duzenleme ezilmez.
   */
  async function takipYaz(m) {
    if (m.giden || !isimeYarar(m)) return null;
    const mu = durum.muhabirler[numaraOzeti(m.numara)];
    if (!mu || !mu.id) return null;
    const gun = istanbulGunu(m.zaman);
    const satir = { zaman: m.zaman, metin: takipMetni(m) };
    for (let n = 1; n <= 5; n++) {
      const id = 'wa-takip-' + mu.id + '-' + gun + (n > 1 ? '-' + n : '');
      const sonuc = await runTransaction(db, async (t) => {
        const ref = doc(db, 'oneriler', id);
        const s = await t.get(ref);
        let o = null;
        if (s.exists()) {
          const v = s.data();
          try { o = v.silindi ? null : JSON.parse(v.j); } catch (e) { o = null; }
          if (!o || o.durum !== 'takip') return 'baska';
          if ((o.satirlar || []).some((x) => x.zaman === satir.zaman && x.metin === satir.metin)) return id;
          o = Object.assign({}, o, { satirlar: (o.satirlar || []).concat([satir]).sort((a, b) => a.zaman.localeCompare(b.zaman)) });
        } else {
          const ilk = satir.metin.split('\n')[0];
          o = { id, muhabirId: mu.id, ulke: mu.ulke || 'turkiye', haberBasligi: ilk.length > 90 ? ilk.slice(0, 88) + '…' : ilk,
            gelisme: m.sohbetAdi ? 'واتساب · ' + m.sohbetAdi : 'واتساب', tur: 'haber', bicim: 'takip', takipTuru: 'olay',
            sahaGerekli: false, zaman: m.zaman, kanal: 'whatsapp', hedefTarih: gun, durum: 'takip', satirlar: [satir] };
        }
        t.set(ref, { s: -1, j: JSON.stringify(o), z: serverTimestamp(), m: [mu.id] });
        return id;
      });
      if (sonuc !== 'baska') return sonuc;
    }
    return null;
  }

  // db yalniz deneme icin (testler/whatsapp-bot.mjs: kuralin bota ne yazdirdigi).
  return { ilk, izinli, mesajYaz, takipYaz, durumYaz, eskileriSil, lidKayitlariniDuzelt, durum, db };
}

// Takip satirinin metni: gonderinin metni, medyada turu (Arapca) ve aciklamasi.
const TUR_AR = { foto: '[صورة]', video: '[فيديو]', belge: '[مستند]', konum: '[موقع]' };
function takipMetni(m) {
  const t = String(m.metin || '').trim();
  const on = TUR_AR[m.tur] ? TUR_AR[m.tur] + (m.dosyaAdi ? ' ' + m.dosyaAdi : '') : '';
  return [on, t].filter(Boolean).join(' ').slice(0, 4000);
}
// Uygulamadaki isimeYarar'in botta kalan hali (src/whatsapp.ts): medya, baglanti ya da selam olmayan en az 4 sozcuk.
const SELAM = /^(صباح الخير|مساء الخير|السلام عليكم|تمام|شكرا|شكراً|حسنا|حاضر|ok|okay|tamam|tamamdır|günaydın|merhaba|teşekkürler|sağol)[\s!.،,؟?]*$/i;
function isimeYarar(m) {
  if (m.tur === 'foto' || m.tur === 'video' || m.tur === 'belge' || m.tur === 'konum') return true;
  if (m.tur !== 'metin') return false;
  const t = String(m.metin || '').trim();
  if (!t || SELAM.test(t)) return false;
  if (/https?:\/\//i.test(t)) return true;
  return t.split(/\s+/).length >= 4;
}
// Haber merkezinin gunu Istanbul'a gore (bilgisayarin saat dilimi ne olursa olsun).
function istanbulGunu(iso) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));
}

module.exports = { baglan, numaraOzeti, belgeKimligi, digits, isimeYarar, istanbulGunu };
