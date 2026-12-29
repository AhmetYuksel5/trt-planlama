// Üretimdeki paket "yapılmadı / ertelendi" (kullanıcı: paketi böyle işaretleyebiliyor muyum): İşlemler menüsünden;
// ertelenen paket açık kalır ve günü değişir, haber düştü ve muhabir yapamadı kapatır. Muhabir menüyü görmez.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(900); };
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/ana");
  const kur = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const gun = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString("sv");
    const asil = d.paketler.find((y) => y.durum === "uretimde" && y.muhabirId && !y.ozelId);
    const mu = d.kisiler.find((x) => x.birim === "muhabir" && !x.pasif && !x.hesapsiz);
    const yap = (id, ek) => {
      const { planId: _p, planBaslikId: _b, gelismeId: _g, oneriId: _o, teslim: _t, gorev: _v, masaTakibi: _m, planGunu: _q, ...x } = asil;
      d.paketler.push({ ...x, id, baslik: `تقرير ${id}`, muhabirId: mu.id, muhabirTbc: undefined, stok: true, sonTarih: gun(-16), senaryo: "نص محفوظ", ...ek });
    };
    yap("p-uy1"); yap("p-uy2"); yap("p-uy3");
    const plan = d.planlar.find((x) => x.basliklar.length);
    yap("p-uy4", { stok: undefined, sonTarih: undefined, planId: plan.id, planBaslikId: plan.basliklar[0].id });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { mu: mu.id, yeni: gun(5), sonra: gun(9), bugun: gun(0) };
  }, K);
  const ac = async (id) => {
    await git("#/paketler/" + id + "/yapim");
    await p.locator("[data-paket-islemler] .acilir-kap > button").click();
    await p.locator("[data-paket-yapilmadi-ac]").click();
    await p.waitForTimeout(300);
  };
  const tarih = (deger) => p.locator("input[data-erteleme-gunu]").evaluate((el, v) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }, deger);
  const uygula = p.locator("[data-paket-yapilmadi-uygula]");
  const bul = async (id) => (await veri()).paketler.find((x) => x.id === id);

  // 1. Ertele: paket açık kalır.
  const once = await (async () => bul("p-uy1"))();
  await ac("p-uy1");
  ok(await uygula.isDisabled(), "tür seçilmeden kaydedilmez");
  await p.locator('[data-neden="ertelendi"]').click();
  ok(await uygula.isDisabled(), "ertelemede gün seçilmeden kaydedilmez");
  await tarih(kur.bugun); await p.waitForTimeout(100);
  ok(await uygula.isDisabled(), "bugüne ertelenmez");
  await tarih(kur.yeni);
  await p.locator("[data-paket-yapilmadi-sebep]").fill("الضيف مسافر");
  ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "390 pikselde taşma yok");
  const boy = await uygula.boundingBox();
  ok(boy.height >= 44, `düğme 44 piksel (${boy.height})`);
  if (process.env.GORSEL) await p.screenshot({ path: `${process.env.GORSEL}/uy-pencere.png` });
  await uygula.click(); await p.waitForTimeout(500);
  let x = await bul("p-uy1");
  ok(x.durum === "uretimde" && x.adim === once.adim && x.sonTarih === kur.yeni && x.senaryo === "نص محفوظ", "ertelenen paket üretimde, aşaması ve metni duruyor, günü yeni");
  const bas = await p.locator(".paket-basi").innerText();
  ok(/Ertelendi →/.test(bas) && !/gecikti/.test(bas) && /الضيف مسافر/.test(bas), "başlıkta Ertelendi rozeti ve sebebi, gecikti yazısı kalktı");
  if (process.env.GORSEL) await p.screenshot({ path: `${process.env.GORSEL}/uy-ertelendi.png` });
  let h = (await veri()).hareketler.find((y) => y.paketId === "p-uy1" && y.tip === "paketTeslimGunu");
  ok(h?.veri.ertelendi && h.veri.kime === kur.mu, "muhabire bildirim");
  // Teslim günü sonradan değişince rozet de değişir.
  await p.locator("[data-paket-islemler] .acilir-kap > button").click();
  await p.locator("[data-teslim-belirle]").click(); await p.waitForTimeout(300);
  await p.locator("input[data-teslim-gunu]").evaluate((el, v) => { Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, v); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); }, kur.sonra);
  await p.locator("[data-teslim-kaydet]").click(); await p.waitForTimeout(400);
  x = await bul("p-uy1");
  ok(x.sonTarih === kur.sonra && x.ertelendi.gun === kur.sonra, "gün yeniden değişince rozet eski günde kalmaz");

  await git("#/paketler/p-uy1");
  ok(/Ertelendi →/.test(await p.locator("main, body").first().innerText()), "haber görünümünde de Ertelendi yazıyor");

  // 2. Haber düştü, muhabir yapamadı: kapanır.
  for (const [id, n, soz] of [["p-uy2", "haber", "haber düştü"], ["p-uy3", "muhabir", "yapılmadı olarak"]]) {
    await ac(id);
    await p.locator(`[data-neden="${n}"]`).click();
    await uygula.click(); await p.waitForTimeout(500);
    x = await bul(id);
    ok(x.durum === "iptal" && x.yapilmadi?.neden === n && !x.iptal && !x.adim, `${n}: paket yapılmadı iziyle kapandı`);
    ok((await p.locator(`[data-yapilmadi-satiri="${n}"]`).count()) === 1, `${n}: sayfada sonucu yazıyor`);
    h = (await veri()).hareketler.find((y) => y.paketId === id && y.tip === "paketIptal");
    ok(h?.veri.yapilmadi === n && h.veri.kime === kur.mu, `${n}: muhabire bildirim`);
    ok((await p.locator("body").innerText()).toLocaleLowerCase("tr").includes(soz), `${n}: hareketlerde "${soz}"`);
  }

  // 3. Planlı paket: planın günü yerine yeni gün.
  await ac("p-uy4");
  await p.locator('[data-neden="ertelendi"]').click();
  await tarih(kur.yeni); await uygula.click(); await p.waitForTimeout(500);
  x = await bul("p-uy4");
  ok(x.durum === "uretimde" && x.sonTarih === kur.yeni && !!x.planId, "planlı paket de ertelenir, planında kalır");
  ok((await p.locator(".paket-basi [data-teslim-satiri]").getAttribute("data-teslim-satiri")) === kur.yeni, "planlı pakette yeni gün görünür");

  // 4. Muhabir göremez.
  await p.evaluate((m) => localStorage.setItem("trt-planlama-oturum", m), kur.mu);
  await git("#/paketler/p-uy1");
  ok((await p.locator("[data-paket-yapilmadi-ac]").count()) === 0 && (await p.locator("[data-paket-islemler]").count()) === 0, "muhabirde menü yok");
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
