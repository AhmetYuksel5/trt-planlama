// Paket sayfasındaki görevlendirme postası (kullanıcı: Weekly'de şartlı kabul edilip sonra kabul edilen,
// Programlar için görevlendirilen paketin postası hiçbir yerden gönderilemiyordu; paket sayfası tek yer,
// Ekonomi, Spor ve Programlar'ınki stok görevlendirmesinin şablonuyla, tablo yerine bilgi satırları). Şartlı paket kabul edilince bildirimde postaya götüren düğme.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1000); };
  const veri = () => p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/paketler");

  // İki Programlar paketi: biri onaylı (Weekly'den, plansız), öbürü şartlı kabul bekliyor.
  const ids = await p.evaluate(() => {
    const k = "trt-planlama-v25", d = JSON.parse(localStorage.getItem(k));
    const muhabir = d.kisiler.find((x) => x.birim === "muhabir" && (x.kurumEposta || x.eposta) && !x.pasif);
    const program = (d.programlar || [])[0];
    const aday = d.paketler.filter((x) => !x.ozelId && x.durum !== "iptal").slice(0, 2);
    const ortak = { tur: "program", masaTakibi: "program", stok: undefined, planId: undefined, planBaslikId: undefined, muhabirId: muhabir.id, muhabirTbc: undefined, takdirBildirimi: undefined, uretim: undefined, adim: undefined, isaret: undefined, yayinlandi: undefined, ozelId: undefined, gorev: undefined, sonTarih: "2026-11-25", programBolumu: program ? { programId: program.id, tarih: "2026-11-25" } : undefined };
    Object.assign(aday[0], ortak, { durum: "onaylandi", baslik: "تقرير البرنامج للتجربة", kosul: undefined, masraflar: [{ id: "ms-t1", tur: "ulasim", tutar: 250, para: "USD" }] });
    Object.assign(aday[1], ortak, { durum: "taslak", baslik: "تقرير مشروط للتجربة", kosul: "قبل الخميس", programBolumu: undefined });
    // Programın CC'si PKG geri bildirimi şablonunda, eski Programlar şablonunun CC'si de duruyor; Programın CC'si kayıtlı (kullanıcı: kayıtlı olduğu halde CC'ye eklenmemişti).
    if (program) d.geriBildirimSablonlari = [...(d.geriBildirimSablonlari || []).filter((x) => !["stok-gorev", "takdir-bildirimi", "program-gorev"].includes(x.id)), { id: "takdir-bildirimi", ad: "PKG geri bildirimi", konu: "{strap}", govde: "{strap}", cc: "", bcc: "", programlar: { [program.id]: { cc: "programmasasi@ornek.test", bcc: "" } }, kollar: { ekonomi: { cc: "ekonomi@ornek.test", bcc: "" } } }, { id: "program-gorev", ad: "Programlar görevi", konu: "x", govde: "x", cc: "eskiprogram@ornek.test", bcc: "" }];
    localStorage.setItem(k, JSON.stringify(d));
    return { a: aday[0].id, s: aday[1].id, program: program?.ad ?? "" };
  });

  // 1. Onaylı Programlar paketi: düğme, Programlar şablonu seçili ve dolu
  await git(`#/paketler/${ids.a}`);
  // Bildir paket sayfasının "İşlemler" menüsünde (kullanıcı: dört düğme tek menüde).
  const menu = () => p.click("[data-paket-islemler] .acilir-kap > button");
  await menu();
  const dugme = p.locator("[data-gorev-postasi]");
  ok((await dugme.getAttribute("data-gorev-postasi")) === "yok", "paket sayfasında görevlendirme postası, gitmemiş");
  await dugme.click(); await p.waitForTimeout(400);
  const dlg = p.locator("dialog[open]").last();
  ok((await dlg.locator('[data-posta-sablon="gorev-stok"][aria-pressed="true"]').count()) === 1, "stok görevlendirmesinin şablonu seçili açıldı");
  const konu = await dlg.locator("[data-posta-yeni-konu]").inputValue();
  const metin = await dlg.locator("[data-posta-yeni-metin]").evaluate((x) => [...x.children].map((c) => (c.tagName === "P" ? c.innerText.replace(/\n$/, "") : "{tablo}")).join("\n"));
  ok(konu.startsWith("تكليف تقرير لبرنامج") && konu.includes("تقرير البرنامج للتجربة"), "konu stok şablonundan, programın adıyla: " + konu);
  ok(/^(الزميل العزيز|الزميلة العزيزة) /.test(metin) && metin.includes("موعد التسليم 25 نوفمبر 2026") && (!ids.program || metin.includes(`لبرنامج ${ids.program}`)), "metin: hitap, program ve teslim");
  ok(!metin.includes("{tablo}") && metin.includes("عنوان التقرير: تقرير البرنامج للتجربة") && metin.includes("التفاصيل:") && metin.includes("المكان:"), "tablo yok, yerinde bilgi satırları");
  ok(metin.split("تكاليف إضافية").length === 2 && metin.trimEnd().endsWith("تحياتي"), "masraf bir kez, kapanış sonda");
  ok(!metin.includes("PlannersFlow"), "eski geçiş notu yok");
  ok(metin.includes("لن يتم قبول أي تقرير دون إرسال الصور الثابتة"), "kurumun notu metinde");
  // Masraf her görev postasında (kullanıcı: masraf belirtilen paketin masraf miktarı postada her türlü yazılsın).
  ok(metin.includes("تكاليف إضافية") && metin.includes("USD\u00a0250"), "masraf postada: " + (metin.split("تكاليف إضافية")[1] ?? "").slice(0, 40));
  ok(!ids.program || (await dlg.locator('[data-posta-adres="cc"] [data-posta-cip="programmasasi@ornek.test"]').count()) === 1, "Programlar görevinde programın kayıtlı CC'si");
  ok((await dlg.locator('[data-posta-adres="cc"] [data-posta-cip="eskiprogram@ornek.test"]').count()) === 1, "kaldırılan şablonun CC'si Programlar'da sürüyor");
  ok((await dlg.locator("[data-posta-sablon-duzenle]").count()) === 1, "şablon pencereden düzenlenir");
  await dlg.locator("[data-posta-yeni-gonder]").click(); await p.waitForTimeout(600);
  let d = await veri();
  ok(!!d.paketler.find((x) => x.id === ids.a).takdirBildirimi?.konu?.includes("لبرنامج"), "iz pakette, gönderilen konuyla");
  await menu();
  ok((await p.locator("[data-gorev-postasi]").getAttribute("data-gorev-postasi")) === "gitti", "düğme gitti");

  // 2. Şartlı paket: kabul edilene dek düğme yok; "Şart karşılandı" postayı açar
  await git(`#/paketler/${ids.s}`);
  if (await p.locator("[data-paket-islemler]").count()) await menu();
  ok((await p.locator("[data-gorev-postasi]").count()) === 0, "şartlı (taslak) pakette düğme yok");
  await git("#/paketler");
  const kabul = p.locator("[data-sartli-kabul]").first();
  ok((await kabul.count()) === 1, "şartlı kabul bekleyenlerde paket");
  await kabul.click(); await p.waitForTimeout(500);
  // Şart karşılanınca posta olduğu yerde açılır (kullanıcı: seçenek orada hazır olsun), paketin sayfasına gidilmez.
  await p.waitForTimeout(900);
  ok(p.url().includes("#/paketler") && !p.url().includes(ids.s), "sayfa değişmedi");
  ok((await p.locator('dialog[open] [data-posta-sablon="gorev-stok"][aria-pressed="true"]').count()) === 1, "posta penceresi şablonla açık");

  // 4. Spor masasının görev paketi (kullanıcı: Spor'a stoktan gönderdiğimiz görevlendirmeyle aynı; birimin görüşü postada).
  const spor = await p.evaluate(() => {
    const k = "trt-planlama-v25", d = JSON.parse(localStorage.getItem(k));
    const muhabir = d.kisiler.find((x) => x.birim === "muhabir" && (x.kurumEposta || x.eposta) && !x.pasif);
    const o = d.oneriler.find((x) => x.muhabirId && !x.paketId);
    const pk = d.paketler.find((x) => !x.ozelId && x.durum !== "iptal" && !["program"].includes(x.masaTakibi) && x.id !== o.paketId && !x.programBolumu);
    Object.assign(o, { tur: "spor", paketBasligi: "مباراة نهائي الكأس للتجربة" });
    Object.assign(pk, { tur: "spor", masaTakibi: "spor", durum: "onaylandi", oneriId: o.id, muhabirId: muhabir.id, baslik: "مباراة نهائي الكأس للتجربة", stok: undefined, planId: undefined, planBaslikId: undefined, takdirBildirimi: undefined, ozelId: undefined, gorev: undefined, kosul: undefined, masraflar: undefined, sonTarih: "2026-12-22", programBolumu: undefined });
    d.masaSorulari = [...(d.masaSorulari || []), { id: "ms-spor-t", oneriId: o.id, birim: "spor", soran: "pl1", zaman: "2026-12-19T10:00:00Z", cevap: { kabul: true, kisiId: "pl1", zaman: "2026-12-19T11:00:00Z", not: "نوصي بالتركيز على الجماهير" } }];
    d.geriBildirimSablonlari = (d.geriBildirimSablonlari || []).filter((x) => x.id !== "stok-gorev");
    localStorage.setItem(k, JSON.stringify(d));
    return pk.id;
  });
  await git(`#/paketler/${spor}`);
  await menu();
  await p.locator("[data-gorev-postasi]").click(); await p.waitForTimeout(400);
  const sd = p.locator("dialog[open]").last();
  ok((await sd.locator('[data-posta-sablon="gorev-stok"][aria-pressed="true"]').count()) === 1, "Spor görevinde stok görevlendirmesi şablonu");
  const sk = await sd.locator("[data-posta-yeni-konu]").inputValue();
  const sm = await sd.locator("[data-posta-yeni-metin]").evaluate((x) => [...x.children].map((c) => (c.tagName === "P" ? c.innerText.replace(/\n$/, "") : "{tablo}")).join("\n"));
  ok(sk.startsWith("تكليف تقرير للرياضة من ") && sk.includes("مباراة نهائي الكأس للتجربة"), "konu stok görevlendirmesi gibi, للرياضة: " + sk);
  ok(!sm.includes("{tablo}") && sm.includes("عنوان التقرير: مباراة نهائي الكأس للتجربة"), "Spor'da da tablo yerine bilgi satırları");
  ok(sm.includes("رأي القسم:\nنوصي بالتركيز على الجماهير") && sm.indexOf("رأي القسم") < sm.lastIndexOf("تحياتي"), "birimin görüşü kapanıştan önce");
  await sd.locator("[data-posta-yeni-gonder]").click(); await p.waitForTimeout(600);
  d = await veri();
  ok(!!d.paketler.find((x) => x.id === spor).takdirBildirimi, "Spor görevinde iz pakette");

  // 5. Ekonomi paketi: aynı şablon, للاقتصاد, zorunlu CC
  const eko = await p.evaluate((sporId) => {
    const k = "trt-planlama-v25", d = JSON.parse(localStorage.getItem(k));
    const pk = d.paketler.find((x) => x.id === sporId);
    Object.assign(pk, { tur: "ekonomi", masaTakibi: "ekonomi", oneriId: undefined, baslik: "أسعار الخبز للتجربة", aciklama: "ارتفاع أسعار الطحين", takdirBildirimi: undefined, durum: "onaylandi" });
    localStorage.setItem(k, JSON.stringify(d));
    return pk.id;
  }, spor);
  await git(`#/paketler/${eko}`);
  await menu();
  await p.locator("[data-gorev-postasi]").click(); await p.waitForTimeout(400);
  const ed = p.locator("dialog[open]").last();
  const ek = await ed.locator("[data-posta-yeni-konu]").inputValue();
  const em = await ed.locator("[data-posta-yeni-metin]").evaluate((x) => [...x.children].map((c) => (c.tagName === "P" ? c.innerText.replace(/\n$/, "") : "{tablo}")).join("\n"));
  ok(/^تكليف تقرير للاقتصاد من \S+ \| أسعار الخبز للتجربة$/.test(ek), "Ekonomi konusu: " + ek);
  ok(em.includes("المقترح أدناه للاقتصاد") && em.includes("التفاصيل: ارتفاع أسعار الطحين") && !em.includes("{tablo}"), "Ekonomi metni bilgi satırlarıyla");
  ok((await ed.locator('[data-posta-kilitli="ekonomi@ornek.test"]').count()) === 1, "Ekonomi'nin CC'si");
  if (process.env.YAZ) console.log("\n" + ek + "\n\n" + em + "\n\n---\n" + konu + "\n\n" + metin + "\n\n---\n" + sk + "\n\n" + sm);

  // 3. Ayarlar: Programlar'ın ayrı satırı yok; eski CC stok şablonunun Program sekmesinde, kaydedilince oraya geçer.
  await git("#/ayarlar");
  ok((await p.locator('[data-gb-sablonu="program-gorev"]').count()) === 0 && (await p.locator('[data-gb-sablonu="stok-gorev"]').count()) === 1, "Ayarlar'da tek şablon");
  await p.evaluate(() => document.querySelectorAll("main details:not([open])").forEach((x) => (x.open = true)));
  await p.locator("[data-takdir-duzenle]").click(); await p.waitForTimeout(400);
  const pf = p.locator('[data-takdir-sablonu="takdir"]');
  await pf.locator('[data-takdir-kol-sekme="ekonomi"]').click();
  ok((await pf.locator('[data-takdir-kol-cc="ekonomi"]').count()) === 1 && (await pf.locator('[data-takdir-kol-metin="ekonomi"]').count()) === 0, "PKG geri bildiriminde Ekonomi'nin yalnız adresleri");
  await p.keyboard.press("Escape"); await p.waitForTimeout(300);
  await p.locator("[data-stok-gorev-duzenle]").click(); await p.waitForTimeout(400);
  const fr = p.locator('[data-takdir-sablonu="stok"]');
  await fr.locator('[data-takdir-kol-sekme="program"]').click();
  ok((await fr.locator('[data-takdir-kol-cc="program"]').inputValue()) === "eskiprogram@ornek.test", "eski CC Program sekmesinde");
  await fr.locator('[data-takdir-kol-bcc="program"]').fill("bcc@ornek.test");
  await fr.locator("[data-takdir-kaydet]").click(); await p.waitForTimeout(400);
  d = await veri();
  const st = d.geriBildirimSablonlari.find((x) => x.id === "stok-gorev");
  ok(st?.kollar?.program?.cc === "eskiprogram@ornek.test" && !d.geriBildirimSablonlari.some((x) => x.id === "program-gorev"), "kaydedince CC taşındı, eski kayıt düştü");

  ok(!hatalar.length, "sayfa hatası yok" + (hatalar.length ? ": " + hatalar[0] : ""));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
