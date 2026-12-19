// Yedekten geri yazma (elle tetiklenir): yedekte olup şimdi silinmiş (silindi işareti) ya da hiç olmayan
// belgeler, yedekteki haliyle yazılır. Şimdi duran ve değişmiş belgeye dokunulmaz: yedekten sonraki emek
// ezilmesin. KOLLAR boşsa bütün koleksiyonlar. UYGULA=evet değilse yalnız sayar. Günlüğe yalnız sayı.
import { GoogleAuth } from "google-auth-library";
import fs from "node:fs";
import { yedegiAc, yedekAnahtari } from "./coz.mjs";

const anahtar = JSON.parse(fs.readFileSync(process.env.ANAHTAR_YOLU, "utf8"));
const yedek = yedegiAc(process.env.YEDEK_DOSYASI, yedekAnahtari(anahtar));
if (yedek.proje !== anahtar.project_id) throw new Error("Yedek başka projenin");
const istemci = await new GoogleAuth({ credentials: anahtar, scopes: ["https://www.googleapis.com/auth/datastore"] }).getClient();
const KOK = `https://firestore.googleapis.com/v1/projects/${anahtar.project_id}/databases/(default)/documents`;
const iste = async (yol, govde) => (await istemci.request({ url: `${KOK}${yol}`, method: "POST", data: govde })).data;
const secili = (process.env.KOLLAR ?? "").split(",").map((x) => x.trim()).filter(Boolean);
const silik = (f) => f?.silindi?.booleanValue === true;

console.log("yedeğin anı", yedek.zaman);
const yazilar = [], ozet = {};
for (const [kol, belgeler] of Object.entries(yedek.koleksiyonlar)) {
  if (secili.length && !secili.includes(kol)) continue;
  const simdi = new Map();
  for (let i = 0; i < belgeler.length; i += 300) {
    const r = await iste(":batchGet", { documents: belgeler.slice(i, i + 300).map((d) => d.name) });
    for (const x of r) if (x.found) simdi.set(x.found.name, x.found);
  }
  let n = 0;
  for (const d of belgeler) {
    if (silik(d.fields)) continue;
    const s = simdi.get(d.name);
    if (s && !silik(s.fields)) continue;
    const { z: _z, ...alanlar } = d.fields;
    yazilar.push({ update: { name: d.name, fields: alanlar }, ...(d.fields.z ? { updateTransforms: [{ fieldPath: "z", setToServerValue: "REQUEST_TIME" }] } : {}) });
    n++;
  }
  if (n) ozet[kol] = n;
}
console.log("geri yazılacak", JSON.stringify(ozet), "toplam", yazilar.length);
if (process.env.UYGULA !== "evet") { console.log("Deneme: yazılmadı."); process.exit(0); }
for (let i = 0; i < yazilar.length; i += 400) await iste(":commit", { writes: yazilar.slice(i, i + 400) });
console.log("Geri yazıldı.");
