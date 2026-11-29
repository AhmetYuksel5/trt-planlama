// Giriş kodu uçtan uca (src/girisKodu.ts): yönetici kod verir, kişi kodla girip şifresini belirler,
// kullanıcı adıyla yeniden girer; kullanılmış kod girmez; şifresini unutana yeni kod kaydı yeni hesaba taşır.
// Firebase emülatörüyle (auth + firestore, depodaki kurallar) ve önizlemeyle çalışır; çalıştırma
// belgeler/gercek-kip.md'de. Adlar kurgusal.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const ADRES = process.env.ADRES ?? "http://localhost:4173/";
const AUTH = "http://127.0.0.1:9099";
const PROJE = "demo-trt";
const KURUCU = "adminplannersflow@gmail.com";
const SIFRE = "Deneme-12345";
const AYAR = { apiKey: "deneme", authDomain: "", projectId: PROJE, appId: "", emulator: { auth: AUTH, firestoreHost: "127.0.0.1", firestorePort: 8080 } };

let gec = 0;
let kal = 0;
const dogrula = (ad, kosul, ek = "") => {
  if (kosul) gec++;
  else {
    kal++;
    console.log("✗", ad, ek);
  }
};

// Kurucu hesabı (kural kurucuda doğrulanmış e-posta istiyor): emülatörün yönetici ucuyla doğrulanmış işaretleniyor.
const kayit = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=deneme`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ email: KURUCU, password: SIFRE, returnSecureToken: true }),
}).then((r) => r.json());
await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJE}/accounts:update`, {
  method: "POST",
  headers: { "content-type": "application/json", authorization: "Bearer owner" },
  body: JSON.stringify({ localId: kayit.localId, emailVerified: true }),
});

const tarayici = await chromium.launch();
const yeniSayfa = async () => {
  const c = await tarayici.newContext({ viewport: { width: 1280, height: 900 } });
  await c.addInitScript((a) => localStorage.setItem("trt-planlama-firebase", a), JSON.stringify(AYAR));
  const p = await c.newPage();
  p.on("dialog", (d) => d.accept());
  p.on("pageerror", (e) => console.log("sayfa hatası:", e.message));
  return p;
};
const gir = async (p, kim, sifre) => {
  await p.goto(ADRES + "#/gercek-giris");
  await p.fill("[data-gg-eposta]", kim);
  await p.fill("[data-gg-sifre]", sifre);
  await p.click("[data-gg-giris]");
};

// 1. Yönetici (kurucu) girer, Hesaplar'da giriş kodu oluşturur.
const yon = await yeniSayfa();
await gir(yon, KURUCU, SIFRE);
await yon.waitForSelector("header.ust", { timeout: 30000 });
await yon.goto(ADRES + "#/organizasyon/kisiler");
await yon.click("[data-kisi-ekle-ac]");
await yon.click("[data-tur-kod]");
await yon.fill("[data-davet-ad-ar]", "علي كايا");
await yon.fill("[data-davet-ad]", "Ali Kaya");
dogrula("kullanıcı adı önerisi", (await yon.getAttribute("[data-kod-kullanici-adi]", "placeholder")) === "ali.kaya");
await yon.click("[data-kod-olustur]");
await yon.waitForSelector("[data-kod]", { timeout: 30000 });
const kod = await yon.getAttribute("[data-kod]", "data-kod");
dogrula("kod biçimi", /^[A-Z2-9]{8}$/.test(kod ?? ""), kod);
dogrula("pencerede kullanıcı adı", (await yon.textContent("[data-kod-sonuc-kullanici]"))?.trim() === "ali.kaya");
await yon.keyboard.press("Escape");
await yon.waitForSelector('[data-davet="ali.kaya@giris.plannersflow.net"] [data-kod-hesap]', { state: "attached" });

