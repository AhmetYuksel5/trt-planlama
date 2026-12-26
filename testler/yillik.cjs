// Yıllık plan (kullanıcı: aylık plana benzer, plan başına tek sorumlu): yıl şeridi, olay ekleme (yalnız ay),
// aylığa alma ve aylıktaki "Yıllık plandan" adayları, sorumlu seçimi, çıktı; 390 pikselde taşma yok.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const bugun = new Date();
const yil = String(bugun.getFullYear());
const ay = `${yil}-${String(bugun.getMonth() + 1).padStart(2, "0")}`;
(async () => {
  const b = await chromium.launch();
  const hatalar = [];
  for (const dil of ["tr", "ar"]) {
    const p = await b.newPage({ viewport: { width: 1400, height: 1800 } });
    p.on("pageerror", (e) => hatalar.push(String(e)));
    p.on("dialog", (x) => x.accept());
    const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
    const git = async (yol) => { await p.goto("about:blank"); await p.goto(B + yol); await p.waitForTimeout(900); };
    await p.goto(B);
    await p.evaluate((d) => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", d); localStorage.setItem("trt-planlama-oturum", "pl1"); }, dil);
    await git("#/yillik"); await p.locator("[data-yl-serit] [data-yl-ay]").first().waitFor();
    ok((await p.locator("[data-yl-serit] [data-yl-ay]").count()) === 12, `${dil}: yıl şeridinde 12 ay`);
    ok((await p.locator('[data-yl-olay="yo-zirve"] [data-yl-aylikta]').count()) >= 1, `${dil}: aylığa alınmış olay "aylıkta"`);
    ok((await p.locator('[data-yl-ayliga="yo-iklim"]').count()) === 1, `${dil}: bu aya düşen olayda "Aylığa al"`);
    ok((await p.locator('[data-plan-sorumlusu="pl1"]').count()) === 1, `${dil}: plan sorumlusu görünüyor`);

    // Aylığa doğrudan yazılan olay yıllıkta da (kullanıcı: Ocak aylıkta planlanmış, yıllıkta yoktu); kopya değil, aylıktan okunur.
    await p.evaluate(([k, y]) => {
      const d = JSON.parse(localStorage.getItem(k));
      const olay = (id, baslik, tarih) => ({ id, baslik, tarih, etiketler: [], gunler: [], ekip: [] });
      d.aylik = d.aylik.filter((a) => a.ay !== `${y}-01`);
      d.aylik.push({ id: "ap-ocak", ay: `${y}-01`, durum: "onayli", kalemler: [], olaylar: [olay("ao-ocak", "قمة يناير", `${y}-01-14`), olay("ao-ayni", "حدث مكرر", `${y}-01-20`)] });
      const yp = d.yillik.find((x) => x.yil === String(y)) ?? (d.yillik.push({ id: "yp-t", yil: String(y), durum: "hazirlik", olaylar: [] }), d.yillik.at(-1));
      yp.olaylar.push({ id: "yo-ayni", baslik: "حدث مكرر", tarih: `${y}-01-01`, yalnizAy: true, etiketler: [] });
      localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
    }, [K, yil]);
    await git("#/yillik");
    const ocak = p.locator(`[data-yl-grup="${yil}-01"]`);
    ok((await ocak.locator('[data-yl-olay="ao-ocak"] [data-yl-aylikta]').count()) === 1, `${dil}: aylıkta yazılan Ocak olayı yıllıkta, "Aylıkta" rozetiyle`);
    ok((await ocak.locator("[data-yl-olay]", { hasText: "حدث مكرر" }).count()) === 1, `${dil}: iki planda ayrı yazılmış aynı olay bir kez`);
    ok((await p.locator('[data-yl-aylik-ac="ao-ocak"]').first().getAttribute("href")) === "#/aylik/ap-ocak", `${dil}: basınca aylık plan açılır`);
    ok((await p.locator(`[data-yl-ay="${yil}-01"] .sayi-hap`).innerText()) === String(await ocak.locator("[data-yl-olay]").count()), `${dil}: yıl şeridinde Ocak sayısı`);
    await p.evaluate((k) => { const d = JSON.parse(localStorage.getItem(k)); d.aylik.find((a) => a.id === "ap-ocak").olaylar[0].baslik = "قمة يناير المعدلة"; localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now())); }, K);
    await git("#/yillik");
    ok((await p.locator('[data-yl-olay="ao-ocak"]').first().innerText()).includes("المعدلة"), `${dil}: aylıkta değişen yıllıkta da değişir`);
    await p.locator('[data-yl-gorunum="cikti"]').click();
    ok((await p.locator('[data-yl-belge-olay="ao-ocak"]').count()) === 1, `${dil}: yıllık çıktısında da`);
    await p.locator('[data-yl-gorunum="plan"]').click();

    // Aylık sayfasında aday, oradan al.
    await git("#/aylik");
    ok((await p.locator('[data-ay-yillik-olay="yo-iklim"]').count()) === 1, `${dil}: aylıkta "Yıllık plandan" adayı`);
    await p.locator('[data-ay-yillik-al="yo-iklim"]').click();
    await p.waitForTimeout(400);
    let d = await veri();
    const alinan = d.aylik.flatMap((a) => a.olaylar || []).find((o) => o.yillikOlayId === "yo-iklim");
    ok(alinan && alinan.tarihTbc && alinan.tarih === ay + "-01" && alinan.baslik === "مؤتمر المناخ الإقليمي", `${dil}: aylığa alındı (ayın ilk günü, DATE TBC)`);
    ok((await p.locator('[data-ay-yillik-olay="yo-iklim"]').count()) === 0, `${dil}: aday listeden düştü`);
    ok((await p.locator(`[data-ay-olay="${alinan && alinan.id}"]`).first().innerText()).length > 0, `${dil}: olay aylık listede`);

    // Aylıkta sorumlu ata.
    await p.locator("select[data-plan-sorumlusu]").selectOption("ou1");
    await p.waitForTimeout(300);
    d = await veri();
    ok(d.aylik.find((a) => a.ay === ay)?.sorumluId === "ou1", `${dil}: aylık plan sorumlusu atandı`);

    // Yıllıkta yeni olay: yalnız ay.
    await git("#/yillik");
    await p.locator('[data-ay-ekle="olay"]').click();
    await p.locator("[data-yl-baslik]").fill("حدث تجريبي");
    await p.locator("[data-yl-yalniz-ay]").check();
    await p.locator("select[data-yl-ay-sec]").selectOption("12");
    await p.locator("[data-yl-kaydet]").click();
    await p.waitForTimeout(400);
    d = await veri();
    const yeni = (d.yillik || []).find((x) => x.yil === yil)?.olaylar.find((o) => o.baslik === "حدث تجريبي");
    ok(yeni && yeni.yalnizAy && yeni.tarih === `${yil}-12-01`, `${dil}: yalnız ayı belli olay kaydedildi`);

    // Sonraki yıl ve çıktı.
    await p.locator("button[aria-label]").filter({ has: p.locator("svg.lucide-chevron-right") }).first().click();
    await p.waitForTimeout(300);
    ok((await p.locator("[data-yl-olay]").count()) >= 4, `${dil}: gelecek yılın olayları`);
    await p.locator('[data-yl-gorunum="cikti"]').click();
    await p.waitForTimeout(300);
    ok((await p.locator("[data-yl-belge] [data-yl-belge-olay]").count()) >= 4, `${dil}: çıktı belgesi`);

    // 390 piksel.
    await p.setViewportSize({ width: 390, height: 900 });
    await p.locator('[data-yl-gorunum="plan"]').click();
    await p.waitForTimeout(300);
    const tasma = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(tasma <= 0, `${dil}: 390 pikselde taşma yok (${tasma})`);
    await git("#/aylik");
    const tasma2 = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(tasma2 <= 0, `${dil}: aylık 390 pikselde taşma yok (${tasma2})`);
    await p.close();
  }
  // Menüde Yıllık (planlama).
  const p = await b.newPage();
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await p.goto("about:blank"); await p.goto(B + "#/ana"); await p.waitForTimeout(900);
  ok((await p.locator('a[href="#/yillik"]').count()) > 0, "planlama menüsünde Yıllık");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
