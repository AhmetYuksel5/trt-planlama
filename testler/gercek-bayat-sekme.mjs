// Uyuyan sekme (kullanıcı, 28.12.2026: kesinleşmiş plan eski şablonla yeniden kuruldu): sekme açıkken başka cihaz ertesi
// günün planını açıp onaylıyor, sekme bunu görmüyor; bir gün sonra uyanınca planı "yok" sanıyor. Sunucudaki plan aynen
// kalmalı, planın hiç olmadığı günde yine kendiliğinden açılmalı. Emülatörle (gercek-plan-birlesme.mjs gibi). Adlar kurgusal.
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
const url = (id) => `${FS}/v1/projects/${PROJE}/databases/(default)/documents/planlar/${id}`;
const oku = async (id) => { const r = await fetch(url(id), { headers: baslik }).then((x) => x.json()); return r.fields?.j ? JSON.parse(r.fields.j.stringValue) : null; };
const gun = (n) => new Date(Date.now() + 3 * 3600_000 + n * 864e5).toISOString().slice(0, 10);

const t = await chromium.launch();
const c = await t.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: "Europe/Istanbul" });
await c.addInitScript((a) => localStorage.setItem("trt-planlama-firebase", a), JSON.stringify(AYAR));
const p = await c.newPage();
await p.clock.install();
await p.goto(ADRES + "#/gercek-giris");
await p.fill("[data-gg-eposta]", KURUCU); await p.fill("[data-gg-sifre]", SIFRE); await p.click("[data-gg-giris]");
await p.waitForSelector("header.ust", { timeout: 30000 });
for (let i = 0; i < 25 && !(await oku(`nd-${gun(1)}`)); i++) await p.waitForTimeout(1000);
dogrula("yarının planı olağan açılıyor", !!(await oku(`nd-${gun(1)}`)));
// Yeniden açılış: kayıt bundan sonra yalnız değişenlerle okunur; eski zamanlı belge sekmeye ulaşmaz (bayat kayıt).
await p.reload(); await p.waitForSelector("header.ust", { timeout: 30000 }); await p.waitForTimeout(5000);
const hedef = `nd-${gun(2)}`;
const onayli = { id: hedef, tarih: gun(2), durum: "onayli", ekip: [{ gorev: "sunucu", kisiId: "kurgu" }], gorevlendirmeler: [], hazirPaketler: [], olusturan: "sistem", olusturma: "2026-01-01T00:00:00.000Z" };
await fetch(url(hedef), { method: "PATCH", headers: baslik, body: JSON.stringify({ fields: { s: { doubleValue: -5 }, j: { stringValue: JSON.stringify(onayli) }, z: { timestampValue: "2020-01-01T00:00:00Z" } } }) });
// Bir gün uyku, sonra uyanış ve on beş dakika açık kalış.
await p.clock.fastForward(24 * 3600_000); await p.waitForTimeout(4000);
await p.clock.runFor(4 * 60_000); await p.waitForTimeout(4000);
await p.clock.runFor(12 * 60_000); await p.waitForTimeout(4000);
const son = await oku(hedef);
dogrula("sunucudaki onaylı plan aynen duruyor", JSON.stringify(son) === JSON.stringify(onayli), JSON.stringify({ durum: son?.durum, ekip: son?.ekip?.length, kaynak: son?.kopyaKaynagi }));
await p.clock.fastForward(24 * 3600_000); await p.waitForTimeout(4000);
await p.clock.runFor(4 * 60_000); await p.waitForTimeout(6000);
dogrula("planı olmayan gün yine kendiliğinden açılıyor", !!(await oku(`nd-${gun(3)}`)));
await t.close();
console.log(`${gec} geçti, ${kal} kaldı`);
process.exit(kal ? 1 : 0);
