// Salt okuma: silinen özel yayın paketlerini elle eşlemek için gereken kayıtları (özel yayınlar, kayıp paketlerin
// hareketleri, adı geçen postalar) şifreli çıkarır. Depo ve günlük açık: veri, çalıştıranın verdiği açık anahtarla
// (RSA-OAEP + AES-256-GCM) şifrelenir; yalnız özel anahtarın sahibi okur. Hiçbir şey yazmaz.
import { GoogleAuth } from "google-auth-library";
import crypto from "node:crypto";
import fs from "node:fs";

const anahtar = JSON.parse(fs.readFileSync(process.env.ANAHTAR_YOLU, "utf8"));
const istemci = await new GoogleAuth({ credentials: anahtar, scopes: ["https://www.googleapis.com/auth/datastore"] }).getClient();
const KOK = `https://firestore.googleapis.com/v1/projects/${anahtar.project_id}/databases/(default)/documents`;
const iste = async (yol, govde) => (await istemci.request({ url: `${KOK}${yol}`, method: "POST", data: govde })).data;
const listele = async (kol) => (await iste(":runQuery", { structuredQuery: { from: [{ collectionId: kol }] } })).filter((x) => x.document).map((x) => x.document);
const sil = (d) => d.fields?.silindi?.booleanValue === true;
const bid = (d) => decodeURIComponent(d.name.split("/").pop());
const oku = (d) => { try { return JSON.parse(d.fields?.j?.stringValue ?? ""); } catch { return null; } };
const ARA = (process.env.ARA ?? "").split("|").filter(Boolean);

const silinen = (await listele("paketler")).filter((d) => sil(d) && (d.fields?.z?.timestampValue ?? "").startsWith("2026-12-19T07:39"));
const idler = new Set(silinen.map(bid));
const ozel = (await listele("ozel")).filter((d) => !sil(d)).map(oku).map((o) => ({ id: o.id, ad: o.ad, tarih: o.tarih, bitis: o.bitis, oneriler: (o.paketOnerileri ?? []).map((x) => ({ paketId: x.paketId, baslik: x.baslik })) }));
const hareket = [];
for (const d of await listele("hareketler")) { if (sil(d)) continue; const h = oku(d); if (h?.paketId && idler.has(h.paketId)) hareket.push(h); }
const kisiler = Object.fromEntries((await listele("kisiler")).map((d) => { const k = oku(d); return [bid(d), k?.ad]; }));
const posta = [];
for (const d of await listele("postaMesajlari")) {
  if (sil(d)) continue;
  const p = oku(d);
  const t = `${p?.konu ?? ""}\n${p?.tamMetin ?? ""}`;
  if (p && ARA.some((a) => t.includes(a))) posta.push({ id: p.id, konu: p.konu, zaman: p.zaman, giden: p.giden, ekler: p.ekler, tamMetin: p.tamMetin });
}
// TARA verilirse: bütün koleksiyonlarda aranan sözcüğün geçtiği belgeler (posta hariç), yalnız eşleşen satırlar.
const tarama = [];
if (process.env.TARA) {
  const kollar = (await iste(":listCollectionIds", { pageSize: 300 })).collectionIds ?? [];
  for (const kol of kollar) {
    if (["postaMesajlari", "kurtarma"].includes(kol)) continue;
    let l; try { l = await listele(kol); } catch { continue; }
    for (const d of l) {
      if (sil(d)) continue;
      for (const [ad, deger] of Object.entries(d.fields ?? {})) {
        let t = deger.stringValue;
        if (!t) continue;
        if (ad === "yjs") t = Buffer.from(t, "base64").toString("utf8");
        if (!ARA.some((a) => t.includes(a))) continue;
        tarama.push({ kol, id: bid(d), alan: ad, z: d.fields?.z?.timestampValue, parca: t.length > 20000 ? t.slice(0, 20000) : t });
      }
    }
  }
}
const veri = Buffer.from(JSON.stringify({ tarama, silinen: [...idler], m: Object.fromEntries(silinen.map((d) => [bid(d), (d.fields?.m?.arrayValue?.values ?? []).map((v) => v.stringValue)])), ozel, hareket, kisiler, posta }));
const k = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv("aes-256-gcm", k, iv);
const sifreli = Buffer.concat([c.update(veri), c.final(), c.getAuthTag()]);
const acik = `-----BEGIN PUBLIC KEY-----\n${process.env.ACIK}\n-----END PUBLIC KEY-----\n`;
const kk = crypto.publicEncrypt({ key: acik, oaepHash: "sha256" }, k);
console.log("posta", posta.length, "hareket", hareket.length, "boyut", sifreli.length);
const hepsi = `${kk.toString("base64")}.${iv.toString("base64")}.${sifreli.toString("base64")}`;
for (let i = 0; i < hepsi.length; i += 4000) console.log("SIFRE", hepsi.slice(i, i + 4000));
