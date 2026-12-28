// Salt okuma: iki yedek arasında, verilen aralıkta yazılmış belgeler ve önceki halleri (kullanıcı: kesinleşmiş plan
// uyanan eski bir sekmece şablondan yeniden yazıldı; başka neye dokunduğu bulunsun). Firestore okunmaz, yalnız
// yedekler. Çıktı çalıştıranın açık anahtarıyla şifreli; günlüğe yalnız sayı.
import crypto from "node:crypto";
import fs from "node:fs";
import { yedegiAc, yedekAnahtari } from "../yedek/coz.mjs";

const k0 = yedekAnahtari(JSON.parse(fs.readFileSync(process.env.ANAHTAR_YOLU, "utf8")));
const [bas, bit, gun] = process.env.ARA.split("|");
const y1 = yedegiAc(process.env.YEDEK1, k0), y2 = yedegiAc(process.env.YEDEK2, k0);
const veri = { an1: y1.zaman, an2: y2.zaman, degisen: {}, plan1: {}, plan2: {}, posta: [] };
const kimlik = (d) => d.name.split("/").pop();
const sade = (d) => ({ id: kimlik(d), u: d.updateTime, f: Object.fromEntries(Object.entries(d.fields).map(([a, x]) => [a, Object.values(x)[0]])) });
const ozet = {};
for (const [kol, l] of Object.entries(y2.koleksiyonlar)) {
  const once = new Map((y1.koleksiyonlar[kol] ?? []).map((d) => [kimlik(d), d]));
  const x = l.filter((d) => d.updateTime >= bas && d.updateTime <= bit);
  if (!x.length) continue;
  ozet[kol] = x.length;
  if (kol !== "postaMesajlari") veri.degisen[kol] = x.map((d) => ({ yeni: sade(d), eski: once.has(kimlik(d)) ? sade(once.get(kimlik(d))) : null }));
}
for (const [ad, y] of [["plan1", y1], ["plan2", y2]])
  for (const kol of ["planlar", "planBasliklari", "gelismeler", "canliYayinlar", "paketler"]) veri[ad][kol] = (y.koleksiyonlar[kol] ?? []).filter((d) => kimlik(d).startsWith(`nd-${gun}`) || d.fields.j?.stringValue?.includes(`"planId":"nd-${gun}"`)).map(sade);
// Onaydan sonra planı postayla gönderdiyse metni o anki hali söyler.
veri.posta = (y2.koleksiyonlar.postaMesajlari ?? []).filter((d) => d.updateTime >= `${bas.slice(0, 10)}T15:00` && d.updateTime < bas && /الأجندة الإخبارية|NEXT DAY/i.test(d.fields.j?.stringValue ?? "")).map(sade).slice(0, 6);
console.log("anlar", y1.zaman, y2.zaman, "aralıkta yazılan", JSON.stringify(ozet));
const k = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv("aes-256-gcm", k, iv);
const s = Buffer.concat([c.update(Buffer.from(JSON.stringify(veri))), c.final(), c.getAuthTag()]);
const kk = crypto.publicEncrypt({ key: `-----BEGIN PUBLIC KEY-----\n${process.env.ACIK}\n-----END PUBLIC KEY-----\n`, oaepHash: "sha256" }, k);
console.log("boyut", s.length);
const h = `${kk.toString("base64")}.${iv.toString("base64")}.${s.toString("base64")}`;
for (let i = 0; i < h.length; i += 4000) console.log("SIFRE", h.slice(i, i + 4000));
