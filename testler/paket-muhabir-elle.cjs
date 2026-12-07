// TBC pakete muhabir atama: listeden seçilen kişi kayda ve Next Day kartına geçer; listede olmayan
// muhabir "Elle yaz"la adıyla girilir (kullanıcı).
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(1400); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/");
  const pk = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const x = d.paketler.find((y) => ["onaylandi", "uretimde"].includes(y.durum) && y.planBaslikId && !y.ozelId && !y.masaTakibi && !y.isaret);
    delete x.muhabirId; x.muhabirTbc = true;
    localStorage.setItem(k, JSON.stringify(d));
    return { id: x.id, plan: x.planId };
  }, K);
  const kayit = () => p.evaluate(([k, i]) => JSON.parse(localStorage.getItem(k)).paketler.find((y) => y.id === i), [K, pk.id]);
  const ac = async () => {
    await git("#/paketler/" + pk.id);
    await p.locator("[data-paket-islemler] button").first().click();
    await p.locator("[data-paket-muhabir-ata]").first().click(); await p.waitForTimeout(300);
  };
  // 1. Listeden
  await ac();
  const sel = p.locator("[data-paket-muhabir-formu] select");
  const kisi = (await sel.locator("option").evaluateAll((o) => o.map((x) => x.value).filter((v) => v && v !== "__elle")))[0];
  await sel.selectOption(kisi);
  await p.locator("[data-paket-muhabir-kaydet]").click(); await p.waitForTimeout(500);
  let x = await kayit();
  ok(x.muhabirId === kisi && !x.muhabirTbc, "listeden atanan kayıtta, TBC kalktı");
  // 2. Elle
  await ac();
  ok((await sel.locator("[data-muhabir-elle-secenek]").count()) === 1, "Elle yaz seçeneği var");
  await sel.selectOption("__elle");
  await p.locator("[data-paket-muhabir-elle]").fill("مراسل ضيف");
  const tasma = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(tasma <= 0, "390 px pencerede taşma: " + tasma);
  await p.locator("[data-paket-muhabir-kaydet]").click(); await p.waitForTimeout(500);
  x = await kayit();
  ok(x.muhabirAdi === "مراسل ضيف" && !x.muhabirId && !x.muhabirTbc, "elle yazılan ad kayıtta, kişi ve TBC yok");
  // Next Day kartında adıyla
  await git("#/nextday/" + pk.plan);
  await p.evaluate(() => document.querySelectorAll("main details:not([open])").forEach((x) => (x.open = true)));
  const metin = await p.locator("main").innerText();
  ok(metin.includes("مراسل ضيف"), "Next Day'de elle yazılan ad görünüyor");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
