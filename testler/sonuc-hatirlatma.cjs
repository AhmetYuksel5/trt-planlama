// Sonucu girilmemiş pakette muhabire hatırlatma (kullanıcı: muhabir sonucu sisteme girmiyor, paketler birikiyor):
// teslim gününden sonraki sabah pakete bir kez, zile; son iki günün dışındaki eski paketlere gitmez, izindekine gitmez.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await c.newPage();
  // İstanbul 10:00: hatırlatma saati geçmiş (08:00 öncesi gitmez).
  const gun = new Date(Date.now() + 3 * 3600_000).toISOString().slice(0, 10);
  await p.clock.install({ time: new Date(`${gun}T07:00:00Z`) });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1200); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/ana");
  // Üç görevli paketin teslim günü: dün, beş gün önce; üçüncüsünün muhabiri bugün izinde.
  const ids = await p.evaluate(([k, gun]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const ekle = (g, n) => new Date(new Date(g + "T12:00:00Z").getTime() + n * 86400000).toISOString().slice(0, 10);
    d.hareketler = d.hareketler.filter((h) => h.tip !== "sonucHatirlatildi");
    const muhabirler = d.kisiler.filter((x) => x.birim === "muhabir" && !x.pasif && !x.kisitli);
    // Örnek verinin görevli haber paketlerinden üçü; yetmezse planlı paketler görevli haber yapılır.
    const adaylar = d.paketler.filter((x) => x.planId && !x.ozelId);
    const [a, e, z] = adaylar.slice(0, 3).map((x) => Object.assign(x, { durum: "onaylandi", tur: "haber", isaret: undefined, masaTakibi: undefined, stok: undefined, uretim: undefined }));
    a.sonTarih = ekle(gun, -1); e.sonTarih = ekle(gun, -5); z.sonTarih = ekle(gun, -1);
    a.muhabirId = muhabirler[0].id; e.muhabirId = muhabirler[1].id; z.muhabirId = muhabirler[2].id;
    d.gorevlendirmeler = d.gorevlendirmeler.filter((g) => g.kisiId !== muhabirler[0].id);
    d.gorevlendirmeler.push({ id: "gv-izin", kisiId: muhabirler[2].id, tur: "izin", durum: "onayli", baslangic: ekle(gun, -1), bitis: ekle(gun, 1) });
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return { a: a.id, e: e.id, z: z.id, mu: a.muhabirId };
  }, [K, gun]);
  await git("#/ana");
  const h = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).hareketler.filter((x) => x.tip === "sonucHatirlatildi"), K);
  const var_ = (id) => h.some((x) => x.paketId === id);
  ok(var_(ids.a), "dünkü pakete hatırlatma yazıldı");
  ok(h.find((x) => x.paketId === ids.a)?.veri?.kime === ids.mu, "muhabire yazıldı");
  ok(!var_(ids.e), "beş gün önceki pakete gitmedi (birikmiş eskilere yağmasın)");
  ok(!var_(ids.z), "izindeki muhabire gitmedi");
  await git("#/ana");
  const h2 = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)).hareketler.filter((x) => x.tip === "sonucHatirlatildi" && x.paketId), K);
  ok(h2.filter((x) => x.paketId === ids.a).length === 1, "ikinci açılışta tekrar yazılmadı");

  await p.evaluate((x) => localStorage.setItem("trt-planlama-oturum", x), ids.mu);
  await git("#/ana");
  await p.click(`button[aria-label="Bildirimler"]`);
  await p.waitForTimeout(300);
  const zil = await p.locator(`[data-bildirim="h-sh-${ids.a}"]`).innerText().catch(() => "");
  ok(/sonucunu gir/.test(zil) && !zil.includes("??"), "muhabirin zilinde, sona \"?\" düşmeden: " + zil.replace(/\s+/g, " ").slice(0, 80));

  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
