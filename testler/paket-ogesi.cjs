// Biten paketin sayfası haber öğesi (kullanıcı: paket ortaya çıktıktan sonra süreç ana ekranda olmasın,
// çıktının temiz hali; ajans haber öğesi tasarımı). Süresi dolan videonun kutusu çizilmez, künyede tek
// satır. Süreç "Yapım dosyası"nda. 390 pikselde taşma yok, dokunma 44 px (tr, ar).
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  await p.route(/^https:\/\/(drive\.google\.com|i\.ytimg\.com)\//, (r) => r.fulfill({ status: 404, body: "" }));
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); });
  const gir = async (kim, yol) => {
    await p.evaluate((k) => localStorage.setItem("trt-planlama-oturum", k), kim);
    await p.goto("about:blank"); await p.goto(B + yol); await p.waitForTimeout(900);
  };
  await gir("pl1", "#/paketler");
  // Biten paket: metinli, yeni WeTransfer bağlantısı, künyede aynı kişi birden çok rolde.
  const video = async (gun) =>
    p.evaluate((gun) => {
      const d = JSON.parse(localStorage.getItem("trt-planlama-v25"));
      const pk = d.paketler.find((x) => x.durum === "tamamlandi" && (x.parcalar?.length || x.metin));
      pk.video = "https://we.tl/t-AbCdEf1234"; pk.videoZamani = new Date(Date.now() - gun * 864e5).toISOString();
      pk.klipKodu = "TRT-AR-2026-0411";
      localStorage.setItem("trt-planlama-v25", JSON.stringify(d)); localStorage.setItem("trt-planlama-v25-iz", String(Date.now()));
      return pk.id;
    }, gun);
  const id = await video(1);
  await gir("pl1", `#/paketler/${id}`);
  ok((await p.locator(`[data-pk-oge="${id}"]`).count()) === 1, "biten paket haber öğesi olarak açılır");
  ok((await p.locator("[data-bitmis-ic], [data-asama-listesi], [data-paket-gecmis], [data-masraf-karti]").count()) === 0, "ana ekranda süreç yok (aşamalar, geçmiş, masraf)");
  ok((await p.locator(`[data-pk-video="${id}"] [data-vt-oynat]`).count()) === 1, "geçerli video yerinde oynatılabilir");
  ok((await p.locator("[data-pk-kod]").innerText()).length > 0, "kod satırı");
  ok((await p.locator("[data-pk-oge] [data-paket-metni] [data-pm-tur]").count()) >= 1, "metin senaryo düzeninde");
  const kunye = await p.locator("[data-pk-oge] [data-kunye] dd").allInnerTexts();
  const adlar = kunye.filter((x) => x && !/\d/.test(x) && !x.includes("·"));
  ok(new Set(adlar).size === adlar.length, "künyede aynı kişi bir kez: " + adlar.join(" | "));
  ok((await p.locator("[data-pk-oge] button:visible").evaluateAll((l) => l.filter((e) => !e.closest("[data-paket-islemler]") && !e.closest("[data-pk-video]") && !e.matches("[data-pm-kopyala], [data-metin-kopyala], [data-gorevlendirme-ac]")).length)) === 0, "karar düğmesi yok");
  // Yapım dosyası ve Görev yalnız künyenin altında (kullanıcı: aynı giriş iki yerde olmasın).
  ok((await p.locator("[data-pk-yapim-ac], [data-pk-yapim-git]").count()) === 0 && (await p.locator("[data-kunye] [data-pk-yapim-ozet]").count()) === 1, "Yapım dosyası yalnız künyede");
  ok((await p.locator("[data-kunye] [data-gorevlendirme-ac]").count()) === 1 && (await p.locator("[data-paket-islemler] [data-gorevlendirme-ac]").count()) === 0, "Görev künyede, İşlemler'de değil");

  // Oynat: Videolar'ın oynatıcısı yerinde (demoda WeTransfer kaynakta açılır).
  await p.click(`[data-pk-video="${id}"] [data-vt-oynat]`); await p.waitForTimeout(400);
  ok((await p.locator(`[data-pk-video="${id}"] [data-vitrin-oynatici]`).count()) === 1, "basınca oynatıcı açılır");

  for (const dil of ["tr", "ar"]) {
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await gir("pl1", `#/paketler/${id}`);
    ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `390px taşma yok (${dil})`);
    const kucuk = await p.evaluate(() => [...document.querySelectorAll(".pk-oge button, .pk-oge a")].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 43.5).map((e) => (e.getAttribute("class") || e.tagName) + ":" + Math.round(e.getBoundingClientRect().height)));
    ok(kucuk.length === 0, `44px dokunma (${dil}): ` + kucuk.slice(0, 4).join(" "));
  }
  await p.evaluate(() => localStorage.setItem("trt-planlama-dil", "tr"));

  // Süresi dolan video: kutu yok. Künyede video değil slug (kullanıcı: video silinse de slug ile ulaşılıyor).
  await video(9);
  await p.evaluate((id) => { const k = "trt-planlama-v25"; const d = JSON.parse(localStorage.getItem(k)); d.paketler.find((x) => x.id === id).slug = "TEST-SLUG-PKG-AB-1200-21"; localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now())); }, id);
  await gir("pl1", `#/paketler/${id}`);
  ok((await p.locator("[data-pk-video]").count()) === 0, "süresi dolan videonun kutusu yok");
  ok((await p.locator('[data-pk-satir="slug"]').innerText()).includes("TEST-SLUG-PKG-AB-1200-21") && (await p.locator('[data-pk-satir="video"]').count()) === 0, "künyede video yerine slug");

  // Yapım dosyası: süreç orada, metin tekrar edilmez; geri bağlantı ürüne döner.
  await p.click("[data-pk-yapim-ozet]"); await p.waitForTimeout(600);
  ok(p.url().endsWith(`/paketler/${id}/yapim`), "yapım dosyası adresi: " + p.url());
  ok((await p.locator(`[data-bitmis-ic="${id}"]`).count()) === 1 && (await p.locator("[data-paket-gecmis]").count()) === 1, "yapım aşamaları ve geçmiş yapım dosyasında");
  ok((await p.locator("[data-paket-metni]").count()) === 0, "metin yapım dosyasında tekrar edilmez");
  ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "yapım dosyasında taşma yok");
  await p.click("[data-pk-urune]"); await p.waitForTimeout(600);
  ok((await p.locator(`[data-pk-oge="${id}"]`).count()) === 1, "ürüne geri döner");
  // Özetteki satır da yapım dosyasına götürür.
  await p.click("[data-pk-yapim-ozet]"); await p.waitForTimeout(600);
  ok((await p.locator("[data-pk-yapim]").count()) === 1, "künyedeki özet satırı yapım dosyasını açar");

  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
