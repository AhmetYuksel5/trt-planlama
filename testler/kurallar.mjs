// Firestore kuralları: güvenlik incelemesindeki saldırılar reddediliyor, programın olağan yazışları geçiyor.
// Çalıştırma belgeler/gercek-kip.md'de (emülatör, @firebase/rules-unit-testing).
import { initializeTestEnvironment, assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { doc, setDoc, getDoc, updateDoc, getDocs, deleteDoc, query, collection, where, serverTimestamp } from "firebase/firestore";
import fs from "node:fs";
const env = await initializeTestEnvironment({ projectId: "demo-trt", firestore: { rules: fs.readFileSync(new URL("../firestore.rules", import.meta.url), "utf8"), host: "127.0.0.1", port: 8080 } });
const kisi = (id, o, duz = {}) => ({ s: 0, j: JSON.stringify({ id, ad: { tr: id, ar: id, en: id }, telefon: "1", ...o }), eposta: id + "@x.test", pasif: false, hesapYoneticisi: !!o.hesapYoneticisi, kisitli: o.birim === "muhabir", ...(o.birim ? { birim: o.birim, rol: o.rol, gorev: o.gorev } : {}), ...duz });
const KISILER = {
  adm: kisi("adm", { birim: "yonetim", rol: "yonetici", gorev: "mudur", hesapYoneticisi: true }),
  pl: kisi("pl", { birim: "planlama", rol: "personel", gorev: "planlamaci" }),
  kd: kisi("kd", { birim: "planlama", rol: "personel", gorev: "planlamaci", yetkiler: ["kisiDuzenle", "hesapAcKapa"] }, { yetkiler: ["kisiDuzenle", "hesapAcKapa"] }),
  dv: kisi("dv", { birim: "planlama", rol: "personel", gorev: "planlamaci", yetkiler: ["davet"] }, { yetkiler: ["davet"] }),
  mu: kisi("mu", { birim: "muhabir", rol: "personel", gorev: "muhabir-s-istanbul", sehir: "istanbul" }),
  mu2: kisi("mu2", { birim: "muhabir", rol: "personel", gorev: "muhabir-s-ankara" }),
  hs: kisi("hs", { birim: "muhabir", rol: "personel", gorev: "muhabir", hesapsiz: true }, { hesapsiz: true }),
  mux: kisi("mux", { birim: "muhabir", rol: "personel", gorev: "muhabir", oncekiKimlik: "mu2" }, { oncekiKimlik: "mu2" }),
  muy: kisi("muy", { birim: "muhabir", rol: "personel", gorev: "muhabir", oncekiKimlik: "hs" }, { oncekiKimlik: "hs" }),
  // Geçişi tamamlanmış: eski hesapsız kaydı tam yönetici silmiş, önceki kimlik kişide duruyor.
  muz: kisi("muz", { birim: "muhabir", rol: "personel", gorev: "muhabir", oncekiKimlik: "silinen" }, { oncekiKimlik: "silinen" }),
  // Muhasebe: birimin kendisi, kademe müdürü, muhasebe yetkisi verilen; öbür birim görmez.
  mh: kisi("mh", { birim: "muhasebe", rol: "personel", gorev: "muhasebeci" }),
  ky: kisi("ky", { birim: "bInput", rol: "yonetici", gorev: "inputMuduru" }),
  ym: kisi("ym", { birim: "bYeni", rol: "yonetici", gorev: "creative", yetkiler: ["muhasebe"] }, { yetkiler: ["muhasebe"] }),
  nd: kisi("nd", { birim: "newsdesk", rol: "yonetici", gorev: "yonetici" }),
  // Düz pozisyon alanı olmayan eski belge
  eski: { s: 0, j: JSON.stringify({ id: "eski", birim: "planlama", rol: "personel", gorev: "planlamaci", telefon: "1" }), eposta: "eski@x.test", pasif: false, hesapYoneticisi: false, kisitli: false },
};
await env.withSecurityRulesDisabled(async (c) => {
  const db = c.firestore();
  for (const [id, v] of Object.entries(KISILER)) await setDoc(doc(db, "kisiler", id), v);
  await setDoc(doc(db, "oneriler", "o1"), { s: 0, j: JSON.stringify({ id: "o1", durum: "yeni", muhabirId: "mu" }), m: ["mu"] });
  await setDoc(doc(db, "oneriler", "o2"), { s: 0, j: JSON.stringify({ id: "o2", durum: "degerlendiriliyor", muhabirId: "mu" }), m: ["mu"] });
  await setDoc(doc(db, "oneriler", "o3"), { s: 0, j: JSON.stringify({ id: "o3", durum: "yeni", muhabirId: "mu2" }), m: ["mu2"] });
  await setDoc(doc(db, "oneriler", "o4"), { s: 0, j: JSON.stringify({ id: "o4", durum: "yeni", muhabirId: "hs" }), m: ["hs"] });
  await setDoc(doc(db, "paketler", "p1"), { s: 0, j: JSON.stringify({ id: "p1", durum: "onaylandi", muhabirId: "mu" }), m: ["mu"] });
  await setDoc(doc(db, "paketler", "p2"), { s: 0, j: JSON.stringify({ id: "p2", durum: "onaylandi", muhabirId: "mu", ozelId: "oz1" }), m: ["mu"] });
  await setDoc(doc(db, "muhasebeAnlasmalari", "mu"), { s: 0, j: JSON.stringify({ id: "mu", tur: "sabit", tutar: 1 }) });
  await setDoc(doc(db, "gelismeler", "g-ulay"), { s: 0, j: JSON.stringify({ id: "g-ulay", ulaySot: true, muhabirler: [{ kisiId: "mu" }] }), m: ["mu"] });
  await setDoc(doc(db, "gelismeler", "g-duz"), { s: 0, j: JSON.stringify({ id: "g-duz", muhabirler: [{ kisiId: "mu" }] }), m: [] });
  await setDoc(doc(db, "hareketler", "h0"), { s: 0, j: JSON.stringify({ id: "h0", kisiId: "adm", tip: "x", veri: { kime: "mu" } }), m: ["mu"] });
});
const db = (uid) => env.authenticatedContext(uid, { email: uid + "@x.test", email_verified: true }).firestore();
const yaz = (u, k, v) => setDoc(doc(db(u), "kisiler", k), v);
const j = (base, ek) => ({ ...base, j: JSON.stringify({ ...JSON.parse(base.j), ...ek }) });
let gec = 0, kal = 0;
const t = async (ad, beklenen, p) => { try { await (beklenen ? assertSucceeds(p) : assertFails(p)); gec++; } catch (e) { kal++; console.log("✗", ad, String(e).slice(0, 200)); } };

// 1. j'ye yetki
await t("muhabir j'ye hesapYoneticisi", false, yaz("mu", "mu", j(KISILER.mu, { hesapYoneticisi: true })));
await t("personel j'ye yetkiler", false, yaz("pl", "pl", j(KISILER.pl, { yetkiler: ["davet"] })));
await t("personel j'ye ucretYetkisi", false, yaz("pl", "pl", j(KISILER.pl, { ucretYetkisi: true })));
await t("muhabir çift birim", false, yaz("mu", "mu", { ...KISILER.mu, j: KISILER.mu.j.replace(/}$/, ',"birim":"planlama"}') }));
await t("personel kendine yönetici rolü (j)", false, yaz("pl", "pl", j(KISILER.pl, { rol: "yonetici" })));
await t("personel kendine yönetici rolü (j+düz)", false, yaz("pl", "pl", { ...j(KISILER.pl, { rol: "yonetici" }), rol: "yonetici" }));
await t("personel birim değiştirir", false, yaz("pl", "pl", { ...j(KISILER.pl, { birim: "yonetim" }), birim: "yonetim" }));
await t("personel kendi telefonu", true, yaz("pl", "pl", j(KISILER.pl, { telefon: "2" })));
await t("muhabir şehri ve şehir ünvanı", true, yaz("mu", "mu", { ...j(KISILER.mu, { sehir: "ankara", gorev: "muhabir-s-ankara" }), gorev: "muhabir-s-ankara" }));
await t("muhabir ünvanı başka göreve", false, yaz("mu", "mu", { ...j(KISILER.mu, { gorev: "planlamaci" }), gorev: "planlamaci" }));
await t("eski belge ilk yazış (düz alan eklenir)", true, yaz("eski", "eski", { ...j(KISILER.eski, { telefon: "3" }), birim: "planlama", rol: "personel", gorev: "planlamaci" }));
await t("tam yönetici rol verir", true, yaz("adm", "pl", { ...j(KISILER.pl, { rol: "yonetici" }), rol: "yonetici" }));
await t("tam yönetici j-düz çelişkili yazamaz", false, yaz("adm", "pl", j(KISILER.pl, { hesapYoneticisi: true })));
await t("kişi düzenleme yetkilisi birim/rol değiştirir", true, yaz("kd", "pl", { ...j(KISILER.pl, { birim: "newsdesk", rol: "yonetici", gorev: "ep" }), birim: "newsdesk", rol: "yonetici", gorev: "ep" }));
await t("kişi düzenleme yetkilisi ücret yetkisi veremez", false, yaz("kd", "mu2", j(KISILER.mu2, { ucretYetkisi: true })));
await t("hesap kapatan pasif yapar", true, yaz("kd", "mu2", { ...j(KISILER.mu2, { pasif: true }), pasif: true }));
await t("hesap kapatan rol değiştiremez (kisiDuzenle'siz)", false, yaz("dv", "eski", { ...j(KISILER.eski, { rol: "yonetici" }), rol: "yonetici", birim: "planlama", gorev: "planlamaci" }));
// ULAY+SOT gelişmesi muhabirin işi, okur (Haberlerim); öbür gelişme planın iç metni, okuyamaz ve yazamaz.
await t("muhabir kendi ULAY+SOT gelişmesini okur", true, getDoc(doc(db("mu"), "gelismeler", "g-ulay")));
await t("muhabir düz gelişmeyi okuyamaz", false, getDoc(doc(db("mu"), "gelismeler", "g-duz")));
await t("başka muhabir ULAY+SOT'u okuyamaz", false, getDoc(doc(db("mu2"), "gelismeler", "g-ulay")));
await t("muhabir gelişme yazamaz", false, setDoc(doc(db("mu"), "gelismeler", "g-ulay"), { s: 0, j: JSON.stringify({ id: "g-ulay", ulaySot: true }), m: ["mu"] }));
// 2. Kısıtlı içerik
const on = (id, ek, m = ["mu"]) => setDoc(doc(db("mu"), "oneriler", id), { s: 0, j: JSON.stringify({ id, muhabirId: "mu", ...ek }), m });
await t("muhabir yeni öneri", true, on("o9", { durum: "yeni" }));
await t("muhabir yeni öneri 'plana eklendi'", false, on("o10", { durum: "planaEklendi" }));
await t("muhabir geri çeker", true, on("o1", { durum: "geriCekildi" }));
await t("muhabir değerlendirilen öneriyi plana ekler", false, on("o2", { durum: "planaEklendi" }));
await t("muhabir metin düzeltir, durum aynı", true, on("o2", { durum: "degerlendiriliyor", gelisme: "x" }));
await t("muhabir çift durum", false, on("o2", { durum: "degerlendiriliyor", x: 1, durum2: 0 }).then(() => setDoc(doc(db("mu"), "oneriler", "o2"), { s: 0, j: '{"id":"o2","durum":"degerlendiriliyor","durum":"planaEklendi"}', m: ["mu"] })));
const pk = (id, ek) => setDoc(doc(db("mu"), "paketler", id), { s: 0, j: JSON.stringify({ id, muhabirId: "mu", ...ek }), m: ["mu"] });
await t("muhabir paketi tamamlandı yapar", false, pk("p1", { durum: "tamamlandi" }));
await t("muhabir paket işareti", true, pk("p1", { durum: "onaylandi", isaret: { tur: "yapildi", zaman: "z", kisiId: "mu" } }));
await t("muhabir sıradan pakete ozelId ekleyip kapatamaz", false, pk("p1", { durum: "tamamlandi", ozelId: "oz1" }));
await t("muhabir özel yayın paketini teslim", true, pk("p2", { durum: "tamamlandi", ozelId: "oz1" }));
// Ek masraf: muhabir girer, onayı yazamaz; onaylanmış masraf değişmez.
const ms = [{ id: "m1", tur: "ulasim", tutar: 40, para: "USD", kisiId: "mu", zaman: "z" }];
await t("muhabir masraf girer", true, pk("p1", { durum: "onaylandi", masraflar: ms }));
await t("muhabir masraf onayı yazamaz", false, pk("p1", { durum: "onaylandi", masraflar: ms, masrafOnayi: { kisiId: "mu", zaman: "z" } }));
await t("planlamacı masrafı onaylar", true, setDoc(doc(db("pl"), "paketler", "p1"), { s: 0, j: JSON.stringify({ id: "p1", muhabirId: "mu", durum: "onaylandi", masraflar: ms, masrafOnayi: { kisiId: "pl", zaman: "z" } }), m: ["mu"] }));
await t("muhabir onaylı masrafı değiştiremez", false, pk("p1", { durum: "onaylandi", masraflar: [{ ...ms[0], tutar: 400 }], masrafOnayi: { kisiId: "pl", zaman: "z" } }));
await t("muhabir onaylı pakette başka alanı yazar", true, pk("p1", { durum: "onaylandi", masraflar: ms, masrafOnayi: { kisiId: "pl", zaman: "z" }, video: "https://x" }));
/*
 * Üretimde muhabirin videosu (kullanıcı: muhabir "kaydedilemedi" uyarısı gönderdi): yolunda video kontrolü atlanmış
 * pakette video paketi teslim eder ("tamamlandi", hazırlanıyor); kontrolü olan yolda, videosuz ya da yolu kendisi
 * değiştirerek bitiremez.
 */
