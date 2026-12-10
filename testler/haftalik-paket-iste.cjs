// Weekly kalem formu: "Yalnız gelişme" varsayılan (PKG işaretli gelmez, yalnız Live seçilir); "Paket iste"
// Strap'siz de paket önerisidir: Strap yerinde TBC, karar bekler, kabul edilince Next Day'e TBC başlıklı,
// muhabirli PKG olarak geçer (kullanıcı).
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
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { hid: h.id, plan: "nd-pi", gun, mu: mu.id };
  }, K);
  await git("#/haftalik/" + ids.hid);
  await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  await p.locator(`section.gun-blogu[data-hf-gun="${ids.gun}"] .ekle-yanyana button`, { hasText: "Kalem ekle" }).first().click();
  const form = p.locator(".gun-blogu .form-kutu").first();
  ok(await form.locator("[data-kalem-yalniz-gelisme]").isChecked(), "varsayılan Yalnız gelişme");
  ok((await form.locator("[data-kalem-strap]").count()) === 0, "Yalnız gelişmede Strap yok");
  ok(!(await form.innerText()).includes("Long PKG"), "Yalnız gelişmede yalnız Live biçimi");
  await form.locator("textarea").first().fill("تطور يحتاج تقريرا");
  await form.locator("[data-kalem-paket-iste]").check();
  ok((await form.locator("[data-kalem-strap]").count()) === 1, "Paket iste: Strap alanı açıldı");
  await form.locator("select").filter({ has: p.locator("option", { hasText: "Muhabir ekle" }) }).first().selectOption(ids.mu).catch(() => {});
  await form.locator(".form-alt button.dugme:not(.dugme-ikincil), button.dugme:has-text('Kaydet')").last().click(); await p.waitForTimeout(600);
  let d = await oku();
  let k = d.haftalik.find((x) => x.id === ids.hid).kalemler.find((x) => x.metin === "تطور يحتاج تقريرا");
  ok(k && k.paketIstendi && !k.paketBasligi && k.bicimler.includes("pkg"), "kalem paket isteği, Strap'siz");
  const metin = await p.locator("main").innerText();
  ok(metin.includes("PKG PROPOSAL") && metin.includes("TBC"), "Weekly'de PKG PROPOSAL, Strap yerinde TBC");
  // Karar bekler; kabul + kesinleşme → Next Day'de TBC başlıklı paket
  await p.evaluate(([kk, hid, kid]) => { const d = JSON.parse(localStorage.getItem(kk)); const h = d.haftalik.find((x) => x.id === hid); h.durum = "toplantida"; localStorage.setItem(kk, JSON.stringify(d)); }, [K, ids.hid, k.id]);
  await git("#/haftalik/" + ids.hid);
  ok((await p.locator(`[data-bekleyen-oge="${k.id}"]`).count()) === 1, "karar bekleyenlerde");
  await p.evaluate(([kk, hid, kid]) => { const d = JSON.parse(localStorage.getItem(kk)); const x = d.haftalik.find((y) => y.id === hid).kalemler.find((y) => y.id === kid); x.karar = "kabul"; localStorage.setItem(kk, JSON.stringify(d)); }, [K, ids.hid, k.id]);
  await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "yo3"));
  await git("#/haftalik/" + ids.hid);
  await p.locator("[data-gozden-ac]").first().click(); await p.waitForTimeout(400);
  await p.locator("[data-gozden-kesinlestir]").click(); await p.waitForTimeout(800);
  d = await oku();
  const pk = d.paketler.find((x) => x.haftalikKalemId === k.id);
  ok(pk && pk.baslik === "TBC" && pk.planId === ids.plan, "Next Day'e TBC başlıklı PKG: " + (pk && pk.baslik));
  ok(pk && (pk.muhabirId === ids.mu || pk.muhabirTbc), "muhabir kalemden (yoksa TBC)");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
