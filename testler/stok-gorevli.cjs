// Stok › Teklifler'in tablosunda görevlendirilmiş iş yok, yalnız yeni teklifler (kullanıcı: üretimde olan oradan
// takip ediliyor). İş başka yerde görünüyorsa çıkar, görünmüyorsa kalır; kesinleşmiş haftanın çıktısı boşalmaz.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/", K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1400, height: 1000 }, permissions: ["clipboard-read", "clipboard-write"] });
  const p = await c.newPage();
  p.setDefaultTimeout(8000);
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(1200); };
  const kopya = async () => { await p.click('[data-tablo-arac="kopya"]'); await p.waitForTimeout(400); return p.evaluate(() => navigator.clipboard.readText()); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/stok/teklifler");
  const hafta = await p.locator("[data-stok-hafta]").getAttribute("data-stok-hafta");
  const kur = (kesin) => p.evaluate(({ k, hafta, kesin }) => {
    const d = JSON.parse(localStorage.getItem(k));
    const gun = new Date(Date.parse(hafta) + 3 * 864e5).toISOString().slice(0, 10);
    const mu = d.kisiler.find((x) => x.birim === "muhabir" && !x.pasif);
    const ok = d.oneriler.find((x) => x.muhabirId), pk = d.paketler.find((x) => x.stok && x.tur === "feature");
    const plan = d.planlar[0].id;
    d.oneriler = d.oneriler.filter((o) => o.tur === "haber" && !o.saha);
    let h = d.haftalik.find((x) => x.baslangic === hafta);
    if (!h) d.haftalik.push((h = { id: "hf-g", baslangic: hafta, anaKonular: [], kalemler: [], olusturan: "pl1", olusturma: new Date().toISOString() }));
    h.durum = "hazirlik"; h.stokDurum = kesin ? "kesinlesti" : "hazirlik"; for (const x of d.haftalik) x.kalemler = x.kalemler.filter((y) => y.tarih);
    const bos = { paketId: undefined, planId: undefined, planTarihi: undefined, hafta, hedefTarih: undefined, bitisTarih: undefined, teslimTahmini: gun, saha: undefined, talimatVeren: undefined, kaynakTuru: undefined, yon: undefined, kopyaKaynagi: undefined, arsiv: undefined, masa: undefined, programId: undefined };
    const on = (id, ek = {}) => d.oneriler.push({ ...ok, ...bos, id, tur: "feature", muhabirId: mu.id, durum: "degerlendiriliyor", zaman: new Date().toISOString(), haberBasligi: id, paketBasligi: id, ...ek });
    const paket = (id, oneriId, ek = {}) => d.paketler.push({ ...pk, id, kod: id, oneriId, baslik: id, muhabirId: mu.id, tur: "feature", stok: true, durum: "onaylandi", uretim: undefined, gorev: undefined, planId: undefined, ozelId: undefined, haftalikKalemId: undefined, sonTarih: gun, yayinlandi: undefined, masaTakibi: undefined, masraflar: undefined, takdirBildirimi: undefined, ...ek });
    const gorev = { veren: "pl1", zaman: new Date().toISOString() };
    on("sg-yeni");
    on("sg-gorevli", { durum: "planaEklendi", paketId: "pp-gorevli" }); paket("pp-gorevli", "sg-gorevli", { gorev });
    on("sg-alinacak", { durum: "planaEklendi", paketId: "pp-alinacak" }); paket("pp-alinacak", "sg-alinacak");
    on("sg-hazir", { durum: "planaEklendi", paketId: "pp-hazir" }); paket("pp-hazir", "sg-hazir", { durum: "tamamlandi" });
    on("sg-masa", { tur: "ekonomi", durum: "planaEklendi", paketId: "pp-masa" }); paket("pp-masa", "sg-masa", { tur: "ekonomi", stok: undefined, gorev, masaTakibi: "ekonomi" });
    on("sg-planda", { durum: "planaEklendi", paketId: "pp-planda", planId: plan }); paket("pp-planda", "sg-planda", { stok: undefined, planId: plan });
    on("sg-yeniden", { durum: "planaEklendi", paketId: "pp-eski" }); paket("pp-eski", "sg-yeniden", { durum: "iptal" }); paket("pp-yeni", "sg-yeniden", { gorev });
    // Toplantıda kabul edilip paketi doğan, ve şartlı kabul edilen (paketi taslakta) kalem.
    const kl = (id, oneriId, karar, paketId) => h.kalemler.push({ id, baslikId: undefined, metin: oneriId, tur: "feature", bicimler: ["feature"], paketBasligi: oneriId, muhabirler: [mu.id], teslimGunu: gun, oneriId, karar, ...(karar === "sartli" && { kosul: "شرط" }), aktarim: { paketId } });
    on("sg-kabul", { durum: "planaEklendi", paketId: "pp-kabul" }); kl("kl-kabul", "sg-kabul", "kabul", "pp-kabul"); paket("pp-kabul", "sg-kabul", { haftalikKalemId: "kl-kabul" });
    on("sg-sartli", { durum: "planaEklendi", paketId: "pp-sartli" }); kl("kl-sartli", "sg-sartli", "sartli", "pp-sartli"); paket("pp-sartli", "sg-sartli", { durum: "taslak", kosul: "شرط", haftalikKalemId: "kl-sartli" });
    on("sg-iptal", { durum: "planaEklendi", paketId: "pp-iptal" }); kl("kl-iptal", "sg-iptal", "kabul", "pp-iptal"); paket("pp-iptal", "sg-iptal", { durum: "iptal", haftalikKalemId: "kl-iptal" });
    localStorage.setItem(k, JSON.stringify(d));
  }, { k: K, hafta, kesin });
  const satirVar = (id, kap = "") => p.locator(`${kap} [data-tablo-satir="o-${id}"]`).count();

  await kur(false);
  await git("#/stok/teklifler");
  ok((await satirVar("sg-yeni")) === 1, "yeni teklif tabloda");
  for (const x of ["sg-gorevli", "sg-alinacak", "sg-hazir", "sg-masa", "sg-planda", "sg-kabul", "sg-yeniden"]) ok((await satirVar(x)) === 0, `görevlendirilmiş iş tabloda yok: ${x}`);
  ok((await satirVar("sg-sartli")) === 1, "şartlı kabul (görev verilmemiş) tabloda");
  ok((await satirVar("sg-iptal", "[data-st-kaldirilanlar]")) === 1, "iptal edilen kaldırılanlarda");
  const yer = Object.fromEntries(await p.locator("[data-st-gorevli-yer]").evaluateAll((l) => l.map((x) => [x.dataset.stGorevliYer, +x.querySelector("em").textContent])));
  ok(JSON.stringify(yer) === JSON.stringify({ uretim: 4, stokta: 1, programlar: 1, nextday: 1 }), "nerede takip edildiği sayıyla: " + JSON.stringify(yer));
  ok(/Teklifler\s*2\b/.test(await p.locator(".kart").filter({ has: p.locator("[data-stok-hafta]") }).last().innerText()), "başlıktaki sayı listelenen kadar");
  if (process.env.OUT) await p.screenshot({ path: process.env.OUT + "/stok-gorevli.png" });
  let m = await kopya();
  ok(m.includes("sg-yeni") && m.includes("sg-sartli") && !/sg-(gorevli|alinacak|hazir|masa|planda|kabul|yeniden|iptal)/.test(m), "açık haftanın çıktısı da yalnız teklifler");
  // Tablodan çıkan iş gerçekten orada.
  await p.click('[data-st-gorevli-yer="uretim"]'); await p.waitForTimeout(600);
  let u = "";
  for (const a of ["alinacak", "uretimde"]) { await p.click(`[data-stok-uretim-alan="${a}"]`); await p.waitForTimeout(300); u += await p.locator("[data-stok-paket]").evaluateAll((l) => l.map((x) => x.dataset.stokPaket).join(" ")) + " "; }
  ok(["pp-gorevli", "pp-alinacak", "pp-kabul", "pp-yeni"].every((x) => u.includes(x)), "çıkan işler Üretim'de görünüyor");
  await git("#/stok/stokta");
  ok((await p.locator('[data-stok-paket="pp-hazir"]').count()) === 1, "hazır olan Stokta'da görünüyor");

  // Kesinleşmiş hafta: ekranda yok, çıktıda toplantının kabul ettiği duruyor.
  await p.evaluate(() => { const d = localStorage.getItem("trt-planlama-dil"); localStorage.clear(); localStorage.setItem("trt-planlama-dil", d); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/stok/teklifler"); await kur(true); await git("#/stok/teklifler");
  for (let i = 0; i < 4; i++) { const h = await p.locator("[data-stok-hafta]").getAttribute("data-stok-hafta"); if (h === hafta) break; await p.locator(".stok-hafta .prg-hafta button").nth(h > hafta ? 0 : 1).click(); await p.waitForTimeout(300); }
  ok((await satirVar("sg-kabul")) === 0 && (await p.locator("[data-st-gorevli]").count()) === 1, "kesinleşmiş haftada kabul edilen iş tabloda yok, sayısı var");
  m = await kopya();
  ok(m.includes("sg-kabul") && !m.includes("sg-gorevli") && !m.includes("sg-yeni"), "kesinleşmiş haftanın çıktısında kabul edilen duruyor, sonradan gelen yok");

  await p.setViewportSize({ width: 390, height: 844 });
  for (const dil of ["tr", "ar"]) {
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await git("#/stok/teklifler");
    ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "390 pikselde taşma yok " + dil);
    if (process.env.OUT) { await p.locator(".stok-tablo").scrollIntoViewIfNeeded(); await p.screenshot({ path: `${process.env.OUT}/stok-gorevli-390-${dil}.png` }); }
  }
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
