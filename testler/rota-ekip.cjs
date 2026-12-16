// Rotadan ekip kendiliğinden (kullanıcı: "Ekibe yaz"a basılmadan), günde iki vakitte (08:00, 16:00; kullanıcı:
// her açılışta çekip duruyordu): vakitten sonra ilk açılışta kesin eşleşen kişiler yazılır; eşleşmeyen ad bildirimde
// sayılır. Aynı vakitte rota değişse de yeniden yazılmaz (şerit çıkar), yeni vakitte yazılır. Demoda kapı yok:
// sahte okuma (`window.__rotaGetir`) ve sahte vakit (`window.__rotaVakti`).
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const SAHTE = () => {
  try { window.__rotaVakti = localStorage.getItem("test-vakit") || "2026-01-01T08"; } catch { /* about:blank */ }
  window.__rotaGetir = async (tarih, tur) => {
    const r = JSON.parse(localStorage.getItem("test-rota") || "null");
    if (!r || tur === "sunucu") return null;
    // "Mahmoud Kurgusal" kayıtta yok; kayıttaki "Mohamed Kurgusal"a yazılmamalı (ünsüz iskeleti aynı, ad farklı).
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
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/");
  // Yürütücü yapımcı olabilecek iki kayıtlı kişi: demo postasının eşleştirdiği yapımcı şefler.
  const adlar = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const l = d.kisiler.filter((x) => !x.pasif && x.birim !== "muhabir" && /yapimci|ep|newsdesk/i.test(x.gorev + " " + x.birim)).slice(0, 2);
    const ad = (x) => (typeof x.ad === "string" ? x.ad : x.ad.tr || x.ad.en || x.ad.ar);
    localStorage.setItem("test-rota", JSON.stringify({ a: ad(l[0]), b: ad(l[1]) }));
    d.kisiler.push({ ...l[0], id: "kurgu-benzer", ad: { tr: "Mohamed Kurgusal", en: "Mohamed Kurgusal", ar: "محمد كرغوسال" }, eposta: undefined, kurumEposta: undefined });
    localStorage.setItem(k, JSON.stringify(d));
    return l.map((x) => [x.id, ad(x)]);
  }, K);
  await git("#/nextday/nd-yarin");
  let d = await durum();
  const plan = d.planlar.find((x) => x.id === "nd-yarin");
  const ekip = plan.ekip.map((e) => e.kisiId);
  ok(!!plan.staffingPosta && plan.staffingPosta.startsWith("rota"), "rota kaydı plana kendiliğinden yazıldı: " + plan.staffingPosta);
  ok(adlar.every(([id]) => ekip.includes(id)), "rotadaki kişiler ekipte");
  ok(!ekip.includes("kurgu-benzer"), "rotadaki Mahmoud Kurgusal, kayıttaki Mohamed Kurgusal'a yazılmadı");
  ok((await p.locator(".bildiri, [data-bildiri]").innerText().catch(() => "")).includes("eşleşmedi"), "bildirimde eşleşmeyen ad sayısı");
  ok((await p.locator("[data-staffing-seridi]").count()) === 0, "yazıldıktan sonra şerit yok");

  // Planlamacı birini çıkarırsa yeniden açılışta ezilmez
  await p.evaluate(([k, id]) => { const d = JSON.parse(localStorage.getItem(k)); const pl = d.planlar.find((x) => x.id === "nd-yarin"); pl.ekip = pl.ekip.filter((e) => e.kisiId !== id); localStorage.setItem(k, JSON.stringify(d)); }, [K, adlar[0][0]]);
  await git("#/nextday/nd-yarin");
  d = await durum();
  ok(!d.planlar.find((x) => x.id === "nd-yarin").ekip.some((e) => e.kisiId === adlar[0][0]), "elle çıkarılan kişi geri yazılmadı");

  ok(d.planlar.find((x) => x.id === "nd-yarin").rotaVakti === "2026-01-01T08", "plan işlediği vakti tutuyor");

  // Aynı vakitte rota değişince yazılmaz, şerit çıkar (elle "Ekibe yaz")
  const eski = d.planlar.find((x) => x.id === "nd-yarin").staffingPosta;
  await p.evaluate(() => { const r = JSON.parse(localStorage.getItem("test-rota")); localStorage.setItem("test-rota", JSON.stringify({ a: r.b, b: r.a })); });
  await git("#/nextday/nd-yarin");
  d = await durum();
  let pl2 = d.planlar.find((x) => x.id === "nd-yarin");
  ok(pl2.staffingPosta === eski && !pl2.ekip.some((e) => e.kisiId === adlar[0][0]), "aynı vakitte rota değişse de yazılmadı");
  ok((await p.locator('[data-staffing-seridi][data-staffing-kaynak="rota"]').count()) === 1, "değişen rota için şerit var");

  // 16:00 vakti: değişen rota yazılır
  await p.evaluate(() => localStorage.setItem("test-vakit", "2026-01-01T16"));
  await git("#/nextday/nd-yarin");
  d = await durum();
  pl2 = d.planlar.find((x) => x.id === "nd-yarin");
  ok(pl2.staffingPosta !== eski && pl2.ekip.some((e) => e.kisiId === adlar[0][0]) && pl2.rotaVakti === "2026-01-01T16", "16:00 vaktinde değişen rota yazıldı");

  // Ertesi sabah rota aynıysa ekibe dokunulmaz, yalnız vakit işlenir
  await p.evaluate(([k, id]) => { const d = JSON.parse(localStorage.getItem(k)); const pl = d.planlar.find((x) => x.id === "nd-yarin"); pl.ekip = pl.ekip.filter((e) => e.kisiId !== id); localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem("test-vakit", "2026-01-02T08"); }, [K, adlar[0][0]]);
  await git("#/nextday/nd-yarin");
  d = await durum();
  pl2 = d.planlar.find((x) => x.id === "nd-yarin");
  ok(pl2.rotaVakti === "2026-01-02T08" && !pl2.ekip.some((e) => e.kisiId === adlar[0][0]), "rota aynıysa yeni vakitte düzeltme ezilmedi");

  // Sayfa açıkken vakit gelince taze rota yazılır (kullanıcı: yanlış bilgilerle çekiyordu; açık sayfada 16:00 yazımı
  // sabah okunmuş rotayla yapılıyordu).
  await p.evaluate(() => { const r = JSON.parse(localStorage.getItem("test-rota")); localStorage.setItem("test-rota", JSON.stringify({ a: r.b, b: r.a })); });
  await p.evaluate(() => (window.__rotaVakti = "2026-01-02T16"));
  await p.waitForTimeout(63000);
  d = await durum();
  pl2 = d.planlar.find((x) => x.id === "nd-yarin");
  ok(pl2.rotaVakti === "2026-01-02T16" && pl2.ekip.some((e) => e.kisiId === adlar[0][0]), "sayfa açıkken 16:00 gelince taze rota yazıldı");

  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
