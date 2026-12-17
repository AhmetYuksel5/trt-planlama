// Plandaki kaydın önerisi her görünümde (kullanıcı: plandaki gelişme ya da paketin hangi öneriden geldiğini görmek
// istiyorum; Next Day'de kısmen var, Weekly'de bulamadım). Öneriden gelen gelişme, PKG ve Weekly kalemi: Next Day klasik
// ve serbest, Weekly klasik, serbest ve belge görünümünde aynı 💡 (`data-plan-oneri`); basınca önerinin penceresi plan
// ekranının üstünde, sayfa değişmez. Eski tasarımda da. Kural src/ekranlar/oneri/OneriyiAc.tsx, serbestte
// src/ekranlar/serbest/KayitDugmesi.ts → oneriSimgeleri.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(e.message));
  const ayar = (x) => p.evaluate((x) => Object.entries(x).forEach(([k, v]) => localStorage.setItem(k, v)), x);
  const git = async (h, x = {}) => { await p.goto(B + "surum.json"); await ayar(x); await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(2600); };
  await p.goto(B + "surum.json");
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-dil", "tr"); });
  await git("#/");
  const d = await p.evaluate((K) => JSON.parse(localStorage.getItem(K)), K);
  const ndSayi = d.gelismeler.filter((g) => g.planId === "nd-yarin" && g.oneriId).length + d.paketler.filter((x) => x.planId === "nd-yarin" && x.oneriId).length;
  const hf = d.haftalik.find((h) => h.id === "hf-gelecek");
  ok(ndSayi > 0 && hf.kalemler.some((k) => k.oneriId), "demoda öneriden gelen kayıtlar var");

  // Pencere açılıyor, sayfa değişmiyor.
  const dene = async (ad) => {
    // Klasik görünümde simge satır şeridinde; şerit satırın üzerine gelince açılıyor.
    const s = p.locator("[data-plan-oneri]").first();
    await s.scrollIntoViewIfNeeded();
    const satir = s.locator("xpath=ancestor::*[contains(@class,'belge-satir')][1]");
    if (await satir.count()) await satir.hover();
    const adres = await p.evaluate(() => location.hash);
    // Kapalı bölümün (details) içindeyse önce bölümü aç.
    await s.evaluate((x) => { for (let y = x.closest("details"); y; y = y.parentElement?.closest("details")) y.open = true; });
    await p.waitForTimeout(200);
    await s.click();
    await p.waitForTimeout(500);
    const acik = await p.locator("dialog[open]").count();
    ok(acik >= 1 && (await p.evaluate(() => location.hash)) === adres, `${ad}: 💡 önerinin penceresini açtı, sayfa değişmedi`);
    await p.keyboard.press("Escape");
    await p.waitForTimeout(300);
  };

  await git("#/nextday/nd-yarin", { "trt-planlama-nd-gorunum": "klasik" });
  ok((await p.locator("[data-plan-oneri]").count()) >= ndSayi, `Next Day klasik: her öneri kaydında 💡 (${await p.locator("[data-plan-oneri]").count()}/${ndSayi})`);
  await dene("Next Day klasik");

  await git("#/nextday/nd-yarin", { "trt-planlama-nd-gorunum": "serbest" });
  ok((await p.locator("[data-sb-duzenleyici] [data-plan-oneri]").count()) > 0, `Next Day serbest: bağlı satırlarda 💡 (${await p.locator("[data-sb-duzenleyici] [data-plan-oneri]").count()})`);
  await dene("Next Day serbest");
  ok(!(await p.locator("[data-sb-temiz]").innerText().catch(() => "")).includes("Öneriyi aç"), "temiz kopyada simge yok");

  const hfGorunen = hf.kalemler.filter((k) => k.oneriId && k.karar !== "ret").map((k) => k.id);
  await git("#/haftalik/hf-gelecek", { "trt-planlama-hf-gorunum": "klasik" });
  const kartlar = await p.evaluate(() => [...document.querySelectorAll("[data-kalem]")].filter((x) => x.querySelector("[data-plan-oneri]")).map((x) => x.getAttribute("data-kalem")));
  ok(kartlar.length > 0 && (await p.locator("a[href^='#/oneriler/']:visible").count()) === 0, `Weekly klasik: kalemlerde yazı bağı yerine 💡 (${kartlar.join(",")})`);
  ok(kartlar.every((id) => hfGorunen.includes(id)), "yalnız öneriden gelen kalemlerde");
  await dene("Weekly klasik");

  await git("#/haftalik/hf-gelecek", { "trt-planlama-hf-gorunum": "serbest" });
  ok((await p.locator("[data-sb-duzenleyici] [data-plan-oneri]").count()) > 0, `Weekly serbest: bağlı satırlarda 💡 (${await p.locator("[data-sb-duzenleyici] [data-plan-oneri]").count()})`);
  await dene("Weekly serbest");

  // Modern tasarımda da; satırın işlem düğmeleri sütundan taşmıyor (kullanıcı: düğmeler soldan taşıyordu).
  await git("#/haftalik/hf-gelecek", { "trt-planlama-hf-gorunum": "klasik", "trt-planlama-tasarim": "modern" });
  ok((await p.locator(".mh-satir [data-plan-oneri]").count()) > 0, `Weekly modern: satırda öneri çipi (${await p.locator(".mh-satir [data-plan-oneri]").count()})`);
  const tasan = await p.$$eval(".mh-satir-islem", (a) => a.filter((x) => x.scrollWidth > x.clientWidth + 1).length);
  ok(tasan === 0, `Weekly modern: işlem düğmeleri sütuna sığıyor (taşan ${tasan})`);
  await dene("Weekly modern");

  // Eski tasarımda da (eskiden yalnız yeni tasarımda).
  await git("#/nextday/nd-yarin", { "trt-planlama-nd-gorunum": "klasik", "trt-planlama-tasarim": "eski" });
  const eski = await p.evaluate(() => document.documentElement.dataset.tasarim ?? "");
  ok((await p.locator("[data-plan-oneri]").count()) > 0, `eski tasarımda da 💡 (${eski || "?"})`);

  // Telefon: taşma yok.
  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await git("#/nextday/nd-yarin", { "trt-planlama-dil": dil, "trt-planlama-nd-gorunum": "serbest" });
    const t = await p.evaluate(() => Math.max(document.documentElement.scrollWidth, innerWidth) - 390);
    ok(t <= 1, `390 px taşma yok (${dil}): ${t}`);
  }
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