// 2. Kişi bağlantıdaki kodla girer, şifresini belirler.
const ali = await yeniSayfa();
await ali.goto(ADRES + `#/kod/${kod}`);
dogrula("kod alanı dolu gelir", (await ali.inputValue("[data-kod-girdi]")) === `${kod.slice(0, 4)}-${kod.slice(4)}`);
await ali.click("[data-kod-devam]");
await ali.waitForSelector("[data-kod-sifre-formu]", { timeout: 30000 });
dogrula("şifre adımında kullanıcı adı", (await ali.textContent("[data-kod-kullanici]"))?.trim() === "ali.kaya");
await ali.fill("[data-kod-sifre]", "Ali-sifresi-1");
await ali.fill("[data-kod-sifre2]", "Ali-sifresi-1");
await ali.click("[data-kod-sifre-kaydet]");
await ali.waitForSelector("header.ust", { timeout: 30000 });
dogrula("kodla giren sisteme girdi", true);

// 3. Kullanılmış kod girmez; kullanıcı adı ve şifreyle girer.
const tekrar = await yeniSayfa();
await tekrar.goto(ADRES + `#/kod/${kod}`);
await tekrar.click("[data-kod-devam]");
await tekrar.waitForSelector("[data-kod-hata]", { timeout: 30000 });
dogrula("kullanılmış kod reddedilir", ["kodGecersiz", "kodKullanilmis"].includes((await tekrar.getAttribute("[data-kod-hata]", "data-kod-hata")) ?? ""));
await gir(tekrar, "ali.kaya", "Ali-sifresi-1");
await tekrar.waitForSelector("header.ust", { timeout: 30000 });
dogrula("kullanıcı adıyla giriş", true);

// 4. Şifremi unuttum: kullanıcı adıyla e-posta gitmez, neden yazılı.
const unutan = await yeniSayfa();
await unutan.goto(ADRES + "#/gercek-giris");
await unutan.fill("[data-gg-eposta]", "ali.kaya");
await unutan.getByText(/Şifremi unuttum|نسيت|Forgot/).click();
dogrula("kod hesabında şifre sıfırlama yok", (await unutan.getAttribute("[data-gg-hata]", "data-gg-hata")) === "ggKodHesabiSifre");

// 5. Yönetici şifresini unutana yeni kod verir; yeni hesapla giren kişinin kaydı taşınır.
await yon.goto(ADRES + "#/organizasyon/kisiler");
await yon.fill("[data-org-ara]", "ali");
const satir = yon.locator("[data-hesap]", { has: yon.locator("[data-kod-hesap]") }).first();
await satir.locator("button[aria-haspopup]").last().click();
await yon.locator("[data-yeni-kod]").click();
dogrula("yeni kodda ad aynı", (await yon.getAttribute("[data-yeni-kod-kullanici]", "placeholder")) === "ali.kaya");
// Önceki yarım denemeden Firebase'de kalmış hesap (kullanıcı: "yeni kod gelmiyor"): kod yine gelsin, sıra arkada atlanır.
await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=deneme`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ email: "ali.kaya+1@giris.plannersflow.net", password: "Yarim-deneme-1", returnSecureToken: true }),
});
await yon.click("[data-yeni-kod-olustur]");
await yon.waitForSelector("[data-kod]", { timeout: 30000 });
dogrula("yeni kodun kullanıcı adı aynı (numarasız)", (await yon.textContent("[data-kod-sonuc-kullanici]"))?.trim() === "ali.kaya");
const kod2 = await yon.getAttribute("[data-kod]", "data-kod");
await yon.keyboard.press("Escape");
const ali2 = await yeniSayfa();
await ali2.goto(ADRES + `#/kod/${kod2}`);
await ali2.click("[data-kod-devam]");
await ali2.waitForSelector("[data-kod-sifre-formu]", { timeout: 30000 });
dogrula("şifre adımında ad aynı", (await ali2.textContent("[data-kod-kullanici]"))?.trim() === "ali.kaya");
await ali2.fill("[data-kod-sifre]", "Ali-sifresi-2");
await ali2.fill("[data-kod-sifre2]", "Ali-sifresi-2");
await ali2.click("[data-kod-sifre-kaydet]");
await ali2.waitForSelector("header.ust", { timeout: 30000 });
// Geçişi kişinin kendi tarayıcısı ya da yöneticininki tamamlıyor: listede tek Ali, aynı adla.
await yon.goto(ADRES + "#/organizasyon/kisiler");
await yon.fill("[data-org-ara]", "ali");
await yon.waitForFunction(
  () => {
    const s = [...document.querySelectorAll("[data-kod-hesap]")].map((e) => e.textContent?.trim());
    return s.length === 1 && s[0] === "ali.kaya";
  },
  null,
  { timeout: 30000 },
).then(
  () => dogrula("kayıt yeni hesaba taşındı, ad aynı", true),
  async () => dogrula("kayıt yeni hesaba taşındı, ad aynı", false, JSON.stringify(await yon.$$eval("[data-kod-hesap]", (l) => l.map((e) => e.textContent)))),
);
// Aynı adla, yeni şifreyle girer (ad arkadaki "+n" hesabına çözülür).
const ali3 = await yeniSayfa();
await gir(ali3, "ali.kaya", "Ali-sifresi-2");
await ali3.waitForSelector("header.ust", { timeout: 30000 }).then(
  () => dogrula("aynı adla yeni şifreyle giriş", true),
  () => dogrula("aynı adla yeni şifreyle giriş", false),
);

