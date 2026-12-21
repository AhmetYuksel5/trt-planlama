// Canlı yayınlar (مباشر) arasında öncelik (kullanıcı): varsayılan saat sırası, sürükleyerek elle sıra;
// belge, klasik plan ekranı ve okla taşıma aynı sırayı (plan.canliSira) okur.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const hatalar = [];
  for (const dil of ["tr", "ar"]) {
    const p = await b.newPage({ viewport: { width: 1400, height: 3000 } });
    p.on("pageerror", (e) => hatalar.push(String(e)));
    p.on("dialog", (x) => x.accept());
    const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
    const git = async (yol) => { await p.goto("about:blank"); await p.goto(B + yol); await p.waitForTimeout(900); };
    await p.goto(B);
    await p.evaluate((d) => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", d); localStorage.setItem("trt-planlama-oturum", "pl2"); localStorage.setItem("trt-planlama-nd-gorunum", "klasik"); }, dil);
    await git("#/nextday/nd-yarin/belge");
    await p.evaluate((k) => {
      const d = JSON.parse(localStorage.getItem(k));
      const plan = d.planlar.find((x) => x.id === "nd-yarin");
      d.canliYayinlar = d.canliYayinlar.filter((x) => x.planId !== plan.id);
      const c = (i, s) => ({ id: "cs-" + i, planId: plan.id, konu: "مباشر " + i, aciklama: "", tarih: plan.tarih, saatGmt: s, yer: "أنقرة", notlar: "" });
      d.canliYayinlar.push(c(2, "14:00"), c(0, "10:00"), c(1, "12:00"));
      localStorage.setItem(k, JSON.stringify(d));
      localStorage.setItem(k + "-iz", String(Date.now()));
    }, K);
    await git("#/nextday/nd-yarin/belge");
    const sira = () => p.locator('[data-bolum="canli"] [data-sur="canli"]').evaluateAll((l) => l.map((x) => x.dataset.surId));
    ok((await sira()).join() === "cs-0,cs-1,cs-2", `${dil}: varsayılan saat sırası`);

    const dt = await p.evaluateHandle(() => new DataTransfer());
    const kaynak = p.locator('[data-bolum="canli"] [data-sur-id="cs-0"]');
    const hedef = p.locator('[data-bolum="canli"] [data-sur-id="cs-2"]');
    await kaynak.dispatchEvent("dragstart", { dataTransfer: dt });
    await hedef.dispatchEvent("dragover", { dataTransfer: dt });
    await p.waitForTimeout(100);
    ok(await hedef.evaluate((x) => x.classList.contains("sur-araya-alt")), `${dil}: hedefin altına çizgi`);
    await hedef.dispatchEvent("drop", { dataTransfer: dt });
    await kaynak.dispatchEvent("dragend", { dataTransfer: dt }).catch(() => {});
    await p.waitForTimeout(400);
    let d = await veri();
    let plan = d.planlar.find((x) => x.id === "nd-yarin");
    ok((plan.canliSira ?? []).join() === "cs-1,cs-2,cs-0", `${dil}: elle sıra kaydedildi (${plan.canliSira})`);
    ok((await sira()).join() === "cs-1,cs-2,cs-0", `${dil}: belgede elle sıra`);
    ok(d.canliYayinlar.filter((x) => x.id.startsWith("cs-")).every((x) => !x.planBaslikId), `${dil}: canlı مباشر'da kaldı`);

    // Okla: cs-0 yukarı.
    const yukari = p.locator('[data-bolum="canli"] [data-sur-id="cs-0"] button[aria-label]').filter({ has: p.locator("svg.lucide-arrow-up, svg.lucide-chevron-up") });
    ok((await yukari.count()) > 0, `${dil}: yukarı oku var`);
    if (await yukari.count()) {
      await p.locator('[data-bolum="canli"] [data-sur-id="cs-0"]').hover();
      await yukari.first().click({ force: true });
      await p.waitForTimeout(300);
      ok((await sira()).join() === "cs-1,cs-0,cs-2", `${dil}: okla yukarı`);
    }

    // Klasik plan ekranı da aynı sırada.
    await git("#/nextday/nd-yarin");
    const klasik = await p.locator('[data-sur-canli] [data-sur="canli"]').evaluateAll((l) => l.map((x) => x.dataset.surId));
    ok(klasik.join() === "cs-1,cs-0,cs-2", `${dil}: klasik ekranda aynı sıra (${klasik})`);
    // Klasikte de sürüklenir.
    const dt2 = await p.evaluateHandle(() => new DataTransfer());
    await p.locator('[data-sur-canli] [data-sur-id="cs-2"]').dispatchEvent("dragstart", { dataTransfer: dt2 });
    await p.locator('[data-sur-canli] [data-sur-id="cs-1"]').dispatchEvent("dragover", { dataTransfer: dt2 });
    await p.locator('[data-sur-canli] [data-sur-id="cs-1"]').dispatchEvent("drop", { dataTransfer: dt2 });
    await p.waitForTimeout(400);
    plan = (await veri()).planlar.find((x) => x.id === "nd-yarin");
    ok((plan.canliSira ?? []).join() === "cs-2,cs-1,cs-0", `${dil}: klasikte sürükleme (${plan.canliSira})`);
    await p.close();
  }
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
