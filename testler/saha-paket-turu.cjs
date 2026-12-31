// Saha görevinde her paketin kendi masası ve türü (kullanıcı): formda, İşlemler penceresinde ve düzenlemede seçilir;
// seçilmezse önerininki. Stok satırının yayın yeri ve rengi paketin masasından. 390 pikselde taşma yok, seçimler 44 piksel.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(e.message));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(800); };
  const paketler = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)).oneriler.find((x) => x.id === "o-saha-tur").saha.paketler, K);
  const tasma = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-dil", "tr"); });
  await git("#/stok/teklifler");
  const hafta = await p.locator("[data-stok-tablo]").getAttribute("data-stok-tablo");
  await p.evaluate(([k, hafta]) => {
    const gun = (n) => { const t = new Date(hafta + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
    const d = JSON.parse(localStorage.getItem(k));
    d.oneriler.push({ id: "o-saha-tur", muhabirId: "mu1", ulke: "turkiye", tur: "feature", bicim: "pkg", kanal: "sistem", durum: "yeni", zaman: new Date().toISOString(), hafta, teslimTahmini: gun(2), haberBasligi: "مهمة في الشمال", gelisme: "مهمة في الشمال", paketBasligi: "مهمة في الشمال", sahaGerekli: true,
      saha: { mekan: "بلدة جبلية", baslangic: gun(1), bitis: gun(3), paketler: [{ strap: "الطريق" }, { strap: "سوق البلدة" }, { strap: "المدرسة" }, { sonra: true, aciklama: "لاحقًا" }] } });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K, hafta]);

  // Stok: İşlemler penceresinden, hemen kaydedilir.
  await git("#/stok/teklifler");
  const satir = p.locator('[data-tablo-satir="o-o-saha-tur~2"]');
  const jiha = () => satir.locator('[data-tablo-hucre="jiha"]').innerText();
  const ilk = await jiha();
  await satir.locator('[data-tablo-hucre="muhabir"]').click();
  await satir.locator("[data-st-saha-islem]").click();
  const pen = p.locator("[data-saha-paket-penceresi]");
  ok((await pen.locator("[data-saha-masa]").inputValue()) === "feature" && (await pen.locator("[data-saha-bicim] select").inputValue()) === "pkg", "seçilmemişken önerinin masası ve türü");
  await pen.locator("[data-saha-masa]").selectOption("ekonomi");
  await pen.locator("[data-saha-bicim] select").selectOption("longPkg");
  await p.waitForTimeout(300);
  let l = await paketler();
  ok(l[1].tur === "ekonomi" && l[1].bicim === "longPkg" && l[1].strap === "سوق البلدة", "ikinci pakete yazıldı");
  ok([0, 2, 3].every((i) => !l[i].tur && !l[i].bicim), "öbür paketlere dokunulmadı");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  ok((await jiha()) !== ilk && (await satir.getAttribute("class")).includes("st-renk-sari"), `Stok satırı ekonomide: ${ilk} → ${await jiha()}`);
  ok(/long/i.test(await satir.locator("[data-st-saha-tur]").innerText()), "türü strap'in altında");
  if (process.env.EKRAN) await p.screenshot({ path: `${process.env.EKRAN}/saha-stok.png` });

  // Öneri sayfası: belirlenecek pakete de seçilir.
  await git("#/oneriler/o-saha-tur");
  await p.locator('[data-saha-duzenle="4"]').first().click();
  await p.locator('[data-saha-duzen="4"] [data-saha-masa]').selectOption("spor");
  await p.locator('[data-saha-duzen="4"] [data-saha-kaydet]').click();
  await p.waitForTimeout(300);
  l = await paketler();
  ok(l[3].tur === "spor" && l[3].sonra === true && l[3].aciklama === "لاحقًا", "belirlenecek pakete masa seçildi, açıklaması yerinde");
  ok(/Ekonomi/.test(await p.locator('[data-saha-sira="2"] [data-saha-paket-tur]').first().innerText()), "öneri sayfasında masası yazıyor");

  // Muhabirin formu: iki seçim her pakette, telefonda taşmıyor.
  await p.setViewportSize({ width: 390, height: 844 });
  for (const dil of ["tr", "ar"]) {
    await p.evaluate((x) => { localStorage.setItem("trt-planlama-oturum", "mu1"); localStorage.setItem("trt-planlama-dil", x); }, dil);
    await git("#/oneriler/yeni");
    if (!(await p.locator("[data-oneri-saha]").isChecked())) await p.locator("[data-oneri-saha]").check();
    await p.locator("[data-saha-paket-ac]").nth(0).click();
    await p.locator("[data-saha-paket-ac]").nth(1).click();
    const s = p.locator("[data-saha-paket] [data-saha-masa]");
    ok((await s.count()) === 2, dil + ": açılan her pakette masa seçimi");
    await s.nth(1).selectOption("program");
    ok((await s.nth(0).inputValue()) !== "program" && (await s.nth(1).inputValue()) === "program", dil + ": yalnız o paketin masası değişti");
    ok((await tasma()) <= 0 && (await s.nth(0).boundingBox()).height >= 44, dil + ": 390'da taşma yok, seçim 44 piksel");
    if (process.env.EKRAN) await p.locator("[data-saha-paketleri]").screenshot({ path: `${process.env.EKRAN}/saha-form-${dil}.png` });
  }
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
