// Weekly'de de gelişme biçimi (kullanıcı: "her yerde geçerli mi"): ana dosyanın durum özeti ve gündem kaleminin metni
// çıktıda, belgede ve plan ekranında satır sonuyla, satır başındaki "YER /" kalın.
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
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1200); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/");
  const hid = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const h = d.haftalik.find((x) => x.anaKonular?.length) || d.haftalik[0];
    if (!h.anaKonular.length) h.anaKonular.push({ id: "ak-t", baslik: "ملف تجريبي", metin: "" });
    h.anaKonular[0].metin = "الوضع العام\nجنوب لبنان / تصعيد مستمر / ثم";
    localStorage.setItem(k, JSON.stringify(d));
    return h.id;
  }, K);
  for (const yol of [`#/haftalik/${hid}/cikti`, `#/haftalik/${hid}/belge`]) {
    await git(yol);
    const html = await p.evaluate(() => {
      const a = [...document.querySelectorAll("article.cikti p")].find((x) => x.textContent.includes("الوضع العام"));
      return a ? a.innerHTML : "";
    });
    ok(/الوضع العام<br>/.test(html), `${yol}: durum özetinde satır sonu`);
    ok(/<b>جنوب لبنان \/<\/b>/.test(html) && !/<b>[^<]*تصعيد/.test(html), `${yol}: satır başından "/" işaretine kadar kalın`);
  }
  await git(`#/haftalik/${hid}`);
  const ekran = await p.evaluate(() => [...document.querySelectorAll(".kayit-metin")].map((x) => x.innerHTML).find((x) => x.includes("الوضع العام")) || "");
  ok(/<br>/.test(ekran) && /<b>جنوب لبنان \/<\/b>/.test(ekran), "plan ekranında ana dosya özeti biçimli");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
