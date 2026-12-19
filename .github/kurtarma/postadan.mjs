// Silinen özel yayın içeriklerini (yeni düzen: muhabir görevlendirmesi) görevlendirme postalarından kurar.
// Paketin muhabiri silme izinde (m) ve hareketlerde duruyor; başlık, ayrıntı, yer, teslim günü planlamanın
// gönderdiği "تكليف تقرير … | <yayın adı> | …" postasında. Eşleşme: postanın selamındaki ad muhabirin adı;
// adsız postada görev hareketinden sonraki 30 dakika. Durum hareketlerden (üretim kapandı → tamamlandı,
// Newsdesk reddi, iptal). Başlığı bulunamayan ve iptal edilen yazılmaz. Depoya plan metni girmez: her şey
// çalışırken okunur. Günlüğe yalnız sayı; ACIK verilirse eşleme önizlemesi o anahtarla şifreli.
import { GoogleAuth } from "google-auth-library";
import crypto from "node:crypto";
import fs from "node:fs";

const anahtar = JSON.parse(fs.readFileSync(process.env.ANAHTAR_YOLU, "utf8"));
const istemci = await new GoogleAuth({ credentials: anahtar, scopes: ["https://www.googleapis.com/auth/datastore"] }).getClient();
const KOK = `https://firestore.googleapis.com/v1/projects/${anahtar.project_id}/databases/(default)/documents`;
const UYGULA = process.env.UYGULA === "postadan-evet";
const iste = async (yol, govde) => (await istemci.request({ url: `${KOK}${yol}`, method: "POST", data: govde })).data;
const listele = async (kol) => (await iste(":runQuery", { structuredQuery: { from: [{ collectionId: kol }] } })).filter((x) => x.document).map((x) => x.document);
const sil = (d) => d.fields?.silindi?.booleanValue === true;
const bid = (d) => decodeURIComponent(d.name.split("/").pop());
const oku = (d) => { try { return JSON.parse(d.fields?.j?.stringValue ?? ""); } catch { return null; } };
const sayi = (d) => Number(d?.fields?.s?.doubleValue ?? d?.fields?.s?.integerValue ?? 0);

const paketDocs = await listele("paketler");
const silinen = paketDocs.filter((d) => sil(d) && (d.fields?.z?.timestampValue ?? "").startsWith("2026-12-19T07:39"));
const enBuyukS = Math.max(0, ...paketDocs.map(sayi));
const mevcutKodlar = new Set(paketDocs.filter((d) => !sil(d)).map((d) => oku(d)?.kod).filter(Boolean));
const ozeller = (await listele("ozel")).filter((d) => !sil(d)).map(oku).filter(Boolean);
const kisiler = new Map((await listele("kisiler")).map((d) => [bid(d), oku(d)]));
const hareket = new Map();
for (const d of await listele("hareketler")) {
  if (sil(d)) continue;
  const h = oku(d);
  if (h?.paketId) hareket.set(h.paketId, [...(hareket.get(h.paketId) ?? []), h]);
}
for (const l of hareket.values()) l.sort((a, b) => (a.zaman < b.zaman ? -1 : 1));
// Görevlendirme postaları: yanıt değil, konusu "تكليف تقرير" ile başlayan ve yayının adını taşıyan.
const postalar = (await listele("postaMesajlari")).filter((d) => !sil(d)).map(oku).filter((p) => p && /^تكليف تقرير/.test(p.konu ?? ""));
postalar.sort((a, b) => (a.zaman < b.zaman ? -1 : 1));

