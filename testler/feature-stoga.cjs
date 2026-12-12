// Günlük plana haber teklifi olarak gelmiş öneri feature'a çevrilince sonraki haftanın Stok'una gider
// (kullanıcı). Günü kalsaydı Next Day adaylarında kalıyordu.
// - Plana ve haftalık gündeme girmemiş haber önerisi düzenlemede feature yapılınca günü kalkar, haftası
//   Stok'u kesinleşmemiş ilk planlanan hafta olur; o haftanın Stok tablosunda görünür.
// - Plana ya da haftalık gündeme girmiş öneri çevrilince yerinden oynamaz.
// - Haftası geçmiş günsüz feature teklifi açık haftaya devreder.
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
  const gir = async (kim, yol) => {
    await p.evaluate((k) => localStorage.setItem("trt-planlama-oturum", k), kim);
    await p.goto("about:blank"); await p.goto(B + yol); await p.waitForTimeout(1100);
  };
  const stokHaftasi = async (h) => {
    await gir("pl1", "#/stok/teklifler");
    for (let i = 0; i < 10; i++) {
      const s = await p.locator("[data-stok-hafta]").getAttribute("data-stok-hafta");
      if (s === h) break;
      await p.locator(".stok-hafta .prg-hafta button").nth(s > h ? 0 : 1).click(); await p.waitForTimeout(300);
    }
    await p.evaluate(() => document.querySelectorAll("main details:not([data-st-kaldirilanlar]):not([open])").forEach((x) => (x.open = true)));
    return p.locator(`[data-stok-tablo="${h}"]`);
  };
  const oneri = (id) => p.evaluate(([k, id]) => JSON.parse(localStorage.getItem(k)).oneriler.find((x) => x.id === id), [K, id]);
  const featureYap = async (id) => {
    await gir("pl1", "#/oneriler/" + id);
    await p.locator("[data-oneri-duzenle]").first().click(); await p.waitForTimeout(200);
    await p.locator('[data-oneri-duzenle-formu] select:has(option[value="feature"])').first().selectOption("feature");
    await p.locator("[data-oneri-duzenle-formu] [data-kisa-kaydet]").click(); await p.waitForTimeout(400);
  };

  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await gir("pl1", "#/ana");
  const bilgi = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const gun = (n) => { const x = new Date(); x.setDate(x.getDate() + n); return x.toLocaleDateString("sv-SE"); };
    const hb = (g) => { const x = new Date(g + "T12:00:00"); x.setDate(x.getDate() - ((x.getDay() + 1) % 7)); return x.toLocaleDateString("sv-SE"); };
    const ekle = (g, n) => { const x = new Date(g + "T12:00:00"); x.setDate(x.getDate() + n); return x.toLocaleDateString("sv-SE"); };
    const o = d.oneriler.find((x) => x.muhabirId && !x.talimatVeren && (!x.kaynakTuru || x.kaynakTuru === "muhabir") && x.yon !== "muhabire");
    const plan = d.planlar.find((x) => x.durum !== "devralindi");
    if (!o || !plan) return null;
    const temel = { ...o, durum: "degerlendiriliyor", bitisTarih: undefined, teslimTahmini: undefined, hafta: undefined, haftaGunu: undefined, planId: undefined, planTarihi: undefined,
      paketId: undefined, baslikId: undefined, arsiv: undefined, arsivdenCikti: undefined, kopyaKaynagi: undefined, satirlar: undefined, tur: "haber", bicim: "pkg", kanal: "telefon",
      yanitId: undefined, cagriId: undefined, zaman: gun(-1) + "T09:00:00.000Z" };
    d.oneriler.push({ ...temel, id: "o-ftr", hedefTarih: gun(1), haberBasligi: "قصة تتحول إلى فيتشر" });
    // Haftalık gündemde (Weekly kalemi) olan öneri: yeri belli, çevrilince oynamaz.
    const hp = d.haftalik.find((h) => h.kalemler.length);
    if (!hp) return null;
    hp.kalemler.push({ ...hp.kalemler[0], id: "k-planli", oneriId: "o-planli", aktarim: undefined });
    d.oneriler.push({ ...temel, id: "o-planli", hedefTarih: gun(2), haberBasligi: "مقترح في الخطة" });
    d.oneriler.push({ ...temel, id: "o-eski-hafta", tur: "feature", hedefTarih: undefined, hafta: hb(gun(-14)), haberBasligi: "فيتشر من أسبوع سابق" });
    const kesin = (h) => { const p = d.haftalik.find((x) => x.baslangic === h); return !!p && (p.stokDurum ?? (p.durum === "kesinlesti" ? "kesinlesti" : "hazirlik")) === "kesinlesti"; };
    let hedef = ekle(hb(gun(0)), 7);
    while (kesin(hedef)) hedef = ekle(hedef, 7);
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", "1");
    return { hedef, yarin: gun(1), planTarihi: gun(2), eski: hb(gun(-14)) };
  }, K);
  ok(!!bilgi, "örnek öneri ve plan bulundu");

  // 1. Haber teklifi feature yapılınca günü kalkar, sonraki açık haftaya gider
  await featureYap("o-ftr");
  const o = await oneri("o-ftr");
  ok(o.tur === "feature", "öneri feature oldu");
  ok(!o.hedefTarih && !o.bitisTarih, "günü kalktı (Next Day adaylarından çıktı)");
  ok(o.hafta === bilgi.hedef, `haftası Stok'u açık ilk planlanan hafta (${o.hafta} = ${bilgi.hedef})`);
  let tablo = await stokHaftasi(bilgi.hedef);
  ok((await tablo.locator('[data-tablo-satir="o-o-ftr"]').count()) >= 1, "o haftanın Stok tablosunda");

  // 2. Haftalık gündemdeki öneri çevrilince yerinden oynamaz
  await featureYap("o-planli");
  const op = await oneri("o-planli");
  ok(op.hedefTarih === bilgi.planTarihi && !op.hafta, "haftalık gündemdeki önerinin günü yerinde");

  // 3. Haftası geçmiş günsüz feature teklifi açık haftaya devreder
  tablo = await stokHaftasi(bilgi.hedef);
  ok((await tablo.locator(`[data-tablo-satir="o-o-eski-hafta"] [data-st-devir="${bilgi.eski}"]`).count()) === 1, "haftası geçmiş günsüz teklif devretti");

  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
