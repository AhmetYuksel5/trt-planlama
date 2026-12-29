// Kapanan paketin durumu her ekranda aynı sözle (paketSonucu.ts → paketKapanisi); iptal ve ret de sade sayfada, sebebi
// başlığın altında; biten paketin bağlantısı doğrudan sayfaya, stokta bekleyende kart. Kayıtlar kurgusal.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/", K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(e.message));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(600); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/ana");
  const mu = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const z = new Date().toISOString();
    const asil = d.paketler.find((x) => x.durum === "tamamlandi" && x.tur === "haber" && !x.stok && !x.ozelId && x.muhabirId);
    const { yayinlandi: _y, hazirlaniyor: _h, newsdeskRed: _n, sonradan: _s, ...yalin } = asil;
    const kim = { kisiId: "pl1", zaman: z };
    const yap = (id, x) => d.paketler.unshift({ ...yalin, id: "kt-" + id, baslik: "تقرير " + id, guncelleme: z, ...x });
    yap("yayin", { yayinlandi: { tarih: z, kisiId: "pl1" } });
    yap("bekliyor", {});
    yap("stok", { stok: true });
    yap("red", { newsdeskRed: { ...kim, gerekce: "الصوت ضعيف" } });
    yap("haber", { durum: "iptal", yapilmadi: { ...kim, sebep: "أُلغيت الزيارة", onaylayan: "pl1", neden: "haber" } });
    yap("muhabir", { durum: "iptal", yapilmadi: { ...kim, sebep: "تعذر الوصول", onaylayan: "pl1", neden: "muhabir" } });
    yap("iptal", { durum: "iptal", iptal: { ...kim, sebep: "دُمج مع تقرير آخر" } });
    yap("ret", { durum: "iptal", reddedildi: kim });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return asil.muhabirId;
  }, K);
  const bas = async (id) => {
    await git("#/ana");
    await p.evaluate((i) => { const a = document.createElement("a"); a.href = "#/paketler/" + i; a.id = "kt-a"; a.textContent = "x"; document.body.append(a); a.click(); }, id);
    await p.waitForTimeout(500);
  };
  const SOZ = { yayin: "Yayınlandı", bekliyor: "Yayın bekliyor", stok: "Stokta", red: "Newsdesk reddetti", haber: "Haber düştü", muhabir: "Muhabir yapamadı", iptal: "İptal edildi", ret: "Reddedildi" };
  const SEBEP = { haber: "أُلغيت الزيارة", muhabir: "تعذر الوصول", iptal: "دُمج مع تقرير آخر" };
  for (const [id, soz] of Object.entries(SOZ)) {
    await bas("kt-" + id);
    const kart = await p.locator("[data-paket-karti-pencere]").count();
    ok(id === "stok" ? kart === 1 : kart === 0 && (await p.evaluate(() => location.hash)) === "#/paketler/kt-" + id, `${soz}: ${id === "stok" ? "kart açıldı" : "doğrudan sayfa"}`);
    await git("#/paketler/kt-" + id);
    const sonuc = await p.locator("[data-pk-sonuc]").allInnerTexts();
    ok(sonuc.length === 1 && sonuc[0].startsWith(soz), `${soz}: sayfada bir kez (${sonuc})`);
    if (SEBEP[id]) ok((await p.locator("[data-pk-sebep]").innerText()) === SEBEP[id], `${soz}: sebebi başlığın altında`);
    ok((await p.locator("[data-pk-suren]").count()) === 0, `${soz}: süren paket şeridi yok`);
    await git(`#/paketler/kt-${id}/yapim`);
    ok((await p.locator("[data-pk-yapim]").count()) === 1 && (await p.locator("[data-asama-kutu], .asama-kutulari").count()) === 0, `${soz}: yapım dosyası sade`);
  }
  // Rozet ve şerit aynı sözü kullanır.
  await git("#/paketler");
  await p.locator("text=/^Arşiv/").first().click(); await p.waitForTimeout(500);
  for (const [id, soz] of Object.entries(SOZ)) {
    const s = p.locator(`[data-paket-serit="kt-${id}"] [data-bp-bicim]`);
    if (await s.count()) ok((await s.getAttribute("title")) === soz, `${soz}: şeritte`);
  }
  ok((await p.locator('[data-paket-serit="kt-bekliyor"]').getAttribute("data-serit-tur")) === "bekliyor", "yayın bekleyen şeritte yayınlanmış görünmüyor");
  // Muhabir, telefon, Arapça
  await p.evaluate((m) => { localStorage.setItem("trt-planlama-oturum", m); localStorage.setItem("trt-planlama-dil", "ar"); }, mu);
  await p.setViewportSize({ width: 390, height: 844 });
  for (const id of ["iptal", "yayin"]) {
    await git("#/paketler/kt-" + id);
    ok((await p.locator("[data-pk-sonuc]").count()) === 1 && (await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `muhabir, 390 piksel, Arapça: ${id}`);
  }
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
