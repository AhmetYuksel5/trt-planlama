// Muhabir takipleri yalnız sisteme yazılanlardan (kullanıcı): botun eski WhatsApp takibi listede, planda, sayıda yok;
// öneriye çevrilmişi olağan öneri olarak durur, Muhabir hatları yerinde.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/", K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  p.setDefaultTimeout(8000);
  const hatalar = []; p.on("pageerror", (e) => hatalar.push(String(e)));
  const gir = async (kim, h) => {
    await p.evaluate((k) => { sessionStorage.clear(); localStorage.setItem("trt-planlama-oturum", k); }, kim);
    await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(900);
  };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await p.reload(); await p.waitForTimeout(900);
  await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k)), z = new Date().toISOString();
    const t = { muhabirId: "mu1", ulke: "suriye", gelisme: "", tur: "haber", bicim: "takip", takipTuru: "olay", sahaGerekli: false, zaman: z, hedefTarih: z.slice(0, 10), durum: "takip", satirlar: [{ zaman: z, metin: "سطر" }] };
    d.oneriler.unshift(
      { ...t, id: "tk-elle", kanal: "sistem", haberBasligi: "متابعة كتبها المراسل" },
      { ...t, id: "wa-takip-mu1-x", kanal: "whatsapp", haberBasligi: "رسالة واتساب قديمة" },
      { ...t, id: "wa-takip-mu1-y", kanal: "whatsapp", haberBasligi: "واتساب صار اقتراحا", durum: "yeni", bicim: "pkg", takipTuru: undefined, paketBasligi: "عنوان" },
    );
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
  }, K);
  const govde = () => p.locator("body").innerText();
  await gir("pl1", "#/takipler");
  let y = await govde();
  ok(y.includes("متابعة كتبها المراسل") && !y.includes("رسالة واتساب قديمة"), "Planlama: yalnız sisteme yazılan takip");
  const n = await p.locator("[data-takip-onerileri] > div").count();
  ok(Number(await p.locator('[data-takip-sekme="takipler"] em').innerText()) === n && n > 0, "sekmedeki sayı listeyle aynı");
  ok((await p.locator('[data-takip-sekme="hatlar"]').count()) === 1, "Muhabir hatları yerinde");
  await gir("mu1", "#/takipler");
  y = await govde();
  ok(y.includes("متابعة كتبها المراسل") && !y.includes("رسالة واتساب قديمة"), "muhabir: Takiplerim'de de yok");
  await gir("pl1", "#/oneriler/wa-takip-mu1-y");
  ok((await govde()).includes("واتساب صار اقتراحا"), "öneriye çevrilmişi duruyor");
  ok(await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).oneriler.some((o) => o.id === "wa-takip-mu1-x"), K), "kayıt hemen silinmez, takip kuralını bekler");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
