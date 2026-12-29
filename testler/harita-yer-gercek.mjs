// Haberden okunan yer gerçek kipte (haritaYerVeri.ts): kapı bir kez sorulur, sonuç Firestore'dan ikinci tarayıcıya
// gelir; elle düzeltme de. Ayarlar'daki "Dene" eski ve yeni sonucu yan yana gösterir, hiçbir şey saklamaz. Emülatörle; kapı ve
// ad araması taklit, mesajlar kurgusal.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW ?? "playwright");
const ADRES = process.env.ADRES ?? "http://localhost:4173/", AUTH = "http://127.0.0.1:9099", FS = "http://127.0.0.1:8080", PROJE = "demo-trt";
const KURUCU = "adminplannersflow@gmail.com", SIFRE = "Deneme-12345";
const AYAR = { apiKey: "deneme", authDomain: "", projectId: PROJE, appId: "", emulator: { auth: AUTH, firestoreHost: "127.0.0.1", firestorePort: 8080 } };
let gec = 0, kal = 0;
const dogrula = (ad, k, ek = "") => (k ? (gec++, console.log("✓", ad)) : (kal++, console.log("✗", ad, ek)));
const baslik = { "content-type": "application/json", authorization: "Bearer owner" };
const kayit = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=deneme`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: KURUCU, password: SIFRE, returnSecureToken: true }) }).then((r) => r.json());
await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJE}/accounts:update`, { method: "POST", headers: baslik, body: JSON.stringify({ localId: kayit.localId, emailVerified: true }) });

const mesaj = (id, metin, dk) => ({ id, zaman: new Date(Date.now() - dk * 60_000).toISOString(), sohbet: "g@g.us", sohbetAdi: "kurgu", grup: true, numara: `9630000001${id.length}${dk}`, ad: "زائر", tur: "metin", metin });
const MESAJLAR = [mesaj("a", "قوات الاحتلال تقتحم بلدة قباطية وتعتقل خمسة شبان بعد مداهمة منازل عدة", 10), mesaj("b", "زلزال بقوة خمس درجات يضرب ولاية ملاطية شرقي تركيا ولا أنباء عن خسائر", 25)];
let sorulan = 0;
const CORS = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
const ayar = { saglayicilar: [{ id: "c", ad: "Claude", tur: "anthropic", model: "claude-opus-5-6", aktif: true, anahtarSonu: "1234" }], ozellikler: {}, kullanim: { haritaYer: 12 } };
let yazilan = null;
const kapi = (r) => {
  const q = r.request(), yol = new URL(q.url()).pathname;
  if (q.method() === "OPTIONS") return r.fulfill({ status: 204, headers: CORS });
  const ver = (g) => r.fulfill({ status: 200, headers: CORS, contentType: "application/json", body: JSON.stringify(g) });
  if (yol === "/durum") return ver({ ozellikler: { haritaYer: { kalan: 988, sinir: 1000 } }, yonetici: true });
  if (yol === "/ayar") {
    if (q.method() === "PUT") yazilan = q.postDataJSON();
    return ver(ayar);
  }
  if (yol === "/harita-yer") {
    const l = q.postDataJSON().haberler;
    sorulan += l.length;
    return ver({ yerler: l.map((x) => (/قباطية/.test(x.metin) ? { tur: "yerlesim", ar: "قباطية", en: "Qabatiya", iso: "PS" } : /ملاطية/.test(x.metin) ? { tur: "yerlesim", ar: "ملاطية", en: "Malatya", iso: "TR" } : { tur: "yok" })), kalan: 900 });
  }
  return r.fulfill({ status: 404, headers: CORS, contentType: "application/json", body: '{"hata":"yol"}' });
};
const t = await chromium.launch();
const gir = async () => {
  const c = await t.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: "Europe/Istanbul" });
  await c.route(/openfreemap/, (r) => r.abort());
  await c.route(/yz\.plannersflow\.net/, kapi);
  await c.route(/nominatim/, (r) => {
    const s = new URL(r.request().url()).searchParams.get("q");
    const y = /قباطية/.test(s) ? ["32.409", "35.281", "قباطية"] : /ملاطية/.test(s) ? ["38.35", "38.31", "ملاطية"] : null;
    return r.fulfill({ status: 200, headers: CORS, contentType: "application/json", body: JSON.stringify(y ? [{ lat: y[0], lon: y[1], name: y[2], category: "place", namedetails: { "name:ar": y[2] } }] : []) });
  });
  await c.addInitScript(([a, m]) => { if (!location.href.startsWith("http")) return; localStorage.setItem("trt-planlama-firebase", a); window.__waMesajlari = m; }, [JSON.stringify(AYAR), MESAJLAR]);
  const p = await c.newPage();
  await p.goto(ADRES + "#/gercek-giris");
  await p.fill("[data-gg-eposta]", KURUCU); await p.fill("[data-gg-sifre]", SIFRE); await p.click("[data-gg-giris]");
  await p.waitForSelector("header.ust", { timeout: 30000 });
  return p;
};
const olay = (p, s) => p.locator("[data-hr-olay]", { hasText: s });
const masa = async (p) => { await p.goto(ADRES + "#/harita"); await p.waitForSelector("[data-hr-olay]", { timeout: 20000 }); };

