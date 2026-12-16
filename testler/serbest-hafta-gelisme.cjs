// Weekly serbest belgesinde PKG gelişmeye bağlanır (kullanıcı: Next Day'in başlık modülü gibi; klasikte sürükleyip
// gelişmenin altına bırakmak): metinsiz PKG satırı kesilip bir gelişmenin altına yapıştırılınca kalem o gelişmeye
// (ve onun gün ve dosyasına) bağlanır, bağ satırla birlikte taşınır; kopyalamada bağ gelmez; kayıt başka yerden
// değişince satırın yeri kaydı ezmez; klasik görünümde PKG gelişmenin altında.
const { chromium } = require(process.env.PW || "playwright");
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
const HF = "hf-gelecek";
const ESIT = 3200;
const bekle = (p, ms) => p.waitForTimeout(ms);

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1400, height: 1000 }, permissions: ["clipboard-read", "clipboard-write"] });
  const p = await c.newPage();
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(e.message));
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-hf-gorunum", "serbest"); });
  await p.goto("about:blank");
  await p.goto(B + `#/haftalik/${HF}`);
  await bekle(p, ESIT);
  const ed = p.locator("[data-sb-duzenleyici]");
  // Kalem kaydı uygulamasız sayfada yazılır (açık uygulama demo kaydını bütün yazar).
  const disaridan = async (f, arg) => {
    await p.goto("about:blank");
    await p.goto(B + "surum.json");
    await p.evaluate(([K, HF, f, arg]) => { const k = JSON.parse(localStorage.getItem(K)); const h = k.haftalik.find((x) => x.id === HF); new Function("k", "h", "arg", f)(k, h, arg); k.serbestVarliklar = []; localStorage.setItem(K, JSON.stringify(k)); }, [K, HF, f, arg]);
    await p.goto(B + `#/haftalik/${HF}`);
    await bekle(p, ESIT);
  };
  const kalem = (id) => p.evaluate(([K, HF, id]) => JSON.parse(localStorage.getItem(K)).haftalik.find((h) => h.id === HF).kalemler.find((x) => x.id === id), [K, HF, id]);
  // Satırı kes, hedef satırın altına yapıştır (kullanıcının taşıması).
  const tasi = async (kaynak, hedef) => {
    await ed.locator(kaynak).click({ clickCount: 3 });
    await p.keyboard.press("Control+x");
    await ed.locator(hedef).click();
    await p.keyboard.press("End");
    await p.keyboard.press("Enter");
    await p.keyboard.press("Control+v");
    await p.keyboard.press("Escape");
    await ed.locator("h4").first().click();
    await bekle(p, ESIT);
  };

  await disaridan("h.kalemler.push({ id: 'k-gp', tarih: '2026-12-25', baslikId: 'b-lubnan', yer: 'بيروت', metin: '', tur: 'haber', bicimler: ['pkg'], paketBasligi: 'تقرير ربط بالتطور', muhabirler: [], karar: 'bekliyor' })");
  const kp = 'p[data-bag="kp:k-gp"]';
  // Kendiliğinden ekleme yalnız eşitleyicinin liderinde ve 4 sn gecikmeyle (demoda yeniden açılan sayfada kapanan
  // sekmenin varlık kaydı 20 sn lider sayılabilir): gelene kadar beklenir.
  await ed.locator(kp).first().waitFor({ timeout: 30000 }).catch(() => {});
  // Eşitleyici satırı bir kez görsün (konumu belleğe alınsın; taşıma ona göre anlaşılır).
  await bekle(p, ESIT);
  ok((await ed.locator(kp).count()) === 1, "bağsız PKG satırı belgede");
  ok((await kalem("k-gp")).gelismeKalemId === undefined, "başta gelişmesiz");

  // 1. Gelişmenin altına taşı: bağ kurulur, satır bir kez, üstünde grup etiketi yok.
  await tasi(kp, 'p[data-bag="kg:hg12"]');
  await bekle(p, ESIT);
  let k = await kalem("k-gp");
  ok(k.gelismeKalemId === "hg12", "gelişmenin altına taşınan PKG gelişmeye bağlandı: " + k.gelismeKalemId);
  ok((await ed.locator(kp).count()) === 1, "satır bir kez (taşındı, çiftlenmedi)");
  ok((await ed.locator("p", { hasText: "تقرير ربط بالتطور" }).count()) === 1, "aynı yazı ikinci satırda yok");
  const ust = await ed.evaluate((el) => { const l = [...el.children]; const i = l.findIndex((x) => x.dataset.bag === "kp:k-gp"); return l[i - 1]?.dataset.bag; });
  ok(ust === "kg:hg12", "PKG gelişmenin hemen altında, araya etiket girmedi: " + ust);

  // 2. Yeniden açılışta bağ duruyor (eşitleyici geri koparmıyor). Varlık kaydı uygulamasız sayfada temizlenir (demoda
  // kapanan sekmenin kaydı kalır, 20 sn lider sayılırdı).
  await disaridan("");
  await bekle(p, ESIT);
  ok((await kalem("k-gp")).gelismeKalemId === "hg12", "yeniden açılışta bağ duruyor");

  // 3. Başka günün başka gelişmesinin altına: gün, dosya ve gelişme birlikte.
  await tasi(kp, 'p[data-bag="kb:hg11"]');
  await bekle(p, ESIT);
  k = await kalem("k-gp");
  ok(k.gelismeKalemId === "hg11" && k.tarih === "2026-12-24" && k.baslikId === "b-irak", `başka gelişmeye taşındı: ${k.gelismeKalemId} ${k.tarih} ${k.baslikId}`);

  // 4. Kopyalamada bağ gelmez (yapıştırılan yeni satır, kayıt aynı yerde kalır).
  await ed.locator(kp).click({ clickCount: 3 });
  await p.keyboard.press("Control+c");
  await ed.locator('p[data-bag="kg:hg12"]').click();
  await p.keyboard.press("End");
  await p.keyboard.press("Enter");
  await p.keyboard.press("Control+v");
  await p.keyboard.press("Escape");
  await ed.locator("h4").first().click();
  await bekle(p, ESIT);
  ok((await ed.locator(kp).count()) === 1, "kopyada bağ tek satırda");
  ok((await kalem("k-gp")).gelismeKalemId === "hg11", "kopya kaydı taşımadı");

  // 5. Kayıt başka yerden değişince (klasikte "Gelişmesiz") satırın yeri kaydı ezmez.
  await disaridan("delete h.kalemler.find((x) => x.id === 'k-gp').gelismeKalemId");
  await bekle(p, ESIT);
  ok((await kalem("k-gp")).gelismeKalemId === undefined, "başka yerden kaldırılan bağ geri gelmedi");

  // 5b. Klasikte silinen kalemin bütün satırları gider (kullanıcı: klasikte sildiğim serbestte yazılı kalıyordu).
  ok((await ed.locator('p[data-bag^="k"][data-bag*=":hg9"]').count()) > 0, "silinecek kalemin satırları belgede");
  await disaridan("h.kalemler = h.kalemler.filter((x) => x.id !== 'hg9')");
  await bekle(p, ESIT);
  ok((await ed.locator('p[data-bag^="k"][data-bag*=":hg9"]').count()) === 0, "klasikte silinen kalemin satırları gitti");
  ok((await ed.locator("p", { hasText: "جلسة مجلس الأمن حول الشرق الأوسط" }).count()) === 0, "silinen kalemin yazısı belgede kalmadı");

  // 6. Klasik görünüm: gelişmeye bağlı PKG gelişmesinin altında.
  await disaridan("h.kalemler.find((x) => x.id === 'k-gp').gelismeKalemId = 'hg11'");
  await p.evaluate(() => localStorage.setItem("trt-planlama-hf-gorunum", "klasik"));
  await p.goto("about:blank");
  await p.goto(B + `#/haftalik/${HF}/cikti`);
  await bekle(p, 2000);
  const cikti = (await p.locator("main").innerText()).split("\n").map((x) => x.trim()).filter(Boolean);
  const gi = cikti.findIndex((x) => x.startsWith("بغداد - ما بعد"));
  const pi = cikti.findIndex((x) => x.includes("تقرير ربط بالتطور"));
  ok(gi >= 0 && pi > gi && pi - gi <= 4, `klasik çıktıda PKG gelişmenin altında (${gi} → ${pi})`);
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
