// Üretim aşamaları postadan (eylemler.ts → postaMetniniIsle, postaVideosunuIsle, postaSlugunuIsle; kullanıcı:
// planlama dışında kimse sistemi kullanmasa da aşamalar kayda geçsin, otomatik kayıt kimseye sayılmasın).
// Muhabirin postasındaki mukaddime/metin/stand ilgili kontrole düşer; video gelince bekleyen kontroller "posta
// yoluyla" geçilir; yazışmadaki slug (Media Manager) paketi tamamlar, plandaysa postanın günüyle yayınlandı.
// Plana girmemiş stok ve özel yayın paketine dokunulmaz. Aşama kutusunda "Posta yoluyla · otomatik", süre yok. Adlar kurgu.
// Postadan video/slug askıda (postaVideo.ts → postaVideoSlugAcik): bu test kuralı anahtarı açarak sınar.
const { chromium } = require(process.env.PW);
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
const once = (gun) => new Date(Date.now() - gun * 86400000).toISOString();
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (x) => x.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(800); };
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const paket = async (id) => (await veri()).paketler.find((x) => x.id === id);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-posta-video-slug", "ac"); });
  await git("#/posta");
  const KONU = "تكليف تقرير | الصيادون في غزة يعودون إلى البحر";
  const KONU_S = "تكليف تقرير | مهرجان الزيتون السنوي في القرى الجبلية";
  const KONU_T = "تكليف تقرير | سوق الكتب القديمة في وسط المدينة";
  const kur = await p.evaluate(([k, konu, konuS, konuT, o2]) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.kisiler = d.kisiler.map((x) => (x.id === "mu1" ? { ...x, eposta: "birinci.muhabir@kurgu.example", kurumEposta: undefined, kisiselEposta: undefined } : x));
    const kb = d.paketler.find((x) => x.id === "p-kudus");
    const metin = kb.uretim && kb.adim;
    d.paketler = d.paketler.map((x) =>
      x.id === "p-kudus"
        ? { ...x, muhabirId: "mu1", durum: "uretimde", adim: "metin", parcalar: [], video: undefined, slug: undefined, yayinlandi: undefined, postaIle: undefined, takdirBildirimi: { zaman: o2, kisiId: "pl2", konu }, uretim: { ...x.uretim, parca: { ...x.uretim.parca, stand: true, gfx: false } } }
        : x,
    );
    const sablon0 = d.paketler.find((x) => x.durum === "onaylandi" && !x.ozelId && !x.masaTakibi);
    const sablon = { ...sablon0, uretim: undefined, adim: undefined, parcalar: undefined, video: undefined, isaret: undefined, stok: undefined, planId: kb.planId };
    d.paketler.unshift(
      { ...sablon, id: "pa-sade", muhabirId: "mu1", baslik: "مهرجان الزيتون السنوي في القرى الجبلية", slug: undefined, yayinlandi: undefined, takdirBildirimi: { zaman: o2, kisiId: "pl2", konu: konuS } },
      { ...sablon, id: "pa-stok", muhabirId: "mu1", planId: undefined, planBaslikId: undefined, stok: true, baslik: "سوق الكتب القديمة في وسط المدينة", slug: undefined, yayinlandi: undefined, takdirBildirimi: { zaman: o2, kisiId: "pl2", konu: konuT } },
    );
    d.planlar = d.planlar.map((x) => ({ ...x, hazirPaketler: x.hazirPaketler.filter((y) => y !== "pa-stok") }));
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { metin, planId: kb.planId, sadePlan: sablon.planId };
  }, [K, KONU, KONU_S, KONU_T, once(2)]);

  let sira = 0;
  const posta = (kimden, kimdenAd, konu, metin, gun = 0) => ({ kimden, kimdenAd, konu, metin, zaman: once(gun), mesajKimligi: `<pa-${++sira}@kurgu.example>` });
  const cek = async (m) => {
    await p.evaluate((x) => { window.__postaCek = () => x; }, m);
    await p.goto(B + "#/oneriler"); await p.waitForTimeout(300);
    await p.goto(B + "#/posta"); await p.waitForTimeout(600);
    await p.locator("[data-posta-cek]").click();
    await p.waitForTimeout(900);
  };
  const MU = "birinci.muhabir@kurgu.example";

  // 1) Metin postası: üç parça kontrole düşer, postadan işaretli.
  await cek([posta(MU, "Kurgu Muhabir", `RE: ${KONU}`, "مرحبا\n\nالمقدمة //\nيعود الصيادون في غزة إلى البحر رغم المخاطر المتزايدة يومياً.\n\nالنص:\nفي ميناء غزة يستعد الصيادون للخروج فجراً.\nSOT – صياد\nنخرج كل يوم رغم الخطر.\n\nستاند //\nمن هنا من ميناء غزة يبدأ يوم الصيادين قبل شروق الشمس.\n\nتحياتي", 0.5)]);
  let x = await paket("p-kudus");
  const turler = (x.parcalar ?? []).map((y) => `${y.tur}:${y.asama}:${y.posta ? "p" : ""}`).join();
  ok(turler === "intro:newsdesk:p,metin:newsdesk:p,stand:newsdesk:p", "üç parça kontrole, postadan: " + turler);
  ok((x.parcalar ?? []).find((y) => y.tur === "metin")?.metin.includes("نخرج كل يوم"), "metin röportajı içinde taşıyor");
  ok(x.adim === "metin" && x.durum === "uretimde", "durak değişmedi");
  let d = await veri();
  ok(d.hareketler.filter((h) => h.paketId === "p-kudus" && h.tip === "parcaGeldi" && h.veri?.posta === "1" && h.kisiId === "mu1").length === 3, "parça hareketleri muhabirin adıyla, posta işaretli");

  await git("#/paketler/p-kudus/yapim");
  ok((await p.locator('[data-parca-posta="geldi"]').count()) === 3, "parça kartlarında Postadan işareti");

  // 2) Aynı metin yeniden: çift parça yok.
  await cek([posta(MU, "Kurgu Muhabir", `RE: ${KONU}`, "المقدمة:\nنسخة ثانية من المقدمة لا يجب أن تضاف مرة أخرى أبداً.", 0.4)]);
  ok((await paket("p-kudus")).parcalar.length === 3, "kontroldeki parça ikinci postayla çoğalmaz");

  // 3) Video: kontroller posta yoluyla geçilir, durak ilerler.
  await cek([posta(MU, "Kurgu Muhabir", `RE: ${KONU}`, "رابط التقرير https://we.tl/t-pa-video", 0.3)]);
  x = await paket("p-kudus");
  ok(x.video === "https://we.tl/t-pa-video" && x.adim !== "metin", "video aşamada, metin durağı geçildi (" + x.adim + ")");
  ok(x.parcalar.every((y) => y.asama === "tamam" && y.posta?.gecti), "bekleyen kontroller posta yoluyla geçti");
  ok(!!x.postaIle?.metin, "metin aşaması posta işaretli");
  d = await veri();
  ok(d.hareketler.some((h) => h.paketId === "p-kudus" && h.tip === "postaIleGecti" && h.kisiId === "sistem"), "geçiş hareketi sistemin adıyla");

  await git("#/paketler/p-kudus/yapim");
  ok((await p.locator('[data-asama-kutu="metin"] [data-asama-posta-rozet]').count()) === 1, "süren pakette metin kutusunda posta rozeti, süre yerine");
  await p.locator('[data-asama-kutu="metin"] .asama-kutu-bas').click();
  await p.waitForTimeout(300);
  ok((await p.locator('[data-asama-posta="metin"]').count()) === 1, "metin kutusunda Posta yoluyla · otomatik");

  // 4) Slug (Media Manager): tamamlandı, postanın günüyle yayınlandı.
  // Slug yayın saatini ve gününü taşıyor (…-1200-DD): yayın günü ondan.
  const gun = await p.evaluate((z) => { const t = new Date(z); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; }, once(0.1));
  await cek([posta("media.manager@kurgu.example", "Kurgu Media", `RE: ${KONU}`, `تم\n\ngaza-fishermen-pkg-km-1200-${gun.slice(8)}\n\nشكرا`, 0.1)]);
  x = await paket("p-kudus");
  ok(x.slug === `GAZA-FISHERMEN-PKG-KM-1200-${gun.slice(8)}`, "slug büyük harfle yazıldı: " + x.slug);
  ok(x.durum === "tamamlandi" && !x.adim && !x.hazirlaniyor && x.yayinaHazir?.kisiId === "sistem", "üretim tamamlandı, yayına hazır (sistem)");
  ok(x.yayinlandi?.tarih === gun && x.yayinlandi?.planId === kur.planId, "slug'daki günle yayınlandı");
  ok(!!x.postaIle?.videoKontrol || Object.keys(x.postaIle ?? {}).length >= 2, "kalan aşamalar posta işaretli: " + Object.keys(x.postaIle ?? {}));
  d = await veri();
  ok(d.hareketler.some((h) => h.paketId === "p-kudus" && h.tip === "postaIleTamamlandi" && h.veri?.kod === x.slug && h.kisiId === "sistem"), "tamamlanma hareketi");

  // 5) Paket sayfasının yapım dosyasında rozet; süre yok.
  await git("#/paketler/p-kudus/yapim");
  ok((await p.locator("[data-bp-posta-not]").count()) === 1, "biten pakette Posta yoluyla · otomatik satırı");

  // 6) Balonsuz plan paketi: slug gelince tamamlandı ve yayınlandı. Plana girmemiş stok: stokta kalır.
  await cek([
    posta("media.manager@kurgu.example", "Kurgu Media", `RE: ${KONU_S}`, "olive-festival-pkg-km", 0.05),
    posta("media.manager@kurgu.example", "Kurgu Media", `RE: ${KONU_T}`, "Slug: old-books-pkg-km", 0.04),
  ]);
  const s = await paket("pa-sade");
  ok(s.durum === "tamamlandi" && s.slug === "OLIVE-FESTIVAL-PKG-KM" && s.yayinlandi?.planId === kur.sadePlan, "balonsuz plan paketi tamamlandı, yayınlandı");
  const t = await paket("pa-stok");
  // Slug bilgisi yazılır (kullanıcı: yazışmada görünen slug çekilsin), kapanış ve yayın plana girince (karıştırma).
  ok(t.durum === "onaylandi" && t.slug === "OLD-BOOKS-PKG-KM" && !t.yayinlandi && !t.postaIle, "plana girmemiş stok paketine yalnız slug yazılır, kapanmaz ve yayınlanmaz");

  // 7) Geçmiş postalar (işlenmeden kayıtta duran): Posta'daki düğme önce sayar, onayla işler. Liste postası
  // (birden çok slug) ve planlamanın yazdığı slug kapatmaz; slug kayıttaki paketinkiyle aynıysa konu aranmaz.
  await p.evaluate(([k, o]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const sablon = d.paketler.find((x) => x.id === "pa-sade");
    d.paketler.unshift(
      { ...sablon, id: "pa-eski", baslik: "افتتاح مكتبة عامة جديدة في المدينة القديمة", durum: "onaylandi", slug: "LIBRARY-OPEN-PKG-KM-1200-19", yayinlandi: undefined, postaIle: undefined, takdirBildirimi: undefined },
      { ...sablon, id: "pa-liste", baslik: "سباق الدراجات الهوائية في الضاحية الشمالية", durum: "onaylandi", slug: undefined, yayinlandi: undefined, postaIle: undefined, takdirBildirimi: { zaman: o, kisiId: "pl2", konu: "تكليف تقرير | سباق الدراجات الهوائية في الضاحية الشمالية" } },
    );
    const pl = d.kisiler.find((x) => x.id === "pl2");
    pl.eposta = "planlama.iki@kurgu.example";
    const m = (id, kimden, konu, metin) => ({ id, konuKimligi: id, kimden, konu, metin, tamMetin: metin, zaman: o, ekler: [], kaynak: "iceAktarma" });
    d.postaMesajlari = [
      m("pm-g1", "media.manager@kurgu.example", "RE: موضوع آخر تماماً", "library-open-pkg-km-1200-19"),
      m("pm-g2", "newsdesk.kurgu@kurgu.example", "RE: تكليف تقرير | سباق الدراجات الهوائية في الضاحية الشمالية", "bike-race-pkg-km-1200-19\nother-story-pkg-ab-1300-19"),
      m("pm-g3", "planlama.iki@kurgu.example", "RE: تكليف تقرير | سباق الدراجات الهوائية في الضاحية الشمالية", "bike-race-pkg-km-1200-19"),
      ...d.postaMesajlari,
    ];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K, once(1)]);
  let soru = "";
  p.removeAllListeners("dialog");
  p.on("dialog", (x) => { soru = x.message(); x.accept(); });
  await git("#/posta");
  await p.locator("[data-posta-asama-isle]").click();
  await p.waitForTimeout(800);
  ok(/ 1[ .]|: 1\b|\b1\b/.test(soru), "onay penceresinde sayı (1): " + soru.slice(0, 80));
  const e1 = await paket("pa-eski"), e2 = await paket("pa-liste");
  ok(e1.durum === "tamamlandi" && !!e1.postaIle?.slug && e1.yayinlandi?.tarih?.endsWith("-19"), "slug kayıttaki paket konu tutmadan kapandı, yayın günü slug'dan");
  ok(e2.durum === "onaylandi" && !e2.slug, "liste postası ve planlamanın slug'ı kapatmadı");
  await p.locator("[data-posta-asama-isle]").click();
  await p.waitForTimeout(500);
  ok(/\b0\b/.test(soru), "ikinci kez: işlenecek yok");

  // 7b) Konusu hiçbir görev postasına uymayan Newsdesk postasındaki slug, muhabir kodu ve günü tutsa da yazılmaz.
  const kodlu = await p.evaluate(([k]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const sablon = d.paketler.find((x) => x.id === "pa-sade");
    const plan = d.planlar.find((x) => x.id === sablon.planId);
    const kod = d.kisiler.find((x) => x.id === "mu1").kisaltma.toUpperCase();
    const yeni = { ...sablon, durum: "onaylandi", slug: undefined, yayinlandi: undefined, postaIle: undefined, takdirBildirimi: undefined, olusturma: new Date().toISOString(), gorevZamani: new Date(Date.now() - 864e5).toISOString() };
    d.paketler.unshift(
      { ...yeni, id: "pa-kod", baslik: "عاصفة بحرية تضرب الساحل" },
      { ...yeni, id: "pa-kod-eski", baslik: "تقرير قديم عن الساحل", planId: sablon.planId, olusturma: "2026-11-01T09:00:00.000Z" },
    );
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { kod, gun: plan.tarih.slice(8) };
  }, [K]);
  await cek([posta("newsdesk.kurgu@kurgu.example", "Newsdesk", "سلاغ اليوم", `sea-storm-pkg-${kodlu.kod.toLowerCase()}-1200-${kodlu.gun}`, 0.05)]);
  const pk = await paket("pa-kod"), pe = await paket("pa-kod-eski");
  // Kod+gün kuralı kaldırıldı (kullanıcı: tahmin kuralları sağlıklı değil): yazışma dışındaki slug yazılmaz.
  ok(!pk.slug && pk.durum !== "tamamlandi", "görev yazışması dışındaki slug yazılmaz (kod+gün yok)");
  ok(!pe.slug, "eski paket de yazılmaz");
  await cek([posta("newsdesk.kurgu@kurgu.example", "Newsdesk", "سلاغ آخر", `night-market-pkg-zzq-1200-${kodlu.gun}`, 0.04)]);
  ok(!(await veri()).paketler.some((x) => x.slug?.startsWith("NIGHT-MARKET")), "kodu kimseye uymayan slug yazılmaz");

  // 7d) Slug postasındaki video bağlantısı (kullanıcı: görevlendirilen raporun video linkinin bulunduğu mailler):
  // konu tutmasa da bağlantı paketin videosuysa slug o pakete; bağlantı iki pakette varsa yazılmaz.
  await p.evaluate(([k]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const s = d.paketler.find((x) => x.id === "pa-kod");
    const y = { ...s, slug: undefined, durum: "onaylandi", postaIle: undefined, yayinlandi: undefined, ekVideolar: undefined };
    d.paketler.unshift(
      { ...y, id: "pa-link", video: "https://we.tl/t-kurgu-baglanti" },
      { ...y, id: "pa-cift1", video: "https://we.tl/t-kurgu-cift" },
      { ...y, id: "pa-cift2", video: undefined, ekVideolar: [{ url: "https://we.tl/t-kurgu-cift", zaman: new Date().toISOString() }] },
    );
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K]);
  await cek([posta("media.manager@kurgu.example", "Media Manager", "FW: مواد اليوم", "desert-wind-pkg-km-1200-21\n\n-----Original Message-----\nالرابط: https://we.tl/t-kurgu-baglanti", 0.02)]);
  const pl = await paket("pa-link");
  ok(pl.slug === "DESERT-WIND-PKG-KM-1200-21" && pl.durum === "tamamlandi", "alıntıdaki video bağlantısıyla slug yazıldı, paket tamamlandı: " + pl.slug + " " + pl.durum);
  await cek([posta("media.manager@kurgu.example", "Media Manager", "FW: مواد أخرى", "twin-story-pkg-km-1300-21\nhttps://we.tl/t-kurgu-cift", 0.015)]);
  ok(!(await paket("pa-cift1")).slug && !(await paket("pa-cift2")).slug, "bağlantı iki pakette: yazılmaz");

  // 7c) Anahtar kapalı (varsayılan): yazışma dışı slug işlenmez; video tarama penceresi gizli.
  await p.evaluate(() => localStorage.removeItem("trt-planlama-posta-video-slug"));
  await p.evaluate(([k]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const s = d.paketler.find((x) => x.id === "pa-kod");
    d.paketler.unshift({ ...s, id: "pa-askida", slug: undefined, durum: "onaylandi", postaIle: undefined, yayinlandi: undefined });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K]);
  await cek([posta("newsdesk.kurgu@kurgu.example", "Newsdesk", "سلاغ معلق", `river-flood-pkg-${kodlu.kod.toLowerCase()}-1200-${kodlu.gun}`, 0.03)]);
  ok(!(await paket("pa-askida")).slug, "askıdayken slug yazılmaz");
  // Geçmiş aşama işleme yeni kurallarla açık (kullanıcı: eski paketlere de uygulansın); video tarama penceresi askıda.
  ok((await p.locator("[data-posta-video-tara]").count()) === 0 && (await p.locator("[data-posta-asama-isle]").count()) === 1, "video tarama gizli, aşama işleme açık");

  // 8) 390 piksel taşma yok.
  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((l) => localStorage.setItem("trt-planlama-dil", l), dil);
    await git("#/paketler/p-kudus/yapim");
    ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) === 0, `390 taşma yok (${dil})`);
  }
  ok(!hatalar.length, "hata yok: " + hatalar.join(" | "));
  console.log(`posta-asamalar: ${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
