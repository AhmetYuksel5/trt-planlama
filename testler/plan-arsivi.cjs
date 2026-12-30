// Next Day ve Weekly listesi (kullanıcı): biten ay tek satır, basınca günleri; biten yıl tek satır, basınca ayları, ay basınca günleri.
// Yıl dönümü sabit saatle denenir; açık satırlar plana girip dönünce de açık; 390 pikselde taşma yok (tr, ar).
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: "Europe/Istanbul" });
  const p = await c.newPage();
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  await p.clock.setFixedTime(new Date("2026-12-30T10:00:00+03:00"));
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(900); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/nextday");
  await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const o = d.planlar.find((x) => x.durum === "devralindi");
    const ek = (tarih) => ({ ...o, id: "pa-" + tarih, tarih, basliklar: [], ekip: [], hazirPaketler: [], kopyaKaynagi: undefined });
    d.planlar.push(...["2026-11-30", "2026-11-29", "2026-10-05", "2025-12-31", "2025-12-30", "2025-03-01"].map(ek));
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, K);
  await git("#/nextday");
  const gruplar = () => p.locator("[data-plan-grubu]").evaluateAll((l) => l.map((e) => e.getAttribute("data-plan-grubu")).join());
  const plan = (t) => p.locator(`a.kalin[href="#/nextday/pa-${t}"]`).count();
  ok((await gruplar()) === "2026-11,2026-10,2025", "biten aylar ve biten yıl tek satır: " + (await gruplar()));
  ok((await p.locator("[data-plan-grubu]").first().innerText()).replace(/\s+/g, " ").trim() === "Kasım 2026 2 plan", "ayın adı ve plan sayısı");
  ok((await plan("2026-11-30")) === 0 && (await p.locator('a.kalin[href^="#/nextday/"]').count()) >= 3, "bu ayın günleri açık, biten ayınki kapalı");
  await p.click('[data-plan-grubu="2026-11"]');
  ok((await plan("2026-11-30")) === 1 && (await plan("2026-11-29")) === 1 && (await plan("2026-10-05")) === 0, "aya basınca yalnız onun günleri açıldı");
  await p.click('[data-plan-grubu="2025"]');
  ok((await gruplar()) === "2026-11,2026-10,2025,2025-12,2025-03" && (await plan("2025-12-31")) === 0, "yıla basınca ayları açıldı");
  await p.click('[data-plan-grubu="2025-12"]');
  ok((await plan("2025-12-31")) === 1, "yılın ayına basınca günleri açıldı");
  await p.click('a.kalin[href="#/nextday/pa-2025-12-31"]');
  await p.waitForTimeout(600);
  await p.goBack();
  await p.waitForTimeout(600);
  ok((await plan("2025-12-31")) === 1, "plandan dönünce açık kaldı");
  await p.click('[data-plan-grubu="2026-11"]');
  ok((await plan("2026-11-30")) === 0, "yeniden basınca kapandı");
  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await git("#/nextday");
    await p.click('[data-plan-grubu="2025"]');
    ok((await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) <= 0, `390 pikselde taşma yok (${dil})`);
    ok((await p.locator('[data-plan-grubu="2025-12"]').boundingBox()).height >= 44, `dokunma alanı (${dil})`);
    if (process.env.EKRAN) await p.screenshot({ path: `${process.env.EKRAN}/pa-${dil}.png`, fullPage: true });
  }
  // Weekly: aynı kural; iki aya yayılan hafta bitmeden katlanmaz.
  await p.setViewportSize({ width: 1280, height: 900 });
  await p.evaluate((k) => {
    localStorage.setItem("trt-planlama-dil", "tr");
    const d = JSON.parse(localStorage.getItem(k));
    const o = d.haftalik[0];
    d.haftalik = ["2026-12-26", "2026-12-19", "2026-11-28", "2026-11-07", "2025-12-20"].map((b) => ({ ...o, id: "ha-" + b, baslangic: b, durum: "kesinlesti", kalemler: [], dosyaBilgileri: [], canlilar: [], nafizeler: [], anaKonular: [] }));
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, K);
  const hafta = (t) => p.locator(`a.kalin[href="#/haftalik/ha-${t}"]`).count();
  await git("#/haftalik");
  ok((await gruplar()) === "2026-11,2025", "Weekly: biten ay ve yıl tek satır: " + (await gruplar()));
  ok((await hafta("2026-12-19")) === 1 && (await hafta("2026-11-07")) === 0 && (await hafta("2026-11-28")) === 1, "Weekly: Aralık'a taşan Kasım haftası açık, biteni kapalı");
  await p.click('[data-plan-grubu="2026-11"]');
  ok((await hafta("2026-11-07")) === 1, "Weekly: aya basınca haftaları açıldı");
  await p.click('[data-plan-grubu="2025"]');
  await p.click('[data-plan-grubu="2025-12"]');
  ok((await hafta("2025-12-20")) === 1, "Weekly: yıldan aya, aydan haftaya");
  if (process.env.EKRAN) await p.screenshot({ path: `${process.env.EKRAN}/pa-hafta.png` });
  await p.clock.setFixedTime(new Date("2027-01-01T10:00:00+03:00"));
  await git("#/haftalik");
  ok((await hafta("2026-12-26")) === 1 && (await hafta("2026-12-19")) === 0 && (await gruplar()) === "2026,2025", "Weekly: 1 Ocak'ta süren hafta açık, ötekiler yılın altında");
  await p.setViewportSize({ width: 390, height: 844 });
  ok((await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) <= 0, "Weekly: 390 pikselde taşma yok");
  // Yıl döner: 2026'nın ayları da yılın altına girer.
  await p.setViewportSize({ width: 1280, height: 900 });
  await p.evaluate(() => localStorage.setItem("trt-planlama-dil", "tr"));
  await p.clock.setFixedTime(new Date("2027-01-02T10:00:00+03:00"));
  await git("#/nextday");
  ok((await gruplar()) === "2026,2025", "yıl bitince yıla döndü: " + (await gruplar()));
  await p.click('[data-plan-grubu="2026"]');
  ok((await gruplar()).startsWith("2026,2026-12,2026-11,2026-10"), "yılın içinde aylar yeniden eskiye");
  if (process.env.EKRAN) { await p.click('[data-plan-grubu="2026-12"]'); await p.screenshot({ path: `${process.env.EKRAN}/pa-yil.png`, fullPage: true }); }
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
