// Kişi adı eşleştirme (kisiEslestir.ts; kullanıcı: asistana "Neciye" dedi, "Veciye" demek istiyordu; hem
// yazarak hem sesle): asistanın kişi aracı tek harf hatalı adı "tahmini" adayla ve "sor" notuyla döndürür,
// birebir ad "tam"; unvan ve ek atılır; genel arama (Ctrl+K) kesin sonuç yoksa "Benzer ad" diye önerir.
// Sahte model asistan-guclu.cjs'teki gibi ("arac {...}" aracı çağırır, sonucu yazar).
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
const SAHTE = () => {
  window.__asistanModeli = async (mesajlar) => {
    const son = mesajlar[mesajlar.length - 1];
    const ilk = mesajlar.filter((m) => m.role === "user" && typeof m.content === "string").pop()?.content ?? "";
    const sonuclar = Array.isArray(son.content) ? son.content.filter((b) => b.type === "tool_result") : [];
    if (ilk.startsWith("arac ")) {
      const { ad, girdi } = JSON.parse(ilk.slice(5));
      if (!sonuclar.length) return { icerik: [{ type: "tool_use", id: "t" + Math.random().toString(36).slice(2), name: ad, input: girdi }] };
      return { icerik: [{ type: "text", text: "SONUC " + sonuclar[0].content }] };
    }
    return { icerik: [{ type: "text", text: "SORU " + ilk }] };
  };
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await p.addInitScript(SAHTE);
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1000); };
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/");
  await p.waitForFunction(() => !!localStorage.getItem("trt-planlama-v25"), null, { timeout: 10000 });
  const d = await p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  // Örnek veriden bir muhabir; adın ilk harfi bozulur (sesle "Veciye" → "Neciye" gibi).
  const m = d.kisiler.find((k) => k.birim === "muhabir" && !k.pasif && typeof k.ad === "object" && /^[A-ZÇĞİÖŞÜ][a-zçğıöşü]{4,}$/.test(k.ad.tr.split(" ")[0]));
  const ad = m.ad.tr.split(" ")[0];
  const bozuk = (ad[0] === "N" ? "M" : "N") + ad.slice(1);
  const sor = async (girdi) => {
    await p.fill("[data-asistan-yazi]", "arac " + JSON.stringify({ ad: "kisileriListele", girdi }));
    await p.press("[data-asistan-yazi]", "Enter");
    await p.waitForTimeout(700);
    const t = (await p.locator('[data-asistan-ileti="asistan"]').last().innerText()).replace(/^SONUC /, "");
    try { return JSON.parse(t); } catch { return { ham: t }; }
  };
  await p.keyboard.press("Control+KeyJ");
  await p.waitForTimeout(300);

  let r = await sor({ tur: "hepsi", sorgu: bozuk });
  ok(r.eslesme === "tahmini" && r.kisiler?.[0]?.kisiId === m.id && !!r.not, `bozuk ad (${bozuk}) tahmini aday: ` + JSON.stringify(r).slice(0, 160));
  ok(r.kisiler?.[0]?.benzerlik > 0.8 && r.kisiler[0].benzerlik < 0.97, "benzerlik puanı");
  r = await sor({ tur: "hepsi", sorgu: ad });
  ok(r.eslesme === "tam" && r.kisiler.some((k) => k.kisiId === m.id) && !r.not, "birebir ad tam: " + JSON.stringify(r).slice(0, 120));
  r = await sor({ tur: "hepsi", sorgu: `${ad} Hanım'ın` });
  ok(r.eslesme === "tam" && r.kisiler.some((k) => k.kisiId === m.id), "unvan ve ek atılır");
  r = await sor({ tur: "hepsi", sorgu: "Zzqxwv" });
  ok(r.eslesme === "yok" && r.sayi === 0, "uydurma ad yok");
  r = await sor({ tur: "muhabir" });
  ok(r.sayi > 0 && !r.eslesme, "sorgusuz liste eskisi gibi");

  // Genel arama: kesin sonuç yoksa benzer ad.
  await git("#/");
  await p.keyboard.press("Control+KeyK");
  await p.waitForTimeout(300);
  await p.keyboard.type(bozuk);
  await p.waitForTimeout(400);
  const palet = await p.locator('[role="dialog"], dialog[open]').last().innerText();
  ok(palet.includes("Benzer ad"), "Ctrl+K'da benzer ad önerisi");
  ok(hatalar.length === 0, "sayfa hatası yok: " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
