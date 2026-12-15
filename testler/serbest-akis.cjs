// Serbest belgede tanıma akışı (kullanıcı: başlığa "Başlık" yazmaya gerek yok; bir başlığı tanıdıktan sonra
// ondan sonra geleceklerin türü belli, kuralı bağlamdan kur): bölüm başlığı bölümün türünü verir; gündem
// başlığının altında gelişmeler, muhabirler, PKG'ler sırayla. Adlar kurgusal.
const { chromium } = require(process.env.PW || "playwright");
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const ADRES = "http://localhost:4173/";
const K = "trt-planlama-v25";
const bekle = (p, ms) => p.waitForTimeout(ms);

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(e.message));
  await p.goto(ADRES);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl2"); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-nd-gorunum", "serbest"); });
  for (let i = 0; i < 2; i++) {
    await p.goto("about:blank");
    await p.goto(ADRES + "#/nextday/yarin");
    await bekle(p, 2200);
  }
  const d = await p.evaluate((K) => JSON.parse(localStorage.getItem(K)), K);
  const muhabir = d.kisiler.find((k) => k.birim === "muhabir" && !k.pasif && k.ad?.ar).ad.ar.trim();
  const ed = p.locator("[data-sb-duzenleyici]");
  await ed.click();
  await p.keyboard.press("Control+End");
  await p.keyboard.press("Enter");
  const tur = (x) => p.locator("[data-sb-bicim=tur]").selectOption(x);
  const satir = async (metin, bicim = "p") => {
    await tur(bicim);
    await p.keyboard.type(metin);
    await p.keyboard.press("Escape");
    await p.keyboard.press("Enter");
  };
  // A: gündem başlığı → gelişme (kısa, şehirle başlasa da), muhabir, PKG, uzun cümle yine gelişme
  await satir("الأحداث الإخبارية", "h2");
  await satir("ملف الاختبار الأول", "h3");
  await satir("أنقرة / الوزير يزور");
  await satir("إسطنبول / " + muhabir);
  await satir("أنقرة / تقرير قصير");
  await satir("بغداد / عقد البرلمان جلسة طارئة لمناقشة الموازنة العامة وسط خلافات حادة");
  // B: takip bölümü → gelişme; "PKG" yazılıysa PKG
  await satir("متابعات", "h2");
  await satir("القاهرة / مصر تستضيف منتدى");
  await satir("القاهرة / تقرير عن المنتدى PKG");
  // C: canlı bölümü → satır tanınmaz
  await satir("مباشر", "h2");
  await satir("غزة / تغطية مباشرة / " + muhabir);
  // D: canlıdan sonra yazılan başlık gündeme döndürür; "المراسلون" listesinde kayıtsız ad da muhabir
  await satir("ملف الاختبار الثاني", "h3");
  await satir("دمشق / خبر قصير");
  await satir("المراسلون");
  await satir("بيروت / اسم غير مسجل");
  await bekle(p, 400);

  const tanim = (metin) => ed.locator("p, h2, h3", { hasText: metin }).last().getAttribute("data-sb-tanim");
  ok((await tanim("ملف الاختبار الأول")) === "baslik", "başlık tanındı");
  const etiket = await ed.locator("h3", { hasText: "ملف الاختبار الأول" }).evaluate((el) => [el.getAttribute("data-sb-etiket"), getComputedStyle(el, "::before").content]);
  ok(etiket[0] === null && etiket[1] === "none", "başlığa etiket yok: " + etiket.join(" "));
  ok((await tanim("الوزير يزور")) === "gelisme", "başlıktan sonra kısa şehirli satır gelişme (PKG değil)");
  ok((await tanim("إسطنبول / " + muhabir)) === "muhabir", "muhabir");
  ok((await tanim("تقرير قصير")) === "pkg", "muhabirden sonra kısa satır PKG");
  ok((await tanim("عقد البرلمان")) === "gelisme", "PKG'den sonra uzun cümle yeni gelişme");
  ok((await tanim("مصر تستضيف منتدى")) === "gelisme", "takip bölümünde gelişme");
  ok((await tanim("تقرير عن المنتدى PKG")) === "pkg", "takip bölümünde PKG yazılı satır PKG");
  ok((await tanim("تغطية مباشرة")) === null, "canlı bölümünde satır tanınmaz");
  ok((await tanim("ملف الاختبار الثاني")) === "baslik", "canlıdan sonra başlık");
  ok((await tanim("خبر قصير")) === "gelisme", "başlık gündeme döndürdü: gelişme");
  ok((await tanim("اسم غير مسجل")) === "muhabir", "المراسلون listesinde kayıtsız ad muhabir");
  ok((await ed.locator("p", { hasText: "اسم غير مسجل" }).locator(".sb-bilinmeyen").count()) === 1, "kayıtsız ad işaretli");
  ok((await ed.locator("p.sb-pkg-oneri", { hasText: "مصر تستضيف" }).count()) === 0, "takip satırında ✓ yok");
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
