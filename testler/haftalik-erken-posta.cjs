// Weekly'de toplantıdan önce onaylanan paketin görev postası gönderilebilir (kullanıcı): hazırlıktaki haftada kabul
// edilen PKG'nin kartında zarf, ⋯ › "Kabul edilen paketler"de satır; karar bekleyende ve paketsiz gelişmede yok.
// Gelişmeye bağlı PKG'nin postası gelişmenin muhabirine. İz kesinleşince doğan pakete geçer. Postası gitmişin kararı
// sorularak değişir; muhabir değişince iz düşer. Modern düzende de; 390 pikselde taşma yok.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  let kabulEt = true, sorular = [];
  p.on("dialog", (d) => (sorular.push(d.message()), kabulEt ? d.accept() : d.dismiss()));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1200); await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true))); };
  const oku = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/haftalik");
  const ids = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const plan = [...d.planlar].sort((a, c) => c.tarih.localeCompare(a.tarih))[0];
    plan.durum = "taslak";
    const gun = (s, n) => new Date(Date.parse(s) + n * 864e5).toISOString().slice(0, 10);
    const h = d.haftalik.find((x) => x.baslangic <= plan.tarih && gun(x.baslangic, 6) >= plan.tarih) || d.haftalik[0];
    h.durum = "hazirlik";
    const [m1, m2] = d.kisiler.filter((x) => x.birim === "muhabir" && x.eposta && !x.pasif && !x.hesapsiz);
    const baslikId = (d.basliklar.find((x) => x.aktif !== false) || d.basliklar[0]).id;
    const temel = { tarih: plan.tarih, tur: "haber", yer: "", metin: "", bicimler: ["pkg"], muhabirler: [m1.id], baslikId };
    h.kalemler = [
      { ...temel, id: "kl-gelisme", karar: "kabul", metin: "تفاصيل التطور", bicimler: [], muhabirler: [m2.id] },
      { ...temel, id: "kl-bagli", karar: "kabul", muhabirler: [], paketBasligi: "تقرير مرتبط بالتطور", gelismeKalemId: "kl-gelisme" },
      { ...temel, id: "kl-erken", karar: "kabul", metin: "تطور", paketBasligi: "تقرير مقبول قبل الاجتماع" },
      { ...temel, id: "kl-bekler", karar: "bekliyor", metin: "تطور", paketBasligi: "تقرير ينتظر" },
    ];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { hid: h.id, m1: m1.eposta, m2: m2.eposta, m2id: m2.id };
  }, K);
  const kalem = async (id) => (await oku()).haftalik.find((h) => h.id === ids.hid).kalemler.find((k) => k.id === id);
  const kart = (id) => p.locator(`[data-kalem="${id}"]`).first();

  await git("#/haftalik/" + ids.hid);
  ok((await kart("kl-erken").locator("[data-kalem-posta]").count()) === 1, "hazırlıkta kabul edilen pakette zarf");
  ok((await kart("kl-bekler").locator("[data-kalem-posta]").count()) === 0, "karar bekleyende zarf yok");
  ok((await kart("kl-gelisme").locator("[data-kalem-posta]").count()) === 0, "paketsiz gelişmede zarf yok");
  ok(((await kart("kl-bagli").locator("[data-kalem-posta]").getAttribute("title")) || "").includes(ids.m2), "gelişmeye bağlı paketin zarfı gelişmenin muhabirine");

  // Toplu gönderim penceresi.
  await p.locator(".plan-basi [aria-haspopup], .plan-basi .dugme-ikon").last().click();
  await p.locator('[data-arac="kabul-paketler"]').click();
  await p.waitForTimeout(400);
  const satirlar = await p.locator("dialog [data-takdir-paket]").evaluateAll((l) => l.map((e) => e.getAttribute("data-takdir-paket")).sort());
  ok(satirlar.join() === "kl-bagli,kl-erken", "pencerede yalnız kabul edilen paketler: " + satirlar);
  await p.locator('dialog [data-takdir-paket="kl-bagli"] [data-takdir-onizle]').click();
  ok((await p.locator("dialog [data-takdir-posta-metin]").evaluate((x) => [...x.children].map((c) => (c.tagName === "P" ? c.innerText.replace(/\n$/, "") : "{tablo}")).join("\n"))).includes("تفاصيل التطور"), "bağlı paketin postasında gelişmenin metni");
  await p.keyboard.press("Escape");

  await git("#/haftalik/" + ids.hid);
  sorular = [];
  await kart("kl-erken").locator("[data-kalem-posta]").click();
  await p.waitForTimeout(500);
  ok(sorular.length === 1 && !!(await kalem("kl-erken")).takdirBildirimi, "zarf sordu, posta gitti, iz kalemde");
  ok((await kart("kl-erken").locator("[data-kalem-posta-gitti]").count()) === 1, "kartta gönderildi işareti");
  ok((await oku()).haftalik.find((h) => h.id === ids.hid).durum === "hazirlik", "hafta hâlâ hazırlıkta");

  // Postası gitmişin kabulü sorulmadan geri alınmaz.
  kabulEt = false; sorular = [];
  await kart("kl-erken").locator('.islemler [aria-label="Diğer işlemler"]').click();
  await kart("kl-erken").locator("[data-karar-geri]").click();
  await p.waitForTimeout(300);
  ok(sorular.length === 1 && (await kalem("kl-erken")).karar === "kabul", "vazgeçince karar yerinde");
  kabulEt = true;

  // Toplantı görünümünde de zarf ve işaret.
  await git("#/haftalik/" + ids.hid + "/toplanti");
  ok((await p.locator('[data-toplanti-kalem="kl-erken"] [data-kalem-posta-gitti]').count()) === 1, "toplantı görünümünde gönderildi işareti");

  // Telefonda taşma yok; Modern'de hazırlıkta karar ve zarf.
  await p.setViewportSize({ width: 390, height: 844 });
  for (const dil of ["tr", "ar"]) for (const tasarim of ["yeni", "modern"]) {
    await p.evaluate(([a, c]) => { localStorage.setItem("trt-planlama-dil", a); localStorage.setItem("trt-planlama-tasarim", c); }, [dil, tasarim]);
    await git("#/haftalik/" + ids.hid);
    if (tasarim === "modern") { const kapali = p.locator("[data-mh-dosya]:not([data-mh-acik]) [data-mh-dosya-adi]"); for (let i = await kapali.count(); i > 0; i--) await kapali.first().click(); }
    ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `390'da taşma yok (${dil}, ${tasarim})`);
    const z = await kart("kl-bagli").locator("[data-kalem-posta]").boundingBox();
    ok(!!z && z.width >= 44 && z.height >= 44, `zarf 44 piksel (${dil}, ${tasarim})`);
    if (process.env.OUT) await kart("kl-erken").locator("xpath=ancestor-or-self::*[self::section or self::article or self::details][1]").screenshot({ path: `${process.env.OUT}/erken-posta-${tasarim}-${dil}.png` }).catch(() => {});
  }
  ok((await p.locator('[data-kalem="kl-bekler"] [data-tablo-karar="kabul"]').count()) === 1, "Modern'de hazırlıkta karar düğmesi");
  await p.setViewportSize({ width: 1440, height: 1000 });
  await git("#/haftalik/" + ids.hid);
  if (process.env.OUT) await p.screenshot({ path: `${process.env.OUT}/erken-posta-modern-genis.png`, fullPage: true });
  await p.evaluate(() => { localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-tasarim", "yeni"); });

  // Bağlı gelişme plandan çıkınca muhabiri pakete geçer: görev aynı kişide, gönderildi izi durur.
  await p.evaluate(([k, hid]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.id === hid);
    const g = h.kalemler.find((x) => x.id === "kl-gelisme"), b = h.kalemler.find((x) => x.id === "kl-bagli");
    h.kalemler.push({ ...g, id: "kl-g2" }, { ...b, id: "kl-b2", gelismeKalemId: "kl-g2", takdirBildirimi: { zaman: new Date().toISOString(), kisiId: "pl1" } });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K, ids.hid]);
  await git("#/haftalik/" + ids.hid);
  ok((await kart("kl-b2").locator("[data-kalem-posta-gitti]").count()) === 1, "iz varken gönderildi işareti");
  await kart("kl-g2").locator("[data-gelisme-cikar]").click();
  await p.waitForTimeout(400);
  const b2 = await kalem("kl-b2");
  ok(!(await kalem("kl-g2")) && b2.muhabirler[0] === ids.m2id && !!b2.takdirBildirimi, "gelişme çıktı, paketin muhabiri ve posta izi duruyor");

  // Kesinleşince iz doğan pakette; ikinci posta istenmez.
  await p.evaluate(([k, hid]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.id === hid);
    h.durum = "toplantida";
    h.kalemler = h.kalemler.filter((x) => !["kl-bekler", "kl-b2"].includes(x.id));
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K, ids.hid]);
  await git("#/haftalik/" + ids.hid);
  // Bağlı paketin postası toplantıdayken gider.
  await kart("kl-bagli").locator("[data-kalem-posta]").click();
  await p.waitForTimeout(400);
  ok(!!(await kalem("kl-bagli")).takdirBildirimi, "bağlı paketin izi");
  if (process.env.OUT) await p.screenshot({ path: `${process.env.OUT}/erken-posta-genis.png`, fullPage: true });
  await p.locator("[data-gozden-ac]").click();
  await p.waitForTimeout(400);
  await p.locator("dialog button.dugme:not(.dugme-sade):not(.dugme-ikincil)").last().click();
  await p.waitForTimeout(900);
  const d = await oku();
  ok(d.haftalik.find((h) => h.id === ids.hid).durum === "kesinlesti", "hafta kesinleşti");
  const pk = d.paketler.filter((x) => ["kl-erken", "kl-bagli"].includes(x.haftalikKalemId));
  ok(pk.length === 2 && pk.every((x) => x.takdirBildirimi), "iki paket doğdu, ikisinde de iz");
  ok(pk.find((x) => x.haftalikKalemId === "kl-bagli")?.muhabirId === ids.m2id, "bağlı paket postanın gittiği muhabirde");
  ok(!d.paketler.some((x) => x.haftalikKalemId === "kl-gelisme"), "gelişmeden ikinci paket doğmadı");
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
