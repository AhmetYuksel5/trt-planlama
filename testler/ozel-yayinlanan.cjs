// Özel yayının yayınlanan içerikleri (kullanıcı: yayın sürerken yayınlandıkça ayrı bölüme gitsin, renkle fark
// edilsin, genel tasarım bozulmasın): yayın günü gruplarından çıkar, "Yayınlanan içerikler"de yeşil ve rozetli.
// Kurgusal kayıtlar; 390 px'te taşma yok (tr, ar).
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1100); };
  const yerel = (n) => { const t = new Date(); t.setDate(t.getDate() + n); return t.toLocaleDateString("sv"); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/ozel");
  await p.evaluate(([k, bas, bit, dun]) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.ozel.push({ id: "oz-yay", ad: "تغطية تجريبية", tarih: dun, bitis: bit, hazirlik: [], iz: [] });
    const ornek = d.paketler.find((x) => x.muhabirId);
    const pk = (id, durum, gun, yayin) => ({ ...ornek, id, kod: id.toUpperCase(), baslik: "تقرير " + id, durum, ozelId: "oz-yay", gorev: {}, yayinGunu: gun, sonTarih: bas, planId: undefined, planBaslikId: undefined, oneriId: undefined, haftalikKalemId: undefined, adim: undefined, yayinlandi: yayin ? { ozelId: "oz-yay", tarih: bas } : undefined });
    d.paketler.push(pk("y-bekle", "onaylandi", bas, false), pk("y-yayin", "tamamlandi", bas, true), pk("y-dun", "tamamlandi", dun, false), pk("y-bugun", "tamamlandi", bas, false), pk("y-gecikti", "onaylandi", dun, false));
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K, yerel(0), yerel(2), yerel(-1)]);
  await git("#/ozel/oz-yay");
  // Yayın sürerken günü geçen hazır içerik yayınlanmış sayılır; Genel bakış tablosunda da boyalı (kullanıcı).
  const boyali = await p.locator("[data-ozel-genel-paket].yayinlandi").evaluateAll((l) => l.map((e) => e.getAttribute("data-ozel-genel-paket")).sort().join());
  ok(boyali === "y-dun,y-yayin", "genel bakışta yayınlananlar boyalı: " + boyali);
  const ton = (id) => p.locator(`[data-ozel-genel-paket="${id}"]`).first().evaluate((e) => getComputedStyle(e).backgroundColor);
  ok((await ton("y-dun")) !== (await ton("y-bugun")), "boyalı ton bekleyeninkinden ayrı");
  // Bugün yayınlanacaklar hafif turuncu (kullanıcı); yayınlanan ve günü geçen değil.
  const bugunku = await p.locator("[data-ozel-genel-paket].bugun-yayin").evaluateAll((l) => l.map((e) => e.getAttribute("data-ozel-genel-paket")).sort().join());
  ok(bugunku === "y-bekle,y-bugun", "genel bakışta bugünküler turuncu: " + bugunku);
  ok(new Set([await ton("y-bugun"), await ton("y-dun"), await ton("y-gecikti")]).size === 3, "turuncu, yeşil ve sade ton ayrı");
  if (process.env.EKRAN) await p.locator('[data-ozel-genel-paket="y-bugun"]').first().scrollIntoViewIfNeeded().then(() => p.screenshot({ path: `${process.env.EKRAN}/oz-genel.png` }));
  await p.click('[data-ozel-sekme="icerik"]');
  await p.waitForTimeout(400);
  const bugunkuKart = await p.locator("[data-ozel-icerik].bugun-yayin").evaluateAll((l) => l.map((e) => e.getAttribute("data-ozel-icerik")).sort().join());
  ok(bugunkuKart === "y-bekle,y-bugun", "İçerikler'de bugünküler turuncu: " + bugunkuKart);
  if (process.env.EKRAN) await p.locator('[data-ozel-icerik="y-bugun"]').scrollIntoViewIfNeeded().then(() => p.screenshot({ path: `${process.env.EKRAN}/oz-icerik.png` }));
  const gunde = await p.locator(`[data-ozel-icerikler] [data-ozel-icerik]`).evaluateAll((l) => l.map((e) => e.getAttribute("data-ozel-icerik")));
  ok(gunde.includes("y-bekle") && !gunde.includes("y-yayin"), "yayınlanan yayın günü grubunda değil: " + gunde.join(","));
  ok((await p.locator('[data-ozel-yayinlananlar] [data-ozel-icerik="y-yayin"]').count()) === 1, "Yayınlanan içerikler bölümünde");
  ok((await p.locator('[data-ozel-yayinlananlar] .alan-etiket').innerText()).includes("2"), "bölüm başlığında sayı");
  const renk = await p.locator('[data-ozel-icerik="y-yayin"] > :first-child').evaluate((e) => getComputedStyle(e).borderInlineStartWidth);
  ok(renk === "4px", "yeşil kenar çizgisi: " + renk);
  const kutu = await p.locator('[data-ozel-icerik="y-yayin"] .ozel-tablo-kutu').first().evaluate((e) => getComputedStyle(e).backgroundColor);
  ok(kutu === "rgba(0, 0, 0, 0)", "içteki kutu tonu örtmüyor: " + kutu);
  ok((await p.locator('[data-ozel-icerik="y-yayin"] .rozet-iyi', { hasText: "Yayınlandı ·" }).count()) === 1, "Yayınlandı rozeti");
  ok((await p.locator('[data-ozel-icerik="y-bekle"] .rozet-iyi', { hasText: "Yayınlandı ·" }).count()) === 0, "bekleyende rozet yok");
  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((d) => localStorage.setItem("trt-planlama-dil", d), dil);
    await git("#/ozel/oz-yay");
    await p.click('[data-ozel-sekme="icerik"]').catch(() => {});
    await p.waitForTimeout(400);
    const t = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(t <= 0, `390 taşma ${dil}: ${t}`);
  }
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`ozel-yayinlanan: ${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
