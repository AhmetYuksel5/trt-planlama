// Sonucu onaylanıp kapanmış paket yeniden açık görünmesin (kullanıcı: geçmişte muhabir "yapılmadı" dedi,
// planlamacı onayladı; paket sayfası yine "Yapıldı / Yapılmadı" soruyordu).
// - Açılış işi: son hareketi işaretin onayı olan, onaylı ve işaretsiz paket yeniden kapanır; sonrasında
//   hareketi olan pakete dokunulmaz.
// - Weekly aktarımı: kalemin "aktarıldı" izi düşüp yeniden aktarılınca var olan (kapanmış) paket ezilmez.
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
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await ac("#/ana");
  const bilgi = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const z = (dk) => new Date(Date.now() - dk * 60000).toISOString();
    const ornek = d.paketler.find((x) => x.durum === "onaylandi" && x.muhabirId && !x.ozelId && !x.masaTakibi);
    if (!ornek) return null;
    const pk = (id) => ({ ...ornek, id, kod: id.toUpperCase(), isaret: undefined, yapilmadi: undefined, haftalikKalemId: undefined, oneriId: undefined, durum: "onaylandi" });
    d.paketler.push(pk("p-kapali-yapilmadi"), pk("p-sonra-acilan"));
    const h = (id, tip, dk, veri) => ({ id: "h-t-" + id + tip + dk, kisiId: tip === "paketIsaretlendi" ? ornek.muhabirId : "pl1", tip, paketId: id, zaman: z(dk), ...(veri && { veri }) });
    d.hareketler.unshift(
      h("p-kapali-yapilmadi", "paketIsaretOnaylandi", 10, { tur: "yapilmadi" }), h("p-kapali-yapilmadi", "paketIsaretlendi", 20, { tur: "yapilmadi" }),
      h("p-sonra-acilan", "paketMuhabirAtandi", 5), h("p-sonra-acilan", "paketIsaretOnaylandi", 10, { tur: "yapilmadi" }), h("p-sonra-acilan", "paketIsaretlendi", 20, { tur: "yapilmadi" }),
    );
    // Kesinleşmiş haftada açık planın gününe Strap'li, muhabirli kalem; paketi önceden kapanmış (yapılmadı), kalemin
    // aktarım izi düşmüş: açılış işi kalemi yeniden aktarır, paket ezilmemeli. Kimlik eylemler.ts → turet ile.
    const turet = (planId, kaynak) => { let x = 5381; for (let i = 0; i < kaynak.length; i++) x = ((x << 5) + x + kaynak.charCodeAt(i)) >>> 0; return `${planId}-${x.toString(36)}`; };
    const plan = d.planlar.find((x) => x.durum === "taslak" || x.durum === "toplantida");
    const hf = d.haftalik.find((x) => x.durum === "kesinlesti" && x.kalemler.length);
    let kalem;
    if (plan && hf) {
      hf.kalemler.push({ ...hf.kalemler[0], id: "hk-test-aktar", tarih: plan.tarih, tur: "haber", karar: "kabul", muhabirler: [ornek.muhabirId], bicimler: ["pkg"], paketBasligi: "Test strap", metin: "Test kalem", aktarim: undefined, oneriId: undefined, baslikId: undefined, takdirBildirimi: undefined, kosul: undefined });
      const pid = "p-" + turet(plan.id, "hk-test-aktar");
      d.paketler.push({ ...pk(pid), planId: plan.id, haftalikKalemId: "hk-test-aktar", durum: "iptal", yapilmadi: { sebep: "test", zaman: z(30), kisiId: "pl1", onaylayan: "pl1" } });
      kalem = { h: hf.id, k: "hk-test-aktar", paket: pid };
    }
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { kalem };
  }, K);
  ok(!!bilgi, "örnek paket bulundu");

  await ac("#/ana");
  const d = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const pb = (id) => d.paketler.find((x) => x.id === id);
  ok(pb("p-kapali-yapilmadi").durum === "iptal" && !!pb("p-kapali-yapilmadi").yapilmadi, "son hareketi yapılmadı onayı olan paket yeniden kapandı");
  ok(pb("p-sonra-acilan").durum === "onaylandi", "onaydan sonra hareketi olan pakete dokunulmadı");
  await ac("#/paketler/p-kapali-yapilmadi/yapim");
  ok((await p.locator("[data-paket-isaret]").count()) === 0, "paket sayfasında Yapıldı / Yapılmadı yok");
  ok((await p.locator("[data-yapilmadi-satiri]").count()) === 1, "yapılmadı satırı görünüyor");

  if (bilgi.kalem) {
    const pk = d.paketler.find((x) => x.id === bilgi.kalem.paket);
    const k2 = d.haftalik.find((x) => x.id === bilgi.kalem.h).kalemler.find((x) => x.id === bilgi.kalem.k);
    ok(pk.durum === "iptal" && pk.yapilmadi?.sebep === "test", "yeniden aktarılan kalem kapanmış paketi ezmedi");
    ok(!!k2.aktarim?.planId, "kalem yeniden aktarıldı (aktarım izi)");
    ok(d.paketler.filter((x) => x.id === bilgi.kalem.paket).length === 1, "aynı paket iki kez yok");
  } else console.log("(aktarılmış kalem yok, aktarım denetimi atlandı)");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
