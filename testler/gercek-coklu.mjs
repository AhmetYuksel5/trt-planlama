// Gerçek kipte birden çok kişi aynı anda (kullanıcı: en ağır hatalar gerçek kipte çıktı: bayat önbellekle
// ezilen plan, eşitlenmeden yazış, muhabirin permission-denied'le girememesi, kaydedilmeyen mesaj).
// Üç tarayıcı bağlamı: kurucu (Planlama), kodla açılan dış muhabir (kısıtlı), kodla açılan ikinci planlamacı.
// Emülatörle (auth 9099, firestore 8080) ve önizlemeyle (belgeler/gercek-kip.md; giris-kodu.mjs gibi). Adlar kurgusal.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const ADRES = process.env.ADRES ?? "http://localhost:4173/";
const AUTH = "http://127.0.0.1:9099";
const FS = "http://127.0.0.1:8080";
const PROJE = "demo-trt";
const KURUCU = "adminplannersflow@gmail.com";
const SIFRE = "Deneme-12345";
const AYAR = { apiKey: "deneme", authDomain: "", projectId: PROJE, appId: "", emulator: { auth: AUTH, firestoreHost: "127.0.0.1", firestorePort: 8080 } };

let gec = 0, kal = 0;
const dogrula = (ad, kosul, ek = "") => (kosul ? (gec++, console.log("✓", ad)) : (kal++, console.log("✗", ad, ek)));
const adim = async (ad, is) => {
  try { await is(); } catch (e) { kal++; console.log("✗ adım düştü:", ad, String(e).split("\n")[0]); }
};

const kayit = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=deneme`, {
  method: "POST", headers: { "content-type": "application/json" },
  body: JSON.stringify({ email: KURUCU, password: SIFRE, returnSecureToken: true }),
}).then((r) => r.json());
await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJE}/accounts:update`, {
  method: "POST", headers: { "content-type": "application/json", authorization: "Bearer owner" },
  body: JSON.stringify({ localId: kayit.localId, emailVerified: true }),
});
// Koleksiyonun belgeleri (emülatörün yönetici erişimi); "silindi" işaretlileri ayıklanır.
const belgeler = async (kol) => {
  const r = await fetch(`${FS}/v1/projects/${PROJE}/databases/(default)/documents/${kol}?pageSize=500`, { headers: { authorization: "Bearer owner" } }).then((x) => x.json());
  return (r.documents ?? []).filter((b) => !b.fields?.silindi?.booleanValue).map((b) => JSON.parse(b.fields?.j?.stringValue ?? "{}"));
};

const tarayici = await chromium.launch();
const hatalar = { pl: [], mh: [], pl2: [] };
const yeniSayfa = async (kim, genislik = 1280) => {
  const c = await tarayici.newContext({ viewport: { width: genislik, height: 900 } });
  await c.addInitScript((a) => {
    localStorage.setItem("trt-planlama-firebase", a);
    localStorage.setItem("trt-planlama-nd-gorunum", "yeni");
  }, JSON.stringify(AYAR));
  const p = await c.newPage();
  p.on("dialog", (d) => d.accept());
  p.on("pageerror", (e) => hatalar[kim].push(e.message));
  p.on("console", (m) => m.type() === "error" && hatalar[kim].push(m.text()));
  return { p, c };
};
const gir = async (p, kim, sifre) => {
  await p.goto(ADRES + "#/gercek-giris");
  await p.fill("[data-gg-eposta]", kim);
  await p.fill("[data-gg-sifre]", sifre);
  await p.click("[data-gg-giris]");
  await p.waitForSelector("header.ust", { timeout: 30000 });
};
const yetkiHatasi = (k) => hatalar[k].filter((x) => /permission|insufficient/i.test(x));

