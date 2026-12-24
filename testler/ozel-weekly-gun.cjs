// Weekly özel yayın (kullanıcı): gün bölümünde planın biçiminde — yayının adı dosya başlığı, altında o günün
// günün planı yazıldığı gibi (önüne yer eklenmez), varsa ekip, içerikler (PKG) ve nafizeler; متابعات'ın üstünde; alttaki bölüm de kalır.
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
    // Yayın saati planlananlar kayıt sırasıyla değil, saat sırasıyla; videowall PKG sayılmaz.
    pk.yayinSaati = "15:00";
    const kopya = (id, ek) => d.paketler.unshift({ ...pk, id, kod: id, yayinSaati: undefined, ...ek });
    kopya("p-wg-2", { baslik: "تقرير الصباح", yayinSaati: "08:30" });
    kopya("p-wg-3", { baslik: "شاشة الخريطة", bicim: "videowall" });
    kopya("p-wg-4", { baslik: "تقرير يوم آخر", yayinGunu: g(3) });
    o.sehir = "ميامي";
    o.gunPlanlari = { ...(o.gunPlanlari || {}), [g(2)]: "خطة اليوم الثالث للتغطية" };
    if (o.tarih > g(2)) o.tarih = g(0);
    if (!o.bitis || o.bitis < g(2)) o.bitis = g(4);
    // Günde dosyasız kalem: özel yayın متابعات'ın üstünde olmalı.
    hf.kalemler.push({ id: "hk-mt", tarih: g(2), metin: "متابعة للاختبار", yer: "أنقرة", tur: "haber", bicimler: [], muhabirler: [], karar: "kabul" });
    d.canliYayinlar.push({ id: "cy-wg", planId: "", ozelId: o.id, konu: "نافذة الخاص", aciklama: "", tarih: g(2), saatGmt: "09:00", yer: "واشنطن" });
    localStorage.setItem(k, JSON.stringify(d));
    return { hf: hf.id, gun: g(2), ozel: o.id, ad: o.ad };
  }, K);
  for (const yol of [`#/haftalik/${x.hf}/cikti`, `#/haftalik/${x.hf}/belge`]) {
    await git(yol);
    const gun = p.locator(`.cikti-gun[data-hf-gun="${x.gun}"]`).first();
    const blok = gun.locator(`[data-gun-ozel="${x.ozel}"]`);
    ok((await blok.count()) === 1, `${yol}: o günün bölümünde özel yayın`);
    ok((await blok.locator("h3").innerText()).trim() === x.ad, `${yol}: yayının adı dosya başlığı (h3)`);
    const m = await blok.innerText();
    ok(m.includes("نافذة الخاص") && m.includes("PKG") && m.includes("تقرير الخاص اليوم الثالث"), `${yol}: nafize ve PKG satırı başlığın altında`);
    ok((await blok.locator("[data-gun-ozel-plan]").first().innerText()).trim() === "خطة اليوم الثالث للتغطية", `${yol}: giriş yazıldığı gibi, önünde yer yok`);
    ok(m.includes("0830G") && m.indexOf("تقرير الصباح") < m.indexOf("تقرير الخاص اليوم الثالث") && m.includes("1500G"), `${yol}: paketler yayın saatiyle, saat sırasında`);
    ok(m.indexOf("VIDEOWALLS") > m.indexOf("تقرير الخاص اليوم الثالث") && m.indexOf("شاشة الخريطة") > m.indexOf("VIDEOWALLS"), `${yol}: videowall ayrı`);
    ok(!m.includes("تقرير يوم آخر"), `${yol}: başka günün paketi bu günde değil`);
    const sira2 = m.indexOf("خطة اليوم الثالث") < m.indexOf("PKG") && m.indexOf("PKG") < m.indexOf("نافذة الخاص");
    ok(sira2, `${yol}: sıra başlık, günün planı, içerikler, nafizeler`);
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
  ok((await kart.locator("[data-gun-ozel-plan]").innerText()).includes("خطة اليوم الثالث") && !(await kart.innerText()).includes("ميامي"), "modern: plan yazıldığı gibi");
  const mm = await kart.innerText();
  ok(mm.includes("0830G") && mm.indexOf("تقرير الصباح") < mm.indexOf("تقرير الخاص اليوم الثالث") && mm.includes("VIDEOWALLS"), "modern: paketler saat sırasında, videowall ayrı");
  ok((await kart.locator("[data-gun-ozel-pkg]").count()) >= 1 && (await kart.locator("[data-gun-ozel-nafize-satir]").first().innerText()).includes("المذيع"), "modern: PKG ve nafize satırları");
  const yer = await kart.evaluate((el) => {
    const r = (q) => el.querySelector(q).getBoundingClientRect();
    return { ad: r(".mh-dosya-adi"), ic: r(".mh-satir-icerik"), is: r("[data-mh-ozel-ac]") };
  });
  ok(yer.ad.left > yer.ic.left && yer.ic.left > yer.is.left, "modern: ad sağda, satırlar ortada, düğme solda");
  await kart.locator("[data-mh-ozel-ac]").click(); await p.waitForTimeout(600);
  ok(p.url().includes(`#/ozel/${x.ozel}`), "modern: düğme özel yayını açıyor");
  await p.evaluate(() => localStorage.removeItem("trt-planlama-tasarim"));
  // AP görünümü: günün özel yayını kart, içerikleri plandaki sırayla maddeleri.
  await p.evaluate(() => localStorage.setItem("trt-planlama-hf-gorunum", "ap"));
  await git(`#/haftalik/${x.hf}`);
  const apKart = p.locator("[data-ap-haftalik]").getByText(x.ad, { exact: true });
  ok((await apKart.count()) >= 1, "AP: özel yayın kartı");
  await apKart.first().click(); await p.waitForTimeout(400);
  ok((await p.locator("[data-ap-haftalik]").innerText()).includes("خطة اليوم الثالث للتغطية"), "AP: günün planı");
  // Serbest belge yayından önce kurulduysa: gün bloğu sonradan plana eklenince gününe giriyor, silinen geri gelmiyor.
  await p.evaluate(([k, id]) => { const d = JSON.parse(localStorage.getItem(k)); d.ozel.find((o) => o.id === id).planaBekliyor = true; localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem("trt-planlama-hf-gorunum", "serbest"); }, [K, x.ozel]);
  await git(`#/haftalik/${x.hf}`); await p.waitForTimeout(4000);
  const sb = p.locator(`[data-serbest-plan] [contenteditable="true"] [data-gun-ozel="${x.ozel}"][data-gun-ozel-tarih="${x.gun}"]`);
  ok((await p.locator("[data-serbest-plan]").count()) === 1 && (await sb.count()) === 0, "serbest: plana eklenmeyen yayın yok");
  await p.evaluate(([k, id]) => { const d = JSON.parse(localStorage.getItem(k)); d.ozel.find((o) => o.id === id).planaBekliyor = undefined; localStorage.setItem(k, JSON.stringify(d)); }, [K, x.ozel]);
  // Ani yenilenen sekmenin liderliği düşene kadar ekleme beklenir (eşitleyicinin süresi), o yüzden uzun bekleme.
  await git(`#/haftalik/${x.hf}`); await sb.waitFor({ timeout: 40000 }).catch(() => {});
  ok((await sb.count()) === 1 && (await sb.innerText()).includes("تقرير الصباح"), "serbest: sonradan plana eklenen yayın gününde");
  await git(`#/haftalik/${x.hf}`); await p.waitForTimeout(6000);
  ok((await sb.count()) === 1, "serbest: blok bir kez");
  await p.evaluate(() => localStorage.removeItem("trt-planlama-hf-gorunum"));
  await p.setViewportSize({ width: 390, height: 844 });
  await git(`#/haftalik/${x.hf}`);
  const tasma = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(tasma <= 0, "390 px taşma: " + tasma);
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
