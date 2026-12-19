// Tek paketin yayın gününü kaldırır (TBC): kurtarmada eski gün ataması alınmış, sonradan gün kaldırılmıştı.
// PAKET: paket kimliği. Günlüğe yalnız var/yok.
import { GoogleAuth } from "google-auth-library";
import fs from "node:fs";

const anahtar = JSON.parse(fs.readFileSync(process.env.ANAHTAR_YOLU, "utf8"));
const istemci = await new GoogleAuth({ credentials: anahtar, scopes: ["https://www.googleapis.com/auth/datastore"] }).getClient();
const KOK = `projects/${anahtar.project_id}/databases/(default)/documents`;
const ad = `${KOK}/paketler/${process.env.PAKET}`;
const d = (await istemci.request({ url: `https://firestore.googleapis.com/v1/${ad}` })).data;
const p = JSON.parse(d.fields.j.stringValue);
console.log("yayın günü vardı", !!p.yayinGunu);
delete p.yayinGunu;
delete p.yayinSaati;
p.guncelleme = new Date().toISOString();
await istemci.request({
  url: `https://firestore.googleapis.com/v1/${KOK}:commit`,
  method: "POST",
  data: { writes: [{ update: { name: ad, fields: { ...d.fields, j: { stringValue: JSON.stringify(p) } } }, updateMask: { fieldPaths: ["j"] }, updateTransforms: [{ fieldPath: "z", setToServerValue: "REQUEST_TIME" }] }] },
});
console.log("yazıldı");
