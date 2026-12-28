// 27.12.2026 19:43-19:45 UTC'de uyanan eski sekmenin bozduğu kayıtları onarır (kullanıcı): 28 Aralık planı 11 Aralık'ın
// şablonuyla yeniden kurulmuştu. Önceki hal 13:36 yedeğinden; o andan sonra kişinin elle değiştirdiğine dokunulmaz, her
// yazış belgenin okunan hali değişmediyse geçer. UYGULA=evet değilse yalnız sayar. Günlükte içerik yok.
import { GoogleAuth } from "google-auth-library";
import fs from "node:fs";
import { yedegiAc, yedekAnahtari } from "../yedek/coz.mjs";

const anahtar = JSON.parse(fs.readFileSync(process.env.ANAHTAR_YOLU, "utf8"));
const yedek = yedegiAc(process.env.YEDEK1, yedekAnahtari(anahtar)).koleksiyonlar;
const istemci = await new GoogleAuth({ credentials: anahtar, scopes: ["https://www.googleapis.com/auth/datastore"] }).getClient();
const KOK = `https://firestore.googleapis.com/v1/projects/${anahtar.project_id}/databases/(default)/documents`;
const AD = `projects/${anahtar.project_id}/databases/(default)/documents`;
const iste = async (yol, govde) => (await istemci.request({ url: `${KOK}${yol}`, method: "POST", data: govde })).data;
const listele = async (kol) => (await iste(":runQuery", { structuredQuery: { from: [{ collectionId: kol }] } })).filter((x) => x.document).map((x) => x.document);
const kim = (d) => d.name.split("/").pop();
const eski = (kol, id) => yedek[kol]?.find((d) => kim(d) === id);
const silik = (d) => d?.fields?.silindi?.booleanValue === true;
const j = (d) => (d?.fields?.j ? JSON.parse(d.fields.j.stringValue) : undefined);
const BAS = "2026-12-27T19:43:00Z", BIT = "2026-12-27T19:47:00Z";
const pencerede = (d) => d.updateTime >= BAS && d.updateTime <= BIT;

const simdi = {};
for (const kol of ["planlar", "planBasliklari", "gelismeler", "paketler", "canliYayinlar"]) simdi[kol] = new Map((await listele(kol)).map((d) => [kim(d), d]));
const tek = async (kol, ids) => { for (const x of await iste(":batchGet", { documents: ids.map((i) => `${AD}/${kol}/${i}`) })) if (x.found) (simdi[kol] ??= new Map()).set(kim(x.found), x.found); };
await tek("oneriler", ["omx3h4o2151vf", "omx5pllaxya0o", "omx62gyx3luei", "omxd1fj25zpao", "omxegw39bzn9w", "omxeh7amyrmh7", "omxejyaqoec36", "omxey8uc8gzfj", "omxfs273t1qhv", "omxg34twljy9r", "omxg50lngeyuc", "omxgh56lhx0yg"]);
await tek("cagrilar", ["oc-ND-20261214", "oc-ND-20261215", "oc-ND-20261216"]);
await tek("ayar", ["genel"]);

const yazilar = [], ozet = {};
const Z = [{ fieldPath: "z", setToServerValue: "REQUEST_TIME" }];
const say = (a, n = 1) => (ozet[a] = (ozet[a] ?? 0) + n);
const yaz = (d, alanlar, ad, zamanli = true) => { const { z: _z, ...f } = alanlar; yazilar.push({ update: { name: d.name, fields: f }, ...(zamanli && { updateTransforms: Z }), currentDocument: { updateTime: d.updateTime } }); say(ad); };
const yazJ = (d, o, ad) => yaz(d, { ...d.fields, j: { stringValue: JSON.stringify(o) } }, ad);
const sil = (d, ad) => yaz(d, { silindi: { booleanValue: true }, ...(d.fields.m && { m: d.fields.m }) }, ad);
const dokunulmamis = (l) => l.length > 0 && l.every((e) => e.onceki);

// 28 Aralık
const P = "nd-2026-12-28", Q = "nd-2026-12-29";
const once = j(eski("planlar", P)), p28d = simdi.planlar.get(P), p28 = j(p28d);
const bayatPb = `${P}-1u5qknv`, bayat = [];
if (p28.kopyaKaynagi === "nd-2026-12-11") {
  const { basliklar: _b, ...o } = p28;
  o.kopyaKaynagi = once.kopyaKaynagi;
  if (dokunulmamis(o.ekip)) { o.ekip = once.ekip; o.staffingPosta = once.staffingPosta; say("28 ekibi"); }
  if (o.durum === "taslak") { o.durum = "onayli"; say("28 onayı"); }
  yazJ(p28d, o, "28 planı");
}
const pb28 = simdi.planBasliklari.get(`${P}~${bayatPb}`);
for (const d of simdi.gelismeler.values()) { const g = j(d); if (g?.planId === P && g.onceki && d.updateTime >= BAS && !eski("gelismeler", kim(d))) { bayat.push(g); sil(d, "28 eski gelişme"); } }
if (pb28 && !silik(pb28)) {
  const bagli = [...simdi.gelismeler.values(), ...simdi.paketler.values(), ...simdi.canliYayinlar.values()].filter((d) => { const x = j(d); return x?.planBaslikId === bayatPb && !bayat.some((g) => g.id === x.id); });
  // Altına sonradan yeni iş girildiyse başlık durur, elle bakılır.
  if (bagli.length) say("28 fazla başlıkta yeni iş var, dokunulmadı", bagli.length);
  else sil(pb28, "28 fazla başlık");
}

