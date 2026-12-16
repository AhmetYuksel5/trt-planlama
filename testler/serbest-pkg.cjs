// Next Day serbest belgesinde PKG satırı (3. aşama; kullanıcı: yeşil zemin kalsın ama kilitli kutu olmasın; tanınan
// PKG "öneri" olarak bekler, tek tıkla taslak paket olur): bağlı satır, eski çipin çevrilmesi, ✓, satırdan düzenleme,
// kayıttan yansıma, onaylı pakette kaydın kazanması, iptalde satırın gitmesi, telefonda taşma.
const { chromium } = require(process.env.PW || "playwright");
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const ADRES = "http://localhost:4173/";
const K = "trt-planlama-v25";
const kayit = (p) => p.evaluate((K) => JSON.parse(localStorage.getItem(K)), K);
const bekle = (p, ms) => p.waitForTimeout(ms);
const ESIT = 2600;

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await c.newPage();
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(e.message));
  p.on("dialog", (d) => d.accept());
  await p.goto(ADRES);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl2"); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-nd-gorunum", "serbest"); });
  const git = async (h) => { await p.goto("about:blank"); await p.goto(ADRES + h); await bekle(p, 2200); };
  await git("#/nextday/yarin");
  let d = await kayit(p);
  const plan = [...d.planlar].sort((a, x) => x.tarih.localeCompare(a.tarih))[0];
  const planPaketleri = d.paketler.filter((x) => x.planId === plan.id && x.durum !== "iptal" && !plan.hazirPaketler.includes(x.id));
  const ed = p.locator("[data-sb-duzenleyici]");
  const p2 = await c.newPage();
  await p2.goto(ADRES);
  const disaridan = (f, arg) => p2.evaluate(([K, f, arg]) => { const k = JSON.parse(localStorage.getItem(K)); new Function("k", "arg", f)(k, arg); localStorage.setItem(K, JSON.stringify(k)); localStorage.setItem(K + "-iz", String(Date.now())); }, [K, f, arg]);

  // 1. Eski belge (birinci sürüm, PKG çipli) açılınca çip açık metin satırına çevrilir.
  const eskiPkg = planPaketleri[0];
  // Uygulamasız sayfada: açık uygulama demo kaydını bütün yazıp eski belgeyi eziyordu (o zaman yeni belge açılıyor,
  // hazır paket çiplerini sayıyordu).
  await p.goto("about:blank");
  await p.goto(ADRES + "surum.json");
  await p.evaluate(([K, planId, pid]) => {
    const k = JSON.parse(localStorage.getItem(K));
    k.serbestBelgeler = [{ id: "sb-" + planId, planId, bloklar: [{ id: "x1", tur: "metin", metin: "# ملف قديم" }, { id: "x2", tur: "pkg", paketId: pid }] }];
    k.serbestVarliklar = [];
    localStorage.setItem(K, JSON.stringify(k));
  }, [K, plan.id, eskiPkg.id]);
  await git("#/nextday/yarin");
  await bekle(p, ESIT);
  // Çevirme eşitleyicinin ilk turunda; tur zamanı açılışın yüküne göre değişiyor, sabit bekleme yerine bekleyerek.
  await ed.locator("[data-sb-cip=pkg]").first().waitFor({ state: "detached", timeout: ESIT * 3 }).catch(() => {});
  ok((await ed.locator("[data-sb-cip=pkg]").count()) === 0, "eski PKG çipi kalmadı");
  ok((await ed.locator(`p[data-bag="p:${eskiPkg.id}"].sb-pkg-satir`).count()) === 1, "çip bağlı PKG satırına çevrildi");

  // 2. Plandan kurulan belge: PKG'ler bağlı satır, sonunda aşama ve paketi açma.
  await p.evaluate((K) => { const k = JSON.parse(localStorage.getItem(K)); k.serbestBelgeler = []; k.serbestVarliklar = []; localStorage.setItem(K, JSON.stringify(k)); }, K);
  await git("#/nextday/yarin");
  await bekle(p, ESIT);
  const pkgBasli = planPaketleri.filter((x) => plan.basliklar.some((pb) => pb.id === x.planBaslikId));
  ok((await ed.locator("p.sb-pkg-satir").count()) >= pkgBasli.length && pkgBasli.length > 0, `PKG satırları (${pkgBasli.length})`);
  ok((await ed.locator(".sb-pkg-uc .rozet").count()) === (await ed.locator("p.sb-pkg-satir").count()), "her satırda aşama rozeti");
  ok((await ed.locator(`[data-sb-pkg-ac="${pkgBasli[0].id}"]`).getAttribute("href")) === `#/paketler/${pkgBasli[0].id}`, "paketi açma bağlantısı");
  // Planın paketleri açık satır; çip yalnız hazır raporlarda (التقارير الجاهزة, klasikteki gibi).
  ok((await ed.locator("[data-sb-cip=pkg]").count()) === (plan.hazirPaketler || []).length, "PKG çipi yalnız hazır raporlarda");
  // Kayıtlı takip gelişmesi (başlıksız, "القاهرة / kısa metin") PKG önerisi değil: ✓ yanlışlıkla paket açmasın.
  ok((await ed.locator("[data-sb-pkg-onayla]").count()) === 0, "kayıtlı gelişmelerde ✓ yok");

  // 3. Tanınan PKG satırı öneri; ✓ taslak paket açar, satır ona bağlanır.
  const muhabir = d.kisiler.find((k) => k.birim === "muhabir" && !k.pasif && k.ad?.ar);
  const ad = muhabir.ad.ar.trim();
  await ed.click();
  await p.keyboard.press("Control+End");
  await p.keyboard.press("Enter");
  await p.locator("[data-sb-bicim=tur]").selectOption("h3");
  await p.keyboard.type("ملف الحزم التجريبي");
  await p.keyboard.press("Enter");
  await p.locator("[data-sb-bicim=tur]").selectOption("p");
  await p.keyboard.type("أنقرة / تقرير اختبار قصير / " + ad);
  await p.keyboard.press("Escape");
  await ed.locator("h3").first().click();
  await bekle(p, ESIT);
  const oneri = ed.locator("p.sb-pkg-oneri", { hasText: "تقرير اختبار قصير" });
  ok((await oneri.count()) === 1, "tanınan satır PKG önerisi");
  const paketSayisi = (await kayit(p)).paketler.length;
  ok(paketSayisi === d.paketler.length, "öneri kendiliğinden paket açmadı");
  await oneri.locator("[data-sb-pkg-onayla]").click();
  await bekle(p, ESIT);
  d = await kayit(p);
  const yeni = d.paketler.find((x) => x.baslik === "تقرير اختبار قصير");
  const pl = d.planlar.find((x) => x.id === plan.id);
  const pb = pl.basliklar.find((x) => x.id === yeni?.planBaslikId);
  ok(yeni && yeni.durum === "taslak" && yeni.planId === plan.id, "✓ taslak paket açtı");
  ok(yeni && yeni.sehir === "ankara" && yeni.muhabirId === muhabir.id && !yeni.yer, "yer şehir, muhabir tanınan ad");
  ok(pb && d.basliklar.find((x) => x.id === pb.baslikId)?.ad === "ملف الحزم التجريبي", "paket satırın başlığında");
  const satir = ed.locator(`p[data-bag="p:${yeni?.id}"]`);
  // Kurumun yazımı "YER / Strap / muhabir"; sonda "PKG" yok (klasik belgeyle birebir).
  const yazi = (await satir.innerText()).split("\n")[0].trim();
  ok((await satir.count()) === 1 && yazi.startsWith("أنقرة / تقرير اختبار قصير / ") && !/PKG$/.test(yazi), "satır pakete bağlandı, kurumun yazımıyla: " + yazi);

  // 4. Değerlendirmedeki paket satırdan düzenlenir.
  // Satırın ortası sondaki "paketi aç" bağlantısına denk gelebilir: yazının başına (sağ kenar, Arapça) tıklanır.
  const yaziBasi = async (l) => { await l.scrollIntoViewIfNeeded(); const k = await l.boundingBox(); await p.mouse.click(k.x + k.width - 12, k.y + k.height / 2); };
  await yaziBasi(satir);
  await p.keyboard.press("End");
  await p.keyboard.press("Shift+Home");
  await p.keyboard.type("إسطنبول / تقرير معدل من السطر / " + ad + " PKG");
  await p.keyboard.press("Escape");
  await ed.locator("h3").first().click();
  await bekle(p, ESIT);
  let y = (await kayit(p)).paketler.find((x) => x.id === yeni.id);
  ok(y.baslik === "تقرير معدل من السطر" && y.sehir === "istanbul", "strap ve yer satırdan kayda: " + y.baslik + " " + y.sehir);

  // 5. Kayıt başka yerde değişince satır yansır.
  await disaridan("const p = k.paketler.find((x) => x.id === arg); p.baslik = 'عنوان من النموذج';", yeni.id);
  await bekle(p, ESIT + 800);
  ok((await satir.innerText()).includes("عنوان من النموذج"), "formdaki değişiklik satıra yansıdı");

  // 6. Onaylanmış paket satırdan değişmez: kayıt kazanır.
  await disaridan("const p = k.paketler.find((x) => x.id === arg); p.durum = 'onaylandi';", yeni.id);
  await bekle(p, ESIT);
  ok((await satir.getAttribute("data-sb-pkg-kilitli")) !== null, "onaylı paket satırı kilitli işaretli");
  await yaziBasi(satir);
  await p.keyboard.press("End");
  await p.keyboard.press("Shift+Home");
  await p.keyboard.type("إسطنبول / محاولة تغيير / " + ad + " PKG");
  await ed.locator("h3").first().click();
  await bekle(p, ESIT);
  y = (await kayit(p)).paketler.find((x) => x.id === yeni.id);
  ok(y.baslik === "عنوان من النموذج", "onaylı paketin kaydı değişmedi");
  ok((await satir.innerText()).includes("عنوان من النموذج"), "satır kayda döndü");

  // 7. İptal edilen paketin satırı gider.
  await disaridan("const p = k.paketler.find((x) => x.id === arg); p.durum = 'iptal';", yeni.id);
  await bekle(p, ESIT + 800);
  ok((await ed.locator(`p[data-bag="p:${yeni.id}"]`).count()) === 0, "iptal edilen paketin satırı gitti");

  // 7b. Klasikte silinen paketin ve gelişmenin satırı da gider (kullanıcı: serbestte eklediğim paketi klasikte
  // sildim, serbestte yazılı kaldı). Önce yalnız bağ düşüyor, yazı kalıyordu.
  const silinecekP = await ed.locator("p[data-bag^='p:']").first().getAttribute("data-bag");
  const silinecekG = await ed.locator("p[data-bag^='g:']").first().getAttribute("data-bag");
  const pYazi = (await ed.locator(`p[data-bag="${silinecekP}"]`).innerText()).trim();
  const gYazi = (await ed.locator(`p[data-bag="${silinecekG}"]`).innerText()).trim();
  await disaridan("k.paketler = k.paketler.filter((x) => x.id !== arg[0]); k.gelismeler = k.gelismeler.filter((x) => x.id !== arg[1]);", [silinecekP.slice(2), silinecekG.slice(2)]);
  await bekle(p, ESIT + 800);
  ok((await ed.locator("p", { hasText: pYazi }).count()) === 0, "klasikte silinen paketin satırı gitti");
  ok((await ed.locator("p", { hasText: gYazi }).count()) === 0, "klasikte silinen gelişmenin satırı gitti");
  ok((await ed.locator(`p[data-bag="e:sl:${silinecekP.slice(2)}"]`).count()) === 0, "silinen paketin slug satırı da gitti");

  // 8. Telefon: taşma yok (Türkçe ve Arapça).
  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await git("#/nextday/yarin");
    const t = await p.evaluate(() => Math.max(document.documentElement.scrollWidth, innerWidth) - 390);
    ok(t <= 1, `390px taşma yok (${dil}): ${t}`);
  }
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
