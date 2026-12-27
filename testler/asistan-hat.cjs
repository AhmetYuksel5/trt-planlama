// Asistan muhabir hatlarını okur ve analiz eder (kullanıcı): dört okuma aracı, sayılar kuraldan (waAnaliz.ts), planda
// olmayan, susan muhabir, yanıtsız soru, son bakıştan beri; telefon ve e-posta modele gitmez, izni olmayan okuyamaz.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const SAHTE = () => {
  window.__asistanModeli = async (mesajlar, baglam) => {
    const son = mesajlar[mesajlar.length - 1];
    const ilk = mesajlar.filter((m) => m.role === "user" && typeof m.content === "string").pop()?.content ?? "";
    const sonuclar = Array.isArray(son.content) ? son.content.filter((b) => b.type === "tool_result") : [];
    if (ilk.startsWith("hata ")) {
      window.__deneme = (window.__deneme ?? 0) + 1;
      const [, kod, kacinci, ayrinti] = ilk.split(" ");
      if (window.__deneme <= Number(kacinci)) return { hata: kod, ...(ayrinti && { ayrinti }) };
    }
    if (ilk.startsWith("arac ") && !sonuclar.length) {
      const { ad, girdi } = JSON.parse(ilk.slice(5));
      return { icerik: [{ type: "tool_use", id: "t" + Math.random().toString(36).slice(2), name: ad, input: girdi }] };
    }
    if (sonuclar.length) window.__sonuc = sonuclar[0].content;
    return { icerik: [{ type: "text", text: sonuclar.length ? "SONUC" : "SORU " + ilk + " EKRAN " + (baglam?.ekran ?? "") }] };
  };
  let m = null;
  try { m = localStorage.getItem("test-wa"); } catch { /* about:blank */ }
  if (m) window.__waMesajlari = JSON.parse(m);
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  p.setDefaultTimeout(8000);
  await p.addInitScript(SAHTE);
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(900); };
  const yaz = async (m) => { await p.fill("[data-asistan-yazi]", m); await p.press("[data-asistan-yazi]", "Enter"); await p.waitForTimeout(500); };
  const arac = async (ad, girdi = {}) => {
    await p.evaluate(() => (window.__sonuc = undefined));
    await yaz("arac " + JSON.stringify({ ad, girdi }));
    await p.waitForFunction(() => window.__sonuc, null, { timeout: 6000 }).catch(() => {});
    const s = await p.evaluate(() => window.__sonuc ?? "{}");
    try { return { ...JSON.parse(s), _boy: s.length, _ham: s }; } catch { return { _boy: s.length, _ham: s, bozuk: true }; }
  };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/");
  // Kurgusal mesajlar: üç kayıtlı muhabir, bir kayıtsız; dört günlük.
  const id = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const mu = d.kisiler.filter((x) => x.birim === "muhabir" && !x.pasif && x.telefon && !x.hesapsiz).slice(0, 3);
    mu.forEach((x, i) => (x.telefon = "+90 500 000 00 1" + i));
    const no = (i) => "90500000001" + i;
    const an = (saat) => new Date(Date.now() - saat * 3600_000).toISOString();
    const m = (id, saat, kim, metin, ek = {}) => ({ id, zaman: an(saat), sohbet: "g-suriye@g.us", sohbetAdi: "مراسلو سوريا", grup: true, numara: kim < 3 ? no(kim) : "963000000777", ad: "x", tur: "metin", metin, ...ek });
    const l = [
      m("a1", 5, 0, "قصف مدفعي يستهدف أطراف مدينة إدلب صباح اليوم. للتواصل +90 532 111 22 33 أو muhabir@kurgu.example"),
      m("a2", 4, 1, "قصف مدفعي يستهدف أطراف مدينة إدلب وسقوط جرحى بين المدنيين. الفيديو https://we.tl/t-kurgu-0532111223344"),
      m("b1", 6, 1, "الحكومة تعلن خطة جديدة لترميم المدارس في مدينة حمص خلال الشتاء"),
      m("c1", 30, 0, "افتتاح معرض الكتاب في دمشق بمشاركة دور نشر عربية كثيرة"),
      m("d1", 100, 2, "مظاهرة في مدينة حلب للمطالبة بتحسين خدمات الكهرباء والمياه"),
      m("s1", 20, 0, "هل يمكن إرسال جدول الغد؟"),
      m("s2", 40, 1, "هل وصل الفيديو؟"),
      m("s3", 39, 0, "نعم وصل"),
      m("k1", 3, 3, "انقطاع واسع للاتصالات في مدينة درعا منذ ساعات الفجر الأولى"),
    ];
    localStorage.setItem("test-wa", JSON.stringify(l));
    // Yarının planında Humus haberi zaten var.
    const y = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
    d.planlar = d.planlar.filter((x) => x.tarih !== y);
    d.planlar.push({ id: "nd-hat", tarih: y, durum: "taslak", ekip: [], gorevlendirmeler: [], hazirPaketler: [], basliklar: [{ id: "pb-hat", baslikId: d.basliklar[0].id, muhabirler: [] }], olusturan: "pl1", olusturma: new Date().toISOString() });
    d.gelismeler.push({ id: "g-hat", planId: "nd-hat", planBaslikId: "pb-hat", yer: "حمص", metin: "الحكومة تعلن خطة جديدة لترميم المدارس في مدينة حمص خلال الشتاء", kaynakTuru: "diger", kaynakAdi: "", tarih: new Date().toISOString() });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { mu: mu.map((x) => x.id) };
  }, K);
  await git("#/");
  await p.keyboard.press("Control+KeyJ");
  await p.waitForTimeout(300);
  ok((await p.locator('[data-asistan-cip="asCipHatYeni"], [data-asistan-cip="asCipHatAnaliz"]').count()) === 2, "boş panelde muhabir hatları çipleri");

  let s = await arac("hatHaberleri", {});
  const bas = (h) => h.baslik;
  ok(s.toplamHaber === 3, `son 24 saatte üç haber (${s.toplamHaber})`);
  const idlib = s.haberler?.find((h) => bas(h).includes("إدلب"));
  ok(idlib?.muhabirler.length === 2 && idlib.gelisme === 2 && idlib.videoBaglantisi === 1, "aynı olay tek haberde, iki muhabir, video sayısı");
  ok(/Suriye/.test(idlib?.yer ?? "") && idlib.planda === false, "yeri ve planda olmadığı");
  ok(/nextday/.test(String(s.haberler.find((h) => bas(h).includes("حمص"))?.planda)), "planda olan işaretli");
  ok(s.haberler.some((h) => h.muhabirler[0] === "x"), "kayıtsız gönderen adıyla, numarası yok");
  ok(!("gundemdeKaynak" in idlib), "gündemi göremeyende ajans karşılaştırması yok");
  s = await arac("hatHaberleri", { yalniz: "plandaYok", saat: 120 });
  ok(s.toplamHaber === 4 && s.haberler.every((h) => h.planda === false), `planda olmayanlar süzülüyor (${s.toplamHaber})`);
  s = await arac("hatHaberleri", { ulke: "Suriye", sorgu: "الكهرباء", saat: 200 });
  ok(s.toplamHaber === 1 && bas(s.haberler[0]).includes("حلب"), "ülke ve sözcükle arama");
  s = await arac("hatHaberleri", { ulke: "Olmayan" });
  ok(s.hata === "ulkeYok", "tanınmayan ülke hata, boş liste değil");

  s = await arac("hatHaberi", { haberId: idlib.haberId });
  ok(s.gelismeler?.length === 2 && s.gelismeler[0].metin.includes("للتواصل") && s.gelismeler[0].zaman < s.gelismeler[1].zaman, "haberin gelişmeleri saat sırasıyla");
  ok(!s._ham.includes("532 111") && !s._ham.includes("kurgu.example") && s._ham.includes("[numara]") && s._ham.includes("[e-posta]"), "telefon ve e-posta modele gitmiyor");
  ok(s._ham.includes("we.tl/t-kurgu-0532111223344"), "video bağlantısı bozulmuyor");
  ok(id.mu.includes(s.plan?.muhabirId) && s.plan.metin.includes("إدلب"), "plana hazır metin ve muhabiri");

  s = await arac("hatAnalizi", { saat: 72 });
  ok(s.haber === 4 && s.plandaOlan === 1, `analiz: haber ve planda olan (${s.haber}, ${s.plandaOlan})`);
  ok(s.oncekiAyniUzunluktaDonem?.haber === 1, "önceki eşit dönemle karşılaştırma");
  ok(s.donemdeYazmayan?.length === 1 && s.donemdeYazmayan[0].ad, "dönemde yazmayan muhabir");
  ok(s.yanitsizGorunen?.length === 1 && s.yanitsizGorunen[0].metin.includes("جدول"), "yanıtsız soru; yanıtlanan ve haber sayılan listede yok");
  ok(s.muhabirler?.[0]?.haber >= 2 && s.ulkeler?.[0]?.ulke === "Suriye", "muhabir ve ülke dağılımı");
  s = await arac("hatAnalizi", { saat: 700 });
  ok(!s.oncekiAyniUzunluktaDonem && s.karsilastirma, "saklama süresini aşan önceki dönem karşılaştırılmıyor");

  s = await arac("hatMesajlari", { muhabirId: id.mu[0], saat: 48 });
  ok(s.toplam === 4 && s.mesajlar[0].zaman > s.mesajlar[3].zaman && s.mesajlar.some((m) => !m.haber), "kişinin bütün mesajları, haber olmayan da");

  // Son bakıştan beri: ilkinde 24 saat, sonra yalnız yeni gelen.
  s = await arac("hatHaberleri", { yeni: true });
  ok(s.ilkBakis && s.toplamHaber === 3, "ilk bakış son 24 saat");
  await p.evaluate(() => {
    const x = JSON.parse(localStorage.getItem("trt-planlama-hat-son-bakis"));
    for (const k in x) x[k].son = new Date(Date.now() - 3.5 * 3600_000).toISOString();
    localStorage.setItem("trt-planlama-hat-son-bakis", JSON.stringify(x));
  });
  s = await arac("hatHaberleri", { yeni: true });
  ok(!s.ilkBakis && s.toplamHaber === 1 && bas(s.haberler[0]).includes("درعا"), "ikincisinde yalnız son bakıştan sonraki");

  // Haberi muhabirin adına plana ekleme (onay kartıyla).
  await yaz("arac " + JSON.stringify({ ad: "gelismeEkle", girdi: { planId: "nd-hat", planBaslikId: "pb-hat", yer: "إدلب", metin: "قصف مدفعي", muhabirId: id.mu[0] } }));
  const kart = p.locator('[data-asistan-ileti="onay"][data-durum="bekliyor"]');
  ok((await kart.locator('[data-asistan-alan="muhabirId"]').inputValue()) === id.mu[0], "onay kartında muhabir dolu");
  await yaz("evet");
  const g = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).gelismeler.find((x) => x.metin === "قصف مدفعي"), K);
  ok(g?.onerenId === id.mu[0] && g.kaynakTuru === "muhabir", "gelişme muhabirin adına");

  // Çok mesajda sonuç geçerli ve sınırın içinde, hızlı.
  await p.evaluate(() => {
    const yer = ["إدلب", "حمص", "دمشق", "الخرطوم", "بغداد", "بيروت", "صنعاء", "طرابلس", "القاهرة", "تونس"];
    const is = ["قصف", "مظاهرة", "اجتماع", "فيضانات", "انتخابات", "مؤتمر", "اشتباكات", "مساعدات"];
    const l = Array.from({ length: 2500 }, (_, i) => ({ id: "n" + i, zaman: new Date(Date.now() - i * 900_000).toISOString(), sohbet: "g" + (i % 9), sohbetAdi: "مجموعة " + (i % 9), grup: true, numara: "9050000" + (10000 + (i % 40)), ad: "مراسل " + (i % 40), tur: "metin", metin: `${is[i % 8]} في مدينة ${yer[i % 10]} رقم ${i} وتفاصيل كثيرة حول الموضوع ${i * 7} مع شهادات من المكان`.repeat(3) }));
    localStorage.setItem("test-wa", JSON.stringify(l));
  });
  await git("#/");
  await p.keyboard.press("Control+KeyJ");
  await p.waitForTimeout(300);
  await p.click("[data-asistan-temizle]").catch(() => {});
  for (const [ad, girdi] of [["hatAnalizi", {}], ["hatHaberleri", { saat: 168 }], ["hatMesajlari", { saat: 168 }]]) {
    const t0 = Date.now();
    s = await arac(ad, girdi);
    ok(!s.bozuk && s._boy < 12000 && s._boy > 2000 && Date.now() - t0 < 6000, `${ad}: çok mesajda sonuç sığıyor (${s._boy} karakter, ${Date.now() - t0} ms)`);
  }
  ok(s.kalan > 0 && s.sonrakiAtla > 0, "kalanı ve nereden süreceği yazılı");

  // Hatanın nedeni yazılır, geçici olan bir kez kendiliğinden yeniden denenir (kullanıcı: "ulaşamıyor").
  const hata = async (m) => { await p.evaluate(() => (window.__deneme = 0)); await yaz(m); return p.locator("[data-asistan-ileti]").last().innerText(); };
  ok((await hata("hata saglayici 1")).startsWith("SORU"), "geçici hata yeniden denenince yanıt geldi");
  ok((await hata("hata sinir 9")).includes("yoğun"), "yoğunluk adıyla yazıyor");
  ok((await hata("hata saglayici 9 400")).includes("400") && (await p.evaluate(() => window.__deneme)) === 1, "geçersiz istek yeniden denenmiyor, ayrıntısı yazıyor");
  ok((await hata("hata girdi 9")).includes("girdi"), "bilinmeyen hatanın kodu yazıyor");

  // İzni olmayan birim okuyamaz.
  const baskasi = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).kisiler.find((x) => x.birim === "ekonomi" && !x.pasif && !x.yonetici)?.id, K);
  await p.evaluate((k) => { localStorage.setItem("trt-planlama-oturum", k); sessionStorage.clear(); }, baskasi);
  await git("#/");
  await p.keyboard.press("Control+KeyJ");
  await p.waitForTimeout(300);
  ok((await p.locator('[data-asistan-cip^="asCipHat"]').count()) === 0, "izni olmayanda çip yok");
  s = await arac("hatHaberleri", {});
  ok(s.hata === "yetki", "izni olmayan okuyamaz");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
