// Eski sürümün parçası (kullanıcı: "Failed to fetch dynamically imported module"): yeni sürüm yayınlanınca
// eski parça sunucudan kalkıyor. Parça yüklenemezse sayfa bir kez kendiliğinden yenilenir ve sayfa açılır;
// parça hep yoksa döngüye girmez, hata sınırı görünür.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  for (const hep of [false, true]) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    let istek = 0, yukleme = 0;
    p.on("load", () => yukleme++);
    await p.route(/\/assets\/Posta-[^/]+\.js$/, (r) => {
      istek++;
      return hep || istek === 1 ? r.fulfill({ status: 404, body: "" }) : r.continue();
    });
    await p.goto(B);
    await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl1"); });
    await p.goto("about:blank"); await p.goto(B + "#/"); await p.waitForTimeout(1200);
    const once = yukleme;
    await p.evaluate(() => (location.hash = "#/posta"));
    await p.waitForTimeout(3500);
    const yenilenme = yukleme - once;
    const sinir = await p.locator("[data-hata-siniri]").count();
    if (!hep) {
      ok(yenilenme === 1, `bir kez yenilendi (${yenilenme})`);
      ok(sinir === 0 && (await p.locator(".posta, [data-posta], main").count()) > 0, "Posta açıldı, hata ekranı yok");
    } else {
      ok(yenilenme <= 1, `parça hep yoksa döngü yok (${yenilenme} yenilenme)`);
      ok(sinir === 1, "parça hep yoksa hata sınırı görünür");
    }
    await p.close();
  }
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
