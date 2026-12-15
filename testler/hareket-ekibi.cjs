// Ekipli görevlendirme (kullanıcı: özel yayının "Ekip ekle" düzeni muhabir görevlendirmesinde de olsun; gidilecek
// ülke ve şehrin adı da). Görev satırları, kutucuktan ve elle kişi, ülke seçilince şehir listesi o ülkenin; kayıt
// kayıtlı kişi başına bir hareket, aynı ekipId; yer "şehir، ülke"; düzenlemede kişi çıkınca kaydı gider; sil ekibi siler.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
const K = "trt-planlama-v25";

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1000); };
  const veri = () => p.evaluate((K) => JSON.parse(localStorage.getItem(K)), K);
  const tarihYaz = (sec, deger) => p.evaluate(([sec, deger]) => {
    const el = document.querySelector(sec);
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, deger);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }, [sec, deger]);

  await git("#/hareketler");
  const d0 = await veri();
  const yarin = [...d0.planlar].sort((a, x) => x.tarih.localeCompare(a.tarih))[0];
  await p.locator("[data-hareket-ekle]").click(); await p.waitForTimeout(300);
  const f = p.locator("dialog [data-hareket-formu]");
  ok(await f.locator("[data-ozel-ekip-satir]").count() === 1, "formda ekip satırı");
  ok(await f.locator(".form-alt button").last().isDisabled(), "kişi ve şehir yokken kaydet kapalı");

  // Ülke seçilince şehir listesi o ülkenin.
  await f.locator("[data-hareket-ulke]").selectOption("katar");
  const sehirler = await f.locator("[data-hareket-sehir] option").evaluateAll((l) => l.map((o) => o.value));
  ok(sehirler.includes("doha") && !sehirler.includes("beyrut"), "şehir listesi ülkenin: " + sehirler.join(","));
  await f.locator("[data-hareket-sehir]").selectOption("doha");

  // 1. satır (المراسلون): dış muhabir kutucuğundan bir kişi ve elle bir ad.
  await f.locator("[data-ozel-ekip-satir='0'] [data-ok-kutu]").first().click();
  const k1 = await f.locator("[data-ozel-ekip-satir='0'] [data-ok-kisi]").first().getAttribute("data-ok-kisi");
  await f.locator("[data-ozel-ekip-satir='0'] [data-ok-kisi]").first().click();
  await f.locator("[data-ozel-ekip-satir='0'] [data-ozel-ekip-kisi-ad]").fill("مصور مستقل");
  await f.locator("[data-ozel-ekip-satir='0'] [data-ozel-ekip-elle]").click();
  // 2. satır: başka görev, başka kutucuktan bir kişi.
  await f.locator("[data-ozel-ekip-gorev-ekle]").click();
  await f.locator("[data-ozel-ekip-satir='1'] [data-ozel-ekip-gorev-sec]").selectOption({ index: 1 });
  const gorev2 = await f.locator("[data-ozel-ekip-satir='1'] [data-ozel-ekip-gorev-sec]").inputValue();
  await f.locator("[data-ozel-ekip-satir='1'] [data-ok-kutu]").last().click();
  const k2 = await f.locator("[data-ozel-ekip-satir='1'] [data-ok-kisi]").first().getAttribute("data-ok-kisi");
  await f.locator("[data-ozel-ekip-satir='1'] [data-ok-kisi]").first().click();
  await tarihYaz("dialog [data-hareket-baslangic]", yarin.tarih);
  await tarihYaz("dialog [data-hareket-bitis]", yarin.tarih);
  ok((await f.locator("[data-hareket-yer-ozet]").innerText()).includes("الدوحة، قطر"), "formda yer şehir، ülke");
  await f.locator(".form-alt button").last().click(); await p.waitForTimeout(400);

  let d = await veri();
  const grup = d.gorevlendirmeler.filter((g) => g.kisiId === k1 || g.kisiId === k2).filter((g) => g.ekipId);
  ok(grup.length === 2 && grup[0].ekipId === grup[1].ekipId, "kayıtlı kişi başına hareket, aynı ekip");
  const g1 = grup.find((g) => g.kisiId === k1), g2 = grup.find((g) => g.kisiId === k2);
  ok(g1 && g1.yer === "الدوحة، قطر" && g1.ulke === "katar" && g1.sehir === "doha", "yer, ülke ve şehir kayıtta");
  ok(g1 && g1.gorev === "المراسلون" && g2 && g2.gorev === gorev2, "kişinin görevi kayıtta");
  ok(g1 && (g1.ekipElle || []).some((x) => x.ad === "مصور مستقل"), "elle yazılan ad ekipte");
  const pl = d.planlar.find((x) => x.id === yarin.id);
  ok(pl.gorevlendirmeler.includes(g1.id) && pl.gorevlendirmeler.includes(g2.id), "ikisi de gününün planında");

  // Düzenle: ekip satırlarıyla açılır; ikinci kişiyi çıkar, kaydı gider, ilkinin kimliği kalır.
  await git("#/hareketler");
  await p.locator(`[data-hareket="${g1.id}"] button[aria-label="Hareketi düzenle"]`).click(); await p.waitForTimeout(300);
  ok(await f.locator("[data-ozel-ekip-satir]").count() === 2, "düzenlemede iki görev satırı");
  ok(await f.locator("[data-hareket-sehir]").inputValue() === "doha", "şehir seçili açılıyor");
  await f.locator(`[data-ozel-ekip-satir='1'] [data-ozel-ekip-secili="${k2}"] button`).click();
  await f.locator(".form-alt button").last().click(); await p.waitForTimeout(400);
  d = await veri();
  ok(!d.gorevlendirmeler.some((g) => g.id === g2.id), "çıkarılan kişinin hareketi silindi");
  ok(d.gorevlendirmeler.some((g) => g.id === g1.id), "kalanın kaydı yerinde");
  ok(!d.planlar.find((x) => x.id === yarin.id).gorevlendirmeler.includes(g2.id), "silinen plandan da çıktı");

  // Sil: ekibin hepsi.
  await p.locator(`[data-hareket="${g1.id}"] button[aria-label="Hareketi düzenle"]`).click(); await p.waitForTimeout(300);
  await f.locator("[data-hareket-sil]").click(); await p.waitForTimeout(400);
  d = await veri();
  ok(!d.gorevlendirmeler.some((g) => g.ekipId === g1.ekipId), "ekip silindi");

  // Telefon: kutucuk açıkken 390 px taşma yok.
  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 840 });
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await git("#/hareketler");
    await p.locator("[data-hareket-ekle]").click(); await p.waitForTimeout(300);
    await f.locator("[data-ok-kutu]").first().click(); await p.waitForTimeout(200);
    const t = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(t <= 1, `390px taşma (${dil}): ${t}`);
  }
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
