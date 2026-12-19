// İçinde video olmayan aktarım Videolar'a girmez (kullanıcı: WeTransfer'le gelen JPEG'ler Videolar'a düşmüştü).
// Videolar sayfası WeTransfer kartının dosyalarına kapıdan bakar (sahte: __aktarimGetir); yalnız fotoğraf olan
// listeden düşer, yetkili kişide bağlantı ana videodan ek bağlantılara geçer. Videolu ve bilinemeyen (kapı hatası) kalır.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
const once = (gun) => new Date(Date.now() - gun * 86_400_000).toISOString();
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  await p.route(/wetransfer\.com|we\.tl|drive\.google\.com|ytimg/, (r) => r.fulfill({ status: 200, contentType: "text/html", body: "<html></html>" }));
  await p.addInitScript(() => {
    window.__aktarimGetir = async (adres, dosya) => {
      if (dosya) return { hata: "yok" };
      if (adres.includes("t-foto")) return { dosyalar: [{ id: "a", ad: "IMG_2041.JPG", boyut: 3_000_000 }, { id: "b", ad: "IMG_2042.jpeg", boyut: 3_000_000 }] };
      if (adres.includes("t-video")) return { dosyalar: [{ id: "c", ad: "saha.mp4", boyut: 900_000_000 }, { id: "d", ad: "kapak.jpg", boyut: 1_000_000 }] };
      return { hata: "kapi" };
    };
  });
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await p.goto(B + "#/"); await p.waitForTimeout(900);
  const d = await p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")));
  d.paketler = d.paketler.map((x) => (x.video ? { ...x, videoZamani: once(60) } : x));
  const kalip = d.paketler.find((x) => x.muhabirId && x.durum !== "iptal");
  const pk = (id, video) => ({ ...kalip, id, durum: "tamamlandi", baslik: "فيديو " + id, video, videoZamani: once(0.2), ekVideolar: undefined, reddedilenVideolar: undefined, uretim: undefined, adim: undefined });
  d.paketler.push(pk("vj-foto", "https://we.tl/t-foto"), pk("vj-video", "https://we.tl/t-video"), pk("vj-bilinmez", "https://we.tl/t-bilinmez"));
  await p.evaluate((x) => { localStorage.setItem("trt-planlama-v25", JSON.stringify(x)); localStorage.setItem("trt-planlama-v25-iz", String(Date.now())); }, d);
  await p.goto("about:blank"); await p.goto(B + "#/videolar"); await p.waitForTimeout(2500);
  const kartlar = await p.locator("[data-vitrin-paket]").evaluateAll((l) => l.map((x) => x.getAttribute("data-vitrin-paket")));
  ok(!kartlar.includes("vj-foto"), "yalnız fotoğraflı WeTransfer listede yok: " + kartlar.join());
  ok(kartlar.includes("vj-video"), "videolu WeTransfer listede");
  ok(kartlar.includes("vj-bilinmez"), "kapı bilemeyince video kaybolmaz");
  const s = await p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-v25")).paketler.filter((x) => x.id.startsWith("vj-")));
  const foto = s.find((x) => x.id === "vj-foto");
  ok(!foto.video && foto.ekVideolar?.some((e) => e.url === "https://we.tl/t-foto"), "fotoğraflı bağlantı ana videodan ek bağlantılara geçti");
  ok(foto.reddedilenVideolar?.includes("https://we.tl/t-foto"), "bir daha ana video olarak yazılmaz");
  ok(s.find((x) => x.id === "vj-video").video === "https://we.tl/t-video", "videolu paketin videosu yerinde");
  // Yeniden açılınca kapıya yeniden sorulmaz (sonuç tarayıcıda).
  const bilinen = await p.evaluate(() => JSON.parse(localStorage.getItem("trt-planlama-videosuz") ?? "{}"));
  ok(bilinen["https://we.tl/t-foto"] === true && bilinen["https://we.tl/t-video"] === false, "sonuç hatırlandı");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
