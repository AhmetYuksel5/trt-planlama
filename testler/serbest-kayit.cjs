// Serbest belgede bağlar elle (kullanıcı: serbest düzen çok yere bağlanmaya çalışıyor, stabil değil; bağları elle
// yapalım, düğmeyle kayda dönüştürsün). Yazılan satır kendiliğinden kayda geçmez; imlecin satırındaki düğmeyle başlık,
// gelişme (üstündeki başlıkla birlikte) ve muhabir kaydedilir; kayıtlı gelişme "Kaydı güncelle"yle; kayıttaki değişiklik
// satıra yazılmaz, satırı silmek kaydı silmez. Kural src/ekranlar/nextday/SerbestKayit.ts, düğme serbest/KayitDugmesi.ts.
const { chromium } = require(process.env.PW || "playwright");
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const ADRES = "http://localhost:4173/";
const K = "trt-planlama-v25";
const kayit = (p) => p.evaluate((K) => JSON.parse(localStorage.getItem(K)), K);
const bekle = (p, ms) => p.waitForTimeout(ms);

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(e.message));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(ADRES + h); await bekle(p, 2200); };
  await p.goto(ADRES + "surum.json");
  await p.evaluate(() => {
    localStorage.clear();
    localStorage.setItem("trt-planlama-oturum", "pl2");
    localStorage.setItem("trt-planlama-dil", "tr");
    localStorage.setItem("trt-planlama-nd-gorunum", "serbest");
  });
  await git("#/nextday/yarin");
  await p.goto(ADRES + "surum.json");
  await p.evaluate((K) => { const k = JSON.parse(localStorage.getItem(K)); k.serbestBelgeler = []; k.serbestVarliklar = []; localStorage.setItem(K, JSON.stringify(k)); }, K);
  await git("#/nextday/yarin");
  let d = await kayit(p);
  const plan = [...d.planlar].sort((a, x) => x.tarih.localeCompare(a.tarih))[0];
  const ed = p.locator("[data-sb-duzenleyici]");
  const pl = () => kayit(p).then((x) => x.planlar.find((y) => y.id === plan.id));
  const gOnce = d.gelismeler.length;
  const pbOnce = plan.basliklar.length;
  ok((await ed.locator("h3[data-bag^='b:']").count()) > 0, "ilk içerik kayıttan, bağlı");

  // 1. Yazılan satır kendiliğinden kayda geçmez.
  const muhabir = d.kisiler.find((k) => k.birim === "muhabir" && !k.pasif && k.ad?.ar && !plan.basliklar.some((x) => x.muhabirler.some((m) => m.kisiId === k.id)));
  await ed.click();
  await p.keyboard.press("Control+End");
  await p.keyboard.press("Enter");
  await p.locator("[data-sb-bicim=tur]").selectOption("h3");
  await p.keyboard.type("ملف يدوي جديد");
  await p.keyboard.press("Enter");
  await p.locator("[data-sb-bicim=tur]").selectOption("p");
  await p.keyboard.type("أنقرة / تطور مكتوب باليد في الملف الجديد");
  await bekle(p, 3500);
  d = await kayit(p);
  ok(d.gelismeler.length === gOnce && (await pl()).basliklar.length === pbOnce, "yazılan başlık ve gelişme kendiliğinden kayda geçmedi");

  // 2. İmlecin satırında tek düğme; gelişmeyi kaydetmek üstündeki başlığı da kaydeder.
  ok((await ed.locator("[data-sb-kaydet]").count()) === 1 && (await ed.locator("[data-sb-kaydet=gelisme]").count()) === 1, "imlecin satırında Gelişme olarak kaydet");
  await ed.locator("[data-sb-kaydet=gelisme]").click();
  await bekle(p, 600);
  d = await kayit(p);
  const g = d.gelismeler.find((x) => x.metin === "تطور مكتوب باليد في الملف الجديد");
  const pb = (await pl()).basliklar.find((x) => d.basliklar.find((y) => y.id === x.baslikId)?.ad === "ملف يدوي جديد");
  ok(!!pb && !!g && g.planBaslikId === pb.id && g.yer === "أنقرة", "gelişme üstündeki başlıkla birlikte kaydedildi");
  ok((await ed.locator(`p[data-bag='g:${g?.id}']`).count()) === 1 && (await ed.locator(`h3[data-bag='b:${pb?.id}']`).count()) === 1, "satırlar kayda bağlandı");
  ok((await ed.locator("[data-sb-kaydet]").count()) === 0, "kayıtlı satırda düğme yok");

  // 3. Muhabir satırı.
  await p.keyboard.press("End");
  await p.keyboard.press("Enter");
  await p.keyboard.type("المراسلون");
  await p.keyboard.press("Enter");
  await p.keyboard.type(`أنقرة / ${muhabir.ad.ar.trim()}`);
  await bekle(p, 400);
  const mDugme = ed.locator("[data-sb-kaydet=muhabir]");
  ok((await mDugme.count()) === 1, "muhabir satırında Muhabiri kaydet");
  if (await mDugme.count()) {
    await mDugme.click();
    await bekle(p, 600);
    const pb2 = (await pl()).basliklar.find((x) => x.id === pb?.id);
    ok(!!pb2?.muhabirler.some((m) => m.kisiId === muhabir.id), "muhabir başlığa kaydedildi");
  }

  // 4. Kayıtlı gelişmeyi değiştir: "Kaydı güncelle".
  const gSatir = ed.locator(`p[data-bag='g:${g?.id}']`);
  await gSatir.click();
  await p.keyboard.press("End");
  await p.keyboard.type(" محدث");
  await bekle(p, 400);
  ok((await ed.locator("[data-sb-kaydet=guncelle]").count()) === 1, "değişen kayıtlı satırda Kaydı güncelle");
  d = await kayit(p);
  ok(d.gelismeler.find((x) => x.id === g?.id)?.metin === "تطور مكتوب باليد في الملف الجديد", "basmadan kayıt değişmedi");
  await ed.locator("[data-sb-kaydet=guncelle]").click();
  await bekle(p, 600);
  d = await kayit(p);
  ok(d.gelismeler.find((x) => x.id === g?.id)?.metin === "تطور مكتوب باليد في الملف الجديد محدث", "Kaydı güncelle kayda yazdı");

  // 5. Kayıttaki değişiklik satıra yazılmaz; satırı silmek kaydı silmez.
  await p.goto(ADRES + "surum.json");
  await p.evaluate(([K, id]) => { const k = JSON.parse(localStorage.getItem(K)); k.gelismeler.find((x) => x.id === id).metin = "تغيير من مكان آخر"; localStorage.setItem(K, JSON.stringify(k)); }, [K, g?.id]);
  await git("#/nextday/yarin");
  ok(((await ed.locator(`p[data-bag='g:${g?.id}']`).innerText().catch(() => "")) || "").includes("محدث"), "kayıttaki değişiklik satıra yazılmadı");
  await ed.locator(`p[data-bag='g:${g?.id}']`).click();
  await p.keyboard.press("Home");
  await p.keyboard.press("Shift+End");
  await p.keyboard.press("Backspace");
  await p.keyboard.press("Backspace");
  await bekle(p, 3000);
  d = await kayit(p);
  ok(!!d.gelismeler.find((x) => x.id === g?.id), "satırı silmek kaydı silmedi");

  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
