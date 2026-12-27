// Planın kutuları ayrı doldurulur, sonra sürükleyip birleştirilir (kullanıcı): muhabir, Teams, Schedule ve canlı gelişmeye
// bağlanır, dışarı bırakılınca bağı kalkar (kayıt silinmez); çıktıda yalnız gelişmenin altında. Next Day ve Weekly aynı.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 4000 } });
  p.setDefaultTimeout(8000);
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const oku = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const ac = () => p.evaluate(() => document.querySelectorAll("main details:not([data-form-ayrintilari])").forEach((x) => (x.open = true)));
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(1000); await ac(); await p.waitForTimeout(200); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-nd-gorunum", "klasik"); });
  await git("#/");
  const id = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.durum !== "kesinlesti") || d.haftalik[0];
    h.durum = "hazirlik";
    const g = h.baslangic, z = new Date().toISOString(), X = d.basliklar[0].id, Y = d.basliklar[1].id;
    const m = d.kisiler.filter((x) => x.birim === "muhabir" && x.eposta && !x.pasif && !x.hesapsiz);
    d.planlar = d.planlar.filter((x) => x.tarih !== g);
    const gun2 = new Date(Date.parse(g) + 86400000).toISOString().slice(0, 10);
    const plan = (id, tarih, basliklar) => ({ id, tarih, durum: "taslak", ekip: [], gorevlendirmeler: [], hazirPaketler: [], basliklar, olusturan: "pl1", olusturma: z });
    d.planlar = d.planlar.filter((x) => x.tarih !== gun2);
    d.planlar.push(plan("nd-k", gun2, [{ id: "pb-k", baslikId: X, muhabirler: [{ kisiId: m[0].id, yer: "حلب", saat: "14:00" }, { kisiId: m[1].id }] }, { id: "pb-l", baslikId: Y, muhabirler: [] }]), plan("nd-h", g, []));
    const ge = (id, metin, ek) => ({ id, planId: "nd-k", planBaslikId: "pb-k", yer: "دمشق", metin, kaynakTuru: "diger", kaynakAdi: "", tarih: z, ...ek });
    d.gelismeler.push(ge("gk1", "تطور أول"), ge("gk2", "تطور ثان", { muhabirler: [{ kisiId: m[2].id, yer: "إدلب" }], teams: [{ ad: "فريق قديم", gorev: "مصور" }], program: [{ saat: "09:00", olay: "حدث قديم" }] }));
    d.canliYayinlar.push({ id: "ck", planId: "nd-k", planBaslikId: "pb-k", konu: "بث للاختبار", yer: "دمشق", tarih: gun2, saatGmt: "15:00", aciklama: "", notlar: "" });
    const ka = (id, metin, ek) => ({ id, tarih: g, baslikId: X, yer: "دمشق", metin, tur: "haber", bicimler: [], muhabirler: [], karar: "bekliyor", ...ek });
    h.kalemler = [ka("gk1", "تطور أول"), ka("gk2", "تطور ثان", { muhabirler: [m[2].id], muhabirYerleri: { [m[2].id]: "إدلب" }, teams: [{ ad: "فريق قديم", gorev: "مصور" }], program: [{ saat: "09:00", olay: "حدث قديم" }] })];
    h.dosyaBilgileri = [{ tarih: g, baslikId: X, muhabirler: [{ kisiId: m[0].id, yer: "حلب", saat: "14:00" }, { kisiId: m[1].id }] }];
    h.canlilar = [{ id: "ck", tarih: g, baslikId: X, konu: "بث للاختبار", yer: "دمشق", saat: "15:00" }];
    h.nafizeler = [];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { h: h.id, X, g, m: m.map((x) => x.id) };
  }, K);

  // Kaydın iki ekrandaki karşılığı: gelişme ve kutu.
  const nd = {
    ad: "Next Day", yol: "#/nextday/nd-k", kart: '[data-plan-baslik="pb-k"]', sur: "data-sur", surId: "data-sur-id",
    g: (d, x) => { const g = d.gelismeler.find((y) => y.id === x); return { m: (g.muhabirler ?? []).map((y) => y.kisiId ?? y), yer: (g.muhabirler ?? [])[0]?.yer, t: g.teams ?? [], p: g.program ?? [] }; },
    kutu: (d) => { const x = d.planlar.find((y) => y.id === "nd-k").basliklar[0]; return { m: x.muhabirler.map((y) => y.kisiId), t: x.teams ?? [], p: x.program ?? [] }; },
    canli: (d) => d.canliYayinlar.find((x) => x.id === "ck")?.gelismeId,
  };
  const hafta = (d) => d.haftalik.find((x) => x.id === id.h);
  const hf = {
    ad: "Weekly", yol: "#/haftalik/" + id.h, kart: `[data-dosya-karti="${id.X}"]`, sur: "data-hf-sur", surId: "data-hf-sur-id",
    g: (d, x) => { const k = hafta(d).kalemler.find((y) => y.id === x); return { m: k.muhabirler, yer: k.muhabirYerleri?.[k.muhabirler[0]], t: k.teams ?? [], p: k.program ?? [] }; },
    kutu: (d) => { const x = hafta(d).dosyaBilgileri.find((y) => y.baslikId === id.X); return { m: x.muhabirler.map((y) => y.kisiId), t: x.teams ?? [], p: x.program ?? [] }; },
    canli: (d) => hafta(d).canlilar.find((x) => x.id === "ck")?.gelismeKalemId,
  };
  for (const e of [nd, hf]) {
    await git(e.yol);
    const kart = p.locator(e.kart).first();
    const gel = (x) => kart.locator(`[data-bag-gelisme="${x}"]`).first();
    const kutuda = (tur, kid) => kart.locator(`[data-bag-kutu="${tur === "canli" ? "canli" : tur}"] [${e.sur}="${tur}"]${kid ? `[${e.surId}="${kid}"]` : ""}`).first();
    const bagli = (gid, tur) => gel(gid).locator(`.bag-satiri[${e.sur}="${tur}"]`).first();
    const birak = async (k, h, ust = false) => { await ac(); await k.dragTo(h, { sourcePosition: { x: 4, y: 4 }, targetPosition: ust ? { x: 60, y: 10 } : { x: 8, y: 8 } }); await p.waitForTimeout(350); };
    const baslikYeri = kart.locator(`[data-bag-kutu="muhabir"] h4`);
    // Eski kayıt çevrilmeden bağlı görünür.
    ok((await gel("gk2").innerText()).includes("حدث قديم") && (await kart.locator('[data-bag-kutu="team"] .bag-etiketi').count()) === 1 && (await kart.locator('[data-kutu-program="gk2"]').count()) === 1, `${e.ad}: eski kaydın muhabiri, ekibi ve Schedule'u bağlı görünüyor`);
    // Formda yalnız gelişme.
    await kart.locator("button", { hasText: "Gelişme ekle" }).first().click();
    const form = kart.locator(".form-kutu").first();
    ok(!(await form.locator("[data-gelisme-teams-formu], [data-schedule-kutusu], select").count()), `${e.ad}: gelişme formunda muhabir, Teams, Schedule yok`);
    await form.locator("button", { hasText: "İptal" }).click();
    // Muhabir gelişmeye; kutuda kalır, yeri gelişmeye geçer; ikinci gelişmeye de bağlanır.
    await birak(kutuda("muhabir", id.m[0]), gel("gk1"));
    let d = await oku();
    ok(e.g(d, "gk1").m.join() === id.m[0] && e.g(d, "gk1").yer === "حلب" && e.kutu(d).m.includes(id.m[0]), `${e.ad}: muhabir sürüklenip gelişmeye bağlandı, kutuda kaldı`);
    ok(/14G/.test(await gel("gk1").innerText()), `${e.ad}: muhabirin saati gelişmenin altında`);
    await birak(kutuda("muhabir", id.m[0]), gel("gk2"));
    d = await oku();
    ok(e.g(d, "gk1").m.includes(id.m[0]) && e.g(d, "gk2").m.includes(id.m[0]), `${e.ad}: aynı muhabir iki gelişmede`);
    // Dışarı: bağ kalkar, kayıt durur.
    await birak(bagli("gk1", "muhabir"), baslikYeri);
    d = await oku();
    ok(!e.g(d, "gk1").m.length && e.kutu(d).m.includes(id.m[0]) && e.g(d, "gk2").m.includes(id.m[0]), `${e.ad}: dışarı bırakılınca yalnız o bağ kalktı`);
    // Teams kutudan eklenir, gelişmeye sürüklenir.
    await kart.locator("[data-teams-ac] button").click();
    await kart.locator("[data-teams-gorev]").fill("مونتاج");
    await kart.locator("[data-teams-ad]").fill("اسم للاختبار");
    await kart.locator("[data-teams-ekle]").click(); await p.waitForTimeout(200);
    await kart.locator("[data-teams-tamam]").click();
    d = await oku();
    ok(e.kutu(d).t[0]?.ad === "اسم للاختبار", `${e.ad}: Teams muhabir kutusundan eklendi`);
    await birak(kutuda("team", "a:اسم للاختبار|مونتاج"), gel("gk1"));
    d = await oku();
    ok(e.g(d, "gk1").t.length === 1 && !e.kutu(d).t.length, `${e.ad}: ekip üyesi gelişmeye bağlandı`);
    // Schedule canlı kutusundan, gelişmeye; sonra bağla penceresinden kutuya.
    await kart.locator("[data-program-ekle] button").click();
    const pf = kart.locator("[data-program-formu]");
    await pf.locator("input").first().fill("11:00"); await p.keyboard.press("Tab");
    await pf.locator("[data-program] input").nth(1).fill("مؤتمر صحفي");
    await pf.locator("button", { hasText: "Kaydet" }).click(); await p.waitForTimeout(250);
    d = await oku();
    ok(e.kutu(d).p[0]?.olay === "مؤتمر صحفي", `${e.ad}: Schedule canlı kutusundan eklendi`);
    await birak(kart.locator('[data-kutu-program=""]'), gel("gk1"));
    d = await oku();
    ok(e.g(d, "gk1").p[0]?.olay === "مؤتمر صحفي" && !e.kutu(d).p.length, `${e.ad}: Schedule gelişmeye bağlandı`);
    await kart.locator('[data-kutu-program="gk1"] [data-bagla]').click();
    await p.locator('[data-bagla-gelisme="gk1"]').click(); await p.waitForTimeout(300);
    d = await oku();
    ok(!e.g(d, "gk1").p.length && e.kutu(d).p.length === 1, `${e.ad}: "Bağla" penceresinde işaret kalkınca kutuya döndü`);
    // Canlı düğmeyle bağlanır, sürükleyip başka gelişmeye geçer.
    await kart.locator('[data-bagla="canli:ck"]').click();
    await p.locator('[data-bagla-gelisme="gk1"]').click(); await p.waitForTimeout(200);
    await p.locator("[data-bagla-tamam]").click(); await p.waitForTimeout(200);
    ok(e.canli(await oku()) === "gk1", `${e.ad}: canlı düğmeyle bağlandı`);
    await birak(bagli("gk1", "canli"), gel("gk2"));
    ok(e.canli(await oku()) === "gk2", `${e.ad}: canlı öbür gelişmeye geçti`);
    // Gelişmenin penceresi: hepsi tek yerde.
    await kart.locator('[data-gelisme-bag-dugme="gk1"] button').first().click();
    const w = p.locator('[data-gelisme-bag-formu="gk1"]');
    await w.locator(`[data-bag-muhabir="${id.m[1]}"] input[type=checkbox]`).check();
    await w.locator('[data-bag-canli="ck"]').check();
    await w.locator("[data-bag-program]").click();
    await w.locator("button", { hasText: "Kaydet" }).click(); await p.waitForTimeout(300);
    d = await oku();
    ok(e.g(d, "gk1").m.join() === id.m[1] && e.canli(d) === "gk1" && e.g(d, "gk1").p.length === 1 && !e.kutu(d).p.length && e.g(d, "gk1").t.length === 1, `${e.ad}: gelişmenin penceresinden muhabir, canlı ve Schedule`);
    // Muhabirin yeri kutudan değişince gelişmedeki yeri de.
    const yer = kart.locator(e === nd ? "[data-muhabir-yer]" : "[data-dosya-muhabir-yer]").first();
    await yer.fill("حمص"); await yer.blur(); await p.waitForTimeout(300);
    ok((await gel("gk2").innerText()).includes("حمص"), `${e.ad}: kutudaki yer gelişmenin altına yansıdı`);
    // Form kaydı bağları silmez.
    await gel("gk1").locator('button[title="Düzenle"]').first().click();
    await kart.locator(".form-kutu [data-gelisme-metni]").fill("تطور أول معدل");
    await kart.locator(".form-kutu button", { hasText: "Kaydet" }).click(); await p.waitForTimeout(300);
    d = await oku();
    ok(e.g(d, "gk1").m.join() === id.m[1] && e.g(d, "gk1").t.length === 1 && e.g(d, "gk1").p.length === 1, `${e.ad}: gelişme düzenlenince bağları durdu`);
  }

  // Çıktı: bağlananlar gelişmenin altında, başlıkta tekrar yok; Weekly'de de.
  const adi = (d, k) => { const x = d.kisiler.find((y) => y.id === k); return x.arapca || x.ad; };
  const say = (s, x) => s.split(x).length - 1;
  let d = await oku();
  await git("#/nextday/nd-k/cikti");
  let yazi = await p.locator("article.cikti").first().innerText();
  const bolum = (s) => s.slice(s.indexOf("تطور أول معدل"));
  const s1 = bolum(yazi);
  ok(s1.indexOf("مؤتمر صحفي") > 0 && s1.indexOf("مؤتمر صحفي") < s1.indexOf("TEAMS") && s1.indexOf("TEAMS") < s1.indexOf("بث للاختبار") && s1.indexOf("بث للاختبار") < s1.indexOf("تطور ثان"), "çıktıda sıra: gelişme, Schedule, muhabir, TEAMS, LIVE, sonraki gelişme");
  ok(say(s1, "حمص") === 1 && say(s1, "المراسلون") === 1, "bağlı muhabir çıktıda başlıkta tekrar etmiyor (" + say(s1, "حمص") + ")");
  await git(`#/haftalik/${id.h}/cikti`);
  yazi = bolum(await p.locator("article.cikti").first().innerText());
  ok(yazi.indexOf("مؤتمر صحفي") > 0 && yazi.indexOf("بث للاختبار") > yazi.indexOf("TEAMS") && yazi.indexOf("بث للاختبار") < yazi.indexOf("تطور ثان") && say(yazi, "حمص") === 1, "Weekly çıktısında da aynı biçim");

  // Belgede de sürüklenir.
  await git("#/nextday/nd-k/belge");
  const bg = (x) => p.locator(`.belge-duzen [data-nd-baslik="pb-k"] [data-bag-gelisme="${x}"]`).first();
  await bg("gk1").locator('.bag-satiri[data-sur="team"]').first().dragTo(p.locator('.belge-duzen [data-nd-baslik="pb-k"] h3').first(), { sourcePosition: { x: 6, y: 6 } }); await p.waitForTimeout(400);
  d = await oku();
  ok(nd.kutu(d).t.length === 1 && !nd.g(d, "gk1").t.length, "belgede ekip dışarı bırakılınca başlığın TEAMS'i");
  ok((await p.locator(".belge-duzen [data-baslik-teams]").count()) === 1, "bağsız ekip başlığın altında yazılı");
  await p.locator('.belge-duzen [data-nd-baslik="pb-k"] .belge-satir[data-sur="team"]').first().dragTo(bg("gk2"), { sourcePosition: { x: 6, y: 6 }, targetPosition: { x: 20, y: 8 } }); await p.waitForTimeout(400);
  ok(nd.g(await oku(), "gk2").t.length === 2, "belgede ekip gelişmeye bağlandı");

  // Gelişme başka başlığa: bağlı canlı ve muhabir de; silinince bağlılar kutuda kalır.
  await git("#/nextday/nd-k");
  await p.locator('[data-gelisme="gk1"] button[title="Başka başlığa taşı"]').click();
  await p.locator("[data-tasi-hedef]").selectOption("pb-l"); await p.locator("[data-tasi-tamam]").click(); await p.waitForTimeout(300);
  d = await oku();
  let bl = d.planlar.find((x) => x.id === "nd-k").basliklar;
  ok(d.canliYayinlar.find((x) => x.id === "ck").planBaslikId === "pb-l" && bl[1].muhabirler.some((m) => m.kisiId === id.m[1]) && !bl[0].muhabirler.some((m) => m.kisiId === id.m[1]), "gelişme taşınınca bağlı canlısı ve muhabiri de gitti");
  await p.locator('[data-gelisme="gk1"] button[title="Sil"]').click(); await p.waitForTimeout(300);
  d = await oku();
  bl = d.planlar.find((x) => x.id === "nd-k").basliklar;
  ok(bl[1].program?.[0]?.olay === "مؤتمر صحفي" && bl[1].muhabirler.length === 1 && !d.canliYayinlar.find((x) => x.id === "ck").gelismeId, "gelişme silinince Schedule, muhabir ve canlı kutusunda kaldı");

  // Weekly kesinleşince bağlar Next Day'e geçer.
  await git("#/haftalik/" + id.h);
  await p.locator(`${hf.kart} [data-program-ekle] button`).click();
  await p.locator(`${hf.kart} [data-program-formu] [data-program] input`).nth(1).fill("برنامج الملف");
  await p.locator(`${hf.kart} [data-program-formu] button`, { hasText: "Kaydet" }).click(); await p.waitForTimeout(250);
  await p.evaluate(([k, h]) => { const x = JSON.parse(localStorage.getItem(k)); x.haftalik.find((y) => y.id === h).durum = "toplantida"; localStorage.setItem(k, JSON.stringify(x)); localStorage.setItem(k + "-iz", String(Date.now())); }, [K, id.h]);
  await git("#/haftalik/" + id.h);
  await p.locator("[data-gozden-ac]").first().click(); await p.waitForTimeout(300);
  await p.locator("[data-gozden-kesinlestir]").click(); await p.waitForTimeout(800);
  d = await oku();
  const g1 = d.gelismeler.find((x) => x.planId === "nd-h" && x.haftalikKalemId === "gk1");
  const pbh = d.planlar.find((x) => x.id === "nd-h").basliklar.find((x) => x.baslikId === id.X);
  ok(g1?.muhabirler?.[0]?.kisiId === id.m[1] && g1.teams?.length === 1 && g1.program?.[0]?.olay === "مؤتمر صحفي", "kesinleşince gelişme bağlarıyla geçti");
  ok(d.canliYayinlar.find((x) => x.planId === "nd-h")?.gelismeId === g1?.id, "canlı aynı gelişmeye bağlı geçti");
  ok(pbh?.program?.[0]?.olay === "برنامج الملف" && pbh.program.length === 1 && pbh.muhabirler.length === 3, "bağsız Schedule başlığa, muhabirler kutuya geçti");

  // Telefon: kutudan ve gelişmeden "Bağla", taşma yok.
  await p.setViewportSize({ width: 390, height: 844 });
  for (const yol of ["#/nextday/nd-k", "#/haftalik/" + id.h]) {
    await git(yol);
    const x = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(x <= 0, `${yol.slice(2, 9)} 390 pikselde taşma ${x}`);
  }
  await git("#/nextday/nd-k");
  const kart = p.locator(nd.kart);
  await kart.locator(`[data-bagla="muhabir:${id.m[0]}"]`).click(); await p.waitForTimeout(250);
  const kutu = await p.locator("[data-bagla-penceresi] label").first().boundingBox();
  ok(kutu.height >= 40, "penceredeki satır dokunmaya yeter (" + Math.round(kutu.height) + ")");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
