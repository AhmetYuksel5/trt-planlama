// Asistan planı inceler, geçmişte arar, aylık ve yıllık planı okur (kullanıcı): bulguları kod çıkarır (planInceleme.ts,
// gecmisArama.ts); düşünme blokları konuşmada saklanır ama panelde görünmez; izni olmayan okuyamaz.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/", K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const SAHTE = () => {
  window.__asistanModeli = async (mesajlar) => {
    window.__giden = mesajlar;
    const son = mesajlar[mesajlar.length - 1];
    if (typeof son.content === "string") {
      const { ad, girdi } = JSON.parse(son.content);
      return { icerik: [{ type: "thinking", thinking: "GIZLI", signature: "imza" }, { type: "tool_use", id: "t" + Math.random().toString(36).slice(2), name: ad, input: girdi }] };
    }
    window.__sonuc = son.content[0].content;
    return { icerik: [{ type: "text", text: "SONUC" }] };
  };
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  p.setDefaultTimeout(8000);
  await p.addInitScript(SAHTE);
  const hatalar = []; p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(900); };
  const arac = async (ad, girdi = {}) => {
    await p.evaluate(() => (window.__sonuc = undefined));
    await p.fill("[data-asistan-yazi]", JSON.stringify({ ad, girdi })); await p.press("[data-asistan-yazi]", "Enter");
    await p.waitForFunction(() => window.__sonuc, null, { timeout: 8000 }).catch(() => {});
    const s = await p.evaluate(() => window.__sonuc ?? "{}");
    try { return { ...JSON.parse(s), _boy: s.length }; } catch { return { bozuk: true, _boy: s.length }; }
  };
  const ac = async () => { if (!(await p.locator("[data-asistan-yazi]").count())) await p.keyboard.press("Control+j"); await p.waitForSelector("[data-asistan-yazi]"); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/nextday/yarin");
  const v = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const yerel = (n) => { const t = new Date(Date.now() + n * 864e5); return new Date(t - t.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
    const yarin = yerel(1), z = new Date().toISOString();
    const plan = d.planlar.find((x) => x.tarih === yarin);
    const [m1, m2] = d.kisiler.filter((x) => x.birim === "muhabir" && !x.pasif && !d.gorevlendirmeler.some((g) => g.kisiId === x.id));
    const pb = plan.basliklar[0];
    const o = { sehir: m1.sehir, aciklama: "", tur: "haber", bicim: "pkg", sahaGerekli: false, durum: "onaylandi", notlar: [], olusturma: z, guncelleme: z, planId: plan.id, planBaslikId: pb.id };
    const eski = d.planlar.find((x) => x.tarih < yarin);
    d.paketler.push(
      { ...o, id: "in-a", kod: "IN-0514", baslik: "نازحو القرية الكورغو يبحثون عن عمل", muhabirId: m1.id, notlar: [{ id: "n1", kisiId: "pl1", zaman: z, metin: "أُجّل (IN-0511)" }] },
      { ...o, id: "in-b", kod: "IN-0511", baslik: "عنوان مختلف تماما", muhabirId: m1.id, planId: eski.id, planBaslikId: undefined, sonTarih: yerel(0) },
      { ...o, id: "in-c", kod: "IN-3", baslik: "تقرير بلا مراسل", muhabirId: undefined, muhabirTbc: true },
      { ...o, id: "in-d", kod: "IN-4", baslik: "تقرير داخلي", muhabirId: undefined, inhouse: true },
      { ...o, id: "in-e", kod: "IN-5", baslik: "مهرجان الزعفران في القرية", muhabirId: m2.id, planId: undefined, planBaslikId: undefined, durum: "tamamlandi", yayinlandi: { tarih: "2025-03-04" }, muhabirTeslimi: "2025-03-04T10:00:00.000Z" },
    );
    d.gorevlendirmeler.push({ id: "in-izin", kisiId: m1.id, tur: "izin", baslangic: yerel(0), bitis: yerel(3), durum: "onaylandi" });
    const c = { planId: plan.id, planBaslikId: pb.id, aciklama: "", tarih: yarin, saatGmt: "10:00", yer: "", notlar: "", muhabirId: m2.id };
    d.canliYayinlar.push({ ...c, id: "in-c1", konu: "مباشر أول" }, { ...c, id: "in-c2", konu: "مباشر ثان" });
    d.aylik = [...d.aylik.filter((a) => a.ay !== "2031-05"), { id: "in-ay", ay: "2031-05", durum: "hazirlik", kalemler: [], olaylar: [{ id: "in-ao", baslik: "قمة الزعفران الدولية", yer: "تركيا / إسطنبول", tarih: "2031-05-10", bitis: "2031-05-12", etiketler: [], gunler: [{ tarih: "2031-05-10", satirlar: [{ id: "s1", tur: "live", metin: "افتتاح" }] }], ekip: [{ gorev: "كاميرا", kisiId: m2.id }] }] }];
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
    return { m1: m1.id, m2: m2.id };
  }, K);
  await git("#/"); await ac();

  let r = await arac("planIncele");
  const bul = (tur, f = () => true) => (r.bulgular ?? []).find((x) => x.tur === tur && f(x));
  ok(bul("izindekiMuhabir", (x) => x.muhabirId === v.m1)?.agirlik === "yuksek", "izindeki muhabir");
  ok(bul("canliCakismasi", (x) => x.muhabirId === v.m2), "aynı saatte iki canlı");
  ok(bul("ciftPaket", (x) => x.paketId === "in-a" && x.ayrinti.esPaketId === "in-b")?.ayrinti.neden.includes("kod"), "notunda kodu geçen eski paket çift");
  ok(bul("muhabirsizPaket", (x) => x.paketId === "in-c") && !bul("muhabirsizPaket", (x) => x.paketId === "in-d"), "muhabirsiz paket; in-house sayılmaz");
  ok(r.bulgular[0].agirlik === "yuksek" && r._boy < 12000, "önemli olan önde, sonuç sığıyor");
  ok(!(await p.locator("[data-asistan]").first().innerText().catch(() => p.locator("body").innerText())).includes("GIZLI"), "düşünme panelde görünmez");
  ok(await p.evaluate(() => window.__giden.some((m) => Array.isArray(m.content) && m.content.some((x) => x.type === "thinking" && x.signature === "imza"))), "düşünme modele geri gider");

  r = await arac("gecmisAra", { sozcukler: ["زعفران"] });
  ok(r.kayitlar.some((x) => x.id === "in-e" && x.bitti === "yayınlandı 2025-03-04" && x.muhabir) && r.kayitlar.some((x) => x.id === "in-ao"), "geçmişte yayınlanan paket ve aylık olay, önekli sözcükle");
  r = await arac("gecmisAra", { sozcukler: ["كلمة_غير_موجودة|زعفران", "قرية"], turler: ["paket"] });
  ok(r.kayitlar[0].id === "in-e" && r.kayitlar[0].uyum === 1 && r.kayitlar.every((x) => x.tur === "paket"), "eş yazım, tür süzgeci, en uyumlu önde");
  r = await arac("gecmisAra", { muhabirId: v.m2, bitis: "2025-12-31" });
  ok(r.toplam === 1 && r.kayitlar[0].id === "in-e", "muhabir ve dönemle");
  ok((await arac("gecmisAra", {})).hata === "girdi", "ölçütsüz arama yok");

  r = await arac("aylikOzeti", { ay: "2031-05" });
  ok(r.olaylar[0].gunGun[0].satirlar[0].includes("افتتاح") && r.olaylar[0].ekip.length === 1, "aylık planın günleri ve ekibi");
  r = await arac("yillikOzeti", { yil: "2031" });
  ok(r.olaylar.some((x) => x.olayId === "in-ao" && x.aylikta === "2031-05"), "yıllıkta aylıktaki olay");

  // İzni olmayan birim aylığı okuyamaz.
  await p.evaluate(() => { sessionStorage.clear(); localStorage.setItem("trt-planlama-oturum", "nd1"); });
  await git("#/"); await ac();
  ok((await arac("aylikOzeti", { ay: "2031-05" })).hata === "yetki", "Newsdesk aylığı okuyamaz");
  ok(!(await arac("gecmisAra", { sozcukler: ["زعفران"] })).kayitlar?.some((x) => x.tur === "aylik"), "geçmiş aramada da çıkmaz");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
