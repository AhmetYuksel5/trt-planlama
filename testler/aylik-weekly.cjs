// Aylık olayın Weekly karşılığı (kullanıcı: aylıkta girilen bilgilerin haftalıkta karşılığı olsun, aylıkta
// değişen haftalığa da yansısın): satırsız çok günlü olay haftaya düşen her güne kalem; önem metinde; kameraman,
// kayıtta olmayan kişi ve kategoriler notta; ECONOMY türde; görevlendirme kayıtlı kişiye muhabir hareketi.
// Aylıkta değişen açıklama kalemlere geçer; olay silinince karar bekleyen kalemler ve hareket gider.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(800); };
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/aylik");

  // Açık bir hafta ve o haftanın ikinci-dördüncü günlerine düşen olay.
  const s = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.durum !== "kesinlesti");
    const gun = (t, n) => { const x = new Date(t + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
    const bas = gun(h.baslangic, 1), bit = gun(h.baslangic, 3);
    const ay = bas.slice(0, 7);
    let a = d.aylik.find((x) => x.ay === ay);
    if (!a) { a = { id: "ay-t", ay, durum: "hazirlik", kalemler: [], olaylar: [] }; d.aylik.push(a); }
    a.durum = "hazirlik";
    const mu = d.kisiler.find((x) => x.birim === "muhabir" && !x.pasif);
    a.olaylar = [...(a.olaylar || []), {
      id: "ao-w", yer: "تركيا / أنقرة", baslik: "معرض SEDEC", tarih: bas, bitis: bit, aciklama: "يعقد مؤتمر ومعرض", onem: "وتكمن أهمية المعرض",
      etiketler: ["disGorev", "ekonomi"], gunler: [],
      ekip: [{ gorev: "muhabir", kisiId: mu.id }, { gorev: "kameraman", tbc: true }, { gorev: "yapimci", ad: "منتج خارجي" }],
      gorev: { gidis: bas, donus: bit }, not: "ملاحظة",
    }];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { hafta: h.id, bas, bit, mu: mu.id, plan: a.id };
  }, K);

  await git("#/haftalik/" + s.hafta);
  await p.evaluate(() => document.querySelector("[data-aylik-plandan]")?.closest("details")?.setAttribute("open", ""));
  await p.locator('[data-aylik-gundeme="ao-w"]').click();
  // Kapsamsız olayda yalnız ilk gün işaretli gelir; burada bütün günler alınır.
  for (const g of await p.locator("[data-aylik-gun]").all()) await g.check();
  await p.locator("[data-aylik-onayla]").click();
  await p.waitForTimeout(400);
  let d = await veri();
  let kl = d.haftalik.find((h) => h.id === s.hafta).kalemler.filter((k) => k.aylikOlayId === "ao-w");
  ok(kl.length === 3 && kl.map((k) => k.tarih).sort()[0] === s.bas && kl.map((k) => k.tarih).sort()[2] === s.bit, `çok günlü olay her güne kalem (${kl.map((k) => k.tarih)})`);
  const k0 = kl[0] || {};
  ok(k0.metin.includes("يعقد مؤتمر") && k0.metin.includes("وتكمن أهمية"), "açıklama ve önem metinde");
  ok(k0.tur === "ekonomi", "ECONOMY → ekonomi türü");
  ok(k0.muhabirler?.[0] === s.mu, "kayıtlı muhabir kalemde");
  ok(/ملاحظة/.test(k0.not) && /DEPLOYMENT/.test(k0.not), `not: not ve kategori (${k0.not})`);
  // Muhabir dışındaki ekip ve kayıtsız kişi Teams'te (kullanıcı: aylık, haftalık ve günlük uyuşsun; Next Day gelişmesine taşınır).
  ok((k0.teams || []).some((x) => x.ad === "TBC" && x.gorev === "المصور") && (k0.teams || []).some((x) => x.ad === "منتج خارجي" && x.gorev === "المنتج"), `ekip Teams'te (${JSON.stringify(k0.teams)})`);
  let gr = d.gorevlendirmeler.filter((g) => g.aylikOlayId === "ao-w");
  ok(gr.length === 1 && gr[0].kisiId === s.mu && gr[0].baslangic === s.bas && gr[0].bitis === s.bit && gr[0].durum === "onayli", "görevlendirme muhabir hareketi oldu");

  // Bir kalemin kararı verilmiş olsun; aylıkta açıklama ve bitiş değişsin.
  await p.evaluate(({ k, hafta }) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.id === hafta);
    h.kalemler.find((x) => x.aylikOlayId === "ao-w").karar = "kabul";
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
  }, { k: K, hafta: s.hafta });
  await git("#/aylik/" + s.plan);
  await p.locator('[data-ay-olay="ao-w"]').first().click();
  await p.locator("textarea").nth(0).waitFor();
  const ac = p.locator("label", { hasText: "Açıklama" }).locator("textarea").first();
  await ac.fill("وصف جديد");
  await p.locator("[data-ay-kaydet]").click();
  await p.waitForTimeout(400);
  d = await veri();
  kl = d.haftalik.find((h) => h.id === s.hafta).kalemler.filter((k) => k.aylikOlayId === "ao-w");
  ok(kl.length === 3 && kl.every((k) => k.metin.startsWith("وصف جديد")), "aylıkta değişen açıklama kalemlere geçti");
  ok(kl.some((k) => k.karar === "kabul"), "kalemin kararı yerinde kaldı");

  // Olay silinince: karar bekleyenler ve hareket gider, kararlı kalem kalır.
  await git("#/aylik/" + s.plan);
  await p.locator('[data-ay-olay="ao-w"]').first().click();
  await p.locator('.ay-form-alt button[aria-label="Sil"]').click();
  await p.waitForTimeout(400);
  d = await veri();
  kl = d.haftalik.find((h) => h.id === s.hafta).kalemler.filter((k) => k.aylikOlayId === "ao-w");
  ok(kl.length === 1 && kl[0].karar === "kabul", `olay silinince bekleyen kalemler gitti, kararlı kaldı (${kl.length})`);
  ok(!d.gorevlendirmeler.some((g) => g.aylikOlayId === "ao-w"), "hareket de gitti");
  ok(!hatalar.length, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
