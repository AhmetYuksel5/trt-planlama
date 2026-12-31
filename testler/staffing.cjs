// Staffing postasından Next Day ekibi: kurgusal posta (ornek.ts → staffingOrnegi) yarının planına şerit, önizleme, ekibe yazış.
const { chromium } = require(process.env.PW);
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const hatalar = [];
  for (const [dil, gen] of [["tr", 1440], ["ar", 390]]) {
    const p = await b.newPage({ viewport: { width: gen, height: 900 } });
    p.on("pageerror", (e) => hatalar.push(String(e)));
    const veri = () => p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
    await p.goto(B);
    await p.evaluate(() => localStorage.clear());
    await p.goto(B);
    await p.evaluate((d) => { localStorage.setItem("trt-planlama-oturum", "pl2"); localStorage.setItem("trt-planlama-dil", d); }, dil);
    await p.goto("about:blank");
    await p.goto(B + "#/nextday/nd-yarin");
    // Makine doluyken açılış 0,8 saniyeyi geçiyor: şerit gelene dek beklenir.
    await p.locator("[data-staffing-seridi]").first().waitFor({ timeout: 8000 }).catch(() => {});
    ok((await p.locator("[data-staffing-seridi]").count()) === 1, `${dil}: yarının planında staffing şeridi`);
    // Postası olmayan eski demo kaydı (özellikten önce kurulmuş): açılış işi postayı ekliyor.
    await p.evaluate(() => {
      const v = JSON.parse(localStorage.getItem("trt-planlama-v25"));
      v.postaMesajlari = v.postaMesajlari.filter((m) => !m.id.startsWith("pm-staffing"));
      localStorage.setItem("trt-planlama-v25", JSON.stringify(v));
      localStorage.setItem("trt-planlama-v25-iz", String(Date.now()));
    });
    await p.goto("about:blank");
    await p.goto(B + "#/nextday/nd-yarin");
    await p.waitForTimeout(1500);
    ok((await p.locator("[data-staffing-seridi]").count()) === 1, `${dil}: eski demo kaydında da şerit (postayı açılış işi ekliyor)`);
    await p.goto("about:blank");
    await p.goto(B + "#/nextday/nd-bugun");
    await p.waitForTimeout(500);
    ok((await p.locator("[data-staffing-seridi]").count()) === 0, `${dil}: başka günün planında şerit yok`);
    // Kartı yalnız Arapça adlı kişi (kullanıcı: kısa kayıtlı ad): ekibe yazılınca Latin adı postadaki/rotadaki tam ad.
    const nd1Ar = await p.evaluate(() => {
      const v = JSON.parse(localStorage.getItem("trt-planlama-v25"));
      const k = v.kisiler.find((x) => x.id === "nd1");
      k.ad = { ar: k.ad.ar, tr: k.ad.ar, en: k.ad.ar };
      localStorage.setItem("trt-planlama-v25", JSON.stringify(v));
      localStorage.setItem("trt-planlama-v25-iz", String(Date.now()));
      return k.ad.ar;
    });
    await p.goto("about:blank");
    await p.goto(B + "#/nextday/nd-yarin");
    await p.waitForTimeout(600);
    await p.locator("[data-staffing-ac]").click();
    await p.waitForTimeout(400);
    const gorevler = await p.locator("[data-staffing-gorev]").evaluateAll((l) => l.map((x) => x.dataset.staffingGorev));
    ok(["sunucu", "yapimciSef", "bultenYapimcisi", "tercuman", "muhabirMasasi"].every((g) => gorevler.includes(g)), `${dil}: postadaki görevler önizlemede (${gorevler})`);
    ok(!gorevler.some((g) => !["sunucu", "yapimciSef", "bultenYapimcisi", "tercuman", "muhabirMasasi"].includes(g)), `${dil}: eşlemesi olmayan grup (Output Producer, SCRIPT EDITOR) girmiyor`);
    const satirlar = await p.locator("[data-staffing-satir]").count();
    ok(satirlar === 6, `${dil}: program satırı ve izinli (OFF) girmiyor, 6 satır (${satirlar})`);
    // Tam ad birebir (kullanıcı: Türkçe tam ad belli, benzetme yok): kayıtta olmayan ad ve kartı yalnız Arapça adlı kişi eşleşmiyor.
    ok((await p.locator('[data-staffing-satir][data-eslesti="0"]').count()) === 2, `${dil}: kayıtta olmayan ad ve yalnız Arapça adlı kayıt eşleşmiyor`);
    ok((await p.locator('[data-staffing-satir][data-eslesti="0"] input[type=checkbox]').first().isDisabled()), `${dil}: eşleşmeyen satır işaretlenemiyor`);
    const tasma = await p.evaluate(() => Math.max(document.documentElement.scrollWidth, ...[...document.querySelectorAll("dialog[open]")].map((d) => d.scrollWidth - d.clientWidth + document.documentElement.clientWidth)) - document.documentElement.clientWidth);
    ok(tasma <= 0, `${dil}: ${gen} pikselde taşma yok (${tasma})`);
    // Görevin seçeneklerinde yalnız o görevin kuralına uyanlar: sunucu satırında sunucular.
    const sunucuSecenek = await p.locator('[data-staffing-gorev="sunucu"] select option').evaluateAll((l) => l.map((x) => x.value).filter((x) => x && x !== "__tumu"));
    const kisiler0 = (await veri()).kisiler;
    ok(sunucuSecenek.length > 0 && sunucuSecenek.every((id) => kisiler0.find((k) => k.id === id)?.gorev === "sunucu"), `${dil}: sunucu satırında yalnız sunucular (${sunucuSecenek.length})`);
    // Kayıtta olmayan ad elle seçiliyor: öğrenilecek.
    const satirAdi = (a) => p.locator("[data-staffing-satir]").filter({ has: p.locator(".staffing-posta bdi", { hasText: a }) }).locator("select");
    const bos = satirAdi("Kerem");
    const elle = await bos.locator("option").nth(1).getAttribute("value");
    await bos.selectOption(elle);
    // Yalnız Arapça adlı kişi bir kez elle seçilir; kartına Türkçe tam adı yazılır, sonra birebir eşleşir.
    await satirAdi("Mustafa").selectOption("nd1");
    await p.locator("[data-staffing-yaz]").click();
    await p.waitForTimeout(500);
    const ogrenilen = (await veri()).staffingEslesmeleri ?? {};
    ok(ogrenilen["s2:kerem tunali"] === elle, `${dil}: elle seçilen kişi kaydedildi`);
    // İşaretli her satırın seçimi kaydedilir (kullanıcı: yaptığım seçenekleri kaydet), sistemin bulup onaylanan da.
    ok(ogrenilen["s2:mustafa karam"] === "nd1" && ogrenilen["s2:yousef khatib"] === "pr6" && Object.keys(ogrenilen).every((k) => k.startsWith("s2:")), `${dil}: işaretli satırların seçimi kaydedildi`);
    const plan = (await veri()).planlar.find((x) => x.id === "nd-yarin");
    ok(plan.ekip.some((e) => e.kisiId === elle && e.gorev === "bultenYapimcisi"), `${dil}: elle seçilen ekipte`);
    const uye = (id) => plan.ekip.find((e) => e.kisiId === id);
    ok(uye("pr6")?.gorev === "sunucu" && uye("pr6")?.vardiya === "03:00", `${dil}: sunucu GMT vardiyayla (06.00 İstanbul → 03G)`);
    ok(uye("nd1")?.gorev === "yapimciSef" && uye("nd1")?.vardiya === "04:00", `${dil}: EP yapım şefi 04G`);
    await p.waitForTimeout(400);
    const nd1 = (await veri()).kisiler.find((k) => k.id === "nd1");
    ok(/[A-Za-z]/.test(nd1.ad.tr), `${dil}: yalnız Arapça adlı kişinin kartına Latin ad yazıldı (${nd1.ad.tr})`);
    // Arapça tam ad yapay zekadan (demoda sabit ek), kayıtlı kısa ad başta.
    ok(nd1.ad.ar.startsWith(nd1Ar) && nd1.ad.ar.length > nd1Ar.length, `${dil}: Arapça kısa ad tamamlandı (${nd1.ad.ar})`);
    ok(nd1.planAdi === "ad", `${dil}: ekip satırında kısa ad (Planda: ad)`);
    ok(uye("nd4")?.gorev === "bultenYapimcisi" && uye("ou6")?.gorev === "tercuman", `${dil}: PE, tercüman yerinde`);
    ok(uye("nd2")?.gorev === "muhabirMasasi" && uye("nd2")?.vardiya === "04:00", `${dil}: قسم المراسلين postanın NEWSDESK satırından`);
    ok(!plan.ekip.some((e) => e.kisiId === "pl3" && e.gorev === "muhabirMasasi"), `${dil}: PLANNING grubu قسم المراسلين'e girmiyor`);
    ok(!uye("pl2") && !uye("ou1"), `${dil}: OFF ve eşlemesiz grup ekipte yok`);
    ok(plan.ekip.filter((e) => e.gorev === "sunucu").length === 1, `${dil}: postadaki görevin eski ekibi değişti`);
    ok(plan.staffingPosta?.startsWith("pm-staffing-"), `${dil}: posta işaretlendi`);
    ok((await p.locator("[data-staffing-seridi]").count()) === 0, `${dil}: yazınca şerit kalkıyor`);
    // Kayıtta yalnız Arapça adı olan kişi (geçmiş plan yüklemesi) artık tahminle eşleşmiyor (benzetme yanlış kişi getiriyordu).
    await p.evaluate(() => {
      const v = JSON.parse(localStorage.getItem("trt-planlama-v25"));
      for (const [id, ad] of [["ou6", "رشا حمدان"], ["pr6", "يوسف الخطيب"]]) v.kisiler.find((k) => k.id === id).ad = ad;
      delete v.planlar.find((x) => x.id === "nd-yarin").staffingPosta;
      localStorage.setItem("trt-planlama-v25", JSON.stringify(v));
      localStorage.setItem("trt-planlama-v25-iz", String(Date.now()));
    });
    await p.goto("about:blank");
    await p.goto(B + "#/nextday/nd-yarin");
    await p.waitForTimeout(800);
    await p.locator("[data-staffing-ac]").click();
    await p.waitForTimeout(400);
    // Kartı sonradan yalnız Arapça adlı olsa da kayıtlı seçim gelir (bir dahakine kayıtlı çıkart).
    ok((await p.locator('[data-staffing-satir][data-eslesti="0"]').count()) === 0 && (await satirAdi("Yousef").inputValue()) === "pr6", `${dil}: kayıtlı seçimler bir dahakine geldi`);
    ok((await satirAdi("Mustafa").inputValue()) === "nd1", `${dil}: kartına Türkçe adı yazılan kişi birebir eşleşiyor`);
    const ogr = p.locator('[data-staffing-satir][data-ogrenildi="1"]');
    ok((await ogr.count()) >= 1 && (await satirAdi("Kerem").inputValue()) === elle, `${dil}: öğrenilen ad bir dahaki postada seçili geliyor`);
    await p.close();
  }
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
