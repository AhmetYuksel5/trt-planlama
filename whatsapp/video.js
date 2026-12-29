// WhatsApp videolari Drive'a (kullanici: bilgisayara inen video Google Drive'a gitsin, Dunya masasindan ve muhabir
// hatlarindan acilsin). Yalniz izlenen gruplardaki, bize gelen video; tek seferlik video ALINMAZ. Baileys'ten ayri:
// indirme disaridan verilir, sahte videoyla sinanabilsin (testler/whatsapp-video.mjs).
//
// Yol: once bu klasorde videolar/ altina iner, sonra kurumun Apps Script betiginin (drive-betigi.gs) actigi tek
// kullanimlik yukleme adresine gider, sonra mesaj kaydina Drive kimligi yazilir, yerel kopya silinir. Google sifresi ya
// da anahtari bu bilgisayarda YOK. Yukleme olmazsa dosya durur, 10 dk'da bir yeniden denenir, 3 gunde birakilir.
'use strict';
const fs = require('fs');
const path = require('path');
const { Transform } = require('stream');
const { pipeline } = require('stream/promises');

const EN_BUYUK = 500 * 1024 * 1024;
const BIRAK_GUN = 3;
const BITTI_GUN = 35;
const DRIVE_KIMLIGI = /^[\w-]{10,200}$/;
const uzanti = (mime) => ({ 'video/quicktime': 'mov', 'video/webm': 'webm', 'video/3gpp': '3gp', 'video/x-matroska': 'mkv' })[mime] || 'mp4';
const istanbul = (iso, secenek) => new Intl.DateTimeFormat('en-CA', Object.assign({ timeZone: 'Europe/Istanbul' }, secenek)).format(new Date(iso));

/**
 * depo: cikis.js; indir(mesaj) → okunan akis; log; getir: fetch. Kuyruk tek sira: ayni anda bir indirme ve yukleme
 * (ofis hattini ve bellegi doldurmasin).
 */
