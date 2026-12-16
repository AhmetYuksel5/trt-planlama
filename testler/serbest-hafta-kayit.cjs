// Weekly serbest belgesinde bağlar elle (kullanıcı: bağları elle yapalım, düğmeyle kayda dönüştürsün). Gün başlığının
// altına yazılan dosya ve gelişme kendiliğinden kayda geçmez; imlecin satırındaki düğmeyle kalem (üstündeki dosyayla
// birlikte) ve muhabir kaydedilir; kayıtlı kalem "Kaydı güncelle"yle; kayıttaki değişiklik satıra yazılmaz.
// Kural src/ekranlar/haftalik/SerbestHaftaKayit.ts.
const { chromium } = require(process.env.PW || "playwright");
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
const HF = "hf-gelecek";
const bekle = (p, ms) => p.waitForTimeout(ms);
const kayit = (p) => p.evaluate((K) => JSON.parse(localStorage.getItem(K)), K);
const hafta = (d) => d.haftalik.find((h) => h.id === HF);

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(e.message));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await bekle(p, 2500); };
  await p.goto(B + "surum.json");
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-hf-gorunum", "serbest"); });
  await git(`#/haftalik/${HF}`);
  const ed = p.locator("[data-sb-duzenleyici]");
  let d = await kayit(p);
  const kOnce = hafta(d).kalemler.length;
  const gun = await ed.locator("h4").first().getAttribute("data-gun");
  const muhabir = d.kisiler.find((k) => k.birim === "muhabir" && !k.pasif && k.ad?.ar);

  // 1. Günün altına yazılan dosya ve gelişme kendiliğinden kayda geçmez.
  await ed.locator("h4").first().click();
  await p.keyboard.press("End");
  await p.keyboard.press("Enter");
  await p.locator("[data-sb-bicim=tur]").selectOption("h3");
  await p.keyboard.type("ملف أسبوعي يدوي");
  await p.keyboard.press("Enter");
  await p.locator("[data-sb-bicim=tur]").selectOption("p");
  await p.keyboard.type("إسطنبول / بند أسبوعي مكتوب باليد في الملف");
  await bekle(p, 3500);
  d = await kayit(p);
  ok(hafta(d).kalemler.length === kOnce, "yazılan gelişme kendiliğinden kalem olmadı");

  // 2. Düğmeyle kalem, üstündeki dosyayla birlikte.
  ok((await ed.locator("[data-sb-kaydet=gelisme]").count()) === 1, "imlecin satırında Kalem olarak kaydet");
  await ed.locator("[data-sb-kaydet=gelisme]").click();
  await bekle(p, 600);
  d = await kayit(p);
  const k = hafta(d).kalemler.find((x) => x.metin === "بند أسبوعي مكتوب باليد في الملف");
  const dosya = d.basliklar.find((x) => x.ad === "ملف أسبوعي يدوي");
  ok(!!k && !!dosya && k.baslikId === dosya.id && k.yer === "إسطنبول" && (!gun || k.tarih === gun), "kalem gününe ve dosyasına kaydedildi");
  ok((await ed.locator(`p[data-bag='kg:${k?.id}']`).count()) === 1 && (await ed.locator(`h3[data-bag='d:${dosya?.id}']`).count()) === 1, "satırlar kayda bağlandı");

  // 3. Muhabir satırı dosyanın o günkü muhabiri.
  await p.keyboard.press("End");
  await p.keyboard.press("Enter");
  await p.keyboard.type("المراسلون");
  await p.keyboard.press("Enter");
  await p.keyboard.type(`إسطنبول / ${muhabir.ad.ar.trim()}`);
  await bekle(p, 400);
  const mD = ed.locator("[data-sb-kaydet=muhabir]");
  ok((await mD.count()) === 1, "muhabir satırında Muhabiri kaydet");
  if (await mD.count()) {
    await mD.click();
    await bekle(p, 600);
    d = await kayit(p);
    const db = (hafta(d).dosyaBilgileri ?? []).find((x) => x.baslikId === dosya?.id && x.tarih === k?.tarih);
    ok(!!db?.muhabirler.some((m) => m.kisiId === muhabir.id), "muhabir dosyaya kaydedildi");
  }

  // 4. Kayıtlı kalemi değiştir: Kaydı güncelle.
  await ed.locator(`p[data-bag='kg:${k?.id}']`).click();
  await p.keyboard.press("End");
  await p.keyboard.type(" محدث");
  await bekle(p, 400);
  ok((await ed.locator("[data-sb-kaydet=guncelle]").count()) === 1, "değişen kalem satırında Kaydı güncelle");
  await ed.locator("[data-sb-kaydet=guncelle]").click();
  await bekle(p, 600);
  d = await kayit(p);
  ok(hafta(d).kalemler.find((x) => x.id === k?.id)?.metin === "بند أسبوعي مكتوب باليد في الملف محدث", "Kaydı güncelle kaleme yazdı");

  // 5. Kayıttaki değişiklik satıra yazılmaz.
  await p.goto(B + "surum.json");
  await p.evaluate(([K, HF, id]) => { const x = JSON.parse(localStorage.getItem(K)); x.haftalik.find((h) => h.id === HF).kalemler.find((y) => y.id === id).metin = "تغيير من مكان آخر"; localStorage.setItem(K, JSON.stringify(x)); }, [K, HF, k?.id]);
  await git(`#/haftalik/${HF}`);
  ok(((await ed.locator(`p[data-bag='kg:${k?.id}']`).innerText().catch(() => "")) || "").includes("محدث"), "kayıttaki değişiklik satıra yazılmadı");

  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
