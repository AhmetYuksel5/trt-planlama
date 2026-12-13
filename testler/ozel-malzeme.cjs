// Özel yayının kaplama malzemeleri (kullanıcı: kurumun şablonundaki STING, هيدر, PANORAMA, PROMO, SCHEDULE'un yeri):
// İçerikler'de kutu; klip kodu, hazır, not; belgenin مواد التغطية'sinde. Konuğu belli olmayan nafizede "TBC".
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
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1300); };
  const durum = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/");
  const oz = (await durum()).ozel.find((o) => o.id === "oz-abd") ? "oz-abd" : (await durum()).ozel[0].id;
  await git(`#/ozel/${oz}/grafik`);
  ok((await p.locator("[data-ozel-malzeme]").count()) === 5, "kutuda beş malzeme");
  const promo = p.locator('[data-ozel-malzeme="promo"]');
  await promo.locator("[data-ozel-malzeme-klip]").fill("TRTA_PROMO_01");
  await promo.locator("[data-ozel-malzeme-not]").click();
  await promo.locator("[data-ozel-malzeme-not]").fill("يُبث كل ساعة");
  await promo.locator("[data-ozel-malzeme-hazir]").click();
  await p.waitForTimeout(400);
  const m = (await durum()).ozel.find((o) => o.id === oz).malzemeler?.find((x) => x.tur === "promo");
  ok(m?.klip === "TRTA_PROMO_01" && m?.not === "يُبث كل ساعة" && m?.hazir === true, "PROMO kaydı: klip, not, hazır " + JSON.stringify(m));

  // Konuğu olmayan nafize
  await p.evaluate(([k, oz]) => { const d = JSON.parse(localStorage.getItem(k)); const n = d.canliYayinlar.find((c) => c.ozelId === oz); n.konuklar = []; localStorage.setItem(k, JSON.stringify(d)); }, [K, oz]);
  await git(`#/ozel/${oz}/cikti`);
  const mal = await p.locator('[data-bolum="malzemeler"]').innerText();
  ok(mal.includes("TRTA_PROMO_01") && mal.includes("يُبث كل ساعة"), "belgede PROMO'nun klip kodu ve notu");
  ok(!mal.includes("clipcode") && !mal.includes("PANORAMA") && !mal.includes("STING"), "girilmemiş malzemenin başlığı yok (kullanıcı)");
  ok(!mal.includes("SCHEDULE"), "SCHEDULE girilmemişse yok");
  ok((await p.locator('[data-bolum="nafizeler"]').innerText()).includes("الضيف: TBC"), "konuğu olmayan nafizede TBC");

  // Telefon
  await p.setViewportSize({ width: 390, height: 844 });
  for (const dil of ["tr", "ar"]) {
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await git(`#/ozel/${oz}/grafik`);
    const t = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(t <= 0, `390px ${dil} taşma ${t}`);
  }
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
