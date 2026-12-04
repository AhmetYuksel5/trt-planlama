// Özel yayını askıya alma (kullanıcı: askıya alınınca bütün planlardan kalksın, yeniden etkinleşince
// kendiliğinden gelsin): Next Day içerik ve nafize, Weekly bölümü; künyede "Askıda"; hareket kaydı.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1100); };
  const durum = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const yaz = (f, arg) => p.evaluate(([k, fs, a]) => { const d = JSON.parse(localStorage.getItem(k)); new Function("d", "a", fs)(d, a); localStorage.setItem(k, JSON.stringify(d)); }, [K, f, arg]);
  const yerel = (n) => { const t = new Date(); t.setDate(t.getDate() + n); return t.toLocaleDateString("sv"); };
  const YARIN = yerel(1), SONRA = yerel(2);

  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/ozel");

  // Yeni yayın (plana eklenmemiş): eski talep madde olur; nafize ve içerik hiçbir planda değil.
  await yaz(`const iso = new Date().toISOString();
    d.ozel.push({ id: "oz-a", ad: "تغطية الخطة", tarih: a[0], bitis: a[1], aciklama: "خطة عامة", hazirlik: [], iz: [], planaBekliyor: true,
      talepler: [{ id: "ot-1", metin: "طلب غرافيك", birim: "grafik", sonTarih: a[1], durum: "suruyor", iz: [] }, { id: "ot-2", metin: "طلب ملغى", durum: "iptal", iz: [] }] });
    d.canliYayinlar.push({ id: "cy-a", ozelId: "oz-a", planId: "", tarih: a[0], saatGmt: "10:00", bitisGmt: "10:20", yer: "الدوحة", konu: "نافذة الخطة", notlar: "", aciklama: "",
      sunucular: [{ ad: "مذيع أول" }], konuklar: [{ id: "k1", ad: "ضيف أول", unvan: "محلل سياسي", durum: "teyitli" }, { id: "k2", ad: "ضيف ملغى", durum: "iptal" }] });
    for (const [id, gun, baslik] of [["p-oz-a", a[0], "تقرير اليوم الأول"], ["p-oz-b", a[1], "تقرير اليوم الثاني"]])
      d.paketler.push({ id, kod: id, baslik, sehir: "istanbul", tur: "ozel", bicim: "pkg", durum: "onaylandi", sahaGerekli: false, ozelId: "oz-a",
        gorev: { kisiId: "pl1", zaman: iso }, yayinGunu: gun, sonTarih: gun, notlar: [], olusturma: iso, guncelleme: iso });`, [YARIN, SONRA]);
  await git("#/ozel/oz-a");
  let d = await durum();
  const plan = d.planlar.find((x) => x.tarih === YARIN);
  await p.click('[data-ozel-plana-ekle="ust"]'); await p.waitForTimeout(400);
  d = await durum();
  ok(d.paketler.find((x) => x.id === "p-oz-a").planId === plan.id && d.canliYayinlar.find((x) => x.id === "cy-a").planId === plan.id, "plana eklendi: içerik ve nafize yarının planında");
  const menu = async () => { await p.locator('button[aria-label="Diğer işlemler"]').first().click().catch(() => {}); await p.waitForTimeout(200); };

  // Askıya al
  await menu();
  ok((await p.locator('[data-ozel-aski="al"]').count()) === 1, "⋯ menüsünde 'Askıya al'");
  await p.click('[data-ozel-aski="al"]'); await p.waitForTimeout(400);
  d = await durum();
  const oa = d.ozel.find((x) => x.id === "oz-a");
  ok(!!oa.askida && oa.askida.kisiId === "pl1", "yayın askıda");
  ok(!d.paketler.find((x) => x.id === "p-oz-a").planId && d.canliYayinlar.find((x) => x.id === "cy-a").planId === "", "içerik ve nafize plandan kalktı");
  ok(!d.planlar.find((x) => x.id === plan.id).basliklar.some((b) => b.id === `${plan.id}-oz-oz-a`), "yayının Next Day başlığı kalktı");
  ok(d.paketler.some((x) => x.id === "p-oz-a" && x.durum === "onaylandi"), "içerik silinmedi");
  ok(d.hareketler.some((h) => h.tip === "ozelAskiyaAlindi" && h.ozelId === "oz-a"), "hareket: askıya alındı");
  ok((await p.locator('[data-ozel-plan-durumu="askida"]').count()) === 1, "künyede 'Askıda'");
  const hf = d.haftalik.find((h) => h.baslangic <= YARIN && YARIN <= new Date(new Date(h.baslangic + "T12:00:00Z").getTime() + 6 * 864e5).toISOString().slice(0, 10));
  if (hf) { await git(`#/haftalik/${hf.id}/belge`); ok((await p.locator('[data-hafta-ozel-yayin="oz-a"]').count()) === 0, "Weekly'de yok"); }

  // Askıdan çıkar: kendiliğinden geri gelir
  await git("#/ozel/oz-a");
  await menu();
  await p.click('[data-ozel-aski="cikar"]'); await p.waitForTimeout(400);
  d = await durum();
  ok(!d.ozel.find((x) => x.id === "oz-a").askida, "askı kalktı");
  const pa = d.paketler.find((x) => x.id === "p-oz-a");
  ok(pa.planId === plan.id && pa.planBaslikId === `${plan.id}-oz-oz-a` && d.canliYayinlar.find((x) => x.id === "cy-a").planId === plan.id, "içerik ve nafize yeniden yarının planında, yayının başlığı altında");
  ok(d.hareketler.some((h) => h.tip === "ozelAskidanCikti"), "hareket: yeniden etkin");
  if (hf) { await git(`#/haftalik/${hf.id}/belge`); ok((await p.locator('[data-hafta-ozel-yayin="oz-a"]').count()) >= 1, "Weekly'de yeniden"); }
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
