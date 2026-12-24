// Muhabir hatlarının haber sitesi (waHaber.ts, HaberSitesi.tsx; kullanıcı: forum gibi olmasın, aynı haberler birleşsin,
// ülkeye ve temaya göre ayrılsın, kullanıma hazır olsun). Aynı olay tek haberde, عاجل ve fotoğraf, iş konuşması
// haber değil, bölümler ve geri, arama, plana ekleme (hazır yer ve metin, "Planda"), öneriye çevirme. 390'da taşma yok.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const gir = async (yol) => {
    await p.goto("about:blank");
    await p.goto(B + yol);
    await p.waitForTimeout(1000);
  };
  const depo = () => p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await gir("#/");
  await p.waitForFunction(() => !!localStorage.getItem("trt-planlama-v25"), null, { timeout: 10000 });
  await gir("#/takipler/hatlar");
  const haber = (id) => p.locator(`[data-wh-haber="wa-demo-${id}"]`);
  ok((await p.locator('[data-wh-boy="manset"]').count()) === 1, "tek manşet");
  const manset = await p.locator('[data-wh-boy="manset"]').innerText();
  ok(manset.includes("قصف مدفعي") && !manset.includes("عاجل |") && !manset.includes("*") && manset.includes("Son dakika"), "عاجل ve yıldız ayıklandı, son dakika işareti: " + manset);
  const idler = await p.locator("[data-wh-haber]").evaluateAll((l) => l.map((x) => x.dataset.whHaber.replace("wa-demo-", "")));
  ok(new Set(idler).size === idler.length, "haber ön sayfada bir kez: " + idler.join());
  ok(!["1", "5", "6", "7", "8", "13", "16"].some((x) => idler.includes(x)), "selam, iş konuşması, devam ve aynı olayın ikincisi ayrı haber değil: " + idler.join());
  ok((await haber("2").innerText()).includes("2 gelişme"), "iki muhabirin aynı haberi tek haberde");
  ok((await p.locator('[data-wh-sutun="filistin"]').count()) === 1 && (await p.locator('[data-wh-sutun="sudan"]').count()) === 1, "ülke sütunları");
  ok((await haber("19").getAttribute("data-ulke")) !== "lubnan", "Avrupa geneli haber muhabirin ülkesine yazılmaz");

  await p.click('[data-wh-bolum="suriye"]');
  await p.waitForTimeout(200);
  ok((await p.locator('[data-wh-bolum-sayfasi="suriye"] [data-wh-haber]').evaluateAll((l) => l.length > 3 && l.every((x) => x.dataset.ulke === "suriye"))), "Suriye bölümü");
  await p.goBack();
  await p.waitForTimeout(400);
  ok((await p.locator('[data-wh-boy="manset"]').count()) === 1, "geri: ön sayfa");
  await p.click('[data-wh-ayrim="tema"]');
  await p.waitForTimeout(200);
  ok((await p.locator('[data-wh-bolum="ekonomi"]').count()) === 1 && (await p.locator('[data-wh-bolum="suriye"]').count()) === 0, "konuya göre bölümler");
  await p.click('[data-wh-ayrim="ulke"]');
  await p.fill(".wa-suzgec input[type=search]", "باريس");
  await p.waitForTimeout(300);
  ok((await p.locator("[data-wh-haber]").count()) === 1 && (await haber("17").count()) === 1, "arama");
  await p.fill(".wa-suzgec input[type=search]", "");
  await p.waitForTimeout(300);

  // Plana ekle: yer ve metin hazır; eklenince "Planda".
  await haber("15").locator("button").first().click();
  ok((await p.locator("[data-wh-parca]").count()) === 1 && (await p.locator('[data-wh-okuma]').innerText()).includes("وأضاف الدفاع المدني"), "devam cümlesi aynı gelişmede");
  await p.click("[data-wh-plana]");
  ok((await p.inputValue("[data-wh-yer]")) === "إدلب", "yer hazır: " + (await p.inputValue("[data-wh-yer]")));
  const metin = await p.inputValue("[data-wh-metin]");
  ok(metin.startsWith("قصف مدفعي") && metin.includes("أخلت ثلاث عائلات") && !metin.includes("عاجل"), "metin hazır ve eksiksiz");
  const once = (await depo()).gelismeler.length;
  await p.click("[data-wh-plana-kaydet]");
  await p.waitForTimeout(500);
  const d = await depo();
  const g = d.gelismeler.find((x) => x.metin === metin);
  ok(d.gelismeler.length === once + 1 && g?.yer === "إدلب" && g?.kaynakTuru === "muhabir" && !!g?.onerenId, "gelişme muhabirin adına planda: " + JSON.stringify(g));
  ok((await p.locator("[data-wh-okuma] .wh-planda").count()) === 1, "Planda yazıyor");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);

  // Öneriye çevir: WhatsApp'tan gelen haber muhabirin önerisi.
  await haber("17").locator("button").first().click();
  await p.click("[data-wh-oneriye]");
  await p.waitForTimeout(300);
  const onceO = (await depo()).oneriler.length;
  await p.locator(".pencere, [role=dialog]").last().locator("button.dugme:not(.dugme-ikincil)").last().click();
  await p.waitForTimeout(500);
  const o = (await depo()).oneriler;
  const yeni = o.find((x) => x.kanal === "whatsapp" && (x.haberBasligi ?? "").includes("المتظاهرين"));
  ok(o.length === onceO + 1 && !!yeni?.muhabirId && yeni.ulke === "fransa", "öneri muhabirin adına, kanal WhatsApp: " + JSON.stringify(yeni));

  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await gir("#/takipler/hatlar");
    const tasma = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok((await tasma()) <= 0, `390 taşma ${dil}: ${await tasma()}`);
    const alcak = await p.locator(".wh button").evaluateAll((l) => l.filter((x) => x.getBoundingClientRect().height < 43.5).map((x) => x.textContent));
    ok(!alcak.length, `44 piksel ${dil}: ${alcak.join(" | ")}`);
    await p.locator("[data-wh-haber] > button").first().click();
    await p.waitForTimeout(300);
    ok((await tasma()) <= 0, `390 pencere taşma ${dil}: ${await tasma()}`);
  }
  ok(hatalar.length === 0, "hata yok: " + hatalar.join());
  console.log(`geçti ${gec}, kaldı ${kal}`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
