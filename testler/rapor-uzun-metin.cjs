// Haftalık öneri raporu ve yönetim salonu, uzun başlık ve boşluksuz uzun bağlantılı önerilerle telefonda taşmaz (kullanıcı:
// rapor telefonda ekrandan geniş çiziliyordu; örnek verinin kısa metniyle görünmüyordu). Ekler açıkken de.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(900); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "yo1"); });
  await git("#/panel");
  await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const url = "https://kurgu.example/" + "cokuzunbirhaberbaglantisi".repeat(5);
    d.oneriler.forEach((o, i) => {
      o.zaman = new Date(Date.now() - (i % 14) * 864e5).toISOString();
      o.haberBasligi = `${o.haberBasligi} `.repeat(3) + (i % 3 ? "" : url);
      o.gelisme = `${o.gelisme || ""}\n${url}`;
      if (i % 5 === 0) Object.assign(o, { durum: "reddedildi", retGerekcesi: url });
    });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, K);
  const tasma = () => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  for (const dil of ["tr", "ar"]) {
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await git("#/oneri-raporu");
    ok((await p.locator("[data-or-tam]").count()) > 0, `${dil}: raporda öneri var`);
    ok((await tasma()) <= 0, `${dil}: rapor taşmıyor`);
    await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
    await p.waitForTimeout(200);
    ok((await tasma()) <= 0, `${dil}: ekler açıkken de`);
    ok(await p.evaluate(() => [...document.querySelectorAll("[data-oneri-raporu] > *")].every((x) => x.getBoundingClientRect().width <= innerWidth)), `${dil}: bölümler ekran genişliğinde`);
    await git("#/panel");
    ok((await tasma()) <= 0, `${dil}: yönetim salonu taşmıyor`);
  }
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
