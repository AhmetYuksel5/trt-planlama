// Salt okuma tanısı (kullanıcı: özel yayın içerikleri geri gelmedi): hata penceresinde (07:37–08:17 UTC) neyin
// silindiği ya da değiştiği; yalnız sayılar ve saatler yazılır, içerik yazılmaz (depo açık). Hiçbir şey yazmaz.
import { GoogleAuth } from "google-auth-library";
import fs from "node:fs";

const anahtar = JSON.parse(fs.readFileSync(process.env.ANAHTAR_YOLU, "utf8"));
const auth = new GoogleAuth({ credentials: anahtar, scopes: ["https://www.googleapis.com/auth/datastore"] });
const istemci = await auth.getClient();
const KOK = `https://firestore.googleapis.com/v1/projects/${anahtar.project_id}/databases/(default)/documents`;
const listele = async (kol, readTime) => {
  const r = await istemci.request({ url: `${KOK}:runQuery`, method: "POST", data: { structuredQuery: { from: [{ collectionId: kol }] }, ...(readTime && { readTime }) } });
  return r.data.filter((x) => x.document).map((x) => x.document);
};
const BAS = "2026-12-19T07:37:00Z", SON = "2026-12-19T08:17:00Z";
const z = (d) => d.fields?.z?.timestampValue ?? d.updateTime;
const pencerede = (d) => z(d) >= BAS && z(d) <= SON;
const sil = (d) => d.fields?.silindi?.booleanValue === true;
const j = (d) => { try { return JSON.parse(d.fields?.j?.stringValue ?? "{}"); } catch { return {}; } };
for (const kol of ["paketler", "canliYayinlar", "gorevlendirmeler", "planBasliklari", "ozel", "aylik", "hareketler"]) {
  const l = await listele(kol);
  const s = l.filter(sil), sp = s.filter(pencerede);
  const zl = sp.map(z).sort();
  console.log(kol, "toplam", l.length, "silindi", s.length, "pencerede silinen", sp.length, zl.length ? `ilk ${zl[0]} son ${zl[zl.length - 1]}` : "", "pencerede değişen (silinmeyen)", l.filter((d) => !sil(d) && pencerede(d)).length);
  if (kol === "paketler") console.log("paketler: özel yayına bağlı (silinmemiş)", l.filter((d) => !sil(d) && j(d).ozelId).length);
  if (kol === "ozel") {
    const eskiAn = new Date(Date.now() - 58 * 60_000).toISOString();
    const eski = new Map((await listele(kol, eskiAn)).map((d) => [d.name, d]));
    for (const d of l.filter((x) => !sil(x))) {
      const a = j(eski.get(d.name) ?? {}), b = j(d);
      const say = (o) => ["talepler", "paketOnerileri", "nafizeler", "ekip", "programlar", "hazirlik"].map((k) => `${k}:${Array.isArray(o[k]) ? o[k].length : o[k] ? Object.keys(o[k]).length : 0}`).join(" ");
      console.log("ozel", d.name.split("/").pop().slice(0, 6), "güncelleme", z(d), "şimdi", say(b), "|", eskiAn.slice(11, 16), "öncesi", say(a));
    }
  }
}
