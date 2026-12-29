// WhatsApp'tan Drive'a inen video (kullanıcı): muhabir hatlarında haberin içinde ve mesaj akışında, Dünya masasında olay
// kartında küçük resme basınca oynar; Drive kimliği biçiminde olmayan değer çizilmez; Ayarlar'da adres denetlenir.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  p.setDefaultTimeout(8000);
  const hatalar = []; p.on("pageerror", (e) => hatalar.push(String(e)));
  await p.route("https://drive.google.com/**", (r) => r.fulfill(r.request().url().includes("thumbnail") ? { status: 404 } : { contentType: "text/html", body: "oynatici" }));
  await p.addInitScript(() => {
    const m = (id, dk, ek) => ({ id, zaman: new Date(Date.now() - dk * 60000).toISOString(), sohbet: "g-suriye@g.us", sohbetAdi: "سوريا", grup: true, numara: "963000000999", ad: "زائر", tur: "metin", ...ek });
    window.__waMesajlari = [
      m("h1", 30, { metin: "قصف مدفعي يستهدف أطراف بلدة في ريف إدلب الجنوبي والدفاع المدني يتوجه إلى المكان." }),
      m("h2", 28, { tur: "video", drive: "DriveKimligi_12345", metin: "" }),
      m("h3", 27, { tur: "video", drive: "x\"><img src=1>", metin: "" }),
      m("h4", 300, { tur: "video", drive: "MetinsizVideo_678", metin: "" }),
    ];
  });
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(900); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/takipler/hatlar");
  await p.locator("[data-wh-haber] button").first().click();
  const v = p.locator(".pencere [data-wa-video]");
  ok((await v.count()) === 1 && (await v.getAttribute("data-wa-video")) === "DriveKimligi_12345", "haberin içinde video, bozuk kimlik çizilmez");
  await v.click();
  ok((await p.locator("iframe").last().getAttribute("src")) === "https://drive.google.com/file/d/DriveKimligi_12345/preview", "basınca oynatıcı");
  await p.keyboard.press("Escape"); await p.keyboard.press("Escape");
  await p.evaluate(() => (document.querySelector("[data-wh-medyalar]").open = true));
  ok((await p.locator('[data-wh-medyalar] [data-wa-video="MetinsizVideo_678"]').count()) === 1, "habersiz video dosyalarda");
  await p.click('[data-wa-gorunum="akis"]');
  ok((await p.locator('[data-wa-mesaj="h2"] [data-wa-video]').count()) === 1, "mesaj akışında");
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(200);
  ok((await p.evaluate(() => document.documentElement.scrollWidth)) <= 390, "390 pikselde taşma yok");
  await p.setViewportSize({ width: 1400, height: 1000 });
  await git("#/harita"); await p.waitForTimeout(1500);
  const satir = p.locator("[data-hr-hat-cip]").first();
  await satir.click().catch(() => {}); await p.waitForTimeout(700);
  ok((await p.locator('[data-wa-video="DriveKimligi_12345"]').count()) >= 1, "Dünya masasında olayın kartında");
  if (process.env.OUT) await p.screenshot({ path: process.env.OUT + "/wa-video-harita.png" });
  const yon = await p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")).kisiler.find((k) => k.hesapYoneticisi).id);
  await p.evaluate((x) => localStorage.setItem("trt-planlama-oturum", x), yon);
  await git("#/ayarlar");
  await p.locator(".kart", { has: p.locator("text=WhatsApp") }).last().locator("button, summary, h2").first().click();
  await p.fill("[data-wa-video-adres]", "https://kotu.example/exec"); await p.click("[data-wa-video-kaydet]"); await p.waitForTimeout(200);
  ok((await p.locator("[data-wa-video-durum]").count()) === 0, "Google dışı adres alınmaz");
  await p.fill("[data-wa-video-adres]", "https://script.google.com/a/macros/kurum.example/s/abc_1/exec"); await p.click("[data-wa-video-kaydet]"); await p.waitForTimeout(300);
  ok((await p.locator("[data-wa-video-durum]").innerText()).includes("Bot henüz"), "kurum adresi alınır, botun durumu yazar");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
