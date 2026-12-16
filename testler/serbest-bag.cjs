// Serbest belgenin satırları plana bağlı (2. aşama; kullanıcı: serbest yazım planın öbür öğeleriyle koordineli):
// başlık, gelişme, muhabir yazıdan kayda ve kayıttan yazıya; silinen satır kaydı siler, geri al döndürür.
const { chromium } = require(process.env.PW || "playwright");
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const ADRES = "http://localhost:4173/";
const K = "trt-planlama-v25";
const kayit = (p) => p.evaluate((K) => JSON.parse(localStorage.getItem(K)), K);
const bekle = (p, ms) => p.waitForTimeout(ms);
const ESIT = 2600; // eşitleyicinin beklemesi (1,5 sn) ve kayıt

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] });
  const p = await c.newPage();
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(e.message));
  p.on("dialog", (d) => d.accept());
  await p.goto(ADRES);
  await p.evaluate((K) => {
    localStorage.clear();
    localStorage.setItem("trt-planlama-oturum", "pl2");
    localStorage.setItem("trt-planlama-dil", "tr");
    localStorage.setItem("trt-planlama-nd-gorunum", "serbest");
  }, K);
  const git = async (h) => { await p.goto("about:blank"); await p.goto(ADRES + h); await bekle(p, 2200); };
  await git("#/nextday/yarin");
  // Belgeyi plandan kur (önceki belge olmasın).
  let d = await kayit(p);
  const plan = [...d.planlar].sort((a, x) => x.tarih.localeCompare(a.tarih))[0];
  // Uygulamasız sayfada: açık uygulama kaydı bütün geri yazıp ilk açılışın varlık kaydını geri getiriyordu; o hayalet
  // sekme (demoda kapanınca silinmiyor) kimliği küçükse lider sayılıyor, eşitleyici 20 sn susuyordu.
  await p.goto("about:blank");
  await p.goto(ADRES + "surum.json");
  await p.evaluate((K) => { const k = JSON.parse(localStorage.getItem(K)); k.serbestBelgeler = []; k.serbestVarliklar = []; localStorage.setItem(K, JSON.stringify(k)); }, K);
  await git("#/nextday/yarin");
  await bekle(p, ESIT);
  d = await kayit(p);
  const ed = p.locator("[data-sb-duzenleyici]");
  const pl = () => kayit(p).then((x) => x.planlar.find((y) => y.id === plan.id));

  // 1. İlk içerik bağlı kuruldu
  const pbSayisi = plan.basliklar.filter((x) => d.basliklar.find((y) => y.id === x.baslikId)?.ad).length;
  ok((await ed.locator("h3[data-bag^='b:']").count()) === pbSayisi, `başlıklar bağlı (${pbSayisi})`);
  const gSayisi = d.gelismeler.filter((g) => g.planId === plan.id && plan.basliklar.some((x) => x.id === g.planBaslikId)).length;
  ok((await ed.locator("p[data-bag^='g:']").count()) === gSayisi, `gelişmeler bağlı (${gSayisi})`);
  const mSayisi = plan.basliklar.reduce((t, x) => t + x.muhabirler.length, 0);
  ok((await ed.locator("p[data-bag^='m:']").count()) === mSayisi, `muhabir satırları bağlı (${mSayisi})`);
  const gOnce = d.gelismeler.length;
  ok(d.gelismeler.length === gOnce, "açılış kayıt açmadı");

  // 2. Yeni başlık, gelişme ve muhabir yazıdan kayda
  const muhabir = d.kisiler.find((k) => k.birim === "muhabir" && !k.pasif && k.ad?.ar && !plan.basliklar.some((x) => x.muhabirler.some((m) => m.kisiId === k.id)));
  const ad = muhabir.ad.ar.trim();
  await ed.click();
  await p.keyboard.press("Control+End");
  await p.keyboard.press("Enter");
  await p.locator("[data-sb-bicim=tur]").selectOption("h3");
  await p.keyboard.type("ملف مزامنة جديد");
  await p.keyboard.press("Enter");
  await p.locator("[data-sb-bicim=tur]").selectOption("p");
  await p.keyboard.type("أنقرة / تطور جديد للمزامنة في هذا الملف المهم جدا اليوم");
  await p.keyboard.press("Enter");
  await p.keyboard.type("إسطنبول / " + ad);
  await p.keyboard.press("Escape");
  await p.keyboard.press("Enter");
  await bekle(p, ESIT);
  d = await kayit(p);
  let pb = (await pl()).basliklar.find((x) => d.basliklar.find((y) => y.id === x.baslikId)?.ad === "ملف مزامنة جديد");
  ok(!!pb, "yeni başlık plana ve havuza girdi");
  let g = d.gelismeler.find((x) => x.planId === plan.id && x.metin.startsWith("تطور جديد للمزامنة"));
  ok(g && g.yer === "أنقرة" && g.planBaslikId === pb?.id, "gelişme kayda, başlığının altına, yeriyle");
  const mm = pb?.muhabirler.find((x) => x.kisiId === muhabir.id);
  ok(mm && mm.yer === "إسطنبول", "muhabir başlığa yeriyle eklendi");
  ok((await ed.locator(`p[data-bag='g:${g?.id}']`).count()) === 1, "gelişme satırı kayda bağlandı");
  ok((await ed.locator(`p[data-bag='m:${pb?.id}:${muhabir.id}']`).count()) === 1, "muhabir satırı kayda bağlandı");

  // 3. Satırı düzenle → kayıt
  const gSatir = ed.locator(`p[data-bag='g:${g.id}']`);
  await gSatir.click();
  await p.keyboard.press("End");
  await p.keyboard.type(" وإضافة");
  await ed.locator("h3").first().click();
  await bekle(p, ESIT);
  g = (await kayit(p)).gelismeler.find((x) => x.id === g.id);
  ok(g.metin.endsWith("وإضافة"), "düzenlenen satır kayda yazıldı");

  // 4. Kayıt başka yerde değişti (ikinci sekme, klasik görünüm gibi) → satır
  const p2 = await c.newPage();
  await p2.goto(ADRES);
  await p2.evaluate(([K, id, pbId, kisiId]) => {
    const k = JSON.parse(localStorage.getItem(K));
    k.gelismeler = k.gelismeler.map((x) => (x.id === id ? { ...x, metin: "نص من العرض الكلاسيكي" } : x));
    k.gelismeler.push({ id: "g-klasik-1", planId: k.planlar.find((p) => p.basliklar.some((b) => b.id === pbId)).id, planBaslikId: pbId, yer: "عمان", metin: "تطور أضيف في العرض الكلاسيكي", kaynakTuru: "diger", kaynakAdi: "", tarih: new Date().toISOString() });
    localStorage.setItem(K, JSON.stringify(k));
    localStorage.setItem(K + "-iz", String(Date.now()));
  }, [K, g.id, pb.id, muhabir.id]);
  await bekle(p, ESIT + 800);
  ok((await gSatir.innerText()).includes("نص من العرض الكلاسيكي"), "kayıttaki değişiklik satıra yansıdı: " + (await gSatir.innerText()));
  const yeniSatir = ed.locator("p[data-bag='g:g-klasik-1']");
  ok((await yeniSatir.count()) === 1 && (await yeniSatir.innerText()).includes("عمان / تطور أضيف"), "klasikte eklenen gelişme başlığının altına girdi");
  ok((await yeniSatir.getAttribute("data-sb-tanim")) === "gelisme", "bağlı satırın etiketi bağından (kısa şehirli satır PKG sanılmadı)");
  const sira = await ed.evaluate((el, pbId) => [...el.children].map((x) => x.getAttribute("data-bag") || "").filter((x) => x.includes(pbId) || x === "g:g-klasik-1"), pb.id);
  ok(sira.indexOf("g:g-klasik-1") < sira.findIndex((x) => x.startsWith("m:")), "gelişme muhabirden önce: " + sira.join(","));
  d = await kayit(p);
  ok(d.gelismeler.filter((x) => x.id === "g-klasik-1").length === 1 && !d.gelismeler.some((x) => x.planId === plan.id && x.metin.includes("نص من العرض") && x.id !== g.id), "yansıma kayıt çoğaltmadı");

  // 5. Satırı sil → gelişme silinir; geri al → aynı kimlikle döner
  await yeniSatir.click({ clickCount: 3 });
  await p.keyboard.press("Backspace");
  await p.keyboard.press("Backspace");
  await ed.locator("h3").first().click();
  await bekle(p, ESIT);
  ok(!(await kayit(p)).gelismeler.some((x) => x.id === "g-klasik-1"), "satır silinince gelişme silindi");
  await yeniSatir.page().keyboard.press("Control+z");
  await ed.locator("h3").first().click();
  await bekle(p, ESIT);
  ok((await kayit(p)).gelismeler.some((x) => x.id === "g-klasik-1"), "geri al satırı ve gelişmeyi döndürdü");

  // 6. Muhabir başka yerde çıkarıldı → satırı gider
  await p2.evaluate(([K, pbId, kisiId]) => {
    const k = JSON.parse(localStorage.getItem(K));
    for (const p of k.planlar) for (const b of p.basliklar) if (b.id === pbId) b.muhabirler = b.muhabirler.filter((m) => m.kisiId !== kisiId);
    localStorage.setItem(K, JSON.stringify(k));
    localStorage.setItem(K + "-iz", String(Date.now()));
  }, [K, pb.id, muhabir.id]);
  await bekle(p, ESIT + 800);
  ok((await ed.locator(`p[data-bag='m:${pb.id}:${muhabir.id}']`).count()) === 0, "çıkarılan muhabirin satırı gitti");

  // 7. Dünden kalan (dokunulmamış) ve eşi olmayan satır kayıt açmaz; yarım yazılan başlık havuza girmez
  const havuzOnce = (await kayit(p)).basliklar.length;
  await ed.locator("h3").last().click();
  await p.keyboard.press("End");
  await p.keyboard.press("Enter");
  await p.locator("[data-sb-bicim=tur]").selectOption("h3");
  await p.keyboard.type("ملف");
  await bekle(p, ESIT);
  ok((await kayit(p)).basliklar.length === havuzOnce, "imleç başlıktayken başlık açılmadı");
  await p.keyboard.press("Control+z");

  // 8. Kopyala-yapıştır çift kayıt açmaz (kullanıcı): kopya düz metin kalır; değiştirilince yeni gelişme olur.
  await bekle(p, ESIT);
  const gKopya = ed.locator("p[data-bag^='g:']").first();
  const gMetni = (await gKopya.innerText()).trim();
  const gSay = async () => (await kayit(p)).gelismeler.filter((g) => g.planId === plan.id).length;
  const once = await gSay();
  await gKopya.click({ clickCount: 3 });
  await p.keyboard.press("Control+c");
  await ed.locator("p[data-bag^='g:']").last().click();
  await p.keyboard.press("End");
  await p.keyboard.press("Enter");
  await p.keyboard.press("Control+v");
  await p.keyboard.press("Escape");
  await ed.locator("h3").first().click();
  await bekle(p, ESIT + 500);
  ok((await gSay()) === once, `kopyala-yapıştır yeni gelişme açmadı (${once} → ${await gSay()})`);
  ok((await ed.locator("p", { hasText: gMetni }).count()) === 2, "kopya belgede duruyor");
  ok((await ed.locator("p[data-bag^='g:']", { hasText: gMetni }).count()) === 1, "kopya bağsız, aslı bağlı");
  const kopya = ed.locator("p:not([data-bag])", { hasText: gMetni });
  await kopya.click();
  await p.keyboard.press("End");
  await p.keyboard.type(" نسخة معدلة");
  await p.keyboard.press("Escape");
  await ed.locator("h3").first().click();
  await bekle(p, ESIT + 500);
  ok((await gSay()) === once + 1, "değiştirilen kopya yeni gelişme oldu");

  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
