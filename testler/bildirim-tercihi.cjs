// Bildirim tercihleri (src/bildirimTercihi.ts, Ayarlar › Bildirimler): olay olay zil; demoda telefon sütunu yok.
// Hareketler kurgusal; telefon kanalı kapı testinde (worker/test/bildirim.test.ts).
const { chromium } = require(process.env.PW);
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: 1280, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(700); };
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const kim = async (id, dil = "tr") => p.evaluate(([i, d]) => { localStorage.setItem("trt-planlama-oturum", i); localStorage.setItem("trt-planlama-dil", d); }, [id, dil]);
  await p.goto(B);
  await p.evaluate(() => localStorage.clear());
  await kim("pl2");
  await git("#/");
  // pl2'ye iki hareket: muhabirden video (kişiye), muhabirden öneri (Planlama'ya)
  await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const z = new Date().toISOString();
    const paket = d.paketler[0];
    d.hareketler.unshift(
      { id: "h-bt-video", kisiId: "mu1", tip: "videoGeldi", paketId: paket.id, zaman: z, veri: { posta: "1", kime: "pl2" } },
      { id: "h-bt-oneri", kisiId: "mu1", tip: "oneriGeldi", oneriId: d.oneriler[0].id, zaman: z, veri: { sahip: "planlama" } },
    );
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, K);
  const zil = async (id) => {
    await git("#/");
    await p.locator('button[aria-label="Bildirimler"]').first().click();
    await p.waitForTimeout(400);
    return (await p.locator(`[data-bildirim="${id}"]`).count()) === 1;
  };
  ok(await zil("h-bt-video"), "varsayılan: video zilde");
  ok(await zil("h-bt-oneri"), "varsayılan: öneri zilde");

  const ac = async () => {
    await git("#/ayarlar");
    const kart = p.locator("details.kart", { has: p.locator("[data-bildirim-ayari]") });
    if (!(await kart.getAttribute("open"))) await kart.locator("summary").click();
    await p.waitForTimeout(200);
  };
  await ac();
  ok((await p.locator("[data-bildirim-tercihi]").count()) === 3, "demoda zili olan üç olay listede (mesajın yalnız telefonu var)");
  ok((await p.locator("[data-tercih-telefon]").count()) === 0, "demoda telefon sütunu yok");
  ok(await p.locator("[data-tercih-zil=videoGeldi]").isChecked(), "video zili varsayılan açık");
  const kutu = await p.locator("[data-tercih-zil=videoGeldi]").boundingBox();
  const satir = await p.locator("[data-bildirim-tercihi=videoGeldi]").boundingBox();
  ok(satir.height >= 44 && kutu.width + 22 >= 44, "dokunma alanı 44 px");
  await p.locator("[data-tercih-zil=videoGeldi]").uncheck();
  await p.waitForTimeout(300);
  ok((await veri()).bildirimTercihleri?.pl2?.["videoGeldi:zil"] === false, "tercih kişinin kaydında");
  ok(!(await zil("h-bt-video")), "kapatılan video zile düşmez");
  ok(await zil("h-bt-oneri"), "öbür olay yine zilde");

  // Tercih kişinin: başkası etkilenmez
  await kim("pl1");
  await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.hareketler = d.hareketler.map((h) => (h.id === "h-bt-video" ? { ...h, veri: { ...h.veri, kime: "pl1" } } : h));
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, K);
  ok(await zil("h-bt-video"), "başkasının tercihi pl1'i etkilemez");
  await kim("pl2");
  await ac();
  await p.locator("[data-tercih-zil=videoGeldi]").check();
  await p.waitForTimeout(300);
  ok((await veri()).bildirimTercihleri?.pl2?.["videoGeldi:zil"] === true, "yeniden açıldı");

  // Muhabirde tercih listesi yok (demoda kart da yok)
  await kim("mu1");
  await git("#/ayarlar");
  ok((await p.locator("[data-bildirim-tercihleri]").count()) === 0, "muhabirde tercih listesi yok");

  // 390 px, Türkçe ve Arapça
  await p.setViewportSize({ width: 390, height: 844 });
  for (const dil of ["tr", "ar"]) {
    await kim("pl2", dil);
    await ac();
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= 390), `${dil}: 390 px taşma yok`);
    const [a, z] = [await p.locator("[data-bildirim-tercihi=videoGeldi] > span").first().boundingBox(), await p.locator("[data-tercih-zil=videoGeldi]").boundingBox()];
    ok(a.width > 120 && z.x >= 0 && z.x + z.width <= 390, `${dil}: satır sığıyor`);
  }
  await p.screenshot({ path: "bildirim-tercihi.png" });

  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
