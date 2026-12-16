// Serbest belge dayanıklılık denemesi (kullanıcı: 3 planlamacı 20 dakika Weekly ile Next Day arasında geçişli serbest
// planda çalışsın, absürt şeyler dahil; tam uyumlu mu ölç, çelişkileri bul). Gerçek kipte (emülatör: auth 9099,
// firestore 8080; belgeler/gercek-kip.md) üç tarayıcı aynı planı ve haftayı açar; her biri kendi huyuyla rastgele
// senaryolar yürütür. Aralıklarla herkes durur ve ölçülür:
//   yakınsama   üç tarayıcıda aynı belge mi
//   kararlılık  kimse yazmazken belge kendi kendine değişiyor mu (eşitleyici salınımı)
//   birebir     serbestteki bağlı satır ve etiketler klasik çıktıda var mı, çıktının "YER /" satırları serbestte mi
//   çift bağ    aynı kayda bağlı iki satır
//   çift kayıt  aynı metinli iki gelişme / kalem (aynı satırdan iki kayıt)
//   hata        sayfa hatası, hata sınırı
// Süre SURE_DK (varsayılan 20), tohum TOHUM. Rapor ve hareket günlüğü RAPOR_DIZIN'e (varsayılan geçici dizin).
// Adlar ve metinler kurgusal.
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW ?? "playwright");

const ADRES = process.env.ADRES ?? "http://localhost:4173/";
const AUTH = "http://127.0.0.1:9099";
const FS = "http://127.0.0.1:8080";
const PROJE = "demo-trt";
const KURUCU = "adminplannersflow@gmail.com";
const SIFRE = "Deneme-12345";
const AYAR = { apiKey: "deneme", authDomain: "", projectId: PROJE, appId: "", emulator: { auth: AUTH, firestoreHost: "127.0.0.1", firestorePort: 8080 } };
// GORUNUM=hf ya da nd: yalnız o görünümde çalışılır (hedefli koşu).
const GORUNUMLER = process.env.GORUNUM ? [process.env.GORUNUM] : ["nd", "hf"];
const SURE = Number(process.env.SURE_DK ?? 20) * 60_000;
const OLCUM_ARASI = Number(process.env.OLCUM_SN ?? 180) * 1000;
const DIZIN = process.env.RAPOR_DIZIN ?? `${tmpdir()}/serbest-dayaniklilik`;
mkdirSync(DIZIN, { recursive: true });

// Tekrarlanabilir rastgelelik (ajan başına).
const rastgele = (tohum) => () => ((tohum = (tohum * 1103515245 + 12345) % 2147483648) / 2147483648);
const TOHUM = Number(process.env.TOHUM ?? 7);

const basla = Date.now();
const sn = () => ((Date.now() - basla) / 1000).toFixed(1);
const gunluk = [];
const yaz = (kim, ne, ek = "") => {
  const s = `[${sn()}] ${kim} ${ne}${ek ? " " + ek : ""}`;
  gunluk.push(s);
  if (process.env.AYRINTI) console.log(s);
};
const bulgular = [];
const bulgu = (tur, ayrinti) => {
  bulgular.push({ t: sn(), tur, ayrinti });
  console.log(`! [${sn()}] ${tur}: ${String(ayrinti).slice(0, 300)}`);
};

// --- Sunucu ---
const kayit = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=deneme`, {
  method: "POST", headers: { "content-type": "application/json" },
  body: JSON.stringify({ email: KURUCU, password: SIFRE, returnSecureToken: true }),
}).then((r) => r.json());
await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/projects/${PROJE}/accounts:update`, {
  method: "POST", headers: { "content-type": "application/json", authorization: "Bearer owner" },
  body: JSON.stringify({ localId: kayit.localId, emailVerified: true }),
});
const belgeler = async (kol) => {
  const r = await fetch(`${FS}/v1/projects/${PROJE}/databases/(default)/documents/${kol}?pageSize=1000`, { headers: { authorization: "Bearer owner" } }).then((x) => x.json());
  return (r.documents ?? []).filter((b) => !b.fields?.silindi?.booleanValue).map((b) => JSON.parse(b.fields?.j?.stringValue ?? "{}"));
};