// 1) Kurucu girer; dış muhabire ve ikinci planlamacıya giriş kodu verir.
const { p: pl } = await yeniSayfa("pl");
await gir(pl, KURUCU, SIFRE);
const kodVer = async (adAr, ad, birim) => {
  await pl.goto(ADRES + "#/organizasyon/kisiler");
  await pl.click("[data-kisi-ekle-ac]");
  await pl.click("[data-tur-kod]");
  await pl.fill("[data-davet-ad-ar]", adAr);
  await pl.fill("[data-davet-ad]", ad);
  await pl.selectOption("[data-davet-birim]", birim);
  await pl.click("[data-kod-olustur]");
  await pl.waitForSelector("[data-kod]", { timeout: 30000 });
  const kod = await pl.getAttribute("[data-kod]", "data-kod");
  await pl.keyboard.press("Escape");
  return kod;
};
const koddanGir = async (p, kod, sifre) => {
  await p.goto(ADRES + `#/kod/${kod}`);
  await p.click("[data-kod-devam]");
  await p.waitForSelector("[data-kod-sifre-formu]", { timeout: 30000 });
  await p.fill("[data-kod-sifre]", sifre);
  await p.fill("[data-kod-sifre2]", sifre);
  await p.click("[data-kod-sifre-kaydet]");
  await p.waitForSelector("header.ust", { timeout: 30000 });
};
const mhKod = await kodVer("سامي نور", "Sami Nur", "muhabir");
const pl2Kod = await kodVer("ليلى حسن", "Leyla Hasan", "planlama");
const { p: mh } = await yeniSayfa("mh", 390);
await koddanGir(mh, mhKod, "Sami-sifresi-1");
const { p: pl2, c: pl2c } = await yeniSayfa("pl2");
await koddanGir(pl2, pl2Kod, "Leyla-sifresi-1");
await mh.waitForTimeout(3000);
dogrula("muhabir girişte permission-denied almadı", yetkiHatasi("mh").length === 0, JSON.stringify(yetkiHatasi("mh")));

// Planlama öneriler sayfasında bekler (yenilemeden görmeli).
await pl.goto(ADRES + "#/oneriler");
await pl.waitForTimeout(1500);

// 2) Muhabir öneri gönderir.
const STRAP = "تقرير عن عودة النازحين إلى القرى الحدودية";
let oneri;
await adim("muhabir öneri gönderir", async () => {
  await mh.goto(ADRES + "#/oneriler/yeni");
  await mh.fill("[data-oneri-strap]", STRAP);
  await mh.fill("[data-oneri-gelisme]", "بدأت عائلات نازحة بالعودة إلى القرى الحدودية بعد أسابيع من الهدوء النسبي وسط مخاوف من تجدد القصف");
  await mh.locator(".form-alt button.dugme").last().click();
  await mh.waitForTimeout(3000);
  oneri = (await belgeler("oneriler")).find((o) => o.paketBasligi === STRAP);
  dogrula("öneri Firestore'a yazıldı", !!oneri, JSON.stringify(hatalar.mh));
});
await adim("Planlama yenilemeden görür", async () => {
  await pl.waitForSelector(`text=${STRAP}`, { timeout: 20000 });
  dogrula("Planlama öneriyi yenilemeden gördü", true);
});

// Next Day planı (sistem açar): kurucunun tarayıcısında yarının planı.
const planlarim = async () => (await belgeler("planlar"));
await pl.waitForTimeout(2000);
let planlar = await planlarim();
dogrula("yarının planını sistem açtı", planlar.length >= 1, JSON.stringify(planlar.map((x) => x.id)));
const ayniGun = planlar.reduce((m, x) => ((m[x.tarih] = (m[x.tarih] ?? 0) + 1), m), {});
dogrula("gün başına tek plan", Object.values(ayniGun).every((n) => n === 1), JSON.stringify(ayniGun));

