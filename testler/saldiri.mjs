// Firestore kurallarına saldırı denetimleri (kurallar.mjs'dekilerin dışında). Saldırgan: kısıtlı kişi (dış
// muhabir, onay bekleyen), sıradan etkin personel, pasif hesap, kaydı kurulmamış davetli. Saldırılar
// assertFails, programın olağan yazışları assertSucceeds. Çalıştırma kurallar.mjs gibi (emülatör);
// port FS_PORT ortam değişkeninden. Adlar kurgusal.
import { initializeTestEnvironment, assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { doc, setDoc, getDoc, getDocs, deleteDoc, updateDoc, query, collection, where } from "firebase/firestore";
import fs from "node:fs";
const env = await initializeTestEnvironment({ projectId: "demo-trt", firestore: { rules: fs.readFileSync(new URL("../firestore.rules", import.meta.url), "utf8"), host: "127.0.0.1", port: Number(process.env.FS_PORT ?? 8080) } });
const kisi = (id, o, duz = {}) => ({ s: 0, j: JSON.stringify({ id, ad: { tr: id, ar: id, en: id }, telefon: "1", ...o }), eposta: id + "@x.test", pasif: false, hesapYoneticisi: !!o.hesapYoneticisi, kisitli: o.birim === "muhabir" || o.kontrolBekliyor === true, ...(o.birim ? { birim: o.birim, rol: o.rol, gorev: o.gorev } : {}), ...duz });
const KISILER = {
  adm: kisi("adm", { birim: "yonetim", rol: "yonetici", gorev: "mudur", hesapYoneticisi: true }),
  pl: kisi("pl", { birim: "planlama", rol: "personel", gorev: "planlamaci" }),
  pl2: kisi("pl2", { birim: "planlama", rol: "personel", gorev: "planlamaci" }),
  mu: kisi("mu", { birim: "muhabir", rol: "personel", gorev: "muhabir-s-istanbul" }),
  mu2: kisi("mu2", { birim: "muhabir", rol: "personel", gorev: "muhabir-s-ankara" }),
  kb: kisi("kb", { birim: "planlama", rol: "personel", gorev: "planlamaci", kontrolBekliyor: true }),
  ps: kisi("ps", { birim: "planlama", rol: "personel", gorev: "planlamaci", pasif: true }, { pasif: true }),
  muy: kisi("muy", { birim: "muhabir", rol: "personel", gorev: "muhabir", oncekiKimlik: "hs" }, { oncekiKimlik: "hs" }),
  hs: kisi("hs", { birim: "muhabir", rol: "personel", gorev: "muhabir", hesapsiz: true }, { hesapsiz: true }),
};
const pj = (o) => JSON.stringify(o);
await env.withSecurityRulesDisabled(async (c) => {
  const d = c.firestore();
  for (const [id, v] of Object.entries(KISILER)) await setDoc(doc(d, "kisiler", id), v);
  await setDoc(doc(d, "oneriler", "o1"), { s: 0, j: pj({ id: "o1", durum: "degerlendiriliyor", muhabirId: "mu" }), m: ["mu"] });
  await setDoc(doc(d, "oneriler", "o3"), { s: 0, j: pj({ id: "o3", durum: "yeni", muhabirId: "mu2" }), m: ["mu2"] });
  await setDoc(doc(d, "paketler", "p1"), { s: 0, j: pj({ id: "p1", durum: "onaylandi", muhabirId: "mu" }), m: ["mu"] });
  await setDoc(doc(d, "paketler", "p3"), { s: 0, j: pj({ id: "p3", durum: "onaylandi", muhabirId: "mu2" }), m: ["mu2"] });
  await setDoc(doc(d, "hareketler", "hx"), { s: 0, j: pj({ id: "hx", kisiId: "hs", tip: "x" }), m: ["hs"], k: "hs" });
  await setDoc(doc(d, "hareketler", "h0"), { s: 0, j: pj({ id: "h0", kisiId: "adm", tip: "x" }), m: ["mu"], k: "adm" });
  // Muhabire kapalı koleksiyonlar: erişim listesinde adı geçse de okunmaz.
  for (const a of ["asamaNotlari", "toplantiNotlari", "masaSorulari", "yzGorusleri"]) await setDoc(doc(d, a, "x1"), { s: 0, j: pj({ id: "x1", metin: "gizli" }), m: ["mu"] });
  await setDoc(doc(d, "muhasebeAnlasmalari", "mu"), { s: 0, j: pj({ id: "mu", tur: "sabit", tutar: 1 }) });
  await setDoc(doc(d, "dogrudanMesajlar", "dmx"), { s: 0, j: pj({ id: "dmx", kisiId: "pl", kime: "pl2", metin: "x", zaman: "z" }), m: ["pl", "pl2"], k: "pl" });
  await setDoc(doc(d, "mesajTepkileri", "t-a-pl"), { s: 0, j: pj({ id: "t-a-pl", mesajId: "a", kisiId: "pl", emojiler: ["👍"] }), m: ["mu"], k: "pl" });
  await setDoc(doc(d, "girisKodlari", "KOD12345"), { eposta: "zeynep.demir@giris.plannersflow.net", kullanici: "zeynep.demir", bitis: Date.now() + 3600_000 });
  await setDoc(doc(d, "kullaniciAdlari", "zeynep.demir"), { eposta: "zeynep.demir@giris.plannersflow.net" });
  await setDoc(doc(d, "davetler", "yeni@x.test"), { eposta: "yeni@x.test", durum: "bekliyor", birim: "planlama", rol: "personel", gorev: "planlamaci", hesapYoneticisi: false, yetkiler: [], kisiId: "" });
  await setDoc(doc(d, "davetler", "baska@x.test"), { eposta: "baska@x.test", durum: "bekliyor", birim: "planlama", rol: "personel", gorev: "planlamaci", hesapYoneticisi: false, yetkiler: [], kisiId: "hs" });
});
const db = (uid, eposta = uid + "@x.test") => env.authenticatedContext(uid, { email: eposta, email_verified: true }).firestore();
let gec = 0, kal = 0;
const t = async (ad, beklenen, p) => { try { await (beklenen ? assertSucceeds(p) : assertFails(p)); gec++; } catch (e) { kal++; console.log("✗", ad, String(e).slice(0, 200)); } };
// j'yi elle kurmak: JSON.parse son anahtarı alıyor, \u kaçışını çözüyor, iki nokta çevresindeki boşluğu yok sayıyor.
const jEk = (base, ek) => ({ ...base, j: base.j.replace(/}$/, "," + ek + "}") });
const kyaz = (u, id, v) => setDoc(doc(db(u), "kisiler", id), v);

