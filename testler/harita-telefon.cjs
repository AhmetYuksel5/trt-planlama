// Dünya masası telefonda (kullanıcı: aşırı kullanışsız, takılıyor): harita üst çubuktan alt menüye, seçimler Süzgeç'te,
// liste alttan çekilen çekmecede; seçilen yer çekmecenin üstünde kalan alanda; geri tuşu önce seçimi kapatır; hafif
// çizimde işaretler gezdirmeden sonra da yerinde. Bilgisayarda düzen eskisi gibi.
const { chromium, devices } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const hatalar = [];
  const ac = async (ayar, dil) => {
    const c = await b.newContext(ayar);
    await c.route(/openfreemap|nominatim/, (r) => r.abort());
    const p = await c.newPage();
    p.setDefaultTimeout(9000);
    p.on("pageerror", (e) => hatalar.push(String(e)));
    await p.goto(B);
    await p.evaluate((d) => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-dil", d); }, dil);
    await p.goto("about:blank");
    await p.goto(B + "#/harita");
    await p.waitForSelector("[data-hr-hazir]", { timeout: 20000 });
    await p.waitForTimeout(900);
    return p;
  };
  const { defaultBrowserType: _d, ...pixel } = devices["Pixel 7"];
  for (const dil of ["tr", "ar"]) {
    const p = await ac(pixel, dil);
    const kutu = (s) => p.locator(s).first().boundingBox();
    const H = await p.evaluate(() => innerHeight);
    const h = await kutu("[data-hr-gl]");
    ok(h.height > H * 0.7 && h.width === (await p.evaluate(() => innerWidth)), `${dil}: harita ekranın ${Math.round((h.height / H) * 100)}%'i, tam genişlik`);
    ok((await p.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight])).every((x) => x <= 0), `${dil}: sayfa kaymıyor, taşma yok`);
    ok((await p.evaluate(() => document.querySelector(".hr-gl canvas").width / document.querySelector(".hr-gl").clientWidth)) <= 1.51, `${dil}: telefonda hafif çizim`);
    const dugmeler = await p.locator(".hr-tel-ust button, .hr-tel-ust input, .hr-tel .hr-onayar button, [data-hr-cekmece] .hr-sekme button").evaluateAll((l) => l.map((x) => Math.round(x.getBoundingClientRect().height)));
    ok(dugmeler.every((x) => x >= 42) && dugmeler.length > 6, `${dil}: düğmeler dokunulur boyda (${Math.min(...dugmeler)})`);
    // Çekmece: tutamağa basınca yarım, yukarı çekince tam, aşağı çekince kapalı.
    const durak = () => p.locator("[data-hr-cekmece]").getAttribute("data-hr-cekmece");
    const cek = async (dy) => {
      await p.waitForTimeout(300);
      const t = await kutu("[data-hr-tutamak]");
      await p.mouse.move(t.x + t.width / 2, t.y + 12);
      await p.mouse.down();
      for (let i = 1; i <= 6; i++) await p.mouse.move(t.x + t.width / 2, t.y + 12 + (dy * i) / 6);
      await p.mouse.up();
      await p.waitForTimeout(350);
    };
    ok((await durak()) === "kapali", `${dil}: çekmece kapalı açılıyor`);
    await p.locator("[data-hr-tutamak]").click();
    await p.waitForTimeout(300);
    ok((await durak()) === "yarim", `${dil}: tutamağa basınca açıldı`);
    await cek(-260);
    ok((await durak()) === "tam", `${dil}: yukarı çekince tam`);
    await cek(560);
    ok((await durak()) === "kapali", `${dil}: aşağı çekince kapandı`);
    // Gezdirince işaretler haritayla birlikte: aynı yerin işareti parmak kadar kayar, sonra da yerinde.
    const s = await p.context().newCDPSession(p);
    const yerler = () => p.$$eval("g[data-lo]", (l) => Object.fromEntries(l.map((e) => { const r = e.getBoundingClientRect(), m = e.getCTM(); return [e.dataset.lo + "," + e.dataset.la, [m.e, m.f]]; })));
    const once = await yerler();
    const x = h.x + h.width / 2, y = h.y + h.height * 0.45;
    const tp = (type, touchPoints) => s.send("Input.dispatchTouchEvent", { type, touchPoints });
    await tp("touchStart", [{ x, y }]);
    for (let i = 1; i <= 12; i++) { await tp("touchMove", [{ x: x - i * 5, y }]); await p.waitForTimeout(25); }
    await p.waitForTimeout(250);
    await tp("touchEnd", []);
    await p.waitForTimeout(900);
    const sonra = await yerler();
    const kayma = Object.keys(once).filter((k) => sonra[k]).map((k) => [sonra[k][0] - once[k][0], sonra[k][1] - once[k][1]]);
    ok(kayma.length > 2 && kayma.every(([a, c]) => Math.abs(a - kayma[0][0]) < 1.5 && Math.abs(c) < 3) && kayma[0][0] < -35, `${dil}: işaretler haritayla kaydı (${kayma[0]?.[0].toFixed(0)} px)`);
    ok((await p.locator("[data-hr-svg]").evaluate((e) => e.style.transform)) === "", `${dil}: geçici kaydırma temizlendi`);
    // Olay: çekmecede açılır, yeri görünen alanda; geri tuşu sayfadan çıkarmadan kapatır.
    await p.locator("[data-hr-tutamak]").click();
    await p.waitForTimeout(300);
    await p.locator("[data-hr-olay]").first().click();
    await p.waitForTimeout(2300);
    const isaret = await p.locator(".hr-secili").first().boundingBox().catch(() => null);
    const cekmece = await kutu("[data-hr-cekmece]");
    ok((await p.locator("[data-hr-panel=liste]").count()) === 0 && isaret && isaret.y + isaret.height < cekmece.y && isaret.y > h.y + 90, `${dil}: seçilen yer çekmecenin üstünde görünüyor`);
    await p.goBack();
    await p.waitForTimeout(400);
    ok((await p.locator("[data-hr-panel=liste]").count()) === 1 && p.url().endsWith("#/harita"), `${dil}: geri tuşu listeye döndü`);
    // Süzgeç: seçimler pencerede, ayrılan sayısı düğmede; ülke seçince pencere kapanır, kart açılır.
    await p.locator("[data-hr-suzgec-ac]").click();
    await p.waitForTimeout(300);
    await p.locator("[data-hr-suzgec] [data-hr-katman=muhabir]").click();
    await p.locator("[data-hr-suzgec] [data-hr-saat='72']").click();
    ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `${dil}: süzgeç taşmıyor`);
    await p.selectOption("[data-hr-ulke-sec]", "irak");
    await p.waitForTimeout(1200);
    ok((await p.locator("[data-hr-ulke-karti=irak]").count()) === 1 && (await p.locator("dialog[open]").count()) === 0, `${dil}: ülke kartı açıldı, pencere kapandı`);
    ok((await p.locator("[data-hr-suzgec-ac] em").innerText()) === "2", `${dil}: düğmede iki süzgeç`);
    if (process.env.EKRAN) await p.screenshot({ path: `${process.env.EKRAN}/harita-tel-${dil}.png` });
    // Akış görünümüne geçip dönülür.
    await p.locator("[data-hr-suzgec-ac]").click();
    await p.locator("[data-hr-gorunum=akis]").click();
    await p.waitForTimeout(700);
    ok((await p.locator("[data-hr-tel]").count()) === 0 && (await p.locator("dialog[open]").count()) === 0, `${dil}: akış görünümü`);
    await p.locator("[data-hr-gorunum=harita]").click();
    await p.waitForSelector("[data-hr-tel] [data-hr-hazir]");
    ok((await p.locator("dialog[open]").count()) === 0, `${dil}: haritaya dönüldü`);
    await p.context().close();
  }
  const m = await ac({ viewport: { width: 1440, height: 900 } }, "tr");
  ok((await m.locator("[data-hr-tel]").count()) === 0 && (await m.locator(".hr-cubuk [data-hr-ulke-sec]").count()) === 1 && (await m.locator("[data-hr-yakinlas]").isVisible()) && (await m.locator(".hr-yan").boundingBox()).x > 900, "bilgisayarda düzen aynı: çubuk üstte, liste sağda");
  if (process.env.EKRAN) await m.screenshot({ path: `${process.env.EKRAN}/harita-pc.png` });
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
