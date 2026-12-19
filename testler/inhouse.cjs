// In-house paket (kullanıcı): Planlama görevlendirmiyor, Output organize ediyor; muhabir listesinin sonunda
// "In-house (Output)", hazırlayanın adı isteğe bağlı. Çıktıda şehir yerine INHOUSE, TBC/atanmadı yok, görev yok.
// Next Day PKG formu, özel yayın içeriği (Hazır düğmesi) ve Weekly kalemi.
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
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1200); };
  const ac = () => p.locator("details:not([open]) > summary").evaluateAll((s) => s.forEach((x) => x.click()));
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const yerel = (n) => { const t = new Date(); t.setDate(t.getDate() + n); return t.toLocaleDateString("sv"); };
  const tarihYaz = (loc, deger) => loc.evaluate((el, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); }, deger);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl2"); localStorage.setItem("trt-planlama-nd-gorunum", "klasik"); });

  // 1. Next Day: gelişmenin altına in-house PKG
  await git("#/nextday/yarin"); await ac(); await p.waitForTimeout(300);
  const planId = await p.evaluate(() => location.hash.split("/")[2]);
  await p.getByRole("button", { name: /^Gelişme ekle$/ }).first().click(); await p.waitForTimeout(300);
  const gf = p.locator(".form-kutu", { has: p.locator("[data-gelisme-tarih]") }).first();
  await gf.locator("textarea").first().fill("حفل حصاد التكنولوجيا");
  await gf.getByRole("button", { name: /^Kaydet$/ }).click(); await p.waitForTimeout(500);
  const g = (await veri()).gelismeler.find((x) => x.metin === "حفل حصاد التكنولوجيا");
  await ac();
  await p.locator(`[data-gelisme="${g.id}"]`).getByRole("button", { name: "Bu gelişmeye PKG ekle" }).click(); await p.waitForTimeout(300);
  const f = p.locator(".gelisme-alti .form-kutu").first();
  const secici = f.locator(".muhabir-sutunu select").first();
  ok((await secici.locator("option[data-inhouse-secenek]").count()) === 1, "muhabir listesinde In-house seçeneği");
  await secici.selectOption("__inhouse"); await p.waitForTimeout(200);
  ok((await f.locator("[data-inhouse-adi]").count()) === 1, "In-house seçilince hazırlayan kutusu");
  ok((await f.locator("[data-paket-sehir]").count()) === 0, "In-house'ta şehir kutusu yok");
  ok((await f.locator(".tbc-kutusu, [data-tbc]").count()) === 0 || !(await f.innerText()).includes("TBC"), "In-house'ta TBC kutusu yok");
  await f.locator("[data-paket-strap]").fill("تقرير داخلي عن الحفل");
  await f.locator("[data-inhouse-adi]").fill("سامي");
  await f.getByRole("button", { name: /^Kaydet$/ }).click(); await p.waitForTimeout(600);
  const pk = (await veri()).paketler.find((x) => x.baslik === "تقرير داخلي عن الحفل");
  ok(pk && pk.inhouse === true && !pk.muhabirId && !pk.muhabirTbc && pk.muhabirAdi === "سامي", "paket in-house, muhabirsiz, ad kayıtlı");
  ok(!(await veri()).hareketler.some((h) => h.paketId === pk?.id && h.veri?.kime), "kimseye bildirim/görev hareketi yok");
  for (const yol of [`#/nextday/${planId}/cikti`, `#/nextday/${planId}/belge`]) {
    await git(yol);
    const t = await p.evaluate(() => document.querySelector("article.cikti")?.innerText ?? document.body.innerText);
    ok(/INHOUSE\s*\/\s*تقرير داخلي عن الحفل\s*\/\s*سامي/.test(t), `${yol}: INHOUSE / başlık / ad`);
  }
  // Adsız in-house: satır iki parçalı, "atanmadı" ya da TBC yok
  await git(`#/nextday/${planId}`); await ac(); await p.waitForTimeout(300);
  await p.evaluate(([k, id]) => { const d = JSON.parse(localStorage.getItem(k)); const x = d.paketler.find((y) => y.id === id); delete x.muhabirAdi; localStorage.setItem(k, JSON.stringify(d)); }, [K, pk.id]);
  await git(`#/nextday/${planId}/cikti`);
  const t2 = await p.evaluate(() => document.querySelector("article.cikti")?.innerText ?? "");
  const satir = t2.split("\n").find((l) => l.includes("تقرير داخلي عن الحفل")) ?? "";
  ok(/INHOUSE\s*\/\s*تقرير داخلي عن الحفل\s*$/.test(satir.trim()), "adsız: \"INHOUSE / başlık\" — " + satir.trim());

  // 2. Özel yayın: in-house içerik ve Hazır
  await git("#/ozel");
  await p.evaluate(([k, bas, bit]) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.ozel.push({ id: "oz-ih", ad: "تغطية خاصة للاختبار", tarih: bas, bitis: bit, hazirlik: [], iz: [] });
    localStorage.setItem(k, JSON.stringify(d));
  }, [K, yerel(1), yerel(4)]);
  await git("#/ozel/oz-ih");
  await p.click('[data-ozel-sekme="icerik"]'); await p.waitForTimeout(400);
  await p.click("[data-ozel-icerik-ekle]");
  const of = p.locator("[data-ozel-icerik-formu]"); await of.waitFor();
  await of.locator("select").first().selectOption("__inhouse"); await p.waitForTimeout(200);
  ok((await of.locator("[data-inhouse-adi]").count()) === 1, "özel içerik formunda hazırlayan kutusu");
  await of.locator("[data-ozel-icerik-baslik]").fill("تقرير داخلي للتغطية");
  await tarihYaz(of.locator("input[data-ozel-yayin-gunu]"), yerel(1));
  await of.locator(".form-alt button.dugme:not(.dugme-ikincil)").last().click(); await p.waitForTimeout(600);
  const oz = (await veri()).paketler.find((x) => x.baslik === "تقرير داخلي للتغطية");
  ok(oz && oz.inhouse && oz.ozelId === "oz-ih" && !!oz.gorev && !oz.muhabirId && oz.durum === "onaylandi", "in-house içerik yayına bağlı, onaylı, muhabirsiz");
  ok(!!oz?.planId, "içerik yayın gününün planına girdi");
  await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  const kart = p.locator(`[data-ozel-icerik="${oz.id}"]`);
  ok((await kart.locator("[data-gorev-postasi], [data-posta-sablon]").count()) === 0, "görev postası yok");
  await kart.locator('[data-inhouse-hazir="hazir"]').click(); await p.waitForTimeout(500);
  ok((await veri()).paketler.find((x) => x.id === oz.id).durum === "tamamlandi", "Hazır: tamamlandı");
  await git(`#/nextday/${oz.planId}/belge`);
  const bolum = (baslik) => p.evaluate((b) => [...document.querySelectorAll("section")].filter((s) => s.querySelector(":scope > h2")?.textContent.trim() === b).map((s) => s.innerText).join("\n"), baslik);
  ok((await bolum("التقارير الجاهزة")).includes("تقرير داخلي للتغطية"), "hazır içerik التقارير الجاهزة'da");
  ok(/INHOUSE/.test(await bolum("التقارير الجاهزة")), "hazır satırında INHOUSE");
  await git("#/ozel/oz-ih");
  await p.click('[data-ozel-sekme="icerik"]'); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  await p.locator(`[data-ozel-icerik="${oz.id}"] [data-inhouse-hazir="geri"]`).click(); await p.waitForTimeout(500);
  ok((await veri()).paketler.find((x) => x.id === oz.id).durum === "onaylandi", "Hazır değil: geri onaylıya");

  // 3. Weekly: in-house PKG kalemi çıktıda INHOUSE, karar bekliyor (TBC notu değil)
  const h = await p.evaluate(([k, gun]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const hf = d.haftalik.find((x) => x.durum === "hazirlik") ?? d.haftalik[0];
    hf.kalemler.push({ id: "k-ih", tarih: gun, metin: "", tur: "haber", bicimler: ["pkg"], paketBasligi: "تقرير داخلي أسبوعي", paketIstendi: true, muhabirler: [], inhouse: true, muhabirAdi: "ليلى", karar: "bekliyor" });
    localStorage.setItem(k, JSON.stringify(d));
    return hf.id;
  }, [K, (await veri()).haftalik?.[0]?.baslangic ?? yerel(1)]);
  await git(`#/haftalik/${h}/belge`);
  const wt = await p.evaluate(() => document.querySelector("article.cikti")?.innerText ?? document.body.innerText);
  ok(/INHOUSE\s*\/\s*تقرير داخلي أسبوعي\s*\/\s*ليلى/.test(wt), "Weekly belgesinde INHOUSE / strap / ad");

  // Telefon, Arapça: Next Day formunda in-house, taşma yok
  await p.setViewportSize({ width: 390, height: 844 });
  await p.evaluate(() => localStorage.setItem("trt-planlama-dil", "ar"));
  await git(`#/ozel/oz-ih`);
  await p.click('[data-ozel-sekme="icerik"]'); await p.waitForTimeout(400);
  await p.click("[data-ozel-icerik-ekle]");
  await p.locator("[data-ozel-icerik-formu] select").first().selectOption("__inhouse"); await p.waitForTimeout(300);
  ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "390 px Arapça: taşma yok");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
