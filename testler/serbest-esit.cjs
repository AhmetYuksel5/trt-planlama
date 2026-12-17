// Serbest belge klasikle birebir (kullanıcı: yeni açılan planda serbestte fazlalık var, birebir aynısı olacak):
// yeni planın serbest belgesi planın kaydından kurulur; serbestteki her satır klasik çıktıda var (fazlalık yok),
// çıktıdaki her "YER / …" satırı serbestte var (eksik yok). Dünün serbest belgesi kopyalanmaz.
const { chromium } = require(process.env.PW || "playwright");
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
const bekle = (p, ms) => p.waitForTimeout(ms);
const sade = (s) => s.replace(/[ً-ْـ]/g, "").replace(/\s+/g, " ").trim();

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(e.message));
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-dil", "tr"); });
  // Dünün (bugünün) planında serbest belge ve yalnız ona ait bir satır.
  await p.evaluate(() => localStorage.setItem("trt-planlama-nd-gorunum", "serbest"));
  await p.goto("about:blank");
  await p.goto(B + "#/nextday/nd-bugun");
  await bekle(p, 2500);
  await p.locator("[data-sb-duzenleyici]").click();
  await p.keyboard.press("Control+End");
  await p.keyboard.press("Enter");
  await p.keyboard.type("سطر حر من الأمس");
  await bekle(p, 1500);

  // Klasik çıktı (kayıttan)
  await p.goto("about:blank");
  await p.goto(B + "#/nextday/nd-yarin/cikti");
  await bekle(p, 2000);
  const cikti = (await p.locator("main").innerText()).split("\n").map(sade).filter(Boolean);

  // Serbest belge
  await p.goto("about:blank");
  await p.goto(B + "#/nextday/nd-yarin");
  await bekle(p, 3000);
  const serbest = await p.locator("[data-sb-duzenleyici]").evaluate((el) => {
    const l = [];
    for (const n of el.querySelectorAll("p, h1, h2, h3, h4, .sb-cip-govde")) {
      if (n.closest(".sb-cip-govde") && n.matches("p")) continue;
      // Satırın kendi yazısı (rozet, bağlantı ve etiket dışında)
      const k = n.cloneNode(true);
      k.querySelectorAll(".sb-pkg-uc, .rozet, [data-sb-pkg-ac], .sb-cip-uc, [data-plan-oneri], [data-sb-kaydet]").forEach((x) => x.remove());
      const t = k.textContent.trim();
      if (t) l.push(t);
    }
    return l;
  });
  const sSade = serbest.map(sade);
  ok(sSade.length > 10, `serbest belgede satırlar (${sSade.length})`);
  ok(!sSade.some((x) => x.includes("سطر حر من الأمس")), "dünün serbest satırı yeni plana geçmedi");
  const fazla = sSade.filter((x) => !cikti.includes(x));
  ok(!fazla.length, "serbestte klasikte olmayan satır yok" + (fazla.length ? ": " + fazla.join(" | ") : ""));
  const eksik = cikti.filter((x) => x.includes(" / ") && /[\u0600-\u06ff]/.test(x) && !sSade.includes(x));
  ok(!eksik.length, "klasikteki her YER / satırı serbestte" + (eksik.length ? ": " + eksik.join(" | ") : ""));
  ok(!sSade.some((x) => /PKG$/.test(x)), "PKG satırının sonunda kod yok");
  // Başlıkların bölümünde klasikteki her satır (kullanıcının yüklediği güncel metin: المراسلون / المراسل, PKG /
  // PKG PROPOSAL, LIVE etiketleri ve slug) serbestte, aynı sırayla.
  const olaylar = cikti.indexOf("الأحداث الإخبارية");
  const bitis = cikti.indexOf("متابعات");
  const bolum = cikti.slice(olaylar + 1, bitis < 0 ? undefined : bitis);
  const sOlay = sSade.slice(sSade.indexOf("الأحداث الإخبارية") + 1);
  const bEksik = bolum.filter((x) => !sOlay.includes(x));
  ok(olaylar >= 0 && !bEksik.length, "başlık bölümünde klasikteki her satır serbestte" + (bEksik.length ? ": " + bEksik.join(" | ") : ""));
  ok(["المراسلون", "المراسل", "PKG PROPOSAL"].every((x) => sOlay.includes(x)), "etiket satırları var");
  {
    let j = 0;
    const sirasiz = bolum.filter((x) => { const i = sOlay.indexOf(x, j); if (i < 0) return true; j = i + 1; return false; });
    ok(!sirasiz.length, "başlık bölümü klasikle aynı sırada" + (sirasiz.length ? ": " + sirasiz.slice(0, 3).join(" | ") : ""));
  }
  // Bağlı satıra yazıp imleç satırdayken sayfadan çıkınca yazı kaybolmaz (eşitleyicinin son değerleri belgede saklı).
  const satir = p.locator("[data-sb-duzenleyici] p[data-bag^='g:']").first();
  const bag = await satir.getAttribute("data-bag");
  await satir.click();
  await p.keyboard.press("End");
  await p.keyboard.type(" اختبار الحفظ");
  // 0,7 sn'lik yazma beklemesi dolmadan çık: bekleyen yazı sayfa kapanırken yazılmalı.
  await bekle(p, 200);
  await p.goto("about:blank");
  // Gerçek kipte kapanan sekmenin yazan kaydı silinir (pagehide); demoda kayıt bütün yazıldığı için silinmiyor, burada elle.
  // Uygulamasız aynı kaynaklı sayfada (açık uygulama demo kaydını bütün yazıp eskisini geri getirirdi).
  await p.goto(B + "surum.json");
  await p.evaluate((K) => { const k = JSON.parse(localStorage.getItem(K)); k.serbestVarliklar = []; localStorage.setItem(K, JSON.stringify(k)); }, K);
  await p.goto(B + "#/nextday/nd-yarin");
  await bekle(p, 4000);
  const sonra = await p.locator(`[data-sb-duzenleyici] p[data-bag="${bag}"]`).innerText();
  const kayit = await p.evaluate(([K, id]) => JSON.parse(localStorage.getItem(K)).gelismeler.find((g) => g.id === id)?.metin, [K, bag.slice(2)]);
  ok(sonra.includes("اختبار الحفظ"), "yeniden açılışta yazı belgede duruyor");
  // Bağlı satırdaki yazı kayda kendiliğinden geçmez, türetilmiş etiketler de kayıttan yeniden yazılmaz (kullanıcı:
  // bağları elle yapalım; serbest-kayit.cjs).
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
