// Ekran açıldıktan sonra dinlenen koleksiyon yeniden açılışta kaybolmasın (kullanıcı: özel yayın komple gitmiş
// görünüyor): farkla okunan koleksiyonun önbellekteki belgeleri değişiklik gelmese de listeye kurulmalı.
// Emülatörle (auth 9099, firestore 8080) ve önizlemeyle (belgeler/gercek-kip.md; gercek-coklu.mjs gibi). Adlar kurgusal.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const ADRES = process.env.ADRES ?? "http://localhost:4173/";
const AUTH = "http://127.0.0.1:9099";
const FS = "http://127.0.0.1:8080";
const PROJE = "demo-trt";
const KURUCU = "adminplannersflow@gmail.com";
const SIFRE = "Deneme-12345";
const AYAR = { apiKey: "deneme", authDomain: "", projectId: PROJE, appId: "", emulator: { auth: AUTH, firestoreHost: "127.0.0.1", firestorePort: 8080 } };

let gec = 0, kal = 0;
const dogrula = (ad, kosul, ek = "") => (kosul ? (gec++, console.log("✓", ad)) : (kal++, console.log("✗", ad, ek)));
const adim = async (ad, is) => {
  try { await is(); } catch (e) { kal++; console.log("✗ adım düştü:", ad, String(e).split("\n")[0]); }
};

const kayit = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=deneme`, {
  method: "POST", headers: { "content-type": "application/json" },
  body: JSON.stringify({ email: KURUCU, password: SIFRE, returnSecureToken: true }),
}).then((r) => r.json());
await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJE}/accounts:update`, {
  method: "POST", headers: { "content-type": "application/json", authorization: "Bearer owner" },
  body: JSON.stringify({ localId: kayit.localId, emailVerified: true }),
});
const tarayici = await chromium.launch();
const bag = await tarayici.newContext({ viewport: { width: 1280, height: 900 } });
await bag.addInitScript((a) => localStorage.setItem("trt-planlama-firebase", a), JSON.stringify(AYAR));
const p = await bag.newPage();
const hata = []; p.on("pageerror", (e) => hata.push(e.message)); p.on("console", (m) => m.type() === "error" && hata.push(m.text()));
p.on("dialog", (d) => d.accept());
await p.goto(ADRES + "#/gercek-giris");
await p.fill("[data-gg-eposta]", KURUCU); await p.fill("[data-gg-sifre]", SIFRE); await p.click("[data-gg-giris]");
await p.waitForSelector("header.ust", { timeout: 30000 }); await p.waitForTimeout(3000);
const o = { id: "oz-deneme", ad: "تغطية خاصة تجريبية", tarih: "2027-01-10", hazirlik: [] };
const r = await fetch(`${FS}/v1/projects/${PROJE}/databases/(default)/documents/ozel?documentId=oz-deneme`, { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer owner" }, body: JSON.stringify({ fields: { s: { integerValue: "0" }, j: { stringValue: JSON.stringify(o) }, z: { timestampValue: new Date().toISOString() } } }) });
console.log("yazildi", r.status);
let kayip = 0;
for (const yol of ["#/ozel", "#/ozel", "#/ozel"]) {
  await p.goto("about:blank"); await p.goto(ADRES + yol); await p.waitForSelector("header.ust", { timeout: 30000 }); await p.waitForTimeout(2500);
  const var_ = await p.evaluate(() => document.body.innerText.includes("تغطية خاصة تجريبية"));
  console.log("SONUC", yol, var_);
  if (!var_) kayip++;
}
await p.goto(ADRES + "#/ozel/oz-deneme"); await p.waitForTimeout(2500);
console.log("SONUC ayrinti", (await p.locator("main").innerText()).slice(0, 120).replace(/\n/g, " | "));
console.log("HATA", hata.slice(0, 3).join(" || ").slice(0, 400));
await tarayici.close();
console.log(kayip ? `✗ özel yayın ${kayip} açılışta görünmedi` : "✓ özel yayın her yeniden açılışta yerinde");
process.exit(kayip ? 1 : 0);
