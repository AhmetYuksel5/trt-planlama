// Aylık olayda DATE TBC (kullanıcı: aylık planda günler bazen kesin değil, takdiri; başlangıç ve bitişin
// yanında seçenek, yer/başlangıç/bitiş/DATE TBC tek satırda dört kolon). Listede ve Weekly kaleminin notunda yazar.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const hatalar = [];
  for (const [w, h] of [[1400, 900], [390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    p.on("pageerror", (e) => hatalar.push(String(e)));
    await p.goto(B);
    await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
    await p.goto("about:blank"); await p.goto(B + "#/aylik"); await p.waitForTimeout(1300);
    await p.evaluate((k) => {
      const d = JSON.parse(localStorage.getItem(k));
      const a = d.aylik.find((x) => x.ay === new Date().toISOString().slice(0, 7) && x.olaylar?.some((o) => o.tur !== "gun"));
      const o = a.olaylar.find((x) => x.tur !== "gun");
      o.tarihTbc = true;
      localStorage.setItem(k, JSON.stringify(d));
      window.__tbc = o.id;
      localStorage.setItem("test-tbc", o.id);
    }, K);
    await p.goto("about:blank"); await p.goto(B + "#/aylik"); await p.waitForTimeout(1300);
    const id = await p.evaluate(() => localStorage.getItem("test-tbc"));
    ok((await p.locator(`[data-ay-olay="${id}"] [data-ay-tbc]`).count()) >= 1, `${w}: listede DATE TBC`);
    await p.locator(`[data-ay-olay="${id}"]`).first().click(); await p.waitForTimeout(600);
    const kutu = p.locator("[data-ay-tarih-tbc]");
    ok((await kutu.count()) === 1 && (await kutu.isChecked()), `${w}: formda DATE TBC işaretli`);
    ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) === 0, `${w}: yatay taşma yok`);
    if (w > 1000) {
      const kolon = await p.locator(".ay-tarih-satiri").evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(" ").length);
      ok(kolon === 4, "masaüstünde yer, başlangıç, bitiş, DATE TBC dört kolon");
    }
    await p.close();
  }
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
