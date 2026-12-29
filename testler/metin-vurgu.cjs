// Plan kutucuklarında kalın, kırmızı, sarı (kullanıcı): metin düz kalır, biçim yanında (metinVurgu.ts); planda, çıktıda ve
// kopyada görünür. Alt alta yazılan açıklama çıktıda da alt alta. ULAY+SOT saatin yanında değil altında.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/", K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 1000 } });
  p.setDefaultTimeout(8000);
  const hatalar = []; p.on("pageerror", (e) => hatalar.push(String(e))); p.on("dialog", (x) => x.accept());
  const ac = () => p.locator("details:not([open]) > summary").evaluateAll((s) => s.forEach((x) => x.click()));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1200); await ac(); await p.waitForTimeout(300); };
  const oku = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/nextday/yarin");
  const v = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const plan = [...d.planlar].sort((x, y) => y.tarih.localeCompare(x.tarih))[0], pb = plan.basliklar[0], z = new Date().toISOString();
    d.gelismeler.push({ id: "g-v", planId: plan.id, planBaslikId: pb.id, yer: "غزة", metin: "سطر أول للتجربة\nسطر ثان عاجل", kaynakTuru: "diger", kaynakAdi: "", tarih: z, saat: "07:00", ulaySot: true });
    const o = d.paketler.find((x) => x.planId === plan.id && !x.ozelId);
    d.paketler.push({ ...o, id: "p-v", kod: "V-1", baslik: "عنوان التقرير المهم", aciklama: "سطر وصف أول\nسطر وصف ثان", durum: "onaylandi", planBaslikId: pb.id, gelismeId: undefined, notlar: [], slug: undefined, yapimTbc: undefined }, { ...o, id: "p-h", kod: "V-2", baslik: "تقرير جاهز", aciklama: "وصف أول\nوصف ثان", durum: "tamamlandi", stok: true, planId: undefined, planBaslikId: undefined, notlar: [], yayinlandi: { planId: plan.id, tarih: plan.tarih } });
    plan.hazirPaketler = [...plan.hazirPaketler, "p-h"];
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
    return { pb: pb.id };
  }, K);
  await git("#/nextday/yarin");
  const g = p.locator('[data-gelisme="g-v"]');
  const satirlar = async (l) => (await l.innerText()).split("\n").map((x) => x.trim()).filter(Boolean);
  let s = await satirlar(g.locator(".kayit-metin").first());
  ok(s.some((x) => x.endsWith("07G")) && s[s.length - 1] === "ULAY+SOT", "saat metnin sonunda, ULAY+SOT altında: " + JSON.stringify(s));

  // Seçili sözü kırmızı ve kalın, ikinci satırı (seçimsiz) sarı.
  await g.locator('button[aria-label="Düzenle"]').first().click(); await p.waitForTimeout(300);
  const kutu = p.locator("[data-gelisme-metni]");
  const sec = (bas, son) => kutu.evaluate((e, [x, y]) => { e.focus(); e.setSelectionRange(x, y); }, [bas, son]);
  await sec(4, 7); await p.click('[data-vurgu-arac="kirmizi"]'); await p.click('[data-vurgu-arac="kalin"]');
  await sec(20, 20); await p.click('[data-vurgu-arac="sari"]');
  ok((await kutu.inputValue()) === "سطر أول للتجربة\nسطر ثان عاجل", "metin düz kaldı");
  // Başa yazı eklenince biçimler yerinde kayar.
  await sec(0, 0); await p.keyboard.type("خبر ");
  const kap = p.locator(".vurgulu-kap", { has: kutu });
  const olcu = await kap.evaluate((e) => { const a = e.querySelector(".vurgulu-arka"), t = e.querySelector("textarea"); return [a.offsetWidth - t.offsetWidth, a.offsetHeight - t.offsetHeight, a.scrollHeight - t.scrollHeight]; });
  ok(olcu.every((x) => Math.abs(x) <= 1), "renkli eş metin kutuyla aynı ölçüde " + olcu);
  await p.screenshot({ path: "/tmp/mv1.png" });
  await p.locator(".form-kutu button.dugme:not(.dugme-ikincil):not(.dugme-sade)", { hasText: /Kaydet/ }).first().click(); await p.waitForTimeout(500);
  let d = await oku();
  const kv = d.gelismeler.find((x) => x.id === "g-v").vurgu;
  ok(JSON.stringify(kv.map((x) => [x.t, x.m]).sort()) === JSON.stringify([["kalin", "أول"], ["kirmizi", "أول"], ["sari", "سطر ثان عاجل"]].sort()), "biçimler kayıtta: " + JSON.stringify(kv));
  const bicim = (l) => l.locator("[data-vurgu]").evaluateAll((e) => e.map((x) => [x.textContent, x.dataset.vurgu, getComputedStyle(x).color, (getComputedStyle(x).backgroundImage.match(/rgba?\([^)]*\)/) ?? [getComputedStyle(x).backgroundColor])[0]]));
  let bl = await bicim(g);
  ok(bl.some((x) => x[0] === "أول" && x[1] === "kalin kirmizi" && x[2] === "rgb(192, 0, 0)") && bl.some((x) => x[0] === "سطر ثان عاجل" && x[3] === "rgb(255, 255, 0)"), "planda renkli " + JSON.stringify(bl));

  // Paket: strap ve açıklama.
  await p.locator('.kayit:has(a[href="#/paketler/p-v"]) button[aria-label="Düzenle"]').first().click(); await p.waitForTimeout(300);
  await p.locator("[data-paket-metni-strap]").evaluate((e) => { e.focus(); e.setSelectionRange(6, 13); });
  await p.locator('[data-paket-metni="p-v"] [data-vurgu-arac="kirmizi"]').first().click();
  await p.click("[data-paket-metni-kaydet]"); await p.waitForTimeout(400);
  bl = await bicim(p.locator('.kayit:has(a[href="#/paketler/p-v"])').first());
  ok(bl.length === 1 && bl[0][0] === "التقرير", "strap'in sözü kırmızı " + JSON.stringify(bl));

  await git("#/nextday/yarin/cikti"); 
  const cik = p.locator("article.cikti").first();
  bl = await bicim(cik);
  ok(bl.filter((x) => x[0] === "سطر ثان عاجل").length === 1 && bl.filter((x) => x[0] === "التقرير").length >= 1, "çıktıda renkli " + bl.length);
  s = await satirlar(cik);
  const u = s.indexOf("ULAY+SOT");
  ok(u > 0 && s[u - 1].endsWith("07G"), "çıktıda ULAY+SOT kendi satırında");
  ok(s.includes("وصف أول") && s.includes("وصف ثان"), "açıklama çıktıda alt alta");

  // Metin biçim bilmeyen yerden değişince (belgede satırdan) biçim sözüyle kalır; sözü silinen düşer.
  await p.evaluate((k) => { const d = JSON.parse(localStorage.getItem(k)); d.gelismeler.find((x) => x.id === "g-v").metin = "مقدمة جديدة أول للتجربة"; localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now())); }, K);
  await git("#/nextday/yarin");
  bl = await bicim(p.locator('[data-gelisme="g-v"]'));
  ok(bl.length === 1 && bl[0][0] === "أول", "metin başka yerden değişince: " + JSON.stringify(bl));
  await p.setViewportSize({ width: 390, height: 844 });
  await p.locator('[data-gelisme="g-v"] button[aria-label="Düzenle"]').first().click().catch(() => {}); await p.waitForTimeout(300);
  ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "390 pikselde taşma yok");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close(); console.log(`\n${gec} geçti, ${kal} kaldı`); process.exit(kal ? 1 : 0);
})();
