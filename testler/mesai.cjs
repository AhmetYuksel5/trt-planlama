// Mesaiye göre bildirim (kullanıcı: personelin çalışma vakitleri belli, Script Editor ve Newsdesk'e
// düşen bildirim yalnız o an mesaide olana gitsin; kimse yoksa ilk vardiyaya girene). Vardiyalar
// rotadan aktarılan çalışma programında; rotada olmayan kişi her bildirimi alır, kişiye yazılan da.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const SA = 3600_000;
// İstanbul saatiyle vardiya: başladığı gün ve "SS:DD-SS:DD" (gece yarısını geçebilir).
const ist = (ms) => new Date(ms + 3 * SA).toISOString();
const vardiya = (bas, bit) => ({ gun: ist(bas).slice(0, 10), deger: `${ist(bas).slice(11, 16)}-${ist(bit).slice(11, 16)}` });

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(800); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/ana");

  const simdi = Date.now();
  const kisiler = {};
  const ekle = (id, bas, bit) => { const v = vardiya(bas, bit); (kisiler[id] ??= {})[v.gun] = v.deger; };
  // Script Editor: ou2 şimdi mesaide (1 saattir), ou3 iki saat sonra giriyor, ou4 rotada yok.
  ekle("ou2", simdi - 1 * SA, simdi + 7 * SA);
  ekle("ou3", simdi + 2 * SA, simdi + 10 * SA);
  // Newsdesk: nd3 mesaide, nd4 akşam; öbürleri rotada yok.
  ekle("nd3", simdi - 2 * SA, simdi + 6 * SA);
  ekle("nd4", simdi + 4 * SA, simdi + 12 * SA);
  const gun = (n) => new Date(simdi + n * 24 * SA + 3 * SA).toISOString().slice(0, 10);
  await p.evaluate(([k, kisiler, bas, bit, zaman, z]) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.rotaProgramlari = [{ id: "rp-test", sekme: "test", bas, bit, kisiler, eslesmeyen: [], surum: 2, kisiId: "pl1", zaman }];
    const pk = d.paketler[0].id;
    const h = (id, zaman, kisiId, veri) => ({ id, zaman, kisiId, tip: "parcaGeldi", paketId: pk, veri });
    d.hareketler = [
      h("h-A", z.A, "mu1", { parca: "A", sahip: "scriptEditor" }),
      h("h-B", z.B, "mu1", { parca: "B", sahip: "scriptEditor" }),
      h("h-C", z.C, "mu1", { parca: "C", sahip: "newsdesk" }),
      h("h-D", z.A, "mu1", { parca: "D", sahip: "scriptEditor", kime: "ou3" }),
      h("h-E", z.A, "mu1", { parca: "E", sahip: "planlama" }),
      ...d.hareketler,
    ];
    // ou2 zile B'den sonra, vardiyasından önce bakmış: B vardiya başlarken okunmamış görünmeli.
    d.okundu = { ...d.okundu, ou2: z.bakis };
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K, kisiler, gun(-2), gun(3), new Date(simdi).toISOString(), {
    A: new Date(simdi - 5 * 60_000).toISOString(),
    // B üç saat önce: o an Script Editor'de kimse mesaide değil; ilk giren ou2 (bir saat önce).
    B: new Date(simdi - 3 * SA).toISOString(),
    C: new Date(simdi - 5 * 60_000).toISOString(),
    bakis: new Date(simdi - 2 * SA).toISOString(),
  }]);

  const zil = async (kim) => {
    await p.evaluate((x) => localStorage.setItem("trt-planlama-oturum", x), kim);
    await git("#/ana");
    // Zil açılınca okundu yazılıyor: okunmamış sayısı açmadan önce, düğmenin rozetinden.
    const okunmamis = +((await p.locator(`button[aria-label="Bildirimler"] .rozet-say`).first().textContent({ timeout: 500 }).catch(() => "0")) || 0);
    await p.click(`button[aria-label="Bildirimler"]`);
    await p.waitForTimeout(300);
    const satirlar = await p.locator("[data-bildirim]").evaluateAll((l) => l.map((a) => ({ id: a.getAttribute("data-bildirim"), yeni: a.classList.contains("yeni") })));
    return { ...Object.fromEntries(satirlar.map((x) => [x.id, x])), okunmamis };
  };

  let z = await zil("ou2");
  ok(z["h-A"], "mesaideki Script Editor bildirimi alıyor");
  ok(z["h-B"], "kimse mesaide değilken düşen bildirim ilk vardiyaya girene");
  // Okunmamış: zile vardiyadan önce bakılmış (okundu B'den sonra); B vardiya başlarken okunmamış sayılmalı.
  const ilkSayi = z.okunmamis;
  await p.evaluate(([k, bakis]) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.hareketler = d.hareketler.filter((h) => h.id !== "h-B");
    d.okundu = { ...d.okundu, ou2: bakis };
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K, new Date(simdi - 2 * SA).toISOString()]);
  z = await zil("ou2");
  ok(ilkSayi - z.okunmamis === 1, `vardiyadan önce zile bakılmış olsa da okunmamış sayılıyor (${ilkSayi} → ${z.okunmamis})`);
  z = await zil("ou3");
  ok(!z["h-A"], "mesai dışındaki Script Editor almıyor");
  ok(!z["h-B"], "sonra giren almıyor (ilk giren aldı)");
  ok(z["h-D"], "kişiye yazılan bildirim mesaiye bakmıyor");
  z = await zil("ou4");
  ok(z["h-A"], "rotada olmayan kişi her bildirimi alıyor");
  ok(!z["h-C"], "Script Editor Newsdesk bildirimini almıyor");
  z = await zil("nd3");
  ok(z["h-C"], "mesaideki Newsdesk alıyor");
  z = await zil("nd4");
  ok(!z["h-C"], "mesai dışındaki Newsdesk almıyor");
  z = await zil("pl2");
  ok(z["h-E"], "Planlama'ya düşen bildirim mesaiye bakmıyor");

  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
