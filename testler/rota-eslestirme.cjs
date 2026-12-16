// Rotada elle eşleştirme (kullanıcı: farklı adlara farklı kişiler çıktı, eşleştirdim ama bir yerden sonra eşleştirmemeye
// başladı). İki sebep sınanır: (1) Arapça yazılan rota adı hiç okunmuyordu, ne kendiliğinden eşleşiyor ne de elle
// eşleştirmesi hatırlanıyordu; (2) göreve uymayan birim/ünvanla kayıtlı kişi seçim listesinde hiç çıkmıyordu, şimdi
// "Diğer personel…" ile. Demoda kapı yok: sahte rota (`window.__rotaGetir`) ; rota yalnız "Rotadan çek"le okunur.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const SAHTE = () => {
  window.__rotaGetir = async (tarih, tur) =>
    tur === "sunucu"
      ? null
      : {
          sekme: "2026: TEST",
          satirlar: [
            ["EP TEAM", "", ""],
            ["EP", "0700-1600", "كرغوسال الأول"],
            ["Interpreter", "", ""],
            ["Interpreter", "0900-1800", "Kurgu Tercuman"],
            ...(localStorage.getItem("test-ep-adi") ? [["EP", "1200-2100", localStorage.getItem("test-ep-adi")]] : []),
          ],
        };
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  await p.addInitScript(SAHTE);
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1600); };
  const durum = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B + "surum.json");
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/");
  // Kurgu kişiler: yalnız Arapça adlı bir yapımcı şef (rotada Arapça yazılı) ve göreve uymayan birimde bir tercüman.
  await p.goto(B + "surum.json");
  const epId = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const ep = d.kisiler.find((x) => !x.pasif && x.birim !== "muhabir" && /yapimci|ep|newsdesk/i.test(x.gorev + " " + x.birim));
    d.kisiler.push({ ...ep, id: "kurgu-ar", ad: "كرغوسال الأول", eposta: undefined, kurumEposta: undefined });
    d.kisiler.push({ ...ep, id: "kurgu-diger", ad: { tr: "Başka Birimli", en: "Baska Birimli", ar: "باسكا" }, eposta: undefined, kurumEposta: undefined });
    localStorage.setItem(k, JSON.stringify(d));
    return ep.id;
  }, K);
  await git("#/nextday/nd-yarin");
  await p.locator("[data-rota-cek]").click();
  await p.waitForTimeout(400);
  const satirlar = p.locator("[data-staffing-satir]");
  const arSatir = satirlar.filter({ has: p.locator(".staffing-posta bdi", { hasText: "كرغوسال" }) });
  ok((await arSatir.getAttribute("data-eslesti")) === "1" && (await arSatir.locator("select").inputValue()) === "kurgu-ar", "Arapça yazılan rota adı kayıttaki Arapça adla eşleşti");

  // Göreve uymayan kişi önce listede yok; "Diğer personel…" ile çıkar.
  const trSatir = satirlar.filter({ has: p.locator(".staffing-posta bdi", { hasText: "Kurgu Tercuman" }) });
  const sec = trSatir.locator("select");
  ok((await sec.locator('option[value="kurgu-diger"]').count()) === 0, "göreve uymayan kişi önce listede yok");
  ok((await sec.locator('option[value="__tumu"]').count()) === 1, "listenin sonunda Diğer personel…");
  await sec.selectOption("__tumu");
  await p.waitForTimeout(200);
  ok((await sec.locator('option[value="kurgu-diger"]').count()) === 1 && (await sec.inputValue()) === "", "Diğer personel açıldı, seçim değişmedi");
  await sec.selectOption("kurgu-diger");
  // Arapça satırda başka kişi seçilir: bu eşleştirme de öğrenilmeli (eskiden Arapça adın anahtarı boştu, öğrenilmiyordu).
  await arSatir.locator("select").selectOption(epId);
  await p.click("[data-staffing-yaz]");
  await p.waitForTimeout(600);
  let d = await durum();
  const pl = d.planlar.find((x) => x.id === "nd-yarin");
  ok(pl.ekip.some((e) => e.kisiId === "kurgu-diger" && e.gorev === "tercuman") && pl.ekip.some((e) => e.kisiId === epId), "elle seçilenler ekibe yazıldı");
  ok(d.staffingEslesmeleri?.["s2:kurgu tercuman"] === "kurgu-diger", "Latin adın seçimi kaydedildi");
  ok(d.staffingEslesmeleri?.["s2:كرغوسال الاول"] === epId, "Arapça adın seçimi kaydedildi: " + JSON.stringify(Object.keys(d.staffingEslesmeleri ?? {})));

  // Bir sonraki açılışta öğrenilen kişi kendiliğinden gelir.
  await p.goto(B + "surum.json");
  await p.evaluate((k) => { const d = JSON.parse(localStorage.getItem(k)); d.planlar.find((x) => x.id === "nd-yarin").staffingPosta = undefined; localStorage.setItem(k, JSON.stringify(d)); }, K);
  await git("#/nextday/nd-yarin");
  await p.locator("[data-rota-cek]").click();
  await p.waitForTimeout(400);
  const s2 = p.locator("[data-staffing-satir]").filter({ has: p.locator(".staffing-posta bdi", { hasText: "كرغوسال" }) });
  // Kayıtlı seçim her şeyden önce (kullanıcı: yaptığım seçenekleri kaydet, bir dahakine kayıtlı çıkart): ad başka bir
  // kişinin tam adıyla tutsa da.
  ok((await s2.getAttribute("data-ogrenildi")) === "1" && (await s2.locator("select").inputValue()) === epId, "Arapça ad yeniden geldiğinde kayıtlı seçim geldi");

  // Öneksiz eski kayıt (bir kısmı pencerede kayan seçimle yanlış yazılmıştı) okunmaz: tam adı tutan kişi gelir.
  await p.goto(B + "surum.json");
  const epAdi = await p.evaluate(([k, epId]) => {
    const d = JSON.parse(localStorage.getItem(k));
    const ep = d.kisiler.find((x) => x.id === epId);
    const ad = typeof ep.ad === "string" ? ep.ad : ep.ad.tr;
    const anahtar = ad.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").toLowerCase().split(/[^a-z]+/).filter((x) => x.length >= 2).join(" ");
    d.staffingEslesmeleri = { ...d.staffingEslesmeleri, [anahtar]: "kurgu-diger" };
    d.planlar.find((x) => x.id === "nd-yarin").staffingPosta = undefined;
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem("test-ep-adi", ad.toLocaleUpperCase("tr"));
    return ad;
  }, [K, epId]);
  await git("#/nextday/nd-yarin");
  await p.locator("[data-rota-cek]").click();
  await p.waitForTimeout(500);
  const epSatir = p.locator("[data-staffing-satir]").filter({ has: p.locator(".staffing-posta bdi", { hasText: epAdi.toLocaleUpperCase("tr") }) });
  ok((await epSatir.locator("select").inputValue()) === epId && (await epSatir.getAttribute("data-ogrenildi")) !== "1", "eski öneksiz kayıt okunmadı, tam adı tutan kişi geldi (büyük harfle yazılmış ad da)");

  // Öğrenilmiş eşleşmeden gelen satırda "önceki seçim"; boşaltılınca unutulur.
  const trS = p.locator("[data-staffing-satir]").filter({ has: p.locator(".staffing-posta bdi", { hasText: "Kurgu Tercuman" }) });
  ok((await trS.locator("[data-staffing-onceki]").count()) === 1, "öğrenilmiş satırda önceki seçim notu");
  await trS.locator("select").selectOption("");
  await p.click("[data-staffing-yaz]");
  await p.waitForTimeout(600);
  d = await durum();
  ok(!("s2:kurgu tercuman" in (d.staffingEslesmeleri ?? {})), "seçimi boşaltılan kayıtlı seçim silindi");
  ok(Object.keys(d.staffingEslesmeleri ?? {}).every((k) => k.startsWith("s2:")), "eski öneksiz kayıtlar ilk yazımda silindi");

  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
