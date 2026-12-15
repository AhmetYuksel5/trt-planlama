// Parçayı üstlenme ve çakışma (kullanıcı: Script Editor'de aynı metni iki kişi düzeltirse ilk
// gönderen geçiyor, ikincinin emeği sessizce kayboluyordu): metne ilk dokunan üstlenir, öbürü
// "X düzeltiyor" görür ve alanı kapalı; yönetici devralır; 30 dakika dokunulmayan düşer; gönderirken
// parça açıldığından beri değiştiyse yazılmaz, kimin değiştirdiği söylenir, metin kopyalanabilir.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] });
  const p = await ctx.newPage();
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(900); };
  const kim = (id) => p.evaluate((x) => localStorage.setItem("trt-planlama-oturum", x), id);
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const yaz = (kod, arg) => p.evaluate(([k, kod, arg]) => {
    const d = JSON.parse(localStorage.getItem(k));
    new Function("d", "arg", kod)(d, arg);
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K, kod, arg]);
  const parcasi = async (pk, ad) => (await veri()).paketler.find((x) => x.id === pk).parcalar.find((x) => x.ad === ad);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "ou2"); });

  // 1. Dil denetmeni ou2 metne dokununca üstlenir.
  await git("#/ana");
  const satir = () => p.locator('[data-parca="Metin"][data-parca-asama="dil"]').first();
  await satir().locator("[data-parca-alan]").fill("نص مصحّح من سميرة");
  await p.waitForTimeout(300);
  ok((await parcasi("p-kudus", "Metin")).ustlenen?.kisiId === "ou2", "metne ilk dokunan üstlendi");
  ok((await satir().locator("[data-parca-bende]").count()) === 1, "üstlenene \"sen düzeltiyorsun\" ve Bırak");

  // 2. Öbür dil denetmeni: "X düzeltiyor", alan ve gönder yok, devral yok (personel).
  await kim("ou3");
  await git("#/ana");
  ok((await satir().locator("[data-parca-ustlenen]").count()) === 1, "öbür dil denetmenine \"X düzeltiyor\"");
  ok((await satir().locator("[data-parca-alan], [data-dd-gonder]").count()) === 0, "alan ve gönder kapalı");
  ok((await satir().locator("[data-parca-devral]").count()) === 0, "personel devralamıyor");

  // 3. Yönetici devralır.
  // Yönetici rolündeki dil denetmeninin ana sayfası başka: paketin sayfasından.
  await yaz(`d.kisiler = d.kisiler.map((k) => (k.id === "ou3" ? { ...k, rol: "yonetici" } : k));`);
  await git("#/paketler/p-kudus/yapim");
  await satir().locator("[data-parca-devral]").click();
  await p.waitForTimeout(400);
  ok((await parcasi("p-kudus", "Metin")).ustlenen?.kisiId === "ou3", "yönetici devraldı");
  await yaz(`d.kisiler = d.kisiler.map((k) => (k.id === "ou3" ? { ...k, rol: "personel" } : k));`);

  // 4. Bırak: öbürüne açılır.
  await git("#/ana");
  await satir().locator("[data-parca-birak]").click();
  await p.waitForTimeout(300);
  ok(!(await parcasi("p-kudus", "Metin")).ustlenen, "Bırak üstlenmeyi kaldırdı");

  // 5. Süresi dolan üstlenme düşer.
  await yaz(`const p = d.paketler.find((x) => x.id === "p-kudus"); p.parcalar = p.parcalar.map((x) => (x.ad === "Metin" ? { ...x, ustlenen: { kisiId: "ou2", asama: "dil", zaman: new Date(Date.now() - 31 * 60000).toISOString() } } : x));`);
  await git("#/ana");
  ok((await satir().locator("[data-parca-alan]").count()) === 1 && (await satir().locator("[data-parca-ustlenen]").count()) === 0, "30 dakika dokunulmayan üstlenme düştü");

  // 6. Gönderirken parça o arada değiştiyse yazılmaz, kim değiştirdi söylenir.
  await satir().locator("[data-parca-alan]").fill("نص عادل");
  await p.waitForTimeout(300);
  await yaz(`const p = d.paketler.find((x) => x.id === "p-kudus"); p.parcalar = p.parcalar.map((x) => (x.ad === "Metin" ? { ...x, metin: "نص من شخص آخر" } : x));
    d.hareketler.unshift({ id: "h-cak", zaman: new Date().toISOString(), kisiId: "ou4", tip: "parcaDuzeltildi", paketId: "p-kudus", veri: { parca: "Metin", sahip: "scriptEditor" } });`);
  await satir().locator("[data-dd-gonder]").click();
  await p.waitForTimeout(400);
  const m6 = await parcasi("p-kudus", "Metin");
  ok(m6.asama === "dil" && m6.metin === "نص من شخص آخر", "değişmiş parçanın üstüne yazılmadı");
  ok((await p.locator("[data-parca-cakisma]").innerText()).includes("Lama"), "kim değiştirdiği söylendi");
  ok((await p.evaluate(() => navigator.clipboard.readText())) === "نص عادل", "yazılan metin panoya kopyalandı");

  // 7. Başkası parçayı gönderip aşamasını geçirirse yazılan kaybolmaz: paket sayfasında çakışma satırı.
  await kim("nd2");
  await git("#/paketler/p-altin/yapim");
  const ed = p.locator('[data-parca="Metin"]').first();
  await ed.locator("[data-parca-alan]").fill("تحرير لم يُرسل");
  await p.waitForTimeout(300);
  const p2 = await ctx.newPage();
  await p2.goto(B + "#/ana");
  await p2.waitForTimeout(600);
  await p2.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const p = d.paketler.find((x) => x.id === "p-altin");
    p.parcalar = p.parcalar.map((x) => (x.ad === "Metin" ? { ...x, asama: "dil", metin: "نص أرسله غيري", ustlenen: undefined } : x));
    d.hareketler.unshift({ id: "h-gec", zaman: new Date().toISOString(), kisiId: "nd3", tip: "parcaDuzeltildi", paketId: "p-altin", veri: { parca: "Metin", sahip: "scriptEditor" } });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, K);
  await p.waitForTimeout(800);
  ok((await p.locator("[data-parca-cakisma]").count()) === 1, "aşamayı başkası geçirince yazılan için çakışma satırı");
  await p2.close();

  // 8. Arapça arayüzde telefon: taşma yok.
  await kim("ou3");
  await p.setViewportSize({ width: 390, height: 844 });
  await p.evaluate(() => localStorage.setItem("trt-planlama-dil", "ar"));
  await yaz(`const p = d.paketler.find((x) => x.id === "p-kudus"); p.parcalar = p.parcalar.map((x) => (x.ad === "Stand" ? { ...x, ustlenen: { kisiId: "ou2", asama: "dil", zaman: new Date().toISOString() } } : x));`);
  await git("#/ana");
  const tasma = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok(tasma === 0, `390px taşma yok (ar): ${tasma}`);

  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