// 6. Dış muhabir eklerken görev değil şehir sorulur; ünvan şehirden ("<Şehir> muhabiri"), eski yer ünvanları listede yok.
await yon.goto(ADRES + "#/organizasyon/kisiler");
await yon.click("[data-kisi-ekle-ac]");
await yon.click("[data-tur-kod]");
await yon.selectOption("[data-davet-birim]", "muhabir");
dogrula("dış muhabirde görev seçimi yok", (await yon.locator("[data-davet-gorev]").count()) === 0);
await yon.selectOption("[data-davet-sehir]", "beyrut");
dogrula("ünvan şehirden", /Beyrut|بيروت|Beirut/.test((await yon.textContent("[data-davet-unvan]")) ?? ""));
await yon.fill("[data-davet-ad-ar]", "سامي نور");
await yon.fill("[data-davet-ad]", "Sami Nur");
await yon.click("[data-kod-olustur]");
await yon.waitForSelector("[data-kod]", { timeout: 30000 });
const kod3 = await yon.getAttribute("[data-kod]", "data-kod");
await yon.keyboard.press("Escape");
const sami = await yeniSayfa();
await sami.goto(ADRES + `#/kod/${kod3}`);
await sami.click("[data-kod-devam]");
await sami.waitForSelector("[data-kod-sifre-formu]", { timeout: 30000 });
await sami.fill("[data-kod-sifre]", "Sami-sifresi-1");
await sami.fill("[data-kod-sifre2]", "Sami-sifresi-1");
await sami.click("[data-kod-sifre-kaydet]");
await sami.waitForSelector("header.ust", { timeout: 30000 });
dogrula("kodla gelen dış muhabir girdi", true);
// Hesapsız dış muhabir, listede olmayan şehirle.
await yon.click("[data-kisi-ekle-ac]");
await yon.click("[data-tur-hesapsiz]");
await yon.selectOption("[data-davet-birim]", "muhabir");
await yon.selectOption("[data-davet-sehir]", "__yeni");
await yon.locator("[data-yeni-sehir-ar]").fill("مدينة تجريبية");
await yon.fill("[data-davet-ad-ar]", "هدى سالم");
await yon.fill("[data-davet-ad]", "Huda Salim");
await yon.click("[data-hesapsiz-ekle]");
await yon.waitForTimeout(1500);
for (const [ara, beklenen, ad] of [["Sami", /Beyrut muhabiri/, "kodla gelen"], ["Huda", /مدينة تجريبية|muhabiri/, "hesapsız"]]) {
  await yon.goto(ADRES + "#/organizasyon/kisiler");
  await yon.fill("[data-org-ara]", ara);
  await yon.waitForTimeout(800);
  const metin = (await yon.locator("[data-org-sonuclar]").textContent()) ?? "";
  dogrula(`${ad} dış muhabirin ünvanı şehrinden`, beklenen.test(metin), metin);
}

