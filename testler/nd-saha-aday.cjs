// Saha görevli öneri Next Day'in öneri adaylarında yok (kullanıcı: bunlar Stok'tan takip edilecek).
// Kural src/oneriPlanlari.ts → gelismeOneriAdaylari; ekran "Önerilerden al" (nextday/Formlar.tsx → OneridenAl).
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(e.message));
  const adaylar = async () => {
    await p.goto("about:blank");
    await p.goto(B + "#/nextday/nd-yarin");
    await p.waitForTimeout(2200);
    const ac = p.locator("[data-oneriden-al-ac]:not([disabled])").first();
    if (!(await ac.count())) return [];
    // Düğme kapalı bölümün içinde olabilir: önce bölümü aç.
    await ac.evaluate((x) => { for (let y = x.closest("details"); y; y = y.parentElement?.closest("details")) y.open = true; x.click(); });
    await p.waitForTimeout(500);
    return p.$$eval("[data-oneriden-al]", (a) => a.map((x) => x.dataset.oneridenAl));
  };
  await p.goto(B + "surum.json");
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-nd-gorunum", "klasik"); });
  const once = await adaylar();
  ok(once.length > 0, `Next Day'de öneri adayları var (${once.length})`);
  const id = once[0];
  await p.goto(B + "surum.json");
  await p.evaluate(([K, id]) => {
    const d = JSON.parse(localStorage.getItem(K));
    const o = d.oneriler.find((x) => x.id === id);
    o.sahaGerekli = true;
    o.saha = { mekan: "مخيم", uzaklikKm: 40, baslangic: o.hedefTarih ?? "2026-12-18", bitis: o.hedefTarih ?? "2026-12-20", paketler: [1, 2, 3, 4].map((i) => ({ strap: "قصة " + i })) };
    localStorage.setItem(K, JSON.stringify(d));
  }, [K, id]);
  const sonra = await adaylar();
  ok(!sonra.includes(id), "saha görevli öneri adaylardan çıktı");
  ok(sonra.length === once.length - 1, `öbür adaylar yerinde (${once.length} → ${sonra.length})`);
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
