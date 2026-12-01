// Haber ajandası (Gündem takibinin 6. sekmesi; kullanıcı: kurumun ayrı planlayıcısının yerine ayrı sekme):
// gün/hafta/ay, masa süzgeci, arama, ekle/düzenle/sil, planlayıcı JSON'unu içe aktarma, Word, 390 pikselde taşma.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1400, height: 1000 }, acceptDownloads: true });
  const p = await ctx.newPage();
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1300); };
  const durum = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  // Gündem takibi tam yöneticiye açık: örnekteki tam yönetici.
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "yo3"); });
  await git("#/gundem/ajanda");
  ok((await p.locator('[data-gundem-sekme="ajanda"][aria-selected="true"]').count()) === 1, "Gündem takibinde Haber ajandası sekmesi");
  ok((await p.locator("[data-ajanda]").count()) === 1, "ajanda açıldı");

  // Hafta: yedi gün, Cumartesi başlar, örnek kayıtlar var
  await p.click("[data-aj-gorunum=hafta]");
  const gunler = await p.locator("[data-aj-hafta-gun]").evaluateAll((l) => l.map((x) => x.getAttribute("data-aj-hafta-gun")));
  ok(gunler.length === 7 && new Date(gunler[0] + "T12:00:00").getDay() === 6, "hafta yedi gün, Cumartesi başlıyor " + gunler[0]);
  const haftaKayit = await p.locator("[data-aj-hafta] [data-aj-kayit]").count();
  ok(haftaKayit > 0, "haftada örnek kayıt var: " + haftaKayit);

  // Masa süzgeci: yalnız Spor
  await p.click('[data-aj-masa="sports"]');
  await p.waitForTimeout(200);
  const masalar = await p.locator("[data-aj-hafta] .aj-masa-etiket").evaluateAll((l) => [...new Set(l.map((x) => x.textContent.trim()))]);
  ok(masalar.length === 1 && masalar[0] === "Spor", "masa süzgeci yalnız Spor: " + masalar.join(","));
  await p.click('[data-aj-masa="hepsi"]');

  // Arama
  await p.fill("[data-aj-ara]", "الدوحة");
  await p.waitForTimeout(300);
  const aranan = await p.locator("[data-aj-hafta] [data-aj-kayit]").count();
  ok(aranan > 0 && aranan < haftaKayit, `arama süzüyor (${aranan}/${haftaKayit})`);
  await p.fill("[data-aj-ara]", "");

  // Ay: takvim ızgarası, güne basınca gün görünümü
  await p.click("[data-aj-gorunum=ay]");
  ok((await p.locator("[data-aj-ay-gun]").count()) % 7 === 0, "ay ızgarası yedinin katı");
  const ilkGun = await p.locator("[data-aj-ay-gun]:not(.disari)").first().getAttribute("data-aj-ay-gun");
  await p.locator(`[data-aj-ay-gun="${ilkGun}"]`).click();
  ok((await p.locator(`[data-aj-gun="${ilkGun}"]`).count()) === 1, "ayda güne basınca gün görünümü");
  ok((await p.locator("[data-aj-yaklasan] li").count()) > 0, "gün görünümünde yaklaşanlar");

  // Ekle
  await p.click("[data-aj-bugun]");
  await p.click("[data-aj-ekle]");
  const f = p.locator("[data-aj-form]");
  await f.waitFor();
  await f.locator("[data-aj-baslik]").fill("اجتماع تجريبي للأجندة");
  await f.locator("[data-aj-form-masa]").selectOption("economy");
  await p.click("[data-aj-kaydet]");
  await p.waitForTimeout(400);
  let d = await durum();
  const yeni = d.ajanda.find((x) => x.baslik === "اجتماع تجريبي للأجندة");
  ok(yeni && yeni.masa === "economy" && yeni.koken === "elle" && d.ajanda.length > 100, "yeni olay kayıtta, örneklerle birlikte (" + d.ajanda.length + ")");
  ok((await p.locator(`[data-aj-kayit="${yeni?.id}"]`).count()) === 1, "yeni olay bugünün görünümünde");

  // Düzenle: durum
  await p.locator(`[data-aj-kayit="${yeni.id}"] .aj-kart-ac`).click();
  await p.locator("[data-aj-form-durum]").selectOption("assigned");
  await p.click("[data-aj-kaydet]");
  await p.waitForTimeout(300);
  d = await durum();
  ok(d.ajanda.find((x) => x.id === yeni.id)?.durum === "assigned", "durum değişti");

  // Sil
  p.once("dialog", (x) => x.accept());
  await p.locator(`[data-aj-kayit="${yeni.id}"] .aj-kart-ac`).click();
  await p.click("[data-aj-sil]");
  await p.waitForTimeout(300);
  d = await durum();
  ok(!d.ajanda.some((x) => x.id === yeni.id), "silindi");

  // İçe aktarma: planlayıcının dışa aktarım biçimi; aynı kimlik ikinci kez çoğalmaz
  const bugun = await p.evaluate(() => { const t = new Date(); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; });
  const dosya = { collection: "items", count: 2, documents: {
    "deneme-zirve": { date: bugun, endDate: "", desk: "mideast", format: "article", origin: "scheduled", priority: 1, status: "idea", tbc: true, title: "قمة تجريبية", place: "الرياض", treat: ["PKG", "BILINMEYEN"], createdAt: 1, updatedAt: 1 },
    "bozuk": { title: "تاريخ ناقص", desk: "world" },
  } };
  const yukle = (x) => p.setInputFiles("[data-aj-dosya]", { name: "items.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(x)) });
  await yukle(dosya);
  await p.waitForTimeout(400);
  d = await durum();
  const z = d.ajanda.find((x) => x.id === "deneme-zirve");
  ok(z && z.oncelik === 1 && z.tbc === true && z.koken === "takvim" && JSON.stringify(z.isleme) === '["PKG"]', "içe aktarılan kayıt alan alan " + JSON.stringify(z));
  ok(!d.ajanda.some((x) => x.id === "bozuk"), "tarihsiz kayıt alınmadı");
  const sayi = d.ajanda.length;
  await yukle(dosya);
  await p.waitForTimeout(400);
  ok((await durum()).ajanda.length === sayi, "aynı dosya ikinci kez çoğaltmadı");
  ok((await p.locator('[data-aj-kayit="deneme-zirve"]').count()) === 1, "içe aktarılan bugünün görünümünde");

  // Word
  const [dl] = await Promise.all([p.waitForEvent("download"), p.click("[data-aj-word]")]);
  ok(/^ajanda-.*\.doc$/.test(dl.suggestedFilename()), "Word indirildi: " + dl.suggestedFilename());

  // Telefon: 390 pikselde taşma yok, Türkçe ve Arapça
  await p.setViewportSize({ width: 390, height: 844 });
  for (const dil of ["tr", "ar"]) {
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await git("#/gundem/ajanda");
    for (const v of ["gun", "hafta", "ay"]) {
      await p.click(`[data-aj-gorunum=${v}]`);
      await p.waitForTimeout(200);
      const t = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      ok(t <= 0, `390 px ${dil} ${v}: taşma ${t}`);
    }
  }
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
})();
