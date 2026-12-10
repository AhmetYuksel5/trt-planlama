// Stok kuralı (kullanıcı: "Feature olarak seçilenler, programlara, ekonomiye, spora yani haber dışına gelen
// teklifler, özel yayın içinde açılan içerikler" stok ve programlara düşer; haber düşmez, havada kalmaz):
// günsüz kabul edilmiş haber kalemi haftayı kesinleştirmez; stok tablosunda haber yok, feature var ve
// Türkçe arayüzde yayın yeri "Feature". Stok süreci yalnız Stok sayfasından yürüdüğü için (kullanıcı kararı)
// haftalık çıktı stok ve programlar bölümü basmaz.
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
  const durum = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "yo3"); });
  await git("#/haftalik");
  const ids = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.filter((x) => x.durum !== "kesinlesti").sort((a, c) => c.baslangic.localeCompare(a.baslangic))[0];
    h.durum = "toplantida";
    // Günsüz kalemler Stok sayfasının toplantısında kesinleşir (stokDurum).
    h.stokDurum = "toplantida";
    h.kalemler = [];
    const mu = d.kisiler.find((x) => x.birim === "muhabir" && !x.pasif);
    const kalem = (id, tur, tarih, strap) => ({ id, karar: "kabul", tarih, tur, yer: "", metin: "متن " + id, bicimler: ["pkg"], muhabirler: [mu.id], paketBasligi: strap });
    h.kalemler.push(kalem("sk-gunsuz", "haber", undefined, "خبر بلا يوم"), kalem("sk-feature", "feature", undefined, "تقرير منوع اختباري"), kalem("sk-gun", "haber", h.baslangic, "تقرير يومي"));
    localStorage.setItem(k, JSON.stringify(d));
    return { hid: h.id, hafta: h.baslangic };
  }, K);

  const stokHaftasi = async () => {
    await git("#/stok/teklifler");
    for (let i = 0; i < 6 && (await p.locator("[data-stok-hafta]").getAttribute("data-stok-hafta")) !== ids.hafta; i++) {
      const simdi = await p.locator("[data-stok-hafta]").getAttribute("data-stok-hafta");
      await p.locator(".prg-hafta button").nth(simdi > ids.hafta ? 0 : 1).click(); await p.waitForTimeout(300);
    }
  };
  // 1. Günsüz haber Stok'un kesinleşmesini durdurur
  await stokHaftasi();
  await p.locator("[data-stok-kesinlestir]").click(); await p.waitForTimeout(400);
  ok((await p.locator("[data-gozden-gunsuz]").count()) === 1, "gözden geçirmede günsüz haber uyarısı");
  ok((await p.locator("[data-gozden-kesinlestir]").getAttribute("aria-disabled")) === "true", "kesinleştir pasif");
  await p.locator("[data-gozden-kesinlestir]").click({ force: true }); await p.waitForTimeout(600);
  ok((await durum()).haftalik.find((h) => h.id === ids.hid).stokDurum === "toplantida", "stok kesinleşmedi");

  // 2. Stok tablosu: feature var, haber yok; Türkçede yayın yeri Feature
  await p.evaluate(({ k, hafta }) => { localStorage.setItem("trt-planlama-adim", "{}"); }, { k: K, hafta: ids.hafta });
  await stokHaftasi();
  ok((await p.locator('[data-tablo-satir="k-sk-feature"]').count()) === 1, "feature kalemi stok tablosunda");
  ok((await p.locator('[data-tablo-satir="k-sk-gunsuz"], [data-tablo-satir="k-sk-gun"]').count()) === 0, "haber kalemleri stok tablosunda değil");
  const jiha = await p.locator('[data-tablo-satir="k-sk-feature"] [data-tablo-hucre="jiha"]').innerText();
  ok(jiha.trim() === "Feature", "Türkçe arayüzde yayın yeri Latin harfle: " + jiha);

  // 3. Günsüz haber düzeltilip (Next Day'de karar) hafta kesinleşince haftalık çıktıda stok ve programlar bölümü
  await p.evaluate(({ k, hid }) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.id === hid);
    h.kalemler.find((x) => x.id === "sk-gunsuz").karar = "nextday";
    localStorage.setItem(k, JSON.stringify(d));
  }, { k: K, hid: ids.hid });
  await git("#/haftalik/" + ids.hid);
  await p.locator("[data-gozden-ac]").click(); await p.waitForTimeout(400);
  await p.locator("[data-gozden-kesinlestir]").click(); await p.waitForTimeout(800);
  await stokHaftasi();
  await p.locator("[data-stok-kesinlestir]").click(); await p.waitForTimeout(400);
  ok((await p.locator("[data-gozden-gunsuz]").count()) === 0, "uyarı kalktı");
  await p.locator("[data-gozden-kesinlestir]").click(); await p.waitForTimeout(800);
  const d = await durum();
  ok(d.haftalik.find((h) => h.id === ids.hid).durum === "kesinlesti" && d.haftalik.find((h) => h.id === ids.hid).stokDurum === "kesinlesti", "Weekly ve Stok kesinleşti");
  const fp = d.paketler.find((x) => x.haftalikKalemId === "sk-feature");
  ok(!!fp && fp.stok === true && fp.tur === "feature", "feature kalemi stok paketi oldu");
  await git(`#/haftalik/${ids.hid}/cikti`);
  const cikti = await p.locator("article.cikti").first().innerText();
  ok(!cikti.includes("التقارير المخزنة والبرامج") && (await p.locator("[data-hf-stok-cikti]").count()) === 0, "haftalık çıktıda stok bölümü yok");

  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
