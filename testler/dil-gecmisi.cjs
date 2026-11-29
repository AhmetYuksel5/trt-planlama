// Script Editor'ün son yedi günü (kullanıcı: kontrol edilen işler 7 gün saklansın, sol menüde gün gün,
// basınca açılsın): dil denetmeni parçayı bitirince parçaya iz düşer, menüde bugünün altında görünür,
// işe basınca kontrol edilmiş metin açılır; 8 günlük iş listede yok, eski iz (hareket) de sayılır.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(900); };
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const yaz = (kod) => p.evaluate(([k, kod]) => {
    const d = JSON.parse(localStorage.getItem(k));
    new Function("d", kod)(d);
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K, kod]);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "ou2"); });
  await git("#/ana");
  const menu = p.locator("nav.menu [data-dil-gecmisi]");
  ok((await menu.count()) === 1, "sol menüde son 7 gün");
  ok((await menu.locator("[data-dg-gun]").count()) === 7, "yedi gün");

  // Dil denetmeni Kudüs paketinin metnini bitirir.
  const satir = p.locator('[data-parca="Metin"][data-parca-asama="dil"]').first();
  await satir.locator("[data-parca-alan]").fill("نص مدقق نهائي");
  await satir.locator("[data-dd-gonder]").click();
  await p.waitForTimeout(500);
  const d = await veri();
  const parca = d.paketler.find((x) => x.id === "p-kudus").parcalar.find((x) => x.ad === "Metin");
  ok(parca.asama === "tamam" && parca.dilDenetimi && parca.dilDenetimi.kisiId === "ou2", `parçada iz (${JSON.stringify(parca.dilDenetimi)})`);

  const bugun = await p.evaluate(() => { const t = new Date(); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; });
  const gun = menu.locator(`[data-dg-gun="${bugun}"]`);
  ok((await gun.getAttribute("aria-expanded")) === "true" && /\d/.test(await gun.innerText()), "bugün açık, sayılı");
  const is = menu.locator(`[data-dg-is="p-kudus~${parca.id}"]`);
  ok((await is.count()) === 1, "iş bugünün altında");
  // Güne basınca kapanır, yeniden açılır.
  await gun.click();
  ok((await is.count()) === 0, "güne basınca kapandı");
  await gun.click();
  await is.click();
  await p.waitForTimeout(500);
  ok((await p.locator("[data-dg-sayfa] [data-dg-metin]").innerText()).includes("نص مدقق نهائي"), "işe basınca kontrol edilmiş metin");
  ok((await p.locator("[data-dg-sayfa]").innerText()).includes("Samira"), "kontrol eden yazılı");
  ok((await is.getAttribute("aria-current")) === "page", "menüde açık iş vurgulu");

  // Eski iz: dilDenetimi'siz bitmiş parça hareketten; 8 günlük iş listede yok.
  await yaz(`
    const iki = new Date(Date.now() - 2 * 864e5).toISOString(), sekiz = new Date(Date.now() - 8 * 864e5).toISOString();
    const pk = d.paketler.find((x) => x.parcalar && x.parcalar.length && x.id !== "p-kudus");
    pk.parcalar = [...pk.parcalar, { id: "eski-1", ad: "Eski", metin: "نص قديم", asama: "tamam" }, { id: "eski-8", ad: "Cok", metin: "نص قديم جدا", asama: "tamam", dilDenetimi: { kisiId: "ou3", zaman: sekiz } }];
    d.hareketler.unshift({ id: "h-eski", zaman: iki, kisiId: "ou3", tip: "parcaTamam", paketId: pk.id, veri: { parca: "Eski", sahip: "" } });
    window.__pk = pk.id;
  `);
  await git("#/ana");
  ok((await menu.locator('[data-dg-is$="~eski-1"]').count()) === 0 && (await menu.locator('[data-dg-gun] .say').count()) >= 2, "iki gün önceki iş kapalı günde, sayısı görünüyor");
  const ikiGun = await p.evaluate(() => { const t = new Date(Date.now() - 2 * 864e5); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; });
  await menu.locator(`[data-dg-gun="${ikiGun}"]`).click();
  ok((await menu.locator('[data-dg-is$="~eski-1"]').count()) === 1, "eski parça hareketten bulundu");
  ok((await p.locator('[data-dg-is$="~eski-8"]').count()) === 0, "8 günlük iş yok");

  // Telefonda menü panelinde de; taşma yok (Arapça da).
  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await git("#/ana");
    await p.locator(".alt-cubuk button, .alt-cubuk a").last().click();
    await p.waitForTimeout(400);
    ok((await p.locator(".mobil-menu [data-dil-gecmisi] [data-dg-gun]").count()) === 7, `telefonun menüsünde yedi gün (${dil})`);
    const tasma = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(tasma === 0, `390px taşma yok (${dil}): ${tasma}`);
    await p.locator(".mobil-menu [data-dg-is]").first().click();
    await p.waitForTimeout(500);
    ok((await p.locator("[data-dg-sayfa]").count()) === 1, `telefonda işe basınca sayfası (${dil})`);
  }
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
