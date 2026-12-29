// Plan çıktısında yazılar birbirine girmez (kullanıcı): satırın harfi komşu satıra ya da sarı vurgu komşu satıra taşmaz,
// başlığın altı çizgisi alttaki satıra değmez, Arapça Calibri'den değil. FONT: Noto Sans Arabic woff2'lerinin klasörü (yoksa Google'dan).
const { chromium } = require(process.env.PW || "playwright");
const fs = require("node:fs");
const B = "http://localhost:4173/", K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1100, height: 900 } });
  const F = process.env.FONT;
  if (F) {
    await p.route("https://fonts.googleapis.com/**", (r) => r.fulfill({ contentType: "text/css", body: [400, 700].map((w) => `@font-face{font-family:"Noto Sans Arabic";font-weight:${w};src:url(https://fonts.gstatic.com/${w}.woff2)}`).join("") }));
    await p.route("https://fonts.gstatic.com/**", (r) => r.fulfill({ headers: { "access-control-allow-origin": "*" }, contentType: "font/woff2", body: fs.readFileSync(`${F}/noto-sans-arabic-arabic-${r.request().url().match(/(\d+)\.woff2/)[1]}-normal.woff2`) }));
  }
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-dil", "tr"); });
  await p.goto("about:blank"); await p.goto(B + "#/nextday/yarin"); await p.waitForTimeout(1000);
  await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k)), pl = d.planlar.find((x) => x.id === "nd-yarin"), g = d.gelismeler.find((x) => x.planId === pl.id && pl.basliklar.some((b) => b.id === x.planBaslikId) && x.metin);
    const m = "البرنامج:\nفضيلة الشيخ يفتتح المؤتمر\nالحرب في الشرق الأوسط";
    g.metin = m; g.vurgu = [{ bas: 0, m: "البرنامج:", t: "kirmizi" }, { bas: 10, m: "فضيلة الشيخ يفتتح المؤتمر", t: "sari" }];
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
  }, K);
  await p.goto("about:blank"); await p.goto(B + "#/nextday/nd-yarin/cikti"); await p.waitForSelector("article.cikti h3"); await p.waitForTimeout(1200);
  const o = await p.evaluate(() => {
    const a = document.querySelector("article.cikti"), c = getComputedStyle(a);
    const punto = parseFloat(c.fontSize), satir = parseFloat(c.lineHeight);
    const sari = a.querySelector('[data-vurgu*="sari"]');
    return { punto, satir, aile: c.fontFamily, sari: sari ? [getComputedStyle(sari).backgroundSize, getComputedStyle(sari).backgroundColor] : [], tasma: document.documentElement.scrollWidth - innerWidth };
  });
  ok(o.punto >= 16 && o.satir >= o.punto * 1.5 - 0.1, `punto ${o.punto}, satır ${o.satir}`);
  ok(o.sari[0] === `100% ${o.satir}px` && o.sari[1] === "rgba(0, 0, 0, 0)", `sarı vurgu satırın boyunda, komşu satırı örtmez (${o.sari})`);
  ok(o.aile.indexOf("Noto Sans Arabic") < o.aile.indexOf("Calibri,"), "Arapça önce Noto'dan");
  ok(o.tasma <= 0, "taşma yok");
  if (process.env.OUT) { await p.locator('[data-vurgu*="sari"]').first().scrollIntoViewIfNeeded(); await p.screenshot({ path: process.env.OUT + "/cikti-okunur.png" }); }
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
