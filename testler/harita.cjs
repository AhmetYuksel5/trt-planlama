// Dünya masası (harita.ts, ekranlar/harita): olay haritası ile günlük masa birleşik. Olaylar gündem
// akışından (demo haberleri), muhabirler ve işler kayıttan. Gündem izni olmayan olay katmanını görmez,
// muhabir sayfaya giremez. Adlar kurgusal.
const { chromium } = require(process.env.PW || "playwright");
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const ADRES = "http://localhost:4173/";
const bekle = (p, ms) => p.waitForTimeout(ms);

async function ac(b, kisi, { gen = 1440, dil = "tr" } = {}) {
  const p = await b.newPage({ viewport: { width: gen, height: gen < 500 ? 844 : 900 } });
  p.hatalar = [];
  p.on("pageerror", (e) => p.hatalar.push(e.message));
  // Sokak servisi ve yer araması testte dışarı çıkmaz (sokaklar sahne-harita.cjs'te): ülkelerle çalışmayı dener.
  await p.route(/openfreemap|nominatim/, (r) => r.abort());
  await p.goto(ADRES);
  await p.evaluate(([k, d]) => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", k); localStorage.setItem("trt-planlama-dil", d); }, [kisi, dil]);
  await p.goto("about:blank");
  await p.goto(ADRES + "#/harita");
  await p.waitForSelector("[data-hr-hazir]", { timeout: 15000 }).catch(() => {});
  await bekle(p, 600);
  return p;
}
const olcek = (p) => p.locator("[data-hr-gl]").getAttribute("data-hr-zoom").then(Number);

(async () => {
  const b = await chromium.launch();

  // 1. Planlama (gündem izni yok): harita, masa ve muhabir hatlarından gelen haber var; gündem katmanı yok.
  let p = await ac(b, "pl1");
  ok(await p.locator("[data-hr-gl][data-hr-hazir] canvas").count() === 1, "sokak haritası açıldı");
  ok(await p.locator('a[href="#/harita"]').count() > 0, "menüde Dünya masası");
  ok(await p.locator("[data-hr-katman=olay]").count() === 0, "gündem izni yokken Olaylar katmanı yok");
  const hatOlay = await p.locator("[data-hr-olay]").count();
  ok(hatOlay > 0 && (await p.locator("[data-hr-hat-cip]").count()) === hatOlay, `olaylar yalnız muhabir hatlarından (${hatOlay})`);
  await p.locator("[data-hr-olay]").first().click();
  await bekle(p, 400);
  ok((await p.locator("[data-hr-hat-haberi]").first().getAttribute("href")) === "#/takipler/hatlar" && (await p.locator("[data-hr-oku], [data-hr-fikra]").count()) === 0, "hat haberi Muhabir hatları'na açılır; dışarı giden düğme yok");
  await p.locator("[data-hr-geri]").click();
  await p.locator("[data-hr-katman=hat]").click();
  await bekle(p, 300);
  ok(await p.locator("[data-hr-olay]").count() === 0, "Muhabir hatları katmanı kapanınca olay yok");
  await p.locator("[data-hr-katman=hat]").click();
  await p.locator("[data-hr-liste=masa]").click();
  const gruplar = await p.locator("[data-hr-grup]").count();
  ok(gruplar > 0, `masa listesi şehre göre gruplu (${gruplar})`);
  ok(await p.locator("[data-hr-is=paket]").count() > 0, "bugünün paketleri listede");
  await p.locator("[data-hr-onayar=bolge]").click();
  await bekle(p, 2100);
  const ilk = await olcek(p);
  await p.locator("[data-hr-grup] .hr-grup-basi").first().click();
  await bekle(p, 2100);
  ok(await p.locator("[data-hr-panel=dugum]").count() === 1, "şehre basınca şehir paneli");
  ok((await olcek(p)) > ilk, "harita şehre yakınlaştı");
  await p.locator("[data-hr-geri]").click();
  ok(await p.locator("[data-hr-panel=liste]").count() === 1, "Geri listeye döner");
  // Aralık: hafta bugünden az değil
  const bugunIs = await p.locator("[data-hr-is]").count();
  await p.locator("[data-hr-aralik=hafta]").click();
  await bekle(p, 300);
  ok(await p.locator("[data-hr-is]").count() >= bugunIs, "Bu hafta aralığı bugünü de kapsar");
  // Yakınlaş düğmesi
  await p.locator("[data-hr-onayar=bolge]").click();
  await bekle(p, 2100);
  const k1 = await olcek(p);
  await p.locator("[data-hr-yakinlas]").click();
  await bekle(p, 600);
  ok((await olcek(p)) > k1, "yakınlaş düğmesi");
  // Kümeye basınca yakınlaşır
  await p.locator("[data-hr-onayar=dunya]").click();
  await bekle(p, 2100);
  const kume = p.locator("[data-hr-kume]").first();
  if (await kume.count()) {
    const k2 = await olcek(p);
    await kume.click({ force: true });
    await bekle(p, 2100);
    ok((await olcek(p)) > k2, "kümeye basınca yakınlaşır");
  } else ok(false, "dünya görünümünde küme var");
  ok(!p.hatalar.length, "sayfa hatası yok (Planlama) " + p.hatalar.join(" | "));
  await p.close();

  // 2. Gündem izni olan tam yönetici: olay katmanı.
  p = await ac(b, "yo3");
  const olay = await p.locator("[data-hr-olay]").count();
  ok(olay >= 8, `olay akışı (${olay})`);
  ok(await p.locator("[data-hr-dugum=hanyunus]").count() + (await p.locator("[data-hr-kume]").count()) > 0, "Han Yunus haritada (yer başlıktan)");
  ok(await p.locator("[data-hr-ulke]").count() > 0, "ülke düzeyindeki olay ülkenin ortasında");
  ok(await p.locator("[data-hr-hat-cip]").count() > 0 && (await p.locator("[data-hr-olay]:not(:has([data-hr-hat-cip]))").count()) > 0, "gündem ve muhabir hatları tek listede");
  const hy = p.locator("[data-hr-olay]", { hasText: "خان يونس" }).first();
  ok(await hy.count() === 1, "Han Yunus olayı listede");
  await hy.click();
  await bekle(p, 2100);
  ok(await p.locator("[data-hr-panel=olay]").count() === 1, "olaya basınca olay paneli");
  ok(/خان يونس/.test(await p.locator("[data-hr-panel=olay] .hr-panel-baslik").innerText()), "başlık YER / metin");
  // Haberde hastane geçiyor: işaret kasabanın ortasında değil hastanede, şehre değil mahalleye inilir.
  ok(await p.locator('[data-hr-dugum="m:nasir"]').count() === 1 && (await p.locator("[data-hr-gl]").getAttribute("data-hr-merkez")).startsWith("34.29"), "olay hastanenin yerinde (مجمع ناصر)");
  ok(/مجمع ناصر/.test(await p.locator(".hr-yer-satiri").innerText()), "panelde mekânın adı");
  ok(await p.locator("[data-hr-panel=olay] [data-hr-kapsam=plan]").count() === 1, "Gazze'deki PKG Han Yunus'u kapsar (40 km)");
  ok(await p.locator("[data-hr-panel=olay] [data-hr-yakin]").count() === 1, "en yakın muhabir");
  await p.locator("[data-hr-cevir]").click();
  ok(await p.locator(".pencere, [role=dialog]").count() > 0, "Öneriye çevir penceresi açılır");
  await p.keyboard.press("Escape");
  await bekle(p, 300);
  await p.locator("[data-hr-geri]").click();
  // Süzgeç ve katman
  const suz = p.locator("[data-hr-suz=catisma]");
  if (await suz.count()) {
    await suz.click();
    const n = await p.locator("[data-hr-olay]").count();
    ok(n > 0 && n < olay, `Çatışma süzgeci (${n}/${olay})`);
    await suz.click();
  }
  await p.locator("[data-hr-katman=hat]").click();
  await p.locator("[data-hr-katman=olay]").click();
  await bekle(p, 300);
  ok(await p.locator("[data-hr-olay]").count() === 0 && (await p.locator("[data-hr-ulke]").count()) === 0, "Olaylar katmanı kapanınca olay yok");
  await p.locator("[data-hr-katman=olay]").click();
  // Yer arama: mekâna iner, iğne koyar; listede olmayan ve bulunamayan söylenir.
  await p.locator("[data-hr-yer-ara] input").fill("Taksim");
  await p.keyboard.press("Enter");
  await bekle(p, 2300);
  ok((await p.locator("[data-hr-aranan]").count()) === 1 && (await p.locator("[data-hr-gl]").getAttribute("data-hr-merkez")).startsWith("28.98"), "yer arama Taksim'e gider");
  await p.locator("[data-hr-yer-ara] input").fill("يافا القديمة جدا");
  await p.keyboard.press("Enter");
  await p.waitForSelector(".hr-yer-bos", { timeout: 9000 }).catch(() => {});
  await bekle(p, 1500);
  ok((await p.locator(".hr-yer-bos").innerText().catch(() => "")).includes("Bulunamadı"), "bulunamayan yer söyleniyor");
  ok(!p.hatalar.length, "sayfa hatası yok (yönetici) " + p.hatalar.join(" | "));
  await p.close();

  // 3. Muhabir giremez.
  p = await ac(b, "yo3");
  const muhabir = await p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")).kisiler.find((k) => k.birim === "muhabir" && !k.pasif).id);
  await p.close();
  p = await ac(b, muhabir);
  ok(await p.locator("[data-harita]").count() === 0, "muhabir Dünya masasını açamaz");
  await p.close();

  // 4. Telefon, Türkçe ve Arapça: taşma yok.
  for (const dil of ["tr", "ar"]) {
    p = await ac(b, "yo3", { gen: 390, dil });
    const tasma = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(tasma <= 0, `390 px taşma yok (${dil}: ${tasma})`);
    ok(await p.locator("[data-hr-olay]").count() > 0, `telefonda olay listesi (${dil})`);
    ok(!p.hatalar.length, `sayfa hatası yok (telefon ${dil}) ` + p.hatalar.join(" | "));
    await p.close();
  }

  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