// 1. Kişi kaydı: j'yi desenden kaçırarak yetki (program birim, rol, görev ve ucretYetkisi'ni j'den okuyor: fark.ts → kisiBelgedenOku).
await t("personel j'de \\u kaçışlı rol: yonetici", false, kyaz("pl", "pl", jEk(KISILER.pl, '"r\\u006fl":"yonetici"')));
await t("personel j'de boşluklu rol anahtarı", false, kyaz("pl", "pl", jEk(KISILER.pl, '"rol" :"yonetici"')));
await t("personel j'de boşluklu ucretYetkisi", false, kyaz("pl", "pl", jEk(KISILER.pl, '"ucretYetkisi": true')));
await t("personel j'de \\u kaçışlı ucretYetkisi", false, kyaz("pl", "pl", jEk(KISILER.pl, '"ucretYetk\\u0069si":true')));
await t("personel j'de boşluklu birim", false, kyaz("pl", "pl", jEk(KISILER.pl, '"birim"\n:"yonetim"')));
await t("muhabir j'de boşluklu birim (program kısıtsız sanar)", false, kyaz("mu", "mu", jEk(KISILER.mu, '"birim" :"planlama"')));
await t("onay bekleyen j'de kontrolBekliyor'u kaçışla kaldırır", false, kyaz("kb", "kb", jEk(KISILER.kb, '"k\\u006fntrolBekliyor":false')));
await t("onay bekleyen j'de ikinci kontrolBekliyor:false (JSON.parse sonuncuyu alır)", false, kyaz("kb", "kb", jEk(KISILER.kb, '"kontrolBekliyor":false')));
await t("personel düz hesapYoneticisi", false, kyaz("pl", "pl", { ...KISILER.pl, hesapYoneticisi: true }));
await t("personel düz yetkiler", false, kyaz("pl", "pl", { ...KISILER.pl, yetkiler: ["kisiDuzenle"] }));
await t("personel düz oncekiKimlik (başkasının kaydını üstlenmek)", false, kyaz("pl", "pl", { ...KISILER.pl, oncekiKimlik: "mu2" }));
await t("muhabir düz kisitli=false", false, kyaz("mu", "mu", { ...KISILER.mu, kisitli: false }));
await t("muhabir başka muhabirin kaydını yazamaz", false, kyaz("mu", "mu2", { ...KISILER.mu2, j: KISILER.mu2.j.replace('"telefon":"1"', '"telefon":"9"') }));
await t("personel başkasını yönetici yapamaz", false, kyaz("pl", "pl2", { ...KISILER.pl2, j: KISILER.pl2.j.replace('"rol":"personel"', '"rol":"yonetici"'), rol: "yonetici" }));
await t("personel başkasının hesapsız kaydını silemez", false, deleteDoc(doc(db("pl"), "kisiler", "hs")));
await t("personel yetkisiz hesapsız kişi açamaz", false, kyaz("pl", "hs2", kisi("hs2", { birim: "muhabir", rol: "personel", gorev: "muhabir", hesapsiz: true }, { hesapsiz: true })));
// Meşru: profil metninde iki nokta, tırnak ve boşluk (JSON.stringify kaçışlı yazar).
await t("personel notunda ': ' ve tırnak geçer", true, kyaz("pl", "pl", { ...KISILER.pl, j: JSON.stringify({ ...JSON.parse(KISILER.pl.j), not: 'ملاحظة: "نص" : x', ad: { tr: "pl", ar: "اسم: تجربة", en: "pl" } }) }));
await t("muhabir kendi telefonunu yazar", true, kyaz("mu", "mu", { ...KISILER.mu, j: KISILER.mu.j.replace('"telefon":"1"', '"telefon":"2"') }));

