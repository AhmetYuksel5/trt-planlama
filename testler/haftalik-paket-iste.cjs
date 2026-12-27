// Weekly kalem formu (kullanıcı): yeni kalemde gün sorulmaz, "Olayın adı" ve kaynak yok, muhabir metnin hemen
// altında; tek PKG düğmesi Strap, biçim ve masayı açar, LIVE biçimde yok. Öneriden gelmeyen, Strap'i ya da
// muhabiri olmayan PKG "PKG … TBC" notudur: Weekly'de karar beklemez, kesinleşince Next Day'e PKG PROPOSAL
// (değerlendiriliyor, Strap TBC) olarak düşer. Strap'i ve muhabiri olan PKG karar bekler. Teams'te görev elle.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1300); };
  const oku = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-tasarim", "eski"); });
  await git("#/haftalik");
  const ids = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik[0];
    h.durum = "hazirlik";
    const gun = h.baslangic;
    h.kalemler = [{ id: "dz-1", karar: "kabul", tarih: gun, tur: "haber", yer: "", metin: "خبر قائم", bicimler: [], muhabirler: [] }];
    d.planlar = d.planlar.filter((x) => x.tarih !== gun);
    d.planlar.push({ id: "nd-pi", tarih: gun, durum: "taslak", ekip: [], gorevlendirmeler: [], hazirPaketler: [], basliklar: [], olusturan: "pl1", olusturma: new Date().toISOString() });
    const mu = d.kisiler.find((x) => x.birim === "muhabir" && !x.pasif);
    const ek = d.kisiler.find((x) => x.birim !== "muhabir" && !x.pasif && x.id !== "pl1");
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { hid: h.id, plan: "nd-pi", gun, mu: mu.id, ek: ek.id };
  }, K);
  const formAc = async () => {
    await git("#/haftalik/" + ids.hid);
    await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
    await p.locator(`section.gun-blogu[data-hf-gun="${ids.gun}"] .ekle-yanyana button`, { hasText: "Kalem ekle" }).first().click();
    // Telefonda form açılınca yumuşak kayar; kayarken basılan kutuyu ıskalar.
    await p.waitForTimeout(700);
    return p.locator(".gun-blogu .form-kutu").first();
  };
  const kaydet = async (form) => { await form.locator(".form-alt button.dugme:not(.dugme-ikincil), button.dugme:has-text('Kaydet')").last().click(); await p.waitForTimeout(600); };
  const muhabirSec = (form, id) => form.locator("select").filter({ has: p.locator("option", { hasText: /Muhabir ata|Atanmadı/ }) }).first().selectOption(id);

  let form = await formAc();
  const yazi = await form.innerText();
  ok((await form.locator("[data-kalem-baglam]").count()) === 1 && (await form.locator("[data-gelisme-metni]").count()) === 1, "yeni kalem Next Day'in gelişme formu");
  ok(!yazi.includes("Olayın adı") && !yazi.includes("Kaynak"), "olayın adı ve kaynak alanı yok");
  ok(!(await form.locator("[data-kalem-paket-iste]").isChecked()) && (await form.locator("[data-paket-strap]").count()) === 0, "PKG kapalı gelir, Strap yok");
  ok((await form.locator("[data-paket-tur]").count()) === 0 && !yazi.includes("Long PKG") && !/\bLive\b/i.test(yazi), "PKG'siz satırda masa ve biçim yok");
    // PKG'yi açıp masa seçip kapatınca satır haber kalır.
  await form.locator("textarea").first().fill("تطور بلا تقرير");
  await form.locator("[data-kalem-paket-iste]").click();
  ok((await form.locator("[data-paket-strap]").count()) === 1 && (await form.locator("[data-paket-tur]").count()) === 1, "PKG açılınca Strap ve masa");
  ok(!/\bLive\b/i.test(await form.locator("[data-paket-bicim]").innerText()), "biçimlerde LIVE yok");
  await p.evaluate(() => document.querySelectorAll("[data-form-ayrintilari]").forEach((x) => (x.open = true)));
  await form.locator("[data-paket-tur]").selectOption("ekonomi");
  await form.locator("[data-kalem-paket-iste]").click();
  // Teams: görev elle, kişi listeden (telefonda "Diğer ayrıntılar"da).
  await p.evaluate(() => document.querySelectorAll("[data-form-ayrintilari]").forEach((x) => (x.open = true)));
  await kaydet(form);
  // Teams formda değil, gelişmenin "Bağla" penceresinde.
  const k0id = (await oku()).haftalik.find((x) => x.id === ids.hid).kalemler.find((x) => x.metin === "تطور بلا تقرير").id;
  await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  await p.locator(`[data-gelisme-bag-dugme="${k0id}"] button`).first().click();
  const bf = p.locator(`[data-gelisme-bag-formu="${k0id}"]`);
  await bf.locator("[data-teams-gorev]").fill("مصور");
  await bf.locator("[data-teams-sec]").selectOption(ids.ek);
  ok((await bf.locator("[data-teams-uye]").innerText()).includes("مصور"), "Teams satırında görev");
  await bf.locator("button", { hasText: "Kaydet" }).click(); await p.waitForTimeout(300);
  let d = await oku();
  let k0 = d.haftalik.find((x) => x.id === ids.hid).kalemler.find((x) => x.metin === "تطور بلا تقرير");
  ok(k0 && k0.tur === "haber" && !k0.paketIstendi && !k0.bicimler.length, "PKG'siz satır haber, paketsiz");
  ok(k0 && k0.teams?.[0]?.kisiId === ids.ek && k0.teams[0].gorev === "مصور", "Teams görevle kaydedildi");

  // "PKG … TBC" notu: Strap'siz, muhabirsiz.
  form = await formAc();
  await form.locator("textarea").first().fill("تطور يحتاج تقريرا");
  await form.locator("[data-kalem-paket-iste]").click();
  await kaydet(form);
  // Strap'li ve muhabirli PKG: görevlendirme, karar bekler.
  form = await formAc();
  await form.locator("textarea").first().fill("تطور مع تقرير جاهز");
  await form.locator("[data-kalem-paket-iste]").click();
  await form.locator("[data-paket-strap]").fill("تقرير عن الموضوع");
  await muhabirSec(form, ids.mu);
  await kaydet(form);
  d = await oku();
  const kl = d.haftalik.find((x) => x.id === ids.hid).kalemler;
  const not = kl.find((x) => x.metin === "تطور يحتاج تقريرا");
  const gorev = kl.find((x) => x.metin === "تطور مع تقرير جاهز");
  ok(not && not.paketIstendi && !not.paketBasligi && not.bicimler.includes("pkg"), "PKG notu: paket isteği, Strap'siz");
  ok(gorev && gorev.paketBasligi && gorev.muhabirler[0] === ids.mu, "görevlendirme: Strap ve muhabir");
  const metin = await p.locator("main").innerText();
  ok(metin.includes("TBC"), "Weekly'de Strap yerinde TBC");
  await p.evaluate(([kk, hid]) => { const d = JSON.parse(localStorage.getItem(kk)); d.haftalik.find((x) => x.id === hid).durum = "toplantida"; localStorage.setItem(kk, JSON.stringify(d)); }, [K, ids.hid]);
  await git("#/haftalik/" + ids.hid);
  ok((await p.locator(`[data-bekleyen-oge="${not.id}"]`).count()) === 0, "PKG notu karar beklemiyor");
  ok((await p.locator(`[data-bekleyen-oge="${gorev.id}"]`).count()) === 1, "görevlendirme karar bekliyor");
  await p.evaluate(([kk, hid, kid]) => { const d = JSON.parse(localStorage.getItem(kk)); const x = d.haftalik.find((y) => y.id === hid).kalemler.find((y) => y.id === kid); x.karar = "kabul"; localStorage.setItem(kk, JSON.stringify(d)); }, [K, ids.hid, gorev.id]);
  await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "yo3"));
  await git("#/haftalik/" + ids.hid);
  await p.locator("[data-gozden-ac]").first().click(); await p.waitForTimeout(400);
  await p.locator("[data-gozden-kesinlestir]").click(); await p.waitForTimeout(800);
  d = await oku();
  const notSon = d.haftalik.find((x) => x.id === ids.hid).kalemler.find((x) => x.id === not.id);
  ok(notSon.karar === "nextday", "kesinleşince PKG notu Next Day'de karar: " + notSon.karar);
  const pk = d.paketler.find((x) => x.haftalikKalemId === not.id);
  ok(pk && pk.baslik === "TBC" && pk.planId === ids.plan && pk.durum === "degerlendiriliyor", "Next Day'e TBC başlıklı PKG PROPOSAL: " + (pk && pk.baslik + " " + pk.durum));
  const pg = d.paketler.find((x) => x.haftalikKalemId === gorev.id);
  ok(pg && pg.durum === "onaylandi" && pg.muhabirId === ids.mu, "görevlendirme onaylı paket");
  const g = d.gelismeler.find((x) => x.haftalikKalemId === k0.id);
  ok(g && g.teams?.[0]?.gorev === "مصور", "Teams görevi Next Day gelişmesine geçti");
  await git("#/nextday/" + ids.plan);
  await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  ok((await p.locator("main").innerText()).includes("مصور: "), "Next Day'de Teams 'görev: ad'");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
