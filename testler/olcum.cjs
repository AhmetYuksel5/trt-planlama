// Kullanım ölçümü ve ısı katmanı (kullanıcı: nereler çok giriliyor, işler hangi yoldan, ısı haritası):
// demo kipinde sayaçlar tarayıcıda (olcum.ts → demoOlcumDeposu). Sayfa ve tık sayılır, metin girmez;
// pano yalnız tam yöneticide; ısı katmanı sayfanın düğmelerinde halka; Ayarlar'dan kapatılınca sayılmaz.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1200); };
  const sayac = () => p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-olcum") ?? "{}"));
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });

  // Planlamacı gezinir ve tıklar; sayfadan çıkınca (pagehide) sayaç yazılır.
  await git("#/nextday/yarin");
  await p.evaluate(() => { location.hash = "#/stok"; }); await p.waitForTimeout(800);
  // Aynı yere hızlı üç tık (sayfanın başlığı: tıklanabilir değil, "düğme sanılan yer" de sayılır) ve bir düğme.
  const baslik = await p.locator("main h1, main h2").first().boundingBox();
  for (let i = 0; i < 3; i++) await p.mouse.click(baslik.x + 10, baslik.y + baslik.height / 2);
  const dugme = await p.locator("main button:visible").first().boundingBox();
  await p.mouse.click(dugme.x + dugme.width / 2, dugme.y + dugme.height / 2);
  await p.keyboard.press("Escape");
  await git("#/ana");
  const s1 = await sayac();
  const belge = Object.values(s1)[0] ?? {};
  ok(Object.keys(s1).length === 1 && /~planlama$/.test(Object.keys(s1)[0]), "günün birim belgesi: " + Object.keys(s1).join());
  ok(Object.keys(belge.s ?? {}).some((k) => k === "d|nextday/yarin") && Object.keys(belge.s ?? {}).includes("d|stok"), "sayfa açılışları: " + Object.keys(belge.s ?? {}).join());
  ok(Object.keys(belge.t ?? {}).some((k) => k.startsWith("d|stok|")), "Stok'ta tıklama sayıldı");
  ok(Object.keys(belge.t ?? {}).some((k) => k.startsWith("d|stok|!")), "arka arkaya basış ayrıca sayıldı");
  ok(Object.keys(belge.t ?? {}).some((k) => k.includes("|?")), "düğme olmayan yere tık sayıldı");
  const metin = JSON.stringify(s1);
  ok(!/[\u0600-\u06FF]/.test(metin), "ölçümde Arapça içerik yok");

  // Planlamacı panoyu göremez.
  await git("#/olcum");
  ok((await p.locator("[data-olcum-sayfasi]").count()) === 0, "planlamacı panoyu açamaz");

  // Tam yönetici: pano ve ısı katmanı.
  await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "yo3"));
  await git("#/olcum");
  ok((await p.locator("[data-olcum-sayfasi]").count()) === 1, "tam yönetici panoyu açar");
  const sayilar = await p.locator("[data-olcum-sayilar]").innerText();
  ok(/\d/.test(sayilar) && !/^0\s/.test(sayilar.trim()), "sayı kartları: " + sayilar.replace(/\s+/g, " "));
  ok((await p.locator('[data-olcum-liste="sayfalar"] li').count()) >= 2, "en çok açılan sayfalar listesi");
  ok((await p.locator('[data-olcum-liste="olu"] li').count()) >= 1 && (await p.locator('[data-olcum-liste="ofke"] li').count()) >= 1, "sorun sinyalleri");
  await p.locator("[data-olcum-isi-sayfa]").selectOption("stok");
  await p.click("[data-olcum-isi-ac]"); await p.waitForTimeout(2000);
  ok((await p.evaluate(() => location.hash)) === "#/stok", "katman Stok sayfasında açıldı");
  ok((await p.locator("[data-isi-katmani]").count()) === 1, "ısı katmanı görünüyor");
  ok((await p.locator("[data-isi-halka]").count()) >= 1, "düğmelerin üstünde halka: " + (await p.locator("[data-isi-halka]").count()));
  ok(/\d/.test(await p.locator("[data-isi-ozet]").innerText()), "şeritte tıklama özeti");
  // Katman açıkken yöneticinin tıkları sayılmaz.
  const once = JSON.stringify(await sayac());
  await p.locator("main button:visible").first().click().catch(() => {});
  await p.evaluate(() => { location.hash = "#/ana"; }); await p.waitForTimeout(600);
  await git("#/ana");
  const sonra = await sayac();
  ok(!Object.keys(sonra).some((k) => k.includes("kHaberMerkezi") && JSON.stringify(sonra[k]).includes("stok")), "katman açıkken yöneticinin stok tıkları sayılmadı");
  ok((await p.locator("[data-isi-katmani]").count()) === 1, "katman sayfa değişince açık kalır");
  await p.click("[data-isi-kapat]"); await p.waitForTimeout(300);
  ok((await p.locator("[data-isi-katmani]").count()) === 0, "katman kapandı");
  void once;

  // Ayarlar'dan kapatılınca sayılmaz.
  const ayarAc = () => p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  await git("#/ayarlar"); await ayarAc();
  await p.locator("[data-olcum-ayari]").uncheck();
  const kapaliOnce = JSON.stringify(await sayac());
  await git("#/haftalik");
  await git("#/ana");
  ok(JSON.stringify(await sayac()) === kapaliOnce, "kapalıyken hiçbir şey yazılmadı");
  await git("#/ayarlar"); await ayarAc();
  await p.locator("[data-olcum-ayari]").check();

  // Telefon, Arapça: pano ve katman taşmaz.
  await p.setViewportSize({ width: 390, height: 844 });
  await p.evaluate(() => localStorage.setItem("trt-planlama-dil", "ar"));
  await git("#/olcum");
  ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "390 px Arapça pano: taşma yok");
  await p.click("[data-olcum-isi-ac]"); await p.waitForTimeout(1500);
  ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "390 px Arapça katman: taşma yok");
  const kapat = await p.locator("[data-isi-kapat]").boundingBox();
  ok(kapat && kapat.height >= 44, "Kapat düğmesi 44 px");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
