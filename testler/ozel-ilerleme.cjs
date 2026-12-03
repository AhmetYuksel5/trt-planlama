// Özel yayın içeriğinde yeni ilerleme işareti (kullanıcı: adımda ilerleme olunca küçük, rahatsız etmeyen işaret):
// ilk görüşte yok; başkasının yeni hareketiyle küçük kırmızı nokta; paket sayfası açılınca kalkar; kişinin kendi işi işaret değil.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1300); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/ozel/oz-abd/icerik");
  const pid = await p.locator("[data-ozel-icerik] [data-stok-paket]").first().getAttribute("data-stok-paket");
  ok(!!pid, "özel yayının içeriği var: " + pid);
  ok((await p.locator("[data-ilerleme-yeni]").count()) === 0, "ilk görüşte işaret yok");
  const hareket = (kisi) => p.evaluate(([k, pid, kisi]) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.hareketler.unshift({ id: "h-t-" + Math.random(), zaman: new Date(Date.now() + 1000).toISOString(), kisiId: kisi, tip: "videoGeldi", paketId: pid, veri: {} });
    localStorage.setItem(k, JSON.stringify(d));
  }, [K, pid, kisi]);
  await hareket("mu1");
  await git("#/ozel/oz-abd/icerik");
  const nokta = p.locator(`[data-stok-paket="${pid}"] [data-ilerleme-yeni]`);
  ok((await nokta.count()) === 1, "başkasının ilerlemesiyle nokta");
  const boy = await nokta.evaluate((e) => e.getBoundingClientRect().width);
  ok(boy <= 10, "nokta küçük (" + boy + " px)");
  await git("#/paketler/" + pid);
  await git("#/ozel/oz-abd/icerik");
  ok((await p.locator(`[data-stok-paket="${pid}"] [data-ilerleme-yeni]`).count()) === 0, "paket açılınca nokta kalktı");
  await hareket("pl1");
  await git("#/ozel/oz-abd/icerik");
  ok((await p.locator(`[data-stok-paket="${pid}"] [data-ilerleme-yeni]`).count()) === 0, "kendi işi işaret değil");
  await p.setViewportSize({ width: 390, height: 844 });
  await hareket("mu1");
  await git("#/ozel/oz-abd/icerik");
  ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "390 pikselde taşma yok");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
