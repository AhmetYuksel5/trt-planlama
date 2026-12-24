// Modern tasarım dili (kullanıcı: Weekly önce bu başlıkla, öbür yerler bugünkü gibi): üstte kutucuklar (pencerede),
// solda gün seçimi (Tüm hafta: önce ana dosyalar, sonra günler), dosya kartı sağda ad, ortada dolu satırlar,
// solda satırın işlevleri ve kendi "+"sı; boş satır yok. Modern seçili değilken Weekly değişmez.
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
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1500); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  // Varsayılan tasarımda Weekly bugünkü gibi.
  await git("#/haftalik/hf-gelecek");
  ok((await p.locator("[data-modern-haftalik]").count()) === 0, "varsayılan tasarımda modern gövde yok");
  await p.evaluate(() => localStorage.setItem("trt-planlama-tasarim", "modern"));
  await git("#/haftalik/hf-gelecek");
  ok((await p.locator("[data-modern-haftalik]").count()) === 1, "Modern'de yeni gövde");
  ok((await p.locator("[data-mh-kutu]").count()) >= 5, "üstte kutucuklar");
  await p.locator('[data-mh-kutu="hareket"]').click(); await p.waitForTimeout(300);
  ok((await p.locator("dialog[open]").count()) === 1, "kutucuk pencerede açılıyor");
  await p.keyboard.press("Escape"); await p.waitForTimeout(300);
  // Tüm hafta: önce ana dosyalar, sonra günler
  const sira = await p.evaluate(() => { const ic = document.querySelector(".mh-icerik"); const ilkGun = ic.querySelector(".mh-gun-blok"); const ana = [...ic.children].indexOf(ic.children[0]); return !!ilkGun && ic.children[0] !== ilkGun; });
  ok(sira, "Tüm hafta'da önce ana dosyalar, sonra günler");
  const gunSay = await p.locator(".mh-gun-blok").count();
  ok(gunSay === 7, "Tüm hafta'da 7 gün: " + gunSay);
  // Gün seçimi
  const g = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).haftalik.find((h) => h.id === "hf-gelecek").baslangic, K);
  await p.locator(`[data-mh-gun="${g}"]`).click(); await p.waitForTimeout(300);
  ok((await p.locator(".mh-gun-blok").count()) === 1 && (await p.locator(`.mh-gun-blok[data-hf-gun="${g}"]`).count()) === 1, "gün seçilince yalnız o gün");
  // Dosya kartı: dolu satırlar; boş tür için ince sıra
  const kart = p.locator("[data-mh-dosya]").first();
  ok((await kart.locator(".mh-dosya-adi").count()) === 1, "kartta dosya adı sütunu");
  ok((await kart.locator(".mh-satir").count()) >= 1, "kartta satırlar");
  // Sağdan sola (kullanıcı): en sağda dosya adı, ortada içerik, en solda işlevler.
  const x = await kart.evaluate((el) => { const r = (s) => el.querySelector(s).getBoundingClientRect(); return { ad: r(".mh-dosya-adi").left, ic: r(".mh-satir-icerik").left, is: r(".mh-satir-islem").left }; });
  ok(x.ad > x.ic && x.ic > x.is, "sıra sağdan sola: ad, içerik, işlevler");
  // + ile gelişme ekle
  const once = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).haftalik.find((h) => h.id === "hf-gelecek").kalemler.length, K);
  await kart.locator("[data-mh-arti-gelisme]").first().click(); await p.waitForTimeout(300);
  await kart.locator(".mh-form textarea").first().fill("تطور تجريبي من التصميم الحديث");
  await kart.locator(".mh-form .form-alt button.dugme:not(.dugme-ikincil)").last().click(); await p.waitForTimeout(500);
  const sonra = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).haftalik.find((h) => h.id === "hf-gelecek").kalemler, K);
  ok(sonra.length === once + 1 && sonra.some((x) => x.metin === "تطور تجريبي من التصميم الحديث" && x.tarih === g), "+ ile dosyaya gelişme eklendi");
  ok((await p.locator(".mh-satir", { hasText: "تطور تجريبي من التصميم الحديث" }).count()) === 1, "yeni gelişme kartta");
  // Sürükle-bırak (kullanıcı): kalem başka güne, dosya adından tutunca dosya bütünüyle başka güne.
  await p.locator('[data-mh-gun=""]').click(); await p.waitForTimeout(300);
  // Fareyle adım adım (Playwright'in dragTo'su bu düzende sürüklemeyi başlatmıyor).
  const surukle = async (kaynak, hedef, dx = 40) => {
    await kaynak.scrollIntoViewIfNeeded(); const a = await kaynak.boundingBox();
    await p.mouse.move(a.x + dx, a.y + 10); await p.mouse.down(); await p.mouse.move(a.x + dx + 20, a.y + 30, { steps: 5 });
    await hedef.scrollIntoViewIfNeeded(); const c = await hedef.boundingBox();
    await p.mouse.move(c.x + 200, c.y + 10, { steps: 10 }); await p.mouse.up(); await p.waitForTimeout(500);
  };
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)).haftalik.find((h) => h.id === "hf-gelecek"), K);
  let h = await veri();
  const gun2 = h.baslangic.slice(0, 8) + String(+h.baslangic.slice(8) + 4).padStart(2, "0");
  const kalem = h.kalemler.find((x) => x.tarih === g && x.metin === "تطور تجريبي من التصميم الحديث");
  await surukle(p.locator(`.mh-satir[data-kalem="${kalem.id}"]`), p.locator(`.mh-gun-blok[data-hf-gun="${gun2}"] .mh-gun-bas`), 400);
  h = await veri();
  ok(h.kalemler.find((x) => x.id === kalem.id).tarih === gun2, "kalem sürüklenince başka güne geçti");
  const dk = h.kalemler.find((x) => x.tarih === g && x.baslikId);
  const adi = p.locator(`.mh-gun-blok[data-hf-gun="${g}"] [data-mh-dosya="${dk.baslikId}"] .mh-dosya-adi`);
  await surukle(adi, p.locator(`.mh-gun-blok[data-hf-gun="${gun2}"] .mh-gun-bas`), 20);
  h = await veri();
  ok(h.kalemler.filter((x) => x.baslikId === dk.baslikId && x.tarih === gun2).length >= 1 && !h.kalemler.some((x) => x.baslikId === dk.baslikId && x.tarih === g), "dosya adından tutunca dosya bütünüyle başka güne");
  // Gelen öneriler panel olarak sayfada (sürüklenebilsin diye pencere değil).
  if (await p.locator('[data-mh-kutu="oneri"]').count()) {
    await p.locator('[data-mh-kutu="oneri"]').click(); await p.waitForTimeout(300);
    ok((await p.locator('[data-mh-panel="oneri"]').count()) === 1 && (await p.locator("dialog[open]").count()) === 0, "gelen öneriler sayfada panel");
  }
  // Telefon
  await p.setViewportSize({ width: 390, height: 844 });
  await git("#/haftalik/hf-gelecek");
  const tasma = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(tasma <= 0, "390 px taşma: " + tasma);
  // Telefon düzeni (kullanıcı: Modern'in mobili kullanışsızdı; iki tasarımcının bulguları).
  ok((await p.locator('[data-mh-kutu="takip"]').count()) === 0, "telefonda da takip kutucuğu yok (başlıktaki Takip kalıyor)");
  ok((await p.locator(".mh-dosya.kapali").count()) > 0 && (await p.locator(".mh-satir-islem").count()) === 0, "Tüm hafta'da kartlar kapalı, düğme yok");
  await p.evaluate((k) => { const d = JSON.parse(localStorage.getItem(k)); const h = d.haftalik.find((h) => h.id === "hf-gelecek"); h.durum = "toplantida"; const g2 = new Date(Date.parse(h.baslangic) + 864e5).toISOString().slice(0, 10); const x = h.kalemler.find((y) => y.tarih === g2) || h.kalemler[0]; h.kalemler.push({ ...x, id: "mh-pkg", tarih: g2, karar: "bekliyor", metin: "", bicimler: ["pkg"], paketBasligi: "تقرير للقرار", oneriId: undefined, aktarim: undefined }); localStorage.setItem(k, JSON.stringify(d)); }, "trt-planlama-v25");
  await git("#/haftalik/hf-gelecek");
  await p.locator("[data-mh-gun]").nth(2).click(); await p.waitForTimeout(600);
  ok((await p.locator(".mh-dosya.kapali").count()) === 0 && (await p.locator(".mh-satir-islem").count()) === 0 && (await p.locator(".mh-eksik").count()) === 0, "gün seçili: kartlar açık, satır düğmeleri ve eksik sırası gizli");
  ok((await p.locator(".mh-karar .karar-adli").count()) > 0 && (await p.locator(".mh-karar .karar-adli").first().innerText()).trim() === "Kabul", "toplantıda karar düğmeleri adlı");
  await p.locator("[data-mh-satir-dokun]").first().click(); await p.waitForTimeout(300);
  ok((await p.locator(".mh-satir-islem").count()) === 1 && (await p.locator(".mh-eksik").count()) === 1, "dokunulan satırda düğmeler ve kartın eksik sırası");
  const artiT = p.locator(".mh-satir.etkin .mh-arti").first();
  if (await artiT.count()) {
    await artiT.click(); await p.waitForTimeout(900);
    const r = await p.locator(".mh-form").first().evaluate((e) => [e.getBoundingClientRect().top, innerHeight]);
    ok(r[0] >= 0 && r[0] < r[1] / 2, "açılan form ekranın üst yarısında: " + r.map(Math.round));
    ok((await p.locator(".mh-form [data-kalem-dosya]").count()) === 0, "karttan açılan formda gün ve dosya sorulmuyor");
    await p.evaluate(() => scrollTo(0, 99999)); await p.waitForTimeout(300);
    const ust = await p.locator("[data-mh-gunler]").evaluate((e) => e.getBoundingClientRect().top);
    ok(ust >= 40 && ust <= 70, "gün şeridi kaydırınca üst çubuğun altında sabit: " + Math.round(ust));
  }
  await p.locator('[data-mh-kutu="hareket"]').click(); await p.waitForTimeout(400);
  ok((await p.locator(".mh-pencere details[open]").count()) >= 1, "kutucuğun penceresinde bölüm açık geliyor");
  const tasma2 = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(tasma2 <= 0, "telefon düzeninde taşma yok: " + tasma2);
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