// --- Tarayıcılar ---
// Sayfa hatası, konsol hatası (kayıt yazılamadı: depo/firebase.ts → yazilamadi) ve kayıt hatası olayı.
const izle = (p, ad) => {
  p.on("pageerror", (e) => { hatalar.push(`${ad}: ${e.message}`); bulgu("sayfa hatası", `${ad}: ${e.message}`); });
  p.on("console", (m) => {
    if (m.type() !== "error") return;
    const t = m.text() + " " + m.args().length;
    if (/Failed to load resource/.test(t)) return;
    bulgu("konsol hatası", `${ad}: ${t.slice(0, 300)}`);
  });
};
const tarayici = await chromium.launch();
const hatalar = [];
const AD = ["A", "B", "C"];
const ajanlar = [];
for (const [i, ad] of AD.entries()) {
  const c = await tarayici.newContext({ viewport: { width: 1280, height: 900 }, permissions: ["clipboard-read", "clipboard-write"] });
  // about:blank'te localStorage yasak (sayfa hatası sanılmasın).
  await c.addInitScript((a) => {
    try {
      localStorage.setItem("trt-planlama-firebase", a);
      localStorage.setItem("trt-planlama-nd-gorunum", "serbest");
      localStorage.setItem("trt-planlama-hf-gorunum", "serbest");
      localStorage.setItem("trt-planlama-dil", "tr");
    } catch {}
  }, JSON.stringify(AYAR));
  const p = await c.newPage();
  p.on("dialog", (d) => d.accept().catch(() => {}));
  izle(p, ad);
  ajanlar.push({ ad, c, p, r: rastgele(TOHUM * 31 + i), gorunum: "nd", sayac: 0, islem: 0, hata: 0 });
}
const gir = async (p) => {
  await p.goto(ADRES + "#/gercek-giris");
  await p.fill("[data-gg-eposta]", KURUCU);
  await p.fill("[data-gg-sifre]", SIFRE);
  await p.click("[data-gg-giris]");
  await p.waitForSelector("header.ust", { timeout: 60000 });
};
await gir(ajanlar[0].p);
let plan;
for (let i = 0; i < 40 && !plan; i++) {
  await ajanlar[0].p.waitForTimeout(1000);
  plan = (await belgeler("planlar")).find((x) => x.durum === "taslak");
}
if (!plan) throw new Error("yarının planı açılmadı");
// Hafta: Weekly listesinden "Yeni haftalık".
{
  const p = ajanlar[0].p;
  await p.goto(ADRES + "#/haftalik");
  await p.waitForTimeout(2000);
  await p.getByRole("button", { name: /Yeni haftalık/i }).click();
  await p.locator(".form-kutu .form-alt button").last().click();
  await p.waitForTimeout(3000);
}
let hafta;
for (let i = 0; i < 20 && !hafta; i++) {
  hafta = (await belgeler("haftalik"))[0];
  if (!hafta) await ajanlar[0].p.waitForTimeout(1000);
}
if (!hafta) throw new Error("hafta açılmadı");
for (const a of ajanlar.slice(1)) await gir(a.p);
const ROTA = { nd: `#/nextday/${plan.id}`, hf: `#/haftalik/${hafta.id}` };
console.log(`plan ${plan.id} (${plan.tarih}), hafta ${hafta.id} (${hafta.baslangic}); süre ${SURE / 60000} dk, ölçüm ${OLCUM_ARASI / 1000} sn`);

// --- Yardımcılar ---
const ED = "[data-sb-duzenleyici]";
const ac = async (a, g) => {
  a.gorunum = g;
  await a.p.goto("about:blank");
  await a.p.goto(ADRES + ROTA[g]);
  await a.p.waitForSelector(ED, { timeout: 30000 });
  await a.p.waitForTimeout(1500);
};
const sec = (a, l) => l[Math.floor(a.r() * l.length)];
const SEHIR = ["أنقرة", "إسطنبول", "بيروت", "غزة", "الخرطوم", "طهران", "القاهرة", "عمّان"];
const KONU = ["اجتماع طارئ", "مؤتمر صحفي", "زيارة رسمية", "قمة إقليمية", "تظاهرات", "انتخابات محلية", "تقرير اقتصادي", "حوار خاص"];
const metinUret = (a) => `${sec(a, SEHIR)} / ${sec(a, KONU)} ${a.ad}${++a.sayac}`;
const paragraflar = (a, sec_ = ":scope > p") => a.p.locator(ED).locator(sec_);
const rastgeleSatir = async (a, s = ":scope > p") => {
  const l = paragraflar(a, s);
  const n = await l.count();
  return n ? l.nth(Math.floor(a.r() * n)) : null;
};
const bitir = async (a) => {
  await a.p.keyboard.press("Escape").catch(() => {});
};
const sonaGit = async (a) => {
  await a.p.locator(ED).click({ position: { x: 10, y: 10 } }).catch(() => {});
  await a.p.keyboard.press("Control+End");
};

