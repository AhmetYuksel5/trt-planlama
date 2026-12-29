// Aylık plan: adım adım olay ekleme, belge, onay; Weekly'de "Aylık plandan" ve Özel yayın önerisi; 390 pikselde taşma
const { chromium } = require(process.env.PW);
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (x) => x.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(500); };
  const veri = () => p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  const kim = (id) => p.evaluate((x) => localStorage.setItem("trt-planlama-oturum", x), id);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); });
  await kim("pl1");
  await git("#/aylik");
  await p.locator("[data-ay-bolum='2'] [data-ay-olay]").first().waitFor();
  ok((await p.locator("[data-ay-bolum]").count()) === 3, "üç bölüm: ana kapsamlar, olaylar, görevlendirmeler");
  ok((await p.locator("[data-ay-bolum='1'] [data-ay-olay]").count()) === 1, "ana kapsam 1. bölümde");
  ok((await p.locator("[data-ay-bolum='2'] [data-ay-olay]").count()) === 4, "örnek ayın dört kaydı 2. bölümde");
  await p.click("[data-ay-ekle='olay']");
  await p.fill("[data-ay-baslik]", "مؤتمر المناخ");
  const d0 = await veri();
  const gun = d0.aylik[0].ay + "-20";
  await p.fill("[data-ay-tarih]", gun);
  await p.locator(".ay-duzen button", { hasText: "Önerilen kapsam ekle" }).click();
  await p.click("[data-ay-satir-ekle]");
  // Kategorilerde DEPLOYMENT yok; ekibin altında Deployment / Live / Package tikle (kullanıcı).
  ok((await p.locator(".ay-duzen .ay-etiketler").first().innerText()).includes("NEWS") && !(await p.locator(".ay-duzen .ay-etiketler").first().innerText()).includes("DEPLOYMENT"), "DEPLOYMENT kategorilerde değil");
  await p.locator("[data-ekip-tbc]").first().check();
  // Ekip özel yayındaki kutucuklarla: dış muhabir ve elle yazılıp eklenmemiş ad.
  await p.click("[data-ok-kutu='dis']");
  await p.locator("[data-ok-kisiler='dis'] [data-ok-kisi]").first().click();
  await p.click("[data-ozel-ekip-gorev-ekle]");
  const ikinci = p.locator("[data-ozel-ekip-satir='1']");
  await ikinci.locator("[data-ozel-ekip-gorev-sec]").selectOption("__diger");
  await ikinci.locator("[data-ozel-ekip-gorev]").fill("المخرج");
  await ikinci.locator("[data-ozel-ekip-kisi-ad]").fill("مخرج تجريبي");
  ok((await p.locator("[data-ay-gidis]").count()) === 0, "Deployment seçilmeden gidiş-dönüş yok");
  await p.check("[data-ay-is='deployment-dis']");
  await p.check("[data-ay-is='deployment-ic']");
  ok(!(await p.isChecked("[data-ay-is='deployment-dis']")), "yurt içi seçilince yurt dışı kalkıyor");
  await p.check("[data-ay-is='deployment-dis']");
  await p.check("[data-ay-is='live']");
  ok((await p.locator("[data-ay-isler]").innerText()).replace(/\s+/g, " ").trim() === "EXTERNAL DEPLOYMENT INTERNAL DEPLOYMENT LIVE PKG", "işler: External / Internal Deployment, Live, PKG");
  await p.fill("[data-ay-gidis]", gun);
  await p.locator(".ay-duzen button", { hasText: "Bağlantı" }).first().click();
  await p.locator("[data-ay-baglanti]").first().fill("https://ornek.example/bir");
  await p.click("[data-ay-baglanti-ekle]");
  await p.locator("[data-ay-baglanti]").nth(1).fill("https://ornek.example/iki");
  await p.click("[data-ay-kaydet]");
  await p.waitForTimeout(300);
  let d = await veri();
  const yeni = d.aylik.flatMap((a) => a.olaylar ?? []).find((o) => o.baslik === "مؤتمر المناخ");
  ok(yeni && yeni.tarih === gun && yeni.gunler[0]?.satirlar[0]?.tur === "pkg" && yeni.ekip.some((e) => e.gorev === "muhabir" && e.tbc) && yeni.ekip.some((e) => e.gorev === "muhabir" && e.kisiId) && yeni.ekip.some((e) => e.gorev === "المخرج" && e.ad === "مخرج تجريبي") && yeni.isler.join() === "deployment,live" && yeni.gorev?.gidis === gun && yeni.gorev.tur === "dis", "olay tek pencerede kaydedildi (kapsam, ekip TBC, görevlendirme) " + JSON.stringify(yeni));
  ok((await p.locator("[data-ay-bolum='3'] [data-ay-olay]").count()) === 3, "görevlendirme 3. bölümde");
  ok(JSON.stringify(yeni?.baglantilar) === JSON.stringify(["https://ornek.example/bir", "https://ornek.example/iki"]), "iki bağlantı kaydedildi");
  await p.click("[data-ay-ekle='gun']");
  await p.fill("[data-ay-baslik]", "يوم تجريبي");
  await p.fill("[data-ay-tarih]", d0.aylik[0].ay + "-21");
  await p.click("[data-ay-kaydet]");
  await p.waitForTimeout(300);
  d = await veri();
  ok(d.aylik.flatMap((a) => a.olaylar ?? []).some((o) => o.baslik === "يوم تجريبي" && o.tur === "gun"), "uluslararası gün kaydedildi");
  await p.click("[data-ay-gorunum='cikti']");
  ok((await p.locator("[data-ay-belge-olay]").count()) === 6, "çıktıda bütün olaylar");
  ok((await p.locator(`[data-ay-belge-olay="${yeni.id}"] [data-ay-belge-isler]`).innerText()).trim() === "EXTERNAL DEPLOYMENT / LIVE", "çıktıda işler ekibin altında");
  ok((await p.locator(`[data-ay-belge-olay="${yeni.id}"]`).innerText()).includes("المخرج : مخرج تجريبي"), "çıktıda serbest görev");
  ok((await p.locator(".ay-belge h1").innerText()).includes("الخطة الشهرية المتوقعة"), "belge başlığı kurumun Arapçasıyla");
  ok((await p.locator("[data-ay-gorev-tablosu]").evaluateAll((l) => l.map((x) => x.getAttribute("data-ay-gorev-tablosu")).join())) === "dis,ic", "yurt dışı ve yurt içi tabloları ayrı");
  ok((await p.locator(".ay-baglanti").allInnerTexts()).join("|") === "https://ornek.example/bir|https://ornek.example/iki", "çıktıda bağlantılar alt alta, ayrı satırda");
  await p.click("[data-ay-gorunum='plan']");
  // Weekly: bu haftaya düşen olay gündeme alınır
  const hedef = d.haftalik.filter((h) => h.durum !== "kesinlesti").find((h) => {
    const son = new Date(h.baslangic); son.setDate(son.getDate() + 6);
    const s = son.toISOString().slice(0, 10);
    return d.aylik[0].olaylar.some((o) => o.tarih <= s && (o.bitis || o.tarih) >= h.baslangic);
  });
  if (hedef) {
    await git("#/haftalik/" + hedef.id);
    ok((await p.locator("[data-aylik-plandan] li").count()) > 0, "Weekly'de 'Aylık plandan' bölümü");
    await p.evaluate(() => document.querySelector("[data-aylik-plandan]")?.closest("details")?.setAttribute("open", ""));
    const dg = p.locator("[data-aylik-gundeme]").first();
    const olayId = await dg.getAttribute("data-aylik-gundeme");
    await dg.click();
    await p.click("[data-aylik-onayla]");
    await p.waitForTimeout(300);
    d = await veri();
    const h2 = d.haftalik.find((h) => h.id === hedef.id);
    ok(h2.kalemler.some((k) => k.aylikOlayId === olayId), "olay haftanın gündemine kalem olarak girdi");
  } else ok(false, "örnekte aylık olaya denk gelen açık hafta yok");
  // Özel yayın önerisi
  await git("#/ozel");
  ok((await p.locator("[data-aylik-ozel] li").count()) === 1, "Özel yayında aylık plandan öneri");
  await p.locator("[data-aylik-ozel] button").click();
  await p.waitForTimeout(500);
  d = await veri();
  const oz = d.aylik[0].olaylar.find((o) => o.id === "ao-ozel");
  ok(oz.ozelId && d.ozel.some((x) => x.id === oz.ozelId), "öneri özel yayın olarak açıldı");
  // Onay
  // Onay Plan yetkilerinde (ayOnay): varsayılan Planlama yöneticisi
  await git("#/aylik");
  await p.click("[data-ay-onayla]");
  await p.waitForTimeout(300);
  d = await veri();
  ok(d.aylik[0].durum === "onayli", "aylık plan onaylandı");
  // Telefon
  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 900 });
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await kim("pl1");
    await git("#/aylik");
    const tasma = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(tasma <= 0, `390 pikselde taşma yok (${dil}) ${tasma}`);
  }
  await p.setViewportSize({ width: 390, height: 900 });
  await p.evaluate(() => localStorage.setItem("trt-planlama-dil", "tr"));
  await git("#/aylik");
  await p.click("[data-ay-geri-al]");
  await p.waitForTimeout(300);
  await p.click("[data-ay-bolum='2'] [data-ay-olay='ao-zirve']");
  const pt = await p.evaluate(() => Math.max(document.documentElement.scrollWidth - innerWidth, ...[...document.querySelectorAll("dialog[open] *")].map((e) => e.getBoundingClientRect().right - innerWidth)));
  ok((await p.locator("dialog[open]").count()) === 1 && pt <= 1, "telefonda düzenleme penceresi açık ve taşmıyor " + pt);
  await p.keyboard.press("Escape");
  await p.click("[data-ay-gorunum='cikti']");
  const ct = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(ct <= 0, "telefonda çıktı taşmıyor " + ct);
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
