// Rotadan ekip yalnız basınca (kullanıcı: otomatik çekme olmasın, ne zaman basarsam o zaman gelsin): plan açılınca
// rota okunmaz, ekibe bir şey yazılmaz; "Rotadan çek" tabloyu o an okur, önizleme açılır, "Ekibe yaz"la yazılır.
// Tam ad birebir eşleşir: kayıtta olmayan benzer ad ("Mahmoud Kurgusal" ↔ kayıttaki "Mohamed Kurgusal") eşleşmez.
// Demoda kapı yok: sahte okuma (`window.__rotaGetir`), okuma sayısı sayılır.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const SAHTE = () => {
  window.__rotaOkuma = 0;
  window.__rotaGetir = async (tarih, tur) => {
    if (tur === "sunucu") return null;
    window.__rotaOkuma++;
    const r = JSON.parse(localStorage.getItem("test-rota") || "null");
    if (!r) return null;
    return { sekme: "2026: TEST", satirlar: [["EP TEAM", "", ""], ["EP", "0700-1600", r.a], ["EP", "1345-2245", r.b], ["EP", "0900-1800", "Zeynep Qwerty"], ["EP", "1000-1900", "Mahmoud Kurgusal"]] };
  };
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  await p.addInitScript(SAHTE);
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1600); };
  const durum = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B + "surum.json");
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/");
  // Yürütücü yapımcı olabilecek iki kayıtlı kişi ve benzer adlı bir kurgu kişi.
  await p.goto(B + "surum.json");
  const adlar = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const l = d.kisiler.filter((x) => !x.pasif && x.birim !== "muhabir" && /yapimci|ep|newsdesk/i.test(x.gorev + " " + x.birim)).slice(0, 2);
    const ad = (x) => (typeof x.ad === "string" ? x.ad : x.ad.tr || x.ad.en || x.ad.ar);
    localStorage.setItem("test-rota", JSON.stringify({ a: ad(l[0]), b: ad(l[1]) }));
    d.kisiler.push({ ...l[0], id: "kurgu-benzer", ad: { tr: "Mohamed Kurgusal", en: "Mohamed Kurgusal", ar: "محمد كرغوسال" }, eposta: undefined, kurumEposta: undefined });
    localStorage.setItem(k, JSON.stringify(d));
    return l.map((x) => [x.id, ad(x)]);
  }, K);
  const ekipOnce = (await durum()).planlar.find((x) => x.id === "nd-yarin").ekip.map((e) => e.kisiId).join();
  await git("#/nextday/nd-yarin");

  // 1. Açılışta okunmaz, yazılmaz.
  ok((await p.evaluate(() => window.__rotaOkuma)) === 0, "plan açılınca rota okunmadı");
  let d = await durum();
  let plan = d.planlar.find((x) => x.id === "nd-yarin");
  ok(plan.ekip.map((e) => e.kisiId).join() === ekipOnce && !plan.staffingPosta?.startsWith("rota"), "ekibe kendiliğinden bir şey yazılmadı");
  ok((await p.locator("[data-rota-cek]").count()) === 1, "Rotadan çek düğmesi var");

  // 2. Basınca okunur, önizleme açılır; tam ad birebir eşleşir.
  await p.click("[data-rota-cek]");
  await p.waitForTimeout(600);
  ok((await p.evaluate(() => window.__rotaOkuma)) === 1, "basınca bir kez okundu");
  const satirlar = p.locator("[data-staffing-satir]");
  ok((await satirlar.count()) === 4, "önizlemede rotanın dört satırı");
  const satir = (a) => satirlar.filter({ has: p.locator(".staffing-posta bdi", { hasText: a }) });
  ok((await satir(adlar[0][1]).locator("select").inputValue()) === adlar[0][0] && (await satir(adlar[1][1]).locator("select").inputValue()) === adlar[1][0], "kayıttaki tam adlar eşleşti");
  ok((await satir("Mahmoud Kurgusal").getAttribute("data-eslesti")) === "0", "benzer ama farklı ad (Mahmoud/Mohamed) eşleşmedi");
  await p.click("[data-staffing-yaz]");
  await p.waitForTimeout(600);
  d = await durum();
  plan = d.planlar.find((x) => x.id === "nd-yarin");
  ok(adlar.every(([id]) => plan.ekip.some((e) => e.kisiId === id && e.gorev === "yapimciSef")) && !plan.ekip.some((e) => e.kisiId === "kurgu-benzer"), "Ekibe yaz: eşleşenler yazıldı, benzer adlı kişi yazılmadı");
  ok(plan.staffingPosta?.startsWith("rota"), "plan rotanın o anki halini tutuyor");

  // 3. Rota değişir; yeniden basınca taze hali gelir.
  await p.evaluate(() => { const r = JSON.parse(localStorage.getItem("test-rota")); localStorage.setItem("test-rota", JSON.stringify({ a: r.a, b: "Yeni Kurgu Kisi" })); });
  await p.click("[data-rota-cek]");
  await p.waitForTimeout(600);
  ok((await p.evaluate(() => window.__rotaOkuma)) === 2 && (await satir("Yeni Kurgu Kisi").count()) === 1, "yeniden basınca rotanın yeni hali okundu");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);

  // 4. Rotada gün yoksa uyarı, önizleme yok.
  await p.evaluate(() => localStorage.removeItem("test-rota"));
  await p.click("[data-rota-cek]");
  await p.waitForTimeout(600);
  ok((await p.locator("[data-staffing-satir]").count()) === 0 && (await p.locator(".bildiri, [data-bildiri]").innerText().catch(() => "")).includes("bulunamadı"), "günü olmayan rotada uyarı");

  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
