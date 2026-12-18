// Weekly kesinleşmesinin tutarlılığı (tutarlılık raporu, madde 8 ve 9). Next Day'e gitmeyen kalemin (ekonomi)
// paket kimliği kalemden türetiliyor: iki tarayıcı aynı anda kesinleştirince aynı belge yazılsın. O günün planı
// Newsdesk'e devredilmişse kalem yine plana geçiyor, paketi devir kuralıyla üretime giriyor (önce ne plana
// geçiyor ne paket açıyordu). Adlar ve metinler kurgusal.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1200 } });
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
    const bugun = new Date().toISOString().slice(0, 10);
    const plan = [...d.planlar].filter((x) => x.tarih >= bugun).sort((a, c) => a.tarih.localeCompare(c.tarih))[0];
    plan.durum = "devralindi";
    const gun = (s, n) => new Date(Date.parse(s) + n * 864e5).toISOString().slice(0, 10);
    const h = d.haftalik.find((x) => x.baslangic <= plan.tarih && gun(x.baslangic, 6) >= plan.tarih) || d.haftalik[0];
    h.durum = "toplantida";
    const baslikId = (d.basliklar.find((x) => x.aktif !== false) || d.basliklar[0]).id;
    const ortak = { karar: "kabul", tarih: plan.tarih, yer: "بيروت", muhabirler: ["mu1"], baslikId, bicimler: ["pkg"] };
    h.kalemler = [
      { ...ortak, id: "kt-haber", tur: "haber", metin: "تطور ميداني جديد", paketBasligi: "تقرير ميداني" },
      { ...ortak, id: "kt-eko", tur: "ekonomi", metin: "أسعار الصرف", paketBasligi: "تقرير اقتصادي" },
    ];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    localStorage.setItem("trt-planlama-oturum", "yo3");
    return { hid: h.id, plan: plan.id };
  }, K);

  await git("#/haftalik/" + ids.hid);
  await p.locator("[data-gozden-ac]").click(); await p.waitForTimeout(400);
  await p.locator("[data-gozden-kesinlestir]").click(); await p.waitForTimeout(800);
  const d = await oku();
  const h = d.haftalik.find((x) => x.id === ids.hid);
  ok(h.durum === "kesinlesti", "hafta kesinleşti: " + h.durum);

  // Madde 9: devredilmiş güne giden haber.
  const kh = h.kalemler.find((x) => x.id === "kt-haber");
  const ph = d.paketler.find((x) => x.haftalikKalemId === "kt-haber");
  ok(kh.aktarim?.planId === ids.plan, "devredilmiş günün planına aktarıldı");
  ok(ph?.planId === ids.plan && ph.durum === "uretimde" && !!ph.adim, "paketi devir kuralıyla üretimde: " + ph?.durum + " " + ph?.adim);
  ok(ph?.muhabirId === "mu1" && d.hareketler.some((x) => x.tip === "paketOnaylandi" && x.paketId === ph.id && x.veri?.kime === "mu1"), "muhabire görev bildirimi");
  ok(d.hareketler.some((x) => x.tip === "planDevralindi" && x.paketId === ph?.id), "Newsdesk'e devir hareketi");

  // Madde 8: Next Day'e gitmeyen kalemin paketi kalemden türetilmiş kimlikle.
  const pe = d.paketler.filter((x) => x.haftalikKalemId === "kt-eko");
  ok(pe.length === 1 && pe[0].id.startsWith("ph-") && !pe[0].planId, "ekonomi kaleminin paketi tek, kimliği kalemden: " + pe.map((x) => x.id).join(","));
  ok(h.kalemler.find((x) => x.id === "kt-eko").aktarim?.paketId === pe[0]?.id, "kalemin aktarımı pakete bağlı");

  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