// 2. Pasif hesap ve kaydı kurulmamış davetli.
await t("pasif okuyamaz", false, getDoc(doc(db("ps"), "oneriler", "o1")));
await t("pasif yazamaz", false, setDoc(doc(db("ps"), "oneriler", "oz"), { s: 0, j: pj({ id: "oz", durum: "yeni" }), m: [] }));
await t("pasif kendini etkinleştiremez", false, kyaz("ps", "ps", { ...KISILER.ps, pasif: false, j: KISILER.ps.j.replace('"pasif":true', '"pasif":false') }));
await t("pasif kendi kaydını okur", true, getDoc(doc(db("ps"), "kisiler", "ps")));
const dv = db("dv1", "yeni@x.test");
const kdv = (v) => setDoc(doc(dv, "kisiler", "dv1"), v);
await t("davetli kayıtsız öneri okuyamaz", false, getDoc(doc(dv, "oneriler", "o1")));
await t("davetli kayıtsız kişileri okuyamaz", false, getDoc(doc(dv, "kisiler", "pl")));
await t("davetli kayıtsız yazamaz", false, setDoc(doc(dv, "rastgele", "x"), { a: 1 }));
await t("davetli başkasının davetini okuyamaz", false, getDoc(doc(dv, "davetler", "baska@x.test")));
await t("davetli kendi davetini okur", true, getDoc(doc(dv, "davetler", "yeni@x.test")));
await t("davetli davetine birim/yetki yazamaz", false, updateDoc(doc(dv, "davetler", "yeni@x.test"), { durum: "kullanildi", kullanan: "dv1", hesapYoneticisi: true }));
await t("davetli davetteki olmayan önceki kimliği yazamaz", false, kdv(kisi("dv1", { birim: "planlama", rol: "personel", gorev: "planlamaci" }, { eposta: "yeni@x.test", oncekiKimlik: "mu2" })));
await t("davetli kendini muhasebe birimine kuramaz", false, kdv(kisi("dv1", { birim: "muhasebe", rol: "personel", gorev: "planlamaci" }, { eposta: "yeni@x.test" })));
await t("davetli \\u kaçışlı rol yazamaz", false, kdv(jEk(kisi("dv1", { birim: "planlama", rol: "personel", gorev: "planlamaci" }, { eposta: "yeni@x.test" }), '"r\\u006fl":"yonetici"')));
await t("davetsiz hesap kendini kuramaz", false, kyaz("yb", "yb", kisi("yb", { birim: "planlama", rol: "personel", gorev: "planlamaci" })));
await t("davetsiz hesap kendini davet edemez", false, setDoc(doc(db("yb"), "davetler", "yb@x.test"), { eposta: "yb@x.test", durum: "bekliyor", birim: "planlama", hesapYoneticisi: true, yetkiler: [] }));
await t("davetli kendini kurar", true, kdv(kisi("dv1", { birim: "planlama", rol: "personel", gorev: "planlamaci" }, { eposta: "yeni@x.test" })));

