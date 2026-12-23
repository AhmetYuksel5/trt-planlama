// Salt okuma (kullanıcı: kayıtlı paketleri görev yazışmalarıyla karşılaştır, geriye dönük işlenecekleri say):
// paketler, planlar, kişiler, özel yayınlar ve postalar şifreli çıkar. Depo ve günlük açık: veri çalıştıranın
// verdiği açık anahtarla (RSA-OAEP + AES-256-GCM) şifrelenir, yalnız özel anahtarın sahibi okur. Hiçbir şey yazmaz.
import { GoogleAuth } from "google-auth-library";
import crypto from "node:crypto";
import fs from "node:fs";

const anahtar = JSON.parse(fs.readFileSync(process.env.ANAHTAR_YOLU, "utf8"));
const istemci = await new GoogleAuth({ credentials: anahtar, scopes: ["https://www.googleapis.com/auth/datastore"] }).getClient();
const KOK = `https://firestore.googleapis.com/v1/projects/${anahtar.project_id}/databases/(default)/documents`;
const listele = async (kol) =>
  (await istemci.request({ url: `${KOK}:runQuery`, method: "POST", data: { structuredQuery: { from: [{ collectionId: kol }] } } })).data.filter((x) => x.document).map((x) => x.document);
const sil = (d) => d.fields?.silindi?.booleanValue === true;
const oku = (d) => { try { return JSON.parse(d.fields?.j?.stringValue ?? ""); } catch { return null; } };
const veri = {};
// Öneri, gelişme ve hareket (kullanıcı: plana eklendi görünen öneri planda yok; nerede kaldığı yalnız bunlardan anlaşılır).
// DENETIM_EK boşsa eskisi gibi yalnız ilk beşi.
const EK = (process.env.DENETIM_EK || "").split(",").filter(Boolean);
// DENETIM_YALNIZ: tek soruya yalnız gereken koleksiyon okunsun (günlük okuma kotası).
const TEMEL = (process.env.DENETIM_YALNIZ || "paketler,planlar,kisiler,ozel,postaMesajlari").split(",");
for (const kol of [...TEMEL, ...EK]) {
  const hepsi = await listele(kol);
  veri[kol] = hepsi.filter((d) => !sil(d)).map(oku).filter(Boolean);
  // Ek okumada silinenlerin yalnız kimliği ve zamanı (içerik yok): kayıt silindi mi, hiç yazılmadı mı ayrılsın.
  if (EK.length) (veri.silinenler ??= {})[kol] = hepsi.filter(sil).map((d) => ({ id: d.name.split("/").pop(), z: d.updateTime }));
  console.log(kol, veri[kol].length);
}
const ham = Buffer.from(JSON.stringify(veri));
const k = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv("aes-256-gcm", k, iv);
const sifreli = Buffer.concat([c.update(ham), c.final(), c.getAuthTag()]);
const kk = crypto.publicEncrypt({ key: `-----BEGIN PUBLIC KEY-----\n${process.env.ACIK}\n-----END PUBLIC KEY-----\n`, oaepHash: "sha256" }, k);
console.log("boyut", sifreli.length);
const hepsi = `${kk.toString("base64")}.${iv.toString("base64")}.${sifreli.toString("base64")}`;
for (let i = 0; i < hepsi.length; i += 4000) console.log("SIFRE", hepsi.slice(i, i + 4000));
