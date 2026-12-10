// Program, ekonomi, spor işinin yolu (kullanıcı): muhabirin gününe konmamış önerisi stoka düşer, stokçu takip eder;
// haftalık planlamacı onu bir güne koyarsa ya da işi kendisi eklerse kabulde görevi kesinleşmede planlamacı verir,
// paket masanın takibine geçer. Muhabiri ya da teslim günü eksik planlamacı işi haftayı kesinleştirmez; şartlıda
// görev şart onaylanınca gider. Stok tablosu yalnız Stok sayfasında; Weekly yalnız günlü kalemleri gösterir.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1200); };
  // Stok'ta hafta seçimi ekran durumunda (history.state), adresle ya da localStorage'la verilemez: düğmelerle gidilir.
  const stokHaftasi = async (h) => {
    await git("#/stok/teklifler");
    for (let i = 0; i < 8; i++) {
      const s = await p.locator("[data-stok-hafta]").getAttribute("data-stok-hafta");
      if (s === h) break;
      await p.locator(".stok-hafta .prg-hafta button").nth(s > h ? 0 : 1).click(); await p.waitForTimeout(300);
    }
  };
  const durum = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "yo3"); });
  await git("#/haftalik");
  const ids = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.filter((x) => x.durum !== "kesinlesti").sort((a, c) => c.baslangic.localeCompare(a.baslangic))[0];
    h.durum = "toplantida";
    // Günsüz işler Stok sayfasının toplantısında kesinleşir (stokDurum, Weekly'den ayrı).
    h.stokDurum = "toplantida";
    h.kalemler = [];
    const mu = d.kisiler.find((x) => x.birim === "muhabir" && !x.pasif);
    const t = new Date(h.baslangic + "T12:00:00"); t.setDate(t.getDate() + 3);
    const gun = t.toISOString().slice(0, 10);
    const oneri = (id, tur) => ({ id, muhabirId: mu.id, ulke: "turkiye", haberBasligi: "عنوان " + id, gelisme: "تطور " + id, paketBasligi: "تقرير " + id, tur, bicim: "pkg", sahaGerekli: false, zaman: new Date().toISOString(), kanal: "sistem", durum: "degerlendiriliyor", hafta: h.baslangic });
    d.oneriler.push(oneri("pm-o-stok", "program"), oneri("pm-o-gun", "program"));
    const kalem = (id, tur, ek) => ({ id, karar: "kabul", tur, yer: "", metin: "متن " + id, bicimler: ["pkg"], muhabirler: [mu.id], paketBasligi: "تقرير " + id, ...ek });
    h.kalemler.push(
      kalem("pm-stok", "program", { oneriId: "pm-o-stok", teslimGunu: gun }),
      kalem("pm-gun", "program", { oneriId: "pm-o-gun", tarih: gun }),
      kalem("pm-elle", "ekonomi", { teslimGunu: gun }),
      kalem("pm-sartli", "spor", { karar: "sartli", kosul: "شرط", teslimGunu: gun }),
      kalem("pm-tbc", "program", { muhabirler: [], muhabirTbc: true, teslimGunu: gun }),
    );
    localStorage.setItem(k, JSON.stringify(d));
    return { hid: h.id, hafta: h.baslangic, mu: mu.id };
  }, K);

  // 1. Muhabirsiz günsüz planlamacı işi Stok'un kesinleşmesini durdurur (Weekly'ninkini değil)
  await stokHaftasi(ids.hafta);
  await p.locator("[data-stok-kesinlestir]").click(); await p.waitForTimeout(400);
  ok((await p.locator("[data-gozden-planlamaci-eksik]").count()) === 1, "gözden geçirmede eksik uyarısı");
  ok((await p.locator('[data-gozden-kalem="pm-tbc"] .rozet-kotu').count()) === 1, "muhabirsiz işin satırında 'Muhabir yok'");
  await p.locator("[data-gozden-kesinlestir]").click({ force: true }); await p.waitForTimeout(500);
  ok((await durum()).haftalik.find((h) => h.id === ids.hid).stokDurum === "toplantida", "stok kesinleşmedi");

  // 2. Stok tablosunda yalnız muhabirin günsüz önerisi
  await git("#/haftalik/" + ids.hid);
  ok((await p.locator("[data-hf-stok-tablosu]").count()) === 0 && (await p.locator('[data-kalem="pm-elle"]').count()) === 0, "Weekly'de stok bölümü ve günsüz kalem kartı yok");
  await stokHaftasi(ids.hafta);
  const tablo = p.locator(`[data-stok-tablo="${ids.hafta}"]`);
  ok((await tablo.locator('[data-tablo-satir="o-pm-o-stok"]').count()) === 1, "muhabirin günsüz program önerisi stok tablosunda");
  // Planlamacının günsüz işleri de tabloda (kullanıcı); günü verilmiş olan Weekly'de.
  ok((await tablo.locator('[data-tablo-satir="k-pm-elle"], [data-tablo-satir="k-pm-sartli"], [data-tablo-satir="k-pm-tbc"]').count()) === 3, "planlamacının günsüz işleri stok tablosunda");
  ok((await tablo.locator('[data-tablo-satir="o-pm-o-gun"]').count()) === 0, "günü verilmiş planlamacı işi stok tablosunda değil");

  // 3. Muhabir verilince kesinleşir; görevler
  await p.evaluate(({ k, hid, mu }) => { const d = JSON.parse(localStorage.getItem(k)); const x = d.haftalik.find((h) => h.id === hid).kalemler.find((y) => y.id === "pm-tbc"); x.muhabirler = [mu]; delete x.muhabirTbc; localStorage.setItem(k, JSON.stringify(d)); }, { k: K, hid: ids.hid, mu: ids.mu });
  await git("#/haftalik/" + ids.hid);
  await p.locator("[data-gozden-ac]").click(); await p.waitForTimeout(400);
  await p.locator("[data-gozden-kesinlestir]").click(); await p.waitForTimeout(900);
  await stokHaftasi(ids.hafta);
  await p.locator("[data-stok-kesinlestir]").click(); await p.waitForTimeout(400);
  await p.locator("[data-gozden-kesinlestir]").click(); await p.waitForTimeout(900);
  let d = await durum();
  ok(d.haftalik.find((h) => h.id === ids.hid).durum === "kesinlesti" && d.haftalik.find((h) => h.id === ids.hid).stokDurum === "kesinlesti", "Weekly ve Stok kesinleşti");
  const pk = (id) => d.paketler.find((x) => x.haftalikKalemId === id);
  ok(pk("pm-stok") && !pk("pm-stok").gorev && !pk("pm-stok").masaTakibi, "muhabirin günsüz önerisi: görevsiz, stok ekibinin yolunda");
  for (const [id, masa] of [["pm-gun", "program"], ["pm-elle", "ekonomi"], ["pm-tbc", "program"]]) {
    const x = pk(id);
    ok(x && x.gorev?.veren === "yo3" && x.masaTakibi === masa && x.durum === "onaylandi" && !x.stok, `${id}: görevi planlamacı verdi, ${masa} takibinde`);
    ok(d.hareketler.some((h) => h.tip === "paketGorevVerildi" && h.paketId === x?.id && h.veri?.kime === ids.mu), `${id}: muhabire görev bildirimi`);
  }
  const s = pk("pm-sartli");
  ok(s && s.planlamaciGorevi && !s.gorev && s.durum === "taslak", "şartlı spor işi: görev şartı bekliyor");

  // 4. Şart onaylanınca görev ve masanın takibi
  await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "pl1"));
  await git("#/paketler");
  const kabul = p.locator(`[data-sartli-kabul]`).first();
  if (await kabul.count()) { await kabul.click(); await p.waitForTimeout(700); }
  d = await durum();
  const s2 = d.paketler.find((x) => x.id === s?.id);
  ok(s2 && s2.durum === "onaylandi" && s2.gorev?.veren === "pl1" && s2.masaTakibi === "spor" && !s2.planlamaciGorevi, "şart onaylanınca görev onaylayandan, spor takibinde");

  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
