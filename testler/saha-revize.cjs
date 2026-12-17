// Saha paketlerinin tek tek revizyonu (kullanıcı: saha görevinde gönderilen paketler tek tek düzeltilip
// güncellenemiyordu; revize edebilelim, muhabire dönüp güncelleme isteyebilelim). Planlama Stok tablosunda paket
// satırının strap/işleme/görsel hücresini düzeltir, "Güncelleme iste" ile not gönderir; muhabirin Yapılacaklar'ında
// istek görünür, öneri sayfasında yalnız o paketi düzenleyip gönderir; istek kalkar, Stok'ta "güncellendi".
// Muhabir isteksiz paketi düzenleyemez. Telefonda (390 px) taşma yok, düğmeler 44 px.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(e.message));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(700); };
  const veri = () => p.evaluate((K) => JSON.parse(localStorage.getItem(K)), K);
  const oturum = (k) => p.evaluate((k) => localStorage.setItem("trt-planlama-oturum", k), k);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-dil", "tr"); });
  await git("#/");

  // Muhabirin saha görevli önerisi (kurgu), tablonun haftasında: dört paket, sonuncusu "daha sonra belirlenecek".
  await git("#/stok/teklifler");
  const hafta = await p.locator("[data-stok-tablo]").getAttribute("data-stok-tablo");
  const gun = (n) => { const t = new Date(hafta + "T12:00:00"); t.setDate(t.getDate() + n); return t.toISOString().slice(0, 10); };
  let d = await veri();
  const id = "o-saha-revize";
  d.oneriler.push({
    id, muhabirId: "mu1", ulke: "turkiye", tur: "feature", bicim: "pkg", kanal: "sistem", durum: "yeni", zaman: new Date().toISOString(),
    hafta, teslimTahmini: gun(2),
    haberBasligi: "مهمة ميدانية في الشمال", gelisme: "مهمة ميدانية في الشمال", paketBasligi: "مهمة ميدانية في الشمال",
    sahaGerekli: true,
    saha: {
      mekan: "بلدة جبلية", uzaklikKm: 300, baslangic: gun(1), bitis: gun(3),
      paketler: [
        { strap: "الطريق إلى البلدة", islemeFikri: "لقطات من الطريق" },
        { strap: "المدرسة الوحيدة" },
        { strap: "سوق البلدة", gorselIsleme: "لقطات جوية" },
        { sonra: true, aciklama: "قصة تحدد في الميدان" },
      ],
    },
  });
  await p.evaluate(([K, x]) => { localStorage.setItem(K, JSON.stringify(x)); localStorage.setItem(K + "-iz", String(Date.now())); }, [K, d]);

  // 1. Stok tablosu: paket satırının hücresi düzeltilir.
  await git("#/stok/teklifler");
  const paket2 = p.locator(`[data-tablo-satir="o-${id}~2"]`);
  ok((await paket2.count()) === 1, "paket satırı tabloda");
  const strapHucre = paket2.locator('[data-tablo-hucre="strap"]');
  ok(await strapHucre.evaluate((x) => x.classList.contains("duzenlenir")), "paket satırının strap hücresi düzenlenir");
  ok(!(await paket2.locator('[data-tablo-hucre="muhabir"]').evaluate((x) => x.classList.contains("duzenlenir")).catch(() => false)), "muhabir hücresi önerinin, paket satırında düzenlenmez");
  await strapHucre.dblclick();
  const alan = paket2.locator(".st-duzen textarea, .st-duzen input").first();
  ok((await alan.inputValue()) === "المدرسة الوحيدة", "düzenleyici paketin strap'iyle açılır");
  await alan.fill("المدرسة الوحيدة في البلدة");
  await alan.press("Enter");
  await p.waitForTimeout(400);
  d = await veri();
  let o = d.oneriler.find((x) => x.id === id);
  ok(o.saha.paketler[1].strap === "المدرسة الوحيدة في البلدة", "strap pakete yazıldı");
  ok(o.saha.paketler[0].strap === "الطريق إلى البلدة" && o.saha.paketler.length === 4, "öbür paketler yerinde");
  ok(d.hareketler.some((h) => h.tip === "sahaPaketiDuzenlendi" && h.oneriId === id && h.veri?.sira === "2"), "hareket: paket düzeltildi (2)");
  // "Daha sonra belirlenecek" pakete strap yazılınca belirlenmiş olur.
  const paket4 = p.locator(`[data-tablo-satir="o-${id}~4"]`);
  await paket4.locator('[data-tablo-hucre="strap"]').dblclick();
  const alan4 = paket4.locator(".st-duzen textarea, .st-duzen input").first();
  ok((await alan4.inputValue()) === "", "belirlenecek paketin strap'i boş açılır");
  await alan4.fill("قصة عائلة في البلدة");
  await alan4.press("Enter");
  await p.waitForTimeout(400);
  o = (await veri()).oneriler.find((x) => x.id === id);
  ok(o.saha.paketler[3].strap === "قصة عائلة في البلدة" && !o.saha.paketler[3].sonra, "belirlenecek paket strap'le belirlendi");

  // 2. Güncelleme iste (seçili paket satırında).
  await paket2.locator('[data-tablo-hucre="isleme"]').click();
  await p.waitForTimeout(200);
  ok((await p.locator(`[data-tablo-satir="o-${id}~1"] [data-st-saha-iste]`).count()) === 1, "seçili önerinin paket satırlarında 'Güncelleme iste'");
  await paket2.locator("[data-st-saha-iste]").click();
  await p.waitForTimeout(200);
  ok((await p.locator("[data-saha-istek-penceresi]").count()) === 1, "istek penceresi açıldı");
  ok(await p.locator("[data-saha-istek-penceresi] [data-saha-iste-gonder]").isDisabled(), "notsuz gönderilmez");
  await p.fill("[data-saha-istek-penceresi] [data-saha-istek-metin]", "أضف مقابلة مع مدير المدرسة");
  await p.click("[data-saha-istek-penceresi] [data-saha-iste-gonder]");
  await p.waitForTimeout(400);
  d = await veri();
  o = d.oneriler.find((x) => x.id === id);
  ok(o.saha.paketler[1].istek?.not === "أضف مقابلة مع مدير المدرسة" && o.saha.paketler[1].istek.kisiId === "pl1", "istek pakete yazıldı");
  ok(!o.saha.paketler[0].istek, "öbür pakette istek yok");
  ok(o.durum === "yeni", "önerinin durumu değişmedi");
  ok(d.hareketler.some((h) => h.tip === "sahaGuncellemeIstendi" && h.oneriId === id), "hareket: güncelleme istendi");
  ok((await paket2.locator("[data-saha-istek-rozet]").count()) === 1, "Stok'ta 'güncelleme bekleniyor'");
  ok((await paket2.locator("[data-st-saha-iste]").count()) === 0, "istek açıkken yeniden iste düğmesi yok");

  // 3. Muhabir: zil, Yapılacaklar'da istek, öneri sayfasında yalnız istenen paket düzenlenir.
  await oturum("mu1");
  await git("#/yapilacaklar");
  const istek = p.locator(`[data-saha-istegi="${id}:2"]`);
  ok((await istek.count()) === 1, "muhabirin Yapılacaklar'ında istek");
  ok(((await istek.innerText()) || "").includes("أضف مقابلة مع مدير المدرسة"), "istek notu satırda");
  await istek.locator("a").click();
  await p.waitForTimeout(700);
  ok(p.url().includes("#/oneriler/" + id), "satır önerinin sayfasına gider");
  ok((await p.locator("[data-saha-duzenle]").count()) === 1 && (await p.locator('[data-saha-duzenle="2"]').count()) === 1, "muhabir yalnız istenen paketi düzenler");
  ok((await p.locator("[data-saha-iste]").count()) === 0, "muhabirde 'Güncelleme iste' yok");
  ok(((await p.locator('[data-saha-sira="2"] [data-saha-istek-not]').innerText()) || "").includes("مدير المدرسة"), "öneri sayfasında istek notu");
  await p.click('[data-saha-duzenle="2"]');
  await p.fill('[data-saha-duzen="2"] [data-saha-gelisme]', "مقابلة مع مدير المدرسة الوحيدة في البلدة");
  await p.click('[data-saha-duzen="2"] [data-saha-kaydet]');
  await p.waitForTimeout(400);
  d = await veri();
  o = d.oneriler.find((x) => x.id === id);
  ok(!o.saha.paketler[1].istek && o.saha.paketler[1].guncelleme?.kisiId === "mu1" && o.saha.paketler[1].gelisme.includes("مدير المدرسة"), "muhabir gönderdi: istek kalktı, yanıt anı kaldı");
  ok(d.hareketler.some((h) => h.tip === "sahaPaketiGuncellendi" && h.oneriId === id && h.kisiId === "mu1"), "hareket: muhabir güncelledi");
  ok((await p.locator("[data-saha-duzenle]").count()) === 0, "istek kalkınca muhabir düzenleyemez");
  await git("#/yapilacaklar");
  ok((await p.locator("[data-saha-istekleri]").count()) === 0, "Yapılacaklar'dan istek kalktı");

  // 4. Planlama: Stok'ta "güncellendi"; öneri sayfasında düzenle, iste, geri al.
  await oturum("pl1");
  await git("#/stok/teklifler");
  ok((await p.locator(`[data-tablo-satir="o-${id}~2"] [data-saha-guncellendi]`).count()) === 1, "Stok'ta 'güncellendi'");
  await git("#/oneriler/" + id);
  ok((await p.locator("[data-saha-duzenle]").count()) === 4 && (await p.locator("[data-saha-iste]").count()) === 4, "Planlama her paketi düzenler ve ister");
  await p.click('[data-saha-iste="3"]');
  await p.fill("[data-saha-istek-formu] [data-saha-istek-metin]", "حدد موعد التصوير");
  await p.click("[data-saha-istek-formu] [data-saha-iste-gonder]");
  await p.waitForTimeout(300);
  ok((await veri()).oneriler.find((x) => x.id === id).saha.paketler[2].istek?.not === "حدد موعد التصوير", "öneri sayfasından istek");
  await p.click('[data-saha-istek-geri="3"]');
  await p.waitForTimeout(300);
  ok(!(await veri()).oneriler.find((x) => x.id === id).saha.paketler[2].istek, "istek geri alındı");

  // 5. Telefon: Stok kartında istek düğmesi 44 px, taşma yok (tr, ar); muhabirin öneri sayfası.
  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((x) => { localStorage.setItem("trt-planlama-dil", x); localStorage.setItem("trt-planlama-oturum", "pl1"); }, dil);
    await git("#/oneriler/" + id);
    const t1 = await p.evaluate(() => Math.max(document.documentElement.scrollWidth, innerWidth) - 390);
    ok(t1 <= 0, `${dil}: öneri sayfasında taşma yok (${t1})`);
    const kucuk = await p.evaluate(() => [...document.querySelectorAll("[data-saha-goster] button")].filter((x) => x.offsetParent).map((x) => x.getBoundingClientRect().height).filter((h) => h < 43.5).length);
    ok(kucuk === 0, `${dil}: saha düğmeleri 44 px (${kucuk})`);
    await git("#/stok/teklifler");
    const kart = p.locator(`[data-tablo-satir="o-${id}~1"] .st-kart-bas`).first();
    if (await kart.count()) {
      await kart.click();
      await p.waitForTimeout(200);
      const dg = p.locator(`[data-tablo-satir="o-${id}~1"] [data-st-saha-iste]`);
      ok((await dg.count()) === 1 && (await dg.boundingBox()).height >= 43.5, `${dil}: telefonda kartta 'Güncelleme iste' 44 px`);
    } else ok(false, `${dil}: telefonda paket kartı yok`);
    const t2 = await p.evaluate(() => Math.max(document.documentElement.scrollWidth, innerWidth) - 390);
    ok(t2 <= 0, `${dil}: Stok'ta taşma yok (${t2})`);
  }
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
