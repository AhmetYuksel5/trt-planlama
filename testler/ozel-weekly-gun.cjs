// Weekly özel yayın (kullanıcı): gün bölümünde planın biçiminde — yayının adı dosya başlığı, altında o günün
// "ŞEHİR / günün planı", varsa ekip, içerikler (PKG) ve nafizeler; متابعات'ın üstünde; alttaki bölüm de kalır.
// Plan ekranında günler sırayla iki tonda.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1300, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1300); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/");
  const x = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const hf = d.haftalik[0];
    const g = (n) => new Date(new Date(hf.baslangic + "T12:00:00").getTime() + n * 864e5).toISOString().slice(0, 10);
    const o = d.ozel[0];
    o.planaBekliyor = undefined;
    const pk = d.paketler.find((y) => y.ozelId === o.id && y.gorev) || d.paketler[0];
    Object.assign(pk, { ozelId: o.id, gorev: pk.gorev || { veren: "pl1", zaman: g(0) }, durum: "onaylandi", yayinGunu: g(2), baslik: "تقرير الخاص اليوم الثالث" });
    o.gunPlanlari = { ...(o.gunPlanlari || {}), [g(2)]: "خطة اليوم الثالث للتغطية" };
    if (o.tarih > g(2)) o.tarih = g(0);
    if (!o.bitis || o.bitis < g(2)) o.bitis = g(4);
    // Günde dosyasız kalem: özel yayın متابعات'ın üstünde olmalı.
    hf.kalemler.push({ id: "hk-mt", tarih: g(2), metin: "متابعة للاختبار", yer: "أنقرة", tur: "haber", bicimler: [], muhabirler: [], karar: "kabul" });
    d.canliYayinlar.push({ id: "cy-wg", planId: "", ozelId: o.id, konu: "نافذة الخاص", aciklama: "", tarih: g(2), saatGmt: "09:00", yer: "واشنطن" });
    localStorage.setItem(k, JSON.stringify(d));
    return { hf: hf.id, gun: g(2), ozel: o.id, ad: o.ad };
  }, K);
  // Şehir künyeden girilir (kullanıcı); Weekly'de "ŞEHİR / plan" onu kullanır, nafizenin yerini değil.
  await git(`#/ozel/${x.ozel}`);
  await p.locator('button[aria-label="Diğer işlemler"]').first().click();
  await p.locator("[data-ozel-kunye-duzenle]").click();
  await p.locator("[data-ozel-sehir]").fill("ميامي");
  await p.locator("[data-ozel-kunye] .form-alt button.dugme:not(.dugme-ikincil)").last().click(); await p.waitForTimeout(500);
  ok((await p.evaluate(([k, id]) => JSON.parse(localStorage.getItem(k)).ozel.find((o) => o.id === id).sehir, [K, x.ozel])) === "ميامي", "şehir kaydedildi");
  for (const yol of [`#/haftalik/${x.hf}/cikti`, `#/haftalik/${x.hf}/belge`]) {
    await git(yol);
    const gun = p.locator(`.cikti-gun[data-hf-gun="${x.gun}"]`).first();
    const blok = gun.locator(`[data-gun-ozel="${x.ozel}"]`);
    ok((await blok.count()) === 1, `${yol}: o günün bölümünde özel yayın`);
    ok((await blok.locator("h3").innerText()).trim() === x.ad, `${yol}: yayının adı dosya başlığı (h3)`);
    const m = await blok.innerText();
    ok(m.includes("نافذة الخاص") && m.includes("PKG") && m.includes("تقرير الخاص اليوم الثالث"), `${yol}: nafize ve PKG satırı başlığın altında`);
    const sira2 = m.indexOf("ميامي / خطة اليوم الثالث للتغطية") >= 0 && m.indexOf("خطة اليوم الثالث") < m.indexOf("PKG") && m.indexOf("PKG") < m.indexOf("نافذة الخاص");
    ok(sira2, `${yol}: sıra başlık, "ŞEHİR / günün planı", içerikler, nafizeler`);
    const sira = await gun.evaluate((el) => { const a = el.querySelector("[data-gun-ozel]"); const b = [...el.querySelectorAll("h3")].find((h) => h.textContent.includes("متابعات")); return !b || !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING); });
    ok(sira, `${yol}: متابعات'ın üstünde`);
    ok((await p.locator(`[data-hafta-ozel-yayin="${x.ozel}"]`).count()) >= 1, `${yol}: alttaki özel yayın bölümü duruyor`);
  }
  await git(`#/haftalik/${x.hf}`);
  await p.evaluate(() => document.querySelectorAll("main details").forEach((d) => (d.open = true)));
  ok((await p.locator(`section.gun-blogu[data-hf-gun="${x.gun}"] [data-gun-ozel="${x.ozel}"]`).count()) === 1, "plan ekranında gün bloğunda özel yayın");
  const tonlar = await p.evaluate(() => [...document.querySelectorAll("section.gun-blogu")].slice(0, 3).map((s) => getComputedStyle(s).backgroundColor));
  ok(tonlar[0] !== tonlar[1] && tonlar[0] === tonlar[2], "günler sırayla iki tonda: " + tonlar.join(" | "));
  // Modern görünüm (kullanıcı): özel yayın da dosya kartı gibi — sağda ad, ortada satırlar, solda düğme.
  await p.evaluate(() => localStorage.setItem("trt-planlama-tasarim", "modern"));
  await git(`#/haftalik/${x.hf}`);
  const kart = p.locator(`[data-hf-gun="${x.gun}"] [data-mh-ozel="${x.ozel}"]`);
  ok((await kart.count()) === 1, "modern: özel yayın kartı");
  ok((await kart.locator("[data-gun-ozel-plan]").innerText()).includes("ميامي / خطة اليوم الثالث"), "modern: ŞEHİR / plan satırı");
  ok((await kart.locator("[data-gun-ozel-pkg]").count()) >= 1 && (await kart.locator("[data-gun-ozel-nafize-satir]").innerText()).includes("المذيع"), "modern: PKG ve nafize satırları");
  const yer = await kart.evaluate((el) => {
    const r = (q) => el.querySelector(q).getBoundingClientRect();
    return { ad: r(".mh-dosya-adi"), ic: r(".mh-satir-icerik"), is: r("[data-mh-ozel-ac]") };
  });
  ok(yer.ad.left > yer.ic.left && yer.ic.left > yer.is.left, "modern: ad sağda, satırlar ortada, düğme solda");
  await kart.locator("[data-mh-ozel-ac]").click(); await p.waitForTimeout(600);
  ok(p.url().includes(`#/ozel/${x.ozel}`), "modern: düğme özel yayını açıyor");
  await p.evaluate(() => localStorage.removeItem("trt-planlama-tasarim"));
  await p.setViewportSize({ width: 390, height: 844 });
  await git(`#/haftalik/${x.hf}`);
  const tasma = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(tasma <= 0, "390 px taşma: " + tasma);
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