// Planlama öneriyi Next Day'e PKG ile ekler.
await adim("Planlama plana ekler", async () => {
  await pl.goto(ADRES + `#/oneriler/${oneri.id}`);
  await pl.click("[data-oneri-plana-ekle]");
  await pl.waitForSelector("[data-pe-ekle]", { timeout: 10000 });
  const pk = pl.locator("[data-pe-paket]");
  if ((await pk.count()) && !(await pk.isChecked().catch(() => true))) await pk.check();
  await pl.click("[data-pe-ekle]");
  await pl.waitForTimeout(3000);
  const o = (await belgeler("oneriler")).find((x) => x.id === oneri.id);
  const paket = (await belgeler("paketler")).find((x) => x.oneriId === oneri.id);
  dogrula("öneri 'plana eklendi' (Firestore)", o?.durum === "planaEklendi", o?.durum);
  dogrula("PKG açıldı (Firestore)", !!paket, "");
  oneri = o ?? oneri;
});
await adim("muhabir plana eklendiyi görür", async () => {
  await mh.goto(ADRES + `#/oneriler/${oneri.id}`);
  await mh.waitForSelector(`main >> text=${STRAP}`, { timeout: 20000 }).catch(() => {});
  await mh.waitForTimeout(1500);
  const metin = await mh.locator("body").innerText();
  const ham = async (kol) => (await fetch(`${FS}/v1/projects/${PROJE}/databases/(default)/documents/${kol}?pageSize=500`, { headers: { authorization: "Bearer owner" } }).then((x) => x.json())).documents ?? [];
  const ob = (await ham("oneriler")).find((b) => b.name.endsWith("/" + oneri.id));
  const pb = (await ham("paketler")).find((b) => JSON.parse(b.fields?.j?.stringValue ?? "{}").oneriId === oneri.id);
  console.log("  tanı: öneri m =", JSON.stringify(ob?.fields?.m), "silindi =", JSON.stringify(ob?.fields?.silindi), "· paket m =", JSON.stringify(pb?.fields?.m), "· muhabir =", oneri.muhabirId);
  await mh.screenshot({ path: (process.env.TMPDIR ?? "/tmp") + "/gercek-coklu-muhabir.png", fullPage: true });
  // Kısıtlı muhabir planı okuyamıyor; ekranı öneriden okumalı (durum planaEklendi).
  dogrula("muhabir ekranında 'Plana eklendi'", /Plana eklendi/i.test(metin), metin.slice(0, 300));
  dogrula("muhabir paketi görüyor", /TRT-AR-/.test(metin) || (await belgeler("paketler")).some((x) => x.oneriId === oneri.id && false), metin.slice(0, 300));
});

// 3) Muhabir işin yazışmasına yazar; Planlama görür.
const MESAJ = "هل يمكنني التصوير غدا صباحا؟";
await adim("muhabir mesajı", async () => {
  await pl.goto(ADRES + `#/oneriler/${oneri.id}`);
  await mh.waitForSelector("[data-mesaj-yazi]", { timeout: 20000 });
  await mh.fill("[data-mesaj-yazi]", MESAJ);
  const tumKonsol = [];
  mh.on("console", (m) => tumKonsol.push(m.type() + ": " + m.text().slice(0, 200)));
  const sayi = await mh.locator("[data-mesaj-yazi]").count();
  const pasif = await mh.locator("[data-mesaj-gonder]").first().isDisabled();
  await mh.click("[data-mesaj-gonder]");
  await mh.waitForTimeout(1000);
  // Tıklama yerine düğmenin kendisine (üstte bildirim ya da alt çubuk varsa da): ayrım test mi ürün mü.
  const kaldi = await mh.inputValue("[data-mesaj-yazi]");
  // Telefonda gerçek dokunuş (Playwright tıklaması) mesajı göndermeli; göndermezse düğmenin kendisiyle yeniden.
  dogrula("telefonda Gönder'e ilk basış mesajı gönderdi", !kaldi, "metin kutuda kaldı, Firestore'da yok");
  if (kaldi) await mh.locator("[data-mesaj-gonder]").evaluate((b) => b.click());
  await mh.waitForTimeout(1000);
  const durum1 = { sayi, pasif, konsol: tumKonsol.slice(0, 5), dugme: await mh.locator("[data-mesaj-gonder]").innerText(), yazi: await mh.inputValue("[data-mesaj-yazi]") };
  let m;
  for (let i = 0; i < 10 && !m; i++) { await mh.waitForTimeout(1000); m = (await belgeler("mesajlar")).find((x) => x.metin === MESAJ); }
  const durum2 = { dugme: await mh.locator("[data-mesaj-gonder]").innerText(), yazi: await mh.inputValue("[data-mesaj-yazi]"), ekranda: (await mh.locator("main").innerText()).includes(MESAJ) };
  dogrula("mesaj Firestore'a yazıldı", !!m, JSON.stringify({ durum1, durum2, hata: hatalar.mh.slice(-3) }));
  await pl.waitForSelector(`text=${MESAJ}`, { timeout: 20000, state: "attached" });
  dogrula("Planlama mesajı yenilemeden gördü", true);
});

