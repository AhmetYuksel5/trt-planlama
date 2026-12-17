// Stok kesinleşmesinde teslim günü (kullanıcı: toplantı sonrası teslim tarihi belirlenmesine rağmen kesinleştirirken
// "teslim günü belirlenmedi" çıkıyordu). Stok tablosu teslim sütununda önerinin teslim tahminini gösteriyor, kalemin
// kendi günü boş kalıyordu; kural artık tek (haftalik.ts → kalemTeslimGunu): kalemin günü, yoksa önerinin tahmini,
// o da yoksa önerinin günü. Uyarı çıkmaz, kesinleşme durmaz, doğan paket o günle doğar.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1200); };
  const stokHaftasi = async (h) => {
    await git("#/stok/teklifler");
    for (let i = 0; i < 8; i++) {
      const s = await p.locator("[data-stok-hafta]").getAttribute("data-stok-hafta");
      if (s === h) break;
      await p.locator(".stok-hafta .prg-hafta button").nth(s > h ? 0 : 1).click(); await p.waitForTimeout(300);
    }
  };
  const durum = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "yo3"); });
  await git("#/haftalik");
  const ids = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.filter((x) => x.durum !== "kesinlesti").sort((a, c) => c.baslangic.localeCompare(a.baslangic))[0];
    h.durum = "toplantida";
    h.stokDurum = "toplantida";
    h.kalemler = [];
    const mu = d.kisiler.find((x) => x.birim === "muhabir" && !x.pasif);
    const t = new Date(h.baslangic + "T12:00:00"); t.setDate(t.getDate() + 4);
    const gun = t.toISOString().slice(0, 10);
    const oneri = (id, tur, ek) => ({ id, muhabirId: mu.id, ulke: "turkiye", haberBasligi: "عنوان " + id, gelisme: "تطور " + id, paketBasligi: "تقرير " + id, tur, bicim: "pkg", sahaGerekli: false, zaman: new Date().toISOString(), kanal: "sistem", durum: "degerlendiriliyor", hafta: h.baslangic, ...ek });
    // Biri teslim tahminiyle, öbürü yalnız günüyle (hedefTarih); ikisinin kaleminde teslim günü yok.
    d.oneriler.push(oneri("tt-o1", "feature", { teslimTahmini: gun }), oneri("tt-o2", "program", { hedefTarih: gun }));
    const kalem = (id, tur, ek) => ({ id, karar: "kabul", tur, yer: "", metin: "متن " + id, bicimler: ["pkg"], muhabirler: [mu.id], paketBasligi: "تقرير " + id, ...ek });
    h.kalemler.push(kalem("tt-k1", "feature", { oneriId: "tt-o1" }), kalem("tt-k2", "program", { oneriId: "tt-o2" }));
    localStorage.setItem(k, JSON.stringify(d));
    return { hid: h.id, hafta: h.baslangic, gun };
  }, K);

  await stokHaftasi(ids.hafta);
  const tablo = p.locator(`[data-stok-tablo="${ids.hafta}"]`);
  ok((await tablo.locator('[data-tablo-satir="o-tt-o1"] [data-tablo-hucre="teslim"]').innerText()).trim() !== "", "tabloda teslim günü görünüyor");
  await p.locator("[data-stok-kesinlestir]").click(); await p.waitForTimeout(500);
  ok((await p.locator('[data-gozden-kalem="tt-k1"] [data-kalem-teslim=""], [data-gozden-kalem="tt-k2"] [data-kalem-teslim=""]').count()) === 0, "gözden geçirmede 'Teslim günü belirlenmedi' yok");
  ok((await p.locator('[data-gozden-kalem="tt-k1"] [data-kalem-teslim]').getAttribute("data-kalem-teslim")) === ids.gun, "teslim günü önerinin tahmininden");
  ok((await p.locator("[data-gozden-planlamaci-eksik]").count()) === 0, "planlamacı işi teslim eksik sayılmadı");
  await p.locator("[data-gozden-kesinlestir]").click({ force: true }); await p.waitForTimeout(900);
  const d = await durum();
  ok(d.haftalik.find((h) => h.id === ids.hid).stokDurum === "kesinlesti", "stok kesinleşti");
  const pk = (kid) => d.paketler.find((x) => x.haftalikKalemId === kid);
  ok(pk("tt-k1")?.sonTarih === ids.gun && pk("tt-k2")?.sonTarih === ids.gun, `doğan paketlerin teslim günü (${pk("tt-k1")?.sonTarih}, ${pk("tt-k2")?.sonTarih})`);
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
