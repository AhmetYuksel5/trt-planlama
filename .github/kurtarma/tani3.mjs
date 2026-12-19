// Salt okuma: silinen 51 özel yayın paketinin kimliğinin geçtiği her yerde, kimliği taşıyan nesnenin hangi
// alanları tuttuğu (yalnız alan adları ve sayılar; değer yazılmaz, depo açık). Yeniden kurmanın kaynağını bulmak için.
import { GoogleAuth } from "google-auth-library";
import fs from "node:fs";

const anahtar = JSON.parse(fs.readFileSync(process.env.ANAHTAR_YOLU, "utf8"));
const istemci = await new GoogleAuth({ credentials: anahtar, scopes: ["https://www.googleapis.com/auth/datastore"] }).getClient();
const KOK = `https://firestore.googleapis.com/v1/projects/${anahtar.project_id}/databases/(default)/documents`;
const iste = async (yol, govde) => (await istemci.request({ url: `${KOK}${yol}`, method: "POST", data: govde })).data;
const listele = async (kol) => (await iste(":runQuery", { structuredQuery: { from: [{ collectionId: kol }] } })).filter((x) => x.document).map((x) => x.document);
const sil = (d) => d.fields?.silindi?.booleanValue === true;
const bid = (d) => decodeURIComponent(d.name.split("/").pop());

const pak = (await listele("paketler")).filter((d) => sil(d) && (d.fields?.z?.timestampValue ?? "").startsWith("2026-12-19T07:39"));
const idler = new Set(pak.map(bid));
console.log("silinen paket", idler.size, "silme izinde m olan", pak.filter((d) => d.fields?.m).length);

const kollar = (await iste(":listCollectionIds", { pageSize: 300 })).collectionIds ?? [];
console.log("koleksiyonlar", kollar.length);
const ozet = new Map(); // kol › yol › {anahtarlar, paketler}
const kaydet = (kol, yol, nesne, p) => {
  const a = `${kol} ${yol}`;
  if (!ozet.has(a)) ozet.set(a, { anahtar: new Map(), paket: new Set() });
  const o = ozet.get(a);
  o.paket.add(p);
  for (const k of Object.keys(nesne)) o.anahtar.set(k, (o.anahtar.get(k) ?? 0) + 1);
};
const gez = (kol, v, yol) => {
  if (Array.isArray(v)) return v.forEach((x) => gez(kol, x, yol + "[]"));
  if (!v || typeof v !== "object") return;
  for (const [k, x] of Object.entries(v)) {
    if (typeof x === "string" && idler.has(x)) kaydet(kol, `${yol}.${k}`, v, x);
    else gez(kol, x, `${yol}.${k.match(/^[a-z]+$/i) ? k : "*"}`);
  }
};
for (const kol of kollar) {
  if (["paketler", "kurtarma"].includes(kol)) continue;
  let l;
  try { l = await listele(kol); } catch { console.log(kol, "okunamadı"); continue; }
  for (const d of l) {
    if (sil(d)) continue;
    const f = d.fields ?? {};
    if (idler.has(bid(d))) console.log(kol, "kimliği paketle aynı belge var");
    const j = f.j?.stringValue;
    if (j) { try { gez(kol, JSON.parse(j), "j"); } catch {} }
    for (const [k, v] of Object.entries(f)) if (v.stringValue && k !== "j" && idler.has(v.stringValue)) kaydet(kol, k, Object.fromEntries(Object.keys(f).map((x) => [x, 1])), v.stringValue);
    // Yjs durumunda (serbest belge) kimlik düz metin olarak geçer.
    const y = f.yjs?.stringValue;
    if (y) { const t = Buffer.from(y, "base64").toString("latin1"); for (const p of idler) if (t.includes(p)) kaydet(kol, "yjs", { yjs: 1 }, p); }
  }
}
for (const [a, o] of [...ozet].sort((x, y) => y[1].paket.size - x[1].paket.size))
  console.log(a, "paket", o.paket.size, "alanlar", [...o.anahtar].map(([k, n]) => `${k}:${n}`).join(","));
