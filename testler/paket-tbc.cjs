// Paketin TBC'si (kullanıcı): muhabirin belli olmadığı muhabir listesindeki "TBC"; TBC kutusu paketin yapılıp
// yapılmayacağının belli olmadığını söyler. Planda "YER / başlık / ad TBC" (TBC kalın), PKG PROPOSAL'da; plan onayı ve
// Weekly kabulü görev vermez, posta listesine girmez; kesinleşince görev ve posta. Günü geçince yapılmadı olarak kapanır.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1200); };
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const paket = async (id) => (await veri()).paketler.find((x) => x.id === id);
  const yaz = (f, arg) => p.evaluate(([k, kod, a]) => { const d = JSON.parse(localStorage.getItem(k)); const r = new Function("d", "a", kod)(d, a); localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now())); return r; }, [K, f, arg]);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-tasarim", "eski"); });
  await git("#/");
  await p.waitForFunction((k) => !!localStorage.getItem(k), K, { timeout: 10000 });

  // Toplantıdaki plan: biri TBC, biri düz, biri muhabiri TBC paket; geçmiş günün TBC paketi; Weekly'de TBC kalem.
  const ids = await yaz(`
    const gun = (n) => { const t = new Date(); t.setDate(t.getDate() + n); return t.toLocaleDateString("sv"); };
    const m = d.kisiler.filter((x) => x.birim === "muhabir" && x.eposta && !x.pasif && !x.hesapsiz);
    const z = new Date().toISOString(), bas = d.basliklar[0];
    d.planlar = d.planlar.filter((x) => x.tarih !== gun(6) && x.tarih !== gun(-3));
    const plan = (id, tarih, durum) => ({ id, tarih, durum, ekip: [], gorevlendirmeler: [], hazirPaketler: [], basliklar: [{ id: "pb-" + id, baslikId: bas.id, muhabirler: [] }], olusturan: "pl1", olusturma: z });
    d.planlar.push(plan("nd-tbc", gun(6), "toplantida"), plan("nd-gec", gun(-3), "onayli"));
    const pk = (id, planId, ek) => ({ id, kod: id, planId, planBaslikId: "pb-" + planId, baslik: "تقرير " + id, sehir: "halep", aciklama: "", tur: "haber", bicim: "pkg", sahaGerekli: false, notlar: [], durum: "taslak", olusturma: z, guncelleme: z, ...ek });
    d.paketler.unshift(pk("t-tbc", "nd-tbc", { muhabirId: m[0].id, yapimTbc: true }), pk("t-duz", "nd-tbc", { muhabirId: m[1].id }), pk("t-mtbc", "nd-tbc", { muhabirTbc: true }), pk("t-iki", "nd-tbc", { muhabirTbc: true, yapimTbc: true }), pk("t-gec", "nd-gec", { muhabirId: m[0].id, yapimTbc: true, durum: "degerlendiriliyor" }));
    return { mu: m[0].id, mu2: m[1].id, ad: typeof m[0].ad === "string" ? m[0].ad : m[0].ad.ar };
  `);

  // 1. Çıktı
  await git("#/nextday/nd-tbc/cikti");
  const satir = (x) => p.locator("article.cikti p, article.cikti div").filter({ hasText: "تقرير " + x }).last();
  const metin = async (x) => (await satir(x).innerText()).replace(/\s+/g, " ").trim();
  ok((await metin("t-tbc")).endsWith(`/ ${ids.ad} TBC`), "YER / başlık / ad TBC: " + (await metin("t-tbc")));
  ok((await satir("t-tbc").locator("b[data-yapim-tbc]").count()) === 1, "TBC kalın");
  ok(!(await metin("t-duz")).includes("TBC"), "düz pakette TBC yok");
  ok((await metin("t-mtbc")).endsWith("/ TBC") && (await satir("t-mtbc").locator("b[data-yapim-tbc]").count()) === 0, "yalnız muhabir belli değilse ince TBC");
  ok((await metin("t-iki")).endsWith("/ TBC") && !(await metin("t-iki")).includes("TBC TBC") && (await satir("t-iki").locator("b[data-yapim-tbc]").count()) === 1, "ikisi de belli değilse tek kalın TBC");
  if (process.env.OUT) await p.screenshot({ path: `${process.env.OUT}/paket-tbc.png` });

  // 2. Açılışta günü geçen TBC paket kapanır, muhabire bildirim gitmez
  const gecen = await paket("t-gec");
  ok(gecen.durum === "iptal" && gecen.yapilmadi?.neden === "haber" && gecen.yapimTbc, "günü geçen TBC yapılmadı olarak kapandı");
  ok(!(await veri()).hareketler.some((h) => h.paketId === "t-gec"), "kapanışta bildirim yok");
  ok((await paket("t-tbc")).durum === "taslak", "günü gelmemiş TBC durur");

  // 3. Plan onayı TBC paketi kabul saymaz
  await yaz(`d.planlar.find((x) => x.id === "nd-tbc").durum = "toplantida"`);
  await git("#/nextday/nd-tbc");
  await p.getByRole("button", { name: /onayla/i }).first().click(); await p.waitForTimeout(900);
  let d = await veri();
  ok(d.planlar.find((x) => x.id === "nd-tbc").durum === "onayli", "plan onaylandı");
  ok((await paket("t-duz")).durum === "onaylandi" && (await paket("t-tbc")).durum === "taslak" && (await paket("t-tbc")).yapimTbc, "düz paket kabul, TBC paket bekliyor");
  ok(!d.hareketler.some((h) => h.paketId === "t-tbc"), "TBC pakette muhabire görev yok");
  await git("#/nextday/nd-tbc/takdir");
  const govde = await p.locator("main").innerText();
  ok(govde.includes("تقرير t-duz") && !govde.includes("تقرير t-tbc"), "görev postası listesinde TBC yok");
  await git("#/nextday/nd-tbc/cikti");
  ok(await p.evaluate(() => { const t = document.querySelector("article.cikti").innerText; return t.indexOf("PKG PROPOSAL") > 0 && t.lastIndexOf("تقرير t-tbc") > t.indexOf("PKG PROPOSAL"); }), "PKG PROPOSAL altında");

  // 4. Kesinleşti: görev ve posta
  await git("#/paketler/t-tbc");
  await p.locator('[data-tbc-kesinlesti="t-tbc"]').click(); await p.waitForTimeout(900);
  d = await veri();
  ok((await paket("t-tbc")).durum === "onaylandi" && !(await paket("t-tbc")).yapimTbc, "kesinleşti: kabul");
  ok(d.hareketler.some((h) => h.paketId === "t-tbc" && h.tip === "paketOnaylandi" && h.veri?.kime === ids.mu), "görev muhabire");
  ok((await p.locator("dialog[open]").count()) > 0 && (await p.locator("dialog[open]").last().innerHTML()).includes("t-tbc"), "görev postası dolu açıldı");
  await p.keyboard.press("Escape"); await p.waitForTimeout(400);

  // 5. Kabul edilmiş paket yeniden TBC: görev geri, muhabir haberdar
  await git("#/paketler/t-duz");
  await p.locator("[data-paket-islemler] button").first().click(); await p.waitForTimeout(200);
  await p.locator('[data-paket-tbc-yap="t-duz"]').click(); await p.waitForTimeout(600);
  const geri = await paket("t-duz");
  ok(geri.yapimTbc && geri.durum === "degerlendiriliyor", "kabul edilmiş paket TBC oldu");
  ok((await veri()).hareketler.some((h) => h.paketId === "t-duz" && h.tip === "paketTbcOldu" && h.veri?.kime === ids.mu2), "muhabire bildirildi");

  // 6. Form: muhabir listesinde TBC, kutu ayrı ve muhabirle birlikte
  await yaz(`d.planlar.find((x) => x.id === "nd-tbc").durum = "taslak"; d.paketler.find((x) => x.id === "t-mtbc").durum = "taslak"`);
  await git("#/nextday/nd-tbc");
  await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  const kart = p.locator(".kayit", { hasText: "تقرير t-mtbc" }).first();
  await kart.locator('button[aria-label="Düzenle"], button[title="Düzenle"]').first().click(); await p.waitForTimeout(300);
  const f = p.locator(".form-kutu:has([data-paket-strap])").first();
  const sec = f.locator(".muhabir-sutunu select").first();
  ok((await sec.inputValue()) === "__tbc" && !(await f.locator("[data-tbc]").isChecked()), "eski TBC muhabir listesinde seçili, kutu boş");
  await sec.selectOption(ids.mu);
  await f.locator("[data-tbc]").check();
  await f.locator(".form-alt button.dugme:not(.dugme-ikincil)").last().click(); await p.waitForTimeout(600);
  const y = await paket("t-mtbc");
  ok(y.muhabirId === ids.mu && y.yapimTbc && !y.muhabirTbc, "muhabir belli, paket TBC kaydedildi");

  // 7. Weekly: TBC kalem kabul edilse de görev yok; kesinleşince postaya girer
  const hid = await yaz(`
    const h = d.haftalik.find((x) => x.durum !== "kesinlesti") || d.haftalik[0];
    h.durum = "toplantida";
    const g = h.baslangic;
    h.kalemler = [{ id: "hk-t", tarih: g, tur: "haber", metin: "", bicimler: ["pkg"], paketBasligi: "تقرير أسبوعي", muhabirler: [a], yapimTbc: true, karar: "kabul", baslikId: d.basliklar[0].id }];
    d.planlar = d.planlar.filter((x) => x.tarih !== g);
    return h.id;
  `, ids.mu);
  await git(`#/haftalik/${hid}/belge`);
  const wt = (await p.locator("[data-kalem-pkg]").first().innerText()).replace(/\s+/g, " ").trim();
  ok(wt.endsWith(`${ids.ad} TBC`), "Weekly satırı: " + wt);
  await git(`#/haftalik/${hid}`);
  await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  const dg = p.locator('[data-kalem-tbc-kesinlesti="hk-t"]').first();
  ok((await dg.count()) === 1, "Weekly'de Kesinleşti düğmesi");
  await dg.click(); await p.waitForTimeout(500);
  ok(!(await veri()).haftalik.find((h) => h.id === hid).kalemler[0].yapimTbc && (await p.locator('[data-kalem-tbc-kesinlesti="hk-t"]').count()) === 0, "kalem kesinleşti");

  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    for (const yol of ["#/nextday/nd-tbc", "#/paketler/t-duz"]) {
      await git(yol);
      ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `390'da taşma yok (${dil} ${yol})`);
    }
  }
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
