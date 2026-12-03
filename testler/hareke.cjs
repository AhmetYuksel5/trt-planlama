// Harekeler kırmızı (kullanıcı: dil denetimi harekeliyor): iki katman, altta tam metin kırmızı,
// üstte harekesiz metin; yazı alanında yazarken de. Kayıttaki metin düz kalır.
const { chromium } = require(process.env.PW);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 900 } });
  let hata = 0;
  p.on("pageerror", (e) => (hata++, console.log("HATA", String(e))));
  p.on("dialog", (d) => d.accept());
  const B = "http://localhost:4173/";
  let gec = 0, kal = 0;
  const ok = (k, ad) => (k ? gec++ : (kal++, console.log("✗", ad)));
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "ou2"); localStorage.setItem("trt-planlama-dil", "tr"); });
  await p.goto("about:blank"); await p.goto(B + "#/"); await p.waitForTimeout(1500);
  // Yazı alanı düz (katmanlar uzun metinde satırı farklı kırıp üst üste biniyordu); metinle uzar.
  const alan = p.locator("textarea.hareke-duz").first();
  ok((await alan.count()) === 1, "dil denetimi alanı düz yazı alanı");
  ok((await p.locator(".hareke-alan").count()) === 0, "arkada katman yok");
  const metin = "تَعَانِي الْمُسْتَشْفَيَاتُ";
  await alan.fill(metin);
  const kisa = await alan.evaluate((e) => e.offsetHeight);
  await alan.fill((metin + " ").repeat(80));
  const uzun = await alan.evaluate((e) => [e.offsetHeight, e.scrollHeight]);
  ok(uzun[0] > kisa && uzun[1] <= uzun[0], "alan metinle uzadı, içinde kaydırma yok " + JSON.stringify([kisa, uzun]));
  await alan.fill(metin);
  await p.locator("[data-dd-gonder]").first().click();
  await p.waitForTimeout(400);
  const kayit = await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem("trt-planlama-v25")).paketler));
  ok(kayit.includes(metin), "kayıttaki metin harekeleriyle düz metin");
  ok(hata === 0, "sayfa hatası yok");
  console.log(`${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
