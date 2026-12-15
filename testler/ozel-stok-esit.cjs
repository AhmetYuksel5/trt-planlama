// Özel yayının içerikleri yayının sayfasında ve Stok'un Special Coverage kutusunda aynı (kullanıcı: özel yayında
// reddedilen paket Stok'a yansımıyordu, iki yer bağımsızdı; Stok'taki strap, şehir, açıklama, slug düzenlemesi
// özel yayında da olsun, her yerden eş zamanlı düzenlensin; pakete basınca standart paket sayfası).
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  const git = async (yol) => { await p.goto("about:blank"); await p.goto(B + yol); await p.waitForTimeout(1200); };
  const paket = (id) => p.evaluate(([k, id]) => JSON.parse(localStorage.getItem(k)).paketler.find((x) => x.id === id), [K, id]);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  const OZ = "oz-abd", P1 = "p-oz-2", P2 = "p-oz-3";

  // 1. Özel yayının İçerikler'inde düzenle (strap, yer, açıklama, slug); Stok'ta da aynısı görünür.
  await git(`#/ozel/${OZ}/icerik`);
  ok(await p.locator(`[data-ozel-icerik="${P1}"] [data-ozel-metni="${P1}"]`).count() === 1, "özel yayında içeriğin düzenle düğmesi");
  await p.locator(`[data-ozel-icerik="${P1}"] [data-ozel-metni="${P1}"]`).click();
  await p.waitForTimeout(300);
  await p.fill("dialog [data-paket-metni-strap]", "سترب معدل من التغطية");
  await p.fill("dialog [data-paket-metni-aciklama]", "وصف معدل");
  await p.fill("dialog [data-paket-metni-slug]", "SLUG-OZEL-1");
  await p.locator("dialog .form-alt button").last().click();
  await p.waitForTimeout(400);
  let x = await paket(P1);
  ok(x.baslik === "سترب معدل من التغطية" && x.aciklama === "وصف معدل" && x.slug === "SLUG-OZEL-1", "düzenleme kayda yazıldı");
  ok((await p.locator(`[data-ozel-icerik="${P1}"]`).innerText()).includes("سترب معدل من التغطية"), "özel yayında yeni strap");
  await git("#/stok/ozel");
  const kart = p.locator(`[data-stok-ozel="${OZ}"] [data-stok-paket="${P1}"]`);
  ok((await kart.innerText()).includes("سترب معدل من التغطية"), "Stok'ta da yeni strap");
  ok(await p.locator(`[data-stok-ozel="${OZ}"] [data-ozel-metni="${P1}"]`).count() === 1, "Stok'ta aynı düzenle düğmesi");
  // Stok'tan düzenle, özel yayında görünür.
  await p.locator(`[data-ozel-metni="${P1}"]`).click();
  await p.waitForTimeout(300);
  await p.fill("dialog [data-paket-metni-strap]", "سترب من المخزون");
  await p.locator("dialog .form-alt button").last().click();
  await p.waitForTimeout(400);
  await git(`#/ozel/${OZ}/icerik`);
  ok((await p.locator(`[data-ozel-icerik="${P1}"]`).innerText()).includes("سترب من المخزون"), "Stok'taki düzenleme özel yayında");
  // Pakete basınca standart paket sayfası.
  ok(await p.locator(`[data-ozel-icerik="${P1}"] a[href="#/paketler/${P1}"]`).count() >= 1, "özel yayında içerik paketin sayfasına gider");
  ok(await p.locator(`[data-ozel-icerik="${P2}"] [data-ozel-yayin-gunu-ac], [data-ozel-icerik="${P2}"] [data-ozel-icerik-geri-al]`).count() >= 1, "özel yayın kartının öbür düğmeleri yerinde");

  // 2. Özel yayında reddet (görevi geri al): yayının sayfasından da Stok'tan da düşer.
  await git("#/stok/ozel");
  ok(await p.locator(`[data-stok-paket="${P2}"]`).count() === 1, "reddetmeden önce Stok'ta");
  await git(`#/ozel/${OZ}/icerik`);
  await p.locator(`[data-ozel-icerik="${P2}"] [data-ozel-icerik-geri-al]`).click();
  await p.waitForTimeout(500);
  ok((await paket(P2)).durum === "iptal", "içerik reddedildi");
  ok(await p.locator(`[data-ozel-icerik="${P2}"]`).count() === 0, "özel yayında yok");
  await git("#/stok/ozel");
  for (const alan of ["suren", "biten"]) {
    const d = p.locator(`[data-stok-ozel-alan="${alan}"]`);
    if (await d.count()) { await d.click(); await p.waitForTimeout(300); }
    ok(await p.locator(`[data-stok-paket="${P2}"]`).count() === 0, `Stok Special Coverage'da (${alan}) yok`);
  }
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
