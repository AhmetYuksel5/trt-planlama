// Dünya masasında haberin yeri (haritaYeri.ts, haritaYerVeri.ts): okunan yerin noktaya, geniş daireye ya da
// "Yeri belirsiz"e dönüşmesi, sonucun saklanıp yeniden sorulmaması, elle düzeltme ve adın öğrenilmesi. Yer okuma
// ve ad araması taklit; dışarı yalnız yer adı gider. Mesajlar kurgusal.
const { chromium } = require(process.env.PW || "playwright");
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const ADRES = "http://localhost:4173/";
const once = (dk) => new Date(Date.now() - dk * 60_000).toISOString();
const MESAJLAR = [
  ["قصف إسرائيلي يستهدف بلدة عيتا الشعب جنوب لبنان ويوقع إصابات بين المدنيين", { tur: "yerlesim", ar: "عيتا الشعب", en: "Ayta ash Shab", bolge: "Nabatieh Governorate", iso: "LB" }],
  ["تصعيد كبير في الساعات الأخيرة على الجبهة الشرقية منذ ساعات الفجر الأولى وحتى الآن. المدفعية طالت أطراف بلدة كفر حمام للاتصال +963 933 111 222", { tur: "yerlesim", ar: "كفر حمام", en: "Kfar Hamam", sehir: "Hasbaya", iso: "LB" }],
  ["زلزال بقوة خمس درجات يضرب ولاية ملاطية شرقي تركيا ولا أنباء عن خسائر حتى الآن", { tur: "yerlesim", ar: "ملاطية", en: "Malatya", iso: "TR" }],
  ["قوات الاحتلال تقتحم مدينة جنين وتعتقل خمسة شبان بعد مداهمة منازل عدة فيها", { tur: "yerlesim", ar: "جنين", en: "Jenin", iso: "PS" }],
  ["مؤتمر صحفي مرتقب للناطق الرسمي مساء اليوم حول آخر التطورات الميدانية والسياسية", { tur: "yok" }],
  ["حريق ضخم في مستودع وسط أثينا وفرق الإطفاء تعمل على احتوائه منذ ساعات الصباح", { tur: "yerlesim", ar: "أثينا", en: "Athens", iso: "GR" }],
].map(([metin, y], i) => ({ y, m: { id: `yer-${i}`, zaman: once(20 + i * 7), sohbet: "g@g.us", sohbetAdi: "kurgu", grup: true, numara: `96300000010${i}`, ad: "زائر", tur: "metin", metin } }));
const EK = { id: "yer-ek", zaman: once(5), sohbet: "g@g.us", sohbetAdi: "kurgu", grup: true, numara: "963000000777", ad: "زائر", tur: "metin", metin: "إصابة ثلاثة مدنيين بانفجار لغم قرب كفر حمام خلال جني الزيتون اليوم بحسب مصادر محلية" };

