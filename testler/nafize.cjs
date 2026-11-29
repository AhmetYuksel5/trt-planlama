// Nafize (kullanıcı): canlı yayın bölümünde "Nafize ekle"; "مباشر"da görünmez, seçilen başlığın gelişmelerinin
// altında "نافذة / نوافذ" başlığıyla; başlangıç ve bitiş, birden çok sunucu, konuk ad ve sıfat ayrı; her bilgi
// kalın etiketiyle kendi satırında (belge ve çıktı); birkaç saat tek formda; eski biçimli kayıt da okunur.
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
  p.on("dialog", (x) => x.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1100); };
  const oku = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-tasarim", "eski"); localStorage.setItem("trt-planlama-nd-gorunum", "klasik"); });
  await git("#/oneriler");
  const ids = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const plan = [...d.planlar].sort((a, c) => c.tarih.localeCompare(a.tarih))[0];
    plan.durum = "taslak";
    plan.nafizeler = [];
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
    return { plan: plan.id, pb: plan.basliklar[1].id };
  }, K);

  await git(`#/nextday/${ids.plan}`);
  await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  ok(await p.evaluate(() => [...document.querySelectorAll("[data-nafize-ekle]")].every((e) => e.closest("[data-plan-baslik]"))), "üstteki canlı yayın bölümünde Nafize ekle yok");
  const dugme = p.locator(`[data-plan-baslik="${ids.pb}"] [data-nafize-ekle] button`).first();
  ok((await dugme.count()) === 1, "başlığın canlı kutusunda Nafize ekle");
  await dugme.click();
  const f = p.locator("dialog[open] [data-nafize-formu]");
  ok(!(await f.locator("[data-nafize-baslik]").isVisible()), "başlıktan açılınca başlık sorulmuyor");
  const gruplar = await f.locator("[data-nafize-sunucu] optgroup").evaluateAll((g) => g.map((x) => x.querySelectorAll("option").length));
  ok(gruplar.length === 2 && gruplar.every((n) => n > 0), "sunucu seçiminde sunucular ve muhabirler (" + gruplar + ")");
  const s0 = f.locator("[data-nafize-satir='0']");
  await s0.locator("[data-nafize-saat-girdi]").fill("8");
  await s0.locator("[data-nafize-bitis-girdi]").fill("0900");
  await s0.locator("[data-nafize-yer]").fill("استوديو الدوحة");
  await s0.locator("[data-nafize-sunucu-ad]").first().fill("سامر خليل");
  await s0.locator("[data-nafize-sunucu-ekle]").click();
  await s0.locator("[data-nafize-sunucu]").nth(1).selectOption({ index: 1 });
  await s0.locator("[data-nafize-konuk-ad]").first().fill("محمد علي");
  await s0.locator("[data-nafize-konuk-unvan]").first().fill("محلل سياسي");
  await s0.locator("[data-nafize-konuk-ekle]").click();
  await s0.locator("[data-nafize-konuk-ad]").nth(1).fill("أحمد حسن");
  await f.locator("[data-nafize-satir-ekle]").click();
  const s1 = f.locator("[data-nafize-satir='1']");
  await s1.locator("[data-nafize-saat-girdi]").fill("1130");
  await s1.locator("[data-nafize-konuk-ad]").first().fill("ليلى سعيد");
  await s1.locator("[data-nafize-konuk-unvan]").first().fill("وزيرة");
  // Birden çok muhabir (kullanıcı).
  await s1.locator("[data-nafize-muhabir] select").first().selectOption({ index: 1 });
  await s1.locator("[data-nafize-muhabir-ekle]").click();
  await s1.locator("[data-nafize-muhabir] select").nth(1).selectOption({ index: 2 });
  await f.locator("[data-nafize-kaydet]").click();
  await p.waitForTimeout(500);
  const pl = (await oku()).planlar.find((x) => x.id === ids.plan);
  ok(pl.nafizeler?.length === 2 && pl.nafizeler.every((n) => n.planBaslikId === ids.pb), "iki saat iki nafize, seçilen başlıkta");
  const [a, c] = pl.nafizeler;
  ok(a.saat === "08:00" && a.bitis === "09:00" && c.saat === "11:30" && !c.bitis, "başlangıç ve bitiş SS:DD");
  ok(a.sunucular?.length === 2 && a.sunucular[0].ad === "سامر خليل" && !!a.sunucular[1].kisiId && !a.sunucu, "iki sunucu: elle ad ve kayıtlı kişi");
  ok(a.konuklar.length === 2 && a.konuklar[0].ad === "محمد علي" && a.konuklar[0].unvan === "محلل سياسي" && a.konuklar[1].ad === "أحمد حسن" && !a.konuklar[1].unvan, "konuklar ad ve sıfat ayrı");
  ok(c.yer === "استوديو الدوحة" && c.sunucular?.length === 2, "ikinci satır öncekinin mekanı ve sunucularıyla geldi");
  ok(c.muhabirler?.length === 2 && !a.muhabirler, "ikinci nafizede iki muhabir, ilkinde yok");
  // Eski biçim (tek sunucu, düz ad) okunur: plana elle eski kayıt.
  await p.evaluate(([k, planId, pb]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const plan = d.planlar.find((x) => x.id === planId);
    plan.nafizeler.push({ id: "nf-eski", planBaslikId: pb, saat: "15:00", yer: "استوديو", sunucu: { ad: "رامي نور" }, konuklar: ["هدى سالم"] });
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K, ids.plan, ids.pb]);

  // Klasik başlık kartında
  await git(`#/nextday/${ids.plan}`);
  await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  const kart = await p.locator(`[data-nafizeler="${ids.pb}"]`).first().innerText();
  ok(kart.includes("نوافذ") && kart.includes("08:00G - 09:00G") && kart.includes("المذيعون:"), "plan ekranında başlığın altında");

  // Çıktı: başlığın altında, مباشر'da değil
  await git(`#/nextday/${ids.plan}/cikti`);
  const cikti = p.locator("article.cikti").first();
  const canli = await cikti.locator("[data-bolum='canli']").allInnerTexts();
  ok(!canli.join(" ").includes("سامر خليل"), "مباشر bölümünde yok");
  const blok = (await cikti.locator(`[data-nafizeler="${ids.pb}"]`).count()) === 1;
  ok(blok, "çıktıda نوافذ alt başlığı");
  const satirlar = await cikti.locator("[data-nafize]").allInnerTexts();
  const ilk = satirlar[0].split("\n").map((x) => x.trim()).filter(Boolean);
  ok(ilk[0] === "التوقيت: 08:00G - 09:00G" && ilk[1] === "المكان: استوديو الدوحة" && /^المذيعون: سامر خليل، /.test(ilk[2]), "saat aralığı, mekan, sunucular ayrı satırlarda (" + ilk.join(" | ") + ")");
  ok(ilk[3] === "الضيوف:" && ilk[4] === "محمد علي - محلل سياسي" && ilk[5] === "أحمد حسن", "konuklar alt alta, ad - sıfat");
  ok(satirlar[1].includes("الضيف: ليلى سعيد - وزيرة"), "tek konukta الضيف ve sıfatı");
  ok(/(المراسلون|المراسلات): .+، .+/.test(satirlar[1]), "iki muhabir tek satırda, çoğul unvanla");
  ok(satirlar[2].includes("المذيع: رامي نور") && satirlar[2].includes("الضيف: هدى سالم"), "eski biçimli kayıt okunuyor");
  const kalin = await cikti.locator("[data-nafize]").first().locator("b").allInnerTexts();
  ok(["التوقيت:", "المكان:", "المذيعون:", "الضيوف:"].every((x) => kalin.includes(x)), "etiketler kalın (" + kalin + ")");

  // Belgede sil
  await git(`#/nextday/${ids.plan}/belge`);
  await p.locator("[data-nafize]").first().hover();
  const sil = p.locator(".belge-satir", { has: p.locator("[data-nafize]") }).first().locator(".satir-seridi button").last();
  await sil.evaluate((el) => el.click());
  await p.waitForTimeout(400);
  ok((await oku()).planlar.find((x) => x.id === ids.plan).nafizeler.length === 2, "belgede silindi");
  // Belgede etiketler kalın, satırlar alt alta.
  const belgeKalin = await p.locator("article [data-nafize]").first().locator("b").count();
  ok(belgeKalin >= 2, "belgede etiketler kalın");
  await p.evaluate(([k, planId]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const plan = d.planlar.find((x) => x.id === planId);
    plan.nafizeler = plan.nafizeler.slice(0, 1);
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K, ids.plan]);
  await git(`#/nextday/${ids.plan}/cikti`);
  ok((await p.locator(`article.cikti [data-nafizeler="${ids.pb}"]`).first().innerText()).trim() === "نافذة", "tekse نافذة");

  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 840 });
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await git(`#/nextday/${ids.plan}`);
    await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
    await p.locator(`[data-plan-baslik="${ids.pb}"] [data-nafize-ekle] button`).first().click();
    await p.waitForTimeout(300);
    const t = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(t <= 1, `390px taşma yok (${dil})`);
  }
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
