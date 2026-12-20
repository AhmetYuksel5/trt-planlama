// Mukaddimeyi postadan al (postaVideo.ts → postadakiMukaddimeler, eylemler.ts → postaMukaddimesiniAl; kullanıcı:
// videolu haberde görev metni genel kalınca, istenince muhabirin görev yazışmasındaki mukaddime alınsın). Muhabirin
// konusu paketle eşleşen postasındaki başlıklı "المقدمة" bölümü aday; seçilince Videolar'da görev metninin yerine
// gösterilir, açıklama silinmez, "Görev metnine dön" geri getirir. Başka paketin postası, başlıksız posta ve
// başkasının postası aday değil. Muhabir düğmeyi görmez. 390 pikselde taşma yok (tr, ar).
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

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  await p.route(/^https:\/\/(i\.ytimg\.com|www\.youtube-nocookie\.com)\//, (r) => r.fulfill({ status: 200, contentType: "text/html", body: "<html></html>" }));
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); });
  await gir(p, "pl1", "#/");
  const d = await p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  d.paketler = d.paketler.map((x) => (x.video ? { ...x, videoZamani: once(60) } : x));
  const kalip = d.paketler.find((x) => x.muhabirId && x.durum !== "iptal");
  const muhabir = d.kisiler.find((k) => k.id === kalip.muhabirId);
  muhabir.eposta = "muhabir-mk@kurgu.example";
  const pk = (id, baslik, ek) => ({ ...kalip, id, durum: "uretimde", baslik, aciklama: GOREV, video: "https://youtu.be/dQw4w9WgXcQ", videoZamani: once(0.05), gorevZamani: once(3), takdirBildirimi: undefined, mukaddime: undefined, yer: undefined, ...ek });
  d.paketler.push(pk("mk-1", "أسواق حلب القديمة تستعيد حياتها"), pk("mk-2", "الصيادون في غزة يعودون إلى البحر", { videoZamani: once(0.06) }));
  const posta = (id, kimden, konu, metin, gun) => ({ id, konuKimligi: id, kimden, konu, metin, tamMetin: metin, zaman: once(gun), ekler: [], kaynak: "iceAktarma" });
  d.postaMesajlari = [
    posta("pm-1", "muhabir-mk@kurgu.example", "RE: أسواق حلب القديمة تستعيد حياتها", `مرحبا\n\nالمقدمة:\n${MUK}\n\nالنص:\nفي الأسواق...`, 1),
    // Başlıksız: mukaddime sayılmaz.
    posta("pm-2", "muhabir-mk@kurgu.example", "RE: أسواق حلب القديمة تستعيد حياتها", "المقدمة مرفقة في الملف، شكرا", 0.5),
    // Başka paketin konusu.
    posta("pm-3", "muhabir-mk@kurgu.example", "RE: الصيادون في غزة يعودون إلى البحر", "المقدمة:\nيعود الصيادون في غزة إلى البحر رغم المخاطر المتزايدة يوميا.", 0.8),
    // Başkası gönderdi.
    posta("pm-4", "baska@kurgu.example", "RE: أسواق حلب القديمة تستعيد حياتها", "المقدمة:\nنص من شخص آخر لا يجب أن يظهر في المرشحين أبدا.", 0.7),
    // Görevden önce.
    posta("pm-5", "muhabir-mk@kurgu.example", "أسواق حلب القديمة تستعيد حياتها", "المقدمة:\nمقدمة قديمة قبل التكليف لا يجب أن تظهر في المرشحين.", 5),
  ];
  await p.evaluate((x) => { localStorage.setItem("trt-planlama-v25", JSON.stringify(x)); localStorage.setItem("trt-planlama-v25-iz", String(Date.now())); }, d);

  await gir(p, "pl1", "#/videolar");
  await p.click('[data-vitrin-paket="mk-1"]');
  await p.waitForTimeout(400);
  const panel = '[data-vt-panel]';
  ok((await p.locator(`${panel} [data-vt-aciklama] .icerik`).innerText()).includes(GOREV), "önce görev metni");
  ok((await p.locator(`${panel} [data-vt-mukaddime-al]`).count()) === 1, "Mukaddimeyi postadan al düğmesi");
  await p.click(`${panel} [data-vt-mukaddime-al]`);
  const adaylar = await p.locator(`${panel} [data-vt-mukaddime-aday]`).evaluateAll((l) => l.map((x) => x.getAttribute("data-vt-mukaddime-aday")));
  ok(adaylar.join() === "pm-1", "yalnız muhabirin bu paketin konulu, başlıklı, görevden sonraki postası: " + adaylar.join());
  await p.click(`${panel} [data-vt-mukaddime-kullan]`);
  await p.waitForTimeout(300);
  ok((await p.locator(`${panel} [data-vt-aciklama] .icerik`).innerText()).trim() === MUK, "mukaddime görev metninin yerinde");
  ok((await p.locator(`${panel} [data-vt-mukaddime]`).count()) === 1 && (await p.locator(`${panel} [data-vt-mukaddime-al]`).count()) === 0, "etiketli; başka aday yok, düğme kalktı");
  ok((await p.locator('[data-vitrin-paket="mk-1"] .vt-aciklama').innerText()).trim() === MUK, "listede de mukaddime");
  let k = await p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  let x = k.paketler.find((y) => y.id === "mk-1");
  ok(x.aciklama === GOREV && x.mukaddime?.postaId === "pm-1" && x.mukaddime.kisiId === "pl1", "açıklama silinmedi, mukaddime ayrı alanda");
  ok(k.hareketler.some((h) => h.tip === "mukaddimeAlindi" && h.paketId === "mk-1"), "hareket kaydı");

  // Öbür paketin adayı kendi postası.
  await p.click('[data-vitrin-paket="mk-2"]');
  await p.waitForTimeout(300);
  await p.click(`${panel} [data-vt-mukaddime-al]`);
  ok((await p.locator(`${panel} [data-vt-mukaddime-aday]`).evaluateAll((l) => l.map((x) => x.getAttribute("data-vt-mukaddime-aday")))).join() === "pm-3", "ikinci paketin adayı kendi postası");

  // Görev metnine dön.
  await p.click('[data-vitrin-paket="mk-1"]');
  await p.waitForTimeout(300);
  await p.click(`${panel} [data-vt-mukaddime-geri]`);
  await p.waitForTimeout(300);
  ok((await p.locator(`${panel} [data-vt-aciklama] .icerik`).innerText()).includes(GOREV), "görev metni geri geldi");
  k = await p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  x = k.paketler.find((y) => y.id === "mk-1");
  ok(!x.mukaddime && x.aciklama === GOREV, "mukaddime alanı kalktı");

  // Muhabir düğmeyi görmez.
  await gir(p, kalip.muhabirId, "#/videolar");
  await p.click('[data-vitrin-paket="mk-1"]').catch(() => {});
  await p.waitForTimeout(300);
  ok((await p.locator("[data-vt-mukaddime-secimi]").count()) === 0, "muhabirde düğme yok");

  // 390 piksel, aday listesi açıkken.
  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((l) => localStorage.setItem("trt-planlama-dil", l), dil);
    await gir(p, "pl1", "#/videolar");
    await p.click('[data-vitrin-paket="mk-1"]');
    await p.waitForTimeout(400);
    await p.locator("[data-vt-mukaddime-al]").first().click();
    await p.waitForTimeout(200);
    ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) === 0, `390 taşma yok (${dil})`);
  }
  ok(!hatalar.length, "hata yok: " + hatalar.join(" | "));
  console.log(`mukaddime: ${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
