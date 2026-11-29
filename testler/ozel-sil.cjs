// Özel yayını izleriyle silme (kullanıcı: özel yayınlar silinemiyordu, komple silinsin): ⋯ › "Yayını sil",
// onay sorusunda kayıt sayısı; yayın, içerik paketleri, nafizeleri, görevlendirmeleri ve hareketleri gider,
// planda yayının adıyla açılmış başlık içindekilerle kalkar (kullanıcı: özel plan silinince ilgili planlardan
// kalksın; önce yalnız boşsa kalkıyordu), yayına ait olmayan paket başlıksız kalır, aylık olayın bağı kopar; süren işin muhabirine hareket.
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
    plan.basliklar.push({ id: pb, baslikId: d.basliklar[0].id, muhabirler: [{ kisiId: mu.id }], live: true });
    plan.nafizeler = [...(plan.nafizeler || []), { id: "pn-oz-sil", planBaslikId: pb, saat: "09:00", yer: "استوديو", sunucular: [], konuklar: [] }];
    d.gelismeler.push({ id: "g-pb-oz-sil", planId: plan.id, planBaslikId: pb, metin: "تطور داخل التغطية", tarih: plan.tarih, kaynakTuru: "ajans", sira: 0 });
    d.canliYayinlar.push({ id: "cy-pb-oz-sil", planId: plan.id, planBaslikId: pb, tarih: plan.tarih, saatGmt: "11:00", konu: "بث", yer: "", notlar: "", aciklama: "" });
    d.paketler.push({ id: "p-baska", durum: "onaylandi", tur: "haber", bicim: "pkg", baslik: "تقرير آخر", muhabirId: mu.id, sehir: mu.sehir, planId: plan.id, planBaslikId: pb, olusturma: new Date().toISOString(), guncelleme: new Date().toISOString(), notlar: [] });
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
  const plan = d.planlar.find((x) => x.id === ids.plan);
  ok(!plan.basliklar.some((x) => x.id === ids.pb), "plandaki yayın başlığı (muhabirli, LIVE) kalktı");
  ok(!d.gelismeler.some((x) => x.id === "g-pb-oz-sil") && !d.canliYayinlar.some((x) => x.id === "cy-pb-oz-sil") && !(plan.nafizeler || []).some((x) => x.id === "pn-oz-sil"), "başlığın gelişmesi, canlısı ve nafizesi gitti");
  const baska = d.paketler.find((x) => x.id === "p-baska");
  ok(baska && baska.durum === "onaylandi" && !baska.planBaslikId && baska.planId === ids.plan, "yayına ait olmayan paket başlıksız kaldı");
  ok(!d.aylik.some((a) => (a.olaylar || []).some((x) => x.ozelId === "oz-sil")), "aylık olayın bağı koptu");
  const h = d.hareketler.find((x) => x.tip === "ozelSilindi");
  ok(h && h.veri.baslik === "تغطية للحذف" && (h.veri.kime || "").split(",").includes(ids.mu), `silme hareketi, muhabire (${h && JSON.stringify(h.veri)})`);
  ok(/#\/ozel$/.test(p.url()), `listeye dönüldü (${p.url()})`);

  // Yayını başka yoldan silinmiş artık kayıtlar (kullanıcı: silinen özel yayının bilgileri Weekly'de duruyordu):
  // açılış işi temizler, Weekly'de "Özel yayın" bölümü çıkmaz.
  const y = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const plan = [...d.planlar].sort((a, c) => c.tarih.localeCompare(a.tarih))[0];
    const gun = (s, n) => new Date(Date.parse(s) + n * 864e5).toISOString().slice(0, 10);
    const h = d.haftalik.find((x) => x.baslangic <= plan.tarih && gun(x.baslangic, 6) >= plan.tarih);
    const mu = d.kisiler.find((x) => x.birim === "muhabir" && !x.pasif);
    const pb = `${plan.id}-oz-oz-yok`;
    plan.basliklar.push({ id: pb, baslikId: d.basliklar[0].id, muhabirler: [{ kisiId: mu.id }] });
    d.gelismeler.push({ id: "g-yok", planId: plan.id, planBaslikId: pb, metin: "تطور", tarih: plan.tarih, kaynakTuru: "ajans", sira: 0 });
    d.paketler.push({ id: "p-yok", ozelId: "oz-yok", gorev: { kisiId: "pl1", zaman: new Date().toISOString() }, durum: "onaylandi", tur: "ozel", bicim: "pkg", baslik: "تقرير يتيم", muhabirId: mu.id, sehir: mu.sehir, planId: plan.id, planBaslikId: pb, yayinGunu: plan.tarih, sonTarih: plan.tarih, olusturma: new Date().toISOString(), guncelleme: new Date().toISOString(), notlar: [] });
    d.canliYayinlar.push({ id: "cy-yok", ozelId: "oz-yok", planId: plan.id, tarih: plan.tarih, saatGmt: "10:00", konu: "نافذة", yer: "", notlar: "", aciklama: "" });
    d.gorevlendirmeler.push({ id: "g-oz-yok", ozelId: "oz-yok", kisiId: mu.id, baslangic: plan.tarih, bitis: plan.tarih, durum: "talep", tur: "gorev" });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { plan: plan.id, pb, hafta: h && h.id };
  }, K);
  await git("#/");
  await p.waitForTimeout(800);
  const d2 = await oku();
  ok(!d2.paketler.some((x) => x.id === "p-yok") && !d2.canliYayinlar.some((x) => x.id === "cy-yok") && !d2.gorevlendirmeler.some((x) => x.id === "g-oz-yok"), "yetim içerik, nafize ve görevlendirme temizlendi");
  ok(!d2.planlar.find((x) => x.id === y.plan).basliklar.some((x) => x.id === y.pb) && !d2.gelismeler.some((x) => x.id === "g-yok"), "yetim yayın başlığı içindekilerle kalktı");
  if (y.hafta) {
    await p.evaluate(() => localStorage.setItem("trt-planlama-tasarim", "eski"));
    await git("#/haftalik/" + y.hafta);
    ok((await p.locator("[data-hafta-ozel]").count()) === 0 && !(await p.locator("main").innerText()).includes("تقرير يتيم"), "Weekly'de silinmiş yayının bilgisi yok");
  }
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
