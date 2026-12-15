// Masanın takibi (masaTakibi): masa için görevlendirilen paket Planlama'nın stoğuna ve hazır paketlerine
// girmiyor; sonucu öbür paketler gibi "Yapıldı / Yapılmadı" ve onayla (kullanıcı: Spor'un görev paketi eski
// düzenle "Yayınlandı / Yayınlanmadı" soruyordu). Eski görev paketi açılış işiyle takibe geçiyor.
const { chromium } = require(process.env.PW);
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  p.on("pageerror", (e) => console.log("HATA", String(e)));
  p.on("dialog", (x) => x.accept());
  const gir = async (kim, yol) => {
    await p.evaluate((k) => localStorage.setItem("trt-planlama-oturum", k), kim);
    await p.goto("about:blank");
    await p.goto(B + yol);
    await p.waitForTimeout(800);
  };
  const durum = () => p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  const yaz = (d) => p.evaluate((x) => { localStorage.setItem("trt-planlama-v25", JSON.stringify(x)); localStorage.setItem("trt-planlama-v25-iz", String(Date.now())); }, d);
  const gun = (n) => { const t = new Date(); t.setDate(t.getDate() + n); return t.toLocaleDateString("sv-SE"); };

  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); });
  await gir("pl1", "#/");
  let d = await durum();
  const muhabir = d.kisiler.find((k) => k.birim === "muhabir" && !k.pasif && !k.hesapsiz);
  const ornek = d.paketler[0];
  const z = new Date().toISOString();
  const paket = (id, ek) => ({ ...ornek, id, kod: id, baslik: "تقرير متابعة " + id, tur: "program", durum: "onaylandi", muhabirId: muhabir.id, planId: undefined, baslikId: undefined, stok: undefined, adim: undefined, isaret: undefined, oneriId: undefined, haftalikKalemId: undefined, ozelId: undefined, yayinlandi: undefined, sonTarih: gun(1), gorev: { veren: "pl1", zaman: z }, masaTakibi: "program", notlar: [], olusturma: z, guncelleme: z, ...ek });
  d.paketler.unshift(
    paket("mt-1"),
    paket("mt-2", { isaret: { tur: "yapildi", zaman: z, kisiId: muhabir.id } }),
    paket("mt-3"),
  );
  // Masanın takibinden önce görevlendirilmiş paket: öneri, masanın kabul ettiği soru, stokta görev paketi.
  const oneri = d.oneriler.find((o) => o.muhabirId);
  d.masaSorulari = [...(d.masaSorulari ?? []), { id: "ms-eski", oneriId: oneri.id, birim: "program", soran: "pl1", zaman: z, not: "", cevap: { kisiId: "pr2", zaman: z, kabul: true, not: "" } }];
  d.paketler.unshift(paket("mt-eski", { masaTakibi: undefined, stok: true, oneriId: oneri.id }));
  await yaz(d);

  // Açılış işi eskiyi takibe alıyor.
  await gir("pl1", "#/");
  d = await durum();
  const eski = d.paketler.find((x) => x.id === "mt-eski");
  ok(eski.masaTakibi === "program" && !eski.stok, "eski görev paketi masanın takibine geçti, stoktan çıktı");

  // Planlama: Stok'ta yok; teslim (işaret) öbür paketler gibi onay kuyruğunda.
  await gir("pl1", "#/stok");
  ok(!(await p.locator("main").innerText()).includes("تقرير متابعة mt-"), "Stok'ta masanın paketi yok");
  await gir("pl1", "#/paketler/mt-2/yapim");
  ok((await p.locator("[data-masa-yayinlandi], [data-masa-yayinlanmadi]").count()) === 0, "paket sayfasında Yayınlandı / Yayınlanmadı yok");
  ok(/onay/i.test(await p.locator('[data-paket-isaret="mt-2"]').innerText()), "işaret onay bekliyor");
  // Planlama muhabir adına sonucu giriyor (Yapıldı / Yapılmadı).
  await gir("pl1", "#/paketler/mt-1/yapim");
  ok((await p.locator("[data-paket-yapildi]").count()) === 1, "Planlama'da Yapıldı / Yapılmadı");
  await p.locator("[data-paket-yapildi]").click();
  await p.waitForTimeout(400);
  d = await durum();
  ok(!!d.paketler.find((x) => x.id === "mt-1").isaret, "Planlama'nın işareti kayıtta");

  // Masa: İçerikler'de takibindeki paketler; yayın kararı düğmesi yok.
  await gir("pr2", "#/programlar/icerikler");
  await p.click('[data-prg-alan="gorevli"]');
  ok((await p.locator("[data-prg-icerik]").count()) >= 1, "Programlar'ın İçerikler'inde takibindeki paketler");
  await p.click('[data-prg-alan="hazir"]');
  ok(/Teslim edildi/.test(await p.locator('[data-prg-icerik="mt-2"]').innerText()), "teslim edileni gösteriyor");
  ok((await p.locator("[data-masa-yayinlandi], [data-masa-yayinlanmadi]").count()) === 0, "masada görevlendirilen pakete yayın kararı yok");

  // Tam yönetici onaylıyor: tamamlandı, masada arşivde.
  const yonetici = d.kisiler.find((k) => k.hesapYoneticisi && !k.pasif && !k.hesapsiz);
  await gir(yonetici.id, "#/paketler/mt-2/yapim");
  await p.locator("[data-isaret-onayla]").click();
  await p.waitForTimeout(400);
  d = await durum();
  ok(d.paketler.find((x) => x.id === "mt-2").durum === "tamamlandi", "onaylanınca tamamlandı");
  // Programlar'ın içeriği bir bölüme konana dek hazırda (programa aktar orada).
  await gir("pr2", "#/programlar/icerikler");
  await p.click('[data-prg-alan="hazir"]');
  ok((await p.locator('[data-prg-icerik="mt-2"] [data-prg-aktar]').count()) === 1, "onaylanan Programlar içeriği hazırda, programa aktarılabilir");

  // Muhabir: teslim ediyor (mt-eski); işaret onaylayana, masaya da haber.
  await gir(muhabir.id, "#/paketler/mt-eski/yapim");
  await p.locator("[data-paket-yapildi]").click();
  await p.waitForTimeout(400);
  d = await durum();
  const h = d.hareketler.find((x) => x.tip === "paketIsaretlendi" && x.paketId === "mt-eski");
  ok(!!h?.veri?.sahip?.split(",").includes("program") && d.paketler.find((x) => x.id === "mt-eski").durum === "onaylandi", "teslim masaya da bildirildi, paket onay bekliyor");
  ok(!!h?.veri?.kime?.split(",").includes(yonetici.id), "işaret onaylayana gitti");

  // Masanın kendi akışında biten paket: yayın kararı yok. Spor'da arşive geçer; Programlar'da bölüme aktarılana dek hazırda.
  d = await durum();
  d.paketler.unshift(
    paket("mt-spor", { tur: "spor", gorev: undefined, masaTakibi: undefined, durum: "tamamlandi" }),
    paket("mt-prg", { tur: "program", gorev: undefined, masaTakibi: undefined, durum: "tamamlandi" }),
  );
  await yaz(d);
  const sporcu = d.kisiler.find((k) => k.birim === "spor" && !k.pasif && !k.hesapsiz);
  if (sporcu) {
    await gir(sporcu.id, "#/spor/arsiv");
    ok((await p.locator('[data-prg-arsiv="mt-spor"]').count()) === 1, "Spor'da biten paket arşivde");
    ok(/Tamamlandı/.test(await p.locator('[data-prg-arsiv="mt-spor"]').innerText()), "arşivde 'Tamamlandı' (Yayınlandı değil)");
  } else ok(false, "demoda Spor kişisi yok");
  await gir("pr2", "#/programlar/icerikler");
  await p.click('[data-prg-alan="hazir"]');
  ok((await p.locator('[data-prg-icerik="mt-prg"]').count()) === 1, "Programlar'da biten içerik bölüme konana dek hazırda");
  ok((await p.locator("[data-masa-yayinlandi], [data-masa-yayinlanmadi]").count()) === 0, "masada hiçbir pakette yayın kararı yok");

  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    await gir("pr2", "#/programlar/icerikler");
    ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, `390px taşma yok (${dil})`);
  }
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
