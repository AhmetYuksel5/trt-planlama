// Talimatın içi (kullanıcı: planlamacı yaptığını talimata kendisi koysun, bağlasın; yönetici ne yapılmış, ne eksik görsün;
// talimat silinip kaybolmasın): Talimatlar sayfası, adımlar, bağlanan işin canlı hali, gelişmeler, kaldırma ve geri alma.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 1000 } });
  p.setDefaultTimeout(8000);
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (x) => x.accept());
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const gir = async (kisi, yol, dil = "tr") => {
    await p.evaluate(([k, d]) => { localStorage.setItem("trt-planlama-oturum", k); localStorage.setItem("trt-planlama-dil", d); }, [kisi, dil]);
    await p.goto("about:blank"); await p.goto(B + yol); await p.waitForTimeout(900);
  };
  const bul = async (id) => (await veri()).isler.find((x) => x.id === id);
  await p.goto(B);
  await p.evaluate(() => localStorage.clear());

  // 1. Yönetici adımlarıyla verir.
  await gir("yo1", "#/");
  await p.locator("[data-talimat-ac]").first().click();
  await p.locator('[data-talimat-tur="gorev"]').click();
  await p.locator("[data-gorev-ver-baslik]").fill("Seçim dosyası hazırlansın");
  await p.locator("[data-gorev-ver-adimlar]").fill("Konuk bul\n- Çekim yap\n\n");
  await p.locator('[data-gorev-ver-ekip="planlama"]').click();
  await p.locator("select[data-gorev-ver-kisi]").selectOption("pl2");
  await p.locator("[data-gorev-ver] .form-alt .dugme:not(.dugme-ikincil)").last().click();
  await p.waitForTimeout(400);
  const id = (await veri()).isler.find((x) => x.baslik === "Seçim dosyası hazırlansın").id;
  ok((await bul(id)).adimlar.map((a) => a.metin).join() === "Konuk bul,Çekim yap", "yönetici adımları satır satır verdi");

  // 2. Planlamacı: işaretler, yazar, link ve iş bağlar.
  await gir("pl2", "#/talimatlar");
  ok((await p.locator(`[data-talimatlar-satir="${id}"] [data-talimat-ilerleme="0/2"]`).count()) === 1, "Talimatlar sayfasında 0/2");
  ok((await p.locator('nav a[href="#/talimatlar"]').count()) >= 1, "menüde Talimatlar");
  await gir("pl2", `#/talimat/${id}`);
  await p.locator("[data-adim-bitti]").first().check();
  await p.locator("[data-adim-yaz]").fill("Arşiv tarandı");
  await p.keyboard.press("Enter");
  await p.locator("[data-adim-yaz]").fill("https://kurgu.example/dosya");
  await p.locator("[data-adim-ekle]").click();
  await p.waitForTimeout(200);
  let x = await bul(id);
  ok(x.adimlar[0].bitti?.kisiId === "pl2" && x.durum === "suruyor", "adım bitti, talimat sürüyor");
  ok(x.adimlar.length === 4 && x.adimlar[3].bag?.tur === "adres", "adım yazıldı, yapıştırılan link bağlandı");
  const pk = (await veri()).paketler.find((q) => q.durum === "uretimde" && !q.ozelId);
  await p.locator("[data-adim-bagla]").click();
  ok((await p.locator("[data-bagla-adaylar] li").count()) > 0, "aramadan önce son işler ve yakın planlar");
  await p.locator("[data-bagla-ara]").fill(pk.baslik);
  await p.locator(`[data-bagla="${pk.id}"]`).click();
  await p.waitForTimeout(200);
  x = await bul(id);
  ok(x.adimlar.some((a) => a.bag?.id === pk.id), "paket talimata bağlandı");
  await p.locator("[data-adim-bagla]").click();
  await p.locator("[data-bagla-ara]").fill(pk.baslik);
  await p.waitForTimeout(150);
  ok((await p.locator(`[data-bagla="${pk.id}"]`).count()) === 0, "bağlı iş ikinci kez çıkmaz");
  await p.keyboard.press("Escape");
  if (process.env.GORUNTU) await p.screenshot({ path: process.env.GORUNTU + "-planlamaci.png", fullPage: true });

  // 3. Paket sayfasından bağlama (başka paket).
  const pk2 = (await veri()).paketler.find((q) => (q.durum === "onaylandi" || q.durum === "uretimde") && q.id !== pk.id && !q.ozelId);
  await gir("pl2", `#/paketler/${pk2.id}`);
  await p.locator("[data-paket-islemler] .acilir-kap > button").click();
  await p.locator("[data-paket-talimata]").click();
  await p.locator(`[data-talimata-bagla="${id}"]`).click();
  await p.waitForTimeout(200);
  ok((await bul(id)).adimlar.some((a) => a.bag?.id === pk2.id), "paket sayfasından talimata bağlandı");

  // 4. Bağlı paket bitince talimat kendiliğinden ilerler; yönetici eksikleri görür.
  await gir("yo1", "#/talimatlar");
  const once = await p.locator(`[data-talimatlar-satir="${id}"] [data-talimat-ilerleme]`).getAttribute("data-talimat-ilerleme");
  await p.evaluate(([k, pid]) => { const d = JSON.parse(localStorage.getItem(k)); d.paketler.find((q) => q.id === pid).durum = "tamamlandi"; localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now())); }, [K, pk.id]);
  await gir("yo1", "#/talimatlar");
  const sonra = await p.locator(`[data-talimatlar-satir="${id}"] [data-talimat-ilerleme]`).getAttribute("data-talimat-ilerleme");
  ok(once === "2/6" && sonra === "3/6", `paket bitince kendiliğinden ilerledi: ${once} → ${sonra}`);
  ok((await p.locator(`[data-talimatlar-satir="${id}"] [data-talimat-eksik]`).innerText()).includes("Çekim yap"), "eksikler listede");
  await gir("yo1", `#/talimat/${id}`);
  const olay = await p.locator("[data-talimat-olaylar]").innerText();
  ok(olay.includes("iş bağladı") && olay.includes("adımı bitirdi") && olay.includes("talimatı verdi"), "gelişmeler yöneticinin önünde");
  if (process.env.GORUNTU) await p.screenshot({ path: process.env.GORUNTU + "-yonetici.png", fullPage: true });

  // 5. Biten kaybolmaz.
  await gir("pl2", `#/talimat/${id}`);
  await p.locator("[data-talimat-teslim-alani]").fill("İlk teslim.");
  await p.locator("[data-talimat-teslim]").click();
  await gir("yo1", `#/talimat/${id}`);
  await p.locator("[data-talimat-geri-ac]").click();
  await p.locator("[data-talimat-geri-notu]").fill("Çekim eksik.");
  await p.locator("[data-talimat-geri-gonder]").click();
  await p.waitForTimeout(200);
  ok((await p.locator("[data-talimat-olaylar]").innerText()).includes("İlk teslim."), "geri gönderilen teslim gelişmelerde duruyor");
  await gir("pl2", `#/talimat/${id}`);
  await p.locator("[data-talimat-teslim-alani]").fill("Tamamlandı.");
  await p.locator("[data-talimat-teslim]").click();
  await gir("yo1", `#/talimat/${id}`);
  await p.locator("[data-talimat-kabul]").click();
  for (const k of ["yo1", "pl2"]) {
    await gir(k, "#/talimatlar");
    await p.locator('[data-talimatlar-sekme="biten"]').click();
    ok((await p.locator(`[data-talimatlar-satir="${id}"]`).count()) === 1, `biten talimat duruyor (${k})`);
  }

  // 6. Kaldırılan geri alınır; sorumlu kaldıramaz.
  await gir("pl1", "#/talimat/is-tl1");
  ok((await p.locator("[data-talimat-kaldir]").count()) === 0 || !!(await veri()).kisiler.find((k) => k.id === "pl1").hesapYoneticisi, "sorumlu kaldıramaz");
  await gir("yo1", "#/talimat/is-tl1");
  await p.locator("[data-talimat-kaldir]").click();
  await p.waitForTimeout(200);
  ok(!!(await bul("is-tl1"))?.silindi, "kaldırılan kayıtta duruyor");
  await gir("pl1", "#/");
  ok((await p.locator('[data-yoneticiden-talimat="is-tl1"]').count()) === 0, "kaldırılan şeritte yok");
  await gir("yo1", "#/talimatlar");
  await p.locator('[data-talimatlar-sekme="kaldirilan"]').click();
  await p.locator('[data-talimatlar-satir="is-tl1"] [data-talimat-geri-al]').click();
  await p.waitForTimeout(200);
  ok(!(await bul("is-tl1")).silindi, "geri alındı");

  // 7. Eski türde verilmiş iş talimata döner; Planlama'nın kendi işi dönmez.
  await p.evaluate((k) => { const d = JSON.parse(localStorage.getItem(k)); d.isler.push({ id: "eski1", baslik: "Eski görev", etiketler: [], kisiler: ["pl2"], durum: "yapilacak", olusturan: "yo1", zaman: "2026-12-01T10:00:00Z" }, { id: "eski2", baslik: "Planlama işi", etiketler: [], kisiler: ["pl2"], durum: "yapilacak", olusturan: "pl1", zaman: "2026-12-01T10:00:00Z" }); localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now())); }, K);
  await gir("pl1", "#/"); await p.waitForTimeout(1200);
  ok((await bul("eski1")).talimat === true && (await bul("eski1")).sorumlular.join() === "pl2" && !(await bul("eski2")).talimat, "eski görev talimata döndü, Planlama işi aynı");

  // 8. 390 piksel.
  await p.setViewportSize({ width: 390, height: 844 });
  for (const dil of ["tr", "ar"])
    for (const yol of ["#/talimatlar", `#/talimat/${id}`, "#/talimat/is-tl1"]) {
      await gir("yo1", yol, dil);
      const t = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      ok(t <= 0, `390 pikselde taşma yok (${dil} ${yol}): ${t}`);
      if (process.env.GORUNTU && dil === "tr" && yol !== "#/talimat/is-tl1") await p.screenshot({ path: `${process.env.GORUNTU}-mobil-${yol.length}.png`, fullPage: true });
    }
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
