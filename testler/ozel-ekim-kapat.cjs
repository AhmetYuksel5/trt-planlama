// Ekim'de biten özel yayının görevi hiç işaretlenmemiş eski paketleri (kullanıcı: Üretimde duran eski paketler yeni
// düzene geçsin, kullanıldı diye kapansın): açılışta içerik olur, yayının son günüyle yayınlanmış; bildirim yok, başka
// yayının bekleyen paketine dokunulmaz ve o da Üretimde sayılmaz.
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
const K = "trt-planlama-v25";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const git = async (h) => { await p.goto("about:blank"); await p.goto(B + h); await p.waitForTimeout(1500); };
  const veri = () => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), K);
  await p.goto(B);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem("trt-planlama-dil", "tr"); localStorage.setItem("trt-planlama-oturum", "pl1"); });
  await git("#/stok/uretim");
  const once = await p.locator('[data-stok-uretim-alan="uretimde"] em').innerText();
  const bitis = await p.evaluate((k) => {
    const d = JSON.parse(localStorage.getItem(k));
    const mu = d.kisiler.find((x) => x.birim === "muhabir" && !x.pasif);
    const gun = (n) => { const t = new Date(); t.setDate(t.getDate() + n); return t.toLocaleDateString("sv"); };
    d.ozel.push({ id: "oz-ek", ad: "تغطية أكتوبر", tarih: "2026-10-25", bitis: "2026-10-28", hazirlik: [], iz: [], paketOnerileri: [] });
    d.ozel.push({ id: "oz-ar", ad: "تغطية قادمة", tarih: gun(3), bitis: gun(5), hazirlik: [], iz: [], paketOnerileri: [] });
    const t = { sehir: "istanbul", aciklama: "", tur: "haber", bicim: "pkg", sahaGerekli: false, notlar: [], durum: "onaylandi", muhabirId: mu.id, ozelKaynak: "dis", ozelGorevBekliyor: true, guncelleme: "2026-12-19T09:00:00Z" };
    d.paketler.push(
      { ...t, id: "ek-1", kod: "E1", baslik: "تقرير أول", ozelId: "oz-ek", ozelAd: "تغطية أكتوبر", sonTarih: "2026-10-23", olusturma: "2026-10-16T19:00:00Z" },
      { ...t, id: "ek-2", kod: "E2", baslik: "تقرير ثان", ozelId: "oz-ek", ozelAd: "تغطية أكتوبر", sonTarih: "2026-10-28", olusturma: "2026-10-22T13:00:00Z", video: "https://ornek.test/v" },
      { ...t, id: "ar-1", kod: "A1", baslik: "تقرير ينتظر", ozelId: "oz-ar", ozelAd: "تغطية قادمة", sonTarih: gun(4), olusturma: new Date().toISOString() },
    );
    localStorage.setItem(k, JSON.stringify(d)); localStorage.setItem(k + "-iz", String(Date.now()));
    return mu.id;
  }, K);
  await git("#/stok/uretim");
  const d = await veri();
  const pk = (id) => d.paketler.find((x) => x.id === id);
  ok(["ek-1", "ek-2"].every((i) => pk(i).durum === "tamamlandi" && pk(i).gorev && pk(i).tur === "ozel" && !pk(i).ozelGorevBekliyor), "iki eski paket yeni düzende, tamamlandı");
  ok(["ek-1", "ek-2"].every((i) => pk(i).yayinlandi?.tarih === "2026-10-28" && pk(i).yayinlandi.ozelId === "oz-ek"), "yayının son günüyle yayınlanmış");
  ok(pk("ek-1").yayinGunu === "2026-10-25" && pk("ek-2").yayinGunu === "2026-10-28", "yayın günü yayının aralığında");
  ok(pk("ek-2").video === "https://ornek.test/v" && pk("ek-1").baslik === "تقرير أول" && pk("ek-1").muhabirId === bitis && pk("ek-1").gorev.zaman === pk("ek-1").olusturma, "başlık, muhabir ve video yerinde");
  ok(!d.hareketler.some((h) => h.paketId === "ek-1" || h.paketId === "ek-2"), "muhabire bildirim yok");
  ok(pk("ar-1").durum === "onaylandi" && pk("ar-1").ozelGorevBekliyor && !pk("ar-1").gorev, "başka yayının bekleyen paketine dokunulmadı");
  ok((await p.locator('[data-stok-uretim-alan="uretimde"] em').innerText()) === once, "Üretimde sayısı değişmedi: görevi verilmemiş paket sayılmıyor");
  await git("#/stok/uretim");
  ok(JSON.stringify((await veri()).paketler.find((x) => x.id === "ek-1")) === JSON.stringify(pk("ek-1")), "ikinci açılışta değişiklik yok");
  await git("#/ozel/oz-ek"); await p.click('[data-ozel-sekme="icerik"]'); await p.waitForTimeout(400);
  ok((await p.locator('[data-ozel-icerik="ek-1"]').count()) === 1, "yayının içerikleri arasında");
  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  await b.close();
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  process.exit(kal ? 1 : 0);
})();
