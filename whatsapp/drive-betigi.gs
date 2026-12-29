// Plannersflow · WhatsApp videoları. Kurumun Google hesabında Apps Script web uygulaması.
// Dağıtım: "Execute as: Me", "Who has access: Anyone". Kurulum: belgeler/whatsapp-video.md
// Yalnız Plannersflow'un WhatsApp botu yükleyebilir: gelen oturum belgesi Google'da doğrulanır, kimliği Plannersflow'da
// tanımlı bot hesabıyla karşılaştırılır. Video betikten geçmez; betik tek kullanımlık yükleme adresi açar.

const KOK_KLASOR = "Plannersflow · WhatsApp videoları";
// Boşsa klasör hesabın Drive'ında açılır. Ortak Drive'da dursun istenirse oradaki klasörün kimliği (adresindeki son parça).
const KOK_KLASOR_ID = "";
const SAKLAMA_GUN = 30;
const EN_BUYUK = 600 * 1024 * 1024;

// Firebase web anahtarı gizli değil (tarayıcıya giden kimlik); oturum belgesini doğrulamak için.
const FIREBASE_ANAHTARI = "AIzaSyB2HmZgg1J_kXqszuBuRAUA7vAZ_X3OyHM";
const FIREBASE_PROJE = "planners-flow-2026";
const DRIVE = "https://www.googleapis.com/drive/v3/files/";

// Kurulumda bir kez elle çalıştırılır: izinleri ister, klasörü ve her gece çalışan temizliği açar.
function kur() {
  const k = kokKlasor();
  ScriptApp.getProjectTriggers().filter((t) => t.getHandlerFunction() === "eskileriSil").forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("eskileriSil").timeBased().everyDays(1).atHour(4).create();
  console.log("Tamam. Klasör: " + k.getUrl());
}

function doPost(e) {
  try {
    const g = JSON.parse(e.postData.contents);
    if (!botMu(g.belge)) return cikti({ hata: "oturum" });
    if (g.tur === "yeni") return cikti(yeni(g));
    if (g.tur === "bitti") return cikti(bitti(g));
    return cikti({ hata: "tur" });
  } catch (x) {
    return cikti({ hata: String(x).slice(0, 200) });
  }
}

function yeni(g) {
  const boyut = Number(g.boyut);
  if (!/^video\/[\w.+-]+$/.test(String(g.mime)) || !(boyut > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(String(g.gun))) return { hata: "girdi" };
  if (boyut > EN_BUYUK) return { hata: "boyut" };
  const saklama = Number(g.saklama);
  if (saklama >= 1 && saklama <= 365) PropertiesService.getScriptProperties().setProperty("saklama", String(Math.round(saklama)));
  const klasor = altKlasor(altKlasor(kokKlasor(), temizAd(g.klasor, "Diğer")), g.gun);
  const r = UrlFetchApp.fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true", {
    method: "post",
    contentType: "application/json; charset=UTF-8",
    headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken(), "X-Upload-Content-Type": g.mime, "X-Upload-Content-Length": String(boyut) },
    payload: JSON.stringify({ name: temizAd(g.ad, "video.mp4"), parents: [klasor.getId()] }),
    muteHttpExceptions: true,
  });
  const h = r.getHeaders();
  const adres = h.Location || h.location;
  return r.getResponseCode() === 200 && adres ? { yukle: adres } : { hata: "drive " + r.getResponseCode() };
}

// Yükleme bitince paylaşım: "bağlantıyı bilen görebilir". Kurum dışarı paylaşımı kapattıysa dosya kapalı kalır, bot bunu bildirir.
function bitti(g) {
  if (!/^[\w-]{10,200}$/.test(String(g.id))) return { hata: "girdi" };
  const dosya = DriveApp.getFileById(g.id);
  if (!bizimMi(dosya)) return { hata: "yabanci" };
  try {
    dosya.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return { id: g.id, paylasim: true };
  } catch (x) {
    return { id: g.id, paylasim: false };
  }
}

// Süresi dolan gün klasörleri. Yalnız kök klasörün içinde, adı gün olan klasör; saklanması istenen video başka yere taşınır.
function eskileriSil() {
  const gun = Number(PropertiesService.getScriptProperties().getProperty("saklama")) || SAKLAMA_GUN;
  const sinir = Utilities.formatDate(new Date(Date.now() - gun * 86400000), "Europe/Istanbul", "yyyy-MM-dd");
  let n = 0;
  const hatlar = kokKlasor().getFolders();
  while (hatlar.hasNext()) {
    const gunler = hatlar.next().getFolders();
    while (gunler.hasNext()) {
      const k = gunler.next();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k.getName()) || k.getName() >= sinir) continue;
      // Çöp kutusu 30 gün daha yer kaplıyor: kalıcı silinir, olmazsa çöpe.
      const r = UrlFetchApp.fetch(DRIVE + k.getId() + "?supportsAllDrives=true", { method: "delete", headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken() }, muteHttpExceptions: true });
      if (r.getResponseCode() >= 300) k.setTrashed(true);
      n++;
    }
  }
  return n;
}

// Belge Plannersflow'un botunun mu: oturum Google'da doğrulanır, bot kimliği Plannersflow ayarından okunur.
function botMu(belge) {
  if (typeof belge !== "string" || belge.length < 100) return false;
  const r = UrlFetchApp.fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + FIREBASE_ANAHTARI, {
    method: "post",
    contentType: "application/json",
    headers: { Referer: "https://plannersflow.net/" },
    payload: JSON.stringify({ idToken: belge }),
    muteHttpExceptions: true,
  });
  if (r.getResponseCode() !== 200) return false;
  const u = JSON.parse(r.getContentText()).users;
  const uid = u && u[0] && u[0].localId;
  if (!uid) return false;
  const a = UrlFetchApp.fetch("https://firestore.googleapis.com/v1/projects/" + FIREBASE_PROJE + "/databases/(default)/documents/ayar/whatsapp?mask.fieldPaths=botUid", {
    headers: { Authorization: "Bearer " + belge },
    muteHttpExceptions: true,
  });
  if (a.getResponseCode() !== 200) return false;
  const f = JSON.parse(a.getContentText()).fields;
  return !!(f && f.botUid && f.botUid.stringValue === uid);
}

function kokKlasor() {
  return KOK_KLASOR_ID ? DriveApp.getFolderById(KOK_KLASOR_ID) : altKlasor(DriveApp.getRootFolder(), KOK_KLASOR);
}

// Aynı anda iki istek aynı klasörü iki kez açmasın.
function altKlasor(ust, ad) {
  const kilit = LockService.getScriptLock();
  kilit.waitLock(20000);
  try {
    const l = ust.getFoldersByName(ad);
    return l.hasNext() ? l.next() : ust.createFolder(ad);
  } finally {
    kilit.releaseLock();
  }
}

// Dosya bizim gün klasörlerimizden birinde mi (kök › hat › gün › dosya): bot başka dosyayı paylaşıma açtıramaz.
function bizimMi(dosya) {
  const ust = (x) => { const p = x.getParents(); return p.hasNext() ? p.next() : null; };
  const gun = ust(dosya);
  const hat = gun && ust(gun);
  const kok = hat && ust(hat);
  return !!kok && kok.getId() === kokKlasor().getId();
}

function temizAd(ad, yoksa) {
  return String(ad || "").replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").trim().slice(0, 120) || yoksa;
}

function cikti(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
