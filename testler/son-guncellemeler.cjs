// Son güncellemeler (kullanıcı: her sabah tek satırlık önemli güncellemeler; minör yok): günün ilk açılışında
// sayfanın üstünde, görülmemiş günlerin satırları (hiç görmemişe yalnız son gün), en çok yedi; kapatınca o gün
// çıkmaz; muhabire yalnız "herkes" ve "muhabir" satırları. 390 pikselde taşma yok.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const hata = []; p.on("pageerror", (e) => hata.push(e.message));
  const gir = async (kisi, gorulen, dil = "tr") => {
    await p.goto(B); await p.waitForTimeout(500); await p.goto(B + "surum.json");
    await p.evaluate(([k, g, d]) => {
      localStorage.setItem("trt-planlama-oturum", k); localStorage.setItem("trt-planlama-dil", d);
      localStorage.setItem("trt-planlama-guncelleme-testi", "1");
      if (g === null) localStorage.removeItem("trt-planlama-guncelleme-gorulen"); else localStorage.setItem("trt-planlama-guncelleme-gorulen", g);
    }, [kisi, gorulen, dil]);
    await p.goto(B + "#/panel"); await p.waitForTimeout(1000);
  };
  const satir = () => p.locator("[data-son-guncellemeler] li").count();
  await gir("pl1", null);
  const n1 = await satir();
  ok(n1 >= 1 && n1 <= 7, `hiç görmemişe son günün satırları (${n1})`);
  ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "390 px taşma yok");
  await p.click("[data-sg-kapat]");
  ok((await p.locator("[data-son-guncellemeler]").count()) === 0, "kapatınca gider");
  await p.goto("about:blank"); await p.goto(B + "#/panel"); await p.waitForTimeout(1000);
  ok((await p.locator("[data-son-guncellemeler]").count()) === 0, "aynı gün yeniden çıkmaz");
  await gir("pl1", "2000-01-01");
  const n2 = await satir();
  // Son gün tek başına yedi satırsa sınır zaten dolu; değilse önceki günlerin satırları da gelir.
  ok((n1 === 7 ? n2 === 7 : n2 > n1) && n2 <= 7, `uzun aradan sonra birkaç günün satırları, en çok yedi (${n2})`);
  await gir("mu1", null);
  const mu = await p.locator("[data-son-guncellemeler]").innerText().catch(() => "");
  ok(!mu.includes("Dünya masası") && !mu.includes("Toplantı sahnesi"), "muhabire planlama satırı yok");
  await gir("pl1", "2999-01-01");
  ok((await p.locator("[data-son-guncellemeler]").count()) === 0, "yeni satır yoksa kutu yok");
  await gir("pl1", null, "ar");
  ok(/[\u0600-\u06FF]/.test(await p.locator("[data-son-guncellemeler]").innerText()), "Arapçada Arapça satır");
  ok(hata.length === 0, "sayfa hatası yok: " + hata.join(" | "));
  console.log(`son-guncellemeler: ${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
