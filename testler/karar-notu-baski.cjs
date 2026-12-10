// Toplantının notları (karar notu, ek talep, koşul) planların çıktısında asla yok (kullanıcı): yalnız belgeyi
// düzenlerken ekranda; çıktı ekranında, baskıda ve Word'de yok.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(1200); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/haftalik");
  const hid = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik[0];
    const kl = h.kalemler.find((x) => x.tarih) || h.kalemler[0];
    kl.kararNotu = "ملاحظة-الاجتماع-للاختبار";
    localStorage.setItem(k, JSON.stringify(d));
    return h.id;
  }, K);
  await git(`#/haftalik/${hid}/belge`);
  const not = p.locator("[data-karar-notlari]").filter({ hasText: "ملاحظة-الاجتماع-للاختبار" }).first();
  ok(await not.isVisible(), "belgeyi düzenlerken karar notu görünüyor");
  await p.emulateMedia({ media: "print" });
  ok(!(await not.isVisible()), "baskıda gizli");
  // Yüzen asistan düğmesi baskıda yok (kullanıcı: çıktının altında yuvarlak iz çıkıyordu).
  ok(await p.evaluate(() => [...document.querySelectorAll(".asistan-ac")].every((e) => getComputedStyle(e).display === "none")), "baskıda asistan düğmesi yok");
  await p.emulateMedia({ media: "screen" });
  // Word: indirilen kopyadan yazdirma-gizle çıkarılıyor (bilesenler/indir.ts)
  const kaynak = await p.evaluate(() => {
    const k = document.querySelector("article.cikti").cloneNode(true);
    k.querySelectorAll("button, [aria-hidden='true'], .yazdirma-gizle").forEach((x) => x.remove());
    return k.textContent;
  });
  ok(!kaynak.includes("ملاحظة-الاجتماع-للاختبار"), "Word kopyasında yok");
  await git(`#/haftalik/${hid}/cikti`);
  ok(!(await p.locator("main").innerText()).includes("ملاحظة-الاجتماع-للاختبار"), "çıktı ekranında yok");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
