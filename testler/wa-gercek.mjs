// Gerçek kipte muhabir hattı mesajları: iki günlük pencereyle açılan Dünya masasından sonra yedi günlük istenince
// aradaki günler de gelmeli (önbellekteki en yeniden sonrası okunuyor, eskiler hiç gelmiyordu); asistan eksiksiz
// okumalı, sunucu yanıt vermezse söylemeli. Emülatörle ve önizlemeyle (belgeler/gercek-kip.md; giris-kodu.mjs gibi).
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const ADRES = process.env.ADRES ?? "http://localhost:4173/";
const AUTH = "http://127.0.0.1:9099", FS = "http://127.0.0.1:8080", PROJE = "demo-trt";
const KURUCU = "adminplannersflow@gmail.com", SIFRE = "Deneme-12345";
const AYAR = { apiKey: "deneme", authDomain: "", projectId: PROJE, appId: "", emulator: { auth: AUTH, firestoreHost: "127.0.0.1", firestorePort: 8080 } };
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const json = (u, g, m = "POST") => fetch(u, { method: m, headers: { "content-type": "application/json", authorization: "Bearer owner" }, body: JSON.stringify(g) }).then((r) => r.json());
const kayit = await json(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=deneme`, { email: KURUCU, password: SIFRE, returnSecureToken: true });
await json(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJE}/accounts:update`, { localId: kayit.localId, emailVerified: true });
const yaz = (id, saat, metin) => {
  const zaman = new Date(Date.now() - saat * 3600_000).toISOString();
  const m = { id, zaman, sohbet: "g1@g.us", sohbetAdi: "مجموعة تجريبية", grup: true, numara: "905000000099", ad: "تجربة", tur: "metin", metin };
  return json(`${FS}/v1/projects/${PROJE}/databases/(default)/documents/whatsappMesajlari/${id}`, { fields: { j: { stringValue: JSON.stringify(m) }, z: { timestampValue: zaman } } }, "PATCH");
};
await yaz("m1", 2, "قصف مدفعي يستهدف أطراف مدينة إدلب صباح اليوم");
await yaz("m2", 80, "مظاهرة في مدينة حلب للمطالبة بتحسين خدمات الكهرباء");
await yaz("m3", 140, "افتتاح معرض الكتاب في دمشق بمشاركة دور نشر كثيرة");

const b = await chromium.launch();
const c = await b.newContext({ viewport: { width: 1280, height: 900 } });
await c.addInitScript((a) => {
  try { localStorage.setItem("trt-planlama-firebase", a); } catch { /* about:blank */ }
  window.__asistanModeli = async (mesajlar) => {
    const son = mesajlar[mesajlar.length - 1];
    if (typeof son.content === "string") return { icerik: [{ type: "tool_use", id: "t" + Math.random(), name: "hatMesajlari", input: { saat: Number(son.content) } }] };
    window.__sonuc = son.content[0].content;
    return { icerik: [{ type: "text", text: "tamam" }] };
  };
}, JSON.stringify(AYAR));
const p = await c.newPage();
const hatalar = [];
p.on("pageerror", (e) => hatalar.push(e.message));
await p.goto(ADRES + "#/gercek-giris");
await p.fill("[data-gg-eposta]", KURUCU);
await p.fill("[data-gg-sifre]", SIFRE);
await p.click("[data-gg-giris]");
await p.waitForSelector("header.ust", { timeout: 30000 });
const sor = async (saat) => {
  await p.evaluate(() => (window.__sonuc = undefined));
  if (!(await p.locator("[data-asistan-panel]").count())) await p.click("[data-asistan-ac]");
  await p.fill("[data-asistan-yazi]", String(saat));
  await p.press("[data-asistan-yazi]", "Enter");
  await p.waitForFunction(() => window.__sonuc, null, { timeout: 25000 });
  return JSON.parse(await p.evaluate(() => window.__sonuc));
};
// Dar pencere önce: Dünya masası son iki günü dinler.
await p.goto(ADRES + "#/harita");
await p.waitForSelector("[data-hr-olay]", { timeout: 20000 });
await p.waitForTimeout(1500);
const kapsam1 = await p.evaluate(() => Number(localStorage.getItem("trt-planlama-wa-kapsam")));
ok(Date.now() - kapsam1 > 1.9 * 86_400_000 && Date.now() - kapsam1 < 2.1 * 86_400_000, "iki günlük pencere kapsamı yazıldı");
await p.goto("about:blank");
await p.goto(ADRES + "#/");
await p.waitForSelector("header.ust", { timeout: 30000 });
await p.waitForTimeout(1500);
let s = await sor(168);
ok(s.toplam === 3 && !(s.uyarilar ?? []).some((x) => x.includes("Sunucudan")), `ardından yedi gün eksiksiz (${s.toplam}/3)`);
// Yeni mesaj, önbellekten açılışta da gelir.
await yaz("m4", 0.1, "انقطاع واسع للاتصالات في مدينة درعا منذ ساعات الفجر");
await p.goto("about:blank");
await p.goto(ADRES + "#/");
await p.waitForSelector("header.ust", { timeout: 30000 });
await p.waitForTimeout(1500);
s = await sor(168);
ok(s.toplam === 4, `yeni gelen önbelleğin üstüne eklendi (${s.toplam}/4)`);
// Sunucu yok: önbellekteki okunur, eksik olabileceği söylenir.
await p.goto("about:blank");
await p.goto(ADRES + "#/");
await p.waitForSelector("header.ust", { timeout: 30000 });
await p.waitForTimeout(1500);
await c.setOffline(true);
s = await sor(168);
ok(s.toplam === 4 && (s.uyarilar ?? []).some((x) => x.includes("Sunucudan")), "bağlantı yokken önbellek ve uyarı");
await c.setOffline(false);
ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
await b.close();
console.log(`\n${gec} geçti, ${kal} kaldı`);
process.exit(kal ? 1 : 0);