// 29 Aralık: bozuk 28'den kopyalandı
const p29d = simdi.planlar.get(Q), p29 = j(p29d);
if (p29) {
  if (p29.durum === "taslak" && dokunulmamis(p29.ekip)) yazJ(p29d, { ...p29, ekip: once.ekip.map((e) => ({ ...e, onceki: true })) }, "29 ekibi");
  const metinler = new Set(bayat.map((g) => g.metin));
  for (const d of simdi.gelismeler.values()) { const g = j(d); if (g?.planId === Q && g.onceki && metinler.has(g.metin)) sil(d, "29 eski gelişme"); }
  const cift = simdi.planBasliklari.get(`${Q}~${Q}-1mujaam`), asil = simdi.planBasliklari.get(`${Q}~${Q}-1br9igh`);
  if (cift && asil && !silik(cift) && !silik(asil)) {
    for (const kol of ["gelismeler", "paketler", "canliYayinlar"]) for (const d of simdi[kol].values()) { const x = j(d); if (x?.planId === Q && x.planBaslikId === `${Q}-1mujaam`) yazJ(d, { ...x, planBaslikId: `${Q}-1br9igh` }, "29 aynı adlı başlıktan taşınan"); }
    const a = j(asil), ek = (j(cift).muhabirler ?? []).filter((m) => !a.muhabirler.some((x) => x.kisiId === m.kisiId));
    if (ek.length) yazJ(asil, { ...a, muhabirler: [...a.muhabirler, ...ek] }, "29 başlığın muhabirleri");
    sil(cift, "29 aynı adlı ikinci başlık");
  }
}

// Öneriler: yedekte duran, o sekmenin sildiği
for (const [id, d] of simdi.oneriler) { const e = eski("oneriler", id); if (silik(d) && pencerede(d) && e && !silik(e)) yaz(d, e.fields, "silinen öneri"); }
for (const kol of ["cagrilar", "paketler", "planlar"])
  for (const id of kol === "cagrilar" ? simdi.cagrilar.keys() : kol === "paketler" ? ["pmx35tm37zwle", "pmx35ufjv92zs"] : ["nd-2026-12-09", "nd-2026-12-10"]) {
    const d = simdi[kol].get(id), e = eski(kol, id);
    if (d && e && pencerede(d) && !silik(e)) yaz(d, e.fields, `eski hale: ${kol}`, !!e.fields.z);
  }

// Genel ayar: kod sayacı, staffing eşleşmeleri, rapor işaretleri
const kodlar = [...simdi.paketler.values()].map(j).filter(Boolean).map((p) => p.kod);
const enBuyuk = Math.max(...kodlar.map((k) => Number(/^TRT-AR-2026-(\d+)$/.exec(k ?? "")?.[1] ?? 0)));
const g = simdi.ayar.get("genel"), ge = eski("ayar", "genel");
const sayac = Math.max(Number(g.fields.sayac.integerValue ?? 0), Number(ge.fields.sayac.integerValue ?? 0), enBuyuk);
const f = structuredClone(g.fields);
f.sayac = { integerValue: String(sayac) };
f.staffingEslesmeleri = { mapValue: { fields: { ...(ge.fields.staffingEslesmeleri?.mapValue?.fields ?? {}), ...(g.fields.staffingEslesmeleri?.mapValue?.fields ?? {}) } } };
const rap = [...new Set([ge, g].flatMap((x) => (x.fields.oneriRaporlari?.arrayValue?.values ?? []).map((y) => y.stringValue)))].sort();
f.oneriRaporlari = { arrayValue: { values: rap.map((stringValue) => ({ stringValue })) } };
if (JSON.stringify(f) !== JSON.stringify(g.fields)) yaz(g, f, "genel ayar", false);
console.log("sayaç", g.fields.sayac.integerValue, "→", sayac, "eşleşme", Object.keys(g.fields.staffingEslesmeleri?.mapValue?.fields ?? {}).length, "→", Object.keys(f.staffingEslesmeleri.mapValue.fields).length);
console.log("aynı kodlu paket", kodlar.length - new Set(kodlar).size, "28 durum", p28.durum, "ekip", p28.ekip.length, "→", once.ekip.length, "29 ekip", p29?.ekip.length);
console.log("yazılacak", JSON.stringify(ozet), "belge", yazilar.length);
if (process.env.UYGULA !== "onar-28aralik-evet") { console.log("Deneme: yazılmadı."); process.exit(0); }
await iste(":commit", { writes: yazilar });
console.log("Yazıldı.");
