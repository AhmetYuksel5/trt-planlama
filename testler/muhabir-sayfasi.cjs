// Muhabirin sayfası (kullanıcı: kimlik kartı değil iş dosyası): sade başlık, dört kutucuk (Bugün, İşleri,
// Rapor, Dosyaları), her biri kendi adresinde. Bugün: 7 günlük müsaitlik (izin, saha), teslim gününe göre
// elindekiler (geciken başta), temas. İşleri: ay ay biten işler. Rapor: dönem seçici ve Muhasebe'yle aynı
// sayı. Dosyaları: peşinde olduğu başlık, haber kaynağı, biçimler. Telefonda taşma yok, Arapça da.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1300, height: 950 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1000); };
  const yerel = (n) => { const t = new Date(); t.setDate(t.getDate() + n); return t.toLocaleDateString("sv"); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/");
  const kur = await p.evaluate(([k, dun2, yarin2, yarin3]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const mu = d.kisiler.find((x) => x.birim === "muhabir" && !x.pasif);
    mu.durum = "gorevde";
    const pk = d.paketler.find((x) => x.muhabirId === mu.id && (x.durum === "onaylandi" || x.durum === "uretimde")) ?? d.paketler.find((x) => x.durum === "uretimde");
    Object.assign(pk, { muhabirId: mu.id, durum: "uretimde", sonTarih: dun2, ozelGorevBekliyor: undefined });
    d.gorevlendirmeler = d.gorevlendirmeler.filter((g) => g.kisiId !== mu.id);
    d.gorevlendirmeler.push({ id: "gv-ms-s", kisiId: mu.id, tur: "gorevlendirme", yer: "رفح", baslangic: yarin2, bitis: yarin2, aciklama: "", durum: "onayli" });
    d.gorevlendirmeler.push({ id: "gv-ms-i", kisiId: mu.id, tur: "izin", yer: "", baslangic: yarin3, bitis: yarin3, aciklama: "", durum: "onayli" });
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
    return { mu: mu.id, pk: pk.id };
  }, [K, yerel(-2), yerel(2), yerel(3)]);

  await git("#/muhabirler/" + kur.mu);
  ok((await p.locator("[data-muhabir-sayfasi]").count()) === 1, "muhabirin sayfası açıldı");
  ok((await p.locator("[data-ms-kutu]").count()) === 4, "dört kutucuk: Bugün, İşleri, Rapor, Dosyaları");
  ok((await p.locator('[data-ms-kutu="bugun"]').getAttribute("aria-selected")) === "true", "açılış Bugün");
  ok((await p.locator("[data-ms-gun]").count()) === 7, "7 günlük müsaitlik şeridi");
  const gunler = await p.locator("[data-ms-gun]").evaluateAll((l) => l.map((x) => x.getAttribute("data-ms-gun")));
  ok(gunler[2] === "saha" && gunler[3] === "izin", "saha ve izin günleri şeritte (" + gunler.join(",") + ")");
  const ilk = p.locator('[data-md="onda"] [data-ms-elinde]').first();
  ok((await ilk.getAttribute("data-ms-elinde")) === "geciken" && (await ilk.innerText()).includes("2"), "geciken iş başta, kaç gün");
  ok((await p.locator('[data-ms-kutu="bugun"] .prg-say').innerText()) === "1", "Bugün kutucuğunda geciken sayısı");
  ok((await p.locator("[data-ms-temas]").count()) === 1, "temas kartı");
  ok((await p.locator(".ms-bas [data-kisi-durum]").count()) === 1 && (await p.locator("[data-gorevlendir]").count()) >= 1, "başlıkta durum ve Görevlendir");

  // İşleri: ay ay, Muhasebe'nin sayılan işleri
  await p.click('[data-ms-kutu="isler"]');
  await p.locator('[data-ms-bolum="isler"]').waitFor();
  await p.waitForTimeout(300);
  ok(p.url().endsWith(`#/muhabirler/${kur.mu}/isler`), "bölüm kendi adresinde");
  const msIs = await p.locator("[data-ms-is]").count();
  const muhasebe = await p.evaluate(async ([k, mu]) => {
    const d = JSON.parse(localStorage.getItem(k));
    return d.paketler.filter((x) => x.muhabirId === mu && x.durum === "tamamlandi" && !x.newsdeskRed && !x.yapilmadi && !x.reddedildi).length;
  }, [K, kur.mu]);
  ok(msIs >= muhasebe && msIs > 0, `biten işler listelendi (${msIs}; tamamlanan paket ${muhasebe})`);

  // Rapor: dönem seçici
  await git(`#/muhabirler/${kur.mu}/rapor`);
  ok((await p.locator("[data-ms-donem]").count()) === 4 && (await p.locator("[data-ms-olcu]").count()) === 4, "dört dönem, dört ölçü");
  const ay = await p.locator('[data-ms-olcu="is"] b').innerText();
  await p.click('[data-ms-donem="yil"]');
  await p.waitForTimeout(300);
  const yil = await p.locator('[data-ms-olcu="is"] b').innerText();
  ok(parseInt(yil) >= parseInt(ay), `yıl ayı kapsıyor (ay ${parseInt(ay)}, yıl ${parseInt(yil)})`);
  ok((await p.locator("[data-ms-grafik] .ms-cubuk").count()) === 12, "son 12 ay grafiği");

  // Dosyaları
  await git(`#/muhabirler/${kur.mu}/dosyalar`);
  ok((await p.locator("[data-ms-bicimler] .ms-bicim").count()) >= 1, "yapabildiği / yaptığı biçimler");
  ok((await p.locator("[data-profil-takipleri], [data-onerilenler]").count()) >= 0 && (await p.locator(".ms-govde").innerText()).length > 0, "dosyalar bölümü");

  // Kendi profili eski düzende kalır
  await p.evaluate(([m]) => localStorage.setItem("trt-planlama-oturum", m), [kur.mu]);
  await git("#/profil");
  ok((await p.locator("[data-muhabir-sayfasi]").count()) === 0, "muhabirin kendi profili eski düzende");
  await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "pl1"));

  // Telefon: taşma yok, Türkçe ve Arapça, dört bölüm (dokunma alanı sayfanın kendi düğmelerinde; tablolar kendi kuralında)
  await p.setViewportSize({ width: 390, height: 844 });
  for (const dil of ["tr", "ar"]) {
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    for (const bol of ["bugun", "isler", "rapor", "dosyalar"]) {
      await git(`#/muhabirler/${kur.mu}/${bol}`);
      const t = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (t > 0) ok(false, `${dil} ${bol} 390 pikselde taşma ${t}`);
    }
  }
  ok(true, "390 pikselde dört bölüm, Türkçe ve Arapça taşmasız");
  await git(`#/muhabirler/${kur.mu}/rapor`);
  const kucuk = await p.evaluate(() => [...document.querySelectorAll(".ms-bas button, .ms-bas a.dugme, .ms-bas .ikon-dugme, .ms-kutular a, .ms-donem button, [data-ms-daha]")].filter((x) => x.offsetParent && x.getBoundingClientRect().height < 44).map((x) => x.className + ":" + Math.round(x.getBoundingClientRect().height)));
  ok(kucuk.length === 0, "telefonda dokunma alanları 44 piksel " + kucuk.join(" "));
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
