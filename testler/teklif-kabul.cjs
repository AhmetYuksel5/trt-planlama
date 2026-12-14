// Muhabirin teklife dönüşü (kullanıcı: "tamamdır" demenin yolu yoktu): muhabir "Tamam, yaparım" der,
// durum teklifte kalır, gönderen planlamacının zili çalar, listede "Muhabir kabul etti" rozeti;
// muhabirin "sırası" biter, reddetme düğmesi yok; 390 pikselde taşma yok (Türkçe ve Arapça).
const { chromium } = require(process.env.PW);
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (x) => x.accept());
  const gir = async (kim, yol) => {
    await p.evaluate((k) => localStorage.setItem("trt-planlama-oturum", k), kim);
    await p.goto("about:blank");
    await p.goto(B + yol);
    await p.waitForTimeout(900);
  };
  const veri = () => p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); });
  await gir("pl1", "#/");
  let d = await veri();
  const tk = d.oneriler.find((o) => o.id === "o-teklif-1");
  ok(tk && tk.durum === "teklif" && !tk.teklifKabul, "örnek teklif kabul edilmemiş");
  const muh = tk.muhabirId, gonderen = tk.giren;

  // Planlamacı (göndermeyen) kabul düğmesini görmez.
  await gir("pl1", "#/oneriler/o-teklif-1");
  ok((await p.locator("[data-teklif-kabul]").count()) === 0, "planlamacıda Tamam düğmesi yok");

  // Muhabir: düğme var, ret yok; basınca kabul kaydı ve gönderene hareket.
  await gir(muh, "#/oneriler/o-teklif-1");
  ok((await p.locator("[data-teklif-kabul]").count()) === 1, "muhabirde Tamam düğmesi");
  ok((await p.locator("[data-oneri-reddet], [data-oneri-hizli-ret]").count()) === 0, "muhabirde ret yok");
  await p.click("[data-teklif-kabul]");
  await p.waitForTimeout(500);
  d = await veri();
  const sonra = d.oneriler.find((o) => o.id === "o-teklif-1");
  ok(sonra.durum === "teklif" && !!sonra.teklifKabul, "durum teklifte, kabul zamanı yazıldı");
  const h = d.hareketler.find((x) => x.tip === "teklifKabulEdildi" && x.oneriId === "o-teklif-1");
  ok(h && h.kisiId === muh && h.veri?.kime === gonderen, "hareket gönderene: " + JSON.stringify(h?.veri));
  ok((await p.locator("[data-teklif-kabul]").count()) === 0 && (await p.locator("[data-teklif-kabul-edildi]").count()) === 1, "düğme gitti, 'Kabul ettin' yazıyor");


  // Gönderen planlamacı: zilde bildirim, listede rozet.
  await gir(gonderen, "#/");
  await p.click('button[aria-label="Bildirimler"]');
  await p.waitForTimeout(400);
  ok((await p.locator("body").innerText()).includes("önerilen haberi kabul etti"), "gönderenin zilinde kabul bildirimi");
  await gir(gonderen, "#/oneriler");
  await p.click('[data-oneri-sekme="teklif"]');
  await p.waitForTimeout(300);
  ok((await p.locator('[data-oneri="o-teklif-1"] [data-oneri-teklif-kabul]').count()) === 1, "teklif kartında 'Muhabir kabul etti'");

  // Eylem ikinci kez yazmaz.
  const n = d.hareketler.filter((x) => x.tip === "teklifKabulEdildi").length;
  await gir(muh, "#/oneriler/o-teklif-1");
  ok((await p.locator("[data-teklif-kabul]").count()) === 0, "kabulden sonra düğme yok");
  d = await veri();
  ok(d.hareketler.filter((x) => x.tip === "teklifKabulEdildi").length === n, "ikinci hareket yok");

  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await gir(muh, "#/oneriler/o-teklif-1");
    const tasma = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    ok(tasma <= 0, `390px taşma yok (${dil}): ${tasma}`);
  }
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
