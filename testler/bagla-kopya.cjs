// Ertesi güne taşınmış dokunulmamış gelişme kopyası (bağı kaynakta) "Bu öneriye bağla" adayı değil; öneri plandan çıkınca kopyası da gider
// (kullanıcı: kaldırdığım öneri bağlama listesinde durmaya devam ediyordu).
const { chromium } = require(process.env.PW);
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
// eylemler.ts → turet ile aynı
const turet = (planId, kaynak) => { let h = 5381; for (let i = 0; i < kaynak.length; i++) h = ((h << 5) + h + kaynak.charCodeAt(i)) >>> 0; return `${planId}-${h.toString(36)}`; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (x) => x.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(500); };
  const veri = () => p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  const yaz = (d) => p.evaluate((x) => { localStorage.setItem("trt-planlama-v25", JSON.stringify(x)); localStorage.setItem("trt-planlama-v25-iz", String(Date.now())); }, d);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-dil", "tr"); });
  await git("#/oneriler");
  let d = await veri();
  const gunEkle = (g, n) => { const t = new Date(g + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
  const bugun = new Date().toISOString().slice(0, 10);
  const sablon = d.planlar.find((x) => x.basliklar.length);
  const pb = { ...sablon.basliklar[0], id: "pb-k1" };
  // Önerinin planı bugünün, kopya yarının (önce varsa aynı günlerin planları atılıyor; test kendi planlarıyla)
  d.planlar = d.planlar.filter((x) => x.tarih !== bugun && x.tarih !== gunEkle(bugun, 1));
  const p1 = { ...sablon, id: "nd-k1", tarih: bugun, durum: "taslak", basliklar: [pb] };
  const p2 = { ...sablon, id: "nd-k2", tarih: gunEkle(bugun, 1), durum: "taslak", basliklar: [{ ...pb, id: "pb-k2", devir: true }] };
  d.planlar.push(p1, p2);
  const bekleyen = d.oneriler.filter((o) => o.muhabirId && !o.giren && !o.talimatVeren && ["yeni", "degerlendiriliyor"].includes(o.durum) && !d.gelismeler.some((g) => g.oneriId === o.id) && !d.paketler.some((x) => x.oneriId === o.id));
  const [a, b2] = bekleyen.filter((o, i, l) => l.findIndex((x) => x.muhabirId === o.muhabirId) === i);
  const gS = d.gelismeler.find((g) => g.planId);
  const muh = [a.muhabirId];
  const g1 = { ...gS, id: "g-k1", planId: p1.id, planBaslikId: pb.id, oneriId: a.id, metin: a.haberBasligi, muhabirler: muh, devir: undefined, onceki: undefined };
  const kopya = { ...g1, id: turet(p2.id, g1.id), planId: p2.id, planBaslikId: "pb-k2", oneriId: undefined, onceki: true, devir: true };
  // b2'nin muhabirine ait iki bağsız gelişme: biri önceki günden taşınmış kopya, biri planlamacının yazdığı
  const m2 = [b2.muhabirId];
  const kopya2 = { ...gS, id: "g-k2", planId: p2.id, planBaslikId: "pb-k2", oneriId: undefined, metin: b2.haberBasligi, muhabirler: m2, onceki: true, devir: true };
  const elle = { ...gS, id: "g-k3", planId: p2.id, planBaslikId: "pb-k2", oneriId: undefined, metin: b2.haberBasligi, muhabirler: m2, onceki: undefined, devir: undefined };
  const yetim = { ...elle, id: "g-k4", planBaslikId: "pb-yok" };
  d.gelismeler.push(g1, kopya, kopya2, elle, yetim);
  Object.assign(d.oneriler.find((o) => o.id === a.id), { durum: "planaEklendi", planId: p1.id, planTarihi: p1.tarih });
  await yaz(d);

  await git("#/oneriler/" + b2.id);
  ok((await p.locator("[data-bagla-aday='g-k3']").count()) === 1, "planlamacının yazdığı bağsız gelişme aday");
  ok((await p.locator("[data-bagla-aday='g-k2']").count()) === 0, "önceki günden taşınmış dokunulmamış kopya aday değil");
  ok((await p.locator("[data-bagla-aday='g-k4']").count()) === 0, "başlığı plandan kalkmış gelişme aday değil");

  await git("#/oneriler/" + a.id);
  await p.locator(`[data-plandan-cikar='${a.id}']`).first().click();
  await p.waitForTimeout(400);
  d = await veri();
  ok(!d.gelismeler.some((g) => g.id === "g-k1"), "önerinin gelişmesi plandan çıktı");
  ok(!d.gelismeler.some((g) => g.id === kopya.id), "yarının planındaki dokunulmamış kopyası da çıktı");
  ok(d.gelismeler.some((g) => g.id === "g-k2") && d.gelismeler.some((g) => g.id === "g-k3"), "başka kayıtlara dokunulmadı");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