// --- Senaryolar ---
const S = {
  async yeniDosya(a) {
    await sonaGit(a);
    await a.p.keyboard.press("Enter");
    await a.p.keyboard.type(`ملف ${sec(a, KONU)} ${a.ad}${++a.sayac}`, { delay: 5 });
    await a.p.keyboard.press("Control+Alt+3");
    await a.p.keyboard.press("End");
    await a.p.keyboard.press("Enter");
    await a.p.keyboard.type(metinUret(a), { delay: 5 });
  },
  async gelismeYaz(a) {
    // Çoğunlukla bir dosyanın/başlığın altına (başlıksız satır bağlanmaz).
    const s = a.r() < 0.8 ? ((await rastgeleSatir(a, ":scope > h3 + p, :scope > p[data-bag^='g:'], :scope > p[data-bag^='kg:']")) ?? (await rastgeleSatir(a))) : await rastgeleSatir(a);
    if (!s) return S.yeniDosya(a);
    await s.click();
    await a.p.keyboard.press("End");
    await a.p.keyboard.press("Enter");
    await a.p.keyboard.type(metinUret(a), { delay: 5 });
  },
  async bagliDuzenle(a) {
    const s = await rastgeleSatir(a, ":scope > p[data-bag]:not([data-bag^='e:'])");
    if (!s) return S.gelismeYaz(a);
    await s.click();
    await a.p.keyboard.press("End");
    await a.p.keyboard.type(` تعديل${a.ad}${++a.sayac}`, { delay: 5 });
  },
  async satirSil(a) {
    const s = await rastgeleSatir(a);
    if (!s) return;
    await s.click({ clickCount: 3 });
    await a.p.keyboard.press("Backspace");
  },
  async kesYapistir(a) {
    const k = await rastgeleSatir(a, ":scope > p[data-bag]:not([data-bag^='e:'])");
    const h = await rastgeleSatir(a);
    if (!k || !h) return;
    await k.click({ clickCount: 3 });
    await a.p.keyboard.press("Control+x");
    await h.click();
    await a.p.keyboard.press("End");
    await a.p.keyboard.press("Enter");
    await a.p.keyboard.press("Control+v");
  },
  async kopyalaYapistir(a) {
    const k = await rastgeleSatir(a, ":scope > p[data-bag]");
    const h = await rastgeleSatir(a);
    if (!k || !h) return;
    await k.click({ clickCount: 3 });
    await a.p.keyboard.press("Control+c");
    await h.click();
    await a.p.keyboard.press("End");
    await a.p.keyboard.press("Enter");
    await a.p.keyboard.press("Control+v");
  },
  async geriAlFirtinasi(a) {
    await a.p.locator(ED).click({ position: { x: 10, y: 10 } }).catch(() => {});
    for (let i = 0; i < 12; i++) await a.p.keyboard.press("Control+z");
    for (let i = 0; i < 6; i++) await a.p.keyboard.press("Control+Shift+z");
  },
  async devMetin(a) {
    const s = await rastgeleSatir(a);
    if (!s) return;
    await s.click();
    await a.p.keyboard.press("End");
    await a.p.keyboard.press("Enter");
    await a.p.keyboard.insertText(`${sec(a, SEHIR)} / ` + "نص طويل جدا ".repeat(250));
  },
  async karisikYazi(a) {
    const s = await rastgeleSatir(a);
    if (!s) return;
    await s.click();
    await a.p.keyboard.press("End");
    await a.p.keyboard.press("Enter");
    await a.p.keyboard.insertText(sec(a, ["🔥🔥 / 💣 / 🚀", "English / mixed عربي 123 / ///", "/ / / /", "PKG PKG PKG", "المراسلون", "PKG PROPOSAL", "LIVE", "TBC", "<b>x</b> & \"quote\"", "   "]));
  },
  async ayniAdliDosya(a) {
    const h = await a.p.locator(ED).locator(":scope > h3").first().innerText().catch(() => "");
    if (!h) return S.yeniDosya(a);
    await sonaGit(a);
    await a.p.keyboard.press("Enter");
    await a.p.keyboard.type(h.trim(), { delay: 5 });
    await a.p.keyboard.press("Control+Alt+3");
    await a.p.keyboard.press("End");
    await a.p.keyboard.press("Enter");
    await a.p.keyboard.type(metinUret(a), { delay: 5 });
  },
  async pkgSatiri(a) {
    const s = await rastgeleSatir(a, ":scope > p[data-bag^='g:'], :scope > p[data-bag^='kg:']");
    if (s) {
      await s.click();
      await a.p.keyboard.press("End");
    } else await sonaGit(a);
    await a.p.keyboard.press("Enter");
    await a.p.keyboard.type(`${sec(a, SEHIR)} / تقرير ${sec(a, KONU)} ${a.ad}${++a.sayac} / مراسل تجريبي`, { delay: 5 });
    await bitir(a);
    await a.p.locator(ED).locator("h1, h2, h3, h4").first().click().catch(() => {});
    await a.p.waitForTimeout(2500);
    const onay = a.p.locator(`${ED} [data-sb-pkg-onayla]`);
    if ((await onay.count()) && a.r() < 0.8) await onay.first().click().catch(() => {});
  },
  async tumunuSil(a) {
    await a.p.locator(ED).click({ position: { x: 10, y: 10 } }).catch(() => {});
    await a.p.keyboard.press("Control+a");
    await a.p.keyboard.press("Delete");
    await a.p.waitForTimeout(400);
    // Çoğunlukla pişman olur.
    if (a.r() < 0.7) await a.p.keyboard.press("Control+z");
  },
  async bosSatirlar(a) {
    const s = await rastgeleSatir(a);
    if (!s) return;
    await s.click();
    for (let i = 0; i < 15; i++) await a.p.keyboard.press("Enter");
  },
  async sayfaKapat(a) {
    // Yazıp hemen kapatır (bekleyen yazı sayfa kapanırken gitmeli).
    await S.gelismeYaz(a);
    const g = a.gorunum;
    await a.p.close({ runBeforeUnload: true });
    a.p = await a.c.newPage();
    a.p.on("dialog", (d) => d.accept().catch(() => {}));
    izle(a.p, a.ad);
    await ac(a, g);
  },
  async agKes(a) {
    await a.c.setOffline(true);
    await S.gelismeYaz(a);
    await S.bagliDuzenle(a);
    await a.p.waitForTimeout(3000 + a.r() * 5000);
    await a.c.setOffline(false);
  },
  async hizliGecis(a) {
    for (let i = 0; i < 4; i++) {
      await a.p.goto(ADRES + ROTA[i % 2 ? "nd" : "hf"]);
      await a.p.waitForTimeout(300);
    }
    await ac(a, a.r() < 0.5 ? "nd" : "hf");
  },
  async komut(a) {
    await sonaGit(a);
    await a.p.keyboard.press("Enter");
    await a.p.keyboard.type("/pkg");
    await a.p.keyboard.press("Enter");
    await a.p.waitForTimeout(500);
    const strap = a.p.locator("dialog [data-kalem-strap]");
    if ((await strap.count()) && a.r() < 0.6) {
      await strap.fill(`تقرير من النموذج ${a.ad}${++a.sayac}`);
      await a.p.locator("dialog .form-alt button").last().click().catch(() => {});
    } else await a.p.keyboard.press("Escape");
  },
  async etiketiBoz(a) {
    // Türetilmiş satıra (المراسلون, PKG, slug) yazmak.
    const s = await rastgeleSatir(a, ":scope > [data-bag^='e:']");
    if (!s) return S.karisikYazi(a);
    await s.click();
    await a.p.keyboard.press("End");
    await a.p.keyboard.type(" ???", { delay: 5 });
  },
};
// Huylar: ağırlıklar.
const HUY = {
  A: { yeniDosya: 3, gelismeYaz: 8, bagliDuzenle: 5, pkgSatiri: 4, komut: 2, satirSil: 2, hizliGecis: 1, kopyalaYapistir: 1 },
  B: { karisikYazi: 4, devMetin: 2, tumunuSil: 1, bosSatirlar: 2, etiketiBoz: 3, ayniAdliDosya: 3, sayfaKapat: 2, agKes: 2, hizliGecis: 2, gelismeYaz: 3, geriAlFirtinasi: 2 },
  C: { kesYapistir: 5, bagliDuzenle: 6, geriAlFirtinasi: 3, satirSil: 3, kopyalaYapistir: 2, pkgSatiri: 2, gelismeYaz: 3, agKes: 1 },
};
const senaryoSec = (a) => {
  const l = Object.entries(HUY[a.ad]);
  let x = a.r() * l.reduce((t, [, w]) => t + w, 0);
  for (const [ad, w] of l) if ((x -= w) <= 0) return ad;
  return l[0][0];
};

