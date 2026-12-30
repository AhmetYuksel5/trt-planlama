// Haftalığın gün gündeminde Ekonomi ve Spor başlıkları (kullanıcı): birim görüşünden sonra görevlendirilen paket teslim
// gününün altında; plan ekranı, belge, çıktı. Gündemdeki önerinin görevi kalemine bağlanır, kesinleşince ikinci paket
// açılmaz. "Haber merkezi (stok)" seçimi geçerli kalır. 390 pikselde taşma yok (tr, ar).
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
  p.on("dialog", (x) => x.accept());
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(900); };
  const oku = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/oneriler");
  const kur = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.durum === "hazirlik");
    const o = d.oneriler.find((x) => x.muhabirId && ["yeni", "degerlendiriliyor"].includes(x.durum) && !x.takipTuru);
    const z = new Date().toISOString();
    const oneri = (id, tur, ad) => ({ ...o, id, tur, durum: "degerlendiriliyor", bicim: "pkg", haberBasligi: ad, paketBasligi: ad, gelisme: "نص", hedefTarih: h.baslangic, bitisTarih: undefined, haftaGunu: undefined, planId: undefined, paketId: undefined, baslikId: undefined, planTarihi: undefined, arsiv: undefined, saha: undefined, talimatVeren: undefined, zaman: z });
    d.oneriler.push(oneri("hm-spor", "spor", "تقرير رياضي"), oneri("hm-eko", "ekonomi", "تقرير اقتصادي"), oneri("hm-kalem", "spor", "تقرير في الأجندة"), oneri("hm-stok", "spor", "تقرير للمخزون"));
    const soru = (id, birim) => ({ id: "ms-" + id, oneriId: id, birim, soran: "pl1", zaman: z, cevap: { kabul: true, kisiId: "sp1", zaman: z } });
    d.masaSorulari = [...(d.masaSorulari ?? []), soru("hm-spor", "spor"), soru("hm-eko", "ekonomi"), soru("hm-kalem", "spor"), soru("hm-stok", "spor")];
    h.kalemler = [{ id: "hmk", tarih: h.baslangic, oneriId: "hm-kalem", metin: "", paketBasligi: "تقرير في الأجندة", yer: "أنقرة", tur: "spor", bicimler: ["pkg"], muhabirler: [o.muhabirId], karar: "bekliyor" }];
    h.dosyaBilgileri = []; h.canlilar = []; h.nafizeler = [];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { hid: h.id, gun: h.baslangic };
  }, K);
  const gorevlendir = async (id, masa) => {
    await git("#/oneriler/" + id);
    await p.locator("[data-oneri-alt] button[aria-haspopup='menu']").first().click();
    await p.waitForTimeout(200);
    await p.click("[data-oneri-dogrudan-gorev]");
    await p.waitForTimeout(300);
    if (masa !== undefined) await p.selectOption("[data-oneri-gorev-masa]", masa);
    await p.click("[data-oneri-gorev-formu] [data-oneri-gorevlendir]");
    await p.waitForTimeout(500);
  };
  for (const id of ["hm-spor", "hm-eko", "hm-kalem"]) await gorevlendir(id);
  await gorevlendir("hm-stok", "");
  let d = await oku();
  const pk = (id) => d.paketler.filter((x) => x.oneriId === id);
  ok(pk("hm-spor")[0]?.masaTakibi === "spor" && pk("hm-spor")[0].sonTarih === kur.gun, "görev paketi masanın takibinde");
  ok(pk("hm-kalem")[0]?.haftalikKalemId === "hmk" && d.haftalik.find((h) => h.id === kur.hid).kalemler[0].karar === "kabul", "gündemdeki önerinin görevi kalemine bağlandı, kalem kabul");

  await git("#/haftalik/" + kur.hid);
  const kart = (m) => p.locator(`main [data-hafta-masa="${m}"][data-hafta-masa-gun="${kur.gun}"]`);
  ok((await kart("spor").count()) === 1 && (await kart("ekonomi").count()) === 1, "plan ekranında o günün Ekonomi ve Spor kartı");
  await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  const sporYazi = await kart("spor").innerText();
  ok(sporYazi.includes("تقرير رياضي") && sporYazi.includes("تقرير في الأجندة") && !sporYazi.includes("تقرير اقتصادي"), "Spor'da görevli paket ve masanın kalemi");
  ok((await kart("ekonomi").innerText()).includes("تقرير اقتصادي"), "Ekonomi'de kendi paketi");
  ok((await kart("spor").locator("[data-hafta-masa-paketi]", { hasText: "تقرير في الأجندة" }).count()) === 0, "kalemi olan paket iki kez yazılmaz");
  if (process.env.EKRAN) { await kart("ekonomi").scrollIntoViewIfNeeded(); await p.screenshot({ path: `${process.env.EKRAN}/hm-plan.png` }); }

  for (const y of ["belge", "cikti"]) {
    await git(`#/haftalik/${kur.hid}/${y}`);
    const bolum = p.locator(`.cikti:visible [data-hafta-masa="spor"]`).first();
    const yazi = await bolum.innerText();
    ok(yazi.includes("تقرير رياضي") && yazi.includes("تقرير في الأجندة"), `${y}: Spor başlığı altında`);
    ok((await p.locator('.cikti:visible [data-hafta-masa="ekonomi"]').first().innerText()).includes("تقرير اقتصادي"), `${y}: Ekonomi başlığı altında`);
    if (process.env.EKRAN && y === "cikti") { await bolum.scrollIntoViewIfNeeded(); await p.screenshot({ path: `${process.env.EKRAN}/hm-cikti.png` }); }
  }

  // "Haber merkezi (stok)" seçimi sistemin açılış işiyle masaya dönmez.
  d = await oku();
  ok(pk("hm-stok")[0].stok && !pk("hm-stok")[0].masaTakibi, "Haber merkezi seçilen paket yeniden açılınca da stokta");
  await git("#/stok/uretim");
  await p.getByRole("tab", { name: /Üretimde/ }).or(p.locator("main button", { hasText: /^Üretimde/ })).last().click();
  await p.waitForTimeout(300);
  ok((await p.locator("main").innerText()).includes("تقرير للمخزون"), "Stok › Üretimde görünüyor");

  // Kesinleşince ikinci paket yok.
  await p.evaluate(([k, id]) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.haftalik.find((h) => h.id === id).durum = "toplantida";
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K, kur.hid]);
  await git("#/haftalik/" + kur.hid);
  await p.locator("[data-gozden-ac]").first().click();
  await p.waitForTimeout(500);
  await p.locator("[data-gozden-kesinlestir]").click();
  await p.waitForTimeout(900);
  d = await oku();
  const hafta = d.haftalik.find((h) => h.id === kur.hid);
  ok(hafta.durum === "kesinlesti", "hafta kesinleşti: " + hafta.durum);
  const kalemPaketleri = d.paketler.filter((x) => x.haftalikKalemId === "hmk" || x.oneriId === "hm-kalem");
  ok(kalemPaketleri.length === 1 && hafta.kalemler[0]?.aktarim?.paketId === kalemPaketleri[0].id, "kesinleşince ikinci paket açılmadı: " + kalemPaketleri.length);
  await git("#/haftalik/" + kur.hid);
  ok((await kart("spor").count()) === 1, "kesinleşen haftada da başlık yerinde");

  await p.setViewportSize({ width: 390, height: 844 });
  for (const dil of ["tr", "ar"]) {
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    for (const y of ["", "/belge", "/cikti"]) {
      await git("#/haftalik/" + kur.hid + y);
      await p.evaluate(() => document.querySelectorAll("main details[data-hafta-masa]").forEach((x) => (x.open = true)));
      const t = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      ok(t <= 0, `390 ${dil}${y}: ${t}`);
    }
  }
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
