// Toplantı sahnesinin sokak haritası (harita.md › Toplantı sahnesi). Dış servisler (OpenFreeMap, Nominatim,
// Wikimedia Commons) burada taklit: ağ olmadan koşar ve onlara yük bindirmez. Kullanıcı: harita zıplamasın,
// şehrin içine insin, olaydan bir fotoğraf gelsin, dışarıdan gelen haber plan metnine karışmasın.
const path = require("path");
const fs = require("fs");
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
const OUT = process.env.OUT || "/tmp";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const PNG = fs.readFileSync(path.join(__dirname, "../public/uygulama-512.png"));
const CORS = { "access-control-allow-origin": "*" };

/* Karo: her karoda aynı yol ağı, bir su, bir semt adı (MVT elle: bağımlılık istemesin). */
const vi = (n) => { const b = []; while (n > 127) { b.push((n & 127) | 128); n = Math.floor(n / 128); } b.push(n); return b; };
const alan = (no, b) => [...vi((no << 3) | 2), ...vi(b.length), ...b];
const yazi = (no, s) => alan(no, [...Buffer.from(s)]);
const zz = (n) => (n < 0 ? -n * 2 - 1 : n * 2);
const cizgi = (l, kapa) => {
  const c = [9, zz(l[0][0]), zz(l[0][1]), ((l.length - 1) << 3) | 2];
  for (let i = 1; i < l.length; i++) c.push(zz(l[i][0] - l[i - 1][0]), zz(l[i][1] - l[i - 1][1]));
  if (kapa) c.push(15);
  return c;
};
const katman = (ad, ogeler) => {
  const anahtarlar = [], degerler = [], f = [];
  for (const [tur, geo, oz] of ogeler) {
    const et = [];
    for (const [k, v] of Object.entries(oz)) {
      if (!anahtarlar.includes(k)) anahtarlar.push(k);
      if (!degerler.includes(v)) degerler.push(v);
      et.push(anahtarlar.indexOf(k), degerler.indexOf(v));
    }
    f.push(alan(2, [...alan(2, et.flatMap(vi)), 24, tur, ...alan(4, geo.flatMap(vi))]));
  }
  return alan(3, [...yazi(1, ad), ...f.flat(), ...anahtarlar.flatMap((k) => yazi(3, k)), ...degerler.flatMap((v) => alan(4, yazi(1, v))), 40, ...vi(4096), 120, 2]);
};
const yollar = [];
for (let i = 0; i < 4096; i += 512) yollar.push([2, cizgi([[i, 0], [i + 160, 4096]]), { class: "minor" }], [2, cizgi([[0, i], [4096, i + 90]]), { class: i % 1024 ? "minor" : "secondary" }]);
yollar.push([2, cizgi([[0, 700], [1800, 1500], [4096, 2600]]), { class: "primary" }]);
const KARO = Buffer.from([
  ...katman("water", [[3, cizgi([[2600, 0], [3000, 0], [3300, 2000], [2900, 4096], [2500, 4096], [2900, 2000]], true), { class: "river" }]]),
  ...katman("transportation", yollar),
  ...katman("place", [[1, [9, zz(900), zz(2900)], { class: "suburb", "name:ar": "الحي القديم", name: "Old" }], [1, [9, zz(3700), zz(900)], { class: "suburb", name: "Nur Latein" }]]),
]);

