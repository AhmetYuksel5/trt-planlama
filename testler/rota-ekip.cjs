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

  // 3b. Ayarlanan personel aynı gün başa dönmez (kullanıcı): işareti kaldırılan ve elle seçilen, pencere kapanıp yeniden çekilince aynen.
  await p.evaluate((l) => localStorage.setItem("test-rota", JSON.stringify({ a: l[0][1], b: l[1][1] })), adlar);
  const cek = async () => { await p.click("[data-rota-cek]"); await p.waitForTimeout(600); };
  const yazdir = async () => { await p.click("[data-staffing-yaz]"); await p.waitForTimeout(500); };
  const kutu = (a) => satir(a).locator("input[type=checkbox]");
  const planim = async () => (await durum()).planlar.find((x) => x.id === "nd-yarin");
  const ekipte = async (id) => (await planim()).ekip.some((e) => e.kisiId === id);
  const [A, C] = adlar;
  await cek();
  await kutu(A[1]).uncheck();
  await satir("Mahmoud Kurgusal").locator("select").selectOption("kurgu-benzer");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  await cek();
  ok(!(await kutu(A[1]).isChecked()) && (await satir("Mahmoud Kurgusal").locator("select").inputValue()) === "kurgu-benzer" && (await kutu("Mahmoud Kurgusal").isChecked()), "yazmadan kapatınca da seçimler duruyor");
  await yazdir();
  ok(!(await ekipte(A[0])) && (await ekipte("kurgu-benzer")) && (await ekipte(C[0])), "işareti kaldırılan ekipten çıktı, seçilen girdi");

  // Yazdıktan sonra ekipte elle düzeltilen saat ve elle eklenen kişi yeniden çekip yazınca kalır.
  const eklenen = await p.evaluate(([k, c]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const plan = d.planlar.find((x) => x.id === "nd-yarin");
    const y = d.kisiler.find((x) => !x.pasif && x.birim !== "muhabir" && !plan.ekip.some((e) => e.kisiId === x.id) && !plan.staffingSecim.some((s) => s.kisi === x.id));
    plan.ekip = [...plan.ekip.map((e) => (e.kisiId === c ? { ...e, vardiya: "11:11" } : e)), { kisiId: y.id, gorev: "yapimciSef", vardiya: "05:00" }];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return y.id;
  }, [K, C[0]]);
  await git("#/nextday/nd-yarin");
  await cek();
  ok(!(await kutu(A[1]).isChecked()), "sayfa yenilenince de seçim duruyor");
  await yazdir();
  ok((await planim()).ekip.find((e) => e.kisiId === C[0])?.vardiya === "11:11" && (await ekipte(eklenen)) && !(await ekipte(A[0])), "elle düzeltilen saat ve elle eklenen kişi kaldı");

  await cek();
  await satir("Mahmoud Kurgusal").locator("select").selectOption("");
  await yazdir();
  ok(!(await ekipte("kurgu-benzer")), "boşaltılan seçim ekipten çıktı");

  // Ekipten × ile çıkarılan yeniden çekince işaretli gelmez.
  await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(500);
  await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  await p.locator(`main [data-ekip-uye="${C[0]}"]`).first().click();
  await p.locator("[data-ekip-penceresi] [data-ekip-cikar]").first().click();
  await p.waitForTimeout(400);
  ok(!(await ekipte(C[0])), "kişi ekipten çıkarıldı");
  await cek();
  ok(!(await kutu(C[1]).isChecked()), "ekipten çıkarılan kişi işaretsiz geldi");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  ok((await durum()).planlar.every((x) => x.id === "nd-yarin" || !x.staffingSecim), "seçim yalnız o günün planında");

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
