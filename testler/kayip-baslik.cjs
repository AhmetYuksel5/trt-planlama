// Başlığı kaybolmuş kayıtlar açılışta kendiliğinden başlığına döner (kullanıcı: bugünün planında "Başlığı
// kaybolmuş 12 kayıt"; haftalıkta karar verilen işler Next Day'e kendiliğinden gelmeli).
// - Dosyası bilinen (öneriden) grup plana kayıtların gösterdiği kimlikle geri konur, şeritte kalmaz.
// - Dosyası bilinmeyen grup şeritte kalır (elle geri getirilir).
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
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await p.goto("about:blank"); await p.goto(B + "#/ana"); await p.waitForTimeout(1500);
  const bilgi = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const plan = d.planlar.find((x) => x.durum === "taslak" || x.durum === "toplantida");
    if (!plan) return null;
    const dosya = d.basliklar.find((x) => !plan.basliklar.some((y) => y.baslikId === x.id));
    const ornekG = d.gelismeler[0];
    const o = d.oneriler.find((x) => x.muhabirId && !x.talimatVeren);
    if (!dosya || !ornekG || !o) return null;
    d.oneriler.push({ ...o, id: "o-kayip", durum: "planaEklendi", planId: plan.id, planTarihi: plan.tarih, hedefTarih: plan.tarih, bitisTarih: undefined, hafta: undefined,
      baslikId: dosya.id, paketId: undefined, arsiv: undefined, kopyaKaynagi: undefined, bicim: "pkg", kanal: "telefon", yanitId: undefined, cagriId: undefined, haberBasligi: "خبر فقد عنوانه" });
    d.gelismeler.push({ ...ornekG, id: "g-kayip1", planId: plan.id, planBaslikId: "pb-kayip1", metin: "تطور فقد عنوانه", oneriId: "o-kayip", onerenId: o.muhabirId, haftalikKalemId: undefined, onceki: undefined, devir: undefined });
    d.gelismeler.push({ ...ornekG, id: "g-kayip2", planId: plan.id, planBaslikId: "pb-kayip2", metin: "تطور بلا ملف", oneriId: undefined, haftalikKalemId: undefined, onceki: undefined, devir: undefined });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", "1");
    return { plan: plan.id, tarih: plan.tarih, dosya: dosya.id };
  }, K);
  ok(!!bilgi, "taslak plan, dosya ve öneri bulundu");

  await p.goto("about:blank"); await p.goto(B + "#/nextday/" + bilgi.plan); await p.waitForTimeout(1500);
  const d = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const plan = d.planlar.find((x) => x.id === bilgi.plan);
  const pb = plan.basliklar.find((x) => x.id === "pb-kayip1");
  ok(!!pb && pb.baslikId === bilgi.dosya, "dosyası bilinen başlık plana aynı kimlikle geri kondu");
  ok(!plan.basliklar.some((x) => x.id === "pb-kayip2"), "dosyası bilinmeyen başlık kendiliğinden açılmadı");
  const serit = p.locator("[data-kayip-seridi]");
  ok((await serit.count()) === 1 && /\b1\b/.test(await serit.innerText()), "şeritte yalnız dosyası bilinmeyen 1 kayıt");
  await p.evaluate(() => document.querySelectorAll("main details:not([open])").forEach((x) => (x.open = true)));
  ok((await p.locator('[data-plan-baslik="pb-kayip1"]').count()) === 1, "geri konan başlık planda görünüyor");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