// 4) İki planlamacı aynı plana aynı anda gelişme ekler.
const plan = (await planlarim()).find((x) => x.id === oneri.planId) ?? (await planlarim())[0];
const hizli = async (p, metin) => {
  const g = p.locator(".hizli-ekle input").first();
  await g.fill(metin);
  await g.press("Enter");
};
const G1 = "بغداد / اجتماع حكومي طارئ لبحث أزمة المياه", G2 = "عمان / زيارة وفد برلماني إلى المعبر";
await adim("eşzamanlı gelişme", async () => {
  await Promise.all([pl.goto(ADRES + `#/nextday/${plan.id}`), pl2.goto(ADRES + `#/nextday/${plan.id}`)]);
  await Promise.all([pl.waitForSelector(".hizli-ekle input", { timeout: 30000 }), pl2.waitForSelector(".hizli-ekle input", { timeout: 30000 })]);
  await pl.waitForTimeout(1500);
  await Promise.all([hizli(pl, G1), hizli(pl2, G2)]);
  await pl.waitForTimeout(4000);
  const g = (await belgeler("gelismeler")).filter((x) => x.planId === plan.id).map((x) => x.metin);
  dogrula("eşzamanlı iki gelişme de kaldı", g.some((x) => x.includes("اجتماع حكومي طارئ")) && g.some((x) => x.includes("زيارة وفد برلماني")), JSON.stringify(g));
});

// 5) Bağlantı kopar: ikinci planlamacı çevrimdışı ekler, kurucu çevrimiçi ekler; dönünce ikisi de kalır.
const G3 = "دمشق / سطر مكتوب دون اتصال", G4 = "بيروت / سطر أثناء انقطاع الزميل";
await adim("çevrimdışı düzenleme", async () => {
  await pl2c.setOffline(true);
  await pl2.waitForTimeout(1500);
  await hizli(pl2, G3);
  await pl2.waitForTimeout(1000);
  await hizli(pl, G4);
  await pl.waitForTimeout(2500);
  let g = (await belgeler("gelismeler")).filter((x) => x.planId === plan.id).map((x) => x.metin);
  dogrula("çevrimdışıyken yazılan henüz sunucuda değil", !g.some((x) => x.includes("دون اتصال")), JSON.stringify(g));
  await pl2c.setOffline(false);
  await pl2.waitForTimeout(8000);
  g = (await belgeler("gelismeler")).filter((x) => x.planId === plan.id).map((x) => x.metin);
  dogrula("bağlantı dönünce çevrimdışı satır sunucuya ulaştı", g.some((x) => x.includes("دون اتصال")), JSON.stringify(g));
  dogrula("öbür kişinin yazdığı ezilmedi", g.some((x) => x.includes("أثناء انقطاع")), JSON.stringify(g));
  dogrula("önceki gelişmeler duruyor", g.some((x) => x.includes("اجتماع حكومي طارئ")) && g.some((x) => x.includes("زيارة وفد برلماني")), JSON.stringify(g));
  const pb = (await belgeler("planlar")).find((x) => x.id === plan.id);
  dogrula("plan belgesi hâlâ yerinde", !!pb);
});

