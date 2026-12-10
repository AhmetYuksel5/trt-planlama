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
  // Telefon
  await p.setViewportSize({ width: 390, height: 844 });
  await git("#/haftalik/hf-gelecek");
  const tasma = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(tasma <= 0, "390 px taşma: " + tasma);
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
