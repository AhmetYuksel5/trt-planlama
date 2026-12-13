// Gelişmede "In-house takip edilebilir" etiketi (kullanıcı: tek tik, sade; Next Day çıktısında görünsün, ayrı
// başlık yok, yalnız "INHOUSE" yazsın). Satırın sonunda kalın "INHOUSE" (ULAY+SOT gibi); işaret satırın
// düğmesiyle ve gelişme formundaki kutuyla açılıp kapanır; çıktıda görünür.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const ac = async (yol) => { await p.goto("about:blank"); await p.goto(B + yol); await p.waitForTimeout(1400); };
  const acKatlanir = () => p.evaluate(() => document.querySelectorAll("main details:not([open])").forEach((x) => (x.open = true)));
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-nd-gorunum", "klasik"); });
  await ac("#/nextday/yarin");
  await acKatlanir();
  const dugme = p.locator("[data-gelisme-inhouse-dugme]").first();
  ok((await dugme.count()) === 1, "gelişme satırında in-house düğmesi");
  const gid = await dugme.getAttribute("data-gelisme-inhouse-dugme");
  ok((await dugme.locator("button").getAttribute("aria-pressed")) === "false", "başta işaretsiz");
  await dugme.locator("button").click(); await p.waitForTimeout(300);
  const g = await p.evaluate(([k, id]) => JSON.parse(localStorage.getItem(k)).gelismeler.find((x) => x.id === id), [K, gid]);
  ok(g?.inhouse === true, "tıklayınca kayıtta işaretli");
  ok((await p.locator(`[data-gelisme-inhouse-dugme="${gid}"] button`).getAttribute("aria-pressed")) === "true", "düğme basılı görünüyor");
  ok((await p.locator("[data-gelisme-inhouse-eki]").count()) === 1, "satırın sonunda INHOUSE");

  // Next Day çıktısında
  await ac("#/nextday/" + g.planId + "/cikti");
  const cikti = p.locator(".cikti").first();
  ok((await cikti.locator("[data-gelisme-inhouse-eki]").count()) === 1 && (await cikti.innerText()).includes("INHOUSE"), "Next Day çıktısında INHOUSE");

  // Formda kutu işaretin durumunu gösterir; kaldırılınca etiket gider.
  await ac("#/nextday/" + g.planId);
  await acKatlanir();
  await p.locator(`[data-gelisme-inhouse-dugme="${gid}"]`).locator("xpath=..").locator('button[aria-label="Düzenle"]').first().click();
  await p.waitForTimeout(300);
  const kutu = p.locator("[data-gelisme-inhouse]").first();
  ok(await kutu.isChecked(), "gelişme formunda kutu işaretli");
  await kutu.uncheck();
  await p.locator("dialog[open] button, .form-alt button").filter({ hasText: "Kaydet" }).first().click(); await p.waitForTimeout(300);
  const g2 = await p.evaluate(([k, id]) => JSON.parse(localStorage.getItem(k)).gelismeler.find((x) => x.id === id), [K, gid]);
  ok(!g2.inhouse, "formdan kaldırıldı");
  ok((await p.locator("[data-gelisme-inhouse-eki]").count()) === 0, "satırdan INHOUSE kalktı");

  // Belge görünümünde de düğme
  await p.evaluate(() => localStorage.setItem("trt-planlama-nd-gorunum", "yeni"));
  await ac("#/nextday/" + g.planId);
  ok((await p.locator("[data-gelisme-inhouse-dugme]").count()) > 0, "belge görünümünde düğme");

  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await ac("#/nextday/" + g.planId);
    const t = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(t === 0, `390 pikselde taşma yok (${dil})`);
  }
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
