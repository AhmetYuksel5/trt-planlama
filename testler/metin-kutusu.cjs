// Metin kutusu (kullanıcı: muhabirden Newsdesk'e gelen metne erişilebilirlik ayarı ulaşmıyordu, seçilip
// kopyalanamıyordu; köşede tümünü kopyala, altında iNews'teki gibi okuma süresi).
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 1000 }, permissions: ["clipboard-read", "clipboard-write"] });
  const p = await ctx.newPage();
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1300); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "nd1"); localStorage.setItem("trt-planlama-dil", "tr"); });
  await git("#/paketler/p-kudus");
  // Harekeli metin: 8 sözcük ve bir talimat (sayılmaz)
  const METIN = "قُيُودٌ جَدِيدَةٌ فِي مُحِيطِ المَسْجِدِ الأَقْصَى [SOT] اليوم صباحاً";
  await p.evaluate(([k, m]) => { const d = JSON.parse(localStorage.getItem(k)); d.paketler.find((x) => x.id === "p-kudus").parcalar[0].metin = m; localStorage.setItem(k, JSON.stringify(d)); }, [K, METIN]);
  await git("#/paketler/p-kudus");
  await p.addStyleTag({ content: ".asistan-ac{display:none!important}" });

  // 1. Okuma süresi: 8 sözcük, 125 sözcük/dk (kurumun iNews hızı) → 4 sn
  const sure = p.locator(".asama-icerik [data-okuma-suresi]").first();
  ok((await sure.getAttribute("data-okuma-suresi")) === "4" && (await sure.innerText()).includes("0:04") && (await sure.innerText()).includes("8"), "okuma süresi ve sözcük sayısı: " + (await sure.innerText()));

  // 2. Kopyala: metnin tamamı panoda
  await p.locator(".asama-icerik [data-metin-kopyala]").first().click(); await p.waitForTimeout(300);
  ok((await p.evaluate(() => navigator.clipboard.readText())) === METIN, "tümünü kopyala metnin tamamını alır");

  // 3. Seçim: harekeli metin fareyle seçilir
  const kutu = p.locator(".asama-icerik .metin-kutu").first();
  const bx = await kutu.boundingBox();
  await p.mouse.move(bx.x + bx.width - 50, bx.y + bx.height / 2); await p.mouse.down();
  await p.mouse.move(bx.x + 90, bx.y + bx.height / 2, { steps: 12 }); await p.mouse.up();
  const secim = await p.evaluate(() => String(getSelection()));
  ok(secim.includes("مُحِيطِ"), "harekeli metin seçiliyor: " + JSON.stringify(secim.slice(0, 40)));
  ok((await p.locator(".hareke-kat .hareke-ust").first().evaluate((e) => getComputedStyle(e).pointerEvents)) === "none", "üst hareke katmanı dokunuşu almıyor");

  // 4. Metin boyu: aşağıdaki Paket metni kartı da büyür
  const pm = p.locator("[data-paket-metni] .metin-kutu").first();
  const once = parseFloat(await pm.evaluate((e) => getComputedStyle(e).fontSize));
  await p.click("[data-ak-gorunum]"); await p.click('[data-ak-ayar="metin-buyut"]'); await p.click('[data-ak-ayar="metin-buyut"]'); await p.waitForTimeout(200);
  const sonra = parseFloat(await pm.evaluate((e) => getComputedStyle(e).fontSize));
  ok(sonra > once * 1.2, `Paket metni Metin boyu ile büyüdü: ${once} → ${sonra}`);
  await git("#/");
  ok(!(await p.evaluate(() => document.documentElement.style.getPropertyValue("--ak-metin"))), "paket sayfasından çıkınca ölçek kalkar");

  // 5. Newsdesk'in düzenlediği yazı alanı: arkadaki hareke katmanı yazı boyunu izler; seçim görünür
  await p.evaluate((k) => { const d = JSON.parse(localStorage.getItem(k)); const x = d.paketler.find((y) => y.id === "p-kudus").parcalar[0]; x.asama = "newsdesk"; delete x.ustlenen; localStorage.setItem(k, JSON.stringify(d)); }, K);
  await git("#/paketler/p-kudus");
  const alan = p.locator("[data-parca-alan]").first();
  ok((await alan.count()) === 1, "Newsdesk'te yazı alanı açık");
  const boylar = () => alan.evaluate((e) => [getComputedStyle(e).fontSize, getComputedStyle(e.parentElement.querySelector(".hareke-alt")).fontSize]);
  const [a1, k1] = await boylar();
  await p.click("[data-ak-gorunum]"); await p.click('[data-ak-ayar="metin-buyut"]'); await p.waitForTimeout(300);
  const [a2, k2] = await boylar();
  ok(parseFloat(a2) > parseFloat(a1) && a2 === k2, `yazı alanı ve görünen katman birlikte büyüdü: ${a1}/${k1} → ${a2}/${k2}`);
  await p.click('[data-ak-ayar="metin-kucult"]'); await p.click('[data-ak-ayar="metin-kucult"]'); await p.click('[data-ak-ayar="metin-kucult"]'); await p.waitForTimeout(300);
  const [a3, k3] = await boylar();
  ok(parseFloat(a3) < parseFloat(a1) && a3 === k3, `küçültünce de birlikte: ${a3}/${k3}`);
  const zemin = await alan.evaluate((e) => getComputedStyle(e, "::selection").backgroundColor);
  ok(/color\(srgb|rgba\(/.test(zemin) && zemin !== "rgba(0, 0, 0, 0)", "seçimin zemini görünür ve yarı saydam (yazıyı örtmez): " + zemin);
  await p.click('[data-ak-ayar="metin-buyut"]'); await p.click('[data-ak-ayar="metin-buyut"]');

  // 5. Telefon: taşma yok
  await p.setViewportSize({ width: 390, height: 844 });
  for (const dil of ["tr", "ar"]) {
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await git("#/paketler/p-kudus");
    const t = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(t <= 0, `390px ${dil} taşma ${t}`);
  }
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
