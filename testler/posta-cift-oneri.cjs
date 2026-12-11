// Aynı öneri hem sistemden hem çağrı postasından gelince tek öneri kalır (iki sırada da);
// önerinin "Orijinal e-posta" kartı: üst bilgiler ayrı satırda, imza altta sönük, imza görselleri yok, ek dosya kutusu.
// Kurgusal adlar ve adresler.
const { chromium } = require(process.env.PW);
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const GUID = "03246a77-fd71-4bf8-8e31-5581d0c88f21";
const eml = ({ kimden, ad, konu, govde, mid }) => {
  const s = "SINIR42";
  const b64 = (x) => Buffer.from(x, "utf8").toString("base64");
  return [
    `From: ${ad} <${kimden}>`,
    "To: planlama@kurgu.example",
    `Subject: =?UTF-8?B?${b64(konu)}?=`,
    `Message-ID: <${mid}@kurgu.example>`,
    `Date: ${new Date().toUTCString()}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/mixed; boundary="${s}"`,
    "",
    `--${s}`,
    "Content-Type: text/plain; charset=utf-8",
    "Content-Transfer-Encoding: base64",
    "",
    b64(govde),
    `--${s}`,
    `Content-Type: image/png; name="YouTube_${GUID}.png"`,
    `Content-Disposition: inline; filename="YouTube_${GUID}.png"`,
    "Content-Transfer-Encoding: base64",
    "",
    "iVBORw0KGgo=",
    `--${s}`,
    'Content-Type: image/png; name="pastedImage.png"',
    'Content-Disposition: attachment; filename="pastedImage.png"',
    "Content-Transfer-Encoding: base64",
    "",
    "iVBORw0KGgo=",
    `--${s}`,
    'Content-Type: application/pdf; name="bayan-metni.pdf"',
    'Content-Disposition: attachment; filename="bayan-metni.pdf"',
    "Content-Transfer-Encoding: base64",
    "",
    "JVBERi0xLjQK",
    `--${s}--`,
    "",
  ].join("\r\n");
};
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const p = await b.newPage({ viewport: { width: 1280, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (x) => x.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(600); };
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const oturum = async (id) => { await p.evaluate((k) => localStorage.setItem("trt-planlama-oturum", k), id); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl2"); });
  await git("#/oneriler");
  // Yarının Next Day çağrısı, iki muhabir BCC'de; ikisine kurgusal adres.
  const kur = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const t = new Date(Date.now() + 86400000);
    const yarin = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
    const ornek = d.cagrilar[0];
    d.cagrilar = d.cagrilar.filter((c) => !(c.tarih === yarin && (c.tur ?? "nextday") === "nextday"));
    const etiket = "ND-" + yarin.replace(/-/g, "");
    d.cagrilar.unshift({ ...ornek, id: "c-cift", tur: "nextday", tarih: yarin, etiket, bcc: ["mu1", "mu2"], zaman: new Date().toISOString() });
    d.kisiler = d.kisiler.map((x) => (x.id === "mu1" ? { ...x, eposta: "birinci.muhabir@kurgu.example" } : x.id === "mu2" ? { ...x, eposta: "ikinci.muhabir@kurgu.example" } : x));
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { yarin, etiket };
  }, K);
  const metin1 = "وصلت قافلة جديدة من الشاحنات إلى المعبر صباح اليوم بعد توقف دام أسبوعا كاملا بسبب الأحوال الجوية";
  const strap1 = "تقرير عن حركة الشاحنات عند المعبر الحدودي";
  const gonder = async (strap, gelisme) => {
    await git("#/oneriler/yeni");
    await p.fill("[data-oneri-strap]", strap);
    await p.fill("[data-oneri-gelisme]", gelisme);
    await p.fill("[data-oneri-isleme]", "مقابلات مع السائقين");
    await p.fill("[data-oneri-gorsel]", "لقطات من المعبر");
    await p.locator(".form-alt button.dugme").last().click();
    await p.waitForTimeout(600);
  };
  const postaYukle = async (dosya) => {
    await git("#/oneriler/yanitlar/c-cift");
    await p.locator('input[type="file"][accept*=".eml"]').first().setInputFiles({ name: "yanit.eml", mimeType: "message/rfc822", buffer: Buffer.from(dosya) });
    await p.waitForTimeout(900);
  };
  const imza = (ad) => `\n\nمع الشكر\n\n${ad}\nJournaliste TRT\nTel:+33 6 00 00 00 00\nbirinci.muhabir@kurgu.example<mailto:birinci.muhabir@kurgu.example>`;

  // 1) Önce sistem, sonra posta
  await oturum("mu1");
  await gonder(strap1, metin1);
  let d = await veri();
  const sis = d.oneriler.find((o) => o.paketBasligi === strap1);
  ok(!!sis && sis.cagriId === "c-cift", "sistem önerisi yarının çağrısına bağlı");
  await oturum("pl2");
  await postaYukle(eml({ kimden: "birinci.muhabir@kurgu.example", ad: "Birinci Muhabir", konu: `Re: طلب خطة اليوم التالي [${kur.etiket}]`, govde: `تحية مجددة\n\n${strap1}\n${metin1}\nالبيان: https://kurgu.example/bayan?id=7.${imza("Birinci Muhabir")}`, mid: "cift-1" }));
  d = await veri();
  const mu1 = d.oneriler.filter((o) => o.muhabirId === "mu1" && o.cagriId === "c-cift");
  ok(mu1.length === 1, "posta ikinci öneri açmadı (" + mu1.length + ")");
  const y1 = d.yanitlar.find((y) => y.mesajKimligi?.includes("cift-1"));
  ok(!!y1 && mu1[0]?.yanitId === y1.id, "posta sistem önerisine bağlandı");
  ok(d.hareketler.some((h) => h.tip === "postaOneriyeBaglandi" && h.oneriId === sis.id), "hareket kaydı yazıldı");

  // Orijinal e-posta kartı
  await git(`#/oneriler/${sis.id}`);
  const ust = p.locator("[data-eposta-ust] > *");
  ok((await ust.count()) === 4, "üst bilgi dört ayrı satır: ad, adres, gün, konu (" + (await ust.count()) + ")");
  ok((await ust.nth(0).innerText()).trim() === "Birinci Muhabir", "ilk satır gönderenin adı");
  ok((await ust.nth(1).getAttribute("class"))?.includes("sonuk-yazi"), "adres sönük");
  const govde = await p.locator("[data-eposta-ust] ~ .metin-kutu .icerik, [data-eposta-ust] ~ .metin-kutu > :first-child").first().innerText();
  ok(govde.includes(metin1.slice(0, 20)) && !govde.includes("Journaliste"), "gövdede imza yok");
  const imzaMetni = await p.locator("[data-eposta-imza]").innerText();
  ok(imzaMetni.includes("Journaliste TRT") && !/mailto/i.test(imzaMetni), "imza altta, mailto kopyası yok: " + imzaMetni.replace(/\n/g, " | "));
  ok((await p.locator("[data-eposta-imza] > bdi").count()) >= 4, "imzanın her bilgisi ayrı satır");
  ok((await p.locator('[data-eposta-ekler] [data-posta-ek="bayan-metni.pdf"]').count()) === 1, "gerçek ek dosya kutusu");
  const bag = p.locator('.metin-kutu [data-metin-bag][href="https://kurgu.example/bayan?id=7"]');
  ok((await bag.count()) >= 1 && (await bag.first().getAttribute("target")) === "_blank", "gövdedeki bağlantı tıklanabilir, sondaki nokta dışarıda");
  ok((await p.locator("[data-eposta-ekler]").innerText()).indexOf("YouTube_") < 0, "imza görseli ek olarak görünmüyor");
  ok((await p.locator("[data-eposta-ekler]").innerText()).indexOf("pastedImage") < 0, "standart dışı pastedImage.png görünmüyor");

  // 2) Önce posta, sonra sistem
  const strap2 = "مظاهرة في باريس للمطالبة بوقف الحرب";
  const metin2 = "دعت منظمة فرنسية إلى تنظيم مظاهرة تحت شعار أوقفوا الإبادة للمطالبة بوقف التداعيات المدمرة للحرب على غزة";
  await postaYukle(eml({ kimden: "ikinci.muhabir@kurgu.example", ad: "Ikinci Muhabir", konu: `Re: طلب خطة اليوم التالي [${kur.etiket}]`, govde: `تحية طيبة\n\n${metin2}\n\nIkinci Muhabir\nJournaliste TRT`, mid: "cift-2" }));
  d = await veri();
  const postadan = d.oneriler.find((o) => o.muhabirId === "mu2" && o.cagriId === "c-cift" && o.kanal === "eposta");
  ok(!!postadan, "postadan öneri açıldı");
  await oturum("mu2");
  await gonder(strap2, metin2);
  d = await veri();
  const mu2 = d.oneriler.filter((o) => o.muhabirId === "mu2" && o.cagriId === "c-cift");
  ok(mu2.length === 1, "sistemden gönderilince tek öneri kaldı (" + mu2.length + ")");
  ok(mu2[0]?.id === postadan?.id && mu2[0]?.kanal === "sistem" && mu2[0]?.paketBasligi === strap2, "postanın önerisi sistemdekiyle yer değiştirdi, kimliği kaldı");
  ok(!!mu2[0]?.yanitId && mu2[0].yanitId === postadan?.yanitId, "postası öneride duruyor");

  // Farklı içerik ayrı öneri olarak kalır
  await oturum("pl2");
  await postaYukle(eml({ kimden: "birinci.muhabir@kurgu.example", ad: "Birinci Muhabir", konu: `Re: طلب خطة اليوم التالي [${kur.etiket}]`, govde: `مرحبا\n\nاقتراح آخر عن افتتاح متحف جديد للفنون الإسلامية في مدينة ليون الأسبوع المقبل بحضور وزيرة الثقافة`, mid: "cift-3" }));
  d = await veri();
  const yeni = d.oneriler.filter((o) => o.muhabirId === "mu1" && o.cagriId === "c-cift");
  ok(yeni.length === 2, "başka içerikli posta ayrı öneri (" + yeni.length + ")");

  // Posta balonundaki bağlantı
  await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.postaMesajlari = d.postaMesajlari ?? [];
    d.postaMesajlari.push({ id: "pm-bag", konuKimligi: "sohbet-bag", kimden: "birinci.muhabir@kurgu.example", konu: "رابط التقرير", metin: "الرابط هنا: www.kurgu.example/video، شكرا", tamMetin: "x", zaman: new Date().toISOString(), ekler: [], kaynak: "posta" });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, K);
  await git("#/posta");
  await p.locator('[data-posta-sohbet-ac="sohbet-bag"], [data-sohbet="sohbet-bag"]').first().click().catch(() => {});
  await p.locator("text=رابط التقرير").first().click().catch(() => {});
  await p.waitForTimeout(400);
  const pb = p.locator('[data-posta-mesaj="pm-bag"] [data-metin-bag]');
  ok((await pb.count()) === 1 && (await pb.getAttribute("href")) === "https://www.kurgu.example/video", "Posta balonunda www. bağlantısı tıklanabilir, Arapça virgül dışarıda");

  // 390 px
  await p.setViewportSize({ width: 390, height: 840 });
  await git(`#/oneriler/${sis.id}`);
  const tasma = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok(tasma <= 0, "390px taşma yok: " + tasma);
  if (process.env.GORUNTU) { await p.locator("[data-eposta-ust]").scrollIntoViewIfNeeded(); await p.locator("[data-eposta-ust]").locator("xpath=ancestor::*[contains(@class,\"kart\")][1]").screenshot({ path: process.env.GORUNTU }); }
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
