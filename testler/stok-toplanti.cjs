// Stok sayfasının kendi toplantısı (kullanıcı: "Weekly'yi aç" ve "Hazırlık" düğmesine gerek yok; Weekly'deki gibi
// toplantıya götür, satırlarda kabul/ret, kesinleştir; sonra görevlendirme ve posta). Durum `stokDurum`, Weekly'den ayrı.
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
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1300); };
  const durum = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/");
  await git("#/stok/teklifler");
  if (await p.locator("[data-stok-hafta-ac]").count()) { await p.locator("[data-stok-hafta-ac]").first().click(); await p.waitForTimeout(500); }
  const hafta = await p.locator("[data-stok-hafta]").getAttribute("data-stok-hafta");
  // Bu haftanın tablosuna iki stok teklifi: biri kabul, biri ret edilecek.
  await p.evaluate(({ k, hafta }) => {
    const d = JSON.parse(localStorage.getItem(k));
    const yeni = (id, baslik) => ({
      id, muhabirId: "mu2", ulke: "turkiye", haberBasligi: baslik, gelisme: baslik, paketBasligi: baslik, tur: "feature", bicim: "pkg",
      sahaGerekli: false, zaman: new Date().toISOString(), kanal: "sistem", durum: "yeni", hafta, teslimTahmini: hafta,
    });
    d.oneriler.push(yeni("o-sk-1", "عرض للقبول"), yeni("o-sk-2", "عرض للرفض"), yeni("o-sk-5", "عرض لدى القسم"));
    // Birime sorulmuş, cevabı gelmemiş teklif ("Birimin görüşünde"): görüş bağlayıcı değil, toplantıda karar verilir.
    d.masaSorulari = [...(d.masaSorulari ?? []), { id: "ms-sk-5", oneriId: "o-sk-5", birim: "ekonomi", soran: "pl1", zaman: new Date().toISOString(), not: "رأي القسم" }];
    localStorage.setItem(k, JSON.stringify(d));
  }, { k: K, hafta });
  await git("#/stok/teklifler");
  ok((await p.locator("[data-stok-weekly]").count()) === 0, "Weekly'yi aç düğmesi yok");
  const weeklyOnce = (await durum()).haftalik.find((h) => h.baslangic === hafta).durum;
  ok((await p.locator("[data-tablo-karar]").count()) === 0, "hazırlıkta seçilmemiş satırda karar düğmesi yok");
  await p.locator("[data-stok-toplanti]").click(); await p.waitForTimeout(500);
  let d = await durum();
  let h = d.haftalik.find((x) => x.baslangic === hafta);
  ok(h.stokDurum === "toplantida" && h.durum === weeklyOnce, "stok toplantıda, Weekly'nin durumu değişmedi");
  // Weekly'ye alınmamış teklifte de standart seçenekler (kullanıcı): kabul, şartlı, ret, Next Day'de karar.
  ok(JSON.stringify(await p.locator('[data-tablo-satir="o-o-sk-1"] [data-tablo-karar]').evaluateAll((l) => l.map((x) => x.getAttribute("data-tablo-karar")))) === JSON.stringify(["kabul", "sartli", "ret", "nextday"]), "toplantıda her satırda standart karar düğmeleri");
  ok((await p.locator("[data-tablo-weekly]").count()) === 0, "+ Weekly düğmesi yok");
  ok((await p.locator('[data-tablo-satir="o-o-sk-5"]').getAttribute("data-durum")) === "baskasinda" && (await p.locator('[data-tablo-satir="o-o-sk-5"] [data-tablo-karar]').count()) === 4, "birimin görüşündeki teklifte de standart karar düğmeleri");
  await p.locator('[data-tablo-satir="o-o-sk-5"] [data-tablo-karar="sartli"]').click(); await p.waitForTimeout(400);
  ok((await p.locator("[data-kosul-formu], dialog textarea").count()) >= 1, "birimin görüşündeki teklifte şartlı kabul formu açıldı");
  await p.keyboard.press("Escape"); await p.waitForTimeout(300);
  await p.locator('[data-tablo-satir="o-o-sk-5"] [data-tablo-karar="kabul"]').click(); await p.waitForTimeout(400);
  ok((await durum()).haftalik.find((x) => x.baslangic === hafta).kalemler.find((k) => k.oneriId === "o-sk-5")?.karar === "kabul", "birimin görüşündeki teklif kabul edildi");
  await p.locator('[data-tablo-satir="o-o-sk-1"] [data-tablo-karar="kabul"]').click(); await p.waitForTimeout(400);
  // Ret sebep formunu açar; kalem açılınca form kapanmıyor.
  await p.locator('[data-tablo-satir="o-o-sk-2"] [data-tablo-karar="ret"]').click(); await p.waitForTimeout(400);
  ok((await p.locator("[data-ret-formu]").count()) === 1, "ret sebep formu açık kaldı");
  await p.locator("[data-ret-sebep]").fill("سبب الرفض");
  await p.locator("[data-ret-formu] .form-alt .dugme:not(.dugme-ikincil)").click(); await p.waitForTimeout(400);
  d = await durum(); h = d.haftalik.find((x) => x.baslangic === hafta);
  const k1 = h.kalemler.find((k) => k.oneriId === "o-sk-1"), k2 = h.kalemler.find((k) => k.oneriId === "o-sk-2");
  ok(k1?.karar === "kabul" && !k1.tarih && k2?.karar === "ret", "karar düğmesi günsüz kalemi açıp kararı yazdı");
  await p.evaluate(({ k, id }) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.id === id);
    for (const x of h.kalemler) if (!x.tarih && x.karar === "bekliyor") x.karar = "kabul";
    for (const x of h.kalemler) if (!x.tarih) { if (x.tur === "haber") x.tur = "feature"; if (!x.muhabirler.length) x.muhabirler = ["mu2"]; x.teslimGunu = x.teslimGunu || h.baslangic; }
    localStorage.setItem(k, JSON.stringify(d));
  }, { k: K, id: h.id });
  await git("#/stok/teklifler");
  await p.locator("[data-stok-kesinlestir]").click(); await p.waitForTimeout(400);
  ok((await p.locator("[data-gozden-kesinlestir]").count()) === 1, "kesinleştir gözden geçirme penceresini açtı");
  ok((await p.locator("[data-acik-reddet]").count()) === 0, "stokta açık öneri reddi sorulmuyor");
  await p.locator("[data-gozden-kesinlestir]").click(); await p.waitForTimeout(700);
  d = await durum(); h = d.haftalik.find((x) => x.baslangic === hafta);
  ok(h.stokDurum === "kesinlesti" && h.durum === weeklyOnce, "stok kesinleşti, Weekly değişmedi");
  ok(!!d.paketler.find((x) => x.oneriId === "o-sk-1"), "kabul edilen teklifin paketi açıldı");
  ok(d.oneriler.find((o) => o.id === "o-sk-2").durum === "reddedildi" && !h.kalemler.some((k) => k.oneriId === "o-sk-2"), "reddedilen teklif kapandı, kalem çıktı");
  ok((await p.locator("[data-takdir-listesi]").count()) === 1 && (await p.locator("[data-takdir-sekme]").count()) === 0, "kesinleşince görevlendirme postaları açıldı (yalnız stok)");
  await p.keyboard.press("Escape"); await p.waitForTimeout(300);
  ok((await p.locator("[data-stok-gorevlendirme]").count()) === 1, "kesinleşmiş haftada Görevlendirme düğmesi");

  // Satırın kontrol listesi (kullanıcı: bu hafta ne yapıldı; feature, ekonomi, program aynı merdiven):
  // Kabul ✓; Görev postası yan bilgi (kullanıcı: kabul görevlendirmedir, posta sıradaki adım gibi durmasın), sırada Üretimde.
  const satir1 = p.locator('[data-tablo-satir="o-o-sk-1"]');
  ok((await satir1.locator('[data-st-adim="kabul"][data-tamam]').count()) === 1 && (await satir1.locator('[data-st-adim="posta"][data-tamam]').count()) === 0, "kontrol listesi: Kabul işaretli, posta gitmedi");
  ok((await satir1.locator('[data-st-adim="posta"].yan:not(.sirada)').count()) === 1 && (await satir1.locator('[data-st-adim="uretim"].sirada').count()) === 1, "posta yan bilgi, sırada Üretimde");
  const pk1 = d.paketler.find((x) => x.oneriId === "o-sk-1");
  await p.evaluate(({ k, id }) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.paketler.find((x) => x.id === id).takdirBildirimi = { zaman: new Date().toISOString(), kisiId: "pl1" };
    localStorage.setItem(k, JSON.stringify(d));
  }, { k: K, id: pk1.id });
  await git("#/stok/teklifler");
  ok((await satir1.locator('[data-st-adim="posta"][data-tamam]').count()) === 1 && (await satir1.locator('[data-st-adim="uretim"].sirada').count()) === 1, "posta gidince işaretli, sırada Üretimde");
  // Paket sayfası: kabul edilen içerik planlama aşamasında görünmez (kullanıcı: kabul görevlendirmedir).
  await git("#/paketler/" + pk1.id + "/yapim");
  ok((await p.locator('[data-asama-kutu="planlama"][data-asama-durum="simdi"], [data-asama-kutu="sade-planda"][data-asama-durum="simdi"]').count()) === 0 && (await p.locator('[data-asama-durum="simdi"]').count()) === 1, "paket sayfasında kabul edilen içerik planlamada değil");
  await git("#/stok/teklifler");
  await satir1.locator("td").nth(2).click(); await p.waitForTimeout(300);
  ok((await satir1.locator("[data-uretime-al]").count()) === 1, "Planlama'ya satırda Üretime al");
  await satir1.locator("[data-uretime-al]").click(); await p.waitForTimeout(400);
  await p.locator("[data-uretim-gonder]").click(); await p.waitForTimeout(500);
  d = await durum();
  ok(d.paketler.find((x) => x.id === pk1.id).durum === "uretimde", "Planlama üretime aldı");
  ok((await satir1.locator('[data-st-adim="uretim"][data-tamam]').count()) === 1, "kontrol listesinde Üretimde işaretli");

  // Üretimdeki paket iptal edilince (kullanıcı: tekliflerde ve görev postasında duruyordu): satır "İptal edildi",
  // kaldırılanlara iner; kalem görev postası listesinden düşer.
  await git("#/paketler/" + pk1.id + "/yapim");
  await p.click("[data-paket-islemler] .acilir-kap > button"); await p.waitForTimeout(200);
  await p.click("[data-paket-iptal-ac]"); await p.waitForTimeout(300);
  await p.locator("[data-paket-iptal-sebep]").fill("سبب الإلغاء");
  await p.click("[data-paket-iptal-et]"); await p.waitForTimeout(500);
  d = await durum();
  ok(d.paketler.find((x) => x.id === pk1.id).durum === "iptal", "paket iptal edildi");
  await git("#/stok/teklifler");
  ok((await p.locator('[data-tablo-satir="o-o-sk-1"].dusuk, article[data-tablo-satir="o-o-sk-1"].dusuk').count()) >= 1, "iptal edilen paketin satırı kaldırılanlarda");
  ok((await p.locator('[data-tablo-satir="o-o-sk-1"]').first().textContent()).includes("İptal edildi"), "satırda İptal edildi");
  if (await p.locator("[data-stok-gorevlendirme]").count()) {
    await p.locator("[data-stok-gorevlendirme]").click(); await p.waitForTimeout(400);
    ok((await p.locator(`[data-takdir-paket="${pk1.haftalikKalemId}"]`).count()) === 0, "iptal edilen iş görev postası listesinde yok");
    await p.keyboard.press("Escape"); await p.waitForTimeout(200);
  }

  // Kesinleşmiş haftada karar düğmeleri (sonradan gelen teklif; kesinleşmedeki gibi hemen işlenir).
  await p.evaluate(({ k, hafta }) => {
    const d = JSON.parse(localStorage.getItem(k));
    const yeni = (id, baslik) => ({
      id, muhabirId: "mu2", ulke: "turkiye", haberBasligi: baslik, gelisme: baslik, paketBasligi: baslik, tur: "feature", bicim: "pkg",
      sahaGerekli: false, zaman: new Date().toISOString(), kanal: "sistem", durum: "yeni", hafta, teslimTahmini: hafta,
    });
    d.oneriler.push(yeni("o-sk-3", "عرض لاحق للقبول"), yeni("o-sk-4", "عرض لاحق للرفض"));
    localStorage.setItem(k, JSON.stringify(d));
  }, { k: K, hafta });
  await git("#/stok/teklifler");
  const satirSec = async (id) => {
    const r = p.locator(`[data-tablo-satir="${id}"]`).first();
    // Kesinleşmiş haftada sonradan gelen satır kapalı "Sonradan eklenenler" grubunda olabilir.
    if (!(await r.isVisible())) await p.evaluate(() => document.querySelectorAll("details.st-kaldirilan").forEach((x) => (x.open = true)));
    await r.locator("td").first().click(); await p.waitForTimeout(200);
    return r;
  };
  let r3 = await satirSec("o-o-sk-3");
  ok((await r3.locator("[data-tablo-karar]").count()) === 4, "kesinleşmiş haftada teklifte karar düğmeleri");
  await r3.locator('[data-tablo-karar="kabul"]').click(); await p.waitForTimeout(600);
  d = await durum(); h = d.haftalik.find((x) => x.baslangic === hafta);
  const k3 = h.kalemler.find((k) => k.oneriId === "o-sk-3");
  const p3 = d.paketler.find((x) => x.oneriId === "o-sk-3");
  ok(k3?.karar === "kabul" && !!p3 && k3.aktarim?.paketId === p3.id && d.oneriler.find((o) => o.id === "o-sk-3").durum === "planaEklendi", "kabul: paket hemen doğdu, öneri plana eklendi");
  r3 = await satirSec("o-o-sk-3");
  ok((await r3.locator("[data-tablo-karar]").count()) === 0, "paketi doğmuş satırda karar düğmesi yok (kilitli)");
  // Sonradan kabul edilen işin görevlendirme postası da kesinleşmiş haftanın "Görevlendirme" penceresinde (kullanıcı sordu).
  await p.locator("[data-stok-gorevlendirme]").click(); await p.waitForTimeout(400);
  ok((await p.locator(`[data-takdir-paket="${k3.id}"]`).count()) === 1, "sonradan kabul edilen iş görevlendirme listesinde");
  await p.keyboard.press("Escape"); await p.waitForTimeout(200);
  const r4 = await satirSec("o-o-sk-4");
  await r4.locator('[data-tablo-karar="ret"]').click(); await p.waitForTimeout(400);
  ok((await p.locator("[data-ret-formu]").count()) === 1, "ret sebep formu açıldı");
  await p.locator("[data-ret-sebep]").fill("سبب لاحق");
  await p.locator("[data-ret-formu] .form-alt .dugme:not(.dugme-ikincil)").click(); await p.waitForTimeout(500);
  d = await durum(); h = d.haftalik.find((x) => x.baslangic === hafta);
  const o4 = d.oneriler.find((o) => o.id === "o-sk-4");
  ok(o4.durum === "reddedildi" && o4.gerekce === "سبب لاحق" && !h.kalemler.some((k) => k.oneriId === "o-sk-4"), "ret: öneri sebebiyle reddedildi, kalem çıktı");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
