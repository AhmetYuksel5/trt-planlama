// Dünya masası (harita.ts, ekranlar/harita): olay haritası ile günlük masa birleşik. Olaylar gündem
// akışından (demo haberleri), muhabirler ve işler kayıttan. Gündem izni olmayan olay katmanını görmez,
// muhabir sayfaya giremez. Adlar kurgusal.
const { chromium } = require(process.env.PW || "playwright");
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const ADRES = "http://localhost:4173/";
const bekle = (p, ms) => p.waitForTimeout(ms);

async function ac(b, kisi, { gen = 1440, dil = "tr" } = {}) {
  const p = await b.newPage({ viewport: { width: gen, height: gen < 500 ? 844 : 900 } });
  p.hatalar = [];
  p.on("pageerror", (e) => p.hatalar.push(e.message));
  await p.goto(ADRES);
  await p.evaluate(([k, d]) => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", k); localStorage.setItem("trt-planlama-dil", d); }, [kisi, dil]);
  await p.goto("about:blank");
  await p.goto(ADRES + "#/harita");
  await p.waitForSelector("[data-hr-hazir]", { timeout: 15000 }).catch(() => {});
  await bekle(p, 600);
  return p;
}
const kutu = (p) => p.locator("[data-hr-svg]").getAttribute("viewBox").then((v) => v.split(" ").map(Number));

(async () => {
  const b = await chromium.launch();

  // 1. Planlama (gündem izni yok): harita ve masa var, olay katmanı yok.
  let p = await ac(b, "pl1");
  ok(await p.locator("[data-hr-hazir] .hr-ulkeler path").count() > 150, "ülkeler çizildi");
  ok(await p.locator('a[href="#/harita"]').count() > 0, "menüde Dünya masası");
  ok(await p.locator("[data-hr-katman=olay]").count() === 0, "gündem izni yokken Olaylar katmanı yok");
  ok(await p.locator("[data-hr-olay]").count() === 0, "olay listesi yok");
  const gruplar = await p.locator("[data-hr-grup]").count();
  ok(gruplar > 0, `masa listesi şehre göre gruplu (${gruplar})`);
  ok(await p.locator("[data-hr-is=paket]").count() > 0, "bugünün paketleri listede");
  const ilkKutu = await kutu(p);
  await p.locator("[data-hr-grup] .hr-grup-basi").first().click();
  await bekle(p, 900);
  ok(await p.locator("[data-hr-panel=dugum]").count() === 1, "şehre basınca şehir paneli");
  ok((await kutu(p))[2] < ilkKutu[2], "harita şehre yakınlaştı");
  await p.locator("[data-hr-geri]").click();
  ok(await p.locator("[data-hr-panel=liste]").count() === 1, "Geri listeye döner");
  // Aralık: hafta bugünden az değil
  const bugunIs = await p.locator("[data-hr-is]").count();
  await p.locator("[data-hr-aralik=hafta]").click();
  await bekle(p, 300);
  ok(await p.locator("[data-hr-is]").count() >= bugunIs, "Bu hafta aralığı bugünü de kapsar");
  // Yakınlaş düğmesi
  const k1 = await kutu(p);
  await p.locator("[data-hr-yakinlas]").click();
  ok((await kutu(p))[2] < k1[2], "yakınlaş düğmesi");
  // Kümeye basınca yakınlaşır
  await p.locator("[data-hr-onayar=dunya]").click();
  await bekle(p, 900);
  const kume = p.locator("[data-hr-kume]").first();
  if (await kume.count()) {
    const k2 = await kutu(p);
    await kume.click({ force: true });
    await bekle(p, 900);
    ok((await kutu(p))[2] < k2[2], "kümeye basınca yakınlaşır");
  } else ok(false, "dünya görünümünde küme var");
  ok(!p.hatalar.length, "sayfa hatası yok (Planlama) " + p.hatalar.join(" | "));
  await p.close();

  // 2. Gündem izni olan tam yönetici: olay katmanı.
  p = await ac(b, "yo3");
  const olay = await p.locator("[data-hr-olay]").count();
  ok(olay >= 8, `olay akışı (${olay})`);
  ok(await p.locator("[data-hr-dugum=hanyunus]").count() + (await p.locator("[data-hr-kume]").count()) > 0, "Han Yunus haritada (yer başlıktan)");
  ok(await p.locator("[data-hr-ulke]").count() > 0, "ülke düzeyindeki olay ülkenin ortasında");
  ok(await p.locator(".hr-ulkeler path.sicak1, .hr-ulkeler path.sicak2").count() > 0, "olayın yoğunlaştığı ülke boyalı");
  const hy = p.locator("[data-hr-olay]", { hasText: "خان يونس" }).first();
  ok(await hy.count() === 1, "Han Yunus olayı listede");
  await hy.click();
  await bekle(p, 1000);
  ok(await p.locator("[data-hr-panel=olay]").count() === 1, "olaya basınca olay paneli");
  ok(/خان يونس/.test(await p.locator("[data-hr-panel=olay] .hr-panel-baslik").innerText()), "başlık YER / metin");
  ok(await p.locator("[data-hr-panel=olay] [data-hr-kapsam=plan]").count() === 1, "Gazze'deki PKG Han Yunus'u kapsar (40 km)");
  ok(await p.locator("[data-hr-panel=olay] [data-hr-yakin]").count() === 1, "en yakın muhabir");
  ok(await p.locator("[data-hr-dugum=hanyunus]").count() === 1, "seçili yer kümeye girmez");
  await p.locator("[data-hr-cevir]").click();
  ok(await p.locator(".pencere, [role=dialog]").count() > 0, "Öneriye çevir penceresi açılır");
  await p.keyboard.press("Escape");
  await bekle(p, 300);
  await p.locator("[data-hr-geri]").click();
  // Süzgeç ve katman
  const suz = p.locator("[data-hr-suz=catisma]");
  if (await suz.count()) {
    await suz.click();
    const n = await p.locator("[data-hr-olay]").count();
    ok(n > 0 && n < olay, `Çatışma süzgeci (${n}/${olay})`);
    await suz.click();
  }
  await p.locator("[data-hr-katman=olay]").click();
  await bekle(p, 300);
  ok(await p.locator("[data-hr-olay]").count() === 0 && (await p.locator("[data-hr-ulke]").count()) === 0, "Olaylar katmanı kapanınca olay yok");
  await p.locator("[data-hr-katman=olay]").click();
  ok(!p.hatalar.length, "sayfa hatası yok (yönetici) " + p.hatalar.join(" | "));
  await p.close();

  // 3. Muhabir giremez.
  p = await ac(b, "yo3");
  const muhabir = await p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")).kisiler.find((k) => k.birim === "muhabir" && !k.pasif).id);
  await p.close();
  p = await ac(b, muhabir);
  ok(await p.locator("[data-harita]").count() === 0, "muhabir Dünya masasını açamaz");
  await p.close();

  // 4. Telefon, Türkçe ve Arapça: taşma yok.
  for (const dil of ["tr", "ar"]) {
    p = await ac(b, "yo3", { gen: 390, dil });
    const tasma = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(tasma <= 0, `390 px taşma yok (${dil}: ${tasma})`);
    ok(await p.locator("[data-hr-olay]").count() > 0, `telefonda olay listesi (${dil})`);
    ok(!p.hatalar.length, `sayfa hatası yok (telefon ${dil}) ` + p.hatalar.join(" | "));
    await p.close();
  }

  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
