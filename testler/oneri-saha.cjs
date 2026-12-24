// Saha görevi isteyen öneri (kullanıcı: saha haberi gerektiren işte öneri sayfasının başında kutu; en az dört paket
// uyarısı; mekan elle, ülke yok; mekanın muhabirin bulunduğu yere uzaklığı; görevin tarih aralığı; dört paket, tamamı
// yazılamazsa "daha sonra belirlenecek" ve açıklaması; ek masraf da kutuda). Paketler plana blok olarak girmez
// (kullanıcı: tek tek ele alınır); öneri plana girince muhabire görevlendirme talebi açılır.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(e.message));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(700); };
  const veri = () => p.evaluate((K) => JSON.parse(localStorage.getItem(K)), K);
  const oturum = (k) => p.evaluate((k) => localStorage.setItem("trt-planlama-oturum", k), k);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "mu1"); localStorage.setItem("trt-planlama-dil", "tr"); });
  await git("#/oneriler/yeni");

  // Form sonradan inen parça: sabit süre yük altında yetmiyordu, alan çıkana dek beklenir.
  await p.locator("[data-oneri-strap]").waitFor({ timeout: 15000 });
  // 1. Kutu formun başında; Ek bilgiler'de saha yok.
  const ilk = await p.evaluate(() => {
    const kutu = document.querySelector("[data-saha-kutusu]");
    const strap = document.querySelector("[data-oneri-strap]");
    return { kutu: !!kutu, once: !!kutu && !!strap && !!(kutu.compareDocumentPosition(strap) & Node.DOCUMENT_POSITION_FOLLOWING), ekte: !!document.querySelector("[data-oneri-ek-bilgiler] [data-oneri-saha]") };
  });
  ok(ilk.kutu && ilk.once, "saha kutusu formun başında, metin alanlarından önce");
  ok(!ilk.ekte, "Ek bilgiler'de saha işareti yok");
  ok((await p.locator("[data-saha-mekan]").count()) === 0, "kapalıyken alanlar gizli");

  // 2. Açınca: uyarı, mekan, uzaklık, tarihler, dört paket satırı, masraf; ülke seçimi yok.
  await p.click("[data-oneri-saha]");
  ok((await p.locator("[data-saha-kutusu] .not-kutu").innerText()).includes("4"), "en az 4 paket uyarısı");
  ok((await p.locator("[data-saha-paket]").count()) === 4, "dört paket satırı");
  ok((await p.locator("[data-oneri-ulke]").count()) === 0, "ülke sorulmuyor");
  ok((await p.locator("[data-saha-kutusu] [data-oneri-masraf], [data-saha-kutusu] .masraf-kalemleri, [data-saha-kutusu] [data-masraf-ekle]").count()) > 0, "ek masraf saha kutusunda");

  // Öneri metni (muhabirin zorunlu alanları).
  await p.fill("[data-oneri-strap]", "مهمة ميدانية في الحدود الجنوبية");
  await p.fill("[data-oneri-gelisme]", "تغطية ميدانية لعدة أيام في المناطق الحدودية مع لقاءات مع السكان والمسؤولين المحليين");
  // Eksikken gönderilemez, eksik satırında saha görevi yazıyor.
  ok((await p.locator("[data-oneri-gonder]").getAttribute("aria-disabled")) === "true", "saha eksikken Gönder pasif");
  ok(((await p.locator("[data-oneri-eksik]").innerText().catch(() => "")) || "").includes("Saha"), "eksik satırında saha görevi");

  await p.fill("[data-saha-mekan]", "معبر حدودي جنوبي");
  await p.fill("[data-saha-uzaklik]", "420");
  const d0 = await veri();
  const yarin = d0.planlar.find((x) => x.id === "nd-yarin").tarih;
  const sonra = await p.evaluate((g) => { const t = new Date(g + "T00:00:00Z"); t.setUTCDate(t.getUTCDate() + 3); return t.toISOString().slice(0, 10); }, yarin);
  // Tarih girişi takvim düğmesi; değeri doğrudan formun alanına yazmak yerine React'e giden yoldan: input yoksa takvimden.
  const tarihSec = async (sec, gun) => {
    const el = p.locator(sec);
    const tag = await el.evaluate((x) => x.tagName);
    if (tag === "INPUT") await el.fill(gun);
    else {
      await el.click();
      await p.locator(`[data-gun="${gun}"]`).first().click();
    }
  };
  await tarihSec("[data-saha-baslangic]", yarin);
  await tarihSec("[data-saha-bitis]", sonra);
  // Masraf paketlerden önce; paketler kapalı satır, basınca açılır, içi normal öneri paketinin alanları.
  const sira = await p.evaluate(() => {
    const k = document.querySelector("[data-saha-kutusu]");
    const m = k.querySelector(".masraf-kalemleri, [data-masraf-ekle]");
    const l = k.querySelector("[data-saha-paketleri]");
    return !!m && !!l && !!(m.compareDocumentPosition(l) & Node.DOCUMENT_POSITION_FOLLOWING);
  });
  ok(sira, "masraf paketlerden önce");
  ok((await p.locator("[data-saha-strap]").count()) === 0 && (await p.locator("[data-saha-paket-ac]").count()) === 4, "paketler kapalı satır");
  for (let i = 0; i < 4; i++) await p.locator("[data-saha-paket-ac]").nth(i).click();
  ok((await p.locator("[data-saha-paket]").first().locator("[data-saha-strap], [data-saha-gelisme], [data-saha-isleme], [data-saha-gorsel]").count()) === 4, "açılan pakette strap, gelişme, işleme, görsel");
  await p.locator("[data-saha-gelisme]").first().fill("السكان على الحدود بين الحصار والتهريب وقصص الصمود اليومية");
  const straplar = await p.locator("[data-saha-strap]").all();
  await straplar[0].fill("حياة السكان على الحدود");
  await straplar[1].fill("الاقتصاد المحلي والتهريب");
  await straplar[2].fill("المدارس في القرى الحدودية");
  ok((await p.locator("[data-oneri-gonder]").getAttribute("aria-disabled")) === "true", "üç paketle Gönder pasif");
  // Dördüncü paket "daha sonra belirlenecek": açıklamasız olmaz.
  await p.locator("[data-saha-sonra]").nth(3).check();
  ok((await p.locator("[data-oneri-gonder]").getAttribute("aria-disabled")) === "true", "açıklamasız 'belirlenecek' sayılmaz");
  await p.fill("[data-saha-aciklama]", "قصة إنسانية تحدد في الميدان");
  ok((await p.locator("[data-saha-sayac]").innerText()).startsWith("4"), "sayaç 4 paket");
  ok((await p.locator("[data-oneri-gonder]").getAttribute("aria-disabled")) === null, "eksik kalmayınca Gönder açık");
  await p.click("[data-oneri-gonder]");
  await p.waitForTimeout(800);

  let d = await veri();
  const o = d.oneriler.find((x) => x.paketBasligi === "مهمة ميدانية في الحدود الجنوبية");
  ok(!!o, "öneri kaydedildi");
  ok(o?.sahaGerekli && o.saha?.mekan === "معبر حدودي جنوبي" && o.saha.uzaklikKm === 420, "saha: mekan ve uzaklık");
  ok(o?.saha?.baslangic === yarin && o.saha.bitis === sonra, `saha: tarih aralığı ${o?.saha?.baslangic}–${o?.saha?.bitis}`);
  ok(o?.saha?.paketler[0].gelisme === "السكان على الحدود بين الحصار والتهريب وقصص الصمود اليومية", "paketin gelişmesi kayıtta (önerinin alanıyla aynı ad)");
  ok(o?.saha?.paketler.length === 4 && o.saha.paketler[3].sonra && o.saha.paketler[3].aciklama === "قصة إنسانية تحدد في الميدان", "saha: dört paket, sonuncusu belirlenecek ve açıklamalı");

  // 3a. Öneri havuzunda kartta öbür saha paketleri de görünür (kullanıcı: yalnız ilk haber görünüyordu).
  await oturum("pl1");
  await git("#/oneriler");
  const havuz = p.locator(`[data-oneri="${o.id}"] [data-ok-saha-paket]`);
  ok((await havuz.count()) === 4, `havuzdaki kartta dört saha paketi (${await havuz.count()})`);
  ok((await havuz.first().innerText()).includes("حياة السكان على الحدود"), "ilk paketin strapı kartta");
  ok((await p.locator(`[data-oneri="${o.id}"] [data-ok-saha-paket="4"]`).innerText()).includes("قصة إنسانية تحدد في الميدان"), "belirlenecek paket açıklamasıyla");

  // 3. Ayrıntıda saha bloğu görünür.
  await git("#/oneriler/" + o.id);
  const goster = p.locator("[data-saha-goster]").first();
  ok((await goster.count()) === 1, "ayrıntıda saha bloğu");
  const gm = await goster.innerText();
  ok(gm.includes("معبر حدودي جنوبي") && gm.includes("420") && (await goster.locator("[data-saha-goster-paket]").count()) === 4, "mekan, uzaklık ve dört paket görünüyor");

  // 4. Plana ekle: öneri tek paketle girer (paketler blok olarak değil), muhabire görevlendirme talebi açılır.
  const paketOnce = d.paketler.length;
  await p.click("[data-oneri-plana-ekle]");
  await p.waitForTimeout(300);
  await p.click("[data-pe-ekle]");
  await p.waitForTimeout(700);
  d = await veri();
  const yeniPaketler = d.paketler.filter((x) => x.oneriId === o.id);
  ok(yeniPaketler.length === 1 && d.paketler.length === paketOnce + 1, "plana tek paket girdi (saha paketleri blok olarak değil)");
  const gr = d.gorevlendirmeler.filter((x) => x.oneriId === o.id);
  ok(gr.length === 1 && gr[0].durum === "talep" && gr[0].kisiId === "mu1" && gr[0].yer === "معبر حدودي جنوبي" && gr[0].baslangic === yarin && gr[0].bitis === sonra, "görevlendirme talebi: muhabir, mekan, tarihler");
  ok(!d.planlar.some((x) => x.gorevlendirmeler.includes(gr[0]?.id)), "onaylanmamış talep plana girmedi");

  // 5. Plandan çıkar: onaylanmamış talep de geri çekilir.
  await git("#/oneriler/" + o.id);
  const cikar = p.locator(`[data-plandan-cikar="${o.id}"]`).first();
  if (await cikar.count()) {
    await cikar.click();
    await p.waitForTimeout(700);
    d = await veri();
    ok(!d.gorevlendirmeler.some((x) => x.oneriId === o.id), "plandan çıkınca talep geri çekildi");
  } else ok(false, "Plandan çıkar düğmesi bulunamadı");

  // 5b. Masa formu (Programlar): aynı kutu en başta, ek masraf içinde; kayıtta saha.
  await oturum("pr1");
  await git("#/programlar/oneriler");
  await p.locator("[data-gorevlendir='oneri']").first().click();
  const f = p.locator("[data-masa-oneri-formu]");
  const mf = await f.evaluate((x) => { const k = x.querySelector("[data-saha-kutusu]"); const st = x.querySelector("[data-oneri-strap]"); return !!k && !!st && !!(k.compareDocumentPosition(st) & Node.DOCUMENT_POSITION_FOLLOWING); });
  ok(mf, "masa formunda saha kutusu başta");
  await f.locator("[data-oneri-saha]").click();
  ok((await f.locator("[data-saha-paket]").count()) === 4 && (await f.locator("[data-saha-kutusu] .masraf-kalemleri, [data-saha-kutusu] [data-masraf-ekle]").count()) > 0, "masa formunda dört paket ve masraf kutuda");
  const muId = d.kisiler.find((k) => k.birim === "muhabir" && !k.pasif && !k.hesapsiz).id;
  await f.locator("select").first().selectOption(muId);
  await f.locator("[data-oneri-strap]").fill("حلقة ميدانية من الساحل");
  await f.locator("[data-oneri-gelisme]").fill("حلقة خاصة مصورة في الساحل");
  await f.locator("[data-oneri-isleme]").fill("مقابلات ميدانية");
  if (await f.locator('[data-zaman-sec="zamansiz"]').count()) await f.locator('[data-zaman-sec="zamansiz"]').click();
  ok(await p.locator("[data-masa-oneri-gonder]").isDisabled(), "masa: saha eksikken gönderilmez");
  await f.locator("[data-saha-mekan]").fill("ميناء ساحلي");
  await tarihSec("[data-masa-oneri-formu] [data-saha-baslangic]", yarin);
  await tarihSec("[data-masa-oneri-formu] [data-saha-bitis]", sonra);
  for (let i = 0; i < 4; i++) await f.locator("[data-saha-paket-ac]").nth(i).click();
  const ms = await f.locator("[data-saha-strap]").all();
  for (let i = 0; i < 4; i++) await ms[i].fill("تقرير ساحلي " + (i + 1));
  ok(!(await p.locator("[data-masa-oneri-gonder]").isDisabled()), "masa: saha tamamlanınca gönderilir");
  await p.locator("[data-masa-oneri-gonder]").click();
  await p.waitForTimeout(600);
  d = await veri();
  const mo = d.oneriler.find((x) => x.paketBasligi === "حلقة ميدانية من الساحل");
  ok(mo?.sahaGerekli && mo.saha?.mekan === "ميناء ساحلي" && mo.saha.paketler.length === 4, "masa önerisinde saha kaydı");

  // Rapor önerileri tablosu: başlığın altında saha satırı, ülke yerine mekan.
  await oturum("pl1");
  await git("#/stok/teklifler");
  if (await p.locator("[data-stok-hafta-ac]").count()) { await p.locator("[data-stok-hafta-ac]").first().click(); await p.waitForTimeout(500); }
  const satir = p.locator(`[data-tablo-satir="o-${mo?.id}"]`).first();
  if (await satir.count()) {
    const sh = (await satir.locator("[data-st-saha]").first().innerText().catch(() => "")) || "";
    ok(sh.includes("ميناء ساحلي") && !sh.includes("تقرير ساحلي"), "tabloda saha başı (mekan, tarih): " + sh.replace(/\n/g, " / "));
    // Paketler önerinin satırının altında art arda; ek masraf hücresi hepsine ortak (kullanıcı).
    const altlar = await p.$$eval(`[data-tablo-satir^="o-${mo?.id}~"]`, (a) => a.map((x) => x.querySelector('[data-tablo-hucre="strap"] .st-kes')?.innerText.trim()));
    ok(altlar.length === 4 && altlar.every((x, i) => x === "تقرير ساحلي " + (i + 1)), "dört paket art arda satır: " + altlar.join(" | "));
    const sira = await p.$$eval("[data-tablo-satir]", (a, id) => { const i = a.findIndex((x) => x.dataset.tabloSatir === "o-" + id); return a.slice(i + 1, i + 5).every((x) => x.dataset.tabloSatir.startsWith("o-" + id + "~")); }, mo?.id);
    ok(sira, "paket satırları önerinin hemen altında");
    ok((await satir.locator("[data-st-ortak-masraf='5']").count()) === 1, "ek masraf hücresi beş satıra ortak");
    ok((await p.locator(`[data-tablo-satir^="o-${mo?.id}~"] [data-tablo-hucre="masraf"]`).count()) === 0, "paket satırında ayrı masraf hücresi yok");
    const ulke = (await satir.locator('[data-tablo-hucre="ulke"]').innerText().catch(() => "")) || "";
    ok(ulke.includes("ميناء ساحلي"), "ülke sütununda mekan: " + ulke);
    const strap = await satir.locator('[data-tablo-hucre="strap"] .st-kes').first().innerText().catch(() => "");
    ok(strap.trim() === "حلقة ميدانية من الساحل", "başlık metni sahadan ayrı: " + strap);
  } else ok(false, "masa önerisi tabloda yok");

  // 6. Telefon: taşma yok.
  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((x) => { localStorage.setItem("trt-planlama-dil", x); localStorage.setItem("trt-planlama-oturum", "mu1"); }, dil);
    await git("#/oneriler/yeni");
    await p.click("[data-oneri-saha]");
    await p.waitForTimeout(200);
    const t = await p.evaluate(() => Math.max(document.documentElement.scrollWidth, innerWidth) - 390);
    ok(t <= 0, `390 px taşma yok (${dil}): ${t}`);
    const kucuk = await p.evaluate(() => [...document.querySelectorAll("[data-saha-kutusu] button, [data-saha-kutusu] input[type=checkbox]")].filter((x) => x.offsetParent).map((x) => (x.closest("label") ?? x).getBoundingClientRect().height).filter((h) => h < 43.5).length);
    ok(kucuk === 0, `${dil}: saha kutusunda 44 px altı dokunma yok (${kucuk})`);
  }
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