// --- Ölçüm ---
/* İki belge metninin ilk ayrıldığı yer, iki yanıyla (satır kümesi aynı olsa da sıra ya da sayı farkı görünsün). */
const ayrilis = (x, y) => {
  const [a, b] = [x.split("\n"), y.split("\n")];
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const k = (l) => l.slice(Math.max(0, i - 1), i + 3).map((s) => s.slice(0, 60)).join(" / ");
  return `satır ${i} (${a.length}↔${b.length}): [${k(a)}] ≠ [${k(b)}]`;
};
let dur = false;
const bosta = new Set();
const metni = (p) =>
  p.evaluate((ED) => {
    const k = document.querySelector(ED)?.cloneNode(true);
    if (!k) return null;
    // İmleçler ve PKG satırının sonundaki aşama rozeti, paketi açma bağlantısı metin değil.
    k.querySelectorAll(".collaboration-carets__caret, .collaboration-carets__label, .sb-pkg-uc, .rozet, [data-sb-pkg-ac]").forEach((x) => x.remove());
    return [...k.children].map((x) => `${x.tagName}|${x.dataset.bag ?? ""}|${x.textContent.trim()}`).join("\n");
  }, ED);
const sade = (s) => s.replace(/[ً-ْـ]/g, "").replace(/\s+/g, " ").trim();
const olcumler = [];
const olc = async (n) => {
  const o = { n, t: sn() };
  for (const g of GORUNUMLER) {
    await Promise.all(ajanlar.map((a) => ac(a, g)));
    // Yakınsama: kimse yazmıyor; üç tarayıcı en çok 30 sn içinde aynı belgeye varmalı (gecikme ayrışma sayılmaz).
    let birlesme = -1;
    for (let t = 0; t < 30; t++) {
      const m = await Promise.all(ajanlar.map((a) => metni(a.p)));
      if (m.every((x) => x === m[0])) {
        birlesme = t;
        break;
      }
      await ajanlar[0].p.waitForTimeout(1000);
    }
    await ajanlar[0].p.waitForTimeout(3000);
    // Kararlılık: birleştikten sonra kimse yazmazken 10 sn içinde belge değişiyor mu.
    const ilk = await Promise.all(ajanlar.map((a) => metni(a.p)));
    await ajanlar[0].p.waitForTimeout(10000);
    const son = await Promise.all(ajanlar.map((a) => metni(a.p)));
    const oynak = son.filter((x, i) => x !== ilk[i]).length;
    if (oynak) {
      const i = son.findIndex((x, j) => x !== ilk[j]);
      const [x, y] = [ilk[i].split("\n"), son[i].split("\n")];
      const fark = x.filter((s) => !y.includes(s)).slice(0, 4).map((s) => "- " + s.slice(0, 70)).concat(y.filter((s) => !x.includes(s)).slice(0, 4).map((s) => "+ " + s.slice(0, 70)));
      bulgu("kararsızlık", `${g}: kimse yazmazken ${oynak} tarayıcıda belge değişti; ${AD[i]}: ${fark.join(" ‖ ") || ayrilis(ilk[i], son[i])}`);
    }
    // Yakınsama.
    const ayni = son.every((x) => x === son[0]);
    if (!ayni) {
      const [x, y] = [son[0].split("\n"), son.find((z) => z !== son[0]).split("\n")];
      const fark = x.filter((s) => !y.includes(s)).slice(0, 3).concat(y.filter((s) => !x.includes(s)).slice(0, 3));
      bulgu("yakınsamama", `${g}: 30 sn sonra da üç tarayıcı farklı belge; örnek fark: ${fark.map((s) => s.slice(0, 70)).join(" ‖ ") || ayrilis(x.join("\n"), y.join("\n"))}`);
    }
    // Çift bağ.
    const baglar = son[0].split("\n").map((s) => s.split("|")[1]).filter(Boolean);
    const cift = [...new Set(baglar.filter((b, i) => baglar.indexOf(b) !== i))];
    if (cift.length) bulgu("çift bağ", `${g}: ${cift.join(", ")}`);
    // Birebir: klasik çıktı.
    const p = ajanlar[0].p;
    await p.goto(ADRES + ROTA[g] + "/cikti");
    await p.waitForTimeout(3000);
    const cikti = (await p.locator("main").innerText().catch(() => "")).split("\n").map(sade).filter(Boolean);
    const satirlar = son[0].split("\n").map((s) => s.split("|"));
    const bagliMetin = satirlar.filter(([tag, bag, m]) => bag && m && tag === "P" && !bag.startsWith("e:sl")).map(([, bag, m]) => [bag, sade(m)]);
    const fazla = bagliMetin.filter(([, m]) => !cikti.includes(m));
    const sSade = new Set(satirlar.map(([, , m]) => sade(m ?? "")));
    const eksik = cikti.filter((x) => x.includes(" / ") && /[؀-ۿ]/.test(x) && !sSade.has(x) && !/مهمة|إجازة/.test(x));
    if (fazla.length) bulgu("birebir: serbestte var, klasikte yok", `${g}: ${fazla.slice(0, 4).map(([b, m]) => `${b}=${m.slice(0, 50)}`).join(" ‖ ")} (${fazla.length})`);
    if (eksik.length) bulgu("birebir: klasikte var, serbestte yok", `${g}: ${eksik.slice(0, 4).map((m) => m.slice(0, 60)).join(" ‖ ")} (${eksik.length})`);
    // Sunucudaki belgenin boyutu (Firestore belgesi en çok 1 MiB).
    const sb = await fetch(`${FS}/v1/projects/${PROJE}/databases/(default)/documents/serbestBelgeler?pageSize=50`, { headers: { authorization: "Bearer owner" } }).then((x) => x.json());
    const boyut = Math.max(0, ...(sb.documents ?? []).filter((x) => (x.fields?.j?.stringValue ?? "").includes(g === "nd" ? plan.id : hafta.id)).map((x) => (x.fields?.j?.stringValue ?? "").length));
    if (boyut > 700_000) bulgu("belge büyük", `${g}: ${boyut} bayt`);
    o[g] = { birlesme_sn: birlesme, boyut, satir: satirlar.length, bagli: bagliMetin.length, oynak, ayni, cift: cift.length, fazla: fazla.length, eksik: eksik.length, ciktiSatir: cikti.length };
  }
  // Çift kayıt: aynı metinli iki gelişme ya da kalem.
  const gs = (await belgeler("gelismeler")).filter((x) => x.planId === plan.id);
  const gm = gs.map((x) => sade(x.metin ?? ""));
  const gCift = [...new Set(gm.filter((m, i) => m && gm.indexOf(m) !== i))];
  if (gCift.length) bulgu("çift gelişme kaydı", gCift.slice(0, 3).join(" ‖ "));
  const h = (await belgeler("haftalik")).find((x) => x.id === hafta.id);
  const km = (h?.kalemler ?? []).map((x) => sade(`${x.metin}|${x.paketBasligi ?? ""}`));
  const kCift = [...new Set(km.filter((m, i) => m !== "|" && km.indexOf(m) !== i))];
  if (kCift.length) bulgu("çift kalem kaydı", kCift.slice(0, 3).join(" ‖ "));
  o.kayit = { gelisme: gs.length, kalem: h?.kalemler?.length ?? 0, paket: (await belgeler("paketler")).filter((x) => x.planId === plan.id).length, baslik: (await belgeler("basliklar")).length };
  olcumler.push(o);
  console.log(`ölçüm ${n} [${o.t}s] nd ${JSON.stringify(o.nd)} hf ${JSON.stringify(o.hf)} kayıt ${JSON.stringify(o.kayit)}`);
};