const yolu = (video) => ({ sablon: "s", yol: { gorev: "planlama", editoryal: "atla", dil: "atla", grafik: "grafik", video, yukleme: "atla", yayin: "planlama" }, parca: {} });
const uretimde = (video, ek = {}) => env.withSecurityRulesDisabled((c) => setDoc(doc(c.firestore(), "paketler", "pu"), { s: 0, j: JSON.stringify({ id: "pu", durum: "uretimde", adim: "metin", muhabirId: "mu", uretim: yolu(video), ...ek }), m: ["mu"] }));
const teslim = (video, ek = {}) => pk("pu", { durum: "tamamlandi", uretim: yolu(video), video: "https://we.tl/t-kurgu", hazirlaniyor: true, ...ek });
await uretimde("atla");
await t("kontrolsüz yolda muhabirin videosu paketi teslim eder", true, teslim("atla"));
await uretimde("atla");
await t("kontrolsüz yolda videosuz bitiremez", false, teslim("atla", { video: undefined }));
await t("kontrolsüz yolda hazırlanıyor işareti olmadan bitiremez", false, teslim("atla", { hazirlaniyor: undefined }));
await uretimde("planlama");
await t("kontrolü olan yolda muhabir bitiremez", false, teslim("planlama"));
await t("muhabir yolu değiştirip bitiremez", false, teslim("atla"));
await t("muhabir yolu değiştiremez", false, pk("pu", { durum: "uretimde", adim: "metin", uretim: yolu("atla") }));
await t("muhabir üretimdeki paketin metnini yazar", true, pk("pu", { durum: "uretimde", adim: "metin", uretim: yolu("planlama"), metin: "x" }));
await uretimde("atla", { adim: "newsdesk" });
await t("görev durağındaki paketi muhabir bitiremez", false, teslim("atla"));
await t("üretime girmemiş paketi yol ekleyip bitiremez", false, pk("p1", { durum: "tamamlandi", uretim: yolu("atla"), adim: "metin", video: "https://x", hazirlaniyor: true }));
// İki noktayla başlayan metin (": نص") meşru; boşluklu anahtarla gizlenen alan değil.
await t("muhabir iki noktayla başlayan metin yazar", true, on("o11", { durum: "yeni", gelisme: ": نص", paketBasligi: " : عنوان" }));
await t("muhabir boşluklu anahtarla durum gizleyemez", false, setDoc(doc(db("mu"), "oneriler", "o2"), { s: 0, j: '{"id":"o2","durum":"degerlendiriliyor","durum" :"planaEklendi"}', m: ["mu"] }));
await t("muhabir iki noktadan sonra boşlukla durum gizleyemez", false, setDoc(doc(db("mu"), "oneriler", "o2"), { s: 0, j: '{"id":"o2","durum":"degerlendiriliyor", "durum": "planaEklendi"}', m: ["mu"] }));
await t("muhabir durumu olmayan öneri yazamaz", false, on("o2", { gelisme: "x" }));
await t("muhabir satır sonuyla durum gizleyemez", false, setDoc(doc(db("mu"), "oneriler", "o2"), { s: 0, j: '{"id":"o2",\n"durum":"planaEklendi"}', m: ["mu"] }));
const hr = (id, kisiId, k, jj) => setDoc(doc(db("mu"), "hareketler", id), { s: 0, j: jj ?? JSON.stringify({ id, kisiId, tip: "x" }), m: ["mu"], k });
await t("muhabir kendi hareketi", true, hr("h1", "mu", "mu"));
await t("muhabir başkası adına hareket", false, hr("h2", "adm", "adm"));
await t("muhabir düz k ile j çelişkili", false, hr("h3", "adm", "mu"));
await t("muhabir çift kisiId", false, hr("h4", null, "mu", '{"id":"h4","kisiId":"mu","kisiId":"adm"}'));
await t("muhabir eski hareketi taşır (kisiId aynı)", true, hr("h0", "adm", "adm", JSON.stringify({ id: "h0", kisiId: "adm", tip: "x", veri: { kime: "mu" } })));
// Mesaja emoji tepkisi (veri.ts → MesajTepkisi): muhabir başkasının mesajına kendi adıyla ayrı kayıt yazar.
const tp = (id, kisiId, k, m = ["mu"]) => setDoc(doc(db("mu"), "mesajTepkileri", id), { s: 0, j: JSON.stringify({ id, mesajId: "ms0", oneriId: "o1", kisiId, emojiler: ["👍"], zaman: "z" }), m, k });
await t("muhabir kendi tepkisi", true, tp("t-ms0-mu", "mu", "mu"));
await t("muhabir başkası adına tepki", false, tp("t-ms0-adm", "adm", "adm"));
await t("muhabir erişim listesi dışında tepki", false, tp("t-ms1-mu", "mu", "mu", ["mu2"]));
await t("muhabir tepkisini okur", true, getDoc(doc(db("mu"), "mesajTepkileri", "t-ms0-mu")));
// Kişiden kişiye mesaj: yalnız iki taraf okur (personel de), yazan yalnız kendi adıyla açar.
const dm = (u, id, kisiId, kime) => setDoc(doc(db(u), "dogrudanMesajlar", id), { s: 0, j: JSON.stringify({ id, kisiId, kime, metin: "x", zaman: "z" }), m: [kisiId, kime], k: kisiId });
await t("personel muhabire mesaj yazar", true, dm("pl", "dm1", "pl", "mu"));
await t("muhabir yanıt yazar", true, dm("mu", "dm2", "mu", "pl"));
await t("başkası adına mesaj yazılmaz", false, dm("pl", "dm3", "kd", "mu"));
await t("muhabir başkası adına yazamaz", false, dm("mu", "dm4", "mu2", "pl"));
await t("alıcı mesajı okur", true, getDoc(doc(db("mu"), "dogrudanMesajlar", "dm1")));
await t("yazan mesajı okur", true, getDoc(doc(db("pl"), "dogrudanMesajlar", "dm1")));
await t("üçüncü personel okuyamaz", false, getDoc(doc(db("kd"), "dogrudanMesajlar", "dm1")));
await t("tam yönetici de okuyamaz", false, getDoc(doc(db("adm"), "dogrudanMesajlar", "dm1")));
await t("başka muhabir okuyamaz", false, getDoc(doc(db("mu2"), "dogrudanMesajlar", "dm1")));
const dmJson = (o) => JSON.stringify({ id: "dm1", kisiId: "pl", kime: "mu", metin: "x", zaman: "z", ...o });
const dmYaz = (u, o, m = ["pl", "mu"]) => setDoc(doc(db(u), "dogrudanMesajlar", "dm1"), { s: 0, j: dmJson(o), m, k: "pl" });
await t("alıcı görüldü yazar", true, dmYaz("mu", { goruldu: "z2" }));
await t("alıcı metni değiştiremez", false, dmYaz("mu", { metin: "başka", goruldu: "z2" }));
await t("alıcı erişim listesini değiştiremez", false, dmYaz("mu", { goruldu: "z2" }, ["pl", "mu", "mu2"]));
await t("kişi kendi konuşmalarını sorgular", true, getDocs(query(collection(db("kd"), "dogrudanMesajlar"), where("m", "array-contains", "kd"))));
await t("bütün mesajlar listelenemez", false, getDocs(collection(db("kd"), "dogrudanMesajlar")));
// Kullanım izi (kullanim.ts): kısıtlı muhabir yalnız kendi izini yazar.
await t("muhabir kendi kullanım izi", true, setDoc(doc(db("mu"), "kullanim", "mu"), { j: JSON.stringify({ son: "z", ilk: "z", kanal: "apk", cihaz: "telefon", kanallar: ["apk"] }) }));
await t("muhabir başkasının kullanım izi", false, setDoc(doc(db("mu"), "kullanim", "adm"), { j: "{}" }));
// Bildirim tercihi (bildirimTercihi.ts): kişi yalnız kendi tercihini yazar ve okur.
await t("kişi kendi bildirim tercihi", true, setDoc(doc(db("mu"), "bildirimTercihleri", "mu"), { j: JSON.stringify({ "videoGeldi:zil": false }) }));
await t("başkasının bildirim tercihi yazılmaz", false, setDoc(doc(db("mu"), "bildirimTercihleri", "adm"), { j: "{}" }));
await t("başkasının bildirim tercihi okunmaz", false, getDoc(doc(db("mu"), "bildirimTercihleri", "adm")));
// Asistanın hafızası (asistanHafizasi.ts): yalnız kişinin kendisi; tam yönetici de okuyamaz.
await t("kişi kendi asistan hafızasını yazar", true, setDoc(doc(db("pl"), "asistanHafizasi", "pl"), { j: "[]", s: 0 }));
await t("kişi kendi asistan hafızasını okur", true, getDoc(doc(db("pl"), "asistanHafizasi", "pl")));
await t("yönetici başkasının asistan hafızasını okuyamaz", false, getDoc(doc(db("adm"), "asistanHafizasi", "pl")));
await t("yönetici başkasının asistan hafızasını yazamaz", false, setDoc(doc(db("adm"), "asistanHafizasi", "pl"), { j: "[]" }));
await t("asistan hafızaları listelenemez", false, getDocs(collection(db("adm"), "asistanHafizasi")));
await t("yönetici kendi asistan hafızasını yazar", true, setDoc(doc(db("adm"), "asistanHafizasi", "adm"), { j: "[]", s: 0 }));
await t("kişi kendi asistan hafızasını siler", true, deleteDoc(doc(db("pl"), "asistanHafizasi", "pl")));
// 3. Davet ve önceki kimlik
const dv = (adres, kisiId) => setDoc(doc(db("dv"), "davetler", adres), { eposta: adres, durum: "bekliyor", birim: "muhabir", hesapYoneticisi: false, yetkiler: [], kisiId });
await t("davet etkin muhabiri gösterir", false, dv("a@x.test", "mu2"));
await t("davet hesapsız kişiyi gösterir", true, dv("b@x.test", "hs"));
await t("davet kimliksiz", true, dv("c@x.test", ""));
await t("önceki kimliği etkin muhabir: onun önerisini okuyamaz", false, getDoc(doc(db("mux"), "oneriler", "o3")));
await t("önceki kimliği hesapsız: onun önerisini okur", true, getDoc(doc(db("muy"), "oneriler", "o4")));
// Tarayıcı önceki kimlikle birlikte sorguluyor (depo/firebase.ts → kayitBagla); eski kayıt silinince bütün sorgu reddediliyordu.
await t("geçişi tamamlanmış muhabir: iki kimlikle sorgu", true, getDocs(query(collection(db("muz"), "oneriler"), where("m", "array-contains-any", ["muz", "silinen"]))));
await t("önceki kimliği hesapsız: iki kimlikle sorgu", true, getDocs(query(collection(db("muy"), "oneriler"), where("m", "array-contains-any", ["muy", "hs"]))));
await t("önceki kimliği etkin muhabir: iki kimlikle sorgu", false, getDocs(query(collection(db("mux"), "oneriler"), where("m", "array-contains-any", ["mux", "mu2"]))));
await t("muhabir kendi önerisini okur", true, getDoc(doc(db("mu"), "oneriler", "o9")));
// 4. Gündem paylaşımı genel ayarda: yalnız tam yönetici değiştirir, sayaç herkesçe yazılır.
await t("yönetici gündemi paylaşır", true, setDoc(doc(db("adm"), "ayar", "genel"), { sayac: 1, gundemPaylasim: { birimler: ["planlama"], kisiler: [] } }));
await t("personel sayacı yazar, paylaşım aynı", true, setDoc(doc(db("pl"), "ayar", "genel"), { sayac: 2, gundemPaylasim: { birimler: ["planlama"], kisiler: [] } }));
await t("personel kendini paylaşıma ekleyemez", false, setDoc(doc(db("pl"), "ayar", "genel"), { sayac: 3, gundemPaylasim: { birimler: ["planlama"], kisiler: ["dv"] } }));
// Öneri görsellerinin Apps Script adresi: yalnız tam yönetici; personel sayacı yazarken adres aynı kalmalı.
await t("yönetici görsel adresini yazar", true, setDoc(doc(db("adm"), "ayar", "genel"), { sayac: 4, gundemPaylasim: { birimler: ["planlama"], kisiler: [] }, gorselAdresi: "https://script.google.com/macros/s/A/exec" }));
await t("personel sayacı yazar, görsel adresi aynı", true, setDoc(doc(db("pl"), "ayar", "genel"), { sayac: 5, gundemPaylasim: { birimler: ["planlama"], kisiler: [] }, gorselAdresi: "https://script.google.com/macros/s/A/exec" }));
await t("personel görsel adresini değiştiremez", false, setDoc(doc(db("pl"), "ayar", "genel"), { sayac: 6, gundemPaylasim: { birimler: ["planlama"], kisiler: [] }, gorselAdresi: "https://script.google.com/macros/s/B/exec" }));
await t("personel paylaşımı silemez", false, setDoc(doc(db("pl"), "ayar", "genel"), { sayac: 3 }));
// 5. Muhasebe gizli: yalnız muhasebe, tam yönetici, kademe müdürü ve muhasebe yetkilisi.
const anl = (u) => getDoc(doc(db(u), "muhasebeAnlasmalari", "mu"));
await t("muhasebe anlaşmayı okur", true, anl("mh"));
await t("muhasebe anlaşma yazar", true, setDoc(doc(db("mh"), "muhasebeAnlasmalari", "mu2"), { s: 0, j: JSON.stringify({ id: "mu2", tur: "parca" }) }));
await t("tam yönetici okur", true, anl("adm"));
await t("kademe müdürü (Input) okur", true, anl("ky"));
await t("muhasebe yetkisi verilen okur", true, anl("ym"));
await t("Newsdesk yöneticisi okuyamaz", false, anl("nd"));
await t("planlamacı okuyamaz", false, anl("pl"));
await t("planlamacı yazamaz", false, setDoc(doc(db("pl"), "muhasebeKapanislari", "x"), { s: 0, j: "{}" }));
await t("muhabir okuyamaz", false, anl("mu"));
await t("planlamacı tanımları da okuyamaz", false, getDocs(collection(db("pl"), "muhasebeTanimlari")));
// 6. Giriş kodu (src/girisKodu.ts): kodu bilen okur, listelenmez; davet yetkilisi yalnız giriş adresine yazar.
const KA = "ali.kaya@giris.plannersflow.net";
const kodYaz = (u, kod, v) => setDoc(doc(db(u), "girisKodlari", kod), v);
const bitis = Date.now() + 3600_000;
await t("davet yetkilisi kod yazar", true, kodYaz("dv", "ABCD2345", { eposta: KA, kullanici: "ali.kaya", bitis }));
await t("personel kod yazamaz", false, kodYaz("pl", "ABCD2346", { eposta: KA, kullanici: "ali.kaya", bitis }));
await t("kod gerçek adrese gösterilemez", false, kodYaz("dv", "ABCD2347", { eposta: "mu@x.test", kullanici: "mu", bitis }));
await t("koda fazladan alan yazılamaz", false, kodYaz("dv", "ABCD2348", { eposta: KA, kullanici: "ali.kaya", bitis, yetkiler: ["davet"] }));
const anonim = env.unauthenticatedContext().firestore();
await t("oturumsuz kodu okur", true, getDoc(doc(anonim, "girisKodlari", "ABCD2345")));
await t("oturumsuz kodları listeleyemez", false, getDocs(collection(anonim, "girisKodlari")));
await t("etkin personel kodları listeleyemez", false, getDocs(collection(db("pl"), "girisKodlari")));
// Kod hesabı ilk girişte kişi kaydını davetten kuruyor; süresi geçmiş davetle kuramıyor.
const kodDb = (uid, eposta) => env.authenticatedContext(uid, { email: eposta, email_verified: false }).firestore();
const davetYaz = (adres, ek) => env.withSecurityRulesDisabled((c) => setDoc(doc(c.firestore(), "davetler", adres), { eposta: adres, durum: "bekliyor", birim: "planlama", gorev: "planlamaci", rol: "personel", hesapYoneticisi: false, ...ek }));
const kodKisi = (uid, eposta) => kisi(uid, { birim: "planlama", rol: "personel", gorev: "planlamaci" }, { eposta });
await davetYaz(KA, { kod: "ABCD2345", bitis });
await t("kod hesabı kaydını kurar (doğrulamasız)", true, setDoc(doc(kodDb("ka1", KA), "kisiler", "ka1"), kodKisi("ka1", KA)));
const KB = "veli@giris.plannersflow.net";
await davetYaz(KB, { kod: "ABCD2349", bitis: Date.now() - 1000 });
await t("süresi geçmiş kodla kayıt kurulamaz", false, setDoc(doc(kodDb("kb1", KB), "kisiler", "kb1"), kodKisi("kb1", KB)));
await t("başkası kodu silemez", false, deleteDoc(doc(db("pl"), "girisKodlari", "ABCD2345")));
await t("kod sahibi kodunu siler", true, deleteDoc(doc(kodDb("ka1", KA), "girisKodlari", "ABCD2345")));
// Yeni kodda ad aynı kalır (girisKodu.ts → hesapAdresi): hesap "ad+n"de, ad kullaniciAdlari'ndan çözülür.
const KA2 = "ali.kaya+1@giris.plannersflow.net";
const adYaz = (u, ad, v) => setDoc(doc(db(u), "kullaniciAdlari", ad), v);
await t("davet yetkilisi adı yeni hesaba bağlar", true, adYaz("dv", "ali.kaya", { eposta: KA2 }));
await t("ad başka adın hesabına bağlanamaz", false, adYaz("dv", "veli", { eposta: KA2 }));
await t("ad gerçek adrese bağlanamaz", false, adYaz("dv", "ali.kaya", { eposta: "ali@x.test" }));
await t("personel adı bağlayamaz", false, adYaz("pl", "ali.kaya", { eposta: "ali.kaya+2@giris.plannersflow.net" }));
await t("oturumsuz adı okur", true, getDoc(doc(anonim, "kullaniciAdlari", "ali.kaya")));
await t("oturumsuz adları listeleyemez", false, getDocs(collection(anonim, "kullaniciAdlari")));
await t("davet yetkilisi +n adresine kod yazar", true, kodYaz("dv", "ABCD2350", { eposta: KA2, kullanici: "ali.kaya", bitis }));
await davetYaz(KA2, { kod: "ABCD2350", bitis });
await t("+n hesabı kaydını kurar", true, setDoc(doc(kodDb("ka2", KA2), "kisiler", "ka2"), kodKisi("ka2", KA2)));
// 7. Davetle ilk kayıt: adres doğrulanmış olmalı (davet edilecek adresle önceden hesap açan daveti üstlenmesin),
// rol ve görev davetteki gibi.
const DA = "davetli@x.test";
await davetYaz(DA, {});
const davetli = (uid, dogrulandi) => env.authenticatedContext(uid, { email: DA, email_verified: dogrulandi }).firestore();
const dKisi = (uid, o) => kisi(uid, { birim: "planlama", rol: "personel", gorev: "planlamaci", ...o }, { eposta: DA });
await t("doğrulanmamış adres daveti üstlenemez", false, setDoc(doc(davetli("da0", false), "kisiler", "da0"), dKisi("da0")));
await t("davetli kendini yönetici kuramaz", false, setDoc(doc(davetli("da1", true), "kisiler", "da1"), dKisi("da1", { rol: "yonetici" })));
await t("davetli görevini değiştiremez", false, setDoc(doc(davetli("da1", true), "kisiler", "da1"), dKisi("da1", { gorev: "yonetici" })));
await t("doğrulanmış davetli kaydını kurar", true, setDoc(doc(davetli("da1", true), "kisiler", "da1"), dKisi("da1")));
// Karakutu: yalnız ekleme; değiştirme ve silme kimseye yok, okuma yalnız tam yöneticiye.
const kk = (u, ek = {}) => ({ o: "o1", m: "mu", olay: "degisti", h: "oneriGeldi", k: u, j: "{}", u, z: serverTimestamp(), ...ek });
await t("muhabir karakutuya ekler", true, setDoc(doc(db("mu"), "karakutu", "kk1"), kk("mu")));
await t("personel karakutuya ekler", true, setDoc(doc(db("pl"), "karakutu", "kk2"), kk("pl")));
await t("başkasının uid'siyle eklenmez", false, setDoc(doc(db("pl"), "karakutu", "kk3"), kk("pl", { u: "adm" })));
await t("elle zamanla eklenmez", false, setDoc(doc(db("pl"), "karakutu", "kk4"), kk("pl", { z: 1 })));
await t("fazla alanla eklenmez", false, setDoc(doc(db("pl"), "karakutu", "kk5"), kk("pl", { x: 1 })));
await t("silinen kaydın satırı (koleksiyon ve kimlik) eklenir", true, setDoc(doc(db("pl"), "karakutu", "kk6"), kk("pl", { a: "paketler", b: "p-1" })));
await t("koleksiyonsuz kimlik eklenmez", false, setDoc(doc(db("pl"), "karakutu", "kk7"), kk("pl", { a: "paketler" })));
// Kullanım ölçümü: kendi biriminin günlük sayacı; başka birime ve fazla alana yazılmaz; okuyan tam yönetici.
const gunO = "2026-12-19";
const plBirim = (await getDoc(doc(db("adm"), "kisiler", "pl"))).data()?.birim;
await t("personel kendi biriminin ölçümünü artırır", true, setDoc(doc(db("pl"), "olcum", `${gunO}~${plBirim}`), { g: gunO, b: plBirim, s: { "d|ana": 1 } }, { merge: true }));
await t("başka birimin ölçümüne yazılmaz", false, setDoc(doc(db("pl"), "olcum", `${gunO}~baska`), { g: gunO, b: "baska", s: { "d|ana": 1 } }, { merge: true }));
await t("ölçüme fazla alan yazılmaz", false, setDoc(doc(db("pl"), "olcum", `${gunO}~${plBirim}`), { g: gunO, b: plBirim, ad: "x" }, { merge: true }));
await t("personel ölçümü okuyamaz", false, getDoc(doc(db("pl"), "olcum", `${gunO}~${plBirim}`)));
await t("tam yönetici ölçümü okur", true, getDoc(doc(db("adm"), "olcum", `${gunO}~${plBirim}`)));
await t("personel kurtarma kasasını okuyamaz", false, getDocs(collection(db("pl"), "kurtarma")));
await t("personel kurtarma kasasına kopya bırakır", true, setDoc(doc(db("pl"), "kurtarma", "k1"), { alan: "paketler", b: "p-1", j: "{}", u: "pl", z: serverTimestamp() }));
await t("personel karakutuyu değiştiremez", false, setDoc(doc(db("pl"), "karakutu", "kk2"), kk("pl", { j: "x" })));
await t("tam yönetici karakutuyu değiştiremez", false, updateDoc(doc(db("adm"), "karakutu", "kk1"), { j: "x" }));
await t("tam yönetici karakutudan silemez", false, deleteDoc(doc(db("adm"), "karakutu", "kk1")));
await t("muhabir karakutudan silemez", false, deleteDoc(doc(db("mu"), "karakutu", "kk1")));
await t("personel karakutuyu okuyamaz", false, getDoc(doc(db("pl"), "karakutu", "kk1")));
await t("muhabir karakutuyu okuyamaz", false, getDoc(doc(db("mu"), "karakutu", "kk1")));
await t("tam yönetici karakutuyu okur", true, getDoc(doc(db("adm"), "karakutu", "kk1")));
// Fikra (src/fikra.ts): Planlama gönderir; muhabir yalnız kendine geleni okur ve cevaplar, yenisini açamaz.
const fk = (id, kime, ek = {}) => ({ s: 0, j: JSON.stringify({ id, kisiId: kime, yazanId: "pl", baslik: "x", ...ek }), m: [kime, "pl"] });
await t("planlamacı fikra gönderir", true, setDoc(doc(db("pl"), "fikralar", "fk1"), fk("fk1", "mu")));
await t("planlamacı başka muhabire de gönderir", true, setDoc(doc(db("pl"), "fikralar", "fk2"), fk("fk2", "mu2")));
await t("muhabir kendi fikrasını okur", true, getDoc(doc(db("mu"), "fikralar", "fk1")));
await t("muhabir başkasının fikrasını okuyamaz", false, getDoc(doc(db("mu"), "fikralar", "fk2")));
await t("muhabir kendi fikrasını cevaplar", true, setDoc(doc(db("mu"), "fikralar", "fk1"), fk("fk1", "mu", { cevap: "gec" })));
await t("muhabir başkasının fikrasını cevaplayamaz", false, setDoc(doc(db("mu"), "fikralar", "fk2"), fk("fk2", "mu2", { cevap: "gec" })));
await t("muhabir yeni fikra açamaz", false, setDoc(doc(db("mu"), "fikralar", "fk3"), fk("fk3", "mu")));
await t("muhabir fikrayı başkasına aktaramaz", false, setDoc(doc(db("mu"), "fikralar", "fk1"), { ...fk("fk1", "mu"), m: ["mu2"] }));


