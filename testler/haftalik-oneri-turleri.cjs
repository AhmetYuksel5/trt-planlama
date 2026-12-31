// "Bu haftaya gelen öneriler" tür kutucuklarında (kullanıcı: bölümlere ayrılmış gelsin; hiçbir haber gözden ve
// değerlendirmeden kaçmasın): her öneri bir kutuda; sayı yalnız karar bekleyen; toplantıya
// götürürken sorulur; kesinleştirmede adlarıyla listelenir, kendiliğinden reddedilmez. 390 pikselde taşma yok.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  const hatalar = [], sorular = [];
  let kabul = true;
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (x) => { sorular.push(x.message()); kabul ? x.accept() : x.dismiss(); });
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(1000); };
  const oku = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/haftalik");
  const hid = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.durum === "hazirlik");
    const o = d.oneriler.find((x) => x.muhabirId && x.durum === "yeni" && !x.takipTuru);
    const oneri = (id, tur, ek = {}) => ({ ...o, id, tur, durum: "yeni", bicim: "pkg", haberBasligi: "مقترح " + id, paketBasligi: "مقترح " + id, hedefTarih: h.baslangic, bitisTarih: undefined, hafta: undefined, haftaGunu: undefined, planId: undefined, planTarihi: undefined, paketId: undefined, baslikId: undefined, arsiv: undefined, saha: undefined, talimatVeren: undefined, teslimTahmini: undefined, zaman: new Date().toISOString(), ...ek });
    d.oneriler = d.oneriler.filter((x) => ["planaEklendi", "reddedildi"].includes(x.durum) && !(x.hedefTarih >= h.baslangic));
    d.oneriler.push(oneri("ot-h1", "haber"), oneri("ot-h2", "haber", { hedefTarih: undefined, hafta: h.baslangic }), oneri("ot-f1", "feature"), oneri("ot-e1", "ekonomi"), oneri("ot-e2", "ekonomi"), oneri("ot-p1", "program"), oneri("ot-x", "ozel"), oneri("ot-g", "spor", { durum: "planaEklendi", paketId: "pk-ot-g" }), oneri("ot-r", "spor", { durum: "reddedildi" }));
    // Görevi verilmiş öneri paketiyle: paketsiz "plana eklendi"yi sistem yeniden bekleyene alır.
    d.paketler.push({ ...d.paketler.find((x) => x.muhabirId && !x.ozelId), id: "pk-ot-g", kod: "OTG", oneriId: "ot-g", tur: "spor", masaTakibi: "spor", durum: "onaylandi", gorev: { veren: "pl1", zaman: new Date().toISOString() }, sonTarih: h.baslangic, planId: undefined, planBaslikId: undefined, gelismeId: undefined, haftalikKalemId: undefined, stok: undefined, yayinlandi: undefined, newsdeskRed: undefined, iptal: undefined, baslik: "مهمة" });
    h.kalemler = []; h.dosyaBilgileri = []; h.canlilar = []; h.nafizeler = [];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return h.id;
  }, K);
  const ac = async () => { await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true))); await p.waitForTimeout(250); };
  await git("#/haftalik/" + hid);
  await ac();
  const kutu = (x) => p.locator(`main [data-hf-oneri-turu="${x}"]`);
  const sayi = async (x) => +(await kutu(x).locator("em").innerText());
  ok((await Promise.all(["haber", "feature", "ekonomi", "program", "spor", "ozel"].map(sayi))).join() === "2,1,2,1,0,1", "kutucuklarda bekleyen sayıları (görevli ve ret sayılmaz; özel yayın önerisi varsa kutusu)");
  ok((await kutu("haber").getAttribute("aria-selected")) === "true", "Haber açık geliyor");
  const main = () => p.locator("main").innerText();
  let y = await main();
  ok(["ot-h1", "ot-h2"].every((x) => y.includes("مقترح " + x)) && !y.includes("مقترح ot-e1") && !y.includes("مقترح ot-x"), "Haber'de yalnız haber önerileri");
  const gorulen = new Set();
  for (const x of ["haber", "feature", "ekonomi", "program", "spor", "ozel"]) {
    await kutu(x).click();
    await p.waitForTimeout(150);
    y = await main();
    for (const id of ["ot-h1", "ot-h2", "ot-f1", "ot-e1", "ot-e2", "ot-p1", "ot-x", "ot-g", "ot-r"]) if (y.includes("مقترح " + id)) gorulen.add(id);
  }
  ok(gorulen.size === 9, "her öneri bir kutuda: " + gorulen.size);
  if (process.env.EKRAN) { await kutu("ekonomi").click(); await p.screenshot({ path: `${process.env.EKRAN}/ot.png` }); }

  kabul = false;
  await p.getByRole("button", { name: /Haftalık toplantıya götür/ }).click();
  await p.waitForTimeout(300);
  ok(/7 öneri değerlendirilmedi/.test(sorular.at(-1) || "") && (await oku()).haftalik.find((h) => h.id === hid).durum === "hazirlik", "bekleyen öneri varken toplantıya götürme soruyor: " + sorular.at(-1));
  kabul = true;
  await p.getByRole("button", { name: /Haftalık toplantıya götür/ }).click();
  await p.waitForTimeout(500);
  await p.locator("[data-gozden-ac]").first().click();
  await p.waitForTimeout(400);
  ok((await p.locator("[data-gozden-oneri]").count()) === 7, "kesinleştirme penceresinde yedisi de adıyla");
  ok(!(await p.locator("[data-acik-reddet] input").isChecked()), "toplu ret işaretsiz");
  await p.locator("[data-gozden-kesinlestir]").click();
  await p.waitForTimeout(700);
  const d = await oku();
  ok(d.haftalik.find((h) => h.id === hid).durum === "kesinlesti" && ["ot-h1", "ot-h2", "ot-f1", "ot-e1", "ot-e2", "ot-p1", "ot-x"].every((id) => d.oneriler.find((o) => o.id === id).durum === "yeni"), "kesinleşti, hiçbir öneri kendiliğinden reddedilmedi");

  await p.setViewportSize({ width: 390, height: 844 });
  for (const dil of ["tr", "ar"]) {
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await git("#/haftalik/" + hid);
    await ac();
    ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0 && (await kutu("haber").boundingBox()).height >= 44, `390 ${dil}: taşma yok, kutucuk 44 piksel`);
  }
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
