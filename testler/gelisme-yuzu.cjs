// Öneriden gelen kalem tek kayıtta gelişme ve paket (kullanıcı: belgede yazılan gelişme plan ekranında paketin
// açıklaması görünüyordu): gelişme her görünümde Gelişmeler'de ve yalnız gelişmenin formuyla, paket pakette. Strap'siz
// paket yerinde düzenlemede düşmez. Belgede eklenen gelişme ayrı kalem.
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
  p.on("dialog", (x) => x.accept());
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(1000); };
  const ac = async () => { await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true))); await p.waitForTimeout(250); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/haftalik");
  const { hid, dosya } = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.durum === "hazirlik");
    const dosya = d.basliklar.find((x) => x.aktif).id;
    h.kalemler = [{ id: "gy1", tarih: h.baslangic, baslikId: dosya, yer: "بغداد", metin: "تطور المقترح", paketIstendi: true, tur: "haber", bicimler: ["pkg"], muhabirler: [], karar: "bekliyor" }];
    h.dosyaBilgileri = []; h.canlilar = []; h.nafizeler = [];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { hid: h.id, dosya };
  }, K);
  const kalemler = async () => (await p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K)).haftalik.find((h) => h.id === hid).kalemler;
  const gel = p.locator(`main [data-dosya-karti="${dosya}"] [data-dosya-gelismeler]`).first();
  const pkt = p.locator(`main [data-dosya-karti="${dosya}"] [data-dosya-paketler]`).first();

  await git("#/haftalik/" + hid);
  await ac();
  ok((await gel.innerText()).includes("تطور المقترح") && !(await pkt.innerText()).includes("تطور المقترح") && (await pkt.locator('[data-kalem="gy1"]').count()) === 1, "plan ekranında gelişme Gelişmeler'de, paket pakette");
  await pkt.locator('[data-kalem="gy1"]').getByRole("button", { name: "Düzenle" }).first().click();
  ok((await pkt.locator('[data-kalem-formu="pkg"]').count()) === 1 && (await p.locator("[data-paket-aciklama]").count()) === 0, "paket formunda gelişme açıklama gibi sorulmuyor");
  await pkt.locator("[data-kalem-formu] .form-alt button").first().click();
  await gel.locator('[data-gelisme-yuzu="gy1"]').getByRole("button", { name: "Düzenle" }).click();
  await gel.locator("[data-gelisme-metni]").fill("تطور معدّل من الشاشة");
  await gel.locator("[data-gelisme-yuzu-formu] .form-alt button").last().click();
  await p.waitForTimeout(400);
  let k = (await kalemler())[0];
  ok(k.metin === "تطور معدّل من الشاشة" && k.paketIstendi && k.bicimler.join() === "pkg" && k.karar === "bekliyor", "gelişme düzeltildi, paket ve kararı yerinde");

  // Belgede: satırın üstünde, kalemle ve "Gelişme ekle"yle.
  await git(`#/haftalik/${hid}/belge`);
  const satir = p.locator(".cikti:visible .belge-satir", { hasText: "تطور معدّل" }).first();
  await satir.hover();
  await satir.getByRole("button", { name: "Düzenle" }).first().click();
  await p.waitForTimeout(300);
  ok((await p.locator("[data-gelisme-yuzu-formu]").count()) === 1 && (await p.locator('[data-kalem-formu="pkg"]').count()) === 0, "belgede gelişme satırının kalemi gelişmenin formunu açıyor");
  await p.locator("dialog [data-gelisme-metni]").fill("تطور من المستند");
  await p.locator("dialog [data-gelisme-yuzu-formu] .form-alt button").last().click();
  await p.waitForTimeout(400);
  const yazi = p.locator(".cikti:visible .belge-satir", { hasText: "تطور من المستند" }).locator(".yerinde").last();
  await yazi.click();
  await p.keyboard.press("Control+A");
  await p.keyboard.type("تطور مكتوب في السطر");
  await p.locator(".cikti:visible h3").first().click();
  await p.waitForTimeout(400);
  k = (await kalemler())[0];
  ok(k.metin === "تطور مكتوب في السطر" && k.paketIstendi, "yerinde yazınca gelişme değişti, strap'siz paket düşmedi");
  await p.locator('.cikti:visible [data-dosya-cubuk="gelisme"] button').first().click();
  await p.locator("dialog [data-gelisme-metni]").fill("تطور جديد مستقل");
  await p.locator("dialog .form-alt button").last().click();
  await p.waitForTimeout(400);
  const yeni = (await kalemler()).find((x) => x.metin === "تطور جديد مستقل");
  ok(!!yeni && !yeni.paketIstendi && !yeni.bicimler.length && yeni.baslikId === dosya, "belgede eklenen gelişme ayrı gelişme kalemi");
  await git("#/haftalik/" + hid);
  await ac();
  const g = await gel.innerText(), pk = await pkt.innerText();
  ok(g.includes("تطور جديد مستقل") && g.includes("تطور مكتوب في السطر") && !pk.includes("تطور"), "ikisi de plan ekranında Gelişmeler'de");
  await gel.locator('[data-gelisme-yuzu="gy1"]').getByRole("button", { name: "Çıkar" }).click();
  await p.waitForTimeout(400);
  k = (await kalemler()).find((x) => x.id === "gy1");
  ok(k && !k.metin && k.paketIstendi, "gelişme çıkarılınca paket kalıyor");

  await p.setViewportSize({ width: 390, height: 844 });
  for (const dil of ["tr", "ar"]) {
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await git("#/haftalik/" + hid);
    await ac();
    ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `390 ${dil} taşma yok`);
  }
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
