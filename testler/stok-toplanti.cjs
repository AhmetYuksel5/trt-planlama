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
    d.oneriler.push(yeni("o-sk-1", "عرض للقبول"), yeni("o-sk-2", "عرض للرفض"));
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
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
