// Haftalıkta seçilen haber türü metinde (kullanıcı: ne seçilirse seçilsin çıkmıyordu): formdan seçilen tür belgede,
// çıktıda, klasik, Modern, AP ve serbest görünümde PKG satırının sonunda; PKG'de ek yok. 390 pikselde taşma yok.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const KOD = { longPkg: "Long PKG", voxpop: "Vox Pop", walktalk: "W&T", feature: "Feature", ozelRoportaj: "Interview", hikayem: "My Story", videowall: "VideoWall", rushes: "Rushes", ulay: "Ulay", sot: "SOT", ulaySot: "Ulay + SOT", overlay: "Overlay", standup: "Standup", gfx: "GFX" };
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (x) => x.accept());
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(900); };
  const oku = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/haftalik");
  // Haftada yalnız türü bilinen paketler: her tür bir kalem, ilki PKG.
  const { hid } = await p.evaluate(([k, turler]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.durum === "hazirlik");
    const ornek = h.kalemler.find((x) => x.tarih && x.baslikId) ?? d.haftalik.flatMap((x) => x.kalemler).find((x) => x.tarih && x.baslikId);
    const mu = d.kisiler.find((x) => x.birim === "muhabir" && !x.pasif).id;
    h.kalemler = turler.map((t, i) => ({ id: "kt-" + t, tarih: h.baslangic, baslikId: ornek.baslikId, tur: "haber", metin: "", bicimler: [t], paketBasligi: "STRAP" + i + "X", muhabirler: [mu], karar: "bekliyor" }));
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { hid: h.id };
  }, [K, ["pkg", ...Object.keys(KOD)]]);

  // Formdan seçim: ilk kalem PKG'den Vox Pop'a, kayda ve ekrana geçer.
  await git("#/haftalik/" + hid);
  const kart = p.locator('main [data-kalem="kt-pkg"]').first();
  const satir = () => p.locator("main [data-kalem-pkg]", { hasText: "STRAP0X" }).first().innerText();
  ok(!/Vox|PKG$/.test((await satir()).trim()), "PKG'de satır sonunda ek yok");
  await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  await kart.scrollIntoViewIfNeeded();
  await kart.hover();
  await p.waitForTimeout(200);
  await kart.locator('button[title="Düzenle"]:visible, button[aria-label="Düzenle"]:visible').first().click();
  await p.waitForTimeout(400);
  await p.locator("[data-paket-bicim]").first().selectOption("voxpop");
  await p.locator("main").getByRole("button", { name: "Kaydet" }).first().click();
  await p.waitForTimeout(500);
  ok((await oku()).haftalik.find((h) => h.id === hid).kalemler.find((k) => k.id === "kt-pkg").bicimler[0] === "voxpop", "formdan seçilen tür kayıtta");
  ok(/Vox Pop\s*$/.test(await satir()), "plan ekranında satırın sonunda: " + (await satir()));
  if (process.env.EKRAN) await p.screenshot({ path: `${process.env.EKRAN}/tur-klasik.png` });

  const turler = ["Vox Pop", ...Object.values(KOD)];
  // Satırdaki metinde "STRAPnX … <tür>" aranır.
  const eksik = (l) => turler.filter((ad, i) => !l.some((x) => x.includes(`STRAP${i}X`) && x.replace(/[\u2066-\u2069\u200e\u200f]/g, "").trim().endsWith(ad)));
  const satirlar = (s) => p.locator(s).evaluateAll((l) => l.map((x) => x.innerText));
  let e = eksik(await satirlar("main [data-kalem-pkg]"));
  ok(!e.length, "klasik: her tür satırın sonunda " + e);
  await p.locator('[data-hf-gorunum="serbest"]').click();
  await p.waitForTimeout(1800);
  e = eksik(await satirlar("main .ProseMirror p"));
  ok(!e.length, "serbest: her tür satırın sonunda " + e);
  await p.locator('[data-hf-gorunum="ap"]').click();
  await p.waitForTimeout(900);
  // Kartlar kapalı gelir: Vox Pop'un ve Long PKG'nin kartı açılıp türüne bakılır.
  const ap = [];
  for (const i of [0, 1]) {
    await p.locator("[data-ap-haftalik] [data-ap-kart]").nth(i).click();
    await p.waitForTimeout(250);
    ap.push(...(await p.locator("[data-ap-oge] .ap-oge-tur").allInnerTexts()));
  }
  ok(/Vox Pop/.test(ap.join()) && /Long PKG/.test(ap.join()), "AP: tür kendi adıyla: " + ap);
  await p.locator('[data-hf-gorunum="klasik"]').click();
  await p.evaluate(() => localStorage.setItem("trt-planlama-tasarim", "modern"));
  await git("#/haftalik/" + hid);
  const modern = await satirlar("main .mh-satir[data-kalem] .mh-satir-icerik");
  ok(modern.length > 0 && turler.every((ad, i) => modern.some((x) => x.includes(`STRAP${i}X`) && x.includes(ad))), `Modern: her tür (${modern.length} satır)`);
  await p.evaluate(() => localStorage.removeItem("trt-planlama-tasarim"));
  await git(`#/haftalik/${hid}/cikti`);
  e = eksik(await satirlar(".cikti-sarici [data-kalem-pkg]"));
  ok(!e.length, "çıktı: her tür satırın sonunda " + e);
  const [dl] = await Promise.all([p.waitForEvent("download"), p.getByRole("button", { name: /Word/ }).first().click()]);
  const w = require("fs").readFileSync(await dl.path(), "utf8");
  ok(turler.every((x) => w.includes(x.replace("&", "&amp;"))), "Word dosyasında türler var");

  await p.setViewportSize({ width: 390, height: 844 });
  for (const dil of ["tr", "ar"]) {
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await git("#/haftalik/" + hid);
    ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `390 ${dil}: taşma yok`);
  }
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
