// Cihazların kurtarma kasasına bıraktığı önbellek kopyalarını geri yazar: yalnız hâlâ silinmiş ve silinme anı
// hata penceresinde (HATA_BAS–HATA_SON) olan belgelere. Aynı belgenin birden çok kopyası varsa en uzunu (en dolu).
// Günlüğe içerik yazılmaz (depo açık), yalnız sayılar.
import { GoogleAuth } from "google-auth-library";
import fs from "node:fs";

const anahtar = JSON.parse(fs.readFileSync(process.env.ANAHTAR_YOLU, "utf8"));
const KOK = `https://firestore.googleapis.com/v1/projects/${anahtar.project_id}/databases/(default)/documents`;
const UYGULA = process.env.UYGULA === "kasa-evet";
const HATA_BAS = "2026-12-19T07:37:00Z", HATA_SON = "2026-12-19T08:17:00Z";
const istemci = await new GoogleAuth({ credentials: anahtar, scopes: ["https://www.googleapis.com/auth/datastore"] }).getClient();
const iste = async (yol, govde) => (await istemci.request({ url: `${KOK}${yol}`, method: "POST", data: govde })).data;
const listele = async (kol) => (await iste(":runQuery", { structuredQuery: { from: [{ collectionId: kol }] } })).filter((x) => x.document).map((x) => x.document);

const kasa = await listele("kurtarma");
const enIyi = new Map();
for (const k of kasa) {
  const alan = k.fields?.alan?.stringValue, b = k.fields?.b?.stringValue, j = k.fields?.j?.stringValue;
  if (!alan || !b || !j) continue;
  const a = `${alan}/${b}`;
  if (!enIyi.has(a) || enIyi.get(a).length < j.length) enIyi.set(a, j);
}
console.log("kasadaki kopya", kasa.length, "ayrı belge", enIyi.size);
const ozet = {}, yazilar = [];
const simdiler = new Map();
for (const [a, j] of enIyi) {
  const [alan, b] = a.split("/");
  if (!simdiler.has(alan)) simdiler.set(alan, new Map((await listele(alan)).map((d) => [d.name.split("/").pop(), d])));
  const s = simdiler.get(alan).get(b);
  const silik = s?.fields?.silindi?.booleanValue === true;
  const an = s?.fields?.z?.timestampValue ?? "";
  if (!s || !silik || an < HATA_BAS || an > HATA_SON) continue;
  const alanlar = {};
  for (const [ad, v] of Object.entries(JSON.parse(j))) {
    if (typeof v === "string") alanlar[ad] = { stringValue: v };
    else if (typeof v === "number") alanlar[ad] = Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
    else if (typeof v === "boolean") alanlar[ad] = { booleanValue: v };
  }
  if (!alanlar.j) continue;
  yazilar.push({ update: { name: s.name, fields: alanlar }, updateTransforms: [{ fieldPath: "z", setToServerValue: "REQUEST_TIME" }] });
  ozet[alan] = (ozet[alan] ?? 0) + 1;
}
console.log("geri yazılacak", JSON.stringify(ozet), "toplam", yazilar.length);
if (!UYGULA) process.exit(0);
for (let i = 0; i < yazilar.length; i += 400) await iste(":commit", { writes: yazilar.slice(i, i + 400) });
console.log("Geri yazıldı.");
