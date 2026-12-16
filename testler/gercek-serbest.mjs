// Serbest belgede aynı anda yazma, gerçek kipte (kullanıcı: Google Drive'daki mantık, kimin çalıştığı metin üzerinde görünsün).
// İki ayrı tarayıcı aynı planın belgesini açar, ikisi aynı anda yazar: ikisinin yazdığı da iki tarafta ve sunucuda
// kalır (Yjs birleştirmesi; son yazan öbürünü ezmez), öbür yazanın imleci ve rozeti görünür.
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
const belgeler = async (kol) => {
  const r = await fetch(`${FS}/v1/projects/${PROJE}/databases/(default)/documents/${kol}?pageSize=500`, { headers: { authorization: "Bearer owner" } }).then((x) => x.json());
  return (r.documents ?? []).filter((b) => !b.fields?.silindi?.booleanValue).map((b) => JSON.parse(b.fields?.j?.stringValue ?? "{}"));
};

const tarayici = await chromium.launch();
const hatalar = [];
const yeniSayfa = async () => {
  const c = await tarayici.newContext({ viewport: { width: 1280, height: 900 } });
  await c.addInitScript((a) => { localStorage.setItem("trt-planlama-firebase", a); localStorage.setItem("trt-planlama-nd-gorunum", "serbest"); }, JSON.stringify(AYAR));
  const p = await c.newPage();
  p.on("dialog", (d) => d.accept());
  p.on("pageerror", (e) => hatalar.push(e.message));
  return p;
};
const gir = async (p) => {
  await p.goto(ADRES + "#/gercek-giris");
  await p.fill("[data-gg-eposta]", KURUCU);
  await p.fill("[data-gg-sifre]", SIFRE);
  await p.click("[data-gg-giris]");
  await p.waitForSelector("header.ust", { timeout: 30000 });
};

const a = await yeniSayfa();
await gir(a);
let plan;
for (let i = 0; i < 30 && !plan; i++) {
  await a.waitForTimeout(1000);
  plan = (await belgeler("planlar")).find((x) => x.durum === "taslak");
}
dogrula("yarının planı açıldı", !!plan);
await a.goto(ADRES + `#/nextday/${plan.id}`);
await a.waitForSelector("[data-sb-duzenleyici]", { timeout: 30000 });
await a.waitForTimeout(3000);
dogrula("belge kuruldu ve sunucuya yazıldı", (await belgeler("serbestBelgeler")).some((x) => x.planId === plan.id && x.yjs));

const b = await yeniSayfa();
await gir(b);
await b.goto(ADRES + `#/nextday/${plan.id}`);
await b.waitForSelector("[data-sb-duzenleyici]", { timeout: 30000 });
await b.waitForTimeout(3000);

// İkisi aynı anda: A ilk satıra, B ikinci satıra yazar.
const yaz = async (p, metin, sira) => {
  await p.locator("[data-sb-duzenleyici] > *").nth(sira).click();
  await p.keyboard.press("End");
  await p.keyboard.press("Enter");
  await p.keyboard.type(metin, { delay: 20 });
};
await Promise.all([yaz(a, "بالتزامن ألف", 0), yaz(b, "بالتزامن باء", 0)]);
await Promise.all([yaz(a, "سطر ثان من ألف", 2), yaz(b, "سطر ثان من باء", 3)]);
// Metin imleç etiketleri olmadan (etikette yazanın adı var).
const metni = (p) => p.evaluate(() => { const k = document.querySelector("[data-sb-duzenleyici]").cloneNode(true); k.querySelectorAll(".collaboration-carets__caret").forEach((x) => x.remove()); return k.innerText; });
let ma = "", mb = "";
for (let i = 0; i < 20; i++) {
  await a.waitForTimeout(1000);
  ma = await metni(a);
  mb = await metni(b);
  if (["ألف", "باء"].every((x) => ma.includes(`بالتزامن ${x}`) && mb.includes(`بالتزامن ${x}`) && ma.includes(`سطر ثان من ${x}`) && mb.includes(`سطر ثان من ${x}`))) break;
}
for (const x of ["بالتزامن ألف", "بالتزامن باء", "سطر ثان من ألف", "سطر ثان من باء"]) {
  dogrula(`A'da: ${x}`, ma.includes(x));
  dogrula(`B'de: ${x}`, mb.includes(x));
}
dogrula("iki taraf aynı belge", ma === mb, `\nA: ${ma.slice(0, 200)}\nB: ${mb.slice(0, 200)}`);
// Sunucudaki belge: yeni açan üçüncü tarayıcı ikisini de görür.
await a.waitForTimeout(2000);
const c3 = await yeniSayfa();
await gir(c3);
await c3.goto(ADRES + `#/nextday/${plan.id}`);
await c3.waitForSelector("[data-sb-duzenleyici]", { timeout: 30000 });
await c3.waitForTimeout(3000);
const m3 = await metni(c3);
dogrula("sunucudaki belgede ikisinin yazdığı da var", ["بالتزامن ألف", "بالتزامن باء", "سطر ثان من ألف", "سطر ثان من باء"].every((x) => m3.includes(x)));

