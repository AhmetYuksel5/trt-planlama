// Havuzda aynı adla iki dosya varken Weekly'den aktarılan kalem planda ikinci bir başlık açmaz, duran aynı adlı başlığa girer
// (kullanıcı: planda iki kez "الأجندة التركية").
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/", K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); p.setDefaultTimeout(8000);
  const hatalar = []; p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1500); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/nextday/yarin");
  const v = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const plan = [...d.planlar].sort((x, y) => y.tarih.localeCompare(x.tarih))[0];
    const pb = plan.basliklar[0], ad = d.basliklar.find((x) => x.id === pb.baslikId).ad;
    d.basliklar.push({ id: "b-es", ad: ` ${ad}  `, aktif: true }, { id: "b-baska", ad: "ملف مختلف للتجربة", aktif: true });
    const t = new Date(plan.tarih + "T12:00:00"); t.setDate(t.getDate() - ((t.getDay() + 1) % 7));
    const bas = t.toISOString().slice(0, 10);
    let h = d.haftalik.find((x) => x.baslangic === bas);
    if (!h) d.haftalik.push((h = { ...d.haftalik[0], id: "h-es", baslangic: bas, kalemler: [], canlilar: [], nafizeler: [], dosyaBilgileri: [] }));
    h.durum = "kesinlesti";
    const o = { tur: "haber", bicimler: [], muhabirler: [], karar: "kabul", tarih: plan.tarih };
    h.kalemler.push({ ...o, id: "k-es", metin: "تطور من الأسبوعية", baslikId: "b-es" }, { ...o, id: "k-baska", metin: "تطور في ملف آخر", baslikId: "b-baska" });
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
    return { plan: plan.id, pb: pb.id, n: plan.basliklar.length };
  }, K);
  await git("#/");
  const s = await p.evaluate(({ k, plan }) => { const d = JSON.parse(localStorage.getItem(k)); return { pl: d.planlar.find((x) => x.id === plan), g: d.gelismeler.filter((x) => x.planId === plan) }; }, { k: K, plan: v.plan });
  ok(s.g.find((x) => x.metin.includes("من الأسبوعية"))?.planBaslikId === v.pb, "kalem aynı adlı başlığın altında");
  ok(!s.pl.basliklar.some((x) => x.baslikId === "b-es"), "aynı adla ikinci başlık yok");
  ok(s.pl.basliklar.some((x) => x.baslikId === "b-baska") && s.pl.basliklar.length === v.n + 1, "başka adlı dosya kendi başlığını açar");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close(); console.log(`\n${gec} geçti, ${kal} kaldı`); process.exit(kal ? 1 : 0);
})();
