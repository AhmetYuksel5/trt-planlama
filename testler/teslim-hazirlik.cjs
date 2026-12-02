// Teslim alındı ve yayına hazırlık (kullanıcı: üretim teslimle biter; yükleme ve yayın kararı aşama değil):
// eski yolun yükleme/yayın durağındaki paket açılışta bir kez teslim alınmış olur; ödemesi kapanmış ayda olan
// paket teknik iadede o ayda sayılı kalır, yeniden teslimde ikinci kez sayılmaz.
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
  const git = async (kim, h) => { await p.evaluate((k) => localStorage.setItem("trt-planlama-oturum", k), kim); await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1300); };
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); });
  await git("yo3", "#/");
  const yol = { gorev: "newsdesk", editoryal: "newsdesk", dil: "scriptEditor", grafik: "grafik", video: "newsdesk", yukleme: "newsdesk", yayin: "newsdesk" };
  const gecen = await p.evaluate(([k, yol]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const l = d.paketler.filter((x) => x.muhabirId === "mu1").slice(0, 2);
    l[0].durum = "uretimde"; l[0].adim = "yayin"; l[0].uretim = { yol, parca: {} }; l[0].akis = { id: "balon", surum: 1 };
    // Ödemesi kapanmış ayda teslim alınmış paket: geçen ayın günü, ay onaylı.
    const t = new Date(); t.setDate(1); t.setMonth(t.getMonth() - 1);
    const gun = t.toLocaleDateString("en-CA");
    Object.assign(l[1], { durum: "tamamlandi", hazirlaniyor: true, adim: undefined, uretim: { yol, parca: {} }, akis: { id: "balon", surum: 1 }, planId: undefined, sonTarih: gun, muhabirTeslimi: gun, gorev: { veren: "pl1", zaman: gun } });
    const ay = gun.slice(0, 7);
    d.muhasebeKapanislari = [...(d.muhasebeKapanislari ?? []), { id: `${ay}~mu1`, ay, kisiId: "mu1", onay: { kisiId: "mh1", zaman: new Date().toISOString() } }];
    localStorage.setItem(k, JSON.stringify(d));
    return [l[0].id, l[1].id, gun];
  }, [K, yol]);
  await git("yo3", "#/");
  let d = await veri();
  const a = d.paketler.find((x) => x.id === gecen[0]);
  ok(a.durum === "tamamlandi" && a.hazirlaniyor === true && !a.adim, "yayın kararı durağındaki paket açılışta teslim alındı, yayına hazırlanıyor");

  // Teknik iade: kapanmış aydaki iş sayılı kalır
  await git("nd1", "#/paketler/" + gecen[1]);
  await p.click("[data-teknik-iade-ac]");
  await p.fill("[data-teknik-iade-neden]", "ses sorunu");
  await p.click("[data-teknik-iade-gonder]");
  await p.waitForTimeout(400);
  d = await veri();
  const c = d.paketler.find((x) => x.id === gecen[1]);
  ok(c.durum === "uretimde" && c.kapanmisTeslim === gecen[2], "iade edildi, kapanmış ay kaydı tutuldu (" + c.kapanmisTeslim + ")");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
