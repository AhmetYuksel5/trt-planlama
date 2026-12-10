// Stok: kaldırılan teklifler tabloda değil, en altta kapalı "Kaldırılanlar" grubunda; Üretim'de alınacaklar
// seçilip toplu üretime alınır (kullanıcı). Tablo yalnız Stok sayfasında (Weekly'de stok bölümü yok).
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
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/haftalik/hf-gelecek");
  const hafta = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).haftalik.find((h) => h.id === "hf-gelecek").baslangic, K);
  await stokHaftasi(hafta);
  await p.evaluate(() => document.querySelectorAll("main details:not([data-st-kaldirilanlar]):not([open])").forEach((x) => (x.open = true)));
  const tablo = p.locator(`[data-stok-tablo="${hafta}"]`);
  const kapali = tablo.locator("[data-st-kaldirilanlar]");
  ok((await kapali.count()) === 1 && (await kapali.getAttribute("open")) === null, "Kaldırılanlar ayrı ve kapalı");
  const ustteDusuk = await tablo.locator("table.st-izgara").first().locator("tr.dusuk").count();
  ok(ustteDusuk === 0, "ana tabloda kaldırılan satır yok");
  ok((await kapali.locator("tr.dusuk").count()) >= 1, "kaldırılan satır grubun içinde");

  // Üretim: toplu seçim
  const once = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).paketler.filter((x) => x.stok && x.durum === "onaylandi" && !x.gorev && !x.ozelId).map((x) => x.id), K);
  await p.evaluate((k) => { const d = JSON.parse(localStorage.getItem(k)); const pk = d.paketler.find((x) => x.stok && x.durum === "uretimde" && !x.ozelId && x.tur === "feature"); if (pk) { pk.durum = "onaylandi"; delete pk.uretim; } localStorage.setItem(k, JSON.stringify(d)); }, K);
  await p.evaluate(() => localStorage.setItem("trt-planlama-adim:stok:uretimAlan", JSON.stringify("alinacak")));
  await git("#/stok/uretim");
  await p.locator('[data-stok-uretim-alan="alinacak"], [data-alan="alinacak"]').first().click().catch(() => {});
  await p.waitForTimeout(300);
  const cubuk = p.locator("[data-toplu-uretim]");
  ok((await cubuk.count()) === 1, "toplu üretim çubuğu");
  const n = await p.locator("[data-toplu-sec] input").count();
  ok(n >= 2, "alınacak kartlarda seçim kutusu: " + n);
  await p.locator("[data-toplu-hepsi]").check();
  await p.locator("[data-toplu-al]").click(); await p.waitForTimeout(500);
  const sonra = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).paketler.filter((x) => x.stok && !x.ozelId && x.durum === "uretimde" && x.uretim).length, K);
  ok(sonra >= n, "seçilenler üretimde, yolları atandı: " + sonra);
  ok((await p.locator("[data-toplu-sec]").count()) === 0, "alınacaklar boşaldı");
  // 390 px taşma
  await p.setViewportSize({ width: 390, height: 844 });
  for (const y of ["#/stok/uretim", "#/stok/teklifler"]) { await git(y); const t = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(t <= 0, `390 px ${y}: ${t}`); }
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
