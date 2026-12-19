// Şifreli yedeği açar (al.mjs'in tersi); geri-yaz.mjs kullanır.
import crypto from "node:crypto";
import fs from "node:fs";
import zlib from "node:zlib";

/*
 * Şifre anahtarı hizmet hesabının özel anahtarından türetilir (HKDF): ayrı bir gizli değer tutulmaz, anahtar
 * yalnız depo gizli değerindeki hizmet hesabında. Hizmet hesabının anahtarı yenilenirse eski yedekler açılmaz;
 * YEDEK_ANAHTARI (32 bayt, base64) verilirse o kullanılır.
 */
export const yedekAnahtari = (hizmet) =>
  process.env.YEDEK_ANAHTARI ? Buffer.from(process.env.YEDEK_ANAHTARI, "base64") : Buffer.from(crypto.hkdfSync("sha256", hizmet.private_key, hizmet.project_id, "plannersflow-yedek-1", 32));

export const yedegiAc = (yol, sifre) => {
  const b = fs.readFileSync(yol);
  if (b.subarray(0, 4).toString() !== "PFY1") throw new Error("Tanınmayan yedek biçimi");
  const iv = b.subarray(4, 16), etiket = b.subarray(-16);
  const d = crypto.createDecipheriv("aes-256-gcm", sifre, iv);
  d.setAuthTag(etiket);
  return JSON.parse(zlib.gunzipSync(Buffer.concat([d.update(b.subarray(16, -16)), d.final()])).toString());
};
