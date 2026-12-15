// Aktarım bağlantıları (WeTransfer, Drive, Dropbox): yazışmada bağlantı tıklanır ve kart çıkar; Drive ve Dropbox önizlenir;
// paket sayfasında görevlendirme postasının yazışmasındaki dosyalar; eski WeTransfer "süresi dolmuş". Kurgusal adresler.
const { chromium } = require(process.env.PW);
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const WT = "https://ornek.wetransfer.com/downloads/bb52879f0a4b84d0cfe6e524/88243f593347c5b7?t_exp=1799588930&utm_source=wt_sendgrid";
const DRIVE = "https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUv/view?usp=sharing";
const DBX = "https://www.dropbox.com/scl/fi/abc123xyz/saha-cekimi.mp4?rlkey=k1&dl=0";
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: 1280, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  // Dış servislere gidilmesin: önizleme adresleri boş yanıtla karşılanır.
  await p.route(/(google\.com|dropbox\.com|dropboxusercontent\.com|wetransfer\.com)/, (r) => r.fulfill({ status: 200, contentType: "text/html", body: "<html></html>" }));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(700); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl2"); });
  await git("#/oneriler");
  const kur = await p.evaluate(([k, WT, DRIVE, DBX]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const pk = d.paketler.find((x) => x.oneriId && x.muhabirId && x.durum !== "iptal");
    const o = d.oneriler.find((x) => x.id === pk.oneriId);
    o.baglantilar = [DRIVE, "https://haber.kurgu.example/x"];
    const simdi = Date.now();
    d.mesajlar = d.mesajlar ?? [];
    d.mesajlar.push({ id: "ms-wt", oneriId: o.id, kisiId: pk.muhabirId, metin: WT, zaman: new Date(simdi - 60000).toISOString() });
    // Posta güvenliğinin sardığı bağlantı (Trend Micro): düz metinde "asıl<sarılı>" (kurgusal kimlikler).
    d.mesajlar.push({ id: "ms-wt-sar", oneriId: o.id, kisiId: pk.muhabirId, metin: "الستاند معدل\nhttps://we.tl/t-KurguSarili1<https://ddei5-0-ctp.trendmicro.com:443/wis/clicktime/v1/query?url=https%3a%2f%2fwe.tl%2ft%2dKurguSarili1&umid=AAAA-BBBB&auth=0419aa-7952d8ed>", zaman: new Date(simdi - 30000).toISOString() });
    d.mesajlar.push({ id: "ms-wt-eski", oneriId: o.id, kisiId: pk.muhabirId, metin: "قديم " + WT.replace("bb5287", "aa1111"), zaman: new Date(simdi - 10 * 86400000).toISOString() });
    pk.takdirBildirimi = { zaman: new Date(simdi - 3600000).toISOString(), kisiId: "pl2", konu: "تكليف: تقرير ميداني عن المعبر" };
    d.postaMesajlari = d.postaMesajlari ?? [];
    d.postaMesajlari.push({ id: "pm-dbx", konuKimligi: "sohbet-dbx", kimden: "muhabir@kurgu.example", konu: "RE: تكليف: تقرير ميداني عن المعبر", metin: "الملف هنا " + DBX, tamMetin: "x", zaman: new Date(simdi - 600000).toISOString(), ekler: [], kaynak: "posta" });
    // Yalnız bağlantıdan oluşan yanıt imza sanılıp "yalnızca imza" görünmesin.
    d.postaMesajlari.push({ id: "pm-wt", konuKimligi: "sohbet-dbx", kimden: "muhabir@kurgu.example", konu: "RE: تكليف: تقرير ميداني عن المعبر", metin: WT, tamMetin: "x", zaman: new Date(simdi - 300000).toISOString(), ekler: [], kaynak: "posta" });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(simdi));
    return { paket: pk.id, oneri: o.id };
  }, [K, WT, DRIVE, DBX]);

  // Paket sayfası: yazışmadaki WeTransfer bağlantısı tıklanır ve kart
  await git(`#/paketler/${kur.paket}/yapim`);
  const bag = p.locator(`[data-mesaj] [data-metin-bag][href="${WT}"]`);
  ok((await bag.count()) === 1 && (await bag.getAttribute("target")) === "_blank", "yazışmadaki WeTransfer bağlantısı tıklanabilir");
  ok((await p.locator('[data-mesaj] [data-transfer="wetransfer"]').count()) === 3, "yazışmada WeTransfer kartları");
  const sarili = await p.locator("[data-mesaj]").filter({ hasText: "الستاند معدل" }).first().innerText();
  ok(!sarili.includes("trendmicro") && !sarili.includes("<") && sarili.includes("https://we.tl/t-KurguSarili1"), "posta güvenliğinin sardığı bağlantı açıldı, trendmicro adresi görünmüyor");
  const eski = await p.locator('[data-mesaj] [data-transfer="wetransfer"].eski').count();
  ok(eski === 1, "10 günlük WeTransfer süresi dolmuş olabilir diye işaretli (" + eski + ")");
  // Gönderilen dosyalar: önerinin Drive'ı ve görevlendirme postasına yanıttaki Dropbox
  const kart = p.locator("[data-transfer-kartlari]").filter({ has: p.locator('[data-transfer="dropbox"]') }).first();
  ok((await kart.locator('[data-transfer="drive"]').count()) === 1 && (await kart.locator('[data-transfer="dropbox"]').count()) === 1, "paketin dosyaları: Drive (öneri) ve Dropbox (görevlendirme postasının yanıtı)");
  ok((await kart.locator('[data-transfer="dropbox"] .transfer-ad bdi').innerText()) === "saha-cekimi.mp4", "Dropbox dosya adı bağlantıdan");
  await kart.locator('[data-transfer="dropbox"] [data-transfer-onizle]').click();
  await p.waitForTimeout(300);
  const vsrc = await kart.locator('[data-transfer="dropbox"] video').getAttribute("src");
  ok(!!vsrc && vsrc.includes("raw=1") && !vsrc.includes("dl=0"), "Dropbox videosu basınca oynatıcıda, doğrudan dosya: " + vsrc);
  await kart.locator('[data-transfer="drive"] [data-transfer-onizle]').click();
  await p.waitForTimeout(300);
  ok((await kart.locator('[data-transfer="drive"] iframe').getAttribute("src")) === "https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUv/preview", "Drive önizlemesi kendi oynatıcısında");

  // Öneri: Drive kart, sıradan bağlantı çip
  await git(`#/oneriler/${kur.oneri}`);
  ok((await p.locator('[data-oneri-ekleri] [data-transfer="drive"]').count()) === 1, "önerinin Drive bağlantısı kart");
  ok((await p.locator('[data-oneri-baglanti-gosterim] a').count()) === 1, "sıradan bağlantı çip olarak kaldı");

  // Posta balonu
  await git("#/posta");
  await p.locator("text=تكليف: تقرير ميداني عن المعبر").first().click().catch(() => {});
  await p.waitForTimeout(400);
  ok((await p.locator('[data-posta-mesaj="pm-dbx"] [data-transfer="dropbox"]').count()) === 1, "Posta balonunda Dropbox kartı");
  ok((await p.locator('[data-posta-mesaj="pm-wt"] .posta-bos').count()) === 0 && (await p.locator('[data-posta-mesaj="pm-wt"] [data-transfer="wetransfer"]').count()) === 1, "yalnız WeTransfer bağlantılı yanıt imza sayılmadı, kartı var");

  // 390 px
  await p.setViewportSize({ width: 390, height: 840 });
  for (const h of [`#/paketler/${kur.paket}/yapim`, `#/oneriler/${kur.oneri}`]) {
    await git(h);
    const tasma = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(tasma <= 0, `390px taşma yok ${h}: ${tasma}`);
  }
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
