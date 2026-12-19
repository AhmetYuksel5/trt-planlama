// Paket sayfasındaki görevlendirme postası (kullanıcı: Weekly'de şartlı kabul edilip sonra kabul edilen,
// Programlar için görevlendirilen paketin postası hiçbir yerden gönderilemiyordu; paket sayfası tek yer,
// Programlar'ın ayrı şablonu var). Şartlı paket kabul edilince bildirimde postaya götüren düğme.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1000); };
  const veri = () => p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/paketler");

  // İki Programlar paketi: biri onaylı (Weekly'den, plansız), öbürü şartlı kabul bekliyor.
  const ids = await p.evaluate(() => {
    const k = "trt-planlama-v25", d = JSON.parse(localStorage.getItem(k));
    const muhabir = d.kisiler.find((x) => x.birim === "muhabir" && (x.kurumEposta || x.eposta) && !x.pasif);
    const program = (d.programlar || [])[0];
    const aday = d.paketler.filter((x) => !x.ozelId && x.durum !== "iptal").slice(0, 2);
    const ortak = { tur: "program", masaTakibi: "program", stok: undefined, planId: undefined, planBaslikId: undefined, muhabirId: muhabir.id, muhabirTbc: undefined, takdirBildirimi: undefined, uretim: undefined, adim: undefined, isaret: undefined, yayinlandi: undefined, ozelId: undefined, gorev: undefined, sonTarih: "2026-11-25", programBolumu: program ? { programId: program.id, tarih: "2026-11-25" } : undefined };
    Object.assign(aday[0], ortak, { durum: "onaylandi", baslik: "تقرير البرنامج للتجربة", kosul: undefined, masraflar: [{ id: "ms-t1", tur: "ulasim", tutar: 250, para: "USD" }] });
    Object.assign(aday[1], ortak, { durum: "taslak", baslik: "تقرير مشروط للتجربة", kosul: "قبل الخميس", programBolumu: undefined });
    // Programın CC'si Stok görevlendirmesi şablonunda kayıtlı (kullanıcı: kayıtlı olduğu halde CC'ye eklenmemişti).
    if (program) d.geriBildirimSablonlari = [...(d.geriBildirimSablonlari || []).filter((x) => x.id !== "stok-gorev"), { id: "stok-gorev", ad: "Stok görevlendirmesi", konu: "{strap}", govde: "{strap}", cc: "", bcc: "", programlar: { [program.id]: { cc: "programmasasi@ornek.test", bcc: "" } } }];
    localStorage.setItem(k, JSON.stringify(d));
    return { a: aday[0].id, s: aday[1].id, program: program?.ad ?? "" };
  });

  // 1. Onaylı Programlar paketi: düğme, Programlar şablonu seçili ve dolu
  await git(`#/paketler/${ids.a}`);
  // Bildir paket sayfasının "İşlemler" menüsünde (kullanıcı: dört düğme tek menüde).
  const menu = () => p.click("[data-paket-islemler] .acilir-kap > button");
  await menu();
  const dugme = p.locator("[data-gorev-postasi]");
  ok((await dugme.getAttribute("data-gorev-postasi")) === "yok", "paket sayfasında görevlendirme postası, gitmemiş");
  await dugme.click(); await p.waitForTimeout(400);
  const dlg = p.locator("dialog[open]").last();
  ok((await dlg.locator('[data-posta-sablon="gorev-program"][aria-pressed="true"]').count()) === 1, "Programlar şablonu seçili açıldı");
  const konu = await dlg.locator("[data-posta-yeni-konu]").inputValue();
  const metin = await dlg.locator("[data-posta-yeni-metin]").inputValue();
  ok(konu.includes("تكليف تقرير لبرنامج") && konu.includes("تقرير البرنامج للتجربة"), "konu programın şablonundan: " + konu);
  ok(metin.startsWith("الزميل العزيز") && metin.includes("موعد التسليم: 25 نوفمبر 2026") && (!ids.program || metin.includes(`«${ids.program}»`)), "metin: hitap, program ve teslim");
  ok(metin.includes("لن يتم قبول أي تقرير دون إرسال الصور الثابتة"), "kurumun notu metinde");
  // Masraf her görev postasında (kullanıcı: masraf belirtilen paketin masraf miktarı postada her türlü yazılsın).
  ok(metin.includes("تكاليف إضافية") && metin.includes("USD\u00a0250"), "masraf postada: " + (metin.split("تكاليف إضافية")[1] ?? "").slice(0, 40));
  ok(!ids.program || (await dlg.locator('[data-posta-adres="cc"] [data-posta-cip="programmasasi@ornek.test"]').count()) === 1, "Programlar görevinde programın kayıtlı CC'si");
  ok((await dlg.locator("[data-posta-sablon-duzenle]").count()) === 1, "şablon pencereden düzenlenir");
  await dlg.locator("[data-posta-yeni-gonder]").click(); await p.waitForTimeout(600);
  let d = await veri();
  ok(!!d.paketler.find((x) => x.id === ids.a).takdirBildirimi?.konu?.includes("لبرنامج"), "iz pakette, gönderilen konuyla");
  await menu();
  ok((await p.locator("[data-gorev-postasi]").getAttribute("data-gorev-postasi")) === "gitti", "düğme gitti");

  // 2. Şartlı paket: kabul edilene dek düğme yok; kabulün bildiriminden postaya
  await git(`#/paketler/${ids.s}`);
  if (await p.locator("[data-paket-islemler]").count()) await menu();
  ok((await p.locator("[data-gorev-postasi]").count()) === 0, "şartlı (taslak) pakette düğme yok");
  await git("#/paketler");
  const kabul = p.locator("[data-sartli-kabul]").first();
  ok((await kabul.count()) === 1, "şartlı kabul bekleyenlerde paket");
  await kabul.click(); await p.waitForTimeout(500);
  const eylem = p.locator(".bildiri .bildiri-eylem");
  ok((await eylem.innerText()).includes("Görevlendirme postası"), "kabulün bildiriminde postaya götüren düğme");
  await eylem.click(); await p.waitForTimeout(1200);
  ok(p.url().includes(`#/paketler/${ids.s}`), "paketin sayfasına gitti");
  ok((await p.locator('dialog[open] [data-posta-sablon="gorev-program"][aria-pressed="true"]').count()) === 1, "posta penceresi şablonla açık");

  // 3. Ayarlar'da Programlar görevinin şablonu
  await git("#/ayarlar");
  ok((await p.locator('[data-gb-sablonu="program-gorev"]').count()) === 1, "Ayarlar'da Programlar görevi şablonu");

  ok(!hatalar.length, "sayfa hatası yok" + (hatalar.length ? ": " + hatalar[0] : ""));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
