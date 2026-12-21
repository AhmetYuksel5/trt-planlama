// Yönetici takvimi (kullanıcı: yalnız aylık ve yıllık plandan, günlük planın rutini yok): salonda tam sayfa;
// birkaç güne yayılan olay tek şerit, aylığa alınmış yıllık olay bir kez, katman süzgeci, takip kartı
// (sorumlu, eksik), eksik kalanlar, yıl görünümü; Next Day başlıkları takvimde yok; 390 pikselde taşma yok.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const hatalar = [];
  for (const dil of ["tr", "ar"]) {
    const p = await b.newPage({ viewport: { width: 1440, height: 1200 } });
    p.on("pageerror", (e) => hatalar.push(String(e)));
    const git = async (yol) => { await p.goto("about:blank"); await p.goto(B + yol); await p.waitForTimeout(1000); };
    await p.goto(B);
    await p.evaluate((d) => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", d); localStorage.setItem("trt-planlama-oturum", "yo1"); }, dil);
    await git("#/salon/takvim");
    ok((await p.locator("[data-yt-ay] [data-yt-hafta]").count()) >= 4, `${dil}: ay ızgarası`);
    // Zirve 3 güne yayılıyor: tek şerit (haftayı aşmıyorsa bir parça).
    ok((await p.locator('[data-yt-serit="ao-zirve"]').count()) >= 1, `${dil}: çok günlü olay şerit`);
    // Aylığa alınmış yıllık olay (yo-zirve) ikinci kez görünmez.
    ok((await p.locator('[data-yt-serit="yo-zirve"], [data-yt-oge="yo-zirve"]').count()) === 0, `${dil}: aylığa alınmış yıllık olay tekrar yok`);
    ok((await p.locator('[data-yt-serit="yo-iklim"]').count()) >= 1, `${dil}: aylığa alınmamış yıllık olay (yalnız ay) şerit`);
    // Günlük planın başlıkları takvimde yok.
    const basliklar = await p.evaluate(() => {
      const d = JSON.parse(localStorage.getItem("trt-planlama-v25"));
      return d.basliklar.map((x) => x.ad).filter(Boolean);
    });
    const metin = await p.locator("[data-yt-ay]").innerText();
    ok(!basliklar.some((x) => metin.includes(x)), `${dil}: Next Day başlıkları takvimde yok`);
    // Katman kapatılınca yıllık şerit gider.
    await p.locator('[data-yt-katman="yillik"]').click();
    await p.waitForTimeout(200);
    ok((await p.locator('[data-yt-serit="yo-iklim"]').count()) === 0, `${dil}: yıllık katmanı kapandı`);
    await p.locator('[data-yt-katman="yillik"]').click();
    await p.waitForTimeout(200);
    // Eksik kalanlar ve takip kartı.
    ok((await p.locator('[data-yt-eksik="yo-iklim"]').count()) === 1, `${dil}: aylığa alınmamış olay eksiklerde`);
    await p.locator('[data-yt-serit="yo-iklim"]').first().click();
    await p.waitForTimeout(300);
    ok((await p.locator('[data-yt-kart="yo-iklim"] [data-yt-sorumlu="pl1"]').count()) === 1, `${dil}: kartta plan sorumlusu`);
    ok((await p.locator('[data-yt-kart="yo-iklim"] [data-yt-kart-eksik="aylikYok"]').count()) === 1, `${dil}: kartta eksik uyarısı`);
    ok((await p.locator('[data-yt-kart="yo-iklim"] [data-yt-kaynak]').getAttribute("href")).startsWith("#/yillik/"), `${dil}: kart kaynağa bağlı`);
    await p.locator('[data-yt-serit="ao-zirve"]').first().click();
    await p.waitForTimeout(300);
    ok((await p.locator('[data-yt-kart="ao-zirve"] [data-yt-gerceklesen]').count()) === 1, `${dil}: aylık olayda plandan gerçekleşen`);
    // Yıl görünümü, sonraki yıl.
    await p.locator('[data-yt-gorunum="yil"]').click();
    await p.locator("button[aria-label]").filter({ has: p.locator("svg.lucide-chevron-right") }).first().click();
    await p.waitForTimeout(300);
    ok((await p.locator("[data-yt-yil-ay]").count()) === 12, `${dil}: yıl görünümünde 12 ay`);
    ok((await p.locator("[data-yt-yil] [data-yt-oge]").count()) >= 4, `${dil}: gelecek yılın olayları`);
    // 390 piksel.
    await p.locator(".yt-kart button[aria-label]").click().catch(() => {});
    await p.locator('[data-yt-gorunum="ay"]').click();
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForTimeout(300);
    const tasma = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(tasma <= 0, `${dil}: 390 pikselde taşma yok (${tasma})`);
    // Telefonda dokunma güne düşer (şerit 44 pikselden küçük): günün penceresi, oradan takip kartı.
    await p.locator("[data-yt-bugun]").click();
    await p.waitForTimeout(300);
    const zirveGunu = await p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")).aylik.flatMap((a) => a.olaylar || []).find((o) => o.id === "ao-zirve").tarih);
    await p.locator(`[data-yt-gun="${zirveGunu}"]`).click();
    await p.waitForTimeout(400);
    ok((await p.locator(`dialog[open] [data-yt-gun-penceresi] [data-yt-oge="ao-zirve"]`).count()) === 1, `${dil}: telefonda günün penceresi`);
    await p.locator(`dialog[open] [data-yt-oge="ao-zirve"]`).click();
    await p.waitForTimeout(600);
    ok((await p.locator("dialog[open] [data-yt-kart]").count()) === 1, `${dil}: telefonda takip kartı pencerede`);
    await p.close();
  }
  // Menü: yöneticide Takvim salonun takvimi.
  const p = await b.newPage();
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "yo1"); });
  await p.goto("about:blank"); await p.goto(B + "#/"); await p.waitForTimeout(900);
  ok((await p.locator('.menu a[href="#/salon/takvim"]').count()) > 0, "yönetici menüsünde Takvim");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
