// Stok'ta "Planı kesinleştir" sessiz kalmasın (kullanıcı: kesinleştir deyince tepki vermiyor): kararı bekleyen
// günsüz kalem kesinleşmeyi durdurur, ama gözden geçirme penceresi yalnız kararı verilmişleri listeliyordu ve düğme
// sessizce reddediyordu. Bekleyenler pencerenin başında, karar orada verilir; düğme sebebini söyler.
// Ekran src/ekranlar/haftalik/GozdenGecirme.tsx, kural src/haftalik.ts → stokKararBekleyenler.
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
  p.on("dialog", (d) => d.accept());
  await p.goto(B + "surum.json");
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-dil", "tr"); });
  await p.goto(B + "#/stok/teklifler");
  await p.waitForTimeout(1800);
  const hafta = await p.locator("[data-stok-hafta]").getAttribute("data-stok-hafta");
  if (await p.locator("[data-stok-toplanti]").count()) { await p.click("[data-stok-toplanti]"); await p.waitForTimeout(500); }
  const bekleyenSay = () => p.evaluate(([K, hafta]) => {
    const h = JSON.parse(localStorage.getItem(K)).haftalik.find((x) => x.baslangic === hafta);
    return h.kalemler.filter((k) => !k.tarih && !k.gundemDisi && k.karar === "bekliyor").length;
  }, [K, hafta]);
  const n = await bekleyenSay();
  ok(n > 0, `demoda kararı bekleyen günsüz kalem var (${n})`);

  await p.locator("[data-stok-kesinlestir]").click({ force: true });
  await p.waitForTimeout(500);
  ok((await p.locator("[data-gozden-grup='bekliyor'] [data-gozden-kalem]").count()) === n, "bekleyenler pencerede listeleniyor");
  ok((await p.locator("[data-gozden-bekleyen]").count()) === 1, "pencerede bekleyen uyarısı");
  await p.locator("[data-gozden-kesinlestir]").click({ force: true });
  await p.waitForTimeout(400);
  const uyari = await p.evaluate(() => document.body.innerText);
  ok(/karar bekliyor/i.test(uyari), "düğme sessiz kalmıyor: karar bekliyor diyor");

  // Karar pencereden: hepsini reddet (öbür engeller, muhabir ve teslim günü, kabulde sorulur), sonra kesinleşir.
  for (let i = 0; i < n; i++) {
    const s = p.locator("[data-gozden-grup='bekliyor'] [data-gozden-karar]").first();
    if (!(await s.count())) break;
    await s.selectOption("ret");
    await p.waitForTimeout(250);
  }
  ok((await bekleyenSay()) === 0, "kararlar pencereden verildi");
  ok((await p.locator("[data-gozden-grup='bekliyor']").count()) === 0, "bekleyen grubu kalktı");
  await p.locator("[data-gozden-kesinlestir]").click();
  await p.waitForTimeout(800);
  const d = await p.evaluate((K) => JSON.parse(localStorage.getItem(K)), K);
  ok(d.haftalik.find((x) => x.baslangic === hafta).stokDurum === "kesinlesti", "stok kesinleşti");
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
