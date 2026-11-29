// Weekly'de karar hazırlıkta da (kullanıcı: gün gündemine eklenen paket toplantıdan önce de onaylanabilsin):
// hazırlıktaki haftanın kaleminde karar düğmeleri var, kabul kalemde durur, toplantıda değişmeden kalır,
// kesinleşince paket onaylı doğar. Yetkisi olmayanda (muhabir değil, Output personeli) düğme yok.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1200); };
  const oku = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/haftalik");

  const ids = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const plan = [...d.planlar].sort((a, c) => c.tarih.localeCompare(a.tarih))[0];
    plan.durum = "taslak";
    const gun = (s, n) => new Date(Date.parse(s) + n * 864e5).toISOString().slice(0, 10);
    const h = d.haftalik.find((x) => x.baslangic <= plan.tarih && gun(x.baslangic, 6) >= plan.tarih) || d.haftalik[0];
    h.durum = "hazirlik";
    h.kalemler.forEach((x) => { x.karar = "kabul"; delete x.onInceleme; x.tarih = undefined; x.tur = "feature"; });
    const mu = d.kisiler.find((x) => x.birim === "muhabir" && !x.pasif);
    const baslikId = (d.basliklar.find((x) => x.aktif !== false) || d.basliklar[0]).id;
    h.kalemler.push({ id: "kl-onay", karar: "bekliyor", tarih: plan.tarih, tur: "haber", yer: "", metin: "تطور للموافقة", bicimler: ["pkg"], muhabirler: [mu.id], paketBasligi: "تقرير يُوافق عليه مبكراً", baslikId });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { hid: h.id, plan: plan.id };
  }, K);

  await git("#/haftalik/" + ids.hid);
  await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  const kalem = p.locator('[data-kalem="kl-onay"]').first();
  ok((await kalem.locator('[data-karar-dugme="kabul"]').count()) === 1, "hazırlıkta karar düğmeleri var");
  await kalem.locator('[data-karar-dugme="kabul"]').click();
  await p.waitForTimeout(400);
  let d = await oku();
  let h = d.haftalik.find((x) => x.id === ids.hid);
  ok(h.durum === "hazirlik" && h.kalemler.find((x) => x.id === "kl-onay").karar === "kabul", "hazırlıkta kabul edildi, hafta hazırlıkta");
  ok(!d.paketler.some((x) => x.haftalikKalemId === "kl-onay"), "paket kesinleşmeden doğmadı");

  // Belge görünümünde de.
  await git("#/haftalik/" + ids.hid + "/belge");
  ok((await p.locator('main button[aria-label="Kabul"], main button[title="Kabul"]').count()) > 0, "belgede de karar düğmeleri");

  // Yetkisi olmayan (Output personeli) görmez.
  await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "ou1"));
  await git("#/haftalik/" + ids.hid);
  await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  ok((await p.locator('[data-kalem="kl-onay"] [data-karar-dugme]').count()) === 0, "yetkisizde karar düğmesi yok");

  // Toplantıya götürülür, karar yerinde; kesinleşince paket onaylı doğar.
  await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "pl1"));
  await p.evaluate(([k, id]) => { const d = JSON.parse(localStorage.getItem(k)); d.haftalik.find((x) => x.id === id).durum = "toplantida"; localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now())); }, [K, ids.hid]);
  await git("#/haftalik/" + ids.hid);
  await p.locator("[data-gozden-ac]").click(); await p.waitForTimeout(400);
  await p.locator("[data-gozden-kesinlestir]").click(); await p.waitForTimeout(800);
  d = await oku();
  h = d.haftalik.find((x) => x.id === ids.hid);
  const pk = d.paketler.find((x) => x.haftalikKalemId === "kl-onay");
  ok(h.durum === "kesinlesti" && !!pk && pk.durum === "onaylandi", `kesinleşince paket onaylı (${pk && pk.durum})`);
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
