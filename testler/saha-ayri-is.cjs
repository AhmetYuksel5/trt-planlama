// Saha görevinde kabul edilen her paket ayrı iş ve ayrı görevlendirme (kullanıcı): Stok kesinleşince açılır, kendi
// masası ve türüyle; ek masraflar yalnız ilk giden postada kalem kalem, öbürlerinde görevin kapsamında diye atıf;
// masraf bir kez sayılır; kararsız paket Stok'ta görünür kalır, sonradan kabul edilince işi açılır.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  p.setDefaultTimeout(8000);
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(900); };
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const ID = "o-ayri";
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/stok/teklifler");
  const hafta = await p.locator("[data-stok-hafta]").getAttribute("data-stok-hafta");
  await p.evaluate(({ k, hafta, ID }) => {
    const g = (n) => { const t = new Date(hafta + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
    const d = JSON.parse(localStorage.getItem(k));
    const onay = { kisiId: "pl1", zaman: new Date().toISOString() };
    d.kisiler = d.kisiler.map((x) => (x.id === "mu2" ? { ...x, eposta: "muhabir@kurgu.example" } : x));
    const z = new Date().toISOString();
    // Haftada karar bekleyen başka günsüz kalem kesinleşmeyi tutmasın.
    const h = d.haftalik.find((x) => x.baslangic === hafta);
    h.kalemler = h.kalemler.filter((x) => x.tarih);
    d.oneriler.push({ id: ID, muhabirId: "mu2", ulke: "turkiye", haberBasligi: "مهمة", gelisme: "مجموعة تقارير", paketBasligi: "مهمة في الشمال", tur: "haber", bicim: "pkg", sahaGerekli: true, zaman: z, kanal: "sistem", durum: "yeni", hafta, teslimTahmini: g(2),
      masraflar: [{ id: "ms1", tur: "konaklama", tutar: 400, para: "USD", gunluk: 100, gun: 4, kisiId: "mu2", zaman: z }, { id: "ms2", tur: "ulasim", tutar: 80, para: "USD", kisiId: "mu2", zaman: z }],
      saha: { mekan: "بلدة جبلية", uzaklikKm: 300, baslangic: g(1), bitis: g(4), paketler: [
        { strap: "تقرير رياضي", islemeFikri: "سوق البلدة", tur: "spor", onay }, { strap: "تقرير طويل", gelisme: "حياة السكان", tur: "feature", bicim: "longPkg", onay },
        { strap: "تقرير إخباري", onay }, { strap: "تقرير مرفوض", ret: { kisiId: "pl1", zaman: z } }, { strap: "تقرير بلا قرار" } ] } });
    const prg = d.programlar.find((x) => !x.pasif).id;
    d.geriBildirimSablonlari = [...(d.geriBildirimSablonlari ?? []).filter((x) => x.id !== "takdir-bildirimi"), { id: "takdir-bildirimi", ad: "PKG", konu: "{strap}", govde: "{strap}", cc: "", bcc: "", kollar: { spor: { cc: "spor@kurgu.example", bcc: "" }, program: { cc: "program@kurgu.example", bcc: "" } }, programlar: { [prg]: { cc: "prg@kurgu.example", bcc: "" } } }];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, { k: K, hafta, ID });
  const isler = async () => (await veri()).paketler.filter((x) => x.oneriId === ID).sort((a, b) => a.sahaNo - b.sahaNo);
  const saha = async () => (await veri()).oneriler.find((x) => x.id === ID).saha.paketler;

  await git("#/stok/teklifler");
  await p.locator("[data-stok-toplanti]").click(); await p.waitForTimeout(400);
  await p.locator(`[data-tablo-satir="o-${ID}"] [data-tablo-karar="kabul"]`).click(); await p.waitForTimeout(400);
  ok((await isler()).length === 0, "kesinleşmeden iş açılmaz");
  await p.locator("[data-stok-kesinlestir]").click(); await p.waitForTimeout(300);
  await p.locator("[data-gozden-kesinlestir]").click(); await p.waitForTimeout(700);
  let l = await isler();
  ok(l.length === 3 && l.map((x) => x.sahaNo).join() === "1,2,3", "kabul edilen üç paket üç ayrı iş (masası Haber olan görev de kesinleşti)");
  ok(l.map((x) => x.tur + "/" + x.bicim).join() === "spor/pkg,feature/longPkg,haber/pkg", "her iş kendi masası ve türüyle: " + l.map((x) => x.tur + "/" + x.bicim));
  ok(l[0].baslik === "تقرير رياضي" && l[1].baslik === "تقرير طويل" && l.every((x) => x.muhabirId === "mu2" && x.yer === "بلدة جبلية" && x.durum === "onaylandi"), "başlık paketin, muhabir ve yer görevin");
  ok(l.filter((x) => x.masraflar?.length).length === 1, "masraf tek işte");
  ok((await saha()).slice(0, 3).every((x, i) => x.paketId === l[i].id), "öneride her paket işine bağlı");

  // Görevlendirme listesi kesinleşince açık: üç satır, ilk önizlemede masraf, ikincide atıf.
  const liste = p.locator("[data-takdir-listesi]");
  ok((await liste.locator("[data-takdir-paket]").count()) === 3, "görevlendirme listesinde üç ayrı posta");
  const onizle = async (id) => {
    const s = liste.locator(`[data-takdir-paket="${id}"]`);
    await s.locator("[data-takdir-onizle]").click(); await p.waitForTimeout(900);
    const m = await s.evaluate((x) => x.innerText + [...x.querySelectorAll("textarea,input")].map((y) => y.value).join("\n"));
    await s.locator("[data-takdir-onizle]").click(); await p.waitForTimeout(150);
    return m;
  };
  const ATIF = "ضمن المهمة الميدانية المذكورة";
  const satirTablo = async (id) => { const s = liste.locator(`[data-takdir-paket="${id}"]`); await s.locator("[data-takdir-onizle]").click(); await p.waitForTimeout(900); const r = { tablo: await s.locator("[data-takdir-tablo]").count(), jiha: await s.locator('[data-posta-hucre="jiha"]').innerText().catch(() => ""), cc: await s.locator("[data-takdir-onizleme-cc]").innerText().catch(() => ""), program: await s.locator("[data-takdir-program]").count() }; return { ...r, kapat: async () => { await s.locator("[data-takdir-onizle]").click(); await p.waitForTimeout(150); } }; };
  const m1 = await onizle(l[0].id), m2 = await onizle(l[1].id);
  ok(m1.includes("400") && m1.includes("80") && !m1.includes(ATIF), "ilk postada masraf kalem kalem");
  ok(m2.includes(ATIF) && !m2.includes("400"), "ikinci postada yalnız atıf");
  if (process.env.EKRAN) { await liste.locator(`[data-takdir-paket="${l[0].id}"] [data-takdir-onizle]`).click(); await p.waitForTimeout(800); await p.screenshot({ path: `${process.env.EKRAN}/ayri-1.png` }); await liste.locator(`[data-takdir-paket="${l[0].id}"] [data-takdir-onizle]`).click(); }
  // Öbür stok postaları gibi tablolu; CC paketin masasından (kullanıcı).
  const t1 = await satirTablo(l[0].id); await t1.kapat();
  ok(t1.tablo === 1 && t1.jiha.includes("الرياضة"), "posta tablolu, yayın yeri paketin masası: " + t1.jiha);
  ok(t1.cc.includes("spor@kurgu.example") && !t1.cc.includes("program@kurgu.example"), "CC paketin masasının: " + t1.cc);
  // Yalnız ikincisi seçilirse ilk giden o: masraf onda, sonrakilerde atıf (hangisi önce giderse).
  for (const i of [0, 2]) await liste.locator(`[data-takdir-paket="${l[i].id}"] [data-takdir-secim]`).uncheck();
  ok((await onizle(l[1].id)).includes("400"), "yalnız o seçilince masraf onda");
  await p.locator("[data-takdir-gonder]").click(); await p.waitForTimeout(600);
  l = await isler();
  ok(l[1].takdirBildirimi?.metin.includes("400") && !l[0].takdirBildirimi && !l[2].takdirBildirimi, "yalnız onun postası gitti, masraflı");
  for (const i of [0, 2]) await liste.locator(`[data-takdir-paket="${l[i].id}"] [data-takdir-secim]`).check();
  await p.locator("[data-takdir-gonder]").click(); await p.waitForTimeout(700);
  l = await isler();
  ok([0, 2].every((i) => l[i].takdirBildirimi?.metin.includes(ATIF) && !l[i].takdirBildirimi.metin.includes("400") && l[i].takdirBildirimi.metin.includes("بلدة جبلية")), "sonrakiler atıflı, görevin yeri yazılı");
  await p.keyboard.press("Escape"); await p.waitForTimeout(300);

  // Kararsız paket: görev Stok'ta kalır; sonradan kabul edilince işi hemen açılır, geri alınınca iptal.
  await git("#/stok/teklifler");
  const s5 = p.locator(`[data-tablo-satir="o-${ID}~5"]`);
  ok((await s5.count()) === 1, "kararı verilmemiş paket Stok'ta görünür kaldı");
  await s5.locator('[data-tablo-hucre="muhabir"]').click();
  await s5.locator("[data-st-saha-islem]").click(); await p.waitForTimeout(200);
  await p.locator("[data-saha-kabul]").click(); await p.waitForTimeout(400);
  l = await isler();
  ok(l.length === 4 && l[3].sahaNo === 5 && l[3].baslik === "تقرير بلا قرار" && !l[3].masraflar?.length, "sonradan kabul: işi hemen açıldı, masrafsız");
  const pen = p.locator("[data-saha-paket-penceresi]");
  await pen.locator("[data-saha-masa]").selectOption("program"); await p.waitForTimeout(300);
  ok((await isler())[3].tur === "program", "masası değişince işi de değişti");
  const [prg] = (await veri()).programlar.filter((x) => !x.pasif);
  // Programlar'da hangi program: postada da pencerede de seçilir; CC ve yayın yeri o programın.
  await p.keyboard.press("Escape"); await p.waitForTimeout(300);
  await p.locator("[data-stok-gorevlendirme]").click(); await p.waitForTimeout(500);
  const t5 = await satirTablo(l[3].id);
  ok(t5.program === 1, "program seçilmemişken postada soruluyor");
  await liste.locator(`[data-takdir-paket="${l[3].id}"] [data-takdir-program] select`).selectOption(prg.id); await p.waitForTimeout(500);
  await t5.kapat();
  const t6 = await satirTablo(l[3].id); await t6.kapat();
  ok(t6.jiha.includes(prg.ad) && t6.cc.includes("prg@kurgu.example") && (await saha())[4].programId === prg.id, `seçilen program postada: ${t6.jiha} · ${t6.cc}`);
  if (process.env.EKRAN) { await liste.locator(`[data-takdir-paket="${l[3].id}"] [data-takdir-onizle]`).click(); await p.waitForTimeout(900); await p.screenshot({ path: `${process.env.EKRAN}/ayri-2.png` }); }
  await p.keyboard.press("Escape"); await p.waitForTimeout(300);
  await s5.locator('[data-tablo-hucre="muhabir"]').click().catch(() => {});
  await git("#/oneriler/" + ID);
  await p.locator('[data-saha-islem="5"]').first().click(); await p.waitForTimeout(300);
  ok((await pen.locator("[data-saha-program]").inputValue()) === prg.id, "pencerede de programı seçili");
  await p.locator("[data-saha-kabul]").click(); await p.waitForTimeout(300);
  ok((await isler())[3].durum === "iptal", "kabul geri alınınca işi iptal");
  await p.locator("[data-saha-kabul]").click(); await p.waitForTimeout(300);
  l = await isler();
  ok(l.filter((x) => x.durum !== "iptal").length === 4, "yeniden kabul: yeni iş açıldı");
  await git("#/stok/teklifler");
  ok((await p.locator(`[data-tablo-satir^="o-${ID}"]`).count()) === 0, "her paketin kararı verilince görev tablodan çıktı, işler kendi yerinde");

  // Öneri düzenlenince işler ezilmez.
  await git("#/oneriler/" + ID);
  await p.locator('[data-saha-duzenle="1"]').first().click();
  await p.locator('[data-saha-duzen="1"] [data-saha-strap]').fill("تقرير رياضي معدل");
  await p.locator('[data-saha-duzen="1"] [data-saha-kaydet]').click(); await p.waitForTimeout(300);
  l = await isler();
  ok(l[0].baslik === "تقرير رياضي معدل" && l[1].baslik === "تقرير طويل", "paketin düzeltmesi yalnız kendi işine geçti");

  // Muhabir ve iş sayfası; telefonda taşma yok.
  await p.setViewportSize({ width: 390, height: 844 });
  for (const dil of ["tr", "ar"]) {
    await p.evaluate((x) => { localStorage.setItem("trt-planlama-dil", x); localStorage.setItem("trt-planlama-oturum", "mu2"); }, dil);
    await git("#/oneriler");
    const t1 = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(t1 <= 0, `${dil}: muhabirin Önerilerim'i taşmıyor`);
    await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "pl1"));
    await git("#/paketler/" + l[1].id);
    ok((await p.locator("main").innerText()).includes("تقرير طويل") && (await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `${dil}: işin sayfası açılıyor, taşmıyor`);
  }
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
