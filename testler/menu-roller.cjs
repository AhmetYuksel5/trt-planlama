// Menü incelemesi (kullanıcı: admin ile planlamayı ayır, admin hangi maddenin yalnız kendisinde olduğunu bilsin;
// kurum yöneticisi işleyişe, WhatsApp ve benzerine girmez; taslak ve tekrar eden maddeler menüden kalksın, veri kaybı olmasın).
const { chromium } = require(process.env.PW || "playwright");
const B = "http://localhost:4173/";
let gec = 0, kal = 0;
const ok = (k, m) => (k ? (gec++, console.log("✓ " + m)) : (kal++, console.log("✗ " + m)));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  const hatalar = [];
  p.on("pageerror", (e) => hatalar.push(String(e)));
  const gir = async (yol, kim) => {
    await p.goto(B);
    await p.evaluate((k) => { localStorage.setItem("trt-planlama-oturum", k); localStorage.setItem("trt-planlama-dil", "tr"); }, kim);
    await p.goto("about:blank");
    await p.goto(B + yol);
    await p.waitForTimeout(1100);
  };
  const menu = () => p.locator("#ana-menu a[href^='#/']").evaluateAll((l) => l.map((a) => a.getAttribute("href")));
  await p.goto(B);
  await p.evaluate(() => localStorage.clear());

  // Planlamacı: taslak maddeler yok, Admin grubu yok.
  await gir("#/", "pl2");
  const pl = await menu();
  ok(!pl.includes("#/saha") && !pl.includes("#/izinler"), "planlamacıda Saha ve İzinler menüde yok");
  ok(["#/nextday", "#/oneriler", "#/videolar", "#/stok", "#/harita", "#/talimatlar"].every((y) => pl.includes(y)), "planlamacının işi menüde (Videolar, Talimatlar, Dünya masası dahil)");
  ok((await p.locator("[data-menu-admin]").count()) === 0, "planlamacıda Admin grubu yok");
  const kisayol = await p.locator(".ust-kisayollar a").evaluateAll((l) => l.map((a) => a.getAttribute("href") ?? ""));
  ok(!kisayol.some((h) => h.includes("saha")) && kisayol.some((h) => h.includes("oneriler")), "varsayılan kısayolda Saha yerine Öneriler");

  // Admin (Planlama'daki hesap yöneticisi): planlama menüsü aynı, ayrıca ayrı Admin grubu.
  await p.evaluate(() => {
    const k = Object.keys(localStorage).find((x) => /^trt-planlama-v\d+$/.test(x)), d = JSON.parse(localStorage.getItem(k));
    d.kisiler.find((x) => x.id === "pl2").hesapYoneticisi = true;
    localStorage.setItem(k, JSON.stringify(d));
    localStorage.setItem(k + "-iz", String(Date.now()));
  });
  await gir("#/", "pl2");
  const ad = await menu();
  const admin = await p.locator("[data-menu-admin] a").evaluateAll((l) => l.map((a) => a.getAttribute("href")));
  ok(admin.includes("#/organizasyon") && admin.includes("#/olcum") && admin.includes("#/muhasebe"), "Admin grubunda Organizasyon, Kullanım, Muhasebe: " + admin.join(" "));
  ok(pl.every((y) => ad.includes(y)), "admin planlamacının bütün maddelerini aynen görür");
  ok(ad.filter((y) => !pl.includes(y)).every((y) => admin.includes(y)), "admin'de fazladan olan her madde Admin grubunda: " + ad.filter((y) => !pl.includes(y)).join(" "));
  ok(!ad.some((y) => ["#/feature", "#/seyahat", "#/talepler", "#/metinkontrol", "#/video"].includes(y)), "taslaklar ve süzgeç sayfaları admin menüsünde yok");
  // Masalar planlamacının menüsünde (kullanıcı: kalkmasın, sayfalarına menüden ulaşılsın).
  ok(["#/ekonomi", "#/programlar", "#/spor"].every((y) => pl.includes(y)), "planlamacı menüsünde Ekonomi, Programlar, Spor");

  // Kurum yöneticisi: salonun beş bölümü, kısayol yok, işleyiş sayfaları kapalı.
  await gir("#/", "yo1");
  ok((await p.locator(".ust-kisayollar a").count()) === 0, "yöneticide üst kısayol yok");
  for (const s of ["whatsapp", "posta", "stok", "uretim"]) {
    await gir("#/" + s, "yo1");
    ok((await p.locator("[data-yetkisiz], .yetkisiz").count()) >= 1 || !(await p.locator("main").innerText()).length, `yönetici #/${s} açamaz`);
  }
  await gir("#/gorevler", "yo1");
  ok((await p.locator("[data-yetkisiz], .yetkisiz").count()) === 0, "yönetici Görevler'i açar (verdiği görevler)");

  // Kademedeki tam yönetici (koordinatör): Admin grubu ve işleyiş sayfaları açık.
  await gir("#/", "yo3");
  ok((await p.locator("[data-menu-admin] a[href='#/organizasyon']").count()) === 1, "koordinatörde Admin grubu");
  await gir("#/whatsapp", "yo3");
  ok((await p.locator("[data-yetkisiz], .yetkisiz").count()) === 0, "admin WhatsApp'ı açar");

  ok(hatalar.length === 0, "sayfa hatası yok " + hatalar.join(" | "));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await b.close();
  process.exit(kal ? 1 : 0);
})();
