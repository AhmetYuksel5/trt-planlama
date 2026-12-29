// WhatsApp videosu Drive'a (kullanıcı): botun video modülü (whatsapp/video.js) ve kurumun Apps Script betiği
// (whatsapp/drive-betigi.gs) birlikte, sahte Google hizmetleriyle. Ağ ve Baileys yok.  node testler/whatsapp-video.mjs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { Readable } from "node:stream";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { videoKur } = require("../whatsapp/video.js");
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

// --- Sahte Google ---
let sayac = 0;
const dugum = (ad, ust, klasor) => {
  const d = { ad, ust, kimlik: `kimlik-${++sayac}-xxxx`, cocuk: [], klasor, silindi: false };
  const l = (x) => { let i = 0; return { hasNext: () => i < x.length, next: () => x[i++] }; };
  Object.assign(d, {
    getId: () => d.kimlik, getName: () => d.ad, getUrl: () => "https://drive/" + d.ad,
    getFolders: () => l(d.cocuk.filter((x) => x.klasor && !x.silindi)),
    getFoldersByName: (a) => l(d.cocuk.filter((x) => x.klasor && x.ad === a && !x.silindi)),
    createFolder: (a) => dugum(a, d, true), getParents: () => l(d.ust ? [d.ust] : []),
    setTrashed: () => (d.silindi = true),
    setSharing: () => { if (paylasimKapali) throw new Error("policy"); d.acik = true; },
  });
  ust?.cocuk.push(d);
  hepsi.set(d.kimlik, d);
  return d;
};
const hepsi = new Map();
let paylasimKapali = false, botUid = "bot-1", internet = true;
const kok = dugum("My Drive", null, true);
const BELGE = "b".repeat(200), BASKA = "x".repeat(200);
const oturumlar = new Map();
const yanit = (kod, o, h = {}) => ({ getResponseCode: () => kod, getContentText: () => JSON.stringify(o), getHeaders: () => h });
const ozellik = {}, tetikler = [];
const gs = vm.createContext({
  console: { log() {} }, JSON, Date, String, Number, Math,
  DriveApp: { getRootFolder: () => kok, getFolderById: (i) => hepsi.get(i), getFileById: (i) => { const f = hepsi.get(i); if (!f) throw new Error("yok"); return f; }, Access: {}, Permission: {} },
  ScriptApp: { getOAuthToken: () => "jeton", getProjectTriggers: () => tetikler, deleteTrigger: (t) => tetikler.splice(tetikler.indexOf(t), 1), newTrigger: (f) => { const z = { timeBased: () => z, everyDays: () => z, atHour: () => z, create: () => tetikler.push({ getHandlerFunction: () => f }) }; return z; } },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  PropertiesService: { getScriptProperties: () => ({ setProperty: (a, b) => (ozellik[a] = b), getProperty: (a) => ozellik[a] ?? null }) },
  Utilities: { formatDate: (d) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(d) },
  ContentService: { MimeType: { JSON: 1 }, createTextOutput: (x) => ({ setMimeType: () => x }) },
  UrlFetchApp: {
    fetch: (u, s = {}) => {
      if (u.includes("accounts:lookup")) return yanit(200, { users: [{ localId: JSON.parse(s.payload).idToken === BELGE ? "bot-1" : "personel" }] });
      if (u.includes("firestore")) return yanit(200, { fields: { botUid: { stringValue: botUid } } });
      if (u.includes("/upload/drive/")) { const id = `o${++sayac}`; oturumlar.set(id, { ...JSON.parse(s.payload), boyut: s.headers["X-Upload-Content-Length"] }); return yanit(200, {}, { Location: `https://www.googleapis.com/upload/drive/v3/files?upload_id=${id}` }); }
      if (s.method === "delete") { hepsi.get(u.match(/files\/([^?]+)/)[1]).silindi = "kalici"; return yanit(204, {}); }
      throw new Error("beklenmeyen " + u);
    },
  },
});
vm.runInContext(fs.readFileSync(new URL("../whatsapp/drive-betigi.gs", import.meta.url), "utf8"), gs);
const ADRES = "https://script.google.com/a/macros/kurum.example/s/abc_1/exec";
const doPost = (g) => JSON.parse(gs.doPost({ postData: { contents: JSON.stringify(g) } }));
let putSay = 0, putKes = false;
const getir = async (u, s) => {
  if (!internet) throw new Error("fetch failed");
  if (u === ADRES) return new Response(gs.doPost({ postData: { contents: s.body } }));
  putSay++;
  if (putKes) return new Response("{}", { status: 503 });
  const o = oturumlar.get(u.split("upload_id=")[1]);
  const b = Buffer.from(await s.body.arrayBuffer());
  if (String(b.length) !== o.boyut) return new Response("{}", { status: 400 });
  const f = dugum(o.name, hepsi.get(o.parents[0]), false);
  f.icerik = b.toString();
  return Response.json({ id: f.kimlik });
};

// --- Bot ---
const klasor = fs.mkdtempSync(path.join(os.tmpdir(), "wa-video-"));
const yazilan = {}, log = [];
const depo = { durum: { videoAdresi: ADRES, saklamaGun: 30 }, belge: async () => BELGE, videoYaz: async (i, d) => { yazilan[i] = d; return true; }, videoKlasoru: (m) => (m.sohbet === "g1" ? "السودان" : m.sohbetAdi) };
const kurVideo = () => videoKur({ klasor, depo, log: (...x) => log.push(x.join(" ")), getir, indir: async (m) => { if (m.bozuk) throw new Error("410"); return Readable.from([Buffer.from("video-"), Buffer.from(m.id)]); } });
let v = kurVideo();
const kayit = (ek) => ({ grup: true, giden: false, sohbet: "g1", sohbetAdi: "مراسلو", ad: "كاتب/تجريبي", zaman: "2026-12-29T22:30:00.000Z", ...ek });
const bilgi = { mime: "video/mp4", boyut: 10 };
const ID = (n) => String(n).repeat(24).slice(0, 24);

