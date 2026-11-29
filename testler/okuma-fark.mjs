// Muhabirin "yalnız yenileri" okuması (kullanıcı: okumayı azalt, yalnız yenilerini okusun; Firestore okuma faturası):
// kodla açılan dış muhabir bir kez tam okuduktan sonra yeniden açılışta kendi koleksiyonlarını önbellekten kurar,
// sunucudan yalnız z'si yeni olanları ister; açıkken ve yeniden açılışta sonradan yazılan mesajı yine görür.
// Emülatörle ve önizlemeyle (belgeler/gercek-kip.md; takip-gercek.mjs gibi). Adlar kurgusal.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const ADRES = process.env.ADRES ?? "http://localhost:4173/";
const AUTH = "http://127.0.0.1:9099";
const PROJE = "demo-trt";
const KURUCU = "adminplannersflow@gmail.com";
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

const tarayici = await chromium.launch();
const hatalar = [];
const yeniSayfa = async (genislik = 1280) => {
  const etiket = genislik === 390 ? "muhabir" : "yonetici";
  const c = await tarayici.newContext({ viewport: { width: genislik, height: 900 } });
  await c.addInitScript((a) => localStorage.setItem("trt-planlama-firebase", a), JSON.stringify(AYAR));
  const p = await c.newPage();
  p.on("dialog", (d) => d.accept());
  p.on("pageerror", (e) => hatalar.push(`${etiket} ${e.message}`));
  p.on("console", (m) => m.type() === "error" && hatalar.push(`${etiket} ${m.text()}`));
  return p;
};
const gir = async (p, kim, sifre) => {
  await p.goto(ADRES + "#/gercek-giris");
  await p.fill("[data-gg-eposta]", kim);
  await p.fill("[data-gg-sifre]", sifre);
  await p.click("[data-gg-giris]");
  await p.waitForSelector("header.ust", { timeout: 30000 });
};

const yon = await yeniSayfa();
await gir(yon, KURUCU, SIFRE);
await yon.goto(ADRES + "#/organizasyon/kisiler");
await yon.click("[data-kisi-ekle-ac]");
await yon.click("[data-tur-kod]");
await yon.fill("[data-davet-ad-ar]", "رامي حسن");
await yon.fill("[data-davet-ad]", "Rami Hasan");
await yon.selectOption("[data-davet-birim]", "muhabir");
await yon.click("[data-kod-olustur]");
await yon.waitForSelector("[data-kod]", { timeout: 30000 });
const kod = await yon.getAttribute("[data-kod]", "data-kod");

const mh = await yeniSayfa(390);
await mh.goto(ADRES + `#/kod/${kod}`);
await mh.click("[data-kod-devam]");
await mh.waitForSelector("[data-kod-sifre-formu]", { timeout: 30000 });
await mh.fill("[data-kod-sifre]", "Rami-sifresi-1");
await mh.fill("[data-kod-sifre2]", "Rami-sifresi-1");
await mh.click("[data-kod-sifre-kaydet]");
await mh.waitForSelector("header.ust", { timeout: 30000 });
await mh.waitForTimeout(3000);

// Muhabir takip açar: öneriler koleksiyonunda kendi belgesi olsun.
await mh.goto(ADRES + "#/takipler");
await mh.click("[data-takip-ekle]");
await mh.fill("[data-takip-konu]", "متابعة لقياس القراءة");
await mh.click("[data-takip-kaydet]");
await mh.waitForTimeout(3000);
const tam = () => mh.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-tam-okunan:demo-trt") ?? "[]"));
const ilk = await tam();
dogrula("ilk açılış tam okudu, işaret kişiye bağlı", ilk.some((x) => /^suz:[^:]+:oneriler$/.test(x)) && ilk.some((x) => /^suz:[^:]+:hareketler$/.test(x)), JSON.stringify(ilk));
const oneriId = await mh.evaluate(() => location.hash);

// Yeniden açılış: kendi koleksiyonlarında zaman sorgusu (m + z) gitmeli.
const istekler = [];
mh.on("request", (r) => {
  if (r.url().includes("Firestore/Listen")) istekler.push(decodeURIComponent((r.postData() ?? "").replace(/\+/g, " ")));
});
await mh.reload();
await mh.waitForSelector("header.ust", { timeout: 30000 });
await mh.goto(ADRES + "#/takipler");
await mh.waitForTimeout(3000);
const govde = istekler.join("\n");
const zSorgusu = /"fieldPath":"z"/.test(govde) && /ARRAY_CONTAINS/.test(govde);
dogrula("yeniden açılışta yalnız yeniler istendi (m + z)", zSorgusu, govde.slice(0, 400));
dogrula("takip önbellekten görünüyor", (await mh.locator("text=متابعة لقياس القراءة").count()) > 0);

// Açık muhabir sayfası, yöneticinin sonradan yazdığı mesajı almalı.
await mh.locator("text=متابعة لقياس القراءة").first().click();
await mh.waitForTimeout(1500);
const takipYolu = await mh.evaluate(() => location.hash);
const id = (takipYolu.match(/oneriler\/([^/?]+)/) ?? [])[1];
dogrula("takibin sayfası açıldı", !!id, takipYolu + " " + oneriId);
await yon.goto(ADRES + `#/oneriler/${id}`);
await yon.waitForSelector("[data-mesaj-yazi]", { timeout: 20000 });
await yon.fill("[data-mesaj-yazi]", "رسالة بعد الفتح");
await yon.click("[data-mesaj-gonder]");
await mh.waitForSelector("text=رسالة بعد الفتح", { timeout: 20000 }).catch(() => {});
dogrula("açıkken gelen mesaj görüldü", (await mh.locator("text=رسالة بعد الفتح").count()) > 0);

// Muhabir kapalıyken gelen mesaj: yeniden açılışta zaman sorgusu getirmeli.
await mh.goto("about:blank");
await yon.fill("[data-mesaj-yazi]", "رسالة أثناء الغياب");
await yon.click("[data-mesaj-gonder]");
await yon.waitForTimeout(2500);
await mh.goto(ADRES + `#/oneriler/${id}`);
await mh.waitForSelector("text=رسالة أثناء الغياب", { timeout: 20000 }).catch(() => {});
dogrula("kapalıyken gelen mesaj yeniden açılışta geldi", (await mh.locator("text=رسالة أثناء الغياب").count()) > 0);
dogrula("eski mesaj da yerinde", (await mh.locator("text=رسالة بعد الفتح").count()) > 0);
// Yalnız muhabirin sayfası: yöneticide giriş kodu akışındaki liste reddi bu değişiklikten önce de vardı.
const fsHata = hatalar.filter((h) => h.startsWith("muhabir ") && /permission|failed-precondition|FirebaseError/i.test(h));
dogrula("muhabirde Firestore hatası yok", !fsHata.length, JSON.stringify(fsHata.slice(0, 5)));

await tarayici.close();
console.log(`\n${gec} geçti, ${kal} kaldı`);
process.exit(kal ? 1 : 0);
