// Plansız kalmış haber görevi (kullanıcı: öneriden görevlendirilen haber paketi ne planda ne Stok'ta görünüyordu):
// paket sayfasında "Henüz planda değil" ve "Plana ekle"; Next Day'in Sıradaki kartında o güne verilmiş, planda olmayan
// paketler; yapılmış olanı Hazır paketler'den seçilir, çıkarılınca yeniden seçilebilir. Muhabir uyarıyı görmez.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 950 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (x) => x.accept());
  const gir = async (kim, yol) => {
    await p.evaluate((k) => localStorage.setItem("trt-planlama-oturum", k), kim);
    await p.goto("about:blank"); await p.goto(B + yol); await p.waitForTimeout(900);
  };
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); });
  await gir("pl1", "#/oneriler");
  const ids = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const plan = d.planlar.find((x) => x.id === "nd-yarin");
    const planda = new Set([...d.gelismeler, ...d.paketler, ...d.canliYayinlar].map((x) => x.oneriId).filter(Boolean));
    const haftada = new Set(d.haftalik.flatMap((h) => h.kalemler.map((x) => x.oneriId)));
    const o = d.oneriler.find((x) => x.muhabirId && !x.talimatVeren && ["yeni", "degerlendiriliyor"].includes(x.durum) && x.bicim !== "canli" && !x.takipTuru && !planda.has(x.id) && !haftada.has(x.id));
    const z = new Date().toISOString();
    const temel = { tur: "haber", bicim: "pkg", sehir: "istanbul", muhabirId: o.muhabirId, aciklama: "", sonTarih: plan.tarih, sahaGerekli: false, durum: "onaylandi", notlar: [], olusturma: z, guncelleme: z, gorev: { veren: "pl1", zaman: z }, gorevZamani: z };
    // Önerinin günü geçmiş (arşive düşmüş): görevi verildiği için yine plana girer.
    Object.assign(o, { durum: "planaEklendi", paketId: "p-oneriden", hedefTarih: "2020-01-01", bitisTarih: undefined });
    d.paketler.unshift(
      { ...temel, id: "p-oneriden", kod: "T-1", baslik: "تقرير من مقترح", oneriId: o.id },
      // Önerisi başka gün planda: paket kendi formuyla girer.
      { ...temel, id: "p-kendi", kod: "T-2", baslik: "تقرير بلا مقترح", oneriId: "yok" },
      { ...temel, id: "p-bitti", kod: "T-3", baslik: "تقرير منجز بلا خطة", oneriId: "yok2", durum: "tamamlandi", muhabirTeslimi: plan.tarih },
      { ...temel, id: "p-feature", kod: "T-4", baslik: "قصة للمخزون", oneriId: "yok3", tur: "feature", stok: true },
      { ...temel, id: "p-masa", kod: "T-5", baslik: "تقرير للقسم", oneriId: "yok4", masaTakibi: "ekonomi", tur: "ekonomi" },
    );
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { plan: plan.id, o: o.id, m: o.muhabirId };
  }, K);

  // Paket sayfası.
  await gir("pl1", "#/paketler/p-kendi");
  ok((await p.locator("[data-plansiz-uyari]").count()) === 1, "paket sayfasında 'Henüz planda değil'");
  await gir("pl1", "#/paketler/p-feature");
  ok((await p.locator("[data-plansiz-uyari]").count()) === 0, "Stok işinde uyarı yok");
  await gir("pl1", "#/paketler/p-masa");
  ok((await p.locator("[data-plansiz-uyari]").count()) === 0, "masanın paketinde uyarı yok");
  await gir(ids.m, "#/paketler/p-kendi");
  ok((await p.locator("[data-plansiz-uyari]").count()) === 0, "muhabir uyarıyı görmüyor");

  await gir("pl1", "#/paketler/p-kendi");
  await p.click("[data-paket-plana-ekle]");
  await p.waitForTimeout(300);
  await p.selectOption("dialog [data-pe-plan]", ids.plan);
  await p.selectOption("dialog [data-pe-baslik]", "yeni");
  await p.fill("dialog [data-pe-yeni]", "ملف جديد للاختبار");
  await p.click("dialog [data-pe-ekle]");
  await p.waitForTimeout(500);
  let d = await veri();
  let pk = d.paketler.find((x) => x.id === "p-kendi");
  let plan = d.planlar.find((x) => x.id === ids.plan);
  const pb = plan.basliklar.find((x) => x.id === pk.planBaslikId);
  ok(pk.planId === ids.plan && pk.durum === "onaylandi" && pb && d.basliklar.find((x) => x.id === pb.baslikId).ad === "ملف جديد للاختبار", "önerisiz görev yeni başlığa onaylı girdi");
  ok(pb.muhabirler.some((m) => m.kisiId === ids.m), "muhabiri başlıkta");
  ok(d.hareketler.some((h) => h.tip === "gorevPlanaEklendi" && h.paketId === "p-kendi"), "hareketi yazıldı");
  ok((await p.locator("[data-plansiz-uyari]").count()) === 0, "uyarı kalktı");

  // Next Day'in Sıradaki kartı.
  await gir("pl1", "#/nextday/" + ids.plan);
  const dugme = p.locator("[data-plansiz-gorevler]").first();
  ok((await dugme.getAttribute("data-plansiz-gorevler")) === "2", "Sıradaki kartında planda olmayan 2 paket (haber görevi)");
  await dugme.click();
  await p.waitForTimeout(300);
  const satirlar = await p.locator("dialog [data-plansiz-gorev]").evaluateAll((l) => l.map((e) => e.getAttribute("data-plansiz-gorev")).sort());
  ok(satirlar.join() === "p-bitti,p-oneriden", "pencerede: " + satirlar);
  if (process.env.OUT) await p.screenshot({ path: process.env.OUT + "/plansiz-pencere.png" });
  await p.click('dialog [data-plansiz-ekle="p-oneriden"]');
  await p.waitForTimeout(400);
  ok((await p.locator('dialog [data-pe-gorevli="p-oneriden"]').count()) === 1, "önerisi olan önerinin formuyla");
  if (process.env.OUT) await p.screenshot({ path: process.env.OUT + "/plansiz-form.png" });
  await p.click("dialog [data-pe-ekle]");
  await p.waitForTimeout(600);
  d = await veri();
  pk = d.paketler.find((x) => x.id === "p-oneriden");
  ok(pk.planId === ids.plan && pk.gelismeId && d.gelismeler.some((g) => g.id === pk.gelismeId && g.oneriId === ids.o), "günü geçmiş önerinin görevi gelişmesiyle girdi");
  ok(d.paketler.filter((x) => x.oneriId === ids.o).length === 1, "ikinci paket açılmadı");

  // Yapılmış olan hazır paketlere.
  await p.click('dialog [data-plansiz-ekle="p-bitti"]');
  await p.waitForTimeout(300);
  await p.click(`dialog [data-stok-plan="${ids.plan}"]`);
  await p.waitForTimeout(600);
  d = await veri();
  plan = d.planlar.find((x) => x.id === ids.plan);
  ok(plan.hazirPaketler.includes("p-bitti") && d.paketler.find((x) => x.id === "p-bitti").yayinlandi?.planId === ids.plan, "yapılmış paket hazır paketlere girdi");
  ok((await p.locator("[data-plansiz-gorevler]").count()) === 0 && (await p.locator("dialog[open]").count()) === 0, "kalan yok: düğme ve pencere kapandı");

  // Plandan çıkınca yeniden seçilebilir ("Stoktan seç" listesi aynı kuraldan).
  await p.evaluate(([k, id]) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.planlar.find((x) => x.id === id).hazirPaketler = [];
    delete d.paketler.find((x) => x.id === "p-bitti").yayinlandi;
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K, ids.plan]);
  await gir("pl1", "#/paketler/p-bitti");
  ok((await p.locator("[data-plansiz-uyari]").count()) === 1, "yapılmış ama plansız pakette de uyarı");

  // Telefon: iki dilde taşma yok, düğme 44 piksel.
  await p.setViewportSize({ width: 390, height: 844 });
  for (const dil of ["tr", "ar"]) {
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    for (const yol of ["#/paketler/p-bitti", "#/nextday/" + ids.plan]) {
      await gir("pl1", yol);
      ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `390'da taşma yok (${dil} ${yol.slice(2, 9)})`);
    }
    if (process.env.OUT) await p.screenshot({ path: `${process.env.OUT}/plansiz-nd-${dil}.png` });
    await gir("pl1", "#/paketler/p-bitti");
    const k = await p.locator("[data-paket-plana-ekle]").boundingBox();
    ok(k && k.height >= 44, `düğme 44 piksel (${dil})`);
    if (process.env.OUT) await p.screenshot({ path: `${process.env.OUT}/plansiz-paket-${dil}.png` });
  }
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