async function ac(b, { gen = 1440, dil = "tr", kisi = "yo3", sokak = true, webgl = true, hazirla } = {}) {
  const ctx = await b.newContext({ viewport: { width: gen, height: gen < 500 ? 844 : 900 } });
  const p = await ctx.newPage();
  p.hatalar = [];
  p.istekler = [];
  p.on("pageerror", (e) => p.hatalar.push(e.message));
  await ctx.route("https://tiles.openfreemap.org/**", (r) => {
    p.istekler.push(r.request().url());
    if (!sokak) return r.abort();
    return r.request().url().endsWith("/planet")
      ? r.fulfill({ json: { tilejson: "3.0.0", tiles: ["https://tiles.openfreemap.org/planet/test/{z}/{x}/{y}.pbf"], maxzoom: 14 }, headers: CORS })
      : r.fulfill({ body: KARO, contentType: "application/x-protobuf", headers: CORS });
  });
  await ctx.route("https://nominatim.openstreetmap.org/**", (r) => {
    const u = new URL(r.request().url());
    p.istekler.push(u.href);
    const q = u.searchParams.get("q");
    const l = /برلين|Berlin/.test(q) && !q.includes("بوابة") ? [{ lat: "52.517", lon: "13.389", name: "برلين", namedetails: { "name:ar": "برلين", "name:en": "Berlin" } }]
      : q === "بوابة براندنبورغ" ? [{ lat: "52.5163", lon: "13.3777", name: "بوابة براندنبورغ", namedetails: { "name:ar": "بوابة براندنبورغ", "name:en": "Brandenburg Gate" } }] : [];
    return r.fulfill({ json: l, headers: CORS });
  });
  await ctx.route("https://commons.wikimedia.org/**", (r) => {
    const s = new URL(r.request().url()).searchParams.get("gsrsearch");
    p.istekler.push(r.request().url());
    const ad = /intitle:"([^"]+)"/.exec(s)[1];
    const bilgi = (n, w = 1600, mime = "image/jpeg") => ({ width: w, height: 1000, mime, thumburl: `https://thumb.wikimedia.org/${encodeURIComponent(n)}.jpg`, descriptionurl: "https://commons.wikimedia.org/wiki/File:X.jpg", extmetadata: { Artist: { value: '<a href="//x">Ayşe <b>K</b></a>' }, LicenseShortName: { value: "CC BY 4.0" }, DateTimeOriginal: { value: "Taken on 4 May 2021" } } });
    const sf = [`${ad} map`, `${ad} skyline`, `${ad} from the river`, "Somewhere else"].map((t, i) => ({ title: `File:${t}.jpg`, index: i + 1, imageinfo: [bilgi(t)] }));
    return r.fulfill({ json: { query: { pages: sf } }, headers: CORS });
  });
  await ctx.route("https://thumb.wikimedia.org/**", (r) => r.fulfill({ body: PNG, contentType: "image/png" }));
  await ctx.route("https://haber.test/**", (r) => r.abort());
  if (!webgl) await p.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
  await p.goto(B + "surum.json");
  await p.evaluate(([k, d]) => { localStorage.clear(); localStorage.setItem("trt-planlama-oturum", k); localStorage.setItem("trt-planlama-dil", d); }, [kisi, dil]);
  await p.goto(B + "#/");
  await p.waitForTimeout(1500);
  await p.goto(B + "surum.json");
  // Gelişme: Berlin kayıtta ve listede yok; metinde mekân var.
  await p.evaluate(([K, h]) => {
    const d = JSON.parse(localStorage.getItem(K));
    const g = d.gelismeler.filter((x) => x.planId === "nd-yarin" && x.planBaslikId);
    Object.assign(g[0], { yer: "برلين", metin: "مظاهرة أمام بوابة براندنبورغ في العاصمة الألمانية" });
    delete g[0].oneriId;
    localStorage.setItem(K, JSON.stringify(d));
    localStorage.setItem("test-berlin", g[0].id);
    // Listede olmayan bölge; arama da bulmuyor: dosyanın yerine değil, adındaki ülkeye.
    Object.assign(g[1], { yer: "جنوب لبنان", metin: "الحكومة تطلق مشاريع التنمية" });
    localStorage.setItem("test-lubnan", g[1].id);
    if (h) localStorage.setItem("test-h", h);
  }, [K, hazirla]);
  await p.goto("about:blank");
  await p.goto(B + "#/nextday/nd-yarin/sahne");
  await p.waitForSelector("[data-sahne-vardi]", { timeout: 20000 }).catch(() => {});
  return p;
}
const vardi = (p) => p.waitForSelector("[data-sahne-vardi]", { timeout: 12000 });
const git = async (p, i) => { await p.locator(`[data-sahne-madde="${i}"]`).click(); await p.waitForTimeout(60); await p.waitForSelector("[data-sahne-kart], .sh-ozet", { timeout: 8000 }).catch(() => {}); };
const sirasi = async (p, id) => { const n = await p.locator("[data-sahne-madde]").count(); for (let i = 0; i < n; i++) { await git(p, i); if ((await p.locator("[data-sahne-kart]").getAttribute("data-sahne-kart").catch(() => "")) === id) return i; } return -1; };

