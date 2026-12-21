// Düzenle penceresinde "Postadan al" (BaslikKarti → PaketMetniFormu; postaVideo.ts → postadakiMukaddimeler,
// postadakiSluglar; kullanıcı: görev metni genel kalınca muhabirin görev yazışmasındaki mukaddime ve slug
// istenince alınsın, ana sayfa temiz kalsın). Aday: muhabirin konusu paketle eşleşen, görevden sonraki postası;
// mukaddime başlıklı "المقدمة" bölümü, slug "Slug:" satırı ya da PKG'li kod (ek adı dahil). Seçilen kutuya dolar,
// Kaydet'le yazılır; başlıksız, başkasının, başka paketin, görevden önceki postası aday değil. Videolar'da düğme
// yok. 390 pikselde taşma yok (tr, ar).
// Postadan video/slug askıda (postaVideo.ts → postaVideoSlugAcik): bu test kuralı anahtarı açarak sınar.
const { chromium } = require(process.env.PW);
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
const once = (gun) => new Date(Date.now() - gun * 86400000).toISOString();
const MUK = "تشهد أسواق حلب القديمة حركة متزايدة بعد سنوات من الإغلاق، ويأمل التجار بعودة الزبائن.";
const GOREV = "تقرير عن الأسواق";

const gir = async (p, kim, yol) => {
  await p.evaluate((k) => localStorage.setItem("trt-planlama-oturum", k), kim);
  await p.goto("about:blank");
  await p.goto(B + yol);
  await p.waitForTimeout(900);
};
// Paket bağlantısı planlamacıda kartı açar (PaketKartiPenceresi); kartın kalemi Düzenle penceresi.
const formuAc = async (p, id) => {
  await p.evaluate((id) => { const a = document.createElement("a"); a.href = "#/paketler/" + id; a.id = "deneme-bag"; a.textContent = "x"; a.style.cssText = "position:fixed;top:120px;left:10px;z-index:99999;padding:8px"; document.body.append(a); }, id);
  await p.click("#deneme-bag");
  await p.waitForTimeout(500);
  await p.locator(`[data-paket-karti-pencere="${id}"] [data-ozel-metni]`).first().click();
  await p.waitForTimeout(300);
  return p.locator(`[data-paket-metni="${id}"]`);
};

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-posta-video-slug", "ac"); });
  await gir(p, "pl1", "#/");
  const d = await p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  const kalip = d.paketler.find((x) => x.muhabirId && x.durum !== "iptal" && !x.ozelId && !x.masaTakibi && d.kisiler.find((k) => k.id === x.muhabirId)?.birim === "muhabir");
  const muhabir = d.kisiler.find((k) => k.id === kalip.muhabirId);
  muhabir.eposta = "muhabir-mk@kurgu.example";
  const pk = (id, baslik, ek) => ({ ...kalip, id, stok: true, durum: "onaylandi", planId: undefined, planBaslikId: undefined, baslik, aciklama: GOREV, slug: undefined, video: "https://youtu.be/dQw4w9WgXcQ", videoZamani: once(0.05), gorevZamani: once(3), takdirBildirimi: undefined, yer: undefined, ...ek });
  d.paketler.push(pk("mk-1", "أسواق حلب القديمة تستعيد حياتها"), pk("mk-2", "الصيادون في غزة يعودون إلى البحر"));
  const posta = (id, kimden, konu, metin, gun, ekler = []) => ({ id, konuKimligi: id, kimden, konu, metin, tamMetin: metin, zaman: once(gun), ekler, kaynak: "iceAktarma" });
  d.postaMesajlari = [
    posta("pm-1", "muhabir-mk@kurgu.example", "RE: أسواق حلب القديمة تستعيد حياتها", `مرحبا\n\nالمقدمة:\n${MUK}\n\nالنص:\nفي الأسواق...\n\nSlug: aleppo-souks-pkg-mk`, 1),
    posta("pm-2", "muhabir-mk@kurgu.example", "RE: أسواق حلب القديمة تستعيد حياتها", "المقدمة مرفقة في الملف، شكرا", 0.5, ["ALEPPO-MARKET-PKG-MK.mp4"]),
    posta("pm-3", "muhabir-mk@kurgu.example", "RE: الصيادون في غزة يعودون إلى البحر", "المقدمة:\nيعود الصيادون في غزة إلى البحر رغم المخاطر المتزايدة يوميا.", 0.8),
    posta("pm-4", "baska@kurgu.example", "RE: أسواق حلب القديمة تستعيد حياتها", "المقدمة:\nنص من شخص آخر لا يجب أن يظهر في المرشحين أبدا.\nSlug: OTHER-X-PKG-ZZ", 0.7),
    posta("pm-5", "muhabir-mk@kurgu.example", "أسواق حلب القديمة تستعيد حياتها", "المقدمة:\nمقدمة قديمة قبل التكليف لا يجب أن تظهر في المرشحين.", 5),
  ];
  await p.evaluate((x) => { localStorage.setItem("trt-planlama-v25", JSON.stringify(x)); localStorage.setItem("trt-planlama-v25-iz", String(Date.now())); }, d);

  await gir(p, "pl1", "#/");
  let form = await formuAc(p, "mk-1");
  ok((await form.count()) === 1, "Düzenle penceresi açıldı");
  ok((await form.locator('[data-postadan-al="mukaddime"]').count()) === 1 && (await form.locator('[data-postadan-al="slug"]').count()) === 1, "Açıklama ve Slug yanında Postadan al");
  await form.locator('[data-postadan-al="mukaddime"]').click();
  ok((await form.locator('[data-postadan-liste="mukaddime"] [data-postadan-aday]').evaluateAll((l) => l.map((x) => x.getAttribute("data-postadan-aday")))).join() === "pm-1", "mukaddime adayı yalnız pm-1");
  await form.locator('[data-postadan-liste="mukaddime"] [data-postadan-kullan]').click();
  ok((await form.locator("[data-paket-metni-aciklama]").inputValue()) === MUK, "mukaddime açıklama kutusuna doldu");
  // Düğme durur (kullanıcı: görünmeyince seçenek kaybolmuş sanılıyordu); kutudakiyle aynı aday kalmayınca basınca "bulunamadı".
  ok((await form.locator('[data-postadan-al="mukaddime"] em').count()) === 0, "kutudakiyle aynı aday kalmadı, sayı yok");
  await form.locator('[data-postadan-al="mukaddime"]').click();
  ok((await form.locator('[data-postadan-yok="mukaddime"]').count()) === 1, "aday yoksa basınca bulunamadı notu");
  await form.locator('[data-postadan-al="mukaddime"]').click();
  await form.locator('[data-postadan-al="slug"]').click();
  const sluglar = await form.locator('[data-postadan-liste="slug"] li bdi').allInnerTexts();
  ok(sluglar.join() === "ALEPPO-MARKET-PKG-MK,ALEPPO-SOUKS-PKG-MK", "slug adayları (ek adı ve Slug: satırı), yenisi önce: " + sluglar.join());
  await form.locator('[data-postadan-liste="slug"] [data-postadan-aday="pm-1"] [data-postadan-kullan]').click();
  ok((await form.locator("[data-paket-metni-slug]").inputValue()) === "ALEPPO-SOUKS-PKG-MK", "slug kutuya doldu");
  let k = await p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  ok(k.paketler.find((y) => y.id === "mk-1").aciklama === GOREV, "Kaydet'e basmadan kayıt değişmez");
  await form.locator("[data-paket-metni-kaydet]").click();
  await p.waitForTimeout(300);
  k = await p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  const x = k.paketler.find((y) => y.id === "mk-1");
  ok(x.aciklama === MUK && x.slug === "ALEPPO-SOUKS-PKG-MK", "Kaydet'le yazıldı");

  // İkinci paketin adayı kendi postası; slug yok.
  await gir(p, "pl1", "#/");
  form = await formuAc(p, "mk-2");
  await form.locator('[data-postadan-al="mukaddime"]').click();
  ok((await form.locator("[data-postadan-aday]").evaluateAll((l) => l.map((x) => x.getAttribute("data-postadan-aday")))).join() === "pm-3", "ikinci paketin adayı kendi postası");
  ok((await form.locator('[data-postadan-al="slug"]').count()) === 1 && (await form.locator('[data-postadan-al="slug"] em').count()) === 0, "slug adayı yoksa düğme sayısız");

  // Videolar'da düğme yok.
  await gir(p, "pl1", "#/videolar");
  ok((await p.locator("[data-vt-mukaddime-al], [data-postadan-al]").count()) === 0, "Videolar'da Postadan al yok");

  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((l) => localStorage.setItem("trt-planlama-dil", l), dil);
    await gir(p, "pl1", "#/");
    form = await formuAc(p, "mk-2");
    await form.locator('[data-postadan-al="mukaddime"]').click();
    await p.waitForTimeout(200);
    ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) === 0, `390 taşma yok (${dil})`);
    const boy = await form.locator("[data-postadan-al], [data-postadan-kullan]").evaluateAll((l) => l.map((e) => e.getBoundingClientRect().height));
    ok(boy.every((h) => h >= 44), `dokunma 44 piksel (${dil}): ${boy}`);
  }
  // Yayınlanmış stok haberin kendi sayfasında (kullanıcı: daha önce yapılan haberlerin açıklaması postadan
  // çekilemiyordu; Düzenle penceresi yayınlanmışta açılmıyor). Muhabir mukaddimeyi başlıksız tek paragraf yazıyor.
  const PARAGRAF = "يواجه الصيادون في سواحل اللاذقية صعوبات متزايدة بسبب ارتفاع أسعار الوقود وتراجع كميات الأسماك في السنوات الأخيرة.";
  await p.evaluate(({ par, once3, once1 }) => {
    const d = JSON.parse(localStorage.getItem("trt-planlama-v25"));
    const k = d.paketler.find((x) => x.id === "mk-2");
    d.paketler.push({ ...k, id: "mk-3", baslik: "صيادو اللاذقية يواجهون أزمة الوقود", durum: "tamamlandi", stok: true, yayinlandi: { tarih: once1, kisiId: "pl1" }, aciklama: "نص قديم", gorevZamani: once3 });
    d.postaMesajlari.push({ id: "pm-6", konuKimligi: "pm-6", kimden: "muhabir-mk@kurgu.example", konu: "RE: تكليف | صيادو اللاذقية يواجهون أزمة وقود خانقة", metin: par, tamMetin: par, zaman: once1, ekler: [], kaynak: "iceAktarma" });
    d.postaMesajlari.push({ id: "pm-7", konuKimligi: "pm-7", kimden: "muhabir-mk@kurgu.example", konu: "RE: صيادو اللاذقية يواجهون أزمة الوقود", metin: "تم الاستلام", tamMetin: "تم الاستلام", zaman: once1, ekler: [], kaynak: "iceAktarma" });
    localStorage.setItem("trt-planlama-v25", JSON.stringify(d)); localStorage.setItem("trt-planlama-v25-iz", String(Date.now()));
  }, { par: PARAGRAF, once3: once(3), once1: once(1) });
  await gir(p, "pl1", "#/paketler/mk-3");
  const bolum = p.locator("[data-pk-postadan]");
  ok((await bolum.count()) === 1, "yayınlanmış stok haberin sayfasında Postadan al");
  await bolum.locator('[data-postadan-al="mukaddime"]').click();
  ok((await bolum.locator("[data-postadan-aday]").evaluateAll((l) => l.map((x) => x.getAttribute("data-postadan-aday")))).join() === "pm-6", "başlıksız paragraf aday, kısa yanıt değil; konu biraz farklı da bulundu");
  p.once("dialog", (x) => x.accept());
  await bolum.locator("[data-postadan-kullan]").first().click();
  await p.waitForTimeout(400);
  const d3 = await p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  ok(d3.paketler.find((x) => x.id === "mk-3").aciklama === PARAGRAF, "açıklama postadaki paragrafla değişti");
  ok(d3.hareketler.some((h) => h.paketId === "mk-3" && h.tip === "mukaddimeAlindi" && h.veri?.not === "نص قديم"), "hareket: eski açıklama izde");
  // Plana girmemiş Special Coverage içeriği (kullanıcı: yazışmada video, metin, slug görünüyor, neden çekilmiyor):
  // Newsdesk'in yanıtındaki alıntılı WeTransfer paket sayfasında aday; Media Manager'ın slug'ı yazılır, paket kapanmaz.
  await p.evaluate(({ once3, once1 }) => {
    const d = JSON.parse(localStorage.getItem("trt-planlama-v25"));
    const k = d.paketler.find((x) => x.id === "mk-2");
    const ozelId = (d.ozel[0] || {}).id || "oz-x";
    d.paketler.push({ ...k, id: "mk-4", baslik: "حصاد العام في بغداد للتجربة", stok: undefined, ozelId, durum: "onaylandi", video: undefined, slug: undefined, yayinlandi: undefined, aciklama: "", gorevZamani: once3 });
    const alinti = "شكرا\n\n-----Original Message-----\nFrom: muhabir\nرابط التقرير مع الصور\nhttps://wetransfer.com/downloads/abcdef0123456789abcdef0123456789/1234567890abcdef";
    d.postaMesajlari.push({ id: "pm-8", konuKimligi: "pm-8", kimden: "newsdesk@kurgu.example", konu: "RE: حصاد العام في بغداد للتجربة", metin: alinti, tamMetin: alinti, zaman: once1, ekler: [], kaynak: "iceAktarma" });
    localStorage.setItem("trt-planlama-v25", JSON.stringify(d)); localStorage.setItem("trt-planlama-v25-iz", String(Date.now()));
  }, { once3: once(3), once1: once(1) });
  await gir(p, "pl1", "#/paketler/mk-4");
  const b4 = p.locator("[data-pk-postadan]");
  ok((await b4.locator('[data-postadan-al="video"]').count()) === 1, "Newsdesk yanıtındaki alıntılı video aday");
  await b4.locator('[data-postadan-al="video"]').click();
  p.once("dialog", (x) => x.accept());
  await b4.locator("[data-postadan-video-kullan]").first().click();
  await p.waitForTimeout(400);
  const d4 = await p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  ok(/wetransfer\.com\/downloads/.test(d4.paketler.find((x) => x.id === "mk-4").video || ""), "video pakete yazıldı");
  ok(!hatalar.length, "hata yok: " + hatalar.join(" | "));
  console.log(`postadan-al: ${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
