// Devreden teklif ve arşivdeki önerinin birime sorulması (kullanıcı: Programlar'a giden, günü geçmiş paket
// önerisi ne Stok'a ne toplantıya girdi; birime soruldu ama birim hiç görmedi, "Görüş bekleniyor"da kaldı).
// - Muhabirin stok kolundaki, kararı verilmemiş, plana girmemiş önerisi günü geçince arşive düşmez; Stok'u
//   kesinleşmemiş ilk planlanan haftanın tablosuna "devretti" işaretiyle geçer, eski haftada görünmez.
// - Elle arşive gönderilen devreden teklif Stok'tan kalkar, arşivde kalır.
// - Cevap bekleyen birim sorusu arşive bakmaz; arşivdeki öneri birime sorulunca arşivden çıkar.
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
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await gir("pl1", "#/ana");
  const bilgi = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const gun = (n) => { const x = new Date(); x.setDate(x.getDate() + n); return x.toLocaleDateString("sv-SE"); };
    const hb = (g) => { const x = new Date(g + "T12:00:00"); x.setDate(x.getDate() - ((x.getDay() + 1) % 7)); return x.toLocaleDateString("sv-SE"); };
    const ekle = (g, n) => { const x = new Date(g + "T12:00:00"); x.setDate(x.getDate() + n); return x.toLocaleDateString("sv-SE"); };
    const o = d.oneriler.find((x) => x.muhabirId && !x.talimatVeren && (!x.kaynakTuru || x.kaynakTuru === "muhabir") && x.yon !== "muhabire");
    if (!o) return null;
    const temel = { ...o, durum: "degerlendiriliyor", hedefTarih: gun(-4), bitisTarih: undefined, teslimTahmini: undefined, hafta: undefined,
      planId: undefined, planTarihi: undefined, paketId: undefined, baslikId: undefined, arsiv: undefined, arsivdenCikti: undefined, kopyaKaynagi: undefined, satirlar: undefined, zaman: gun(-6) + "T09:00:00.000Z" };
    d.oneriler.push({ ...temel, id: "o-devir", tur: "feature", haberBasligi: "حدائق بابر في كابل", paketBasligi: "حدائق بابر في كابل" });
    d.oneriler.push({ ...temel, id: "o-arsiv-soru", tur: "haber", haberBasligi: "سؤال قديم للقسم", paketBasligi: "سؤال قديم للقسم" });
    d.oneriler.push({ ...temel, id: "o-arsiv-sor", tur: "haber", haberBasligi: "مقترح في الأرشيف", paketBasligi: "مقترح في الأرشيف" });
    // Arşivdeyken sorulmuş eski soru (canlıdaki kayıt gibi): cevap yok.
    d.masaSorulari = [...(d.masaSorulari || []), { id: "ms-eski", oneriId: "o-arsiv-soru", birim: "program", soran: "pl1", zaman: gun(-2) + "T10:00:00.000Z" }];
    // Hedef hafta: planlanan haftadan başlayıp Stok'u kesinleşmemiş ilk hafta.
    const kesin = (h) => { const p = d.haftalik.find((x) => x.baslangic === h); return !!p && (p.stokDurum ?? (p.durum === "kesinlesti" ? "kesinlesti" : "hazirlik")) === "kesinlesti"; };
    let hedef = ekle(hb(gun(0)), 7);
    while (kesin(hedef)) hedef = ekle(hedef, 7);
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", "1");
    return { eski: hb(gun(-4)), hedef };
  }, K);
  ok(!!bilgi, "örnek muhabir önerisi bulundu");

  // 1. Devreden teklif hedef haftada, işaretli; eski haftada yok
  let tablo = await stokHaftasi(bilgi.hedef);
  const satir = tablo.locator('[data-tablo-satir="o-o-devir"]');
  ok((await satir.count()) >= 1, "devreden teklif Stok'u açık haftanın tablosunda");
  ok((await satir.first().locator(`[data-st-devir="${bilgi.eski}"]`).count()) === 1, "satırda devir işareti (asıl haftası)");
  tablo = await stokHaftasi(bilgi.eski);
  ok((await tablo.locator('[data-tablo-satir="o-o-devir"]').count()) === 0, "eski haftanın tablosunda yok");

  // 2. Devreden teklif arşive düşmüyor; aynı günlü haber önerisi düşüyor
  const arsivMaddesi = async (id) => {
    await gir("pl1", "#/oneriler/" + id);
    await p.locator('[data-oneri-alt] button[aria-haspopup="menu"]').first().click(); await p.waitForTimeout(150);
    return p.locator("[data-oneri-arsivden]").count();
  };
  ok((await arsivMaddesi("o-devir")) === 0, "devreden teklif arşivde değil");

  // 3. Cevap bekleyen eski soru birimin listesinde
  await gir("pr1", "#/programlar/oneriler");
  ok((await p.locator('[data-prg-soru="o-arsiv-soru"]').count()) === 1, "arşivdeki önerinin cevapsız sorusu Programlar'ın listesinde");

  // 4. Arşivdeki öneri birime sorulunca arşivden çıkıyor
  await gir("pl1", "#/oneriler/o-arsiv-sor");
  const menu = p.locator('[data-oneri-alt] button[aria-haspopup="menu"]').first();
  await menu.click(); await p.waitForTimeout(150);
  const sorulur = (await p.locator("[data-masaya-sor-ac]").count()) === 1;
  ok(sorulur, "arşivdeki öneri birime sorulabiliyor");
  if (sorulur) {
    await p.locator("[data-masaya-sor-ac]").click(); await p.waitForTimeout(200);
    await p.locator("[data-masa-birim]").selectOption("program");
    await p.locator("[data-masaya-ilet]").click(); await p.waitForTimeout(400);
    const o = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).oneriler.find((x) => x.id === "o-arsiv-sor"), K);
    ok(!!o.arsivdenCikti && !o.arsiv, "arşivdeki öneri sorulunca arşivden çıktı (yalnız arşivdeyken yazılır)");
    await gir("pr1", "#/programlar/oneriler");
    ok((await p.locator('[data-prg-soru="o-arsiv-sor"]').count()) === 1, "Programlar soruyu listesinde görüyor");
  }
  // 5. Elle arşive gönderilen devreden teklif Stok'tan kalkar, arşivde kalır
  await gir("pl1", "#/oneriler/o-devir");
  await p.locator('[data-oneri-alt] button[aria-haspopup="menu"]').first().click(); await p.waitForTimeout(150);
  await p.locator("[data-oneri-arsive]").click(); await p.waitForTimeout(400);
  const od = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).oneriler.find((x) => x.id === "o-devir"), K);
  ok(!!od.arsiv, "devreden teklif elle arşive gönderildi");
  tablo = await stokHaftasi(bilgi.hedef);
  ok((await tablo.locator('[data-tablo-satir="o-o-devir"]').count()) === 0, "arşive gönderilen teklif açık haftanın tablosundan kalktı");
  await gir("pl1", "#/ana"); await gir("pl1", "#/oneriler/o-devir");
  const od2 = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).oneriler.find((x) => x.id === "o-devir"), K);
  ok(!!od2.arsiv, "yeniden açılışta arşivde kaldı");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
