// Stok görevlendirme postası (kullanıcı): tablo mail metninin içinde, hücresinden düzeltilen paketin aslını da değiştirir;
// metinde kalın, yazı rengi, fon. Kesinleşmeden sonra, paket doğmuş ve kalem kilitliyken.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1100 } });
  p.setDefaultTimeout(8000);
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1200); };
  const oku = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/stok/teklifler");
  if (await p.locator("[data-stok-hafta-ac]").count()) { await p.locator("[data-stok-hafta-ac]").first().click(); await p.waitForTimeout(500); }
  const hafta = await p.locator("[data-stok-hafta]").getAttribute("data-stok-hafta");
  await p.evaluate(({ k, hafta }) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.baslangic === hafta);
    const m = d.kisiler.find((x) => x.birim === "muhabir" && x.eposta && !x.pasif && !x.hesapsiz);
    const z = new Date().toISOString();
    for (const id of ["a", "b"]) {
      d.oneriler.push({ id: "o-pb-" + id, muhabirId: m.id, ulke: "turkiye", haberBasligi: "عنوان " + id, gelisme: "تطور", paketBasligi: "تقرير " + id, islemeFikri: "زاوية قديمة", gorselIsleme: "مشاهد قديمة", tur: "feature", bicim: "pkg", sahaGerekli: false, zaman: z, kanal: "sistem", durum: "planaEklendi", hafta });
      h.kalemler.push({ id: "k-pb-" + id, metin: "", paketBasligi: "تقرير " + id, tur: "feature", bicimler: ["pkg"], muhabirler: [m.id], karar: "kabul", oneriId: "o-pb-" + id, teslimGunu: "2030-01-05", aktarim: { paketId: "p-pb-" + id } });
      d.paketler.push({ id: "p-pb-" + id, kod: "PB-" + id, baslik: "تقرير " + id, sehir: m.sehir, muhabirId: m.id, aciklama: "", tur: "feature", bicim: "pkg", sahaGerekli: false, stok: true, durum: "onaylandi", sonTarih: "2030-01-05", oneriId: "o-pb-" + id, haftalikKalemId: "k-pb-" + id, notlar: [], olusturma: z, guncelleme: z });
    }
    h.stokDurum = "kesinlesti";
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
  }, { k: K, hafta });
  await git("#/stok/teklifler");
  await p.locator("[data-stok-gorevlendirme]").click(); await p.waitForTimeout(400);
  const li = p.locator('[data-takdir-paket="k-pb-a"]');
  await li.locator("[data-takdir-onizle]").click();
  const yazi = li.locator("[data-takdir-posta-metin]");
  await yazi.waitFor(); await p.waitForTimeout(300);
  const hucre = (c) => li.locator(`[data-posta-hucre="${c}"]`);
  ok((await yazi.locator("[data-takdir-tablo]").count()) === 1 && (await li.locator("[data-takdir-tablo]").count()) === 1, "tablo metnin içinde, bir kez");
  ok((await hucre("isleme").getAttribute("class")) === "duzenlenir" && !(await hucre("muhabir").getAttribute("class")), "paket doğmuşken de hücre düzenlenir, muhabir sabit");

  // Hücreden düzeltme: öneri, kalem ve paket birlikte.
  const yaz = async (c, deger) => { await hucre(c).locator('[role="button"]').click(); const a = li.locator(`[data-tablo-duzen="${c}"]`); await a.fill(deger); if (c !== "teslim") await a.press("Enter"); await p.waitForTimeout(350); };
  await yaz("strap", "عنوان معدل");
  await yaz("isleme", "زاوية جديدة");
  await yaz("gorsel", "مشاهد جديدة");
  await yaz("masraf", "USD 300");
  let d = await oku();
  const al = (d) => ({ o: d.oneriler.find((x) => x.id === "o-pb-a"), p: d.paketler.find((x) => x.id === "p-pb-a"), k: d.haftalik.flatMap((h) => h.kalemler).find((x) => x.id === "k-pb-a") });
  let x = al(d);
  ok(x.o.paketBasligi === "عنوان معدل" && x.p.baslik === "عنوان معدل" && x.k.paketBasligi === "عنوان معدل", "strap öneride, kalemde ve pakette");
  ok(x.o.islemeFikri === "زاوية جديدة" && x.o.gorselIsleme === "مشاهد جديدة" && x.o.ekMasraf === "USD 300", "işleme, görsel ve masraf öneride");
  ok((await li.locator("[data-takdir-posta-konu]").inputValue()).includes("عنوان معدل"), "konu yeni strap'le");

  // Metne biçim: seçip kalın, renk, fon.
  await yazi.locator("p", { hasText: "تحية طيبة" }).first().click({ clickCount: 3 });
  await li.locator('[data-posta-bicim="kalin"]').click();
  await li.locator('[data-posta-bicim="renk"]').click(); await li.locator('[data-posta-renk="#0b5394"]').click();
  await li.locator('[data-posta-bicim="fon"]').click(); await li.locator('[data-posta-renk="#00ff00"]').click(); await p.waitForTimeout(200);
  const bicim = await yazi.evaluate((el) => { const n = [...el.querySelectorAll("p")].find((q) => q.textContent.includes("تحية طيبة")); return { b: !!n.querySelector("strong"), r: !!n.querySelector('[data-renk="#0b5394"]'), f: !!n.querySelector('[data-fon="#00ff00"]') }; });
  ok(bicim.b && bicim.r && bicim.f, "seçili metin kalın, mavi, yeşil fonlu");
  // Elle düzeltilmiş metinde de teslim günü tabloyla birlikte değişir, biçim durur.
  await yaz("teslim", "2030-02-09");
  x = al(await oku());
  const govde = await yazi.innerText();
  ok(x.p.sonTarih === "2030-02-09" && x.k.teslimGunu === "2030-02-09", "teslim pakette ve kalemde");
  ok(govde.includes("09 فبراير 2030") && !govde.includes("05 يناير 2030") && (await yazi.locator('[data-fon="#00ff00"]').count()) === 1, "metindeki teslim günü de yenilendi, biçim durdu");
  // Bütün metin silinse de tablo gitmez.
  await yazi.locator("p").first().click(); await p.keyboard.press("Control+A"); await p.keyboard.type("نص جديد"); await p.waitForTimeout(200);
  ok((await yazi.locator("[data-takdir-tablo]").count()) === 1 && (await yazi.innerText()).includes("نص جديد"), "metin silinip yazılınca tablo durdu");
  await li.locator("[data-takdir-sifirla]").click(); await p.waitForTimeout(300);
  ok((await yazi.innerText()).includes("تحية طيبة") && !(await yazi.locator('[data-fon="#00ff00"]').count()), "şablona dönünce ilk hali");

  // Gönderilince kilitli; paket sayfasında ve Teklifler tablosunda aynı bilgi.
  await p.locator("[data-takdir-hepsi]").click(); if (!(await li.locator("[data-takdir-secim]").isChecked())) await p.locator("[data-takdir-hepsi]").click();
  await p.locator("[data-takdir-gonder]").click(); await p.waitForTimeout(800);
  ok(!!al(await oku()).k.takdirBildirimi, "gönderildi");
  ok((await li.locator('[data-posta-hucre="strap"].duzenlenir').count()) === 0, "gönderilen postanın tablosu düzenlenmez");
  await p.setViewportSize({ width: 390, height: 844 });
  ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "390 pikselde taşma yok");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
