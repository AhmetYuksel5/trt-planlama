// Akan küre (harita.md › Akan küre): Dünya masasının Akış görünümü. Muhabirden İstanbul'a gelen video yay;
// zaman kaydırıcısı günü/haftayı oynatır, akış günlüğü o ana göre; küreye basınca şehir süzülür; Weekly
// açılışı için sunum. Örnek veri kurgusal.
const { chromium } = require(process.env.PW || "playwright");
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const B = "http://localhost:4173/";
const bekle = (p, ms) => p.waitForTimeout(ms);

async function ac(b, { gen = 1440, dil = "tr" } = {}) {
  const p = await b.newPage({ viewport: { width: gen, height: gen < 500 ? 844 : 900 } });
  p.hatalar = [];
  p.on("pageerror", (e) => p.hatalar.push(e.message));
  await p.goto(B);
  await p.evaluate((d) => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-dil", d); }, dil);
  await p.goto("about:blank");
  await p.goto(B + "#/harita");
  await bekle(p, 1200);
  // Telefonda görünüm seçimi Süzgeç'te (harita-telefon.cjs).
  if (await p.locator("[data-hr-suzgec-ac]").count()) await p.click("[data-hr-suzgec-ac]");
  await p.locator("[data-hr-gorunum=akis]").click();
  await p.waitForSelector("[data-ak-kure='1']", { timeout: 15000 }).catch(() => {});
  await bekle(p, 800);
  return p;
}
const satir = (p) => p.locator("[data-ak-satir]").count();

(async () => {
  const b = await chromium.launch();
  let p = await ac(b);
  ok(await p.locator("[data-akis]").count() === 1, "Akış görünümü açılır");
  ok(await p.locator("[data-ak-kure='1']").count() === 1, "küre çizildi (kara verisi indi)");
  // Hafta: gün penceresinden az değil
  const gun = await satir(p);
  await p.locator("[data-ak-kip=hafta]").click();
  await bekle(p, 500);
  const hafta = await satir(p);
  ok(hafta >= gun && hafta > 0, `haftada akış günlüğü dolu (gün ${gun}, hafta ${hafta})`);
  // Kaydırıcı başa: yalnız beklenenler kalır
  const durumlar = async () => p.locator("[data-ak-durum]").evaluateAll((l) => l.map((e) => e.getAttribute("data-ak-durum")));
  await p.locator("[data-ak-kaydirici]").fill("0");
  await bekle(p, 300);
  ok((await durumlar()).every((d) => d === "beklenen"), "kaydırıcı başta: yalnız beklenen yaylar");
  await p.locator("[data-ak-kaydirici]").fill("1");
  await bekle(p, 300);
  ok((await satir(p)) === hafta, "kaydırıcı sonda: hepsi");
  ok((await durumlar()).some((d) => d !== "beklenen"), "gelen videolar günlükte");
  // Oynat: kaydırıcı ilerler
  await p.locator("[data-ak-oynat]").click();
  await bekle(p, 1500);
  const v1 = Number(await p.locator("[data-ak-kaydirici]").inputValue());
  await bekle(p, 1500);
  const v2 = Number(await p.locator("[data-ak-kaydirici]").inputValue());
  ok(v2 > v1, `oynat kaydırıcıyı ilerletir (${v1.toFixed(2)} → ${v2.toFixed(2)})`);
  await p.locator("[data-ak-oynat]").click();
  await p.locator("[data-ak-kaydirici]").fill("1");
  await bekle(p, 400);
  // Küreye basınca şehir süzülür: İstanbul'a en yakın görünen ilk satırın şehrine bas (noktayı kendi izdüşümüyle bul)
  const t = await p.locator("[data-ak-tuval]").boundingBox();
  let secildi = false;
  for (let y = 0.25; y < 0.8 && !secildi; y += 0.04)
    for (let x = 0.25; x < 0.8 && !secildi; x += 0.04) {
      await p.mouse.click(t.x + t.width * x, t.y + t.height * y);
      if (await p.locator("[data-ak-secim-kaldir]").count()) secildi = true;
    }
  ok(secildi, "küredeki şehre basınca günlük o şehre süzülür");
  if (secildi) {
    const n = await satir(p);
    ok(n > 0 && n <= hafta, `süzülmüş günlük (${n}/${hafta})`);
    await p.locator("[data-ak-secim-kaldir]").click();
    ok((await satir(p)) === hafta, "süzgeç kalkar");
  }
  // Sürükleme seçimi değiştirmez
  await p.mouse.move(t.x + t.width / 2, t.y + t.height / 2);
  await p.mouse.down();
  await p.mouse.move(t.x + t.width / 2 + 120, t.y + t.height / 2 + 30, { steps: 8 });
  await p.mouse.up();
  ok((await p.locator("[data-ak-secim-kaldir]").count()) === 0, "sürüklemek şehir seçmez");
  // Sunum
  await p.locator("[data-ak-sunum]").click();
  await bekle(p, 1200);
  ok(await p.locator("[data-ak-sunum-ekrani]").count() === 1, "Weekly sunumu açılır");
  const oz = await p.locator("[data-ak-ozet] b").allInnerTexts();
  ok(oz.length === 3 && oz.every((x) => /^\d+$/.test(x)) && Number(oz[0]) > 0, `haftanın özeti: ${oz.join(" · ")} (paket · şehir · muhabir)`);
  await p.keyboard.press("Escape");
  await bekle(p, 300);
  ok(await p.locator("[data-ak-sunum-ekrani]").count() === 0, "Esc sunumu kapatır");
  await p.locator("[data-hr-gorunum=harita]").click();
  await bekle(p, 600);
  ok(await p.locator("[data-hr-svg]").count() === 1, "Harita görünümüne döner");
  ok(!p.hatalar.length, "sayfa hatası yok " + p.hatalar.join(" | "));
  await p.close();

  for (const dil of ["tr", "ar"]) {
    p = await ac(b, { gen: 390, dil });
    ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, `390 px taşma yok (${dil})`);
    ok(await p.locator("[data-ak-kure='1']").count() === 1, `telefonda küre (${dil})`);
    await p.locator("[data-ak-sunum]").click();
    await bekle(p, 800);
    ok(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, `sunum 390 px taşma yok (${dil})`);
    ok(!p.hatalar.length, `sayfa hatası yok (telefon ${dil}) ` + p.hatalar.join(" | "));
    await p.close();
  }
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
