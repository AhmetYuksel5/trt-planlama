// Haftalığın gün gündeminde Ekonomi ve Spor başlıkları (kullanıcı): birim görüşünden sonra görevlendirilen paket teslim
// gününün altında; plan ekranı, belge, çıktı. Gündemdeki önerinin görevi kalemine bağlanır, kesinleşince ikinci paket
// açılmaz. "Haber merkezi (stok)" seçimi geçerli kalır. 390 pikselde taşma yok (tr, ar).
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (x) => x.accept());
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(900); };
  const oku = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/oneriler");
  const kur = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.durum === "hazirlik");
    const o = d.oneriler.find((x) => x.muhabirId && ["yeni", "degerlendiriliyor"].includes(x.durum) && !x.takipTuru);
    const z = new Date().toISOString();
    const oneri = (id, tur, ad) => ({ ...o, id, tur, durum: "degerlendiriliyor", bicim: "pkg", haberBasligi: ad, paketBasligi: ad, gelisme: "تطور مقترح " + ad, hedefTarih: h.baslangic, bitisTarih: undefined, haftaGunu: undefined, planId: undefined, paketId: undefined, baslikId: undefined, planTarihi: undefined, arsiv: undefined, saha: undefined, talimatVeren: undefined, zaman: z });
    d.oneriler.push(oneri("hm-spor", "spor", "تقرير رياضي"), oneri("hm-eko", "ekonomi", "تقرير اقتصادي"), oneri("hm-prg", "program", "تقرير برامجي"), oneri("hm-kalem", "spor", "تقرير في الأجندة"), oneri("hm-stok", "spor", "تقرير للمخزون"));
    const soru = (id, birim) => ({ id: "ms-" + id, oneriId: id, birim, soran: "pl1", zaman: z, cevap: { kabul: true, kisiId: "sp1", zaman: z } });
    d.masaSorulari = [...(d.masaSorulari ?? []), soru("hm-spor", "spor"), soru("hm-eko", "ekonomi"), soru("hm-prg", "program"), soru("hm-kalem", "spor"), soru("hm-stok", "spor")];
    h.kalemler = [{ id: "hmk", tarih: h.baslangic, oneriId: "hm-kalem", metin: "", paketBasligi: "تقرير في الأجندة", yer: "أنقرة", tur: "spor", bicimler: ["pkg"], muhabirler: [o.muhabirId], karar: "bekliyor" }];
    // Günün Next Day planı hazır: kesinleşince gelişme oraya geçer.
    const ornek = d.planlar[0];
    d.planlar = d.planlar.filter((x) => x.tarih !== h.baslangic);
    d.planlar.push({ ...ornek, id: "np-hm", tarih: h.baslangic, durum: "taslak", basliklar: [], nafizeler: [] });
    h.dosyaBilgileri = []; h.canlilar = []; h.nafizeler = [];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { hid: h.id, gun: h.baslangic };
  }, K);
  const gorevlendir = async (id, masa) => {
    await git("#/oneriler/" + id);
    await p.locator("[data-oneri-alt] button[aria-haspopup='menu']").first().click();
    await p.waitForTimeout(200);
    await p.click("[data-oneri-dogrudan-gorev]");
    await p.waitForTimeout(300);
    if (masa !== undefined) await p.selectOption("[data-oneri-gorev-masa]", masa);
    await p.click("[data-oneri-gorev-formu] [data-oneri-gorevlendir]");
    await p.waitForTimeout(500);
  };
  for (const id of ["hm-spor", "hm-eko", "hm-prg", "hm-kalem"]) await gorevlendir(id);
  await gorevlendir("hm-stok", "");
  let d = await oku();
  const pk = (id) => d.paketler.filter((x) => x.oneriId === id);
  ok(pk("hm-spor")[0]?.masaTakibi === "spor" && pk("hm-spor")[0].sonTarih === kur.gun, "görev paketi masanın takibinde");
  ok(pk("hm-kalem")[0]?.haftalikKalemId === "hmk" && d.haftalik.find((h) => h.id === kur.hid).kalemler[0].karar === "kabul", "gündemdeki önerinin görevi kalemine bağlandı, kalem kabul");

  await git("#/haftalik/" + kur.hid);
  const kart = (m) => p.locator(`main [data-hafta-masa="${m}"][data-hafta-masa-gun="${kur.gun}"]`);
  ok((await kart("spor").count()) === 1 && (await kart("ekonomi").count()) === 1, "plan ekranında o günün Ekonomi ve Spor kartı");
  await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  const sporYazi = await kart("spor").innerText();
  ok(sporYazi.includes("تقرير رياضي") && sporYazi.includes("تقرير في الأجندة") && !sporYazi.includes("تقرير اقتصادي"), "Spor'da görevli paket ve masanın kalemi");
  ok((await kart("ekonomi").innerText()).includes("تقرير اقتصادي"), "Ekonomi'de kendi paketi");
  // Paketin gelişmesi önerisinden kendiliğinden (kullanıcı).
  for (const [m, ad] of [["spor", "تقرير رياضي"], ["ekonomi", "تقرير اقتصادي"], ["program", "تقرير برامجي"]])
    ok((await kart(m).locator("[data-dosya-gelismeler] [data-masa-gelisme]", { hasText: "تطور مقترح " + ad }).count()) === 1, `${m}: önerinin gelişmesi Gelişmeler'de`);
  // Kendiliğinden gelen gelişme düzenlenir (kullanıcı); öneri değişmez, çıkarılan geri gelir.
  const pg = kart("program").locator("[data-masa-gelisme]");
  await pg.getByRole("button", { name: "Düzenle" }).click();
  await kart("program").locator("[data-gelisme-metni]").fill("تطور محرر للبرامج");
  await kart("program").locator("[data-gelisme-yuzu-formu] .form-alt button").last().click();
  await p.waitForTimeout(400);
  let sd = await oku();
  ok(sd.paketler.find((x) => x.oneriId === "hm-prg").haftaGelismesi?.metin === "تطور محرر للبرامج" && sd.oneriler.find((x) => x.id === "hm-prg").gelisme === "تطور مقترح تقرير برامجي" && (await pg.innerText()).includes("تطور محرر"), "otomatik gelişme düzenlendi, öneri aynı");
  await pg.getByRole("button", { name: "Çıkar" }).click();
  await p.waitForTimeout(300);
  ok((await pg.count()) === 0, "gelişme satırdan çıkarıldı");
  await kart("program").locator("[data-gorev-gelisme-geri] button").click();
  await p.waitForTimeout(300);
  ok((await pg.innerText()).includes("تطور مقترح تقرير برامجي"), "önerisindeki metinle geri geldi");
  // Programlar masasının paketi de (kullanıcı: üç masaya görev verildi, haftalıkta yalnız biri göründü).
  ok((await kart("program").count()) === 1 && (await kart("program").innerText()).includes("تقرير برامجي") && (await kart("program").locator("[data-dosya-gelismeler]").count()) === 1, "Programlar kartında kendi paketi");
  ok((await kart("spor").locator("[data-hafta-masa-paketi]", { hasText: "تقرير في الأجندة" }).count()) === 0, "kalemi olan paket iki kez yazılmaz");
  if (process.env.EKRAN) { await kart("ekonomi").scrollIntoViewIfNeeded(); await p.screenshot({ path: `${process.env.EKRAN}/hm-plan.png` }); }

  // Öbür dosyalar gibi (kullanıcı): Gelişmeler, muhabir ve paket kutuları; paketin muhabiri kutuda kendiliğinden.
  ok((await kart("spor").locator("[data-dosya-gelismeler]").count()) === 1 && (await kart("spor").locator("[data-dosya-bilgisi]").count()) === 1 && (await kart("spor").locator("[data-dosya-paketler]").count()) === 1, "Spor kartında gelişme, muhabir ve paket kutuları");
  const paketMuhabiri = pk("hm-spor")[0].muhabirId;
  ok((await kart("spor").locator(`[data-dosya-muhabir="${paketMuhabiri}"]`).count()) === 1, "görevli paketin muhabiri kutuda");
  await kart("spor").locator("[data-dosya-gelisme-ekle] button").click();
  await kart("spor").locator("[data-dosya-gelismeler] textarea").first().fill("مباراة القمة مساء اليوم");
  await kart("spor").locator("[data-dosya-gelismeler] .form-alt button").last().click();
  await p.waitForTimeout(500);
  const baskaMuhabir = d.kisiler.find((x) => x.birim === "muhabir" && !x.pasif && x.id !== paketMuhabiri && x.id !== d.haftalik.find((h) => h.id === kur.hid).kalemler[0].muhabirler[0]).id;
  await kart("spor").locator("[data-dosya-muhabir-ac] button").first().click();
  await p.waitForTimeout(200);
  await kart("spor").locator("[data-dosya-bilgisi] select").first().selectOption(baskaMuhabir);
  await p.waitForTimeout(500);
  const hk = (await oku()).haftalik.find((h) => h.id === kur.hid);
  ok(hk.kalemler.some((k) => k.metin === "مباراة القمة مساء اليوم" && k.baslikId === "masa-spor" && k.tur === "haber"), "gelişme Spor dosyasına yazıldı");
  ok(hk.dosyaBilgileri.some((x) => x.baslikId === "masa-spor" && x.muhabirler.some((m) => m.kisiId === baskaMuhabir)), "muhabir Spor dosyasına yazıldı");
  if (process.env.EKRAN) { await kart("spor").scrollIntoViewIfNeeded(); await p.screenshot({ path: `${process.env.EKRAN}/hm-spor.png` }); }

  // Muhabirin şehri her hâlükârda elle (kullanıcı): paketten gelende de; görevli paketin satırı ve gelişmesi onunla değişir.
  const sehirYaz = async (m, kisi, yer) => { const g = kart(m).locator(`[data-dosya-muhabir="${kisi}"] [data-dosya-muhabir-yer]`); await g.fill(yer); await g.blur(); await p.waitForTimeout(400); };
  await sehirYaz("program", pk("hm-prg")[0].muhabirId, "إزمير");
  const prg = (await oku()).paketler.find((x) => x.oneriId === "hm-prg");
  const prgYazi = await kart("program").innerText();
  ok(prg.yer === "إزمير" && prgYazi.split("إزمير /").length >= 4, "paketten gelen muhabirin şehri değişti, paket ve gelişme satırı da");
  await kart("program").locator("[data-paket-yeri]").click();
  await p.fill("[data-paket-yeri-girdi]", "");
  await p.click("[data-paket-yeri-kaydet]");
  await p.waitForTimeout(300);
  ok(!(await oku()).paketler.find((x) => x.oneriId === "hm-prg").yer, "boş bırakınca kendi şehrine döndü");
  await sehirYaz("spor", baskaMuhabir, "طرابلس");

  for (const y of ["belge", "cikti"]) {
    await git(`#/haftalik/${kur.hid}/${y}`);
    if (y === "belge") {
      // Belgede satırın üstünde.
      const hucre = p.locator('.cikti:visible [data-hafta-masa="ekonomi"] [data-dosya-muhabir] .yerinde').first();
      await hucre.click();
      await p.keyboard.press("Control+A");
      await p.keyboard.type("أضنة");
      await p.keyboard.press("Enter");
      await p.waitForTimeout(400);
      ok((await oku()).paketler.find((x) => x.oneriId === "hm-eko").yer === "أضنة", "belgede muhabirin şehri satırın üstünde değişti");
      await p.locator('.cikti:visible [data-hafta-masa="ekonomi"] [data-masa-gelisme]', { hasText: "تقرير اقتصادي" }).first().locator(".yerinde").last().click();
      await p.keyboard.press("Control+A");
      await p.keyboard.type("تطور من المستند");
      await p.locator(".cikti:visible h3").first().click();
      await p.waitForTimeout(400);
      ok((await oku()).paketler.find((x) => x.oneriId === "hm-eko").haftaGelismesi?.metin === "تطور من المستند", "belgede otomatik gelişme satırın üstünde düzenlendi");
    }
    const spor = await p.locator('.cikti:visible [data-hafta-masa="spor"]').first();
    ok((await spor.innerText()).includes("مباراة القمة") && (await spor.locator(`[data-dosya-muhabir="${baskaMuhabir}"]`).count()) === 1, `${y}: gelişme ve muhabir`);
    // Belge sayfasında baskı önizlemesi de var; tekrar yalnız çıktıda sayılır.
    if (y === "cikti") ok((await p.locator('.cikti:visible [data-hafta-masa="spor"]').count()) === 1, "çıktıda başlık bir kez");
    if (y === "belge") ok((await spor.locator('[data-dosya-cubuk="gelisme"]').count()) === 1 && (await spor.locator('[data-dosya-cubuk="muhabir"]').count()) === 1, "belgede ekleme çubuğu");
    const bolum = p.locator(`.cikti:visible [data-hafta-masa="spor"]`).first();
    const yazi = await bolum.innerText();
    ok(yazi.includes("تقرير رياضي") && yazi.includes("تقرير في الأجندة"), `${y}: Spor başlığı altında`);
    ok((await p.locator('.cikti:visible [data-hafta-masa="ekonomi"]').first().innerText()).includes("تقرير اقتصادي"), `${y}: Ekonomi başlığı altında`);
    ok((await p.locator('.cikti:visible [data-hafta-masa="program"]').first().innerText()).includes("تقرير برامجي"), `${y}: Programlar başlığı altında`);
    ok((await bolum.locator("[data-masa-gelisme]", { hasText: "تطور مقترح تقرير رياضي" }).count()) === 1, `${y}: önerinin gelişmesi`);
    if (process.env.EKRAN && y === "cikti") { await bolum.scrollIntoViewIfNeeded(); await p.screenshot({ path: `${process.env.EKRAN}/hm-cikti.png` }); }
  }

  // "Haber merkezi (stok)" seçimi sistemin açılış işiyle masaya dönmez.
  d = await oku();
  ok(pk("hm-stok")[0].stok && !pk("hm-stok")[0].masaTakibi, "Haber merkezi seçilen paket yeniden açılınca da stokta");
  await git("#/stok/uretim");
  await p.getByRole("tab", { name: /Üretimde/ }).or(p.locator("main button", { hasText: /^Üretimde/ })).last().click();
  await p.waitForTimeout(300);
  ok((await p.locator("main").innerText()).includes("تقرير للمخزون"), "Stok › Üretimde görünüyor");

  // Kesinleşince ikinci paket yok.
  await p.evaluate(([k, id]) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.haftalik.find((h) => h.id === id).durum = "toplantida";
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K, kur.hid]);
  await git("#/haftalik/" + kur.hid);
  await p.locator("[data-gozden-ac]").first().click();
  await p.waitForTimeout(500);
  await p.locator("[data-gozden-kesinlestir]").click();
  await p.waitForTimeout(900);
  d = await oku();
  const hafta = d.haftalik.find((h) => h.id === kur.hid);
  ok(hafta.durum === "kesinlesti", "hafta kesinleşti: " + hafta.durum);
  const kalemPaketleri = d.paketler.filter((x) => x.haftalikKalemId === "hmk" || x.oneriId === "hm-kalem");
  ok(kalemPaketleri.length === 1 && hafta.kalemler[0]?.aktarim?.paketId === kalemPaketleri[0].id, "kesinleşince ikinci paket açılmadı: " + kalemPaketleri.length);
  const plan = d.planlar.find((x) => x.tarih === kur.gun);
  const gl = d.gelismeler.find((x) => x.metin === "مباراة القمة مساء اليوم");
  if (plan) {
    const pb = plan.basliklar.find((x) => x.baslikId === "masa-spor");
    ok(!!gl && gl.planId === plan.id && gl.planBaslikId === pb?.id && pb.muhabirler.some((m) => m.kisiId === baskaMuhabir), "gelişme ve muhabir Next Day'de Spor başlığında");
    await git("#/nextday/" + plan.id);
    await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
    await p.waitForTimeout(300);
    ok((await p.locator("main .baslik-karti", { hasText: "مباراة القمة" }).first().innerText()).includes("الرياضة"), "Next Day'de başlığın adı yazıyor");
    await git("#/nextday/" + plan.id + "/cikti");
    ok((await p.locator(".cikti:visible").first().innerText()).includes("الرياضة"), "Next Day çıktısında da");
  } else ok(false, "Next Day planı açılmadı");
  // Next Day'e geçmiş dosyada öbür alanlar kilitli, şehir değişir ve plana da yazılır.
  await git("#/haftalik/" + kur.hid);
  await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  await p.waitForTimeout(300);
  await sehirYaz("spor", baskaMuhabir, "بنغازي");
  d = await oku();
  ok(d.planlar.find((x) => x.id === "np-hm").basliklar.find((x) => x.baslikId === "masa-spor").muhabirler.find((m) => m.kisiId === baskaMuhabir).yer === "بنغازي", "kilitli dosyada şehir değişti, Next Day'de de");
  // Üretimdeki pakette paket sayfasından.
  await p.evaluate(([k, id]) => { const x = JSON.parse(localStorage.getItem(k)); x.paketler.find((y) => y.id === id).durum = "uretimde"; localStorage.setItem(k, JSON.stringify(x)); localStorage.setItem(k + "-iz", String(Date.now())); }, [K, prg.id]);
  await git("#/paketler/" + prg.id + "/uretim");
  if (!(await p.locator("[data-paket-yeri]").count())) await git("#/paketler/" + prg.id);
  await p.locator("[data-paket-yeri]").first().click();
  await p.fill("[data-paket-yeri-girdi]", "قونية");
  await p.click("[data-paket-yeri-kaydet]");
  await p.waitForTimeout(300);
  ok((await oku()).paketler.find((x) => x.id === prg.id).yer === "قونية", "üretimdeki paketin yeri paket sayfasından değişti");
  await git("#/haftalik/" + kur.hid);
  ok((await kart("spor").count()) === 1, "kesinleşen haftada da başlık yerinde");

  await p.setViewportSize({ width: 390, height: 844 });
  for (const dil of ["tr", "ar"]) {
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    for (const y of ["", "/belge", "/cikti"]) {
      await git("#/haftalik/" + kur.hid + y);
      await p.evaluate(() => document.querySelectorAll("main details[data-hafta-masa]").forEach((x) => (x.open = true)));
      const t = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      ok(t <= 0, `390 ${dil}${y}: ${t}`);
    }
  }
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
