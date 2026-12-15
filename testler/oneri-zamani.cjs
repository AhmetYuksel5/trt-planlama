// Önerinin zamanı planlamacı tarafından düzenlenir (kullanıcı: önerilerin teslim süreleri ve haberin yapılma günü
// planlamacı tarafından düzenlenebilsin). Plana girmemiş önerinin günü, çok günlüde son günü ve teslim günü değişir;
// plana girmiş önerinin yalnız teslim günü (günü plandaki yerini bozardı). Telefonda taşma yok.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (yol) => { await p.goto("about:blank"); await p.goto(B + yol); await p.waitForTimeout(1100); };
  const tarihYaz = (sec, deger) => p.evaluate(([sec, deger]) => {
    const el = document.querySelector(sec);
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, deger);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }, [sec, deger]);
  const oneri = (id) => p.evaluate(([k, id]) => JSON.parse(localStorage.getItem(k)).oneriler.find((x) => x.id === id), [K, id]);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/ana");
  const ileri = (g) => new Date(Date.now() + g * 864e5).toISOString().slice(0, 10);
  // İki örnek öneri: biri plana girmemiş (yeni), biri plana girmiş.
  const [serbest, plandaki] = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const s = d.oneriler.find((o) => o.durum === "yeni" && o.hedefTarih && !o.planId && !o.paketId && !o.planTarihi && o.tur !== "feature");
    const pl = d.oneriler.find((o) => o.durum === "planaEklendi" && o.hedefTarih);
    return [s?.id, pl?.id];
  }, K);
  ok(!!serbest && !!plandaki, "örnek öneriler var");

  // 1. Plana girmemiş öneri: gün ve son gün değişir.
  await git("#/oneriler/" + serbest);
  await p.locator("[data-oneri-duzenle]").first().click(); await p.waitForTimeout(300);
  ok(await p.locator("[data-oneri-duzenle-zaman=gun] [data-oneri-tarih]").count() === 1, "düzenlemede önerinin günü");
  await tarihYaz("[data-oneri-duzenle-formu] [data-oneri-tarih]", ileri(3));
  await p.locator("[data-oneri-duzenle-formu] [data-oneri-birkac-gun]").click();
  await tarihYaz("[data-oneri-duzenle-formu] [data-oneri-bitis]", ileri(5));
  await p.locator("[data-oneri-duzenle-formu] [data-kisa-kaydet]").click(); await p.waitForTimeout(500);
  let o = await oneri(serbest);
  ok(o.hedefTarih === ileri(3) && o.bitisTarih === ileri(5), `gün ve son gün kaydedildi: ${o.hedefTarih} ${o.bitisTarih}`);

  // 2. Plana girmiş öneri: yalnız teslim günü.
  const once = await oneri(plandaki);
  await git("#/oneriler/" + plandaki);
  await p.locator("[data-oneri-duzenle]").first().click(); await p.waitForTimeout(300);
  ok(await p.locator("[data-oneri-duzenle-zaman=teslim]").count() === 1, "plandaki öneride yalnız teslim");
  ok(await p.locator("[data-oneri-duzenle-formu] [data-oneri-tarih]").count() === 0, "plandaki önerinin günü değişmiyor");
  await tarihYaz("[data-oneri-duzenle-formu] [data-oneri-teslim]", ileri(2));
  await p.locator("[data-oneri-duzenle-formu] [data-kisa-kaydet]").click(); await p.waitForTimeout(500);
  o = await oneri(plandaki);
  ok(o.teslimTahmini === ileri(2), "teslim günü kaydedildi: " + o.teslimTahmini);
  ok(o.hedefTarih === once.hedefTarih, "günü yerinde");

  // 3. Muhabir başkasının önerisini düzenleyemez (kalem yok).
  await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "m1"));
  await git("#/oneriler/" + serbest);
  ok(await p.locator("[data-oneri-duzenle]").count() === 0, "muhabirde düzenle yok");

  // Telefon: 390 px taşma yok (tr, ar).
  await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "pl1"));
  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await git("#/oneriler/" + serbest);
    await p.locator("[data-oneri-duzenle]").first().click(); await p.waitForTimeout(300);
    const t = await p.evaluate(() => Math.max(document.documentElement.scrollWidth, window.innerWidth) - 390);
    ok(t <= 0, `390 px taşma (${dil}): ${t}`);
  }
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
