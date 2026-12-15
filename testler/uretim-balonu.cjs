// Üretim balonu (uretim.ts, bilesenler/UretimBalonu.tsx): onaylı pakette yol tiklerle seçilir, istisna işaretlenir,
// şablon kaydedilir; iş o yolla yürür: Newsdesk görev verir, muhabir parçaları (gfx'li) gönderir, editoryal kontrol ve dil
// denetimi parça parça, metin hazır olunca gfx Grafik'te açılır, yükleme gfx'i bekler, yayın kararı paketi kapatır.
// Organizasyon'da İş akışları yerine Üretim şablonları; Newsdesk anahtarı kalktı (Devral hiç yok).
const { chromium } = require(process.env.PW);
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1366, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  p.on("dialog", (x) => x.accept());
  const veri = () => p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  const yaz = (d) => p.evaluate((x) => { localStorage.setItem("trt-planlama-v25", JSON.stringify(x)); localStorage.setItem("trt-planlama-v25-iz", String(Date.now())); }, d);
  const kim = async (id, h) => { await p.evaluate((k) => localStorage.setItem("trt-planlama-oturum", k), id); await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(600); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", "yo3"); localStorage.setItem("trt-planlama-dil", "tr"); });
  await kim("yo3", "#/");

  // Organizasyon: eski adres şablonları açıyor; Grafik birimi yapıda.
  await kim("yo3", "#/organizasyon/akislar");
  ok((await p.locator('[data-org-sekme="uretim"][aria-selected="true"]').count()) === 1, "eski İş akışları adresi Üretim şablonları sekmesini açıyor");
  ok((await p.locator("[data-uretim-sablon-satiri]").count()) === 7, "yedi yerleşik şablon (özel yayın dahil)");
  ok((await p.locator('[data-org-sekme="akislar"]').count()) === 0, "İş akışları sekmesi yok");

  // Onaylı Next Day paketi hazırlanıyor; Newsdesk anahtarı açık bile olsa Devral yok.
  let d = await veri();
  d.newsdeskDevrede = true;
  const plan = d.planlar.filter((x) => x.durum !== "devralindi").sort((a, c) => c.tarih.localeCompare(a.tarih))[0];
  plan.durum = "onayli";
  const pk = d.paketler.find((x) => x.planId === plan.id && x.tur === "haber" && !x.ozelId) || d.paketler.find((x) => x.tur === "haber" && !x.ozelId);
  Object.assign(pk, { durum: "onaylandi", muhabirId: "mu1", planId: plan.id, adim: undefined, isaret: undefined, uretim: undefined, parcalar: undefined, masaTakibi: undefined, gorev: undefined, stok: undefined });
  await yaz(d);
  await kim("nd1", "#/nextday/" + plan.id);
  ok((await p.locator("button", { hasText: "Planı Newsdesk olarak devral" }).count()) === 0, "Newsdesk anahtarı kayıtta açık olsa da Devral yok");

  // Balon: şablon kolundan seçili gelir; tikler istisna olur; şablon kaydedilir; üretim başlar.
  await kim("yo3", "#/paketler/" + pk.id + "/yapim");
  await p.click(`[data-uretim-ac="${pk.id}"]`);
  await p.waitForTimeout(300);
  ok((await p.locator('[data-uretim-sablon="u-gunluk-pl"][aria-pressed="true"]').count()) === 1, "haber paketi Planlama'nın günlük şablonuyla açılıyor");
  ok((await p.locator('[data-uretim-asama="grafik"].kapali').count()) === 1, "gfx seçilmeden Grafik satırı kapalı");
  await p.check('[data-uretim-parca="gfx"]');
  // Yükleme ve yayın kararı balonda yok (kullanıcı: üretim teslimle biter).
  ok((await p.locator('[data-uretim-asama="yukleme"], [data-uretim-asama="yayin"]').count()) === 0, "balonda yükleme ve yayın kararı satırı yok");
  for (const a of ["gorev", "editoryal", "video"]) await p.click(`[data-uretim-tik="${a}:newsdesk"]`);
  ok((await p.locator('[data-uretim-asama="grafik"]:not(.kapali)').count()) === 1, "gfx seçilince Grafik satırı açık");
  ok((await p.locator("tr.istisna").count()) >= 3, "şablondan farklı satırlar istisna");
  await p.click("[data-uretim-sablon-ac]");
  await p.fill("[data-uretim-sablon-adi]", "Günlük haber · gfx'li Newsdesk");
  await p.click('[data-uretim-sablon-formu] button[type="submit"]');
  await p.waitForTimeout(300);
  ok((await p.locator("[data-uretim-sablon]").count()) === 8, "yeni şablon listede");
  ok((await p.locator("tr.istisna").count()) === 0, "kaydedilen şablon seçili, istisna kalmadı");
  await p.click("[data-uretim-gonder]");
  await p.waitForTimeout(400);
  d = await veri();
  let x = d.paketler.find((y) => y.id === pk.id);
  ok(x.durum === "uretimde" && x.adim === "metin" && !!x.gorevZamani && x.uretim?.yol.editoryal === "newsdesk" && x.uretim?.parca.gfx, `üretim başladı, görev kabulde verildiği için metin durağında (${x.durum}, ${x.adim})`);
  ok((d.uretimSablonlari || []).length === 8, "şablonlar kayıtta");
  // Üretim yolu ayrı kartta değil: şablon ve istisnalar Planlama kutusunda, aşamalar kutu listesinde.
  await p.locator('[data-asama-kutu="planlama"] button').click(); await p.waitForTimeout(200);
  ok((await p.locator("[data-asama-icerik] [data-uretim-ozet]").count()) === 1 && (await p.locator("[data-asama-kutu]").count()) >= 6, "Planlama kutusunda şablon, aşamalar kutularda");
  await p.locator(`[data-asama-kutu="${x.adim}"] button`).click(); await p.waitForTimeout(200);
  {
    const asamalar = await p.locator("[data-asama-listesi]").innerText();
    ok(/Görevlendirme/.test(asamalar) && !/News Gathering|Teknik/.test(asamalar), "aşamalar balondaki yol, eski beş aşama yok");
    const rozet = await p.locator(".sayfa-basi").innerText();
    ok(!/devraldı/.test(rozet), "durum rozetinde eski 'Newsdesk devraldı' adı yok");
  }

  // Görevlendirme kutusu geçmiş, görevlendiren künyede (kabulde yazıldı).
  ok((await p.locator('[data-asama-kutu="newsdesk"][data-asama-durum="gecti"]').count()) === 1, "görevlendirme kutusu geçti");

  // Muhabir parçaları gönderir: Metin ve Gfx önerileri.
  await kim("mu1", "#/paketler/" + pk.id + "/yapim");
  for (const ad of ["Metin", "Gfx"]) {
    await p.click("[data-parca-ekle]");
    ok((await p.locator("[data-parca-onerileri] button").count()) === 5, "parça türleri (intro, metin, röportaj, stand, gfx)");
    await p.locator(`[data-parca-tur="${ad === "Metin" ? "metin" : "gfx"}"]`).click();
    await p.fill("[data-parca-metni]", "نص تجريبي " + ad);
    await p.click("[data-parca-gonder]");
    await p.waitForTimeout(300);
  }
  ok((await veri()).paketler.find((y) => y.id === pk.id).parcalar.every((y) => y.asama === "newsdesk"), "parçalar editoryal kontrolde (Newsdesk)");
  ok((await p.locator('[data-parca-asama="newsdesk"]').first().innerText()).includes("Editoryal kontrol"), "rozet aşamayı ve masayı söylüyor");

  // Editoryal kontrol Newsdesk'te, dil Script Editor'de.
  await kim("nd1", "#/paketler/" + pk.id + "/yapim");
  while (await p.locator("[data-parca-ilerlet]").count()) { await p.locator("[data-parca-ilerlet]").first().click(); await p.waitForTimeout(250); }
  await kim("ou2", "#/paketler/" + pk.id + "/yapim");
  while (await p.locator("[data-parca-ilerlet]").count()) { await p.locator("[data-parca-ilerlet]").first().click(); await p.waitForTimeout(250); }
  d = await veri();
  ok(d.paketler.find((y) => y.id === pk.id).parcalar.every((y) => y.asama === "tamam"), "parçalar hazır");
  ok(d.hareketler.some((h) => h.tip === "gfxSirada" && h.paketId === pk.id && h.veri?.sahip === "grafik"), "Grafik'e gfx sırası haberi");

  // Muhabir videoyu gönderir: video kontrolü Newsdesk'te; gfx yan iş, teslimi beklemiyor.
  await kim("mu1", "#/paketler/" + pk.id + "/yapim");
  await p.fill("[data-parca-video]", "https://ornek.local/v1");
  await p.click("[data-parca-video-gonder]");
  await p.waitForTimeout(300);
  ok((await veri()).paketler.find((y) => y.id === pk.id).adim === "videoKontrol", "video kontrolünde");
  // Muhabir yalnız kendi yolunu görür: Planlama kutusu ve grafik yan işi yok.
  ok((await p.locator('[data-asama-kutu="planlama"], [data-asama-kutu="gfx"]').count()) === 0, "muhabirin aşamalarında Planlama ve gfx yok");

  // Grafik gfx'i bitirir (Sıradaki işlerim'de de görünür).
  await kim("gr1", "#/");
  ok((await p.getByText(pk.baslik).count()) > 0, "gfx işi grafikerin sıradaki işlerinde");
  await kim("gr1", "#/paketler/" + pk.id + "/yapim");
  await p.click("[data-gfx-hazir]");
  await p.waitForTimeout(300);

  // Video kontrolü geçince teslim alındı: paket tamamlandı, yayına hazırlanıyor.
  await kim("nd1", "#/paketler/" + pk.id + "/yapim");
  await p.click("[data-video-onayla]");
  await p.waitForTimeout(300);
  x = (await veri()).paketler.find((y) => y.id === pk.id);
  ok(x.durum === "tamamlandi" && x.hazirlaniyor === true, "video kontrolüyle teslim alındı, yayına hazırlanıyor");
  ok((await p.locator("[data-yayin-hazirligi]").count()) === 1, "Newsdesk paket sayfasında yayına hazırlık");

  // Teknik iade (Media Manager sorun buldu): muhabirin metin durağına döner, düzeltme sayısı artmaz.
  const duzeltme = x.duzeltmeSayisi ?? 0;
  await p.click("[data-teknik-iade-ac]");
  await p.fill("[data-teknik-iade-neden]", "Media Manager: 01:20'de ses kayması");
  await p.click("[data-teknik-iade-gonder]");
  await p.waitForTimeout(300);
  x = (await veri()).paketler.find((y) => y.id === pk.id);
  ok(x.durum === "uretimde" && x.adim === "metin" && !x.hazirlaniyor && x.videoIade?.includes("ses kayması") && (x.duzeltmeSayisi ?? 0) === duzeltme, "teknik iade: muhabire döndü, performansa girmedi");
  ok((await veri()).hareketler.some((h) => h.tip === "teknikIade" && h.paketId === pk.id), "iade hareket kaydında");

  // Muhabir yeniden gönderir, video kontrolünden yeniden geçer.
  await kim("mu1", "#/paketler/" + pk.id + "/yapim");
  ok((await p.locator("[data-yayin-hazirligi]").count()) === 0, "muhabir yayına hazırlık bölümünü görmüyor");
  await p.fill("[data-parca-video]", "https://ornek.local/v2");
  await p.click("[data-parca-video-gonder]");
  await p.waitForTimeout(300);
  await kim("nd1", "#/paketler/" + pk.id + "/yapim");
  await p.click("[data-video-onayla]");
  await p.waitForTimeout(300);
  await p.click("[data-yayina-hazir]");
  await p.waitForTimeout(300);
  x = (await veri()).paketler.find((y) => y.id === pk.id);
  ok(x.durum === "tamamlandi" && !x.hazirlaniyor && !!x.yayinaHazir, "yeniden teslim alındı, yayına hazır");

  // Telefonda Arapça: balon taşırmıyor (tablo kendi içinde kayar).
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const t = await c.newPage();
  await t.goto(B);
  await t.evaluate(() => { localStorage.setItem("trt-planlama-oturum", "yo3"); localStorage.setItem("trt-planlama-dil", "ar"); });
  d = await veri();
  const ikinci = d.paketler.find((y) => y.durum === "onaylandi" && !y.ozelId && !y.masaTakibi && !y.isaret);
  await t.evaluate((x) => { localStorage.setItem("trt-planlama-v25", JSON.stringify(x)); }, d);
  if (ikinci) {
    await t.goto("about:blank"); await t.goto(B + "#/paketler/" + ikinci.id + "/yapim"); await t.waitForTimeout(700);
    await t.click(`[data-uretim-ac="${ikinci.id}"]`); await t.waitForTimeout(300);
    ok((await t.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "ar telefon: balon taşmıyor");
  }
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
