// Stok: kesinleşmiş haftalığa sonradan gelen (o haftalığın kalemi olmayan) öneri ana tabloda değil,
// kapalı "Sonradan eklenenler" grubunda (kullanıcı).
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
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/haftalik/hf-gelecek");
  // Tablodaki, kalemi olan bir stok önerisinin kalemsiz kopyası: haftalık kesinleştikten sonra gelmiş gibi.
  const bilgi = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.id === "hf-gelecek") || d.haftalik[0];
    const kalem = h.kalemler.find((x) => x.oneriId && !x.tarih && ["feature", "rapor"].includes(x.tur));
    const o = kalem && d.oneriler.find((x) => x.id === kalem.oneriId);
    if (!o) return null;
    const yeni = { ...o, id: "o-sonradan", paketId: undefined, haberBasligi: "تقرير جاء لاحقاً", paketBasligi: "تقرير جاء لاحقاً" };
    d.oneriler.push(yeni);
    h.durum = "kesinlesti";
    localStorage.setItem(k, JSON.stringify(d));
    return { asil: o.id, h: h.id };
  }, K);
  ok(!!bilgi, "örnek öneri bulundu");
  await git("#/haftalik/" + bilgi.h);
  await p.evaluate(() => document.querySelectorAll("main details:not([data-st-kaldirilanlar]):not([data-st-sonradan]):not([open])").forEach((x) => (x.open = true)));
  const tablo = p.locator("[data-hf-stok-tablosu]");
  const grup = tablo.locator("[data-st-sonradan]");
  ok((await grup.count()) === 1 && (await grup.getAttribute("open")) === null, "Sonradan eklenenler ayrı ve kapalı");
  ok((await grup.locator('[data-tablo-satir="o-o-sonradan"]').count()) === 1, "sonradan gelen grubun içinde");
  ok((await tablo.locator("table.st-izgara").first().locator('[data-tablo-satir="o-o-sonradan"]').count()) === 0, "ana tabloda yok");
  ok((await tablo.locator(`[data-tablo-satir="o-${bilgi.asil}"]`).count()) === 1, "kesinleşmeden önceki satır ana tabloda");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
