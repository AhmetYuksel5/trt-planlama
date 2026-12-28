// Videolar sayfası (vitrin.ts, ekranlar/Videolar.tsx; kullanıcının seçtiği karışık tasarım): paketlerin video
// bağlantıları sık satırlı listede; süresi biten (WeTransfer 7 gün, süresizde 30 gün) ve iptal paket kalkar;
// "Yakında silinecek" en altta; küçük resimsiz videoya künye levhası. Basınca pencere açılmaz: masaüstünde yandaki
// panelde, telefonda satırın yerinde oynar, ayrıntı okunurken yapışık kalır, öğeden çıkınca mini şerit (aynı
// oynatıcı), geri tuşu önce oynatıcıyı kapatır. WeTransfer sahte kapıyla; mobil veri notu yalnız oynatma
// başladıktan sonra ve mobil veride. Menü: Planlama'da var; muhabirde "Videolarım", yalnız kendi paketlerinin
// videosu, WeTransfer isteğinde paketin kimliği (kapı adresi o pakette arıyor). 390 pikselde taşma yok (tr, ar).
const { chromium } = require(process.env.PW);
const fs = require("fs");
const path = require("path");
const B = "http://localhost:4173/";
const VIDEO = fs.readFileSync(path.join(__dirname, "ornek.webm"));
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
const once = (gun) => new Date(Date.now() - gun * 86400000).toISOString();

const sayfaAc = async (b, { genislik, yukseklik, mobilVeri }) => {
  const p = await b.newPage({ viewport: { width: genislik, height: yukseklik } });
  p.hatalar = [];
  p.on("pageerror", (e) => p.hatalar.push(String(e)));
  p.on("dialog", (x) => x.accept());
  // Dış adreslere gidilmesin: küçük resim 1×1 PNG, oynatıcı çerçeveleri boş, WeTransfer'in dosyası örnek webm.
  await p.route(/^https:\/\/(i\.ytimg\.com|www\.youtube-nocookie\.com|drive\.google\.com)\//, (r) =>
    r.request().resourceType() === "image" ? r.fulfill({ status: 200, contentType: "image/png", body: PNG }) : r.fulfill({ status: 200, contentType: "text/html", body: "<html></html>" }),
  );
  await p.route(/dropbox\.com|dropboxusercontent\.com/, (r) => r.fulfill({ status: 200, contentType: "video/webm", body: VIDEO }));
  await p.route(/wetransfer\.com|we\.tl/, (r) =>
    r.request().url().startsWith("https://download.wetransfer.com/kurgu/saha.webm") ? r.fulfill({ status: 200, contentType: "video/webm", body: VIDEO }) : r.fulfill({ status: 200, contentType: "text/html", body: "<html></html>" }),
  );
  await p.route(/swisstransfer\.com/, (r) => r.fulfill({ status: 200, contentType: "video/webm", body: VIDEO }));
  await p.addInitScript((mobil) => {
    window.__aktarimPaketleri = [];
    window.__aktarimGetir = async (adres, dosya, paket) => {
      window.__aktarimPaketleri.push(paket);
      // SwissTransfer: kalan indirme hakkı az olan bağlantıda kapı oynatma adresi vermez.
      if (adres.includes("swisstransfer")) {
        if (dosya) return { baglanti: "https://www.swisstransfer.com/api/download/kurgu/st.webm" };
        return { dosyalar: [{ id: "st-video", ad: "haber.mp4", boyut: 50_000_000 }], kalanHak: adres.includes("3f2504e0") ? 5 : 80 };
      }
      // Birden çok video: haber paketinin dosyası adından (تقرير, final) seçilir.
      if (adres.includes("cokvideo")) {
        if (dosya === "f-tqr") return { baglanti: "https://download.wetransfer.com/kurgu/saha.webm?token=x" };
        if (dosya) return { baglanti: "https://download.wetransfer.com/kurgu/diger.webm?token=x" };
        return { dosyalar: [{ id: "f-rush", ad: "rushes_gaza.mp4", boyut: 900_000_000 }, { id: "f-tqr", ad: "تقرير_غزة_final.mp4", boyut: 300_000_000 }, { id: "f-sot", ad: "sot_interview.mp4", boyut: 200_000_000 }] };
      }
      if (dosya === "f-video") return { baglanti: "https://download.wetransfer.com/kurgu/saha.webm?token=x" };
      if (dosya) return { hata: "yok" };
      return { dosyalar: [{ id: "f-video", ad: "saha.webm", boyut: 1_800_000_000 }, { id: "f-mov", ad: "ham.mxf", boyut: 2_000_000_000, onizlenir: false }] };
    };
    if (mobil) Object.defineProperty(Navigator.prototype, "connection", { get: () => ({ type: "cellular" }), configurable: true });
  }, !!mobilVeri);
  return p;
};
const gir = async (p, kim, yol) => {
  await p.evaluate((k) => localStorage.setItem("trt-planlama-oturum", k), kim);
  await p.goto("about:blank");
  await p.goto(B + yol);
  await p.waitForTimeout(900);
};

