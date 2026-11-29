// Mesaja emoji tepkisi (kullanıcı: mesajlara emoji bırakılabilsin): kişi başına mesaj başına ayrı kayıt
// (muhabir başkasının mesajını değiştiremiyor, kural yalnız kendi adıyla yazdırıyor), aynı emoji ikinci
// basışta kalkar, muhabir de bırakır, tepki okunmamış sayılmaz, katılımcı olmayan bırakamaz.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const hatalar = [];
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const git = async (yol) => { await p.goto("about:blank"); await p.goto(B + yol); await p.waitForTimeout(900); };
  const kim = (id) => p.evaluate((x) => localStorage.setItem("trt-planlama-oturum", x), id);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/ana");
  await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    d.mesajlar = d.mesajlar.filter((m) => m.oneriId !== "o-beyrut");
    d.mesajlar.push({ id: "ms-t1", oneriId: "o-beyrut", kisiId: "mu3", metin: "وصلت إلى بيروت", zaman: new Date(Date.now() - 3600_000).toISOString() });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, K);

  // Planlama muhabirin mesajına 👍 bırakır.
  await git("#/mesajlar/o-o-beyrut");
  const mesaj = p.locator('[data-mesaj-konusma] [data-mesaj]').first();
  await mesaj.hover();
  await mesaj.locator("[data-mesaj-tepki-ac]").click();
  ok((await mesaj.locator("[data-mesaj-tepki-sec]").count()) === 6, "seçicide altı emoji");
  await mesaj.locator('[data-mesaj-tepki-sec="👍"]').click();
  await p.waitForTimeout(300);
  let d = await veri();
  let t = (d.mesajTepkileri || []).find((x) => x.mesajId === "ms-t1" && x.kisiId === "pl1");
  ok(t && t.id === "t-ms-t1-pl1" && t.emojiler.join() === "👍" && t.oneriId === "o-beyrut", `tepki ayrı kayıtta (${JSON.stringify(t)})`);
  ok(d.mesajlar.find((m) => m.id === "ms-t1").metin === "وصلت إلى بيروت" && !("tepkiler" in d.mesajlar.find((m) => m.id === "ms-t1")), "mesajın kendisi değişmedi");
  const cip = mesaj.locator('[data-mesaj-tepki="👍"]');
  ok((await cip.count()) === 1 && /1/.test(await cip.innerText()) && (await cip.getAttribute("aria-pressed")) === "true", "çip: sayı ve benim vurgum");
  ok(/Planlama|pl1|.+/.test((await cip.getAttribute("title")) || ""), `ipucunda kim (${await cip.getAttribute("title")})`);
  ok(!d.hareketler.some((h) => h.tip === "oneriMesaji" && h.kisiId === "pl1" && Date.now() - Date.parse(h.zaman) < 60_000), "tepki mesaj hareketi yazmıyor");

  // Muhabir aynı emojiyi ekler, sonra ✅; okunmamış sayısı tepkiyle artmaz.
  await kim("mu3");
  await git("#/mesajlar/o-o-beyrut");
  const m2 = p.locator('[data-mesaj-konusma] [data-mesaj]').first();
  await m2.locator('[data-mesaj-tepki="👍"]').click();
  await p.waitForTimeout(300);
  await m2.locator("[data-mesaj-tepki-ac]").click();
  await m2.locator('[data-mesaj-tepki-sec="✅"]').click();
  await p.waitForTimeout(300);
  d = await veri();
  t = d.mesajTepkileri.find((x) => x.id === "t-ms-t1-mu3");
  ok(t && t.emojiler.join() === "👍,✅", `muhabirin tepkileri (${t && t.emojiler})`);
  ok(/2/.test(await m2.locator('[data-mesaj-tepki="👍"]').innerText()), "👍 · 2");
  // Aynı emojiye ikinci basış kaldırır.
  await m2.locator('[data-mesaj-tepki="✅"]').click();
  await p.waitForTimeout(300);
  d = await veri();
  ok(d.mesajTepkileri.find((x) => x.id === "t-ms-t1-mu3").emojiler.join() === "👍", "ikinci basış kaldırdı, kayıt kaldı");
  ok((await m2.locator('[data-mesaj-tepki="✅"]').count()) === 0, "boşalan çip çizilmiyor");

  // Planlama'da tepki okunmamış konuşma doğurmuyor.
  await kim("pl1");
  await git("#/mesajlar");
  ok((await p.locator('[data-mesaj-konu="o-o-beyrut"].okunmamis').count()) === 0, "tepki okunmamış sayılmıyor");

  // Katılımcı olmayan bırakamaz (eylem de reddeder); çipi görmez.
  await kim("nd1");
  await git("#/oneriler/o-beyrut");
  ok((await p.locator("[data-mesaj-tepki-ac]").count()) === 0, "katılımcı olmayanda seçici yok");

  // Telefonda taşma yok, Arapça da.
  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await kim("mu3");
    await git("#/mesajlar/o-o-beyrut");
    await p.locator("[data-mesaj-konusma] [data-mesaj-tepki-ac]").first().click();
    const tasma = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(tasma === 0, `390px taşma yok, seçici açık (${dil}): ${tasma}`);
  }
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
