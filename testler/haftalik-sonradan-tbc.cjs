// Kesinleşmiş haftaya sonradan eklenen karar gerektirmeyen kalem (kullanıcı: Weekly'de TBC bırakılan paket Next Day'e
// gelmiyordu, Weekly'de değiştirilen de yansımıyordu). "PKG … TBC" notu ve paketsiz gelişme kesinleştirmede kendiliğinden
// karar alıyordu, sonradan eklenen "bekliyor"da takılıp Next Day'e hiç geçmiyordu. Artık kaydedilince kararını alıp
// günün açık planına geçer (PKG PROPOSAL, Strap ve muhabir TBC), orada Strap ve muhabir atanır; takılı kalmış eski
// kalem sistemin açılış işinde kurtarılır.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1300); };
  const oku = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-tasarim", "eski"); });
  await git("#/haftalik");
  // Kesinleşmiş hafta, ilk günün planı açık; günde bir dosya, takılı kalmış eski bir "PKG … TBC" kalemi.
  const ids = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik[0];
    h.durum = "kesinlesti";
    h.stokDurum = "hazirlik";
    const gun = h.baslangic;
    const bas = d.basliklar[0];
    h.kalemler = [
      { id: "tk-eski", karar: "bekliyor", tarih: gun, tur: "haber", yer: "إسطنبول", metin: "تطور قديم عالق", bicimler: ["pkg"], muhabirler: [], muhabirTbc: true, paketIstendi: true, baslikId: bas.id },
    ];
    d.planlar = d.planlar.filter((x) => x.tarih !== gun);
    d.planlar.push({ id: "nd-st", tarih: gun, durum: "taslak", ekip: [], gorevlendirmeler: [], hazirPaketler: [], basliklar: [], olusturan: "pl1", olusturma: new Date().toISOString() });
    const mu = d.kisiler.find((x) => x.birim === "muhabir" && !x.pasif);
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { hid: h.id, gun, mu: mu.id, plan: "nd-st" };
  }, K);
  const kalem = (d, id) => d.haftalik.find((x) => x.id === ids.hid).kalemler.find((x) => x.id === id);
  const metinle = (d, m) => d.haftalik.find((x) => x.id === ids.hid).kalemler.find((x) => x.metin === m);

  // 1. Takılı kalmış eski kalem açılışta kararını alıp Next Day'e geçer
  await git("#/haftalik/" + ids.hid);
  let d = await oku();
  const eski = kalem(d, "tk-eski");
  ok(eski.karar === "nextday" && eski.aktarim?.planId === ids.plan, "takılı kalem açılışta Next Day'e geçti: " + eski.karar);
  const pe = d.paketler.find((x) => x.haftalikKalemId === "tk-eski");
  ok(pe && pe.durum === "degerlendiriliyor" && pe.baslik === "TBC" && pe.muhabirTbc, "PKG PROPOSAL, Strap ve muhabir TBC");

  // 2. Kesinleşmiş haftaya planlamacı PKG TBC ve TBC'li gelişme ekler; ikisi de hemen plana geçer
  const formAc = async () => {
    await git("#/haftalik/" + ids.hid);
    await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
    await p.locator(`section.gun-blogu[data-hf-gun="${ids.gun}"] .ekle-yanyana button`, { hasText: "Kalem ekle" }).first().click();
    return p.locator(".gun-blogu .form-kutu").first();
  };
  const kaydet = async (form) => { await form.locator(".form-alt button.dugme:not(.dugme-ikincil), button.dugme:has-text('Kaydet')").last().click(); await p.waitForTimeout(600); };
  let form = await formAc();
  await form.locator("textarea").first().fill("تطور لاحق يحتاج تقريرا");
  await form.locator("[data-kalem-paket-iste]").click();
  await kaydet(form);
  form = await formAc();
  await form.locator("textarea").first().fill("تطور لاحق بلا تقرير");
  await p.evaluate(() => document.querySelectorAll("[data-form-ayrintilari]").forEach((x) => (x.open = true)));
  await form.locator("select:has([data-tbc-secenek])").first().selectOption("__tbc");
  await kaydet(form);
  d = await oku();
  const yp = metinle(d, "تطور لاحق يحتاج تقريرا");
  const yg = metinle(d, "تطور لاحق بلا تقرير");
  ok(yp && yp.karar === "nextday" && yp.aktarim?.paketId, "sonradan PKG TBC: Next Day'de karar, plana geçti");
  ok(yg && yg.karar === "kabul" && yg.aktarim?.planId === ids.plan, "sonradan gelişme: kabul, plana geçti");
  ok(d.gelismeler.some((g) => g.haftalikKalemId === yg.id && g.planId === ids.plan), "gelişme Next Day planında");
  const pl = d.planlar.find((x) => x.id === ids.plan);
  ok(pl.basliklar.some((x) => x.muhabirTbc), "başlığın muhabiri TBC");

  // 3. Weekly'de artık kilitli (yeri Next Day); Next Day'de Strap ve muhabir atanır, kalıcı
  await git("#/haftalik/" + ids.hid);
  await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  ok((await p.locator(`[data-kalem="${yp.id}"]`).count()) === 1 && (await p.locator(`[data-kalem="${yp.id}"] button[aria-label="Düzenle"], [data-kalem="${yp.id}"] button[title="Düzenle"]`).count()) === 0, "Weekly'de geçen kalem düzenlenmiyor");
  const pk = d.paketler.find((x) => x.haftalikKalemId === yp.id);
  await git("#/nextday/" + ids.plan);
  await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  ok((await p.locator(`[data-nd-basliksiz-paket="${pk.id}"]`).count()) === 1, "dosyasız kalemin paketi متابعات'ta");
  const satir = p.locator(`[data-nd-basliksiz-paket="${pk.id}"] .kayit`).first();
  ok((await satir.innerText()).includes("TBC"), "satırda Strap ve muhabir TBC görünüyor");
  await satir.locator('button[aria-label="Düzenle"], button[title="Düzenle"]').first().click(); await p.waitForTimeout(300);
  const pf = p.locator(".form-kutu:has([data-paket-strap])").first();
  await pf.locator("[data-paket-strap]").fill("تقرير عن التطور");
  await pf.locator(".muhabir-sutunu select").first().selectOption(ids.mu);
  await pf.locator(".form-alt button.dugme:not(.dugme-ikincil)").last().click(); await p.waitForTimeout(600);
  await git("#/nextday/" + ids.plan);
  d = await oku();
  const pk2 = d.paketler.find((x) => x.id === pk.id);
  ok(pk2.baslik === "تقرير عن التطور" && pk2.muhabirId === ids.mu && !pk2.muhabirTbc, "Next Day'de Strap ve muhabir atandı, yenileyince duruyor");
  ok(kalem(d, yp.id).karar === "nextday" && d.paketler.filter((x) => x.haftalikKalemId === yp.id).length === 1, "açılış işi paketi yeniden açmıyor");

  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
