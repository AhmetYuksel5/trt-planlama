// Haftalık çıktı plan kâğıdıyla birebir (kullanıcı): plana eklenen her iş (ekonomi, feature, program, karar bekleyen
// dahil) çıktıda gününde. Stok süreci yalnız Stok sayfasından yürüdüğü için (kullanıcı kararı) Weekly ekranı da çıktısı da
// stok tablosu basmaz; günü verilen stok işi (feature dahil) Stok sayfasının tablosundan çıkar.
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
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(1300); };
  // Stok'ta hafta seçimi ekran durumunda (history.state), adresle ya da localStorage'la verilemez: düğmelerle gidilir.
  const stokHaftasi = async (h) => {
    await git("#/stok/teklifler");
    for (let i = 0; i < 8; i++) {
      const s = await p.locator("[data-stok-hafta]").getAttribute("data-stok-hafta");
      if (s === h) break;
      await p.locator(".stok-hafta .prg-hafta button").nth(s > h ? 0 : 1).click(); await p.waitForTimeout(300);
    }
  };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/haftalik");
  const x = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((y) => y.id === "hf-gelecek");
    const gunlu = h.kalemler.filter((y) => y.tarih && y.karar !== "ret" && y.onInceleme?.durum !== "reddedildi").map((y) => y.metin || y.paketBasligi);
    // Günü verilen feature: Stok tablosundan çıkmalı
    const f = h.kalemler.find((y) => y.tur === "feature" && !y.tarih);
    f.tarih = h.baslangic;
    localStorage.setItem(k, JSON.stringify(d));
    return { hid: h.id, bas: h.baslangic, gunlu, f: f.id, fStrap: f.paketBasligi || f.metin };
  }, K);
  const satirlar = (sec) => p.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => !e.classList.contains("dusuk")).map((e) => e.querySelectorAll("td")[3]?.textContent.trim()), sec);
  await git(`#/haftalik/${x.hid}`);
  ok((await p.locator("[data-hf-stok-tablosu]").count()) === 0, "Weekly plan ekranında stok tablosu yok");
  await stokHaftasi(x.bas);
  const stok = await satirlar(`[data-stok-tablo="${x.bas}"] tbody tr`);
  ok(stok.length > 0, "Stok sayfasında haftanın tablosu: " + stok.length);
  ok(!stok.includes(x.fStrap), "günü verilen feature stok tablosunda yok");
  await git(`#/haftalik/${x.hid}/cikti`);
  ok((await p.locator("article.cikti [data-hf-stok-cikti]").count()) === 0, "Weekly çıktısında stok tablosu yok");
  const metin = await p.locator("article.cikti").first().innerText();
  const eksik = x.gunlu.filter((m) => m && !metin.includes(m.slice(0, 25)));
  ok(eksik.length === 0, "günlerdeki her kalem çıktıda (ekonomi, karar bekleyen dahil) " + JSON.stringify(eksik));
  ok(metin.includes(x.fStrap.slice(0, 25)), "günü verilen feature çıktıda gününde");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
