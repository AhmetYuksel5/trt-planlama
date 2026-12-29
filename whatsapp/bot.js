// WHATSAPP BOTU (Baileys, tarayicisiz) — Plannersflow uyarlamasi.
// Kaynak: baska bir kurumda aylardir calisan "WhatsApp Kayit Botu" (kurulum belgesi); baglanti, oturum, LID cozme,
// telafi, bekci ve tek kopya kilidi oradan AYNEN alindi (her satiri yasanmis bir arizanin duzeltmesi). Degisen yalniz
// cikis: Drive'a dosya ve .txt yerine Firestore (cikis.js), kaynakta grup ve numara suzgeci, medyadan yalniz
// izlenen gruptaki video iner, kurumun Drive'ina gider (video.js; Ayarlar > WhatsApp'ta adres girilmisse), obur medyanin
// turu ve aciklamasi, grup listesi ve nabiz Firestore'da (ayar/whatsappDurum).
// Bot SALT OKUR: mesaj gondermez, okundu bilgisi gondermez, cevrimici gorunmez.
// Ayarlar: bu klasordeki ayar.json (ayar.ornek.json'dan). Kod tek kaynak: depodaki whatsapp/ klasoru.
const BOT_SURUM = '2026-12-29-pf';
const fs = require('fs');
const path = require('path');

// ---------------- LOG GUVENLIGI ----------------
// Signal kutuphanesi (libsignal) oturum nesnelerini OZEL ANAHTARLARIYLA console.* ile basiyor; cikti log dosyasina
// yonlendirildigi icin anahtarlar dosyaya dusuyordu. Oturum/anahtar tasiyan her console cagrisi susturulur.
(function(){
  const ANAHTAR_RE = /SessionEntry|SessionRecord|Closing session|Closing open session|Removing old closed session|Decrypted message with closed session|privKey|pubKey|rootKey|chainKey|baseKey|ephemeralKeyPair|registrationId|currentRatchet|indexInfo|_chains|pendingPreKey/;
  const gizli = (x, derin) => {
    if (x == null) return false;
    if (typeof x === 'string') return ANAHTAR_RE.test(x);
    if (Buffer.isBuffer(x) || x instanceof Uint8Array) return true;
    if (typeof x === 'object') {
      const ad = x.constructor && x.constructor.name;
      if (ad === 'SessionEntry' || ad === 'SessionRecord') return true;
      if (derin < 4) { try { for (const k of Object.keys(x)) { if (ANAHTAR_RE.test(k) || gizli(x[k], derin + 1)) return true; } } catch(e){ return true; } }
    }
    return false;
  };
  ['log','info','warn','debug','error','trace'].forEach(k => {
    const asil = console[k].bind(console);
    console[k] = function(){ const a = Array.prototype.slice.call(arguments); try { if (a.some(x => gizli(x, 0))) return; } catch(e){ return; } return asil.apply(null, a); };
  });
})();

function log(){ const d = new Date().toLocaleString('tr-TR'); console.log.apply(console, ['[' + d + ']'].concat(Array.prototype.slice.call(arguments))); }

// ---------------- NODE SURUMU ----------------
(function(){
  const [maj, min] = process.versions.node.split('.').map(Number);
  if (maj < 22 || (maj === 22 && min < 12)) {
    log('[HATA] Node.js ' + process.versions.node + ' eski. En az 22.12 gerekli (nodejs.org > LTS). Bot baslatilmadi.');
    process.exit(1);
  }
})();

