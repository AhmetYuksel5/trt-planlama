// Teslimi yakın masa önerisi (kullanıcı: Spor, Ekonomi, Programlar önerileri Stok'a düşüyor; teslimi gelecek
// haftaya kalmıyorsa Next Day'e düşsün): bu hafta teslimli spor önerisi Stok tablosunda yok, gelecek
// haftaki Stok'ta. Hazırlanan haftalıktan önceye düşen feature ve yalnız teslim günü olan iş de günlüğe düşer,
// Next Day'in "Öneri" penceresinde ayrı grupta (kullanıcı). Kural src/oneriPlanlari.ts → gunlugeDuserMi, gunlukTeklifler.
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
    const yeni = (id, tarih, ek = {}) => ({ ...kalip, id, tur: "spor", muhabirId: muhabir.id, durum: "degerlendiriliyor", paketId: undefined, hafta: undefined, hedefTarih: tarih, bitisTarihi: undefined, teslimTahmini: undefined, saha: undefined, talimatVeren: undefined, yon: undefined, kopyaKaynagi: undefined, arsiv: undefined, zaman: new Date().toISOString(), bicim: undefined, kaynakTuru: undefined, giren: undefined, planTarihi: undefined, planId: undefined, baslikId: undefined, haberBasligi: id, paketBasligi: id, ...ek });
    // Bu haftanın Stok'u açık olsun: kesinleşmiş haftanın günlü önerisi zaten Stok'ta değil (eski kural), yeni kural ayrı denensin.
    for (const h of d.haftalik) if (h.baslangic === buHafta) { h.durum = "hazirlik"; h.stokDurum = "hazirlik"; }
    d.oneriler.push(yeni("mg-yakin", sonGun), yeni("mg-uzak", gelecek), yeni("mg-yakin-ekonomi", sonGun, { tur: "ekonomi" }), yeni("mg-feature", sonGun, { tur: "feature" }),
      yeni("mg-teslim", undefined, { tur: "feature", teslimTahmini: sonGun }), yeni("mg-hafta", undefined, { tur: "program", hafta: buHafta }), yeni("mg-haber", sonGun, { tur: "haber" }),
      yeni("mg-ret", sonGun, { tur: "feature", durum: "reddedildi" }), yeni("mg-uzak-teslim", undefined, { tur: "feature", teslimTahmini: gelecek }));
    localStorage.setItem(k, JSON.stringify(d));
  }, { k: K, sonGun, gelecek, buHafta });
  const gelecekHafta = haftaBasi(gelecek);
  await stokHaftasi(buHafta);
  const t1 = p.locator(`[data-stok-tablo="${buHafta}"]`);
  ok((await t1.count()) === 1, "bu haftanın Stok tablosu açıldı");
  ok((await t1.locator('[data-tablo-satir="o-mg-yakin"]').count()) === 0, "bu hafta teslimli spor önerisi Stok'ta yok");
  ok((await t1.locator('[data-tablo-satir="o-mg-yakin-ekonomi"]').count()) === 0, "bu hafta teslimli ekonomi önerisi Stok'ta yok");
  ok((await t1.locator('[data-tablo-satir="o-mg-feature"]').count()) === 0, "bu hafta teslimli feature önerisi Stok'ta yok");
  ok((await t1.locator('[data-tablo-satir="o-mg-teslim"]').count()) === 0, "yalnız teslim günü olan feature Stok'ta yok");
  ok((await t1.locator('[data-tablo-satir="o-mg-hafta"]').count()) === 0, "yalnız haftası olan program Stok'ta yok");
  await stokHaftasi(gelecekHafta);
  const t2 = p.locator(`[data-stok-tablo="${gelecekHafta}"]`);
  ok((await t2.locator('[data-tablo-satir="o-mg-uzak"]').count()) === 1, "gelecek hafta teslimli spor önerisi Stok'ta");
  ok((await t2.locator('[data-tablo-satir="o-mg-uzak-teslim"]').count()) === 1, "gelecek hafta teslimli feature Stok'ta");
  // Next Day: açık planda, günü o plana yazılmamış işler ayrı grupta.
  const plan = await p.evaluate(({ k, bugun, sonGun }) => {
    const d = JSON.parse(localStorage.getItem(k));
    const l = d.planlar.filter((x) => x.tarih >= bugun && x.durum !== "devralindi").sort((a, b) => a.tarih.localeCompare(b.tarih));
    return l.find((x) => x.tarih !== sonGun) || l[0];
  }, { k: K, bugun: gun(0), sonGun });
  await git("#/nextday/" + plan.id);
  await p.locator('[data-arac="oneriler"]').first().click(); await p.waitForTimeout(500);
  const grup = p.locator('[data-oneri-grup^="gunluk-"]');
  ok((await grup.count()) >= 2, "Next Day'in Öneri penceresinde haftalıktan önceki işler grubu");
  const metin = (await grup.allInnerTexts()).join("\n");
  const beklenen = ["mg-teslim", "mg-hafta", ...(plan.tarih === sonGun ? [] : ["mg-yakin", "mg-yakin-ekonomi", "mg-feature"])];
  for (const x of beklenen) ok(new RegExp(x + "(?![-a-z])").test(metin), `${x} grupta`);
  for (const x of ["mg-uzak", "mg-haber", "mg-ret"]) ok(!metin.includes(x), `${x} grupta değil`);
  if (process.env.OUT) await p.screenshot({ path: process.env.OUT + "/masa-gunluk.png" });
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300);
  ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "390 pikselde taşma yok");
  if (process.env.OUT) await p.screenshot({ path: process.env.OUT + "/masa-gunluk-390.png" });
  await p.setViewportSize({ width: 1400, height: 1000 });
  // Gruptan plana ekleme: tarihi olmayan iş plana paketiyle girer, gruptan düşer.
  const kart = grup.locator(".oneri-karti, .oneri-satiri").filter({ hasText: "mg-teslim" }).first();
  p.on("dialog", (x) => x.accept());
  await ((await kart.count()) ? kart : grup).locator("[data-oneri-ekle]").first().click(); await p.waitForTimeout(500);
  const eklenen = await p.locator("[data-plana-ekle-formu]").getAttribute("data-plana-ekle-formu");
  await p.locator("[data-pe-ekle]").click(); await p.waitForTimeout(700);
  const son = await p.evaluate(({ k, id }) => { const d = JSON.parse(localStorage.getItem(k)); const o = d.oneriler.find((x) => x.id === id); return { durum: o.durum, planId: o.planId, paket: d.paketler.find((x) => x.oneriId === id)?.planId }; }, { k: K, id: eklenen });
  ok(son.durum === "planaEklendi" && son.planId === plan.id && son.paket === plan.id, "gruptan plana eklendi, paketi planda " + JSON.stringify(son));
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
