// Yöneticinin talimatı (kullanıcı: bildirimden açılsın, tek tuşla kaybolmasın, seçilen kişilere daha özel gitsin):
// verilir (sorumlu kişi, bilgi alan birim, acil), bildirim talimata iner, sorumlu açınca okundu, ana sayfada
// Yöneticiden şeridi, teslim notsuz olmaz, yönetici geri gönderir ve kabul eder; bilgi alan kapatamaz;
// kişiye özel not; hatırlatma; salonda durum; 390 pikselde taşma yok.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (x) => x.accept());
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const gir = async (kisi, yol, dil = "tr") => {
    await p.evaluate(([k, d]) => { localStorage.setItem("trt-planlama-oturum", k); localStorage.setItem("trt-planlama-dil", d); }, [kisi, dil]);
    await p.goto("about:blank"); await p.goto(B + yol); await p.waitForTimeout(1000);
  };
  await p.goto(B);
  await p.evaluate(() => localStorage.clear());
  await gir("yo1", "#/");

  // 1. Yönetici talimat verir: Planlama bilgi, pl2 sorumlu, acil.
  await p.locator("[data-talimat-ac]").first().click();
  await p.locator('[data-talimat-tur="gorev"]').click();
  await p.locator("[data-gorev-ver-baslik]").fill("Test talimatı: arşiv taraması");
  await p.locator("[data-gorev-ver-aciklama]").fill("Geçen yılın seçim arşivi taransın.");
  const ekip = p.locator('[data-gorev-ver-ekip="planlama"]');
  ok((await ekip.count()) === 1, "Planlama ekibi seçilebilir");
  await ekip.click();
  await p.locator("select[data-gorev-ver-kisi]").selectOption("pl2");
  await p.locator("[data-gorev-ver-acil]").check();
  await p.locator("[data-gorev-ver] .form-alt .dugme:not(.dugme-ikincil)").last().click();
  await p.waitForTimeout(500);
  let d = await veri();
  const x = d.isler.find((i) => i.baslik === "Test talimatı: arşiv taraması");
  ok(x && x.talimat && x.acil && x.sorumlular.join() === "pl2", "talimat kaydı: sorumlu pl2, acil");
  const bild = d.hareketler.filter((h) => h.tip === "isAtandi" && h.veri.isId === x.id);
  ok(bild.some((h) => h.veri.kime === "pl2" && h.veri.talimat === "sorumlu"), "sorumluya talimat bildirimi");
  ok(bild.some((h) => h.veri.kime !== "pl2" && h.veri.talimat === "bilgi"), "birime bilgi bildirimi");

  // 2. Sorumlu: zil talimata iner, şerit, okundu, liste işaretle kapanmaz.
  await gir("pl2", "#/");
  ok((await p.locator(`[data-yoneticiden-talimat="${x.id}"].acil`).count()) === 1, "ana sayfada Yöneticiden şeridi (acil)");
  await p.locator(".acilir-kap button[aria-label]").filter({ has: p.locator("svg.lucide-bell") }).first().click().catch(() => {});
  await p.waitForTimeout(300);
  const zil = p.locator(`[data-bildirim] >> nth=0`);
  const href = await p.locator(`a[data-bildirim][href="#/talimat/${x.id}"]`).count();
  ok(href >= 1, "bildirim talimatın sayfasına bağlı");
  await gir("pl2", `#/talimat/${x.id}`);
  ok((await p.locator(`[data-talimat="${x.id}"]`).count()) === 1, "talimat sayfası açıldı");
  d = await veri();
  ok(!!d.isler.find((i) => i.id === x.id).okuyanlar?.pl2, "açınca okundu");
  ok(await p.locator("[data-talimat-teslim]").isDisabled(), "notsuz teslim olmaz");
  await p.locator("[data-talimat-teslim-alani]").fill("Arşiv tarandı, 12 dosya ayrıldı.");
  await p.locator("[data-talimat-teslim]").click();
  await p.waitForTimeout(300);
  d = await veri();
  let y = d.isler.find((i) => i.id === x.id);
  ok(y.teslim && y.durum !== "bitti", "teslim edildi, kapanmadı");
  ok(d.hareketler.some((h) => h.tip === "talimatTeslim" && h.veri.kime === "yo1"), "teslim verene bildirildi");
  ok((await p.locator('[data-talimat-durum-adi]').innerText()).length > 0 && (await p.locator('[data-talimat-durum="onayBekliyor"]').count()) === 1, "durum: onay bekliyor");

  // 3. Yönetici: salonda onay bekliyor; geri gönderir.
  await gir("yo1", "#/");
  ok((await p.locator(`[data-sl-talimat="${x.id}"] [data-sl-talimat-durum="onayBekliyor"]`).count()) === 1, "salonda onay bekliyor");
  await gir("yo1", `#/talimat/${x.id}`);
  await p.locator("[data-talimat-geri-ac]").click();
  await p.locator("[data-talimat-geri-notu]").fill("Dosyaların listesi de eklensin.");
  await p.locator("[data-talimat-geri-gonder]").click();
  await p.waitForTimeout(300);
  d = await veri();
  y = d.isler.find((i) => i.id === x.id);
  ok(!y.teslim && y.geriGonderme && y.durum !== "bitti", "geri gönderildi");
  // Özel not ve ileti.
  await p.locator('[data-talimat-ozel="pl2"] textarea').fill("Listeyi bana da iletin.");
  await p.locator("[data-talimat-mesaj]").click();
  await p.locator("[data-talimat-mesaj]").fill("Liste hazır olunca haber verin.");
  await p.locator("[data-talimat-mesaj-gonder]").click();
  await p.waitForTimeout(300);
  d = await veri();
  y = d.isler.find((i) => i.id === x.id);
  ok(y.ozelNotlar?.pl2 === "Listeyi bana da iletin.", "kişiye özel not");
  ok(y.mesajlar?.length === 1, "ileti ipliğe yazıldı");

  // 4. Bilgi alan (Planlama'dan başka biri): görür, teslim edemez, özel notu görmez.
  const bilgi = d.kisiler.find((k) => k.birim === "planlama" && k.id !== "pl2" && !k.pasif).id;
  await gir(bilgi, `#/talimat/${x.id}`);
  ok((await p.locator(`[data-talimat="${x.id}"]`).count()) === 1, "bilgi alan talimatı görür");
  ok((await p.locator("[data-talimat-teslim]").count()) === 0 && (await p.locator("[data-talimat-ozel-not]").count()) === 0, "bilgi alan teslim edemez, özel notu görmez");
  ok((await p.locator(`[data-yoneticiden-talimat="${x.id}"]`).count()) === 0, "bilgi alanın sayfasında şerit yok");

  // 5. Sorumlu yeniden teslim, yönetici kabul eder: kapanır, şerit kalkar.
  await gir("pl2", `#/talimat/${x.id}`);
  ok((await p.locator("[data-talimat-geri]").count()) === 1 && (await p.locator("[data-talimat-ozel-not]").innerText()).includes("Listeyi"), "sorumlu geri notunu ve özel notu görür");
  await p.locator("[data-talimat-teslim-alani]").fill("Liste eklendi.");
  await p.locator("[data-talimat-teslim]").click();
  await p.waitForTimeout(300);
  await gir("yo1", `#/talimat/${x.id}`);
  await p.locator("[data-talimat-kabul]").click();
  await p.waitForTimeout(300);
  d = await veri();
  ok(d.isler.find((i) => i.id === x.id).durum === "bitti", "kabul: kapandı");
  await gir("pl2", "#/");
  ok((await p.locator(`[data-yoneticiden-talimat="${x.id}"]`).count()) === 0, "kapanınca şerit kalktı");

  // 6. Hatırlatma: dünden kalan, okunmamış talimat.
  await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const t = d.isler.find((i) => i.id === "is-tl1");
    delete t.okuyanlar;
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, K);
  await gir("pl1", "#/");
  await p.waitForTimeout(1500);
  d = await veri();
  ok(d.hareketler.some((h) => h.tip === "talimatHatirlatma" && h.veri.isId === "is-tl1" && h.veri.kime === "pl1"), "açılmamış talimat için hatırlatma");

  // 7. Haber talimatı da aynı akışla: öneri Planlama'ya, öneriye bağlı talimat kaydı, sorumlu, şerit, haberin yeri.
  await gir("yo1", "#/");
  await p.locator("[data-talimat-ac]").first().click();
  await p.locator('[data-talimat-tur="haber"]').click();
  await p.locator("[data-talimat-formu] input").first().fill("عاجل: اجتماع طارئ لمجلس الأمن");
  await p.locator("select[data-talimat-kisi]").selectOption("pl2");
  await p.locator("[data-talimat-acil]").check();
  await p.locator("[data-talimat-formu] .form-alt .dugme:not(.dugme-ikincil)").last().click();
  await p.waitForTimeout(500);
  d = await veri();
  const o = d.oneriler.find((x) => x.haberBasligi === "عاجل: اجتماع طارئ لمجلس الأمن");
  const hx = d.isler.find((x) => x.haberOneriId === o?.id);
  ok(o && o.talimatVeren === "yo1", "haber talimatı öneri olarak Planlama'da");
  ok(hx && hx.talimat && hx.acil && hx.sorumlular.join() === "pl2", "haber talimatının kaydı: sorumlu pl2, acil");
  ok(d.hareketler.some((h) => h.tip === "talimatVerildi" && h.veri.isId === hx.id) && d.hareketler.some((h) => h.tip === "isAtandi" && h.veri.isId === hx.id && h.veri.kime === "pl2"), "Planlama'ya ve sorumluya bildirim, talimata bağlı");
  await gir("pl2", "#/");
  ok((await p.locator(`[data-yoneticiden-talimat="${hx.id}"]`).count()) === 1, "haber talimatı şeritte");
  await p.locator(".acilir-kap button[aria-label]").filter({ has: p.locator("svg.lucide-bell") }).first().click().catch(() => {});
  await p.waitForTimeout(300);
  ok((await p.locator(`a[data-bildirim][href="#/talimat/${hx.id}"]`).count()) >= 1, "bildirim talimatın sayfasına bağlı");
  await gir("pl2", `#/talimat/${hx.id}`);
  ok((await p.locator('[data-talimat-haber="0"]').count()) === 1, "sayfada haberin yeri: Planlama'da");
  ok((await p.locator("[data-talimat-haber-bag]").getAttribute("href")) === `#/oneriler/${o.id}`, "habere bağlantı");
  ok((await p.locator("[data-talimat-teslim-alani]").count()) === 1, "sorumlu teslim edebilir");
  d = await veri();
  ok(!!d.isler.find((x) => x.id === hx.id).okuyanlar?.pl2, "açınca okundu");
  await gir("yo1", "#/");
  ok((await p.locator(`[data-sl-talimat="${hx.id}"]`).count()) === 1, "salonda haber talimatı durumuyla");

  // 8. 390 piksel, Türkçe ve Arapça.
  await p.setViewportSize({ width: 390, height: 844 });
  for (const dil of ["tr", "ar"]) {
    for (const yol of ["#/", "#/talimat/is-tl1"]) {
      await gir("pl1", yol, dil);
      const tasma = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      ok(tasma <= 0, `390 pikselde taşma yok (${dil} ${yol}): ${tasma}`);
    }
  }
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