// Haritada okunan yerler (haritaYerVeri.ts): haber merkezi ortak okur, yazar; muhabir hattının yerini görmez.
await t("personel haritada yer yazar", true, setDoc(doc(db("pl"), "haritaYerleri", "g-2026-12-29"), { v: { x1: "{}" } }, { merge: true }));
await t("başka personel okur", true, getDoc(doc(db("adm"), "haritaYerleri", "g-2026-12-29")));
await t("muhabir haritanın yerlerini okuyamaz", false, getDoc(doc(db("mu"), "haritaYerleri", "g-2026-12-29")));
await t("muhabir haritada yer yazamaz", false, setDoc(doc(db("mu"), "haritaYerleri", "elle"), { a: { x: "{}" } }, { merge: true }));

// WhatsApp: bot kişi kaydı olmayan ayrı hesap; kimliği ayar/whatsapp'ta (tam yönetici yazar).
await t("personel bot kimliğini yazamaz", false, setDoc(doc(db("pl"), "ayar", "whatsapp"), { botUid: "pl" }));
await t("tam yönetici bot kimliğini yazar", true, setDoc(doc(db("adm"), "ayar", "whatsapp"), { botUid: "bot", gruplar: {}, numaralar: [] }));
const wa = (id) => ({ j: JSON.stringify({ id, zaman: "2026-12-14T10:00:00Z", sohbet: "g1@g.us", grup: true, numara: "905000000000", tur: "metin", metin: "x" }), z: serverTimestamp() });
await t("bot mesaj yazar", true, setDoc(doc(db("bot"), "whatsappMesajlari", "w1"), wa("w1")));
await t("bot belgeye fazla alan yazamaz", false, setDoc(doc(db("bot"), "whatsappMesajlari", "w2"), { ...wa("w2"), m: ["mu"] }));
await t("bot sunucu zamanı yerine kendi zamanını yazamaz", false, setDoc(doc(db("bot"), "whatsappMesajlari", "w3"), { ...wa("w3"), z: new Date(0) }));
await t("bot durumunu yazar", true, setDoc(doc(db("bot"), "ayar", "whatsappDurum"), { j: "{}", z: serverTimestamp() }));
await t("bot grup ayarını okur", true, getDoc(doc(db("bot"), "ayar", "whatsapp")));
await t("bot grup ayarını değiştiremez", false, setDoc(doc(db("bot"), "ayar", "whatsapp"), { botUid: "bot", gruplar: { g1: { izle: true } } }));
await t("bot öneri yazamaz", false, setDoc(doc(db("bot"), "oneriler", "ob"), { s: 0, j: JSON.stringify({ id: "ob", durum: "yeni" }) }));
await t("bot genel ayarı yazamaz", false, setDoc(doc(db("bot"), "ayar", "genel"), { j: "{}" }));
await t("bot kişileri okuyamaz", false, getDoc(doc(db("bot"), "kisiler", "pl")));
await t("bot eski mesajı siler", true, deleteDoc(doc(db("bot"), "whatsappMesajlari", "w1")));
await setDoc(doc(db("bot"), "whatsappMesajlari", "w4"), wa("w4"));
await t("başka hesap mesaj yazamaz", false, setDoc(doc(db("yabanci"), "whatsappMesajlari", "w5"), wa("w5")));
await t("personel mesajları okur", true, getDoc(doc(db("pl"), "whatsappMesajlari", "w4")));
await t("personel mesaj yazamaz", false, setDoc(doc(db("pl"), "whatsappMesajlari", "w4"), wa("w4")));
await t("personel mesaj silemez", false, deleteDoc(doc(db("pl"), "whatsappMesajlari", "w4")));
await t("personel bot durumunu yazamaz", false, setDoc(doc(db("pl"), "ayar", "whatsappDurum"), { j: "{}", z: serverTimestamp() }));
await t("personel bot durumunu okur", true, getDoc(doc(db("pl"), "ayar", "whatsappDurum")));
await t("muhabir mesajları okuyamaz", false, getDoc(doc(db("mu"), "whatsappMesajlari", "w4")));
await t("muhabir grup ayarını okuyamaz", false, getDoc(doc(db("mu"), "ayar", "whatsapp")));
await t("personel genel ayarı yazmaya devam eder", true, setDoc(doc(db("pl"), "ayar", "gecici"), { j: "{}" }));

