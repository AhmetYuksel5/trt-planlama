// Weekly'nin gün gün kartı Next Day'in başlık kartıyla aynı (kullanıcı): formların alanları ve sırası birebir,
// yeni alanlar (ULAY+SOT, in-house, öneren, teslim, yayın saati, slug, saha; canlının açıklaması) kayda ve Next Day'e geçer.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  p.setDefaultTimeout(8000);
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const oku = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(1000); await p.evaluate(() => document.querySelectorAll("main details:not([data-form-ayrintilari])").forEach((x) => (x.open = true))); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/");
  const id = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.durum !== "kesinlesti") || d.haftalik[0];
    h.durum = "hazirlik";
    const g = h.baslangic, z = new Date().toISOString(), X = d.basliklar[0].id;
    const m = d.kisiler.filter((x) => x.birim === "muhabir" && x.eposta && !x.pasif && !x.hesapsiz);
    d.planlar = d.planlar.filter((x) => x.tarih !== g);
    d.planlar.push({ id: "nd-a", tarih: g, durum: "taslak", ekip: [], gorevlendirmeler: [], hazirPaketler: [], basliklar: [{ id: "pb-a", baslikId: X, muhabirler: [{ kisiId: m[0].id }] }], olusturan: "pl1", olusturma: z });
    d.gelismeler.push({ id: "ga", planId: "nd-a", planBaslikId: "pb-a", yer: "الخرطوم", metin: "تطور", kaynakTuru: "diger", kaynakAdi: "", tarih: z });
    h.kalemler = [{ id: "ka", tarih: g, tur: "haber", metin: "تطور", yer: "الخرطوم", bicimler: [], muhabirler: [], karar: "bekliyor", baslikId: X },
      // Eski kalem: iki biçimi ve iki muhabiri var, düzenlemede kaybolmasın.
      { id: "ke", tarih: g, tur: "haber", metin: "نص قديم", yer: "مكان خاص", saat: "10:00", paketBasligi: "تقرير قديم", bicimler: ["pkg", "voxpop"], muhabirler: [m[0].id, m[1].id], karar: "bekliyor", baslikId: X }];
    h.dosyaBilgileri = [{ tarih: g, baslikId: X, muhabirler: [{ kisiId: m[0].id }] }];
    h.canlilar = []; h.nafizeler = [];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { h: h.id, g, X, m: m.map((x) => x.id) };
  }, K);
  const ND = '[data-plan-baslik="pb-a"]', HF = `[data-dosya-karti="${id.X}"]`;
  const alanlar = (sec) => p.locator(sec + " .form-kutu").last().evaluate((el) => [...el.querySelectorAll("label, .form > span, button.dugme")].map((x) => (x.firstChild?.nodeType === 3 ? x.firstChild.textContent : x.innerText.split("\n")[0]).replace(/\d+/g, "").trim()).filter(Boolean));
  for (const dugme of ["Gelişme ekle", "Paket önerisi ekle", "Canlı yayın / etkinlik ekle"]) {
    const l = [];
    for (const [yol, sec] of [["#/nextday/nd-a", ND], ["#/haftalik/" + id.h, HF]]) {
      await git(yol);
      await p.locator(sec + " button", { hasText: dugme }).first().click();
      l.push(await alanlar(sec));
    }
    ok(l[0].length > (dugme === "Gelişme ekle" ? 4 : 5) && JSON.stringify(l[0]) === JSON.stringify(l[1]), `${dugme}: alanlar ve sırası aynı (${l[0].length})` + (JSON.stringify(l[0]) === JSON.stringify(l[1]) ? "" : JSON.stringify(l)));
  }
  // Canlı: kartın içinde, açıklamasıyla.
  let f = p.locator(HF + " [data-hf-canli-formu]");
  await f.locator("[data-canli-konu]").fill("مداخلة");
  await f.locator("[data-canli-saat]").fill("1430");
  await f.locator("label", { hasText: "Açıklama" }).locator("input").fill("شرح");
  await f.locator("button", { hasText: "Kaydet" }).click(); await p.waitForTimeout(300);
  // Gelişme: ULAY+SOT, in-house, muhabir.
  await p.locator(HF + " [data-dosya-gelisme-ekle] button").click();
  f = p.locator(HF + " .form-kutu").first();
  await f.locator("[data-gelisme-metni]").fill("تطور جديد");
  await f.locator("[data-gelisme-ulaysot]").check();
  await f.locator("[data-gelisme-inhouse]").check();
  await f.locator("button", { hasText: "Kaydet" }).click(); await p.waitForTimeout(300);
  // Muhabir formda değil, gelişmenin "Bağla" penceresinde.
  const yeniId = (await oku()).haftalik.find((x) => x.id === id.h).kalemler.find((k) => k.metin === "تطور جديد").id;
  await p.locator(`[data-gelisme-bag-dugme="${yeniId}"] button`).first().click();
  f = p.locator(`[data-gelisme-bag-formu="${yeniId}"]`);
  await f.locator("select").filter({ has: p.locator("option", { hasText: "Muhabir ata" }) }).selectOption(id.m[2]);
  await f.locator("button", { hasText: "Kaydet" }).click(); await p.waitForTimeout(300);
  // Paket: teslim saati, yayın, slug, saha.
  await p.locator(HF + " [data-dosya-pkg-ekle] button").click();
  f = p.locator(HF + " .form-kutu").first();
  ok((await f.locator("select").first().inputValue()) === id.m[0], "dosyanın tek muhabiri önden seçili (Next Day'deki gibi)");
  await f.locator("[data-paket-strap]").fill("تقرير جديد");
  await f.locator("[data-paket-teslim-saat]").fill("15:00"); await f.locator("[data-paket-teslim-saat]").press("Tab");
  await f.locator("label", { hasText: "Yayın saati" }).locator("input").fill("18:00"); await p.keyboard.press("Tab");
  await f.locator("label", { hasText: "Slug" }).locator("input").fill("test-pkg");
  await f.locator("label", { hasText: "Saha görev" }).locator("input").check();
  await f.locator("button", { hasText: "Kaydet" }).click(); await p.waitForTimeout(300);
  // Eski kalem açılıp dokunulmadan kaydedilince aynı kalır.
  await p.locator('[data-kalem="ke"] button[title="Düzenle"]').click();
  await p.locator(HF + " .form-kutu button", { hasText: "Kaydet" }).click(); await p.waitForTimeout(300);
  let h = (await oku()).haftalik.find((x) => x.id === id.h);
  const ke = h.kalemler.find((k) => k.id === "ke");
  ok(ke.yer === "مكان خاص" && ke.saat === "10:00" && ke.metin === "نص قديم" && ke.bicimler.join() === "pkg,voxpop" && ke.muhabirler.length === 2, "eski kalem dokunulmadan kaydedilince aynı");
  const kg = h.kalemler.find((k) => k.metin === "تطور جديد"), kp = h.kalemler.find((k) => k.paketBasligi === "تقرير جديد");
  ok(kg?.ulaySot && kg.inhouseTakip && kg.muhabirler[0] === id.m[2], "gelişmenin yeni alanları kalemde");
  ok(kp?.slug === "TEST-PKG" && kp.yayinSaati === "18:00" && kp.sahaGerekli && kp.teslim && !kp.yer, "paketin yeni alanları kalemde, yer yazılmadı");
  const yazi = await p.locator(`[data-kalem="${kg.id}"]`).innerText();
  ok(yazi.includes("ULAY+SOT") && yazi.includes("INHOUSE"), "satırda ULAY+SOT ve INHOUSE");
  ok((await p.locator(HF + " [data-dosya-canlilar]").innerText()).includes("شرح"), "canlının açıklaması satırda");
  // Taşıma penceresi: Next Day'in "Başka başlığa taşı"sı.
  await p.locator('[data-kalem="ka"] .islemler button[aria-haspopup]').last().click();
  await p.locator('[data-kalem-tasi-ac="ka"]').last().click();
  await p.locator("[data-kalem-tasi-penceresi] [data-kalem-dosya]").selectOption("");
  await p.locator("[data-kalem-tasi-tamam]").click(); await p.waitForTimeout(300);
  h = (await oku()).haftalik.find((x) => x.id === id.h);
  ok(!h.kalemler.find((k) => k.id === "ka").baslikId, "kalem dosyasıza taşındı");
  // Kesinleşince Next Day'e.
  await p.evaluate(([k, hid, kid]) => { const d = JSON.parse(localStorage.getItem(k)); d.haftalik.find((x) => x.id === hid).durum = "toplantida"; d.haftalik.find((x) => x.id === hid).kalemler.forEach((x) => { if (x.id === kid || x.id === "ke") x.karar = "kabul"; }); localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now())); }, [K, id.h, kp.id]);
  await git("#/haftalik/" + id.h);
  await p.locator("[data-gozden-ac]").first().click(); await p.waitForTimeout(300);
  await p.locator("[data-gozden-kesinlestir]").click(); await p.waitForTimeout(800);
  const d = await oku();
  const g = d.gelismeler.find((x) => x.haftalikKalemId === kg.id), pk = d.paketler.find((x) => x.haftalikKalemId === kp.id), c = d.canliYayinlar.find((x) => x.planId === "nd-a" && x.konu === "مداخلة");
  ok(g?.ulaySot && g.inhouse && g.muhabirler?.[0]?.kisiId === id.m[2], "Next Day gelişmesi ULAY+SOT, in-house, muhabiriyle");
  ok(pk?.slug === "TEST-PKG" && pk.sahaGerekli && pk.teslim && pk.yayin, "Next Day paketi slug, teslim, yayın ve sahayla");
  ok(c?.aciklama === "شرح" && c.saatGmt === "14:30", "Next Day canlısı açıklamasıyla");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
