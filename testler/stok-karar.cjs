// Stok tablosunda kalemin kararı (kullanıcı: stokta da kabul, şartlı kabul gibi seçenekler olsun; ret sebebiyle).
// Stok süreci yalnız Stok sayfasından yürüdüğü için (Weekly'de stok bölümü yok) karar orada, haftanın tablosunda verilir.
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
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(1300); };
  // Stok'ta hafta seçimi ekran durumunda (history.state), adresle ya da localStorage'la verilemez: düğmelerle gidilir.
  const stokHaftasi = async (h) => {
    await git("#/stok/teklifler");
    for (let i = 0; i < 8; i++) {
      const s = await p.locator("[data-stok-hafta]").getAttribute("data-stok-hafta");
      if (s === h) break;
      await p.locator(".stok-hafta .prg-hafta button").nth(s > h ? 0 : 1).click(); await p.waitForTimeout(300);
    }
  };
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/haftalik/hf-gelecek");
  ok((await p.locator("[data-hf-stok-tablosu]").count()) === 0, "Weekly'de stok tablosu yok");
  const hafta = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).haftalik.find((h) => h.id === "hf-gelecek").baslangic, K);
  await stokHaftasi(hafta);
  await p.evaluate(() => document.querySelectorAll("main details:not([open])").forEach((x) => (x.open = true)));
  await p.waitForTimeout(200);
  const satirlar = p.locator(`[data-stok-tablo="${hafta}"] tr[data-tablo-satir]:not(.dusuk)`);
  const kalemli = async () => {
    const n = await satirlar.count();
    for (let i = 0; i < n; i++) {
      await satirlar.nth(i).click(); await p.waitForTimeout(150);
      if ((await satirlar.nth(i).locator("[data-tablo-karar]").count()) > 0) return satirlar.nth(i);
    }
  };
  let s = await kalemli();
  ok(!!s, "kararı verilebilen stok satırı");
  if (!s) { await b.close(); console.log(`\n${gec} geçti, ${kal} kaldı`); process.exit(1); }
  const secenek = await s.locator("[data-tablo-karar]").evaluateAll((l) => l.map((x) => x.getAttribute("data-tablo-karar")));
  ok(["kabul", "sartli", "ret", "nextday"].every((x) => secenek.includes(x)), "seçenekler: " + secenek.join(","));
  const id = (await s.getAttribute("data-tablo-satir")).replace(/^[ok]-/, "");
  const kalemBul = async () => (await veri()).haftalik.find((h) => h.id === "hf-gelecek").kalemler.find((k) => k.oneriId === id || k.id === id);
  // Şartlı kabul: koşul formu
  await s.locator('[data-tablo-karar="sartli"]').click();
  await p.locator("dialog[open] [data-kosul-girdi]").fill("بشرط موافقة المكتب");
  await p.locator("dialog[open] [data-kosul-formu] .dugme:not(.dugme-ikincil)").last().click(); await p.waitForTimeout(300);
  let k = await kalemBul();
  ok(k?.karar === "sartli" && k.kosul === "بشرط موافقة المكتب", "şartlı kabul koşuluyla");
  // Ret: sebep
  s = p.locator(`[data-stok-tablo="${hafta}"] tr[data-tablo-satir="${await s.getAttribute("data-tablo-satir")}"]`);
  await s.click(); await p.waitForTimeout(150);
  await s.locator('[data-tablo-karar="ret"]').click();
  await p.locator("dialog[open] [data-ret-sebep]").fill("لا توجد ميزانية");
  await p.locator("dialog[open] [data-ret-formu] .dugme:not(.dugme-ikincil)").last().click(); await p.waitForTimeout(300);
  k = await kalemBul();
  ok(k?.karar === "ret" && k.kararNotu === "لا توجد ميزانية", "ret ve sebebi");
  // Öneriye gerekçe olarak hafta kesinleşince geçer (eylemler.ts, kesinleşme).
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