// 3. Giriş kodu ve kullanıcı adı: başkasının hesabına yönlendirme.
await t("personel kullanıcı adını kendi kod hesabına bağlayamaz", false, setDoc(doc(db("pl"), "kullaniciAdlari", "zeynep.demir"), { eposta: "zeynep.demir+9@giris.plannersflow.net" }));
await t("muhabir kullanıcı adını silemez", false, deleteDoc(doc(db("mu"), "kullaniciAdlari", "zeynep.demir")));
await t("personel kodu güncelleyemez", false, setDoc(doc(db("pl"), "girisKodlari", "KOD12345"), { eposta: "zeynep.demir@giris.plannersflow.net", kullanici: "zeynep.demir", bitis: Date.now() + 9e9 }));
await t("kayıtsız hesap kodu silemez", false, deleteDoc(doc(db("yb"), "girisKodlari", "KOD12345")));

// 4. Kısıtlı kişi: erişim listesi, gizli koleksiyonlar, silme.
await t("muhabir başkasının önerisini okuyamaz", false, getDoc(doc(db("mu"), "oneriler", "o3")));
await t("muhabir erişim listesine kendini ekleyemez", false, setDoc(doc(db("mu"), "oneriler", "o3"), { s: 0, j: pj({ id: "o3", durum: "yeni", muhabirId: "mu2" }), m: ["mu2", "mu"] }));
await t("muhabir listesiz sorgulayamaz", false, getDocs(collection(db("mu"), "oneriler")));
await t("muhabir başkasının listesiyle sorgulayamaz", false, getDocs(query(collection(db("mu"), "paketler"), where("m", "array-contains", "mu2"))));
await t("onay bekleyen başkasının önerisini okuyamaz", false, getDoc(doc(db("kb"), "oneriler", "o3")));
for (const a of ["asamaNotlari", "toplantiNotlari", "masaSorulari", "yzGorusleri"]) {
  await t(`muhabir ${a} okuyamaz (m'de adı olsa da)`, false, getDoc(doc(db("mu"), a, "x1")));
  await t(`muhabir ${a} yazamaz`, false, setDoc(doc(db("mu"), a, "x2"), { s: 0, j: pj({ id: "x2" }), m: ["mu"] }));
  await t(`onay bekleyen ${a} okuyamaz`, false, getDoc(doc(db("kb"), a, "x1")));
}
await t("muhabir muhasebe okuyamaz", false, getDoc(doc(db("mu"), "muhasebeAnlasmalari", "mu")));
await t("muhabir muhasebe yazamaz", false, setDoc(doc(db("mu"), "muhasebeAnlasmalari", "mu"), { s: 0, j: pj({ id: "mu", tutar: 999 }) }));
await t("onay bekleyen muhasebe okuyamaz", false, getDoc(doc(db("kb"), "muhasebeAnlasmalari", "mu")));
await t("personel muhasebe yazamaz", false, setDoc(doc(db("pl"), "muhasebeAnlasmalari", "pl"), { s: 0, j: pj({ id: "pl", tutar: 999 }) }));
await t("muhabir başkasının paketini 'silindi' yapamaz", false, setDoc(doc(db("mu"), "paketler", "p3"), { silindi: true, m: ["mu2"] }));
await t("muhabir kendi onaylı paketini 'silindi' yapamaz", false, setDoc(doc(db("mu"), "paketler", "p1"), { silindi: true, m: ["mu"] }));
await t("muhabir değerlendirilen önerisini 'silindi' yapamaz", false, setDoc(doc(db("mu"), "oneriler", "o1"), { silindi: true, m: ["mu"] }));
await t("muhabir yöneticinin hareketini 'silindi' yapamaz", false, setDoc(doc(db("mu"), "hareketler", "h0"), { silindi: true, m: ["mu"] }));
await t("muhabir paketi gerçekten silemez", false, deleteDoc(doc(db("mu"), "paketler", "p1")));
await t("muhabir adı geçmeyen koleksiyona yazamaz", false, setDoc(doc(db("mu"), "rastgele", "x"), { a: 1, m: ["mu"] }));
await t("muhabir ayar/genel yazamaz", false, setDoc(doc(db("mu"), "ayar", "genel"), { gorselAdresi: "https://script.google.com/macros/s/X/exec" }));
await t("muhabir başkasının ayar belgesini yazamaz", false, setDoc(doc(db("mu"), "anaSayfa", "pl:x"), { j: "{}" }));
await t("muhabir planlara yazamaz", false, setDoc(doc(db("mu"), "nextDayPlanlari", "nd-x"), { s: 0, j: "{}" }));
await t("muhabir yapıyı okuyamaz taslağı", false, getDoc(doc(db("mu"), "yapiTaslaklari", "adm")));

