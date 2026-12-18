// Haftalık öneri raporu (kullanıcı: muhabirler, masalar, kaynak/kanal, öne çıkanlar ayrı ayrı kart değil temiz tablo;
// solda isimler, üstte veriler; önce bakıp onaylayacak): varsayılan tablo, "Kart" eski görünüm. Önerinin yolu üç huni
// tasarımı ve eski çubuklar. 390 pikselde sayfa taşmaz (tablo kendi kutusunda kayar), Türkçe ve Arapça.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const hata = [];
  for (const dil of ["tr", "ar"]) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    p.on("pageerror", (e) => hata.push(e.message));
    await p.goto(B); await p.waitForTimeout(600); await p.goto(B + "surum.json");
    await p.evaluate((dil) => { localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-dil", dil); }, dil);
    await p.goto(B + "#/oneri-raporu"); await p.waitForTimeout(1500);
    for (const s of ["data-or-muhabirler", "data-or-masalar", "data-or-kaynaklar", "data-or-kanallar", "data-or-one-cikanlar", "data-or-muhabir-onerileri"])
      ok((await p.locator(`table[${s}].or-matris`).count()) === 1, `${dil}: ${s} tablo`);
    ok((await p.locator("[data-or-muhabir-karti]").count()) === 0, `${dil}: tabloda kişi kartları yok`);
    const tasma = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(tasma <= 0, `${dil}: 390 px taşma yok (${tasma})`);
    // İsim sütunu yapışık: tablo kayınca yerinde kalır.
    const yapisik = await p.locator("[data-or-muhabirler] td:first-child").first().evaluate((x) => getComputedStyle(x).position);
    ok(yapisik === "sticky", `${dil}: isim sütunu yapışık`);
    for (const x of ["huni", "suzgec", "katman"]) {
      await p.click(`[data-huni-sec="${x}"]`);
      await p.waitForTimeout(200);
      ok((await p.locator(`[data-huni="${x}"]`).count()) === 1, `${dil}: ${x} tasarımı`);
      ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `${dil}: ${x} taşmıyor`);
    }
    await p.click('[data-huni-sec="cubuk"]');
    ok((await p.locator(".or-huni").count()) === 5, `${dil}: eski çubuklar`);
    // Kart: eski görünüm geri gelir.
    await p.locator('[data-or-gorunum-sec="kart"]').first().click();
    await p.waitForTimeout(300);
    ok((await p.locator("table[data-or-muhabirler].kartli").count()) === 1, `${dil}: Kart seçilince eski görünüm`);
    ok((await p.locator("[data-or-muhabir-karti]").count()) > 0, `${dil}: kartta kişi kartları`);
    await p.close();
  }
  ok(hata.length === 0, "sayfa hatası yok: " + hata.join(" | "));
  console.log(`oneri-raporu-tablo: ${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
