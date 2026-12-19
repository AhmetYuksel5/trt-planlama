// Haftalık öneri raporu (kullanıcı: her Perşembe 15:00, yönetici panelinde üstte, basınca açılsın, PDF; yöneticiye bildirim).
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const gir = async (yol, kim = "yo1", dil = "tr") => {
    await p.goto(B);
    await p.evaluate(([k, d]) => { localStorage.setItem("trt-planlama-oturum", k); localStorage.setItem("trt-planlama-dil", d); }, [kim, dil]);
    await p.goto("about:blank");
    await p.goto(B + yol);
    await p.waitForTimeout(1200);
  };
  await p.goto(B);
  await p.evaluate(() => localStorage.clear());
  await gir("#/panel");
  // Yönetim salonunda rapor kapağı (kullanıcı: raporların son hali salonda; panelin kartı kalktı).
  const kapak = p.locator('[data-sl-rapor][href^="#/oneri-raporu/"]').first();
  ok((await kapak.count()) === 1, "salonda haftalık öneri raporu kapağı");
  const kayit = await p.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => /^trt-planlama-v\d+$/.test(k)))));
  ok((kayit.oneriRaporlari ?? []).length === 1, "sistem haftayı işaretledi: " + JSON.stringify(kayit.oneriRaporlari));
  const h = kayit.hareketler.find((x) => x.tip === "oneriRaporuHazir");
  ok(!!h && h.veri.kime.split(",").includes("yo1"), "bildirim yöneticiye gidiyor");
  await kapak.click();
  await p.waitForTimeout(800);
  ok(/#\/oneri-raporu\//.test(p.url()), "kapağa basınca rapor açılır");
  ok((await p.locator("[data-oneri-raporu]").count()) === 1, "rapor çizildi");
  // Özet: manşet ve dört sayılık şerit; karar bekleyen yok (kullanıcı: toplantının işi).
  ok((await p.locator("[data-or-ozet] .or-serit-sayi").count()) === 4, "özette dört sayı");
  ok((await p.locator("[data-or-manset]").count()) === 1, "manşet cümlesi");
  ok((await p.locator("[data-or-muhabirler] tbody tr").count()) >= 1, "muhabir tablosu dolu");
  const n = await p.locator("[data-or-tam]").count();
  // Ekler kapalı; sayım DOM'da.
  ok((await p.locator("[data-or-liste] tbody tr:not(.or-gun-satiri)").count()) === n, "Ek A ile Ek C aynı sayıda öneri: " + n);
  ok(!(await p.content()).includes("karar süresi") , "karar süresi yok");
  // Önceki hafta seçimi
  const sec = p.locator(".sayfa-basi select");
  const ikinci = await sec.locator("option").nth(1).getAttribute("value");
  await sec.selectOption(ikinci);
  await p.waitForTimeout(500);
  ok(p.url().endsWith(ikinci), "hafta seçici önceki haftayı açar");
  // Muhabir göremez
  await gir("#/oneri-raporu", "mu1");
  ok((await p.locator("[data-oneri-raporu]").count()) === 0, "muhabir raporu açamaz");
  // Telefon: taşma
  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await gir("#/oneri-raporu", "yo1", dil);
    const tasma = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(tasma === 0, `390px ${dil} rapor taşma ${tasma}`);
    await gir("#/panel", "yo1", dil);
    const t2 = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(t2 === 0, `390px ${dil} panel taşma ${t2}`);
  }
  await p.setViewportSize({ width: 1440, height: 1000 });
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | ").slice(0, 300));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
