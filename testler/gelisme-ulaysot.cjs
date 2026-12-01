// Gelişmeye ULAY+SOT (kullanıcı: başlıklı paket değil, gelişmenin kendisi; sonunda kalın, muhabirin işlerine eklensin):
// formda kutu, plan ekranında / belgede / çıktıda metnin sonunda kalın "ULAY+SOT", ertesi güne taşınmaz,
// muhasebede gelişmenin muhabirine "Ulay + SOT" işi (planın günü gelince).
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
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1200); };
  const ac = () => p.locator("details:not([open]) > summary").evaluateAll((s) => s.forEach((x) => x.click()));
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl2"); localStorage.setItem("trt-planlama-nd-gorunum", "klasik"); });
  await git("#/nextday/yarin"); await ac(); await p.waitForTimeout(300);
  const planId = await p.evaluate(() => location.hash.split("/")[2]);

  // Formda ULAY+SOT kutusu
  await p.getByRole("button", { name: /^Gelişme ekle$/ }).first().click();
  await p.waitForTimeout(300);
  const f = p.locator(".form-kutu", { has: p.locator("[data-gelisme-tarih]") }).first();
  await f.locator("summary").evaluateAll((s) => s.forEach((x) => x.closest("details:not([open])") && x.click()));
  ok((await f.locator("[data-gelisme-ulaysot]").isChecked()) === false, "ULAY+SOT kutusu boş başlıyor");
  await f.locator("textarea").first().fill("وصول الوفد إلى المطار");
  await f.locator("[data-gelisme-ulaysot]").check();
  await f.getByRole("button", { name: /^Kaydet$/ }).click();
  await p.waitForTimeout(500);
  const g = (await veri()).gelismeler.find((x) => x.metin === "وصول الوفد إلى المطار");
  ok(g && g.ulaySot === true, "gelişmede ulaySot kayıtlı " + JSON.stringify([g?.ulaySot, g?.planId, planId]));
  await ac();
  const ek = p.locator(`[data-gelisme="${g.id}"] [data-gelisme-ulaysot-eki]`);
  ok((await ek.innerText()).trim() === "ULAY+SOT", "plan ekranında ULAY+SOT eki");
  ok(Number(await ek.evaluate((e) => getComputedStyle(e).fontWeight)) >= 600, "ek kalın");
  ok((await p.locator("[data-gelisme-ulaysot-eki]").count()) === 1, "işaretsiz gelişmelerde ek yok");

  for (const yol of [`#/nextday/${planId}/cikti`, `#/nextday/${planId}/belge`]) {
    await git(yol);
    const t = await p.evaluate(() => document.querySelector("article.cikti").innerText);
    ok(/وصول الوفد إلى المطار\s*ULAY\+SOT/.test(t), `${yol}: metnin sonunda ULAY+SOT`);
  }

  // Muhasebe: bugünün planındaki ULAY+SOT gelişmesi muhabire iş; yarınki henüz sayılmaz.
  const sonuc = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const bugun = new Date().toLocaleDateString("en-CA");
    const pb = d.planlar.find((x) => x.tarih <= bugun);
    d.gelismeler.push({ id: "g-ulay-bugun", planId: pb.id, metin: "مؤتمر صحفي للوزير", kaynakTuru: "ajans", kaynakAdi: "", tarih: new Date().toISOString(), ulaySot: true, muhabirler: [{ kisiId: "mu1" }] });
    const gy = d.gelismeler.find((x) => x.metin === "وصول الوفد إلى المطار");
    gy.muhabirler = [{ kisiId: "mu1" }];
    localStorage.setItem(k, JSON.stringify(d));
    return pb.id;
  }, K);
  await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "mh1"));
  await git("#/muhasebe/muhabir/mu1");
  const isler = await p.locator("[data-mh-isler]").innerText().catch(() => "");
  ok(isler.includes("مؤتمر صحفي للوزير") && isler.includes("Ulay + SOT"), "muhasebede bugünün ULAY+SOT'u muhabirin işi (" + sonuc + ")");
  ok(!isler.includes("وصول الوفد إلى المطار"), "yarının ULAY+SOT'u henüz sayılmadı");

  // Muhabirin Haberlerim'inde: bugünkü ULAY+SOT var, yarınki yok
  await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "mu1"));
  await git("#/paketler");
  const hab = await p.locator("[data-haberlerim]").innerText().catch(() => "");
  ok((await p.locator('[data-haber-ulaysot="g-ulay-bugun"]').count()) === 1 && hab.includes("Ulay + SOT"), "Haberlerim'de bugünün ULAY+SOT'u");
  ok(!hab.includes("وصول الوفد إلى المطار"), "Haberlerim'de yarınki yok");

  // Ertesi güne taşınan plan ULAY+SOT'u taşımaz
  const tasindi = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).gelismeler.filter((x) => x.devir && x.metin === "مؤتمر صحفي للوزير"), K);
  ok(tasindi.every((x) => !x.ulaySot), "devredilen kopyada ULAY+SOT yok");

  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