const aranan = [];
const yanit = (q) => {
  if (/عيتا الشعب/.test(q)) return [{ lat: "33.0967", lon: "35.3347", name: "عيتا الشعب", category: "place", namedetails: { "name:ar": "عيتا الشعب", "name:en": "Ayta ash Shab" } }];
  if (/Nabatieh/.test(q)) return [{ lat: "33.35", lon: "35.45", name: "Nabatieh", category: "boundary", boundingbox: ["33.05", "33.6", "35.2", "35.8"], namedetails: {} }];
  if (/Hasbaya/.test(q)) return [{ lat: "33.398", lon: "35.685", name: "Hasbaya", category: "place", namedetails: {} }];
  // Aynı adlı mahalle bambaşka yerde: bölgesine uymadığı için alınmaz.
  if (/كفر حمام|Kfar Hamam/.test(q)) return [{ lat: "34.55", lon: "36.05", name: "كفر حمام", category: "place", namedetails: { "name:ar": "كفر حمام" } }];
  if (/ملاطية/.test(q)) return [{ lat: "38.35", lon: "38.31", name: "ملاطية", category: "place", namedetails: { "name:ar": "ملاطية" } }];
  if (/أثينا/.test(q)) return [{ lat: "37.98", lon: "23.73", name: "أثينا", category: "place", namedetails: { "name:ar": "أثينا" } }];
  return [];
};
const olay = (p, soz) => p.locator("[data-hr-olay]", { hasText: soz });

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await c.route(/openfreemap/, (r) => r.abort());
  await c.route(/nominatim/, (r) => {
    const u = new URL(r.request().url());
    aranan.push(u.searchParams.get("q"));
    return r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(yanit(u.searchParams.get("q"))) });
  });
  await c.addInitScript(([l, ek]) => {
    if (!location.href.startsWith("http")) return;
    window.__waMesajlari = [...(sessionStorage.getItem("ek") ? [ek] : []), ...l.map((x) => x.m)];
    window.__sorulan = [];
    window.__haritaYerModeli = async (h) => {
      window.__sorulan.push(...h.map((x) => x.metin));
      return { tamam: true, veri: { yerler: h.map((x) => (/لغم/.test(x.metin) ? l[1].y : l.find((y) => y.m.metin.slice(0, 25) === x.metin.slice(0, 25))?.y ?? null)) } };
    };
  }, [MESAJLAR, EK]);
  const p = await c.newPage();
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(e.message));
  await p.goto(ADRES);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "pl1"); localStorage.setItem("trt-planlama-dil", "tr"); });
  await p.goto("about:blank");
  await p.goto(ADRES + "#/harita");
  await p.waitForSelector("[data-hr-olay]", { timeout: 15000 });
  await olay(p, "كفر حمام /").first().waitFor({ timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(6000);

  const sorulan = await p.evaluate(() => window.__sorulan);
  ok(sorulan.length === 6, `her haber bir kez soruldu (${sorulan.length})`);
  ok(sorulan.some((m) => /كفر حمام/.test(m)), "ikinci cümle de okunmaya gider");
  ok(!sorulan.some((m) => /933 ?111/.test(m)), "telefon numarası gitmez");
  ok(aranan.length > 0 && aranan.every((q) => q.length < 40 && !/قصف|زلزال|تصعيد/.test(q)), "dışarı yalnız yer adı gider");
  ok(!aranan.some((q) => /جنين|Jenin/.test(q)), "hazır listedeki yer aranmaz");

  ok((await olay(p, "عيتا الشعب / قصف").count()) === 1, "köy bulundu: عيتا الشعب");
  const nokta = (a) => p.evaluate((x) => [...document.querySelectorAll("[data-hr-dugum]")].some((e) => e.dataset.hrDugum.startsWith(x)) || [...document.querySelectorAll("[data-hr-kume]")].length > 0, a);
  ok(await nokta("h:35.335,33.097"), "noktası Lübnan'da");
  ok((await olay(p, "ملاطية / زلزال").count()) === 1, "listede olmayan il bulundu: Malatya");
  ok((await olay(p, "أثينا / حريق").count()) === 1, "kayıtta olmayan ülkedeki olay da haritada");
  const kh = olay(p, "كفر حمام / تصعيد");
  ok((await kh.count()) === 1 && /Yer yaklaşık/.test(await kh.innerText()), "bulunamayan köy ilçesinin çevresinde, 'yaklaşık'");
  await kh.click();
  await p.waitForTimeout(2200);
  ok(/yaklaşık · çevresi 12 km/.test(await p.locator("[data-hr-yer-satiri]").innerText()), "panelde çevresi yazar");
  ok((await p.locator("[data-hr-yaklasik]").count()) > 0, "işaretin çevresinde noktalı halka");
  if (process.env.GORSEL) await p.screenshot({ path: `${process.env.GORSEL}/yer-yaklasik.png` });

  // Elle düzeltme: haritaya dokunarak, adı öğreterek.
  await p.locator("[data-hr-yer-duzelt]").click();
  ok(await p.locator("[data-hr-yer-hep]").isChecked(), "yeri bulunamayan adda 'hep burada' önseçili");
  ok((await p.locator("[data-hr-yer-adi]").inputValue()) === "كفر حمام", "yerin adı dolu");
  ok((await p.locator("[data-hr-yer-kaydet]").getAttribute("aria-disabled")) === "true", "yer seçilmeden kaydedilmez");
  const kutu = await p.locator("[data-hr-gl]").boundingBox();
  await p.mouse.click(kutu.x + kutu.width * 0.6, kutu.y + kutu.height * 0.4);
  await p.waitForTimeout(400);
  ok((await p.locator("[data-hr-aranan]").count()) === 1 && (await p.locator("[data-hr-ulke-karti]").count()) === 0, "dokunulan yere iğne kondu, ülke kartı açılmadı");
  if (process.env.GORSEL) await p.screenshot({ path: `${process.env.GORSEL}/yer-duzelt.png` });
  await p.locator("[data-hr-yer-kaydet]").click();
  await p.waitForTimeout(600);
  ok(/elle konuldu/.test(await p.locator("[data-hr-yer-satiri]").innerText()), "yer düzeltildi");
  await p.locator("[data-hr-geri]").click();

  const m = olay(p, "مؤتمر صحفي");
  ok((await m.count()) === 1 && /ülke düzeyi|Yeri belirsiz/.test(await m.innerText()), "yer adı olmayan haber kaybolmadı");
  ok((await p.locator("[data-hr-suz=belirsiz]").count()) === 1, "'Yeri belirsiz' süzgeci var");
  await p.locator("[data-hr-suz=belirsiz]").click();
  ok((await olay(p, "مؤتمر صحفي").count()) === 1 && (await olay(p, "زلزال").count()) === 0, "süzgeç yalnız yersizleri gösterir");
  await olay(p, "مؤتمر صحفي").click();
  ok(/Haritaya koy/.test(await p.locator("[data-hr-yer-duzelt]").innerText()), "yersiz olayda 'Haritaya koy'");
  await p.locator("[data-hr-yer-duzelt]").click();
  ok((await p.locator("[data-hr-yer-hep]").count()) === 0, "adı okunmamış haberde ad öğretilmez");
  await p.locator("[data-hr-yer-formu] [data-hr-yer-ara] input").fill("Halep");
  await p.locator("[data-hr-yer-formu] [data-hr-yer-sonuc]").first().click();
  await p.locator("[data-hr-yer-kaydet]").click();
  await p.waitForTimeout(500);
  await p.locator("[data-hr-geri]").click();
  await p.locator(".hr-suzgec button").first().click();
  ok((await olay(p, "حلب / مؤتمر").count()) === 1, "arayarak konan yer listede");

  // Yeniden açılış: hiçbir şey yeniden sorulmaz; öğrenilen ad yeni habere de geçer.
  await p.evaluate(() => sessionStorage.setItem("ek", "1"));
  const oncekiArama = aranan.length;
  await p.reload();
  await p.waitForSelector("[data-hr-olay]", { timeout: 15000 });
  await p.waitForTimeout(3000);
  ok((await p.evaluate(() => window.__sorulan.length)) === 1, "yeniden açılışta yalnız yeni haber sorulur");
  ok(aranan.length === oncekiArama, "yer adları yeniden aranmaz");
  const yeni = olay(p, "لغم");
  await yeni.first().click();
  await p.waitForTimeout(500);
  ok(/elle konuldu/.test(await p.locator("[data-hr-yer-satiri]").innerText()), "aynı adlı yeni haber düzeltilen yerde");
  await p.locator("[data-hr-yer-geri]").click();
  await p.waitForTimeout(500);
  ok(!/elle konuldu/.test(await p.locator("[data-hr-yer-satiri]").innerText()), "düzeltme geri alındı");

  // Telefon ve Arapça
  const t = await c.newPage();
  await t.setViewportSize({ width: 390, height: 844 });
  await t.goto(ADRES);
  await t.evaluate(() => localStorage.setItem("trt-planlama-dil", "ar"));
  await t.goto("about:blank");
  await t.goto(ADRES + "#/harita");
  await t.waitForSelector("[data-hr-olay]", { timeout: 15000 });
  await t.waitForTimeout(1500);
  await olay(t, "زلزال").first().click();
  await t.locator("[data-hr-yer-duzelt]").click();
  await t.waitForTimeout(400);
  ok((await t.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "390 pikselde Arapça form taşmıyor");
  const boy = await t.locator("[data-hr-yer-kaydet]").boundingBox();
  ok(boy.height >= 44, `kaydet 44 piksel (${boy.height})`);
  if (process.env.GORSEL) await t.locator("[data-hr-yer-formu]").scrollIntoViewIfNeeded().then(() => t.screenshot({ path: `${process.env.GORSEL}/yer-telefon.png` }));
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
