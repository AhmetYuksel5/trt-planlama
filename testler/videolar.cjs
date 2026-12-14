// Videolar sayfası (vitrin.ts, ekranlar/Videolar.tsx): paketlerin video bağlantıları video sitesi gibi;
// başlık, açıklama, yapan; süresi biten (WeTransfer 7 gün, süresizde 30 gün) ve iptal paket kalkar;
// basınca pencerede oynatıcı (YouTube gömülü, Drive çerçevesi), liste açılınca video yüklenmez;
// menüde Planlama'da var, muhabirde yok; 390 pikselde taşma yok (Türkçe ve Arapça).
const { chromium } = require(process.env.PW);
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  // Dış adreslere gidilmesin: küçük resim ve oynatıcı istekleri sayılır, yanıt boş.
  const disIstek = [];
  const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");
  await p.route(/^https:\/\/(i\.ytimg\.com|www\.youtube-nocookie\.com|drive\.google\.com)\//, (r) => (disIstek.push(r.request().url()), r.request().resourceType() === "image" ? r.fulfill({ status: 200, contentType: "image/png", body: PNG }) : r.fulfill({ status: 200, contentType: "text/html", body: "<html></html>" })));
  const gir = async (kim, yol) => {
    await p.evaluate((k) => localStorage.setItem("trt-planlama-oturum", k), kim);
    await p.goto("about:blank");
    await p.goto(B + yol);
    await p.waitForTimeout(900);
  };
  const veri = () => p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  const yaz = (d) => p.evaluate((x) => { localStorage.setItem("trt-planlama-v25", JSON.stringify(x)); localStorage.setItem("trt-planlama-v25-iz", String(Date.now())); }, d);
  const once = (gun) => new Date(Date.now() - gun * 86400000).toISOString();
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); });
  await gir("pl1", "#/");
  const d = await veri();
  // Örnek paketlerin videoları vitrin dışı kalsın (eski); denemeler ayrı paketlerde.
  d.paketler = d.paketler.map((x) => (x.video ? { ...x, videoZamani: once(60) } : x));
  const kalip = d.paketler.find((x) => x.muhabirId && x.durum !== "iptal");
  const pk = (id, ek) => ({ ...kalip, id, durum: "uretimde", baslik: "فيديو " + id, aciklama: "وصف قصير للتقرير " + id, video: undefined, videoZamani: undefined, ...ek });
  d.paketler.push(
    pk("vt-yt", { video: "https://youtu.be/dQw4w9WgXcQ", videoZamani: once(1) }),
    pk("vt-drive", { video: "https://drive.google.com/file/d/1AbCdEfGhIjKlMnOp/view", videoZamani: once(2) }),
    pk("vt-we", { video: "https://we.tl/t-abcdef", videoZamani: once(6) }),
    pk("vt-we-eski", { video: "https://we.tl/t-eski", videoZamani: once(8) }),
    pk("vt-uzun", { video: "https://drive.google.com/file/d/1ZzZzZzZzZzZzZzZz/view", videoZamani: once(31) }),
    pk("vt-iptal", { video: "https://youtu.be/aaaaaaaaaaa", videoZamani: once(1), durum: "iptal" }),
    // Eski kayıt: videoZamani yok, teslim anından sayılır.
    pk("vt-teslim", { video: "https://we.tl/t-teslim", muhabirTeslimi: once(9) }),
  );
  await yaz(d);

  await gir("pl1", "#/videolar");
  const kartlar = await p.locator("[data-vitrin-paket]").evaluateAll((l) => l.map((x) => x.getAttribute("data-vitrin-paket")));
  ok(kartlar.join() === "vt-yt,vt-drive,vt-we", "yalnız geçerli videolar, yenisi önce: " + kartlar.join());
  ok((await p.locator('[data-vitrin-paket="vt-we"] [data-vitrin-kalan="1"]').count()) === 1, "WeTransfer'de 1 gün kaldı");
  const yt = p.locator('[data-vitrin-paket="vt-yt"]');
  ok((await yt.innerText()).includes("وصف قصير للتقرير vt-yt"), "kartta açıklama");
  ok((await yt.locator("img").getAttribute("src")).includes("i.ytimg.com/vi/dQw4w9WgXcQ"), "YouTube küçük resmi");
  ok((await p.locator("[data-vitrin] video, [data-vitrin] iframe").count()) === 0, "listede oynatıcı yüklenmez");
  const muhabirAdi = (await yt.locator(".vitrin-kunye").innerText()).trim();
  ok(muhabirAdi.length > 3, "kartta yapan: " + muhabirAdi);

  await yt.click();
  await p.waitForTimeout(500);
  ok((await p.locator('[data-vitrin-oynatici="vt-yt"] iframe[src*="youtube-nocookie.com/embed/dQw4w9WgXcQ"]').count()) === 1, "pencerede YouTube oynatıcı");
  ok((await p.locator('[data-vitrin-paket-ac]').getAttribute("href")) === "#/paketler/vt-yt", "Paketi aç bağlantısı");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  await p.click('[data-vitrin-paket="vt-drive"]');
  await p.waitForTimeout(500);
  ok((await p.locator('[data-vitrin-oynatici="vt-drive"] iframe[src*="drive.google.com/file/d/1AbCdEfGhIjKlMnOp/preview"]').count()) === 1, "pencerede Drive oynatıcısı hemen açık");
  await p.keyboard.press("Escape");

  // Menü: Planlama'da var, muhabirde yok; muhabir adresle de açamaz.
  ok((await p.locator('nav a[href="#/videolar"], aside a[href="#/videolar"]').count()) >= 1, "Planlama menüsünde Videolar");
  const muh = kalip.muhabirId;
  await gir(muh, "#/");
  ok((await p.locator('a[href="#/videolar"]').count()) === 0, "muhabir menüsünde yok");
  await gir(muh, "#/videolar");
  ok((await p.locator("[data-vitrin]").count()) === 0, "muhabir sayfayı açamaz");

  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await gir("pl1", "#/videolar");
    const tasma = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(tasma <= 0, `390px taşma yok (${dil}): ${tasma}`);
    ok((await p.locator("[data-vitrin-paket]").count()) === 3, `telefonda kartlar (${dil})`);
    if (dil === "ar") await p.screenshot({ path: __dirname + "/videolar.png" });
  }
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
