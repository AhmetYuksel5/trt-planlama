// Muhabir hatları (whatsapp.ts waGelismeleri; kullanıcı: seçilen grupları konuya göre bir bağlantıda
// toplamak, muhabir gönderileri WhatsApp mesajı gibi değil gelişme haber gibi). Hat sekmeleri, hattın
// yalnız kendi grupları, art arda gönderiler tek kart, ilk cümle başlık; Ayarlar'da hat ekleme, grup seçme,
// silme. 390 pikselde taşma yok (tr, ar).
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const gir = async (kim, yol) => {
    await p.evaluate((k) => localStorage.setItem("trt-planlama-oturum", k), kim);
    await p.goto("about:blank");
    await p.goto(B + yol);
    await p.waitForTimeout(1000);
  };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); });
  await gir("pl1", "#/");
  await p.waitForFunction(() => !!localStorage.getItem("trt-planlama-v25"), null, { timeout: 10000 });
  await gir("pl1", "#/whatsapp");
  ok((await p.locator("[data-wa-hatlar] a").count()) === 3, "Tümü + iki demo hat");
  ok((await p.locator("[data-wa-gelisme]").count()) === 0, "Tümü'nde mesaj akışı");
  await p.click('[data-wa-hat="h-suriye"]');
  await p.waitForTimeout(400);
  ok(p.url().endsWith("#/takipler/hatlar/h-suriye"), "hattın kendi bağlantısı (Muhabir takipleri içinde): " + p.url());
  const kartlar = p.locator("[data-wa-gelisme]");
  ok((await kartlar.count()) > 0, "gelişme kartları");
  ok((await p.locator("[data-wa-mesaj]").count()) === 0, "hatta mesaj satırı yok");
  ok((await p.locator(".wa-gelisme-baslik").count()) > 0, "ilk cümle başlık");
  const grupAdlari = await p.locator("[data-wa-gelisme]").allInnerTexts();
  ok(grupAdlari.every((x) => x.includes("مراسلو سوريا")), "yalnız hattın grubu: " + grupAdlari.join(" | "));
  ok((await p.locator('[data-wa-gelisme] [data-wa-gonderen]:not([data-wa-gonderen="kayitsiz"])').count()) > 0, "muhabire bağlantı");
  ok((await p.locator("[data-wa-hat='h-suriye'][aria-current='page']").count()) === 1, "seçili hat işaretli");
  // A + B birleşimi: en yeni gelişme büyük kartta, öncekiler zaman çizgisinde.
  ok((await p.locator("[data-wa-onde]").count()) === 1, "en yeni gelişme büyük kartta");
  ok((await p.locator(".wa-zaman-satiri").count()) === (await kartlar.count()) - 1, "öncekiler zaman çizgisinde");
  ok((await p.locator(".wa-canli").count()) === 1, "canlı şeridi");

  // Ayarlar: hat ekle, grup seç, sil.
  await gir("yo3", "#/ayarlar");
  const kart = p.locator("details.kart").filter({ has: p.locator("[data-wa-ayar]") });
  if (!(await kart.getAttribute("open"))) await kart.locator("summary").click();
  await p.waitForTimeout(300);
  ok((await p.locator("[data-wa-hat-ayari]").count()) === 2, "iki hat ayarda");
  await p.fill("[data-wa-yeni-hat]", "السودان");
  await p.click("[data-wa-hat-ekle]");
  await p.waitForTimeout(300);
  const yeni = p.locator("[data-wa-hat-ayari]").nth(2);
  const id = await yeni.getAttribute("data-wa-hat-ayari");
  ok(!!id, "hat eklendi");
  await p.click(`[data-wa-hat-grup="${id}|g-avrupa@g.us"]`);
  await p.waitForTimeout(300);
  await gir("pl1", "#/whatsapp/" + id);
  ok((await p.locator("[data-wa-hatlar] a").count()) === 4, "yeni hat sekmesi");
  const g2 = await p.locator("[data-wa-gelisme]").allInnerTexts();
  ok(g2.length > 0 && g2.every((x) => x.includes("فريق أوروبا")), "yeni hatta seçilen grup: " + g2.join(" | "));
  await gir("yo3", "#/ayarlar");
  {
  const kart2 = p.locator("details.kart").filter({ has: p.locator("[data-wa-ayar]") });
  if (!(await kart2.getAttribute("open"))) await kart2.locator("summary").click();
  await p.waitForTimeout(300);
  }
  await p.click(`[data-wa-hat-sil="${id}"]`);
  await p.waitForTimeout(300);
  ok((await p.locator("[data-wa-hat-ayari]").count()) === 2, "hat silindi");

  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((d) => localStorage.setItem("trt-planlama-dil", d), dil);
    for (const [kim, yol] of [["pl1", "#/whatsapp/h-suriye"], ["yo3", "#/ayarlar"]]) {
      await gir(kim, yol);
      const t = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      ok(t <= 0, `390 taşma ${dil} ${yol}: ${t}`);
    }
  }
  ok(hatalar.length === 0, "hata yok: " + hatalar.join());
  console.log(`geçti ${gec}, kaldı ${kal}`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
