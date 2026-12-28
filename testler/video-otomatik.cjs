// Videoya basınca doğrudan oynar (kullanıcı: ikinci dokunuş istemesin; Videolar.tsx → KendiligindenVideo).
// Tarayıcı sesli kendiliğinden oynatmayı engellerse (bağlantı kapıdan geç gelince basışın izni düşüyor) video
// sessiz başlar, "Sesi aç" videonun üstünde. Drive kendi oynatıcısında.
const { chromium } = require(process.env.PW);
const fs = require("fs");
const path = require("path");
const B = "http://localhost:4173/";
const VIDEO = fs.readFileSync(path.join(__dirname, "ornek.webm"));
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
const once = (gun) => new Date(Date.now() - gun * 86400000).toISOString();
(async () => {
  const b = await chromium.launch({ args: ["--autoplay-policy=user-gesture-required"] });
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  await p.route(/wetransfer\.com|we\.tl/, (r) => (r.request().url().includes("kurgu/oto.webm") ? r.fulfill({ status: 200, contentType: "video/webm", body: VIDEO }) : r.fulfill({ status: 200, contentType: "text/html", body: "<html></html>" })));
  await p.route(/drive\.google\.com/, (r) => {
    if (r.request().resourceType() === "image") return r.fulfill({ status: 404, body: "" });
    return r.fulfill({ status: 200, contentType: "text/html", body: "<html>uyari</html>" });
  });
  await p.addInitScript(() => {
    window.__aktarimGetir = async (adres, dosya) => (dosya ? { baglanti: "https://download.wetransfer.com/kurgu/oto.webm?t=1" } : { dosyalar: [{ id: "f1", ad: "oto.webm", boyut: 5_000_000 }] });
  });
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await p.goto("about:blank"); await p.goto(B + "#/"); await p.waitForTimeout(800);
  const d = await p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  d.paketler = d.paketler.map((x) => (x.video ? { ...x, videoZamani: once(60) } : x));
  const kalip = d.paketler.find((x) => x.muhabirId && x.durum !== "iptal");
  const pk = (id, video, z) => ({ ...kalip, id, durum: "tamamlandi", baslik: "فيديو " + id, video, videoZamani: z, yer: undefined });
  d.paketler.push(pk("vo-we", "https://we.tl/t-oto", once(0.1)), pk("vo-dr", "https://drive.google.com/file/d/1DogrudanXXXXXXXX/view", once(0.2)));
  await p.evaluate((x) => { localStorage.setItem("trt-planlama-v25", JSON.stringify(x)); localStorage.setItem("trt-planlama-v25-iz", String(Date.now())); }, d);
  await p.goto("about:blank"); await p.goto(B + "#/videolar"); await p.waitForTimeout(1200);

  // WeTransfer: tek basış, video oynar; sesli izin yoksa sessiz başlar ve "Sesi aç" çıkar.
  await p.click('[data-vitrin-paket="vo-we"]'); await p.waitForTimeout(400);
  const oynat = p.locator('[data-vt-panel] [data-vt-oynat="vo-we"]');
  if (await oynat.count()) await oynat.click();
  await p.waitForTimeout(2500);
  const we = await p.locator("[data-vt-panel] video").first().evaluate((v) => ({ oynuyor: !v.paused || v.ended || v.currentTime > 0, sessiz: v.muted })).catch(() => null);
  ok(we?.oynuyor, "WeTransfer tek basışla oynuyor: " + JSON.stringify(we));
  ok(!we?.sessiz || (await p.locator("[data-vt-ses-ac]").count()) === 1, "sessiz başladıysa Sesi aç düğmesi");
  if (we?.sessiz) {
    await p.click("[data-vt-ses-ac]"); await p.waitForTimeout(400);
    ok((await p.locator('[data-vt-panel] video').first().evaluate((v) => !v.muted)) && (await p.locator("[data-vt-ses-ac]").count()) === 0, "Sesi aç sesi açar, düğme kalkar");
  }

  // Drive: dosyayı başka siteye vermiyor (Sec-Fetch), doğrudan denenmez: tek basışla kendi oynatıcısı.
  await p.click('[data-vitrin-paket="vo-dr"]'); await p.waitForTimeout(400);
  if (await p.locator('[data-vt-panel] [data-vt-oynat="vo-dr"]').count()) await p.click('[data-vt-panel] [data-vt-oynat="vo-dr"]');
  await p.waitForTimeout(800);
  ok((await p.locator('[data-vt-panel] iframe[src*="/preview"]').count()) === 1 && (await p.locator("[data-vt-panel] video").count()) === 0, "Drive kendi oynatıcısında");
  // Tarayıcı sesli oynatmayı reddederse (telefonda bağlantı geç gelince): sessiz başlar, "Sesi aç" sesi açar.
  await p.addInitScript(() => {
    const asil = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (!this.muted && !window.__sesIzni) return Promise.reject(new DOMException("ses yok", "NotAllowedError"));
      return asil.call(this);
    };
  });
  await p.goto("about:blank"); await p.goto(B + "#/videolar"); await p.waitForTimeout(1200);
  await p.click('[data-vitrin-paket="vo-we"]'); await p.waitForTimeout(400);
  if (await p.locator('[data-vt-panel] [data-vt-oynat="vo-we"]').count()) await p.click('[data-vt-panel] [data-vt-oynat="vo-we"]');
  await p.waitForTimeout(1500);
  const ses = await p.locator("[data-vt-panel] video").first().evaluate((v) => ({ oynuyor: !v.paused || v.ended || v.currentTime > 0, sessiz: v.muted }));
  ok(ses.oynuyor && ses.sessiz && (await p.locator("[data-vt-ses-ac]").count()) === 1, "izin yoksa sessiz başlar, Sesi aç görünür: " + JSON.stringify(ses));
  await p.evaluate(() => { window.__sesIzni = true; });
  await p.click("[data-vt-ses-ac]"); await p.waitForTimeout(300);
  ok((await p.locator("[data-vt-panel] video").first().evaluate((v) => !v.muted)) && (await p.locator("[data-vt-ses-ac]").count()) === 0, "Sesi aç sesi açar, düğme kalkar");
  ok(!hatalar.length, "hata yok: " + hatalar.join(" | "));
  console.log(`video-otomatik: ${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
