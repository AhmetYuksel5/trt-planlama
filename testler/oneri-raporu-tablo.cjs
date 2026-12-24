// Haftalık öneri raporunun yeni düzeni (kullanıcı: tasarım ilkeleri sunumundaki önerilerin hepsi; huni yalnız
// gelen, plana giren, pakete dönen; karar bekleyen raporda yok; tablolar temiz, solda isimler):
// manşet ve dört sayılık şerit, açılır dikkat satırı, basamak çubuklu yol, Pareto, beş sütunlu muhabir tablosu
// (satıra basınca ayrıntı, göndermeyenler tek satırda), numaralı sonuç, kapalı ekler. 390 pikselde taşma yok.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const hata = [];
  for (const [w, dil] of [[1280, "tr"], [390, "tr"], [390, "ar"]]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    p.on("pageerror", (e) => hata.push(e.message));
    await p.goto(B); await p.waitForTimeout(600); await p.goto(B + "surum.json");
    await p.evaluate((dil) => { localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-dil", dil); }, dil);
    await p.goto(B + "#/oneri-raporu"); await p.waitForTimeout(1500);
    // Örnek önerilerin günü bugüne göre: haftanın bazı günlerinde kapanan son hafta boş kalıyordu. Öneriler o haftaya alınır.
    const hafta = await p.locator("select.girdi.yazdirma-gizle").first().inputValue();
    await p.evaluate((hafta) => {
      const k = "trt-planlama-v25", d = JSON.parse(localStorage.getItem(k));
      const g = new Date(hafta + "T09:00:00Z"); g.setUTCDate(g.getUTCDate() - 3);
      d.oneriler = d.oneriler.map((o) => ({ ...o, zaman: g.toISOString() }));
      localStorage.setItem(k, JSON.stringify(d));
    }, hafta);
    await p.goto("about:blank"); await p.goto(B + "#/oneri-raporu"); await p.waitForTimeout(1500);
    const e = `${dil}/${w}`;
    ok((await p.locator("[data-or-ozet] .or-serit-sayi").count()) === 4, `${e}: özet dört sayı`);
    ok(!(await p.locator("[data-or-ozet]").innerText()).match(/Karar bekleyen|بانتظار القرار/), `${e}: özette karar bekleyen yok`);
    ok((await p.locator("[data-or-adim]").count()) === 3, `${e}: yol üç aşama`);
    ok((await p.locator("[data-or-adim='2'].son").count()) === 1, `${e}: son aşama vurgulu`);
    for (const s of ["data-or-muhabirler", "data-or-masalar", "data-or-kaynaklar", "data-or-kanallar", "data-or-muhabir-onerileri"])
      ok((await p.locator(`table[${s}].or-matris`).count()) === 1, `${e}: ${s} tablo`);
    ok((await p.locator("[data-or-muhabirler] thead th").count()) === 5, `${e}: muhabir tablosu beş sütun`);
    ok((await p.locator("[data-or-pareto]").count()) === 1, `${e}: kimden geldiği`);
    ok((await p.locator("[data-or-sonuc] li").count()) >= 2, `${e}: numaralı sonuç`);
    ok((await p.locator("[data-or-ek]:not([open])").count()) === 3, `${e}: ekler kapalı`);
    ok((await p.locator("[data-or-muhabir-karti]").count()) === 0, `${e}: eski kişi kartları yok`);
    // Satıra basınca ayrıntı.
    await p.locator("[data-or-muhabir]").first().click();
    await p.waitForTimeout(200);
    ok((await p.locator("[data-or-muhabir-ayrinti]").count()) === 1, `${e}: satır ayrıntısı açılır`);
    // Göndermeyenler tek satırda, istenince adlar.
    const g = p.locator("[data-or-gondermeyenler]");
    ok((await g.count()) === 1 && !(await g.getAttribute("open")), `${e}: göndermeyenler kapalı tek satır`);
    const tasma = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(tasma <= 0, `${e}: taşma yok (${tasma})`);
    if (w < 800) {
      const kucuk = await p.evaluate(() => [...document.querySelectorAll(".or-dikkat summary, .or-ek-kutu > summary")].filter((x) => x.getBoundingClientRect().height < 43.5).length);
      ok(kucuk === 0, `${e}: açılırlar 44 px`);
    }
    await p.close();
  }
  ok(hata.length === 0, "sayfa hatası yok: " + hata.join(" | "));
  console.log(`oneri-raporu-tablo: ${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