const p1 = await gir();
await masa(p1);
await olay(p1, "ملاطية /").waitFor({ timeout: 20000 }).catch(() => {});
await olay(p1, "قباطية /").waitFor({ timeout: 8000 }).catch(() => {});
dogrula("yerler okundu ve bulundu", (await olay(p1, "ملاطية / زلزال").count()) === 1 && (await olay(p1, "قباطية / قوات").count()) === 1);
dogrula("iki haber bir kez soruldu", sorulan === 2, sorulan);
await p1.waitForTimeout(1200);
const belgeler = (await fetch(`${FS}/v1/projects/${PROJE}/databases/(default)/documents/haritaYerleri`, { headers: baslik }).then((r) => r.json())).documents ?? [];
const ham = decodeURIComponent(JSON.stringify(belgeler));
dogrula("gün ve ad belgeleri yazıldı", belgeler.some((x) => /\/g-/.test(x.name)) && belgeler.some((x) => /\/k-/.test(x.name)));
dogrula("haberin metni saklanmadı", !/زلزال|تقتحم/.test(ham));

await olay(p1, "قباطية /").click();
await p1.click("[data-hr-yer-duzelt]");
await p1.fill("[data-hr-yer-formu] [data-hr-yer-ara] input", "Nablus");
await p1.locator("[data-hr-yer-formu] [data-hr-yer-sonuc]").first().click();
await p1.fill("[data-hr-yer-adi]", "مفرق قباطية");
await p1.click("[data-hr-yer-kaydet]");
await p1.waitForTimeout(1200);

const p2 = await gir();
await masa(p2);
await olay(p2, "ملاطية /").waitFor({ timeout: 15000 }).catch(() => {});
await p2.waitForTimeout(5000);
dogrula("ikinci tarayıcıda yer hazır, kapı yeniden sorulmadı", (await olay(p2, "ملاطية / زلزال").count()) === 1 && sorulan === 2, sorulan);
dogrula("elle düzeltme ikinci tarayıcıda da", (await olay(p2, "مفرق قباطية / قوات").count()) === 1);

// Ayarlar › Yapay zeka
const once = JSON.stringify((await fetch(`${FS}/v1/projects/${PROJE}/databases/(default)/documents/haritaYerleri`, { headers: baslik }).then((r) => r.json())).documents?.map((x) => x.fields));
await p2.goto(ADRES + "#/ayarlar");
await p2.waitForTimeout(1500);
await p2.locator("details", { has: p2.locator("[data-yz-ayar]") }).locator("summary").first().click();
const satir = p2.locator("[data-yz-ozellik=haritaYer]");
await satir.waitFor({ timeout: 8000 }).catch(() => {});
dogrula("ayarsızken açık, 1000 haber, küçük model", (await satir.locator("[data-yz-ozellik-acik]").isChecked()) && (await satir.locator("[data-yz-ozellik-sinir]").inputValue()) === "1000" && (await satir.locator("[data-yz-harita-model]").inputValue()) === "claude-haiku-5-5");
await satir.locator("[data-hr-dene-dugme]").click();
await p2.waitForTimeout(6000);
dogrula("18 örnek satırı", (await satir.locator("[data-hr-dene-satir]").count()) === 18);
dogrula("yeni sütunda bulunan yer", /ملاطية/.test(await satir.locator("[data-hr-dene-satir='11'] [data-hr-dene-yeni]").innerText()));
const sonra = JSON.stringify((await fetch(`${FS}/v1/projects/${PROJE}/databases/(default)/documents/haritaYerleri`, { headers: baslik }).then((r) => r.json())).documents?.map((x) => x.fields));
dogrula("deneme hiçbir şey saklamadı", once === sonra);
await p2.setViewportSize({ width: 390, height: 844 });
await p2.waitForTimeout(500);
dogrula("390 pikselde taşma yok", (await p2.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
if (process.env.GORSEL) { await satir.locator("[data-hr-dene]").scrollIntoViewIfNeeded(); await p2.screenshot({ path: `${process.env.GORSEL}/yer-dene.png` }); }
await satir.locator("[data-yz-harita-model]").selectOption("claude-sonnet-5-6");
await p2.locator("[data-yz-kaydet]").click();
await p2.waitForTimeout(800);
dogrula("model seçimi kapıya gider", yazilan?.ozellikler?.haritaYer?.model === "claude-sonnet-5-6");
await t.close();
console.log(`\n${gec} geçti, ${kal} kaldı`);
process.exit(kal ? 1 : 0);
