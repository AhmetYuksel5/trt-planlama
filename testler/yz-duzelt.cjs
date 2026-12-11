// "Arapça düzelt" (kullanıcı: birimin görüşüne sunarken, muhabire yazarken Arapça düzeltme, istenince; yalnız imla
// değil cümle de, doğal dil korunarak). Not ve mesaj alanlarının altında düğme yalnız Arapça yazılınca çıkar; sonuç
// alana gelir, "Önceki metin" geri alır, sonradan yazılınca geri alma kalkar. Demoda kapıya gidilmez, sabit hemze
// listesiyle düzeltir (imla.ts → demoDuzelt).
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (d) => d.accept());
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); });
  const gir = async (kim, yol) => {
    await p.evaluate((k) => localStorage.setItem("trt-planlama-oturum", k), kim);
    await p.goto("about:blank"); await p.goto(B + yol); await p.waitForTimeout(900);
  };
  const durum = () => p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25") || "{}"));
  const menu = () => p.locator(`[data-oneri-alt] button[aria-haspopup="menu"]`).first();
  const sorulabilir = async () => {
    if (!(await menu().count())) return false;
    await menu().click(); await p.waitForTimeout(150);
    const n = await p.locator("[data-masaya-sor-ac]").count();
    await menu().click(); await p.waitForTimeout(100);
    return n > 0;
  };

  // 1. Birimin görüşüne sun: not alanının altında düğme yalnız Arapçada
  await gir("pl1", "#/oneriler");
  const yollar = await p.locator("main [data-oneri]").evaluateAll((l) => [...new Set(l.map((a) => "#/oneriler/" + a.getAttribute("data-oneri")))]);
  let oneriYolu = null;
  for (const y of yollar) { await gir("pl1", y); if (await sorulabilir()) { oneriYolu = y; break; } }
  ok(!!oneriYolu, "masaya iletilebilen öneri bulundu");
  const oneriId = oneriYolu.split("/").pop();
  await menu().click(); await p.waitForTimeout(150); await p.locator("[data-masaya-sor-ac]").click(); await p.waitForTimeout(200);
  const notu = p.locator("[data-masa-sor-notu]");
  const dugme = p.locator("[data-masaya-sor] [data-yz-duzelt-dugme]");
  const geri = p.locator("[data-masaya-sor] [data-yz-duzelt-geri]");
  ok((await dugme.count()) === 0, "boş notta düğme yok");
  await notu.fill("Türkçe bir not");
  ok((await dugme.count()) === 0, "Türkçe notta düğme yok");
  const yanlis = "نرجو رأيكم في الموضوع قبل اجتماع الحكومه في انقرة";
  const dogru = "نرجو رأيكم في الموضوع قبل اجتماع الحكومة في أنقرة";
  await notu.fill(yanlis);
  ok((await dugme.count()) === 1, "Arapça notta \"Arapça düzelt\" düğmesi");
  await dugme.click(); await p.waitForTimeout(300);
  ok((await notu.inputValue()) === dogru, "düzeltilmiş metin alana geldi");
  ok((await geri.count()) === 1, "\"Önceki metin\" görünüyor");
  await geri.click(); await p.waitForTimeout(150);
  ok((await notu.inputValue()) === yanlis, "\"Önceki metin\" eski metne döndürdü");
  await dugme.click(); await p.waitForTimeout(300);
  await notu.fill(dogru + " شكرا");
  ok((await geri.count()) === 0, "sonradan yazılınca geri alma kalkıyor (yazılan silinmesin)");
  await notu.fill(dogru);
  await dugme.click(); await p.waitForTimeout(300);
  ok((await notu.inputValue()) === dogru && (await geri.count()) === 0, "temiz metinde değişiklik yok, geri alma çıkmıyor");
  await p.locator("[data-masa-birim]").selectOption("ekonomi");
  await p.locator("[data-masaya-ilet]").click(); await p.waitForTimeout(400);
  const d = await durum();
  ok(d.masaSorulari.find((m) => m.oneriId === oneriId)?.not === dogru, "düzeltilmiş not kaydedildi");

  // 2. Muhabirle yazışma: mesaj alanının altında da aynı düğme
  const mesaj = p.locator("[data-mesaj-yazi]").first();
  if (!(await mesaj.isVisible().catch(() => false))) {
    const bolum = p.locator('[data-oneri-bolum="yazisma"] summary').first();
    if (await bolum.count()) { await bolum.click(); await p.waitForTimeout(200); }
  }
  await mesaj.fill("نلتقي في اسطنبول غدا");
  const md = p.locator(".mesaj-yaz-alani [data-yz-duzelt-dugme]").first();
  ok((await md.count()) === 1, "yazışmada \"Arapça düzelt\" düğmesi");
  await md.click(); await p.waitForTimeout(300);
  ok((await mesaj.inputValue()) === "نلتقي في إسطنبول غدا", "mesaj düzeltildi");

  // 3. Telefon genişliğinde, Arapça arayüzde taşma yok
  await p.setViewportSize({ width: 390, height: 844 });
  await p.evaluate(() => localStorage.setItem("trt-planlama-dil", "ar"));
  await gir("pl1", oneriYolu);
  const m2 = p.locator("[data-mesaj-yazi]").first();
  if (!(await m2.isVisible().catch(() => false))) {
    const bolum = p.locator('[data-oneri-bolum="yazisma"] summary').first();
    if (await bolum.count()) { await bolum.click(); await p.waitForTimeout(200); }
  }
  await m2.fill("الي الزملاء");
  const tasma = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok(tasma <= 0, "390 pikselde yatay taşma yok (" + tasma + ")");
  const boy = await p.locator(".mesaj-yaz-alani [data-yz-duzelt-dugme]").first().boundingBox();
  ok(!!boy && boy.height >= 44, "telefonda düğme 44 piksel (" + (boy && boy.height) + ")");

  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
