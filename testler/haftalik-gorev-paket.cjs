// Weekly'de muhabire görevlendirme postası gitmiş kalem Next Day'e paketiyle geçer (kullanıcı: muhabir
// Weekly'de bir paket için görevlendirildi, Next Day'de paket çıkmadı). Paket yalnız Strap'li kalemden
// doğuyordu; "Kabul edilen paketler" ise Strap'siz muhabirli kabulün de postasını gönderiyordu. Postası
// gitmemiş Strap'siz muhabirli kalem eskisi gibi gelişme kalır. Daha önce paketsiz geçmiş kalemin paketi
// sistemin açılış işinde açılır.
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
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1500); };
  const oku = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/haftalik");

  const ids = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const plan = [...d.planlar].sort((a, c) => c.tarih.localeCompare(a.tarih))[0];
    plan.durum = "taslak";
    const gun = (s, n) => new Date(Date.parse(s) + n * 864e5).toISOString().slice(0, 10);
    const h = d.haftalik.find((x) => x.baslangic <= plan.tarih && gun(x.baslangic, 6) >= plan.tarih);
    h.durum = "kesinlesti";
    const ms = d.kisiler.filter((x) => x.birim === "muhabir" && !x.pasif);
    const aktif = d.basliklar.filter((x) => x.aktif !== false);
    const baslikId = aktif[0].id;
    const dosyaId = aktif[1].id;
    const iz = { kisiId: "pl1", zaman: new Date().toISOString() };
    const ortak = { tarih: plan.tarih, tur: "haber", yer: "", bicimler: ["pkg"], baslikId, karar: "kabul" };
    h.kalemler = [
      // Postası gitmiş, Strap'siz: paketle geçmeli
      { ...ortak, id: "gp-posta", metin: "تقرير عن المعرض", muhabirler: [ms[0].id], takdirBildirimi: iz },
      // Postasız, Strap'siz: gelişme kalır
      { ...ortak, id: "gp-gelisme", metin: "تطور بلا تقرير", muhabirler: [ms[1].id] },
      // Daha önce paketsiz geçmiş, postası gitmiş: açılışta paketi açılır
      { ...ortak, id: "gp-eski", metin: "تقرير قديم", muhabirler: [ms[2].id], takdirBildirimi: iz, aktarim: { planId: plan.id } },
      // Muhabir dosyada, PKG dosyanın altında muhabirsiz: dosyanın muhabiriyle paket (önceden paketsiz geçmiş)
      { ...ortak, id: "gp-dosya", baslikId: dosyaId, metin: "", paketBasligi: "تقرير الملف", muhabirler: [], aktarim: { planId: plan.id } },
      // Strap'li, hiç muhabiri yok: TBC paket
      { ...ortak, id: "gp-tbc", metin: "", paketBasligi: "تقرير بلا مراسل", muhabirler: [] },
    ];
    h.dosyaBilgileri = [{ tarih: plan.tarih, baslikId: dosyaId, muhabirler: [{ kisiId: ms[3].id }] }];
    // Gelişmesi plandaki başka başlığa taşınmış kalem: paketi gelişmenin başlığına
    const tasinan = aktif[2].id;
    const pbHedef = { id: "pb-gp-hedef", baslikId: tasinan, muhabirler: [] };
    plan.basliklar = [...plan.basliklar, pbHedef];
    const ornekG = d.gelismeler.find((g) => g.planId === plan.id) || d.gelismeler[0];
    d.gelismeler.push({ ...ornekG, id: "g-gp-tasindi", planId: plan.id, planBaslikId: pbHedef.id, haftalikKalemId: "gp-tasindi", oneriId: undefined, metin: "تطور منقول" });
    d.gelismeler.push({ ...ornekG, id: "g-gp-basliksiz", planId: plan.id, planBaslikId: pbHedef.id, haftalikKalemId: "gp-basliksiz", oneriId: undefined, metin: "تطور آخر" });
    h.kalemler.push({ ...ortak, id: "gp-tasindi", baslikId: aktif[3].id, metin: "تطور منقول", muhabirler: [ms[4].id], takdirBildirimi: iz, aktarim: { planId: plan.id } });
    h.kalemler.push({ ...ortak, id: "gp-basliksiz", baslikId: aktif[3].id, metin: "تطور آخر", muhabirler: [ms[5].id], takdirBildirimi: iz, aktarim: { planId: plan.id, paketId: "p-gp-basliksiz" } });
    // Bir önceki düzeltmenin başlıksız açtığı paket
    const ornekP = d.paketler.find((x) => x.planId) || d.paketler[0];
    d.paketler.push({ ...ornekP, id: "p-gp-basliksiz", kod: "TRT-AR-GP1", planId: plan.id, planBaslikId: undefined, gelismeId: undefined, haftalikKalemId: "gp-basliksiz", muhabirId: ms[5].id, durum: "onaylandi", stok: false, uretim: undefined, isaret: undefined, oneriId: undefined, baslik: "تقرير الباقة الأخرى" });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { plan: plan.id, hid: h.id, m0: ms[0].id, m2: ms[2].id, m3: ms[3].id };
  }, K);

  await git("#/nextday/" + ids.plan);
  const d = await oku();
  const pk = (id) => d.paketler.find((x) => x.haftalikKalemId === id);
  const h = d.haftalik.find((x) => x.id === ids.hid);
  ok(pk("gp-posta")?.planId === ids.plan && pk("gp-posta")?.muhabirId === ids.m0 && pk("gp-posta")?.durum === "onaylandi", "postası gitmiş Strap'siz kalem Next Day'e onaylı paketle geçti");
  ok(!!pk("gp-posta")?.takdirBildirimi, "paket postanın izini taşıyor (yeniden gönderilmez)");
  ok(!pk("gp-gelisme") && d.gelismeler.some((g) => g.haftalikKalemId === "gp-gelisme"), "postasız Strap'siz kalem yalnız gelişme");
  ok(pk("gp-eski")?.planId === ids.plan && pk("gp-eski")?.muhabirId === ids.m2, "önceden paketsiz geçmiş kalemin paketi açılışta açıldı");
  ok(h.kalemler.find((x) => x.id === "gp-eski")?.aktarim?.paketId === pk("gp-eski")?.id, "kalemin aktarımı pakete bağlandı");
  ok(pk("gp-dosya")?.planId === ids.plan && pk("gp-dosya")?.muhabirId === ids.m3, "muhabiri dosyada olan PKG dosyanın muhabiriyle pakete geçti");
  ok(pk("gp-tasindi")?.planBaslikId === "pb-gp-hedef", "gelişmesi başka başlığa taşınmış kalemin paketi gelişmenin başlığında");
  ok(d.paketler.find((x) => x.id === "p-gp-basliksiz")?.planBaslikId === "pb-gp-hedef", "başlıksız açılmış kalem paketi başlığına bağlandı");
  await git("#/nextday/" + ids.plan + "/belge");
  ok(await p.evaluate(() => (document.querySelector('[data-nd-baslik="pb-gp-hedef"]')?.textContent ?? "").includes("تقرير الباقة الأخرى")), "belgede paket başlığın altında");
  ok(pk("gp-tbc")?.planId === ids.plan && !pk("gp-tbc")?.muhabirId && pk("gp-tbc")?.muhabirTbc === true, "muhabirsiz Strap'li kalem TBC paketle geçti");

  // İkinci açılış çoğaltmaz
  await git("#/nextday/" + ids.plan);
  const d2 = await oku();
  ok(d2.paketler.filter((x) => x.haftalikKalemId === "gp-eski").length === 1 && d2.paketler.filter((x) => x.haftalikKalemId === "gp-posta").length === 1, "ikinci açılışta paket çoğalmadı");

  ok(hatalar.length === 0, "sayfa hatası yok" + (hatalar.length ? ": " + hatalar.join(" | ") : ""));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
