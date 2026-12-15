// Birim görüşünün yanıt notu (kullanıcı: ekonominin yazdığı yanıt öneri penceresinde "…" ile kesiliyordu, telefonda
// tamamı görünmüyordu): kendi satırında iki satıra kadar, basınca tamamı açılır. 390 pikselde taşma yok.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const UZUN = "المرجوة توضيح زاوية الاقتصاد في هذا الملف، يمكننا تقديم تقرير عن أثر الإعفاء الضريبي على الاستثمار الأجنبي مع مقابلة خبير اقتصادي وأرقام من البنك المركزي، ونقترح بثه يوم الخميس ضمن النشرة الاقتصادية.";
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1200); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/");
  const oid = await p.evaluate(([k, uzun]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const o = d.oneriler.find((x) => x.muhabirId && ["yeni", "degerlendiriliyor"].includes(x.durum));
    const ek = d.kisiler.find((x) => x.birim === "ekonomi") || d.kisiler[0];
    d.masaSorulari = [...(d.masaSorulari ?? []), { id: "ms-t", oneriId: o.id, birim: "ekonomi", soran: "pl1", zaman: new Date().toISOString(), cevap: { kabul: true, kisiId: ek.id, zaman: new Date().toISOString(), not: uzun } }];
    localStorage.setItem(k, JSON.stringify(d));
    return o.id;
  }, [K, UZUN]);
  await git("#/oneriler/" + oid);
  await p.locator("[data-oneri-bolum] > summary").evaluateAll((l) => l.forEach((x) => !x.parentElement.open && x.click()));
  await p.waitForTimeout(300);
  const not = p.locator("[data-masa-notu]").first();
  ok((await not.count()) === 1, "yanıt notu kendi satırında");
  const kapali = await not.evaluate((e) => e.getBoundingClientRect().height);
  await not.click();
  await p.waitForTimeout(200);
  const acik = await not.evaluate((e) => e.getBoundingClientRect().height);
  ok(acik > kapali + 10 && (await not.getAttribute("aria-expanded")) === "true", `basınca açıldı (${kapali} → ${acik})`);
  ok((await not.innerText()).trim() === UZUN, "notun tamamı");
  ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "390 pikselde taşma yok");
  await not.screenshot({ path: (process.env.OUT || "/tmp") + "/masa-notu.png" }).catch(() => {});
  // Görevlendirilen paketin sayfasında da birim görüşü (kullanıcı: paket sayfasında yanıt görünmüyordu)
  const pid = await p.evaluate(([k, oid]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const o = d.oneriler.find((x) => x.id === oid);
    const pk = d.paketler.find((x) => x.muhabirId === o.muhabirId) || d.paketler[0];
    pk.oneriId = oid;
    localStorage.setItem(k, JSON.stringify(d));
    return [pk.id, pk.muhabirId];
  }, [K, oid]);
  await git("#/paketler/" + pid[0] + "/yapim");
  ok((await p.locator("[data-paket-masa-gorusu] [data-masa-notu]").innerText().catch(() => "")).trim() === UZUN, "paket sayfasında birim görüşünün yanıtı");
  ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "paket sayfası 390 pikselde taşmıyor");
  await p.evaluate((m) => localStorage.setItem("trt-planlama-oturum", m), pid[1]);
  await git("#/paketler/" + pid[0] + "/yapim");
  ok((await p.locator("[data-paket-masa-gorusu]").count()) === 0, "muhabir paket sayfasında birim görüşünü görmüyor");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
