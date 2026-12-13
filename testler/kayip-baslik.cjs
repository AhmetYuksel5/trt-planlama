// Başlığı kaybolmuş kayıtlar açılışta kendiliğinden başlığına döner (kullanıcı: bugünün planında "Başlığı
// kaybolmuş 12 kayıt"; haftalıkta karar verilen işler Next Day'e kendiliğinden gelmeli).
// - Dosyası bilinen (öneriden) grup plana kayıtların gösterdiği kimlikle geri konur, şeritte kalmaz.
// - Öneri ve kalem bağı olmayan kayıtta dosya başlık kimliğinden (turet) bulunur: önceki günden taşınan, Weekly'nin açtığı.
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
    // eylemler.ts → turet ile aynı özet.
    const turet = (planId, kaynak) => { let h = 5381; for (let i = 0; i < kaynak.length; i++) h = ((h << 5) + h + kaynak.charCodeAt(i)) >>> 0; return `${planId}-${h.toString(36)}`; };
    // Önceki günden taşınmış (öneri ve kalem bağı yok) gelişme: başlığı önceki planın başlığından türemiş.
    const onceki = d.planlar.find((x) => x.id !== plan.id && x.basliklar.some((b) => !plan.basliklar.some((y) => y.baslikId === b.baslikId) && b.baslikId !== dosya.id && d.basliklar.some((z) => z.id === b.baslikId)));
    const oncekiPb = onceki && onceki.basliklar.find((b) => !plan.basliklar.some((y) => y.baslikId === b.baslikId) && b.baslikId !== dosya.id && d.basliklar.some((z) => z.id === b.baslikId));
    if (oncekiPb) d.gelismeler.push({ ...ornekG, id: "g-kayip3", planId: plan.id, planBaslikId: turet(plan.id, oncekiPb.id), metin: "تطور منقول من الأمس", oneriId: undefined, haftalikKalemId: undefined, onceki: true, devir: true });
    // Weekly aktarımının dosyadan açtığı başlık (bağsız kalmış kayıt).
    const dosya2 = d.basliklar.find((x) => x.id !== dosya.id && x.id !== oncekiPb?.baslikId && !plan.basliklar.some((y) => y.baslikId === x.id));
    if (dosya2) d.gelismeler.push({ ...ornekG, id: "g-kayip4", planId: plan.id, planBaslikId: turet(plan.id, dosya2.id), metin: "تطور من الأسبوعي", oneriId: undefined, haftalikKalemId: undefined, onceki: undefined, devir: undefined });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", "1");
    return { plan: plan.id, tarih: plan.tarih, dosya: dosya.id, onceki: oncekiPb?.baslikId, dosya2: dosya2?.id };
  }, K);
  ok(!!bilgi, "taslak plan, dosya ve öneri bulundu");

  await p.goto("about:blank"); await p.goto(B + "#/nextday/" + bilgi.plan); await p.waitForTimeout(1500);
  const d = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const plan = d.planlar.find((x) => x.id === bilgi.plan);
  const pb = plan.basliklar.find((x) => x.id === "pb-kayip1");
  ok(!!pb && pb.baslikId === bilgi.dosya, "dosyası bilinen başlık plana aynı kimlikle geri kondu");
  ok(!plan.basliklar.some((x) => x.id === "pb-kayip2"), "dosyası bilinmeyen başlık kendiliğinden açılmadı");
  const basligi = (gid) => { const g = d.gelismeler.find((x) => x.id === gid); return plan.basliklar.find((x) => x.id === g?.planBaslikId)?.baslikId; };
  ok(!!bilgi.onceki && basligi("g-kayip3") === bilgi.onceki, "önceki günden taşınan kaydın başlığı önceki plandan bulunup geri kondu");
  ok(!!bilgi.dosya2 && basligi("g-kayip4") === bilgi.dosya2, "Weekly'nin dosyadan açtığı başlık geri kondu");
  const serit = p.locator("[data-kayip-seridi]");
  ok((await serit.count()) === 1 && /\b1\b/.test(await serit.innerText()), "şeritte yalnız dosyası bilinmeyen 1 kayıt");
  await p.evaluate(() => document.querySelectorAll("main details:not([open])").forEach((x) => (x.open = true)));
  ok((await p.locator('[data-plan-baslik="pb-kayip1"]').count()) === 1, "geri konan başlık planda görünüyor");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
