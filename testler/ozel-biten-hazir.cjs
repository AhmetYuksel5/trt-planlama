// Biten özel yayın içeriği Next Day'de hazır raporlarda (التقارير الجاهزة), beklenenlerde değil; Stok'ta
// "Hazır" rozeti; strap ve slug her aşamada Stok'tan ve plandan düzeltilir (kullanıcı).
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
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(1400); };
  const yerel = (n) => { const t = new Date(); t.setDate(t.getDate() + n); return t.toLocaleDateString("sv"); };
  const YARIN = yerel(1);
  const AD = "تغطية الاختبار الخاصة";
  const tarihYaz = (loc, deger) => loc.evaluate((el, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); }, deger);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/ozel");
  const mu = await p.evaluate(([k, ad, bas, bit]) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.ozel.push({ id: "oz-p", ad, tarih: bas, bitis: bit, hazirlik: [], iz: [] });
    localStorage.setItem(k, JSON.stringify(d));
    return d.kisiler.find((x) => x.birim === "muhabir" && !x.pasif && !x.hesapsiz).id;
  }, [K, AD, YARIN, yerel(4)]);
  await git("#/ozel/oz-p");
  await p.click('[data-ozel-sekme="icerik"]'); await p.waitForTimeout(400);
  await p.click("[data-ozel-icerik-ekle]");
  const f = p.locator("[data-ozel-icerik-formu]");
  await f.waitFor();
  await f.locator("select").first().selectOption(mu);
  await f.locator("[data-ozel-icerik-baslik]").fill("تقرير منتهٍ");
  await tarihYaz(f.locator("input[data-ozel-yayin-gunu]"), YARIN);
  await f.locator(".form-alt button.dugme:not(.dugme-ikincil)").last().click(); await p.waitForTimeout(600);
  const pk = await p.evaluate((k) => { const d = JSON.parse(localStorage.getItem(k)); const x = d.paketler.find((y) => y.ozelId === "oz-p"); x.durum = "tamamlandi"; localStorage.setItem(k, JSON.stringify(d)); return { id: x.id, plan: x.planId }; }, K);
  ok(!!pk.plan, "içerik plana bağlı: " + pk.plan);
  // Belge: hazırda, beklenende değil
  await git(`#/nextday/${pk.plan}/belge`);
  const bolum = (baslik) => p.evaluate((b) => [...document.querySelectorAll("section")].filter((s) => s.querySelector(":scope > h2")?.textContent.trim() === b).map((s) => s.innerText).join("\n"), baslik);
  ok((await bolum("التقارير الجاهزة")).includes("تقرير منتهٍ"), "belgede التقارير الجاهزة'da");
  ok(!(await bolum("التقارير المتوقعة")).includes("تقرير منتهٍ"), "belgede التقارير المتوقعة'da değil");
  // Stok: rozet ve düzenleme (slug dahil)
  await git("#/stok/ozel");
  await p.locator("[data-stok-sekme], button").filter({ hasText: /^Biten/ }).first().click().catch(() => {});
  await p.waitForTimeout(400);
  const kart = p.locator(`[data-stok-paket="${pk.id}"]`);
  ok((await kart.innerText()).includes("Hazır") && !(await kart.innerText()).includes("stok"), "Stok'ta rozet Hazır");
  await kart.locator(`[data-ozel-metni="${pk.id}"]`).click(); await p.waitForTimeout(300);
  await p.locator("[data-paket-metni-strap]").fill("تقرير معدّل");
  await p.locator("[data-paket-metni-slug]").fill("hasad-pkg-i");
  await p.locator("[data-paket-metni-kaydet]").click(); await p.waitForTimeout(400);
  const x = await p.evaluate(([k, i]) => JSON.parse(localStorage.getItem(k)).paketler.find((y) => y.id === i), [K, pk.id]);
  ok(x.baslik === "تقرير معدّل" && x.slug === "HASAD-PKG-I", "biten içeriğin strap'i ve slug'ı düzeltildi, slug büyük harf");
  const tasma = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(tasma <= 0, "390 px taşma: " + tasma);
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
