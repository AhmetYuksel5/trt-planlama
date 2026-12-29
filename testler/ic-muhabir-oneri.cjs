// İç muhabirin önerisi (kullanıcı): birimi ne olursa olsun formdan gönderdiği öneri kayda girer, Önerilerim'de ve
// Planlama'nın karar bekleyenlerinde görünür; Planlama'nın kararı ziline düşer; takip de açabilir.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/", K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  p.setDefaultTimeout(8000);
  p.on("dialog", (x) => x.accept());
  const hatalar = []; p.on("pageerror", (e) => hatalar.push(String(e)));
  const gir = async (kim, h) => { await p.evaluate((x) => localStorage.setItem("trt-planlama-oturum", x), kim); await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(900); };
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await gir("pl1", "#/");
  const kisiler = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k)), l = [];
    for (const birim of ["newsdesk", "newsgathering", "program", "ekonomi", "output"]) {
      const x = d.kisiler.find((y) => y.birim === birim && !y.pasif && !y.hesapYoneticisi && y.rol !== "yonetici");
      if (x) { x.gorev = "muhabir"; l.push([birim, x.id]); }
    }
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
    return l;
  }, K);
  ok(kisiler.length >= 4, "denenecek iç muhabirler: " + kisiler.map((x) => x[0]).join(", "));
  let son;
  for (const [birim, id] of kisiler) {
    await gir(id, "#/oneriler/yeni");
    const strap = "اقتراح المراسل الداخلي من قسم " + birim;
    await p.fill("[data-oneri-strap]", strap);
    await p.fill("[data-oneri-gelisme]", "تفاصيل كافية عن التطور الذي يقترحه المراسل الداخلي على قسم التخطيط، مع خلفية القصة وأسباب أهميتها للجمهور العربي في هذا اليوم.");
    await p.click("[data-oneri-gonder]"); await p.waitForTimeout(700);
    const o = (await veri()).oneriler.find((x) => x.paketBasligi === strap);
    ok(o?.muhabirId === id && o.durum === "yeni", `${birim}: öneri kendi adına kayıtta`);
    await gir(id, "#/oneriler");
    ok((await p.locator("main").innerText()).includes(strap), `${birim}: Önerilerim'de görünüyor`);
    son = [id, o?.id, strap];
  }
  await gir("pl1", "#/oneriler");
  ok((await p.locator("main").innerText()).includes(son[2]), "Planlama'nın karar bekleyenlerinde");
  // Planlama'nın kararı iç muhabirin ziline.
  await p.evaluate(([k, oid]) => {
    const d = JSON.parse(localStorage.getItem(k)), z = new Date(Date.now() + 1000).toISOString();
    d.oneriler = d.oneriler.map((o) => (o.id === oid ? { ...o, durum: "degerlendiriliyor" } : o));
    d.hareketler.unshift({ id: "h-ic", zaman: z, kisiId: "pl1", tip: "oneriDegerlendirmede", oneriId: oid });
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now() + 5));
  }, [K, son[1]]);
  await gir(son[0], "#/");
  await p.locator("button:has(.rozet-say)").first().click(); await p.waitForTimeout(300);
  ok((await p.locator('[data-bildirim="h-ic"]').count()) === 1, "karar zile düşüyor");
  await gir(son[0], "#/takipler");
  await p.click("[data-takip-ekle]"); await p.fill("[data-takip-konu]", "متابعة المراسل الداخلي"); await p.click("[data-takip-kaydet]"); await p.waitForTimeout(500);
  ok((await veri()).oneriler.some((o) => o.durum === "takip" && o.muhabirId === son[0]), "takip açabiliyor");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
