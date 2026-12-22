// Dışarı tıklama (kullanıcı: aylıkta olay eklerken sayfanın dışına tıklayınca pencere kapanıp yazılanlar gidiyordu)
const { chromium } = require(process.env.PW);
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const veri = () => p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await p.goto("about:blank");
  await p.goto(B + "#/aylik");
  await p.click("[data-ay-ekle='olay']");
  await p.fill("[data-ay-baslik]", "حدث للتجربة");
  await p.fill("[data-ay-tarih]", (await veri()).aylik[0].ay + "-20");
  // Pencerenin dışındaki bir nokta gerçekten arka plan olsun: kutunun solu ya da sağı.
  const disari = async () => {
    const k = await p.locator("dialog[open]").boundingBox();
    const x = k.x > 40 ? k.x / 2 : (k.x + k.width + 1440) / 2;
    ok(x < k.x || x > k.x + k.width, "basılan nokta pencerenin dışında");
    await p.mouse.click(x, 500);
    await p.waitForTimeout(400);
  };
  await disari();
  await disari();
  ok((await p.locator("[data-ay-baslik]").count()) === 1 && (await p.inputValue("[data-ay-baslik]")) === "حدث للتجربة", "dışarı tıklayınca pencere açık, yazılan duruyor");
  await p.click("[data-ay-kaydet]");
  await p.waitForTimeout(400);
  ok(JSON.stringify((await veri()).aylik).includes("حدث للتجربة") && (await p.locator("dialog[open]").count()) === 0, "Kaydet olayı yazıp kapatıyor");
  await p.click("[data-ay-ekle='olay']");
  await p.locator("dialog[open] > header .dugme-ikon").click();
  await p.waitForTimeout(300);
  ok((await p.locator("dialog[open]").count()) === 0, "× kapatıyor");
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
