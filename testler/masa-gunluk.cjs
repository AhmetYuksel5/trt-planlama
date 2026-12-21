// Teslimi yakın masa önerisi (kullanıcı: Spor, Ekonomi, Programlar önerileri Stok'a düşüyor; teslimi gelecek
// haftaya kalmıyorsa Next Day'e düşsün): bu hafta teslimli spor önerisi Stok tablosunda yok, gelecek
// haftaki Stok'ta. Kural src/stokSayfasi.ts → gunlugeDuserMi.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const gun = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
// Haftanın başı Cumartesi (tarih.ts → haftaBasi).
const haftaBasi = (g) => { const d = new Date(g + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 1) % 7)); return d.toISOString().slice(0, 10); };
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(1300); };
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
  await git("#/");
  // Bu haftanın son günü ve gelecek haftanın ortası.
  const buHafta = haftaBasi(gun(0));
  const sonGun = (() => { const d = new Date(buHafta + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + 6); return d.toISOString().slice(0, 10); })();
  const gelecek = (() => { const d = new Date(buHafta + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + 10); return d.toISOString().slice(0, 10); })();
  await p.evaluate(({ k, sonGun, gelecek, buHafta }) => {
    const d = JSON.parse(localStorage.getItem(k));
    const muhabir = d.kisiler.find((x) => x.birim === "muhabir" && !x.pasif);
    const kalip = d.oneriler.find((x) => x.muhabirId) ;
    const yeni = (id, tarih, ek = {}) => ({ ...kalip, id, tur: "spor", muhabirId: muhabir.id, durum: "degerlendiriliyor", paketId: undefined, hafta: undefined, hedefTarih: tarih, bitisTarihi: undefined, teslimTahmini: undefined, saha: undefined, talimatVeren: undefined, kaynakTuru: undefined, yon: undefined, kopyaKaynagi: undefined, arsiv: undefined, zaman: new Date().toISOString(), haberBasligi: id, paketBasligi: id, ...ek });
    // Bu haftanın Stok'u açık olsun: kesinleşmiş haftanın günlü önerisi zaten Stok'ta değil (eski kural), yeni kural ayrı denensin.
    for (const h of d.haftalik) if (h.baslangic === buHafta) { h.durum = "hazirlik"; h.stokDurum = "hazirlik"; }
    d.oneriler.push(yeni("mg-yakin", sonGun), yeni("mg-uzak", gelecek), yeni("mg-yakin-ekonomi", sonGun, { tur: "ekonomi" }), yeni("mg-feature", sonGun, { tur: "feature" }));
    localStorage.setItem(k, JSON.stringify(d));
  }, { k: K, sonGun, gelecek, buHafta });
  const gelecekHafta = haftaBasi(gelecek);
  await stokHaftasi(buHafta);
  const t1 = p.locator(`[data-stok-tablo="${buHafta}"]`);
  ok((await t1.count()) === 1, "bu haftanın Stok tablosu açıldı");
  ok((await t1.locator('[data-tablo-satir="o-mg-yakin"]').count()) === 0, "bu hafta teslimli spor önerisi Stok'ta yok");
  ok((await t1.locator('[data-tablo-satir="o-mg-yakin-ekonomi"]').count()) === 0, "bu hafta teslimli ekonomi önerisi Stok'ta yok");
  ok((await t1.locator('[data-tablo-satir="o-mg-feature"]').count()) === 1, "feature önerisi eskisi gibi Stok'ta");
  await stokHaftasi(gelecekHafta);
  const t2 = p.locator(`[data-stok-tablo="${gelecekHafta}"]`);
  ok((await t2.locator('[data-tablo-satir="o-mg-uzak"]').count()) === 1, "gelecek hafta teslimli spor önerisi Stok'ta");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
