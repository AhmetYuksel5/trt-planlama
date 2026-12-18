// Weekly'de öneriden gelen gelişmeye "Bu gelişmeye PKG ekle"yle bağlanan PKG (kullanıcı: haftalıkta paketli kaydedildi,
// muhabir görevlendirildi; muhabirin sayfasında paketsiz göründü). PKG kaleminde öneri yazmıyor, öneri gelişme kaleminde:
// paket önerinin kimliğini gelişme kaleminden alır (haftalik.ts → kalemOneriId), önerinin paketi yazılır, muhabirin
// ekranında "paketsiz" yok. Eski kayıt (öneriye bağlanmamış paket) açılışta onarılır. Planı henüz açılmamış güne giden
// paketli haber: paket kesinleşmede planı olmadan doğuyor (muhabire görev şimdi), plan açılınca aynı paket plana
// bağlanıyor; öneride "paket bekleniyor" işareti, muhabirin ekranında "paketsiz" yazmaz.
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
      // Muhabir yalnız gelişmede (kullanıcı: gelişmenin içinde görevlendirilen paket muhabire düşmüyordu).
      { ...ortak, muhabirler: [], id: "kp-o", metin: "", bicimler: ["pkg"], paketBasligi: "حضور شعبي في مواجهة السلطة", gelismeKalemId: "kg-o" },
      { ...ortak, tarih: bos, id: "kg-o2", metin: "تطور لاحق", bicimler: [], oneriId: o2.id },
      // Kararı verilmemiş, gelişmeye bağlı, kendi muhabiri olmayan PKG: "PKG … TBC" sayılıp kendiliğinden Next Day'e
      // gidiyordu (paket değerlendiriliyor, muhabire görev yok). Kararı toplantı verir.
      { ...ortak, karar: "bekliyor", muhabirler: [], id: "kp-o3", metin: "", bicimler: ["pkg"], paketBasligi: "تقرير ثالث للتطور", gelismeKalemId: "kg-o" },
      { ...ortak, muhabirler: [], tarih: bos, id: "kp-o2", metin: "", bicimler: ["pkg"], paketBasligi: "تقرير لاحق", gelismeKalemId: "kg-o2" },
    ];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    localStorage.setItem("trt-planlama-oturum", "yo3");
    return { hid: h.id, plan: plan.id, tarih: plan.tarih, bos };
  }, K);

  // 1. Kesinleşince PKG kaleminin paketi öneriye bağlı.
  await git("#/haftalik/" + ids.hid);
  ok(await p.locator("[data-gozden-ac]").isDisabled(), "gelişmeye bağlı PKG'nin kararı bekleniyor: kesinleştirme kapalı");
  let d = await oku();
  const k3 = d.haftalik.find((x) => x.id === ids.hid).kalemler.find((x) => x.id === "kp-o3");
  ok(d.haftalik.find((x) => x.id === ids.hid).durum === "toplantida" && k3.karar === "bekliyor", "kendiliğinden 'Next Day'de karar'a gitmedi: " + k3.karar);
  // Toplantı kabul eder.
  await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.haftalik.forEach((h) => h.kalemler.forEach((x) => { if (x.id === "kp-o3") x.karar = "kabul"; }));
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
  }, K);
  await git("#/haftalik/" + ids.hid);
  await p.locator("[data-gozden-ac]").click(); await p.waitForTimeout(400);
  await p.locator("[data-gozden-kesinlestir]").click(); await p.waitForTimeout(800);
  d = await oku();
  const pk3 = d.paketler.find((x) => x.haftalikKalemId === "kp-o3" && x.planId === ids.plan);
  ok(pk3?.durum === "onaylandi" && pk3.muhabirId === "mu1" && pk3.oneriId === "o-hpo", "kabul edilen bağlı PKG: onaylı, gelişmenin muhabirine, öneriye bağlı");
  const pk = d.paketler.find((x) => x.haftalikKalemId === "kp-o" && x.planId === ids.plan);
  const o = d.oneriler.find((x) => x.id === "o-hpo");
  ok(!!pk, "PKG kalemi Next Day'de paket açtı");
  ok(pk?.oneriId === "o-hpo", "paket önerinin kimliğini gelişme kaleminden aldı: " + pk?.oneriId);
  ok(pk?.muhabirId === "mu1" && !pk?.muhabirTbc, "PKG'nin muhabiri yoksa gelişmeninki: " + pk?.muhabirId);
  ok(o.paketId === pk?.id, "önerinin paketi yazıldı");
  ok(o.durum === "planaEklendi", "öneri plana eklendi: " + o.durum);
  const o2 = d.oneriler.find((x) => x.id === "o-hpo2");
  // Paketi kesinleşmede (plansız) doğdu: "paket bekleniyor" işareti konmaz.
  ok(!!ids.bos && o2.durum === "planaEklendi" && !o2.paketBekleniyor, "planı açılmamış güne giden öneri: plana eklendi, paketi doğduğu için bekleme işareti yok");
  // Kullanıcı: paketle görevlendirilen muhabire görev düşmüyordu (paket o günün planı açılınca doğuyordu).
  const erken = d.paketler.find((x) => x.haftalikKalemId === "kp-o2");
  ok(!!erken && !erken.planId && erken.sonTarih === ids.bos && erken.muhabirId === "mu1" && erken.durum === "onaylandi", "planı açılmamış günün paketi şimdiden: plansız, teslim günü haberin günü, muhabire");
  ok(erken?.oneriId === "o-hpo2" && o2.paketId === erken?.id, "erken paket öneriye bağlı");
  ok(d.hareketler.some((h) => h.tip === "paketOnaylandi" && h.paketId === erken?.id && h.veri?.kime === "mu1"), "muhabire görev bildirimi");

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

  // Muhabirin Yapılacaklar'ında görev.
  await git("#/yapilacaklar");
  ok((await p.locator(`[data-yapilacak="${erken?.id}"]`).count()) === 1, "muhabirin Yapılacaklar'ında paket görevi");

  // 3. Eski kayıt: öneriye bağlanmamış paket açılışta onarılır.
  await p.evaluate((k) => {
    sessionStorage.removeItem("trt-planlama-izleme");
    const d = JSON.parse(localStorage.getItem("yedek-hpo"));
    const p = d.paketler.find((x) => x.haftalikKalemId === "kp-o");
    delete p.oneriId;
    // Muhabirsiz açılmış eski paket (gelişme kuralından önce).
    delete p.muhabirId;
    p.muhabirTbc = true;
    d.oneriler.find((x) => x.id === "o-hpo").paketId = undefined;
    delete d.oneriler.find((x) => x.id === "o-hpo2").paketBekleniyor;
    // Bu kuraldan önce kesinleşmiş hafta: erken paket hiç açılmamış (kullanıcının durumu).
    d.paketler = d.paketler.filter((x) => x.haftalikKalemId !== "kp-o2");
    d.haftalik.forEach((h) => h.kalemler.forEach((x) => { if (x.id === "kp-o2") delete x.aktarim; }));
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    localStorage.setItem("trt-planlama-oturum", "pl1");
  }, K);
  await git("#/");
  await p.waitForTimeout(800);
  d = await oku();
  const pk2 = d.paketler.find((x) => x.haftalikKalemId === "kp-o");
  ok(pk2?.oneriId === "o-hpo", "açılışta paket öneriye bağlandı");
  ok(pk2?.muhabirId === "mu1" && !pk2?.muhabirTbc, "açılışta muhabirsiz paket gelişmenin muhabirine verildi");
  ok(d.hareketler.some((h) => h.tip === "paketOnaylandi" && h.paketId === pk2?.id && h.veri?.kime === "mu1"), "muhabire görev bildirimi");
  // Önerinin iki bağlı PKG'si var (kp-o, kp-o3): paket bağı bunlardan biri.
  ok(d.paketler.some((x) => x.id === d.oneriler.find((y) => y.id === "o-hpo").paketId && x.oneriId === "o-hpo"), "açılışta önerinin paketi yazıldı");
  // Eski kesinleşmenin paketi açılışta doğdu: öneri işaretlenmez, paketi yazılır.
  ok(!d.oneriler.find((x) => x.id === "o-hpo2").paketBekleniyor, "paketi açılışta doğan öneri 'paket bekleniyor' işaretlenmedi");
  const onarilan = d.paketler.find((x) => x.haftalikKalemId === "kp-o2");
  ok(!!onarilan && !onarilan.planId && onarilan.muhabirId === "mu1", "eski kesinleşmenin paketi açılışta açıldı (muhabire görev)");

  // 4. O günün planı açılınca aynı paket plana bağlanır, ikinci paket açılmaz.
  await p.evaluate(([k, bos, kaynak]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const ornek = d.planlar.find((x) => x.id === kaynak);
    d.planlar.push({ ...ornek, id: "nd-hpo-bos", tarih: bos, durum: "taslak", basliklar: [], hazirPaketler: [], gorevlendirmeler: [], ekip: [] });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K, ids.bos, ids.plan]);
  await git("#/");
  await p.waitForTimeout(800);
  d = await oku();
  const bagli = d.paketler.filter((x) => x.haftalikKalemId === "kp-o2" && x.durum !== "iptal");
  ok(bagli.length === 1 && bagli[0].id === onarilan?.id && bagli[0].planId === "nd-hpo-bos" && !!bagli[0].planBaslikId, "plan açılınca aynı paket plana bağlandı: " + bagli.map((x) => x.id + "@" + x.planId).join(","));

  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
