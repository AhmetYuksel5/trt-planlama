// Dünya masası: olay türleri simgeyle, olaylar zamana bağlı kalır (30 güne kadar, yaşlanınca solar),
// yaklaşanlar (takvim ve ajanda) yerinde, ülke seçimi ve ülke kartı (kullanıcı: haritada çatışmalar,
// toplantılar, gösteriler, faaliyetler belirli şekillerde, zamana bağlı; bir ülkeye bakınca oradakiler).
// Kural src/harita.ts (metinTuru, olayArsivle, yaklasanOlaylar, ulkeOzeti), ekran src/ekranlar/harita/Harita.tsx.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

async function ac(b, kisi, { gen = 1400, dil = "tr", saat = 24 } = {}) {
  const p = await b.newPage({ viewport: { width: gen, height: gen < 500 ? 844 : 900 } });
  p.hatalar = [];
  p.on("pageerror", (e) => p.hatalar.push(e.message));
  // Sokak servisi ve yer araması testte dışarı çıkmaz.
  await p.route(/openfreemap|nominatim/, (r) => r.abort());
  await p.goto(B + "surum.json");
  await p.evaluate(([k, d, s]) => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", k); localStorage.setItem("trt-planlama-dil", d); localStorage.setItem("trt-planlama-harita", JSON.stringify({ saat: s })); }, [kisi, dil, saat]);
  await p.goto("about:blank");
  await p.goto(B + "#/harita");
  await p.waitForSelector("[data-hr-hazir]", { timeout: 15000 }).catch(() => {});
  await p.waitForTimeout(900);
  return p;
}
const olaySayisi = (p) => p.locator("[data-hr-olay]").count();

(async () => {
  const b = await chromium.launch();

  // 1. Pencere: 24 saatte bugünün olayları; 30 günde arşivdeki eski olaylar da, yaşlıları soluk.
  let p = await ac(b, "yo3", { saat: 24 });
  const gun1 = await olaySayisi(p);
  await p.click("[data-hr-saat='720']");
  await p.waitForTimeout(500);
  const gun30 = await olaySayisi(p);
  ok(gun30 > gun1, `30 günde daha çok olay (${gun1} → ${gun30})`);
  ok((await p.locator("[data-hr-saat]").count()) === 4, "pencereler: 24 sa, 3, 7, 30 gün");
  const yaslar = await p.$$eval("[data-hr-yas]", (a) => a.map((x) => x.dataset.hrYas));
  ok(yaslar.includes("0") && yaslar.some((y) => y !== "0"), `taze ve yaşlı olay birlikte (${[...new Set(yaslar)].join(",")})`);
  ok((await p.locator("[data-hr-yas='3']").first().evaluate((x) => +getComputedStyle(x).opacity)) < 0.6, "bir haftadan eski olay soluk");

  // 2. Türler: haritada işaretin içinde simge, listede süzgeç; çatışma, toplantı, gösteri, faaliyet ayrı.
  const turler = await p.$$eval("[data-hr-suz]", (a) => a.map((x) => x.dataset.hrSuz));
  for (const t of ["catisma", "toplanti", "gosteri", "faaliyet"]) ok(turler.includes(t), `süzgeçte tür: ${t}`);
  ok(!turler.includes("siyasi"), "eski 'siyasi' türü yok");
  ok((await p.locator("[data-hr-tur] .hr-isaret-simge").count()) > 0, "haritada işaretin içinde tür simgesi");
  await p.click("[data-hr-suz='gosteri']");
  await p.waitForTimeout(300);
  const gosteri = await p.locator("[data-hr-olay]").allInnerTexts();
  ok(gosteri.length > 0 && gosteri.every((x) => x.includes("Gösteri")), `gösteri süzgeci (${gosteri.length})`);
  await p.click("[data-hr-suz='gosteri']");
  ok((await p.locator("[data-hr-lejant-tur]").count()) >= 6, "lejantta türler");

  // 3. Yaklaşan: takvim ve ajanda, önümüzdeki 7 gün, yerinde.
  await p.click("[data-hr-liste='yaklasan']");
  await p.waitForTimeout(300);
  const yk = await p.$$eval("[data-hr-yaklasan]", (a) => a.map((x) => x.innerText));
  ok(yk.length > 0, `yaklaşan listesi (${yk.length})`);
  ok(yk.some((x) => x.includes("Takvim")) && yk.some((x) => x.includes("Ajanda")), "takvimden ve ajandadan");
  await p.locator("[data-hr-yaklasan][role='button']").first().click();
  await p.waitForTimeout(800);
  ok((await p.locator("[data-hr-panel='dugum'] [data-hr-yaklasan]").count()) > 0, "yaklaşana basınca yerin paneli, yaklaşan orada");
  ok((await p.locator(".hr-yaklasan, .hr-yaklasan-halka").count()) > 0, "haritada yaklaşan kesik halka");
  await p.click("[data-hr-geri]");

  // 4. Ülke: seçici ve haritada ülkeye basmak ülke kartını açar, harita ülkeye yakınlaşır.
  await p.click("[data-hr-onayar='dunya']");
  await p.waitForTimeout(2000);
  const once = await p.locator("[data-hr-gl]").getAttribute("data-hr-zoom");
  await p.selectOption("[data-hr-ulke-sec]", "sudan");
  await p.waitForTimeout(2000);
  ok((await p.locator("[data-hr-ulke-karti='sudan']").count()) === 1, "seçiciyle Sudan kartı");
  ok((await p.locator("[data-hr-tur-sayi]").count()) > 0, "kartta türlere göre sayılar");
  ok((await p.locator("[data-hr-ulke-karti] [data-hr-olay]").count()) > 0, "kartta ülkenin olayları");
  const sonra = await p.locator("[data-hr-gl]").getAttribute("data-hr-zoom");
  ok(+sonra > +once, "harita ülkeye yakınlaştı");
  await p.click("[data-hr-geri]");
  await p.click("[data-hr-onayar='bolge']");
  await p.waitForTimeout(2000);
  // Haritanın ortasının altı: Bölge görünümünde Mısır ile Sudan, işaretsiz bir nokta.
  await p.evaluate(() => {
    const c = document.querySelector("[data-hr-gl] canvas").getBoundingClientRect();
    for (let dy = 0; dy < 160; dy += 12) for (let dx = -80; dx < 80; dx += 16) {
      const [x, y] = [c.x + c.width / 2 + dx, c.y + c.height / 2 + dy];
      if (document.elementFromPoint(x, y)?.tagName === "CANVAS") return void (window.__nokta = [x, y]);
    }
  });
  const nokta = await p.evaluate(() => window.__nokta);
  await p.mouse.click(nokta[0], nokta[1]);
  await p.waitForTimeout(900);
  const kart = await p.locator("[data-hr-ulke-karti]").getAttribute("data-hr-ulke-karti").catch(() => null);
  ok(!!kart, `haritada ülkeye basınca kart (${kart})`);
  ok(p.hatalar.length === 0, "sayfa hatası yok: " + p.hatalar.join(" | "));
  await p.close();

  // 5. Gündemi görmeyen planlamacı: olaylar yalnız muhabir hatlarından, yaklaşan takvimden.
  p = await ac(b, "pl1");
  ok((await p.locator("[data-hr-katman='olay']").count()) === 0, "gündemi görmeyende gündem katmanı yok");
  await p.click("[data-hr-liste='yaklasan']");
  await p.waitForTimeout(300);
  const ykPl = await p.$$eval("[data-hr-yaklasan]", (a) => a.map((x) => x.innerText));
  ok(ykPl.length > 0 && ykPl.every((x) => !x.includes("Ajanda")), `planlamacıda takvimin yaklaşanları, ajanda yok (${ykPl.length})`);
  await p.close();

  // 6. Telefon: 390 pikselde taşma yok, Türkçe ve Arapça; ülke kartı açılıyor.
  for (const dil of ["tr", "ar"]) {
    p = await ac(b, "yo3", { gen: 390, dil, saat: 720 });
    const t1 = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await p.click("[data-hr-suzgec-ac]"); // Telefonda ülke seçimi Süzgeç'te (harita-telefon.cjs).
    await p.selectOption("[data-hr-ulke-sec]", "irak");
    await p.waitForTimeout(900);
    const t2 = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(t1 === 0 && t2 === 0 && (await p.locator("[data-hr-ulke-karti='irak']").count()) === 1, `390 px (${dil}): taşma yok, Irak kartı (${t1}, ${t2})`);
    ok(p.hatalar.length === 0, `sayfa hatası yok (${dil})`);
    await p.close();
  }

  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