(async () => {
  const b = await chromium.launch();

  // 1. Sokak haritası, uçuş, varışta kart.
  let p = await ac(b);
  ok((await p.locator("[data-sahne-sokak='var'] canvas").count()) === 1, "sokak haritası kuruldu");
  ok(/OpenStreetMap/.test(await p.locator(".sh-kaynak").innerText()), "harita verisinin kaynağı yazıyor");
  await p.screenshot({ path: `${OUT}/sahne-1-baslik.png` });
  const bid = "g:" + (await p.evaluate(() => localStorage.getItem("test-berlin")));
  const bi = await sirasi(p, bid);
  ok(bi > 0, "Berlin gelişmesi sahnede");
  ok((await p.locator(`[data-sahne-madde="${bi}"]`).innerText()).includes("برلين"), "şeritte yazılan yer (Berlin), dosyanınki değil");
  await git(p, 0);
  await p.locator(`[data-sahne-madde="${bi}"]`).click();
  await p.waitForTimeout(350);
  ok((await p.locator("[data-sahne-kart]").getAttribute("data-sahne-kart")) === bid, "kamera yoldayken kart hemen geldi");
  ok((await p.locator("[data-sahne-vardi]").count()) === 0 && (await p.locator(".sh-foto, [data-sahne-foto]").count()) === 0, "uçuş sürüyor, görsel daha yok");
  await p.waitForTimeout(4500);
  ok((await p.locator("[data-sahne-vardi]").count()) === 0, "uçuş 6 saniyeye yakın sürüyor");
  await p.screenshot({ path: `${OUT}/sahne-2-yol.png` });
  await vardi(p);
  ok((await p.locator("[data-sahne-kart]").getAttribute("data-sahne-kart")) === bid, "varınca kart yerinde");
  await p.waitForTimeout(1600);
  ok((await p.locator("[data-sahne-duzey='mekan']").count()) === 1, "metindeki mekâna indi");
  ok(/بوابة براندنبورغ/.test(await p.locator(".sh-nokta.simdi").textContent()), "noktada mekânın adı");

  // 2. Görsel: arşiv, etiketiyle; haritadaki noktanın üstünde, kartın dışında.
  ok((await p.locator("[data-sahne-foto='arsiv'].geldi").count()) === 1, "arşiv görseli geldi");
  const alt = await p.locator(".sh-foto figcaption").innerText();
  ok(/Arşiv/.test(alt) && /2021/.test(alt) && /Ayşe K/.test(alt) && /CC BY 4.0/.test(alt), "arşiv etiketi: yıl, sahibi, lisans");
  const f = await p.locator(".sh-foto").boundingBox();
  const n = await p.locator(".sh-nokta.simdi circle:not(.sh-nabiz)").boundingBox();
  const y = await p.locator(".sh-yan").boundingBox();
  ok(f.y + f.height <= n.y && Math.abs(f.x + f.width / 2 - n.x - n.width / 2) < 6, "görsel noktanın hemen üstünde");
  ok(f.x + f.width < y.x && n.x + n.width < y.x, "görsel ve nokta kartın altında kalmıyor");
  await p.screenshot({ path: `${OUT}/sahne-3-berlin.png` });
  const adres = () => p.locator(".sh-foto img").getAttribute("src");
  const ilk = await adres();
  ok(!/map|Somewhere/.test(ilk), "harita ve başka yerin görseli elendi");
  await p.hover(".sh-foto");
  await p.locator("[data-sahne-foto-degistir]").click();
  ok((await adres()) !== ilk, "başka görsele geçilir");
  await p.locator("[data-sahne-foto-gizle]").click();
  ok((await p.locator(".sh-foto").count()) === 0 && (await p.locator("[data-sahne-foto-ac]").count()) === 1, "görsel gizlenir, geri açılır");

  // 3. Dışarı yalnız yer adı gider, planın metni gitmez.
  const giden = p.istekler.filter((u) => !u.includes("openfreemap")).map((u) => decodeURIComponent(u.replace(/\+/g, " ")));
  ok(giden.length > 0 && !giden.some((u) => /العاصمة|أمام/.test(u)), "dış aramada planın metni yok");

  // 3b. Bulunmayan bölge: adındaki ülke (Lübnan), dosyanın şehri değil.
  const lid = "g:" + (await p.evaluate(() => localStorage.getItem("test-lubnan")));
  const li = await sirasi(p, lid);
  await p.waitForTimeout(1200);
  const lo = +(await p.locator(".sh-nokta.simdi").getAttribute("data-lo").catch(() => "0"));
  ok(li > 0 && (await p.locator("[data-sahne-duzey='ulke']").count()) === 1 && lo > 35 && lo < 37 && /لبنان/.test(await p.locator(".sh-nokta.simdi").textContent()), "bulunmayan bölgede adındaki ülke, dosyanın yeri değil");

  // 4. Haber plan kartından ayrı.
  const say = await p.locator("[data-sahne-madde]").count();
  let gundem = false;
  for (let i = 0; i < say && !gundem; i++) {
    await git(p, i);
    if (await p.locator("[data-sahne-gundem]").count()) gundem = true;
  }
  ok(gundem, "Gündemden paneli var");
  if (gundem) {
    ok((await p.locator("[data-sahne-kart] .sh-son-olaylar, [data-sahne-kart] .sh-turler").count()) === 0, "plan kartında haber yok");
    ok(/GMT/.test(await p.locator(".sh-haber-alt").first().innerText()) && (await p.locator(".sh-haber-alt bdi").first().innerText()).length > 1, "haberde kaynak ve saat");
    await p.screenshot({ path: `${OUT}/sahne-4-gundem.png` });
  }
  await p.locator("[data-sahne-ozet]").click();
  await p.waitForTimeout(60);
  await vardi(p);
  await p.waitForTimeout(400);
  ok((await p.locator("[data-sahne-ozet-yer]").count()) > 0, "özette yerler");
  await p.screenshot({ path: `${OUT}/sahne-5-ozet.png` });
  ok(!p.hatalar.length, "sayfa hatası yok " + p.hatalar.join(" | "));
  await p.context().close();

  // 5. Arapça: kart solda, nokta ve görsel sağda kalan alanda.
  p = await ac(b, { dil: "ar" });
  await sirasi(p, bid);
  await p.waitForTimeout(1600);
  const ya = await p.locator(".sh-yan").boundingBox();
  const na = await p.locator(".sh-nokta.simdi circle:not(.sh-nabiz)").boundingBox();
  ok(ya.x < 200 && na.x > ya.x + ya.width, "Arapçada nokta kartın altında kalmıyor");
  await p.screenshot({ path: `${OUT}/sahne-6-ar.png` });
  await p.context().close();

  // 6. Servis yok: toplantı sürer, kamera sokağa inmez.
  p = await ac(b, { sokak: false });
  ok((await p.locator("[data-sahne-sokak='yok']").count()) === 1, "servis yoksa ülke haritasıyla sürer");
  await sirasi(p, bid);
  ok((await p.locator("[data-sahne-kart]").count()) === 1 && !p.hatalar.length, "kart yine gelir");
  await p.screenshot({ path: `${OUT}/sahne-7-sokaksiz.png` });
  await p.context().close();

  // 7. Ekran kartı yok: eski çizim, yumuşak yol.
  p = await ac(b, { webgl: false });
  ok((await p.locator(".sh-ulkeler path").count()) > 150, "WebGL yoksa eski çizim");
  const oran = () => p.evaluate(() => document.querySelector(".sh-harita svg").getAttribute("viewBox").split(" ").map(Number));
  await git(p, 0);
  const a0 = await oran();
  await p.locator("[data-sahne-ozet]").click();
  await p.waitForTimeout(250);
  const a1 = await oran();
  ok(a0.join() !== a1.join(), "eski çizimde de harita uçar");
  await vardi(p);
  ok((await p.locator("[data-sahne-ozeti]").count()) === 1 && !p.hatalar.length, "eski çizimde özet, hata yok");
  await p.context().close();

  // 8. Telefon.
  p = await ac(b, { gen: 390, dil: "ar" });
  await sirasi(p, bid);
  await p.waitForTimeout(1500);
  ok((await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "390 px Arapça taşma yok");
  await p.screenshot({ path: `${OUT}/sahne-8-telefon.png` });
  await p.context().close();

  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
