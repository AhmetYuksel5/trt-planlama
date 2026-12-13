// Gerçek kipte plan başlıkları ayrı belgelerde, plan belgesi birleşerek yazılır (kullanıcı: Weekly'den Next Day'e aktarılan işlerin başlığı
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

// Araya giren başlıklar: (a) başka tarayıcının yazdığı ayrı başlık belgesi (aktarım gibi), (b) eski sürümdeki
// tarayıcının plan belgesinin içine yazdığı başlık. İkisi de B'nin görmediği.
// Başlıkların dosyaları (kurgusal), başka tarayıcı açmış gibi doğrudan sunucuya.
const dosyaA = "b-araya-test", dosyaB = "b-eski-test";
for (const [id, ad] of [[dosyaA, "ملف اختبار أول"], [dosyaB, "ملف اختبار ثان"]])
  await fetch(belgeUrl("basliklar", id), {
    method: "PATCH", headers: { "content-type": "application/json", authorization: "Bearer owner" },
    body: JSON.stringify({ fields: { s: { doubleValue: 0 }, j: { stringValue: JSON.stringify({ id, ad, aktif: true }) }, z: { timestampValue: new Date().toISOString() } } }),
  });
const sunucuPlan = await planOku(plan.id);
const onceBasliklar = (await belgeler("planBasliklari")).filter((x) => x.planId === plan.id);
dogrula("plan belgesi başlıksız, başlıklar ayrı belgelerde", !sunucuPlan.basliklar, JSON.stringify(Object.keys(sunucuPlan)));
const araya = { id: `${plan.id}~pb-araya-test`, pbId: "pb-araya-test", planId: plan.id, baslikId: dosyaA, muhabirler: [] };
await fetch(belgeUrl("planBasliklari", araya.id), {
  method: "PATCH", headers: { "content-type": "application/json", authorization: "Bearer owner" },
  body: JSON.stringify({ fields: { s: { doubleValue: 99999 }, j: { stringValue: JSON.stringify(araya) }, z: { timestampValue: new Date().toISOString() } } }),
});
const eskiPb = { id: "pb-eski-test", baslikId: dosyaB, muhabirler: [] };
await fetch(`${belgeUrl("planlar", plan.id)}?updateMask.fieldPaths=j`, {
  method: "PATCH", headers: { "content-type": "application/json", authorization: "Bearer owner" },
  body: JSON.stringify({ fields: { j: { stringValue: JSON.stringify({ ...sunucuPlan, basliklar: [eskiPb] }) } } }),
});
await b.waitForTimeout(1500);

// B eski haliyle planı toplantıya götürür.
await b.locator("button", { hasText: /toplantısına götür/i }).first().click();
await b.waitForTimeout(6000);
const son = await planOku(plan.id);
const sonBasliklar = (await belgeler("planBasliklari")).filter((x) => x.planId === plan.id);
dogrula("B'nin değişikliği yazıldı (toplantıda)", son.durum === "toplantida", son.durum);
dogrula("araya giren başlık belgesi yerinde", sonBasliklar.some((x) => x.id === araya.id), JSON.stringify(sonBasliklar.map((x) => x.id)));
dogrula("eski sürümün plan belgesine yazdığı başlık ayrı belgeye geçti", sonBasliklar.some((x) => x.pbId === eskiPb.id));
dogrula("plan belgesi yine başlıksız", !son.basliklar);
dogrula("planın öbür başlıkları yerinde", onceBasliklar.every((x) => sonBasliklar.some((y) => y.id === x.id)));

