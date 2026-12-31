// Görev postasında adresi olmayan muhabir (kullanıcı: adres sonradan eklendiği halde "e-posta yok" kalıyordu): liste
// açıkken eklenen adres hemen görünür ve iş seçilir; adres o ekrandan da eklenir; paket sayfasında da.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1440, height: 1000 } });
  const p = await c.newPage();
  p.setDefaultTimeout(8000);
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(900); };
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/");
  // Onaylı planın kabul edilmiş paketi; muhabirinin hiçbir adresi yok.
  const { planId, paketId, mu } = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const x = d.paketler.find((y) => y.planId && y.muhabirId && !y.ozelId && y.durum === "onaylandi" && y.tur === "haber" && !y.takdirBildirimi) ?? d.paketler.find((y) => y.planId && y.muhabirId && !y.ozelId && y.tur === "haber");
    x.durum = "onaylandi"; delete x.takdirBildirimi; delete x.muhabirTbc;
    Object.assign(d.kisiler.find((y) => y.id === x.muhabirId), { eposta: "", kisiselEposta: undefined, kurumEposta: undefined });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { planId: x.planId, paketId: x.id, mu: x.muhabirId };
  }, K);
  await git(`#/nextday/${planId}/takdir`);
  const s = p.locator(`[data-takdir-paket="${paketId}"]`);
  ok((await s.locator("[data-adres-ekle]").count()) === 1 && (await s.locator("[data-takdir-secim]").isDisabled()), "adres yokken ekleme alanı, iş seçilemez");
  await s.locator("[data-adres-ekle-alan]").fill("yanlis");
  await s.locator("[data-adres-ekle-kaydet]").click(); await p.waitForTimeout(200);
  ok(!(await veri()).kisiler.find((x) => x.id === mu).kurumEposta, "geçersiz adres yazılmaz");
  if (process.env.EKRAN) await p.screenshot({ path: `${process.env.EKRAN}/adres.png` });
  await s.locator("[data-adres-ekle-alan]").fill("yeni@kurgu.example");
  await s.locator("[data-adres-ekle-kaydet]").click(); await p.waitForTimeout(400);
  ok((await s.locator("[data-takdir-kime]").innerText()).includes("yeni@kurgu.example") && (await s.locator("[data-takdir-secim]").isChecked()), "eklenen adres hemen göründü, iş seçildi");

  // Başka sekmede eklenen adres açık listeye düşer.
  await p.evaluate(([k, mu]) => { const d = JSON.parse(localStorage.getItem(k)); d.kisiler.find((x) => x.id === mu).kurumEposta = undefined; localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now())); }, [K, mu]);
  await git(`#/nextday/${planId}/takdir`);
  ok((await s.locator("[data-adres-ekle]").count()) === 1, "liste adressiz açıldı");
  const q = await c.newPage();
  await q.goto(B + "#/muhabirler/" + mu); await q.waitForTimeout(900);
  await q.evaluate(([k, mu]) => { const d = JSON.parse(localStorage.getItem(k)); d.kisiler.find((x) => x.id === mu).eposta = "sekme@kurgu.example"; localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now())); }, [K, mu]);
  await p.waitForTimeout(1500);
  ok((await s.locator("[data-takdir-kime]").innerText().catch(() => "")).includes("sekme@kurgu.example") && (await s.locator("[data-takdir-secim]").isChecked()), "başka sekmede eklenen adres açık listede göründü");
  await q.close();
  await p.setViewportSize({ width: 390, height: 844 });
  await p.evaluate(([k, mu]) => { const d = JSON.parse(localStorage.getItem(k)); d.kisiler.find((x) => x.id === mu).eposta = ""; localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now())); }, [K, mu]);
  for (const dil of ["tr", "ar"]) {
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await git(`#/nextday/${planId}/takdir`);
    ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0 && (await s.locator("[data-adres-ekle-alan]").boundingBox()).height >= 44, `390 ${dil}: taşma yok, alan 44 piksel`);
  }
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
