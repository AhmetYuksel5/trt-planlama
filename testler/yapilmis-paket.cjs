// Sonradan yapılmış paket (Paket.sonradan; kullanıcı: muhabir sözlü ya da yazışmayla "bu konuda şu tarihte paket
// yaptım" der, yalnız planlamacı girer, muhabirin ekranında düğme yok). Öneri/takip penceresinin ⋯ menüsünden;
// tamamlanmış, plansız, stoksuz; öneri durumu değişmez; Haberlerim'de ve muhasebede iş; plan ve stokta yok.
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
  const gir = async (kim, yol) => {
    await p.evaluate((k) => localStorage.setItem("trt-planlama-oturum", k), kim);
    await p.goto("about:blank");
    await p.goto(B + yol);
    await p.waitForTimeout(1000);
  };
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const menu = async () => {
    await p.locator("[data-oneri-alt] button[aria-haspopup='menu']").first().click();
    await p.waitForTimeout(200);
  };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); });
  await gir("pl1", "#/oneriler");
  let d = await veri();
  // Muhasebede anlaşması olan muhabirin takibi ya da önerisi
  const o = d.oneriler.find((x) => x.muhabirId === "mu1" && x.durum === "takip") || d.oneriler.find((x) => x.muhabirId === "mu1");
  ok(!!o, "mu1'in önerisi var: " + o?.durum);
  const oncekiDurum = o.durum;

  // Muhabir kendi önerisinde bu seçeneği görmez
  await gir("mu1", "#/oneriler/" + o.id);
  if ((await p.locator("[data-oneri-alt] button[aria-haspopup='menu']").count()) > 0) await menu();
  ok((await p.locator("[data-oneri-yapilmis]").count()) === 0, "muhabirin menüsünde 'Yapılmış paket ekle' yok");

  // Planlamacı ekler
  await gir("pl1", "#/oneriler/" + o.id);
  await menu();
  ok((await p.locator("[data-oneri-yapilmis]").count()) === 1, "planlamacının ⋯ menüsünde 'Yapılmış paket ekle'");
  await p.click("[data-oneri-yapilmis]");
  const f = p.locator("[data-yapilmis-formu]");
  await f.waitFor();
  // Gün varsayılan bugün; ileri gün takvimde seçilemiyor (max) ve eylem reddediyor.
  await f.locator("[data-yapilmis-baslik]").fill("تقرير منجز سابقا");
  await f.locator("[data-yapilmis-bicim]").selectOption("pkg");
  await f.locator("[data-yapilmis-kaydet]").click();
  await p.waitForTimeout(500);
  d = await veri();
  const pk = d.paketler.find((x) => x.baslik === "تقرير منجز سابقا");
  ok(pk && pk.durum === "tamamlandi" && pk.sonradan?.oneriId === o.id && pk.sonradan?.kisiId === "pl1", "paket tamamlandı, sonradan işaretli");
  ok(pk && !pk.planId && !pk.stok && !pk.oneriId && !pk.gorevZamani && pk.tur === "haber" && pk.muhabirId === "mu1", "plansız, stoksuz, öneri bağı yalnız işarette, görev zamanı yok");
  ok(d.oneriler.find((x) => x.id === o.id).durum === oncekiDurum, "öneri durumu değişmedi (" + oncekiDurum + ")");
  ok(d.hareketler.some((h) => h.tip === "yapilmisPaketEklendi" && h.paketId === pk?.id), "hareket kaydı");
  ok((await p.locator(`[data-sonradan-paket="${pk?.id}"]`).count()) === 1, "öneri penceresinde sonradan eklenen paket satırı");

  // Açık öneri: yapılmış paket eklenince sayfası "Yapıldı", karar düğmeleri yok; paket geri alınınca yeniden karar bekler.
  const oa = await p.evaluate((k) => {
    const x = JSON.parse(localStorage.getItem(k)), y = x.oneriler.find((z) => z.muhabirId === "mu1" && z.tur === "haber");
    const b = new Date(); const g = new Date(b.getTime() + 86400000).toISOString().slice(0, 10);
    x.oneriler.unshift({ ...y, id: "o-yap", durum: "yeni", hedefTarih: g, bitisTarih: undefined, hafta: undefined, planId: undefined, paketId: undefined, planTarihi: undefined, takipId: undefined, bicim: "pkg", arsiv: undefined, zaman: b.toISOString(), haberBasligi: "اقتراح للتجربة" });
    localStorage.setItem(k, JSON.stringify(x)); localStorage.setItem(k + "-iz", String(Date.now()));
    return "o-yap";
  }, K);
  await gir("pl1", "#/oneriler/" + oa);
  ok((await p.locator("[data-oneri-plana-ekle]").count()) === 1 && (await p.locator("[data-oneri-reddet]").count()) === 1, "açık öneride karar düğmeleri var");
  await menu();
  await p.click("[data-oneri-yapilmis]");
  await p.locator("[data-yapilmis-baslik]").fill("تقرير منجز للاقتراح");
  await p.locator("[data-yapilmis-kaydet]").click(); await p.waitForTimeout(500);
  ok((await p.locator("[data-oneri-plana-ekle], [data-oneri-reddet]").count()) === 0, "yapılınca plana ekle ve reddet yok");
  ok((await p.locator("[data-oneri-yapildi]").count()) >= 1 && (await p.locator('[data-yol-adim="sonuc"][data-yol-durum="gecti"]').innerText()) === "Yapıldı" && (await p.locator('[data-yol-adim="plan"]').count()) === 0, "rozet ve yol 'Yapıldı'");
  await gir("pl1", "#/oneriler");
  ok(!(await p.locator("main").innerText()).includes("اقتراح للتجربة"), "karar bekleyenlerde yok");
  await p.locator('[data-oneri-sekme="planda"]').click(); await p.waitForTimeout(300);
  ok((await p.locator('[data-oneri="o-yap"]').first().innerText()).includes("Yapıldı"), "kartında 'Yapıldı'");
  await p.evaluate((k) => { const x = JSON.parse(localStorage.getItem(k)); x.paketler.find((y) => y.sonradan?.oneriId === "o-yap").durum = "iptal"; localStorage.setItem(k, JSON.stringify(x)); localStorage.setItem(k + "-iz", String(Date.now())); }, K);
  await gir("pl1", "#/oneriler/" + oa);
  ok((await p.locator("[data-oneri-plana-ekle]").count()) === 1, "paket kalkınca öneri yeniden karar bekliyor");

  // Plan ve stok sayfalarında yok
  await gir("pl1", "#/nextday/nd-bugun");
  ok((await p.locator(`[data-paket="${pk.id}"], [data-plan-paket="${pk.id}"]`).count()) === 0, "Next Day'de yok");
  await gir("pl1", "#/stok");
  ok(!(await p.locator("main").innerText()).includes("تقرير منجز سابقا"), "stokta yok");

  // Muhabirin Haberlerim'inde, "Sonradan eklendi" rozetiyle
  await gir("mu1", "#/paketler");
  const hab = await p.locator("[data-haberlerim]").innerText().catch(() => "");
  ok((await p.locator(`[data-haber="${pk.id}"]`).count()) === 1, "Haberlerim'de");
  // Muhasebede iş
  await gir("mh1", "#/muhasebe/muhabir/mu1");
  ok((await p.locator("[data-mh-isler]").innerText().catch(() => "")).includes("تقرير منجز سابقا"), "muhasebede muhabirin işi");

  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
