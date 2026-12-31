import { girisAdi, postaAdresi } from "./girisKodu";
import { botTakibi, oneriArsivde } from "./oneriPlanlari";
import { bugun } from "./tarih";
import type { Durum, Kisi, KisiDurum, Oneri } from "./veri";

/*
 * Muhabire ulaşmanın ortak kuralları (yeni mimari; belgeler/planlama-yeni-mimari.md).
 * Saf, saklanmaz.
 */

/* Kapının denetimiyle aynı (worker/src/oto-cagri.ts): tek bozuk adres otomatik çağrının bütün listesini geri çevirtir. */
const ADRES = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;

/*
 * "Düzenle"den yazılıp kişinin etkinleştirmesini bekleyen yeni adres (kod hesabının giriş adı değil): posta için adrestir
 * (kullanıcı: adres eklendiği halde görev postası "e-posta yok" diyordu).
 */
const bekleyenAdres = (k?: Pick<Kisi, "yeniEposta"> | null): string => (girisAdi(k?.yeniEposta) ? "" : (k?.yeniEposta ?? ""));

/*
 * Muhabirin posta adresi: kurumsal, yoksa kişisel. Önce üç yerde üç kural
 * vardı (iş postası ve geri bildirim yalnız kurumsal, PKG geri bildirimi
 * kişisele de düşüyordu); Excel'den gelen muhabirin çoğunda yalnız biri var.
 */
export const muhabirAdresi = (k?: Pick<Kisi, "eposta" | "kurumEposta" | "kisiselEposta" | "yeniEposta"> | null): string =>
  (postaAdresi(k) || k?.kisiselEposta || bekleyenAdres(k)).trim().toLowerCase();

/*
 * Görevlendirmenin, çağrının ve hatırlatmanın alıcıları (kullanıcı: iki adresi olan muhabire ikisine de): kurumsal ve
 * kişisel, aynısı bir kez; ilki muhabirAdresi.
 */
export const muhabirAdresleri = (k?: Pick<Kisi, "eposta" | "kurumEposta" | "kisiselEposta" | "yeniEposta"> | null): string[] =>
  [...new Set([muhabirAdresi(k), k?.kurumEposta, k?.kisiselEposta, bekleyenAdres(k)].map((x) => (x ?? "").trim().toLowerCase()).filter((x) => ADRES.test(x)))];

/* Çağrı ve hatırlatmanın BCC'si: her muhabirin iki adresi, ortak adres bir kez. */
export const muhabirlerinAdresleri = (l: (Kisi | undefined)[]): string[] => [...new Set(l.flatMap((k) => muhabirAdresleri(k)))];
/** Gönderilen adreslerin ulaştığı muhabir sayısı: ekranda adres değil kişi sayılır. */
export const ulasilanMuhabir = (l: (Kisi | undefined)[], giden: string[]): number => {
  const g = new Set(giden);
  return l.filter((k) => muhabirAdresleri(k).some((a) => g.has(a))).length;
};

/*
 * Bugünkü durum kayıttan: onaylı izin "izinli", sürmekte olan saha görevi
 * "sahada"; kayıt yoksa kişideki alan. Kişideki alanı hiçbir eylem
 * güncellemiyordu, izindeki muhabir "görevde" görünüyordu; kayıt önce gelir.
 */
export const kisiBugunDurumu = (d: Pick<Durum, "gorevlendirmeler">, k: Kisi, b: string = bugun()): KisiDurum => {
  const kayit = d.gorevlendirmeler.find((g) => g.kisiId === k.id && g.durum !== "talep" && g.baslangic.slice(0, 10) <= b && g.bitis.slice(0, 10) >= b);
  if (kayit) return kayit.tur === "izin" ? "izinli" : "sahada";
  return k.durum ?? "gorevde";
};

export interface KisiOzeti {
  /** Arşivde olmayan, reddedilmemiş, geri çekilmemiş önerileri (takip hariç). */
  oneri: number;
  takip: number;
  /** Onaylı ya da üretimdeki paketleri. */
  paket: number;
}

export const kisiOzeti = (d: Pick<Durum, "oneriler" | "paketler">, kisiId: string, b: string = bugun()): KisiOzeti => {
  let oneri = 0;
  let takip = 0;
  for (const o of d.oneriler) {
    if (o.muhabirId !== kisiId || botTakibi(o) || o.durum === "reddedildi" || o.durum === "geriCekildi" || oneriArsivde(o, b)) continue;
    if (o.durum === "takip") takip++;
    else oneri++;
  }
  const paket = d.paketler.filter((p) => p.muhabirId === kisiId && (p.durum === "onaylandi" || p.durum === "uretimde")).length;
  return { oneri, takip, paket };
};

/** Posta penceresinin yanıt bağlamı: kime, konu, yanıtlanan Message-ID ve sohbetin ipliği. */
export interface PostaYaniti {
  kime: string;
  konu: string;
  mesajKimligi?: string;
  konuKimligi?: string;
}

/*
 * E-postayla gelen önerinin postası (kullanıcı: öneriden muhabire yazınca yeni
 * posta değil, onun gönderdiği postaya yanıt gitsin): kime postayı gönderen
 * adres, konu "RE: …", Message-ID kapıda InReplyTo/References olur; posta
 * Posta'daysa giden balon o sohbete düşer. E-postasız öneride yok.
 */
export const oneriPostaYaniti = (d: Pick<Durum, "yanitlar" | "postaMesajlari">, o: Pick<Oneri, "yanitId">): PostaYaniti | undefined => {
  const y = o.yanitId ? d.yanitlar.find((x) => x.id === o.yanitId) : undefined;
  if (!y?.kimden) return undefined;
  const sohbet = y.mesajKimligi ? (d.postaMesajlari ?? []).find((m) => m.mesajKimligi === y.mesajKimligi) : undefined;
  const konu = /^\s*(re|ynt|aw|رد)\s*:/i.test(y.konu) ? y.konu.trim() : `RE: ${y.konu.trim()}`;
  return { kime: y.kimden.trim().toLowerCase(), konu, ...(y.mesajKimligi && { mesajKimligi: y.mesajKimligi }), ...(sohbet && { konuKimligi: sohbet.konuKimligi }) };
};
