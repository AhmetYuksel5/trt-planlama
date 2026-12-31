// Plandan kaldırılan önerinin muhabirine zil (kullanıcı: yalnız uygulama içinde): haftalık ve Stok kesinleşince,
// kesinleşmiş haftada sonradan verilince; sebebiyle. Toplantı sürerken ve kabul edilende yok.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  p.setDefaultTimeout(8000);
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1000); };
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const retler = async (id) => (await veri()).hareketler.filter((h) => h.tip === "oneriReddedildi" && h.oneriId === id);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/");
  const hid = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.durum === "hazirlik");
    const bas = h.kalemler.find((x) => x.baslikId)?.baslikId;
    const oneri = (id, tur, ek) => ({ id, muhabirId: "mu2", ulke: "turkiye", haberBasligi: "مقترح " + id, gelisme: "تفاصيل " + id, paketBasligi: "مقترح " + id, tur, bicim: "pkg", sahaGerekli: false, zaman: new Date().toISOString(), kanal: "sistem", durum: "degerlendiriliyor", hafta: h.baslangic, ...ek });
    const kalem = (id, tur, ek) => ({ id: "k-" + id, tur, oneriId: id, metin: "تفاصيل " + id, bicimler: ["pkg"], paketBasligi: "مقترح " + id, muhabirler: ["mu2"], karar: "bekliyor", ...ek });
    d.oneriler.push(oneri("rb-ret", "haber", { hedefTarih: h.baslangic }), oneri("rb-kabul", "haber", { hedefTarih: h.baslangic }), oneri("rb-sonra", "haber", { hedefTarih: h.baslangic }), oneri("rb-stok", "feature"));
    h.durum = "toplantida"; h.stokDurum = "toplantida";
    h.kalemler = [kalem("rb-ret", "haber", { tarih: h.baslangic, baslikId: bas, karar: "ret", kararNotu: "سبب الرفض هنا" }), kalem("rb-kabul", "haber", { tarih: h.baslangic, baslikId: bas, karar: "kabul" }), kalem("rb-stok", "feature", { karar: "ret", teslimGunu: h.baslangic })];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return h.id;
  }, K);
  await git("#/stok/teklifler");
  ok((await retler("rb-stok")).length === 0, "toplantı sürerken bildirim yok");
  await p.locator("[data-stok-kesinlestir]").click(); await p.waitForTimeout(300);
  await p.locator("[data-gozden-kesinlestir]").click(); await p.waitForTimeout(600);
  ok((await retler("rb-stok")).length === 1 && (await retler("rb-ret")).length === 0, "Stok kesinleşince yalnız Stok'tan kaldırılana bildirim");
  await git("#/haftalik/" + hid);
  await p.locator("[data-gozden-ac]").first().click(); await p.waitForTimeout(300);
  await p.locator("[data-gozden-kesinlestir]").click(); await p.waitForTimeout(600);
  ok((await veri()).haftalik.find((h) => h.id === hid).durum === "kesinlesti", "hafta kesinleşti");
  const r = await retler("rb-ret");
  ok(r.length === 1 && r[0].veri?.gerekce === "سبب الرفض هنا", "haftalıkta kaldırılan öneriye tek bildirim, sebebiyle");
  ok((await retler("rb-kabul")).length === 0 && (await retler("rb-stok")).length === 1, "kabul edilene yok, öbürü yinelenmedi");
  // Kesinleşmiş haftada sonradan "Plandan kaldır".
  await p.evaluate(([k, hid]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.id === hid);
    h.kalemler.push({ ...h.kalemler.find((x) => x.oneriId === "rb-kabul"), id: "k-rb-sonra", oneriId: "rb-sonra", metin: "تفاصيل", paketBasligi: "مقترح لاحق", karar: "bekliyor", aktarim: undefined, sonradan: true });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K, hid]);
  await git("#/haftalik/" + hid);
  await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  await p.locator('[data-kalem="k-rb-sonra"] [data-karar-dugme="ret"]').first().evaluate((x) => x.click()); await p.waitForTimeout(300);
  await p.locator("[data-ret-sebep]").fill("سبب لاحق");
  await p.locator("[data-ret-formu] .form-alt .dugme:not(.dugme-ikincil)").click(); await p.waitForTimeout(500);
  const s2 = await retler("rb-sonra");
  ok(s2.length === 1 && s2[0].veri?.gerekce === "سبب لاحق", "kesinleşmiş haftada sonradan kaldırılana hemen bildirim, sebebiyle: " + JSON.stringify(s2.map((x) => x.veri)));
  // Muhabirin zili.
  await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "mu2"));
  await git("#/");
  await p.locator('button[aria-label*="Bildirim"], [data-zil]').first().click(); await p.waitForTimeout(400);
  const zil = await p.evaluate(() => document.body.innerText);
  ok((zil.match(/reddet/gi) || []).length >= 3, "muhabirin zilinde üçü de");
  if (process.env.EKRAN) await p.screenshot({ path: `${process.env.EKRAN}/ret-zil.png` });
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
