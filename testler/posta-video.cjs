// Görev postasının yanıtındaki video bağlantısı pakete (src/postaVideo.ts, eylemler.ts → postaVideosunuIsle).
// Kutu kapı yerine window.__postaCek ile sahte; adresler ve adlar kurgusal.
// Postadan video/slug askıda (postaVideo.ts → postaVideoSlugAcik): bu test kuralı anahtarı açarak sınar.
const { chromium } = require(process.env.PW);
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: 1280, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (x) => x.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(700); };
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const paket = async (id) => (await veri()).paketler.find((x) => x.id === id);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-posta-video-slug", "ac"); });
  await git("#/posta");

  const STRAP_A = "افتتاح محطة تحلية المياه الجديدة في الساحل";
  const STRAP_C = "مهرجان الزيتون السنوي في القرى الجبلية";
  const KONU_A = `تكليف تقرير من غزة | ${STRAP_A}`;
  const once = (gun) => new Date(Date.now() - gun * 86400000).toISOString();
  const kur = await p.evaluate(([k, sa, sc, ka, o1]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const adres = { mu1: "birinci.muhabir@kurgu.example", mu2: "ikinci.muhabir@kurgu.example", mu3: "ucuncu.muhabir@kurgu.example" };
    d.kisiler = d.kisiler.map((x) => (adres[x.id] ? { ...x, eposta: adres[x.id], kurumEposta: undefined, kisiselEposta: undefined } : x));
    const sablon = d.paketler.find((x) => x.durum === "onaylandi" && !x.uretim && !x.ozelId) ?? d.paketler.find((x) => x.durum === "onaylandi");
    const yeni = (id, muhabirId, baslik, ek = {}) => ({ ...sablon, id, kod: id.toUpperCase(), muhabirId, baslik, durum: "onaylandi", uretim: undefined, adim: undefined, parcalar: undefined, video: undefined, videoIade: undefined, ozelId: undefined, notlar: [], isaret: undefined, ...ek });
    // A: balonsuz, görev postası sistemden gitti (konu kayıtlı). C1/C2: aynı muhabirin aynı straplı iki paketi.
    d.paketler.unshift(
      yeni("pv-a", "mu1", sa, { takdirBildirimi: { zaman: o1, kisiId: "pl2", konu: ka } }),
      yeni("pv-c1", "mu3", sc),
      yeni("pv-c2", "mu3", sc),
      yeni("pv-d", "mu1", "حملة تشجير واسعة في ضواحي العاصمة"),
    );
    // B: balonlu parçalı paket, parçalar dönmüş; video gelince durak geçer.
    d.paketler = d.paketler.map((x) =>
      x.id === "p-kudus" ? { ...x, takdirBildirimi: { zaman: new Date(Date.now() - 2 * 86400000).toISOString(), kisiId: "pl2" }, parcalar: x.parcalar.map((y) => ({ ...y, asama: "tamam" })), uretim: { ...x.uretim, parca: { ...x.uretim.parca, stand: false, gfx: false } } } : x,
    );
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    const kb = d.paketler.find((x) => x.id === "p-kudus");
    return { bBaslik: kb.baslik, bAdim: kb.adim };
  }, [K, STRAP_A, STRAP_C, KONU_A, once(1)]);

  let sira = 0;
  const posta = (kimden, konu, metin, gun = 0) => ({ kimden, kimdenAd: "Kurgu Muhabir", konu, metin, zaman: once(gun), mesajKimligi: `<pv-${++sira}@kurgu.example>` });
  const cek = async (mesajlar) => {
    await p.evaluate((m) => { window.__postaCek = () => m; }, mesajlar);
    await p.locator("[data-posta-cek]").click();
    await p.waitForTimeout(900);
  };
  const imza = "\n\nمع التحية\nKurgu Muhabir\nhttps://www.kurgu.example/muhabir\nhttps://www.youtube.com/@kurgu-kanal-imza";

  // Demoda çekme düğmesi yalnız test kutusu verilince
  await git("#/posta");
  ok((await p.locator("[data-posta-cek]").count()) === 0, "demoda çekme düğmesi yok");
  await p.evaluate(() => { window.__postaCek = () => []; });
  await git("#/posta");
  ok((await p.locator("[data-posta-cek]").count()) === 0, "sayfa yenilenince sahte kutu da gider");
  await p.evaluate(() => { window.__postaCek = () => []; });
  await p.goto(B + "#/oneriler"); await p.waitForTimeout(300);
  await p.goto(B + "#/posta"); await p.waitForTimeout(500);
  ok((await p.locator("[data-posta-cek]").count()) === 1, "test kutusu verilince düğme çıkar");

  // 1) Gönderilen görev postasına yanıt: balonsuz pakete bağlantı yazılır, görevi gönderene haber
  await cek([posta("Birinci.Muhabir@kurgu.example", `RE: ${KONU_A}`, `مرحبا\nرابط التقرير: https://we.tl/t-kurgu123\nشكرا${imza}`)]);
  let a = await paket("pv-a");
  ok(a.video === "https://we.tl/t-kurgu123", "A: video bağlantısı pakete yazıldı (imzadaki bağlantılar değil)");
  ok(a.durum === "onaylandi", "A: balonsuz paketin durumu değişmedi");
  let d = await veri();
  const hA = d.hareketler.find((h) => h.paketId === "pv-a" && h.tip === "videoGeldi");
  ok(!!hA && hA.kisiId === "mu1" && hA.veri?.posta === "1" && hA.veri?.kime === "pl2", "A: hareket muhabirin adıyla, görevi gönderene");
  ok(d.postaMesajlari.some((m) => m.mesajKimligi === "<pv-1@kurgu.example>"), "posta sohbette de duruyor");

  // 2) Aynı işe sonradan gelen bağlantı (kullanıcı: ilk posta alınıp kalmasın): postadan yazılmış video değişir,
  // eskisi ek listede.
  await cek([posta("birinci.muhabir@kurgu.example", `Re: ${KONU_A}`, "نسخة أخرى https://we.tl/t-kurgu999")]);
  a = await paket("pv-a");
  ok(a.video === "https://we.tl/t-kurgu999" && (a.ekVideolar ?? []).some((x) => x.url === "https://we.tl/t-kurgu123"), "A: sonraki bağlantı yerine geçti, eskisi ek listede");

  // 3) Strap konuda (görev postası sistemden gitmemiş): balonlu parçalı paket ilerler
  const mB = posta("ikinci.muhabir@kurgu.example", `رد: تكليف تقرير | ${kur.bBaslik}`, "الرابط https://drive.google.com/file/d/kurgu-b/view\nوالنسخة الخام https://www.dropbox.com/s/kurgu-ham.mov", 0);
  await cek([mB]);
  const bb = await paket("p-kudus");
  ok(bb.video === "https://drive.google.com/file/d/kurgu-b/view", "B: ilk video bağlantısı pakete");
  ok(bb.adim !== kur.bAdim, `B: metin durağı geçti (${kur.bAdim} → ${bb.adim})`);
  ok(bb.muhabirTeslimi === mB.zaman, "B: muhabirin teslim anı postanın saati");
  // Öbür bağlantı paketin ek listesinde; "النسخة الخام" ifadesi onu rushes yapar (kullanıcı: muhabir rushes da gönderiyor).
  ok((bb.ekVideolar ?? []).some((x) => x.url.includes("kurgu-ham.mov") && x.rushes && x.kisiId === "mu2"), "B: ikinci bağlantı ek listede, rushes");
  d = await veri();
  const hB = d.hareketler.find((h) => h.paketId === "p-kudus" && h.tip === "videoGeldi");
  ok(!!hB && hB.kisiId === "mu2" && hB.veri?.posta === "1", "B: hareket postadan işaretli");
  ok(hB?.veri?.kime === "pl2" && !!hB?.veri?.sahip, "B: görevi veren planlamacıya da, sıradaki masaya da");

  // 4) Elenenler: aynı straplı iki paket, başka gönderen, konu tutmayan, video olmayan bağlantı, görevden eski posta
  await cek([
    posta("ucuncu.muhabir@kurgu.example", `RE: ${STRAP_C}`, "https://we.tl/t-kurgu-c"),
    posta("yabanci@kurgu.example", "RE: حملة تشجير واسعة في ضواحي العاصمة", "https://we.tl/t-kurgu-yabanci"),
    posta("birinci.muhabir@kurgu.example", "RE: حملة تشجير واسعة في ضواحي العاصمة", "المصدر https://www.kurgu.example/haber/12\nالنص https://docs.google.com/document/d/kurgu-metin-123/edit\nصورة https://www.dropbox.com/s/kurgu/kapak.jpg"),
  ]);
  const pk = (await veri()).paketler;
  ok(!pk.find((x) => x.id === "pv-c1").video && !pk.find((x) => x.id === "pv-c2").video, "aynı straplı iki paket: hiçbirine yazılmaz");
  ok(!pk.find((x) => x.id === "pv-d").video, "başka gönderen, video olmayan bağlantı (haber, Docs metni, Dropbox görseli) yazılmaz");
  // YouTube bağlantısı paketin videosu değil (kullanıcı: muhabirler YouTube'dan göndermiyor; kaynak ya da kanal).
  await cek([posta("birinci.muhabir@kurgu.example", "RE: حملة تشجير واسعة في ضواحي العاصمة", "شاهد المصدر https://youtu.be/AbCdEfGhIjK\nhttps://www.youtube.com/watch?v=AbCdEfGhIjK")]);
  ok(!(await paket("pv-d")).video, "YouTube bağlantısı pakete video olarak yazılmaz");
  await cek([posta("birinci.muhabir@kurgu.example", "RE: حملة تشجير واسعة في ضواحي العاصمة", "https://1drv.ms/v/kurgu-d")]);
  ok((await paket("pv-d")).video === "https://1drv.ms/v/kurgu-d", "D: muhabirin kendi konusundaki OneDrive bağlantısı yazılır");

  // 4b) Konu tutmasa da gönderenden (kullanıcı: görevli muhabirin her postası izlensin): video bekleyen tek pakete.
  // Birden çok bağlantıda ana video postadaki ifadeden (rushes ile paket); öbürü ek listede, "Ana video yap" değiştirir.
  await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const m = d.kisiler.find((x) => x.id === "mu1");
    d.kisiler.push({ ...m, id: "mu-pv", ad: { ar: "مراسل التجربة", tr: "Deneme Muhabir", en: "Test Reporter" }, eposta: "besinci.muhabir@kurgu.example", telefon: undefined });
    const sablon = d.paketler.find((x) => x.id === "pv-d");
    d.paketler.unshift({ ...sablon, id: "pv-f", kod: "PV-F", muhabirId: "mu-pv", baslik: "تقرير عن معرض الكتاب الدولي", video: undefined, ekVideolar: undefined, notlar: [], takdirBildirimi: undefined });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, K);
  await git("#/posta");
  await p.evaluate(() => { window.__postaCek = () => []; });
  await p.goto(B + "#/oneriler"); await p.waitForTimeout(300);
  await p.goto(B + "#/posta"); await p.waitForTimeout(500);
  // Konusu ve ilk satırları paketle sözcük paylaşmıyor: tek takipteki paket olsa da yazılmaz.
  await cek([posta("besinci.muhabir@kurgu.example", "الروابط", "مرحبا https://we.tl/t-kurgu-belirsiz")]);
  ok(!(await paket("pv-f")).video, "konu sözcüğü tutmayan posta tek pakete de yazılmaz");
  await cek([posta("besinci.muhabir@kurgu.example", "روابط معرض الكتاب الدولي", "مرحبا\nلقطات خام: https://we.tl/t-kurgu-rush\nرابط التقرير النهائي: https://we.tl/t-kurgu-ana")]);
  let f = await paket("pv-f");
  ok(f.video === "https://we.tl/t-kurgu-ana", "görev yazışması değil, gönderen ve konu sözcükleriyle; ana video ifadeden: " + f.video);
  ok((f.ekVideolar ?? []).length === 1 && f.ekVideolar[0].url === "https://we.tl/t-kurgu-rush" && f.ekVideolar[0].rushes, "rushes ek listede");
  ok((await veri()).hareketler.some((h) => h.paketId === "pv-f" && h.tip === "videoGeldi" && h.veri?.konusuz === "1"), "hareket: konu tutmadı, tek bekleyen paket");
  await git("#/paketler/pv-f");
  ok((await p.locator("[data-pk-ek-videolar] [data-pk-ek-video]").count()) === 1, "paket sayfasında ek bağlantılar");
  await p.locator("[data-pk-ana-video]").click();
  await p.waitForTimeout(400);
  f = await paket("pv-f");
  ok(f.video === "https://we.tl/t-kurgu-rush" && f.ekVideolar.some((x) => x.url === "https://we.tl/t-kurgu-ana"), "Ana video yap: yer değiştirdi");
  ok((await veri()).hareketler.some((h) => h.paketId === "pv-f" && h.tip === "anaVideoDegisti"), "hareket: ana video değişti");
  // Aynı bağlantı yeniden gelirse ikinci kez yazılmaz.
  await git("#/posta");
  await p.evaluate(() => { window.__postaCek = () => []; });
  await p.goto(B + "#/oneriler"); await p.waitForTimeout(300);
  await p.goto(B + "#/posta"); await p.waitForTimeout(500);
  await cek([posta("besinci.muhabir@kurgu.example", "تذكير", "https://we.tl/t-kurgu-ana")]);
  ok((await paket("pv-f")).video === "https://we.tl/t-kurgu-rush", "aynı bağlantı yeniden gelince değişmez");

  // 5) Ekranda: balonsuz paketin muhabir kutusunda bağlantı, hareket cümlesi
  await git("#/paketler/pv-a/yapim");
  ok((await p.locator('[data-video-baglanti]').first().getAttribute("href")) === "https://we.tl/t-kurgu999", "paket sayfasında video bağlantısı");
  // Görevi gönderen planlamacının zilinde
  const zil = async (etiket) => {
    await p.locator(`button[aria-label="${etiket}"]`).first().click();
    await p.waitForTimeout(400);
    return p.locator(`[data-bildirim="${hA.id}"]`).innerText().catch(() => "");
  };
  await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "pl2"));
  await git("#/");
  ok((await zil("Bildirimler")).includes("görev postasına yanıtla"), "zilde hareket cümlesi: postayla geldi");
  await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "pl1"));
  await p.setViewportSize({ width: 390, height: 844 });
  await git("#/paketler/pv-a/yapim");
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= 390), "390 px taşma yok");
  await p.evaluate(() => localStorage.setItem("trt-planlama-dil", "ar"));
  await git("#/paketler/pv-a/yapim");
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= 390), "Arapça 390 px taşma yok");
  await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "pl2"));
  await git("#/");
  ok((await zil("الإشعارات")).includes("ردًّا على بريد التكليف"), "Arapça zilde hareket cümlesi");

  // 6) Özellikten önce Posta'ya düşmüş postalar: geçmişi tara, yazılanlar ve takılanlar nedeniyle
  await p.setViewportSize({ width: 1280, height: 1000 });
  await p.evaluate(() => localStorage.setItem("trt-planlama-dil", "tr"));
  await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "pl1"));
  await p.evaluate(([k, sa]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const sablon = d.paketler.find((x) => x.id === "pv-d");
    d.paketler.unshift({ ...sablon, id: "pv-e", kod: "PV-E", muhabirId: "mu2", baslik: "تقرير عن موسم الحصاد في السهول الشرقية", video: undefined, notlar: [] });
    const z = (s) => new Date(Date.now() - s * 3600000).toISOString();
    const pm = (id, kimden, konu, metin, saat) => ({ id, konuKimligi: id, kimden, kimdenAd: "Kurgu", konu, metin, tamMetin: metin, zaman: z(saat), mesajKimligi: `<${id}@kurgu.example>`, ekler: [], kaynak: "posta" });
    d.postaMesajlari = [
      pm("pm-g1", "ikinci.muhabir@kurgu.example", "RE: تقرير عن موسم الحصاد في السهول الشرقية", "الرابط https://we.tl/t-kurgu-hasat", 5),
      pm("pm-g2", "ikinci.muhabir@kurgu.example", "RE: تقرير عن موسم الحصاد في السهول الشرقية", "نسخة أقدم https://we.tl/t-kurgu-hasat-eski", 30),
      pm("pm-g3", "yabanci@kurgu.example", "RE: شيء ما", "https://we.tl/t-kurgu-yabanci2", 6),
      pm("pm-g4", "birinci.muhabir@kurgu.example", "موضوع آخر تماما", "https://we.tl/t-kurgu-baska", 7),
      pm("pm-g5", "ucuncu.muhabir@kurgu.example", "RE: مهرجان الزيتون السنوي في القرى الجبلية", "https://we.tl/t-kurgu-c2", 8),
      pm("pm-g6", "birinci.muhabir@kurgu.example", "RE: " + "تكليف تقرير من غزة | " + sa, "https://we.tl/t-kurgu123", 9),
      pm("pm-g7", "ikinci.muhabir@kurgu.example", "سؤال", "بلا رابط", 3),
      ...(d.postaMesajlari ?? []),
    ];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K, STRAP_A]);
  await git("#/posta");
  await p.locator("[data-posta-video-tara]").click();
  await p.waitForTimeout(500);
  const satir = async (durum) => p.locator(`[data-posta-video="${durum}"]`).count();
  ok((await p.locator("[data-posta-videolari]").count()) === 1, "tarama penceresi açıldı");
  ok((await paket("pv-e")).video === "https://we.tl/t-kurgu-hasat", "en yeni posta yazıldı (eski bağlantı değil)");
  ok((await satir("yazildi")) >= 1, "tarama yazdı");
  ok((await satir("gonderen")) >= 1, "neden: gönderen muhabir değil");
  ok((await satir("konu")) >= 1, "neden: konu tutmadı");
  ok((await satir("belirsiz")) >= 1, "neden: iki paket eşleşti");
  // Belirsizde paket pencereden seçilir (kullanıcı: tahmin edilmesin, seçilsin).
  const sec = async (mesajId, paketId) => {
    const l = p.locator(`[data-posta-video-sec="${mesajId}"]`);
    await l.locator("select").selectOption(paketId);
    await l.locator("[data-posta-video-yaz]").click();
    await p.waitForTimeout(400);
  };
  ok((await p.locator('[data-posta-video-sec="pm-g5"]').count()) === 1, "belirsiz satırda paket seçimi");
  await sec("pm-g5", "pv-c2");
  ok((await paket("pv-c2")).video === "https://we.tl/t-kurgu-c2" && !(await paket("pv-c1")).video, "seçilen pakete yazıldı, öbürüne değil");
  // Aynı straplı öbür postanın (canlı gelen) bağlantısı öbür pakete.
  const canli = (await veri()).postaMesajlari.find((m) => m.metin.includes("t-kurgu-c") && !m.metin.includes("t-kurgu-c2"));
  await sec(canli.id, "pv-c1");
  ok((await paket("pv-c1")).video === "https://we.tl/t-kurgu-c", "öbür belirsiz posta öbür pakete");
  ok((await veri()).hareketler.some((h) => h.paketId === "pv-c2" && h.tip === "videoGeldi" && h.veri?.secen === "pl1"), "hareket: elle seçildi");
  ok((await satir("yazili")) >= 1, "daha önce yazılan: zaten pakette");
  ok(!(await p.locator("[data-posta-videolari]").innerText()).includes("بلا رابط"), "videosuz posta listede yok");
  ok((await p.locator("[data-posta-video=yazildi]").first().locator("[data-posta-video-paket]").count()) === 1, "yazılan satır pakete bağlantı");
  ok((await p.locator("[data-posta-video]").first().getAttribute("data-posta-video")) === "yazildi", "yazılanlar önce");
  await p.locator(".pencere header button").last().click();
  await p.locator("[data-posta-video-tara]").click();
  await p.waitForTimeout(400);
  ok((await satir("yazildi")) === 0 && (await satir("yazili")) >= 2, "ikinci tarama yeni bir şey yazmaz");
  await p.setViewportSize({ width: 390, height: 844 });
  await p.evaluate(() => localStorage.setItem("trt-planlama-dil", "ar"));
  await git("#/posta");
  await p.locator("[data-posta-video-tara]").click();
  await p.waitForTimeout(400);
  ok(await p.evaluate(() => [...document.querySelectorAll("dialog[open] *")].every((e) => e.getBoundingClientRect().right <= 391)), "Arapça 390 px pencere taşmıyor");
  await p.screenshot({ path: "posta-video-tara.png" });

  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
