// Stok: kesinleşmiş haftalığa sonradan gelen (o haftalığın kalemi olmayan) öneri ana tabloda değil,
// kapalı "Sonradan eklenenler" grubunda; olay günü olan geç öneri stokta hiç yok, Next Day'de (kullanıcı).
// Tablo yalnız Stok sayfasında (Weekly'de stok bölümü yok); hafta orada seçilir.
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
  await git("#/haftalik/hf-gelecek");
  // Tablodaki, kalemi olan bir stok önerisinin kalemsiz kopyası: haftalık kesinleştikten sonra gelmiş gibi.
  const bilgi = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.id === "hf-gelecek") || d.haftalik[0];
    const kalem = h.kalemler.find((x) => x.oneriId && !x.tarih && ["feature", "rapor"].includes(x.tur));
    const o = kalem && d.oneriler.find((x) => x.id === kalem.oneriId);
    if (!o) return null;
    const ilk = h.baslangic, gun = ilk.slice(0, 8) + String(+ilk.slice(8) + 2).padStart(2, "0");
    // Günsüz (zamana bağlı değil) geç öneri: stokta, ayrı grupta.
    d.oneriler.push({ ...o, id: "o-sonradan", paketId: undefined, hedefTarih: undefined, bitisTarihi: undefined, teslimTahmini: gun, haberBasligi: "تقرير جاء لاحقاً", paketBasligi: "تقرير جاء لاحقاً" });
    // Olay günü olan geç öneri: günlük, stokta hiç yok (Next Day'de).
    d.oneriler.push({ ...o, id: "o-gunluk", paketId: undefined, hedefTarih: gun, teslimTahmini: undefined, haberBasligi: "حدث يومي", paketBasligi: "حدث يومي" });
    h.durum = "kesinlesti";
    localStorage.setItem(k, JSON.stringify(d));
    return { asil: o.id, h: h.id, bas: h.baslangic };
  }, K);
  ok(!!bilgi, "örnek öneri bulundu");
  await git("#/haftalik/" + bilgi.h);
  ok((await p.locator(`[data-stok-tablo="${bilgi.bas}"]`).count()) === 0, "Weekly'de stok tablosu yok");
  await stokHaftasi(bilgi.bas);
  await p.evaluate(() => document.querySelectorAll("main details:not([data-st-kaldirilanlar]):not([data-st-sonradan]):not([open])").forEach((x) => (x.open = true)));
  const tablo = p.locator(`[data-stok-tablo="${bilgi.bas}"]`);
  const grup = tablo.locator("[data-st-sonradan]");
  ok((await grup.count()) === 1 && (await grup.getAttribute("open")) === null, "Sonradan eklenenler ayrı ve kapalı");
  ok((await grup.locator('[data-tablo-satir="o-o-sonradan"]').count()) === 1, "sonradan gelen grubun içinde");
  ok((await tablo.locator("table.st-izgara").first().locator('[data-tablo-satir="o-o-sonradan"]').count()) === 0, "ana tabloda yok");
  ok((await tablo.locator('[data-tablo-satir="o-o-gunluk"]').count()) === 0, "günü olan geç öneri stokta yok");
  ok((await tablo.locator(`[data-tablo-satir="o-${bilgi.asil}"]`).count()) === 1, "kesinleşmeden önceki satır ana tabloda");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