// --- Hazırlık: iki görünümde de başlık ve gelişmeler (boş plan ve hafta) ---
for (const g of GORUNUMLER) {
  const a = ajanlar[0];
  await ac(a, g);
  for (let i = 0; i < 3; i++) await S.yeniDosya(a);
  await bitir(a);
  await a.p.locator(ED).locator("h1, h2, h4").first().click().catch(() => {});
  await a.p.waitForTimeout(4000);
  yaz("A", `hazırlık ${g}`);
}

// --- Çalışma ---
const ajanDongusu = async (a) => {
  await ac(a, sec(a, GORUNUMLER));
  while (Date.now() - basla < SURE) {
    if (dur) {
      bosta.add(a.ad);
      while (dur) await new Promise((r) => setTimeout(r, 300));
      bosta.delete(a.ad);
      await ac(a, a.gorunum);
    }
    try {
      if (GORUNUMLER.length > 1 && a.r() < 0.15) await ac(a, a.gorunum === "nd" ? "hf" : "nd");
      const s = senaryoSec(a);
      yaz(a.ad, `${a.gorunum}:${s}`);
      await S[s](a);
      await bitir(a);
      a.islem++;
      await a.p.waitForTimeout(300 + a.r() * 2200);
    } catch (e) {
      a.hata++;
      yaz(a.ad, "senaryo takıldı", String(e.message).split("\n")[0]);
      await a.c.setOffline(false).catch(() => {});
      await ac(a, a.gorunum).catch(() => {});
    }
  }
  bosta.add(a.ad);
};
// Ortak saldırı: aralıklarla üçü aynı anda aynı bağlı satıra yazar.
const hucum = async () => {
  while (Date.now() - basla < SURE) {
    await new Promise((r) => setTimeout(r, 70_000));
    if (dur || Date.now() - basla > SURE) continue;
    const g = sec(ajanlar[0], GORUNUMLER);
    yaz("*", `ortak saldırı ${g}`);
    dur = true;
    while (bosta.size < 3) await new Promise((r) => setTimeout(r, 300));
    await Promise.all(ajanlar.map((a) => ac(a, g)));
    const bag = await ajanlar[0].p.locator(`${ED} > p[data-bag]:not([data-bag^='e:'])`).first().getAttribute("data-bag").catch(() => null);
    if (bag)
      await Promise.all(
        ajanlar.map(async (a) => {
          await a.p.locator(`${ED} > p[data-bag="${bag}"]`).click().catch(() => {});
          await a.p.keyboard.press("End");
          await a.p.keyboard.type(` معا${a.ad}`, { delay: 30 });
          await bitir(a);
        }),
      );
    await ajanlar[0].p.waitForTimeout(6000);
    const m = await Promise.all(ajanlar.map((a) => a.p.locator(`${ED} > p[data-bag="${bag}"]`).innerText().catch(() => "")));
    const hepsi = m.every((x) => ["A", "B", "C"].every((k) => x.includes(`معا${k}`)));
    if (bag && !hepsi) bulgu("ortak saldırıda yazı kaybı", `${g} ${bag}: ${m.map((x) => x.slice(-40)).join(" ‖ ")}`);
    dur = false;
  }
};
const olcumDongusu = async () => {
  let n = 0;
  while (Date.now() - basla < SURE) {
    await new Promise((r) => setTimeout(r, OLCUM_ARASI));
    if (Date.now() - basla > SURE) break;
    while (dur) await new Promise((r) => setTimeout(r, 300));
    dur = true;
    while (bosta.size < 3) await new Promise((r) => setTimeout(r, 300));
    await olc(++n).catch((e) => bulgu("ölçüm takıldı", e.message));
    dur = false;
  }
};
await Promise.all([...ajanlar.map(ajanDongusu), hucum(), olcumDongusu()]);
// Son ölçüm: herkes durmuş, yazılar oturmuş.
await ajanlar[0].p.waitForTimeout(5000);
await olc("son").catch((e) => bulgu("ölçüm takıldı", e.message));

const ozet = {
  sure_dk: SURE / 60000,
  tohum: TOHUM,
  islem: Object.fromEntries(ajanlar.map((a) => [a.ad, { islem: a.islem, takilan: a.hata }])),
  olcumler,
  bulgular,
  turler: bulgular.reduce((t, x) => ({ ...t, [x.tur]: (t[x.tur] ?? 0) + 1 }), {}),
};
writeFileSync(`${DIZIN}/ozet.json`, JSON.stringify(ozet, null, 2));
writeFileSync(`${DIZIN}/gunluk.txt`, gunluk.join("\n"));
console.log(`\nişlem: ${JSON.stringify(ozet.islem)}`);
console.log(`bulgu türleri: ${JSON.stringify(ozet.turler)}`);
console.log(`rapor: ${DIZIN}/ozet.json, günlük: ${DIZIN}/gunluk.txt`);
await tarayici.close();
process.exit(0);
