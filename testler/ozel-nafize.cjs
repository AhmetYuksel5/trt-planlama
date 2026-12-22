// Özel yayının nafizesi (kullanıcı: nafize canlı etkinlik biçiminde, saati sistemin öbür unsurlarıyla
// eş zamanlı; günün planına canlı eklemek gibi): nafize CanliYayin kaydı (ozelId), günün Next Day planı
// açıksa ona bağlanır, açılmamışsa bekler, açılınca bağlanır; Next Day'de "مباشر"da aynı kayıt, oradan
// silinmez. Eski düzenin nafizelerini sistemin açılış işi canlıya çevirir.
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
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1200); };
  const durum = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const ac = () => p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  // Nafizeler bölümü günün tablosu: nafizenin ayrıntısı kutuya basınca açılan pencerede.
  const pencere = async (id, gun) => {
    await git("#/ozel/oz-n/nafize");
    await p.click(`[data-ozel-gun="${gun}"]`);
    await p.click(`[data-ozel-nafize-satir="${id}"]`);
    const l = p.locator(`dialog [data-nafize="${id}"]`);
    await l.waitFor();
    return l;
  };
  const tarihYaz = (loc, deger) =>
    loc.evaluate((el, v) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, v);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }, deger);
  const yerel = (n) => { const t = new Date(); t.setDate(t.getDate() + n); return t.toLocaleDateString("sv"); };
  const YARIN = yerel(1), SONRA = yerel(4);

  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-nd-gorunum", "klasik"); });
  await git("#/ozel");

  // Örnek verinin eski nafizeleri açılışta canlıya çevrildi.
  let d = await durum();
  ok(d.ozel.every((o) => !o.nafizeler || !o.nafizeler.length), "eski nafizeler özel yayının içinde kalmadı");
  ok(d.canliYayinlar.some((c) => c.ozelId), "eski nafizeler canlı yayın oldu");

  await p.evaluate(([k, bas, bit]) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.ozel.push({ id: "oz-n", ad: "تغطية النوافذ", tarih: bas, bitis: bit, hazirlik: [], iz: [] });
    localStorage.setItem(k, JSON.stringify(d));
  }, [K, YARIN, yerel(6)]);
  const yarinPlani = d.planlar.find((x) => x.tarih === YARIN);
  ok(!!yarinPlani, "yarının planı açık");

  const nafizeEkle = async (gun, saat, yer, konu, ek) => {
    await git("#/ozel/oz-n");
    await p.click('[data-ozel-sekme="nafize"]');
  await p.waitForTimeout(400);
    await p.click("[data-nafize-ekle]");
    const f = p.locator("[data-nafize-formu]");
    await f.waitFor();
    await tarihYaz(f.locator("input[data-nafize-tarih]"), gun);
    await f.locator("[data-nafize-saat-girdi]").fill(saat);
    await f.locator("[data-nafize-yer]").fill(yer);
    await f.locator("[data-nafize-konu]").fill(konu);
    if (ek) {
      // Next Day nafizesinin alanları: bitiş, birden çok sunucu, konuk ad ve sıfat ayrı.
      await f.locator("[data-nafize-bitis-girdi]").fill("17:00");
      const sa = f.locator('[data-ekip-kisi-alani="sunucu"]');
      await sa.locator("[data-ozel-ekip-kisi-ad]").fill("سامر خليل");
      await sa.locator("[data-ozel-ekip-elle]").click();
      await sa.locator("[data-ozel-ekip-kisi-ad]").fill("نور عباس");
      await f.locator("[data-nafize-konuk-ad]").first().fill("محمد علي");
      await f.locator("[data-nafize-konuk-unvan]").first().fill("محلل سياسي");
    }
    await f.locator(".form-alt button.dugme:not(.dugme-ikincil)").last().click();
    await p.waitForTimeout(400);
  };
  await nafizeEkle(YARIN, "16:00", "الدوحة", "نافذة مع ضيف من الدوحة", true);
  // Konu ve konuk zorunlu değil (kullanıcı): boş konuyla da kaydedilir.
  await nafizeEkle(SONRA, "10:30", "عمّان", "");

  d = await durum();
  const n1 = d.canliYayinlar.find((c) => c.ozelId === "oz-n" && c.tarih === YARIN);
  const n2 = d.canliYayinlar.find((c) => c.ozelId === "oz-n" && c.tarih === SONRA);
  ok(!!n1 && n1.saatGmt === "16:00" && n1.yer === "الدوحة", "nafize canlı kaydı olarak açıldı (GMT saat, yer)");
  ok(n1 && yarinPlani && n1.planId === yarinPlani.id, "günün planı açıkken ona bağlandı");
  ok(n1?.bitisGmt === "17:00" && n1?.sunucular?.length === 2 && n1?.konuklar?.[0]?.ad === "محمد علي" && n1?.konuklar?.[0]?.unvan === "محلل سياسي" && n1?.konuklar?.[0]?.durum === "aday", "bitiş, iki sunucu, konuk ad ve sıfat (" + JSON.stringify(n1 && { b: n1.bitisGmt, s: n1.sunucular, k: n1.konuklar }) + ")");
  ok(!!n2 && n2.planId === "" && !n2.konu && !(n2.konuklar ?? []).length, "konusuz ve konuksuz nafize kaydedildi, planı açılmamış günde bekliyor");

  // Yayının sayfasında: satır, planın bağı ya da "plan bekliyor"; konuk ve rezervasyon işareti.
  const k1 = await pencere(n1.id, YARIN);
  ok((await k1.locator(`[data-nafize-plan="${yarinPlani.id}"]`).count()) === 1, "satırda günün planının bağlantısı");
  await k1.locator("[data-konuk-ad]").fill("ضيف تجريبي");
  await k1.locator("[data-konuk-ekle]").click();
  await k1.locator('[data-nafize-isaret="rezervasyon"] input').check();
  await p.waitForTimeout(300);
  d = await durum();
  const n1b = d.canliYayinlar.find((c) => c.id === n1.id);
  ok(n1b.konuklar?.some((x) => x.ad === "ضيف تجريبي"), "konuk canlının kaydında");
  ok(!!n1b.rezervasyon, "Satdesk rezervasyonu işaretlendi");
  ok((await k1.locator('[data-nafize-durum="rezervasyon"]').count()) >= 1, "durum rozeti rezervasyon");
  const k2 = await pencere(n2.id, SONRA);
  ok((await k2.locator('[data-nafize-plan=""]').count()) === 1, "bekleyen nafizede 'plan açılınca girer'");

  // Muhabirler Ekip'teki seçimle (kullanıcı): kutulardan farklı personel, elle ad; "Elle ekle"ye basılmamış ad da kaydedilir.
  await (await pencere(n1.id, YARIN)).locator("[data-nafize-duzenle]").click();
  const mf = p.locator("[data-nafize-formu]");
  const mh = mf.locator('[data-ekip-kisi-alani=""]');
  const ms = mf.locator('[data-ekip-kisi-alani="sunucu"]');
  await mf.waitFor();
  ok((await mh.locator("[data-ok-kutu]").count()) >= 3 && (await mf.locator("[data-nafize-muhabir-alani], [data-nafize-sunucu-alani]").count()) === 0, "nafizede ekipteki kişi kutuları");
  // Sunucular da aynı düzende; kendi kutusu en başta, seçilen kayıtlı sunucu elle adların yanına eklenir.
  ok((await ms.locator("[data-ozel-ekip-secili]").count()) === 2 && (await ms.locator("[data-ok-kutu]").first().getAttribute("data-ok-kutu")) === "sunucu" && (await mh.locator('[data-ok-kutu="sunucu"]').count()) === 0, "sunucularda kişi kutuları, Sunucular en başta");
  await ms.locator('[data-ok-kutu="sunucu"]').click();
  const sunucuId = await ms.locator("[data-ok-kisi]").first().getAttribute("data-ok-kisi");
  await ms.locator("[data-ok-kisi]").first().click();
  const secilen = [];
  for (const kutu of ["dis", "diger"]) {
    await mh.locator(`[data-ok-kutu="${kutu}"]`).click();
    const x = mh.locator("[data-ok-kisi]").first();
    secilen.push(await x.getAttribute("data-ok-kisi"));
    await x.click();
  }
  await mh.locator("[data-ozel-ekip-kisi-ad]").fill("مراسل متعاون");
  await mh.locator("[data-ozel-ekip-elle]").click();
  await mh.locator("[data-ozel-ekip-kisi-ad]").fill("مراسلة ضيفة");
  await mf.locator(".form-alt button.dugme:not(.dugme-ikincil)").last().click();
  await p.waitForTimeout(400);
  let mk = (await durum()).canliYayinlar.find((c) => c.id === n1.id);
  ok(mk.muhabirId === secilen[0] && JSON.stringify(mk.ekMuhabirler) === JSON.stringify([secilen[1]]) && JSON.stringify(mk.elleMuhabirler) === JSON.stringify(["مراسل متعاون", "مراسلة ضيفة"]), "dış muhabir, başka personel ve iki elle ad kaydedildi: " + JSON.stringify([mk.muhabirId, mk.ekMuhabirler, mk.elleMuhabirler]));
  ok(mk.sunucular.length === 3 && mk.sunucular[2].kisiId === sunucuId, "kutudan seçilen sunucu elle adların ardında kayıtta");
  await git("#/ozel/oz-n/nafize");
  await p.click(`[data-ozel-gun="${YARIN}"]`);
  ok((await p.locator(`[data-ozel-nafize-satir="${n1.id}"]`).innerText()).includes("مراسل متعاون"), "elle ad nafize tablosunda");
  // Düzenlemede dördü de seçili gelir; çıkarılan gider, ötekiler kalır.
  await (await pencere(n1.id, YARIN)).locator("[data-nafize-duzenle]").click();
  ok((await mh.locator("[data-ozel-ekip-secili]").count()) === 4, "düzenlemede seçilenler dolu");
  await mf.locator('[data-ozel-ekip-secili="مراسلة ضيفة"] button').click();
  await p.setViewportSize({ width: 390, height: 844 });
  ok(await mf.evaluate((e) => e.scrollWidth <= e.clientWidth && document.documentElement.scrollWidth <= innerWidth), "390 px'te pencere taşmıyor");
  await p.setViewportSize({ width: 1440, height: 1000 });
  await mf.locator(".form-alt button.dugme:not(.dugme-ikincil)").last().click();
  await p.waitForTimeout(400);
  mk = (await durum()).canliYayinlar.find((c) => c.id === n1.id);
  ok(mk.muhabirId === secilen[0] && mk.elleMuhabirler.length === 1, "çıkarılan elle ad gitti, ötekiler kaldı");

  // Next Day: aynı kayıt yayının başlığında, özel yayın planının biçiminde (kullanıcı); canlı listesinde değil,
  // düzenleme ve silme yayının sayfasında.
  await git("#/nextday/" + yarinPlani.id);
  await ac();
  const satir = p.locator(`[data-nd-ozel-nafize="${n1.id}"]`);
  ok((await satir.count()) >= 1, "Next Day'de nafize yayının başlığında, özel yayının biçiminde");
  ok((await satir.first().innerText()).includes("مراسل متعاون"), "elle ad Next Day'de");
  ok((await satir.first().locator('button[aria-label="Sil"]').count()) === 0 && (await p.locator(`[data-canli-ozel="oz-n"]`).count()) === 0, "Next Day'de nafize canlı listesinde değil, silme düğmesi yok");

  // Planı sonradan açılan gün: açılışta nafize bağlanıyor.
  await p.evaluate(([k, t]) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.planlar.push({ id: "nd-" + t, tarih: t, durum: "taslak", ekip: [], gorevlendirmeler: [], hazirPaketler: [], basliklar: [], olusturan: "pl1", olusturma: new Date().toISOString() });
    localStorage.setItem(k, JSON.stringify(d));
  }, [K, SONRA]);
  await git("#/ozel/oz-n");
  d = await durum();
  ok(d.canliYayinlar.find((c) => c.id === n2.id)?.planId === "nd-" + SONRA, "plan açılınca bekleyen nafize ona bağlandı");

  // Gün değişince yeni günün planına geçer.
  await (await pencere(n2.id, SONRA)).locator("[data-nafize-duzenle]").click();
  await tarihYaz(p.locator("[data-nafize-formu] input[data-nafize-tarih]"), YARIN);
  await p.locator("[data-nafize-formu] .form-alt button.dugme:not(.dugme-ikincil)").last().click();
  await p.waitForTimeout(300);
  d = await durum();
  ok(d.canliYayinlar.find((c) => c.id === n2.id)?.planId === yarinPlani.id, "günü değişen nafize yeni gününün planına geçti");

  // Yarının planını açan sistem nafizeyi önceki günden kopyalamıyor.
  ok(!d.canliYayinlar.some((c) => c.ozelId === "oz-n" && c.devir), "nafize ertesi güne kopyalanmadı");

  // Silme özel yayından: canlı plandan da kalkar.
  await (await pencere(n2.id, YARIN)).locator("[data-nafize-sil]").click();
  await p.waitForTimeout(300);
  d = await durum();
  ok(!d.canliYayinlar.some((c) => c.id === n2.id), "silinen nafize canlı kaydından da gitti");

  // Özel yayının çıktısı Next Day nafizesinin satırlarıyla: etiket kalın, bilgiler alt alta.
  await git("#/ozel/oz-n/cikti");
  const oc = await p.locator("[data-ozel-belge]").innerText();
  // Özel yayının planı kurumun şablonuyla: "1600G / yer", المذيعون, الضيوف, المراسلون, الملاحظة (kullanıcı).
  ok(/1600G/.test(oc) && /المذيعون: سامر خليل، نور عباس/.test(oc) && /الضيوف:/.test(oc) && /محمد علي - محلل سياسي/.test(oc) && /الملاحظة:/.test(oc), "özel yayın çıktısında şablonun nafize satırları");
  ok(/المراسلون:.*مراسل متعاون/.test(oc), "elle ad özel yayının çıktısında");
  ok(hatalar.length === 0, "sayfa hatası yok" + (hatalar.length ? ": " + hatalar.join(" | ") : ""));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
