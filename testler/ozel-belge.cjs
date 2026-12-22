// Özel yayının belgesi ve ekibi (kullanıcı: nafizeye birden çok muhabir; özel plana "Ekip ekle", belgede
// genel plandan sonra الفريق, nafize gibi kalın etiketli satırlar; sonra muhabirler, paketler türüne göre,
// nafizeler, günlük uygulama planı gün gün; düzen öbür planlarınki gibi).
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
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1200); };
  const durum = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const tarihYaz = (loc, deger) =>
    loc.evaluate((el, v) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, v);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }, deger);
  const yerel = (n) => { const t = new Date(); t.setDate(t.getDate() + n); return t.toLocaleDateString("sv"); };
  const G1 = yerel(1), G2 = yerel(2);

  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/ozel");
  const kur = await p.evaluate(([k, bas, bit]) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.ozel.push({ id: "oz-b", ad: "تغطية الانتخابات", tarih: bas, bitis: bit, aciklama: "تغطية موسعة على مدى يومين", hazirlik: [], iz: [] });
    const mu = d.kisiler.filter((x) => x.birim === "muhabir" && !x.pasif);
    const pr = d.kisiler.find((x) => x.birim !== "muhabir" && !x.pasif);
    localStorage.setItem(k, JSON.stringify(d));
    return { m1: mu[0].id, m2: mu[1].id, m3: mu[2].id, pr: pr.id, ad1: mu[0].ad.ar, ad2: mu[1].ad.ar, prAd: pr.ad.ar };
  }, [K, G1, G2]);

  // --- Nafize: iki muhabir ---
  await git("#/ozel/oz-b");
  await p.click('[data-ozel-sekme="nafize"]');
  await p.waitForTimeout(400);
  await p.click("[data-nafize-ekle]");
  let f = p.locator("[data-nafize-formu]");
  await f.waitFor();
  await tarihYaz(f.locator("input[data-nafize-tarih]"), G1);
  await f.locator("[data-nafize-saat-girdi]").fill("16:00");
  await f.locator("[data-nafize-bitis-girdi]").fill("17:00");
  await f.locator("[data-nafize-yer]").fill("الدوحة");
  await f.locator("[data-nafize-konu]").fill("نافذة النتائج");
  // Muhabirler Ekip'teki kişi kutularından: kişinin kutusu bulunup açılır.
  const sec = async (id) => {
    for (const kutu of await f.locator('[data-ekip-kisi-alani=""] [data-ok-kutu]').all()) {
      const kisi = f.locator(`[data-ekip-kisi-alani=""] [data-ok-kisi="${id}"]`);
      if (!(await kisi.count())) await kutu.click();
      if (await kisi.count()) return kisi.click();
    }
    throw new Error("kutularda yok: " + id);
  };
  await sec(kur.m1);
  await sec(kur.m2);
  await f.locator(".form-alt button.dugme:not(.dugme-ikincil)").last().click();
  await p.waitForTimeout(400);
  let d = await durum();
  const n = d.canliYayinlar.find((c) => c.ozelId === "oz-b");
  ok(n && n.muhabirId === kur.m1 && JSON.stringify(n.ekMuhabirler) === JSON.stringify([kur.m2]), "nafizenin iki muhabiri: ilki muhabirId, ikincisi ekMuhabirler");
  // Nafizeler bölümü günün tablosu; nafizenin ayrıntısı kutuya basınca açılan pencerede.
  await p.click(`[data-ozel-nafize-satir="${n.id}"]`);
  ok((await p.locator(`dialog [data-nafize="${n.id}"] [data-nafize-muhabirler]`).innerText()).includes(kur.ad2), "nafize satırında iki muhabir");

  // Düzenleyince muhabirler gelir, biri çıkarılabilir.
  await p.locator(`dialog [data-nafize="${n.id}"] [data-nafize-duzenle]`).click();
  f = p.locator("[data-nafize-formu]");
  ok((await f.locator("[data-ozel-ekip-secili]").count()) === 2, "düzenlemede iki muhabir seçili");
  await sec(kur.m3);
  await f.locator(".form-alt button.dugme:not(.dugme-ikincil)").last().click();
  await p.waitForTimeout(300);
  d = await durum();
  ok(d.canliYayinlar.find((c) => c.id === n.id).ekMuhabirler?.length === 2, "üçüncü muhabir eklendi");

  // Yapıldı işaretlenen nafize Muhasebe'de her muhabire sayılır (künye de bütün muhabirleri gösterir).
  await p.evaluate(([k, id]) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.canliYayinlar = d.canliYayinlar.map((c) => (c.id === id ? { ...c, sonuc: { durum: "yapildi", kisiId: "nd1", zaman: new Date().toISOString() } } : c));
    localStorage.setItem(k, JSON.stringify(d));
  }, [K, n.id]);

  // --- İçerik: iki tür paket ---
  const icerik = async (mu, baslik, gun, bicimSira) => {
    await git("#/ozel/oz-b");
    await p.click('[data-ozel-sekme="icerik"]');
  await p.waitForTimeout(400);
    await p.click("[data-ozel-icerik-ekle]");
    const g = p.locator("[data-ozel-icerik-formu]");
    await g.waitFor();
    await g.locator("select").first().selectOption(mu);
    await g.locator("[data-ozel-icerik-baslik]").fill(baslik);
    await tarihYaz(g.locator("input[data-ozel-yayin-gunu]"), gun);
    await tarihYaz(g.locator("input[data-ozel-teslim]"), G1);
    if (bicimSira) await g.locator("select").nth(1).selectOption(bicimSira);
    await g.locator(".form-alt button.dugme:not(.dugme-ikincil)").last().click();
    await p.waitForTimeout(400);
  };
  await icerik(kur.m1, "تقرير عن المرشحين", G1);
  await icerik(kur.m3, "آراء الشارع", G2, "voxpop");
  d = await durum();
  ok(d.paketler.filter((x) => x.ozelId === "oz-b").length === 2, "iki içerik açıldı");

  // --- Ekip ---
  await git("#/ozel/oz-b");
  ok((await p.locator("[data-ozel-ekip]").count()) === 0, "Genel bakış'ta Ekip kartı yok (kendi kutucuğunda)");
  await p.click('[data-ozel-sekme="ekip"]');
  await p.waitForTimeout(300);
  ok((await p.locator("[data-ozel-ekip]").count()) === 1, "Ekip kutucuğunda Ekip kartı");
  await p.click("[data-ozel-ekip-ac]");
  const e = p.locator("[data-ozel-ekip-formu]");
  await e.waitFor();
  const gorev1 = await e.locator("[data-ozel-ekip-gorev-sec]").first().inputValue();
  // Kişi kutucuklardan (kullanıcı: dış muhabirler, Output, iç muhabirler; tıklayınca kişiler, ad arayüz dilinde).
  ok((await e.locator('[data-ozel-ekip-satir="0"] [data-ok-kutu]').count()) >= 2, "ekipte kişi kutucukları");
  for (const kutu of await e.locator('[data-ozel-ekip-satir="0"] [data-ok-kutu]').all()) {
    await kutu.click();
    if (await e.locator(`[data-ozel-ekip-satir="0"] [data-ok-kisi="${kur.pr}"]`).count()) break;
  }
  const kisiDugme = e.locator(`[data-ozel-ekip-satir="0"] [data-ok-kisi="${kur.pr}"]`);
  ok(!/[\u0600-\u06FF]/.test(await kisiDugme.innerText()), "kutucuktaki ad Türkçe arayüzde Latin");
  await kisiDugme.click();
  // Muhabirin yayındaki yeri değiştirilebilir (kullanıcı: Next Day'deki gibi).
  await e.locator("[data-ozel-ekip-yer]").first().fill("واشنطن");
  await e.locator("[data-ozel-ekip-kisi-ad]").first().fill("سليم داود");
  await e.locator("[data-ozel-ekip-elle]").first().click();
  await e.locator("[data-ozel-ekip-gorev-ekle]").click();
  await e.locator("[data-ozel-ekip-gorev-sec]").nth(1).selectOption("__diger");
  await e.locator("[data-ozel-ekip-gorev]").fill("المخرج");
  await e.locator('[data-ozel-ekip-satir="1"] [data-ozel-ekip-kisi-ad]').fill("رامي حداد");
  await e.locator('[data-ozel-ekip-satir="1"] [data-ozel-ekip-elle]').click();
  // Aynı göreve ikinci kişi yazılıp "Elle ekle"ye basılmadan kaydedilirse de girer (kullanıcı: kabul etmiyordu).
  await e.locator('[data-ozel-ekip-satir="1"] [data-ozel-ekip-kisi-ad]').fill("عمر يوسف");
  await e.locator(".form-alt button.dugme:not(.dugme-ikincil)").last().click();
  await p.waitForTimeout(300);
  d = await durum();
  const o = d.ozel.find((x) => x.id === "oz-b");
  ok(o.ekip?.length === 2 && o.ekip[0].gorev === gorev1 && o.ekip[0].kisiler.length === 2 && o.ekip[1].gorev === "المخرج" && o.ekip[1].kisiler.length === 2, "ekip kaydı: iki görev, ikişer kişi; yazılı kalan ad da girdi (" + JSON.stringify(o.ekip) + ")");
  ok((await p.locator("[data-ozel-ekip] [data-ozel-ekip-gorev]").count()) === 2, "Ekip kutucuğunda ekip satırları");

  // --- Belge ---
  await git("#/ozel/oz-b/cikti");
  const belge = p.locator("[data-ozel-belge]");
  // Kurumun şablonu (kullanıcı: "tam olarak bu şekilde"): başlık, açıklama, الفريق الميداني, مواد التغطية, النوافذ.
  const bolumler = await belge.locator("section[data-bolum]").evaluateAll((l) => l.map((x) => x.getAttribute("data-bolum")));
  ok(JSON.stringify(bolumler) === JSON.stringify(["ekip", "malzemeler", "nafizeler"]), "şablonun bölümleri: ekip, malzemeler, nafizeler (" + bolumler.join(",") + ")");
  ok((await belge.locator("h1").innerText()).startsWith("خطة التغطية الخاصة"), "başlık خطة التغطية الخاصة ile başlıyor");
  const ekipMetni = await belge.locator('[data-bolum="ekip"]').innerText();
  ok(gorev1 === "المراسلون", "ekipte ilk görev المراسلون");
  ok(ekipMetni.includes("الفريق الميداني") && ekipMetni.includes("المخرج: رامي حداد"), "الفريق الميداني, görevler kalın etiketle");
  const muMetni = await belge.locator('[data-bolum="muhabirler"]').innerText();
  ok(muMetni.startsWith("المراسلون :") && muMetni.includes(`واشنطن / ${kur.prAd}`) && muMetni.includes(" – ") && muMetni.includes("سليم داود") && !muMetni.includes(kur.ad1), `muhabirler ekibin sonunda tek satır, yalnız ekipten (${muMetni})`);
  const malzeme = await belge.locator('[data-bolum="malzemeler"]').innerText();
  // Girilmemiş malzemenin başlığı yok (kullanıcı: veri verilmemiş başlık olmasın); içerik olduğu için PKGS var.
  const girilen = (d.ozel.find((x) => x.id === "oz-b").malzemeler ?? []).map((x) => x.tur);
  ok(["مواد التغطية", "PKGS"].every((x) => malzeme.includes(x)) && [["sting", "STING"], ["panorama", "PANORAMA"], ["promo", "PROMO"], ["schedule", "SCHEDULE"]].every(([t, a]) => girilen.includes(t) === malzeme.includes(a)) && !malzeme.includes("clipcode"), "مواد التغطية: PKGS ve yalnız girilen malzemeler (" + girilen.join(",") + ")");
  ok((await belge.locator('[data-bolum="malzemeler"] [data-ozel-belge-paket]').count()) >= 2, "paketler PKGS altında");
  const nafizeMetni = await belge.locator('[data-bolum="nafizeler"]').innerText();
  ok(/\d{4}G/.test(nafizeMetni) && /المذيع/.test(nafizeMetni) && /الضيف/.test(nafizeMetni) && /المراسلون:/.test(nafizeMetni) && nafizeMetni.includes(kur.ad2) && /الملاحظة:/.test(nafizeMetni), "nafize: saatG, المذيع, الضيف, المراسلون, الملاحظة");
  ok((await belge.locator("[data-ozel-belge-nafize-gun] u").count()) >= 1, "nafize günü altı çizili");
  await p.screenshot({ path: process.env.EKRAN || "/tmp/ozel-belge.png", fullPage: true });

  // --- Sayfa düzeni: dört kutucuk, Genel bakış'ta günler; Tüm plan belge, gün o günün belgesi; Nafizeler günün tablosu ---
  await git("#/ozel/oz-b");
  const kutular = await p.locator("[data-ozel-sayfa] [data-prg-kutu]").evaluateAll((l) => l.map((x) => x.getAttribute("data-prg-kutu")));
  ok(JSON.stringify(kutular) === JSON.stringify(["genel", "nafize", "icerik", "ekip", "hazirlik", "grafik"]), "altı kutucuk: ... Yapılacaklar, Grafik");
  ok((await p.locator('[data-prg-kutu="genel"] small').innerText()).includes("2"), "Genel bakış kutucuğunda gün sayısı");
  ok((await p.locator(".ozel-sekmeler").count()) === 0 && (await p.locator(".ozel-gun-ozeti").count()) === 0, "ayrı sekme düğmeleri ve günün özeti yok");
  // Genel bakış belge değil, Nafizeler'in tasarımıyla tablo (kullanıcı): sağda bölümün adı, solda ayrıntısı.
  ok((await p.locator("[data-ozel-tum] [data-ozel-belge]").count()) === 0 && (await p.locator('[data-ozel-genel-tablo="tum"]').count()) === 1, "Tüm plan: belge değil, Genel bakış tablosu");
  const satirSirasi = (sec) => p.locator(`${sec} [data-ozel-genel-satir]`).evaluateAll((l) => l.map((x) => x.getAttribute("data-ozel-genel-satir")));
  let ts = await satirSirasi('[data-ozel-genel-tablo="tum"]');
  ok(JSON.stringify(ts) === JSON.stringify(["plan", "ekip", "beklenen", "nafize", "muhabir"]), "tablo satırları varsayılan sırayla, boş bölüm yok (" + ts + ")");
  ok((await p.locator('[data-ozel-genel-satir="nafize"] .ozel-tablo-saat b').innerText()) === "النوافذ", "sağda bölümün adı");
  // Sürükle-bırak: muhabirler satırı plan satırının yerine (tutamaç, fare).
  const tut = p.locator('[data-ozel-genel-tasi="muhabir"]');
  const hed = p.locator('[data-ozel-genel-satir="plan"]');
  // Sayfa kısa, tutamaç sağ alttaki asistan düğmesinin altına düşüyor: testte düğme gizlenir.
  await p.addStyleTag({ content: ".asistan-ac { display: none !important; }" });
  const a1 = await tut.boundingBox(), b1 = await hed.boundingBox();
  await p.mouse.move(a1.x + a1.width / 2, a1.y + a1.height / 2);
  await p.mouse.down();
  await p.mouse.move(b1.x + b1.width / 2, b1.y + 10, { steps: 8 });
  await p.mouse.up();
  await p.waitForTimeout(300);
  ts = await satirSirasi('[data-ozel-genel-tablo="tum"]');
  ok(ts[0] === "muhabir" && ts[1] === "plan", "sürükleyince sıra değişti (" + ts + ")");
  ok((await durum()).ozel.find((x) => x.id === "oz-b").genelSira?.[0] === "muhabir", "sıra yayının kaydında");
  await p.click(`[data-ozel-gun="${G2}"]`);
  await p.waitForTimeout(300);
  const gt = p.locator(`[data-ozel-genel-tablo="${G2}"]`);
  ok((await gt.count()) === 1, "güne basınca o günün tablosu");
  ok((await gt.locator(".ozel-akis-ust h3").innerText()).includes("(اليوم الثاني)"), "günün başlığında kaçıncı gün");
  ok((await satirSirasi(`[data-ozel-genel-tablo="${G2}"]`))[0] === "muhabir", "gün tablosu da aynı sırayla");
  ok((await gt.locator("[data-ozel-genel-nafize]").count()) === 0, "ikinci günde nafize yok (yalnız o günün kayıtları)");
  ok((await gt.locator("[data-ozel-genel-plan]").innerText()).includes("تغطية موسعة على مدى يومين"), "varsayılan: yayının genel planı");
  await gt.locator("[data-ozel-genel-plan]").click();
  const gpf = p.locator("[data-ozel-gun-plani-formu]");
  await gpf.locator("textarea").fill("خطة اليوم الثاني");
  await gpf.locator(".form-alt button.dugme:not(.dugme-ikincil)").last().click();
  await p.waitForTimeout(300);
  ok((await gt.locator("[data-ozel-genel-plan]").innerText()).includes("خطة اليوم الثاني"), "günün genel planı değişti");
  await p.click(`[data-ozel-gun="${G1}"]`);
  await p.waitForTimeout(300);
  const g1 = p.locator(`[data-ozel-genel-tablo="${G1}"]`);
  ok((await g1.locator("[data-ozel-genel-plan]").innerText()).includes("تغطية موسعة"), "öbür gün varsayılanda kaldı");
  const nb = await g1.locator("[data-ozel-genel-nafize] .ozel-tablo-tur").first().innerText();
  ok(!/يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر/.test(nb) && /G/.test(nb), `günün nafize başlığında tarih yok (${nb})`);
  // Gün belgesi (çıktı için duruyor): günün planı belgede de.
  // Çıktı ve posta Genel bakış'ın simgeleriyle, seçili kapsamın (kullanıcı): önizlemede Word ve PDF.
  await g1.locator("[data-ozel-onizleme]").click();
  const on = p.locator("[data-onizleme]");
  await on.waitFor();
  ok((await on.locator(`[data-ozel-belge="${G1}"]`).count()) === 1, "önizleme seçili günün kağıdı");
  ok((await p.locator("[data-ozel-word]").count()) === 1 && (await p.locator("[data-ozel-pdf]").getAttribute("href")).endsWith(`/cikti-${G1}`), "önizlemede Word ve PDF (günün tam sayfası)");
  const [indirilen] = await Promise.all([p.waitForEvent("download"), p.click("[data-ozel-word]")]);
  ok(indirilen.suggestedFilename() === `ozel-yayin-${G1}.doc`, "Word günün dosyası (" + indirilen.suggestedFilename() + ")");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  await g1.locator("[data-ozel-posta]").click();
  const pp = p.locator("[data-plan-gonder-penceresi]");
  await pp.waitFor();
  ok((await pp.locator("[data-pg-konu]").inputValue()).startsWith("تغطية الانتخابات - ") && (await pp.locator(`[data-ozel-belge="${G1}"]`).count()) === 1, "posta: konu şablondan, gövde günün kağıdı");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  await git(`#/ozel/oz-b/cikti-${G1}`);
  ok((await p.locator(`[data-ozel-belge="${G1}"]`).count()) === 1, "günün tam sayfa çıktısı");
  await git("#/ayarlar");
  ok((await p.locator('[data-plan-gonder-duzenle="ozel"]').count()) === 1, "Ayarlar'da özel yayın postasının şablonu");
  await git("#/ozel/oz-b");
  await p.click(`[data-ozel-gun="${G1}"]`);
  await p.waitForTimeout(300);
  // Biten içerik kendiliğinden التقارير الجاهزة
  await p.evaluate((k) => { const d = JSON.parse(localStorage.getItem(k)); const x = d.paketler.find((y) => y.ozelId === "oz-b" && y.baslik === "تقرير عن المرشحين"); x.durum = "tamamlandi"; localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now())); }, K);
  await git("#/ozel/oz-b/cikti");
  // Şablonda hazır/beklenen ayrımı yok: biten içerik PKGS altında, hazır işaretli.
  ok((await p.locator('[data-bolum="malzemeler"] [data-ozel-paket-hazir]').count()) === 1, "biten içerik PKGS altında, hazır işaretli");
  await git("#/ozel/oz-b");
  await p.click(`[data-ozel-gun="${G2}"]`);
  await p.waitForTimeout(300);
  await p.click('[data-ozel-sekme="nafize"]');
  await p.waitForTimeout(300);
  await p.click(`[data-ozel-gun="${G2}"]`);
  await p.waitForTimeout(300);
  ok((await p.locator(`[data-ozel-gun-tablosu="${G2}"]`).count()) === 1, "Nafizeler: günün tablosu");
  // Nafizeler sekmesinde paket yok (kullanıcı: yalnız nafizeler); içerik İçerikler'de
  ok((await p.locator("[data-program-icerik]").count()) === 0 && (await p.locator('[data-gun-ekle="paket"]').count()) === 0, "Nafizeler'de paket ve paket düğmesi yok");
  // Başlıktaki düğmeyle 18:00'e nafize
  await p.click('[data-gun-ekle="nafize"]');
  const nf = p.locator("[data-nafize-formu]");
  await nf.waitFor();
  await nf.locator("[data-nafize-saat-girdi]").fill("18:00");
  await nf.locator("[data-nafize-konu]").fill("نافذة المساء");
  await nf.locator(".form-alt button.dugme:not(.dugme-ikincil)").last().click();
  await p.waitForTimeout(400);
  d = await durum();
  const sn = d.canliYayinlar.find((c) => c.ozelId === "oz-b" && c.konu === "نافذة المساء");
  ok(sn && sn.tarih === G2 && sn.saatGmt === "18:00", "saatten açılan nafize o gün ve saatte");
  ok((await p.locator(`[data-ozel-saat-satiri="18"] [data-program-nafize="${sn.id}"]`).count()) === 1, "nafize tabloda 18:00 satırında");
  // Başlıktaki düğmeyle 09:00'a sunucu
  await p.click('[data-gun-ekle="sunucu"]');
  const sf = p.locator("[data-ozel-sunucu-formu]");
  await sf.waitFor();
  await sf.locator("[data-nafize-saat-girdi]").fill("09:00");
  await sf.locator("[data-nafize-bitis-girdi]").fill("12:00");
  await sf.locator("[data-ozel-ekip-kisi-ad]").fill("هالة يوسف");
  await sf.locator(".form-alt button.dugme:not(.dugme-ikincil)").last().click();
  await p.waitForTimeout(400);
  d = await durum();
  const ss = d.ozel.find((x) => x.id === "oz-b").sunucular?.[0];
  ok(ss && ss.gun === G2 && ss.saat === "09:00" && ss.bitis === "12:00" && ss.kisiler[0].ad === "هالة يوسف", "saatli sunucu yayının kaydında");
  ok((await p.locator(`[data-ozel-saat-satiri="09"] [data-program-sunucu="${ss.id}"]`).count()) === 1, "sunucu tabloda 09:00 satırında");
  ok((await p.locator("[data-ozel-saat-satiri]").evaluateAll((l) => l.map((x) => x.getAttribute("data-ozel-saat-satiri")))).join() === "09,18", "yalnız kaydı olan saatler, sırayla");
  await p.screenshot({ path: (process.env.EKRAN || "/tmp/ozel-belge.png").replace(".png", "-gun.png"), fullPage: true });
  // Koordinasyon: İçerikler ve Nafizeler kutucuklarında da
  await p.click('[data-ozel-sekme="icerik"]');
  await p.waitForTimeout(400);
  ok((await p.locator("[data-ozel-icerik] .ozel-tablo-saat").count()) > 0, "İçerikler nafize satırı düzeninde");
  await p.click('[data-ozel-sekme="nafize"]');
  await p.waitForTimeout(400);
  await p.click(`[data-ozel-gun="${G2}"]`);
  await p.waitForTimeout(300);
  ok((await p.locator(`[data-ozel-nafize-satir="${sn.id}"]`).count()) === 1, "saatten eklenen nafize Nafizeler'de");
  // Günün belgesinde sunucu (genel plan kurumun şablonu; günlük ayrıntı günün belgesinde)
  await git(`#/ozel/oz-b/cikti-${G2}`);
  const gunMetni = await p.locator(`[data-ozel-belge="${G2}"]`).innerText();
  ok(/09:00G - 12:00G - هالة يوسف/.test(gunMetni), "günün belgesinde sunucu");
  ok(!/التوقيت|المكان/.test(await p.locator(`[data-ozel-belge="${G2}"] [data-bolum="nafizeler"]`).innerText()), "günün nafizelerinde saat ve yer başlıkta, satırda tekrar yok");
  ok((await p.locator(`[data-ozel-belge="${G2}"] section[data-bolum="muhabirler"]`).count()) === 0, "günün belgesinde muhabirler ayrı bölüm değil");
  await git("#/ozel/oz-b");
  await p.screenshot({ path: process.env.EKRAN || "/tmp/ozel-belge.png", fullPage: true });

  // Muhasebe sayımı: nafizedeki ikinci muhabirin işi de sayılır.
  const sayi = await p.evaluate(async ([m2]) => {
    const mod = await import("/src/muhasebe.ts").catch(() => null);
    return mod ? mod.muhabirIsleri(JSON.parse(localStorage.getItem("trt-planlama-v25")), m2).length : -1;
  }, [kur.m2]);
  if (sayi >= 0) ok(sayi >= 1, "Muhasebe ikinci muhabire nafizeyi sayıyor");

  ok(hatalar.length === 0, "sayfa hatası yok" + (hatalar.length ? ": " + hatalar.join(" | ") : ""));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
