// Firestore'un bütün kök koleksiyonlarını okuyup tek dosyaya yazar, sıkıştırır ve şifreler (AES-256-GCM,
// anahtar hizmet hesabından türetilir: coz.mjs → yedekAnahtari). Depo ve iş çıktıları herkese açık: düz veri hiçbir yere yazılmaz.
// 19.12.2026'da açılış hatası özel yayın paketlerini silmiş, Firestore bir saatten eskiye dönemediği için
// çoğu ancak izlerden kurulabilmişti; bu yüzden altı saatte bir tam kopya.
import { GoogleAuth } from "google-auth-library";
import crypto from "node:crypto";
import fs from "node:fs";
import zlib from "node:zlib";
import { yedekAnahtari } from "./coz.mjs";

const anahtar = JSON.parse(fs.readFileSync(process.env.ANAHTAR_YOLU, "utf8"));
const sifre = yedekAnahtari(anahtar);
const istemci = await new GoogleAuth({ credentials: anahtar, scopes: ["https://www.googleapis.com/auth/datastore"] }).getClient();
const KOK = `https://firestore.googleapis.com/v1/projects/${anahtar.project_id}/databases/(default)/documents`;
const iste = async (yol, govde) => (await istemci.request({ url: `${KOK}${yol}`, method: "POST", data: govde })).data;

const kollar = [];
for (let sayfa; ; ) {
  const r = await iste(":listCollectionIds", { pageSize: 300, ...(sayfa && { pageToken: sayfa }) });
  kollar.push(...(r.collectionIds ?? []));
  if (!(sayfa = r.nextPageToken)) break;
}
// Büyük koleksiyon tek sorguda zaman aşımına uğramasın: kimliğe göre 1000'erlik sayfalar.
const oku = async (kol) => {
  const l = [];
  for (let son; ; ) {
    const q = { from: [{ collectionId: kol }], orderBy: [{ field: { fieldPath: "__name__" } }], limit: 1000, ...(son && { startAt: { values: [{ referenceValue: son }], before: false } }) };
    const r = (await iste(":runQuery", { structuredQuery: q })).filter((x) => x.document).map((x) => x.document);
    l.push(...r);
    if (r.length < 1000) return l;
    son = r[r.length - 1].name;
  }
};
const veri = { zaman: new Date().toISOString(), proje: anahtar.project_id, koleksiyonlar: {} };
let toplam = 0;
for (const kol of kollar) {
  const l = await oku(kol);
  veri.koleksiyonlar[kol] = l.map((d) => ({ name: d.name, fields: d.fields ?? {}, updateTime: d.updateTime }));
  toplam += l.length;
}
const ham = zlib.gzipSync(Buffer.from(JSON.stringify(veri)), { level: 9 });
const iv = crypto.randomBytes(12);
const c = crypto.createCipheriv("aes-256-gcm", sifre, iv);
const sifreli = Buffer.concat([Buffer.from("PFY1"), iv, c.update(ham), c.final(), c.getAuthTag()]);
fs.writeFileSync(process.env.CIKTI, sifreli);
console.log("koleksiyon", kollar.length, "belge", toplam, "bayt", sifreli.length);
