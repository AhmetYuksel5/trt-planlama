// Günlük masraf (kullanıcı: saha görevinde konaklama, kameraman gibi kalemler günlük giriliyor; toplam
// hesaplansın): kalemde "Günlük", gün sayısı saha görevinin gün sayısıyla başlar, tutar günlük × gün.
// Öneri formunda, paketin masraf formunda ve Stok tablosunun ek masraf hücresinde.
// Kural src/saha.ts (sahaGunSayisi, gunlukTutar), src/eylemler.ts (temizMasraflar, masrafEkle).
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1300, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(e.message));
  const veri = () => p.evaluate((K) => JSON.parse(localStorage.getItem(K)), K);
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1500); };
  await p.goto(B + "surum.json");
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "mu1"); localStorage.setItem("trt-planlama-dil", "tr"); });
  await git("#/");

  // 1. Öneri formu: saha görevi 4 gün; günlük kalemin günü 4'ten başlar, tutar 100 × 4 = 400.
  await git("#/oneriler/yeni");
  await p.click("[data-oneri-saha]");
  await p.waitForTimeout(200);
  const d0 = await veri();
  const bas = d0.planlar.find((x) => x.id === "nd-yarin").tarih;
  const bit = await p.evaluate((g) => { const t = new Date(g + "T00:00:00Z"); t.setUTCDate(t.getUTCDate() + 3); return t.toISOString().slice(0, 10); }, bas);
  const tarihSec = async (sec, gun) => {
    const el = p.locator(sec);
    if ((await el.evaluate((x) => x.tagName)) === "INPUT") await el.fill(gun);
    else { await el.click(); await p.locator(`[data-gun="${gun}"]`).first().click(); }
  };
  await tarihSec("[data-saha-baslangic]", bas);
  await tarihSec("[data-saha-bitis]", bit);
  await p.click("[data-saha-kutusu] [data-oneri-masraf-ekle]");
  await p.click("[data-saha-kutusu] [data-oneri-masraf-tur='konaklama']");
  await p.click("[data-saha-kutusu] [data-oneri-masraf-gunluk]");
  ok((await p.locator("[data-oneri-masraf-gun]").inputValue()) === "4", "gün sayısı saha görevinden: 4");
  await p.fill("[data-oneri-masraf-gunluk-tutar]", "100");
  const hesap = await p.locator("[data-oneri-masraf-hesap]").innerText();
  ok(/100.*× 4.*= 400/.test(hesap), "hesap: " + hesap);
  await p.fill("[data-oneri-masraf-gun]", "6");
  ok(/= 600/.test(await p.locator("[data-oneri-masraf-hesap]").innerText()), "gün elle değişir: 600");
  await p.click("[data-oneri-masraf-gunluk]");
  ok((await p.locator("[data-oneri-masraf-tutar]").count()) === 1 && (await p.locator("[data-oneri-masraf-gun]").count()) === 0, "günlük kapanınca düz tutar");

  // 2. Paketin masraf formu: günlük 250 × 3 = 750, kayıtta günlük ve gün.
  await p.goto(B + "surum.json");
  const pid = await p.evaluate((K) => {
    const d = JSON.parse(localStorage.getItem(K));
    const pk = d.paketler.find((x) => x.durum === "onaylandi" && !x.isaret && !x.masaTakibi && !x.ozelId && !x.adim && !x.masrafOnayi && d.kisiler.find((k) => k.id === x.muhabirId)?.birim === "muhabir");
    if (pk) localStorage.setItem("trt-planlama-oturum", pk.muhabirId);
    return pk?.id;
  }, K);
  ok(!!pid, "masraf girilebilen paket var");
  if (pid) {
    await git(`#/paketler/${pid}/yapim`);
    await p.locator("[data-masraf-ac]").first().click();
    await p.click("[data-masraf-tur='cekim']");
    await p.click("[data-masraf-gunluk]");
    await p.fill("[data-masraf-tutar]", "250");
    await p.fill("[data-masraf-gun]", "3");
    ok(/250.*× 3.*= 750/.test(await p.locator("[data-masraf-hesap]").innerText()), "paket formunda hesap");
    await p.click("[data-masraf-ekle]");
    await p.waitForTimeout(400);
    const m = (await veri()).paketler.find((x) => x.id === pid).masraflar.at(-1);
    ok(m.tutar === 750 && m.gunluk === 250 && m.gun === 3, `kayıtta tutar 750, günlük 250 × 3 (${m.tutar}, ${m.gunluk}, ${m.gun})`);
    ok(/× 3/.test(await p.locator("[data-masraf-listesi]").first().innerText()), "masraf listesinde günlük hesap");
  }

  // 3. Stok tablosu: ek masraf hücresinde "× gün =" ve toplama günlük kalemin tutarı girer.
  await p.goto(B + "surum.json");
  const id = await p.evaluate((K) => {
    localStorage.setItem("trt-planlama-oturum", "pl1");
    const d = JSON.parse(localStorage.getItem(K));
    const o = d.oneriler.find((x) => ["yeni", "degerlendiriliyor"].includes(x.durum) && x.muhabirId && !x.ekMasraf && !x.saha);
    // Bu haftanın saha görevli önerisi: Stok'ta, ek masraf hücresi önerinin satırında.
    const g = new Date();
    const f = (n) => new Date(g.getTime() + n * 864e5).toISOString().slice(0, 10);
    o.hedefTarih = f(2);
    o.teslimTahmini = f(2);
    o.sahaGerekli = true;
    o.saha = { mekan: "مخيم", baslangic: f(1), bitis: f(4), paketler: [1, 2, 3, 4].map((i) => ({ strap: "قصة " + i })) };
    o.masraflar = [
      { id: "g1", tur: "konaklama", tutar: 400, gunluk: 100, gun: 4, para: "USD", aciklama: "فندق قرب الحدود", kisiId: "pl1", zaman: "2026-12-17T08:00:00Z" },
      { id: "g2", tur: "ulasim", tutar: 50, para: "USD", kisiId: "pl1", zaman: "2026-12-17T08:00:00Z" },
    ];
    localStorage.setItem(K, JSON.stringify(d));
    return o.id;
  }, K);
  await git("#/stok/teklifler");
  const hucre = p.locator(`[data-tablo-satir="o-${id}"] [data-tablo-hucre="masraf"]`).first();
  if (await hucre.count()) {
    // Karma tasarım (stok-paket.md › Ek masraf): hücrede küçük defter, ayrıntı basınca açılan kartta.
    const x = (await hucre.innerText()).replace(/\s+/g, " ");
    // Tek para biriminde satırda yalnız sayı, birim toplamda bir kez (dar sütun); gün tutarın yanında.
    ok(/400 ×4/.test(x) && /\b50\b/.test(x) && /USD ?450/.test(x) && !/USD ?400/.test(x) && !/فندق/.test(x), "hücrede defter: kalem, gün, toplam; açıklama yok: " + x);
    await hucre.locator("[data-ms-ac]").click();
    const kart = p.locator("[data-ms-kart]");
    const k = (await kart.innerText().catch(() => "")).replace(/\s+/g, " ");
    ok(/100 × 4/.test(k) && /فندق قرب الحدود/.test(k) && /USD ?450/.test(k), "döküm kartında hesap, açıklama, toplam: " + k);
    const kk = await kart.boundingBox();
    ok(kk && kk.x >= 0 && kk.x + kk.width <= 1300 && kk.y >= 0, "kart ekranın içinde");
    await p.keyboard.press("Escape");
    ok((await kart.count()) === 0, "Esc ile kapanır");
    ok(/USD ?450/.test(await p.locator("[data-ms-hafta]").innerText()), "haftanın ek masrafı tablonun altında");
    // Telefon: kartta tek katlanır satır.
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForTimeout(500);
    const tel = p.locator(`[data-tablo-satir="o-${id}"] [data-ms-tel]`);
    ok((await tel.count()) === 1 && /USD ?450/.test(await tel.locator("summary").innerText()), "telefonda katlanır satırda toplam");
    ok((await tel.locator("summary").boundingBox()).height >= 44, "katlanır satır 44 px");
    await tel.locator("summary").click();
    ok(/100 × 4/.test(await tel.innerText()), "açılınca döküm");
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "390 px taşma yok");
  } else ok(false, "öneri Stok tablosunda yok");

  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
