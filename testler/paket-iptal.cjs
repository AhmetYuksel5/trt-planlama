// Paket sayfası işlemleri ve iptal (kullanıcı: Arapça başlık sağa yaslı, paket kodu başlıkta yok, muhabirin
// adı kesilmesin; Görevlendirme "Görev", postası "Bildir", dört düğme tek menüde; paket her aşamada iptal
// edilebilsin, sebep isteğe bağlı, genel işleyişe uysun, iptal edilen arşive kalksın).
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(900); };
  const kim = (id) => p.evaluate((x) => localStorage.setItem("trt-planlama-oturum", x), id);
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const menu = () => p.click("[data-paket-islemler] .acilir-kap > button");
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/ana");

  // Üretimdeki, öneriye bağlı, muhabiri belli paket.
  const pk = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const x = d.paketler.find((y) => y.durum === "uretimde" && y.muhabirId && y.oneriId && !y.ozelId) || d.paketler.find((y) => y.durum === "uretimde" && y.muhabirId && !y.ozelId);
    return { id: x.id, kod: x.kod, muhabirId: x.muhabirId, oneriId: x.oneriId, baslik: x.baslik };
  }, K);

  // 1. Başlık: Arapça sağa yaslı, kod yok; muhabirin adı kesilmeden.
  await git("#/paketler/" + pk.id + "/yapim");
  const bas = await p.locator(".paket-basi").evaluate((h) => {
    const t = h.querySelector("h1 .icerik");
    const r = document.createRange(); r.selectNodeContents(t);
    const yazi = r.getBoundingClientRect(), kutu = t.getBoundingClientRect();
    const ad = h.querySelector(".paket-muhabir .kisi-cipi bdi");
    return { yon: getComputedStyle(t).direction, sag: Math.abs(kutu.right - yazi.right) < 3, metin: h.innerText, adKesik: ad ? ad.scrollWidth > ad.clientWidth + 1 : false };
  });
  ok(bas.yon === "rtl" && bas.sag, "Arapça başlık sağdan sola, sağa yaslı");
  ok(!pk.kod || !bas.metin.includes(pk.kod), "paket kodu başlıkta yok");
  ok(!bas.adKesik, "muhabirin adı kesilmiyor");

  // 2. Tek "İşlemler" menüsü: Muhabiri değiştir, Bildir, iptal; Görev künyenin altında (kullanıcı: iki yerde olmasın).
  ok((await p.locator(".paket-basi [data-gorev-postasi], .paket-basi [data-gorevlendirme-ac]").count()) === 0, "menü kapalıyken düğmeler başlıkta değil");
  await menu();
  const m = p.locator(".paket-islem-menusu");
  ok((await m.locator("[data-paket-muhabir-ata]").count()) === 1, "menüde muhabir değiştirme");
  ok((await m.locator("[data-gorevlendirme-ac]").count()) === 0, "menüde Görev yok");
  ok((await m.locator("[data-gorev-postasi]").innerText()).includes("Bildir"), "menüde Bildir");
  ok((await m.locator("[data-paket-iptal-ac]").count()) === 1, "menüde paketi iptal et");
  await p.keyboard.press("Escape"); await p.waitForTimeout(200);
  await git("#/paketler/" + pk.id);
  ok((await p.locator("[data-kunye] [data-gorevlendirme-ac]").innerText()).length > 0, "Görev paketin künyesinde");
  await p.locator("[data-kunye] [data-gorevlendirme-ac]").click(); await p.waitForTimeout(400);
  ok(await p.locator("dialog[open] [data-gorevlendirme]").isVisible(), "Görev penceresi açıldı");
  await p.keyboard.press("Escape"); await p.waitForTimeout(300);
  await git("#/paketler/" + pk.id + "/yapim");

  // 3. Üretimdeki paketi sebeple iptal et.
  await menu();
  await p.click("[data-paket-iptal-ac]"); await p.waitForTimeout(300);
  await p.fill("[data-paket-iptal-sebep]", "الزيارة أُلغيت");
  await p.click("[data-paket-iptal-et]"); await p.waitForTimeout(600);
  let d = await veri();
  const x = d.paketler.find((y) => y.id === pk.id);
  ok(x.durum === "iptal" && x.iptal?.sebep === "الزيارة أُلغيت" && x.iptal.kisiId === "pl1", "paket iptal, sebep ve kim izde");
  const h = [...d.hareketler].reverse().find((y) => y.tip === "paketIptal" && y.paketId === pk.id);
  ok(h && h.veri.kime === pk.muhabirId && h.veri.not === "الزيارة أُلغيت", "muhabire bildirim, sebep notta");
  ok(!d.planlar.some((pl) => pl.hazirPaketler.includes(pk.id)), "hazır paketlerde değil");
  if (pk.oneriId) {
    const o = d.oneriler.find((y) => y.id === pk.oneriId);
    ok(o.durum === "planaEklendi" || !!o.arsiv, "öneri karar listesine dönmedi (planda başka izi yoksa arşivde)");
  }
  ok((await p.locator("[data-paket-iptal-satiri]").innerText()).includes("الزيارة أُلغيت"), "paket sayfasında iptal satırı ve sebep");
  if (await p.locator("[data-paket-islemler]").count()) await menu();
  ok((await p.locator("[data-paket-iptal-ac]").count()) === 0, "iptal edilen paket yeniden iptal edilmez");

  // 4. Arşivde: Paketler › Arşiv, iptal sonucu.
  await git("#/paketler/arsiv");
  ok((await p.locator("main").innerText()).includes(pk.baslik), "iptal edilen paket arşivde");

  // 5. Taslak (kararsız) paket de iptal edilir, sebepsiz; muhabirsizde bildirim yok.
  const tid = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const x = d.paketler.find((y) => (y.durum === "taslak" || y.durum === "degerlendiriliyor") && !y.ozelId);
    x.muhabirId = undefined;
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return x.id;
  }, K);
  await git("#/paketler/" + tid + "/yapim");
  // Değerlendirmede tek seçenek: Reddet görünür, iptal menüde yok (kullanıcı: iki "reddet" kafa karıştırıyordu).
  ok((await p.locator("[data-paket-reddet]").count()) === 1, "değerlendirmedeki pakette Reddet var");
  if (await p.locator("[data-paket-islemler] .acilir-kap > button").count()) { await menu(); await p.waitForTimeout(200); }
  ok((await p.locator("[data-paket-iptal-ac]").count()) === 0, "değerlendirmedeki pakette iptal yok");
  await p.keyboard.press("Escape"); await p.waitForTimeout(200);
  // Kabulden sonra iptal yine menüde.
  await p.evaluate(([k, id]) => { const d = JSON.parse(localStorage.getItem(k)); d.paketler.find((y) => y.id === id).durum = "onaylandi"; localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now())); }, [K, tid]);
  await git("#/paketler/" + tid + "/yapim");
  await menu();
  await p.click("[data-paket-iptal-ac]"); await p.waitForTimeout(300);
  await p.click("[data-paket-iptal-et]"); await p.waitForTimeout(500);
  d = await veri();
  const t2 = d.paketler.find((y) => y.id === tid);
  const h2 = [...d.hareketler].reverse().find((y) => y.tip === "paketIptal" && y.paketId === tid);
  ok(t2.durum === "iptal" && !t2.iptal.sebep && h2 && !h2.veri?.kime, "kabul edilmiş paket sebepsiz iptal, bildirimsiz");

  // 6. Muhabir iptal göremez.
  const sid = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    return d.paketler.find((y) => (y.durum === "onaylandi" || y.durum === "uretimde") && y.muhabirId && !y.ozelId);
  }, K);
  if (sid) {
    await kim(sid.muhabirId);
    await git("#/paketler/" + sid.id + "/yapim");
    if (await p.locator("[data-paket-islemler]").count()) await menu();
    ok((await p.locator("[data-paket-iptal-ac]").count()) === 0, "muhabirde iptal yok");
  }

  // 7. Telefonda, Arapçada da taşma yok; başlık sağa yaslı.
  await kim("pl1");
  await p.setViewportSize({ width: 390, height: 844 });
  for (const dil of ["tr", "ar"]) {
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await git("#/paketler/" + (sid ? sid.id : pk.id));
    const tasma = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(tasma === 0, `390px taşma yok (${dil}): ${tasma}`);
  }

  ok(!hatalar.length, "sayfa hatası yok" + (hatalar.length ? ": " + hatalar[0] : ""));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