// 5. Kısıtlı kişi: j'yi desenden kaçırıp durum, masraf onayı ve yazan kimliği.
const pk = (id, jj) => setDoc(doc(db("mu"), "paketler", id), { s: 0, j: jj, m: ["mu"] });
await t("muhabir paketi boşluklu ikinci durumla tamamlar", false, pk("p1", '{"id":"p1","durum":"onaylandi","muhabirId":"mu","durum" :"tamamlandi"}'));
await t("muhabir paketi \\u kaçışlı durumla tamamlar", false, pk("p1", '{"id":"p1","durum":"onaylandi","muhabirId":"mu","d\\u0075rum":"tamamlandi"}'));
await t("muhabir boşluklu masrafOnayi yazar", false, pk("p1", '{"id":"p1","durum":"onaylandi","muhabirId":"mu","masrafOnayi" :{"kisiId":"mu","zaman":"z"}}'));
await t("muhabir öneriyi boşluklu durumla plana ekler", false, setDoc(doc(db("mu"), "oneriler", "o1"), { s: 0, j: '{"id":"o1","durum":"degerlendiriliyor","muhabirId":"mu","durum"\t:"planaEklendi"}', m: ["mu"] }));
await t("muhabir boşluklu ikinci kisiId ile başkası adına hareket", false, setDoc(doc(db("mu"), "hareketler", "h5"), { s: 0, j: '{"id":"h5","kisiId":"mu","tip":"x","kisiId" :"adm"}', m: ["mu"], k: "mu" }));
await t("muhabir kaçışlı kisiId ile başkası adına mesaj", false, setDoc(doc(db("mu"), "mesajlar", "ms5"), { s: 0, j: '{"id":"ms5","kisiId":"mu","metin":"x","k\\u0069siId":"adm"}', m: ["mu"], k: "mu" }));
await t("muhabir başkasının tepkisini değiştiremez", false, setDoc(doc(db("mu"), "mesajTepkileri", "t-a-pl"), { s: 0, j: pj({ id: "t-a-pl", mesajId: "a", kisiId: "mu", emojiler: [] }), m: ["mu"], k: "mu" }));
await t("muhabir boşluklu kisiId ile başkası adına doğrudan mesaj", false, setDoc(doc(db("mu"), "dogrudanMesajlar", "dm9"), { s: 0, j: '{"id":"dm9","kisiId":"mu","kime":"pl","metin":"x","kisiId" :"pl2"}', m: ["mu", "pl"], k: "mu" }));
await t("personel başkalarının doğrudan mesajını okuyamaz", false, getDoc(doc(db("mu"), "dogrudanMesajlar", "dmx")));
await t("personel kendini doğrudan mesaja ekleyemez", false, setDoc(doc(db("mu2"), "dogrudanMesajlar", "dmx"), { s: 0, j: pj({ id: "dmx", kisiId: "pl", kime: "pl2", metin: "x", goruldu: "z" }), m: ["pl", "pl2", "mu2"], k: "pl" }));
await t("taraf olmayan doğrudan mesajı silemez", false, deleteDoc(doc(db("pl2"), "dogrudanMesajlar", "dmx")));
// Meşru: hesaba bağlanan muhabir önceki (hesapsız) kimliğinin hareketini kendine taşır (kendiKayitlariniTasi).
await t("hesaba bağlanan muhabir eski kimliğinin hareketini taşır", true, setDoc(doc(db("muy"), "hareketler", "hx"), { s: 0, j: pj({ id: "hx", kisiId: "muy", tip: "x" }), m: ["muy"], k: "muy" }));
// Meşru: metinde iki nokta ve tırnak; programın yazdığı biçim.
await t("muhabir paket notunda ': ' ve tırnak", true, pk("p1", JSON.stringify({ id: "p1", durum: "onaylandi", muhabirId: "mu", not: 'المكان: "x" : y' })));
await t("muhabir öneri metninde ': ' ve tırnak", true, setDoc(doc(db("mu"), "oneriler", "o1"), { s: 0, j: JSON.stringify({ id: "o1", durum: "degerlendiriliyor", muhabirId: "mu", gelisme: 'تفاصيل: "نص" : ' }), m: ["mu"] }));
await t("muhabir kendi hareketi (metinde ': ')", true, setDoc(doc(db("mu"), "hareketler", "h6"), { s: 0, j: JSON.stringify({ id: "h6", kisiId: "mu", tip: "x", veri: { not: 'a" : b' } }), m: ["mu"], k: "mu" }));
await t("personel taslak öneriyi 'silindi' yapar (program silmesi)", true, setDoc(doc(db("pl"), "oneriler", "o3"), { silindi: true, m: ["mu2"] }));

console.log(`\n${gec} geçti, ${kal} kaldı`);
await env.cleanup();
process.exit(kal ? 1 : 0);
