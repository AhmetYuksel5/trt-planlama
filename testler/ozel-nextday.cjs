// Aktif özel yayın Next Day'de Weekly'deki gibi (kullanıcı: Weekly'de görünüyor ama Next Day'e yalnız canlı
// olarak geliyordu): yayının günü planda yayının adıyla başlık (içeriği olmasa da); altında "günün
// planı" ve ekip (özel yayından okunur), nafize genel "مباشر"da değil başlıkta, özel yayın planının
// biçiminde ("0900G / yer", المذيع, الضيف…; LIVE satırında değil). Askıya alınca kalkar, aktif
// edilince geri gelir.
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
  const durum = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const yerel = (n) => { const t = new Date(); t.setDate(t.getDate() + n); return t.toLocaleDateString("sv"); };
  const YARIN = yerel(1);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-nd-gorunum", "yeni"); });
  await git("#/ozel");
  await p.evaluate(([k, g]) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.ozel.push({ id: "oz-n", ad: "تغطية القمة الطارئة", tarih: g, aciklama: "تغطية مباشرة لأعمال القمة مع ضيوف في الاستوديو", sehir: "الرياض", hazirlik: [], iz: [], planaBekliyor: true });
    d.canliYayinlar.push({ id: "cy-n", ozelId: "oz-n", planId: "", tarih: g, saatGmt: "09:00", bitisGmt: "09:20", yer: "الرياض", konu: "نافذة القمة", notlar: "", aciklama: "" });
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K, YARIN]);
  await git("#/ozel/oz-n");
  let d = await durum();
  const plan = d.planlar.find((x) => x.tarih === YARIN && x.durum !== "devralindi");
  const pbId = `${plan.id}-oz-oz-n`;
  ok(!plan.basliklar.some((x) => x.id === pbId), "plana eklenmeden Next Day'de başlık yok");
  await p.click('[data-ozel-plana-ekle="ust"]'); await p.waitForTimeout(500);
  d = await durum();
  const plan2 = d.planlar.find((x) => x.id === plan.id);
  ok(plan2.basliklar.some((x) => x.id === pbId), "plana eklenince yayının adıyla başlık (içeriği yok)");
  const cy = d.canliYayinlar.find((x) => x.id === "cy-n");
  ok(cy.planId === plan.id && cy.planBaslikId === pbId, "nafize yayının başlığında (genel مباشر değil)");

  // Belge görünümü ve çıktı: günün planı yazıldığı gibi
  await git("#/nextday/" + plan.id);
  const oz = p.locator(`[data-nd-ozel-ozet="oz-n"]`).first();
  ok((await oz.count()) === 1 && (await oz.innerText()).includes("تغطية مباشرة لأعمال القمة") && !(await oz.innerText()).includes("الرياض / تغطية"), "belgede başlığın altında günün planı, önünde yer yok");
  await git("#/nextday/" + plan.id + "/cikti");
  const ct = await p.locator(".cikti").first().innerText();
  ok(ct.includes("تغطية القمة الطارئة") && ct.includes("تغطية مباشرة لأعمال القمة") && ct.includes("نافذة القمة"), "çıktıda yayının başlığı, günün planı ve nafizesi");
  ok(ct.split("نافذة القمة").length - 1 === 1, "nafize çıktıda bir kez, yayının başlığında (genel مباشر'da değil)");
  const nf = p.locator('.cikti [data-nd-ozel-nafize="cy-n"]');
  const nfMetin = (await nf.count()) === 1 ? await nf.innerText() : "";
  ok(nfMetin.includes("0900G / الرياض") && nfMetin.includes("المذيع") && nfMetin.includes("الضيف"), "nafize çıktıda özel yayın planının biçiminde");
  ok(nfMetin.includes("الضيف: TBC") && !nfMetin.includes("المراسلون"), "konuk yoksa TBC, muhabir yoksa muhabir satırı yok");

  // Eşitleme: yayında yapılan değişiklik Next Day'e ve Weekly'ye aynı anda (tek kayıt, kopya yok).
  await p.evaluate(([k]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const c = d.canliYayinlar.find((x) => x.id === "cy-n");
    c.konu = ""; c.konuklar = [{ id: "kn-1", ad: "خالد العتيبي", durum: "aday" }];
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K]);
  await git("#/nextday/" + plan.id + "/cikti");
  const nf2 = await p.locator('.cikti [data-nd-ozel-nafize="cy-n"]').innerText();
  ok(nf2.includes("خالد العتيبي") && !nf2.includes("TBC") && !nf2.includes("الملاحظة"), "yayındaki değişiklik Next Day'de; not boşsa not satırı yok");
  const hfId = (await durum()).haftalik.find((h) => { const s = new Date(h.baslangic + "T12:00:00"); s.setDate(s.getDate() + 6); return h.baslangic <= YARIN && YARIN <= s.toLocaleDateString("sv"); })?.id;
  await git(`#/haftalik/${hfId}/cikti`);
  const hw = p.locator('[data-gun-ozel-nafize-satir="cy-n"]');
  ok((await hw.count()) >= 1 && (await hw.first().innerText()).includes("خالد العتيبي"), "aynı değişiklik Weekly'de");
  await p.evaluate(([k]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const c = d.canliYayinlar.find((x) => x.id === "cy-n");
    c.konu = "نافذة القمة"; c.konuklar = [];
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K]);
  ok(!ct.includes("الرياض / نافذة القمة / 09G"), "nafize LIVE satırında canlı biçiminde yazılmıyor");
  await p.evaluate(() => localStorage.setItem("trt-planlama-nd-gorunum", "klasik"));
  await git("#/nextday/" + plan.id);
  await p.evaluate(() => document.querySelectorAll("main details:not([open])").forEach((x) => (x.open = true)));
  ok((await p.locator(`[data-nd-ozel-ozet="oz-n"]`).count()) === 1, "klasik planda da günün planı");
  ok((await p.locator(`[data-nd-ozel-ozet="oz-n"] [data-nd-ozel-nafize="cy-n"]`).count()) === 1, "klasik planda nafize özel yayının biçiminde");
  const dg = p.locator('[data-nd-ozel-nafize="cy-n"] button[aria-label="Özel yayını aç"]');
  ok((await dg.count()) === 1, "klasik planda nafizenin yanında yayının sayfası düğmesi");
  await dg.click(); await p.waitForTimeout(400);
  ok((await p.evaluate(() => location.hash)) === "#/ozel/oz-n", "düğme yayının sayfasını açıyor");

  // Askıya al / aktif et
  await git("#/ozel/oz-n");
  const menu = async () => { await p.locator('button[aria-label="Diğer işlemler"]').first().click().catch(() => {}); await p.waitForTimeout(200); };
  await menu(); await p.click('[data-ozel-aski="al"]'); await p.waitForTimeout(500);
  d = await durum();
  ok(!d.planlar.find((x) => x.id === plan.id).basliklar.some((x) => x.id === pbId) && d.canliYayinlar.find((x) => x.id === "cy-n").planId === "", "askıya alınca başlık ve nafize plandan kalktı");
  await git("#/ozel/oz-n");
  await menu(); await p.click('[data-ozel-aski="cikar"]'); await p.waitForTimeout(500);
  d = await durum();
  ok(d.planlar.find((x) => x.id === plan.id).basliklar.some((x) => x.id === pbId) && d.canliYayinlar.find((x) => x.id === "cy-n").planBaslikId === pbId, "aktif edilince başlık ve nafize geri geldi");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