// Öbür yazanlar: rozet ve imleç (adıyla).
await a.locator("[data-sb-duzenleyici] p").first().click();
await b.locator("[data-sb-duzenleyici] p").nth(1).click();
await a.waitForTimeout(4000);
dogrula("A'da öbür yazanların rozeti", (await a.locator("[data-sb-yazan]").count()) >= 1);
dogrula("A'da B'nin imleci metnin üstünde", (await a.locator(".collaboration-carets__caret").count()) >= 1);
dogrula("imlecin üstünde ad", ((await a.locator(".collaboration-carets__label").first().innerText().catch(() => "")) || "").length > 0);
const varliklar = (await belgeler("serbestVarliklar")).filter((x) => x.planId === plan.id);
dogrula("varlık kayıtları sekme başına", varliklar.length >= 2, String(varliklar.length));
// Satır kayda düğmeyle (kullanıcı: bağları elle yapalım): üç tarayıcı açıkken A'nın yazıp kaydettiği gelişme, üstündeki
// başlıkla birlikte tek kez kayda geçer; öbür tarayıcıda satır aynı kayda bağlı görünür.
await a.locator("[data-sb-duzenleyici]").click();
await a.keyboard.press("Control+End");
await a.keyboard.press("Enter");
await a.locator("[data-sb-bicim=tur]").selectOption("h3");
await a.keyboard.type("ملف التزامن المشترك", { delay: 10 });
await a.keyboard.press("Enter");
await a.locator("[data-sb-bicim=tur]").selectOption("p");
await a.keyboard.type("أنقرة / تطور كتب في متصفح واحد ويجب أن يسجل مرة واحدة فقط", { delay: 10 });
await a.waitForTimeout(3000);
dogrula("basmadan kayıt açılmadı", !(await belgeler("gelismeler")).some((x) => x.planId === plan.id && x.metin?.startsWith("تطور كتب في متصفح واحد")));
await a.locator("[data-sb-kaydet=gelisme]").click();
let gs = [];
for (let i = 0; i < 25; i++) {
  await a.waitForTimeout(1000);
  gs = (await belgeler("gelismeler")).filter((x) => x.planId === plan.id && x.metin?.startsWith("تطور كتب في متصفح واحد"));
  if (gs.length) break;
}
await a.waitForTimeout(5000);
gs = (await belgeler("gelismeler")).filter((x) => x.planId === plan.id && x.metin?.startsWith("تطور كتب في متصفح واحد"));
dogrula("yazılan gelişme bir kez kayda geçti", gs.length === 1, String(gs.length));
const pbler = (await belgeler("planBasliklari")).filter((x) => x.planId === plan.id);
const havuz = await belgeler("basliklar");
const ayniAd = havuz.filter((x) => x.ad === "ملف التزامن المشترك");
dogrula("başlık havuza bir kez girdi", ayniAd.length === 1, String(ayniAd.length));
dogrula("gelişme başlığının altında", !!gs[0] && pbler.some((x) => (x.pbId ?? x.id) === gs[0].planBaslikId && x.baslikId === ayniAd[0]?.id));
const bBag = await b.locator(`[data-sb-duzenleyici] p[data-bag='g:${gs[0]?.id}']`).count();
dogrula("öbür tarayıcıda satır aynı kayda bağlı", bBag === 1);
// PKG önerisi (3. aşama): tanınan satırdaki ✓ taslak paketi gerçek kayda bir kez açar, satır ona bağlanır.
await a.locator("[data-sb-duzenleyici]").click();
await a.keyboard.press("Control+End");
await a.keyboard.press("Enter");
await a.keyboard.type("أنقرة / تقرير في الوضع الحقيقي PKG", { delay: 10 });
await a.keyboard.press("Escape");
await a.locator("[data-sb-duzenleyici] h3").first().click();
const oneriSatir = a.locator("[data-sb-duzenleyici] p.sb-pkg-oneri", { hasText: "تقرير في الوضع الحقيقي" });
await oneriSatir.waitFor({ timeout: 15000 }).catch(() => {});
dogrula("gerçek kipte PKG önerisi", (await oneriSatir.count()) === 1);
await oneriSatir.locator("[data-sb-pkg-onayla]").click().catch(() => {});
let pk = [];
for (let i = 0; i < 20 && !pk.length; i++) {
  await a.waitForTimeout(1000);
  pk = (await belgeler("paketler")).filter((x) => x.planId === plan.id && x.baslik === "تقرير في الوضع الحقيقي");
}
await a.waitForTimeout(4000);
pk = (await belgeler("paketler")).filter((x) => x.planId === plan.id && x.baslik === "تقرير في الوضع الحقيقي");
dogrula("✓ taslak paketi bir kez açtı", pk.length === 1 && pk[0].durum === "taslak", String(pk.length));
dogrula("öbür tarayıcıda satır pakete bağlı", (await b.locator(`[data-sb-duzenleyici] p[data-bag="p:${pk[0]?.id}"]`).count()) === 1);
dogrula("sayfa hatası yok", hatalar.length === 0, hatalar.join(" | "));
console.log(`\n${gec} geçti, ${kal} kaldı`);
await tarayici.close();
process.exit(kal ? 1 : 0);
