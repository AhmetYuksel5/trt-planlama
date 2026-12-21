// Yönetim salonu (kullanıcı: yöneticinin sayfası lüks, elit, sakin; kalabalık menü ve iş akışı ayrıntısı yok,
// karar bekleyen yok: kararlar toplantıda; planların, içeriklerin ve raporların son hali, personelin performansı,
// küçük bir tuşla talimat; açık ve koyu ton cihaza göre; Arapça başlık sade Kufi).
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 }, colorScheme: "light" });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const gir = async (yol, kim = "yo1", dil = "tr") => {
    await p.goto(B);
    await p.evaluate(([k, d]) => { localStorage.setItem("trt-planlama-oturum", k); localStorage.setItem("trt-planlama-dil", d); }, [kim, dil]);
    await p.goto("about:blank");
    await p.goto(B + yol);
    await p.waitForTimeout(1300);
  };
  await p.goto(B);
  await p.evaluate(() => localStorage.clear());

  // 1. Özet: karşılama, tek cümle, dört sayı, bölümler; karar ve iş akışı yok.
  await gir("#/");
  ok((await p.locator('[data-salon="ozet"]').count()) === 1, "Input müdürünün ana sayfası salon");
  // Karşılama ve cümle yok (kullanıcı: göz hap bilgiye gitsin); başlık yalnız ekran okuyucuya.
  ok((await p.locator(".sl-manset, [data-sl-cumle]").count()) === 0 && (await p.locator(".sl-bas h1.gizli-metin").count()) === 1, "karşılama ve cümle yok");
  ok((await p.locator("[data-sl-serit] button.sl-sayi").count()) === 4, "dört sayı tek şeritte, basılabilir");
  for (const x of ["planlar", "icerikler", "ekip", "raporlar"]) ok((await p.locator(`[data-sl-bolum="${x}"]`).count()) === 1, `bölüm: ${x}`);
  ok((await p.locator("[data-sl-baslik]").count()) >= 2, "yarının başlıkları: " + (await p.locator("[data-sl-baslik]").count()));
  ok((await p.locator("[data-sl-icerik]").count()) >= 1, "yayına giren içerik kartları");
  ok((await p.locator("[data-sl-ilk-bes] .sl-kisiler li").count()) >= 1, "ayın en çok iş bitirenleri");
  ok((await p.locator("[data-sl-rapor]").count()) === 3, "üç rapor kapağı");
  const metin = await p.locator("[data-salon]").innerText();
  ok(!/karar bekliyor|gecikme var|geciken|Görüş yaz|Reddet/i.test(metin), "karar bekleyen, gecikme, ön inceleme yok");
  ok((await p.locator("[data-salon] [data-oneri-ekle], [data-salon] [data-oneri-hizli-ret], [data-salon] [data-kp-istasyon]").count()) === 0, "karar düğmesi ve üretim hattı yok");
  const kufi = await p.locator("[data-sl-baslik] .icerik").first().evaluate((e) => getComputedStyle(e).fontFamily);
  ok(/Noto Kufi Arabic/.test(kufi) && !/Reem/.test(kufi), "Arapça başlık sade Kufi");

  // 1b. Sayıya basınca pencere: yumuşak açılır, sağ üstte çarpı, kibarca kapanır.
  for (const id of ["yayin", "teslim", "oneri", "sahada"]) {
    await p.locator(`[data-sl-sayi="${id}"]`).click();
    await p.waitForTimeout(450);
    const pen = p.locator("dialog[open][data-sl-pencere]");
    ok((await pen.count()) === 1 && (await pen.locator(".sl-pencere-baslik").innerText()).length > 0, `${id}: pencere açıldı`);
    const anim = await pen.locator(".sl-pencere-ic").evaluate((e) => getComputedStyle(e).animationName);
    ok(anim === "sl-gir", `${id}: açılışta solarak giriş (${anim})`);
    if (id === "yayin") ok((await pen.locator(".sl-gunler li").count()) === 7, "yayın penceresinde yedi gün");
    if (id === "teslim" || id === "oneri") ok((await pen.locator(".sl-kiyas-satir").count()) === 5, `${id}: 7 ve 30 gün kıyası`);
    const kapat = pen.locator("[data-sl-kapat]");
    const kutu = await kapat.boundingBox(), ic = await pen.locator(".sl-pencere-ic").boundingBox();
    ok(kutu.x + kutu.width > ic.x + ic.width - 70 && kutu.y < ic.y + 40 && kutu.width >= 44, `${id}: çarpı sağ üstte, 44 piksel`);
    await kapat.click();
    await p.waitForTimeout(60);
    ok((await p.locator("dialog[data-sl-pencere].kapaniyor").count()) === 1, `${id}: kapanırken soluyor`);
    await p.waitForTimeout(400);
    ok((await p.locator("dialog[data-sl-pencere]").count()) === 0, `${id}: kapandı`);
  }
  await p.locator('[data-sl-sayi="oneri"]').click(); await p.waitForTimeout(400);
  await p.keyboard.press("Escape"); await p.waitForTimeout(450);
  ok((await p.locator("dialog[data-sl-pencere]").count()) === 0, "Esc de kibarca kapatır");

  // 2. Menü: beş bölüm; iş sayfaları menüde değil.
  ok((await p.locator('[data-birim-menusu="yonetim"]').count()) === 1, "yöneticinin menüsü");
  const yollar = await p.locator("#ana-menu a[href^='#/']").evaluateAll((l) => l.map((a) => a.getAttribute("href")));
  ok(["#/ana", "#/salon/planlar", "#/salon/icerikler", "#/salon/ekip", "#/salon/raporlar"].every((y) => yollar.includes(y)), "menüde Özet, Planlar, İçerikler, Ekip, Raporlar");
  ok(yollar.includes("#/salon/takvim"), "menüde yönetici takvimi (kullanıcı: yöneticinin en önemli takip yeri)");
  ok(!yollar.some((y) => ["#/nextday", "#/haftalik", "#/uretim", "#/hareketler", "#/oneriler", "#/posta", "#/gorevler"].includes(y)), "menüde iş sayfaları yok: " + yollar.join(" "));
  const ray = await p.locator("#ana-menu").evaluate((e) => getComputedStyle(e).backgroundColor);
  ok(ray === "rgb(15, 30, 58)", "menü lacivert: " + ray);

  // 3. Açık ve koyu ton cihaza göre.
  const zemin = () => p.locator(".uygulama > .ana").evaluate((e) => getComputedStyle(e).backgroundColor);
  ok((await zemin()) === "rgb(246, 243, 236)", "açık kipte fildişi");
  await p.emulateMedia({ colorScheme: "dark" });
  await p.waitForTimeout(200);
  ok((await zemin()) === "rgb(10, 19, 36)", "koyu kipte gece");
  await p.emulateMedia({ colorScheme: "light" });

  // 4. Talimat: küçük tuş, pencerede form.
  await p.locator(".sl-bas [data-talimat-ac]").click();
  await p.waitForTimeout(400);
  ok((await p.locator("dialog[open] [data-talimat-ver]").count()) === 1, "Talimat tuşu formu pencerede açar");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  ok((await p.locator("[data-sl-talimatlar] li").count()) >= 1, "talimatların sonucu tek sözcükle");

  // 5. Planlar: kurumun belgesi, son haliyle.
  await p.locator('[data-sl-oku="yarin"]').click();
  await p.waitForTimeout(900);
  ok(/#\/salon\/planlar\/yarin/.test(p.url()), "Planı oku belgeye götürür");
  ok((await p.locator('[data-sl-kagit="yarin"] .cikti').count()) >= 1, "yarının planı belge olarak");
  const kagit = await p.locator("[data-sl-kagit]").evaluate((e) => getComputedStyle(e).backgroundColor);
  await p.emulateMedia({ colorScheme: "dark" });
  await p.waitForTimeout(200);
  ok((await p.locator("[data-sl-kagit]").evaluate((e) => getComputedStyle(e).backgroundColor)) === kagit && kagit === "rgb(255, 255, 255)", "belge koyu kipte de kâğıt");
  await p.emulateMedia({ colorScheme: "light" });
  await p.locator('[data-sl-sekme="hafta"]').click();
  await p.waitForTimeout(600);
  ok((await p.locator('[data-sl-kagit="hafta"]').count()) === 1, "Weekly sekmesi");
  ok((await p.locator("#ana-menu a.acik").getAttribute("href")) === "#/salon/planlar", "menüde Planlar seçili");

  // 6. İçerikler, Ekip, Raporlar
  await gir("#/salon/icerikler");
  ok((await p.locator("[data-sl-gun]").count()) >= 1 && (await p.locator("[data-sl-icerik]").count()) >= 1, "içerikler gün gün");
  // Kapak doğrudan videoyu, yazı doğrudan paketin bilgilerini açar (kullanıcı: ara sayfa değil, bilgi videosuz).
  const adres = p.url();
  await p.locator("[data-sl-icerik-video]").first().click(); await p.waitForTimeout(600);
  ok((await p.locator("dialog[open] [data-sl-p-video] [data-vitrin-oynatici]").count()) === 1 && p.url() === adres, "kapak videoyu pencerede oynatır, sayfa değişmez");
  await p.locator("[data-sl-kapat]").click(); await p.waitForTimeout(450);
  await p.locator("[data-sl-icerik-bilgi]").first().click(); await p.waitForTimeout(600);
  ok((await p.locator("dialog[open] [data-sl-p-bilgi]").count()) === 1 && (await p.locator("dialog[open] [data-pk-video]").count()) === 0 && p.url() === adres, "yazı paketin bilgilerini videosuz açar");
  await p.locator("[data-sl-kapat]").click(); await p.waitForTimeout(450);
  await gir("#/salon/ekip");
  ok((await p.locator("[data-sl-ekip-satir]").count()) >= 3, "ekibin ay tablosu: " + (await p.locator("[data-sl-ekip-satir]").count()));
  ok((await p.locator("[data-sl-cizgi] svg polyline").count()) === 2, "son 8 haftanın çizgisi");
  // Ekip: önce dış, sonra iç muhabirler; satır kişinin performans bölümünü açar; bu ay işi olmayanlar katlı.
  const gruplar = await p.locator("[data-sl-ekip-tablo]").evaluateAll((l) => l.map((e) => e.getAttribute("data-sl-ekip-tablo")));
  ok(gruplar[0] === "dis", "önce dış muhabirler: " + gruplar.join());
  ok(await p.locator("[data-sl-ekip-bos]").evaluateAll((l) => l.every((e) => !e.open)), "işi olmayanlar katlı");
  const ilk = p.locator('[data-sl-ekip-tablo="dis"] > [data-sl-ekip-satir]').first();
  const kim = await ilk.getAttribute("data-sl-ekip-satir");
  await ilk.click(); await p.waitForTimeout(900);
  ok(p.url().endsWith(`#/muhabirler/${kim}/rapor`) && (await p.locator(`[data-muhabir-sayfasi="${kim}"] [data-ms-kutu="rapor"][aria-selected="true"]`).count()) === 1, "satır kişinin performansını açar");
  await p.goBack(); await p.waitForTimeout(700);
  ok(p.url().endsWith("#/salon/ekip"), "geri Ekip'e döner");
  // Haber masası (kullanıcı: en büyük masa, yöneticiye özel sade sayfa): Özet'in Masalar'ında en başta, dört alan.
  await gir("#/");
  ok((await p.locator('[data-sl-masa]').first().getAttribute("data-sl-masa")) === "haber", "Masalar'da önce Haber masası");
  await gir("#/salon/haber");
  ok((await p.locator("[data-hm-kutu]").count()) === 4 && (await p.locator('[data-hm-kutu][aria-selected="true"]').count()) === 1, "Haber masasının dört alanı");
  const hmIlk = p.locator("[data-hm-icerik]").first();
  ok((await hmIlk.count()) === 1 && (await hmIlk.getAttribute("href")).startsWith("#/paketler/"), "alanın paketleri, paket sayfasına bağlı");
  await p.locator('[data-hm-kutu="yayinda"]').click(); await p.waitForTimeout(500);
  ok(p.url().endsWith("#/salon/haber/yayinda") && (await p.locator('[data-hm-liste="yayinda"], .sl-bos').count()) >= 1, "alan adreste");
  // Görünüm birliği: masa sayfası da salonun temasında, başlık görünür.
  await gir("#/ekonomi");
  ok((await p.locator(".uygulama.salon-sayfasi").count()) === 1 && (await p.locator(".sayfa-basi h1").isVisible()), "masa sayfası salonun dilinde, başlık görünür");
  await gir("#/salon/raporlar");
  ok((await p.locator("[data-sl-rapor]").count()) >= 4, "rapor kapakları");
  ok((await p.locator("[data-sl-rapor]").first().getAttribute("href")).startsWith("#/oneri-raporu/"), "kapak raporu açar");

  // Output müdürü (kullanıcı: Haber masası Output'u doğrudan ilgilendiriyor; muhabirleri de görsün): Output düğümündeki yönetici.
  await p.evaluate(() => {
    const k = "trt-planlama-v25"; const d = JSON.parse(localStorage.getItem(k));
    d.kisiler = d.kisiler.map((x) => (x.id === "ou1" ? { ...x, birim: "bOutput", rol: "yonetici" } : x));
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
  });
  await gir("#/", "ou1");
  ok((await p.locator('[data-sl-masa="haber"]').count()) === 1, "Output müdürü Haber masasını görür");
  ok((await p.locator('[data-sl-bolum="ekip"]').count()) === 1, "Output müdürü Özet'te Ekip'i görür");
  await gir("#/salon/haber", "ou1");
  ok((await p.locator("[data-hm-kutu]").count()) === 4, "Output müdürü Haber masası sayfasında");
  await gir("#/salon/ekip", "ou1");
  ok((await p.locator("[data-sl-ekip-satir]").count()) >= 3, "Output müdürü muhabirleri görür");
  const ouKim = await p.locator("[data-sl-ekip-satir]").first().getAttribute("data-sl-ekip-satir");
  await gir(`#/muhabirler/${ouKim}/rapor`, "ou1");
  ok((await p.locator(`[data-muhabir-sayfasi="${ouKim}"] [data-ms-kutu="rapor"]`).count()) === 1, "Output müdürü muhabirin performansını açar");

  // 7. Program müdürü: kendi kapsamı (masa), planlar ve muhabirler yok.
  await gir("#/", "yo2");
  ok((await p.locator('[data-salon="ozet"]').count()) === 1, "Program müdürü salonda");
  ok((await p.locator('[data-sl-masa="program"]').count()) === 1 && (await p.locator('[data-sl-bolum="planlar"], [data-sl-bolum="ekip"]').count()) === 0, "Program müdüründe masa var, plan ve ekip yok");

  // 8. Kademedeki tam yönetici: hesap sayfaları menünün altında.
  await gir("#/", "yo3");
  ok((await p.locator('[data-salon="ozet"]').count()) === 1, "tam yönetici salonda");
  const y3 = await p.locator("#ana-menu a[href^='#/']").evaluateAll((l) => l.map((a) => a.getAttribute("href")));
  ok(y3.includes("#/organizasyon") && y3.includes("#/salon/planlar"), "tam yöneticinin hesap sayfaları Yönetim'de");

  // 9. Eski tasarımda eski panel.
  await p.evaluate(() => localStorage.setItem("trt-planlama-tasarim", "eski"));
  await gir("#/");
  ok((await p.locator("[data-salon]").count()) === 0 && (await p.locator(".birim-kartlari").count()) === 1, "eski tasarımda eski panel");
  await p.evaluate(() => localStorage.removeItem("trt-planlama-tasarim"));

  // 10. Telefon: alt çubukta salonun sekmeleri, 390 pikselde taşma yok, Arapçada da.
  await p.setViewportSize({ width: 390, height: 844 });
  for (const dil of ["tr", "ar"]) {
    for (const yol of ["#/", "#/salon/planlar", "#/salon/takvim", "#/salon/icerikler", "#/salon/ekip", "#/salon/raporlar"]) {
      await gir(yol, "yo1", dil);
      const tasma = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      ok(tasma <= 0, `390px taşma yok (${dil} ${yol}): ${tasma}`);
    }
    const sekmeler = await p.locator(".alt-cubuk a").evaluateAll((l) => l.map((a) => a.getAttribute("href")));
    ok(sekmeler.join(" ") === "#/ #/salon/takvim #/salon/planlar #/salon/icerikler", `alt çubukta salonun sekmeleri (${dil}): ` + sekmeler.join(" "));
    const kucuk = await p.locator(".salon a:visible, .salon button:visible").evaluateAll((l) => l.filter((e) => e.getBoundingClientRect().height < 43.5 && !e.closest(".sl-icerik, .sl-rapor")).map((e) => e.className + ":" + Math.round(e.getBoundingClientRect().height)));
    ok(kucuk.length === 0, `dokunma hedefleri 44 piksel (${dil}): ` + kucuk.slice(0, 4).join(" "));
  }
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
