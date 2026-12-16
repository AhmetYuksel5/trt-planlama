// Süren paketin ana ekranı da haber öğesi (kullanıcı: biten pakette başlayan standart kart her yerde, süren pakette de):
// başlığın altında durum şeridi (aşama, teslim) ve Yapım dosyası düğmesi; üretim işleri Yapım dosyasında, oradan pakete dönülür;
// bildirimin aşama kutusu bağlantısı doğrudan yapım dosyasına gider. Telefonda taşma yok.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1100); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/ana");
  const pk = await p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")).paketler.find((x) => x.durum === "uretimde" && x.uretim));
  ok(!!pk, "süren paket var");
  await git(`#/paketler/${pk.id}`);
  ok(await p.locator(`[data-pk-oge="${pk.id}"]`).count() === 1, "süren paket de haber öğesi");
  ok(await p.locator("[data-pk-suren]").count() === 1, "durum şeridi");
  ok(await p.locator("[data-asama-listesi]").count() === 0, "ana ekranda aşama kutuları yok");
  ok(await p.locator("[data-kunye]").count() === 1, "künye var");
  await p.click("[data-pk-yapim-ozet]");
  await p.waitForTimeout(800);
  ok(p.url().endsWith(`#/paketler/${pk.id}/yapim`), "Yapım dosyasına gidildi");
  ok(await p.locator("[data-asama-listesi]").count() === 1, "yapım dosyasında aşama kutuları");
  await p.click("[data-pk-urune]");
  await p.waitForTimeout(800);
  ok(await p.locator(`[data-pk-oge="${pk.id}"]`).count() === 1, "Pakete dönüldü");
  await git(`#/paketler/${pk.id}/metin`);
  ok(await p.locator("[data-asama-listesi]").count() === 1, "aşama kutusu bağlantısı doğrudan yapım dosyasında");
  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await git(`#/paketler/${pk.id}`);
    const r = await p.evaluate(() => ({ t: Math.max(document.documentElement.scrollWidth, innerWidth) - 390, h: document.querySelector("[data-pk-yapim-ozet]").getBoundingClientRect().height }));
    ok(r.t <= 0, `${dil}: 390 px taşma ${r.t}`);
    ok(r.h >= 43.5, `${dil}: Yapım dosyası düğmesi 44 px (${r.h})`);
  }
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
