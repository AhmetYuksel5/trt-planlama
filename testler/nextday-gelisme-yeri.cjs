// Next Day belgesinde yazılan gelişme gelişmeye, paket pakete (kullanıcı: haftalıkta gelişme paketin açıklaması oluyordu,
// Next Day'de de kontrol et). Ekleme çubuğu, satırın altına ekle, hızlı satır, yerinde yazım ve kalem; plan ekranında
// da Gelişmeler'de. Öneriden gelen paketin açıklaması gelişmenin kopyası: gelişme düzelince o da düzelir, elle
// yazılmış açıklamaya dokunulmaz.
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
  p.on("dialog", (x) => x.accept());
  const git = async (y) => { await p.goto("about:blank"); await p.goto(B + y); await p.waitForTimeout(1200); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/nextday/nd-yarin");
  const pb = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const plan = d.planlar.find((x) => x.id === "nd-yarin");
    const pb = plan.basliklar[0].id;
    plan.basliklar = [{ ...plan.basliklar[0], muhabirler: [] }];
    d.gelismeler = d.gelismeler.filter((g) => g.planId !== plan.id);
    d.paketler = d.paketler.filter((x) => x.planId !== plan.id);
    const ornek = d.paketler.find((x) => x.muhabirId && !x.ozelId);
    const g = { id: "ng1", planId: plan.id, planBaslikId: pb, yer: "بغداد", metin: "تطور المقترح", kaynakTuru: "muhabir", kaynakAdi: "", tarih: new Date().toISOString(), haftalikKalemId: "hk-ng" };
    const pk = (id, aciklama, ek) => ({ ...ornek, id, kod: id, planId: plan.id, planBaslikId: pb, baslik: "تقرير " + id, aciklama, aciklamaVurgu: undefined, durum: "degerlendiriliyor", oneriId: undefined, haftalikKalemId: undefined, stok: undefined, gorev: undefined, masaTakibi: undefined, ...ek });
    d.gelismeler.push(g);
    d.paketler.push(pk("np1", "تطور المقترح", { gelismeId: "ng1" }), pk("np2", "وصف خاص بالتقرير", { gelismeId: "ng1" }), pk("np3", "وصف", {}), pk("np4", "تطور المقترح", { haftalikKalemId: "hk-ng" }));
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
    return pb;
  }, K);
  const oku = async () => { const d = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K); return { g: d.gelismeler.filter((x) => x.planId === "nd-yarin"), pk: Object.fromEntries(d.paketler.filter((x) => x.planId === "nd-yarin").map((x) => [x.id, x])) }; };
  const paketSade = (d, m) => !Object.values(d.pk).some((x) => (x.aciklama || "").includes(m) || x.baslik.includes(m)) && Object.keys(d.pk).length === 4;

  await git("#/nextday/nd-yarin/belge");
  const cikti = p.locator(".cikti:visible").first();
  const formla = async (m) => { await p.locator("dialog [data-gelisme-metni]").fill(m); await p.locator("dialog .form-alt button").last().click(); await p.waitForTimeout(400); };
  await cikti.getByRole("button", { name: "Gelişme ekle" }).last().click();
  await formla("تطور من الشريط");
  let d = await oku();
  ok(d.g.some((x) => x.metin === "تطور من الشريط" && x.planBaslikId === pb) && paketSade(d, "من الشريط"), "ekleme çubuğundan gelişme gelişmeye");
  const satir = (m) => cikti.locator(".belge-satir", { hasText: m }).first();
  await satir("تطور المقترح").hover();
  await satir("تطور المقترح").getByRole("button", { name: "Gelişme ekle" }).first().click();
  await formla("تطور تحت السطر");
  d = await oku();
  ok(d.g.some((x) => x.metin === "تطور تحت السطر" && x.planBaslikId === pb) && paketSade(d, "تحت السطر"), "satırın altına eklenen gelişme gelişmeye");
  const hizli = cikti.locator(`[data-hizli-ekle="${pb}"]`);
  await hizli.fill("أنقرة / تطور سريع");
  await hizli.press("Enter");
  await p.waitForTimeout(400);
  d = await oku();
  ok(d.g.some((x) => x.metin === "تطور سريع" && x.yer === "أنقرة") && paketSade(d, "سريع"), "hızlı satır gelişmeye");

  await satir("تطور المقترح").locator(".yerinde").last().click();
  await p.keyboard.press("Control+A");
  await p.keyboard.type("تطور معدّل");
  await cikti.locator("h3").first().click();
  await p.waitForTimeout(500);
  d = await oku();
  ok(d.g.find((x) => x.id === "ng1").metin === "تطور معدّل" && d.pk.np1.aciklama === "تطور معدّل" && d.pk.np4.aciklama === "تطور معدّل", "yerinde yazılan gelişmeye; paketteki kopyası da düzeldi");
  ok(d.pk.np2.aciklama === "وصف خاص بالتقرير" && d.pk.np3.aciklama === "وصف", "elle yazılmış açıklamaya dokunulmadı");
  await satir("تطور معدّل").hover();
  await satir("تطور معدّل").getByRole("button", { name: "Düzenle" }).first().click();
  await p.waitForTimeout(300);
  ok((await p.locator("dialog [data-gelisme-metni]").count()) === 1 && (await p.locator("dialog [data-paket-aciklama]").count()) === 0, "gelişmenin kalemi gelişmenin formunu açıyor");
  await p.keyboard.press("Escape");

  await git("#/nextday/nd-yarin");
  await p.evaluate(() => document.querySelectorAll("main details").forEach((x) => (x.open = true)));
  await p.waitForTimeout(400);
  const kart = p.locator("main .baslik-karti", { hasText: "تطور من الشريط" }).first();
  const kutu = (ad) => kart.locator("section.alt-alan", { has: p.locator("h4", { hasText: ad }) }).first();
  const gl = await kutu(/^\s*Gelişmeler/).innerText(), pkt = await kutu(/^\s*Paket/).innerText();
  ok(["تطور من الشريط", "تطور تحت السطر", "تطور سريع", "تطور معدّل"].every((m) => gl.includes(m)) && !pkt.includes("تطور"), "plan ekranında hepsi Gelişmeler'de");
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
