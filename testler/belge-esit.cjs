// Belgede düzenleme ile plan ekranının işlemleri aynı (kullanıcı: özellikler eşitlensin).
// Next Day belgesi: PKG kabul/ret, onaylı paketin metni, başlığa katma, başlığa canlı ekleme, hızlı ekleme.
// Klasik: başlığın adını değiştirme. Weekly belgesi: seçili karar kalkar, karar notu, görüşler.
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
  p.on("dialog", (x) => x.accept());
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const git = async (yol) => { await p.goto("about:blank"); await p.goto(B + yol); await p.waitForTimeout(1200); };
  // Şeritteki düğme üzerine gelince görünüyor; doğrudan basılır.
  const bas = (sec, ad) => p.evaluate(([s, a]) => {
    const el = [...document.querySelectorAll(s)].find((x) => !a || x.getAttribute("aria-label") === a || x.getAttribute("title") === a || x.textContent.trim() === a);
    if (!el) return false;
    el.click();
    return true;
  }, [sec, ad]);
  const kim = async (id) => { await p.goto(B); await p.evaluate((i) => { localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", i); localStorage.setItem("trt-planlama-nd-gorunum", "klasik"); }, id); };
  await p.goto(B);
  await p.evaluate(() => localStorage.clear());
  await kim("pl2");
  await git("#/nextday/nd-yarin");

  const kur = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const plan = d.planlar.find((x) => x.id === "nd-yarin");
    plan.durum = "toplantida";
    const [b1, b2] = plan.basliklar;
    const ornek = d.paketler.find((x) => x.planId === plan.id && x.durum !== "iptal");
    d.paketler.unshift({ ...ornek, id: "p-be1", kod: "BE-1", baslik: "تقرير للقبول", planBaslikId: b1.id, gelismeId: undefined, durum: "degerlendiriliyor", oneriId: undefined, haftalikKalemId: undefined });
    d.paketler.unshift({ ...ornek, id: "p-be2", kod: "BE-2", baslik: "تقرير مقبول", planBaslikId: b2.id, gelismeId: undefined, durum: "onaylandi", oneriId: undefined, haftalikKalemId: undefined, uretim: undefined, adim: undefined, ozelId: undefined });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { b1: b1.id, b2: b2.id, n: plan.basliklar.length };
  }, K);

  // 1. Next Day belgesi
  await git("#/nextday/nd-yarin/belge");
  ok((await p.locator("[data-hizli-ekle]").count()) > 0, "belge sayfasında hızlı ekleme satırı");
  ok(await bas('[data-pkg-surukle="p-be1"] button', "Kabul et"), "belgede PKG'de Kabul et var");
  await p.waitForTimeout(400);
  let d = await veri();
  ok(d.paketler.find((x) => x.id === "p-be1").durum === "onaylandi", "belgede PKG kabul edildi");
  ok(await bas('[data-pkg-surukle="p-be2"] button', "Düzenle"), "belgede onaylı PKG'de Düzenle var");
  await p.waitForTimeout(300);
  ok((await p.locator("dialog [data-paket-metni]").count()) === 1, "onaylı paketin metin formu açıldı");
  await p.locator("dialog [data-paket-metni-strap]").fill("تقرير مقبول معدل");
  await p.locator("dialog [data-paket-metni-kaydet]").click();
  await p.waitForTimeout(300);
  d = await veri();
  ok(d.paketler.find((x) => x.id === "p-be2").baslik === "تقرير مقبول معدل", "onaylı paketin Strap'i belgeden düzeldi");
  ok(await bas(`[data-nd-baslik="${kur.b1}"] [data-baslika-kat] button`), "belgede başlık şeridinde Başka başlığa kat");
  await p.waitForTimeout(300);
  ok((await p.locator("dialog [data-kat-hedefleri] button").count()) === kur.n - 1, "katma penceresinde öbür başlıklar");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  const canliOnce = (await veri()).canliYayinlar.filter((x) => x.planBaslikId === kur.b1).length;
  ok(await bas(`[data-nd-baslik="${kur.b1}"] button`, "Canlı yayın / etkinlik ekle"), "belgede başlığa canlı ekleme");
  await p.waitForTimeout(300);
  const form = p.locator("dialog form, dialog .form").first();
  ok((await form.count()) === 1, "canlı formu açıldı");
  await p.locator("dialog input[lang=ar], dialog input[dir=rtl]").first().fill("بث للاختبار");
  await p.locator("dialog .form-alt button.dugme:not(.dugme-ikincil)").last().click();
  await p.waitForTimeout(400);
  d = await veri();
  ok(d.canliYayinlar.filter((x) => x.planBaslikId === kur.b1).length === canliOnce + 1, "canlı başlığa bağlı eklendi");

  // 2. Klasik: başlığın adı
  await git("#/nextday/nd-yarin");
  await p.evaluate(() => document.querySelectorAll("main details.bolum, main details:not([data-plan-baslik])").forEach((x) => (x.open = true)));
  await p.waitForTimeout(200);
  await bas(`details[data-plan-baslik="${kur.b2}"] .sag-uc button`, "Başlık işlemleri");
  await p.waitForTimeout(300);
  ok(await bas("[data-baslik-adi-ac]"), "klasikte başlığın adı menüde");
  await p.waitForTimeout(300);
  await p.locator("dialog [data-baslik-adi]").fill("عنوان معدل للاختبار");
  await p.locator("dialog .form-alt button.dugme:not(.dugme-ikincil)").last().click();
  await p.waitForTimeout(300);
  d = await veri();
  const pb2 = d.planlar.find((x) => x.id === "nd-yarin").basliklar.find((x) => x.id === kur.b2);
  ok(d.basliklar.find((x) => x.id === pb2.baslikId).ad === "عنوان معدل للاختبار", "klasikte başlığın adı değişti");

  // 3. Weekly belgesi (pl1 karar verir)
  await kim("pl1");
  const hk = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.durum === "hazirlik") ?? d.haftalik[0];
    h.durum = "toplantida";
    // Kabul ve ret yalnız paket önerisinde (haftalik.ts → kararAlir).
    h.kalemler = [{ id: "hk-be", tarih: h.baslangic, metin: "بند للاختبار", yer: "أنقرة", tur: "haber", bicimler: ["pkg"], paketBasligi: "تقرير للاختبار", muhabirler: [], karar: "kabul" }];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return h.id;
  }, K);
  await git(`#/haftalik/${hk}/belge`);
  ok(await bas('[data-hf-sur-id="hk-be"] button', "Kabul"), "belgede seçili karar düğmesi");
  await p.waitForTimeout(300);
  d = await veri();
  ok(d.haftalik.find((x) => x.id === hk).kalemler[0].karar === "bekliyor", "belgede seçili karara basınca karar kalktı");
  ok(await bas('[data-hf-sur-id="hk-be"] button', "Not / ek talep"), "belgede karar notu düğmesi");
  await p.waitForTimeout(300);
  ok((await p.locator("dialog").count()) > 0, "karar notu penceresi açıldı");

  // 4. Kutular belgede de plan ekranındaki gibi: muhabir ata, bağla, çıkar; ekip, Schedule, paylaş (kullanıcı).
  await git("#/nextday/nd-yarin/belge");
  const nd = async () => { const d = await veri(); return { pb: d.planlar.find((x) => x.id === "nd-yarin").basliklar.find((x) => x.id === kur.b1), g: d.gelismeler.filter((x) => x.planBaslikId === kur.b1), d }; };
  const bolum = p.locator(`.belge-duzen [data-nd-baslik="${kur.b1}"]`).first();
  const bekle = () => p.waitForTimeout(300);
  await bolum.locator(".belge-ekle button", { hasText: "Muhabir ata" }).click(); await bekle();
  const once = (await nd()).pb.muhabirler.map((m) => m.kisiId);
  const sec = p.locator("dialog select").first();
  const adaylar = (await sec.locator("option").evaluateAll((l) => l.map((o) => o.value))).filter((x) => /^mu/.test(x) && !once.includes(x));
  await sec.selectOption(adaylar[0]); await bekle();
  await sec.selectOption(adaylar[1]); await bekle();
  let n = await nd();
  ok(n.pb.muhabirler.length === once.length + 2, "belgede iki muhabir pencereyi kapatmadan atandı");
  ok((await p.locator(`dialog [data-bagla="muhabir:${adaylar[0]}"]`).count()) === 1, "atanan muhabir pencerede görünüyor");
  await sec.selectOption(adaylar[0]); await bekle();
  ok((await p.locator("body").innerText()).includes("Bu muhabir zaten başlıkta"), "başlıktaki muhabir yeniden seçilince söyleniyor");
  await p.locator(`dialog [data-bagla="muhabir:${adaylar[0]}"]`).click(); await bekle();
  await p.locator("[data-bagla-gelisme]").first().check();
  await p.locator("[data-bagla-tamam]").click(); await bekle();
  n = await nd();
  ok(n.g.some((x) => (x.muhabirler ?? []).some((m) => (m.kisiId ?? m) === adaylar[0])), "belgede muhabir gelişmeye bağlandı");
  ok((await p.locator(`dialog [data-bag-kutu="muhabir"] [data-bag-etiketi]`).count()) >= 1, "bağlı muhabir pencerede etiketiyle duruyor");
  await p.locator("[data-muhabir-tamam]").click(); await bekle();
  // Satırın kendi şeridinden bağlama.
  ok(await bas(`.belge-duzen .belge-satir[data-sur-id="${adaylar[1]}"] [data-bagla]`), "muhabir satırında Gelişmeye bağla"); await bekle();
  await p.locator("[data-bagla-gelisme]").first().check(); await bekle();
  n = await nd();
  ok(n.g.some((x) => (x.muhabirler ?? []).some((m) => (m.kisiId ?? m) === adaylar[1])), "satırdan bağlandı");
  // Bağlanan satır gelişmenin altına geçer, penceresi oradan açılır ve çıkarılır.
  await git("#/nextday/nd-yarin/belge");
  await p.locator(`.belge-duzen .bag-satiri[data-sur-id="${adaylar[1]}"] .belge-kisi`).first().click(); await bekle();
  ok((await p.locator("dialog [data-muhabir-bagi]").count()) === 1, "bağlı muhabirin penceresinde bağ");
  await p.locator("dialog [data-muhabir-cikar]").click(); await bekle();
  n = await nd();
  ok(!n.pb.muhabirler.some((m) => m.kisiId === adaylar[1]) && !n.g.some((x) => (x.muhabirler ?? []).some((m) => (m.kisiId ?? m) === adaylar[1])), "bağlı muhabir belgeden çıkarıldı");
  await p.evaluate(([k, id]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const pb = d.planlar.find((x) => x.id === "nd-yarin").basliklar.find((x) => x.id === id);
    pb.teams = [{ gorev: "تصوير", ad: "مصور تجريبي" }]; pb.program = [{ saat: "10:00", olay: "حدث" }];
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K, kur.b1]);
  await git("#/nextday/nd-yarin/belge");
  for (const tur of ["team", "program", "canli"]) ok((await bolum.locator(`.belge-satir[data-sur="${tur}"] [data-bagla]`).count()) >= 1, `${tur} satırında Gelişmeye bağla`);
  await bas(`.belge-duzen [data-nd-baslik="${kur.b1}"] .belge-satir[data-sur="team"] button`, "Çıkar"); await bekle();
  ok(!(await nd()).pb.teams?.length, "ekip satırı belgeden çıktı");
  ok((await bolum.locator("[data-paylas]").count()) >= 1, "başlığın şeridinde Paylaş");

  // 5. Weekly belgesi: dosyanın kutuları da düzenlenir.
  const hb = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.durum === "toplantida");
    h.durum = "hazirlik";
    const [X, Y] = d.basliklar.filter((x) => x.aktif).map((x) => x.id);
    const kalem = (id, baslikId) => ({ id, tarih: h.baslangic, baslikId, metin: "تطور " + id, yer: "أنقرة", tur: "haber", bicimler: [], muhabirler: [], karar: "bekliyor" });
    h.kalemler = [kalem("be-1", X), kalem("be-2", Y)];
    h.canlilar = [{ id: "be-c", tarih: h.baslangic, baslikId: X, konu: "بث", yer: "أنقرة" }];
    h.dosyaBilgileri = [{ tarih: h.baslangic, baslikId: X, muhabirler: [{ kisiId: "mu1", yer: "إزمير", not: "ملاحظة" }], teams: [{ gorev: "تصوير", ad: "مصور تجريبي" }], program: [{ saat: "10:00", olay: "حدث" }], live: true }];
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
    return { id: h.id, X, Y };
  }, K);
  await git(`#/haftalik/${hb.id}/belge`);
  const dosya = p.locator(`.belge-duzen .cikti-baslik[data-hf-dosya="${hb.X}"]`).first();
  const hf = async () => { const h = (await veri()).haftalik.find((x) => x.id === hb.id); return { h, x: (h.dosyaBilgileri ?? []).find((y) => y.baslikId === hb.X) ?? { muhabirler: [] } }; };
  ok((await dosya.locator("[data-dosya-cubuk]").count()) === 6, "dosyanın altında ekleme çubuğu");
  for (const tur of ["muhabir", "team", "program"]) ok((await dosya.locator(`.belge-satir[data-hf-sur="${tur}"] [data-bagla]`).count()) === 1, `Weekly belgesinde ${tur} satırında bağla`);
  await dosya.locator('[data-dosya-cubuk="muhabir"] button').click(); await bekle();
  const hsec = p.locator("dialog select").first();
  await hsec.selectOption("mu1"); await bekle();
  let w = await hf();
  ok(w.x.muhabirler[0].yer === "إزمير" && w.x.muhabirler[0].not === "ملاحظة", "var olan muhabiri yeniden seçmek yerini ve notunu silmedi");
  await hsec.selectOption("mu2"); await bekle();
  ok((await hf()).x.muhabirler.length === 2 && (await p.locator('dialog [data-dosya-muhabir="mu2"]').count()) === 1, "Weekly belgesinde muhabir atandı ve görünüyor");
  ok((await p.locator("dialog[open]").first().evaluate((e) => getComputedStyle(e).direction)) === "ltr", "pencere arayüzün yönünde");
  await p.locator("[data-muhabir-tamam]").click(); await bekle();
  await bas(`.belge-duzen .belge-satir[data-hf-sur-id="mu2"] [data-bagla]`); await bekle();
  await p.locator("[data-bagla-gelisme]").first().check(); await bekle();
  ok((await hf()).h.kalemler.find((k) => k.id === "be-1").muhabirler.includes("mu2"), "Weekly belgesinde muhabir gelişmeye bağlandı");
  await p.locator("[data-bagla-tamam]").click(); await bekle();
  await bas(`.belge-duzen [data-hf-dosya="${hb.X}"] .belge-satir[data-hf-sur="team"] button`, "Çıkar"); await bekle();
  ok(!(await hf()).x.teams?.length, "Weekly belgesinde ekip çıktı");
  await bas(`.belge-duzen [data-hf-dosya="${hb.X}"] > .belge-satir button`, "Aşağı taşı"); await bekle();
  ok((await hf()).h.kalemler.map((k) => k.id).join() === "be-2,be-1", "Weekly belgesinde dosya aşağı taşındı");
  await p.setViewportSize({ width: 390, height: 844 });
  for (const y of ["#/nextday/nd-yarin/belge", `#/haftalik/${hb.id}/belge`]) { await git(y); ok((await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) <= 0, "390 px'te taşma yok: " + y); }

  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
