// Onaylı paketin yeri sonradan düzeltilir (kullanıcı: önceden belirlenmiş paketin yeri değiştirilemiyordu):
// Next Day başlığındaki paketin "Düzenle" formunda şehir ve "Diğer" ile elle yer; çıktıdaki "YER /" değişir.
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
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1200); };
  const ac = () => p.locator("details:not([open]) > summary").evaluateAll((s) => s.forEach((x) => x.click()));
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl2"); localStorage.setItem("trt-planlama-nd-gorunum", "klasik"); });
  await git("#/nextday/yarin"); await ac(); await p.waitForTimeout(300);
  const planId = await p.evaluate((k) => { const d = JSON.parse(localStorage.getItem(k)); const t = new Date(); t.setDate(t.getDate() + 1); return d.planlar.find((x) => x.tarih === t.toLocaleDateString("en-CA")).id; }, K);
  // Başlığın altındaki bir paketi onaylı yap (örnekte durumu gününe göre değişiyor).
  await p.evaluate(([k, pid]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const x = d.paketler.find((y) => y.planId === pid && y.planBaslikId && !y.gelismeId && !y.ozelId && y.durum !== "iptal");
    x.durum = "onaylandi"; delete x.yer;
    localStorage.setItem(k, JSON.stringify(d));
  }, [K, planId]);
  await git("#/nextday/" + planId); await ac(); await p.waitForTimeout(300);
  let d = await veri();
  const pk = d.paketler.find((x) => x.planId === planId && x.durum === "onaylandi" && x.planBaslikId && !x.gelismeId && !x.ozelId);
  ok(!!pk, "yarının planında onaylı paket");
  const satir = p.locator(".kayit", { has: p.locator(`a[href="#/paketler/${pk.id}"]`) }).first();
  await satir.locator('button[aria-label="Düzenle"]').click();
  const f = p.locator(`[data-paket-metni="${pk.id}"]`);
  await f.waitFor();
  ok((await f.locator("[data-paket-metni-sehir]").count()) === 1, "formda yer seçimi");
  await f.locator("[data-paket-metni-sehir]").selectOption("__diger");
  await f.locator("[data-paket-metni-yer]").fill("نيقوسيا");
  await f.locator("[data-paket-metni-kaydet]").click(); await p.waitForTimeout(400);
  d = await veri();
  ok(d.paketler.find((x) => x.id === pk.id).yer === "نيقوسيا", "elle yer kaydedildi");
  await git(`#/nextday/${planId}/cikti`);
  ok((await p.locator("article.cikti").first().innerText()).includes("نيقوسيا"), "çıktıda yeni yer");
  // Listeden şehir seçilince elle yer kalkar
  await git("#/nextday/" + planId); await ac(); await p.waitForTimeout(300);
  await p.locator(".kayit", { has: p.locator(`a[href="#/paketler/${pk.id}"]`) }).first().locator('button[aria-label="Düzenle"]').click();
  const sehir = await f.locator("[data-paket-metni-sehir] option").nth(1).getAttribute("value");
  await f.locator("[data-paket-metni-sehir]").selectOption(sehir);
  await f.locator("[data-paket-metni-kaydet]").click(); await p.waitForTimeout(400);
  const son = (await veri()).paketler.find((x) => x.id === pk.id);
  ok(!son.yer && son.sehir === sehir, "listeden şehir: " + son.sehir);
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
