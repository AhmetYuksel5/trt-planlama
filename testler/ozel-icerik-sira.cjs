// Özel yayının İçerik listesi iş durumuna göre sıralı (kullanıcı): her yayın gününde önce tamamlananlar,
// sonra üretimdekiler, en altta başlanmamışlar; aynı durumdakiler teslim sırasında. Kurgusal kayıtlar.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1100); };
  const yerel = (n) => { const t = new Date(); t.setDate(t.getDate() + n); return t.toLocaleDateString("sv"); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/ozel");
  await p.evaluate(([k, bas, bit]) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.ozel.push({ id: "oz-sira", ad: "تغطية تجريبية", tarih: bas, bitis: bit, hazirlik: [], iz: [] });
    const ornek = d.paketler.find((x) => x.muhabirId);
    const pk = (id, durum, son, gun) => ({ ...ornek, id, kod: id.toUpperCase(), baslik: "تقرير " + id, durum, ozelId: "oz-sira", gorev: {}, yayinGunu: gun, sonTarih: son, planId: undefined, planBaslikId: undefined, oneriId: undefined, haftalikKalemId: undefined, adim: durum === "uretimde" ? ornek.adim : undefined });
    d.paketler.push(pk("s-bas1", "onaylandi", bas, undefined), pk("s-ure", "uretimde", bit, undefined), pk("s-tam", "tamamlandi", bit, undefined), pk("s-bas2", "onaylandi", bit, undefined), pk("s-tam2", "tamamlandi", bas, bas), pk("s-bas3", "onaylandi", bas, bas));
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K, yerel(1), yerel(3)]);
  await git("#/ozel/oz-sira");
  await p.click('[data-ozel-sekme="icerik"]');
  await p.waitForTimeout(400);
  const sira = (g) => p.locator(`[data-ozel-icerikler="${g}"] [data-ozel-icerik]`).evaluateAll((l) => l.map((e) => e.getAttribute("data-ozel-icerik")));
  const tbc = await sira("");
  ok(JSON.stringify(tbc) === JSON.stringify(["s-tam", "s-ure", "s-bas1", "s-bas2"]), "TBC grubunda: tamamlanan, üretimde, başlanmamışlar teslim sırasıyla: " + tbc.join(","));
  const gun = await sira(yerel(1));
  ok(JSON.stringify(gun) === JSON.stringify(["s-tam2", "s-bas3"]), "gün grubunda tamamlanan üstte: " + gun.join(","));
  // Stok › Special Coverage: süren alanında üretimdekiler başlanmamışların üstünde (aynı kural).
  await git("#/stok/ozel");
  const stok = await p.locator('[data-stok-ozel="oz-sira"] [data-stok-paket]').evaluateAll((l) => l.map((e) => e.getAttribute("data-stok-paket")));
  ok(stok[0] === "s-ure" && stok.slice(1).every((x) => x.startsWith("s-bas")), "Stok'ta süren içerikler: üretimdeki üstte: " + stok.join(","));
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