// 4. E-postayla açılmış hesap giriş koduna çevrilir (kullanıcı: kurum postası kayboluyor): kişi kodla
// girince kaydı kod hesabına taşınır, eski adresi kurum adresi olarak kalır.
const MERYEM = "meryem.davut@ornek.local";
await yon.goto(ADRES + "#/organizasyon/kisiler");
await yon.click("[data-kisi-ekle-ac]");
await yon.click("[data-tur-davet]");
await yon.fill("[data-davet-ad-ar]", "مريم داود");
await yon.fill("[data-davet-ad]", "Meryem Davut");
await yon.fill("[data-davet-eposta]", MERYEM);
await yon.click("[data-davet-gonder]");
await yon.waitForTimeout(3000);
await yon.keyboard.press("Escape");
// Şifre belirleme postası yerine: emülatörün yönetici ucuyla şifre verilip adres doğrulanıyor.
const bul = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJE}/accounts:lookup`, {
  method: "POST",
  headers: { "content-type": "application/json", authorization: "Bearer owner" },
  body: JSON.stringify({ email: [MERYEM] }),
}).then((r) => r.json());
await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJE}/accounts:update`, {
  method: "POST",
  headers: { "content-type": "application/json", authorization: "Bearer owner" },
  body: JSON.stringify({ localId: bul.users?.[0]?.localId, password: "Meryem-1", emailVerified: true }),
});
const meryem = await yeniSayfa();
await gir(meryem, MERYEM, "Meryem-1");
await meryem.waitForSelector("header.ust", { timeout: 30000 });
dogrula("e-postayla açılan hesap girdi", true);
await yon.goto(ADRES + "#/organizasyon/kisiler");
await yon.fill("[data-org-ara]", "meryem");
const mSatir = yon.locator("[data-hesap]").first();
await mSatir.waitFor({ timeout: 30000 });
await mSatir.locator("button[aria-haspopup]").last().click();
dogrula("e-postalı hesapta yeni kod yok", (await yon.locator("[data-yeni-kod]").count()) === 0);
await yon.locator("[data-koda-cevir]").click();
dogrula("çevirmede ad Latin addan", (await yon.getAttribute("[data-yeni-kod-kullanici]", "placeholder")) === "meryem.davut");
await yon.click("[data-yeni-kod-olustur]");
await yon.waitForSelector("[data-kod]", { timeout: 30000 });
const kod4 = await yon.getAttribute("[data-kod]", "data-kod");
await yon.keyboard.press("Escape");
// Kod kullanılana dek eski adresle giriş sürer.
const eski = await yeniSayfa();
await gir(eski, MERYEM, "Meryem-1");
await eski.waitForSelector("header.ust", { timeout: 30000 }).then(
  () => dogrula("kod kullanılmadan eski adresle giriş", true),
  () => dogrula("kod kullanılmadan eski adresle giriş", false),
);
const meryem2 = await yeniSayfa();
await meryem2.goto(ADRES + `#/kod/${kod4}`);
await meryem2.click("[data-kod-devam]");
await meryem2.waitForSelector("[data-kod-sifre-formu]", { timeout: 30000 });
await meryem2.fill("[data-kod-sifre]", "Meryem-2");
await meryem2.fill("[data-kod-sifre2]", "Meryem-2");
await meryem2.click("[data-kod-sifre-kaydet]");
await meryem2.waitForSelector("header.ust", { timeout: 30000 });
dogrula("çevrilen hesap kodla girdi", true);
await yon.goto(ADRES + "#/organizasyon/kisiler");
// Aramada kurum adresi de aranıyor: eski adresle bulunan satır artık kod hesabı.
await yon.fill("[data-org-ara]", MERYEM);
await yon
  .waitForFunction(() => [...document.querySelectorAll("[data-hesap] [data-kod-hesap]")].some((e) => e.textContent?.includes("meryem.davut")), null, { timeout: 30000 })
  .then(
    () => dogrula("kayıt kod hesabına taşındı, eski adres kurum adresi", true),
    () => dogrula("kayıt kod hesabına taşındı, eski adres kurum adresi", false),
  );
const meryem3 = await yeniSayfa();
await gir(meryem3, "meryem.davut", "Meryem-2");
await meryem3.waitForSelector("header.ust", { timeout: 30000 }).then(
  () => dogrula("kullanıcı adıyla giriş", true),
  () => dogrula("kullanıcı adıyla giriş", false),
);

await tarayici.close();
console.log(`\n${gec} geçti, ${kal} kaldı`);
process.exit(kal ? 1 : 0);
