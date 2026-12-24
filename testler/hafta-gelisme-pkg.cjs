// Weekly'de Next Day'in başlık modülü gibi (kullanıcı: bir gelişmenin altında birden fazla PKG, sürükleyip
// gelişmenin altına bağlamak): gelişmeye PKG ekle, bağsız PKG'yi gelişmeye sürükle, kesinleşince Next Day'de
// paket o gelişmenin altında (gelismeId). Eski kayıtlar çevrilmez: metinli paketli kalem kendi gelişmesi.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 6000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1200); };
  const oku = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-tasarim", "eski"); });
  await git("#/haftalik");

  const ids = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const plan = [...d.planlar].sort((a, c) => c.tarih.localeCompare(a.tarih))[0];
    plan.durum = "taslak";
    const gun = (s, n) => new Date(Date.parse(s) + n * 864e5).toISOString().slice(0, 10);
    const h = d.haftalik.find((x) => x.baslangic <= plan.tarih && gun(x.baslangic, 6) >= plan.tarih) || d.haftalik[0];
    h.durum = "toplantida";
    const mu = d.kisiler.find((x) => x.birim === "muhabir" && !x.pasif);
    const baslikId = (d.basliklar.find((x) => x.aktif !== false) || d.basliklar[0]).id;
    const ortak = { karar: "bekliyor", tarih: plan.tarih, tur: "haber", yer: "", muhabirler: [mu.id], baslikId };
    h.kalemler = [
      { ...ortak, id: "kg-1", metin: "تطور الملف الأول", bicimler: [] },
      { ...ortak, id: "kb-1", metin: "تطور قديم مع تقرير", bicimler: ["pkg"], paketBasligi: "تقرير قديم" },
      { ...ortak, id: "kp-1", metin: "", bicimler: ["pkg"], paketBasligi: "تقرير حر" },
    ];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { hid: h.id, plan: plan.id, tarih: plan.tarih, baslikId };
  }, K);
  const hafta = (d) => d.haftalik.find((x) => x.id === ids.hid);
  const kalemi = (d, id) => hafta(d).kalemler.find((x) => x.id === id);

  // 1. Plan ekranı: gelişmenin altındaki düğmeyle iki PKG
  await git("#/haftalik/" + ids.hid);
  await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  ok((await p.locator('[data-gelisme-pkg-ekle="kg-1"]').count()) === 1, "gelişmenin altında PKG ekle düğmesi");
  for (const strap of ["تقرير أول للتطور", "تقرير ثان للتطور"]) {
    await p.locator('[data-gelisme-pkg-ekle="kg-1"] button').click();
    const form = p.locator(".dosya-grubu .form-kutu").first();
    ok((await form.locator("[data-kalem-gelisme]").inputValue()) === "kg-1", "formda gelişmesi seçili: " + strap);
    await form.locator("[data-kalem-strap]").fill(strap);
    await form.locator("button", { hasText: "Kaydet" }).click();
    await p.waitForTimeout(400);
  }
  let d = await oku();
  const yeni = hafta(d).kalemler.filter((k) => !["kg-1", "kb-1", "kp-1"].includes(k.id));
  ok(yeni.length === 2 && yeni.every((k) => k.gelismeKalemId === "kg-1" && k.baslikId === ids.baslikId && k.tarih === ids.tarih), "iki PKG gelişmeye bağlı");
  const sira = hafta(d).kalemler.map((k) => k.id);
  ok(sira.indexOf(yeni[0].id) === sira.indexOf("kg-1") + 1 && sira.indexOf(yeni[1].id) === sira.indexOf("kg-1") + 2, "sıra: gelişmenin hemen arkasında");
  ok((await p.locator('[data-hf-gelisme-grubu="kg-1"] [data-hf-gelisme-pkg="kg-1"]').count()) === 2, "plan ekranında iki PKG gelişmenin altında");
  ok(!kalemi(d, "kb-1").gelismeKalemId && !kalemi(d, "kp-1").gelismeKalemId, "diğer kalemler değişmedi");

  // Eski birleşik kalemde de düğme (kullanıcı): PKG bölümündeki kartının altında; bağlanınca kalem gruba geçer
  ok((await p.locator('[data-gelisme-pkg-ekle="kb-1"]').count()) === 1, "eski kalemde gelişmeye PKG ekle düğmesi");
  await p.locator('[data-gelisme-pkg-ekle="kb-1"] button').click();
  {
    const form = p.locator(".dosya-grubu .form-kutu").first();
    ok((await form.locator("[data-kalem-gelisme]").inputValue()) === "kb-1", "formda eski kalem seçili");
    await form.locator("[data-kalem-strap]").fill("تقرير للتطور القديم");
    await form.locator("button", { hasText: "Kaydet" }).click();
    await p.waitForTimeout(400);
  }
  d = await oku();
  const eskiye = hafta(d).kalemler.find((k) => k.paketBasligi === "تقرير للتطور القديم");
  ok(eskiye?.gelismeKalemId === "kb-1", "eski kaleme PKG bağlandı");
  ok((await p.locator('[data-hf-gelisme-grubu="kb-1"] [data-hf-gelisme-pkg="kb-1"]').count()) === 1, "eski kalem bağlı PKG'siyle grupta");
  ok((await p.locator('[data-kalem="kb-1"]').count()) === 1, "eski kalem tek kart");

  // 2. Belge: bağsız PKG'yi gelişmeye sürükle
  await git(`#/haftalik/${ids.hid}/belge`);
  // Belge sayfada baskı kopyasıyla iki kez çiziliyor; ilk kopya sayılır.
  const belge = p.locator("article.cikti").first();
  ok((await belge.locator('[data-hf-gelisme-pkg="kg-1"]').count()) === 2, "belgede iki PKG gelişmenin altında");
  // Çıktıda girinti yok, bağlı PKG "PKG" / "PKG PROPOSAL" başlığıyla (kullanıcı).
  const cz = await belge.evaluate((el) => {
    const kutu = [...el.querySelectorAll('[data-hf-gelisme-pkg="kg-1"]')];
    const baslik = kutu[0].previousElementSibling;
    const h3 = kutu[0].closest(".cikti-baslik").querySelector("h3");
    const sag = (x) => Math.round(x.getBoundingClientRect().right);
    return { baslik: baslik.textContent.trim(), kutuSag: sag(kutu[0].querySelector("[data-kalem-pkg]")), baslikSag: sag(baslik), kenar: getComputedStyle(kutu[0]).borderInlineStartWidth };
  });
  ok(cz.baslik === "PKG PROPOSAL", "bağlı PKG'nin başlığı: " + cz.baslik);
  ok(cz.kenar === "0px" && Math.abs(cz.kutuSag - cz.baslikSag) <= 1, `girinti yok (${cz.kutuSag}, ${cz.baslikSag}, ${cz.kenar})`);
  const surukle = (id) => p.locator(`[data-hf-sur="kalem"][data-hf-sur-id="${id}"]`).first();
  await surukle("kp-1").dragTo(surukle("kg-1"), { sourcePosition: { x: 4, y: 4 } });
  await p.waitForTimeout(500);
  d = await oku();
  ok(kalemi(d, "kp-1").gelismeKalemId === "kg-1", "sürüklenen PKG gelişmeye bağlandı");
  ok((await belge.locator('[data-hf-gelisme-pkg="kg-1"]').count()) === 3, "belgede üç PKG gelişmenin altında");
  ok((await belge.locator('[data-hf-gelisme-pkg="kb-1"]').count()) === 1 && (await belge.locator("[data-kalem-pkg]", { hasText: "تقرير قديم" }).count()) === 1, "eski kalemin kendi PKG'si PKG bölümünde, bağlanan altında");
  ok((await belge.locator('[data-gelisme-pkg-ekle="kb-1"]').count()) === 1 && (await belge.locator('[data-gelisme-pkg-ekle="kg-1"]').count()) === 1, "belgede gelişme satırlarında PKG ekle");

  // Formdan bağ kaldırılır: "Gelişmesiz" seçilince dosyanın PKG bölümüne döner
  await git("#/haftalik/" + ids.hid);
  await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  await p.locator('[data-kalem="kp-1"] [data-kalem-duzenle], [data-kalem="kp-1"] button[aria-label="Düzenle"]').first().click().catch(() => {});
  const duzenForm = p.locator(".form-kutu:has([data-kalem-gelisme])").first();
  if (await duzenForm.count()) {
    await duzenForm.locator("[data-kalem-gelisme]").selectOption("");
    await duzenForm.locator("button", { hasText: "Kaydet" }).click();
    await p.waitForTimeout(400);
    ok(!kalemi(await oku(), "kp-1").gelismeKalemId, "formdan bağ kaldırıldı");
    // Yeniden bağla (aktarım denetimi için)
    await p.evaluate((k) => { const d = JSON.parse(localStorage.getItem(k)); for (const h of d.haftalik) for (const x of h.kalemler) if (x.id === "kp-1") x.gelismeKalemId = "kg-1"; localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now())); }, K);
  } else ok(false, "düzenleme formu açılmadı");

  // 3. Kesinleşince Next Day'de PKG'ler gelişmenin altında
  await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.haftalik.forEach((h) => h.kalemler.forEach((x) => { if (x.baslikId) x.karar = "kabul"; }));
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
    localStorage.setItem("trt-planlama-oturum", "yo3");
  }, K);
  await git("#/haftalik/" + ids.hid);
  await p.locator("[data-gozden-ac]").click(); await p.waitForTimeout(400);
  await p.locator("[data-gozden-kesinlestir]").click(); await p.waitForTimeout(800);
  d = await oku();
  const gKg = d.gelismeler.find((g) => g.haftalikKalemId === "kg-1");
  const gKb = d.gelismeler.find((g) => g.haftalikKalemId === "kb-1");
  const paketOf = (id) => d.paketler.find((x) => x.haftalikKalemId === id && x.planId === ids.plan);
  ok(!!gKg && !!gKb, "iki gelişme Next Day'e geçti");
  ok(d.gelismeler.filter((g) => ["kp-1", ...yeni.map((k) => k.id)].includes(g.haftalikKalemId)).length === 0, "bağlı PKG'ler boş gelişme açmadı");
  ok(["kp-1", ...yeni.map((k) => k.id)].every((id) => paketOf(id)?.gelismeId === gKg?.id), "bağlı PKG'ler Next Day'de gelişmenin altında");
  ok(!!paketOf("kb-1") && !paketOf("kb-1").gelismeId, "eski birleşik kalemin paketi eskisi gibi başlığın PKG'sinde");
  ok(paketOf(eskiye.id)?.gelismeId === gKb?.id, "eski kaleme bağlanan PKG Next Day'de onun gelişmesinin altında");
  ok(new Set(["kp-1", "kb-1", ...yeni.map((k) => k.id)].map((id) => paketOf(id)?.planBaslikId)).size === 1, "hepsi aynı başlıkta");

  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 840 });
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    for (const yol of ["#/haftalik/" + ids.hid, `#/haftalik/${ids.hid}/belge`]) {
      await git(yol);
      const t = await p.evaluate(() => Math.max(document.documentElement.scrollWidth, innerWidth) - 390);
      ok(t <= 1, `390px taşma yok (${dil} ${yol.split("/").pop()})`);
    }
  }
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
