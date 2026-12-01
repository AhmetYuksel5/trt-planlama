// Rotadan ekip kendiliğinden (kullanıcı: "Ekibe yaz"a basılmadan): planı düzenleyebilen yarının planını açınca
// rotadaki kesin eşleşen kişiler o günün ekibine yazılır, her rota kaydı bir kez; eşleşmeyen ad bildirimde sayılır,
// önizleme açılır. Planlamacı sonra düzeltirse yeniden açılışta ezilmez. Demoda kapı yok: sahte okuma (`window.__rotaGetir`).
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const SAHTE = () => {
  window.__rotaGetir = async (tarih, tur) => {
    const r = JSON.parse(localStorage.getItem("test-rota") || "null");
    if (!r || tur === "sunucu") return null;
    return { sekme: "2026: TEST", satirlar: [["EP TEAM", "", ""], ["EP", "0700-1600", r.a], ["EP", "1345-2245", r.b], ["EP", "0900-1800", "Zeynep Qwerty"]] };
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
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/");
  // Yürütücü yapımcı olabilecek iki kayıtlı kişi: demo postasının eşleştirdiği yapımcı şefler.
  const adlar = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const l = d.kisiler.filter((x) => !x.pasif && x.birim !== "muhabir" && /yapimci|ep|newsdesk/i.test(x.gorev + " " + x.birim)).slice(0, 2);
    const ad = (x) => (typeof x.ad === "string" ? x.ad : x.ad.tr || x.ad.en || x.ad.ar);
    localStorage.setItem("test-rota", JSON.stringify({ a: ad(l[0]), b: ad(l[1]) }));
    return l.map((x) => [x.id, ad(x)]);
  }, K);
  await git("#/nextday/nd-yarin");
  let d = await durum();
  const plan = d.planlar.find((x) => x.id === "nd-yarin");
  const ekip = plan.ekip.map((e) => e.kisiId);
  ok(!!plan.staffingPosta && plan.staffingPosta.startsWith("rota"), "rota kaydı plana kendiliğinden yazıldı: " + plan.staffingPosta);
  ok(adlar.every(([id]) => ekip.includes(id)), "rotadaki kişiler ekipte");
  ok((await p.locator(".bildiri, [data-bildiri]").innerText().catch(() => "")).includes("eşleşmedi"), "bildirimde eşleşmeyen ad sayısı");
  ok((await p.locator("[data-staffing-seridi]").count()) === 0, "yazıldıktan sonra şerit yok");

  // Planlamacı birini çıkarırsa yeniden açılışta ezilmez
  await p.evaluate(([k, id]) => { const d = JSON.parse(localStorage.getItem(k)); const pl = d.planlar.find((x) => x.id === "nd-yarin"); pl.ekip = pl.ekip.filter((e) => e.kisiId !== id); localStorage.setItem(k, JSON.stringify(d)); }, [K, adlar[0][0]]);
  await git("#/nextday/nd-yarin");
  d = await durum();
  ok(!d.planlar.find((x) => x.id === "nd-yarin").ekip.some((e) => e.kisiId === adlar[0][0]), "elle çıkarılan kişi geri yazılmadı");

  // Rota değişince (yeni kayıt) yeniden yazılır
  const eski = d.planlar.find((x) => x.id === "nd-yarin").staffingPosta;
  await p.evaluate(() => { const r = JSON.parse(localStorage.getItem("test-rota")); localStorage.setItem("test-rota", JSON.stringify({ a: r.b, b: r.a })); });
  await git("#/nextday/nd-yarin");
  d = await durum();
  const pl2 = d.planlar.find((x) => x.id === "nd-yarin");
  ok(pl2.staffingPosta !== eski && pl2.ekip.some((e) => e.kisiId === adlar[0][0]), "rota değişince yeniden yazıldı");

  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
