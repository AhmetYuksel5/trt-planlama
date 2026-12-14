// Fikra (kullanıcı: gün içinde muhabire kendi ülkesinden haber, fikir; görev değil, kısa ömürlü; Arapçası فكرة):
// gündem akışından "Muhabire at", bölgedeki muhabir seçili gelir; muhabirin ana sayfasında "Bugünün fikirleri";
// öneriye çevir / takibe al / geç; aynısı ikinci kez gitmez; süresi dolan düşer, iki gün sonra silinir.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (x) => x.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(900); };
  const oturum = (x) => p.evaluate((x) => localStorage.setItem("trt-planlama-oturum", x), x);
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const yaz = (f) => p.evaluate(([k, f]) => { const d = JSON.parse(localStorage.getItem(k)); new Function("d", f)(d); localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now())); }, [K, f]);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "yo3"); });

  // Planlamacı gündemi görmüyorsa düğme de yok; tam yönetici gönderir.
  await git("#/gundem/akis");
  // Akış ajans ekranı gibi: haberi seç, okuyucunun araçlarında "Muhabire at".
  const ac = async () => {
    await p.locator('[data-olay-listesi="akis"] [data-olay]').filter({ hasText: "خان يونس" }).first().click();
    await p.waitForTimeout(400);
  };
  await ac();
  ok((await p.locator("[data-okuyucu] [data-okuma-fikra]").count()) === 1, "okuyucuda Muhabire at düğmesi");
  await p.locator("[data-okuyucu] [data-okuma-fikra]").click();
  await p.waitForTimeout(300);
  const secili = await p.locator("[data-fikra-penceresi] [data-fikra-kisi] input:checked").evaluateAll((l) => l.map((e) => e.closest("[data-fikra-kisi]").getAttribute("data-fikra-kisi")));
  ok(secili.length >= 1, "bölgedeki muhabirler seçili geliyor: " + secili.join(","));
  await p.locator("[data-fikra-not]").fill("هل من ردود فعل محلية؟");
  await p.locator("[data-fikra-gonder]").click();
  await p.waitForTimeout(400);
  let d = await veri();
  ok((d.fikralar ?? []).length === secili.length, "her seçilen muhabire bir fikra");
  const mu = secili[0];
  const f1 = d.fikralar.find((f) => f.kisiId === mu);
  ok(f1 && f1.not && f1.adres && Date.parse(f1.bitis) - Date.parse(f1.zaman) > 23 * 3600_000, "notu, bağlantısı, bir günlük ömrü var");
  ok(d.hareketler.some((h) => h.tip === "fikraGeldi" && h.veri?.kime === mu), "muhabire zil hareketi");
  await git("#/gundem/akis");
  ok((await p.locator("[data-fikra-giden] [data-fikra-giden-satir]").count()) === secili.length, "Planlama bugün gönderilenleri görüyor");
  // Aynı haber ikinci kez: muhabir "elinde var", seçilemez.
  await ac();
  await p.locator("[data-okuyucu] [data-okuma-fikra]").click();
  await p.waitForTimeout(300);
  ok((await p.locator(`[data-fikra-kisi="${mu}"] input`).isDisabled()) && (await p.locator(`[data-fikra-kisi="${mu}"] small`).innerText()) === "elinde var", "aynı haber ikinci kez gitmiyor");

  // Muhabirin ekranı
  await oturum(mu);
  await git("#/");
  ok((await p.locator(`[data-fikra-kutusu] [data-fikra="${f1.id}"]`).count()) === 1, "muhabirin ana sayfasında fikra");
  ok((await p.locator(".fikra-kutusu .grup-basligi").innerText()).includes("Bugünün fikirleri"), "kutunun başlığı");
  await p.click(`button[aria-label="Bildirimler"]`);
  await p.waitForTimeout(300);
  ok((await p.locator(`[data-bildirim="h-${f1.id}"]`).innerText().catch(() => "")).includes("fikir gönderdi"), "muhabirin zilinde");
  await git("#/");
  // Öneriye çevir: form fikrayla dolu.
  await p.locator(`[data-fikra="${f1.id}"] [data-fikra-oneri]`).click();
  await p.waitForTimeout(700);
  ok(p.url().includes(`#/oneriler/yeni/${f1.id}`), "öneri formu açıldı");
  const formda = await p.evaluate(() => [...document.querySelectorAll("main input, main textarea")].map((e) => e.value).join(" | "));
  ok(formda.includes("خان يونس") && formda.includes("هل من ردود فعل محلية"), "form fikranın başlığı ve notuyla dolu: " + formda.slice(0, 200));
  // İkinci muhabir öneriye çevirip gönderir: fikra "öneriye çevirdi", öneriye bağlı.
  const mu2 = secili[1];
  const f2 = d.fikralar.find((f) => f.kisiId === mu2);
  if (f2) {
    await oturum(mu2);
    await git(`#/oneriler/yeni/${f2.id}`);
    await p.locator("[data-oneri-strap] textarea, textarea[data-oneri-strap], [data-oneri-strap]").first().fill("غارات جديدة على خان يونس وردود فعل السكان");
    await p.locator("[data-oneri-gonder]").click();
    await p.waitForTimeout(700);
    const d2 = await veri();
    const f2b = d2.fikralar.find((f) => f.id === f2.id);
    ok(f2b?.cevap === "oneri" && d2.oneriler.some((o) => o.id === f2b.oneriId && o.muhabirId === mu2), "öneri gönderilince fikra öneriye bağlandı: " + f2b?.cevap);
    await oturum(mu);
  }
  // Takibe al: takip açılır, fikra kutudan düşer.
  await git("#/");
  await p.locator(`[data-fikra="${f1.id}"] [data-fikra-takip]`).click();
  await p.waitForTimeout(400);
  d = await veri();
  const f1b = d.fikralar.find((f) => f.id === f1.id);
  ok(f1b.cevap === "takip" && d.oneriler.some((o) => o.id === f1b.oneriId && o.durum === "takip" && o.muhabirId === mu), "takibe alındı, muhabirin takibi açıldı");
  ok((await p.locator(`[data-fikra="${f1.id}"]`).count()) === 0, "cevaplanan kutudan düştü");

  // Geç ve süre: iki yeni fikra; biri geçilir, öbürünün süresi dolar.
  await yaz(`const z = new Date().toISOString(); const ileri = new Date(Date.now() + 3600e3).toISOString();
    d.fikralar.push({ id: "fk-gec", kisiId: "${mu}", yazanId: "yo3", zaman: z, bitis: ileri, baslik: "Test haberi A" });
    d.fikralar.push({ id: "fk-dolan", kisiId: "${mu}", yazanId: "yo3", zaman: z, bitis: new Date(Date.now() - 60e3).toISOString(), baslik: "Test haberi B" });
    d.fikralar.push({ id: "fk-eski", kisiId: "${mu}", yazanId: "yo3", zaman: z, bitis: new Date(Date.now() - 4 * 86400e3).toISOString(), baslik: "Test haberi C" });`);
  await git("#/");
  ok((await p.locator('[data-fikra="fk-gec"]').count()) === 1 && (await p.locator('[data-fikra="fk-dolan"]').count()) === 0, "süresi dolan muhabirin ekranında yok");
  await p.locator('[data-fikra="fk-gec"] [data-fikra-gec]').click();
  await p.waitForTimeout(300);
  ok((await p.locator("[data-fikra-kutusu]").count()) === 0, "geçilince kutu boşaldı ve görünmüyor");
  d = await veri();
  ok(!d.fikralar.some((f) => f.id === "fk-eski") && d.fikralar.some((f) => f.id === "fk-dolan"), "süresi iki günden önce dolan silindi, yenisi duruyor");

  // Telefon: 390 pikselde taşma yok (kutu ve pencere).
  await yaz(`d.fikralar.push({ id: "fk-tel", kisiId: "${mu}", yazanId: "yo3", zaman: new Date().toISOString(), bitis: new Date(Date.now() + 3600e3).toISOString(), baslik: "عنوان طويل جدا لخبر عاجل من غزة حول الوضع الإنساني والمستشفيات في الشمال", not: "ملاحظة", adres: "https://kurgu.example/x", kaynak: "Kaynak" });`);
  await p.setViewportSize({ width: 390, height: 844 });
  await git("#/");
  ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "390: muhabir ekranında taşma yok");
  const dug = await p.locator('[data-fikra="fk-tel"] [data-fikra-gec]').boundingBox();
  ok(dug && dug.height >= 44, "düğmeler 44 piksel");
  await p.evaluate(() => localStorage.setItem("trt-planlama-dil", "ar"));
  await git("#/");
  ok((await p.locator(".fikra-kutusu .grup-basligi").innerText()).includes("أفكار اليوم"), "Arapça: أفكار اليوم");
  ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "390 Arapça taşma yok");
  await p.evaluate(() => localStorage.setItem("trt-planlama-dil", "tr"));
  await oturum("yo3");
  await git("#/gundem/akis");
  await p.locator('[data-olay-listesi="akis"] [data-olay]').first().click();
  await p.waitForTimeout(500);
  await p.locator("[data-okuma-fikra]").first().click();
  await p.waitForTimeout(300);
  ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "390: pencerede taşma yok");

  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
