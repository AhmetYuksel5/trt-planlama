// Gerçek kipte plan belgesi birleşerek yazılır (kullanıcı: Weekly'den Next Day'e aktarılan işlerin başlığı
// plandan düştü, "Başlığı kaybolmuş 12 kayıt"). Plan tek belge; eski haliyle yazan tarayıcı araya girmiş
// başlığı siliyordu. Bayat tarayıcı (B): dinleme kanalı kesik, araya sunucuya bir başlık yazılır (aktarım
// gibi), B planı toplantıya götürür. Sunucuda hem B'nin değişikliği hem araya giren başlık kalmalı.
// Emülatörle (auth 9099, firestore 8080) ve önizlemeyle (belgeler/gercek-kip.md). Adlar kurgusal.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW ?? "playwright");

const ADRES = process.env.ADRES ?? "http://localhost:4173/";
const AUTH = "http://127.0.0.1:9099";
const FS = "http://127.0.0.1:8080";
const PROJE = "demo-trt";
const KURUCU = "adminplannersflow@gmail.com"; // firebase-ayar.ts → kurucu
const SIFRE = "Deneme-12345";
const AYAR = { apiKey: "deneme", authDomain: "", projectId: PROJE, appId: "", emulator: { auth: AUTH, firestoreHost: "127.0.0.1", firestorePort: 8080 } };

let gec = 0, kal = 0;
const dogrula = (ad, kosul, ek = "") => (kosul ? (gec++, console.log("✓", ad)) : (kal++, console.log("✗", ad, ek)));

const kayit = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=deneme`, {
  method: "POST", headers: { "content-type": "application/json" },
  body: JSON.stringify({ email: KURUCU, password: SIFRE, returnSecureToken: true }),
}).then((r) => r.json());
await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJE}/accounts:update`, {
  method: "POST", headers: { "content-type": "application/json", authorization: "Bearer owner" },
  body: JSON.stringify({ localId: kayit.localId, emailVerified: true }),
});
const belgeUrl = (kol, id) => `${FS}/v1/projects/${PROJE}/databases/(default)/documents/${kol}/${encodeURIComponent(id)}`;
const belgeler = async (kol) => {
  const r = await fetch(`${FS}/v1/projects/${PROJE}/databases/(default)/documents/${kol}?pageSize=500`, { headers: { authorization: "Bearer owner" } }).then((x) => x.json());
  return (r.documents ?? []).filter((b) => !b.fields?.silindi?.booleanValue).map((b) => JSON.parse(b.fields?.j?.stringValue ?? "{}"));
};
const planOku = async (id) => {
  const r = await fetch(belgeUrl("planlar", id), { headers: { authorization: "Bearer owner" } }).then((x) => x.json());
  return JSON.parse(r.fields.j.stringValue);
};

const tarayici = await chromium.launch();
const hatalar = [];
const yeniSayfa = async () => {
  const c = await tarayici.newContext({ viewport: { width: 1280, height: 900 } });
  await c.addInitScript((a) => localStorage.setItem("trt-planlama-firebase", a), JSON.stringify(AYAR));
  const p = await c.newPage();
  p.on("dialog", (d) => d.accept());
  p.on("pageerror", (e) => hatalar.push(e.message));
  return { p, c };
};
const gir = async (p) => {
  await p.goto(ADRES + "#/gercek-giris");
  await p.fill("[data-gg-eposta]", KURUCU);
  await p.fill("[data-gg-sifre]", SIFRE);
  await p.click("[data-gg-giris]");
  await p.waitForSelector("header.ust", { timeout: 30000 });
};

// A kurulumu yapar, sistem yarının planını açar.
const { p: a } = await yeniSayfa();
await gir(a);
let plan;
for (let i = 0; i < 30 && !plan; i++) {
  await a.waitForTimeout(1000);
  plan = (await belgeler("planlar")).find((x) => x.durum === "taslak");
}
dogrula("yarının planı açıldı", !!plan);

// B aynı planı açar, sonra dinlemesi kesilir (bayat).
const { p: b, c: bc } = await yeniSayfa();
await gir(b);
await b.goto(ADRES + `#/nextday/${plan.id}`);
await b.waitForSelector("text=Taslak", { timeout: 20000 }).catch(() => {});
await b.waitForTimeout(2000);
await bc.route(/Listen\/channel/, (r) => r.abort());
await b.evaluate(() => window.dispatchEvent(new Event("offline")));
await b.waitForTimeout(500);
await b.evaluate(() => window.dispatchEvent(new Event("online")));
await b.waitForTimeout(3000);

// Araya giren başlık (aktarım gibi): sunucuya doğrudan.
const sunucuPlan = await planOku(plan.id);
const araya = { id: "pb-araya-test", baslikId: "b-araya-test", muhabirler: [] };
await fetch(`${belgeUrl("planlar", plan.id)}?updateMask.fieldPaths=j`, {
  method: "PATCH", headers: { "content-type": "application/json", authorization: "Bearer owner" },
  body: JSON.stringify({ fields: { j: { stringValue: JSON.stringify({ ...sunucuPlan, basliklar: [...sunucuPlan.basliklar, araya] }) } } }),
});
await b.waitForTimeout(1500);

// B eski haliyle planı toplantıya götürür.
await b.locator("button", { hasText: /toplantısına götür/i }).first().click();
await b.waitForTimeout(6000);
const son = await planOku(plan.id);
dogrula("B'nin değişikliği yazıldı (toplantıda)", son.durum === "toplantida", son.durum);
dogrula("araya giren başlık plandan düşmedi", son.basliklar.some((x) => x.id === araya.id), JSON.stringify(son.basliklar.map((x) => x.id)));
dogrula("planın öbür başlıkları yerinde", sunucuPlan.basliklar.every((x) => son.basliklar.some((y) => y.id === x.id)));
dogrula("sayfa hatası yok", hatalar.length === 0, hatalar.join(" | "));

await tarayici.close();
console.log(`\n${gec} geçti, ${kal} kaldı`);
process.exit(kal ? 1 : 0);
