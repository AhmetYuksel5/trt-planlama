// Kişiden kişiye mesaj (kullanıcı: işin yazışması aslında anma, Anmalar'a geçti; Mesajlar birebir olsun,
// Ayşe Ali'ye yazabilsin): Mesajlar sayfasında konuşmalar ve "Yeni mesaj", alıcıya bildirim ve menüde
// okunmamış sayısı, konuşma açılınca okunmuş, yalnız iki taraf görür; muhabir muhabire yazamaz.
// İşin yazışmaları Anmalar'da.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1000); };
  const durum = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const kim = (id) => p.evaluate((id) => localStorage.setItem("trt-planlama-oturum", id), id);

  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/mesajlar");
  ok((await p.locator("[data-dm]").count()) === 1, "Mesajlar sayfası birebir konuşmalar");
  ok((await p.locator('a[href="#/anmalar"]').count()) >= 1, "menüde Anmalar");

  // Yeni mesaj: kişi seçimi, muhabire yaz.
  await p.click("[data-dm-yeni]");
  await p.locator("[data-dm-kisi-sec]").waitFor();
  ok((await p.locator('[data-dm-aday="pl1"]').count()) === 0, "kişi kendini seçemez");
  await git("#/mesajlar/mu1");
  await p.fill("[data-dm-yazi]", "مرحبا، هل يمكنك تغطية المؤتمر غدا؟");
  await p.click("[data-dm-gonder]");
  await p.waitForTimeout(400);
  let d = await durum();
  const m = (d.dogrudanMesajlar ?? []).find((x) => x.kisiId === "pl1" && x.kime === "mu1");
  ok(!!m, "mesaj kaydedildi");
  // Maliyet: hareketleri herkes okuyor, mesaj hareket yazmaz; alıcının zili mesajdan kurulur.
  ok(!d.hareketler.some((h) => h.tip === "dogrudanMesaj"), "mesaj hareket yazmadı");
  ok(!m.goruldu, "henüz görülmedi");
  ok((await p.locator('[data-dm-konu="mu1"]').count()) === 1 && (await p.locator("[data-dm-mesaj]").count()) === 1, "konuşma listede ve sağda");

  // Alıcı: menüde sayı, açınca okunmuş, yanıt.
  await kim("mu1");
  await git("#/mesajlar");
  await p.locator('button[aria-label="Bildirimler"]').first().click();
  ok((await p.locator(`[data-bildirim="dm-${m.id}"]`).count()) === 1, "alıcının zilinde mesaj");
  ok((await p.locator(`[data-bildirim="dm-${m.id}"]`).getAttribute("href")) === "#/mesajlar/pl1", "zil konuşmayı açar");
  await p.keyboard.press("Escape");
  ok(/1/.test(await p.locator('a[href="#/mesajlar"]').first().innerText()), "muhabirin menüsünde okunmamış 1");
  ok((await p.locator('[data-dm-konu="pl1"] [data-dm-okunmamis]').count()) === 1, "listede okunmamış");
  await p.click('[data-dm-konu="pl1"]');
  await p.waitForTimeout(600);
  ok(!/\d/.test(await p.locator('a[href="#/mesajlar"]').first().innerText()), "açınca okunmuş, sayı düştü");
  await p.fill("[data-dm-yazi]", "نعم، سأكون هناك");
  await p.click("[data-dm-gonder]");
  await p.waitForTimeout(400);
  d = await durum();
  ok((d.dogrudanMesajlar ?? []).some((x) => x.kisiId === "mu1" && x.kime === "pl1"), "muhabir yanıtladı");
  ok(!!(d.dogrudanMesajlar ?? []).find((x) => x.id === m.id)?.goruldu, "alıcı açınca görüldü yazıldı");
  // Muhabir muhabire yazamaz; seçimde muhabir yok.
  await git("#/mesajlar/mu2");
  ok((await p.locator("[data-dm-yazi]").count()) === 0, "muhabir muhabire yazamaz");
  await git("#/mesajlar");
  await p.click("[data-dm-yeni]");
  await p.locator("[data-dm-kisi-sec]").waitFor();
  ok((await p.locator('[data-dm-aday="mu2"]').count()) === 0 && (await p.locator('[data-dm-aday="pl1"]').count()) === 1, "muhabirin seçiminde yalnız personel");

  // Üçüncü kişi görmez.
  await kim("pl2");
  await git("#/mesajlar");
  ok((await p.locator("[data-dm-konu]").count()) === 0, "başka kişi konuşmayı görmez");

  // Anmalar: işin yazışmaları ve notlarda anılma.
  await git("#/anmalar");
  ok((await p.locator('[data-mesaj-bolum="sende"]').count()) + (await p.locator("[data-mesaj-konu]").count()) + (await p.locator(".bos").count()) >= 1, "Anmalar sayfası işlerin yazışmalarıyla açıldı");

  // Yazan "Görüldü"yü son mesajının altında görür (yanıttan önceki kendi mesajı).
  await kim("pl1");
  await git("#/mesajlar/mu1");
  ok((await p.locator("[data-dm-goruldu]").count()) === 1, "yazana görüldü");

  // Telefonda tek ekran.
  await p.setViewportSize({ width: 390, height: 844 });
  await git("#/mesajlar/mu1");
  ok(!(await p.locator(".mesaj-liste").isVisible()) && (await p.locator("[data-dm-yazi]").isVisible()), "telefonda konuşma tek ekran");
  const tasma = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(tasma <= 0, "telefonda yatay taşma yok");

  ok(hatalar.length === 0, "sayfa hatası yok" + (hatalar.length ? ": " + hatalar.join(" | ") : ""));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
