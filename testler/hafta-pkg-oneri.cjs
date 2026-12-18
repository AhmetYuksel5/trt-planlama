// Weekly'de öneriden gelen gelişmeye "Bu gelişmeye PKG ekle"yle bağlanan PKG (kullanıcı: haftalıkta paketli kaydedildi,
// muhabir görevlendirildi; muhabirin sayfasında paketsiz göründü). PKG kaleminde öneri yazmıyor, öneri gelişme kaleminde:
// paket önerinin kimliğini gelişme kaleminden alır (haftalik.ts → kalemOneriId), önerinin paketi yazılır, muhabirin
// ekranında "paketsiz" yok. Eski kayıt (öneriye bağlanmamış paket) açılışta onarılır.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1200 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1200); };
  const oku = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/haftalik");

  const ids = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const plan = [...d.planlar].sort((a, c) => c.tarih.localeCompare(a.tarih))[0];
    plan.durum = "taslak";
    const gun = (s, n) => new Date(Date.parse(s) + n * 864e5).toISOString().slice(0, 10);
    const h = d.haftalik.find((x) => x.baslangic <= plan.tarih && gun(x.baslangic, 6) >= plan.tarih) || d.haftalik[0];
    h.durum = "toplantida";
    const baslikId = (d.basliklar.find((x) => x.aktif !== false) || d.basliklar[0]).id;
    // Muhabirin önerisi haftalık gündemde (kurgu metin).
    const o = { id: "o-hpo", muhabirId: "mu1", ulke: "lubnan", haberBasligi: "اعتصام جماهيري في الساحة", gelisme: "دعوة إلى اعتصام جماهيري مركزي", tur: "haber", bicim: "pkg", kanal: "sistem", durum: "degerlendiriliyor", zaman: new Date().toISOString(), hedefTarih: plan.tarih, sahaGerekli: false };
    d.oneriler.push(o);
    const ortak = { karar: "kabul", tarih: plan.tarih, tur: "haber", yer: "بيروت", muhabirler: ["mu1"], baslikId };
    h.kalemler = [
      { ...ortak, id: "kg-o", metin: "دعوة إلى اعتصام جماهيري مركزي", bicimler: [], oneriId: o.id },
      // "Bu gelişmeye PKG ekle": öneri yok, gelişmeye bağlı.
      { ...ortak, id: "kp-o", metin: "", bicimler: ["pkg"], paketBasligi: "حضور شعبي في مواجهة السلطة", gelismeKalemId: "kg-o" },
    ];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    localStorage.setItem("trt-planlama-oturum", "yo3");
    return { hid: h.id, plan: plan.id, tarih: plan.tarih };
  }, K);

  // 1. Kesinleşince PKG kaleminin paketi öneriye bağlı.
  await git("#/haftalik/" + ids.hid);
  await p.locator("[data-gozden-ac]").click(); await p.waitForTimeout(400);
  await p.locator("[data-gozden-kesinlestir]").click(); await p.waitForTimeout(800);
  let d = await oku();
  const pk = d.paketler.find((x) => x.haftalikKalemId === "kp-o" && x.planId === ids.plan);
  const o = d.oneriler.find((x) => x.id === "o-hpo");
  ok(!!pk, "PKG kalemi Next Day'de paket açtı");
  ok(pk?.oneriId === "o-hpo", "paket önerinin kimliğini gelişme kaleminden aldı: " + pk?.oneriId);
  ok(o.paketId === pk?.id, "önerinin paketi yazıldı");
  ok(o.durum === "planaEklendi", "öneri plana eklendi: " + o.durum);

  // 2. Muhabirin ekranı: Önerilerim'de "paketsiz" yok.
  await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "mu1"));
  await git("#/oneriler");
  const satir = p.locator('li:has(a[href="#/oneriler/o-hpo"])').first();
  ok((await satir.count()) === 1, "öneri muhabirin listesinde");
  ok((await satir.locator("[data-paketsiz], [data-oneri-paketsiz]").count()) === 0, "muhabirin listesinde 'paketsiz' yok");
  await git("#/oneriler/o-hpo");
  ok((await p.locator("[data-paketsiz], [data-oneri-paketsiz]").count()) === 0, "önerinin sayfasında 'paketsiz' yok");

  // 3. Eski kayıt: öneriye bağlanmamış paket açılışta onarılır.
  await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const p = d.paketler.find((x) => x.haftalikKalemId === "kp-o");
    delete p.oneriId;
    d.oneriler.find((x) => x.id === "o-hpo").paketId = undefined;
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    localStorage.setItem("trt-planlama-oturum", "pl1");
  }, K);
  await git("#/");
  await p.waitForTimeout(800);
  d = await oku();
  const pk2 = d.paketler.find((x) => x.haftalikKalemId === "kp-o");
  ok(pk2?.oneriId === "o-hpo", "açılışta paket öneriye bağlandı");
  ok(d.oneriler.find((x) => x.id === "o-hpo").paketId === pk2?.id, "açılışta önerinin paketi yazıldı");

  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
