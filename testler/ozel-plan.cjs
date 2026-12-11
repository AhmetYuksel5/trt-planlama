// Özel yayının içeriği planlarda (kullanıcı: paketler özel yayının uygulanacağı günün planına eklenecek,
// haftalıkta haftalığa; stokta "special coverage" olarak görülecek, takibi oradan da yapılacak):
// görevlendirilen içerik yayın gününün Next Day planına yayının adıyla açılan başlığın altında PKG olarak
// girer (plan açılmamışsa açılınca), Stok'un "Special Coverage" kutusunda yayın yayın görünür, Üretim'de
// ikinci kez değil; Weekly'de salt okunur "التغطيات الخاصة" bölümünde.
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
  const YARIN = yerel(1), SONRA = yerel(3);
  const AD = "تغطية الاختبار الخاصة";

  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-nd-gorunum", "klasik"); });
  await git("#/ozel");
  const mu = await p.evaluate(([k, ad, bas, bit]) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.ozel.push({ id: "oz-p", ad, tarih: bas, bitis: bit, hazirlik: [], iz: [] });
    localStorage.setItem(k, JSON.stringify(d));
    return d.kisiler.find((x) => x.birim === "muhabir" && !x.pasif && !x.hesapsiz).id;
  }, [K, AD, YARIN, yerel(4)]);

  const gorevlendir = async (gun, strap) => {
    await git("#/ozel/oz-p");
    await p.click('[data-ozel-sekme="icerik"]');
  await p.waitForTimeout(400);
    await p.click("[data-ozel-icerik-ekle]");
    const f = p.locator("[data-ozel-icerik-formu]");
    await f.waitFor();
    await f.locator("select").first().selectOption(mu);
    await f.locator("[data-ozel-icerik-baslik]").fill(strap);
    await tarihYaz(f.locator("input[data-ozel-yayin-gunu]"), gun);
    await f.locator(".form-alt button.dugme:not(.dugme-ikincil)").last().click();
    await p.waitForTimeout(500);
  };
  await gorevlendir(YARIN, "تقرير اليوم الأول");
  await gorevlendir(SONRA, "تقرير اليوم الثالث");

  // Output'un prodüksiyonları da listede, adının yanında "Output" (kullanıcı); seçilen kişiye görev verilir.
  await git("#/ozel/oz-p");
  await p.click('[data-ozel-sekme="icerik"]');
  await p.waitForTimeout(400);
  await p.click("[data-ozel-icerik-ekle]");
  const of = p.locator("[data-ozel-icerik-formu]");
  await of.waitFor();
  const out = of.locator("option[data-output-kisi]");
  ok((await out.count()) > 0 && (await out.first().innerText()).includes("Output"), `içerik formunda Output kişileri "Output" ile (${await out.count()})`);
  const outId = await out.first().getAttribute("value");
  await of.locator("select").first().selectOption(outId);
  await of.locator("[data-ozel-icerik-baslik]").fill("تقرير الإنتاج");
  await tarihYaz(of.locator("input[data-ozel-yayin-gunu]"), YARIN);
  await of.locator(".form-alt button.dugme:not(.dugme-ikincil)").last().click();
  await p.waitForTimeout(500);
  ok((await durum()).paketler.some((x) => x.ozelId === "oz-p" && x.muhabirId === outId), "Output kişisine içerik görevi verildi");

  let d = await durum();
  const plan = d.planlar.find((x) => x.tarih === YARIN);
  const p1 = d.paketler.find((x) => x.ozelId === "oz-p" && x.yayinGunu === YARIN);
  const p2 = d.paketler.find((x) => x.ozelId === "oz-p" && x.yayinGunu === SONRA);
  ok(!!p1 && !p1.stok, "içerik stok paketi değil");
  ok(p1 && plan && p1.planId === plan.id, "yayın gününün Next Day planına girdi");
  const pb = plan && plan.basliklar.find((x) => x.id === p1?.planBaslikId);
  const havuz = pb && d.basliklar.find((x) => x.id === pb.baslikId);
  ok(!!havuz && havuz.ad === AD, "planda yayının adıyla başlık, paket onun altında");
  ok(!!p2 && !p2.planId, "planı açılmamış gündeki içerik bekliyor");

  // Next Day: başlık ve PKG satırı.
  await git("#/nextday/" + plan.id);
  await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  ok((await p.getByText(AD).count()) >= 1, "Next Day'de yayının başlığı");
  ok((await p.getByText("تقرير اليوم الأول").count()) >= 1, "Next Day'de içeriğin PKG satırı");

  // Plan sonradan açılınca bağlanır.
  await p.evaluate(([k, t]) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.planlar.push({ id: "nd-" + t, tarih: t, durum: "taslak", ekip: [], gorevlendirmeler: [], hazirPaketler: [], basliklar: [], olusturan: "pl1", olusturma: new Date().toISOString() });
    localStorage.setItem(k, JSON.stringify(d));
  }, [K, SONRA]);
  await git("#/stok/ozel");
  d = await durum();
  const p2b = d.paketler.find((x) => x.id === p2.id);
  ok(p2b.planId === "nd-" + SONRA && d.planlar.find((x) => x.id === "nd-" + SONRA).basliklar.some((x) => x.id === p2b.planBaslikId), "plan açılınca içerik ona, yayının başlığı altına bağlandı");
  // Aynı yayının iki günü aynı havuz başlığını kullanıyor.
  const bid = (pid, pbid) => d.planlar.find((x) => x.id === pid).basliklar.find((x) => x.id === pbid).baslikId;
  ok(bid(plan.id, p1.planBaslikId) === bid("nd-" + SONRA, p2b.planBaslikId), "iki günde aynı başlık (havuz tek)");

  // Stok: Special Coverage kutusu, Üretim'de değil.
  ok((await p.locator('[data-stok-kutu="ozel"], a[href="#/stok/ozel"]').count()) >= 1, "Stok'ta Special Coverage kutucuğu");
  ok((await p.locator(`[data-stok-ozel="oz-p"] [data-stok-paket="${p1.id}"]`).count()) === 1, "içerik Special Coverage'ta yayının altında");
  await git("#/stok/uretim");
  ok((await p.locator(`[data-stok-paket="${p1.id}"]`).count()) === 0, "Üretim'de ikinci kez yok");

  // Weekly: salt okunur bölüm (belge ve plan ekranı).
  const hafta = d.haftalik.find((h) => { const s = new Date(h.baslangic + "T12:00:00"); s.setDate(s.getDate() + 6); return h.baslangic <= YARIN && s.toLocaleDateString("sv") >= YARIN; });
  if (hafta) {
    await git("#/haftalik/" + hafta.id + "/belge");
    ok((await p.locator('[data-hafta-ozel-yayin="oz-p"]').count()) >= 1, "Weekly belgesinde özel yayın bölümü");
    ok((await p.locator('[data-hafta-ozel-yayin="oz-p"]').first().innerText()).includes("تقرير اليوم الأول"), "bölümde içerik satırı");
    await git("#/haftalik/" + hafta.id);
    ok((await p.locator('[data-hafta-ozel-yayin="oz-p"]').count()) >= 1, "Weekly plan ekranında da");
  } else ok(true, "bu haftanın Weekly'si yok (bölüm sınanmadı)");

  // Yayının sayfasında içerik Stok'un kartıyla; görevi geri alınca iptal, plandan ve boş kalan başlıktan düşer.
  await git("#/ozel/oz-p");
  await p.click('[data-ozel-sekme="icerik"]');
  await p.waitForTimeout(400);
  ok((await p.locator(`[data-ozel-icerik="${p2.id}"] [data-stok-paket="${p2.id}"]`).count()) === 1, "içerik Stok kartıyla");
  await p.locator(`[data-ozel-icerik="${p2.id}"] [data-ozel-icerik-geri-al]`).click();
  await p.waitForTimeout(400);
  d = await durum();
  const p2c = d.paketler.find((x) => x.id === p2.id);
  const plan2 = d.planlar.find((x) => x.id === "nd-" + SONRA);
  ok(p2c.durum === "iptal" && !p2c.planId, "görevi geri alınan içerik iptal, plandan düştü");
  ok(!plan2.basliklar.some((x) => x.id === p2b.planBaslikId), "boş kalan yayın başlığı plandan kalktı");
  ok(d.hareketler.some((h) => h.tip === "paketIptal" && h.paketId === p2.id && h.veri?.kime === mu), "muhabire bildirim");
  ok((await p.locator(`[data-ozel-icerik="${p2.id}"]`).count()) === 0, "listeden kalktı");
  ok((await p.locator(`[data-ozel-icerik="${p1.id}"] [data-ozel-icerik-geri-al]`).count()) === 1, "öbür içerikte geri alma düğmesi");

  // Yayın günü TBC: görevlendirilir, hiçbir planda değil; sonradan gün verilince o günün planına, TBC'ye dönünce plandan çıkar.
  await git("#/ozel/oz-p");
  await p.click('[data-ozel-sekme="icerik"]');
  await p.waitForTimeout(400);
  await p.click("[data-ozel-icerik-ekle]");
  const f = p.locator("[data-ozel-icerik-formu]");
  await f.waitFor();
  await f.locator("select").first().selectOption(mu);
  await f.locator("[data-ozel-icerik-baslik]").fill("تقرير بلا يوم");
  await f.locator("[data-ozel-yayin-tbc] input").check();
  ok((await f.locator("input[data-ozel-yayin-gunu]").count()) === 0, "TBC seçilince gün alanı gizli");
  await f.locator(".form-alt button.dugme:not(.dugme-ikincil)").last().click();
  await p.waitForTimeout(500);
  d = await durum();
  const pt = d.paketler.find((x) => x.baslik === "تقرير بلا يوم");
  ok(!!pt && !pt.yayinGunu && !pt.planId && pt.durum === "onaylandi", "TBC içerik görevlendirildi, planda değil");
  ok((await p.locator(`[data-ozel-icerikler=""] [data-ozel-icerik="${pt.id}"]`).count()) === 1, "kart 'Yayın günü · TBC' grubunda");
  await p.click('[data-ozel-sekme="icerik"]');
  await p.waitForTimeout(400);
  await p.locator(`[data-ozel-icerik="${pt.id}"] [data-ozel-yayin-gunu-ac]`).click();
  await p.locator("[data-ozel-yayin-gunu-sec]").selectOption(YARIN);
  await p.locator("[data-ozel-yayin-gunu-formu] .form-alt button.dugme:not(.dugme-ikincil)").last().click();
  await p.waitForTimeout(400);
  d = await durum();
  let pt2 = d.paketler.find((x) => x.id === pt.id);
  ok(pt2.yayinGunu === YARIN && pt2.planId === plan.id, "gün verilince o günün planına girdi");
  ok(d.hareketler.some((h) => h.tip === "paketTeslimGunu" && h.paketId === pt.id && h.veri?.yayin && h.veri?.kime === mu), "muhabire yayın günü bildirimi");
  await p.locator(`[data-ozel-icerik="${pt.id}"] [data-ozel-yayin-gunu-ac]`).click();
  await p.locator("[data-ozel-yayin-gunu-sec]").selectOption("");
  await p.locator("[data-ozel-yayin-gunu-formu] .form-alt button.dugme:not(.dugme-ikincil)").last().click();
  await p.waitForTimeout(400);
  d = await durum();
  pt2 = d.paketler.find((x) => x.id === pt.id);
  ok(!pt2.yayinGunu && !pt2.planId, "TBC'ye dönünce plandan çıktı");

  // Bitmiş içerikte de yayın günü değişir (kullanıcı): plana yazılıp yayına giremeyen içeriğe yeniden gün.
  // Teslim günü kaydı kalır, muhabire teslim bildirimi gitmez; "yayınlandı" sayılmışsa iz kalkar.
  await p.evaluate(([k, id, gun]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const x = d.paketler.find((y) => y.id === id);
    x.durum = "tamamlandi"; x.sonTarih = gun; x.yayinlandi = { ozelId: "oz-p", tarih: gun };
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K, pt.id, YARIN]);
  await git("#/ozel/oz-p");
  await p.click('[data-ozel-sekme="icerik"]');
  await p.waitForTimeout(400);
  ok((await p.locator(`[data-ozel-icerik="${pt.id}"] [data-ozel-yayin-gunu-ac]`).count()) === 1, "bitmiş içerikte de Yayın gününü belirle");
  const bildirimOnce = d.hareketler.filter((h) => h.tip === "paketTeslimGunu" && h.paketId === pt.id && h.veri?.kime).length;
  await p.locator(`[data-ozel-icerik="${pt.id}"] [data-ozel-yayin-gunu-ac]`).click();
  await p.locator("[data-ozel-yayin-gunu-sec]").selectOption(SONRA);
  await p.locator("[data-ozel-yayin-gunu-formu] .form-alt button.dugme:not(.dugme-ikincil)").last().click();
  await p.waitForTimeout(400);
  d = await durum();
  pt2 = d.paketler.find((x) => x.id === pt.id);
  ok(pt2.yayinGunu === SONRA && pt2.planId === d.planlar.find((x) => x.tarih === SONRA)?.id || (pt2.yayinGunu === SONRA && !d.planlar.some((x) => x.tarih === SONRA)), "bitmiş içerik yeni günde: " + pt2.yayinGunu);
  ok(pt2.sonTarih === YARIN && pt2.durum === "tamamlandi" && !pt2.yayinlandi, "teslim kaydı yerinde, yayınlandı izi kalktı");
  ok(d.hareketler.filter((h) => h.tip === "paketTeslimGunu" && h.paketId === pt.id && h.veri?.kime).length === bildirimOnce, "bitmiş içerikte muhabire teslim bildirimi yok");

  ok(hatalar.length === 0, "sayfa hatası yok" + (hatalar.length ? ": " + hatalar.join(" | ") : ""));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
