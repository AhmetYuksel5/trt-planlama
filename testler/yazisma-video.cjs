// Paketin yazışmasına atılan video bağlantısı (kullanıcı: hiçbir şey aranmasın, öncelik bu, link doğrudan video).
// Muhabir paket sayfasının yazışmasına bağlantı yazar: paketin videosu olur, önceki video ek listede kalır;
// videosuz bağlantı (haber sitesi) yazılmaz.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const K = "trt-planlama-v25";
  const gir = async (kim, yol) => {
    await p.evaluate((k) => localStorage.setItem("trt-planlama-oturum", k), kim);
    await p.goto("about:blank");
    await p.goto(B + yol);
    await p.waitForTimeout(1000);
  };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); });
  await gir("pl1", "#/");
  await p.waitForFunction((k) => !!localStorage.getItem(k), K, { timeout: 10000 });
  const id = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const s = d.paketler.find((x) => x.muhabirId === "mu1" && ["onaylandi", "uretimde"].includes(x.durum) && !x.reddedildi);
    const yeni = { ...s, id: "pk-yazisma", kod: "YZ-1", oneriId: undefined, durum: "onaylandi", video: "https://we.tl/t-kurgu-eski", videoPosta: undefined, ekVideolar: undefined, adim: undefined, uretim: undefined, parcalar: undefined };
    d.paketler.unshift(yeni);
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return yeni.id;
  }, K);
  const paket = () => p.evaluate(([k, i]) => JSON.parse(localStorage.getItem(k)).paketler.find((x) => x.id === i), [K, id]);
  await gir("mu1", "#/paketler/" + id + "/yapim");
  ok((await p.locator("[data-mesaj-yazi]").count()) >= 1, "muhabir paketin yazışmasını görüyor");
  await p.fill("[data-mesaj-yazi]", "المصدر https://www.kurgu.example/haber/5");
  await p.click("[data-mesaj-gonder]");
  await p.waitForTimeout(400);
  ok((await paket()).video === "https://we.tl/t-kurgu-eski", "videosuz bağlantı yazılmaz");
  await p.fill("[data-mesaj-yazi]", "رابط التقرير النهائي https://we.tl/t-kurgu-yazisma");
  await p.click("[data-mesaj-gonder]");
  await p.waitForTimeout(500);
  const x = await paket();
  ok(x.video === "https://we.tl/t-kurgu-yazisma", "yazışmadaki bağlantı paketin videosu: " + x.video);
  ok((x.ekVideolar ?? []).some((v) => v.url === "https://we.tl/t-kurgu-eski"), "önceki video ek listede");
  ok(!x.videoPosta, "postadan yazılmış sayılmaz");
  const h = await p.evaluate(([k, i]) => JSON.parse(localStorage.getItem(k)).hareketler.some((y) => y.paketId === i && y.tip === "videoGeldi" && y.veri?.yazisma === "1"), [K, id]);
  ok(h, "hareket: yazışmadan video");
  // Kural gelmeden önce yazışmaya atılmış bağlantı (kullanıcı: ana sayfaya taşınmamış): açılış işi işler;
  // görevden önceki mesaj işlenmez.
  await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const s = d.paketler.find((x) => x.id === "pk-yazisma");
    const simdi = Date.now();
    d.paketler.unshift(
      { ...s, id: "pk-eski", kod: "YZ-2", video: undefined, ekVideolar: undefined, gorevZamani: new Date(simdi - 864e5).toISOString(), takdirBildirimi: undefined },
      { ...s, id: "pk-once", kod: "YZ-3", video: undefined, ekVideolar: undefined, gorevZamani: new Date(simdi - 3600e3).toISOString(), takdirBildirimi: undefined },
    );
    d.mesajlar = [...d.mesajlar,
      { id: "ms-eski", paketId: "pk-eski", kisiId: "mu1", metin: "https://we.tl/t-kurgu-eski-mesaj", zaman: new Date(simdi - 7200e3).toISOString() },
      { id: "ms-once", paketId: "pk-once", kisiId: "mu1", metin: "https://we.tl/t-kurgu-kaynak", zaman: new Date(simdi - 7200e3).toISOString() },
    ];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, K);
  await gir("pl1", "#/");
  await p.waitForTimeout(1500);
  const vid = (i) => p.evaluate(([k, i]) => JSON.parse(localStorage.getItem(k)).paketler.find((x) => x.id === i).video, [K, i]);
  ok((await vid("pk-eski")) === "https://we.tl/t-kurgu-eski-mesaj", "geçmiş yazışmadaki bağlantı açılışta işlendi");
  ok(!(await vid("pk-once")), "görevden önceki mesaj işlenmez");
  ok((await vid("pk-yazisma")) === "https://we.tl/t-kurgu-yazisma", "işlenmiş olan değişmez");
  ok(hatalar.length === 0, "hata yok: " + hatalar.join());
  console.log(`yazisma-video: ${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
