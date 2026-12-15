// WhatsApp botunun Firestore katmanı (whatsapp/cikis.js) emülatörde, gerçek giriş akışıyla: bot hesabı auth
// emülatöründe açılır, kimliği ayar/whatsapp'a yazılır. Kaynakta süzgeç (izlenen grup, "yalnız kayıtlı"
// kapsamı, özelde kayıtlı numara), aynı mesajın tek belge olması, durum yazışı ve saklama silmesi.
// Çalıştırma: emülatör klasöründe cikis.js testler/'in yanına kopyalanır;
//   firebase emulators:exec --only firestore,auth --project demo-trt "node testler/whatsapp-bot.mjs"
import { initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { doc, setDoc, getDoc, getDocs, collection, Timestamp } from "firebase/firestore";
import { initializeApp } from "firebase/app";
import { getAuth, connectAuthEmulator, createUserWithEmailAndPassword } from "firebase/auth";
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { baglan, numaraOzeti, belgeKimligi, istanbulGunu } = require("./cikis.js");

const env = await initializeTestEnvironment({ projectId: "demo-trt", firestore: { rules: fs.readFileSync(new URL("../firestore.rules", import.meta.url), "utf8"), host: "127.0.0.1", port: 8080 } });
let gec = 0, kal = 0;
const ok = (k, m) => (k ? gec++ : (kal++, console.log("✗ " + m)));
const FB = { apiKey: "demo-anahtar", projectId: "demo-trt", authDomain: "demo-trt.firebaseapp.com", appId: "demo" };

// Bot hesabı (tam yöneticinin "Bot hesabı oluştur"u gibi): ayrı bir hesap, kişi kaydı yok.
const kurucu = initializeApp(FB, "kurucu");
const ka = getAuth(kurucu);
connectAuthEmulator(ka, "http://127.0.0.1:9099", { disableWarnings: true });
const EPOSTA = "whatsapp-bot-deneme@bot.plannersflow.net", SIFRE = "deneme-sifre-123";
const u = await createUserWithEmailAndPassword(ka, EPOSTA, SIFRE);
const KAYITLI = "905001112233", KAYITSIZ = "905009998877";
await env.withSecurityRulesDisabled(async (c) => {
  const db = c.firestore();
  await setDoc(doc(db, "ayar", "whatsapp"), {
    botUid: u.user.uid,
    saklamaGun: 30,
    gruplar: { "g1@g.us": { izle: true, kapsam: "herkes" }, "g2@g.us": { izle: true, kapsam: "kayitli" }, "g3@g.us": { izle: false, kapsam: "herkes" } },
    // Uygulama kayıtlı numarayı 0'la yazsa da özet son 10 haneden: aynı.
    numaralar: [numaraOzeti("0500 111 22 33")],
    // Kayıtlı numara bir muhabirin: bot gönderisini onun günlük takibine yazar.
    muhabirler: { [numaraOzeti(KAYITLI)]: { id: "mu7", ulke: "suriye" } },
    muhabirIdleri: ["mu7"],
  });
  await setDoc(doc(db, "whatsappMesajlari", "eski"), { j: "{}", z: Timestamp.fromMillis(Date.now() - 40 * 86400000) });
});

const depo = await baglan({ eposta: EPOSTA, sifre: SIFRE, firebase: FB, emulator: { auth: "127.0.0.1:9099", firestore: "127.0.0.1:8080" } }, () => {});
await depo.ilk;
ok(depo.durum.numaralar.size === 1 && depo.durum.gruplar["g1@g.us"].izle, "bot ayarı okudu");

const m = (id, ek) => ({ id, zaman: new Date().toISOString(), sohbet: "g1@g.us", grup: true, numara: KAYITSIZ, tur: "metin", metin: "خبر " + id, ...ek });
const durumlar = [
  ["izlenen grup, herkes", m("a1"), true],
  ["kayıtlı kapsam, kayıtsız gönderen", m("a2", { sohbet: "g2@g.us" }), false],
  ["kayıtlı kapsam, kayıtlı gönderen", m("a3", { sohbet: "g2@g.us", numara: KAYITLI }), true],
  ["kayıtlı kapsam, bizim gönderdiğimiz", m("a4", { sohbet: "g2@g.us", giden: true, numara: "" }), true],
  ["izlenmeyen grup", m("a5", { sohbet: "g3@g.us" }), false],
  ["bilinmeyen grup", m("a6", { sohbet: "g9@g.us" }), false],
  ["özel, kayıtlı", m("a7", { grup: false, sohbet: KAYITLI + "@s.whatsapp.net", numara: KAYITLI, karsiNumara: KAYITLI }), true],
  ["özel, kayıtsız", m("a8", { grup: false, sohbet: KAYITSIZ + "@s.whatsapp.net", numara: KAYITSIZ, karsiNumara: KAYITSIZ }), false],
];
for (const [ad, x, beklenen] of durumlar) ok((await depo.mesajYaz(x)) === beklenen, ad);
await depo.mesajYaz(m("a1"));

await env.withSecurityRulesDisabled(async (c) => {
  const db = c.firestore();
  const l = (await getDocs(collection(db, "whatsappMesajlari"))).docs.map((d) => d.id);
  const yazilan = durumlar.filter((x) => x[2]).map((x) => belgeKimligi(x[1].sohbet, x[1].id));
  ok(yazilan.every((id) => l.includes(id)), "izinliler yazıldı");
  ok(l.length === yazilan.length + 1, "süzülenler ve tekrar yazılmadı: " + l.length);
  const a1 = JSON.parse((await getDoc(doc(db, "whatsappMesajlari", belgeKimligi("g1@g.us", "a1")))).data().j);
  ok(a1.numara === KAYITSIZ && a1.grup === true && a1.metin === "خبر a1" && !("karsiNumara" in a1), "belge biçimi uygulamanınki");
});

await depo.durumYaz({ ts: new Date().toISOString(), durum: "bagli" }, [{ id: "g1@g.us", ad: "مراسلو سوريا", uye: 5 }]);
await env.withSecurityRulesDisabled(async (c) => {
  const s = await getDoc(doc(c.firestore(), "ayar", "whatsappDurum"));
  ok(s.exists() && JSON.parse(s.data().j).gruplar[0].ad === "مراسلو سوريا", "durum ve grup listesi yazıldı");
});

// Çok gruplu iş telefonu (kullanıcı: bağlı ama gruplar gelmedi): 600 grubun listesi de yazılır.
const cokGrup = Array.from({ length: 600 }, (_, i) => ({ id: `120363${String(i).padStart(12, "0")}@g.us`, ad: `مجموعة مراسلي الأخبار العاجلة رقم ${i}`, uye: 250 }));
await depo.durumYaz({ ts: new Date().toISOString(), durum: "bagli" }, cokGrup);
await env.withSecurityRulesDisabled(async (c) => {
  const s = await getDoc(doc(c.firestore(), "ayar", "whatsappDurum"));
  ok(JSON.parse(s.data().j).gruplar.length === 600, "600 grubun listesi yazıldı");
});

ok((await depo.eskileriSil()) === 1, "saklama süresi dolan silindi");
await env.withSecurityRulesDisabled(async (c) => {
  ok(!(await getDoc(doc(c.firestore(), "whatsappMesajlari", "eski"))).exists(), "eski belge yok");
});

// Muhabir takibi: işe yarar gönderi günlük takibe, ikinci gönderi aynı takibe satır, selam takibe girmez.
const t1 = m("t1", { numara: KAYITLI, metin: "انقطاع الكهرباء في أحياء واسعة من حلب منذ الفجر" });
const t2 = m("t2", { numara: KAYITLI, tur: "foto", metin: "طوابير أمام محطة الوقود", zaman: new Date(Date.now() + 1000).toISOString() });
const gun = istanbulGunu(t1.zaman);
const tid = await depo.takipYaz(t1);
ok(tid === `wa-takip-mu7-${gun}`, "takip belgesi: " + tid);
await depo.takipYaz(t2);
await depo.takipYaz(t1);
ok((await depo.takipYaz(m("t3", { numara: KAYITLI, metin: "تمام" }))) === null, "selam takibe girmez");
ok((await depo.takipYaz(m("t4", { numara: KAYITSIZ, metin: "خبر طويل من شخص غير مسجل هنا" }))) === null, "muhabir olmayan takibe girmez");
let tk;
await env.withSecurityRulesDisabled(async (c) => {
  // Bağlamın veritabanı bir kez alınır: c.firestore() her çağrıda ayarları yeniden uyguluyor, ikincisi hata veriyordu.
  const db = c.firestore();
  const v = (await getDoc(doc(db, "oneriler", tid))).data();
  tk = JSON.parse(v.j);
  ok(tk.durum === "takip" && tk.kanal === "whatsapp" && tk.muhabirId === "mu7" && tk.ulke === "suriye" && v.m[0] === "mu7", "takip kaydı uygulamanın biçiminde");
  ok(tk.satirlar.length === 2 && tk.satirlar[1].metin.startsWith("[صورة]") && tk.haberBasligi.startsWith("انقطاع"), "iki satır, tekrar yok: " + tk.satirlar.length);
  // Planlamacı öneriye çevirdi: bot o güne yenisini açar.
  await setDoc(doc(db, "oneriler", tid), { s: 0, j: JSON.stringify({ ...tk, durum: "yeni" }), z: new Date(), m: ["mu7"] });
});
const t5 = m("t5", { numara: KAYITLI, metin: "عودة جزئية للتيار الكهربائي في حلب مساء اليوم", zaman: new Date(Date.now() + 2000).toISOString() });
ok((await depo.takipYaz(t5)) === `wa-takip-mu7-${gun}-2`, "öneriye çevrilmiş takibe dokunmaz, yenisini açar");

// Kural: bot yalnız kendi takip belgesine, yalnız ayardaki muhabire, yalnız takip durumunda yazar.
// Bot'un kendi oturumu ve veritabanı (CommonJS firebase: cikis.js'inkiyle aynı modül).
const botDb = depo.db;
const { doc: bdoc, setDoc: bsetDoc, serverTimestamp: bzaman } = require("firebase/firestore");
const kural = async (ad, beklenen, p) => { let tamam = true; try { await p; } catch { tamam = false; } ok(tamam === beklenen, ad); };
const tj = (o) => ({ s: -1, j: JSON.stringify(o), z: bzaman(), m: [o.muhabirId] });
const ornek = { id: "wa-takip-mu7-2099-01-01", muhabirId: "mu7", durum: "takip", kanal: "whatsapp", satirlar: [] };
await kural("bot kendi takibini açar", true, bsetDoc(bdoc(botDb, "oneriler", ornek.id), tj(ornek)));
await kural("bot başka öneriye yazamaz", false, bsetDoc(bdoc(botDb, "oneriler", "o1"), tj({ ...ornek, id: "o1" })));
await kural("bot listede olmayan muhabire yazamaz", false, bsetDoc(bdoc(botDb, "oneriler", "wa-takip-mu9-2099-01-01"), tj({ ...ornek, id: "wa-takip-mu9-2099-01-01", muhabirId: "mu9" })));
await kural("bot durumu takip dışına çeviremez", false, bsetDoc(bdoc(botDb, "oneriler", ornek.id), tj({ ...ornek, durum: "yeni" })));
await kural("bot kanalı değiştiremez", false, bsetDoc(bdoc(botDb, "oneriler", ornek.id), tj({ ...ornek, kanal: "sistem" })));
await kural("bot öneriye çevrilmiş takibe yazamaz", false, bsetDoc(bdoc(botDb, "oneriler", tid), tj({ ...tk, satirlar: [] })));

console.log(`\n${gec} geçti, ${kal} kaldı`);
await env.cleanup();
process.exit(kal ? 1 : 0);
