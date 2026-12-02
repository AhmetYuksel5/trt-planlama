// Gelişme metninin belge biçimi (kullanıcı): Enter'la geçilen satır belgede, çıktıda ve plan ekranında da alt satır;
// satır başından ilk boşluklu "/" işaretine kadar olan kısım "/" ile kalın (iki kelimelik yer de bütün). Satırın ilerisindeki
// "/", bağlantıdaki ve "5/6" gibi bitişik eğik çizgi kalın olmaz.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1200); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl2"); localStorage.setItem("trt-planlama-nd-gorunum", "klasik"); });
  await git("#/");
  await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const pl = d.planlar.find((x) => x.id === "nd-yarin");
    const pb = pl.basliklar[0];
    d.gelismeler.push({ id: "g-bicim", planId: pl.id, planBaslikId: pb.id, metin: "السطر الأول\nجنوب لبنان / أعلنت الحكومة في 5/6 عبر https://example.com/a / ثم", kaynakTuru: "ajans", kaynakAdi: "", tarih: new Date().toISOString() });
    localStorage.setItem(k, JSON.stringify(d));
  }, K);
  for (const yol of ["#/nextday/nd-yarin/cikti", "#/nextday/nd-yarin/belge"]) {
    await git(yol);
    const html = await p.evaluate(() => {
      const a = [...document.querySelectorAll("article.cikti p")].find((x) => x.textContent.includes("السطر الأول"));
      return a ? a.innerHTML : "";
    });
    ok(/السطر الأول<br>/.test(html), `${yol}: Enter alt satır`);
    ok(/<b>جنوب لبنان \/<\/b>/.test(html), `${yol}: satır başından "/" işaretine kadar kalın`);
    ok(!/<b>[^<]*(أعلنت|ثم)/.test(html), `${yol}: satırın ilerisindeki "/" kalın değil`);
    ok(!/<b>[^<]*5\/6/.test(html) && !/<b>[^<]*https/.test(html), `${yol}: 5/6 ve bağlantı kalın değil`);
  }
  await git("#/nextday/nd-yarin");
  await p.locator("details:not([open]) > summary").evaluateAll((s) => s.forEach((x) => x.click()));
  await p.waitForTimeout(300);
  const ekran = await p.locator('[data-gelisme="g-bicim"]').first().innerHTML().catch(() => "");
  ok(/<br>/.test(ekran) && /<b>جنوب لبنان \/<\/b>/.test(ekran), "plan ekranında da aynı biçim");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
