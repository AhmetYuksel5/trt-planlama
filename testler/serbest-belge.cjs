// Next Day serbest belgesi (kullanıcı: Word dosyası gibi; üstte biçim çubuğu; PKG ve muhabir hareketi çip; ekip
// kilitli; önceki plan metne aktarılır; yeni paket altındaki başlığa bağlanır; Weekly'dekiler kendiliğinden gelir;
// Google Drive gibi aynı anda yazılır, öbür yazanın imleci görünür; Planı gönder belgeyi gönderir).
const { chromium, devices } = require(process.env.PW || "playwright");
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
const ADRES = "http://localhost:4173/";
const K = "trt-planlama-v25";
const kayit = (p) => p.evaluate((K) => JSON.parse(localStorage.getItem(K)), K);
const bekle = (p, ms) => p.waitForTimeout(ms);

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await c.newPage();
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(e.message));
  p.on("dialog", (d) => d.accept());
  await p.goto(ADRES);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl2"); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-nd-gorunum", "serbest"); });
  const git = async (q, h) => { await q.goto("about:blank"); await q.goto(ADRES + h); await bekle(q, 1800); };
  await git(p, "#/nextday/yarin");
  let d = await kayit(p);
  const yarin = [...d.planlar].sort((a, x) => x.tarih.localeCompare(a.tarih))[0];
  const onceki = [...d.planlar].filter((x) => x.tarih < yarin.tarih).sort((a, x) => x.tarih.localeCompare(a.tarih))[0];

  // Weekly: yarının planına aktarılmış bir kalem kur (gelişmesi plandaki bir başlıkta), belge kurulduktan sonra gelsin.
  const pb = yarin.basliklar[0];
  const baslikAdi = d.basliklar.find((x) => x.id === pb.baslikId).ad;
  // Önce yarının belgesini kaldırıp önceki planın belgesini kur: aktarım sırası.
  await p.evaluate(([K, id]) => { const k = JSON.parse(localStorage.getItem(K)); k.serbestBelgeler = (k.serbestBelgeler || []).filter((x) => x.planId !== id); localStorage.setItem(K, JSON.stringify(k)); }, [K, yarin.id]);
  await git(p, "#/nextday/" + onceki.id);
  d = await kayit(p);
  const ob = d.serbestBelgeler.find((x) => x.planId === onceki.id);
  ok(ob && ob.yjs, "önceki planın belgesi Yjs olarak kuruldu");
  ok(await p.locator("[data-sb-duzenleyici][contenteditable=true]").count() === 1, "belge doğrudan düzenlenebilir (kutu açılmıyor)");
  ok(await p.locator("[data-sb-ekip]").count() === 1 && await p.locator("[data-sb-ekip] [contenteditable=true]").count() === 0, "ekip kilitli, düzenleyicinin dışında");
  ok(await p.locator("[data-sb-duzenleyici] h3").count() > 0, "başlıklar biçimli");
  ok(await p.locator("[data-sb-duzenleyici] strong").count() > 0, "yer kalın");
  // Dünün belgesine yalnız ona ait serbest bir satır: yarının belgesine geçmemeli (kullanıcı: serbest klasikle birebir).
  await p.locator("[data-sb-duzenleyici]").click();
  await p.keyboard.press("Control+End");
  await p.keyboard.press("Enter");
  await p.keyboard.type("سطر من الأمس فقط");
  await bekle(p, 1500);

  await git(p, "#/nextday/yarin");
  d = await kayit(p);
  let yb = d.serbestBelgeler.find((x) => x.planId === yarin.id);
  const ybMetin = await p.locator("[data-sb-duzenleyici]").innerText();
  ok(yb && !yb.kaynak && !ybMetin.includes("سطر من الأمس فقط"), "yarının belgesi planın kaydından; dünün belgesi kopyalanmadı");
  ok(await p.locator("[data-sb-duzenleyici] [data-kaynak=onceki]").count() > 0, "aktarılan metin soluk");
  ok(await p.locator("[data-sb-temizle]").count() === 1, "dünden kalanları temizle düğmesi");

  // Yazma: ilk paragrafın sonuna; kaydedilir, soluk kalkar.
  const ilkP = p.locator("[data-sb-duzenleyici] p").first();
  await ilkP.click();
  await p.keyboard.press("End");
  await p.keyboard.type(" تجربة");
  await bekle(p, 1200);
  ok(!(await ilkP.getAttribute("data-kaynak")), "yazılan paragraf soluk değil");
  const yjs1 = (await kayit(p)).serbestBelgeler.find((x) => x.planId === yarin.id).yjs;
  ok(yjs1 && yjs1 !== yb.yjs, "yazılan kaydedildi");

  // Yeni satır: ara başlık yap, adı yaz; alt satırda kalın.
  await p.keyboard.press("End");
  await p.keyboard.press("Enter");
  await p.selectOption("[data-sb-bicim=tur]", "h3");
  await p.keyboard.type("عنوان جديد");
  await p.keyboard.press("Enter");
  ok(await p.locator("[data-sb-duzenleyici] h3", { hasText: "عنوان جديد" }).count() === 1, "biçim çubuğundan ara başlık");
  await p.click("[data-sb-bicim=kalin]");
  await p.keyboard.type("كلمة");
  ok(await p.locator("[data-sb-duzenleyici] strong", { hasText: "كلمة" }).count() === 1, "kalın düğmesi");
  await p.keyboard.press("Enter");

  // "/pkg" + Enter: paket formu; kaydedince çip satırın yerinde, paket "عنوان جديد" başlığına bağlı.
  await p.keyboard.type("/pkg");
  await p.keyboard.press("Enter");
  await bekle(p, 400);
  ok(await p.locator("[data-paket-strap]").count() === 1, "/pkg paket formunu açtı");
  await p.fill("[data-paket-strap]", "تقرير من المستند الحر");
  await p.locator("dialog .dugme:not(.dugme-ikincil)").last().click();
  await bekle(p, 1200);
  d = await kayit(p);
  const yp = d.paketler.find((x) => x.baslik === "تقرير من المستند الحر");
  const plan2 = d.planlar.find((x) => x.id === yarin.id);
  const pbYeni = plan2.basliklar.find((x) => x.id === yp?.planBaslikId);
  ok(yp && yp.planId === yarin.id, "paket plana girdi");
  ok(pbYeni && d.basliklar.find((x) => x.id === pbYeni.baslikId)?.ad === "عنوان جديد", "paket belgedeki başlığına bağlandı (klasikte de orada)");
  // PKG açık metin satırı (3. aşama; kullanıcı: kilitli kutu olmasın): bağlı, yeşil zeminli.
  const pkgSatir = p.locator(`[data-sb-duzenleyici] p[data-bag="p:${yp?.id}"]`);
  ok(await pkgSatir.count() === 1 && (await pkgSatir.getAttribute("class"))?.includes("sb-pkg-satir"), "PKG satırı belgede");
  ok(await p.locator("[data-sb-duzenleyici] p", { hasText: "/pkg" }).count() === 0, "komut satırı silindi");

  // Satırı sil: kayıt kalır, belgede olmayanlara düşer; geri eklenir.
  await pkgSatir.click();
  await p.keyboard.press("End");
  await p.keyboard.press("Shift+Home");
  await p.keyboard.press("Backspace");
  await p.keyboard.press("Backspace");
  await bekle(p, 600);
  d = await kayit(p);
  ok(d.paketler.some((x) => x.id === yp.id && x.durum !== "iptal"), "PKG satırını silmek paketi silmedi");
  ok(await p.locator(`[data-sb-disarda-pkg="${yp.id}"]`).count() === 1, "silinen PKG belgede olmayanlarda");
  await p.locator(`[data-sb-disarda-pkg="${yp.id}"] [data-sb-yerlestir]`).click();
  await bekle(p, 400);
  ok(await p.locator(`[data-sb-duzenleyici] p[data-bag="p:${yp.id}"]`).count() === 1, "geri eklendi");

  // Weekly: aktarılmış kalem belgede yoksa başlığının altına kendiliğinden girer, Weekly işaretiyle.
  await bekle(p, 1000);
  await p.evaluate(([K, planId, pbId]) => {
    const k = JSON.parse(localStorage.getItem(K));
    const h = k.haftalik[0];
    h.kalemler.push({ id: "k-sb-test", tur: "haber", metin: "x", yer: "", bicimler: [], karar: "kabul", tarih: k.planlar.find((p) => p.id === planId).tarih, aktarim: { planId } });
    k.gelismeler.push({ id: "g-sb-test", planId, planBaslikId: pbId, yer: "عمّان", metin: "بند من الأسبوعية", kaynakTuru: "kurum", kaynakAdi: "", tarih: "", haftalikKalemId: "k-sb-test" });
    localStorage.setItem(K, JSON.stringify(k));
  }, [K, yarin.id, pb.id]);
  await git(p, "#/nextday/yarin");
  const hp = p.locator("[data-sb-duzenleyici] [data-kaynak=haftalik]", { hasText: "بند من الأسبوعية" });
  // Kendiliğinden ekleme yalnız eşitleyicinin liderinde ve 4 sn gecikmeyle (demoda yeniden açılan sayfada kapanan
  // sekmenin varlık kaydı 20 sn lider sayılabilir): gelene kadar beklenir.
  await hp.first().waitFor({ timeout: 30000 }).catch(() => {});
  ok(await hp.count() === 1, "Weekly kalemi kendiliğinden geldi");
  const sira = await p.evaluate((ad) => {
    const l = [...document.querySelectorAll("[data-sb-duzenleyici] > *")];
    const b = l.findIndex((x) => x.tagName === "H3" && x.textContent.trim() === ad);
    const k = l.findIndex((x) => x.textContent.includes("بند من الأسبوعية"));
    const sonraki = l.findIndex((x, i) => i > b && /^H[23]$/.test(x.tagName));
    return { b, k, sonraki };
  }, baslikAdi);
  ok(sira.b >= 0 && sira.k > sira.b && (sira.sonraki < 0 || sira.k < sira.sonraki), "Weekly kalemi kendi başlığının bölümünde: " + JSON.stringify(sira));
  await git(p, "#/nextday/yarin");
  ok(await p.locator("[data-sb-duzenleyici] [data-kaynak=haftalik]", { hasText: "بند من الأسبوعية" }).count() === 1, "Weekly kalemi ikinci kez eklenmedi");

  // Aynı anda yazma ve öbür yazanın imleci gerçek kipte sınanıyor (testler/gercek-serbest.mjs, emülatör): demoda iki sekme
  // bütün kaydı aynı localStorage'a yazıyor, Chromium'da sekmeler arası eşitleme eşzamansız, biri öbürünü eziyor.

  // Temiz kopya: düğme yok; kalın, başlık ve çip satırı var.
  const temiz = await p.evaluate(() => { const e = document.querySelector(".belge-temiz [data-sb-temiz]"); return { btn: e.querySelectorAll("button, [contenteditable]").length, b: e.querySelectorAll("b").length, h3: e.querySelectorAll("h3").length, metin: e.innerText }; });
  ok(temiz.btn === 0, "temiz kopyada denetim yok");
  ok(temiz.metin.includes("تقرير من المستند الحر") && temiz.h3 > 0 && temiz.b > 0, "temiz kopyada çip satırı, başlık ve kalın");

  // Dünden kalanları temizle.
  await p.click("[data-sb-temizle]");
  await bekle(p, 600);
  ok(await p.locator("[data-sb-duzenleyici] [data-kaynak=onceki]").count() === 0, "soluk parça kalmadı");
  ok(await p.locator("[data-sb-duzenleyici]", { hasText: "تجربة" }).count() === 1, "yazılan parça kaldı");

  // Planı gönder: onaylı planda serbest belgeyi gönderir.
  await bekle(p, 1000);
  await p.evaluate(([K, id]) => { const k = JSON.parse(localStorage.getItem(K)); k.planlar.find((x) => x.id === id).durum = "onayli"; localStorage.setItem(K, JSON.stringify(k)); }, [K, yarin.id]);
  await git(p, "#/nextday/yarin");
  await p.locator("[data-plan-gonder]").first().click();
  await bekle(p, 500);
  ok(await p.locator("[data-plan-gonder-penceresi] [data-sb-temiz]").count() === 1, "Planı gönder serbest belgeyi gönderiyor");
  ok((await p.locator("[data-plan-gonder-penceresi] [data-sb-temiz]").innerText()).includes("تقرير من المستند الحر"), "gönderilen belgede çip satırı");
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await c.close();

  // Telefon: tr ve ar, 390 px taşma yok, düğmeler 44 px.
  for (const dil of ["tr", "ar"]) {
    const t = await b.newContext({ ...devices["iPhone 13"], viewport: { width: 390, height: 844 } });
    const r = await t.newPage();
    await r.goto(ADRES);
    await r.evaluate((x) => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl2"); localStorage.setItem("trt-planlama-dil", x); localStorage.setItem("trt-planlama-nd-gorunum", "serbest"); }, dil);
    await git(r, "#/nextday/yarin");
    const s = await r.evaluate(() => ({
      // Sayfa geniş çizilince tarayıcı uzaklaşıp innerWidth büyüyor: 390'a göre ölç.
      tasma: Math.max(document.documentElement.scrollWidth, window.innerWidth) - 390,
      kucuk: [...document.querySelectorAll("[data-serbest-plan] button, [data-serbest-plan] a, [data-serbest-plan] select")]
        .filter((x) => x.offsetParent && !x.closest(".belge-temiz") && !x.closest(".sb-cip-govde"))
        .filter((x) => x.getBoundingClientRect().height < 43.5)
        .map((x) => (x.dataset.sbBicim || x.className) + ":" + Math.round(x.getBoundingClientRect().height)),
      cip: document.querySelectorAll("[data-sb-cip]").length,
    }));
    ok(s.tasma <= 0, `${dil}: 390 px taşma ${s.tasma}`);
    ok(s.cip > 0, `${dil}: çipler var`);
    ok(s.kucuk.length === 0, `${dil}: 44 px altı: ${s.kucuk.slice(0, 6).join(", ")}`);
    await t.close();
  }
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