const AY = { يناير: 1, فبراير: 2, مارس: 3, أبريل: 4, ابريل: 4, مايو: 5, يونيو: 6, يوليو: 7, أغسطس: 8, سبتمبر: 9, أكتوبر: 10, نوفمبر: 11, ديسمبر: 12 };
const gun = (t, yil) => {
  const m = (t ?? "").match(/(\d{1,2})\s*(?:من\s*)?([\u0600-\u06FF]+)/);
  if (!m || !AY[m[2]]) return undefined;
  return `${yil}-${String(AY[m[2]]).padStart(2, "0")}-${String(m[1]).padStart(2, "0")}`;
};
const satir = (t, ad) => (t.match(new RegExp(`${ad}\\s*:\\s*(.+)`)) ?? [])[1]?.trim();
const coz = (p) => {
  const t = (p.tamMetin ?? "").replace(/\r/g, "");
  const kes = t.search(/نرجو منك البقاء على تواصل|نرجو منك التنسيق|مع التحية|بالتوفيق/);
  const govde = (kes > 0 ? t.slice(0, kes) : t).trim();
  // Programın postasında konunun son parçası paketin kendi başlığı; gövdedeki "önerilen başlık" ondan farklı olabilir.
  const baslik = p.konu.split("|").pop().trim() || satir(govde, "عنوان التقرير");
  const ayr = satir(govde, "التفاصيل");
  // Ayrıntı satırı yoksa selam ve başlık dışındaki gövde.
  const aciklama = (ayr ? [ayr, satir(govde, "ملاحظة") && `ملاحظة: ${govde.slice(govde.indexOf("ملاحظة:") + 7).trim()}`].filter(Boolean).join("\n") : govde.split("\n").filter((x) => !/^مرحب|^(عنوان التقرير|العنوان المقترح|المكان|موعد التسليم)\s*:/.test(x.trim())).join("\n")).replace(/\n{3,}/g, "\n\n").trim();
  const yil = p.zaman.slice(0, 4);
  const teslim = gun(satir(govde, "موعد التسليم"), yil) ?? gun((govde.match(/تسليم[^\n]*?(\d{1,2}\s*(?:من\s*)?[\u0600-\u06FF]+)/) ?? [])[1], yil);
  return { baslik, aciklama, yer: satir(govde, "المكان"), teslim, selam: (t.match(/^\s*مرحب[^\s]*\s+(?:عزيزي\s+)?([^،,\n]+)/) ?? [])[1]?.trim() };
};
const adlar = (k) => (k?.ad && typeof k.ad === "object" ? Object.values(k.ad) : [k?.ad]).filter(Boolean).map((x) => String(x).trim());

