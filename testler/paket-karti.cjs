// Pakete her yerden aynı giriş (kullanıcı: Special Coverage'daki kart her yerde; düzenleme yayınla ilgili,
// paketin sayfasına kartın "Paket sayfası" kutusundan; muhabir doğrudan sayfaya). Kural
// belgeler/kurallar/uretim-paket-sayfasi.md, ekran src/ekranlar/PaketKartiPenceresi.tsx.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(e.message));
  const gir = async (kim, yol, dil = "tr") => {
    await p.goto(B + "surum.json");
    await p.evaluate(([k, d]) => { localStorage.setItem("trt-planlama-oturum", k); localStorage.setItem("trt-planlama-dil", d); }, [kim, dil]);
    await p.goto("about:blank"); await p.goto(B + yol); await p.waitForTimeout(1200);
  };
  const hash = () => p.evaluate(() => location.hash);
  await p.goto(B + "surum.json"); await p.evaluate(() => localStorage.clear());

  // 1. Planlamacı: üretim panosundan pakete tıklayınca sayfa değil kart.
  await gir("pl1", "#/uretim");
  // Süren paket: bitenin bağlantısı artık doğrudan sayfaya (kapanis-tek-dil.cjs).
  const SUREN = await p.evaluate(() => { const d = JSON.parse(localStorage.getItem("trt-planlama-v25")); return [...document.querySelectorAll("a[href^='#/paketler/']")].filter((a) => a.offsetParent && !a.closest("[data-dogrudan]")).map((a) => a.getAttribute("href").split("/")[2]).find((id) => d.paketler.some((x) => x.id === id && x.durum === "uretimde" && !x.ozelId)); });
  const bag = p.locator(`a[href='#/paketler/${SUREN}']:visible`).first();
  ok((await bag.count()) === 1, "panoda paket bağlantısı");
  await bag.click(); await p.waitForTimeout(500);
  const kart = p.locator(`[data-paket-karti-pencere="${SUREN}"]`);
  ok((await kart.count()) === 1 && (await hash()) === "#/uretim", "kart açıldı, sayfa değişmedi");
  ok((await kart.locator(`a[href='#/paketler/${SUREN}']`).count()) === 1, "kartta pakete tek bağlantı (kutu), başlık bağlantı değil");
  ok((await kart.locator("[data-ozel-metni]").count()) <= 1, "kalem en çok bir");
  await kart.locator("[data-paket-sayfasi]").click(); await p.waitForTimeout(800);
  ok((await hash()) === "#/paketler/" + SUREN && (await p.locator("[data-paket-karti-pencere]").count()) === 0, "kutu paketin sayfasına götürdü, kart kapandı");
  ok((await p.locator("[data-kunye] [data-pk-yapim-ozet]").count()) === 1 && (await p.locator("[data-kunye] [data-gorevlendirme-ac]").count()) === 1, "sayfada Yapım dosyası ve Görev künyede");
  // Paketin sayfasındayken kendi bağlantısı kart açmaz.

  // 2. Paket listesinin sekme adresi yakalanmaz.
  await gir("pl1", "#/paketler");
  const sekme = p.locator("a[href^='#/paketler/']:visible").filter({ hasNot: p.locator("[data-dogrudan]") });
  const sekmeHref = await p.$$eval("a[href^='#/paketler/']", (x) => x.filter((a) => a.offsetParent && !a.closest("[data-dogrudan]")).map((a) => a.getAttribute("href")).find((h) => /^#\/paketler\/[a-z]+$/.test(h) && !h.startsWith("#/paketler/p-")));
  if (sekmeHref) {
    await p.locator(`a[href='${sekmeHref}']:visible`).first().click(); await p.waitForTimeout(500);
    ok((await hash()) === sekmeHref && (await p.locator("[data-paket-karti-pencere]").count()) === 0, "sekme bağlantısı karta çevrilmedi: " + sekmeHref);
  } else ok(true, "sekme bağlantısı yok (atlandı)");

  // 3. Özel yayın içeriği: kartta yayın günü ve altında Paket sayfası kutusu.
  await gir("pl1", "#/ozel/oz-abd/icerik");
  const ic = p.locator("[data-ozel-icerik]").first();
  ok((await ic.locator("[data-paket-sayfasi]").count()) === 1, "özel yayın içerik kartında Paket sayfası kutusu");

  // 4. Muhabir: aynı bağlantı doğrudan sayfaya.
  const d = await p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  const mp = d.paketler.find((x) => x.muhabirId === "mu1");
  await gir("mu1", "#/");
  await p.evaluate((id) => { const a = document.createElement("a"); a.href = "#/paketler/" + id; a.id = "deneme-bag"; a.textContent = "x"; document.body.append(a); }, mp.id);
  await p.click("#deneme-bag"); await p.waitForTimeout(700);
  ok((await hash()) === "#/paketler/" + mp.id && (await p.locator("[data-paket-karti-pencere]").count()) === 0, "muhabir doğrudan paketin sayfasına");

  // 5. Telefon, iki dil: kartta taşma yok, kutu 44 px.
  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await gir("pl1", "#/uretim", dil);
    await p.locator(`a[href='#/paketler/${SUREN}']`).first().evaluate((a) => a.click());
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => ({ t: Math.max(document.documentElement.scrollWidth, innerWidth) - 390, h: document.querySelector("[data-paket-karti-pencere] [data-paket-sayfasi]")?.getBoundingClientRect().height ?? 0 }));
    ok(r.t <= 0, `${dil}: 390 px taşma ${r.t}`);
    ok(r.h >= 43.5, `${dil}: Paket sayfası kutusu 44 px (${r.h})`);
  }
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
