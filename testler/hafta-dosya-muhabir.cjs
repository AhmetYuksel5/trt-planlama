// Weekly: kaleme (PKG) eklenen muhabir dosyanın المراسل başlığında da (kullanıcı: Next Day'deki gibi).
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
  const kur = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.durum === "hazirlik") ?? d.haftalik[0];
    h.durum = "hazirlik";
    const X = d.basliklar.find((x) => x.aktif).id;
    const mu = d.kisiler.find((x) => x.id === "mu1");
    h.kalemler = [
      { id: "dm-a", tarih: h.baslangic, baslikId: X, metin: "", paketBasligi: "تقرير للاختبار", yer: "أنقرة", tur: "haber", bicimler: ["pkg"], muhabirler: ["mu1"], karar: "kabul" },
      // Paketsiz gelişmenin muhabiri kendi altında; dosyanın listesinde tekrar etmez.
      { id: "dm-b", tarih: h.baslangic, baslikId: X, metin: "تطور للاختبار", yer: "أنقرة", tur: "haber", bicimler: ["pkg"], muhabirler: ["mu2"], karar: "kabul" },
    ];
    h.dosyaBilgileri = [];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { hid: h.id, X, g: h.baslangic };
  }, K);
  for (const yol of [`#/haftalik/${kur.hid}`, `#/haftalik/${kur.hid}/belge`]) {
    await git(yol);
    const bilgi = p.locator(`[data-dosya-bilgisi="${kur.X}"]`).first();
    ok((await bilgi.locator('[data-dosya-muhabir="mu1"]').count()) === 1, `${yol}: kalemin muhabiri dosyanın muhabirlerinde`);
    ok((await bilgi.locator("[data-dosya-muhabir-unvani]").count()) === 1, `${yol}: المراسل başlığı`);
    // Belgede tekrar etmez; plan ekranının kutusunda bağlı olduğu gelişmenin etiketiyle durur (nextday/Kutular.tsx).
    const m2 = bilgi.locator('[data-dosya-muhabir="mu2"]');
    if (yol.endsWith("/belge")) ok((await m2.count()) === 0, `${yol}: paketsiz gelişmenin muhabiri dosya listesinde tekrar etmez`);
    else ok((await m2.locator('[data-bag-etiketi="dm-b"]').count()) === 1, `${yol}: gelişmenin muhabiri kutuda, bağıyla`);
  }
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
