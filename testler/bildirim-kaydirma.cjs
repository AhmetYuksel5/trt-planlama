// Bildirim paneli açıkken panelin dışındaki kaydırma sayfayı kaydırmaz; panel kendi içinde kayar.
const { chromium } = require(process.env.PW);
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const hatalar = [];
  for (const [ad, ayar] of [["masaüstü", { viewport: { width: 1280, height: 700 } }], ["telefon", { viewport: { width: 390, height: 700 }, hasTouch: true, isMobile: true }]]) {
    const p = await b.newPage(ayar);
    p.on("pageerror", (e) => hatalar.push(String(e)));
    await p.goto(B);
    await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl2"); localStorage.setItem("trt-planlama-dil", "tr"); });
    await p.goto("about:blank");
    await p.goto(B + "#/oneriler");
    await p.waitForTimeout(1200);
    const kay = () => p.evaluate(() => [...document.querySelectorAll("*")].filter((e) => !e.closest("[data-bildirim-paneli]")).reduce((a, e) => a + e.scrollTop, 0));
    await p.mouse.move(400, 500);
    await p.mouse.wheel(0, 300);
    await p.waitForTimeout(300);
    ok((await kay()) > 0, `${ad}: panel kapalıyken sayfa kayıyor`);
    await p.evaluate(() => document.querySelectorAll("*").forEach((e) => (e.scrollTop = 0)));
    await p.locator('button[aria-label="Bildirimler"]').first().click();
    await p.waitForTimeout(300);
    ok((await p.locator("[data-bildirim-paneli]").count()) === 1, `${ad}: bildirim paneli açık`);
    // Dışarıda tekerlek ve dokunma kaydırması
    await p.mouse.move(150, 650);
    await p.mouse.wheel(0, 400);
    if (ad === "telefon") {
      await p.evaluate(() => {
        const el = document.elementFromPoint(150, 650);
        const t = (y) => new Touch({ identifier: 1, target: el, clientX: 150, clientY: y });
        el.dispatchEvent(new TouchEvent("touchstart", { touches: [t(650)], bubbles: true, cancelable: true }));
        const e = new TouchEvent("touchmove", { touches: [t(400)], bubbles: true, cancelable: true });
        el.dispatchEvent(e);
        window.__yutuldu = e.defaultPrevented;
      });
      ok(await p.evaluate(() => window.__yutuldu), "telefon: paneldeki dışı dokunma kaydırması yutuldu");
    }
    await p.waitForTimeout(300);
    ok((await kay()) === 0, `${ad}: panel açıkken dışarıdaki kaydırma sayfayı kaydırmadı`);
    const panelYutmaz = await p.evaluate(() => {
      const el = document.querySelector("[data-bildirim-paneli]");
      const e = new WheelEvent("wheel", { deltaY: 100, bubbles: true, cancelable: true });
      el.dispatchEvent(e);
      return !e.defaultPrevented && getComputedStyle(el).overscrollBehaviorY === "contain";
    });
    ok(panelYutmaz, `${ad}: panelin içindeki kaydırma serbest, sayfaya geçmez`);
    await p.locator("[data-bildirim-paneli] h4 button").click();
    await p.waitForTimeout(200);
    await p.mouse.move(400, 500);
    await p.mouse.wheel(0, 300);
    await p.waitForTimeout(300);
    ok((await kay()) > 0, `${ad}: panel kapanınca sayfa yine kayıyor`);
    await p.close();
  }
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
