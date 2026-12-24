// Weekly'de yalnız gelişme olan kalem karar almaz (kullanıcı): kabul ve ret yok, "Plandan çıkar" ve not var;
// kabul ve ret yalnız paket önerisinde. Çıkarılan gelişmenin paketi planda kalır, önerisi reddedilmez, notu Next Day'de.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  p.setDefaultTimeout(6000);
  const hatalar = [], sorular = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => { sorular.push(d.message()); d.accept(); });
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1500); };
  // Bölüm ve dosya kartı kapalı gelebilir: kalem görünene dek başlıkları açılır.
  const planAc = async () => {
    await git("#/haftalik/" + id.hid);
    await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
    await p.waitForTimeout(300);
  };
  const oku = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const resim = async (ad) => { if (process.env.OUT) await p.screenshot({ path: `${process.env.OUT}/yg-${ad}.png` }); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "yo3"); });
  await git("#/haftalik");
  const kur = (durum) => p.evaluate(({ k, durum }) => {
    const d = JSON.parse(localStorage.getItem(k));
    const plan = [...d.planlar].sort((a, c) => c.tarih.localeCompare(a.tarih))[0];
    plan.durum = "taslak";
    const gun = (s, n) => new Date(Date.parse(s) + n * 864e5).toISOString().slice(0, 10);
    const h = d.haftalik.find((x) => x.baslangic <= plan.tarih && gun(x.baslangic, 6) >= plan.tarih) || d.haftalik[0];
    h.durum = durum;
    const mu = d.kisiler.find((x) => x.birim === "muhabir" && !x.pasif);
    const baslikId = (d.basliklar.find((x) => x.aktif !== false) || d.basliklar[0]).id;
    const kalip = d.oneriler.find((o) => o.muhabirId);
    const on = (id) => ({ ...kalip, id, tur: "haber", muhabirId: mu.id, durum: "degerlendiriliyor", hafta: h.baslangic, hedefTarih: undefined, bitisTarihi: undefined, bitisTarih: undefined, talimatVeren: undefined, saha: undefined, paketId: undefined, planId: undefined, planTarihi: undefined, arsiv: undefined, zaman: new Date().toISOString(), haberBasligi: id });
    d.oneriler.push(on("yo-acik"), on("yo-pkg"));
    const y = (id, ek = {}) => ({ id, karar: "bekliyor", tarih: plan.tarih, baslikId, tur: "haber", yer: "", metin: "تطور " + id, bicimler: [], muhabirler: [], ...ek });
    const pkg = (id, ek = {}) => y(id, { metin: "", bicimler: ["pkg"], paketBasligi: "تقرير " + id, ...ek });
    h.kalemler = [y("yg-1"), y("yg-oneri", { oneriId: "yo-acik" }), y("yg-bagli", { muhabirler: [mu.id], oneriId: "yo-pkg" }), pkg("yp-1", { gelismeKalemId: "yg-bagli" }), pkg("yp-2", { gelismeKalemId: "yg-bagli" }), y("yg-kabul", { karar: "kabul" }), y("yg-ret", { karar: "ret" })];
    localStorage.setItem(k, JSON.stringify(d));
    return { hid: h.id, plan: plan.id, mu: mu.id };
  }, { k: K, durum });
  let id = await kur("toplantida");
  const kalem = async (x) => (await oku()).haftalik.find((h) => h.id === id.hid).kalemler.find((k) => k.id === x);

  // Plan ekranı.
  await planAc();
  const g1 = p.locator('[data-kalem="yg-1"]').first();
  ok((await g1.count()) === 1 && (await g1.locator("[data-karar-dugme],[data-tablo-karar]").count()) === 0, "plan ekranı: gelişmede karar düğmesi yok");
  ok((await g1.locator("[data-gelisme-cikar]").count()) === 1, "gelişmede plandan çıkar var");
  ok(!(await g1.innerText()).includes("Karar bekliyor"), "gelişmede karar etiketi yok");
  ok((await p.locator('[data-kalem="yp-1"]').first().locator('.islemler [data-karar-dugme="kabul"], .islemler [data-karar-dugme="ret"]').count()) === 2, "paket önerisinde kabul ve ret tek satırda (Next Day gibi)");
  ok((await p.locator('[data-kalem="yp-1"]').first().innerText()).includes("PKG PROPOSAL") === false, "satırda önek yok, durumu rozette");
  await g1.scrollIntoViewIfNeeded(); await resim("plan");
  // Not.
  await g1.locator('.islemler [aria-label="Diğer işlemler"]').click(); await g1.locator("[data-karar-notu-ac]").click(); await p.waitForTimeout(300);
  ok((await p.locator("[data-ek-talep]").count()) === 0, "gelişmenin notunda ek talep alanı yok");
  await p.locator("textarea[data-karar-notu], [data-karar-notu] textarea").first().fill("ملاحظة الاجتماع");
  await p.locator("[data-karar-notu-formu] .form-alt button").last().click(); await p.waitForTimeout(400);
  ok((await kalem("yg-1")).kararNotu === "ملاحظة الاجتماع", "gelişmeye not yazıldı");
  // Öneriden gelen gelişme çıkınca öneri açık kalır.
  await p.locator('[data-kalem="yg-oneri"]').first().locator("[data-gelisme-cikar]").click(); await p.waitForTimeout(400);
  ok(!(await kalem("yg-oneri")) && /açık önerilere/.test(sorular.at(-1)), "gelişme plandan çıktı, soru önerinin açık kalacağını söylüyor");
  // Paketi olan gelişme çıkınca paketler kalır, muhabir ve öneri onlara geçer.
  await p.locator('[data-kalem="yg-bagli"]').first().locator("[data-gelisme-cikar]").click(); await p.waitForTimeout(400);
  const [p1, p2] = [await kalem("yp-1"), await kalem("yp-2")];
  ok(p1 && p2 && /paket planda kalır/.test(sorular.at(-1)), "bağlı paketler planda kaldı");
  ok(p1.muhabirler[0] === id.mu && p2.muhabirler[0] === id.mu, "muhabirleri korundu");
  ok(p1.oneriId === "yo-pkg" && !p2.oneriId && p2.gelismeKalemId === "yp-1", "öneri ilk pakette, öbürü ona bağlı");
  ok((await p.locator('[data-kalem="yp-1"]').count()) >= 1 && (await p.locator('[data-kalem="yp-2"]').count()) >= 1, "paketler ekranda");
  // Eski "plandan kaldır" kararı geri alınır.
  await p.locator('[data-kalem="yg-ret"]').first().locator("[data-gelisme-geri]").click(); await p.waitForTimeout(300);
  ok((await kalem("yg-ret")).karar === "bekliyor", "eski kaldırma kararı geri alındı");

  // Toplantı görünümü.
  await git("#/haftalik/" + id.hid + "/toplanti");
  ok((await p.locator("[data-toplanti-ilerleme]").innerText()).trim() === "0/2", "ilerleme yalnız paketlerden: " + (await p.locator("[data-toplanti-ilerleme]").innerText()));
  ok((await p.locator('[data-toplanti-kalem="yg-1"]').getAttribute("data-karar")) === "yok", "gelişme karar bekleyen değil");
  await p.locator('[data-toplanti-kalem="yg-1"]').click(); await p.waitForTimeout(300);
  ok((await p.locator("[data-toplanti-ayrinti] [data-karar-dugme]").count()) === 0, "toplantıda gelişmenin kartında karar yok");
  await resim("toplanti");
  await p.keyboard.press("1"); await p.keyboard.press("5"); await p.waitForTimeout(200);
  ok((await kalem("yg-1")).karar === "bekliyor", "karar tuşları gelişmede çalışmıyor");
  await p.locator('[data-toplanti-kalem="yg-ret"]').click(); await p.keyboard.press("4"); await p.waitForTimeout(400);
  ok(!(await kalem("yg-ret")), "4 gelişmeyi plandan çıkardı");
  ok((await p.locator("[data-toplanti-ayrinti] [data-kalem]").count()) === 1, "seçim boşta kalmadı");
  await p.locator('[data-toplanti-kalem="yp-1"]').first().click(); await p.keyboard.press("1"); await p.waitForTimeout(300);
  ok((await kalem("yp-1")).karar === "kabul", "paket önerisi klavyeyle kabul edildi");

  // Gelişme pakete dönünce kararı sıfırlanır (düzenleyen planlamacı; yukarısı karar veren yönetici).
  await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "pl1"));
  await planAc();
  await p.locator('[data-kalem="yg-kabul"]').first().getByRole("button", { name: "Düzenle" }).first().click(); await p.waitForTimeout(400);
  const pkgAc = p.locator("[data-kalem-pkg-dugmesi]").first();
  if (await pkgAc.count()) { await pkgAc.click(); await p.waitForTimeout(200); }
  const strap = p.locator("[data-kalem-strap]").first();
  ok((await strap.count()) === 1, "kalem formunda PKG açılıyor");
  if (await strap.count()) {
    await strap.fill("تقرير جديد");
    await p.locator(".form-alt button:not(.dugme-ikincil)").last().click(); await p.waitForTimeout(500);
    const x = await kalem("yg-kabul");
    ok(x.paketBasligi === "تقرير جديد" && x.karar === "bekliyor", "gelişme pakete dönünce karar yeniden bekliyor: " + x.karar);
  }

  // Gözden geçirme ve kesinleşme.
  await p.evaluate((k) => { const d = JSON.parse(localStorage.getItem(k)); for (const h of d.haftalik) for (const x of h.kalemler) if (["yp-2", "yg-kabul"].includes(x.id)) x.karar = "kabul"; localStorage.setItem(k, JSON.stringify(d)); }, K);
  await git("#/haftalik/" + id.hid);
  await p.locator("[data-gozden-ac]").first().click(); await p.waitForTimeout(400);
  const gr = p.locator('[data-gozden-grup="gelisme"]');
  ok((await gr.locator("[data-gozden-kalem]").count()) === 1 && (await gr.innerText()).includes("ملاحظة الاجتماع"), "gözden geçirmede Gelişmeler grubu, notuyla");
  ok((await gr.locator("select").count()) === 0, "gelişmede karar seçimi yok");
  await resim("gozden");
  await p.locator("[data-gozden-kesinlestir]").click(); await p.waitForTimeout(800);
  const d = await oku();
  ok(d.haftalik.find((h) => h.id === id.hid).durum === "kesinlesti", "hafta kesinleşti");
  ok(d.gelismeler.some((g) => g.haftalikKalemId === "yg-1" && g.planId === id.plan), "gelişme Next Day'e geçti");
  ok(!d.gelismeler.some((g) => g.kararNotu), "iç not gelişme kaydına yazılmadı");
  const pk = (x) => d.paketler.find((y) => y.haftalikKalemId === x);
  ok(pk("yp-1")?.muhabirId === id.mu && !pk("yp-1").gelismeId, "çıkan gelişmenin paketi muhabiriyle başlığın altında");
  ok(d.oneriler.find((o) => o.id === "yo-acik").durum === "degerlendiriliyor", "çıkan gelişmenin önerisi kesinleşmede reddedilmedi");
  ok(d.oneriler.find((o) => o.id === "yo-pkg").paketId === pk("yp-1")?.id, "öneri ilk paketine bağlı");
  await git("#/nextday/" + id.plan);
  const nd = await p.locator("main").first().textContent();
  ok((await p.locator("[data-karar-notlari]").filter({ hasText: "ملاحظة الاجتماع" }).count()) >= 1, "not Next Day'deki gelişmenin altında");
  ok(nd.includes("yp-1"), "paket Next Day'de görünüyor");
  await resim("nextday");
  await git("#/nextday/" + id.plan + "/cikti");
  ok((await p.locator("[data-karar-notlari]:not(.yazdirma-gizle)").count()) === 0 && !(await p.locator(".cikti-sarici").first().innerText().catch(() => "")).includes("ملاحظة الاجتماع"), "not çıktıda yok");

  // Telefonda taşma, Türkçe ve Arapça.
  await kur("toplantida");
  await p.setViewportSize({ width: 390, height: 844 });
  for (const dil of ["tr", "ar"]) {
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    for (const s of ["", "/toplanti"]) {
      await git("#/haftalik/" + id.hid + s);
      const t = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      ok(t <= 0, `390 px ${dil}${s} taşma ${t}`);
      await resim("390-" + dil + (s ? "-t" : ""));
    }
  }
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
