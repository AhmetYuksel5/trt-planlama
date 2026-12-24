// Aylık olay kaydedilemiyorsa sebebi yazılı (kullanıcı: "hatanın sebebi yazmıyor, sadece kaydedilemiyor"): günü onaylı
// aya düşen olay, adı ya da günü eksik olay; onaylayan pencereden ayı hazırlığa alır. Sunucunun reddi de sebebiyle.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/", K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(8000);
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(1200); };
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const yazi = (x) => p.getByText(x).last().waitFor({ timeout: 3000 }).then(() => true, () => false);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/aylik");
  // Sonraki ay onaylı: bu ayın sayfasından o aya olay eklenmeye çalışılır.
  const sonraki = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const s = new Date(); s.setUTCDate(1); s.setUTCMonth(s.getUTCMonth() + 1);
    const ay = s.toISOString().slice(0, 7);
    d.aylik = d.aylik.filter((a) => a.ay !== ay);
    d.aylik.push({ id: "ay-onayli", ay, durum: "onayli", kalemler: [], olaylar: [] });
    localStorage.setItem(k, JSON.stringify(d));
    return ay;
  }, K);
  await git("#/aylik");
  await p.click("[data-ay-ekle='olay']");
  await p.click("[data-ay-kaydet]");
  ok(await yazi("Olayın adı boş."), "adı yokken sebep yazıyor");
  await p.fill("[data-ay-baslik]", "حدث تجريبي");
  await p.click("[data-ay-kaydet]");
  ok(await yazi("Olayın başlangıç günü seçilmedi."), "günü yokken sebep yazıyor");
  await p.fill("[data-ay-tarih]", sonraki + "-12");
  ok((await p.locator("[data-ay-kilitli]").innerText()).includes("planı onaylı"), "gün onaylı aya düşünce sebep pencerede");
  if (process.env.OUT) await p.screenshot({ path: process.env.OUT + "/aylik-onayli.png" });
  ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "390 pikselde taşma yok");
  await p.click("[data-ay-kaydet]"); await p.waitForTimeout(300);
  ok((await p.locator("[data-ay-kaydet]").count()) === 1 && !(await veri()).aylik.find((a) => a.id === "ay-onayli").olaylar.length, "kaydedilmedi, pencere ve yazılanlar duruyor");
  await p.click("[data-ay-kilit-ac]"); await p.waitForTimeout(300);
  ok((await p.locator("[data-ay-kilitli]").count()) === 0, "hazırlığa alınca uyarı kalktı");
  await p.click("[data-ay-kaydet]"); await p.waitForTimeout(400);
  const a = (await veri()).aylik.find((x) => x.id === "ay-onayli");
  ok(a.durum === "hazirlik" && a.olaylar.some((o) => o.baslik === "حدث تجريبي"), "olay o aya kaydedildi");
  // Sunucunun reddi sebebiyle.
  for (const [kod, metin] of [["permission-denied", "yetkin yok"], ["resource-exhausted", "günlük sınırı"], ["unavailable", "sunucuya ulaşılamadı"], ["aborted", "(aborted)"]]) {
    await p.evaluate((x) => window.dispatchEvent(new CustomEvent("trt-kayit-hatasi", { detail: x })), kod);
    ok(await yazi(new RegExp(metin.replace(/[()]/g, "\\$&"))), "sunucu reddi: " + kod);
  }
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
