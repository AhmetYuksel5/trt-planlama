// Weekly'de stok bölümü yok, stok süreci Stok sayfasından (kullanıcı kararı); günsüz kabul edilen feature yine haber merkezinin stokunda,
// program paketi masanın takibinde; Stok sayfasının Programlar kutusu masaların paketleri; kesinleşen
// haftanın görev postası penceresinde günlük haberler ve stok/programlar ayrı sekmede.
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
  // Günsüz kalemler Stok sayfasının toplantısında kesinleşir (stokDurum, Weekly'den ayrı).
  const stokKesinlestir = async (hafta) => {
    await git("#/stok/teklifler");
    for (let i = 0; i < 8 && (await p.locator("[data-stok-hafta]").getAttribute("data-stok-hafta")) !== hafta; i++) {
      const s = await p.locator("[data-stok-hafta]").getAttribute("data-stok-hafta");
      await p.locator(".stok-hafta .prg-hafta button").nth(s > hafta ? 0 : 1).click(); await p.waitForTimeout(300);
    }
    if (await p.locator("[data-stok-toplanti]").count()) { await p.locator("[data-stok-toplanti]").click(); await p.waitForTimeout(400); }
    await p.locator("[data-stok-kesinlestir]").click(); await p.waitForTimeout(400);
    await p.locator("[data-gozden-kesinlestir]").click(); await p.waitForTimeout(800);
    await p.keyboard.press("Escape"); await p.waitForTimeout(200);
  };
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
    const kalem = (id, tur, tarih, strap) => ({ id, karar: "kabul", tarih, tur, yer: "", metin: "متن " + id, bicimler: ["pkg"], muhabirler: [mu.id], paketBasligi: strap });
    h.kalemler.push(
      kalem("sp-gun", "haber", h.baslangic, "تقرير يومي اختباري"),
      kalem("sp-feature", "feature", undefined, "تقرير مخزن اختباري"),
      kalem("sp-program", "program", undefined, "حلقة برنامج اختبارية"),
    );
    // Program kalemi muhabirin önerisinden: gününe konmamış muhabir önerisi stokçunun yolunda (planlamacının işi değil).
    d.oneriler.push({ id: "o-sp-program", muhabirId: mu.id, ulke: "turkiye", haberBasligi: "حلقة", gelisme: "حلقة", paketBasligi: "حلقة برنامج اختبارية", tur: "program", bicim: "pkg", sahaGerekli: false, zaman: new Date().toISOString(), kanal: "sistem", durum: "degerlendiriliyor", hafta: h.baslangic });
    h.kalemler.find((x) => x.id === "sp-program").oneriId = "o-sp-program";
    localStorage.setItem(k, JSON.stringify(d));
    return { hid: h.id, hafta: h.baslangic };
  }, K);

  // 1. Weekly'de ve çıktısında stok bölümü yok
  await git("#/haftalik/" + ids.hid);
  ok(!(await p.locator("main").innerText()).includes("Stok ve programlar") && (await p.locator('[data-gun-pkg-ekle=""]').count()) === 0, "Weekly'de Stok ve programlar bölümü yok");
  await git(`#/haftalik/${ids.hid}/cikti`);
  ok(!(await p.locator("article.cikti").first().innerText()).includes("التقارير المخزنة والبرامج"), "haftalık çıktıda stok bölümü yok");

  // 2. Kesinleştir: günsüz kalemler plansız paket olur
  await git("#/haftalik/" + ids.hid);
  await p.locator("[data-gozden-ac]").click(); await p.waitForTimeout(400);
  await p.locator("[data-gozden-kesinlestir]").click(); await p.waitForTimeout(800);
  await stokKesinlestir(ids.hafta);
  const d = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const fe = d.paketler.find((x) => x.haftalikKalemId === "sp-feature");
  const pr = d.paketler.find((x) => x.haftalikKalemId === "sp-program");
  ok(!!fe && fe.stok && !fe.planId, "feature haber merkezinin stokunda");
  ok(!!pr && pr.tur === "program" && !pr.stok, "program paketi masaya gitti");

  // 3. Stok sayfası: başlık; feature Üretim kutusunda (üretime alınacak), program paketi Programlar kutusunda
  await git("#/stok");
  ok((await p.locator("main").innerText()).includes("Stok haberler / Programlar"), "sayfanın yeni adı");
  ok((await p.locator(`[data-stok-paket="${fe.id}"]`).count()) > 0, "Üretim kutusunda feature paketi");
  await p.locator('[data-stok-kutu="programlar"]').click(); await p.waitForTimeout(500);
  ok((await p.locator('[data-stok-masa="program"]').count()) === 1 && (await p.locator('[data-stok-masa="ekonomi"]').count()) === 1, "Programlar alanında masa seçimi");
  await p.locator('[data-stok-masa="program"]').click(); await p.waitForTimeout(200);
  await p.locator('[data-stok-masa-alan="planlamada"]').click(); await p.waitForTimeout(200);
  ok((await p.locator("[data-stok-masa-liste]").innerText()).includes("حلقة برنامج اختبارية"), "program paketi Programlar alanında");
  ok(!(await p.locator("[data-stok-masa-liste]").innerText()).includes("تقرير مخزن اختباري"), "feature Programlar alanında değil");

  // 4. Görev postası penceresi iki sekmeli (menüsü haftalık düzenleyende: planlamacı)
  await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "pl1"));
  await git("#/haftalik/" + ids.hid);
  await p.locator(".plan-basi [aria-haspopup], .plan-basi .dugme-ikon").last().click();
  await p.locator('[data-arac="kabul-paketler"]').click(); await p.waitForTimeout(400);
  const satirlar = () => p.locator("dialog [data-takdir-paket]").evaluateAll((l) => l.map((e) => e.getAttribute("data-takdir-paket")));
  ok(JSON.stringify(await satirlar()) === JSON.stringify(["sp-gun"]), "Günlük sekmesinde yalnız günlü kalem: " + (await satirlar()));
  await p.locator('[data-takdir-sekme="stok"]').click(); await p.waitForTimeout(300);
  const s2 = await satirlar();
  ok(s2.length === 2 && s2.includes("sp-feature") && s2.includes("sp-program"), "Stok ve programlar sekmesinde günsüzler: " + s2);
  await p.keyboard.press("Escape");

  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 840 });
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await git("#/stok/programlar");
    const t = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(t <= 1, `390px taşma yok, Programlar alanı (${dil}): ${t}`);
  }
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
