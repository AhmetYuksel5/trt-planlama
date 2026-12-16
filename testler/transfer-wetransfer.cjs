// WeTransfer önizlemesi (kullanıcı: WeTransfer'le gelen videoların da önizlemesi): kapı sahte okumayla
// (window.__aktarimGetir); dosya listesi, boyut, videonun oynatıcıda açılması (sentetik webm), oynatılamayan
// dosyada uyarı, süresi dolmuş aktarım, dış muhabirde düğme yok. Kurgusal adresler; WeTransfer'e gidilmez.
const { chromium } = require(process.env.PW || "playwright");
const fs = require("fs");
const path = require("path");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const WT = "https://we.tl/t-KurguAktarim1";
const WT_TEK = "https://we.tl/t-KurguTekDosya";
const WT_YOK = "https://we.tl/t-KurguSilinmis";
const VIDEO = fs.readFileSync(path.join(__dirname, "ornek.webm"));
// Ham video önizlemesi için sentetik MXF (XDCAM'e benzer: MPEG-2 4:2:2, GOP 12); kurumun dosyası değil.
const os = require("os");
const MXF_YOL = path.join(os.tmpdir(), "kurgu-serit-sesli.mxf");
// İki tek kanallı ses (XDCAM'deki muhabir sesi ve ortam sesi gibi); 8 sn, 50 Mbit/s: oynayan önizleme birden çok parçaya bölünsün.
if (!fs.existsSync(MXF_YOL)) {
  try {
    require("child_process").execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", "testsrc2=size=1280x720:rate=25", "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=48000", "-f", "lavfi", "-i", "sine=frequency=660:sample_rate=48000", "-t", "8", "-map", "0", "-map", "1", "-map", "2", "-c:v", "mpeg2video", "-pix_fmt", "yuv422p", "-b:v", "50M", "-maxrate", "50M", "-bufsize", "17825792", "-g", "12", "-c:a", "pcm_s24le", "-ac", "1", "-f", "mxf", MXF_YOL]);
  } catch {}
}
const MXF = fs.existsSync(MXF_YOL) ? fs.readFileSync(MXF_YOL) : null;
const CEKIRDEK = path.resolve(__dirname, "../node_modules/@ffmpeg/core/dist/esm");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const disari = [];
  await p.context().route(/wetransfer\.com|we\.tl/, (r) => {
    const u = r.request().url();
    if (u.startsWith("https://download.wetransfer.com/kurgu/saha.webm")) return r.fulfill({ status: 200, contentType: "video/webm", body: VIDEO });
    if (u.startsWith("https://download.wetransfer.com/")) return r.fulfill({ status: 200, contentType: "video/quicktime", body: "bozuk" });
    disari.push(u);
    return r.fulfill({ status: 200, contentType: "text/html", body: "<html></html>" });
  });
  // ffmpeg çekirdeği CDN yerine yerel paketten (ağa gidilmez).
  await p.context().route(/cdn\.jsdelivr\.net\/npm\/@ffmpeg\/core@0\.12\.10\/dist\/esm\/(.*)/, (r) => {
    const f = r.request().url().split("/").pop();
    r.fulfill({ status: 200, body: fs.readFileSync(path.join(CEKIRDEK, f)), contentType: f.endsWith(".wasm") ? "application/wasm" : "text/javascript", headers: { "access-control-allow-origin": "*" } });
  });
  await p.exposeFunction("__mxfParca", (bas, uz) => (MXF ? MXF.subarray(bas, bas + uz).toString("base64") : ""));
  await p.addInitScript(([WT, WT_TEK, WT_YOK, MXF_BOYUT]) => {
    window.__aktarimParca = async (a, d, bas, uz) => Uint8Array.from(atob(await window.__mxfParca(bas, uz)), (c) => c.charCodeAt(0));
    window.__aktarimCagri = [];
    window.__aktarimGetir = async (adres, dosya) => {
      window.__aktarimCagri.push([adres, dosya]);
      if (adres === WT_YOK) return { hata: "yok" };
      if (dosya === "f-video") return { baglanti: "https://download.wetransfer.com/kurgu/saha.webm?token=x" };
      if (dosya === "f-mov") return { baglanti: "https://download.wetransfer.com/kurgu/ham.mov?token=x" };
      if (dosya === "f-mxf") return { baglanti: "https://download.wetransfer.com/kurgu/haber.mxf?token=x" };
      if (adres === WT_TEK) return { dosyalar: [{ id: "f-video", ad: "tek.webm", boyut: 7228 }] };
      return { sonGun: "2027-01-12T14:54:15Z", dosyalar: [{ id: "f-video", ad: "saha.webm", boyut: 1_500_000_000 }, { id: "f-mov", ad: "ham.mov", boyut: 2_000_000 }, { id: "f-pdf", ad: "metin.pdf", boyut: 52_000 }, { id: "f-mxf", ad: "HABER 20261213.mxf", boyut: MXF_BOYUT, onizlenir: false }] };
    };
  }, [WT, WT_TEK, WT_YOK, MXF ? MXF.length : 1_290_826_016]);
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(800); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl2"); });
  await git("#/oneriler");
  const kur = await p.evaluate(([k, WT, WT_TEK, WT_YOK]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const pk = d.paketler.find((x) => x.oneriId && x.muhabirId && x.durum !== "iptal");
    const simdi = Date.now();
    d.mesajlar = d.mesajlar ?? [];
    [WT, WT_TEK, WT_YOK].forEach((m, i) => d.mesajlar.push({ id: "ms-wt" + i, oneriId: pk.oneriId, kisiId: pk.muhabirId, metin: m, zaman: new Date(simdi - 60000 + i).toISOString() }));
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(simdi));
    return { paket: pk.id, muhabir: pk.muhabirId };
  }, [K, WT, WT_TEK, WT_YOK]);
  await git(`#/paketler/${kur.paket}/yapim`);
  const kart = (u) => p.locator(`[data-mesaj] [data-transfer="wetransfer"]`).filter({ has: p.locator(`a[data-transfer-ac][href="${u}"]`) }).first();
  const k1 = kart(WT);
  ok((await k1.locator("[data-transfer-onizle]").count()) === 1, "WeTransfer kartında Önizle");
  ok((await p.evaluate(() => window.__aktarimCagri.length)) === 0, "liste yalnız basınca alınır");
  await k1.locator("[data-transfer-onizle]").click();
  await p.waitForTimeout(400);
  const dosyalar = await k1.locator("[data-transfer-dosya]").count();
  ok(dosyalar === 4, "aktarımın dosyaları listelendi (" + dosyalar + ")");
  ok((await k1.locator("[data-transfer-songun]").count()) === 1, "aktarımın son günü");
  // Ham MXF (kullanıcı: önce deneyip uyarı veriyordu): önizleme yok, doğrudan İndir, notuyla
  const mxf = k1.locator('[data-transfer-dosya="f-mxf"]');
  ok((await mxf.locator("[data-transfer-dosya-onizle]").count()) === 0 && (await mxf.locator("[data-transfer-dosya-indir]").count()) === 1 && (await mxf.innerText()).includes("MXF"), "MXF'te oynatıcı yok: İndir, film şeridi ve ham video notu");
  // İndirme yeni sekmede başlar; sekmenin adresi değişmez, istenen adrese bakılır.
  const istek = p.context().waitForEvent("request", { predicate: (r) => r.url().startsWith("https://download.wetransfer.com/kurgu/haber.mxf"), timeout: 5000 }).catch(() => null);
  const [sekme] = await Promise.all([p.context().waitForEvent("page"), mxf.locator("[data-transfer-dosya-indir]").click()]);
  ok(!!(await istek), "İndir tek dosyanın geçici adresini yeni sekmede açtı");
  await sekme.close().catch(() => {});
  // Film şeridi (kullanıcı: ücretsiz, yalnız önizleme): bilgi kısmı ve birkaç parça, kareler tarayıcıda.
  if (MXF) {
    // Mobil veride (kullanıcı: yüksek harcamada kendiliğinden değil): şerit ve düğme.
    await p.evaluate(() => Object.defineProperty(navigator, "connection", { value: { type: "cellular" }, configurable: true }));
    await mxf.locator("[data-transfer-dosya-serit]").click();
    await mxf.locator("[data-mxf-serit], [data-transfer-durum=serit]").first().waitFor({ timeout: 120000 });
    const kare = await mxf.locator("[data-mxf-kare]").count();
    ok(kare === 6 && (await mxf.locator("[data-mxf-kare] small").count()) === 6, "MXF film şeridi: 6 kare, zaman etiketli (" + kare + ")");
    await mxf.locator("[data-mxf-kare]").nth(2).click();
    ok((await mxf.locator(".mxf-buyuk").count()) === 1, "kareye basınca büyüyor");
    // Oynayan önizleme (kullanıcı: MXF'i önizlemede görebilmek): parça parça iner, tarayıcıda çevrilir, oynar.
    ok((await mxf.locator("[data-mxf-oynat]").innerText()).includes("MB"), "Videoyu oynat düğmesi, inecek boyutla");
    await mxf.locator("[data-mxf-oynat]").click();
    await mxf.locator('[data-mxf-oynatici="oynuyor"], [data-mxf-oynatici="hata"]').first().waitFor({ timeout: 120000 });
    ok((await mxf.locator('[data-mxf-oynatici="oynuyor"]').count()) === 1, "ilk parça hazır olunca video oynamaya başladı");
    await p.waitForFunction(() => { const v = document.querySelector("[data-mxf-video]"); return v && v.buffered.length && v.buffered.end(v.buffered.length - 1) > 7; }, null, { timeout: 120000 }).catch(() => {});
    const v = await mxf.locator("[data-mxf-video]").evaluate((x) => ({ araliklar: x.buffered.length, son: x.buffered.length ? x.buffered.end(x.buffered.length - 1) : 0, en: x.videoWidth, boy: x.videoHeight }));
    ok(v.araliklar === 1 && v.son > 7, `bütün video tek parça, boşluksuz (${v.araliklar} aralık, ${v.son.toFixed(2)} sn)`);
    ok(v.en > 0 && v.en <= 480, "küçültülmüş görüntü " + v.en + "x" + v.boy);
    await mxf.locator("[data-mxf-video]").evaluate((x) => { x.muted = true; x.currentTime = 1.0; return x.play(); });
    await p.waitForTimeout(1500);
    ok((await mxf.locator("[data-mxf-video]").evaluate((x) => x.currentTime)) > 2.2, "parça sınırında (~1,9 sn) takılmadan oynuyor");
    // Wi-Fi/bilgisayarda kendiliğinden: şerit yok, doğrudan video.
    await mxf.locator("[data-transfer-dosya-serit]").click();
    await p.evaluate(() => delete navigator.connection);
    await mxf.locator("[data-transfer-dosya-serit]").click();
    await p.waitForTimeout(300);
    ok((await mxf.locator("[data-mxf-oynatici]").count()) === 1 && (await mxf.locator("[data-mxf-oynat], [data-mxf-kare]").count()) === 0, "Wi-Fi/bilgisayarda basmadan video hazırlanıyor");
  } else ok(true, "ffmpeg yok: film şeridi denenmedi");
  ok((await k1.locator('[data-transfer-dosya="f-video"]').innerText()).includes("1.5 GB"), "dosya boyutu");
  ok((await k1.locator('[data-transfer-dosya="f-pdf"] [data-transfer-dosya-onizle]').count()) === 0, "belgede önizleme düğmesi yok");
  await k1.locator('[data-transfer-dosya-onizle="f-video"]').click();
  await p.waitForTimeout(1500);
  const v = k1.locator('[data-transfer-dosya="f-video"] video');
  ok((await v.getAttribute("src"))?.startsWith("https://download.wetransfer.com/kurgu/saha.webm"), "video WeTransfer'in geçici adresinden");
  const oynadi = await v.evaluate((x) => x.readyState >= 1 && x.duration > 0).catch(() => false);
  ok(oynadi, "tarayıcı videoyu açtı (süre okundu)");
  await k1.locator('[data-transfer-dosya-onizle="f-mov"]').click();
  await p.waitForTimeout(1500);
  ok((await k1.locator('[data-transfer-dosya="f-mov"] [data-transfer-durum="oynatma"]').count()) === 1 && (await k1.locator('[data-transfer-dosya="f-mov"] [data-transfer-dosya-indir]').count()) === 1, "oynatılamayan dosyada uyarı ve İndir");

  // Tek dosyalı aktarım doğrudan açılır; silinmiş aktarım söylenir
  const k2 = kart(WT_TEK);
  await k2.locator("[data-transfer-onizle]").click();
  await p.waitForTimeout(1200);
  ok((await k2.locator("video").count()) === 1, "tek dosyalı aktarımda video hemen açıldı");
  const k3 = kart(WT_YOK);
  await k3.locator("[data-transfer-onizle]").click();
  await p.waitForTimeout(400);
  ok((await k3.locator('[data-transfer-durum="yok"]').count()) === 1, "süresi dolmuş aktarım söylendi");
  ok(disari.length === 0, "WeTransfer'in sayfasına gidilmedi " + disari.join(" "));

  // Telefon: taşma yok
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(300);
  const tasma = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(tasma <= 0, "390 pikselde taşma yok (" + tasma + ")");

  // Dış muhabir (gönderen taraf): düğme yok
  await p.evaluate(([m]) => localStorage.setItem("trt-planlama-oturum", m), [kur.muhabir]);
  const disMuhabir = await p.evaluate(([k, m]) => JSON.parse(localStorage.getItem(k)).kisiler.find((x) => x.id === m)?.birim, [K, kur.muhabir]);
  if (disMuhabir === "muhabir") {
    await git(`#/paketler/${kur.paket}/yapim`);
    ok((await p.locator('[data-transfer="wetransfer"] [data-transfer-onizle]').count()) === 0, "dış muhabirde WeTransfer önizlemesi yok");
  }
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
