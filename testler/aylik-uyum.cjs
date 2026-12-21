// Aylık plan, Weekly ve Next Day uyumu (kullanıcı: aylık plan haftalık ve günlükle tamamen uyuşsun):
// Next Day'e geçmiş, kesinleşmiş haftadaki aylık kalemi aylıktaki değişikliği almıyordu. Weekly'de "Aylık planla
// farklı" şeridi; "Aylıktakini uygula" kalemi ve Next Day'de elle değişmemiş alanı günceller, değişmişe dokunmaz.
// Kurallar src/eylemler.ts → aylikKalemFarki, aylikFarkiniUygula; ekip Teams'e (aylik.ts → olaydanKalem).
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(1300); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/");
  const ids = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.durum === "kesinlesti");
    const plan = d.planlar.find((x) => x.tarih > new Date().toISOString().slice(0, 10) && x.tarih <= h.baslangic.slice(0, 8) + "31") || d.planlar.find((x) => x.durum !== "devralindi");
    const gun = plan.tarih;
    const muh = d.kisiler.find((x) => x.birim === "muhabir" && !x.pasif);
    const olay = { id: "ao-uyum", tur: "olay", yer: "تركيا / أنقرة", baslik: "قمة التجربة", tarih: gun, aciklama: "وصف جديد", etiketler: [], gunler: [{ tarih: gun, satirlar: [{ id: "s1", tur: "pkg", metin: "ستراب جديد" }] }], ekip: [{ gorev: "muhabir", kisiId: muh.id }, { gorev: "kameraman", ad: "مصور حر" }], baglantilar: [] };
    const ay = d.aylik.find((a) => a.ay === gun.slice(0, 7)) || (d.aylik.push({ id: "ay-uyum", ay: gun.slice(0, 7), durum: "hazirlik", kalemler: [], olaylar: [] }), d.aylik.at(-1));
    ay.olaylar = [...(ay.olaylar || []), olay];
    // Aylıkta değişmeden önceki hali: kalem, Next Day gelişmesi ve paketi eski metinle.
    const kalem = { id: "hk-uyum", tarih: gun, yer: "تركيا / أنقرة / قمة التجربة", metin: "وصف قديم", tur: "haber", bicimler: ["pkg"], paketBasligi: "ستراب قديم", muhabirler: [muh.id], aylikOlayId: "ao-uyum", karar: "kabul", aktarim: { planId: plan.id, paketId: "p-uyum" } };
    h.kalemler.push(kalem);
    // Hafta ve günü bu kalemin günüyle tutarlı olsun.
    if (!(gun >= h.baslangic)) h.baslangic = gun;
    d.gelismeler.push({ id: "g-uyum", planId: plan.id, yer: kalem.yer, metin: "وصف قديم", kaynakTuru: "diger", kaynakAdi: "", tarih: new Date().toISOString(), haftalikKalemId: "hk-uyum" });
    const kalip = d.paketler.find((x) => x.planId);
    d.paketler.push({ ...kalip, id: "p-uyum", planId: plan.id, haftalikKalemId: "hk-uyum", baslik: "ستراب قديم", aciklama: "نص معدل يدوياً", muhabirId: muh.id, durum: "onaylandi", notlar: [] });
    localStorage.setItem(k, JSON.stringify(d));
    return { h: h.id, plan: plan.id, bas: h.baslangic, gun };
  }, K);
  await git(`#/haftalik/${ids.h}`);
  const satir = p.locator('[data-hf-aylik-fark-kalem="hk-uyum"]');
  ok((await satir.count()) === 1, "Weekly'de Aylık planla farklı satırı");
  const yazi = await satir.innerText().catch(() => "");
  ok(/Metin/.test(yazi) && /Strap/.test(yazi) && /Ekip/.test(yazi), "farklı alanlar yazıyor: " + yazi.replace(/\n/g, " "));
  await p.locator('[data-hf-aylik-uygula="hk-uyum"]').click();
  await p.waitForTimeout(600);
  const d = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const kalem = d.haftalik.find((x) => x.id === ids.h).kalemler.find((x) => x.id === "hk-uyum");
  const g = d.gelismeler.find((x) => x.id === "g-uyum");
  const pk = d.paketler.find((x) => x.id === "p-uyum");
  ok(kalem.metin === "وصف جديد" && kalem.paketBasligi === "ستراب جديد", "kalem aylıktaki haliyle");
  ok((kalem.teams || []).some((x) => x.ad === "مصور حر"), "kameraman kalemin ekibinde");
  ok(g.metin === "وصف جديد" && (g.teams || []).some((x) => x.ad === "مصور حر"), "Next Day gelişmesi metin ve ekiple güncellendi");
  ok(pk.baslik === "ستراب جديد", "Next Day paketinin Strap'i güncellendi");
  ok(pk.aciklama === "نص معدل يدوياً", "Next Day'de elle değiştirilen açıklama korundu");
  ok((await p.locator('[data-hf-aylik-fark-kalem="hk-uyum"]').count()) === 0, "uygulanınca şerit kalktı");
  ok(d.hareketler.some((x) => x.tip === "aylikFarkUygulandi"), "hareket kaydı");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