const P = require('pino');
const qrcodeTerminal = require('qrcode-terminal');
const QRCode = require('qrcode');
const B = require('baileys');
const makeWASocket = B.default || B.makeWASocket;
const { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = B;
const cikis = require('./cikis');
const { videoKur } = require('./video');

// ---------------- AYARLAR (ayar.json) ----------------
const AYAR_DOSYA = path.join(__dirname, 'ayar.json');
let AYAR = {};
try { AYAR = JSON.parse(fs.readFileSync(AYAR_DOSYA, 'utf8').replace(/^\uFEFF/, '')) || {}; }
catch(e) { log('[HATA] ayar.json okunamadi:', (e && e.message) || e, '— bot baslatilmadi.'); process.exit(1); }
if (!AYAR.eposta || !AYAR.sifre) { log('[HATA] ayar.json > eposta/sifre bos (Ayarlar > WhatsApp > Bot hesabi olustur). Bot baslatilmadi.'); process.exit(1); }
const CIHAZ_ADI = String(AYAR.cihazAdi || 'Plannersflow WhatsApp');
const TELAFI_ACIK = AYAR.telafi !== false;
// Varsayilan 3 gun (kullanici: geriye donuk cekme okuma/yazma kotasini yemesin); hafta sonu kopuklugu da kapsar.
// Kullanici: eski mesaj istemiyor, son bir gunun mesajlari yeter. ayar.json'daki eski telafiGun (3) yok sayilir.
const TELAFI_GUN = 1;
const MESAI_GUNLER = Array.isArray(AYAR.mesaiGunleri) ? AYAR.mesaiGunleri.map(Number) : [0,1,2,3,4,5,6];   // haber merkezi her gun
const MESAI_BAS = Number(AYAR.mesaiBas == null ? 8 : AYAR.mesaiBas);
const MESAI_BIT = Number(AYAR.mesaiBit == null ? 21 : AYAR.mesaiBit);
const BEKCI_SAAT = Number(AYAR.bekciSaat == null ? 2 : AYAR.bekciSaat);   // 0 = bekci kapali
const BEKCI_TAVAN = 2;
const FORCE_QR = String(process.argv[2] || '').toLowerCase() === 'qr';
const PAIR_TEL = FORCE_QR ? '' : String(AYAR.telefon || '').replace(/\D/g, '');
const QR_PENCERE = process.env.WA_QR_PENCERE === '1';
const GORUNUR = QR_PENCERE || !!process.stdout.isTTY;

const AUTH_DIR = path.join(__dirname, 'auth');                       // WhatsApp oturum anahtarlari — SILME, KOPYALAMA, PAYLASMA
const QR_HTML = path.join(__dirname, 'qr.html');

// ---------------- YARDIMCILAR ----------------
function digits(s){ return String(s || '').replace(/\D/g, ''); }
function msgTs(m){ let t = m && m.messageTimestamp; if (t && typeof t === 'object') t = t.toNumber ? t.toNumber() : t.low; return Number(t) || Math.floor(Date.now() / 1000); }

// Durum / yayin listesi / kanal mesajlari hic islenmez
function durumMu(m){
  const k = (m && m.key) || {};
  const r = String(k.remoteJid || ''), p = String(k.participant || '');
  if (r === 'status@broadcast' || p === 'status@broadcast') return true;
  if (/@broadcast$/i.test(r)) return true;
  if (/@newsletter$/i.test(r)) return true;
  if (m && m.broadcast) return true;
  return false;
}
// Sarmalanmis mesaji ac (sureli, tek seferlik, aciklamali belge, duzenlenmis)
function mesajAc(msg){
  for (let i = 0; i < 3 && msg; i++) {
    if (msg.ephemeralMessage) msg = msg.ephemeralMessage.message || msg;
    if (msg.viewOnceMessage) msg = msg.viewOnceMessage.message || msg;
    if (msg.viewOnceMessageV2) msg = msg.viewOnceMessageV2.message || msg;
    if (msg.documentWithCaptionMessage) msg = msg.documentWithCaptionMessage.message || msg;
    if (msg.editedMessage) msg = (msg.editedMessage.message && msg.editedMessage.message.protocolMessage && msg.editedMessage.message.protocolMessage.editedMessage) || msg.editedMessage.message || msg;
  }
  return msg;
}

// ---------------- NUMARA COZME (LID) ----------------
// WhatsApp yeni adreslemede bazi kisileri "37980580388962@lid" gibi bir IC KIMLIKLE gonderir — telefon numarasi DEGILDIR.
let sock = null;
function jidNum(j){ const s = String(j || ''); if (!s) return ''; return digits(s.split('@')[0].split(':')[0]); }
function isPnJid(j){ return /@s\.whatsapp\.net$/i.test(String(j || '')); }
/*
 * Grup uyeleri: WhatsApp grup bilgisinde her uyenin ic kimligini (LID) ve telefon numarasini birlikte veriyor;
 * kutuphane bunu saklamiyor ("TODO: Store LID MAPPINGS"). Kullanici: numaralari kayitli muhabirlerin cogu eslesmiyordu,
 * gonderen LID kaldigi icin. Eslesme burada tutulur ve kutuphanenin deposuna da yazilir (yeniden baslayinca kalsin).
 */
const lidPn = {};
function katilimcilariIsle(gruplarListesi){
  const ciftler = [];
  for (const g of (gruplarListesi || [])) for (const p of ((g && g.participants) || [])) {
    const id = String((p && p.id) || '');
    const lid = /@lid$/i.test(id) ? id : (/@lid$/i.test(String(p && p.lid || '')) ? String(p.lid) : '');
    const pn = isPnJid(id) ? id : (isPnJid(p && p.phoneNumber) ? String(p.phoneNumber) : '');
    if (!lid || !pn) continue;
    const anahtar = lid.split('@')[0].split(':')[0];
    if (lidPn[anahtar] !== jidNum(pn)) { lidPn[anahtar] = jidNum(pn); ciftler.push({ lid: lid, pn: pn }); }
  }
  if (!ciftler.length) return 0;
  try {
    const lm = sock && sock.signalRepository && sock.signalRepository.lidMapping;
    if (lm && lm.storeLIDPNMappings) lm.storeLIDPNMappings(ciftler).catch(() => {});
  } catch(e){}
  return ciftler.length;
}
// Ogrenilen eslesmeyle, daha once LID olarak yazilmis kayitlar bir kez duzeltilir (cikis.js → lidKayitlariniDuzelt).
let duzeltCalisiyor = false;
async function eskiKayitlariDuzelt(){
  if (!depo || !depo.lidKayitlariniDuzelt || duzeltCalisiyor) return;
  duzeltCalisiyor = true;
  try {
    const r = await depo.lidKayitlariniDuzelt((lid) => lidPn[String(lid || '').split('@')[0].split(':')[0]] || '', TELAFI_GUN);
    if (r.duzelen) log('Eski kayitlar duzeltildi: ' + r.duzelen + ' mesaj numarasiyla yeniden yazildi.');
  } catch(e){ log('[HATA] Eski kayitlar duzeltilemedi:', (e && e.code) || (e && e.message) || e); }
  finally { duzeltCalisiyor = false; }
}
async function liddenNumara(lidJid){
  const bizde = lidPn[String(lidJid || '').split('@')[0].split(':')[0]];
  if (bizde) return bizde;
  try {
    const lm = sock && sock.signalRepository && sock.signalRepository.lidMapping;
    const pn = lm && lm.getPNForLID ? await lm.getPNForLID(String(lidJid)) : null;
    return jidNum(pn);
  } catch(e){ return ''; }
}
// { numara, lid }: lid true ise numara cozulemedi, WhatsApp'in ic kimligi
async function gonderenNumara(m){
  const k = (m && m.key) || {};
  const dogrudan = k.senderPn || k.participantPn || k.participantAlt || k.remoteJidAlt;
  if (jidNum(dogrudan) && !/@lid$/i.test(String(dogrudan))) return { numara: jidNum(dogrudan) };
  if (isPnJid(k.participant)) return { numara: jidNum(k.participant) };
  if (isPnJid(k.remoteJid)) return { numara: jidNum(k.remoteJid) };
  const ham = k.participant || k.remoteJid || '';
  if (/@lid$/i.test(String(ham))) {
    const pn = await liddenNumara(ham); if (pn) return { numara: pn };
    log('   [UYARI] Numara cozulemedi, LID kullaniliyor:', String(ham).split('@')[0].slice(-4));
    return { numara: jidNum(ham), lid: true };
  }
  return { numara: jidNum(ham) };
}
async function jidNumara(jid, alt){
  if (jidNum(alt) && !/@lid$/i.test(String(alt))) return jidNum(alt);
  if (isPnJid(jid)) return jidNum(jid);
  if (/@lid$/i.test(String(jid || ''))) { const pn = await liddenNumara(jid); if (pn) return pn; }
  return jidNum(jid);
}

const grupAdlari = {};
async function grupAdi(jid){
  if (grupAdlari[jid]) { grubuListeyeEkle(jid, grupAdlari[jid]); return grupAdlari[jid]; }
  try { const md = await sock.groupMetadata(jid); grupAdlari[jid] = (md && md.subject) || 'Grup'; katilimcilariIsle([md]);
    grubuListeyeEkle(jid, grupAdlari[jid], md && Array.isArray(md.participants) ? md.participants.length : undefined); }
  catch(e){ grupAdlari[jid] = 'Grup'; }
  return grupAdlari[jid];
}
// Yedek yol (kullanici: bagli ama gruplar gelmedi): toplu liste istegi kalabalik hesapta reddedilebiliyor.
// Mesaji gelen grup adi ogrenilince listeye girer; nabiz 30 sn toplanip bir kez yazilir.
let listeZaman = null;
function grubuListeyeEkle(id, ad, uye){
  if (!id || !ad || ad === 'Grup' || gruplar.some(x => x.id === id)) return;
  gruplar = gruplar.concat([{ id: id, ad: ad, uye: uye }]).sort((a, b) => a.ad.localeCompare(b.ad));
  clearTimeout(listeZaman); listeZaman = setTimeout(nabizYaz, 30000);
}

// ---------------- MESAJ → KAYIT ----------------
// Uygulamanin turleri (src/whatsapp.ts → WaTur). Cikartma, tepki, protokol mesaji kaydedilmez.
// Drive'a gidecek video; "tek seferlik" gonderilen ALINMAZ (gonderen kalici olmasini istemedi).
function tekSeferlik(msg){
  for (let i = 0; i < 4 && msg; i++) {
    if (msg.viewOnceMessage || msg.viewOnceMessageV2 || msg.viewOnceMessageV2Extension) return true;
    msg = (msg.ephemeralMessage && msg.ephemeralMessage.message) || (msg.documentWithCaptionMessage && msg.documentWithCaptionMessage.message) || null;
  }
  return false;
}
function videoBilgisi(m, x){ return tekSeferlik(m.message) || x.viewOnce ? null : { mime: x.mimetype || 'video/mp4', boyut: Number(String(x.fileLength || 0)) || 0 }; }
function mesajTuru(m){
  const msg = mesajAc(m && m.message); if (!msg) return null;
  if (msg.protocolMessage || msg.reactionMessage || msg.stickerMessage || (msg.senderKeyDistributionMessage && Object.keys(msg).length === 1)) return null;
  if (msg.conversation) return { tur: 'metin', metin: msg.conversation };
  if (msg.extendedTextMessage) return msg.extendedTextMessage.text ? { tur: 'metin', metin: msg.extendedTextMessage.text } : null;
  if (msg.imageMessage) return { tur: 'foto', metin: msg.imageMessage.caption };
  if (msg.videoMessage) return { tur: 'video', metin: msg.videoMessage.caption, video: videoBilgisi(m, msg.videoMessage) };
  if (msg.audioMessage) return { tur: 'ses' };
  if (msg.documentMessage) return { tur: 'belge', dosyaAdi: msg.documentMessage.fileName || 'dosya', metin: msg.documentMessage.caption, video: /^video\//i.test(String(msg.documentMessage.mimetype || '')) ? videoBilgisi(m, msg.documentMessage) : null };
  if (msg.locationMessage) return { tur: 'konum', metin: (msg.locationMessage.name ? msg.locationMessage.name + ' ' : '') + 'https://maps.google.com/?q=' + msg.locationMessage.degreesLatitude + ',' + msg.locationMessage.degreesLongitude };
  if (msg.liveLocationMessage) return { tur: 'konum' };
  if (msg.contactMessage) return { tur: 'kisi', metin: msg.contactMessage.displayName || '' };
  if (msg.contactsArrayMessage) return { tur: 'kisi' };
  if (msg.pollCreationMessage || msg.pollCreationMessageV3) { const p = msg.pollCreationMessage || msg.pollCreationMessageV3; return { tur: 'anket', metin: p.name || '' }; }
  if (msg.buttonsResponseMessage) return { tur: 'metin', metin: msg.buttonsResponseMessage.selectedDisplayText || '' };
  if (msg.listResponseMessage) return { tur: 'metin', metin: msg.listResponseMessage.title || '' };
  return null;
}

let depo = null;   // cikis.baglan sonucu
let video = null;  // video.js: Drive'a gidenler
const sessiz = P({ level: 'silent' });
// Telefonda duran videonun adresi eskimisse WhatsApp'tan yenisi istenir (yalniz kendi telefonumuza gider).
const videoIndir = (m) => B.downloadMediaMessage(m, 'stream', {}, { logger: sessiz, reuploadRequest: sock.updateMediaMessage });
const islenen = new Set();
// Teshis (kullanici: ozel mesaj geliyor, grup gelmiyor): grupta cozulemeyen ya da izlenmedigi icin atlanan mesaj
// log'a duser; ayni grup icin saatte bir satir. Icerik ve grup adi yazilmaz, yalniz grup kimliginin son 4 hanesi.
const teshisZamani = {};
function teshis(anahtar, ...satir){
  const simdi = Date.now();
  if (teshisZamani[anahtar] && simdi - teshisZamani[anahtar] < 3600000) return;
  teshisZamani[anahtar] = simdi; log(...satir);
}
async function mesajIsle(m){
  if (!depo || !m || !m.key || !m.key.id || durumMu(m)) return;
  if (islenen.has(m.key.id)) return;
  const t = mesajTuru(m);
  if (!t) {
    // Icerigi olmayan grup mesaji: sifre anahtari gelmemis (WhatsApp mesaji "bekleniyor" diye gosterir).
    const j = String(m.key.remoteJid || '');
    if (/@g\.us$/i.test(j) && !m.key.fromMe && (!m.message || m.messageStubType === 2))
      teshis('coz:' + j, '   [UYARI] Grup mesaji cozulemedi (anahtar yok), grup ••' + j.split('@')[0].slice(-4));
    return;
  }
  const k = m.key, sohbet = String(k.remoteJid || ''), grup = /@g\.us$/i.test(sohbet);
  const giden = !!k.fromMe;
  let gonderen = { numara: '' };
  if (!giden) gonderen = grup ? await gonderenNumara(m) : { numara: await jidNumara(sohbet, k.remoteJidAlt) };
  const kayit = {
    id: k.id, zaman: new Date(msgTs(m) * 1000).toISOString(), sohbet, grup, giden,
    numara: gonderen.numara, lid: gonderen.lid, ad: giden ? '' : (m.pushName || ''),
    karsiNumara: grup ? '' : await jidNumara(sohbet, k.remoteJidAlt),
    sohbetAdi: grup ? await grupAdi(sohbet) : '',
    tur: t.tur, metin: t.metin || '', dosyaAdi: t.dosyaAdi || '',
  };
  const belgeId = cikis.belgeKimligi(sohbet, k.id);
  if (t.video && video) kayit.drive = video.bilinen(belgeId);
  try {
    const yazildi = await depo.mesajYaz(kayit);
    islenen.add(k.id); if (islenen.size > 5000) islenen.clear();
    if (yazildi && t.video && video) video.ekle(belgeId, m, kayit, t.video);
    if (!yazildi && grup) teshis('atla:' + sohbet, '   [UYARI] Grup mesaji suzgecte kaldi (grup izlenmiyor ya da gonderen kayitli degil), grup ••' + sohbet.split('@')[0].slice(-4));
    if (yazildi) log('-> Kaydedildi:', grup ? '[' + kayit.sohbetAdi + ']' : '[ozel]', kayit.tur, '••' + digits(kayit.numara).slice(-4));
  } catch(e){ log('[HATA] Mesaj yazilamadi:', (e && e.code) || (e && e.message) || e); }
}

// ---------------- GRUP LISTESI ----------------
// Ayarlar > WhatsApp'ta tam yonetici izlenecek gruplari bu listeden secer (varsayilan: hicbiri).
let gruplar = [];
// Toplu liste alinamaz ya da bos gelirse 6 saat beklenmez: 2, 5, 10, 20, sonra 30 dk arayla yeniden denenir.
const GRUP_DENEME_DK = [2, 5, 10, 20, 30];
let grupDeneme = 0, grupZaman = null, grupSon = 0;
// Toplu liste en cok 10 dk'da bir (kullanici log'u: liste 3-4 sn'de bir isteniyor, WhatsApp "rate-overlimit" diyordu).
const GRUP_EN_SIK = 10 * 60000;
function gruplariToplaSonra(){
  const kalan = GRUP_EN_SIK - (Date.now() - grupSon);
  clearTimeout(grupZaman);
  grupZaman = setTimeout(() => { if (nabiz.durum === 'bagli') gruplariTopla(); }, Math.max(3000, kalan));
}
async function gruplariTopla(){
  if (!sock) return;
  clearTimeout(grupZaman);
  grupSon = Date.now();
  try {
    const g = await sock.groupFetchAllParticipating();
    const gelen = Object.values(g || {}).map(x => ({ id: x.id, ad: x.subject || 'Grup', uye: Array.isArray(x.participants) ? x.participants.length : undefined }));
    const eslesen = katilimcilariIsle(Object.values(g || {}));
    if (eslesen) { log('Uye numaralari eslendi: ' + Object.keys(lidPn).length + ' kisi.'); eskiKayitlariDuzelt(); }
    if (!gelen.length) throw new Error('liste bos geldi');
    // Mesajdan ogrenilip toplu listede olmayan grup da kalsin.
    const eski = gruplar.filter(x => !gelen.some(y => y.id === x.id));
    gruplar = gelen.concat(eski).sort((a, b) => a.ad.localeCompare(b.ad));
    gruplar.forEach(x => { grupAdlari[x.id] = x.ad; });
    grupDeneme = 0;
    log('Grup listesi alindi: ' + gruplar.length + ' grup.');
    nabizYaz();
  } catch(e){
    const dk = GRUP_DENEME_DK[Math.min(grupDeneme, GRUP_DENEME_DK.length - 1)]; grupDeneme++;
    log('[UYARI] Grup listesi alinamadi:', (e && e.message) || e, '- ' + dk + ' dk sonra yeniden denenecek.');
    grupZaman = setTimeout(() => { if (nabiz.durum === 'bagli') gruplariTopla(); }, dk * 60000);
  }
}
setInterval(() => { if (nabiz.durum === 'bagli') gruplariTopla(); }, 6 * 3600 * 1000);
// Olaydan gelen grup adlari listeye islenir; degisen varsa nabizla yazilir (30 sn toplanir).
let adZaman = null;
function adlariIsle(l){
  let degisti = false;
  for (const x of (Array.isArray(l) ? l : [])) {
    if (!x || !x.id || !x.subject) continue;
    grupAdlari[x.id] = x.subject;
    const g = gruplar.find(y => y.id === x.id);
    if (g && g.ad !== x.subject) { g.ad = x.subject; degisti = true; }
  }
  if (degisti && !adZaman) adZaman = setTimeout(() => { adZaman = null; nabizYaz(); }, 30000);
}

// ---------------- NABIZ (ayar/whatsappDurum) ----------------
// 10 dk'da bir ve baglanti acilip kapaninca yazilir. Uygulama okuyup uyari gosterir. Numara, anahtar YAZILMAZ.
const nabiz = { durum: 'baslatiliyor', kopukBas: new Date().toISOString(), oturum: '', bas: new Date().toISOString(), sonCanli: '', canli: '' };
function nabizYaz(){
  if (!depo) return;
  depo.durumYaz({ ts: new Date().toISOString(), durum: nabiz.durum, kopukBas: nabiz.durum === 'kopuk' ? nabiz.kopukBas : '',
    oturum: nabiz.oturum, surum: BOT_SURUM, sonCanli: nabiz.sonCanli, canli: nabiz.canli, video: video ? video.nabiz() : undefined }, gruplar)
    .catch(e => log('[HATA] Nabiz yazilamadi:', (e && e.code) || (e && e.message) || e));
}
function nabizDurum(d, oturum){
  if (d === 'kopuk' && nabiz.durum !== 'kopuk') nabiz.kopukBas = new Date().toISOString();
  nabiz.durum = d; nabiz.oturum = oturum || '';
  nabizYaz();
}
setInterval(nabizYaz, 10 * 60000);

// ---------------- CANLI MESAJ BEKCISI ----------------
// Gorulen ariza: soket "acik" ama WhatsApp CANLI mesaj gondermiyor. Mesai icinde BEKCI_SAAT saat canli mesaj yoksa
// surec kapanir, baslat.bat 10 sn sonra TEMIZ acar. 12 saatte BEKCI_TAVAN deneme ise yaramazsa durur, nabiza canli:"yok".
const BEKCI_DOSYA = path.join(__dirname, 'canli-bekci.json');
const ACILIS = Date.now();
let sonCanliMs = 0;
function bekciOku(){ try { return JSON.parse(fs.readFileSync(BEKCI_DOSYA, 'utf8')) || {}; } catch(e){ return {}; } }
function bekciYaz(o){ try { fs.writeFileSync(BEKCI_DOSYA, JSON.stringify(o)); } catch(e){} }
(function(){ const b = bekciOku(); if (b.sonCanli) { sonCanliMs = b.sonCanli; nabiz.sonCanli = new Date(b.sonCanli).toISOString(); } })();
function canliGeldi(){
  const simdi = Date.now(); if (simdi - sonCanliMs < 60000) return;
  sonCanliMs = simdi; nabiz.sonCanli = new Date(simdi).toISOString();
  const eskiCanli = nabiz.canli; nabiz.canli = '';
  bekciYaz({ sonCanli: simdi, yeniden: [] });
  if (eskiCanli) nabizYaz();
}
function mesaiMi(d){ const s = d.getHours(); return MESAI_GUNLER.indexOf(d.getDay()) >= 0 && s >= MESAI_BAS && s < MESAI_BIT; }
function bekciTur(){
  if (!(BEKCI_SAAT > 0)) return;
  const d = new Date(); if (!mesaiMi(d) || nabiz.durum !== 'bagli' || nabiz.canli) return;
  const sabah = new Date(d.getFullYear(), d.getMonth(), d.getDate(), MESAI_BAS, 0, 0).getTime();
  const taban = Math.max(sonCanliMs, sabah, ACILIS);
  if (d.getTime() - taban < BEKCI_SAAT * 3600000) return;
  const b = bekciOku(), yakin = (b.yeniden || []).filter(t => d.getTime() - t < 12 * 3600000);
  if (yakin.length >= BEKCI_TAVAN) {
    nabiz.canli = 'yok'; nabizYaz();
    log('[DIKKAT] ' + BEKCI_SAAT + ' saattir canli mesaj yok ve ' + yakin.length + ' yeniden baslatma ise yaramadi; telefondan yeniden baglanmak gerekebilir.');
    return;
  }
  yakin.push(d.getTime()); bekciYaz({ sonCanli: sonCanliMs, yeniden: yakin });
  log('[BEKCI] ' + BEKCI_SAAT + ' saattir canli mesaj yok; bot temiz yeniden baslatiliyor (' + yakin.length + '/' + BEKCI_TAVAN + ').');
  setTimeout(() => process.exit(3), 1500);
}
setInterval(bekciTur, 5 * 60000);

// ---------------- TEK KOPYA KILIDI ----------------
const KILIT_DOSYA = path.join(__dirname, 'bot.kilit');
function kilitSahibiYasiyor(){
  try {
    const pid = Number(JSON.parse(fs.readFileSync(KILIT_DOSYA, 'utf8')).pid); if (!pid || pid === process.pid) return false;
    process.kill(pid, 0);
    if (process.platform === 'win32') {
      const t = require('child_process').execSync('tasklist /FI "PID eq ' + pid + '" /NH', { encoding: 'utf8', windowsHide: true });
      if (!/node\.exe/i.test(t)) return false;
    } else {
      // Mac/Linux: ayni numarayi yeniden alan baska bir surec kilidi tutmus sayilmasin.
      const t = require('child_process').execSync('ps -p ' + pid + ' -o comm=', { encoding: 'utf8' });
      if (!/node/i.test(t)) return false;
    }
    return true;
  } catch(e){ return false; }
}
process.on('SIGINT', () => process.exit(0));
process.on('SIGTERM', () => process.exit(0));
function kilitAl(){ try { fs.writeFileSync(KILIT_DOSYA, JSON.stringify({ pid: process.pid, t: Date.now() })); } catch(e){} }
process.on('exit', () => { try { if (JSON.parse(fs.readFileSync(KILIT_DOSYA, 'utf8')).pid === process.pid) fs.unlinkSync(KILIT_DOSYA); } catch(e){} });

// ---------------- QR GOSTERIMI ----------------
let qrAcildi = false, qrUyarildi = false, qrBekle = false;
async function qrGoster(qr){
  log('=== QR OKUT (Telefon > WhatsApp > Ayarlar > Bagli Cihazlar > Cihaz Bagla) ===');
  qrcodeTerminal.generate(qr, { small: true });
  try {
    const url = await QRCode.toDataURL(qr, { margin: 2, width: 360 });
    fs.writeFileSync(QR_HTML, '<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta http-equiv="refresh" content="5"><title>WhatsApp QR</title>' +
      '<style>body{font:16px Segoe UI,Arial,sans-serif;text-align:center;padding:24px;background:#fff;color:#111}</style></head><body>' +
      '<h2>Telefonda: WhatsApp &gt; Ayarlar &gt; Bagli Cihazlar &gt; Cihaz Bagla</h2><img src="' + url + '" alt="QR"><p>QR 20 sn\'de bir yenilenir; sayfa kendiliginden tazelenir.</p></body></html>', 'utf8');
    if (!qrAcildi && process.platform === 'win32') { qrAcildi = true; require('child_process').exec('start "" "' + QR_HTML + '"'); }
    // Mac: QR penceresinde (qr-baglan.command) tarayicida da ac; gizli calisirken acma.
    if (!qrAcildi && process.platform === 'darwin' && QR_PENCERE) { qrAcildi = true; require('child_process').execFile('open', [QR_HTML]); }
  } catch(e){ log('[UYARI] qr.html yazilamadi:', (e && e.message) || e); }
}
function qrTemizle(){
  try { if (fs.existsSync(QR_HTML)) fs.writeFileSync(QR_HTML, '<!doctype html><meta charset="utf-8"><title>WhatsApp QR</title><h2 style="font-family:Arial;text-align:center;padding:40px">Baglandi. Bu sayfayi kapatabilirsin.</h2>', 'utf8'); } catch(e){}
}

// ---------------- BAGLANTI ----------------
let yenidenSayac = 0, temizSayac = 0;
async function baslat(){
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
  const { version } = await fetchLatestBaileysVersion().catch(() => ({ version: undefined }));
  if (version) log('WhatsApp protokol surumu:', version.join('.'));
  sock = makeWASocket({
    version,
    auth: state,
    logger: P({ level: 'silent' }),
    syncFullHistory: false,
    markOnlineOnConnect: false,          // telefondaki bildirimler susmasin; bot cevrimici gorunmesin
    browser: [CIHAZ_ADI, 'Chrome', '1.0']
  });
  const kayitli = !!(sock.authState && sock.authState.creds && sock.authState.creds.registered);
  sock.ev.on('creds.update', saveCreds);

  if (PAIR_TEL && !kayitli && GORUNUR) {
    setTimeout(async () => {
      try {
        const kod = await sock.requestPairingCode(PAIR_TEL);
        const g = String(kod).match(/.{1,4}/g).join('-');
        log('==================================================');
        log('  ESLESTIRME KODU:  ' + g);
        log('  Telefonda: WhatsApp > Ayarlar > Bagli Cihazlar > Cihaz Bagla >');
        log('  "Telefon numarasi ile baglan" > kodu gir (birkac dakika gecerli)');
        log('==================================================');
      } catch(e) { log('[HATA] Eslestirme kodu alinamadi:', (e && e.message) || e); }
    }, 4000);
  }

  sock.ev.on('connection.update', (u) => {
    const { connection, lastDisconnect, qr } = u;
    if (qr) {
      if (GORUNUR) { if (!PAIR_TEL) qrGoster(qr); }
      else {
        if (!qrUyarildi) { qrUyarildi = true; log('[DIKKAT] Oturum yok: qr-baglan.bat calistirilip QR okutulmali. Bot 10 dk arayla bekliyor.'); }
        nabizDurum('kopuk', 'qr-gerekli');
        qrBekle = true; try { sock.end(undefined); } catch(e){}
      }
    }
    if (connection === 'open') {
      yenidenSayac = 0; temizSayac = 0; qrUyarildi = false; qrTemizle();
      nabizDurum('bagli');
      log('HAZIR. surum', BOT_SURUM);
      setTimeout(gruplariTopla, 5000);
      setTimeout(() => { gecmisTelafi().catch(() => {}); }, 60000);
      if (QR_PENCERE && !global.__qrDevir) {
        global.__qrDevir = 1;
        log('QR TAMAM. Oturum kaydedildi; bu pencere 2 dk sonra kendiliginden kapanip gizli bota devredecek. Pencereyi KAPATMA.');
        setTimeout(() => process.exit(0), 120000);
      }
    }
    if (connection === 'close') {
      const kod = lastDisconnect && lastDisconnect.error && lastDisconnect.error.output && lastDisconnect.error.output.statusCode;
      if (qrBekle) { qrBekle = false; setTimeout(baslat, 10 * 60000); return; }
      nabizDurum('kopuk', (kod === DisconnectReason.loggedOut && kayitli) ? 'kapali' : nabiz.oturum);
      if (kod === DisconnectReason.loggedOut) {
        if (!kayitli) {
          if (temizSayac >= 5) { log('[DIKKAT] Eslestirme birkac kez basarisiz oldu. Botu yeniden baslatip tekrar dene.'); return; }
          temizSayac++;
          try { fs.rmSync(AUTH_DIR, { recursive: true, force: true }); log('   yarim oturum temizlendi (' + temizSayac + ')'); } catch(e){}
          setTimeout(baslat, 3000);
          return;
        }
        log('[DIKKAT] Oturum kapatilmis (telefondan cikis yapilmis olabilir). Cozum: qr-baglan.bat');
        return;
      }
      yenidenSayac++;
      const bekle = Math.min(60000, 3000 * yenidenSayac);
      log('Baglanti koptu (' + kod + '), ' + Math.round(bekle / 1000) + ' sn sonra yeniden baglanilacak. Deneme:', yenidenSayac);
      setTimeout(baslat, bekle);
    }
  });

  /*
   * Toplu liste istegi kendisi "groups.update" yayiyor: olayda listeyi yeniden istemek dongu kuruyordu (3-4 sn'de bir
   * istek, WhatsApp "rate-overlimit"). Guncellemede yalniz gelen ad islenir; yeni gruba katilinca liste 10 dk'da en cok bir.
   */
  sock.ev.on('groups.upsert', (l) => { adlariIsle(l); gruplariToplaSonra(); });
  sock.ev.on('groups.update', (l) => { adlariIsle(l); });
  sock.ev.on('messaging-history.set', async (h) => { try { await gecmisCevap((h && h.messages) || []); } catch(e){ log('Gecmis telafi cevap hatasi:', (e && e.message) || e); } });
  sock.ev.on('messages.upsert', async (up) => {
    if (!up) return;
    for (const m of (up.messages || [])) { try { capaKaydet(m); } catch(e){} }
    // 'notify' = canli mesaj; 'append' = bot kopukken gelip yeniden baglaninca teslim edilen. IKISI DE islenir.
    if (up.type === 'notify') canliGeldi();
    if (up.type !== 'notify' && up.type !== 'append') return;
    for (const m of (up.messages || [])) {
      try {
        if (!m || !m.key) continue;
        if (up.type === 'append' && (Date.now() / 1000 - msgTs(m)) > TELAFI_GUN * 86400) continue;
        await mesajIsle(m);
      } catch(e){ log('Isleme hatasi:', (e && e.message) || e); }
    }
  });
}

// ---------------- GECMIS TELAFI (QR'siz) ----------------
// Bot bagli bir cihaz; telefondan sohbet sohbet ESKI mesaj isteyebilir. Telefon ACIK ve internete bagli olmali.
// Belge kimligi mesajdan turedigi icin ayni mesaj ikinci kez gelse ayni belgeye yazilir (mukerrer olmaz).
const TELAFI_ISTEK_TAVAN = 8, TELAFI_SOHBET_TAVAN = 150, TELAFI_ARA_MS = 2500;
const CAPA_DOSYA = path.join(__dirname, 'sohbet-capa.json');
let capa = {};
try { capa = JSON.parse(fs.readFileSync(CAPA_DOSYA, 'utf8')) || {}; } catch(e){ capa = {}; }
let capaZaman = null;
function capaYaz(){ clearTimeout(capaZaman); capaZaman = setTimeout(() => { try { fs.writeFileSync(CAPA_DOSYA, JSON.stringify(capa)); } catch(e){ log('[HATA] Capa dosyasi yazilamadi:', (e && e.message) || e); } }, 1500); }
function capaKaydet(m){
  const k = m && m.key; if (!k || !k.id || !k.remoteJid) return;
  if (durumMu(m)) return;
  const j = String(k.remoteJid), ts = msgTs(m), c = capa[j];
  if (c && c.ts <= ts) return;
  capa[j] = Object.assign({}, c || {}, { key: { remoteJid: j, id: k.id, fromMe: !!k.fromMe, participant: k.participant }, ts: ts });
  capaYaz();
}
let telafiCalisiyor = false;
async function gecmisTelafi(){
  if (!TELAFI_ACIK || telafiCalisiyor || !sock || typeof sock.fetchMessageHistory !== 'function') return;
  telafiCalisiyor = true;
  try {
    const sinir = Date.now() / 1000 - TELAFI_GUN * 86400;
    // Yalniz izlenen gruplar ve ozel sohbetler: izlenmeyen grubun gecmisi istenmez.
    const L = Object.keys(capa).filter(j => { const c = capa[j]; if (!c || c.bitti || c.ts <= sinir || (c.istek || 0) >= TELAFI_ISTEK_TAVAN) return false;
        return !/@g\.us$/i.test(j) || !!(depo && depo.durum.gruplar[j] && depo.durum.gruplar[j].izle); })
      .sort((a, b) => capa[b].ts - capa[a].ts).slice(0, TELAFI_SOHBET_TAVAN);
    if (!L.length) return;
    log('Gecmis telafi: ' + L.length + ' sohbet icin telefondan eski mesaj isteniyor (son ' + TELAFI_GUN + ' gun).');
    for (const j of L) {
      const c = capa[j]; c.istek = (c.istek || 0) + 1;
      try { await sock.fetchMessageHistory(50, c.key, c.ts * 1000); } catch(e){ log('   gecmis istegi hatasi:', (e && e.message) || e); }
      await new Promise(r => setTimeout(r, TELAFI_ARA_MS));
    }
    capaYaz();
  } finally { telafiCalisiyor = false; }
}
async function gecmisCevap(msgs){
  if (!msgs.length) return;
  const sinir = Date.now() / 1000 - TELAFI_GUN * 86400, enEski = {};
  let n = 0;
  for (const m of msgs) {
    if (!m || !m.key) continue;
    capaKaydet(m);
    const j = String(m.key.remoteJid || ''), ts = msgTs(m);
    if (!enEski[j] || ts < enEski[j]) enEski[j] = ts;
    if (durumMu(m) || ts < sinir) continue;
    await mesajIsle(m); n++;
  }
  Object.keys(enEski).forEach(j => { if (capa[j] && enEski[j] < sinir) capa[j].bitti = true; });
  capaYaz();
  log('Gecmis telafi cevabi: ' + msgs.length + ' mesaj, ' + n + ' islendi');
}
setInterval(() => { gecmisTelafi().catch(() => {}); }, 3 * 3600 * 1000);

// ---------------- SAKLAMA ----------------
// Ham kayit ayardaki gun sayisi kadar (kullanici: 30); acilista ve 6 saatte bir silinir.
async function saklamaTur(){
  if (!depo) return;
  try { const n = await depo.eskileriSil(); if (n) log('Saklama: ' + n + ' eski mesaj silindi.'); }
  catch(e){ log('[HATA] Eski mesajlar silinemedi:', (e && e.code) || (e && e.message) || e); }
}
setInterval(saklamaTur, 6 * 3600 * 1000);

process.on('unhandledRejection', e => log('[unhandledRejection]', (e && e.message) || e));
process.on('uncaughtException', e => log('[uncaughtException]', (e && e.message) || e));

let girisUyarildi = false;
(async function basla(){
  if (kilitSahibiYasiyor()) { log('[BEKLE] Baska bir bot zaten calisiyor (bot.kilit); 60 sn sonra yeniden bakilacak.'); setTimeout(basla, 60000); return; }
  // Firestore'a giris olmadan WhatsApp'a baglanilmaz: gelen mesaj yazilamaz, ayar (izlenen gruplar) bilinmez.
  try { depo = await cikis.baglan(AYAR, log); await depo.ilk; }
  catch(e){
    depo = null;
    if (!girisUyarildi) { girisUyarildi = true; log('[BEKLE] Firestore\'a girilemedi (internet, eposta/sifre ya da bot hesabi):', (e && e.code) || (e && e.message) || e, '— 60 sn arayla tekrar.'); }
    setTimeout(basla, 60000); return;
  }
  kilitAl();
  video = videoKur({ klasor: __dirname, depo, indir: videoIndir, log });
  video.tekrarDene(); setInterval(() => video.tekrarDene(), 10 * 60000);
  nabizYaz(); saklamaTur(); baslat();
})();
