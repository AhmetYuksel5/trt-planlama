// Hatalı açılış sürümünün (40dbf70, 07:37–08:16 UTC) sildiği özel yayın kayıtlarını geri yazar: açılış onarımı
// (yetimOzelKayitlariniTemizle) özel yayın listesini boş görüp paketleri, canlı yayınları, görevlendirmeleri,
// plan başlıklarını silmiş, aylık olayların özel yayın bağını kaldırmıştı. Firestore'un eski sürüm okumasıyla
// (readTime) silinmeden önceki hal okunur; yalnız o pencerede silinen ya da değişen belgeler yazılır.
// Günlüğe içerik yazılmaz (depo açık), yalnız sayılar.
import { GoogleAuth } from "google-auth-library";
import fs from "node:fs";

const anahtar = JSON.parse(fs.readFileSync(process.env.ANAHTAR_YOLU, "utf8"));
const PROJE = anahtar.project_id;
const BAS = process.env.BAS ?? "2026-12-19T07:37:00Z";
const UYGULA = process.env.UYGULA === "evet";
const auth = new GoogleAuth({ credentials: anahtar, scopes: ["https://www.googleapis.com/auth/datastore"] });
const istemci = await auth.getClient();
const KOK = `https://firestore.googleapis.com/v1/projects/${PROJE}/databases/(default)/documents`;
const iste = async (yol, govde) => {
  const r = await istemci.request({ url: `${KOK}${yol}`, method: "POST", data: govde });
  return r.data;
};
const listele = async (kol, readTime) => {
  const l = await iste(":runQuery", { structuredQuery: { from: [{ collectionId: kol }] }, ...(readTime && { readTime }) });
  return l.filter((x) => x.document).map((x) => x.document);
};

// Okunabilen en eski an: önce hatadan önceki an (PITR açıksa), olmazsa şimdiden 58 dakika önce.
let readTime = BAS;
try {
  await listele("ayar", readTime);
} catch (e) {
  readTime = new Date(Date.now() - 58 * 60_000).toISOString();
  console.log("Hatadan önceki an okunamadı (PITR yok); en eski okunabilir an kullanılıyor.");
}
console.log("okuma anı", readTime);

const silinmisMi = (d) => d?.fields?.silindi?.booleanValue === true;
const yazilar = [];
let ozet = {};
for (const kol of ["paketler", "canliYayinlar", "gorevlendirmeler", "planBasliklari"]) {
  const eski = await listele(kol, readTime);
  const simdi = new Map((await listele(kol)).map((d) => [d.name, d]));
  let n = 0;
  for (const e of eski) {
    if (silinmisMi(e) || !e.fields?.j) continue;
    const s = simdi.get(e.name);
    const silindi = !s || silinmisMi(s);
    // Yalnız hatalı sürüm yayındayken silinen (silinme anı BAS'tan sonra); öncesindeki bilinçli silmeye dokunma.
    if (!silindi || (s && s.updateTime < BAS)) continue;
    const { z: _z, silindi: _s, ...alanlar } = e.fields;
    yazilar.push({ update: { name: e.name, fields: alanlar }, updateTransforms: [{ fieldPath: "z", setToServerValue: "REQUEST_TIME" }] });
    n++;
  }
  ozet[kol] = n;
}
// Aylık olayların özel yayın bağı: eski halde ozelId olup şimdi olmayan olaylara geri konur.
{
  const eski = new Map((await listele("aylik", readTime)).map((d) => [d.name, d]));
  let n = 0;
  for (const s of await listele("aylik")) {
    const e = eski.get(s.name);
    if (!e?.fields?.j || !s.fields?.j || silinmisMi(s) || s.updateTime < BAS) continue;
    const ej = JSON.parse(e.fields.j.stringValue), sj = JSON.parse(s.fields.j.stringValue);
    const bag = new Map((ej.olaylar ?? []).filter((x) => x.ozelId).map((x) => [x.id, x.ozelId]));
    let degisti = false;
    for (const o of sj.olaylar ?? []) if (!o.ozelId && bag.has(o.id)) (o.ozelId = bag.get(o.id)), (degisti = true), n++;
    if (degisti) {
      const { z: _z, ...alanlar } = s.fields;
      yazilar.push({ update: { name: s.name, fields: { ...alanlar, j: { stringValue: JSON.stringify(sj) } } }, updateTransforms: [{ fieldPath: "z", setToServerValue: "REQUEST_TIME" }] });
    }
  }
  ozet["aylik bağ"] = n;
}
console.log("geri yazılacak", JSON.stringify(ozet), "toplam yazış", yazilar.length);
if (!UYGULA) {
  console.log("Deneme: yazılmadı.");
  process.exit(0);
}
for (let i = 0; i < yazilar.length; i += 400) await iste(":commit", { writes: yazilar.slice(i, i + 400) });
console.log("Geri yazıldı.");
