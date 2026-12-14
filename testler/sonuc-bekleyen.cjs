// Sonucu girilmemiş paketler (kullanıcı: Görevli'de birikmiş, kimisi yapılmış ama muhabir girmemiş):
// ana sayfada ayrı kutu, Görevli yalnız süren iş; listede satırdan "Yapıldı" paketi kapatır.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (x) => x.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(900); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-tasarim", "yeni"); });
  await git("#/");
  const sayi = async (id) => Number(await p.locator(`[data-py-akis="${id}"] b`).innerText());
  ok((await p.locator('[data-py-akis="arsivOneri"], [data-py-akis="arsivPaket"]').count()) === 0, "arşiv kutuları yok");
  const n = await sayi("sonuc");
  const gorevli = await sayi("gorevli");
  ok(n > 0, "örnek veride sonucu girilmemiş paket var: " + n);
  ok((await p.locator('[data-py-akis="sonuc"]').getAttribute("class")).includes("ton-kotu"), "sıfır değilken kırmızı");

  await git("#/paketler/gorevli");
  const sekme = Number((await p.locator('[data-paket-sekme="gorevli"] em').innerText()).replace(/\D/g, ""));
  ok(sekme === gorevli, `Görevli sekmesi kutuyla aynı, sonucu girilmemişler hariç (${sekme}/${gorevli})`);
  ok((await p.locator("[data-sonuc-bagi]").count()) === 1, "Görevli sekmesinde sonucu girilmemiş bağlantısı");

  await git("#/paketler/sonuc");
  const satirlar = p.locator("[data-sonuc-satiri]");
  ok((await satirlar.count()) === n, `listede ${n} paket`);
  const gunler = await p.locator("[data-sonuc-bekleyen] [data-paket-grup]").evaluateAll((l) => l.map((e) => e.getAttribute("data-paket-grup")));
  ok(gunler.every((g, i) => i === 0 || g <= gunler[i - 1]), "en yeni gün üstte: " + gunler.join(","));
  const id = await satirlar.first().getAttribute("data-sonuc-satiri");
  const dugme = satirlar.first().locator(`[data-paket-yapildi="${id}"]`);
  const kutu = await dugme.boundingBox();
  ok(kutu && kutu.height >= 44, "düğme 44 piksel: " + kutu?.height);
  await dugme.tap();
  await p.waitForTimeout(500);
  // Paket onayı yetkisi olanın işareti paketi kapatır; olmayanınki yetkilinin onayına gider (stok-paket.md).
  const sonra = await p.evaluate(([k, id]) => { const x = JSON.parse(localStorage.getItem(k)).paketler.find((y) => y.id === id); return x.durum + ":" + (x.isaret?.tur ?? ""); }, [K, id]);
  ok(sonra === "tamamlandi:" || sonra === "onaylandi:yapildi", "Yapıldı işlendi (kapandı ya da onaya gitti): " + sonra);
  ok((await p.locator(`[data-sonuc-satiri="${id}"]`).count()) === 0, "kapanan listeden düştü");
  ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "390 pikselde taşma yok");

  // Planlamacı (tam yönetici değil) kullanım izini görmez; tam yönetici satırda son girişi görür.
  ok((await p.locator("[data-son-giris]").count()) === 0, "planlamacıda son giriş yok (kullanım izi yalnız tam yöneticide)");
  await p.evaluate((k) => { const d = JSON.parse(localStorage.getItem(k)); d.kisiler.find((x) => x.id === "pl1").hesapYoneticisi = true; localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now())); }, K);
  await git("#/paketler/sonuc");
  const sg = await p.locator("[data-son-giris]").first().innerText().catch(() => "");
  ok(/^Son giriş: /.test(sg), "tam yöneticide son giriş: " + sg);
  await p.evaluate((k) => { const d = JSON.parse(localStorage.getItem(k)); delete d.kisiler.find((x) => x.id === "pl1").hesapYoneticisi; localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now())); }, K);

  await git("#/");
  ok((await sayi("sonuc")) === n - 1, "ana sayfada sayı bir azaldı");
  await p.evaluate(() => localStorage.setItem("trt-planlama-dil", "ar"));
  await git("#/paketler/sonuc");
  ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "Arapçada taşma yok");

  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
