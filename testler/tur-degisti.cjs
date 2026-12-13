// Masa haberin türünü değiştirince muhabir bilsin (kullanıcı): önceki türe göre çekime çıkmasın.
// Zile "türü X yerine Y yaptı" düşer; başlık ya da not düzeltmesi, muhabirin kendi değişikliği düşmez.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(800); };
  const oturum = (x) => p.evaluate((x) => localStorage.setItem("trt-planlama-oturum", x), x);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/ana");
  const d0 = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  // Planda tam formla düzenlenen (taslak), muhabiri olan bir paket.
  const pk = d0.paketler.find((x) => x.planId && x.muhabirId && x.planBaslikId && x.durum === "taslak" && !x.ozelId && !x.stok);
  ok(pk, "taslak paket bulundu " + pk?.kod);
  const eskiBicim = pk.bicim ?? "pkg";
  const yeniBicim = eskiBicim === "standup" ? "voxpop" : "standup";

  const duzenle = async (islem) => {
    await git(`#/nextday/${pk.planId}`);
    await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
    const satir = p.locator(".kayit", { has: p.locator(`a[href="#/paketler/${pk.id}"]`) }).first();
    await satir.locator('button[aria-label="Düzenle"], button[title="Düzenle"]').first().click();
    await p.waitForTimeout(300);
    const f = p.locator(".form-kutu", { has: p.locator("[data-paket-strap]") }).first();
    await islem(f);
    await f.getByRole("button", { name: "Kaydet" }).first().click();
    await p.waitForTimeout(400);
  };
  const hareketler = () => p.evaluate(([k, id]) => JSON.parse(localStorage.getItem(k)).hareketler.filter((h) => h.paketId === id && h.tip === "paketTuruDegisti"), [K, pk.id]);

  // Yalnız başlık düzeltmesi: muhabire bir şey gitmez.
  await duzenle((f) => f.locator("[data-paket-strap]").fill(pk.baslik + " ."));
  ok((await hareketler()).length === 0, "başlık düzeltmesi muhabire gitmiyor");

  await duzenle((f) => f.locator("[data-paket-bicim]").selectOption(yeniBicim));
  let h = await hareketler();
  ok(h.length === 1 && h[0].veri.kime === pk.muhabirId && h[0].veri.yeniBicim === yeniBicim, "tür değişince muhabire hareket");

  // Muhabirin zilinde okunur cümle.
  await oturum(pk.muhabirId);
  await git("#/ana");
  await p.click(`button[aria-label="Bildirimler"]`);
  await p.waitForTimeout(300);
  const satir = await p.locator(`[data-bildirim="${h[0].id}"]`).innerText().catch(() => "");
  ok(/haber türünü .+ yerine .+ yaptı/.test(satir), "muhabirin zilinde: " + satir.replace(/\s+/g, " ").slice(0, 90));
  // Kol değişince de (tür aynı).
  await oturum("pl1");
  const yeniKol = pk.tur === "ekonomi" ? "haber" : "ekonomi";
  await duzenle((f) => f.locator("label", { hasText: /^Masa/ }).locator("select").first().selectOption(yeniKol));
  h = await hareketler(); // en yeni başta
  ok(h.length === 2 && h[0].veri.yeniKol === yeniKol && !h[0].veri.yeniBicim, "masa değişince de hareket (tür aynı)");

  // Muhabirin kendi değişikliği kendisine düşmez: muhabir düzenleyemiyorsa zaten yok; hareketi yazan muhabir değil.
  ok(h.every((x) => x.kisiId !== pk.muhabirId), "hareketi yazan muhabir değil");

  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
