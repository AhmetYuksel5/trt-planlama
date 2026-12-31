// Çağrı muhabirin kurumsal ve kişisel adresine de gider (kullanıcı): önce yalnız kurumsala gidiyordu, yalnız kişiseli
// olan hiç almıyordu. Aynı adres bir kez, bozuk adres hiç (kapı bütün listeyi geri çevirirdi), sayı kişi sayısı.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1300, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] });
  const p = await c.newPage();
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(1100); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl2"); });
  await git("#/");
  await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const l = d.kisiler.filter((x) => x.birim === "muhabir" && !x.pasif && x.durum !== "izinli");
    const ad = [
      { eposta: "iki@kurgu.example", kisiselEposta: "iki.kisisel@kurgu.example" },
      { eposta: "", kisiselEposta: "yalniz.kisisel@kurgu.example" },
      { eposta: "ayni@kurgu.example", kisiselEposta: "AYNI@kurgu.example" },
      { eposta: "bozuk@kurgu.example", kisiselEposta: "bozuk adres@x" },
      // Hesabı açık kişide sonradan yazılan adres (kurum alanı) ve etkinleştirme bekleyen adres de adres.
      { eposta: "", kisiselEposta: undefined, kurumEposta: "kurum@kurgu.example" },
      { eposta: "", kisiselEposta: undefined, yeniEposta: "bekleyen@kurgu.example" },
    ];
    l.slice(0, 6).forEach((x, i) => Object.assign(x, { kurumEposta: undefined }, ad[i]));
    d.cagriDisi = l.slice(6).map((x) => x.id);
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, K);
  await git("#/oneriler/cagri");
  ok(/\b6\b/.test(await p.locator(".alan-etiket").first().innerText()), "alıcı sayısı muhabir sayısı (6)");
  await p.getByRole("button", { name: /BCC/ }).first().click();
  await p.waitForTimeout(300);
  const l = (await p.evaluate(() => navigator.clipboard.readText())).split(/[;,]\s*/).filter(Boolean).sort();
  ok(l.join() === ["ayni@kurgu.example", "bekleyen@kurgu.example", "bozuk@kurgu.example", "iki.kisisel@kurgu.example", "iki@kurgu.example", "kurum@kurgu.example", "yalniz.kisisel@kurgu.example"].join(), "iki adres de BCC'de, aynısı bir kez, bozuk yok: " + l.join(" "));
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