(async () => {
  const b = await chromium.launch();
  const p = await sayfaAc(b, { genislik: 1440, yukseklik: 1000 });
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); });
  await gir(p, "pl1", "#/");
  const d = await p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  // Örnek paketlerin videoları vitrin dışı kalsın (eski); denemeler ayrı paketlerde.
  d.paketler = d.paketler.map((x) => (x.video ? { ...x, videoZamani: once(60) } : x));
  const kalip = d.paketler.find((x) => x.muhabirId && x.durum !== "iptal");
  const uzun = "يعقد وزراء خارجية دول الاتحاد الأوروبي اجتماعاً في بروكسل لبحث آخر التطورات في أوكرانيا والشرق الأوسط، وسط خلافات بشأن حزمة العقوبات الجديدة على روسيا. ويتضمن التقرير مقابلة مع دبلوماسي أوروبي وتصريحات لمسؤولة السياسة الخارجية في الاتحاد، إضافة إلى لقطات من وصول الوزراء ومن المؤتمر الصحفي الختامي. ويتناول التقرير أيضاً موقف الدول الأعضاء من تمويل إعادة إعمار أوكرانيا، ومقترحات زيادة المساعدات الإنسانية لغزة، وآراء خبراء في السياسة الأوروبية حول مستقبل العلاقة مع موسكو.";
  const pk = (id, ek) => ({ ...kalip, id, durum: "uretimde", baslik: "فيديو " + id, aciklama: uzun, video: undefined, videoZamani: undefined, yer: undefined, ...ek });
  d.paketler.push(
    pk("vt-yt", { video: "https://www.dropbox.com/s/kurgu/haber.mp4?dl=0", videoZamani: once(0.05) }),
    // YouTube bağlantısı paketin videosu değil (kullanıcı): Videolar'da çıkmaz.
    pk("vt-youtube", { video: "https://youtu.be/dQw4w9WgXcQ", videoZamani: once(0.04) }),
    pk("vt-drive", { video: "https://drive.google.com/file/d/1AbCdEfGhIjKlMnOp/view", videoZamani: once(0.1), durum: "tamamlandi" }),
    pk("vt-we", { video: "https://we.tl/t-abcdef", videoZamani: once(6), yer: "قرطبة" }),
    pk("vt-st", { video: "https://www.swisstransfer.com/dl/6fa459ea-ee8a-4ca4-894e-db77e160355e", videoZamani: once(2) }),
    pk("vt-st-az", { video: "https://www.swisstransfer.com/dl/3f2504e0-4f89-41d3-9a0c-0305e82c3301", videoZamani: once(3) }),
    pk("vt-we-eski", { video: "https://we.tl/t-eski", videoZamani: once(8) }),
    pk("vt-cok", { video: "https://we.tl/t-cokvideo", videoZamani: once(1) }),
    pk("vt-uzun", { video: "https://drive.google.com/file/d/1ZzZzZzZzZzZzZzZz/view", videoZamani: once(31) }),
    pk("vt-iptal", { video: "https://youtu.be/aaaaaaaaaaa", videoZamani: once(1), durum: "iptal" }),
    // Eski kayıt: videoZamani yok, teslim anından sayılır (9 gün: süresi dolmuş).
    pk("vt-teslim", { video: "https://we.tl/t-teslim", muhabirTeslimi: once(9) }),
  );
  // Başka muhabirin paketi: muhabirin Videolarım'ında görünmez.
  const baska = d.kisiler.find((k) => k.birim === "muhabir" && k.id !== kalip.muhabirId);
  d.paketler.push(pk("vt-baska", { muhabirId: baska.id, oneriId: undefined, video: "https://drive.google.com/file/d/1BaskaMuhabirXXXX/view", videoZamani: once(0.3) }));
  // Telefonda kaydırma için aynı gruba birkaç dolgu satırı.
  for (let i = 0; i < 6; i++) d.paketler.push(pk("vt-dolgu" + i, { video: "https://drive.google.com/file/d/1Dolgu" + i + "XXXXXXXX/view", videoZamani: once(0.2 + i / 100) }));
  await p.evaluate((x) => { localStorage.setItem("trt-planlama-v25", JSON.stringify(x)); localStorage.setItem("trt-planlama-v25-iz", String(Date.now())); }, d);
  const veri = await p.evaluate(() => localStorage.getItem("trt-planlama-v25"));

  // --- Masaüstü ---
  await gir(p, "pl1", "#/videolar");
  const kartlar = await p.locator("[data-vitrin-paket]").evaluateAll((l) => l.map((x) => x.getAttribute("data-vitrin-paket")));
  ok(kartlar[kartlar.length - 1] === "vt-we" && kartlar[0] !== "vt-we", "en güncel üstte, yakında silinecek en altta: " + kartlar.join());
  ok(["vt-yt", "vt-drive", "vt-we"].every((x) => kartlar.includes(x)) && !kartlar.some((x) => ["vt-we-eski", "vt-uzun", "vt-iptal", "vt-teslim"].includes(x)), "yalnız geçerli videolar: " + kartlar.join());
  ok((await p.locator('[data-vt-grup="siliniyor"] [data-vitrin-paket="vt-we"] [data-vitrin-kalan="1"]').count()) === 1, "WeTransfer'de 1 gün kaldı, silinecekler grubunda");
  ok((await p.locator('[data-vitrin-paket="vt-we"] [data-vt-kapak="levha"]').innerText()).includes("قرطبة"), "küçük resimsiz videoda künye levhası (yer)");
  // Büyük kapak Reuters'ın açılış karesi gibi: kod, başlık, "Yer: …" satırları, logo (kullanıcı).
  const buyuk = p.locator(".vt-kapak:not(.kucuk)").first();
  ok((await buyuk.locator(".vt-k-kod").count()) >= 1 && (await buyuk.locator(".vt-k-satir").count()) >= 3 && (await buyuk.locator(".logo").count()) === 1, "büyük kapakta kod, künye satırları ve logo");
  ok(await buyuk.evaluate((k) => { const y = k.querySelector(".vt-k-yazi").getBoundingClientRect(), l = k.querySelector(".logo").getBoundingClientRect(); return y.bottom <= l.top + 1; }), "künye logoya binmiyor");
  ok((await p.locator('[data-vitrin-paket="vt-youtube"]').count()) === 0, "YouTube bağlantılı paket Videolar'da yok");
  ok((await p.locator("[data-vitrin] video, [data-vitrin] iframe").count()) === 0, "listede oynatıcı yüklenmez");
  ok((await p.locator(`[data-vt-panel] [data-vt-oynat="${kartlar[0]}"]`).count()) === 1, "panel ilk videonun kapağıyla durur, oynamaz");
  ok((await p.locator('[data-vt-suzgec="izlenmedi"] em').innerText()) === String(kartlar.length), "hepsi izlenmedi");

  await p.click('[data-vitrin-paket="vt-yt"]');
  await p.waitForTimeout(500);
  ok((await p.locator("dialog[open]").count()) === 0, "pencere açılmaz");
  ok((await p.locator('[data-vt-panel] [data-vitrin-oynatici="vt-yt"] video').count()) === 1, "panelde video oynar");
  ok((await p.locator('[data-vitrin-paket="vt-yt"][aria-current="true"]').count()) === 1, "seçili satır işaretli");
  ok((await p.locator('[data-vt-panel] [data-vitrin-paket-ac]').getAttribute("href")) === "#/paketler/vt-yt", "Paketi aç");
  ok((await p.locator("[data-vt-veri-notu]").count()) === 0, "masaüstünde veri notu yok");
  ok((await p.locator('[data-vitrin-paket="vt-yt"] [data-vt-izlenmedi]').count()) === 0, "izlenince nokta kalkar");
  // Uzun açıklama üç satırda, "devamı" açar.
  const kisa = await p.locator('[data-vt-panel] [data-vt-aciklama] .icerik').evaluate((e) => e.getBoundingClientRect().height);
  await p.click('[data-vt-panel] [data-vt-devami]');
  const acik = await p.locator('[data-vt-panel] [data-vt-aciklama] .icerik').evaluate((e) => e.getBoundingClientRect().height);
  ok(acik > kisa + 10, `devamı açıklamayı açar: ${kisa} → ${acik}`);

  await p.click('[data-vitrin-paket="vt-drive"]');
  await p.waitForTimeout(400);
  ok((await p.locator('[data-vt-panel] iframe[src*="drive.google.com/file/d/1AbCdEfGhIjKlMnOp/preview"]').count()) === 1, "panelde Drive oynatıcısı");

  await p.click('[data-vitrin-paket="vt-we"]');
  await p.waitForTimeout(1200);
  ok((await p.locator('[data-vt-panel] video[data-vt-video="f-video"]').count()) === 1, "WeTransfer'in oynayan dosyası kendiliğinden açılır");
  ok((await p.locator('[data-vt-panel] [data-vt-dosya]').count()) === 2, "birden çok dosyada çipler");
  // Birden çok videoda haber paketinin dosyası (adında تقرير/final) açılır, çiplerde önde ve işaretli.
  await p.click('[data-vitrin-paket="vt-cok"]');
  await p.waitForTimeout(1200);
  ok((await p.locator('[data-vt-panel] video[data-vt-video="f-tqr"]').count()) === 1, "birden çok videoda haber paketi (تقرير) açıldı");
  ok((await p.locator('[data-vt-panel] [data-vt-dosya]').first().getAttribute("data-vt-dosya")) === "f-tqr", "haber paketi çiplerde önde");
  await p.click('[data-vitrin-paket="vt-we"]');
  await p.waitForTimeout(1200);
  ok((await p.locator("[data-vt-veri-notu]").count()) === 0, "Wi-Fi/masaüstünde veri notu yok");
  // MXF çerçevede (kullanıcı: öbür videolar gibi, kendiliğinden): bilgisayarda hazırlanmaya başlar, İndir köşede.
  await p.click('[data-vt-panel] [data-vt-dosya="f-mov"]');
  await p.waitForTimeout(300);
  ok((await p.locator('[data-vt-panel] [data-mxf-oynatici] [data-vt-indir]').count()) === 1 && (await p.locator('[data-vt-panel] [data-mxf-oynatici="bekliyor"]').count()) === 0, "MXF çerçevede kendiliğinden, İndir köşede");
  // Mobil veride düğmeyle, boyutu yazılı.
  await p.evaluate(() => Object.defineProperty(navigator, "connection", { value: { type: "cellular" }, configurable: true }));
  await p.click('[data-vt-panel] [data-vt-dosya="f-video"]');
  await p.waitForTimeout(300);
  await p.click('[data-vt-panel] [data-vt-dosya="f-mov"]');
  await p.waitForTimeout(300);
  ok((await p.locator('[data-vt-panel] [data-mxf-oynatici="bekliyor"] [data-mxf-oynat]').innerText().catch(() => "")).includes("GB"), "mobil veride MXF düğmeyle, boyutu yazılı");
  await p.evaluate(() => delete navigator.connection);

  // SwissTransfer (kullanıcı: kalan hak varsa oynatsın).
  await p.click('[data-vitrin-paket="vt-st"]');
  await p.waitForTimeout(1000);
  ok((await p.locator('[data-vt-panel] video[data-vt-video="st-video"]').count()) === 1, "SwissTransfer videosu oynar");
  await p.click('[data-vitrin-paket="vt-st-az"]');
  await p.waitForTimeout(1000);
  ok((await p.locator('[data-vt-panel] video').count()) === 0 && (await p.locator('[data-vt-panel] [data-vt-durum="kaynak"]').innerText()).includes("(5)"), "kalan hak azsa oynatmaz, kalan hakkı yazar");

  await p.click('[data-vt-suzgec="tamamlandi"]');
  await p.waitForTimeout(200);
  ok((await p.locator("[data-vitrin-paket]").evaluateAll((l) => l.map((x) => x.getAttribute("data-vitrin-paket")).join())) === "vt-drive", "Tamamlandı süzgeci");
  await p.click('[data-vt-suzgec="tumu"]');
  await p.fill(".vt-ara input", "قرطبة");
  await p.waitForTimeout(200);
  ok((await p.locator("[data-vitrin-paket]").count()) === 1, "yerle arama");

  // Menü: Planlama'da Videolar; muhabirde Videolarım, yalnız kendi paketleri.
  ok((await p.locator('a[href="#/videolar"]').count()) >= 1, "Planlama menüsünde Videolar");
  ok(kartlar.includes("vt-baska"), "Planlama başka muhabirin videosunu da görür");
  await gir(p, kalip.muhabirId, "#/");
  const menu = p.locator('a[href="#/videolar"]');
  ok((await menu.count()) >= 1 && /Videolarım/.test(await menu.first().innerText()), "muhabir menüsünde Videolarım");
  await gir(p, kalip.muhabirId, "#/videolar");
  const muhKartlar = await p.locator("[data-vitrin-paket]").evaluateAll((l) => l.map((x) => x.getAttribute("data-vitrin-paket")));
  ok(muhKartlar.includes("vt-we") && muhKartlar.includes("vt-yt") && !muhKartlar.includes("vt-baska"), "muhabir yalnız kendi videolarını görür: " + muhKartlar.join());
  await p.click('[data-vitrin-paket="vt-we"]');
  await p.waitForTimeout(1500);
  ok((await p.locator('[data-vt-panel] video[data-vt-video="f-video"]').count()) === 1, "muhabirde WeTransfer önizlemesi oynar");
  const paketler = await p.evaluate(() => window.__aktarimPaketleri);
  ok(paketler.length >= 2 && paketler.every((x) => x === "vt-we"), "kapı isteğinde paketin kimliği: " + paketler.join());
  await gir(p, baska.id, "#/videolar");
  ok((await p.locator('[data-vitrin-paket="vt-baska"]').count()) === 1 && (await p.locator('[data-vitrin-paket="vt-we"]').count()) === 0, "öbür muhabir yalnız kendininkini görür");
  const hatalar = [...p.hatalar];

  // --- Telefon, mobil veride ---
  const t = await sayfaAc(b, { genislik: 390, yukseklik: 844, mobilVeri: true });
  await t.goto(B);
  await t.evaluate((x) => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-v25", x); localStorage.setItem("trt-planlama-v25-iz", String(Date.now())); }, veri);
  await gir(t, "pl1", "#/videolar");
  ok((await t.locator("[data-vt-panel]").count()) === 0, "telefonda yan panel yok");
  await t.click('[data-vitrin-paket="vt-we"]');
  await t.waitForTimeout(1500);
  ok((await t.locator("dialog[open]").count()) === 0, "telefonda pencere açılmaz");
  ok((await t.locator('[data-vt-izleme="vt-we"].satir-ici video[data-vt-video="f-video"]').count()) === 1, "video satırın yerinde oynar");
  ok((await t.locator('[data-vitrin-paket="vt-we"]').count()) === 0, "satır oynatıcıya dönüştü");
  const not = t.locator('[data-vt-veri-notu="mobil"]');
  ok((await not.count()) === 1 && (await not.innerText()).includes("1.8 GB"), "oynayınca altında mobil veri notu: " + (await not.innerText().catch(() => "")));
  // Ayrıntıyı okurken oynatıcı üst çubuğun altında yapışık. "Yakında silinecek" artık en altta (kullanıcı): altında
  // kaydıracak yer kalmıyor; denemede listenin altına boşluk (kayıtlı videolar çoğalınca olduğu gibi).
  await t.evaluate(() => (document.querySelector("[data-vitrin]").style.paddingBottom = "3200px"));
  await t.evaluate(() => window.scrollBy(0, 250));
  await t.waitForTimeout(300);
  const ust = await t.evaluate(() => [document.querySelector("[data-vitrin-oynatici]").getBoundingClientRect().top, document.querySelector(".ust").getBoundingClientRect().bottom]);
  ok(Math.abs(ust[0] - ust[1]) <= 2, "kaydırınca oynatıcı yapışık: " + ust.join(" / "));
  // Öğeden çıkınca mini şerit; aynı video öğesi (oynatma kesilmez).
  await t.evaluate(() => (window.__vid = document.querySelector("[data-vt-video]")));
  await t.evaluate(() => window.scrollBy(0, 2500));
  await t.waitForTimeout(400);
  ok((await t.locator(".vt-oynatici.mini [data-vt-mini]").count()) === 1, "öğeden çıkınca mini şerit");
  ok(await t.evaluate(() => window.__vid.isConnected && document.querySelector("[data-vt-video]") === window.__vid), "mini şeritte aynı video öğesi");
  const tasmaMini = await t.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok(tasmaMini <= 0, "mini şeritte taşma yok: " + tasmaMini);
  // Geri tuşu önce oynatıcıyı kapatır, sayfa yerinde.
  await t.goBack();
  await t.waitForTimeout(500);
  ok((await t.locator("[data-vt-izleme]").count()) === 0 && t.url().endsWith("#/videolar"), "geri oynatıcıyı kapatır: " + t.url());
  ok((await t.locator('[data-vitrin-paket="vt-we"]').count()) === 1, "satır yerine döndü");

  // Drive oynatıcısı kendi çubuklarını ekliyor: kutu 16:9'dan uzun, denetimler kesilmesin (kullanıcı).
  await t.click('[data-vitrin-paket="vt-drive"]');
  await t.waitForTimeout(400);
  const drv = await t.evaluate(() => { const r = document.querySelector('[data-vt-izleme="vt-drive"] .vt-oynatici-yer').getBoundingClientRect(); const f = document.querySelector('[data-vt-izleme="vt-drive"] iframe').getBoundingClientRect(); return [r.width, r.height, f.height]; });
  ok(drv[1] >= drv[0] * 9 / 16 + 100 && Math.abs(drv[2] - (drv[1] - 44)) <= 1, "Drive kutusu çubuk payı ve çarpı satırıyla: " + drv.map(Math.round).join(" / "));
  // Drive'ın telefon görünümü dar kutuda düğmelerini taşırıyor: çerçeve 640'ta açılıp küçülür; çarpı videonun üstüne binmez (kullanıcı).
  const dc = await t.evaluate(() => { const f = document.querySelector('[data-vt-izleme="vt-drive"] iframe'), k = document.querySelector('[data-vt-izleme="vt-drive"] [data-vt-kapat]').getBoundingClientRect(), r = f.getBoundingClientRect(); return { en: f.offsetWidth, kutu: f.parentElement.clientWidth, gorunen: Math.round(r.width), bindi: k.bottom > r.top + 1 }; });
  ok(dc.en === 640 && dc.gorunen === dc.kutu && !dc.bindi, "Drive sığdırılıyor, çarpı ayrı satırda: " + JSON.stringify(dc));
  await t.goBack();
  await t.waitForTimeout(400);

  for (const dil of ["tr", "ar"]) {
    await t.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await gir(t, "pl1", "#/videolar");
    let tasma = await t.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(tasma <= 0, `390px liste taşma yok (${dil}): ${tasma}`);
    await t.click('[data-vitrin-paket="vt-yt"]');
    await t.waitForTimeout(400);
    tasma = await t.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(tasma <= 0, `390px oynarken taşma yok (${dil}): ${tasma}`);
    const kucuk = await t.evaluate(() => [...document.querySelectorAll(".vt-sayfa button, .vt-sayfa a")].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 43.5 && !e.closest(".cipler")).map((e) => e.className + ":" + Math.round(e.getBoundingClientRect().height)));
    ok(kucuk.length === 0, `44px dokunma (${dil}): ` + kucuk.slice(0, 4).join(" "));
    if (process.env.GORUNTU) await t.screenshot({ path: `${process.env.GORUNTU}/vt-tel-${dil}.png` });
  }
  if (process.env.GORUNTU) {
    await gir(p, "pl1", "#/videolar");
    await p.click('[data-vitrin-paket="vt-we"]');
    await p.waitForTimeout(1200);
    await p.screenshot({ path: `${process.env.GORUNTU}/vt-masa.png` });
  }
  hatalar.push(...t.hatalar);
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
