// Muhabir seçicide "Diğer personel…" (kullanıcı): paket görevi haber merkezindeki herhangi birine de verilir.
// Seçilince aynı kutu birimlere göre gruplu personele döner; "Muhabirlere dön" eski listeye getirir.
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
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await p.goto("about:blank"); await p.goto(B + "#/paketler"); await p.waitForTimeout(900);
  await p.locator("[data-gorevlendir]").click(); await p.waitForTimeout(300);
  const kutu = p.locator("[data-gorev-formu] select").first();
  ok((await kutu.locator("option[data-diger-personel]").count()) === 1, "muhabir listesinin sonunda \"Diğer personel…\"");
  const sonDeger = await kutu.locator("option").last().getAttribute("value");
  ok(sonDeger === "__diger_personel", "seçenek listenin en altında");
  await kutu.selectOption("__diger_personel"); await p.waitForTimeout(300);
  const pk = p.locator("[data-gorev-formu] [data-diger-personel-kutusu]");
  ok((await pk.count()) === 1, "aynı yerde personel kutusu açıldı");
  const gruplar = await pk.locator("optgroup").evaluateAll((l) => l.map((g) => g.label));
  ok(gruplar.length >= 3, "personel birimlere göre gruplu: " + gruplar.join(", "));
  const muhabirVar = await p.evaluate(() => {
    const d = JSON.parse(localStorage.getItem("trt-planlama-v25"));
    const ids = new Set(d.kisiler.filter((k) => k.birim === "muhabir").map((k) => k.id));
    return [...document.querySelectorAll("[data-diger-personel-kutusu] optgroup option")].some((o) => ids.has(o.value));
  });
  ok(!muhabirVar, "dış muhabirler personel listesinde tekrar etmiyor");
  await pk.selectOption("__muhabirlere_don"); await p.waitForTimeout(300);
  ok((await p.locator("[data-gorev-formu] [data-diger-personel-kutusu]").count()) === 0 && (await kutu.locator("option[data-diger-personel]").count()) === 1, "\"Muhabirlere dön\" muhabir listesine getiriyor");
  await kutu.selectOption("__diger_personel"); await p.waitForTimeout(300);
  await pk.selectOption("nd2"); await p.waitForTimeout(200);
  ok((await pk.inputValue()) === "nd2", "personelden biri seçildi ve kutuda görünüyor");
  await p.locator("[data-gorev-baslik]").fill("تكليف لموظف من غرفة الأخبار");
  await p.locator("[data-gorev-aciklama]").fill("تفاصيل التكليف");
  await p.locator("[data-gorev-gonder]").click(); await p.waitForTimeout(600);
  const g = await p.evaluate(() => (JSON.parse(localStorage.getItem("trt-planlama-v25")).paketler ?? []).find((x) => x.baslik === "تكليف لموظف من غرفة الأخبار"));
  ok(!!g && g.muhabirId === "nd2" && g.gorev?.veren === "pl1", "görev Newsdesk personeline verildi");

  // Telefon, Arapça: yatay taşma yok
  await p.setViewportSize({ width: 390, height: 844 });
  await p.evaluate(() => localStorage.setItem("trt-planlama-dil", "ar"));
  await p.goto("about:blank"); await p.goto(B + "#/paketler"); await p.waitForTimeout(900);
  await p.locator("[data-gorevlendir]").click(); await p.waitForTimeout(300);
  await p.locator("[data-gorev-formu] select").first().selectOption("__diger_personel"); await p.waitForTimeout(300);
  ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "390 px Arapça: taşma yok");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
