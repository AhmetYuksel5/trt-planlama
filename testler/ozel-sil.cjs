// Özel yayını izleriyle silme (kullanıcı: özel yayınlar silinemiyordu, komple silinsin): ⋯ › "Yayını sil",
// onay sorusunda kayıt sayısı; yayın, içerik paketleri, nafizeleri, görevlendirmeleri ve hareketleri gider,
// planda yayının adıyla açılmış boş başlık kalkar, aylık olayın bağı kopar; süren işin muhabirine hareket.
// Yetkisi olmayanda (Output personeli) düğme yok.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  let soru = "";
  p.on("dialog", (d) => { soru = d.message(); d.accept(); });
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1000); };
  const oku = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/ozel");

  // Yayına bağlı kayıtlar: içerik paketi (planın yayın başlığında), nafize, görevlendirme, hareket, aylık bağı.
  const ids = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const plan = [...d.planlar].sort((a, c) => c.tarih.localeCompare(a.tarih))[0];
    const mu = d.kisiler.find((x) => x.birim === "muhabir" && !x.pasif);
    const pb = `${plan.id}-oz-oz-sil`;
    d.ozel.push({ id: "oz-sil", ad: "تغطية للحذف", tarih: plan.tarih, hazirlik: [], iz: [] });
    plan.basliklar.push({ id: pb, baslikId: d.basliklar[0].id, muhabirler: [] });
    d.paketler.push({ id: "p-oz-sil", ozelId: "oz-sil", gorev: { kisiId: "pl1", zaman: new Date().toISOString() }, durum: "onaylandi", tur: "ozel", bicim: "pkg", baslik: "تقرير التغطية", muhabirId: mu.id, sehir: mu.sehir, planId: plan.id, planBaslikId: pb, yayinGunu: plan.tarih, sonTarih: plan.tarih, olusturma: new Date().toISOString(), guncelleme: new Date().toISOString(), notlar: [] });
    d.canliYayinlar.push({ id: "cy-oz-sil", ozelId: "oz-sil", planId: plan.id, tarih: plan.tarih, saat: "10:00", konu: "نافذة", yer: "", muhabirId: mu.id });
    d.gorevlendirmeler.push({ id: "g-oz-sil", ozelId: "oz-sil", kisiId: mu.id, baslangic: plan.tarih, bitis: plan.tarih, durum: "talep", tur: "gorev" });
    d.hareketler.unshift({ id: "h-oz-sil", zaman: new Date().toISOString(), kisiId: "pl1", tip: "ozelOnaylandi", ozelId: "oz-sil" });
    if (d.aylik[0]) { d.aylik[0].olaylar = [...(d.aylik[0].olaylar || []), { id: "ao-sil", ad: "حدث", tarih: plan.tarih, ozelId: "oz-sil", satirlar: [] }]; }
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { plan: plan.id, pb, mu: mu.id };
  }, K);

  // Yetkisi olmayan görmez.
  await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "ou2"));
  await git("#/ozel/oz-sil");
  await p.locator('button[aria-label="Diğer işlemler"]').first().click().catch(() => {});
  ok((await p.locator("[data-ozel-sil]").count()) === 0, "yetkisizde Yayını sil yok");

  await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "pl1"));
  await git("#/ozel/oz-sil");
  await p.locator('button[aria-label="Diğer işlemler"]').first().click();
  await p.locator("[data-ozel-sil]").click();
  await p.waitForTimeout(800);
  ok(/\d+ kayıt/.test(soru) && soru.includes("تغطية للحذف"), `onay sorusu kayıt sayısıyla (${soru.slice(0, 80)})`);
  const d = await oku();
  ok(!d.ozel.some((o) => o.id === "oz-sil"), "yayın silindi");
  ok(!d.paketler.some((x) => x.id === "p-oz-sil"), "içerik paketi gitti");
  ok(!d.canliYayinlar.some((x) => x.id === "cy-oz-sil"), "nafize gitti");
  ok(!d.gorevlendirmeler.some((x) => x.id === "g-oz-sil"), "görevlendirme gitti");
  ok(!d.hareketler.some((x) => x.id === "h-oz-sil"), "yayının hareketi gitti");
  ok(!d.planlar.find((x) => x.id === ids.plan).basliklar.some((x) => x.id === ids.pb), "plandaki boş yayın başlığı kalktı");
  ok(!d.aylik.some((a) => (a.olaylar || []).some((x) => x.ozelId === "oz-sil")), "aylık olayın bağı koptu");
  const h = d.hareketler.find((x) => x.tip === "ozelSilindi");
  ok(h && h.veri.baslik === "تغطية للحذف" && (h.veri.kime || "").split(",").includes(ids.mu), `silme hareketi, muhabire (${h && JSON.stringify(h.veri)})`);
  ok(/#\/ozel$/.test(p.url()), `listeye dönüldü (${p.url()})`);
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
