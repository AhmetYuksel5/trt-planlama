// Günlük planı kaçıran öneri sonraki güne alınır (kullanıcı: toplantıdan sonra gelen öneriyi öneriye tıklayıp
// bir sonraki güne alabilelim): günü geçmiş ya da günün Next Day planı onaylanmış, plana girmemiş öneride ⋯
// menüsünde "… gününe al"; öneri planı onaylanmamış ilk güne geçer, o günün gelen önerilerine düşer, hareket yazılır.
// Kaçırılmamış öneride (planı açık gün) madde yok.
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
  const gir = async (yol) => { await p.goto("about:blank"); await p.goto(B + yol); await p.waitForTimeout(1000); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await gir("#/ana");
  const bilgi = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const gun = (n) => { const x = new Date(); x.setDate(x.getDate() + n); return x.toLocaleDateString("sv-SE"); };
    const o = d.oneriler.find((x) => x.muhabirId && !x.talimatVeren && (!x.kaynakTuru || x.kaynakTuru === "muhabir") && x.yon !== "muhabire");
    if (!o) return null;
    // Yarının planı onaylı: toplantı bitti, yarına gelen öneri kaçtı.
    const yarin = gun(1);
    let plan = d.planlar.find((x) => x.tarih === yarin);
    if (plan) plan.durum = "onayli";
    else { const ornek = d.planlar[0]; d.planlar.push({ ...ornek, id: "pl-yarin-test", tarih: yarin, durum: "onayli", basliklar: [], gelismeler: [] }); }
    const kapali = (g) => g <= gun(0) || d.planlar.some((x) => x.tarih === g && (x.durum === "onayli" || x.durum === "devralindi"));
    let hedef = gun(1);
    while (kapali(hedef)) { const x = new Date(hedef + "T12:00:00"); x.setDate(x.getDate() + 1); hedef = x.toLocaleDateString("sv-SE"); }
    const temel = { ...o, durum: "yeni", bitisTarih: undefined, hafta: undefined, haftaGunu: undefined, planId: undefined, planTarihi: undefined, paketId: undefined, baslikId: undefined,
      arsiv: undefined, arsivdenCikti: undefined, kopyaKaynagi: undefined, satirlar: undefined, tur: "haber", bicim: "pkg", kanal: "telefon", yanitId: undefined, cagriId: undefined, zaman: gun(-1) + "T20:00:00.000Z" };
    d.oneriler.push({ ...temel, id: "o-kacan", hedefTarih: yarin, haberBasligi: "مقترح جاء بعد الاجتماع" });
    d.oneriler.push({ ...temel, id: "o-gecmis", hedefTarih: gun(-3), bitisTarih: gun(-2), haberBasligi: "مقترح فات يومه" });
    d.oneriler.push({ ...temel, id: "o-acik", hedefTarih: gun(9), haberBasligi: "مقترح في موعده" });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", "1");
    return { hedef };
  }, K);
  ok(!!bilgi, "örnek muhabir önerisi bulundu");
  const madde = async (id) => {
    await gir("#/oneriler/" + id);
    // Menüde başka madde yoksa ⋯ düğmesi hiç çıkmıyor.
    const d = p.locator('[data-oneri-alt] button[aria-haspopup="menu"]').first();
    if (await d.count()) { await d.click(); await p.waitForTimeout(150); }
    return p.locator("[data-oneri-sonraki-gun]");
  };
  const oku = (id) => p.evaluate(([k, id]) => { const d = JSON.parse(localStorage.getItem(k)); return { o: d.oneriler.find((x) => x.id === id), h: d.hareketler.filter((x) => x.oneriId === id && x.tip === "oneriSonrakiGuneAlindi") }; }, [K, id]);

  ok((await (await madde("o-acik")).count()) === 0, "kaçırılmamış öneride madde yok");
  for (const id of ["o-kacan", "o-gecmis"]) {
    const m = await madde(id);
    ok((await m.count()) === 1, id + ": ⋯ menüsünde sonraki güne al");
    if (!(await m.count())) continue;
    await m.click(); await p.waitForTimeout(400);
    const { o, h } = await oku(id);
    ok(o.hedefTarih === bilgi.hedef && !o.bitisTarih, `${id}: planı onaylanmamış ilk güne geçti (${o.hedefTarih} = ${bilgi.hedef})`);
    ok(h.length === 1 && h[0].veri.tarih === bilgi.hedef, id + ": hareket yazıldı");
    ok((await (await madde(id)).count()) === 0, id + ": taşındıktan sonra madde yok");
  }
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
