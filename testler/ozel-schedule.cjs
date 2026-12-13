// Özel yayının SCHEDULE'u (kullanıcı: Yapılacaklar'da; belgede ekibin altında, Next Day gelişmesinin
// Schedule biçiminde "SAAT / olay"): gün gün girilir, saat sırasıyla; özel yayın belgesi, Next Day ve
// Weekly aynı kayıttan okur. Telefonda form taşmaz.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1300, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1200); };
  const durum = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const yerel = (n) => { const t = new Date(); t.setDate(t.getDate() + n); return t.toLocaleDateString("sv"); };
  const YARIN = yerel(1), SONRA = yerel(2);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-nd-gorunum", "yeni"); });
  await git("#/");
  await p.evaluate(([k, g1, g2]) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.ozel.push({ id: "oz-s", ad: "قمة الاختبار", tarih: g1, bitis: g2, aciklama: "تغطية القمة", sehir: "ميامي", hazirlik: [], iz: [], ekip: [{ id: "e1", gorev: "المصور", kisiler: [{ ad: "مصور أول" }] }] });
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K, YARIN, SONRA]);

  // Yapılacaklar: SCHEDULE kartı, iki satır (ikincisi daha erken; saat sırasıyla gösterilir)
  await git("#/ozel/oz-s/hazirlik");
  ok((await p.locator('[data-ozel-schedule-ekle]').count()) === 1, "Yapılacaklar'da SCHEDULE ekle");
  await p.click("[data-ozel-schedule-ekle]");
  const f = p.locator("[data-ozel-schedule-formu]");
  await f.waitFor();
  await f.locator("[data-ozel-schedule-gun]").selectOption(YARIN);
  await f.locator("[data-ozel-schedule-saat]").first().fill("14:00");
  await f.locator("[data-ozel-schedule-olay]").first().fill("وصول القادة");
  await f.locator("[data-ozel-schedule-satir-ekle]").click();
  await f.locator("[data-ozel-schedule-saat]").nth(1).fill("09:30");
  await f.locator("[data-ozel-schedule-olay]").nth(1).fill("الجلسة الافتتاحية");
  await f.locator("[data-ozel-schedule-satir-ekle]").click();
  await f.locator(".form-alt button.dugme:not(.dugme-ikincil)").last().click();
  await p.waitForTimeout(400);
  let d = await durum();
  const pr = d.ozel.find((x) => x.id === "oz-s").programlar;
  ok(pr?.[YARIN]?.length === 2 && !pr[SONRA], "kayıt gün gün, boş satır düşer (" + JSON.stringify(pr) + ")");
  const kart = await p.locator(`[data-ozel-schedule-gunu="${YARIN}"]`).innerText();
  ok(kart.indexOf("09:30") < kart.indexOf("14:00"), "kartta saat sırasıyla");

  // Özel yayın belgesi: ekibin hemen altında, "SCHEDULE" ve "SAAT / olay"
  await git("#/ozel/oz-s/cikti");
  const belge = p.locator("[data-ozel-belge]").first();
  const bolumler = await belge.locator("section[data-bolum]").evaluateAll((l) => l.map((x) => x.getAttribute("data-bolum")));
  ok(bolumler[0] === "ekip" && bolumler[1] === "schedule", "belgede SCHEDULE ekibin altında (" + bolumler.join(",") + ")");
  const sc = await belge.locator('[data-bolum="schedule"]').innerText();
  ok(sc.includes("SCHEDULE") && sc.includes("09:30 / الجلسة الافتتاحية") && sc.includes("14:00 / وصول القادة"), "belgede Next Day biçimi: SCHEDULE, SAAT / olay");
  ok((await belge.locator(`[data-ozel-schedule-gun="${YARIN}"]`).count()) === 1, "birden çok günlü yayında günün tarihi");

  // Yayını plana ekle: Next Day ve Weekly aynı kayıttan
  await p.evaluate(([k]) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.ozel.find((x) => x.id === "oz-s").planaBekliyor = true;
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K]);
  await git("#/ozel/oz-s");
  await p.click('[data-ozel-plana-ekle="ust"]'); await p.waitForTimeout(500);
  d = await durum();
  const plan = d.planlar.find((x) => x.tarih === YARIN && x.durum !== "devralindi");
  if (plan) {
    await git("#/nextday/" + plan.id + "/cikti");
    const nd = p.locator(".cikti [data-nd-ozel-schedule]");
    ok((await nd.count()) === 1 && (await nd.innerText()).includes("09:30 / الجلسة الافتتاحية"), "Next Day çıktısında yayının başlığında SCHEDULE");
  } else ok(false, "yarının planı yok");
  const hfId = d.haftalik.find((h) => { const s = new Date(h.baslangic + "T12:00:00"); s.setDate(s.getDate() + 6); return h.baslangic <= YARIN && YARIN <= s.toLocaleDateString("sv"); })?.id;
  await git(`#/haftalik/${hfId}/cikti`);
  const hw = p.locator('[data-gun-ozel="oz-s"] [data-gun-ozel-schedule]');
  ok((await hw.count()) >= 1 && (await hw.first().innerText()).includes("14:00 / وصول القادة"), "Weekly'de günün SCHEDULE'u");

  // Düzenleme: satırları silmek günü kayıttan kaldırır
  await git("#/ozel/oz-s/hazirlik");
  await p.click(`[data-ozel-schedule-duzenle="${YARIN}"]`);
  for (const x of await p.locator("[data-ozel-schedule-olay]").all()) await x.fill("");
  await p.locator("[data-ozel-schedule-formu] .form-alt button.dugme:not(.dugme-ikincil)").last().click();
  await p.waitForTimeout(400);
  d = await durum();
  ok(!d.ozel.find((x) => x.id === "oz-s").programlar, "satırsız gün kayıttan kalktı");

  // Telefon: form taşmaz
  await p.setViewportSize({ width: 390, height: 844 });
  await git("#/ozel/oz-s/hazirlik");
  await p.click("[data-ozel-schedule-ekle]");
  await p.waitForTimeout(300);
  const tasma = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(tasma <= 0, "390 pikselde taşma yok (" + tasma + ")");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
