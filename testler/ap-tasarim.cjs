// "AP tasarım" görünümü (kullanıcı: AP'nin planlama sayfasının aynısı, renkler bizim; ekranlar/ap/ApPlan.tsx).
// Next Day: görünüm seçicide "AP tasarım", her başlık bir kart (öncelik, başlık, açıklama, yer, tür çipleri),
// filtre ve arama, masaüstünde yanda ayrıntı (Biçimler sekmeleri, Düzenle başlık kartını açar). Weekly: gün
// bantları, Güncel/Geçmiş sekmeleri. Telefonda ayrıntı tam ekran, Kapat ve geri tuşu kapatır; 390 px taşma yok.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const hatalar = [];
  const ac = async (w, h, dil = "tr") => {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on("pageerror", (e) => hatalar.push(e.message));
    await p.goto(B);
    await p.waitForTimeout(600);
    await p.goto(B + "surum.json");
    await p.evaluate((dil) => { localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-dil", dil); }, dil);
    return p;
  };
  const veri = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));

  // --- Next Day, masaüstü ---
  const p = await ac(1440, 950);
  await p.goto(B + "#/nextday/nd-yarin");
  await p.waitForTimeout(900);
  // Klasikte görünüm seçici "⋯" menüsünde.
  if (!(await p.locator('[data-nd-gorunum="ap"]').isVisible().catch(() => false))) await p.locator('[aria-label="Diğer işlemler"], button[title="Diğer işlemler"]').first().click();
  await p.click('[data-nd-gorunum="ap"]');
  await p.waitForTimeout(500);
  ok((await p.locator("[data-ap-nextday]").count()) === 1, "Next Day'de AP görünümü açıldı");
  ok((await p.evaluate(() => localStorage.getItem("trt-planlama-nd-gorunum"))) === "ap", "seçim tarayıcıda");
  const d = await veri(p);
  const plan = d.planlar.find((x) => x.id === "nd-yarin");
  const kartlar = await p.locator("[data-ap-kart]").evaluateAll((l) => l.map((x) => x.dataset.apKart));
  ok(plan.basliklar.every((pb) => kartlar.includes(pb.id)), `her başlık bir kart (${plan.basliklar.length}/${kartlar.length})`);
  ok((await p.locator("[data-ap-gun]").count()) === 1, "tek gün bandı");
  ok(Number(await p.locator("[data-ap-adet]").getAttribute("data-ap-adet")) === kartlar.length, "sayı kart sayısı");
  // Masaüstünde ilk kart ayrıntıda, seçili.
  ok((await p.locator(`[data-ap-ayrinti="${kartlar[0]}"]`).count()) === 1, "masaüstünde ilk kartın ayrıntısı yanda");
  // Masaüstünde de Kapat (AP'deki gibi): liste tam genişlik, karta basınca ayrıntı geri gelir.
  const genislikOnce = (await p.locator(".ap-liste-kutu").boundingBox()).width;
  await p.click("[data-ap-kapat]");
  await p.waitForTimeout(200);
  ok((await p.locator("[data-ap-ayrinti]").count()) === 0, "masaüstünde Kapat ayrıntıyı kapatır");
  ok((await p.locator(".ap-liste-kutu").boundingBox()).width > genislikOnce + 200, "Kapat'tan sonra liste tam genişlik");
  await p.click(`[data-ap-kart="${kartlar[0]}"]`);
  await p.waitForTimeout(200);
  ok((await p.locator(`[data-ap-ayrinti="${kartlar[0]}"]`).count()) === 1, "karta basınca ayrıntı geri gelir");
  // PKG'li bir başlık: çip ve ayrıntıdaki PKG sekmesi paket sayısıyla.
  const pkgli = plan.basliklar.find((pb) => d.paketler.some((x) => x.planId === plan.id && x.planBaslikId === pb.id && x.durum !== "iptal"));
  if (pkgli) {
    const n = d.paketler.filter((x) => x.planId === plan.id && x.planBaslikId === pkgli.id && x.durum !== "iptal").length;
    ok((await p.locator(`[data-ap-kart="${pkgli.id}"] [data-ap-cip="pkg"]`).count()) === 1, "PKG'li kartta PKG çipi");
    await p.click(`[data-ap-kart="${pkgli.id}"]`);
    await p.waitForTimeout(200);
    ok((await p.locator(`[data-ap-kart="${pkgli.id}"]`).getAttribute("aria-pressed")) === "true", "basılan kart seçili");
    await p.click('[data-ap-bicim-sekme="pkg"]');
    ok((await p.locator('[data-ap-ayrinti] [data-ap-oge="pkg"]').count()) === n, `ayrıntıda PKG maddeleri (${n})`);
    ok((await p.locator('[data-ap-bicim-sekme="pkg"]').innerText()).includes(`(${n})`), "sekmede sayı");
  } else ok(false, "PKG'li başlık bulunamadı");
  // Filtre: yalnız canlı.
  await p.click("[data-ap-suzgec]");
  const canliVar = (await p.locator('[data-ap-suzgec-tur="canli"]').count()) === 1;
  if (canliVar) {
    await p.click('[data-ap-suzgec-tur="canli"]');
    await p.waitForTimeout(200);
    const l = await p.locator("[data-ap-kart]").count();
    ok(l > 0 && l < kartlar.length && (await p.locator("[data-ap-kart]").evaluateAll((x) => x.every((k) => !!k.querySelector('[data-ap-cip="canli"]')))), "canlı filtresi yalnız canlılı kartlar");
    await p.click('[data-ap-suzgec-tur="canli"]');
  }
  // Arama.
  const ilkBaslik = d.basliklar.find((x) => x.id === plan.basliklar[0].baslikId).ad;
  await p.fill("[data-ap-ara]", ilkBaslik);
  await p.waitForTimeout(200);
  ok((await p.locator(`[data-ap-kart="${plan.basliklar[0].id}"]`).count()) === 1 && (await p.locator("[data-ap-kart]").count()) <= kartlar.length, "arama başlığı bulur");
  await p.fill("[data-ap-ara]", "zzzz-yok");
  await p.waitForTimeout(200);
  ok((await p.locator("[data-ap-kart]").count()) === 0 && (await p.locator(".ap-bos").count()) === 1, "eşleşmeyen aramada boş");
  await p.fill("[data-ap-ara]", "");
  // Düzenle: klasik başlık kartı pencerede.
  await p.click(`[data-ap-kart="${plan.basliklar[0].id}"]`);
  await p.click("[data-ap-duzenle]");
  await p.waitForTimeout(400);
  ok((await p.locator("dialog[open]").count()) === 1, "Düzenle başlık kartını pencerede açar");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);

  // --- Weekly, masaüstü ---
  const hid = d.haftalik[d.haftalik.length - 1].id;
  await p.goto(B + "#/haftalik/" + hid);
  await p.waitForTimeout(900);
  await p.click('[data-hf-gorunum="ap"]');
  await p.waitForTimeout(500);
  ok((await p.locator("[data-ap-haftalik]").count()) === 1, "Weekly'de AP görünümü");
  ok((await p.locator('[data-ap-sekme="guncel"]').count()) === 1 && (await p.locator('[data-ap-sekme="gecmis"]').count()) === 1, "Güncel ve Geçmiş sekmeleri");
  const gunler = await p.locator("[data-ap-gun]").evaluateAll((l) => l.map((x) => x.dataset.apGun));
  const sirali = gunler.filter((g) => g !== "belirsiz");
  ok(gunler.length > 0 && sirali.join() === [...sirali].sort().join(), "gün bantları sıralı: " + gunler.join(","));
  await p.close();

  // --- Telefon: tam ekran ayrıntı, Kapat ve geri tuşu; taşma yok (tr, ar) ---
  for (const dil of ["tr", "ar"]) {
    const t = await ac(390, 844, dil);
    await t.evaluate(() => { localStorage.setItem("trt-planlama-nd-gorunum", "ap"); localStorage.setItem("trt-planlama-hf-gorunum", "ap"); });
    await t.goto(B + "#/nextday/nd-yarin");
    await t.waitForTimeout(900);
    ok((await t.locator("[data-ap-ayrinti]").count()) === 0, `${dil}: telefonda seçimsiz ayrıntı yok`);
    const tasma = await t.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(tasma <= 0, `${dil}: Next Day 390 px taşma yok (${tasma})`);
    const kucuk = await t.evaluate(() => [...document.querySelectorAll(".ap-arac button, .ap-ara, .ap-sira, .ap-sekmeler button")].filter((x) => x.offsetParent).map((x) => x.getBoundingClientRect().height).filter((h) => h < 43.5).length);
    ok(kucuk === 0, `${dil}: araçlar 44 px (${kucuk})`);
    await t.locator("[data-ap-kart]").first().click();
    await t.waitForTimeout(300);
    const ay = t.locator(".ap-ayrinti.tam-ekran");
    ok((await ay.count()) === 1 && (await ay.boundingBox()).width >= 389, `${dil}: ayrıntı tam ekran`);
    await t.click("[data-ap-kapat]");
    await t.waitForTimeout(300);
    ok((await t.locator("[data-ap-ayrinti]").count()) === 0, `${dil}: Kapat listeye döndürür`);
    await t.locator("[data-ap-kart]").first().click();
    await t.waitForTimeout(300);
    await t.goBack();
    await t.waitForTimeout(400);
    ok((await t.locator("[data-ap-ayrinti]").count()) === 0 && t.url().includes("#/nextday/nd-yarin"), `${dil}: geri tuşu ayrıntıyı kapatır, sayfada kalır`);
    await t.goto(B + "#/haftalik/" + hid);
    await t.waitForTimeout(900);
    // Gün şeridi (AP: All upcoming / Today) ve Weekly'nin başlık bandı.
    ok((await t.locator("[data-ap-hafta-bas]").count()) === 1, `${dil}: Weekly başlık bandı`);
    const gunSec = t.locator("[data-ap-gun-sec]");
    ok((await gunSec.count()) === 1, `${dil}: telefonda gün şeridi`);
    const secenek = await gunSec.locator("option").evaluateAll((l) => l.map((x) => x.value).filter(Boolean));
    if (secenek.length) {
      await gunSec.selectOption(secenek[0]);
      await t.waitForTimeout(200);
      const bantlar = await t.locator("[data-ap-gun]").evaluateAll((l) => l.map((x) => x.dataset.apGun));
      ok(bantlar.length === 1 && bantlar[0] === secenek[0], `${dil}: gün seçilince yalnız o gün (${bantlar.join(",")})`);
      await gunSec.selectOption("");
    }
    const t2 = await t.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok((await t.locator("[data-ap-haftalik]").count()) === 1 && t2 <= 0, `${dil}: Weekly 390 px taşma yok (${t2})`);
    await t.close();
  }
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
