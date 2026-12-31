// Saha paketlerinin tek tek revizyonu (kullanıcı: saha görevinde gönderilen paketler tek tek düzeltilip
// güncellenemiyordu; revize edebilelim, muhabire dönüp güncelleme isteyebilelim). Planlama Stok tablosunda paket
// satırının strap/işleme/görsel hücresini düzeltir, "Güncelleme iste" ile not gönderir; muhabirin Yapılacaklar'ında
// istek görünür, öneri sayfasında yalnız o paketi düzenleyip gönderir; istek kalkar, Stok'ta "güncellendi".
// Muhabir isteksiz paketi düzenleyemez. Planlama pakete not iletir (iş istemez), paketi reddeder (yerinde soluk,
// çıktıya ve görev postasına girmez, geri alınır). Paket satırlarında "Saha görevi" etiketi. Telefonda (390 px)
// taşma yok, düğmeler 44 px.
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
  ok((await p.locator(`[data-tablo-satir="o-${id}~1"] [data-st-saha-islem]`).count()) === 1, "seçili önerinin paket satırlarında 'İşlemler'");
  ok((await p.locator(`[data-tablo-satir^="o-${id}~"] [data-tablo-hucre="strap"] [data-saha-etiket]`).count()) === 4, "dört paket satırında saha görevi etiketi");
  ok((await p.locator(`[data-tablo-satir="o-${id}"] [data-tablo-hucre="strap"] [data-saha-etiket]`).count()) === 0, "önerinin kendi satırında paket etiketi yok");
  await paket2.locator("[data-st-saha-islem]").click();
  await p.waitForTimeout(200);
  const pen = p.locator("[data-saha-paket-penceresi]");
  ok((await pen.count()) === 1, "işlem penceresi açıldı");
  ok((await pen.locator("[data-saha-islem-sec]").count()) === 2 && (await pen.locator("[data-saha-kabul]").count()) === 1 && (await pen.locator("[data-saha-ret-ac]").count()) === 1, "üstte kabul ve ret, altta güncelleme iste ve not");
  ok(await pen.locator("[data-saha-islem-gonder]").isDisabled(), "notsuz istek gönderilmez");
  await pen.locator("[data-saha-islem-metin]").fill("أضف مقابلة مع مدير المدرسة");
  await pen.locator("[data-saha-islem-gonder]").click();
  await p.waitForTimeout(400);
  d = await veri();
  o = d.oneriler.find((x) => x.id === id);
  ok(o.saha.paketler[1].istek?.not === "أضف مقابلة مع مدير المدرسة" && o.saha.paketler[1].istek.kisiId === "pl1", "istek pakete yazıldı");
  ok(!o.saha.paketler[0].istek, "öbür pakette istek yok");
  ok(o.durum === "yeni", "önerinin durumu değişmedi");
  ok(d.hareketler.some((h) => h.tip === "sahaGuncellemeIstendi" && h.oneriId === id), "hareket: güncelleme istendi");
  ok((await paket2.locator("[data-saha-istek-rozet]").count()) === 1, "Stok'ta 'güncelleme bekleniyor'");
  // Not ilet: iş istemez, muhabirin ziline düşer.
  await paket2.locator("[data-st-saha-islem]").click();
  await pen.locator('[data-saha-islem-sec="not"]').click();
  await pen.locator("[data-saha-islem-metin]").fill("التصوير صباحاً أفضل");
  await pen.locator("[data-saha-islem-gonder]").click();
  await p.waitForTimeout(300);
  d = await veri();
  o = d.oneriler.find((x) => x.id === id);
  ok(o.saha.paketler[1].notlar?.length === 1 && o.saha.paketler[1].notlar[0].metin === "التصوير صباحاً أفضل" && !!o.saha.paketler[1].istek, "not pakete yazıldı, istek yerinde");
  ok(d.hareketler.some((h) => h.tip === "sahaPaketNotu" && h.oneriId === id), "hareket: not");
  // Reddet: paket 3 yerinde soluk, çıktıda yok.
  await p.locator(`[data-tablo-satir="o-${id}~3"] [data-st-saha-islem]`).click();
  // Önce kabul: hemen yazılır, geri alınır; ret kabulü kaldırır.
  const kabulu = async () => (await veri()).oneriler.find((x) => x.id === id).saha.paketler[2];
  await pen.locator("[data-saha-kabul]").click();
  await p.waitForTimeout(250);
  ok((await kabulu()).onay?.kisiId === "pl1" && (await pen.count()) === 1, "kabul hemen yazıldı, pencere açık");
  ok((await veri()).hareketler.some((h) => h.tip === "sahaPaketiKabulEdildi" && h.oneriId === id && h.veri.sira === "3"), "hareket: kabul");
  ok((await p.locator(`[data-tablo-satir="o-${id}~3"] [data-saha-onay-rozet]`).count()) === 1, "Stok satırında 'Kabul edildi'");
  if (process.env.EKRAN) await p.screenshot({ path: `${process.env.EKRAN}/saha-kabul.png` });
  await pen.locator("[data-saha-kabul]").click();
  await p.waitForTimeout(250);
  ok(!(await kabulu()).onay, "yeniden basınca kabul geri alındı");
  await pen.locator("[data-saha-kabul]").click();
  await p.waitForTimeout(250);
  await pen.locator("[data-saha-ret-ac]").click();
  ok(!(await pen.locator("[data-saha-ret-gonder]").isDisabled()), "ret gerekçesiz de olur");
  await pen.locator("[data-saha-ret-metin]").fill("مكرر مع تقرير سابق");
  await pen.locator("[data-saha-ret-gonder]").click();
  await p.waitForTimeout(300);
  ok(!(await kabulu()).onay && !!(await kabulu()).ret, "ret kabulü kaldırdı");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(250);
  d = await veri();
  o = d.oneriler.find((x) => x.id === id);
  ok(o.saha.paketler[2].ret?.gerekce === "مكرر مع تقرير سابق" && o.saha.paketler.length === 4 && o.durum === "yeni", "paket reddedildi, öneri ve öbür paketler yerinde");
  ok(d.hareketler.some((h) => h.tip === "sahaPaketiReddedildi" && h.oneriId === id), "hareket: ret");
  const paket3 = p.locator(`[data-tablo-satir="o-${id}~3"]`);
  ok((await paket3.count()) === 1 && (await paket3.evaluate((x) => x.classList.contains("st-saha-ret"))) && (await paket3.locator("[data-saha-ret-rozet]").count()) === 1, "reddedilen satır yerinde, soluk, 'Reddedildi'");
  ok(!(await paket3.locator('[data-tablo-hucre="strap"]').evaluate((x) => x.classList.contains("duzenlenir"))), "reddedilen paket düzenlenmez");
  await p.evaluate(() => { window.__kopya = null; navigator.clipboard.write = async (l) => { window.__kopya = await (await l[0].getType("text/plain")).text(); }; navigator.clipboard.writeText = async (x) => { window.__kopya = x; }; });
  await p.click('[data-tablo-arac="kopya"]');
  await p.waitForTimeout(300);
  const kopya = await p.evaluate(() => window.__kopya || "");
  ok(kopya.includes("المدرسة الوحيدة في البلدة") && !kopya.includes("سوق البلدة"), "kopyada reddedilen paket yok");

  // 3. Muhabir: zil, Yapılacaklar'da istek, öneri sayfasında yalnız istenen paket düzenlenir.
  await oturum("mu1");
  // Önerilerim'de öneri satırında saha özeti: bir paket reddedildi, bir paket güncelleme bekliyor.
  await git("#/oneriler");
  const satirO = p.locator(`[data-oneri="${id}"], [data-paket] a[href="#/oneriler/${id}"]`).first();
  const ozet = p.locator(`li:has(a[href="#/oneriler/${id}"])`).first();
  ok((await satirO.count()) === 1 && (await ozet.locator('[data-saha-ozet-ret="1"]').count()) === 1, "Önerilerim'de '1 paket reddedildi'");
  ok((await ozet.locator('[data-saha-ozet-istek="1"]').count()) === 1, "Önerilerim'de '1 paket güncelleme bekliyor'");
  await git("#/yapilacaklar");
  const istek = p.locator(`[data-saha-istegi="${id}:2"]`);
  ok((await istek.count()) === 1, "muhabirin Yapılacaklar'ında istek");
  ok((await istek.locator("[data-saha-etiket]").count()) === 1, "muhabirin listesinde saha görevi etiketi");
  ok(((await istek.innerText()) || "").includes("أضف مقابلة مع مدير المدرسة"), "istek notu satırda");
  await istek.locator("a").click();
  await p.waitForTimeout(700);
  ok(p.url().includes("#/oneriler/" + id), "satır önerinin sayfasına gider");
  ok((await p.locator("[data-saha-duzenle]").count()) === 1 && (await p.locator('[data-saha-duzenle="2"]').count()) === 1, "muhabir yalnız istenen paketi düzenler");
  ok((await p.locator("[data-saha-islem]").count()) === 0, "muhabirde 'İşlemler' yok");
  ok(((await p.locator('[data-saha-sira="2"] [data-saha-notlar]').innerText()) || "").includes("التصوير صباحاً"), "muhabir notu görür");
  ok(((await p.locator('[data-saha-sira="3"] [data-saha-ret-gerekce]').innerText()) || "").includes("مكرر"), "muhabir reddi ve gerekçesini görür");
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
  ok((await p.locator("[data-saha-duzenle]").count()) === 3 && (await p.locator("[data-saha-islem]").count()) === 4, "Planlama reddedilen dışında her paketi düzenler, hepsinde İşlemler");
  // Reddi geri al (öneri sayfasından), sonra istek ve isteği geri alma.
  await p.click('[data-saha-islem="3"]');
  await p.click("[data-saha-paket-penceresi] [data-saha-ret-ac]");
  await p.waitForTimeout(300);
  ok(!(await veri()).oneriler.find((x) => x.id === id).saha.paketler[2].ret, "ret geri alındı");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  await p.click('[data-saha-islem="3"]');
  await p.fill("[data-saha-paket-penceresi] [data-saha-islem-metin]", "حدد موعد التصوير");
  await p.click("[data-saha-paket-penceresi] [data-saha-islem-gonder]");
  await p.waitForTimeout(300);
  ok((await veri()).oneriler.find((x) => x.id === id).saha.paketler[2].istek?.not === "حدد موعد التصوير", "öneri sayfasından istek");
  await p.click('[data-saha-islem="3"]');
  await p.click("[data-saha-paket-penceresi] [data-saha-istek-geri]");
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
      const dg = p.locator(`[data-tablo-satir="o-${id}~1"] [data-st-saha-islem]`);
      ok((await dg.count()) === 1 && (await dg.boundingBox()).height >= 43.5, `${dil}: telefonda kartta 'İşlemler' 44 px`);
      ok((await p.locator(`[data-tablo-satir="o-${id}~1"] [data-saha-etiket]`).count()) === 1, `${dil}: telefon kartında saha etiketi`);
    } else ok(false, `${dil}: telefonda paket kartı yok`);
    const t2 = await p.evaluate(() => Math.max(document.documentElement.scrollWidth, innerWidth) - 390);
    ok(t2 <= 0, `${dil}: Stok'ta taşma yok (${t2})`);
  }
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
