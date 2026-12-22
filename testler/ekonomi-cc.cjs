// Ekonomi'nin zorunlu CC'si (kullanıcı: Ekonomi için giden her görev postası mutlaka Ekonomi'nin CC'sini taşısın,
// asistandan gidende de; olmazsa olmaz): takdir.ts → zorunluCc. Adres girilmemişse posta gitmez; pencerede
// çıkarılamaz; asistanın görev postası ve serbest postası da alır. Adresler kurgusal.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
const CC = "ekonomi.masasi@kurgu.example";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const SAHTE = () => {
  window.__asistanModeli = async (mesajlar) => {
    const son = mesajlar[mesajlar.length - 1];
    const ilk = mesajlar.filter((m) => m.role === "user" && typeof m.content === "string").pop()?.content ?? "";
    const sonuc = Array.isArray(son.content) ? son.content.find((b) => b.type === "tool_result") : null;
    if (!ilk.startsWith("arac ")) return { icerik: [{ type: "text", text: "?" }] };
    const { ad, girdi } = JSON.parse(ilk.slice(5));
    if (!sonuc) return { icerik: [{ type: "tool_use", id: "t" + Math.random().toString(36).slice(2), name: ad, input: girdi }] };
    return { icerik: [{ type: "text", text: "SONUC " + sonuc.content }] };
  };
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.addInitScript(SAHTE);
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (x) => x.accept());
  const durum = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(900); };
  const degis = (f, a) => p.evaluate(([k, kod, a]) => { const d = JSON.parse(localStorage.getItem(k)); new Function("d", "a", kod)(d, a); localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now())); }, [K, f, a]);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/");
  const d0 = await durum();
  const m = d0.kisiler.find((k) => k.birim === "muhabir" && !k.pasif && k.eposta);
  // Önerisi Ekonomi, paketi Feature (gerçek kayıtta CC'siz gitmişti) ve sıradan haber paketi.
  await degis(`
    const paket = (id, baslik, tur, ek) => ({ id, tur, bicim: "pkg", baslik, aciklama: "تفاصيل", muhabirId: a.m, sehir: a.sehir, sahaGerekli: false, metinHazirligi: 0, durum: "onaylandi", uretimTamam: [], sonTarih: "2027-01-05", gorev: { veren: "pl1", zaman: new Date().toISOString() }, ...ek });
    d.oneriler.push({ id: "o-ekcc", muhabirId: a.m, ulke: "turkiye", haberBasligi: "سوق الذهب", gelisme: "تطور", paketBasligi: "سوق الذهب الكبير", tur: "ekonomi", bicim: "pkg", sahaGerekli: false, zaman: new Date().toISOString(), kanal: "sistem", durum: "planaEklendi" });
    d.paketler.push(paket("p-ek-feature", "سوق الذهب الكبير", "feature", { oneriId: "o-ekcc" }), paket("p-ek-haber", "افتتاح المكتبة العامة", "haber", {}));
  `, { m: m.id, sehir: m.sehir });

  const bekleyen = '[data-asistan-ileti="onay"][data-durum="bekliyor"]';
  const yaz = async (x) => { await p.fill("[data-asistan-yazi]", x); await p.press("[data-asistan-yazi]", "Enter"); await p.waitForTimeout(700); };
  const arac = (ad, girdi) => yaz("arac " + JSON.stringify({ ad, girdi }));
  const sonMetin = () => p.locator('[data-asistan-ileti="asistan"]').last().innerText();
  const asistan = async () => { await git("#/"); await p.keyboard.press("Control+KeyJ"); await p.waitForTimeout(400); };
  const giden = async (parca) => (await durum()).postaMesajlari.filter((x) => x.giden && (x.konu + x.metin).includes(parca)).pop();

  // 1. Adres girilmemiş: hiçbir yoldan gitmiyor.
  await asistan();
  await arac("paketGorevPostasi", { paketId: "p-ek-feature" });
  await yaz("evet");
  ok((await sonMetin()).includes("ekonomiCcYok") && !(await giden("سوق الذهب الكبير")), "adres yokken asistan göndermiyor, nedenini söylüyor");
  await git("#/paketler/p-ek-feature");
  await p.click("[data-paket-islemler] .acilir-kap > button");
  await p.locator("[data-gorev-postasi]").first().click();
  await p.waitForSelector("[data-posta-yeni]");
  await p.click("[data-posta-yeni-gonder]");
  await p.waitForTimeout(400);
  ok(!(await giden("سوق الذهب الكبير")) && (await p.locator("[data-posta-yeni]").count()) === 1, "adres yokken pencereden de gitmiyor");

  // 2. Adres yalnız stok şablonunun Ekonomi sekmesinde: bütün görev postalarında geçerli.
  await degis(`d.geriBildirimSablonlari = [...(d.geriBildirimSablonlari ?? []), { id: "stok-gorev", ad: "Stok", konu: "تكليف | {strap}", govde: "{muhabir}\\n{tablo}", cc: "haber.newsdesk@kurgu.example, genel@kurgu.example", bcc: "", kollar: { ekonomi: { cc: a + ", ek.newsdesk@kurgu.example", bcc: "" } } }];`, CC);
  await git("#/paketler/p-ek-feature");
  await p.click("[data-paket-islemler] .acilir-kap > button");
  await p.locator("[data-gorev-postasi]").first().click();
  await p.waitForSelector("[data-posta-yeni]");
  const kilit = p.locator(`[data-posta-kilitli="${CC}"]`);
  ok((await kilit.count()) === 1 && (await kilit.locator("button").count()) === 0 && (await p.locator(`[data-posta-cip="${CC}"]`).count()) === 0, "pencerede Ekonomi CC'si kilitli, çıkarılamıyor");
  await p.setViewportSize({ width: 390, height: 844 });
  ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "390 pikselde taşma yok");
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.click("[data-posta-yeni-gonder]");
  await p.waitForTimeout(500);
  ok((await giden("سوق الذهب الكبير"))?.cc?.includes(CC), "önerisi Ekonomi, paketi Feature: postada Ekonomi CC'si");

  // 3. Asistan: görevi Ekonomi için ver, postasını gönder.
  await asistan();
  await arac("paketGorevVer", { muhabirId: m.id, masa: "ekonomi", baslik: "أسعار القمح العالمية", aciklama: "تفاصيل", tarih: "2027-01-06" });
  ok((await p.locator(`${bekleyen} [data-asistan-alan="masa"]`).first().inputValue()) === "ekonomi", "asistanın görev kartında masa Ekonomi");
  await yaz("evet");
  const yeni = (await durum()).paketler.find((x) => x.baslik === "أسعار القمح العالمية");
  ok(yeni?.tur === "ekonomi" && yeni.masaTakibi === "ekonomi", "asistanın açtığı görev Ekonomi'nin");
  await arac("paketGorevPostasi", { paketId: yeni?.id });
  ok((await p.locator(bekleyen).last().innerText()).includes(CC), "onay kartında CC görünüyor");
  // Newsdesk kartta çıkarılabiliyor (kullanıcı: asistandan gönderirken çıkaramıyordu), Ekonomi'ninki sabit.
  const ccAlani = p.locator(`${bekleyen} [data-asistan-alan="cc"]`).last();
  ok((await ccAlani.inputValue()).includes("newsdesk") && !(await ccAlani.inputValue()).includes(CC), "kartta Newsdesk düzenlenir alanda, Ekonomi sabit: " + (await ccAlani.inputValue()));
  await ccAlani.fill("");
  await yaz("evet");
  ok((await giden("أسعار القمح العالمية"))?.cc?.includes(CC), "asistanın görev postasında Ekonomi CC'si");
  ok(!(await giden("أسعار القمح العالمية")).cc.some((a) => a.includes("newsdesk")), "kartta silinen Newsdesk postada yok");
  await arac("paketGorevPostasi", { paketId: yeni?.id, ccCikar: "Newsdesk" });
  ok(!(await ccAlani.inputValue()).includes("newsdesk"), "\"Newsdesk'i çıkar\" denince kart onsuz geliyor");
  await yaz("hayır");
  ok(!!(await durum()).paketler.find((x) => x.id === yeni?.id)?.takdirBildirimi, "pakette gönderildi izi");

  // 3b. Şablonsuz (kullanıcı: anlatayım, dilediği gibi doldursun, dilediğim kişiye göndersin).
  const kart = (ad) => p.locator(`${bekleyen} [data-asistan-alan="${ad}"]`).last();
  const m2 = d0.kisiler.find((k) => k.id !== m.id && k.id !== "pl1" && !k.pasif && k.eposta);
  await arac("paketGorevPostasi", { paketId: yeni?.id, kimeKisiler: [m2.id], kime: "misafir@kurgu.example", konu: "طلب خاص", metin: "نص حر كتبه المساعد كما وصفت" });
  const alicilar = await kart("kime").inputValue();
  ok([...new Set([m2.kurumEposta || m2.eposta, m2.kisiselEposta].filter(Boolean)), "misafir@kurgu.example"].every((x) => alicilar.includes(x)) && (await kart("konu").inputValue()) === "طلب خاص" && (await kart("metin").inputValue()) === "نص حر كتبه المساعد كما وصفت", "alıcılar, konu ve metin anlatıldığı gibi: " + (await kart("kime").inputValue()));
  await yaz("evet");
  const serbest = await giden("نص حر كتبه");
  ok(serbest.kime.includes("misafir@kurgu.example") && serbest.cc.includes(CC), "serbest görev postası seçilen kişilere, Ekonomi CC'siyle");
  await arac("paketGorevPostasi", { paketId: "p-ek-haber", kime: "misafir@kurgu.example", metin: "نص للضيف فقط" });
  ok((await kart("konu").inputValue()).includes("افتتاح المكتبة العامة"), "verilmeyen konu şablondan");
  await yaz("evet");
  ok(!!(await giden("نص للضيف فقط")) && !(await durum()).paketler.find((x) => x.id === "p-ek-haber").takdirBildirimi, "muhabire gitmeyen posta pakette gönderildi sayılmıyor");

  // 4. Asistanın serbest postası: paketin adı geçince de, yalnız "Ekonomi görevi" denince de; sıradan postada yok.
  await arac("postaGonder", { kisiId: m.id, konu: "تذكير", metin: "نرجو متابعة أسعار القمح العالمية اليوم" });
  await yaz("evet");
  ok((await giden("نرجو متابعة"))?.cc?.includes(CC), "serbest postada paketin adı geçince CC var");
  await arac("postaGonder", { kisiId: m.id, konu: "تكليف جديد", metin: "نرجو إعداد تقرير لقسم الاقتصاد عن البورصة" });
  await yaz("evet");
  ok((await giden("عن البورصة"))?.cc?.includes(CC), "serbest yazılmış Ekonomi görevinde CC var");
  await arac("postaGonder", { kisiId: m.id, konu: "مرحبا", metin: "شكرا على جهودك" });
  await yaz("evet");
  const sade = await giden("شكرا على جهودك");
  ok(sade && !(sade.cc ?? []).includes(CC), "sıradan postaya eklenmiyor");
  await arac("paketGorevPostasi", { paketId: "p-ek-haber" });
  await yaz("evet");
  const haber = await giden("افتتاح المكتبة العامة");
  ok(haber && !(haber.cc ?? []).includes(CC), "haber paketinin görev postasına eklenmiyor");

  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
