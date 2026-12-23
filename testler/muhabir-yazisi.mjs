// Dış muhabirin yapabildiği her işlem gerçek kipte gerçekten yazılıyor mu (kullanıcı: muhabir "تعذّر حفظ التغيير"
// uyarısı gönderdi). Programın kendi eylemleri, muhabirin gördüğü kayıtla çalıştırılır; çıkan yazışlar depodaki
// Firestore kuralına, muhabirin kimliğiyle gönderilir. Reddedilen her yazış burada kırmızı.
// Kökten, emülatör açıkken: KT=<@firebase/rules-unit-testing kurulu klasör> node testler/muhabir-yazisi.mjs
// (kurulum belgeler/gercek-kip.md). Adlar ve kayıtlar örnek veriden, kurgusal.
import { createRequire } from "node:module";
import fs from "node:fs";
import { createServer } from "vite";
const iste = createRequire((process.env.KT ?? "/tmp/kt") + "/x.js");
const { initializeTestEnvironment } = iste("@firebase/rules-unit-testing");
const { doc, setDoc, writeBatch, runTransaction, serverTimestamp, collection, setLogLevel } = iste("firebase/firestore");
setLogLevel("silent");

const bos = () => {};
const depo = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: () => null, length: 0, clear: () => m.clear() }; };
globalThis.localStorage = depo();
globalThis.localStorage.setItem("trt-planlama-dil", "ar");
globalThis.sessionStorage = depo();
const taklit = () => new Proxy(function () {}, { get: (h, k) => (k === Symbol.toPrimitive ? () => "" : k in h ? h[k] : (h[k] = taklit())), apply: () => taklit() });
globalThis.document = taklit();
globalThis.window = globalThis;
globalThis.addEventListener = bos;
globalThis.removeEventListener = bos;
globalThis.history = taklit();
globalThis.matchMedia = () => ({ matches: false, addEventListener: bos, removeEventListener: bos });
globalThis.location = { hash: "", search: "", href: "http://localhost/", origin: "http://localhost", pathname: "/" };
const sunucu = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const V = await sunucu.ssrLoadModule("/src/veri.ts");
V.ornekVeriyiTak(await sunucu.ssrLoadModule("/src/ornekParcasi.ts"));
const E = await sunucu.ssrLoadModule("/src/eylemler.ts");
const F = await sunucu.ssrLoadModule("/src/depo/fark.ts");
const U = await sunucu.ssrLoadModule("/src/uretim.ts");
const A = await sunucu.ssrLoadModule("/src/akis.ts");
const Y = await sunucu.ssrLoadModule("/src/yetki.ts");
const { ORNEK } = await sunucu.ssrLoadModule("/src/ornek.ts");

const env = await initializeTestEnvironment({ projectId: "demo-trt", firestore: { rules: fs.readFileSync(new URL("../firestore.rules", import.meta.url), "utf8"), host: "127.0.0.1", port: 8080 } });
await env.clearFirestore();

/* Muhabirin tarayıcısındaki kayıt: yalnız erişim listesinde adı geçen belgeler (depo/firebase.ts → kısıtlı dinleme). */
const gorunum = (d, uid) => {
  const y = { ...d };
  for (const alan of F.DIZI_ALANLARI) {
    const l = d[alan] ?? [];
    if (alan === "kisiler") y[alan] = l.filter((k) => k.id === uid || !F.kisitliJson(JSON.stringify(k)));
    else if (alan === "yapilar" || alan === "sehirler") y[alan] = l;
    else if (F.KISITLI_OKUR.includes(alan)) y[alan] = l.filter((o) => F.erisimListesi(alan, o, d).includes(uid));
    else y[alan] = [];
  }
  for (const alan of F.HARITA_ALANLARI) y[alan] = Object.fromEntries(Object.entries(d[alan] ?? {}).filter(([k]) => k === uid || k.startsWith(uid + ":")));
  return y;
};
const tamYaz = async (d, alanlar) =>
  env.withSecurityRulesDisabled(async (c) => {
    const db = c.firestore();
    let b = writeBatch(db), n = 0;
    for (const alan of alanlar) {
      let s = 0;
      for (const o of d[alan] ?? []) {
        b.set(doc(db, alan, F.belgeKimligi(o.id)), F.ogeBelgesi(alan, o, s++, d));
        if (++n % 400 === 0) { await b.commit(); b = writeBatch(db); }
      }
    }
    await b.commit();
  });