const yazilar = [], onizleme = [];
const say = { silinen: silinen.length, ozel_bagli: 0, eslesen: 0, basliksiz: 0, iptal_atlandi: 0, tamamlandi: 0, onaylandi: 0, newsdesk_red: 0 };
const kullanilan = new Set();
let no = 0;
while (mevcutKodlar.has(`TRT-AR-2026-K${String(no + 1).padStart(2, "0")}`)) no++;
for (const d of silinen) {
  const id = bid(d);
  const hs = hareket.get(id) ?? [];
  // Kimliğin zaman parçası paketin doğduğu an (veri.ts → kimlik): posta ondan önce olamaz.
  const dogum = parseInt(id.slice(1, 9), 36);
  const ozAd = [...hs].reverse().find((h) => h.veri?.ad)?.veri.ad;
  const adaylar = ozAd ? ozeller.filter((x) => x.ad === ozAd) : ozeller;
  const son = (...tip) => [...hs].reverse().find((h) => tip.includes(h.tip));
  const gorevH = hs.find((h) => h.tip === "paketGorevVerildi");
  const muhabirId = gorevH?.veri?.muhabir || (d.fields?.m?.arrayValue?.values ?? []).map((v) => v.stringValue).find(Boolean);
  const iptal = son("paketIptal");
  if (iptal && !son("uretimKapatildi")) { say.iptal_atlandi++; continue; }
  const muhabir = kisiler.get(muhabirId);
  const isimler = adlar(muhabir);
  const aday = postalar.filter((p) => adaylar.some((x) => p.konu.includes(x.ad)) && !kullanilan.has(p.mesajKimligi ?? p.id));
  const fark = (p) => Date.parse(p.zaman) - dogum;
  let posta = aday.find((p) => { const s = coz(p).selam; return fark(p) >= -5 * 60_000 && fark(p) <= 7 * 86_400_000 && s && isimler.some((a) => a === s || a.startsWith(s) || s.startsWith(a)); });
  if (!posta) posta = aday.find((p) => fark(p) >= -5 * 60_000 && fark(p) <= 30 * 60_000 && !coz(p).selam);
  if (!posta) { if (ozAd) say.basliksiz++; continue; }
  const o = adaylar.find((x) => posta.konu.includes(x.ad));
  say.ozel_bagli++;
  // Aynı posta hem gidenlerde hem gelen kutusunda: ikisi de kullanılmış sayılsın.
  for (const p of aday) if (p.konu === posta.konu && Math.abs(Date.parse(p.zaman) - Date.parse(posta.zaman)) < 120_000) kullanilan.add(p.mesajKimligi ?? p.id);
  const c = coz(posta);
  say.eslesen++;
  const kapandi = son("uretimKapatildi");
  const red = son("paketNewsdeskReddetti");
  // Son yayın günü ataması geçerli; günü boş olan atama günü kaldırmıştır (TBC).
  const sonYayin = [...hs].reverse().find((h) => h.tip === "paketTeslimGunu" && h.veri?.yayin === "1");
  const teslimGunu = sonYayin?.veri?.tarih ? sonYayin : undefined;
  const video = hs.find((h) => h.tip === "videoGeldi");
  // Teslim günü sonradan değiştiyse (yayın günü değil) son değer.
  const sonTeslim = [...hs].reverse().find((h) => h.tip === "paketTeslimGunu" && h.veri?.yayin !== "1" && h.veri?.tarih)?.veri.tarih;
  const veren = gorevH?.kisiId ?? hs[0]?.kisiId;
  const gorevZamani = gorevH?.zaman ?? posta.zaman;
  const durum = kapandi ? "tamamlandi" : "onaylandi";
  no++;
  const paket = {
    id,
    kod: `TRT-AR-2026-K${String(no).padStart(2, "0")}`,
    baslik: c.baslik,
    aciklama: c.aciklama,
    sehir: muhabir?.sehir ?? "istanbul",
    ...(c.yer ? { yer: c.yer } : {}),
    ...(muhabirId ? { muhabirId } : {}),
    tur: "ozel",
    ozelId: o.id,
    ozelAd: o.ad,
    ...(teslimGunu ? { yayinGunu: teslimGunu.veri.tarih } : {}),
    ...((sonTeslim ?? c.teslim ?? gorevH?.veri?.tarih ?? teslimGunu?.veri.tarih) ? { sonTarih: sonTeslim ?? c.teslim ?? gorevH?.veri?.tarih ?? teslimGunu?.veri.tarih } : {}),
    ...(veren ? { gorev: { veren, zaman: gorevZamani } } : {}),
    gorevZamani,
    ...(video ? { muhabirTeslimi: video.zaman } : {}),
    ...(red ? { newsdeskRed: { zaman: red.zaman, kisiId: red.kisiId, gerekce: red.veri?.gerekce ?? "" } } : {}),
    durum,
    sahaGerekli: false,
    notlar: [],
    olusturma: gorevZamani,
    guncelleme: new Date().toISOString(),
  };
  say[durum]++;
  if (red) say.newsdesk_red++;
  onizleme.push([id, paket.kod, paket.baslik, isimler[0], durum, paket.sonTarih, paket.yayinGunu, c.yer, red ? "red" : "", paket.aciklama.slice(0, 80)]);
  yazilar.push({
    update: { name: d.name, fields: { s: { doubleValue: enBuyukS + no }, j: { stringValue: JSON.stringify(paket) }, m: { arrayValue: { values: muhabirId ? [{ stringValue: muhabirId }] : [] } } } },
    updateTransforms: [{ fieldPath: "z", setToServerValue: "REQUEST_TIME" }],
  });
}
console.log(JSON.stringify(say));
if (process.env.ACIK) {
  const k = crypto.randomBytes(32), iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", k, iv);
  const s = Buffer.concat([c.update(Buffer.from(JSON.stringify({ onizleme }))), c.final(), c.getAuthTag()]);
  const kk = crypto.publicEncrypt({ key: `-----BEGIN PUBLIC KEY-----\n${process.env.ACIK}\n-----END PUBLIC KEY-----\n`, oaepHash: "sha256" }, k);
  const hepsi = `${kk.toString("base64")}.${iv.toString("base64")}.${s.toString("base64")}`;
  for (let i = 0; i < hepsi.length; i += 4000) console.log("SIFRE", hepsi.slice(i, i + 4000));
}
if (!UYGULA) { console.log("Deneme: yazılmadı."); process.exit(0); }
await iste(":commit", { writes: yazilar });
console.log("Geri yazıldı", yazilar.length);
