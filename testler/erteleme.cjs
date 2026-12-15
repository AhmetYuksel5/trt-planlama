// "Yapılmadı" › "Ertelendi" (kullanıcı: olay ertesi güne kaldı; haber önerisiyle yeni güne aktarılabilsin): yeni gün
// sorulur; onaylanınca paket kapanır, öneri yeni günün önerisi olur, o günün planı açıksa aynı dosyayla yeni paketle
// girer; plan yoksa öneri o günü bekler. Muhabir raporu ertelemeyi yapılmayan saymaz.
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
  const tarihYaz = (loc, deger) =>
    loc.evaluate((el, v) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, v);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }, deger);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/paketler");

  // İki öneri, ikisinin de bugünkü/yakın plandaki onaylı paketi; biri planı açık güne, öbürü planı olmayan güne ertelenir.
  const kur = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const gun = (t, n) => { const x = new Date(t + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
    const bugun = new Date().toLocaleDateString("sv");
    const planlar = d.planlar.filter((x) => x.durum !== "devralindi" && x.tarih > bugun).sort((a, c) => a.tarih.localeCompare(c.tarih));
    const hedef = planlar[planlar.length - 1];
    const kaynak = d.planlar.filter((x) => x.id !== hedef.id && x.basliklar.length).sort((a, c) => c.tarih.localeCompare(a.tarih))[0];
    let bos = gun(hedef.tarih, 1);
    while (d.planlar.some((x) => x.tarih === bos)) bos = gun(bos, 1);
    const mu = d.kisiler.find((x) => x.birim === "muhabir" && !x.pasif && !x.hesapsiz);
    // Planlama yöneticisine paket onayı yetkisi: kendi işareti onay beklemez, erteleme hemen uygulanır.
    const pl = d.kisiler.find((x) => x.id === "pl1");
    pl.yetkiler = [...new Set([...(pl.yetkiler || []), "paketOnayi"])];
    const pb = kaynak.basliklar[0];
    const z = new Date().toISOString();
    const yap = (n) => {
      d.oneriler.push({ id: `on-er${n}`, durum: "planaEklendi", haberBasligi: `قمة مؤجلة ${n}`, gelisme: "تأجيل القمة", muhabirId: mu.id, kaynak: "muhabir", zaman: z, bicim: "pkg", planId: kaynak.id, planTarihi: kaynak.tarih, paketId: `p-er${n}`, iz: [] });
      d.paketler.push({ id: `p-er${n}`, oneriId: `on-er${n}`, durum: "onaylandi", tur: "haber", bicim: "pkg", baslik: `تقرير مؤجل ${n}`, muhabirId: mu.id, sehir: mu.sehir, planId: kaynak.id, planBaslikId: pb.id, olusturma: z, guncelleme: z, notlar: [] });
    };
    yap(1); yap(2);
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { hedef: hedef.id, hedefGun: hedef.tarih, bos, dosya: pb.baslikId, mu: mu.id };
  }, K);

  const ertele = async (id, gun) => {
    await git(`#/paketler/${id}/yapim`);
    await p.locator(`[data-paket-yapilmadi="${id}"]`).click();
    await p.waitForTimeout(200);
    await p.locator("[data-yapilmadi-sebep]").fill("أُجّلت القمة");
    await p.locator('[data-yapilmama-nedeni] [data-neden="ertelendi"]').click();
    ok(await p.locator("[data-yapilmadi-gonder]").isDisabled(), "ertelemede gün seçilmeden gönderilmiyor");
    await tarihYaz(p.locator("input[data-erteleme-gunu]"), gun);
    await p.waitForTimeout(100);
    await p.locator("[data-yapilmadi-gonder]").click();
    await p.waitForTimeout(500);
  };

  // 1. Planı açık güne: paket kapanır, öneri yeni planda yeni paketle, aynı dosyada.
  await ertele("p-er1", kur.hedefGun);
  let d = await veri();
  const p1 = d.paketler.find((x) => x.id === "p-er1");
  ok(p1.durum === "iptal" && p1.yapilmadi?.neden === "ertelendi" && p1.yapilmadi?.ertelemeGunu === kur.hedefGun, "paket ertelendi olarak kapandı, yeni günüyle");
  const yeni = d.paketler.find((x) => x.oneriId === "on-er1" && x.id !== "p-er1");
  const hp = d.planlar.find((x) => x.id === kur.hedef);
  ok(!!yeni && yeni.planId === kur.hedef && yeni.durum !== "iptal", "öneri yeni günün planına yeni paketle girdi");
  ok(!!yeni && hp.basliklar.find((x) => x.id === yeni.planBaslikId)?.baslikId === kur.dosya, "aynı dosyanın altında");
  const o1 = d.oneriler.find((x) => x.id === "on-er1");
  ok(o1.durum === "planaEklendi" && o1.planId === kur.hedef && o1.hedefTarih === kur.hedefGun, "öneri yeni günün planında");
  await git("#/paketler/p-er1/yapim");
  ok((await p.locator('[data-yapilmadi-satiri="ertelendi"]').innerText()).includes("Ertelendi"), "paket sayfasında Ertelendi rozeti");

  // 2. Planı olmayan güne: öneri o günü bekler.
  await ertele("p-er2", kur.bos);
  d = await veri();
  const o2 = d.oneriler.find((x) => x.id === "on-er2");
  ok(d.paketler.find((x) => x.id === "p-er2").durum === "iptal" && o2.durum !== "planaEklendi" && o2.hedefTarih === kur.bos, `plan yoksa öneri yeni günü bekliyor (${o2.durum}, ${o2.hedefTarih})`);
  ok(!d.paketler.some((x) => x.oneriId === "on-er2" && x.durum !== "iptal"), "planı olmayan günde paket açılmadı");

  ok(!hatalar.length, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