// A yeniden açınca iki başlık da planda.
await a.goto(ADRES + `#/nextday/${plan.id}`);
await a.reload();
await a.waitForSelector("header.ust", { timeout: 30000 });
await a.waitForTimeout(5000);
await a.evaluate(() => document.querySelectorAll("main details:not([open])").forEach((x) => (x.open = true)));
dogrula("A araya giren başlığı görüyor", (await a.locator('[data-plan-baslik="pb-araya-test"]').count()) === 1);
dogrula("A eski sürümün başlığını görüyor", (await a.locator('[data-plan-baslik="pb-eski-test"]').count()) === 1);
// Eski düzende (başlıkları belgesinin içinde) duran plan: okunur, ilk yazışta başlıkları belgelere geçer.
const eskiPlanId = "nd-2026-01-05";
const eskiPlan = { ...sunucuPlan, id: eskiPlanId, tarih: "2026-01-05", durum: "taslak", basliklar: [{ id: "pb-e1", baslikId: dosyaA, muhabirler: [] }, { id: "pb-e2", baslikId: dosyaB, muhabirler: [] }] };
await fetch(belgeUrl("planlar", eskiPlanId), {
  method: "PATCH", headers: { "content-type": "application/json", authorization: "Bearer owner" },
  body: JSON.stringify({ fields: { s: { doubleValue: 50000 }, j: { stringValue: JSON.stringify(eskiPlan) }, z: { timestampValue: new Date().toISOString() } } }),
});
await a.goto(ADRES + `#/nextday/${eskiPlanId}`);
await a.reload();
await a.waitForSelector("header.ust", { timeout: 30000 });
await a.waitForTimeout(5000);
await a.evaluate(() => document.querySelectorAll("main details:not([open])").forEach((x) => (x.open = true)));
dogrula("eski düzendeki planın başlıkları görünüyor", (await a.locator('[data-plan-baslik="pb-e1"]').count()) === 1 && (await a.locator('[data-plan-baslik="pb-e2"]').count()) === 1);
await a.locator("button", { hasText: /toplantısına götür/i }).first().click();
await a.waitForTimeout(5000);
const tasinan = (await belgeler("planBasliklari")).filter((x) => x.planId === eskiPlanId).map((x) => x.pbId).sort();
dogrula("ilk yazışta başlıkları ayrı belgelere geçti", JSON.stringify(tasinan) === '["pb-e1","pb-e2"]', JSON.stringify(tasinan));
const eskiSon = await planOku(eskiPlanId);
dogrula("eski plan belgesi başlıksız yazıldı", !eskiSon.basliklar && eskiSon.durum === "toplantida", JSON.stringify(eskiSon.basliklar));
await a.reload();
await a.waitForSelector("header.ust", { timeout: 30000 });
await a.waitForTimeout(4000);
await a.evaluate(() => document.querySelectorAll("main details:not([open])").forEach((x) => (x.open = true)));
dogrula("taşındıktan sonra başlıklar yine görünüyor", (await a.locator('[data-plan-baslik="pb-e1"]').count()) === 1 && (await a.locator('[data-plan-baslik="pb-e2"]').count()) === 1);

// Sıra ve çıkarma ayrı belgelerde: pb-e1 aşağı, sonra plandan çıkar.
const ham = async (kol) => {
  const r = await fetch(`${FS}/v1/projects/${PROJE}/databases/(default)/documents/${kol}?pageSize=500`, { headers: { authorization: "Bearer owner" } }).then((x) => x.json());
  return r.documents ?? [];
};
const menuSec = async (pb, madde) => {
  await a.locator(`[data-plan-baslik="${pb}"] button[aria-haspopup="menu"]`).first().click();
  await a.waitForTimeout(300);
  await a.locator(`[${madde}]`).first().evaluate((el) => el.click());
};
await menuSec("pb-e1", "data-baslik-asagi");
await a.waitForTimeout(3000);
const sira = (await ham("planBasliklari"))
  .filter((b) => !b.fields?.silindi?.booleanValue && JSON.parse(b.fields.j.stringValue).planId === eskiPlanId)
  .sort((x, y) => (x.fields.s.doubleValue ?? Number(x.fields.s.integerValue)) - (y.fields.s.doubleValue ?? Number(y.fields.s.integerValue)))
  .map((b) => JSON.parse(b.fields.j.stringValue).pbId);
dogrula("aşağı taşıma belgelerin sırasında", JSON.stringify(sira) === '["pb-e2","pb-e1"]', JSON.stringify(sira));
dogrula("taşımada plan belgesi başlıksız kaldı", !(await planOku(eskiPlanId)).basliklar);
await menuSec("pb-e1", "data-baslik-cikar");
await a.waitForTimeout(3000);
const e1 = (await ham("planBasliklari")).find((b) => b.name.endsWith(encodeURIComponent(`${eskiPlanId}~pb-e1`)) || b.name.endsWith(`${eskiPlanId}~pb-e1`));
dogrula("çıkarılan başlığın belgesi silindi işaretli", !!e1?.fields?.silindi?.booleanValue, JSON.stringify(e1?.fields ?? null).slice(0, 200));
await a.reload();
await a.waitForSelector("header.ust", { timeout: 30000 });
await a.waitForTimeout(4000);
await a.evaluate(() => document.querySelectorAll("main details:not([open])").forEach((x) => (x.open = true)));
dogrula("çıkarılan başlık yeniden açılışta yok, öbürü yerinde", (await a.locator('[data-plan-baslik="pb-e1"]').count()) === 0 && (await a.locator('[data-plan-baslik="pb-e2"]').count()) === 1);
dogrula("sayfa hatası yok", hatalar.length === 0, hatalar.join(" | "));

await tarayici.close();
console.log(`\n${gec} geçti, ${kal} kaldı`);
process.exit(kal ? 1 : 0);
