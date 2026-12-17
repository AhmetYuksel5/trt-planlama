// Toplantı sahnesi (harita.md): Next Day toplantısı haritada. Sahne (TV) ve telefondaki kumanda aynı maddeyi
// gösterir (madde kayıtta, NextDayPlan.sahne); kumandadan ilerleyince sahne de ilerler; karar bugünkü eylemle;
// sonda özet. Toplantı ekranında seçilen paket sahneye yazılır. Yetkisi olmayan izleyici kayda yazmaz.
const { chromium } = require(process.env.PW || "playwright");
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
const bekle = (p, ms) => p.waitForTimeout(ms);
// Kart kamera varınca gelir (harita.md › Toplantı sahnesi).
const kart = (p) => p.waitForSelector("[data-sahne-kart]", { timeout: 8000 }).catch(() => {});
// Kamera oynadıysa işaretlerin ekrandaki yeri değişir.
const isaretYeri = (p) => p.evaluate(() => [...document.querySelectorAll(".sh-isaretler g[data-lo]")].map((g) => g.getAttribute("transform")).join("|"));

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  // Dış servisler (sokak, yer, arşiv) kapalı: sonuç ağa bağlı kalmasın; harita ülke çizimiyle sürer.
  await ctx.route(/openfreemap|nominatim|wikimedia/, (r) => r.abort());
  const p = await ctx.newPage();
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(e.message));
  p.on("dialog", (d) => d.accept());
  const oku = (x = p) => x.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-dil", "tr"); });
  await p.goto("about:blank");
  await p.goto(B + "#/nextday");
  await bekle(p, 1200);
  await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.planlar.find((x) => x.id === "nd-yarin").durum = "toplantida";
    localStorage.setItem(k, JSON.stringify(d));
  }, K);

  // 1. Sahne
  await p.goto("about:blank");
  await p.goto(B + "#/nextday/nd-yarin/sahne");
  await p.waitForSelector("[data-sahne-harita='1']", { timeout: 15000 }).catch(() => {});
  await bekle(p, 1500);
  ok(await p.locator("[data-sahne]").count() === 1, "sahne açılır");
  ok(await p.locator("[data-sahne-harita='1'] canvas").count() === 1, "harita çizildi");
  const madde = await p.locator("[data-sahne-madde]").count();
  ok(madde >= 3, `şeritte maddeler (${madde})`);
  await kart(p);
  ok(await p.locator("[data-sahne-kart]").count() === 1, "başlık kartı");
  const ilkKart = await p.locator("[data-sahne-kart]").getAttribute("data-sahne-kart");
  await p.keyboard.press("ArrowRight");
  await bekle(p, 1600);
  const ikinci = await p.locator("[data-sahne-kart]").getAttribute("data-sahne-kart");
  ok(ikinci !== ilkKart && (await p.locator("[data-sahne]").getAttribute("data-sahne-sira")) === "1", "→ sonraki maddeye geçer");
  ok((await oku()).planlar.find((x) => x.id === "nd-yarin").sahne?.ogeId === ikinci, "gösterilen madde kayıtta");
  await kart(p);
  const vb1 = await isaretYeri(p);
  await p.keyboard.press("ArrowRight");
  await bekle(p, 300);
  await kart(p);
  const vb2 = await isaretYeri(p);
  ok(vb1 !== vb2, "harita maddeye uçar");

  // 2. Kumanda (aynı tarayıcının ikinci sekmesi; demoda kayıt sekmeler arasında eşitlenir)
  const k = await ctx.newPage();
  k.on("dialog", (d) => d.accept());
  k.on("pageerror", (e) => hatalar.push(e.message));
  await k.setViewportSize({ width: 390, height: 844 });
  await k.goto(B + "#/nextday/nd-yarin/kumanda");
  await bekle(k, 1500);
  const sahneKart = await p.locator("[data-sahne-kart]").getAttribute("data-sahne-kart");
  ok((await k.locator("[data-kumanda-kart]").getAttribute("data-kumanda-kart")) === sahneKart, "kumanda sahnedeki maddeyi gösterir");
  await k.locator("[data-kumanda-ileri]").click();
  await bekle(p, 1800);
  const kk = await k.locator("[data-kumanda-kart]").getAttribute("data-kumanda-kart");
  ok((await p.locator("[data-sahne-kart]").getAttribute("data-sahne-kart")) === kk, "kumandadan ilerleyince sahne de ilerler");
  ok(await k.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, "kumanda 390 px taşma yok");
  // Karar: bekleyen maddeye kadar ilerle, kabul et
  let karar = false;
  for (let i = 0; i < madde && !karar; i++) {
    if (await k.locator("[data-kumanda-karar=kabul]").count()) karar = true;
    else {
      await k.locator("[data-kumanda-ileri]").click();
      await bekle(k, 500);
    }
  }
  ok(karar, "karar bekleyen PKG'de kumandada Kabul/Reddet");
  if (karar) {
    const id = await k.locator("[data-kumanda-kart]").getAttribute("data-kumanda-kart");
    const once = await k.locator("[data-sahne-sayac]").innerText();
    await k.locator("[data-kumanda-karar=kabul]").click();
    await bekle(k, 600);
    ok((await oku(k)).paketler.find((x) => x.id === id).durum === "onaylandi", "kumandadan kabul kayda işler");
    ok((await k.locator("[data-kumanda-kart]").getAttribute("data-kumanda-kart")) !== id, "kabulden sonra sonraki maddeye geçer");
    ok((await k.locator("[data-sahne-sayac]").innerText()) !== once, "sayaç değişti");
  }

  // 3. Özet
  await p.locator("[data-sahne-ozet]").click();
  await p.waitForSelector("[data-sahne-ozeti]", { timeout: 8000 }).catch(() => {});
  ok(await p.locator("[data-sahne-ozeti]").count() === 1, "özet sahnede");
  ok(/\d+/.test(await p.locator(".sh-ozet-cumle").innerText()), "özet sonucu sayıyla söyler");
  ok(await k.locator("[data-sahne-ozeti]").count() === 1, "kumanda da özette");

  // 4. Toplantı ekranında seçilen paket sahneye yazılır
  await p.goto(B + "#/nextday/nd-yarin/toplanti");
  await bekle(p, 1400);
  ok(await p.locator("[data-toplanti-sahne]").count() === 1 && (await p.locator("[data-toplanti-kumanda]").count()) === 1, "toplantı ekranında Sahne ve Kumanda");
  const kalemler = await p.locator("[data-toplanti-kalem]").evaluateAll((l) => l.map((e) => e.getAttribute("data-toplanti-kalem")));
  await p.locator(`[data-toplanti-kalem="${kalemler[kalemler.length - 1]}"]`).first().click();
  await bekle(p, 500);
  ok((await oku()).planlar.find((x) => x.id === "nd-yarin").sahne?.ogeId === kalemler[kalemler.length - 1], "toplantıda seçilen paket sahneye yazıldı");
  // Seçim gösterimdir: geri al adımı açmaz (geriAl.ts → IZ). Aynı pencerede plan ekranına geç.
  await p.evaluate(() => (location.hash = "#/nextday/nd-yarin"));
  await bekle(p, 1200);
  const ga = p.locator("[data-geri-al]").first();
  ok((await ga.count()) === 0 || (await ga.getAttribute("aria-disabled")) === "true", "sahne seçimi geri al adımı açmaz");

  // 5. Yetkisi olmayan izleyici kayda yazmaz
  const d = await oku();
  const izleyici = d.kisiler.find((x) => x.birim === "newsdesk" && !x.pasif && !x.hesapYoneticisi);
  if (izleyici) {
    await p.evaluate((id) => localStorage.setItem("trt-planlama-oturum", id), izleyici.id);
    await p.goto("about:blank");
    await p.goto(B + "#/nextday/nd-yarin/sahne");
    await bekle(p, 1500);
    const onceki = (await oku()).planlar.find((x) => x.id === "nd-yarin").sahne?.ogeId;
    await p.keyboard.press("ArrowRight");
    await bekle(p, 400);
    ok((await oku()).planlar.find((x) => x.id === "nd-yarin").sahne?.ogeId === onceki, "izleyicinin gezinmesi kayda yazılmaz");
  }

  // 6. Arapça sahne, telefonda taşma yok
  await p.evaluate(() => localStorage.setItem("trt-planlama-dil", "ar"));
  await p.setViewportSize({ width: 390, height: 844 });
  await p.goto("about:blank");
  await p.goto(B + "#/nextday/nd-yarin/sahne");
  await bekle(p, 1500);
  ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, "sahne 390 px Arapça taşma yok");

  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
