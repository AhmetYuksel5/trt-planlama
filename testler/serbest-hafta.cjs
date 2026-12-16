// Weekly'nin serbest belgesi (kullanıcı: Next Day'deki serbest sistemin aynısı Weekly'de de; başlıklar kurumun alışılagelmiş
// metniyle). Klasik/Serbest seçimi, kurumun Weekly başlığı, kilitli hareketler, gün başlıkları ve kalemlerin kayda bağlı açık metin satırları (kararsız);
// "/pkg" ile yeni kalem imlecin gününe ve dosyasına girer; sonradan eklenen kalem kendiliğinden gününe; Planı gönder belgeyi
// gönderir; telefonda taşma yok.
const { chromium, devices } = require(process.env.PW || "playwright");
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
const kayit = (p) => p.evaluate((K) => JSON.parse(localStorage.getItem(K)), K);

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await c.newPage();
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(e.message));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1800); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-dil", "tr"); });
  const HF = "hf-gelecek";
  await git(`#/haftalik/${HF}`);
  ok(await p.locator("[data-hf-gorunum=serbest]").count() === 1, "Weekly'de Serbest seçimi");
  await p.click("[data-hf-gorunum=serbest]");
  await p.waitForTimeout(1800);
  let d = await kayit(p);
  const hafta = d.haftalik.find((h) => h.id === HF);
  ok(await p.locator("[data-sb-duzenleyici][contenteditable=true]").count() === 1, "belge düzenlenebilir");
  ok((await p.locator("[data-sb-kagit] h1").innerText()).includes("الأجندة الأسبوعية"), "kurumun Weekly başlığı");
  ok(await p.locator("[data-sb-hareketler]").count() === 1, "hareketler kilitli bölümde");
  ok(await p.locator("[data-sb-duzenleyici] h4[data-gun]").count() === 7, "yedi gün başlığı");
  const belgelik = hafta.kalemler.filter((k) => k.tarih && k.onInceleme?.durum !== "reddedildi");
  // Her kalem klasikteki gibi metin satırı ("kg:" gelişme, "kp:" PKG yüzü); çip değil.
  const satirsiz = [];
  for (const k of belgelik) if ((await p.locator(`[data-sb-duzenleyici] [data-bag="kg:${k.id}"], [data-sb-duzenleyici] [data-bag="kp:${k.id}"]`).count()) === 0) satirsiz.push(k.id);
  ok(satirsiz.length === 0, `her kalemin satırı var (${belgelik.length}): eksik ${satirsiz.join(",")}`);
  ok(await p.locator("[data-sb-cip=kalem]").count() === 0, "kalem çipi yok");
  ok(d.serbestBelgeler.some((x) => x.planId === HF && x.yjs), "belge kaydedildi");

  // Satırda karar yok (kullanıcı: serbest metin toplantı görünümü değil; kabul ve ret toplantıda).
  ok((await p.locator("[data-sb-duzenleyici] [data-tablo-karar]").count()) === 0, "belgede karar düğmesi yok");
  ok((await p.locator('[data-sb-duzenleyici] [data-bag^="kp:"] .rozet').count()) === 0, "PKG satırında karar rozeti yok");

  // "/pkg": imlecin günü ve dosyası. İkinci günün ilk dosya başlığına tıkla, sonuna yeni satır.
  const gun2 = await p.locator("[data-sb-duzenleyici] h4[data-gun]").nth(1).getAttribute("data-gun");
  const dosyaH3 = p.locator(`[data-sb-duzenleyici] h4[data-gun="${gun2}"] ~ h3`).first();
  const dosyaAdi = (await dosyaH3.innerText()).trim();
  await dosyaH3.click();
  await p.keyboard.press("End");
  await p.keyboard.press("Enter");
  await p.keyboard.type("/pkg");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(500);
  ok(await p.locator("dialog [data-kalem-strap]").count() === 1, "/pkg kalem formunu açtı");
  await p.fill("dialog [data-kalem-strap]", "تقرير أسبوعي من المستند");
  await p.locator("dialog .form-alt button").last().click();
  await p.waitForTimeout(800);
  d = await kayit(p);
  const yk = d.haftalik.find((h) => h.id === HF).kalemler.find((k) => k.paketBasligi === "تقرير أسبوعي من المستند");
  ok(yk && yk.tarih === gun2, `yeni kalem imlecin gününde: ${yk?.tarih} / ${gun2}`);
  ok(yk && d.basliklar.find((x) => x.id === yk.baslikId)?.ad === dosyaAdi, "yeni kalem imlecin dosyasında");
  ok(await p.locator(`[data-bag="kp:${yk?.id}"]`).count() === 1, "yeni kalem PKG satırı olarak belgede");

  // Sonradan eklenen kalem (başka yerden) belgeye kendiliğinden, gününe.
  const gun5 = await p.locator("[data-sb-duzenleyici] h4[data-gun]").nth(4).getAttribute("data-gun");
  // Uygulama açıkken kayda yazılmaz (eşitleyici bütün durumu geri yazar): sürüm dosyasının sayfasında.
  await p.waitForTimeout(1000);
  await p.goto(B + "surum.json");
  await p.evaluate(([K, HF, g]) => {
    const k = JSON.parse(localStorage.getItem(K));
    k.haftalik.find((h) => h.id === HF).kalemler.push({ id: "k-sh-test", tarih: g, yer: "عمّان", metin: "بند أضيف من مكان آخر", tur: "haber", bicimler: [], muhabirler: [], karar: "bekliyor" });
    localStorage.setItem(K, JSON.stringify(k));
  }, [K, HF, gun5]);
  await git(`#/haftalik/${HF}`);
  // Kendiliğinden ekleme yalnız eşitleyicinin liderinde ve 4 sn gecikmeyle (demoda yeniden açılan sayfada kapanan
  // sekmenin varlık kaydı 20 sn lider sayılabilir): gelene kadar beklenir.
  await p.locator('[data-bag="kg:k-sh-test"]').first().waitFor({ timeout: 30000 }).catch(() => {});
  ok(await p.locator('[data-bag="kg:k-sh-test"][data-kaynak=haftalik]').count() === 1, "sonradan eklenen kalem kendiliğinden geldi");
  const yeri = await p.evaluate((g) => {
    const l = [...document.querySelectorAll("[data-sb-duzenleyici] > *")];
    const gi = l.findIndex((x) => x.tagName === "H4" && x.dataset.gun === g);
    const ki = l.findIndex((x) => x.matches('[data-bag="kg:k-sh-test"]'));
    const sonraki = l.findIndex((x, i) => i > gi && x.tagName === "H4");
    // Dosyasız kalem klasikteki gibi günün "متابعات" başlığının altında.
    const ust = l.slice(gi, ki).reverse().find((x) => x.tagName === "H3");
    return gi >= 0 && ki > gi && (sonraki < 0 || ki < sonraki) && ust?.innerText.trim() === "متابعات";
  }, gun5);
  ok(yeri, "kendi gününün bölümünde");
  await git(`#/haftalik/${HF}`);
  ok(await p.locator('[data-bag="kg:k-sh-test"]').count() === 1, "ikinci kez eklenmedi");

  // Temiz kopya: kurumun başlığı, gün başlıkları, kalem satırı; denetim yok.
  const temiz = await p.evaluate(() => { const e = document.querySelector(".belge-temiz [data-sb-temiz]"); return { btn: e.querySelectorAll("button, [contenteditable]").length, h4: e.querySelectorAll("h4").length, metin: e.innerText }; });
  ok(temiz.btn === 0 && temiz.h4 === 7 && temiz.metin.includes("تقرير أسبوعي من المستند"), "temiz kopya");

  // Planı gönder: kesinleşen haftada serbest belgeyi gönderir.
  await p.waitForTimeout(1000);
  await p.evaluate(([K, HF]) => { const k = JSON.parse(localStorage.getItem(K)); k.haftalik.find((h) => h.id === HF).durum = "kesinlesti"; localStorage.setItem(K, JSON.stringify(k)); }, [K, HF]);
  await git(`#/haftalik/${HF}`);
  await p.locator("[data-plan-gonder]").first().click();
  await p.waitForTimeout(800);
  ok(((await p.locator("[data-plan-gonder-penceresi] [data-sb-temiz]").innerText().catch(() => "")) || "").includes("تقرير أسبوعي من المستند"), "Planı gönder serbest belgeyi gönderiyor");
  // Klasiğe dönüş.
  await p.keyboard.press("Escape");
  await p.click("[data-hf-gorunum=klasik]");
  await p.waitForTimeout(800);
  ok(await p.locator("[data-sb-kagit]").count() === 0, "klasik görünüme dönülüyor");
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await c.close();

  for (const dil of ["tr", "ar"]) {
    const t = await b.newContext({ ...devices["iPhone 13"], viewport: { width: 390, height: 844 } });
    const r = await t.newPage();
    await r.goto(B);
    await r.evaluate((x) => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-dil", x); localStorage.setItem("trt-planlama-hf-gorunum", "serbest"); }, dil);
    await r.goto("about:blank"); await r.goto(B + `#/haftalik/${HF}`); await r.waitForTimeout(2000);
    const s = await r.evaluate(() => ({
      tasma: Math.max(document.documentElement.scrollWidth, window.innerWidth) - 390,
      kucuk: [...document.querySelectorAll("[data-serbest-plan] button, [data-serbest-plan] a, [data-serbest-plan] select")]
        .filter((x) => x.offsetParent && !x.closest(".belge-temiz") && !x.closest(".sb-cip-govde"))
        .filter((x) => x.getBoundingClientRect().height < 43.5)
        .map((x) => (x.dataset.sbBicim || x.dataset.tabloKarar || x.className) + ":" + Math.round(x.getBoundingClientRect().height)),
    }));
    ok(s.tasma <= 0, `${dil}: 390 px taşma ${s.tasma}`);
    ok(s.kucuk.length === 0, `${dil}: 44 px altı: ${s.kucuk.slice(0, 6).join(", ")}`);
    await t.close();
  }
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