function videoKur({ klasor, depo, indir, log, getir = fetch }) {
  const yer = path.join(klasor, 'videolar');
  const bittiDosya = path.join(klasor, 'video-bitti.json');
  let bitti = {};
  try { bitti = JSON.parse(fs.readFileSync(bittiDosya, 'utf8')) || {}; } catch (e) { bitti = {}; }
  const hal = { hata: '', son: '' };
  const siradakiler = new Set();
  let sira = Promise.resolve();
  const sirala = (is) => { const p = sira.then(is).catch((e) => log('[HATA] Video:', (e && e.message) || e)); sira = p; return p; };
  const meta = (id) => path.join(yer, id + '.json');
  const dosya = (id) => path.join(yer, id + '.video');
  const sil = (...l) => l.forEach((x) => { try { fs.rmSync(x, { force: true }); } catch (e) {} });

  function bittiYaz(id, drive) {
    bitti[id] = { d: drive, t: Date.now() };
    for (const k of Object.keys(bitti)) if (Date.now() - bitti[k].t > BITTI_GUN * 86400000) delete bitti[k];
    fs.writeFileSync(bittiDosya, JSON.stringify(bitti));
  }

  async function betik(govde) {
    const r = await getir(depo.durum.videoAdresi, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: JSON.stringify(Object.assign({ belge: await depo.belge() }, govde)) });
    let j = null;
    // Betik yerine Google'in giris ya da hata sayfasi gelirse JSON olmaz: erisim "Anyone" degil demektir.
    try { j = JSON.parse(await r.text()); } catch (e) { throw new Error('betikErisim'); }
    if (j.hata) throw new Error(String(j.hata));
    return j;
  }

  // Adim adim: dosya yuklendikten sonra kesilirse Drive kimligi meta'da, ikinci kez yuklenmez.
  async function yukle(id) {
    const x = JSON.parse(fs.readFileSync(meta(id), 'utf8'));
    if (!x.drive) {
      const boyut = fs.statSync(dosya(id)).size;
      const { yukle: adres } = await betik({ tur: 'yeni', ad: x.ad, klasor: x.klasor, gun: x.gun, mime: x.mime, boyut, saklama: depo.durum.saklamaGun });
      if (!/^https:\/\/www\.googleapis\.com\/upload\/drive\//.test(String(adres))) throw new Error('yuklemeAdresi');
      const r = await getir(adres, { method: 'PUT', headers: { 'content-type': x.mime }, body: await fs.openAsBlob(dosya(id), { type: x.mime }) });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j || !DRIVE_KIMLIGI.test(String(j.id))) throw new Error('yukleme ' + r.status);
      x.drive = j.id;
      fs.writeFileSync(meta(id), JSON.stringify(x));
    }
    const { paylasim } = await betik({ tur: 'bitti', id: x.drive });
    await depo.videoYaz(id, x.drive);
    bittiYaz(id, x.drive);
    sil(dosya(id), meta(id));
    hal.son = new Date().toISOString();
    // Dosya Drive'da ama "baglantiyi bilen" acilamadi: kurumun Google yoneticisi disari paylasimi kapatmis.
    hal.hata = paylasim === false ? 'paylasim' : '';
    if (hal.hata) log('[DIKKAT] Video yuklendi ama paylasima acilamadi: kurumun Drive ayari disari paylasima izin vermiyor.');
    else log('   video Drive\'a yuklendi');
  }

  async function dene(id) {
    try { await yukle(id); }
    catch (e) {
      hal.hata = String((e && e.message) || e).slice(0, 120);
      log('[HATA] Video yuklenemedi, sonra yeniden denenecek:', hal.hata);
    }
  }

  const bekleyenler = () => { try { return fs.readdirSync(yer).filter((x) => x.endsWith('.json')).map((x) => x.slice(0, -5)); } catch (e) { return []; } };

  /** Mesaj kaydedildikten sonra; adres girilmemisse, grup degilse ya da bizim gonderdigimizse hicbir sey yapmaz. */
  function ekle(id, m, kayit, v) {
    if (!depo.durum.videoAdresi || !v || !kayit.grup || kayit.giden || bitti[id] || siradakiler.has(id)) return null;
    if (v.boyut > EN_BUYUK) { log('   [UYARI] Video cok buyuk, alinmadi: ' + Math.round(v.boyut / 1048576) + ' MB'); return null; }
    siradakiler.add(id);
    return sirala(async () => {
      try {
        if (!fs.existsSync(meta(id))) {
          fs.mkdirSync(yer, { recursive: true });
          const yarim = path.join(yer, id + '.yarim');
          try {
            let n = 0;
            const say = new Transform({ transform(c, _, f) { n += c.length; f(n > EN_BUYUK ? new Error('buyuk') : null, c); } });
            await pipeline(await indir(m), say, fs.createWriteStream(yarim));
            if (!n) throw new Error('bos');
          } catch (e) { sil(yarim); log('   [UYARI] Video indirilemedi:', (e && e.message) || e); return; }
          fs.renameSync(yarim, dosya(id));
          const mime = String(v.mime || 'video/mp4').split(';')[0];
          const saat = istanbul(kayit.zaman, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).replace(':', '.');
          fs.writeFileSync(meta(id), JSON.stringify({ t: Date.now(), mime, gun: istanbul(kayit.zaman), klasor: depo.videoKlasoru(kayit), ad: saat + ' ' + (kayit.ad || 'WhatsApp') + ' ' + id.slice(0, 6) + '.' + uzanti(mime) }));
        }
        await dene(id);
      } finally { siradakiler.delete(id); }
    });
  }

  function tekrarDene() {
    if (!depo.durum.videoAdresi) return sira;
    for (const id of bekleyenler()) {
      if (siradakiler.has(id)) continue;
      siradakiler.add(id);
      sirala(async () => {
        try {
          const x = JSON.parse(fs.readFileSync(meta(id), 'utf8'));
          if (Date.now() - x.t > BIRAK_GUN * 86400000) { sil(dosya(id), meta(id)); log('[UYARI] Video ' + BIRAK_GUN + ' gun yuklenemedi, birakildi.'); return; }
          await dene(id);
        } catch (e) { sil(dosya(id), meta(id)); } finally { siradakiler.delete(id); }
      });
    }
    return sira;
  }

  // Yarida kesilmis indirme kalmasin.
  try { fs.readdirSync(yer).filter((x) => x.endsWith('.yarim')).forEach((x) => sil(path.join(yer, x))); } catch (e) {}
  return { ekle, tekrarDene, bilinen: (id) => bitti[id] && bitti[id].d, nabiz: () => ({ acik: !!depo.durum.videoAdresi, bekleyen: bekleyenler().length, hata: hal.hata, son: hal.son }) };
}

module.exports = { videoKur, EN_BUYUK };
