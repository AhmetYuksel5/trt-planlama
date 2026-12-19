// Salt okuma: 07:39:15'te silinen 51 özel yayın paketinin sunucuda kalan izleri (hareketler, öneriler, karakutu,
// posta, hazırlık). Yalnız sayılar; içerik yazılmaz. Hiçbir şey yazmaz.
import { GoogleAuth } from "google-auth-library";
import fs from "node:fs";

const anahtar = JSON.parse(fs.readFileSync(process.env.ANAHTAR_YOLU, "utf8"));
const auth = new GoogleAuth({ credentials: anahtar, scopes: ["https://www.googleapis.com/auth/datastore"] });
const istemci = await auth.getClient();
const KOK = `https://firestore.googleapis.com/v1/projects/${anahtar.project_id}/databases/(default)/documents`;
const listele = async (kol) => {
  const r = await istemci.request({ url: `${KOK}:runQuery`, method: "POST", data: { structuredQuery: { from: [{ collectionId: kol }] } } });
  return r.data.filter((x) => x.document).map((x) => x.document);
};
const sil = (d) => d.fields?.silindi?.booleanValue === true;
const id = (d) => decodeURIComponent(d.name.split("/").pop());
const metin = (d) => d.fields?.j?.stringValue ?? "";
const pak = (await listele("paketler")).filter((d) => sil(d) && (d.fields?.z?.timestampValue ?? "").startsWith("2026-12-19T07:39"));
const idler = pak.map(id);
console.log("silinen paket", idler.length, "örnek kimlik biçimi", idler[0]?.replace(/[^-_]/g, "x").slice(0, 20));
const izle = async (kol) => {
  const l = (await listele(kol)).filter((d) => !sil(d));
  const kapsanan = new Set();
  let belge = 0;
  for (const d of l) {
    const t = metin(d);
    let var_ = false;
    for (const p of idler) if (t.includes(`"${p}"`)) (kapsanan.add(p), (var_ = true));
    if (var_) belge++;
  }
  console.log(kol, "belge", belge, "izi olan paket", kapsanan.size);
  return kapsanan;
};
const kapsam = new Map();
for (const kol of ["hareketler", "oneriler", "postaMesajlari", "ozel", "planlar", "haftalik", "gorevler", "isler", "takipler", "mesajlar"]) {
  try { for (const p of await izle(kol)) kapsam.set(p, [...(kapsam.get(p) ?? []), kol]); } catch (e) { console.log(kol, "okunamadı"); }
}
// Karakutu: önerinin tam hali; paketin kimliği öneride geçiyorsa.
try {
  const k = await listele("karakutu");
  const kap = new Set();
  for (const d of k) { const t = d.fields?.j?.stringValue ?? ""; for (const p of idler) if (t.includes(p)) kap.add(p); }
  console.log("karakutu satır", k.length, "izi olan paket", kap.size);
  for (const p of kap) kapsam.set(p, [...(kapsam.get(p) ?? []), "karakutu"]);
} catch { console.log("karakutu okunamadı"); }
console.log("hiç izi olmayan paket", idler.filter((p) => !kapsam.has(p)).length, "en az bir izi olan", kapsam.size);
// Öneriye bağlı paket: önerinin paketBasligi/gelisme var mı (paket metninin kaynağı).
