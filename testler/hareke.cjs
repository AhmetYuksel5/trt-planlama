// Harekeler kırmızı (kullanıcı: dil denetimi harekeliyor): iki katman, altta tam metin kırmızı,
// üstte harekesiz metin; yazı alanında yazarken de. Kayıttaki metin düz kalır.
const { chromium } = require(process.env.PW);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 900 } });
  let hata = 0;
  p.on("pageerror", (e) => (hata++, console.log("HATA", String(e))));
  p.on("dialog", (d) => d.accept());
  const B = "http://localhost:4173/";
  let gec = 0, kal = 0;
  const ok = (k, ad) => (k ? gec++ : (kal++, console.log("✗", ad)));
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "ou2"); localStorage.setItem("trt-planlama-dil", "tr"); });
  await p.goto("about:blank"); await p.goto(B + "#/"); await p.waitForTimeout(1500);
  // Yazarken kırmızı hareke, kaymadan: tek katman alanla aynı harekeli metin; harekeli kelimenin
  // harekesiz hali kelimenin ölçülen yerine ayrı konur (eski tam katmanlar uzun metinde kayıyordu).
  const alan = p.locator(".hareke-alan textarea").first();
  ok((await alan.count()) === 1, "dil denetimi alanı harekeli alan");
  const metin = "تَعَانِي الْمُسْتَشْفَيَاتُ";
  await alan.fill(metin);
  await p.waitForTimeout(200);
  const r = await p.evaluate(() => {
    const k = document.querySelector(".hareke-alan");
    return {
      kat: k.querySelector(".hareke-katman").textContent,
      kirmizi: [...k.querySelectorAll(".hareke-katman [data-hk]")].map((x) => [x.textContent, getComputedStyle(x).color]),
      ust: [...k.querySelectorAll(".hareke-ustler span")].map((x) => x.textContent.replace(/\u200d/g, "")).join(""),
      alanRenk: getComputedStyle(k.querySelector("textarea")).color,
    };
  });
  ok(r.kat.trim() === metin, "katman alanla aynı harekeli metin");
  ok(r.kirmizi.length === 2 && r.kirmizi.every((x) => x[1] === "rgb(212, 20, 30)"), "harekeli kelimeler kırmızı: " + JSON.stringify(r.kirmizi));
  ok(r.ust === "تعانيالمستشفيات", "üstte harekesiz halleri: " + r.ust);
  ok(r.alanRenk === "rgba(0, 0, 0, 0)", "yazı alanının kendi yazısı saydam");
  // Uzun metin: harekesiz kelime de karışık; her üst kelime kendi kırmızı kelimesinin sağ kenarında ve satırında.
  await alan.fill(("وتجري الانتخابات " + metin + " مُبَكِّرَةً تماماً، ").repeat(40));
  await p.waitForTimeout(300);
  const h = await p.evaluate(() => {
    const k = document.querySelector(".hareke-alan");
    const w = [...k.querySelectorAll(".hareke-katman [data-hk]")].filter((x) => x.getClientRects().length === 1).map((x) => x.getBoundingClientRect());
    const u = [...k.querySelectorAll(".hareke-ustler span")].map((x) => x.getBoundingClientRect());
    const ta = k.querySelector("textarea");
    // Kelimenin ilk parçası kelimenin sağ kenarında: her kırmızı kelimenin sağında ve satırında bir üst parça.
    const enYakin = (r) => Math.min(...u.map((x) => Math.max(Math.abs(r.right - x.right), Math.abs(r.top - x.top))));
    return { n: [w.length, u.length], sapma: [Math.max(...w.map(enYakin)), 0], alan: [ta.offsetHeight, ta.scrollHeight, k.querySelector(".hareke-katman").offsetHeight] };
  });
  ok(h.n[1] >= h.n[0] && h.n[0] > 100, "her harekeli kelimenin üstü var " + h.n);
  ok(Math.max(...h.sapma) <= 1.5, "üst kelimeler yerinde (en çok " + h.sapma + " px)");
  ok(h.alan[1] <= h.alan[0] && Math.abs(h.alan[0] - h.alan[2]) <= 1, "alan katmanla aynı boyda, içinde kaydırma yok " + h.alan);
  await alan.fill(metin);
  await p.locator("[data-dd-gonder]").first().click();
  await p.waitForTimeout(400);
  const kayit = await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem("trt-planlama-v25")).paketler));
  ok(kayit.includes(metin), "kayıttaki metin harekeleriyle düz metin");
  ok(hata === 0, "sayfa hatası yok");
  console.log(`${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