// Bayat sekme (kullanıcı: kesinleşmiş plan eski şablonla yeniden yazıldı)
const plan = (o) => ({ s: 0, j: JSON.stringify({ id: "nd-x", tarih: "2026-12-28", durum: "onayli", ekip: [], olusturan: "sistem", olusturma: "2026-12-26T22:18:15.543Z", ...o }), z: serverTimestamp() });
await t("plan açılır", true, setDoc(doc(db("pl"), "planlar", "nd-x"), plan({ durum: "taslak" })));
await t("plan düzenlenir, onaylanır", true, setDoc(doc(db("pl"), "planlar", "nd-x"), plan({ ekip: [{ kisiId: "pl", gorev: "x" }] })));
await t("duran plan yeniden kurulamaz", false, setDoc(doc(db("adm"), "planlar", "nd-x"), plan({ durum: "taslak", olusturma: "2026-12-27T19:43:33.283Z" })));
await t("plan silinir", true, setDoc(doc(db("pl"), "planlar", "nd-x"), { silindi: true, z: serverTimestamp() }));
await t("silinen plan yeniden açılır", true, setDoc(doc(db("pl"), "planlar", "nd-x"), plan({ olusturma: "2026-12-27T19:43:33.283Z" })));
await env.withSecurityRulesDisabled((c) => setDoc(doc(c.firestore(), "ayar", "genel"), { sayac: 523 }));
await t("sayaç artar", true, setDoc(doc(db("pl"), "ayar", "genel"), { sayac: 524 }));
await t("sayaç aynı anda açan tarayıcıda birkaç geri olabilir", true, setDoc(doc(db("pl"), "ayar", "genel"), { sayac: 520 }));
await t("sayaç çok gerileyemez", false, setDoc(doc(db("adm"), "ayar", "genel"), { sayac: 379 }));

console.log(`\n${gec} geçti, ${kal} kaldı`);
await env.cleanup();
process.exit(kal ? 1 : 0);
