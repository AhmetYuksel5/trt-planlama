// Mesajlar kutusu (kullanıcı: sayfa iş akışı için önemli ama düz ve vurgusuz; beş tasarımcının ortak önerisi):
// sıra kimde üç bölüm (yanıt sende, karşı tarafta, kapalı), bekleme vurgusu, ekip düzeyinde sıra, "Yanıt
// gerekmez" ve yeni mesajla yeniden açılma, teşekkür kapalıya, konuşmada gün ayracı, "n yeni" çizgisi, iş
// olayları, işin çizgisi; Arapça içerik her dilde sağdan sola ve sağa yaslı.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const hatalar = [];
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  const git = async (yol) => { await p.goto("about:blank"); await p.goto(B + yol); await p.waitForTimeout(900); };
  const kim = (id) => p.evaluate((x) => localStorage.setItem("trt-planlama-oturum", x), id);
  const yaz = (f, a) => p.evaluate(([k, kod, arg]) => {
    const d = JSON.parse(localStorage.getItem(k));
    new Function("d", "arg", kod)(d, arg);
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  }, [K, f, a]);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/ana");

  // Üç muhabir önerisi, üç konuşma: A yanıt bekliyor (muhabir 3 saat önce), B karşı tarafta (Planlama yazdı),
  // C teşekkürle bitmiş; D 30 saattir yanıtsız.
  const k = await p.evaluate((kk) => {
    const d = JSON.parse(localStorage.getItem(kk));
    const ol = d.oneriler.filter((o) => o.muhabirId && d.kisiler.find((x) => x.id === o.muhabirId)?.birim === "muhabir").slice(0, 4);
    const pl2 = d.kisiler.find((x) => x.birim === "planlama" && x.id !== "pl1" && !x.pasif).id;
    return { ids: ol.map((o) => o.id), muh: ol.map((o) => o.muhabirId), pl2 };
  }, K);
  const [A, Bk, C, D] = k.ids;
  const once = (sa) => new Date(Date.now() - sa * 3600_000).toISOString();
  await yaz(`
    const [A, Bk, C, D] = arg.ids, m = arg.muh;
    d.mesajlar = d.mesajlar.filter((x) => ![A, Bk, C, D].includes(x.oneriId));
    const ek = (oneriId, kisiId, metin, zaman) => d.mesajlar.push({ id: "t-" + Math.random().toString(36).slice(2), oneriId, kisiId, metin, zaman });
    ek(A, "pl1", "هل يمكن إرسال المقدمة؟", arg.z[4]);
    ek(A, m[0], "نعم، سأرسلها بعد الظهر", arg.z[3]);
    ek(Bk, m[1], "وصلت إلى الموقع", arg.z[5]);
    ek(Bk, "pl1", "ممتاز، بانتظار الصور", arg.z[1]);
    ek(C, "pl1", "تم قبول التقرير", arg.z[2]);
    ek(C, m[2], "شكرا جزيلا", arg.z[1]);
    ek(D, m[3], "Merhaba, teslim saatini netleştirebilir miyiz?", arg.z[30]);
    d.mesajOkunan = { pl1: { taban: arg.z[48], k: {} } };
  `, { ...k, z: { 1: once(1), 2: once(2), 3: once(3), 4: once(4), 5: once(5), 30: once(30), 48: once(48) } });
  const ka = (id) => "o-" + id;

  await git("#/mesajlar");
  const bolumu = async (id) => p.locator(`[data-mesaj-konu="${ka(id)}"]`).getAttribute("data-mesaj-satir-bolum").catch(() => null);
  ok((await bolumu(A)) === "sende", "son mesaj muhabirden: yanıt sende");
  ok((await bolumu(Bk)) === "karsida", "son mesaj Planlama'dan: karşı tarafta");
  ok((await bolumu(C)) === "kapali", "teşekkürle biten: kapalı");
  ok((await bolumu(D)) === "sende", "30 saattir yanıtsız: yanıt sende");
  const sira = await p.locator('[data-mesaj-bolum="sende"] [data-mesaj-konu]').evaluateAll((l) => l.map((x) => x.getAttribute("data-mesaj-konu")));
  ok(sira.indexOf(ka(D)) < sira.indexOf(ka(A)), "en uzun bekleyen üstte");
  ok((await p.locator(`[data-mesaj-konu="${ka(D)}"] [data-mesaj-bekleme]`).getAttribute("data-mesaj-bekleme")) === "kotu", "bir günü aşan bekleme kırmızı");
  ok((await p.locator(`[data-mesaj-konu="${ka(A)}"] [data-mesaj-bekleme]`).getAttribute("data-mesaj-bekleme")) === "dikkat", "iki saati aşan bekleme amber");
  ok((await p.locator(`[data-mesaj-konu="${ka(Bk)}"] [data-mesaj-bekleme]`).getAttribute("data-mesaj-bekleme")) === "sakin", "karşı taraftaki bir saatlik bekleme sakin");
  ok((await p.locator(`[data-mesaj-konu="${ka(A)}"] [data-mesaj-is-cizgisi]`).count()) === 1, "satırda işin çizgisi");
  ok((await p.locator('details[data-mesaj-bolum="kapali"]').getAttribute("open")) === null, "kapalı bölüm katlı");

  // Arapça içerik: başlık ve son mesaj sağdan sola, sağa yaslı (arayüz Türkçe).
  const yon = await p.locator(`[data-mesaj-konu="${ka(A)}"]`).evaluate((a) => {
    const bas = a.querySelector(".mk-baslik"), met = a.querySelector(".mk-metin");
    const gs = (e) => getComputedStyle(e);
    const sag = (e) => { const r = document.createRange(); r.selectNodeContents(e); const t = r.getBoundingClientRect(), k = e.getBoundingClientRect(); return Math.abs(k.right - t.right) < 3; };
    return { bas: gs(bas).direction, met: gs(met).direction, basSag: sag(bas), metSag: sag(met) };
  });
  ok(yon.bas === "rtl" && yon.basSag, "satırın Arapça başlığı sağdan sola, sağa yaslı");
  ok(yon.met === "rtl" && yon.metSag, "satırın Arapça son mesajı sağdan sola, sağa yaslı");
  const ltr = await p.locator(`[data-mesaj-konu="${ka(D)}"] .mk-metin`).evaluate((e) => getComputedStyle(e).direction);
  ok(ltr === "ltr", "Türkçe mesaj soldan sağa");

  // Konuşma: başlık, karşı taraf, işin çizgisi, gün ayracı, "n yeni" çizgisi, baloncuk sağa yaslı.
  await p.locator(`[data-mesaj-konu="${ka(A)}"]`).click();
  await p.waitForTimeout(700);
  const ks = p.locator("[data-mesaj-konusma]");
  ok((await ks.locator("[data-mesaj-karsi]").count()) === 1 && (await ks.locator(".mesaj-konusma-bas [data-mesaj-is-cizgisi]").count()) === 1, "konuşmanın başında karşı taraf ve işin çizgisi");
  ok((await ks.locator("[data-mesaj-gun]").count()) >= 1, "gün ayracı");
  ok((await ks.locator('[data-mesaj-yeni="1"]').count()) === 1, "okunmamışın başında \"1 yeni\" çizgisi");
  const balon = await ks.locator("[data-mesaj] p").last().evaluate((e) => {
    const r = document.createRange(); r.selectNodeContents(e); const t = r.getBoundingClientRect(), k = e.getBoundingClientRect();
    return { yon: getComputedStyle(e).direction, sag: Math.abs(k.right - t.right) < 3 };
  });
  ok(balon.yon === "rtl" && balon.sag, "baloncukta Arapça sağdan sola, sağa yaslı");
  ok((await ks.locator("[data-mesaj-kime]").innerText()).includes("Bildirim"), "yazma kutusunun altında bildirimin kime gideceği");

  // "Yanıt gerekmez": kapalıya iner; muhabir yeniden yazınca kendiliğinden açılır.
  await ks.locator('[data-mesaj-kapat="kapat"]').click();
  await p.waitForTimeout(500);
  let d = await veri();
  ok(!!d.mesajOkunan.pl1.kapali?.[ka(A)], "işaret kişinin okuma kaydında");
  await git("#/mesajlar");
  ok((await bolumu(A)) === "kapali", "yanıt gerekmez: kapalı");
  await yaz(`d.mesajlar.push({ id: "t-yeni", oneriId: arg.A, kisiId: arg.m, metin: "سؤال آخر عن الموعد", zaman: new Date().toISOString() });`, { A, m: k.muh[0] });
  await git("#/mesajlar");
  ok((await bolumu(A)) === "sende", "yeni mesajla yeniden yanıt sende");

  // Ekip düzeyinde sıra: başka bir planlamacı yanıtlayınca pl1'de karşı tarafa geçer.
  await yaz(`d.mesajlar.push({ id: "t-pl2", oneriId: arg.A, kisiId: arg.pl2, metin: "سأتابع معك", zaman: new Date(Date.now() + 1000).toISOString() });`, { A, pl2: k.pl2 });
  await git("#/mesajlar");
  ok((await bolumu(A)) === "karsida", "ekipten biri yanıtlayınca karşı tarafta");

  // Muhabirin gözünden: Planlama'nın son mesajı ona "yanıt sende".
  await kim(k.muh[1]);
  await git("#/mesajlar");
  ok((await p.locator(`[data-mesaj-konu="${ka(Bk)}"]`).getAttribute("data-mesaj-satir-bolum")) === "sende", "muhabirde Planlama'nın son mesajı yanıt sende");

  // Arapça arayüz ve telefon: taşma yok.
  for (const dil of ["tr", "ar"]) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.evaluate((x) => localStorage.setItem("trt-planlama-dil", x), dil);
    for (const [kisi, yol] of [["pl1", "#/mesajlar"], ["pl1", "#/mesajlar/" + ka(A)], [k.muh[1], "#/mesajlar"]]) {
      await kim(kisi);
      await git(yol);
      const tasma = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      ok(tasma === 0, `390px taşma yok (${dil} ${kisi} ${yol}): ${tasma}`);
    }
  }
  ok(!hatalar.length, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
