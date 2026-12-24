// Paylaş (kullanıcı: WhatsApp'tan, postadan, PDF ve metin olarak; AP'de ve öbür plan yerlerinde):
// AP ayrıntısı ve araç satırı, Next Day başlık kartı, Weekly kalem kartı. Menü dört yol; metin panoya,
// WhatsApp adresi metni taşır, PDF yeni pencerede yazdırılacak belge, posta bilgisayarda .eml taslağı.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1440, height: 950 }, permissions: ["clipboard-read", "clipboard-write"], acceptDownloads: true });
  const p = await c.newPage();
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(e.message));
  await p.goto(B);
  await p.waitForTimeout(600);
  await p.goto(B + "surum.json");
  await p.evaluate(() => { localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-nd-gorunum", "ap"); });
  await p.goto(B + "#/nextday/nd-yarin");
  await p.waitForTimeout(1000);
  const d = await p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  const plan = d.planlar.find((x) => x.id === "nd-yarin");
  const ilk = d.basliklar.find((x) => x.id === plan.basliklar[0].baslikId).ad;

  // AP ayrıntısı: menü dört yolla.
  await p.click("[data-ap-paylas] button[aria-haspopup='menu']");
  await p.waitForTimeout(200);
  for (const y of ["whatsapp", "eposta", "pdf", "metin"]) ok((await p.locator(`[data-paylas-${y}]`).count()) === 1, `AP menüsünde ${y}`);
  const wa = await p.locator("[data-paylas-whatsapp]").getAttribute("href");
  ok(wa.startsWith("https://wa.me/?text=") && decodeURIComponent(wa).includes(ilk), "WhatsApp adresi başlığı taşıyor");
  await p.click("[data-paylas-metin]");
  await p.waitForTimeout(200);
  const pano = await p.evaluate(() => navigator.clipboard.readText());
  ok(pano.startsWith(ilk), "metin panoda, başlıkla başlıyor");
  // PDF: yazdırılacak belge yeni pencerede, başlık ve sağdan sola.
  await p.click("[data-ap-paylas] button[aria-haspopup='menu']");
  const [pdf] = await Promise.all([p.waitForEvent("popup"), p.click("[data-paylas-pdf]")]);
  await pdf.waitForLoadState();
  ok((await pdf.locator("h1").innerText()).trim() === ilk, "PDF belgesinde başlık");
  ok((await pdf.evaluate(() => document.documentElement.dir)) === "rtl", "Arapça belge sağdan sola");
  await pdf.close();
  // Posta: bilgisayarda Outlook taslağı.
  await p.click("[data-ap-paylas] button[aria-haspopup='menu']");
  const [eml] = await Promise.all([p.waitForEvent("download"), p.click("[data-paylas-eposta]")]);
  ok(eml.suggestedFilename().endsWith(".eml"), "posta .eml taslağı");

  // Araç satırı: planın tamamı.
  await p.click(".ap-arac [data-paylas] button[aria-haspopup='menu']");
  await p.click("[data-paylas-metin]");
  await p.waitForTimeout(200);
  const tum = await p.evaluate(() => navigator.clipboard.readText());
  ok(tum.startsWith("Next Day") && plan.basliklar.slice(0, 3).every((pb) => tum.includes(d.basliklar.find((x) => x.id === pb.baslikId).ad)), "plan paylaşımı bütün başlıklarla");

  // Next Day klasik başlık kartı.
  await p.evaluate(() => localStorage.setItem("trt-planlama-nd-gorunum", "klasik"));
  // Aynı adrese goto yeniden yüklemiyor: görünüm seçimi açılışta okunuyor.
  await p.goto("about:blank");
  await p.goto(B + "#/nextday/nd-yarin");
  await p.waitForTimeout(1000);
  // Klasikte bölümler kapalı geliyor: hepsi açılır.
  for (let i = 0; i < 3; i++) {
    await p.evaluate(() => document.querySelectorAll("details:not([open])").forEach((x) => (x.open = true)));
    await p.waitForTimeout(400);
  }
  const ndSayi = await p.locator("[data-paylas]").count();
  ok(ndSayi === plan.basliklar.length, `her başlık kartında Paylaş (${ndSayi}/${plan.basliklar.length})`);

  // Weekly kalem kartı.
  const h = d.haftalik[d.haftalik.length - 1];
  await p.evaluate(() => localStorage.setItem("trt-planlama-hf-gorunum", "klasik"));
  await p.goto(B + "#/haftalik/" + h.id);
  await p.waitForTimeout(1000);
  // Paylaş kalemin "⋯" menüsünde (satır Next Day'deki gibi sade).
  const kalem = p.locator("[data-kalem] .islemler .acilir-kap").last();
  ok((await kalem.count()) === 1, "Weekly kaleminde işlem menüsü");
  if (await kalem.count()) {
    // Kalem kapalı dosya grubunda olabilir: düğmeye betikle basılır, menü üst katmanda açılır.
    await kalem.locator("button").first().evaluate((x) => x.click());
    await p.waitForTimeout(200);
    await p.locator("[data-paylas-metin]").evaluate((x) => x.click());
    await p.waitForTimeout(200);
    ok((await p.evaluate(() => navigator.clipboard.readText())).length > 3, "kalem metni panoda");
  }
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  console.log(`paylas: ${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
