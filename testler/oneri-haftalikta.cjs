// Haftalık gündeme eklenen öneri "Değerlendirme" değil "Haftalık plana eklendi" görünür; kalemi
// reddedilince ya da gündemde değilken değerlendirme etiketi kalır (kullanıcı).
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(1400); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/");
  const id = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.durum !== "kesinlesti") || d.haftalik[0];
    const kalem = h.kalemler.find((x) => x.oneriId && x.karar !== "ret");
    const o = d.oneriler.find((x) => x.id === kalem.oneriId);
    o.durum = "degerlendiriliyor"; delete o.arsiv;
    localStorage.setItem(k, JSON.stringify(d));
    return o.id;
  }, K);
  const rozet = async () => { await git("#/oneriler/" + id); return p.locator("main").innerText(); };
  let m = await rozet();
  ok(m.includes("Haftalık plana eklendi"), "gündemdeki öneri: Haftalık plana eklendi");
  await p.evaluate(([k, i]) => { const d = JSON.parse(localStorage.getItem(k)); for (const h of d.haftalik) for (const x of h.kalemler) if (x.oneriId === i) x.karar = "ret"; localStorage.setItem(k, JSON.stringify(d)); }, [K, id]);
  m = await rozet();
  ok(!m.includes("Haftalık plana eklendi") && m.includes("Değerlendirme"), "kalemi reddedilince Değerlendirme");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