let gec = 0, kal = 0;
const sonuclar = [];
const KISI = process.env.KISI ?? "mu1";
let D; // tam kayıt
/* ONCEKI=1: muhabirin hesaba bağlanmadan önceki kaydı silinmiş, önceki kimliği duruyor (gerçekte hesaplı muhabirlerin hepsi böyle). */
const ONCEKI = process.env.ONCEKI ? "eski-kimlik-0001" : "";
const kur = async (degistir = (d) => d) => {
  D = degistir(ORNEK());
  if (ONCEKI) D = { ...D, kisiler: D.kisiler.map((k) => (k.id === KISI ? { ...k, oncekiKimlik: ONCEKI } : k)) };
  await tamYaz(D, ["kisiler", ...F.KISITLI_OKUR]);
};
const db = (uid) => env.authenticatedContext(uid, { email: uid + "@kurgu.example", email_verified: true }).firestore();

/* Eylemi muhabirin kaydıyla çalıştırır, farkı firebase.ts → yaz gibi gönderir. */
const dene = async (ad, is, { uid = KISI, bekle = true } = {}) => {
  const once = gorunum(D, uid);
  V.kaydet(once);
  const eski = V.getir();
  const ben = eski.kisiler.find((k) => k.id === uid);
  let donus;
  try { donus = is(ben, eski); } catch (e) { kal++; console.log("✗", ad, "eylem hata:", String(e).split("\n")[0]); return; }
  const yeni = V.getir();
  if (donus === false || donus === null || donus === undefined && yeni === eski) { kal++; console.log("✗", ad, "eylem yazmadı (dönüş " + donus + ")"); return; }
  const siralar = {};
  for (const alan of [...F.DIZI_ALANLARI, F.PLAN_BASLIKLARI]) siralar[alan] = new Map((eski[alan] ?? []).map((o, i) => [o.id, i]));
  const { islemler } = F.farkCikar(F.depoHali(eski), F.depoHali(yeni), siralar, false);
  if (!islemler.length) { kal++; console.log("✗", ad, "yazış çıkmadı"); return; }
  const c = db(uid);
  const birlesen = islemler.filter((i) => i.tur === "yaz" && F.BIRLESEN_ALANLAR.includes(i.koleksiyon));
  const toplu = islemler.filter((i) => !birlesen.includes(i));
  const red = [];
  for (const i of birlesen) {
    const ref = doc(c, i.koleksiyon, i.id);
    const veri = { ...i.veri, z: serverTimestamp() };
    await runTransaction(c, async (tx) => { await tx.get(ref); tx.set(ref, veri); }).catch(() => setDoc(ref, veri).catch((e) => red.push([i, e])));
  }
  if (toplu.length) {
    const b = writeBatch(c);
    for (const i of toplu) {
      const ref = doc(c, i.koleksiyon, i.id);
      if (F.farkAlaniMi(i.koleksiyon)) b.set(ref, i.tur === "sil" ? { silindi: true, z: serverTimestamp(), ...(i.m ? { m: i.m } : {}) } : { ...i.veri, z: serverTimestamp() });
      else if (i.tur === "sil") b.delete(ref);
      else b.set(ref, i.veri);
    }
    await b.commit().catch((e) => red.push([{ koleksiyon: "toplu", id: toplu.map((i) => i.koleksiyon + "/" + (i.tur === "sil" ? "sil" : "yaz")).join(" ") }, e]));
  }
  const tamam = !red.length === bekle;
  tamam ? gec++ : kal++;
  console.log(tamam ? "✓" : "✗", ad, "·", islemler.map((i) => i.koleksiyon).join(","), red.map(([i, e]) => `→ RED ${i.koleksiyon}/${i.id}: ${String(e.message ?? e).slice(0, 260)}`).join(" "));
  // Emülatördeki belgeler sonraki denemeye temiz kalsın.
  await env.withSecurityRulesDisabled(async (k) => {
    const kd = k.firestore();
    const b = writeBatch(kd);
    for (const i of islemler) {
      const alan = i.koleksiyon;
      const o = Array.isArray(D[alan]) ? D[alan].find((x) => F.belgeKimligi(x.id) === i.id) : undefined;
      if (o) b.set(doc(kd, alan, i.id), F.ogeBelgesi(alan, o, 0, D));
      else b.delete(doc(kd, alan, i.id));
    }
    await b.commit();
  });
};
export { V, E, F, U, A, Y, ORNEK, kur, dene, KISI, sunucu, env };

