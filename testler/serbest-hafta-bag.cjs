// Weekly serbest belgesi klasikle birebir ve satırlar kayda bağlı (4. aşama; kullanıcı: Next Day'deki gibi birebir aynısı).
// Belge haftanın kaydından kurulur: her satır klasik çıktıda var (fazlalık yok), çıktıdaki her "YER / …" satırı belgede
// (eksik yok). Bağlı satırda yazılan kayda geçer: gelişme metni ("kg:"), PKG strap'i ("kp:"), not ("kn:"), biçim kodları
// ("kb:"). Tanınan bağsız PKG satırında ✓ Weekly kalemi açar ve satır ona bağlanır.
const { chromium } = require(process.env.PW || "playwright");
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
const HF = "hf-gelecek";
const ESIT = 3000;
const bekle = (p, ms) => p.waitForTimeout(ms);
const sade = (s) => s.replace(/[ً-ْـ]/g, "").replace(/\s+/g, " ").trim();
const kayit = (p) => p.evaluate((K) => JSON.parse(localStorage.getItem(K)), K);
const kalem = (d, id) => d.haftalik.find((h) => h.id === HF).kalemler.find((k) => k.id === id);

(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 1000 }, permissions: ["clipboard-read", "clipboard-write"] })).newPage();
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(e.message));
  p.on("dialog", (d) => d.accept());
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-hf-gorunum", "serbest"); });

  // Klasik çıktı (kayıttan)
  await p.goto("about:blank");
  await p.goto(B + `#/haftalik/${HF}/cikti`);
  await bekle(p, 2000);
  const cikti = (await p.locator("main").innerText()).split("\n").map(sade).filter(Boolean);

  await p.goto("about:blank");
  await p.goto(B + `#/haftalik/${HF}`);
  await bekle(p, ESIT);
  const ed = p.locator("[data-sb-duzenleyici]");
  const serbest = await ed.evaluate((el) => {
    // Hareketler kilitli bölümde (düzenleyicinin üstünde), satırları ondan.
    const l = [...document.querySelectorAll("[data-sb-hareketler] p")].map((x) => x.textContent.trim());
    for (const n of el.children) {
      if (n.matches(".sb-cip, [data-sb-cip]") || n.querySelector(".sb-cip-govde")) continue;
      const k = n.cloneNode(true);
      k.querySelectorAll(".sb-pkg-uc, .rozet, [data-sb-pkg-ac], .sb-cip-uc").forEach((x) => x.remove());
      const t = k.textContent.trim();
      if (t) l.push(t);
    }
    return l;
  });
  const sSade = serbest.map(sade);
  ok(sSade.length > 20, `serbest belgede satırlar (${sSade.length})`);
  const fazla = sSade.filter((x) => !cikti.includes(x));
  ok(!fazla.length, "serbestte klasikte olmayan satır yok" + (fazla.length ? ": " + fazla.join(" | ") : ""));
  const eksik = cikti.filter((x) => x.includes(" / ") && /[؀-ۿ]/.test(x) && !sSade.includes(x));
  ok(!eksik.length, "klasikteki her YER / satırı serbestte" + (eksik.length ? ": " + eksik.join(" | ") : ""));
  // Etiketler dahil (المراسل / المراسلون, masa, PKG): klasikteki her Arapça satır serbestte; başlık ve kilitli
  // hareketler bölümünün başlığı belgenin dışında.
  const tumEksik = cikti.filter((x) => /[\u0600-\u06ff]/.test(x) && !x.startsWith("الأجندة الأسبوعية") && x !== "تحركات المراسلين" && !sSade.includes(x));
  ok(!tumEksik.length, "klasikteki her satır (etiketler dahil) serbestte" + (tumEksik.length ? ": " + tumEksik.join(" | ") : ""));
  // Sıra da aynı: serbestteki satırlar çıktıda aynı sırada.
  let j = 0;
  const sirasiz = [];
  for (const x of sSade) {
    const i = cikti.indexOf(x, j);
    if (i < 0) sirasiz.push(x);
    else j = i + 1;
  }
  ok(!sirasiz.length, "satırların sırası çıktıyla aynı" + (sirasiz.length ? ": " + sirasiz.slice(0, 4).join(" | ") : ""));

  const sonaYaz = async (sec, ek) => {
    const s = ed.locator(sec).first();
    await s.click();
    await p.keyboard.press("End");
    await p.keyboard.type(ek);
    await p.keyboard.press("Escape");
    await ed.locator("h4").first().click();
  };
  // Gelişme satırı: metin kayda.
  const kg = await ed.locator("p[data-bag^='kg:']").first().getAttribute("data-bag");
  await sonaYaz(`p[data-bag="${kg}"]`, " تجربة الربط");
  // Not satırı ve biçim satırı.
  const kn = await ed.locator("p[data-bag^='kn:']").first().getAttribute("data-bag");
  await sonaYaz(`p[data-bag="${kn}"]`, " ملاحظة");
  const kbSatir = ed.locator("p[data-bag^='kb:']", { hasText: "LIVE" }).first();
  const kb = await kbSatir.getAttribute("data-bag");
  await kbSatir.click();
  await p.keyboard.press("End");
  await p.keyboard.type(" + W&T");
  await p.keyboard.press("Escape");
  await ed.locator("h4").first().click();
  await bekle(p, ESIT);
  let d = await kayit(p);
  ok((kalem(d, kg.slice(3))?.metin || "").includes("تجربة الربط"), "gelişme satırında yazılan kalemin metnine geçti");
  ok((kalem(d, kn.slice(3))?.not || "").includes("ملاحظة"), "not satırında yazılan kalemin notuna geçti");
  ok((kalem(d, kb.slice(3))?.bicimler || []).includes("walktalk"), "biçim satırına eklenen kod kalemin biçimlerine geçti: " + JSON.stringify(kalem(d, kb.slice(3))?.bicimler));
  ok(await ed.locator(`p[data-bag="${kg}"]`).count() === 1, "düzenlenen satır bağını korudu");

  // Tanınan bağsız PKG satırı: ✓ Weekly kalemi açar.
  const muhabir = d.kisiler.find((k) => k.id === "mu7");
  const sayi = d.haftalik.find((h) => h.id === HF).kalemler.length;
  await ed.click();
  await p.keyboard.press("Control+End");
  await p.keyboard.press("Enter");
  await p.keyboard.type("ملف أسبوعي تجريبي");
  await p.keyboard.press("Control+Alt+3");
  await p.keyboard.press("End");
  await p.keyboard.press("Enter");
  await p.keyboard.type("أنقرة / تقرير أسبوعي للربط" + (muhabir ? " / " + muhabir.ad.ar.trim() : ""));
  await p.keyboard.press("Escape");
  await ed.locator("h4").first().click();
  await bekle(p, ESIT);
  const oneri = ed.locator("p.sb-pkg-oneri", { hasText: "تقرير أسبوعي للربط" });
  ok((await oneri.count()) === 1, "tanınan satır PKG önerisi");
  d = await kayit(p);
  ok(d.haftalik.find((h) => h.id === HF).kalemler.length === sayi, "öneri kendiliğinden kalem açmadı: " + JSON.stringify(d.haftalik.find((h) => h.id === HF).kalemler.slice(sayi)) + " " + (await ed.locator("p", { hasText: "تقرير أسبوعي للربط" }).evaluateAll((l) => l.map((x) => x.dataset.bag + "/" + x.className + "/" + x.dataset.sbSatirTuru))));
  await oneri.locator("[data-sb-pkg-onayla]").click();
  await bekle(p, ESIT);
  d = await kayit(p);
  const yeni = d.haftalik.find((h) => h.id === HF).kalemler.find((k) => k.paketBasligi === "تقرير أسبوعي للربط");
  ok(!!yeni && (yeni.bicimler || []).includes("pkg"), "✓ PKG kalemi açtı");
  ok(yeni && d.basliklar.find((x) => x.id === yeni.baslikId)?.ad === "ملف أسبوعي تجريبي", "kalem satırın dosyasında");
  ok(yeni && yeni.yer === "أنقرة", "kalemin yeri satırdan: " + yeni?.yer);
  if (muhabir) ok(yeni && yeni.muhabirler.includes(muhabir.id), "kalemin muhabiri satırdan");
  ok(yeni && (await ed.locator(`p[data-bag="kp:${yeni.id}"]`).count()) === 1, "satır yeni kaleme bağlandı");
  ok((await ed.locator("p", { hasText: "تقرير أسبوعي للربط" }).count()) === 1, "satır ikinci kez eklenmedi");
  ok(yeni && (await ed.evaluate((el, id) => { const l = [...el.children]; const i = l.findIndex((x) => x.dataset.bag === "kp:" + id); return l[i - 1]?.textContent.trim(); }, yeni.id)) === "PKG PROPOSAL", "yeni PKG'nin üstünde PKG PROPOSAL etiketi");
  // PKG satırı ("kp:"): strap'e yazılan kayda.
  if (yeni) {
    const s = ed.locator(`p[data-bag="kp:${yeni.id}"]`);
    await s.click();
    await p.keyboard.press("End");
    for (let i = 0; i < muhabir.ad.ar.trim().length + 3; i++) await p.keyboard.press("Backspace");
    await p.keyboard.type(" مختصر / " + muhabir.ad.ar.trim());
    await p.keyboard.press("Escape");
    await ed.locator("h4").first().click();
    await bekle(p, ESIT);
    d = await kayit(p);
    ok(kalem(d, yeni.id)?.paketBasligi === "تقرير أسبوعي للربط مختصر", "PKG satırında yazılan strap'e geçti: " + kalem(d, yeni.id)?.paketBasligi);
  }

  // Yeniden açılışta yazılanlar duruyor, fazladan satır yok.
  await p.goto("about:blank");
  await p.goto(B + `#/haftalik/${HF}`);
  await bekle(p, ESIT);
  ok((await ed.locator(`p[data-bag="${kg}"]`).innerText()).includes("تجربة الربط"), "yeniden açılışta yazı duruyor");
  ok((await ed.locator("p", { hasText: "تقرير أسبوعي للربط" }).count()) === 1, "yeniden açılışta satır bir kez");
  ok((await ed.locator("p", { hasText: "تقرير أسبوعي للربط مختصر" }).count()) === 1, "yeniden açılışta strap duruyor");
  // Kopyala-yapıştır çift kalem açmaz (kullanıcı): kopya düz metin kalır; değiştirilince yeni kalem olur.
  const kSay = async () => (await kayit(p)).haftalik.find((h) => h.id === HF).kalemler.length;
  const kgKopya = ed.locator("p[data-bag^='kg:']").first();
  const kgMetni = (await kgKopya.innerText()).trim();
  const kOnce = await kSay();
  await kgKopya.click({ clickCount: 3 });
  await p.keyboard.press("Control+c");
  // Belgenin sonuna (uzun satırın ortasında End satırın görsel sonuna gider, Enter satırı bölerdi).
  await p.keyboard.press("Control+End");
  await p.keyboard.press("Enter");
  await p.keyboard.press("Control+v");
  await p.keyboard.press("Escape");
  await ed.locator("h4").first().click();
  await bekle(p, ESIT);
  ok((await kSay()) === kOnce, `kopyala-yapıştır yeni kalem açmadı (${kOnce} → ${await kSay()})`);
  ok((await ed.locator("p", { hasText: kgMetni }).count()) === 2, "kopya belgede duruyor");
  const kgKopyasi = ed.locator("p:not([data-bag])", { hasText: kgMetni });
  await kgKopyasi.click();
  await p.keyboard.press("End");
  await p.keyboard.type(" نسخة معدلة");
  await p.keyboard.press("Escape");
  await ed.locator("h4").first().click();
  await bekle(p, ESIT);
  ok((await kSay()) === kOnce + 1, "değiştirilen kopya yeni kalem oldu");

  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
