// Weekly'de özel yayın (kullanıcı): gün bölümünde, o güne düşen özel yayın içerikleri yayının adıyla açılan başlık
// altında; nafizeler gün bölümlerine girmez, özel yayın bölümünde bütün olarak; özel yayın bölümünde gün başlığı yok.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1300, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1300); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/");
  const x = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const hf = d.haftalik[0];
    const g = (n) => new Date(new Date(hf.baslangic + "T12:00:00").getTime() + n * 864e5).toISOString().slice(0, 10);
    const o = d.ozel[0];
    o.planaBekliyor = undefined;
    const pk = d.paketler.find((y) => y.ozelId === o.id && y.gorev) || d.paketler[0];
    Object.assign(pk, { ozelId: o.id, gorev: pk.gorev || { veren: "pl1", zaman: g(0) }, durum: "onaylandi", yayinGunu: g(2), baslik: "تقرير الخاص اليوم الثالث" });
    o.gunPlanlari = { ...(o.gunPlanlari || {}), [g(2)]: "خطة اليوم الثالث للتغطية" };
    if (o.tarih > g(2)) o.tarih = g(0);
    if (!o.bitis || o.bitis < g(2)) o.bitis = g(4);
    // Günde dosyasız kalem: özel yayın متابعات'ın üstünde olmalı.
    hf.kalemler.push({ id: "hk-mt", tarih: g(2), metin: "متابعة للاختبار", yer: "أنقرة", tur: "haber", bicimler: [], muhabirler: [], karar: "kabul" });
    d.canliYayinlar.push({ id: "cy-wg", planId: "", ozelId: o.id, konu: "نافذة الخاص", aciklama: "", tarih: g(2), saatGmt: "09:00", yer: "واشنطن" });
    localStorage.setItem(k, JSON.stringify(d));
    return { hf: hf.id, gun: g(2), ozel: o.id, ad: o.ad };
  }, K);
  for (const yol of [`#/haftalik/${x.hf}/cikti`, `#/haftalik/${x.hf}/belge`]) {
    await git(yol);
    // Belge görünümünde belge iki kopya çizilebiliyor (önizleme ve düzen): ilkine bakılır.
    const gunde = p.locator(`[data-gun-ozel="${x.ozel}"][data-gun-ozel-tarih="${x.gun}"]`).first();
    ok((await gunde.count()) === 1, `${yol}: gün bölümünde özel yayın başlığı`);
    const metin = await gunde.innerText().catch(() => "");
    ok(metin.includes(x.ad) && metin.includes("تقرير الخاص اليوم الثالث") && !metin.includes("نافذة الخاص"), `${yol}: başlık altında o günün içeriği, nafize yok`);
    ok(metin.includes("خطة اليوم الثالث للتغطية"), `${yol}: o günün açıklaması da (günün planı komple)`);
    const once = await p.evaluate(([oz, g]) => {
      const gun = document.querySelector(`[data-hf-gun="${g}"]:not([data-hf-dosya])`);
      const ozel = gun?.querySelector(`[data-gun-ozel="${oz}"]`);
      const mt = gun?.querySelector('[data-hf-dosya=""]');
      return !!ozel && !!mt && !!(ozel.compareDocumentPosition(mt) & Node.DOCUMENT_POSITION_FOLLOWING);
    }, [x.ozel, x.gun]);
    ok(once, `${yol}: özel yayın متابعات'ın üstünde`);
    const bolum = p.locator(`[data-hafta-ozel-yayin="${x.ozel}"]`).first();
    ok((await bolum.locator("h4.gun").count()) === 0 && (await bolum.innerText()).includes("نافذة الخاص"), `${yol}: özel yayın bölümü bütün, gün başlığı yok, nafize orada`);
  }
  await git(`#/haftalik/${x.hf}`);
  ok((await p.locator(`[data-gun-ozel="${x.ozel}"]`).count()) >= 1, "plan ekranında gün bloğunda");
  ok(await p.evaluate(([oz, g]) => {
    const gun = document.querySelector(`section.gun-blogu[data-hf-gun="${g}"]`);
    const ozel = gun?.querySelector(`[data-gun-ozel="${oz}"]`);
    const mt = gun?.querySelector('.dosya-grubu[data-hf-dosya=""]');
    return !!ozel && !!mt && !!(ozel.compareDocumentPosition(mt) & Node.DOCUMENT_POSITION_FOLLOWING);
  }, [x.ozel, x.gun]), "plan ekranında da متابعات'ın üstünde");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
