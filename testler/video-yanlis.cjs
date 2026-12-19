// Yanlış pakete yazılmış video (kullanıcı: postadan otomatik yazıldı, planlamacı kaldırabilsin, doğru pakete
// taşıyabilsin): paket sayfasında "Bu video bu pakete ait değil"; kaldırılan bağlantı reddedilenlere, video
// paketi ilerletmişse paket video durağına döner; seçilen pakete muhabirin göndermiş gibi yazılır.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); });
  const gir = async (kim, yol) => {
    await p.evaluate((k) => localStorage.setItem("trt-planlama-oturum", k), kim);
    await p.goto("about:blank"); await p.goto(B + yol); await p.waitForTimeout(900);
  };
  const veri = () => p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  await gir("pl1", "#/paketler");
  // mu1'in video bekleyen ikinci paketi (taşıma adayı).
  await p.evaluate(() => {
    const d = JSON.parse(localStorage.getItem("trt-planlama-v25"));
    const z = new Date().toISOString();
    d.paketler.unshift({ id: "p-vy-hedef", kod: "TRTA_VY01", baslik: "تقرير الوجهة الصحيحة", sehir: "gazze", muhabirId: "mu1", tur: "haber", bicim: "pkg", sonTarih: z.slice(0, 10), sahaGerekli: false, durum: "onaylandi", notlar: [], olusturma: z, guncelleme: z });
    const g = d.paketler.find((x) => x.id === "p-gazze");
    g.ekVideolar = [{ url: "https://we.tl/t-kurguek1", rushes: true, kisiId: "mu1", zaman: g.videoZamani || z }];
    if (!g.videoZamani) g.videoZamani = z;
    localStorage.setItem("trt-planlama-v25", JSON.stringify(d)); localStorage.setItem("trt-planlama-v25-iz", String(Date.now()));
  });
  const once = (await veri()).paketler.find((x) => x.id === "p-gazze");
  const url = once.video;

  // 1. Taşı: kontrol aşamasındaki paket video durağına döner, video doğru pakete gider.
  await gir("pl1", "#/paketler/p-gazze");
  await p.locator("[data-paket-islemler] button").first().click(); await p.waitForTimeout(200);
  ok((await p.locator("[data-pk-video-yanlis]").count()) === 1, "planlamacıda İşlemler menüsünde \"Bu video bu pakete ait değil\"");
  await p.locator("[data-pk-video-yanlis]").click(); await p.waitForTimeout(300);
  ok((await p.locator('[data-pk-video-hedef="p-vy-hedef"]').count()) === 1, "muhabirin video bekleyen paketi aday");
  await p.locator('[data-pk-video-hedef="p-vy-hedef"]').check();
  await p.locator("[data-pk-video-yanlis-uygula]").click(); await p.waitForTimeout(600);
  let d = await veri();
  const g = d.paketler.find((x) => x.id === "p-gazze");
  const h = d.paketler.find((x) => x.id === "p-vy-hedef");
  ok(!g.video && !(g.ekVideolar ?? []).length, "video ve aynı postanın ek bağlantısı kaldırıldı");
  ok((g.reddedilenVideolar ?? []).includes(url), "bağlantı reddedilenlere yazıldı");
  ok(g.adim !== "videoKontrol" && g.durum === "uretimde" && !g.muhabirTeslimi, `paket video durağına döndü (${g.adim}), teslim anı silindi`);
  ok(h.video === url && (h.ekVideolar ?? []).some((x) => x.url === "https://we.tl/t-kurguek1"), "video ve ek bağlantı doğru pakete taşındı");
  ok(d.hareketler.some((x) => x.tip === "videoKaldirildi" && x.paketId === "p-gazze" && x.veri?.baslik === h.baslik), "kaynakta \"taşıdı\" hareketi");
  ok(d.hareketler.some((x) => x.tip === "videoGeldi" && x.paketId === "p-vy-hedef" && x.veri?.tasiyan === "pl1"), "hedefte taşıyanın hareketi");
  await p.locator("[data-paket-islemler] button").first().click(); await p.waitForTimeout(200);
  ok((await p.locator("[data-pk-video-yanlis]").count()) === 0, "kaldırınca menü satırı gitti");
  await p.keyboard.press("Escape");

  // 2. Yalnız kaldır.
  await gir("pl1", "#/paketler/p-hidrojen");
  await p.locator("[data-paket-islemler] button").first().click(); await p.waitForTimeout(200);
  await p.locator("[data-pk-video-yanlis]").click(); await p.waitForTimeout(300);
  await p.locator("[data-pk-video-yanlis-uygula]").click(); await p.waitForTimeout(500);
  d = await veri();
  const hd = d.paketler.find((x) => x.id === "p-hidrojen");
  ok(!hd.video && d.hareketler.some((x) => x.tip === "videoKaldirildi" && x.paketId === "p-hidrojen" && !x.veri?.baslik), "yalnız kaldırıldı");

  // 3. Muhabir düğmeyi görmez.
  await gir("mu30", "#/paketler/p-meclis");
  ok((await p.locator("[data-pk-video-yanlis]").count()) === 0, "muhabirde düğme yok");

  // 4. Telefon, Arapça: pencere açıkken taşma yok.
  await p.setViewportSize({ width: 390, height: 844 });
  await p.evaluate(() => localStorage.setItem("trt-planlama-dil", "ar"));
  await gir("pl1", "#/paketler/p-meclis");
  await p.locator("[data-paket-islemler] button").first().click(); await p.waitForTimeout(200);
  await p.locator("[data-pk-video-yanlis]").click(); await p.waitForTimeout(300);
  ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "390 px Arapça taşma yok");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
