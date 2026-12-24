// Muhabir hatları (kullanıcı: seçilen grupları konuya göre bir bağlantıda toplamak). Hat sekmeleri, hattın yalnız
// kendi gruplarının haberleri (haber sitesi: wa-haber.cjs), Ayarlar'da hat ekleme, grup seçme, silme. 390 pikselde taşma yok (tr, ar).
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
  const ulkeler = () => p.locator("[data-wh-haber]").evaluateAll((l) => [...new Set(l.map((x) => x.dataset.ulke))].sort());
  const tumu = await ulkeler();
  ok(tumu.includes("fransa") && tumu.includes("suriye"), "Tümü'nde bütün grupların haberleri: " + tumu.join());
  await p.click('[data-wa-hat="h-suriye"]');
  await p.waitForTimeout(400);
  ok(p.url().endsWith("#/takipler/hatlar/h-suriye"), "hattın kendi bağlantısı (Muhabir takipleri içinde): " + p.url());
  ok((await ulkeler()).join() === "suriye", "yalnız hattın grubu: " + (await ulkeler()).join());
  await p.click('[data-wa-gorunum="akis"]');
  await p.waitForTimeout(200);
  ok((await p.locator("[data-wa-mesaj]").count()) > 0 && (await p.locator("[data-wa-mesaj]").allInnerTexts()).every((x) => x.includes("مراسلو سوريا")), "hattın mesajları da yalnız kendi grubundan");
  ok((await p.locator("[data-wa-hat='h-suriye'][aria-current='page']").count()) === 1, "seçili hat işaretli");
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
  await p.click('[data-wa-gorunum="akis"]');
  await p.waitForTimeout(200);
  const g2 = await p.locator("[data-wa-mesaj]").allInnerTexts();
  ok(g2.length > 0 && g2.every((x) => x.includes("فريق أوروبا")), "yeni hatta seçilen grup: " + g2.length);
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