const YARIN = new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10);
const uzun = "تفاصيل كافية عن التطور الميداني لتجاوز الحد الأدنى من الحروف المطلوبة في النموذج";
const girdi = (ek = {}) => ({ haberBasligi: "عنوان الخبر التجريبي للمراسل", paketBasligi: "عنوان التقرير التجريبي للمراسل", gelisme: uzun, ulke: "filistin", tur: "haber", bicim: "pkg", sahaGerekli: false, kanal: "sistem", hedefTarih: YARIN, ...ek });
const oneriEk = (d, ek) => ({ ...d, oneriler: [{ id: "on-t", muhabirId: KISI, ulke: "filistin", haberBasligi: "خبر", gelisme: uzun, paketBasligi: "عنوان التقرير التجريبي", tur: "haber", bicim: "pkg", sahaGerekli: false, zaman: "2026-12-20T10:00:00.000Z", kanal: "sistem", hedefTarih: YARIN, durum: "yeni", ...ek }, ...d.oneriler] });
const paketEk = (d, ek) => ({ ...d, paketler: [{ id: "pk-t", kod: "TRT-AR-2026-9999", baslik: "عنوان التقرير", sehir: "gazze", muhabirId: KISI, aciklama: uzun, tur: "haber", bicim: "pkg", durum: "onaylandi", sahaGerekli: false, notlar: [], olusturma: "2026-12-20T10:00:00.000Z", guncelleme: "2026-12-20T10:00:00.000Z", ...ek }, ...d.paketler] });

