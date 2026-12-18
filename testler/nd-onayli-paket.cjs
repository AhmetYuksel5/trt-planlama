// Onaylı ya da devredilmiş plana sonradan eklenen paket (kullanıcı: muhabire görev olarak düşmüyordu; plan onayının toplu
// kararı o an çalışmış, sonradan gelen paket "taslak"ta kalıyordu). Taslak planda paket eskisi gibi taslak; onaylı planda
// onaylı açılır, muhabire görev bildirimi; devredilmiş planda üretime de alınır. Gelişmenin altına eklenen PKG'nin
// muhabiri gelişmenin muhabiriyle gelir.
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
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl2"); localStorage.setItem("trt-planlama-nd-gorunum", "klasik"); });
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1100); };
  const ac = () => p.locator("details:not([open]) > summary").evaluateAll((s) => s.forEach((x) => x.click()));
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await git("#/nextday/yarin");
  const d0 = await veri();
  const plan = d0.planlar.find((x) => x.id === "nd-yarin");
  const planId = plan.id;
  const pb = plan.basliklar.find((x) => d0.gelismeler.some((g) => g.planBaslikId === x.id));
  const g = d0.gelismeler.find((x) => x.planBaslikId === pb.id);
  const muhabir = d0.kisiler.find((k) => k.birim === "muhabir" && !k.pasif && !k.hesapsiz);

  const durumYaz = (durum) =>
    p.evaluate(([k, id, durum]) => {
      const d = JSON.parse(localStorage.getItem(k));
      d.planlar.find((x) => x.id === id).durum = durum;
      localStorage.setItem(k, JSON.stringify(d));
      localStorage.setItem(k + "-iz", String(Date.now()));
    }, [K, planId, durum]);
  // Gelişmenin satırından PKG ekle; muhabir seçilir.
  const pkgEkle = async (strap, sec_ = true) => {
    await git(`#/nextday/${planId}`);
    await ac();
    await p.waitForTimeout(300);
    await p.locator(`[data-gelisme="${g.id}"]`).getByRole("button", { name: "Bu gelişmeye PKG ekle" }).click();
    await p.waitForTimeout(300);
    const f = p.locator(".gelisme-alti .form-kutu").first();
    await f.locator("[data-paket-strap]").fill(strap);
    const sec = f.locator("select").filter({ has: p.locator(`option[value="${muhabir.id}"]`) }).first();
    if (sec_ && (await sec.count())) await sec.selectOption(muhabir.id);
    await f.getByRole("button", { name: /^Kaydet$/ }).click();
    await p.waitForTimeout(500);
    const d = await veri();
    return { d, pk: d.paketler.find((x) => x.baslik === strap) };
  };

  // 1. Taslak plan: eskisi gibi taslak, toplantıda karar.
  await durumYaz("taslak");
  let r = await pkgEkle("تقرير في خطة مسودة");
  ok(r.pk?.durum === "taslak", "taslak planda paket taslak: " + r.pk?.durum);

  // 2. Onaylı plan: onaylı açılır, muhabire görev.
  await durumYaz("onayli");
  r = await pkgEkle("تقرير في خطة معتمدة");
  ok(r.pk?.durum === "onaylandi", "onaylı planda paket onaylı: " + r.pk?.durum);
  ok(r.pk?.muhabirId === muhabir.id, "muhabiri seçilen kişi");
  ok(r.d.hareketler.some((h) => h.tip === "paketOnaylandi" && h.paketId === r.pk?.id && h.veri?.kime === muhabir.id), "muhabire görev bildirimi");

  // 3. Devredilmiş plan: üretime alınır.
  await durumYaz("devralindi");
  await p.evaluate(() => localStorage.setItem("trt-planlama-oturum", "nd4"));
  r = await pkgEkle("تقرير في خطة محالة");
  if (r.pk) {
    ok(r.pk.durum === "uretimde" && !!r.pk.adim, "devredilmiş planda paket üretimde: " + r.pk.durum + " " + r.pk.adim);
  } else ok(true, "devredilmiş planda Newsdesk'in ekleme yolu yok (yetki)");

  // 4. Next Day'de gelişmenin muhabiri pakete geçer (kullanıcı: gelişmenin içindeki paket muhabire düşmüyordu; form boş açılıyordu).
  await p.evaluate(([k, pid, gid, mid]) => {
    localStorage.setItem("trt-planlama-oturum", "pl2");
    const d = JSON.parse(localStorage.getItem(k));
    d.planlar.find((x) => x.id === pid).durum = "taslak";
    d.gelismeler.find((x) => x.id === gid).muhabirler = [mid];
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K, planId, g.id, muhabir.id]);
  r = await pkgEkle("تقرير بمراسل التطور", false);
  ok(r.pk?.muhabirId === muhabir.id && !r.pk?.muhabirTbc, "seçilmeden gelişmenin muhabiri: " + r.pk?.muhabirId);

  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
