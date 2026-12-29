// Aylıktan Weekly'ye aktarma (kullanıcı): satıra basınca olayın aylıktaki ayrıntısı; gün, dosya ve parça seçerek gündeme
// alma; "bu hafta alınmayacak"; Weekly'de yazılan ezilmez, aylıkta da değişirse iki hal yan yana; silinen gün geri gelmez.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/", K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  p.setDefaultTimeout(8000);
  const hatalar = []; p.on("pageerror", (e) => hatalar.push(String(e))); p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(800); };
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const degis = (f, a) => p.evaluate(([k, src, a]) => { const d = JSON.parse(localStorage.getItem(k)); new Function("d", "a", src)(d, a); localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now())); }, [K, f, a]);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/aylik");
  const s = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.filter((x) => x.durum !== "kesinlesti").sort((a, b) => b.baslangic.localeCompare(a.baslangic))[0];
    const gun = (n) => { const x = new Date(h.baslangic + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
    const g = [0, 1, 2, 3, 4].map(gun), ay = g[0].slice(0, 7);
    let a = d.aylik.find((x) => x.ay === ay);
    if (!a) { a = { id: "ay-h", ay, durum: "hazirlik", kalemler: [], olaylar: [] }; d.aylik.push(a); }
    a.durum = "hazirlik";
    const mu = d.kisiler.find((x) => x.birim === "muhabir" && !x.pasif);
    const o = { etiketler: [], gunler: [], ekip: [], tarih: g[0], bitis: g[3] };
    a.olaylar = [...(a.olaylar || []),
      { ...o, id: "ao-a", yer: "سويسرا / جنيف", baslik: "مؤتمر جنيف التجريبي", aciklama: "وصف أول", onem: "أهمية أولى", not: "ملاحظة أولى", baglantilar: ["https://kurgu.example/olay"], ekip: [{ gorev: "muhabir", kisiId: mu.id }], gorev: { tur: "dis", gidis: g[0], donus: g[3] },
        gunler: [{ tarih: g[0], satirlar: [{ id: "s1", tur: "pkg", metin: "تقرير الافتتاح" }, { id: "s2", tur: "live", metin: "مباشر" }] }, { tarih: g[1], satirlar: [{ id: "s3", tur: "pkg", metin: "تقرير الختام" }] }] },
      { ...o, id: "ao-b", yer: "فرنسا / باريس", baslik: "معرض طويل", aciklama: "وصف المعرض" },
      { ...o, id: "ao-c", yer: "ألمانيا / برلين", baslik: "حدث لا نريده" }];
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
    return { h: h.id, g, mu: mu.id, plan: a.id };
  }, K);
  const haftada = async () => { await git("#/haftalik/" + s.h); await p.evaluate(() => document.querySelectorAll("main details:not([open])").forEach((x) => (x.open = true))); if (!(await p.locator("[data-aylik-plandan]").count())) await p.locator('[data-mh-kutu="takvim"], button:has-text("Takvimden")').first().click().catch(() => {}); };
  const kalemler = async (o) => (await veri()).haftalik.find((h) => h.id === s.h).kalemler.filter((k) => k.aylikOlayId === o).sort((a, c) => a.tarih.localeCompare(c.tarih));
  const aylikta = async (o, alan, yazi) => { await git(`#/aylik/${s.plan}/${o}`); await p.locator("label", { hasText: alan }).locator("textarea, input").first().fill(yazi); await p.click("[data-ay-kaydet]"); await p.waitForTimeout(400); };

  // Ayrıntı ve seçim
  await haftada();
  await p.click('[data-aylik-olay-ac="ao-a"]');
  const pen = p.locator('[data-aylik-olay-penceresi="ao-a"]');
  const y = await pen.innerText();
  ok(["وصف أول", "أهمية أولى", "تقرير الافتتاح", "تقرير الختام", "ملاحظة أولى"].every((x) => y.includes(x)) && (await pen.locator("[data-ay-olay-gorev]").count()) === 1, "basınca aylıktaki bütün ayrıntı");
  ok((await pen.locator('a[href="https://kurgu.example/olay"]').count()) === 1 && (await pen.locator("[data-aylikta-ac]").getAttribute("href")) === `#/aylik/${s.plan}/ao-a`, "bağlantı ve Aylıkta aç");
  ok((await pen.locator("[data-aylik-gun]").count()) === 2 && (await pen.locator("[data-aylik-gun]:checked").count()) === 2, "kapsamlı günler işaretli");
  if (process.env.OUT) await p.screenshot({ path: process.env.OUT + "/aylik-olay.png" });
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(200);
  ok((await p.evaluate(() => document.documentElement.scrollWidth)) <= 390 && (await pen.evaluate((e) => e.scrollWidth - e.clientWidth)) <= 0, "390 pikselde taşma yok");
  if (process.env.OUT) await p.screenshot({ path: process.env.OUT + "/aylik-olay-390.png" });
  await p.setViewportSize({ width: 1400, height: 1000 });
  await pen.locator('[data-aylik-parca="canli"]').uncheck();
  await pen.locator("[data-aylik-dosya]").selectOption("yeni"); await pen.locator("[data-aylik-yeni-dosya]").fill("ملف جنيف");
  await pen.locator("[data-aylik-onayla]").click(); await p.waitForTimeout(500);
  let k = await kalemler("ao-a");
  let d = await veri();
  const dosya = d.basliklar.find((x) => x.ad === "ملف جنيف")?.id;
  ok(k.length === 2 && dosya && k.every((x) => x.baslikId === dosya && x.karar === "bekliyor"), "iki gün iki kalem, seçilen dosyada, karar bekliyor");
  ok(k.every((x) => !x.bicimler.includes("canli")) && k[0].paketBasligi === "تقرير الافتتاح", "istenmeyen canlı girmedi");
  ok(d.gorevlendirmeler.some((x) => x.aylikOlayId === "ao-a"), "görevlendirme hareketi açıldı");

  // Kapsamsız çok günlü olay: yalnız ilk gün
  await haftada();
  await p.click('[data-aylik-gundeme="ao-b"]'); await p.click("[data-aylik-onayla]"); await p.waitForTimeout(400);
  ok((await kalemler("ao-b")).map((x) => x.tarih).join() === s.g[0], "kapsamsız olay beş kaleme bölünmez, ilk gün");

  // Bu hafta alınmayacak
  await p.click('[data-aylik-alma="ao-c"]'); await p.waitForTimeout(300);
  ok((await p.locator('[data-aylik-alinmayan] [data-aylik-olay-ac="ao-c"]').count()) === 1, "alınmayan ayrı, altta");
  await p.evaluate(() => (document.querySelector("[data-aylik-alinmayan]").open = true));
  await p.click('[data-aylik-geri="ao-c"]'); await p.waitForTimeout(300);
  ok((await p.locator('[data-aylik-gundeme="ao-c"]').count()) === 1, "geri alınınca yeniden bekliyor");

  // Weekly'de yazılan korunur, dokunulmayan aylıktan güncellenir
  const [k1, k2] = k.map((x) => x.id);
  await degis('for (const h of d.haftalik) for (const k of h.kalemler) if (k.id === a) k.metin = "نص المخطط";', k1);
  await aylikta("ao-a", "Not", "ملاحظة ثانية");
  k = await kalemler("ao-a");
  ok(k[0].metin === "نص المخطط" && k.every((x) => x.not.includes("ملاحظة ثانية")), "Weekly'de yazılan kaldı, aylıkta değişen not geçti");
  await haftada();
  ok((await p.locator("[data-hf-aylik-fark]").count()) === 0, "yalnız Weekly'de değişen fark sayılmaz");
  await aylikta("ao-a", "Açıklama", "وصف ثان");
  k = await kalemler("ao-a");
  ok(k[0].metin === "نص المخطط" && k[1].metin.startsWith("وصف ثان"), "aylıkta da değişen alan ezilmedi, dokunulmayan kalem güncellendi");
  await haftada();
  const f = p.locator(`[data-hf-aylik-fark-kalem="${k1}"]`);
  const fy = await f.innerText();
  ok(fy.includes("نص المخطط") && fy.includes("وصف ثان") && (await p.locator("[data-hf-aylik-fark-kalem]").count()) === 1, "iki hal yan yana");
  if (process.env.OUT) await p.screenshot({ path: process.env.OUT + "/aylik-fark.png" });
  await p.click(`[data-hf-aylik-kalsin="${k1}"]`); await p.waitForTimeout(300);
  ok((await f.count()) === 0 && (await kalemler("ao-a"))[0].metin === "نص المخطط", "Benimki kalsın");
  await aylikta("ao-a", "Açıklama", "وصف ثالث"); await haftada();
  await p.click(`[data-hf-aylik-uygula="${k1}"]`); await p.waitForTimeout(300);
  ok((await f.count()) === 0 && (await kalemler("ao-a"))[0].metin.startsWith("وصف ثالث"), "Aylıktakini uygula");

  // Taşınan ve silinen gün
  await degis('for (const h of d.haftalik) { h.kalemler = h.kalemler.filter((k) => k.id !== a[1]); for (const k of h.kalemler) if (k.id === a[0]) k.tarih = a[2]; }', [k1, k2, s.g[4]]);
  await aylikta("ao-a", "Açıklama", "وصف رابع");
  k = await kalemler("ao-a");
  ok(k.length === 1 && k[0].id === k1 && k[0].tarih === s.g[4] && k[0].metin.startsWith("وصف رابع"), "taşınan kalem yerinde, silinen gün geri gelmedi");
  // Aylıkta kapsama eklenen yeni gün
  await degis('const o = d.aylik.flatMap((x) => x.olaylar || []).find((x) => x.id === "ao-b"); o.not = "x";');
  await haftada();
  ok((await p.locator('[data-kalem-aylik="ao-a"]').count()) >= 1, "kalemde Aylık çipi");
  await p.locator('[data-kalem-aylik="ao-a"]').first().click();
  ok((await p.locator('[data-aylik-olay-penceresi="ao-a"]').innerText()).includes("وصف رابع"), "çip aynı ayrıntıyı açar");
  // Seçilmemiş günler gündemdeki olayın penceresinden eklenir
  await p.keyboard.press("Escape");
  await p.click('[data-aylik-olay-ac="ao-b"]'); await p.check(`[data-aylik-gun="${s.g[2]}"]`); await p.click("[data-aylik-onayla]"); await p.waitForTimeout(400);
  ok((await kalemler("ao-b")).map((x) => x.tarih).join() === [s.g[0], s.g[2]].join(), "gündemdeki olaya gün eklenir");
  // Eski kayıt (aylikSon'suz): elle yazılan yine korunur
  await degis('for (const h of d.haftalik) { delete h.aylikGunler; for (const k of h.kalemler) if (k.aylikOlayId === "ao-b") { delete k.aylikSon; delete k.aylikGun; } } const o = d.aylik.flatMap((x) => x.olaylar || []).find((x) => x.id === "ao-b"); delete o.not; for (const h of d.haftalik) for (const k of h.kalemler) if (k.aylikOlayId === "ao-b" && k.tarih === a) k.metin = "نص قديم معدل";', s.g[0]);
  await aylikta("ao-b", "Açıklama", "وصف جديد للمعرض");
  k = await kalemler("ao-b");
  ok(k.length === 2 && k[0].metin === "نص قديم معدل" && k[1].metin.startsWith("وصف جديد للمعرض"), "eski kayıtta da elle yazılan korunur, gün çoğalmaz");
  d = await veri();
  ok(["aylikGundemeAlindi", "aylikHaftaDisi", "aylikFarkUygulandi"].every((t) => d.hareketler.some((h) => h.tip === t)), "hareket kayıtları");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
