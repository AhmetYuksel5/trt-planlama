// Demonun içeriği arayüzün dilinde (kullanıcı: kurumda içerik Arapça, demoda arayüz hangi dildeyse içerik de o
// dilde). Örnek içerik sözlükle (ornekCeviri.ts) çevrilir; arayüz dili değişince kayıt sıfırlanmadan yerinde
// döner; kullanıcının yazdığı kalır; içerik alanının yönü yazılana göre. Otomatik testte içerik Arapça kalıyor
// (öbür testler Arapça örneğe bakıyor); burada `trt-planlama-ornek-dil` = "arayuz" ile arayüz diline bağlanır.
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
  const ac = async (yol) => { await p.goto("about:blank"); await p.goto(B + yol); await p.waitForTimeout(1500); };
  const kayit = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  // Arapça kalması beklenen: kurumun posta kalıbı (çağrı, yanıt, posta) ve hareket izi.
  const arapcaKalan = (d) => {
    const ar = /[؀-ۿ]/; let n = 0; const ornek = [];
    const gez = (x, k) => {
      if (typeof x === "string") { if (ar.test(x)) { n++; if (ornek.length < 5) ornek.push(k + ": " + x.slice(0, 50)); } return; }
      if (Array.isArray(x)) return x.forEach((o) => gez(o, k));
      if (x && typeof x === "object") for (const [a, v] of Object.entries(x)) if (a !== "ar" && a !== "kaynak") gez(v, k + "." + a);
    };
    // Bütün kayıt; gündemin dış kaynaklı haberinden doğan takvim adayı ve kaynak adresi orijinal dilinde (bilerek).
    for (const a of Object.keys(d)) if (a !== "takvimAdaylari") gez(d[a], a);
    return { n, ornek };
  };

  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "ar"); localStorage.setItem("trt-planlama-ornek-dil", "arayuz"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await ac("#/ana");
  const arKayit = await kayit();
  const sec = (d) => d.oneriler.filter((o) => !o.id.startsWith("o-test")).map((o) => [o.id, o.haberBasligi, o.gelisme]);
  ok(arKayit.basliklar.some((x) => x.ad === "السودان"), "Arapça arayüzde örnek içerik Arapça");

  // Kullanıcının demoda yazdığı öneri (çevrilmez).
  await p.evaluate((k) => { const d = JSON.parse(localStorage.getItem(k)); d.oneriler.push({ ...d.oneriler[0], id: "o-test-yazilan", haberBasligi: "Kullanıcının yazdığı başlık" }); localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now())); }, K);

  // Arayüz Türkçe olunca (dil seçicisi) içerik yerinde Türkçeye döner.
  await ac("#/ana");
  await p.evaluate(() => document.querySelector('[lang="tr"][aria-pressed], button[role="menuitemradio"][lang="tr"]')?.click());
  await p.waitForTimeout(800);
  let trKayit = await kayit();
  if (!trKayit.basliklar.some((x) => x.ad === "Sudan")) {
    // Seçici menüde kapalıysa: dil ayarlanıp yeniden açılır (yüklemede de çevrilir).
    await p.evaluate(() => localStorage.setItem("trt-planlama-dil", "tr"));
    await ac("#/ana");
    trKayit = await kayit();
  }
  ok(trKayit.basliklar.some((x) => x.ad === "Sudan"), "Türkçe arayüzde dosya adı Türkçe (Sudan)");
  const kalan = arapcaKalan(trKayit);
  ok(kalan.n === 0, `kayıtta Arapça kalan yok (${kalan.n}) ${kalan.ornek.join(" || ")}`);
  const yk = trKayit.yanitlar.find((y) => /\[ND-/.test(y.konu ?? ""));
  ok(!!yk && /^RE: Ertesi günün plan talebi \/ .+ - .+ \[ND-\d+\]$/.test(yk.konu), `posta yanıtının konusu Türkçe, etiketi yerinde (${yk?.konu})`);
  ok(trKayit.bahsetmeler.every((b) => !/@[\u0600-\u06FF]/.test(b.metin)), "anmadaki ad Türkçe yazımıyla");
  ok(trKayit.oneriler.find((o) => o.id === "o-test-yazilan")?.haberBasligi === "Kullanıcının yazdığı başlık", "kullanıcının yazdığı metin olduğu gibi");
  ok(trKayit.paketler.some((x) => /^[^؀-ۿ]+: /.test(x.baslik ?? "") && x.id.startsWith("pa-")), "kalıplı arşiv başlığı şehir adıyla Türkçe");

  // Ekranda: içerik Türkçe, yönü yazılana göre (auto), dili tr.
  await ac("#/oneriler");
  const icerik = p.locator(".icerik").first();
  ok((await icerik.getAttribute("dir")) === "auto" && (await icerik.getAttribute("lang")) === "tr", "içerik öğesi dir=auto, lang=tr");
  const tasma = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok(tasma === 0, "geniş ekranda taşma yok");

  // İngilizce, sonra yeniden Arapça: Arapça kayıt baştakiyle aynı (gidiş-dönüş).
  await p.evaluate(() => localStorage.setItem("trt-planlama-dil", "en"));
  await ac("#/ana");
  ok((await kayit()).basliklar.some((x) => x.ad === "Sudan") && (await kayit()).basliklar.some((x) => x.ad === "Palestine"), "İngilizce arayüzde içerik İngilizce");
  await p.evaluate(() => localStorage.setItem("trt-planlama-dil", "ar"));
  await ac("#/ana");
  const geri = await kayit();
  const fark = sec(arKayit).filter((x, i) => JSON.stringify(x) !== JSON.stringify(sec(geri)[i]));
  ok(fark.length === 0, `Arapçaya dönünce öneriler baştaki gibi (${fark.length} fark) ${JSON.stringify(fark.slice(0, 2))}`);
  ok(JSON.stringify(arKayit.basliklar.map((x) => x.ad)) === JSON.stringify(geri.basliklar.map((x) => x.ad)), "dosya adları baştaki gibi");
  ok(geri.oneriler.find((o) => o.id === "o-test-yazilan")?.haberBasligi === "Kullanıcının yazdığı başlık", "yazılan metin dil değişimlerinde korunur");

  // Belgeler ve çıktılar da arayüzün dilinde (kullanıcı: "komple"): Türkçe demoda çıktıda Arapça harf yok.
  await p.evaluate(() => localStorage.setItem("trt-planlama-dil", "tr"));
  await ac("#/ana");
  const d2 = await kayit();
  const pid = d2.planlar.find((x) => x.durum !== "devralindi").id;
  const arapcaHarf = (t) => (t.match(/[\u0600-\u06FF]+/g) || []);
  for (const [yol, ad] of [["#/nextday/" + pid + "/cikti", "Next Day çıktısı"], ["#/haftalik/" + d2.haftalik[0].id + "/cikti", "Weekly çıktısı"], ["#/aylik/" + (d2.aylik[0] && d2.aylik[0].id), "aylık plan"], ["#/ozel/" + d2.ozel[0].id + "/cikti", "özel yayın çıktısı"]]) {
    await ac(yol);
    if (yol.startsWith("#/aylik")) { await p.locator('[data-ay-gorunum="cikti"]').click(); await p.waitForTimeout(400); }
    const c = p.locator(".cikti").first();
    const metin = (await c.count()) ? await c.innerText() : "";
    const kalan = arapcaHarf(metin);
    ok(metin.length > 50 && kalan.length === 0 && (await c.getAttribute("dir")) === "ltr", `${ad} Türkçe ve soldan sağa (${kalan.length} Arapça sözcük) ${kalan.slice(0, 6).join(" ")}`);
  }

  await p.evaluate(() => localStorage.setItem("trt-planlama-dil", "en"));
  await ac("#/nextday/" + pid + "/cikti");
  const en = await p.locator(".cikti").first().innerText();
  ok(/News agenda/.test(en) && arapcaHarf(en).length === 0, "İngilizce demoda Next Day çıktısı İngilizce");

  // 390 piksel, Türkçe içerik: taşma yok.
  await p.evaluate(() => localStorage.setItem("trt-planlama-dil", "tr"));
  await p.setViewportSize({ width: 390, height: 844 });
  for (const yol of ["#/oneriler", "#/nextday/yarin", "#/stok/teklifler"]) {
    await ac(yol);
    const t = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(t === 0, `390 pikselde taşma yok (${yol})`);
  }
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
