// Silinen 51 özel yayın paketini sunucudaki izlerden yeniden kurar: başlık, açıklama, tür, biçim, son tarih
// özel yayının paket önerisinden; muhabir silme izindeki erişim listesinden ya da öneriden; durum ve zamanlar
// hareketlerden. Asıl kod hiçbir yerde kalmadı: çakışmasın diye ayrı kod (TRT-AR-2026-Knn). Başlığı olmayan
// paket yazılmaz, yalnız sayılır. Kasadan sonra çalışır: kasanın geri yazdığı (artık silinmemiş) pakete dokunmaz.
// Günlüğe içerik yazılmaz (depo açık), yalnız sayılar.
import { GoogleAuth } from "google-auth-library";
import fs from "node:fs";

const anahtar = JSON.parse(fs.readFileSync(process.env.ANAHTAR_YOLU, "utf8"));
const istemci = await new GoogleAuth({ credentials: anahtar, scopes: ["https://www.googleapis.com/auth/datastore"] }).getClient();
const KOK = `https://firestore.googleapis.com/v1/projects/${anahtar.project_id}/databases/(default)/documents`;
const UYGULA = process.env.UYGULA === "izden-evet";
const iste = async (yol, govde) => (await istemci.request({ url: `${KOK}${yol}`, method: "POST", data: govde })).data;
const listele = async (kol) => (await iste(":runQuery", { structuredQuery: { from: [{ collectionId: kol }] } })).filter((x) => x.document).map((x) => x.document);
const sil = (d) => d.fields?.silindi?.booleanValue === true;
const bid = (d) => decodeURIComponent(d.name.split("/").pop());
const oku = (d) => { try { return JSON.parse(d.fields?.j?.stringValue ?? ""); } catch { return null; } };

const paketDocs = await listele("paketler");
const silinen = paketDocs.filter((d) => sil(d) && (d.fields?.z?.timestampValue ?? "").startsWith("2026-12-19T07:39"));
const enBuyukS = Math.max(0, ...paketDocs.map((d) => Number(d.fields?.s?.doubleValue ?? d.fields?.s?.integerValue ?? 0)));
const ozeller = new Map((await listele("ozel")).filter((d) => !sil(d)).map((d) => [bid(d), oku(d)]));
const oneri = new Map();
for (const o of ozeller.values()) for (const x of o?.paketOnerileri ?? []) if (x.paketId) oneri.set(x.paketId, { x, o });
const kisiler = new Map((await listele("kisiler")).map((d) => [bid(d), oku(d)]));
const hareket = new Map();
for (const d of await listele("hareketler")) {
  if (sil(d)) continue;
  const h = oku(d);
  if (h?.paketId) hareket.set(h.paketId, [...(hareket.get(h.paketId) ?? []), h]);
}

const yazilar = [];
const say = { silinen: silinen.length, basligi_var: 0, basliksiz: 0, muhabirli: 0, tamamlandi: 0, iptal: 0, onaylandi: 0, gorev_verilmis: 0 };
let no = 0;
for (const d of silinen) {
  const id = bid(d);
  const kaynak = oneri.get(id);
  if (!kaynak) { say.basliksiz++; continue; }
  say.basligi_var++;
  const { x, o } = kaynak;
  const hs = (hareket.get(id) ?? []).sort((a, b) => (a.zaman < b.zaman ? -1 : 1));
  const ilk = (...tip) => hs.find((h) => tip.includes(h.tip));
  const son = (...tip) => [...hs].reverse().find((h) => tip.includes(h.tip));
  const izListe = (d.fields?.m?.arrayValue?.values ?? []).map((v) => v.stringValue).filter(Boolean);
  const muhabirId = x.muhabirId ?? izListe[0];
  const muhabir = kisiler.get(muhabirId);
  const gorev = ilk("paketGorevVerildi", "ozelPaketAtandi", "gorevVerildi");
  const bitti = son("tamamlandi", "ozelPaketTeslim", "videoOnaylandi");
  const iptal = son("paketIptal");
  const durum = iptal && (!bitti || iptal.zaman > bitti.zaman) ? "iptal" : bitti ? "tamamlandi" : "onaylandi";
  const teslimGunu = son("paketTeslimGunu");
  const hazirlayan = x.kaynak === "inhouse" ? son("ozelPaketAtandi")?.veri?.kime : undefined;
  no++;
  const paket = {
    id,
    kod: `TRT-AR-2026-K${String(no).padStart(2, "0")}`,
    baslik: x.baslik,
    sehir: muhabir?.sehir ?? "istanbul",
    ozelId: o.id,
    ozelKaynak: x.kaynak,
    ozelAd: o.ad,
    ...(x.sonTarih ? { sonTarih: x.sonTarih } : {}),
    ...(teslimGunu?.veri?.yayin === "1" && teslimGunu.veri.tarih ? { yayinGunu: teslimGunu.veri.tarih } : {}),
    ...(muhabirId ? { muhabirId } : {}),
    ...(hazirlayan ? { hazirlayanId: hazirlayan } : {}),
    ...(muhabirId && x.kaynak === "dis" && !gorev && durum === "onaylandi" ? { ozelGorevBekliyor: true } : {}),
    ...(gorev ? { gorevZamani: gorev.zaman } : {}),
    ...(ilk("ozelPaketBasladi") ? { ozelBasladi: ilk("ozelPaketBasladi").zaman } : {}),
    ...(ilk("videoGeldi") ? { muhabirTeslimi: ilk("videoGeldi").zaman } : {}),
    aciklama: x.aciklama ?? "",
    tur: x.tur,
    bicim: x.bicim,
    durum,
    sahaGerekli: false,
    notlar: [],
    olusturma: x.iz?.[0]?.zaman ?? hs[0]?.zaman ?? new Date().toISOString(),
    guncelleme: new Date().toISOString(),
  };
  say[durum]++;
  if (muhabirId) say.muhabirli++;
  if (gorev) say.gorev_verilmis++;
  const m = [paket.muhabirId].filter(Boolean);
  yazilar.push({
    update: { name: d.name, fields: { s: { doubleValue: enBuyukS + no }, j: { stringValue: JSON.stringify(paket) }, m: { arrayValue: { values: m.map((v) => ({ stringValue: v })) } } } },
    updateTransforms: [{ fieldPath: "z", setToServerValue: "REQUEST_TIME" }],
  });
}
console.log(JSON.stringify(say));
if (!UYGULA) { console.log("Deneme: yazılmadı."); process.exit(0); }
await iste(":commit", { writes: yazilar });
console.log("Geri yazıldı", yazilar.length);
