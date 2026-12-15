// Next Day serbest belgesi (kullanıcı: plan Word gibi serbest yazılsın, takip gereken PKG ve muhabir hareketi
// çip olsun, ekip kayıttan kilitli gelsin, önceki plan metne aktarılsın; bir seçenek olarak). Belge açılınca
// önceki planın belgesi soluk aktarılıyor mu, metin yazılıp kaydediliyor mu, "/pkg" komutu paketi açıp çipi
// satırın yerine koyuyor mu, ara başlık, çip çıkar/geri ekle, dünden kalanları temizle, telefonda taşma ve 44 px.
const { chromium, devices } = require(process.env.PW || "playwright");
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
const ADRES = "http://localhost:4173/";
const kayit = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await c.newPage();
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(e.message));
  p.on("dialog", (d) => d.accept());
  await p.goto(ADRES);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl2"); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-nd-gorunum", "serbest"); });
  await p.goto("about:blank");
  await p.goto(ADRES + "#/nextday/yarin");
  await p.waitForTimeout(1500);
  // Yarının planı açıldı ama belgesi kurulmadan önce önceki planın belgesi açılsın: önce onu aç.
  let d = await kayit(p);
  const yarinTarih = [...d.planlar].sort((a, x) => x.tarih.localeCompare(a.tarih))[0].tarih;
  const yarin = d.planlar.find((x) => x.tarih === yarinTarih);
  const onceki = [...d.planlar].filter((x) => x.tarih < yarinTarih).sort((a, x) => x.tarih.localeCompare(a.tarih))[0];
  ok(!!onceki, "önceki plan var");
  // Yarının belgesini kaldırıp önce önceki planınkini kur: aktarım sırası.
  await p.evaluate((id) => {
    const k = JSON.parse(localStorage.getItem("trt-planlama-v25"));
    k.serbestBelgeler = (k.serbestBelgeler || []).filter((x) => x.planId !== id);
    localStorage.setItem("trt-planlama-v25", JSON.stringify(k));
  }, yarin.id);
  await p.goto("about:blank");
  await p.goto(ADRES + "#/nextday/" + onceki.id);
  await p.waitForTimeout(1500);
  d = await kayit(p);
  const ob = d.serbestBelgeler.find((x) => x.planId === onceki.id);
  ok(ob && ob.bloklar.length > 0, "önceki planın belgesi planın içeriğinden kuruldu");
  ok(ob && !ob.bloklar.some((x) => x.onceki), "planın kendi içeriği soluk değil");
  ok(await p.locator("[data-sb-ekip]").count() === 1, "ekip kilitli bölümü var");
  ok(await p.locator("[data-sb-ekip] textarea, [data-sb-ekip] input, [data-sb-ekip] button").count() === 0, "ekip belgede düzenlenmiyor");

  await p.goto("about:blank");
  await p.goto(ADRES + "#/nextday/yarin");
  await p.waitForTimeout(1500);
  d = await kayit(p);
  let yb = d.serbestBelgeler.find((x) => x.planId === yarin.id);
  ok(yb && yb.kaynak === ob.id, "yarının belgesi önceki planın belgesinden aktarıldı");
  ok(yb && yb.bloklar.filter((x) => x.tur === "metin").every((x) => x.onceki), "aktarılan metin soluk");
  ok(await p.locator(".sb-metin.onceki").count() > 0, "ekranda soluk metin");
  ok(await p.locator("[data-sb-temizle]").count() === 1, "dünden kalanları temizle düğmesi");
  // Yarının kendi paketleri belgede değil: "belgede olmayanlar" listesinde.
  const yarinPaket = d.paketler.filter((x) => x.planId === yarin.id && x.durum !== "iptal" && !yarin.hazirPaketler.includes(x.id));
  if (yarinPaket.length) ok(await p.locator("[data-sb-disarda-pkg]").count() >= 1, "belgede olmayan paketler listede");

  // Yazma: ilk metin parçası tıklanınca yazı kutusu, yazılan kaydedilir, soluk kalkar.
  const ilk = p.locator("[data-sb-metin]").first();
  const ilkId = await ilk.getAttribute("data-sb-metin");
  await ilk.click();
  const kutu = p.locator(`[data-sb-yazi="${ilkId}"]`);
  ok(await kutu.count() === 1, "tıklanınca yazı kutusu");
  await kutu.press("Control+End");
  await kutu.type("\nاختبار / سطر تجريبي");
  await p.waitForTimeout(1400);
  d = await kayit(p);
  yb = d.serbestBelgeler.find((x) => x.planId === yarin.id);
  const yazilan = yb.bloklar.find((x) => x.id === ilkId);
  ok(yazilan && yazilan.metin.endsWith("اختبار / سطر تجريبي"), "yazılan kaydedildi");
  ok(yazilan && !yazilan.onceki, "yazılan parça soluk değil");

  // "/pkg" + Enter: paket formu, kaydedince çip komut satırının yerine girer.
  await kutu.type("\n/pkg");
  await kutu.press("Enter");
  await p.waitForTimeout(400);
  ok(await p.locator("[data-paket-strap]").count() === 1, "/pkg paket formunu açtı");
  await p.fill("[data-paket-strap]", "تقرير من المستند الحر");
  await p.locator("dialog .dugme:not(.dugme-ikincil)").last().click();
  await p.waitForTimeout(500);
  d = await kayit(p);
  yb = d.serbestBelgeler.find((x) => x.planId === yarin.id);
  const yeniPaket = d.paketler.find((x) => x.baslik === "تقرير من المستند الحر");
  ok(yeniPaket && yeniPaket.planId === yarin.id, "paket plana girdi");
  const ci = yb.bloklar.findIndex((x) => x.tur === "pkg" && yeniPaket && x.paketId === yeniPaket.id);
  ok(ci > 0 && yb.bloklar[ci - 1].id === ilkId, "çip yazılan satırın hemen altında");
  ok(!yb.bloklar.some((x) => x.tur === "metin" && x.metin.includes("/pkg")), "komut satırı metinden silindi");
  ok(await p.locator(`[data-sb-kayit="${yeniPaket?.id}"]`).count() === 1, "çip ekranda");

  // Ara başlık: imleç satırdayken düğme satırı "# " yapar, okunurken h3.
  await p.locator(`[data-sb-metin="${ilkId}"] [data-satir]`).last().click();
  await p.waitForTimeout(200);
  await p.click("[data-sb-arabaslik]");
  await p.waitForTimeout(300);
  d = await kayit(p);
  yb = d.serbestBelgeler.find((x) => x.planId === yarin.id);
  ok(yb.bloklar.find((x) => x.id === ilkId).metin.split("\n").includes("# اختبار / سطر تجريبي"), "satır ara başlık oldu");
  ok(await p.locator(`[data-sb-metin="${ilkId}"] h3`).filter({ hasText: "سطر تجريبي" }).count() === 1, "ara başlık h3");

  // Çip çıkar: kayıt kalır, belgede olmayanlara düşer; oradan geri eklenir.
  await p.locator(`[data-sb-kayit="${yeniPaket.id}"] [data-sb-cikar]`).click();
  await p.waitForTimeout(300);
  d = await kayit(p);
  ok(d.paketler.some((x) => x.id === yeniPaket.id && x.durum !== "iptal"), "çipi çıkarmak paketi silmedi");
  ok(await p.locator(`[data-sb-disarda-pkg="${yeniPaket.id}"]`).count() === 1, "çıkarılan paket belgede olmayanlarda");
  await p.locator(`[data-sb-disarda-pkg="${yeniPaket.id}"] [data-sb-yerlestir]`).click();
  await p.waitForTimeout(300);
  ok(await p.locator(`[data-sb-kayit="${yeniPaket.id}"]`).count() === 1, "geri eklendi");

  // Muhabir hareketi düğmesi formu açar.
  await p.click("[data-sb-ekle=hareket]");
  await p.waitForTimeout(300);
  ok(await p.locator("[data-hareket-formu]").count() === 1, "hareket formu açıldı");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);

  // Dünden kalanları temizle: dokunulmayanlar gider, yazılan kalır.
  await p.click("[data-sb-temizle]");
  await p.waitForTimeout(400);
  d = await kayit(p);
  yb = d.serbestBelgeler.find((x) => x.planId === yarin.id);
  ok(!yb.bloklar.some((x) => x.onceki), "soluk parça kalmadı");
  ok(yb.bloklar.some((x) => x.id === ilkId), "yazılan parça kaldı");
  ok(yb.bloklar.some((x) => x.tur === "pkg" && x.paketId === yeniPaket.id), "yeni çip kaldı");

  // Temiz kopya: düğme ve soluk fon yok, ara başlık ve çip satırı var.
  const temiz = await p.evaluate(() => { const e = document.querySelector(".sb-temiz"); return { btn: e.querySelectorAll("button, textarea").length, h3: e.querySelectorAll("h3").length, metin: e.innerText }; });
  ok(temiz.btn === 0, "temiz kopyada denetim yok");
  ok(temiz.metin.includes("تقرير من المستند الحر"), "temiz kopyada çip satırı");
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await c.close();

  // Telefon: tr ve ar, 390 px taşma yok, düğmeler 44 px.
  for (const dil of ["tr", "ar"]) {
    const t = await b.newContext({ ...devices["iPhone 13"], viewport: { width: 390, height: 844 } });
    const q = await t.newPage();
    await q.goto(ADRES);
    await q.evaluate((x) => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl2"); localStorage.setItem("trt-planlama-dil", x); localStorage.setItem("trt-planlama-nd-gorunum", "serbest"); }, dil);
    await q.goto("about:blank");
    await q.goto(ADRES + "#/nextday/yarin");
    await q.waitForTimeout(1800);
    const r = await q.evaluate(() => ({
      tasma: document.documentElement.scrollWidth - window.innerWidth,
      kucuk: [...document.querySelectorAll("[data-serbest-plan] button, [data-serbest-plan] a")]
        .filter((x) => x.offsetParent && !x.closest(".belge-temiz"))
        .filter((x) => { const r = x.getBoundingClientRect(); return r.height < 43.5; })
        .map((x) => x.className + ":" + Math.round(x.getBoundingClientRect().height)),
      cip: document.querySelectorAll("[data-sb-cip]").length,
    }));
    ok(r.tasma <= 0, `${dil}: 390 px taşma ${r.tasma}`);
    ok(r.cip > 0, `${dil}: çipler var`);
    ok(r.kucuk.length === 0, `${dil}: 44 px altı: ${r.kucuk.slice(0, 6).join(", ")}`);
    await t.close();
  }
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
