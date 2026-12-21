// Takvimin gün penceresi (kullanıcı: ayda ve haftada güne basınca yanında "faaliyet ekle" düğmesi değil,
// o günün ayrıntısı pencerede; eklemeler oradan, geçişler yönetici sayfalarındaki gibi). Kural
// src/ekranlar/takvim/Gorunumler.tsx → GunPenceresi, pencere bilesenler/SalonPenceresi.tsx.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const hatalar = [];
  for (const [w, h, kim, ad] of [[1440, 900, "yo1", "yönetici"], [1440, 900, "pl1", "planlamacı"], [390, 844, "yo1", "telefon"]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on("pageerror", (e) => hatalar.push(String(e)));
    await p.goto(B);
    await p.evaluate((k) => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", k); }, kim);
    await p.goto("about:blank");
    await p.goto(B + "#/takvim/ay/2026-12-21");
    await p.waitForTimeout(1500);
    const gun = (await p.locator(".tk-hucre[data-gun]").nth(10).getAttribute("data-gun"));
    ok((await p.locator(".tk-hucre-ekle").count()) === 0, `${ad}: hücrelerde ekle düğmesi yok`);
    await p.locator(`.tk-hucre[data-gun="${gun}"]`).click(w < 500 ? {} : { position: { x: 60, y: 100 } });
    await p.waitForTimeout(600);
    ok((await p.locator(`[data-sl-pencere] [data-tk-gun-penceresi="${gun}"]`).count()) === 1, `${ad}: güne basınca günün penceresi`);
    ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) === 0, `${ad}: yatay taşma yok`);
    await p.locator("[data-tk-gp-yeni]").click();
    await p.waitForTimeout(500);
    ok((await p.locator("dialog.pencere[open]").count()) === 1 && (await p.locator("[data-tk-gun-penceresi]").count()) === 1, `${ad}: Yeni faaliyet formu günün penceresinin üstünde`);
    await p.keyboard.press("Escape");
    await p.waitForTimeout(500);
    ok((await p.locator("dialog.pencere[open]").count()) === 0 && (await p.locator("[data-tk-gun-penceresi]").count()) === 1, `${ad}: form kapanınca güne dönülür`);
    await p.keyboard.press("Escape");
    await p.waitForTimeout(500);
    ok((await p.locator("[data-tk-gun-penceresi]").count()) === 0 && p.url().includes("#/takvim/ay/"), `${ad}: Esc pencereyi kapatır, takvimde kalır`);
    // Hafta görünümünde günün başlığı da pencereyi açar.
    await p.goto("about:blank");
    await p.goto(B + "#/takvim/hafta/2026-12-21");
    await p.waitForTimeout(1200);
    ok((await p.locator(".tk-hafta .tk-hucre-ekle").count()) === 0, `${ad}: haftada ekle düğmesi yok`);
    await p.locator("[data-tk-gun-ac]").first().click();
    await p.waitForTimeout(600);
    ok((await p.locator("[data-tk-gun-penceresi]").count()) === 1, `${ad}: haftada güne basınca pencere`);
    await p.close();
  }
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
