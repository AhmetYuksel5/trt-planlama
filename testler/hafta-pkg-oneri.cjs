// Weekly'de öneriden gelen gelişmeye "Bu gelişmeye PKG ekle"yle bağlanan PKG (kullanıcı: haftalıkta paketli kaydedildi,
// muhabir görevlendirildi; muhabirin sayfasında paketsiz göründü). PKG kaleminde öneri yazmıyor, öneri gelişme kaleminde:
// paket önerinin kimliğini gelişme kaleminden alır (haftalik.ts → kalemOneriId), önerinin paketi yazılır, muhabirin
// ekranında "paketsiz" yok. Eski kayıt (öneriye bağlanmamış paket) açılışta onarılır. Planı henüz açılmamış güne giden
// paketli haber: paket plan açılınca doğuyor, o güne dek öneride "paket bekleniyor" işareti, "paketsiz" yazmaz.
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
    // İkinci öneri: haftanın planı açılmamış günü (kullanıcının durumu: haber 20'sinde, plan yalnız yarına açılıyor).
    // En son planın ertesi günü: planı yok, muhabirin listesinde "Yakında".
    const bos = gun(plan.tarih, 1);
    // Günler önce gönderilmiş (kullanıcının önerisi gibi): muhabirin listesinde "Yakında"da, durum rozetiyle.
    const o2 = { ...o, id: "o-hpo2", haberBasligi: "تقرير لاحق في الأسبوع", hedefTarih: bos, zaman: new Date(Date.now() - 5 * 864e5).toISOString() };
    d.oneriler.push(o2);
    h.kalemler = [
      { ...ortak, id: "kg-o", metin: "دعوة إلى اعتصام جماهيري مركزي", bicimler: [], oneriId: o.id },
      // "Bu gelişmeye PKG ekle": öneri yok, gelişmeye bağlı.
      { ...ortak, id: "kp-o", metin: "", bicimler: ["pkg"], paketBasligi: "حضور شعبي في مواجهة السلطة", gelismeKalemId: "kg-o" },
      { ...ortak, tarih: bos, id: "kg-o2", metin: "تطور لاحق", bicimler: [], oneriId: o2.id },
      { ...ortak, tarih: bos, id: "kp-o2", metin: "", bicimler: ["pkg"], paketBasligi: "تقرير لاحق", gelismeKalemId: "kg-o2" },
    ];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    localStorage.setItem("trt-planlama-oturum", "yo3");
    return { hid: h.id, plan: plan.id, tarih: plan.tarih, bos };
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
  const o2 = d.oneriler.find((x) => x.id === "o-hpo2");
  ok(!!ids.bos && o2.durum === "planaEklendi" && o2.paketBekleniyor === true, "planı açılmamış güne giden öneri: plana eklendi, paket bekleniyor");
  ok(!d.paketler.some((x) => x.haftalikKalemId === "kp-o2"), "o günün paketi henüz doğmadı");

  // 2. Muhabirin ekranı: Önerilerim'de "paketsiz" yok. Gerçek kipte muhabir Weekly'yi ve planları okuyamıyor
  // (kısıtlı okuma); demoda okuyabildiği için rozet gizleniyordu, hata görünmüyordu. Burada onun gördüğü kayıt.
  await p.evaluate((k) => {
    localStorage.setItem("yedek-hpo", localStorage.getItem(k));
    const d = JSON.parse(localStorage.getItem(k));
    d.haftalik = [];
    d.planlar = [];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    // Kullanıcının durumu: yönetici muhabiri izliyor (izlemede açılış işleri çalışmaz, kayıt muhabirin gördüğü).
    localStorage.setItem("trt-planlama-oturum", "yo3");
    sessionStorage.setItem("trt-planlama-izleme", "mu1");
  }, K);
  await git("#/oneriler");
  const satir = p.locator('li:has(a[href="#/oneriler/o-hpo"])').first();
  ok((await satir.count()) === 1, "öneri muhabirin listesinde");
  ok((await satir.locator("[data-paketsiz], [data-oneri-paketsiz]").count()) === 0, "muhabirin listesinde 'paketsiz' yok");
  await git("#/oneriler/o-hpo");
  ok((await p.locator("[data-paketsiz], [data-oneri-paketsiz]").count()) === 0, "önerinin sayfasında 'paketsiz' yok");
  await git("#/oneriler");
  const satir2 = p.locator('li:has(a[href="#/oneriler/o-hpo2"])').first();
  ok((await satir2.count()) === 1 && (await satir2.locator("[data-paketsiz], [data-oneri-paketsiz]").count()) === 0, "paketi bekleyen haber muhabirin listesinde 'paketsiz' değil");

  // 3. Eski kayıt: öneriye bağlanmamış paket açılışta onarılır.
  await p.evaluate((k) => {
    sessionStorage.removeItem("trt-planlama-izleme");
    const d = JSON.parse(localStorage.getItem("yedek-hpo"));
    const p = d.paketler.find((x) => x.haftalikKalemId === "kp-o");
    delete p.oneriId;
    d.oneriler.find((x) => x.id === "o-hpo").paketId = undefined;
    delete d.oneriler.find((x) => x.id === "o-hpo2").paketBekleniyor;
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
  ok(d.oneriler.find((x) => x.id === "o-hpo2").paketBekleniyor === true, "açılışta paketi bekleyen öneri işaretlendi");

  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
