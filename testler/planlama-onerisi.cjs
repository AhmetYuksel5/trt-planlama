// Planlama'nın kendi önerisi (kullanıcı: planlamacı muhabir adına öneri giriyordu, mantıksız; öneri
// Planlama'nın kalsın, muhabir yalnız seçilsin): formda varsayılan "Planlama önerisi", kayıt muhabire
// teklif (yon "muhabire"), muhabirin önerisi sayılmaz. Plandaki muhabirsiz bir gelişmeye bağlanır,
// paketi o gelişmenin altına açılır. "Muhabirden aldım" eskisi gibi muhabirin önerisi.
const { chromium } = require(process.env.PW);
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  p.on("pageerror", (e) => console.log("HATA", String(e)));
  p.on("dialog", (x) => x.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(700); };
  const durum = () => p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-dil", "tr"); });
  await git("#/");
  // Bugünün ya da sonraki günün planında bir gelişmeyi muhabirsiz yap (ajanstan gelen gelişme gibi).
  await p.goto(B + "surum.json");
  const gid = await p.evaluate(() => {
    const d = JSON.parse(localStorage.getItem("trt-planlama-v25"));
    const bugun = new Date().toISOString().slice(0, 10);
    const planlar = new Map(d.planlar.filter((x) => x.tarih >= bugun).map((x) => [x.id, x]));
    const g = d.gelismeler.find((x) => planlar.has(x.planId) && x.planBaslikId && !x.oneriId && !x.devir && planlar.get(x.planId).basliklar.some((b) => b.id === x.planBaslikId));
    if (!g) return null;
    g.muhabirler = [];
    const pb = planlar.get(g.planId).basliklar.find((b) => b.id === g.planBaslikId);
    pb.muhabirler = [];
    localStorage.setItem("trt-planlama-v25", JSON.stringify(d));
    return g.id;
  });
  ok(!!gid, "muhabirsiz yapılacak gelişme bulundu");

  await git("#/oneriler/yeni");
  ok((await p.locator('[data-oneri-kaynak="planlama"][aria-selected="true"]').count()) === 1, "varsayılan Planlama önerisi");
  const d0 = await durum();
  const muhabir = d0.kisiler.find((k) => k.birim === "muhabir" && !k.pasif && !k.hesapsiz);
  await p.locator(".tbc-satiri select").first().selectOption(muhabir.id);
  const baslik = "ممر إنساني جديد في الشمال";
  await p.fill("[data-oneri-header]", baslik);
  await p.fill("[data-oneri-strap]", baslik);
  await p.fill("[data-oneri-gelisme]", "تقرير ميداني عن فتح الممر وحركة العائلات");
  await p.click("[data-oneri-gonder]");
  await p.waitForTimeout(700);
  const d1 = await durum();
  const o = d1.oneriler.find((x) => x.haberBasligi === baslik);
  ok(!!o, "öneri kaydedildi");
  ok(o && o.yon === "muhabire" && o.durum === "teklif" && o.giren === "pl1" && o.muhabirId === muhabir.id, "Planlama'nın teklifi: " + JSON.stringify(o && { yon: o.yon, durum: o.durum, giren: o.giren }));
  ok(o && o.kanal === "sistem" && !o.cagriId, "kanal ve çağrı yok");
  ok(d1.hareketler.some((h) => h.tip === "oneriMuhabireGonderildi" && h.oneriId === o.id && h.veri?.kime === muhabir.id), "muhabire haber");

  // Planlamacı kendi teklifini düzeltir; muhabire haber. Muhabir teklifi düzeltemez.
  await git("#/oneriler/" + o.id);
  const kalem = p.locator("[data-oneri-duzenle]");
  ok((await kalem.count()) > 0, "planlamacıda düzenle kalemi");
  const yeniGelisme = "تقرير ميداني عن فتح الممر وعودة العائلات إلى القرى";
  if (await kalem.count()) {
    await kalem.first().click(); await p.waitForTimeout(200);
    await p.locator("[data-oneri-duzenle-formu] [data-oneri-gelisme]").fill(yeniGelisme);
    await p.locator("[data-oneri-duzenle-formu] [data-kisa-kaydet]").click(); await p.waitForTimeout(500);
  }
  const dd = await durum();
  ok(dd.oneriler.find((x) => x.id === o.id)?.gelisme === yeniGelisme, "teklif düzeltildi");
  ok(dd.hareketler.some((h) => h.tip === "oneriDuzenlendi" && h.oneriId === o.id && h.veri?.kime === muhabir.id), "düzeltme muhabire haber");
  await p.evaluate((k) => localStorage.setItem("trt-planlama-oturum", k), muhabir.id);
  await git("#/oneriler/" + o.id);
  ok((await p.locator("[data-oneri-duzenle]").count()) === 0, "muhabirde düzenle yok");
  await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "pl1"));

  // Plandaki muhabirsiz gelişmeye bağla.
  await git("#/oneriler/" + o.id);
  const aday = p.locator(`[data-plandakine-bagla] [data-bagla-aday="${gid}"] button`);
  ok((await aday.count()) === 1, "muhabirsiz gelişme bağlanabilir aday");
  if (await aday.count()) {
    await aday.first().click();
    await p.waitForTimeout(600);
  }
  const d2 = await durum();
  const o2 = d2.oneriler.find((x) => x.id === o.id);
  ok(d2.gelismeler.find((g) => g.id === gid)?.oneriId === o.id, "gelişme öneriye bağlandı");
  ok(o2.durum === "planaEklendi", "öneri plana eklendi: " + o2.durum);

  // Paketi önerinin gelişmesinin altına aç.
  await git("#/oneriler/" + o.id);
  const pk = p.locator(`[data-oneriye-paket="${o.id}"]`);
  ok((await pk.count()) === 1, "öneriye paket düğmesi");
  if (await pk.count()) {
    await pk.first().click();
    await p.fill("[data-oneriye-paket-strap]", baslik);
    await p.click("[data-oneriye-paket-kaydet]");
    await p.waitForTimeout(600);
  }
  const d3 = await durum();
  const paket = d3.paketler.find((x) => x.oneriId === o.id && x.durum !== "iptal");
  ok(paket && paket.gelismeId === gid && paket.muhabirId === muhabir.id, "paket gelişmenin altında, muhabirde");

  // "Muhabirden aldım": eskisi gibi muhabirin önerisi.
  await git("#/oneriler/yeni");
  await p.click('[data-oneri-kaynak="muhabir"]');
  await p.locator(".tbc-satiri select").first().selectOption(muhabir.id);
  const baslik2 = "اتفاق تجاري بين البلدين";
  await p.fill("[data-oneri-header]", baslik2);
  await p.fill("[data-oneri-gelisme]", "المراسل أبلغ بالهاتف عن توقيع الاتفاق");
  await p.click("[data-oneri-gonder]");
  await p.waitForTimeout(700);
  const o4 = (await durum()).oneriler.find((x) => x.haberBasligi === baslik2);
  ok(o4 && !o4.yon && o4.durum === "yeni" && o4.giren === "pl1" && o4.muhabirId === muhabir.id, "muhabirden alınan muhabirin önerisi");

  console.log(`planlama-onerisi: ${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