if (process.argv[1]?.endsWith("muhabir-yazisi.mjs")) {
  await kur();
  // Öneri
  await dene("öneri gönder", (b) => E.oneriGonder(b, girdi()));
  await dene("öneri: masraf, bağlantı, program", (b, d) => E.oneriGonder(b, girdi({ masraflar: [{ tur: "ulasim", tutar: 40, para: "USD", aciklama: "سيارة" }], baglantilar: ["https://kurgu.example/a"], programAdaylari: (d.programlar ?? []).map((x) => x.id) })));
  await dene("öneri: metin iki noktayla başlıyor", (b) => E.oneriGonder(b, girdi({ gelisme: ": " + uzun })));
  await dene("öneri: metin boşluk ve iki noktayla başlıyor", (b) => E.oneriGonder(b, girdi({ paketBasligi: " : عنوان التقرير التجريبي للمراسل" })));
  await dene("öneri: tırnak, ters bölü, satır, sekme", (b) => E.oneriGonder(b, girdi({ gelisme: 'قال: "نص" \\ \n\t : ' + uzun + ' "durum": "tamamlandi" \\' })));
  await dene("öneri: denetim karakteri ve yarım emoji", (b) => E.oneriGonder(b, girdi({ gelisme: uzun + "\u000b\u0007 \ud83d" })));
  await dene("öneri: takip", (b) => E.oneriGonder(b, girdi({ bicim: "takip", tur: "haber" })));
  await dene("öneri: saha görevi", (b) => E.oneriGonder(b, girdi({ saha: { mekan: "الخليل", uzaklikKm: 40, baslangic: YARIN, bitis: YARIN, paketler: Array.from({ length: 4 }, (_, i) => ({ strap: "عنوان التقرير الميداني رقم " + (i + 1), gelisme: uzun })) } })));
  await dene("takip ekle", (b) => E.takipKaydet(b, { konu: "متابعة تجريبية", tur: "olay" }));
  for (const [durum, ad] of [["yeni", "yeni"], ["degerlendiriliyor", "değerlendirilen"], ["planaEklendi", "plandaki"], ["sonra", "sonraya kalan"]]) {
    await kur((d) => oneriEk(d, { durum }));
    await dene(`öneri düzenle (${ad})`, (b, d) => (Y.oneriDuzenleyebilir(b, d.oneriler.find((o) => o.id === "on-t"), d) ? E.oneriDuzenle(b, "on-t", girdi({ gelisme: uzun + " تعديل" })) : (E.mesajGonder(b, { oneriId: "on-t" }, "رسالة"))));
    await dene(`öneri mesajı (${ad})`, (b) => E.mesajGonder(b, { oneriId: "on-t" }, "رسالة تجريبية"));
  }
  await kur((d) => oneriEk(d, { durum: "yeni" }));
  await dene("öneri geri çek", (b) => E.oneriGeriCek(b, "on-t"));
  await dene("öneri mesajında @anma", (b, d) => E.mesajGonder(b, { oneriId: "on-t" }, "@" + d.kisiler.find((k) => k.id === "pl1").ad.ar + " مرحبا"));
  await kur((d) => oneriEk(d, { durum: "duzeltme", duzeltmeNotu: "عدّل" }));
  await dene("düzeltip yeniden gönder", (b) => E.oneriYenidenGonder(b, "on-t", girdi()));
  await kur((d) => oneriEk(d, { durum: "teklif", yon: "muhabire", giren: "pl1" }));
  await dene("teklifi kabul et", (b) => E.teklifiKabulEt(b, "on-t"));
  await kur((d) => oneriEk(d, { durum: "takip", bicim: "takip", takipTuru: "olay" }));
  await dene("takip satırı ekle", (b) => E.takipSatiriEkle(b, "on-t", "تطور جديد"));
  await dene("takibi öneriye çevir", (b) => E.takipOneriyeCevir(b, "on-t", { paketBasligi: "عنوان التقرير", bicim: "pkg", hedefTarih: YARIN }));
  await kur((d) => oneriEk(d, { durum: "planaEklendi", saha: { mekan: "الخليل", baslangic: YARIN, bitis: YARIN, paketler: Array.from({ length: 4 }, (_, i) => ({ strap: "عنوان " + i, gelisme: uzun, ...(i === 1 && { istek: { not: "حدّث", kisiId: "pl1", zaman: "2026-12-21T10:00:00.000Z" } }) })) } }));
  await dene("saha paketini güncelle", (b) => E.sahaPaketiKaydet(b, "on-t", 1, { strap: "عنوان محدّث للتقرير الميداني", gelisme: uzun }));
  // Paket
  await kur((d) => paketEk(d, {}));
  await dene("paket: yapıldı", (b) => E.paketIsaretle(b, "pk-t", "yapildi"));
  await dene("paket: yapılmadı", (b) => E.paketIsaretle(b, "pk-t", "yapilmadi", "تعذر التصوير", "muhabir"));
  await dene("paket: ertelendi", (b) => E.paketIsaretle(b, "pk-t", "yapilmadi", "تأجل", "ertelendi", YARIN));
  await dene("paket: masraf ekle", (b) => E.masrafEkle(b, "pk-t", { tur: "ulasim", tutar: 40, para: "USD" }));
  await dene("paket yazışması", (b) => E.mesajGonder(b, { paketId: "pk-t" }, "رسالة"));
  await dene("paket yazışmasına video linki", (b) => E.mesajGonder(b, { paketId: "pk-t" }, "الفيديو https://we.tl/t-kurgu123"));
  await kur((d) => paketEk(d, { masraflar: [{ id: "m1", tur: "ulasim", tutar: 40, para: "USD", aciklama: "سيارة [ذهاب]", kisiId: KISI, zaman: "z" }] }));
  await dene("paket: masraf sil", (b) => E.masrafSil(b, "pk-t", "m1"));
  await kur((d) => paketEk(d, { durum: "tamamlandi" }));
  await dene("bitmiş pakete yazışmadan video", (b) => E.mesajGonder(b, { paketId: "pk-t" }, "https://we.tl/t-kurgu124"));
  for (const sb of U.uretimSablonlari?.(D) ?? []) {
    for (const adim of ["metin", "video"]) {
      const uretim = { sablon: sb.id, yol: sb.yol, parca: sb.parca };
      const p = { durum: "uretimde", tur: "haber", uretim, adim };
      const yol = A.uretimYolu({ ...p });
      if (!yol.includes(adim)) continue;
      await kur((d) => paketEk(d, p));
      const pk = D.paketler[0];
      if (adim === "metin" && A.parcaliMi(pk)) {
        await dene(`üretim ${sb.id}: parça gönder`, (b) => E.parcaGonder(b, "pk-t", { ad: "intro", metin: "نص المقدمة", tur: "intro" }));
        const parcalar = [{ id: "a", ad: "intro", metin: "نص", asama: "tamam" }, { id: "b", ad: "stand", metin: "نص", asama: "tamam", tur: "stand" }, { id: "g", ad: "gfx", metin: "نص", asama: "tamam", tur: "gfx" }, { id: "t", ad: "metin", metin: "نص", asama: "tamam", tur: "metin" }];
        await kur((d) => paketEk(d, { ...p, parcalar }));
        await dene(`üretim ${sb.id}: parçalı metinde video gönder (sonraki ${A.sonrakiAdim(pk)})`, (b) => E.adimIlerle(b, "pk-t", { video: "https://we.tl/t-kurgu125" }));
      } else if (adim === "metin") await dene(`üretim ${sb.id}: metin gönder`, (b) => E.adimIlerle(b, "pk-t", { metin: "نص التقرير" }));
      else await dene(`üretim ${sb.id}: video gönder (sonraki ${A.sonrakiAdim(pk)})`, (b) => E.adimIlerle(b, "pk-t", { video: "https://we.tl/t-kurgu126" }));
    }
  }
  // Kurumun en çok kullandığı şablon: editoryal, dil ve video kontrolü atlanıyor; muhabirin videosu paketi teslim eder.
  const atla = { gorev: "planlama", editoryal: "atla", dil: "atla", grafik: "grafik", video: "atla", yukleme: "atla", yayin: "planlama" };
  for (const parca of [{}, { stand: true, gfx: true }]) {
    const tamam = [{ id: "a", ad: "المقدمة", metin: "نص", asama: "tamam", tur: "intro", ilk: "نص" }, { id: "t", ad: "النص", metin: "نص", asama: "tamam", tur: "metin", ilk: "نص" }, ...(parca.stand ? [{ id: "b", ad: "ستاند", metin: "نص", asama: "tamam", tur: "stand" }, { id: "g", ad: "gfx", metin: "نص", asama: "tamam", tur: "gfx" }] : [])];
    await kur((d) => paketEk(d, { durum: "uretimde", adim: "metin", uretim: { sablon: "usablon1", yol: atla, parca }, parcalar: tamam.slice(0, -1) }));
    await dene(`kontrolsüz yol${parca.stand ? " (stand, gfx)" : ""}: son parça`, (b) => E.parcaGonder(b, "pk-t", { ad: "النص", metin: "نص التقرير", tur: parca.stand ? "gfx" : "metin" }));
    await kur((d) => paketEk(d, { durum: "uretimde", adim: "metin", uretim: { sablon: "usablon1", yol: atla, parca }, parcalar: tamam }));
    await dene(`kontrolsüz yol${parca.stand ? " (stand, gfx)" : ""}: video`, (b) => E.adimIlerle(b, "pk-t", { video: "https://we.tl/t-kurgu127" }));
  }
  // Balonsuz eski akış: metin ve video durakları.
  for (const tur of ["haber", "feature", "ekonomi", "program", "spor"])
    for (const adim of ["metin", "video"]) {
      const p = { durum: "uretimde", tur, adim };
      if (!A.uretimYolu(p).includes(adim)) continue;
      await kur((d) => paketEk(d, p));
      await dene(`eski akış ${tur}: ${adim} (sonraki ${A.sonrakiAdim(D.paketler[0])})`, (b) => (A.parcaliMi(D.paketler[0]) && adim === "metin" ? E.parcaGonder(b, "pk-t", { ad: "intro", metin: "نص" }) : E.adimIlerle(b, "pk-t", adim === "metin" ? { metin: "نص" } : { video: "https://we.tl/t-kurgu128" })));
    }
  // Özel yayın içeriği: başladım, teslim. Masanın takibindeki ve plansız görevdeki paket.
  await kur((d) => paketEk(d, { tur: "ozel", ozelId: d.ozel[0].id, ozelKaynak: "dis", ozelAd: "تغطية" }));
  if (Y.paketGorebilir(D.kisiler.find((k) => k.id === KISI), D.paketler[0], D)) {
    await dene("özel yayın: başladım", (b) => E.ozelPaketBasladi(b, "pk-t"));
    await dene("özel yayın: teslim", (b) => E.paketTamamla(b, "pk-t"));
  }
  await kur((d) => paketEk(d, { tur: "ekonomi", masaTakibi: "ekonomi", gorev: { veren: "pl1", zaman: "2026-12-20T10:00:00.000Z" }, sonTarih: YARIN }));
  await dene("masa takibi: yapıldı", (b) => E.paketIsaretle(b, "pk-t", "yapildi"));
  await kur((d) => paketEk(d, { gorev: { veren: "pl1", zaman: "2026-12-20T10:00:00.000Z" }, sonTarih: YARIN }));
  await dene("plansız görev: yapıldı", (b) => E.paketIsaretle(b, "pk-t", "yapildi"));
  // Fikra, anma, tepki
  const fikra = (d) => ({ ...oneriEk(d, {}), fikralar: [{ id: "fk-t", kisiId: KISI, yazanId: "pl1", zaman: "2026-12-22T10:00:00.000Z", bitis: "2099-01-01T00:00:00.000Z", baslik: "فكرة" }], bahsetmeler: [{ id: "bh-t", kisiId: KISI, yazanId: "pl1", zaman: "2026-12-22T10:00:00.000Z", metin: "@", yol: "#/" }], mesajlar: [{ id: "ms-t", oneriId: "on-t", kisiId: "pl1", metin: "مرحبا", zaman: "2026-12-22T10:00:00.000Z" }], dogrudanMesajlar: [{ id: "dm-t", kisiId: "pl1", kime: KISI, metin: "مرحبا", zaman: "2026-12-22T10:00:00.000Z" }] });
  await kur(fikra);
  await dene("fikra: geçti", (b) => E.fikraCevapla(b, "fk-t", "gec"));
  await dene("fikra: takibe", (b) => E.fikraCevapla(b, "fk-t", "takip"));
  await dene("anma görüldü", (b) => E.bahsetmeGoruldu(b, "bh-t"));
  await dene("mesaja tepki", (b) => E.mesajTepkisi(b, "ms-t", "👍"));
  await dene("yazışma okundu", (b) => (E.mesajOkundu(b, "o:on-t", "2026-12-23T10:00:00.000Z"), true));
  await dene("yazışma kapat", (b) => E.mesajKonusuKapat(b, "o:on-t", "2026-12-23T10:00:00.000Z"));
  await dene("kişiye mesaj görüldü", (b) => (E.dmOkundu(b, "pl1", "2026-12-23T10:00:00.000Z"), true));
  // Kişisel
  await kur();
  await dene("profil: yeni şehir", (b) => E.profilGuncelle(b, b.id, { ad: b.ad, telefon: "0100" }, { ar: "مدينة تجريبية", tr: "Deneme", en: "Test", ulke: "irak" }));
  await dene("çalışma günleri", (b) => E.kisiCalismaGunleri(b, b.id, [1, 2, 3]));
  await dene("bildirim tercihi", (b) => E.bildirimTercihiKaydet(b, "videoGeldi", "zil", false));
  await dene("profil kaydet", (b) => E.profilGuncelle(b, b.id, { ad: b.ad, telefon: "0100", eposta: b.eposta, kisiselEposta: b.kisiselEposta, sehir: b.sehir, diller: b.diller, uzmanlik: b.uzmanlik, bicimler: b.bicimler }));
  await dene("kişiye mesaj", (b) => E.dogrudanMesajGonder(b, "pl1", "مرحبا"));
  await dene("bildirimleri oku", (b) => (E.bildirimleriOku(b), true));
  await dene("kısayollar", (b) => (E.kisayollariKaydet(b, ["paketler"]), true));
  await dene("kullanım izi", (b) => (E.kullanimYaz(b, "apk", "telefon"), true));
  console.log(`\n${gec} geçti, ${kal} kaldı`);
  await env.cleanup();
  await sunucu.close();
  process.exit(kal ? 1 : 0);
}