// 6) Kısıtlı muhabir başka muhabirin önerisini ve planı göremez.
await adim("kısıtlı muhabir", async () => {
  // Başka muhabirin önerisi: kurucu hesapsız muhabir adına girmek yerine doğrudan Firestore'a başka muhabirin önerisi.
  const r = await mh.evaluate(async ([fs, proje, planId]) => {
    // Muhabirin kendi oturumuyla REST: kural plan belgesini okutmamalı.
    const ham = Object.keys(localStorage).find((k) => k.startsWith("firebase:authUser"));
    let token = null;
    for (const k of Object.keys(localStorage)) if (k.startsWith("firebase:authUser")) token = JSON.parse(localStorage.getItem(k))?.stsTokenManager?.accessToken;
    if (!token) {
      // Firebase Auth IndexedDB'de tutuyor olabilir.
      token = await new Promise((coz) => {
        const istek = indexedDB.open("firebaseLocalStorageDb");
        istek.onsuccess = () => {
          try {
            const t = istek.result.transaction("firebaseLocalStorage", "readonly").objectStore("firebaseLocalStorage").getAll();
            t.onsuccess = () => coz(t.result?.find((x) => x.fbase_key?.startsWith("firebase:authUser"))?.value?.stsTokenManager?.accessToken ?? null);
            t.onerror = () => coz(null);
          } catch { coz(null); }
        };
        istek.onerror = () => coz(null);
      });
    }
    if (!token) return { token: false, ham };
    const plan = await fetch(`${fs}/v1/projects/${proje}/databases/(default)/documents/planlar/${planId}`, { headers: { authorization: `Bearer ${token}` } });
    const liste = await fetch(`${fs}/v1/projects/${proje}/databases/(default)/documents/oneriler?pageSize=50`, { headers: { authorization: `Bearer ${token}` } });
    return { token: true, plan: plan.status, liste: liste.status };
  }, [FS, PROJE, plan.id]);
  dogrula("muhabirin oturumu bulundu", r.token, JSON.stringify(r));
  if (r.token) {
    dogrula("muhabir plan belgesini okuyamaz (kural)", r.plan === 403, String(r.plan));
    dogrula("muhabir bütün önerileri listeleyemez (kural)", r.liste === 403, String(r.liste));
  }
  await mh.goto(ADRES + `#/nextday/${plan.id}`);
  await mh.waitForTimeout(2500);
  const t = await mh.locator("main").innerText();
  dogrula("muhabirin ekranında planın gelişmeleri yok", !t.includes("اجتماع حكومي طارئ"), t.slice(0, 200));
});

dogrula("muhabirde permission-denied yok", yetkiHatasi("mh").length === 0, JSON.stringify(yetkiHatasi("mh").slice(0, 3)));
dogrula("planlamacılarda permission-denied yok", yetkiHatasi("pl").length + yetkiHatasi("pl2").length === 0, JSON.stringify([...yetkiHatasi("pl"), ...yetkiHatasi("pl2")].slice(0, 3)));
const sayfaHatalari = Object.entries(hatalar).flatMap(([k, l]) => l.filter((x) => !/permission|insufficient|Failed to load resource|ERR_INTERNET_DISCONNECTED|WebChannelConnection|offline/i.test(x)).map((x) => `${k}: ${x}`));
dogrula("sayfa hatası yok", sayfaHatalari.length === 0, JSON.stringify(sayfaHatalari.slice(0, 5)));

await tarayici.close();
console.log(`\n${gec} geçti, ${kal} kaldı`);
process.exit(kal ? 1 : 0);
