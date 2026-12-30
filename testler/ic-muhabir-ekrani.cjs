// İç muhabirin sayfası dış muhabirinki gibi (kullanıcı): haber merkezinde muhabir ünvanlı kişi açılışta muhabir
// ekranını (kutucuklar, Yapılacaklar), muhabirin menüsünü ve Önerilerim/Haberlerim'i görür; 390 pikselde taşma yok.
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
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(1300); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/");
  const id = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const kisi = d.kisiler.find((x) => !x.pasif && !["muhabir", "planlama", "yonetim"].includes(x.birim) && !x.hesapYoneticisi && x.rol !== "yonetici");
    kisi.gorev = "muhabir";
    localStorage.setItem(k, JSON.stringify(d));
    return kisi.id;
  }, K);
  await p.evaluate((x) => localStorage.setItem("trt-planlama-oturum", x), id);
  await git("#/");
  ok((await p.locator("[data-mb-kutu]").count()) >= 4, "açılışta muhabir ekranının kutucukları");
  ok((await p.locator(".masa-muhabir").count()) >= 1, "muhabir ekranının rengi");
  await git("#/yapilacaklar");
  ok((await p.locator("[data-mb-kutu]").count()) >= 4 && !(await p.locator("main").innerText()).includes("Yetkiniz"), "Yapılacaklar açık");
  await git("#/oneriler");
  ok((await p.locator("[data-mb-kutu]").count()) >= 4, "Önerilerim muhabir ekranında");
  await git("#/paketler");
  ok((await p.locator("[data-haberlerim]").count()) === 1 || (await p.locator("main").innerText()).includes("Haberlerim"), "Haberlerim (muhabirin sayfası)");
  // Planlar (kullanıcı: iç muhabir plan çıktılarını yöneticiler gibi görsün): okunur kağıt, düzenleme yok.
  await git("#/");
  ok((await p.locator('.menu a[href="#/planlar"]').count()) === 1 && (await p.locator('[data-mb-kutu="planlar"]').count()) === 1, "menüde ve kutucuklarda Planlar");
  await git("#/planlar");
  ok((await p.locator('[data-sl-kagit="yarin"] article.cikti').count()) === 1, "yarının planı kağıdıyla");
  for (const [s, sec] of [["bugun", "article.cikti"], ["hafta", "article.cikti.hf"]]) {
    await p.locator(`[data-sl-sekme="${s}"]`).click(); await p.waitForTimeout(500);
    ok((await p.locator(`[data-sl-kagit="${s}"] ${sec}`).count()) === 1, `${s} sekmesinin kağıdı`);
  }
  await git("#/planlar");
  ok((await p.locator("[data-sl-kagit] :is(button, input, textarea, .satir-seridi, .belge-ekle, [draggable=true], [contenteditable=true])").count()) === 0, "kağıtta düzenleme yok");
  if (process.env.EKRAN) await p.screenshot({ path: `${process.env.EKRAN}/im.png` });
  // Takiplerim: yalnız kendi takibi (kullanıcı: başka muhabirlerinki de listeleniyordu).
  const baska = await p.evaluate(([k, id]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const o = d.oneriler.find((x) => x.durum === "takip" && x.muhabirId && x.muhabirId !== id);
    d.oneriler.push({ ...o, id: "tk-ic", muhabirId: id, haberBasligi: "متابعة خاصة بي", hedefTarih: undefined, bitisTarih: undefined, zaman: new Date().toISOString() });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return !!o;
  }, [K, id]);
  await git("#/takipler");
  const takipler = p.locator("[data-takip-onerileri] > div");
  ok(baska && (await takipler.count()) === 1 && (await takipler.first().innerText()).includes("متابعة خاصة بي"), "Takiplerim'de yalnız kendi takibi: " + (await takipler.count()));
  // Dış muhabirde yok: menüde, kutucukta, adresle.
  await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "mu1"));
  await git("#/");
  ok((await p.locator('a[href="#/planlar"]').count()) === 0 && (await p.locator("[data-mb-kutu]").count()) === 5, "dış muhabirde Planlar yok");
  await git("#/planlar");
  ok((await p.locator("[data-sl-kagit]").count()) === 0, "dış muhabir adresle de açamıyor");
  await p.evaluate((x) => localStorage.setItem("trt-planlama-oturum", x), id);
  await p.setViewportSize({ width: 390, height: 844 });
  for (const dil of ["tr", "ar"]) {
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    for (const y of ["#/", "#/oneriler", "#/paketler", "#/planlar", "#/planlar/hafta"]) { await git(y); const t = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(t <= 0, `390 px ${dil} ${y}: ${t}`); }
  }
  if (process.env.EKRAN) await p.screenshot({ path: `${process.env.EKRAN}/im390.png` });
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
