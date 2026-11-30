// Postadan kişiler: kayıtlı kişinin kısa adı postadaki daha tam adla tamamlanır (kullanıcı: kişiler kısa adla kayıtlı;
// Excel'deki gibi postadan da). İmzadaki Arapça ad ve gönderenin görünen Latin adı kayıttakinden daha tamsa satırda
// "Ad tamamlanacak", kaydedince yazılır; kayıttaki sözcükleri içermeyen ad önerilmez.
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
  p.on("dialog", (x) => x.accept());
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(600); };
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "yo3"); });
  await git("#/organizasyon/kisiler");
  const kur = await p.evaluate((k) => {
    const v = JSON.parse(localStorage.getItem(k));
    const z = new Date().toISOString();
    const yap = (id, adAr, adTr, eposta, imzaAd, gorunen) => {
      v.kisiler.push({ ...v.kisiler.find((x) => x.birim === "newsdesk"), id, ad: { ar: adAr, tr: adTr, en: adTr }, eposta, kisiselEposta: undefined, telefon: "+90 555 000 00 09" });
      v.postaMesajlari.push({ id: "pm-" + id, konuKimligi: "pm-" + id, kimden: eposta, kimdenAd: gorunen, konu: "x", metin: "تم", tamMetin: ["تم", "", "مع التحية", imzaAd, "Newsdesk Editor | TRT Arabi"].join(String.fromCharCode(10)), zaman: z, ekler: [], kaynak: "posta", kime: [], cc: [] });
    };
    yap("k-kisa", "عصام", "Isam", "isam.najjar@ornek.local", "عصام نجار", "Isam Najjar");
    yap("k-baska", "رامي", "Rami", "rami.x@ornek.local", "سامي حداد", "Sami Haddad");
    localStorage.setItem(k, JSON.stringify(v));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return true;
  }, K);
  await git("#/organizasyon/kisiler");
  await p.locator("[data-pk-ac]").click();
  await p.waitForTimeout(300);
  await p.locator('[data-pk-kume="hepsi"]').click();
  const kisa = p.locator('[data-pk-satir="isam.najjar@ornek.local"]');
  const eksik = await kisa.locator("[data-pk-eksik]").innerText().catch(() => "");
  ok(eksik.includes("Ad tamamlanacak") && eksik.includes("عصام نجار") && eksik.includes("Isam Najjar"), `kısa adlı kişide 'Ad tamamlanacak' (${eksik})`);
  ok(await kisa.locator("[data-pk-sec]").isChecked(), "satır işaretli");
  const baska = await p.locator('[data-pk-satir="rami.x@ornek.local"] [data-pk-eksik]').count();
  ok(baska === 0, "kayıttaki adı içermeyen ad önerilmiyor");
  await p.locator("[data-pk-kaydet]").click();
  await p.waitForTimeout(500);
  const d = await veri();
  const k1 = d.kisiler.find((x) => x.id === "k-kisa");
  ok(k1.ad.ar === "عصام نجار" && k1.ad.tr === "Isam Najjar", "ad tamamlandı: " + JSON.stringify(k1.ad));
  ok(d.kisiler.find((x) => x.id === "k-baska").ad.ar === "رامي", "öbür kişinin adı değişmedi");
  ok(!hatalar.length, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
