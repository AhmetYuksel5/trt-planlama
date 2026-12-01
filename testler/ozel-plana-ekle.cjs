// Özel yayının aşamaları kalktı (kullanıcı: Planlama, Onay, Uygulama, Teslim havada kalan süreçlerdi);
// yerine "Plana ekle": yeni yayın plana eklenene dek içerikleri ve nafizeleri hiçbir plana geçmez, basınca
// günlerinin Next Day planına geçer. Nafizeler bölümü günün tablosu (saat, yer, süre; المذيع / الضيف;
// hazırlık şeridi, kutuya basınca pencere); Genel bakış'ta gün belgenin yalnız o günkü kısmı.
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
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1100); };
  const durum = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const yaz = (f, arg) => p.evaluate(([k, fs, a]) => { const d = JSON.parse(localStorage.getItem(k)); new Function("d", "a", fs)(d, a); localStorage.setItem(k, JSON.stringify(d)); }, [K, f, arg]);
  const yerel = (n) => { const t = new Date(); t.setDate(t.getDate() + n); return t.toLocaleDateString("sv"); };
  const YARIN = yerel(1), SONRA = yerel(2);

  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/ozel");

  // Yeni yayın (plana eklenmemiş): eski talep madde olur; nafize ve içerik hiçbir planda değil.
  await yaz(`const iso = new Date().toISOString();
    d.ozel.push({ id: "oz-a", ad: "تغطية الخطة", tarih: a[0], bitis: a[1], aciklama: "خطة عامة", hazirlik: [], iz: [], planaBekliyor: true,
      talepler: [{ id: "ot-1", metin: "طلب غرافيك", birim: "grafik", sonTarih: a[1], durum: "suruyor", iz: [] }, { id: "ot-2", metin: "طلب ملغى", durum: "iptal", iz: [] }] });
    d.canliYayinlar.push({ id: "cy-a", ozelId: "oz-a", planId: "", tarih: a[0], saatGmt: "10:00", bitisGmt: "10:20", yer: "الدوحة", konu: "نافذة الخطة", notlar: "", aciklama: "",
      sunucular: [{ ad: "مذيع أول" }], konuklar: [{ id: "k1", ad: "ضيف أول", unvan: "محلل سياسي", durum: "teyitli" }, { id: "k2", ad: "ضيف ملغى", durum: "iptal" }] });
    for (const [id, gun, baslik] of [["p-oz-a", a[0], "تقرير اليوم الأول"], ["p-oz-b", a[1], "تقرير اليوم الثاني"]])
      d.paketler.push({ id, kod: id, baslik, sehir: "istanbul", tur: "ozel", bicim: "pkg", durum: "onaylandi", sahaGerekli: false, ozelId: "oz-a",
        gorev: { kisiId: "pl1", zaman: iso }, yayinGunu: gun, sonTarih: gun, notlar: [], olusturma: iso, guncelleme: iso });`, [YARIN, SONRA]);
  await git("#/ozel/oz-a");
  let d = await durum();
  const o = d.ozel.find((x) => x.id === "oz-a");
  ok(!o.talepler && o.hazirlik.some((h) => h.id === "ot-1" && h.gun === SONRA && h.birim === "grafik"), "eski talep yapılacak madde oldu");
  ok(!o.hazirlik.some((h) => h.id === "ot-2"), "iptal edilen talep taşınmadı");
  ok((await p.locator("[data-ozel-asamalar], [data-ozel-onayla], .siradaki-karti").count()) === 0, "aşamalar ve 'Planı onayla' kartı yok");
  ok((await p.locator('[data-ozel-plan-durumu="bekliyor"]').count()) === 1, "künyede 'Plana eklenmedi'");
  const plan = d.planlar.find((x) => x.tarih === YARIN);
  ok(!!plan, "yarının Next Day planı açık");
  ok(d.canliYayinlar.find((x) => x.id === "cy-a").planId === "" && !d.paketler.find((x) => x.id === "p-oz-a").planId, "plana eklenmeden nafize ve içerik planda değil");

  // Masaüstünde başlıktaki "Plana ekle".
  await p.click('[data-ozel-plana-ekle="ust"]');
  await p.waitForTimeout(400);
  d = await durum();
  ok(!d.ozel.find((x) => x.id === "oz-a").planaBekliyor, "yayın planda");
  ok(d.canliYayinlar.find((x) => x.id === "cy-a").planId === plan.id, "nafize yarının planında");
  const pa = d.paketler.find((x) => x.id === "p-oz-a");
  ok(pa.planId === plan.id && pa.planBaslikId === `${plan.id}-oz-oz-a`, "içerik yarının planında yayının başlığı altında");
  ok(d.hareketler.some((h) => h.tip === "ozelPlanaEklendi" && h.ozelId === "oz-a"), "hareket: plana eklendi");
  ok((await p.locator('[data-ozel-plan-durumu="planda"]').count()) === 1 && (await p.locator(`[data-ozel-plan-bag="${plan.id}"]`).count()) === 1, "künyede 'Planda' ve planın bağı");
  ok((await p.locator("[data-ozel-plana-ekle]").count()) === 0, "plandaki yayında 'Plana ekle' yok");

  // Nafizeler: günün tablosu.
  await git("#/ozel/oz-a/nafize");
  ok((await p.locator(`[data-ozel-gun-tablosu="${YARIN}"]`).count()) === 1, "Nafizeler bölümü günün tablosu");
  const satir = p.locator('[data-ozel-saat-satiri="10"]');
  const saat = await satir.locator(".ozel-tablo-saat").innerText();
  ok(saat.includes("10:00") && saat.includes("الدوحة") && saat.includes("20 دقيقة"), "sağ sütunda saat, yer, süre");
  const kutu = await p.locator('[data-ozel-nafize-satir="cy-a"]').innerText();
  ok(kutu.includes("المذيع") && kutu.includes("مذيع أول"), "kutuda المذيع ve sunucu");
  ok(kutu.includes("الضيف") && kutu.includes("ضيف أول - محلل سياسي") && !kutu.includes("ضيف ملغى"), "kutuda الضيف ve unvanıyla konuk (iptal yok)");
  ok((await p.locator("[data-saat-ekle-menu]").count()) === 0, "soldaki '+' sütunu yok");
  ok((await p.locator('[data-nafize-serit="planlandi"]').count()) === 1, "kutunun altında hazırlık şeridi");
  await p.click('[data-ozel-nafize-satir="cy-a"]');
  const pen = p.locator('dialog [data-nafize="cy-a"]');
  await pen.waitFor();
  ok((await pen.locator("[data-nafize-duzenle]").count()) === 1 && (await pen.locator("[data-nafize-sil]").count()) === 1, "kutuya basınca pencere: düzenle, sil");
  await pen.locator('[data-nafize-isaret="rezervasyon"] input').check();
  await pen.locator("[data-nafize-hazirlik-notu]").fill("الحجز مؤكد مع الساتل");
  await pen.locator("[data-nafize-hazirlik-notu]").blur();
  await p.waitForTimeout(300);
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  d = await durum();
  const cy = d.canliYayinlar.find((x) => x.id === "cy-a");
  ok(!!cy.rezervasyon && cy.hazirlikNotu === "الحجز مؤكد مع الساتل", "rezervasyon ve hazırlık notu kaydedildi");
  const serit = await p.locator('[data-nafize-serit="rezervasyon"]').innerText();
  ok(serit.includes("الحجز مؤكد مع الساتل"), "şeritte hazırlık notu");

  // Genel bakış: gün belgenin yalnız o günkü kısmı.
  await git("#/ozel/oz-a/genel");
  // Genel bakış belge değil tablo (kullanıcı): Tüm plan bütün içerik, gün o günün.
  ok((await p.locator('[data-ozel-genel-tablo="tum"] [data-ozel-genel-paket="p-oz-b"]').count()) >= 1, "Tüm plan: bütün içerik");
  await p.click(`[data-ozel-gun="${YARIN}"]`);
  await p.waitForTimeout(300);
  const gb = p.locator(`[data-ozel-genel-tablo="${YARIN}"]`);
  ok((await gb.count()) === 1, "güne basınca o günün tablosu");
  ok((await gb.locator('[data-ozel-genel-paket="p-oz-a"]').count()) >= 1 && (await gb.locator('[data-ozel-genel-paket="p-oz-b"]').count()) === 0, "o günün paketi var, öbür günün yok");
  ok((await gb.locator('[data-ozel-genel-nafize="cy-a"]').count()) === 1 && (await gb.locator('[data-ozel-genel-satir="plan"]').count()) === 1, "o günün nafizesi ve genel planı");

  // Telefonda "Plana ekle" ⋯ menüsünde.
  await yaz(`d.ozel.push({ id: "oz-b", ad: "تغطية الهاتف", tarih: a, hazirlik: [], iz: [], planaBekliyor: true });`, YARIN);
  await p.setViewportSize({ width: 390, height: 844 });
  await git("#/ozel/oz-b");
  ok(!(await p.locator('[data-ozel-plana-ekle="ust"]').isVisible()), "telefonda başlıktaki düğme gizli");
  await p.locator(".pb-uc [aria-haspopup]").last().click();
  await p.locator('[data-ozel-plana-ekle="menu"]').click();
  await p.waitForTimeout(400);
  d = await durum();
  ok(!d.ozel.find((x) => x.id === "oz-b").planaBekliyor, "⋯ › Plana ekle");
  await p.setViewportSize({ width: 1440, height: 1000 });

  // Yayını geçmiş yayının bitmiş paketi yayınlandı.
  await yaz(`d.ozel.push({ id: "oz-g", ad: "تغطية سابقة", tarih: a, hazirlik: [], iz: [] });
    d.paketler.push({ id: "p-oz-g", kod: "Y", baslik: "تقرير سابق", sehir: "istanbul", tur: "ozel", bicim: "PKG", durum: "tamamlandi", sahaGerekli: false, ozelId: "oz-g", notlar: [], olusturma: "2020-01-01", guncelleme: "2020-01-01" });`, yerel(-3));
  await git("#/ozel");
  d = await durum();
  ok(d.paketler.find((x) => x.id === "p-oz-g").yayinlandi?.ozelId === "oz-g", "yayını geçen yayının bitmiş paketi yayınlandı");

  ok(hatalar.length === 0, "sayfa hatası yok" + (hatalar.length ? ": " + hatalar.join(" | ") : ""));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
