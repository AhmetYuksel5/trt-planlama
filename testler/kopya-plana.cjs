// "Başka plana da ekle" kopyası Next Day'e (kullanıcı: kopya asılın haftasını taşıyordu, form yalnız Weekly gündemini
// sunuyordu; Next Day'e eklenmek istenen gün geçmiş haftanın Weekly gündemine giriyordu). Haftalık öneride de haftanın
// açık Next Day planları; kopyada varsayılan hedef Next Day, öbür haftalık öneride Weekly.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(900); };
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/oneriler");
  // Bu haftanın açık Next Day planı ve haftalık öneri.
  const kur = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const plan = d.planlar.filter((x) => x.durum === "taslak" || x.durum === "toplantida").sort((a, c) => c.tarih.localeCompare(a.tarih))[0];
    const h = d.haftalik.find((x) => { const s = new Date(x.baslangic + "T12:00:00Z"); s.setUTCDate(s.getUTCDate() + 6); return x.baslangic <= plan.tarih && s.toISOString().slice(0, 10) >= plan.tarih; });
    const mu = d.kisiler.find((x) => x.birim === "muhabir" && !x.pasif && !x.hesapsiz);
    const ornek = d.oneriler.find((x) => x.durum === "degerlendiriliyor" && x.muhabirId && !x.hafta);
    const { hedefTarih: _h, bitisTarih: _b, planId: _p, planTarihi: _t, paketId: _k, ...o } = ornek;
    // Asıl Weekly gündeminde (kopya menüsü planda olan öneride); ikincisi gündemde değil.
    d.oneriler.push({ ...o, id: "on-hk", durum: "degerlendiriliyor", haberBasligi: "معرض الصناعات الدفاعية", hafta: h.baslangic });
    d.oneriler.push({ ...o, id: "on-hk2", durum: "degerlendiriliyor", haberBasligi: "معرض آخر", hafta: h.baslangic });
    h.kalemler.push({ id: "hk-kopya", tarih: plan.tarih, metin: "معرض الصناعات الدفاعية", tur: "haber", bicimler: ["pkg"], muhabirler: [], karar: "bekliyor", oneriId: "on-hk" });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { plan: plan.id, gun: plan.tarih, hafta: h.id };
  }, K);

  // Gündemde olmayan haftalık öneri: hedef seçimi var, varsayılan Weekly.
  await git("#/oneriler/on-hk2");
  await p.click("[data-oneri-plana-ekle]");
  await p.waitForTimeout(300);
  ok((await p.locator('[data-pe-hedef-secim="nextday"]').count()) === 1, "haftalık öneride Next Day de seçilebilir");
  ok((await p.locator('[data-pe-hedef-secim="haftalik"]').getAttribute("aria-selected")) === "true", "haftalık önerinin varsayılanı Weekly");
  await p.keyboard.press("Escape");

  // Kopya: varsayılan Next Day, eklenince Next Day planına girer, Weekly gündemine değil.
  await git("#/oneriler/on-hk");
  await p.locator('[data-oneri-govde] button[aria-label="Diğer işlemler"], button[aria-label="Diğer işlemler"]').first().click();
  await p.click("[data-oneri-kopyala]");
  await p.waitForTimeout(600);
  const kopya = (await veri()).oneriler.find((x) => x.kopyaKaynagi === "on-hk");
  ok(!!kopya, "kopya açıldı");
  await git(`#/oneriler/${kopya.id}`);
  await p.click("[data-oneri-plana-ekle]");
  await p.waitForTimeout(300);
  ok((await p.locator('[data-pe-hedef-secim="nextday"]').getAttribute("aria-selected")) === "true", "kopyanın varsayılanı Next Day");
  if (await p.locator("[data-pe-plan]").count()) await p.locator("[data-pe-plan]").selectOption(kur.plan);
  await p.click("[data-pe-ekle]");
  await p.waitForTimeout(500);
  const d = await veri();
  const k2 = d.oneriler.find((x) => x.id === kopya.id);
  ok(k2.durum === "planaEklendi" && k2.planId === kur.plan, `kopya Next Day planında (${k2.durum}, ${k2.planId})`);
  ok(!d.haftalik.some((h) => h.kalemler.some((x) => x.oneriId === kopya.id)), "kopya Weekly gündemine girmedi");
  ok(!hatalar.length, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
