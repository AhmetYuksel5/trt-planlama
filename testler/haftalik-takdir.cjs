// Weekly ⋯ › "Kabul edilen paketler": kesinleşen haftanın kabul edilen paketleri listelenir, seçilene görevlendirme
// postası gider (demoda yalnız işaret). Postası gitmemiş Weekly paketi Next Day'in "Sıradaki" kartında hatırlatılır;
// gönderilince hatırlatma kalkar. Reddedilen kalem listede yok.
const { chromium } = require(process.env.PW);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  p.on("pageerror", (e) => console.log("HATA", String(e)));
  p.on("dialog", (d) => d.accept());
  const B = "http://localhost:4173/";
  const K = "trt-planlama-v25";
  let gec = 0;
  let kal = 0;
  const ok = (k, ad) => (k ? gec++ : (kal++, console.log("✗", ad)));
  await p.goto(B);
  await p.evaluate(() => {
    localStorage.clear();
    localStorage.setItem("trt-planlama-oturum", "pl1");
  });
  await p.goto("about:blank");
  await p.goto(B + "#/haftalik");
  await p.waitForTimeout(1200);
  const { hid, kid, planId } = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const m = d.kisiler.find((x) => x.birim === "muhabir" && x.eposta && !x.hesapsiz);
    const h = d.haftalik[0];
    h.durum = "kesinlesti";
    const temel = { tur: "feature", bicimler: ["pkg"], muhabirler: [m.id], metin: "تفاصيل التقرير", karar: "kabul" };
    h.kalemler = [
      { ...temel, id: "kl-takdir-1", paketBasligi: "تقرير مقبول للاختبار" },
      { ...temel, id: "kl-takdir-ret", paketBasligi: "تقرير مرفوض", karar: "bilgi" },
    ];
    const plan = d.planlar.find((x) => x.durum === "taslak");
    const ornek = d.paketler[0];
    d.paketler.unshift({ ...ornek, id: "p-takdir-test", planId: plan.id, durum: "onaylandi", muhabirId: m.id, muhabirTbc: undefined, ozelId: undefined, haftalikKalemId: "kl-takdir-1", takdirBildirimi: undefined, baslik: "تقرير مقبول للاختبار" });
    localStorage.setItem(k, JSON.stringify(d));
    return { hid: h.id, kid: "kl-takdir-1", planId: plan.id };
  }, K);

  // Next Day'de hatırlatma.
  await p.goto("about:blank");
  await p.goto(B + "#/nextday/" + planId);
  await p.waitForTimeout(1200);
  ok((await p.locator("[data-haftalik-takdir]").count()) === 1, "Next Day'de Weekly posta hatırlatması");

  // Weekly ⋯ › Kabul edilen paketler.
  await p.goto(B + "#/haftalik/" + hid);
  await p.waitForTimeout(1000);
  await p.locator(".plan-basi [aria-haspopup], .plan-basi .dugme-ikon").last().click();
  await p.locator('[data-arac="kabul-paketler"]').click();
  await p.waitForTimeout(400);
  const satirlar = await p.locator("dialog [data-takdir-paket]").evaluateAll((l) => l.map((e) => e.getAttribute("data-takdir-paket")));
  ok(satirlar.length === 1 && satirlar[0] === kid, "yalnız kabul edilen paket listede: " + satirlar);
  await p.locator("dialog [data-takdir-onizle]").first().click();
  ok(/تقرير مقبول للاختبار/.test(await p.locator("dialog [data-takdir-posta-konu]").inputValue()), "önizlemede strap (düzenlenebilir konu)");
  await p.locator("dialog [data-takdir-gonder]").click();
  await p.waitForTimeout(600);
  ok((await p.locator("dialog [data-takdir-gitti]").count()) === 1, "gönderildi rozeti");
  const d = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  ok(!!d.haftalik.find((h) => h.id === hid).kalemler.find((k) => k.id === kid).takdirBildirimi, "kalemde iz");
  ok(!!d.paketler.find((x) => x.id === "p-takdir-test").takdirBildirimi, "doğmuş pakette iz");

  await p.goto(B + "#/nextday/" + planId);
  await p.waitForTimeout(1000);
  ok((await p.locator("[data-haftalik-takdir]").count()) === 0, "gönderilince hatırlatma kalktı");

  // Kesinleşince gelişme kendiliğinden kabul sayılır; paketi olmayana ne posta ne paket (kullanıcı).
  const h2 = await p.evaluate((K) => {
    const d = JSON.parse(localStorage.getItem(K));
    const h = d.haftalik.find((x) => x.id === "hf-gelecek");
    h.durum = "toplantida";
    const tarih = new Date(Date.parse(h.baslangic) + 3 * 864e5).toISOString().slice(0, 10);
    const m = d.kisiler.find((x) => x.birim === "muhabir" && x.eposta && !x.pasif && !x.hesapsiz);
    const o = d.oneriler.filter((x) => x.paketBasligi && x.muhabirId && !x.planId).slice(0, 3);
    o[0].bicim = "pkg"; o[1].bicim = "pkg"; delete o[2].bicim;
    const t = { tarih, tur: "haber", yer: "", bicimler: [], muhabirler: [m.id], baslikId: d.basliklar[0].id, karar: "bekliyor" };
    h.kalemler = [
      { ...t, id: "tg-gelisme", metin: "تطور بلا تقرير" },
      { ...t, id: "tg-canli", metin: "تطور مباشر", bicimler: ["canli"] },
      { ...t, id: "tg-oneri", metin: "تطور من مقترح", oneriId: o[0].id },
      { ...t, id: "tg-baglanan", metin: "تطور له تقرير", oneriId: o[1].id },
      { ...t, id: "tg-bagli", metin: "", paketBasligi: "تقرير مرتبط", bicimler: ["pkg"], muhabirler: [], gelismeKalemId: "tg-baglanan", karar: "kabul" },
      { ...t, id: "tg-ekonomi", tur: "ekonomi", metin: "تطور اقتصادي" },
      { ...t, id: "tg-eski", metin: "مقترح قديم بلا صيغة", oneriId: o[2].id },
      { ...t, id: "tg-pkg", metin: "", paketBasligi: "تقرير", bicimler: ["pkg"], karar: "kabul" },
    ];
    localStorage.setItem(K, JSON.stringify(d)); localStorage.setItem(K + "-iz", String(Date.now()));
    localStorage.setItem("trt-planlama-oturum", "yo3");
    return h.id;
  }, K);
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(1200); };
  await git("#/haftalik/" + h2);
  await p.locator("[data-gozden-ac]").click(); await p.waitForTimeout(400);
  await p.locator("[data-gozden-kesinlestir]").click(); await p.waitForTimeout(800);
  const s = await p.evaluate(([K, id]) => {
    const d = JSON.parse(localStorage.getItem(K));
    const h = d.haftalik.find((x) => x.id === id);
    localStorage.setItem("trt-planlama-oturum", "pl1");
    return { durum: h.durum, gelisme: h.kalemler.find((k) => k.id === "tg-gelisme").karar, paketli: h.kalemler.filter((k) => d.paketler.some((x) => x.haftalikKalemId === k.id)).map((k) => k.id).sort().join() };
  }, [K, h2]);
  ok(s.durum === "kesinlesti" && s.gelisme === "kabul", "hafta kesinleşti, gelişme kendiliğinden kabul");
  const beklenen = "tg-bagli,tg-eski,tg-pkg";
  ok(s.paketli === beklenen, "paket yalnız paketli kalemlere açıldı: " + s.paketli);
  await git("#/haftalik/" + h2);
  await p.locator('button[aria-label="Diğer işlemler"]').first().click();
  await p.locator('[data-arac="kabul-paketler"]').click(); await p.waitForTimeout(400);
  const l2 = (await p.locator("dialog [data-takdir-paket]").evaluateAll((l) => l.map((e) => e.getAttribute("data-takdir-paket")))).sort().join();
  ok(l2 === beklenen, "listede yalnız paketler: " + l2);
  await p.keyboard.press("Escape");
  ok((await p.locator('[data-kalem="tg-gelisme"] [data-kalem-posta]').count()) === 0 && (await p.locator('[data-kalem="tg-pkg"] [data-kalem-posta]').count()) >= 1, "zarf yalnız pakette");
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
