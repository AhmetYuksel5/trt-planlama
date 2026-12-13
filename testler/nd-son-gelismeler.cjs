// Next Day belgesinde gelişmelerin altında "Son gelişmeler" (yapay zeka; kullanıcı: Weekly'deki gibi günlük
// planda da). Ekleme çubuğunda düğme ve hızlı ekleme satırının "/" menüsünde madde; ikisi de başlığın
// "Son gelişmeler" penceresini açar. 390 pikselde taşma yok.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl2"); });
  await p.goto("about:blank"); await p.goto(B + "#/nextday/yarin"); await p.waitForTimeout(1200);
  await p.locator(".pb-uc button[aria-haspopup]").click(); await p.waitForTimeout(200);
  await p.click('[data-nd-gorunum="yeni"]'); await p.waitForTimeout(600);
  ok((await p.locator("[data-yeni-plan]").count()) === 1, "Next Day belge görünümü açık");

  const dugme = p.locator("[data-nd-son-gelismeler] button");
  ok((await dugme.count()) > 0, "gelişmelerin altında Son gelişmeler düğmesi");
  await dugme.first().click(); await p.waitForTimeout(400);
  const pencere = p.locator("dialog.pencere[open]");
  ok((await pencere.count()) === 1 && (await pencere.innerText()).includes("Son gelişmeler"), "düğme Son gelişmeler penceresini açıyor");
  await p.keyboard.press("Escape"); await p.waitForTimeout(200);

  const hz = p.locator("[data-hizli-ekle]").first();
  await hz.fill("/son"); await p.waitForTimeout(200);
  ok((await p.locator(".hizli-menu button", { hasText: "Son gelişmeler" }).count()) === 1, "hızlı ekleme \"/\" menüsünde madde");
  await hz.press("Enter"); await p.waitForTimeout(400);
  ok((await p.locator("dialog.pencere[open]", { hasText: "Son gelişmeler" }).count()) === 1, "\"/\" menüsünden pencere açılıyor");
  await p.keyboard.press("Escape"); await p.waitForTimeout(200);

  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await p.goto("about:blank"); await p.goto(B + "#/nextday/yarin"); await p.waitForTimeout(1200);
    const tasma = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(tasma === 0 && (await p.locator("[data-nd-son-gelismeler]").count()) > 0, `390 pikselde taşma yok, düğme var (${dil})`);
  }
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
