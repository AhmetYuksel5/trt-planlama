// Plana eklenen muhabire yalnız bağlandığı gelişmenin metni gider (kullanıcı): onayda ve onaydan sonra bağlanınca;
// başlığın öbür gelişmeleri ve adı değil. Bağsız muhabire başlığın adı. Aynı gelişme ikinci kez gitmez.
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
  p.on("dialog", (x) => x.accept());
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(1000); };
  const oku = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/nextday");
  const ic = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const plan = d.planlar.find((x) => x.id === "nd-yarin");
    plan.durum = "toplantida";
    const pb = plan.basliklar[0];
    plan.basliklar = [{ ...pb, muhabirler: [{ kisiId: "mu1" }, { kisiId: "mu2", not: "ملاحظة تجريبية" }, { kisiId: "mu3" }, { kisiId: "ng6" }] }];
    const g = (id, metin, yer, m) => ({ id, planId: plan.id, planBaslikId: pb.id, metin, yer, kaynakTuru: "ajans", kaynakAdi: "", tarih: plan.tarih, muhabirler: m });
    d.gelismeler = [g("gm-1", "التطور الأول", "غزة", [{ kisiId: "mu1" }]), g("gm-2", "التطور الثاني", "بيروت", [{ kisiId: "mu2" }, { kisiId: "ng6" }])];
    d.paketler = d.paketler.filter((x) => x.planId !== plan.id);
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return d.basliklar.find((x) => x.id === pb.baslikId).ad;
  }, K);
  const giden = async (id) => (await oku()).hareketler.filter((h) => h.tip === "planaMuhabirEklendi" && h.veri?.kime === id);
  await git("#/nextday/nd-yarin");
  if (!(await p.locator("button", { hasText: "Planı onayla" }).count())) { console.log((await p.locator("main").innerText()).slice(0, 400)); process.exit(1); }
  await p.locator("button", { hasText: "Planı onayla" }).click();
  await p.waitForTimeout(600);
  const m1 = await giden("mu1"), m2 = await giden("mu2"), m3 = await giden("mu3");
  ok(m1.length === 1 && m1[0].veri.metin === "غزة / التطور الأول", "onayda yalnız kendi gelişmesinin metni: " + m1[0]?.veri.metin);
  ok(m2.length === 1 && m2[0].veri.metin === "بيروت / التطور الثاني" && m2[0].veri.not === "ملاحظة تجريبية", "metnin yanında not da gider");
  ok(m3.length === 1 && !m3[0].veri.metin, "gelişmeye bağlı olmayana başlığın adı");
  // Onaydan sonra bağlanan.
  await git("#/nextday/nd-yarin/belge");
  const bagla = async (kisi, g) => {
    await p.evaluate((x) => document.querySelector(`.belge-duzen [data-bag-gelisme="${x}"] [data-gelisme-bag-dugme] button`).click(), g);
    await p.waitForTimeout(300);
    await p.locator(`[data-gelisme-bag-formu="${g}"] [data-bag-muhabir="${kisi}"] input[type=checkbox]`).click();
    await p.locator("dialog .form-alt button.dugme:not(.dugme-ikincil)").last().click();
    await p.waitForTimeout(400);
  };
  await bagla("mu3", "gm-1");
  let l = await giden("mu3");
  ok(l.length === 2 && l[0].veri.metin === "غزة / التطور الأول", "onaydan sonra bağlanana metin o an gitti");
  ok((await giden("mu1")).length === 1, "zaten bağlı olana ikinci kez gitmedi");
  await bagla("mu3", "gm-1");
  await bagla("mu3", "gm-1");
  ok((await giden("mu3")).length === 2, "bağı kaldırıp yeniden bağlayınca tekrar gitmedi");
  // Muhabirin gördüğü: dış (mu1) ve iç (ng6).
  for (const [id, metin, baska] of [["mu1", "التطور الأول", "التطور الثاني"], ["ng6", "التطور الثاني", "التطور الأول"]]) {
    await p.evaluate((x) => localStorage.setItem("trt-planlama-oturum", x), id);
    await git("#/takipler");
    const kart = await p.locator("[data-plana-eklendin]").first().innerText();
    ok(kart.includes(metin) && !kart.includes(baska) && !kart.includes(ic), `${id} Takiplerim'de yalnız gelişmesinin metni`);
    await p.locator(".zil, [data-zil], button[aria-label*='ildirim']").first().click();
    await p.waitForTimeout(400);
    const zil = p.locator('a[href="#/takipler"]', { hasText: metin });
    ok((await zil.count()) >= 1, `${id} zilde metin, Takiplerim'e açılır`);
    if (process.env.EKRAN) await p.screenshot({ path: `${process.env.EKRAN}/gm-${id}.png` });
    await p.setViewportSize({ width: 390, height: 844 });
    await git("#/takipler");
    ok((await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) <= 0, `${id} 390 pikselde taşma yok`);
    await p.setViewportSize({ width: 1400, height: 1000 });
  }
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
