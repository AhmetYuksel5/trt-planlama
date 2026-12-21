// Duyuru e-postası (Duyuru.tsx; kullanıcı: plan maili gibi, Kime planlama, BCC'de bütün muhabirler hazır,
// genel duyuru için). Muhabirler sayfasında yalnız Planlama'da düğme; BCC'de pasif olmayan bütün muhabirler
// (izinliler dahil); Gönder sistemin postasıyla, yedek yol Outlook taslağı (Kime, BCC, konu); Kime, BCC, konu; seçim çağrı listesini değiştirmez; 390 px taşma yok.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  let onay = "";
  p.on("dialog", (d) => { onay = d.message(); d.accept(); });
  const gir = async (kim, yol) => {
    await p.evaluate((k) => localStorage.setItem("trt-planlama-oturum", k), kim);
    await p.goto("about:blank");
    await p.goto(B + yol);
    await p.waitForTimeout(1000);
  };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); });
  await gir("pl1", "#/");
  await p.waitForFunction(() => !!localStorage.getItem("trt-planlama-v25"), null, { timeout: 10000 });
  await gir("pl1", "#/muhabirler");
  ok((await p.locator("[data-duyuru-ac]").count()) === 1, "Planlama'da duyuru düğmesi");
  await p.click("[data-duyuru-ac]");
  await p.waitForTimeout(600);
  ok(p.url().endsWith("#/muhabirler/duyuru"), "duyuru sayfası: " + p.url());
  const beklenen = await p.evaluate(() => {
    const d = JSON.parse(localStorage.getItem("trt-planlama-v25"));
    const m = d.kisiler.filter((k) => k.birim === "muhabir" && !k.pasif);
    return { n: m.length, izinli: m.some((k) => k.durum === "izinli"), cagriDisi: d.cagriDisi ?? [] };
  });
  const sayi = await p.locator("[data-duyuru] .alan-etiket").first().innerText();
  ok(sayi.includes(String(beklenen.n)), `BCC'de bütün muhabirler (${beklenen.n}): ${sayi}`);
  ok((await p.locator("[data-duyuru] input[type=email]").inputValue()).includes("@"), "Kime dolu");
  await p.fill("[data-duyuru-konu]", "إعلان مهم");
  await p.locator("[data-duyuru] textarea").fill("الزملاء الكرام،\nاجتماع عام غداً.");
  // Doğrudan sistemin postasıyla (demoda kapıya gidilmez): onay N muhabiri söyler, bildirim gelir.
  await p.click("[data-duyuru-gonder]");
  await p.waitForTimeout(400);
  ok(onay.includes(String(beklenen.n)), "onayda alıcı sayısı: " + onay);
  ok((await p.locator("body").innerText()).includes("gönderildi"), "gönderildi bildirimi");
  await p.locator(".duyuru-yedek summary").click();
  const [dl] = await Promise.all([p.waitForEvent("download"), p.locator("[data-duyuru] button", { hasText: "Outlook" }).click()]);
  const fs = require("fs");
  const eml = fs.readFileSync(await dl.path(), "utf8");
  ok(/^To: .+@/m.test(eml) && /^Bcc: .+@/m.test(eml) && eml.includes("X-Unsent: 1"), "Outlook taslağında Kime ve BCC");
  const konu = Buffer.from(eml.match(/Subject: =\?UTF-8\?B\?(.+)\?=/)[1], "base64").toString();
  ok(konu === "إعلان مهم", "konu: " + konu);
  ok((await p.locator("[data-cagri-listesi-kaydet]").count()) === 0, "çağrı listesi düğmesi yok");
  await p.locator("[data-duyuru] button", { hasText: "Alıcıları" }).click().catch(() => {});
  await p.locator("[data-duyuru] .secim-cip input").first().uncheck();
  await p.waitForTimeout(200);
  ok((await p.locator("[data-cagri-listesi-kaydet]").count()) === 0, "seçim çağrı listesine yazılmaz");
  ok(JSON.stringify(await p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")).cagriDisi ?? [])) === JSON.stringify(beklenen.cagriDisi), "çağrı listesi değişmedi");

  await gir("mu1", "#/muhabirler/duyuru");
  ok((await p.locator("[data-duyuru]").count()) === 0, "muhabir açamaz");

  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((d) => localStorage.setItem("trt-planlama-dil", d), dil);
    for (const yol of ["#/muhabirler", "#/muhabirler/duyuru"]) {
      await gir("pl1", yol);
      const t = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      ok(t <= 0, `390 taşma ${dil} ${yol}: ${t}`);
    }
  }
  ok(hatalar.length === 0, "hata yok: " + hatalar.join());
  console.log(`geçti ${gec}, kaldı ${kal}`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
