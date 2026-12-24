// WhatsApp sayfası ve ayarı (whatsapp.ts, waVeri.ts; kullanıcı: muhabirlerin gruplara attığı gelişmeler,
// gruplarda kimin ne gönderdiği önemli). Demo verisi kurgusal: gönderen numarasıyla kayıtlı kişiye eşlenir,
// kayıtsızda numaranın son dört hanesi; "işe yarar" varsayılan açık (selam, "tamam", sesli mesaj gizli);
// grup, kişi ve kayıtsız süzgeci; kişiye göre görünüm; bağlantıda aktarım kartı. Menüde yok; Planlama'da Muhabir takipleri › Muhabir hatları sekmesi,
// muhabirde ve masada yok. Ayar yalnız tam yöneticide: botun gördüğü gruplar, izle ve kapsam, saklama,
// numara özetleri. 390 pikselde taşma yok (tr, ar).
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const gir = async (kim, yol) => {
    await p.evaluate((k) => localStorage.setItem("trt-planlama-oturum", k), kim);
    await p.goto("about:blank");
    await p.goto(B + yol);
    await p.waitForTimeout(1000);
  };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); });
  await gir("pl1", "#/");
  await p.waitForFunction(() => !!localStorage.getItem("trt-planlama-v25"), null, { timeout: 10000 });
  await gir("pl1", "#/whatsapp");
  await p.click('[data-wa-gorunum="akis"]');
  await p.waitForTimeout(200);
  const mesajlar = () => p.locator("[data-wa-mesaj]").evaluateAll((l) => l.map((x) => x.getAttribute("data-wa-mesaj").replace("wa-demo-", "")));
  let l = await mesajlar();
  ok(l.length > 0, "mesajlar görünüyor");
  ok(!l.includes("1") && !l.includes("8") && !l.includes("6") && !l.includes("12"), "işe yarar: selam, tamam, sesli mesaj ve kısa giden gizli: " + l.join());
  ok(l.includes("2") && l.includes("5") && l.includes("3"), "gelişme, bağlantı ve fotoğraf görünüyor");
  const kayitli = await p.locator('[data-wa-mesaj="wa-demo-2"] [data-wa-gonderen]').getAttribute("data-wa-gonderen");
  ok(kayitli && kayitli !== "kayitsiz", "numara kayıtlı kişiye eşlendi: " + kayitli);
  ok((await p.locator('[data-wa-mesaj="wa-demo-7"] [data-wa-gonderen="kayitsiz"]').innerText()).includes("••0999"), "kayıtsızda son dört hane");
  ok((await p.locator('[data-wa-mesaj="wa-demo-5"] [data-transfer="wetransfer"]').count()) === 1, "WeTransfer bağlantısı kartla");
  ok((await p.locator('[data-wa-mesaj="wa-demo-3"] [data-wa-tur="foto"]').count()) === 1, "fotoğraf türü yazılı");

  await p.click("[data-wa-yarar]");
  await p.waitForTimeout(200);
  ok((await mesajlar()).length === 24, "işe yarar kapalıyken hepsi: " + (await mesajlar()).length);
  await p.selectOption("[data-wa-grup-sec]", "g-avrupa@g.us");
  await p.waitForTimeout(200);
  l = await mesajlar();
  ok(l.length && l.every((x) => ["4", "5", "10", "17", "18", "19"].includes(x)), "grup süzgeci: " + l.join());
  await p.selectOption("[data-wa-grup-sec]", "");
  await p.selectOption("[data-wa-kisi-sec]", "kayitsiz");
  await p.waitForTimeout(200);
  ok((await mesajlar()).join() === "7", "kayıtsızlar süzgeci (giden hariç): " + (await mesajlar()).join());
  await p.selectOption("[data-wa-kisi-sec]", kayitli);
  await p.waitForTimeout(200);
  l = await mesajlar();
  ok(l.includes("2") && !l.includes("7"), "kişi süzgeci: " + l.join());
  await p.selectOption("[data-wa-kisi-sec]", "");
  await p.click('[data-wa-gorunum="kisi"]');
  await p.waitForTimeout(200);
  ok((await p.locator(`[data-wa-kisi="${kayitli}"]`).count()) === 1 && (await p.locator('[data-wa-kisi="kayitsiz"]').count()) >= 1, "kişiye göre görünüm");
  await p.click(`[data-wa-kisi="${kayitli}"] .wa-kisi-basi`);
  ok((await p.locator(`[data-wa-kisi="${kayitli}"] [data-wa-mesaj]`).count()) >= 2, "kişinin mesajları açılır");
  ok((await p.locator("[data-wa-daha]").count()) === 1, "daha eski günler düğmesi");

  // Menü ve izin (kullanıcı: WhatsApp bölümü kalksın, Muhabir takipleri'nde "Muhabir hatları" olsun).
  await gir("pl1", "#/");
  ok((await p.locator('a[href="#/whatsapp"]').count()) === 0, "menüde WhatsApp yok");
  await gir("pl1", "#/takipler");
  ok((await p.locator('[data-takip-sekme="hatlar"]').count()) === 1, "Muhabir takipleri'nde Muhabir hatları sekmesi");
  await p.click('[data-takip-sekme="hatlar"]');
  await p.waitForTimeout(600);
  ok(p.url().endsWith("#/takipler/hatlar") && (await p.locator("[data-wa-mesaj], [data-wh-haber]").count()) > 0, "sekmede hatların içeriği");
  await gir("mu1", "#/takipler");
  ok((await p.locator('[data-takip-sekme="hatlar"]').count()) === 0, "muhabirde sekme yok");
  await gir("mu1", "#/whatsapp");
  ok((await p.locator("[data-wa-mesaj], [data-wh]").count()) === 0, "muhabir açamaz");
  await gir("ek1", "#/whatsapp");
  ok((await p.locator("[data-wa-mesaj], [data-wh]").count()) === 0, "masa açamaz");

  // Ayar: yalnız tam yönetici.
  await gir("pl1", "#/ayarlar");
  ok((await p.locator("[data-wa-ayar]").count()) === 0, "planlamacıda WhatsApp ayarı yok");
  await gir("yo3", "#/ayarlar");
  const kart = p.locator("details.kart").filter({ has: p.locator("[data-wa-ayar]") });
  if (!(await kart.getAttribute("open"))) await kart.locator("summary").click();
  await p.waitForTimeout(300);
  ok((await p.locator("[data-wa-grup]").count()) === 4, "botun gördüğü gruplar");
  ok(!(await p.locator('[data-wa-izle="g-aile@g.us"]').isChecked()) && (await p.locator('[data-wa-izle="g-suriye@g.us"]').isChecked()), "kişisel grup izlenmiyor, iş grubu izleniyor");
  await p.check('[data-wa-izle="g-aile@g.us"]');
  await p.waitForTimeout(300);
  await p.selectOption('[data-wa-kapsam="g-aile@g.us"]', "kayitli");
  await p.waitForTimeout(300);
  const kayit = await p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-wa-demo-ayar")));
  ok(kayit.gruplar["g-aile@g.us"].izle === true && kayit.gruplar["g-aile@g.us"].kapsam === "kayitli", "izle ve kapsam kaydedildi");
  ok(Number(await p.getAttribute("[data-wa-numara-sayisi]", "data-wa-numara-sayisi")) > 5 && kayit.numaralar.every((x) => /^[0-9a-f]{16}$/.test(x)), "numaralar özet olarak");
  await p.selectOption("[data-wa-saklama]", "60");
  await p.waitForTimeout(300);
  ok((await p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-wa-demo-ayar")).saklamaGun)) === 60, "saklama süresi kaydedildi");

  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    for (const [kim, yol] of [["pl1", "#/whatsapp"], ["yo3", "#/ayarlar"]]) {
      await gir(kim, yol);
      const tasma = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      ok(tasma <= 0, `390px taşma yok (${dil} ${yol}): ${tasma}`);
    }
  }
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
