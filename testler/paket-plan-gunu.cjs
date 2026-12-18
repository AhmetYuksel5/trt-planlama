// Paketin plan günü kopyası (Paket.planGunu; kullanıcı: muhabire görev ve gün doğru gitsin). Kısıtlı muhabir gerçek kipte
// planı okuyamıyor: plana doğrudan giren paketin teslim günü yoksa Yapılacaklar'da "Teslim günü belirlenmedi"ye düşüyordu.
// Yazışta kendiliğinden (kaydet → planGunuIsle), eski süren paket açılışta (paketPlanGunleriniYaz). Muhabirin görüşü
// izleme kipinde, planlar olmadan (gerçek kipteki gibi).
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
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1100); };
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/");

  // Yarının planında muhabirin onaylı paketi: teslim günü yok, plan günü kopyası yok (eski kayıt).
  const ids = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const plan = d.planlar.find((x) => x.id === "nd-yarin");
    const kalip = d.paketler.find((x) => x.muhabirId);
    const pk = { ...kalip, id: "p-pg-1", kod: "PG1", planId: plan.id, planBaslikId: plan.basliklar[0]?.id, muhabirId: "mu1", durum: "onaylandi", baslik: "تقرير يوم الخطة", sonTarih: undefined, teslim: undefined, adim: undefined, gelismeId: undefined, oneriId: undefined, haftalikKalemId: undefined, ozelId: undefined, gorev: undefined, isaret: undefined, notlar: [] };
    delete pk.planGunu;
    d.paketler.unshift(pk);
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { plan: plan.id, tarih: plan.tarih };
  }, K);

  // 1. Açılış onarımı süren pakete plan gününü yazar.
  await git("#/");
  await p.waitForTimeout(800);
  let d = await veri();
  ok(d.paketler.find((x) => x.id === "p-pg-1")?.planGunu === ids.tarih, "açılışta süren pakete plan günü yazıldı");

  // 2. Muhabirin görüşü: planlar yok (gerçek kipte okuyamıyor), yönetici izliyor.
  await p.evaluate((k) => {
    localStorage.setItem("yedek-pg", localStorage.getItem(k));
    const d = JSON.parse(localStorage.getItem(k));
    d.planlar = [];
    d.haftalik = [];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    localStorage.setItem("trt-planlama-oturum", "yo3");
    sessionStorage.setItem("trt-planlama-izleme", "mu1");
  }, K);
  await git("#/yapilacaklar");
  const grup = await p.locator('[data-yapilacak="p-pg-1"]').evaluate((x) => x.closest("[data-yk-grup]")?.getAttribute("data-yk-grup")).catch(() => null);
  ok(grup === "yarin", "muhabirin Yapılacaklar'ında doğru gün (yarın), teslim günü belirsiz değil: " + grup);

  // 3. Yazışta kendiliğinden: plana yeni giren paket günü o an alır.
  await p.evaluate((k) => {
    sessionStorage.removeItem("trt-planlama-izleme");
    localStorage.setItem(k, localStorage.getItem("yedek-pg"));
    localStorage.setItem(k + "-iz", String(Date.now()));
    localStorage.setItem("trt-planlama-oturum", "pl2");
  }, K);
  await git("#/nextday/nd-yarin");
  d = await veri();
  const plan = d.planlar.find((x) => x.id === ids.plan);
  const g = d.gelismeler.find((x) => x.planId === plan.id && x.planBaslikId);
  if (g) {
    await p.locator("details:not([open]) > summary").evaluateAll((s) => s.forEach((x) => x.click()));
    await p.waitForTimeout(300);
    await p.locator(`[data-gelisme="${g.id}"]`).getByRole("button", { name: "Bu gelişmeye PKG ekle" }).click();
    await p.waitForTimeout(300);
    const f = p.locator(".gelisme-alti .form-kutu").first();
    await f.locator("[data-paket-strap]").fill("تقرير جديد بيوم الخطة");
    await f.getByRole("button", { name: /^Kaydet$/ }).click();
    await p.waitForTimeout(500);
    d = await veri();
    ok(d.paketler.find((x) => x.baslik === "تقرير جديد بيوم الخطة")?.planGunu === ids.tarih, "yeni paket plan gününü yazışta aldı");
  } else ok(false, "gelişmeli başlık bulunamadı");

  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
