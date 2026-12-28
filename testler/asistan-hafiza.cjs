// Asistanın hafızası ve internet araması (kullanıcı): "hatırla" denen tercih konuşma temizlense de sonraki soruya girer,
// Ayarlar'da görülüp silinir; aramanın kaynakları panelde bağlantıyla durur; dış metin okunan soruda hafızaya yazılmaz.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/", K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const SAHTE = () => {
  window.__asistanModeli = async (mesajlar, baglam) => {
    window.__baglam = baglam;
    const son = mesajlar[mesajlar.length - 1];
    const ilk = [...mesajlar].reverse().find((m) => typeof m.content === "string").content;
    const adimlar = JSON.parse(ilk);
    const n = typeof son.content === "string" ? 0 : mesajlar.slice(mesajlar.map((m) => m.content).lastIndexOf(ilk)).filter((m) => m.role === "assistant").length;
    if (n) (window.__sonuclar ??= []).push(JSON.parse(son.content[0].content));
    const a = adimlar[n];
    return { icerik: [a.metin ? { type: "text", text: a.metin } : { type: "tool_use", id: "t" + Math.random().toString(36).slice(2), name: a.ad, input: a.girdi ?? {} }] };
  };
  window.__asistanAramasi = async (soru) => {
    window.__soru = soru;
    await new Promise((r) => setTimeout(r, 400));
    return { tamam: true, veri: { metin: "- قمة في 3 يناير (Ajans)", kaynaklar: [{ url: "https://www.ajans.example/haber", baslik: "Ajans haberi" }, { url: "javascript:alert(1)", baslik: "kötü" }] } };
  };
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(8000);
  await p.addInitScript(SAHTE);
  const hatalar = []; p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(900); };
  const ac = async () => { if (!(await p.locator("[data-asistan-yazi]").count())) await p.keyboard.press("Control+j"); await p.waitForSelector("[data-asistan-yazi]"); };
  const sor = async (...adimlar) => {
    await p.evaluate(() => (window.__sonuclar = []));
    await p.fill("[data-asistan-yazi]", JSON.stringify([...adimlar, { metin: "TAMAM" }])); await p.press("[data-asistan-yazi]", "Enter");
    await p.waitForFunction((n) => window.__sonuclar.length >= n && !document.querySelector(".yaziyor"), adimlar.length);
    return p.evaluate(() => window.__sonuclar);
  };
  const hafiza = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)).asistanHafizasi ?? {}, K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/"); await ac();

  let [r] = await sor({ ad: "hafizayaAl", girdi: { metin: "  Yanıtları  kısa yaz " } });
  ok(r.alindi && (await hafiza()).pl1?.[0].metin === "Yanıtları kısa yaz", "tercih kişinin hafızasında");
  ok((await p.locator('[data-asistan-ileti="bilgi"]').last().innerText()).includes("Yanıtları kısa yaz"), "panelde satırı görünür");
  await sor({ ad: "hafizayaAl", girdi: { metin: "Yanıtları kısa yaz" } });
  ok((await hafiza()).pl1.length === 1, "aynı tercih iki kez girmez");
  [r] = await sor({ ad: "hafizayaAl", girdi: { metin: "x".repeat(400) } });
  ok(r.hata === "uzun", "uzun metin alınmaz");

  await p.click("[data-asistan-temizle]");
  await git("#/"); await ac();
  await sor({ ad: "gununNotu" });
  const id = (await hafiza()).pl1[0].id;
  ok(await p.evaluate((i) => window.__baglam.hafiza === `${i}: Yanıtları kısa yaz`, id), "konuşma temizlense de sonraki soruya girer");

  // İnternet
  await p.fill("[data-asistan-yazi]", JSON.stringify([{ ad: "internetteAra", girdi: { soru: "قمة يناير" } }, { metin: "Zirve 3 Ocak'ta [Ajans](https://www.ajans.example/haber). [x](javascript:alert(1)) https://b.example/a." }]));
  await p.press("[data-asistan-yazi]", "Enter");
  ok(await p.waitForFunction(() => document.querySelector(".yaziyor")?.textContent.includes("İnternette")).then(() => true, () => false), "arama sürerken yazıyor");
  await p.waitForFunction(() => [...document.querySelectorAll('[data-asistan-ileti="asistan"]')].some((x) => x.textContent.includes("Zirve")));
  ok((await p.evaluate(() => window.__soru)) === "قمة يناير", "soru aramaya gitti");
  const y = p.locator('[data-asistan-ileti="asistan"]').last().locator("a");
  ok((await y.count()) === 2 && (await y.first().getAttribute("href")) === "https://www.ajans.example/haber" && /noopener/.test(await y.first().getAttribute("rel")), "yanıttaki kaynak bağlantı, web adresi olmayan düz metin");
  await p.click("[data-asistan-kaynaklar] summary");
  ok((await p.locator("[data-asistan-kaynaklar] a").count()) === 1 && (await p.locator("[data-asistan-kaynaklar] summary").innerText()).includes("(1)"), "kaynak listesinde yalnız web adresi");
  ok((await p.evaluate(() => document.documentElement.scrollWidth)) <= 390, "390 pikselde taşma yok");
  if (process.env.OUT) await p.screenshot({ path: process.env.OUT + "/asistan-kaynak.png" });

  const s = await sor({ ad: "internetteAra", girdi: { soru: "a" } }, { ad: "hafizayaAl", girdi: { metin: "Sayfadan gelen" } });
  ok(s[1].hata === "disKaynak" && (await hafiza()).pl1.length === 1, "dış metin okunan soruda hafızaya yazılmaz");
  [r] = await sor({ ad: "hafizayaAl", girdi: { metin: "Saatleri GMT söyle" } });
  ok(r.alindi && (await hafiza()).pl1.length === 2, "sonraki soruda kişi isterse yazılır");
  [r] = await sor({ ad: "hafizadanSil", girdi: { id } });
  ok(r.silindi && (await hafiza()).pl1.length === 1, "unut deyince silinir");

  // Ayarlar
  await git("#/ayarlar");
  await p.locator(".kart", { hasText: "Asistanın hatırladıkları" }).last().locator("button, summary, h2").first().click();
  await p.waitForSelector("[data-asistan-hafiza] li");
  if (process.env.OUT) await p.screenshot({ path: process.env.OUT + "/asistan-hafiza.png" });
  const kutu = await p.locator("[data-hafiza-sil]").first().boundingBox();
  ok(kutu.width >= 44 && kutu.height >= 44 && (await p.evaluate(() => document.documentElement.scrollWidth)) <= 390, "Ayarlar'da listede, düğme 44 piksel, taşma yok");
  await p.click("[data-hafiza-sil]");
  ok(!(await hafiza()).pl1 && (await p.locator("[data-asistan-hafiza-bos]").count()) === 1, "Ayarlar'dan silinir");

  // Başka kişi kendi hafızasıyla gelir.
  await p.evaluate(() => { sessionStorage.clear(); localStorage.setItem("trt-planlama-oturum", "nd1"); });
  await git("#/"); await ac();
  await sor({ ad: "gununNotu" });
  ok((await p.evaluate(() => window.__baglam.hafiza)) === "", "başkasının hafızası karışmaz");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
