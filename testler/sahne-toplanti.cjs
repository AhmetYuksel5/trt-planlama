// Toplantı sahnesi bütün toplantı (kullanıcı: yalnız paket önerileri değil, haber toplantısının bütün sunumu
// buradan; başlıkların mekânları var, gelişmeler haritada, harita ve görselle desteklensin). Her başlık için
// başlık kartı, gelişmeleri, PKG'leri, canlıları; başlık kartında dosyanın gündemdeki olayları (tür, zaman
// şeridi, nabız); gelişmede önerinin görseli. Kural src/harita.ts (sahneOgeleri, planBaslikOlaylari).
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
// Küçük bir PNG (1×1): önerinin görseli demoda data adresi.
const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

async function ac(b, kisi, adres, { gen = 1600, dil = "tr", hazirla } = {}) {
  const p = await b.newPage({ viewport: { width: gen, height: gen < 500 ? 844 : 900 } });
  // Dış servisler (sokak, yer, arşiv) kapalı: sonuç ağa bağlı kalmasın.
  await p.route(/openfreemap|nominatim|wikimedia/, (r) => r.abort());
  p.hatalar = [];
  p.on("pageerror", (e) => p.hatalar.push(e.message));
  await p.goto(B + "surum.json");
  await p.evaluate(([k, d]) => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", k); localStorage.setItem("trt-planlama-dil", d); }, [kisi, dil]);
  if (hazirla) {
    await p.goto(B + "#/");
    await p.waitForTimeout(1500);
    await p.goto(B + "surum.json");
    await p.evaluate(hazirla, [K, PNG]);
  }
  await p.goto("about:blank");
  await p.goto(B + adres);
  await p.waitForTimeout(2200);
  return p;
}
// Kart kamera varınca gelir: tıklamadan sonra kartı bekle.
const git = async (p, i) => { await p.locator(`[data-sahne-madde="${i}"]`).click(); await p.waitForTimeout(150); await p.waitForSelector("[data-sahne-kart]", { timeout: 8000 }).catch(() => {}); };

(async () => {
  const b = await chromium.launch();
  // Bir gelişmenin önerisine görsel: gelişme kartında görünmeli.
  const hazirla = ([K, PNG]) => {
    const d = JSON.parse(localStorage.getItem(K));
    const g = d.gelismeler.find((x) => x.planId === "nd-yarin" && x.oneriId && x.planBaslikId);
    const o = d.oneriler.find((x) => x.id === g.oneriId);
    o.gorseller = [{ id: "demo-sahne", veri: PNG }];
    localStorage.setItem(K, JSON.stringify(d));
    localStorage.setItem("sahne-test-gelisme", g.id);
  };
  let p = await ac(b, "yo3", "#/nextday/nd-yarin/sahne", { hazirla });

  // 1. Maddeler: her başlık önce, gelişmeleri, sonra PKG ve canlı.
  const turler = await p.$$eval("[data-sahne-madde-tur]", (a) => a.map((x) => x.dataset.sahneMaddeTur));
  ok(turler[0] === "baslik", "ilk madde başlık kartı");
  for (const t of ["baslik", "gelisme", "paket", "canli"]) ok(turler.includes(t), `maddelerde ${t}`);
  // Dosya dosya: başlık ilk, gelişmeleri PKG ve canlıdan önce; başlıksızlar en sonda.
  const gruplar = await p.$$eval("[data-sahne-madde-tur]", (a) => a.map((x) => [x.dataset.sahneGrup, x.dataset.sahneMaddeTur]));
  let sira = true;
  const goruldu = new Map();
  let bitti = false;
  for (const [g, t] of gruplar) {
    if (!g) { bitti = true; continue; }
    if (bitti) sira = false;
    const l = goruldu.get(g) ?? [];
    if (!l.length && t !== "baslik") sira = false;
    if (t === "gelisme" && l.some((x) => x === "paket" || x === "canli")) sira = false;
    l.push(t);
    goruldu.set(g, l);
  }
  ok(sira, "başlığın gelişmeleri PKG'lerinden önce");
  ok((await p.locator("[data-sahne-kart]").getAttribute("data-sahne-tur")) === "baslik", "sahne başlık kartıyla açılır");
  ok((await p.locator("[data-sahne-dosya]").count()) === 1 && /PKG/.test(await p.locator(".sh-dosya-sayi").innerText()), "başlık kartında dosyanın sayıları");

  // 2. Dosyanın gündemdeki olayları: türler, zaman şeridi, nabız, haritada olay işaretleri.
  let olayli = -1;
  for (let i = 0; i < turler.length && olayli < 0; i++) {
    if (turler[i] !== "baslik") continue;
    await git(p, i);
    if (await p.locator("[data-sahne-turler]").count()) olayli = i;
  }
  ok(olayli >= 0, "olayı olan başlık var");
  if (olayli >= 0) {
    ok((await p.locator(".sh-zaman-nokta").count()) > 0, "zaman şeridinde olaylar");
    ok((await p.locator("[data-sahne-nabiz] i").count()) === 12, "nabız: 12 dilim (72 saat)");
    ok((await p.locator("[data-sahne-olay]").count()) > 0, "haritada dosyanın olayları tür simgesiyle");
    ok((await p.locator("[data-sahne-dosya-yeri]").count()) === 1, "haritada dosyanın yeri halkayla");
  }

  // 3. Gelişme kartı: yerinde nokta, başlığın adı; önerinin görseli.
  const gi = turler.indexOf("gelisme");
  await git(p, gi);
  ok((await p.locator("[data-sahne-kart]").getAttribute("data-sahne-tur")) === "gelisme", "gelişme kartı");
  ok((await p.locator(".sh-dosya-adi").count()) === 1, "gelişmede başlığın adı");
  ok((await p.locator("[data-sahne-nokta='gelisme']").count()) > 0, "haritada gelişmenin noktası");
  const gid = await p.evaluate(() => localStorage.getItem("sahne-test-gelisme"));
  // Görselli gelişmeyi bul: kartın kimliği "g:<id>"; görsel kartın dışında, noktanın üstünde.
  let gorsel = false;
  for (let i = 0; i < turler.length && !gorsel; i++) {
    if (turler[i] !== "gelisme") continue;
    await git(p, i);
    // Görsel uçuş bitince gelir (6–7 sn).
    if ((await p.locator("[data-sahne-kart]").getAttribute("data-sahne-kart")) === `g:${gid}`) gorsel = !!(await p.waitForSelector("[data-sahne-foto='oneri'] img[data-hr-gorsel]", { timeout: 12000 }).catch(() => null)) && (await p.locator("[data-sahne-foto='oneri'] img[data-hr-gorsel]").count()) === 1;
  }
  ok(gorsel, "gelişmede önerinin görseli");

  // 4. Kumanda başlık ve gelişmeyi adıyla gösterir.
  const k = await ac(b, "yo3", "#/nextday/nd-yarin/kumanda", { gen: 390 });
  await git(p, 0);
  await k.waitForTimeout(1200);
  ok(/Başlık/.test(await k.locator("[data-kumanda-kart]").innerText()), "kumandada başlık maddesi");
  ok((await k.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "kumanda 390 px taşma yok");
  ok(!p.hatalar.length && !k.hatalar.length, "sayfa hatası yok " + [...p.hatalar, ...k.hatalar].join(" | "));
  await k.close();
  await p.close();

  // 5. Gündemi görmeyen planlamacı: sahne başlık ve gelişmeleriyle çalışır, olay yok (izin).
  p = await ac(b, "pl1", "#/nextday/nd-yarin/sahne");
  ok((await p.locator("[data-sahne-madde-tur='gelisme']").count()) > 0, "planlamacıda gelişme maddeleri");
  ok((await p.locator("[data-sahne-turler], [data-sahne-olay]").count()) === 0, "gündemi görmeyende olay yok");
  await p.close();

  // 6. Arapça, 390 px: sahne taşmaz.
  p = await ac(b, "yo3", "#/nextday/nd-yarin/sahne", { gen: 390, dil: "ar" });
  ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "sahne 390 px Arapça taşma yok");
  ok(!p.hatalar.length, "sayfa hatası yok (ar)");
  await p.close();

  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
