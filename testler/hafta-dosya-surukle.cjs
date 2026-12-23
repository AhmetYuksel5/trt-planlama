// Weekly: dosya başlığından tutup sürükleme (kullanıcı: başlık altındaki konularla birlikte taşınsın).
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  // Pencere uzun: hedefe kaydırmak sürüklemeyi farenin altındaki başka satırdan başlatıyor.
  const p = await b.newPage({ viewport: { width: 1400, height: 9000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (x) => x.accept());
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const git = async (yol) => { await p.goto("about:blank"); await p.goto(B + yol); await p.waitForTimeout(1200); };
  const birak = async (kaynak, hedef, ust = true) => {
    await p.evaluate(() => document.querySelectorAll("main details:not([open])").forEach((x) => (x.open = true)));
    await p.waitForTimeout(150);
    await kaynak.first().dragTo(hedef.first(), { sourcePosition: { x: 4, y: 4 }, ...(ust && { targetPosition: { x: 12, y: 4 } }) });
    await p.waitForTimeout(400);
  };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/haftalik");

  const kur = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.durum === "hazirlik") ?? d.haftalik[0];
    h.durum = "hazirlik";
    const gun = (n) => new Date(new Date(h.baslangic + "T12:00:00Z").getTime() + n * 864e5).toISOString().slice(0, 10);
    const [X, Y] = d.basliklar.filter((x) => x.aktif).map((x) => x.id);
    const kalem = (id, tarih, baslikId, metin) => ({ id, tarih, baslikId, metin, yer: "أنقرة", tur: "haber", bicimler: [], muhabirler: [], karar: "bekliyor" });
    h.kalemler = [kalem("dk-a", gun(0), X, "بند أول للملف"), kalem("dk-b", gun(0), X, "بند ثان للملف"), kalem("dk-c", gun(0), Y, "بند ملف آخر"), kalem("dk-d", gun(1), undefined, "بند يوم ثان")];
    h.dosyalar = [X, Y];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { hid: h.id, X, Y, g: [0, 1].map(gun) };
  }, K);
  const hafta = (d) => d.haftalik.find((x) => x.id === kur.hid);
  const kalemi = (d, id) => hafta(d).kalemler.find((x) => x.id === id);
  const sira = (d) => hafta(d).kalemler.map((x) => x.id);
  const bas = (g, dosya) => p.locator(`[data-hf-sur="dosya"][data-hf-sur-id="${g}|${dosya}"]`);

  // Plan ekranı: Y başlığı X'in üstüne → Y'nin konuları X'inkilerin önüne
  await git(`#/haftalik/${kur.hid}`);
  ok((await bas(kur.g[0], kur.X).count()) === 1, "plan ekranında dosya başlığı sürüklenebilir");
  await birak(bas(kur.g[0], kur.Y), bas(kur.g[0], kur.X));
  let d = await veri();
  ok(sira(d).indexOf("dk-c") < sira(d).indexOf("dk-a"), "başlık konusuyla birlikte öbür başlığın önüne: " + sira(d).join(","));
  const grup = await p.locator(`section.gun-blogu[data-hf-gun="${kur.g[0]}"] .dosya-grubu[data-hf-dosya]`).evaluateAll((l) => l.map((x) => x.getAttribute("data-hf-dosya")));
  ok(grup[0] === kur.Y && grup[1] === kur.X, "ekranda başlık sırası değişti");
  // X başlığı başka güne → altındaki iki konu birlikte
  await birak(bas(kur.g[0], kur.X), p.locator(`section.gun-blogu[data-hf-gun="${kur.g[1]}"] > h3`));
  d = await veri();
  ok(kalemi(d, "dk-a").tarih === kur.g[1] && kalemi(d, "dk-b").tarih === kur.g[1] && kalemi(d, "dk-a").baslikId === kur.X, "başlık iki konusuyla başka güne geçti");
  ok(kalemi(d, "dk-c").tarih === kur.g[0], "öbür başlık yerinde");

  // Belge: X başlığı ilk güne geri, Y'nin önüne
  await git(`#/haftalik/${kur.hid}/belge`);
  ok((await bas(kur.g[1], kur.X).count()) >= 1, "belgede dosya başlığı sürüklenebilir");
  await birak(bas(kur.g[1], kur.X), p.locator(`.cikti-baslik[data-hf-gun="${kur.g[0]}"][data-hf-dosya="${kur.Y}"] h3`));
  d = await veri();
  ok(kalemi(d, "dk-a").tarih === kur.g[0] && kalemi(d, "dk-b").tarih === kur.g[0] && sira(d).indexOf("dk-a") < sira(d).indexOf("dk-c"), "belgede başlık konularıyla geri geldi, öbürünün önünde: " + sira(d).join(","));

  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
