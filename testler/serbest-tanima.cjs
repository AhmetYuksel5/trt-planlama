// Serbest belgede satır tanıma ve otomatik tamamlama (kullanıcı: serbest yazım planın öbür öğeleriyle koordineli;
// altı çizili başlık başlık, "muhabir /" muhabir, "şehir /" paket; tamamlama). PKG kendiliğinden açılmaz.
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
  p.on("dialog", (d) => d.accept());
  await p.goto(ADRES);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl2"); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-nd-gorunum", "serbest"); });
  const git = async (h) => { await p.goto("about:blank"); await p.goto(ADRES + h); await bekle(p, 1800); };
  await git("#/nextday/yarin");
  let d = await kayit(p);
  const muhabir = d.kisiler.find((k) => k.birim === "muhabir" && !k.pasif && k.ad?.ar);
  const ad = muhabir.ad.ar.trim();
  const once = { g: d.gelismeler.length, p: d.paketler.length, b: d.basliklar.length };

  const ed = p.locator("[data-sb-duzenleyici]");
  const sonSatirlar = (n) => ed.evaluate((el, n) => [...el.children].filter((x) => x.textContent.trim()).slice(-n).map((x) => x.getAttribute("data-sb-tanim") || "-"), n);
  await ed.click();
  await p.keyboard.press("Control+End");
  await p.keyboard.press("Enter");
  await p.locator("[data-sb-bicim=tur]").selectOption("h3");
  await p.keyboard.type("ملف اختبار التعرف");
  await p.keyboard.press("Enter");
  await p.locator("[data-sb-bicim=tur]").selectOption("p");
  // Kalın yer biçimi bir sonraki satıra taşınmasın diye düz yazılır.
  await p.keyboard.type("إسطنبول / تطور طويل جدا في هذا الملف يتحدث عن أمور كثيرة ومهمة للغاية");
  await p.keyboard.press("Enter");
  await p.keyboard.type(ad + " /");
  await p.keyboard.press("Escape");
  await p.keyboard.press("Enter");
  await p.keyboard.type("إسطنبول / تقرير قصير");
  await p.keyboard.press("Escape");
  await p.keyboard.press("Enter");
  await p.keyboard.type("أنقرة / عنوان التقرير / اسم مجهول");
  await bekle(p, 300);
  ok(JSON.stringify(await sonSatirlar(5)) === JSON.stringify(["baslik", "gelisme", "muhabir", "pkg", "pkg"]), "başlık, gelişme, muhabir, PKG tanındı: " + (await sonSatirlar(5)).join(","));
  ok((await ed.locator(".sb-bilinmeyen").count()) === 1 && (await ed.locator(".sb-bilinmeyen").innerText()).includes("اسم مجهول"), "kayıtta olmayan ad işaretli");
  // Etiketler varsayılan gizli (kullanıcı: kalabalık yapmasın); belgede 1,5 sn basılı tutunca görünür, bırakınca gider.
  const etiketi = () => ed.evaluate((el) => getComputedStyle([...el.children].filter((x) => x.textContent.trim()).at(-1), "::before").content);
  ok(!(await etiketi()).includes("PKG"), "etiket varsayılan gizli: " + (await etiketi()));
  // Son satırın üstünde (imleç zaten orada; sonraki adımlar oradan yazar), görünür alanda.
  const sonP = ed.locator("p").last();
  await sonP.scrollIntoViewIfNeeded();
  const kutu = await sonP.boundingBox();
  await p.mouse.move(kutu.x + kutu.width / 2, kutu.y + kutu.height / 2);
  await p.mouse.down();
  await bekle(p, 800);
  ok(!(await etiketi()).includes("PKG"), "kısa basışta açılmadı");
  await bekle(p, 1000);
  ok((await etiketi()).includes("PKG"), "basılı tutunca satırın başında etiket: " + (await etiketi()));
  await p.mouse.up();
  await bekle(p, 1000);
  ok((await etiketi()).includes("PKG"), "bırakınca bir süre görünür");
  await bekle(p, 4000);
  ok(!(await etiketi()).includes("PKG"), "sonra yeniden gizlendi");
  ok((await ed.locator("[data-sb-pkg-onayla]").count()) >= 1, "PKG önerisinin ✓'si etiketler gizliyken de görünür");
  await p.keyboard.press("End");

  // Altı çizili satır başlık (kurumun biçimi)
  await p.keyboard.press("Enter");
  await p.locator("[data-sb-bicim=alti]").click();
  await p.keyboard.type("عنوان مسطر");
  await bekle(p, 200);
  ok((await sonSatirlar(1))[0] === "baslik", "altı çizili satır başlık");
  await p.locator("[data-sb-bicim=alti]").click();

  // Elle tür: gelişme satırını PKG yap; çubukta tanınan tür görünüyor
  const gelismeSatiri = ed.locator("p", { hasText: "تطور طويل جدا" });
  await gelismeSatiri.click();
  const secim = p.locator("[data-sb-satir-turu]");
  ok((await secim.locator("option").first().innerText()).includes("Gelişme"), "çubukta tanınan tür: " + (await secim.locator("option").first().innerText()));
  await secim.selectOption("pkg");
  await bekle(p, 1200);
  ok((await gelismeSatiri.getAttribute("data-sb-tanim")) === "pkg" && (await gelismeSatiri.getAttribute("data-sb-elle")) !== null, "elle seçilen tür uygulandı");
  await git("#/nextday/yarin");
  ok((await ed.locator("p", { hasText: "تطور طويل جدا" }).getAttribute("data-tanim")) === "pkg", "elle tür belgeyle saklandı");
  await ed.locator("p", { hasText: "تطور طويل جدا" }).click();
  await p.locator("[data-sb-satir-turu]").selectOption("");
  await bekle(p, 300);
  ok((await ed.locator("p", { hasText: "تطور طويل جدا" }).getAttribute("data-sb-tanim")) === "gelisme", "otomatiğe dönünce yine gelişme");

  // Tamamlama: adın başı → kişi önerisi, Enter ile "ad / "
  await ed.locator("p", { hasText: "عنوان مسطر" }).click();
  await p.keyboard.press("End");
  await p.keyboard.press("Enter");
  if (await p.locator("[data-sb-bicim=alti].etkin").count()) await p.locator("[data-sb-bicim=alti]").click();
  await p.keyboard.type(ad.slice(0, 3));
  await bekle(p, 200);
  const liste = p.locator("[data-sb-tamamlama]");
  ok((await liste.count()) === 1 && (await liste.locator("[data-sb-oneri=kisi]", { hasText: ad }).count()) >= 1, "kişi önerildi");
  // Önerinin sırası: aynı başlangıçlı başka kişi olabilir; doğru adı seçmek için tıklanır.
  await liste.locator("[data-sb-oneri=kisi]", { hasText: ad }).first().click();
  await bekle(p, 200);
  const satir = ed.locator("p").filter({ hasText: /\S/ }).last();
  // Satırın metni (imlecin satırındaki "… kaydet" düğmesi metin değil).
  const satirMetni = await satir.evaluate((x) => { const k = x.cloneNode(true); k.querySelectorAll("[data-sb-kaydet]").forEach((y) => y.remove()); return k.textContent.trim(); });
  ok(satirMetni === ad + " /", "seçilen ad yazıldı, arkasına ' / ': " + satirMetni);
  ok((await satir.getAttribute("data-sb-tanim")) === "muhabir", "tamamlanan satır muhabir");
  ok((await liste.count()) === 0, "seçince liste kapandı");

  // Şehir önerisi ve Esc
  await p.keyboard.press("Enter");
  await p.keyboard.type("إسط");
  await bekle(p, 200);
  ok((await liste.locator("[data-sb-oneri=sehir]", { hasText: "إسطنبول" }).count()) === 1, "şehir önerildi");
  await p.keyboard.press("Escape");
  ok((await liste.count()) === 0, "Esc kapattı");
  await p.keyboard.type("ن");
  ok((await liste.count()) === 0, "kapatılan öneri aynı parçada yeniden açılmadı");
  await p.keyboard.press("Enter");
  await p.keyboard.type("إسط");
  await bekle(p, 200);
  await p.keyboard.press("Enter");
  await bekle(p, 200);
  ok((await ed.locator("p").filter({ hasText: /\S/ }).last().innerText()).trim() === "إسطنبول /", "Enter öneriyi seçti");

  // Başlıkta başlık havuzu
  const havuz = d.basliklar.find((x) => x.aktif !== false && x.ad.length > 4);
  await p.keyboard.press("End");
  await p.keyboard.press("Enter");
  await p.locator("[data-sb-bicim=tur]").selectOption("h3");
  await p.keyboard.type(havuz.ad.slice(0, 3));
  await bekle(p, 200);
  ok((await liste.locator("[data-sb-oneri=baslik]").count()) >= 1, "başlıkta başlık havuzu önerildi");
  await p.keyboard.press("Escape");

  // Kayda yazmıyor (1. aşama)
  await bekle(p, 1200);
  d = await kayit(p);
  // PKG satırı paket açmaz (3. aşamada tek tıkla onaylanacak); başlık ve gelişme 2. aşamadan beri kayda geçiyor (serbest-bag.cjs).
  ok(d.paketler.length === once.p, "PKG satırı kendiliğinden paket açmadı");

  // Telefon: taşma yok, öneri ekranda
  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await git("#/nextday/yarin");
    await ed.locator("p").filter({ hasText: /\S/ }).last().click();
    await p.keyboard.press("End");
    await p.keyboard.press("Enter");
    await p.keyboard.type(ad.slice(0, 3));
    await bekle(p, 300);
    const kutu = await liste.boundingBox();
    ok(kutu && kutu.x >= 0 && kutu.x + kutu.width <= 390, `öneri ekranda (${dil})`);
    const tasma = await p.evaluate(() => Math.max(document.documentElement.scrollWidth, innerWidth) - 390);
    ok(tasma <= 1, `390px taşma yok (${dil}): ${tasma}`);
    await p.keyboard.press("Escape");
  }
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