await v.ekle(ID("a"), { id: "a" }, kayit(), bilgi);
let f = hepsi.get(yazilan[ID("a")]);
ok(f?.icerik === "video-a" && f.acik, "video Drive'da, bağlantıyı bilen açabilir");
ok(f?.ust.ad === "2026-12-30" && f.ust.ust.ad === "السودان" && f.ust.ust.ust.ad === "Plannersflow · WhatsApp videoları", "hat / gün (İstanbul) klasöründe");
ok(/^01\.30 كاتب_تجريبي \S+\.mp4$/.test(f?.ad), "dosya adı saat ve gönderen: " + f?.ad);
ok(fs.readdirSync(path.join(klasor, "videolar")).length === 0 && v.bilinen(ID("a")) === yazilan[ID("a")], "yerel kopya silindi, kimlik hatırlanıyor");
v = kurVideo();
ok(v.ekle(ID("a"), { id: "a" }, kayit(), bilgi) === null && v.bilinen(ID("a")), "yeniden başlayınca aynı video ikinci kez yüklenmez");
ok(v.ekle(ID("b"), {}, kayit({ grup: false }), bilgi) === null && v.ekle(ID("b"), {}, kayit({ giden: true }), bilgi) === null && v.ekle(ID("b"), {}, kayit(), null) === null, "özel sohbet, bizim gönderdiğimiz ve video olmayan alınmaz");
ok(v.ekle(ID("b"), {}, kayit(), { mime: "video/mp4", boyut: 900 * 1024 * 1024 }) === null, "çok büyük video alınmaz");
depo.durum.videoAdresi = "";
ok(v.ekle(ID("b"), { id: "b" }, kayit(), bilgi) === null, "adres girilmemişse hiçbir şey inmez");
depo.durum.videoAdresi = ADRES;
await v.ekle(ID("c"), { id: "c", bozuk: true }, kayit(), bilgi);
ok(!yazilan[ID("c")] && v.nabiz().bekleyen === 0, "inmeyen video sırayı tıkamaz");

// Kesinti: dosya durur, sonra gider
internet = false;
await v.ekle(ID("d"), { id: "d" }, kayit(), bilgi);
ok(!yazilan[ID("d")] && v.nabiz().bekleyen === 1 && v.nabiz().hata, "internet yokken bekler, nedeni nabızda");
internet = true; v = kurVideo(); await v.tekrarDene();
ok(hepsi.get(yazilan[ID("d")])?.icerik === "video-d" && v.nabiz().bekleyen === 0 && !v.nabiz().hata, "yeniden başlayınca kaldığı yerden yüklenir");
putKes = true; await v.ekle(ID("e"), { id: "e" }, kayit(), bilgi); putKes = false;
const eskiYaz = depo.videoYaz; depo.videoYaz = async () => { throw new Error("firestore"); };
await v.tekrarDene(); const once = putSay; depo.videoYaz = eskiYaz; await v.tekrarDene();
ok(yazilan[ID("e")] && putSay === once, "yüklenmiş dosya kayıt hatasında ikinci kez yüklenmez");
paylasimKapali = true; await v.ekle(ID("f"), { id: "f" }, kayit(), bilgi); paylasimKapali = false;
ok(yazilan[ID("f")] && v.nabiz().hata === "paylasim", "kurum dışarı paylaşımı kapattıysa söylenir");
await Promise.all(["1", "2", "3"].map((n) => v.ekle(ID(n), { id: n }, kayit({ sohbet: "g2" }), bilgi)));
ok(["1", "2", "3"].every((n) => hepsi.get(yazilan[ID(n)]).icerik === "video-" + n && hepsi.get(yazilan[ID(n)]).ust.ust.ad === "مراسلو"), "art arda gelenler sırayla; hattı olmayan grup kendi adıyla");

// Betik: yetki, girdi, silme
ok(doPost({ belge: BASKA, tur: "yeni" }).hata === "oturum" && doPost({ tur: "bitti" }).hata === "oturum", "bot olmayan (personel de) yükleyemez");
ok(doPost({ belge: BELGE, tur: "yeni", mime: "text/html", boyut: 5, gun: "2026-12-29" }).hata === "girdi", "video olmayan reddedilir");
const yabanci = dugum("ozel.pdf", kok, false);
ok(doPost({ belge: BELGE, tur: "bitti", id: yabanci.kimlik }).hata === "yabanci" && !yabanci.acik, "bot hesabın başka dosyasını paylaşıma açtıramaz");
const ana = kok.cocuk.find((x) => x.ad.startsWith("Plannersflow")), hat = ana.cocuk[0];
const gun = (n) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date(Date.now() - n * 864e5));
const eski = dugum(gun(31), hat, true), sinirda = dugum(gun(30), hat, true), sakla = dugum("Saklanacaklar", hat, true);
gs.kur(); gs.kur();
ok(tetikler.length === 1, "kur() ikinci kez çalışınca temizlik çiftlenmez");
gs.eskileriSil();
ok(eski.silindi === "kalici" && !sinirda.silindi && !sakla.silindi && !kok.cocuk.some((x) => x.silindi), "30 günü dolan gün klasörü kalıcı silinir, öbürleri ve başka klasör kalır");
fs.rmSync(klasor, { recursive: true, force: true });
console.log(`\n${gec} geçti, ${kal} kaldı`);
process.exit(kal ? 1 : 0);
