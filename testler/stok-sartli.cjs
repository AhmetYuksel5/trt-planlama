// Stokta şartlı kabul (kullanıcı: şart karşılandıktan sonra görevlendirme postası için seçenek orada hazır olsun, şart
// karşılanınca doğrudan kabul olsun): kesinleşmiş haftada satırda şart ve "Şart karşılandı"; basınca paket ve kalem
// kabul, stok görevlendirmesinin postası olduğu yerde açık; gidince iz. Kapatılırsa "Görevlendirme" listesinde bekler.
// Geri bildirim ve görev postasında Planlama CC'de sabit (kullanıcı).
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
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1200); };
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/stok/teklifler");
  const hafta = await p.locator("[data-stok-hafta]").getAttribute("data-stok-hafta");
  const ids = await p.evaluate(([k, hafta]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.baslangic === hafta);
    const m = d.kisiler.filter((x) => x.birim === "muhabir" && x.eposta && !x.pasif && !x.hesapsiz);
    h.stokDurum = "kesinlesti";
    const ornek = d.paketler[0];
    const kalem = (id, strap, i) => ({ id, tur: "feature", bicimler: ["pkg"], metin: "تفاصيل " + strap, paketBasligi: strap, muhabirler: [m[i].id], karar: "sartli", kosul: "إذا وافقت العائلة", aktarim: { paketId: "p-" + id } });
    h.kalemler.push(kalem("ss-1", "صانع الفخار", 0), kalem("ss-2", "سوق الكتب القديمة", 1));
    for (const [id, strap, i] of [["ss-1", "صانع الفخار", 0], ["ss-2", "سوق الكتب القديمة", 1]])
      d.paketler.unshift({ id: "p-" + id, kod: "SS-" + i, baslik: strap, aciklama: "", sehir: ornek.sehir, muhabirId: m[i].id, tur: "feature", bicim: "pkg", stok: true, durum: "taslak", kosul: "إذا وافقت العائلة", haftalikKalemId: id, sahaGerekli: false, notlar: [], olusturma: new Date().toISOString(), guncelleme: new Date().toISOString() });
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
    return { hid: h.id, planlama: d.cagrilar[0].kime };
  }, [K, hafta]);
  const kalem = async (id) => (await veri()).haftalik.find((h) => h.id === ids.hid).kalemler.find((k) => k.id === id);
  const paket = async (id) => (await veri()).paketler.find((x) => x.id === "p-" + id);

  await git("#/stok/teklifler");
  const kutu = (id) => p.locator(`[data-st-sart="p-${id}"]`);
  ok((await kutu("ss-1").count()) === 1 && (await kutu("ss-1").innerText()).includes("إذا وافقت العائلة"), "kesinleşmiş haftada şartlı satırda şart yazılı");
  ok((await kutu("ss-1").locator("[data-sartli-kabul]").innerText()).includes("Şart karşılandı"), "satır seçilmeden Şart karşılandı düğmesi");
  if (process.env.OUT) await p.screenshot({ path: `${process.env.OUT}/stok-sartli.png` });

  // 1. Şart karşılandı: kabul ve posta aynı yerde
  await kutu("ss-1").locator("[data-sartli-kabul]").click(); await p.waitForTimeout(700);
  ok((await paket("ss-1")).durum === "onaylandi" && (await kalem("ss-1")).karar === "kabul", "paket ve haftalıktaki karar kabul oldu");
  const pen = p.locator("dialog[open]").last();
  ok((await pen.locator("[data-takdir-paket]").count()) === 1 && (await pen.locator('[data-takdir-paket="ss-1"]').count()) === 1, "görevlendirme postası olduğu yerde açıldı, yalnız bu iş");
  ok((await pen.locator("[data-takdir-posta-konu]").inputValue()).includes("صانع الفخار") && (await pen.locator("[data-takdir-tablo]").count()) === 1, "posta dolu, stok görevlendirmesinin tablosuyla");
  ok((await pen.locator("[data-takdir-onizleme-cc]").innerText()).includes(ids.planlama), "Planlama CC'de");
  if (process.env.OUT) await p.screenshot({ path: `${process.env.OUT}/stok-sartli-posta.png` });
  await pen.locator("[data-takdir-gonder]").click(); await p.waitForTimeout(700);
  ok(!!(await paket("ss-1")).takdirBildirimi && !!(await kalem("ss-1")).takdirBildirimi, "posta gitti, iz pakette ve kalemde");
  await p.keyboard.press("Escape"); await p.waitForTimeout(300);
  ok((await kutu("ss-1").count()) === 0, "şartlı satır tekliflerden çıktı");

  // 2. Posta kapatılırsa iş kaybolmaz: Görevlendirme listesinde
  await kutu("ss-2").locator("[data-sartli-kabul]").click(); await p.waitForTimeout(700);
  await p.keyboard.press("Escape"); await p.waitForTimeout(300);
  await p.locator("[data-stok-gorevlendirme]").click(); await p.waitForTimeout(400);
  ok((await p.locator('dialog[open] [data-takdir-paket="ss-2"]').count()) === 1 && !(await paket("ss-2")).takdirBildirimi, "gönderilmeyen posta Görevlendirme listesinde bekliyor");

  // 3. Önerinin geri bildirimi: Planlama kilitli, taslakta CC'de, kutu boşaltılsa da
  const oid = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const o = d.oneriler.find((x) => x.muhabirId && !x.arsiv && x.durum !== "teklif" && !x.planId && d.kisiler.find((y) => y.id === x.muhabirId)?.eposta);
    Object.assign(o, { durum: "reddedildi", gerekce: "x", geriBildirim: undefined });
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
    return o.id;
  }, K);
  await git("#/oneriler/" + oid);
  await p.locator("[data-geri-bildirim-ac]").first().click(); await p.waitForTimeout(400);
  const gb = p.locator("[data-geri-bildirim-formu]");
  ok((await gb.locator("[data-gb-cc-sabit]").getAttribute("data-gb-cc-sabit")) === ids.planlama, "geri bildirimde Planlama kilitli");
  await gb.locator("[data-gb-cc]").fill("");
  const href = decodeURIComponent((await gb.locator('a[href^="mailto:"]').getAttribute("href")) ?? "");
  ok(new RegExp(`[?&]cc=[^&]*${ids.planlama.replace(/\./g, "\\.")}`, "i").test(href), "taslağın CC'sinde Planlama");

  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await p.evaluate(([k, hid]) => { const d = JSON.parse(localStorage.getItem(k)); const pk = d.paketler.find((x) => x.id === "p-ss-2"); pk.durum = "taslak"; d.haftalik.find((h) => h.id === hid).kalemler.find((x) => x.id === "ss-2").karar = "sartli"; localStorage.setItem(k, JSON.stringify(d)); }, [K, ids.hid]);
    await git("#/stok/teklifler");
    ok((await kutu("ss-2").count()) === 1 && (await kutu("ss-2").locator("[data-sartli-kabul]").evaluate((e) => e.offsetHeight)) >= 44, `telefonda düğme 44 piksel (${dil})`);
    ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `390'da taşma yok (${dil})`);
  }
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
