// Baskı sayfaları (kullanıcı): her sayfanın altında "n / toplam"; Stok teklif tablosunda saha görevi (ortak masraf
// hücresi) bütünüyle sonraki sayfaya atlamaz, ilk sayfada başlar. Gerçek PDF'ten okunur (pdftotext gerekir).
const { chromium } = require(process.env.PW || "playwright");
const { execFileSync } = require("child_process");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
const OUT = process.env.OUT || require("os").tmpdir();
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  await p.addInitScript(() => { window.print = () => {}; });
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(1000); };
  // Sayfaların metni; numara her sayfanın son satırı.
  const pdf = async (ad) => {
    const yol = `${OUT}/bs-${ad}.pdf`;
    await p.pdf({ path: yol, preferCSSPageSize: true, printBackground: true });
    return execFileSync("pdftotext", ["-layout", yol, "-"]).toString().split("\f").slice(0, -1);
  };
  const numarali = (l) => l.length > 0 && l.every((s, i) => new RegExp(`(^|\\s)${i + 1} ?/ ?${l.length}$`).test(s.replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "").trimEnd()));
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/stok/teklifler");
  const hafta = await p.locator("[data-stok-tablo]").getAttribute("data-stok-tablo");
  const id = await p.evaluate(([k, hafta]) => {
    const g = (n) => { const t = new Date(hafta + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
    const d = JSON.parse(localStorage.getItem(k));
    const uzun = "ينطلق التقرير من تاريخ المدينة ومعالمها ويرصد حياة السكان والتحديات التي تواجههم في الظروف الراهنة. ".repeat(2);
    d.oneriler.push({ id: "o-bs", muhabirId: "mu1", ulke: "turkiye", tur: "haber", bicim: "pkg", kanal: "sistem", durum: "yeni", zaman: new Date().toISOString(), hafta, teslimTahmini: g(2), haberBasligi: "مهمة", gelisme: "مجموعة", paketBasligi: "مهمة في الشمال", sahaGerekli: true, ekMasraf: "تصوير: 100 USD\nمواصلات: 80 USD",
      saha: { mekan: "بلدة جبلية", baslangic: g(1), bitis: g(5), paketler: Array.from({ length: 7 }, (_, i) => ({ strap: `SAHA${i + 1}`, islemeFikri: uzun, gorselIsleme: uzun })) } });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { nd: d.planlar.at(-1).id, hf: d.haftalik.at(-1).id, ay: (d.aylik ?? d.aylikPlanlar ?? [])[0]?.id };
  }, [K, hafta]);

  await git("#/stok/teklifler");
  await p.locator('[data-tablo-arac="yazdir"]').click();
  await p.waitForTimeout(400);
  const stok = await pdf("stok");
  ok(/SAHA1/.test(stok[0]) && /100/.test(stok[0]), "saha görevi ve masrafı ilk sayfada başlıyor");
  ok([1, 2, 3, 4, 5, 6, 7].every((n) => stok.filter((s) => s.includes(`SAHA${n}`)).length === 1), "her saha paketi bir kez, bölünmeden");
  ok(numarali(stok), `stok tablosu numaralı (${stok.length} sayfa)`);

  for (const baski of ["", "1", "2", "3", "4"]) {
    await p.evaluate((x) => localStorage.setItem("trt-planlama-baski", x), baski);
    for (const [ad, y] of [["nextday", `#/nextday/${id.nd}/cikti`], ["haftalik", `#/haftalik/${id.hf}/cikti`]]) {
      await git(y);
      const l = await pdf(ad + baski);
      ok((await p.locator(".cikti").count()) > 0 && numarali(l), `${ad} baskı ${baski || "kurum"} numaralı (${l.length} sayfa)`);
    }
  }
  for (const y of ["aylik", "yillik"]) {
    await git("#/" + y);
    const l = await pdf(y);
    ok(numarali(l), `${y} numaralı (${l.length} sayfa)`);
  }

  // Word: altbilgi koşullu yorumda, gövde metnine karışmaz.
  await p.evaluate(() => localStorage.setItem("trt-planlama-baski", ""));
  await git(`#/nextday/${id.nd}/cikti`);
  const [dl] = await Promise.all([p.waitForEvent("download"), p.getByRole("button", { name: /Word/ }).first().click()]);
  const w = require("fs").readFileSync(await dl.path(), "utf8");
  const gorunen = await p.evaluate((h) => new DOMParser().parseFromString(h, "text/html").body.textContent, w);
  ok(/mso-footer: altbilgi/.test(w) && /NUMPAGES/.test(w) && !/NUMPAGES|PAGE/.test(gorunen), "Word dosyasında sayfa numarası altbilgisi var, metinde görünmüyor");
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
