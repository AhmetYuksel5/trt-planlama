// PKG geri bildiriminde kola göre ek CC/BCC (kullanıcı: program paketinde CC'ye program, ekonomide başkası,
// feature'da başkaları; şablon olarak düzenlensin). Genel CC her postada, kolun adresleri onun üstüne;
// önizlemede CC görünür.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1300, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1300); };
  const durum = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/");

  // 1. Ayarlar: genel CC ve program kolunun ek CC/BCC'si
  await git("#/ayarlar");
  await p.evaluate(() => document.querySelectorAll("main details:not([open])").forEach((x) => (x.open = true)));
  await p.locator("[data-takdir-duzenle]").first().click(); await p.waitForTimeout(300);
  const f = p.locator('[data-takdir-sablonu="takdir"]');
  ok((await f.locator("[data-takdir-kol]").count()) === 5, "beş kol satırı (haber, feature, program, ekonomi, spor)");
  await f.locator("[data-takdir-cc]").fill("plan@ornek.test");
  await f.locator('[data-takdir-kol-cc="program"]').fill("program@ornek.test, PLAN@ornek.test");
  await f.locator('[data-takdir-kol-bcc="program"]').fill("arsiv@ornek.test");
  await f.locator("[data-takdir-kaydet]").click(); await p.waitForTimeout(400);
  const s = (await durum()).geriBildirimSablonlari.find((x) => x.id.includes("takdir") || x.ad === "PKG geri bildirimi");
  ok(s?.kolAdresleri?.program?.cc === "program@ornek.test, PLAN@ornek.test" && s.kolAdresleri.program.bcc === "arsiv@ornek.test", "kolun adresleri şablonda kaydedildi");

  // 2. Kesinleşmiş stok haftasında program ve feature kalemi: önizlemede CC kola göre
  await git("#/stok/teklifler");
  if (await p.locator("[data-stok-hafta-ac]").count()) { await p.locator("[data-stok-hafta-ac]").first().click(); await p.waitForTimeout(500); }
  const hafta = await p.locator("[data-stok-hafta]").getAttribute("data-stok-hafta");
  await p.evaluate(({ k, hafta }) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.baslangic === hafta);
    const m = d.kisiler.find((x) => x.birim === "muhabir" && x.eposta && !x.pasif);
    h.stokDurum = "kesinlesti";
    const kalem = (id, tur) => ({ id, tur, karar: "kabul", yer: "", metin: "متن " + id, bicimler: ["pkg"], muhabirler: [m.id], paketBasligi: "تقرير " + id, teslimGunu: hafta });
    h.kalemler.push(kalem("tk-program", "program"), kalem("tk-feature", "feature"));
    localStorage.setItem(k, JSON.stringify(d));
  }, { k: K, hafta });
  await git("#/stok/teklifler");
  await p.locator("[data-stok-gorevlendirme]").click(); await p.waitForTimeout(400);
  const onizle = async (id) => {
    await p.locator(`[data-takdir-paket="tk-${id}"] button[aria-label="Önizle"], [data-takdir-paket="tk-${id}"] button`).last().click(); await p.waitForTimeout(300);
    return (await p.locator(`[data-takdir-paket="tk-${id}"] [data-takdir-kopyalar]`).innerText().catch(() => ""));
  };
  const pr = await onizle("program");
  ok(pr.includes("plan@ornek.test") && pr.includes("program@ornek.test") && pr.includes("arsiv@ornek.test"), "program paketinde genel ve program CC/BCC: " + pr);
  ok((pr.match(/plan@ornek\.test/gi) || []).length === 1, "aynı adres bir kez");
  const fe = await onizle("feature");
  ok(fe.includes("plan@ornek.test") && !fe.includes("program@ornek.test"), "feature paketinde yalnız genel CC: " + fe);
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
