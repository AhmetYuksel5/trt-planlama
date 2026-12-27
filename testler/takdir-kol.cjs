// Stok görevlendirmesi (kullanıcı: kurumun stoktan birimlere postaları; şablonu onlardan): konu
// "تكليف تقرير للأخبار/لبرنامج X من ÜLKE | STRAP", hitap ilk adla, teslim, altında Stok tablosunun satırı
// renginde; CC genel + kol + program. Kola ayrı metin de verilebilir (sekmeler).
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1300, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1300); };
  const durum = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/");
  const [programId, program2, program3] = (await durum()).programlar.filter((x) => !x.pasif).map((x) => x.id);

  // 1. Ayarlar › Stok görevlendirmesi: genel CC, program kolunun ve programın ek CC'si; feature'a ayrı konu
  await git("#/ayarlar");
  await p.evaluate(() => document.querySelectorAll("main details:not([open])").forEach((x) => (x.open = true)));
  await p.locator("[data-stok-gorev-duzenle]").click(); await p.waitForTimeout(300);
  const f = p.locator('[data-takdir-sablonu="stok"]');
  ok((await f.locator("[data-takdir-konu]").inputValue()) === "تكليف تقرير {jiha} من {ulke} | {strap}", "varsayılan konu kurumun");
  ok((await f.locator("[data-takdir-kol-sekme]").count()) === 6, "Genel ve beş kol sekmesi");
  await f.locator("[data-takdir-cc]").fill("plan@ornek.test");
  await f.locator('[data-takdir-kol-sekme="program"]').click();
  await f.locator('[data-takdir-kol-cc="program"]').fill("program@ornek.test, PLAN@ornek.test");
  // Programın kendi sekmesi (kullanıcı: iki programın şablonları ayrı): ek CC ve kendi konusu.
  ok((await f.locator("[data-takdir-program-sekme]").count()) >= 3, "Program sekmesinde Tüm programlar ve her program");
  await f.locator(`[data-takdir-program-sekme="${programId}"]`).click();
  await f.locator(`[data-takdir-kol-cc="${programId}"]`).fill("birprogram@ornek.test");
  await f.locator(`[data-takdir-kol-kopyala="${programId}"]`).click();
  await f.locator(`[data-takdir-kol-konu="${programId}"]`).fill("PROGRAM1 | {strap}");
  await f.locator('[data-takdir-kol-sekme="feature"]').click();
  await f.locator('[data-takdir-kol-kopyala="feature"]').click();
  await f.locator('[data-takdir-kol-konu="feature"]').fill("FEATURE | {strap}");
  await f.locator("[data-takdir-kaydet]").click(); await p.waitForTimeout(400);
  const s = (await durum()).geriBildirimSablonlari.find((x) => x.id === "stok-gorev");
  ok(s?.kollar?.program?.cc === "program@ornek.test, PLAN@ornek.test" && s.programlar?.[programId]?.cc === "birprogram@ornek.test" && s.programlar?.[programId]?.konu === "PROGRAM1 | {strap}" && s.kollar?.feature?.konu === "FEATURE | {strap}", "kol, program ve programın konusu kaydedildi");
  await f.locator('[data-takdir-kol-sekme="program"]').click();
  ok((await f.locator('[data-takdir-kol-sekme="feature"] em').count()) === 1 && (await f.locator('[data-takdir-kol-sekme="program"] em').count()) === 1 && (await f.locator(`[data-takdir-program-sekme="${programId}"] em`).count()) === 1 && (await f.locator(`[data-takdir-program-sekme="${program2}"] em`).count()) === 0, "kendi metni olan kol ve program sekmede işaretli");

  // 2. Kesinleşmiş stok haftasında program ve feature kalemi
  await git("#/stok/teklifler");
  if (await p.locator("[data-stok-hafta-ac]").count()) { await p.locator("[data-stok-hafta-ac]").first().click(); await p.waitForTimeout(500); }
  const hafta = await p.locator("[data-stok-hafta]").getAttribute("data-stok-hafta");
  await p.evaluate(({ k, hafta, programId, program2, program3 }) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.baslangic === hafta);
    const m = d.kisiler.find((x) => x.birim === "muhabir" && x.eposta && !x.pasif);
    h.stokDurum = "kesinlesti";
    // İki adresli muhabir (kullanıcı: ikisine de gönderilsin).
    m.kisiselEposta = "kisisel.muhabir@ornek.test";
    d.oneriler.push({ id: "o-tk-program", muhabirId: m.id, ulke: "turkiye", haberBasligi: "حلقة", gelisme: "تطور", paketBasligi: "حلقة برنامج", islemeFikri: "زاوية المعالجة", gorselIsleme: "صور", tur: "program", programId, bicim: "pkg", sahaGerekli: false, zaman: new Date().toISOString(), kanal: "sistem", durum: "planaEklendi", hafta });
    const kalem = (id, tur, ek) => ({ id, tur, karar: "kabul", yer: "", metin: "متن " + id, bicimler: ["pkg"], muhabirler: [m.id], paketBasligi: "تقرير " + id, teslimGunu: hafta, ...ek });
    h.kalemler.push(kalem("tk-program", "program", { oneriId: "o-tk-program", paketBasligi: "حلقة برنامج" }), kalem("tk-feature", "feature"));
    // İkinci program sabah programı (adında "صباح": tablodaki mavi satır, postada camgöbeği vurgu); demoda yok, ad verilir.
    d.programlar.find((x) => x.id === program2).ad = "صباح جديد";
    // Spor kalemi: postada للرياضة yeşil vurgu.
    h.kalemler.push(kalem("tk-spor", "spor", { paketBasligi: "سباق الدراجات" }));
    // Üçüncü program: CC'si yalnız PKG geri bildirimi şablonunda, öneride program yalnız tek aday (kullanıcı:
    // programın CC'si kayıtlı olduğu halde postaya eklenmemişti).
    d.geriBildirimSablonlari.push({ id: "takdir-bildirimi", ad: "PKG geri bildirimi", konu: "{strap}", govde: "{strap}", cc: "", bcc: "", programlar: { [program3]: { cc: "ucuncu@ornek.test", bcc: "" } } });
    d.oneriler.push({ id: "o-tk-program3", muhabirId: m.id, ulke: "turkiye", haberBasligi: "حلقة", gelisme: "تطور", paketBasligi: "حلقة ثالثة", tur: "program", programAdaylari: [program3], bicim: "pkg", sahaGerekli: false, zaman: new Date().toISOString(), kanal: "sistem", durum: "planaEklendi", hafta });
    h.kalemler.push(kalem("tk-program3", "program", { oneriId: "o-tk-program3", paketBasligi: "حلقة ثالثة" }));
    // İkinci programın kalemi: kendi metni yok, kurumun genel konusu.
    d.oneriler.push({ id: "o-tk-program2", muhabirId: m.id, ulke: "turkiye", haberBasligi: "حلقة", gelisme: "تطور", paketBasligi: "حلقة ثانية", tur: "program", programId: program2, bicim: "pkg", sahaGerekli: false, zaman: new Date().toISOString(), kanal: "sistem", durum: "planaEklendi", hafta });
    h.kalemler.push(kalem("tk-program2", "program", { oneriId: "o-tk-program2", paketBasligi: "حلقة ثانية" }));
    localStorage.setItem(k, JSON.stringify(d));
  }, { k: K, hafta, programId, program2, program3 });
  const d0 = await durum();
  const m = d0.kisiler.find((x) => x.birim === "muhabir" && x.eposta && !x.pasif);
  const programAd = d0.programlar.find((x) => x.id === programId).ad;
  await git("#/stok/teklifler");
  await p.locator("[data-stok-gorevlendirme]").click(); await p.waitForTimeout(400);
  const onizle = async (id) => {
    await p.locator(`[data-takdir-paket="tk-${id}"] > button`).last().click(); await p.waitForTimeout(300);
    const li = p.locator(`[data-takdir-paket="tk-${id}"]`);
    return {
      konu: await li.locator("[data-takdir-posta-konu]").inputValue(),
      metin: await li.locator("[data-takdir-posta-metin]").evaluate((x) => [...x.children].map((c) => (c.tagName === "P" ? c.innerText.replace(/\n$/, "") : "{tablo}")).join("\n")),
      kopya: await li.locator("[data-takdir-kopyalar]").innerText().catch(() => ""),
      tablo: await li.locator("[data-takdir-tablo] td").count(),
      renk: await li.locator("[data-takdir-tablo] td").first().evaluate((x) => getComputedStyle(x).backgroundColor).catch(() => ""),
      tabloMetni: await li.locator("[data-takdir-tablo]").innerText().catch(() => ""),
      // Gidecek HTML'de biçimli parçalar: metin → arka plan / yazı rengi.
      vurgu: await li.locator("[data-takdir-posta-metin] span[style]").evaluateAll((l) => l.map((x) => [x.textContent, x.style.color, x.style.backgroundColor])).catch(() => []),
    };
  };
  const pr = await onizle("program");
  // Önizlemenin başı (kullanıcı: metnin görüldüğü yerde üstte CC de görünsün): Kime ve CC, konunun üstünde.
  const bas = await p.locator('[data-takdir-paket="tk-program"]').evaluate((li) => {
    const y = (q) => li.querySelector(q)?.getBoundingClientRect().top ?? -1;
    return { kime: y("[data-takdir-onizleme-kime]"), cc: y("[data-takdir-onizleme-cc]"), konu: y("[data-takdir-posta-konu]") };
  });
  ok(bas.kime >= 0 && bas.cc > bas.kime && bas.konu > bas.cc, "önizlemede Kime ve CC satırı konunun üstünde");
  const kime = await p.locator('[data-takdir-paket="tk-program"] [data-takdir-kime]').innerText();
  ok(kime.includes("kisisel.muhabir@ornek.test") && kime.includes(m.eposta.toLowerCase()), "iki adresli muhabire ikisine de: " + kime);
  ok(pr.konu === "PROGRAM1 | حلقة برنامج", "programın kendi konusu: " + pr.konu);
  const stil = (o, metin) => (o.vurgu.find(([t]) => t === metin) || []).slice(1).join("|");
  ok(stil(pr, "ملاحظة:") === "rgb(192, 0, 0)|" && stil(pr, "حصراً") === "|rgb(255, 255, 0)", "ملاحظة kırmızı, حصراً sarı: " + JSON.stringify(pr.vurgu));
  ok(stil(pr, `لبرنامج ${programAd}`) === "|rgb(255, 255, 0)", "programın yayın yeri sarı vurgulu: " + stil(pr, `لبرنامج ${programAd}`));
  const pr2 = await onizle("program2");
  const program2Ad = d0.programlar.find((x) => x.id === program2).ad;
  ok(pr2.konu === `تكليف تقرير لبرنامج ${program2Ad} من تركيا | حلقة ثانية`, "öbür program kurumun genel konusuyla: " + pr2.konu);
  ok(stil(pr2, "لبرنامج صباح جديد") === "|rgb(0, 255, 255)", "sabah programının yayın yeri camgöbeği vurgulu: " + JSON.stringify(pr2.vurgu));
  const pr3 = await onizle("program3");
  ok(pr3.kopya.includes("ucuncu@ornek.test"), "öbür şablonda kayıtlı program CC'si, tek aday programda da: " + pr3.kopya);
  const sp = await onizle("spor");
  ok(stil(sp, "للرياضة") === "|rgb(0, 255, 0)", "sporda للرياضة yeşil vurgulu: " + JSON.stringify(sp.vurgu));
  ok(!pr2.kopya.includes("birprogram@ornek.test") && pr2.kopya.includes("program@ornek.test"), "öbür programda yalnız genel ve program kolunun CC'si: " + pr2.kopya);
  ok(pr.metin.startsWith(`${m.kadin ? "الزميلة العزيزة" : "الزميل العزيز"} ${m.ad.ar.split(/\s+/)[0]}\nتحية طيبة`), "hitap ilk adla: " + pr.metin.split("\n")[0]);
  ok(pr.metin.includes("موعد التسليم ") && pr.metin.includes("{tablo}") && pr.metin.trim().endsWith("تحياتي"), "teslim, tablonun yeri ve kapanış");
  ok(pr.tabloMetni.includes("لاتوجد") && pr.tabloMetni.includes("زاوية المعالجة"), "tabloda masrafsız satır لاتوجد, satırın metinleri");
  ok(pr.tablo === 8 && pr.renk === "rgb(236, 226, 247)", "önizlemede tablonun satırı (8 hücre), program moru: " + pr.tablo + " " + pr.renk);
  ok(pr.kopya.includes("plan@ornek.test") && pr.kopya.includes("program@ornek.test") && pr.kopya.includes("birprogram@ornek.test") && (pr.kopya.match(/plan@ornek\.test/gi) || []).length === 1, "CC genel + kol + program, aynı adres bir kez: " + pr.kopya);
  const fe = await onizle("feature");
  ok(fe.konu === "FEATURE | تقرير tk-feature", "feature kolunun kendi konusu: " + fe.konu);
  ok(stil(fe, "للأخبار") === "rgb(192, 0, 0)|", "feature'da للأخبار kırmızı: " + JSON.stringify(fe.vurgu));
  ok(fe.kopya.includes("plan@ornek.test") && !fe.kopya.includes("program@ornek.test"), "feature'da yalnız genel CC: " + fe.kopya);
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
