import { baglantiParcalari } from "./bilesenler/BaglantiliMetin";
import { postaKonuCekirdegi } from "./eposta";
import type { Durum, Oneri, Paket } from "./veri";

/*
 * Muhabirin dosya aktarım bağlantıları (kullanıcı: muhabirler dosyaları
 * WeTransfer ya da benzeriyle gönderiyor; çok aşırı bir sistem kurmadan ve
 * yer harcatmadan uygulamada önizleme olsun). Dosya kayda ya da depoya
 * alınmaz, yalnız bağlantı tanınır; önizleme servisin kendi adresinden
 * tarayıcıda açılır:
 * - Google Drive: herkese açık dosyanın küçük resmi (thumbnail) ve Drive'ın
 *   kendi oynatıcısı (/preview), klasörde gömülü klasör görünümü.
 * - Dropbox: paylaşım bağlantısı raw=1 ile doğrudan dosya; görsel küçük
 *   resim, video ve ses tarayıcının oynatıcısında (yalnız basınca yüklenir).
 * - WeTransfer: açık önizleme yolu yok; kapı WeTransfer'in kendi indirme sayfasının isteğiyle dosyaları
 *   ve tek dosyanın geçici adresini alıyor, video tarayıcıda WeTransfer'den oynuyor (aktarimKapi.ts,
 *   worker/src/aktarim.ts; yalnız gerçek kipte).
 * - SwissTransfer: kapı dosyaları ve kalan indirme hakkını alıyor; hak 20'nin üstündeyse video
 *   SwissTransfer'den oynar (her izleme haktan düşebilir; worker/src/aktarim.ts → HAK_ESIGI).
 * - Smash, OneDrive: açık bir önizleme yolu yok; kart ve "Aç".
 *   WeTransfer ve Smash bağlantısı birkaç günde siliniyor: postanın günü
 *   bilinirse süresi geçmiş olabileceği söylenir.
 */
export type TransferServisi = "wetransfer" | "swisstransfer" | "smash" | "onedrive" | "drive" | "dropbox";
export type TransferMedya = "gorsel" | "video" | "ses" | "belge" | "diger";

export interface Transfer {
  url: string;
  servis: TransferServisi;
  klasor?: boolean;
  /** Bağlantıdan okunabilen dosya adı (Dropbox). */
  ad?: string;
  medya?: TransferMedya;
  /** Küçük resim adresi: Drive'ın thumbnail'i ya da Dropbox görselinin kendisi. */
  kucukResim?: string;
  /** Çerçevede açılan önizleme (Drive). */
  cerceve?: string;
  /** Tarayıcının oynatıcısına verilen doğrudan dosya (Dropbox video/ses). */
  dogrudan?: string;
}

export const SERVIS_ADI: Record<TransferServisi, string> = {
  wetransfer: "WeTransfer",
  swisstransfer: "SwissTransfer",
  smash: "Smash",
  onedrive: "OneDrive",
  drive: "Google Drive",
  dropbox: "Dropbox",
};

/* Aktarım bağlantısı silinmeden önceki gün sayısı (ücretsiz sürümler): bundan eskisi "süresi dolmuş olabilir". */
export const SURE_GUN: Partial<Record<TransferServisi, number>> = { wetransfer: 7, smash: 7, swisstransfer: 30 };

const UZANTI_MEDYA: [RegExp, TransferMedya][] = [
  [/\.(jpe?g|png|gif|webp|heic|bmp)$/i, "gorsel"],
  [/\.(mp4|mov|m4v|webm|mkv|avi|mxf)$/i, "video"],
  [/\.(mp3|wav|m4a|aac|ogg)$/i, "ses"],
  [/\.(pdf|docx?|xlsx?|pptx?|txt|rtf)$/i, "belge"],
];
export const medyaTuru = (ad: string): TransferMedya => UZANTI_MEDYA.find(([r]) => r.test(ad))?.[1] ?? "diger";
/*
 * Aktarımın içinde video yok (kullanıcı: WeTransfer'le gelen JPEG'ler Videolar'a düşüyordu): bütün dosyalar
 * görsel, belge ya da ses. Bilinmeyen uzantı (zip, ham dosya) video sayılır: video kaçmasın.
 */
export const videosuzDosyalar = (adlar: string[]) => adlar.length > 0 && adlar.every((a) => ["gorsel", "belge", "ses"].includes(medyaTuru(a)));
/* Metinde geçen dosya adları (WeTransfer'in kendi postası ve muhabirin yazdığı ad): "IMG_2041.jpg" gibi. */
export const metindekiDosyaAdlari = (metin: string) => [...metin.matchAll(/[\w\u0600-\u06FF()-]+\.(jpe?g|png|gif|webp|heic|bmp|mp4|mov|m4v|webm|mkv|avi|mxf|mp3|wav|m4a|pdf|docx?|pptx?|xlsx?)\b/gi)].map((m) => m[0]);

const DRIVE_KIMLIK = /^[\w-]{10,}$/;

export const transferCoz = (ham: string): Transfer | null => {
  let u: URL;
  try {
    u = new URL(ham.trim());
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  const host = u.hostname.toLowerCase().replace(/^www\./, "");
  const url = u.toString();
  if (host === "we.tl" || host === "wetransfer.com" || host.endsWith(".wetransfer.com")) return { url, servis: "wetransfer" };
  if (host === "swisstransfer.com") return { url, servis: "swisstransfer" };
  if (host === "fromsmash.com" || host.endsWith(".fromsmash.com")) return { url, servis: "smash" };
  if (host === "1drv.ms" || host === "onedrive.live.com" || host.endsWith(".sharepoint.com")) return { url, servis: "onedrive" };
  if (host === "drive.google.com" || host === "docs.google.com") {
    const yol = u.pathname;
    const klasor = yol.match(/\/folders\/([\w-]+)/)?.[1];
    if (klasor && DRIVE_KIMLIK.test(klasor)) return { url, servis: "drive", klasor: true, cerceve: `https://drive.google.com/embeddedfolderview?id=${klasor}#grid` };
    const id = yol.match(/\/d\/([\w-]+)/)?.[1] ?? u.searchParams.get("id") ?? "";
    if (!DRIVE_KIMLIK.test(id)) return { url, servis: "drive" };
    return { url, servis: "drive", kucukResim: `https://drive.google.com/thumbnail?id=${id}&sz=w640`, cerceve: `https://drive.google.com/file/d/${id}/preview` };
  }
  if (host === "dropbox.com" || host === "dl.dropboxusercontent.com" || host === "dl.dropbox.com") {
    if (/^\/(?:scl\/fo|sh)\//.test(u.pathname)) return { url, servis: "dropbox", klasor: true };
    const ad = decodeURIComponent(u.pathname.split("/").filter(Boolean).pop() ?? "");
    const medya = medyaTuru(ad);
    const d = new URL(url);
    d.searchParams.delete("dl");
    d.searchParams.set("raw", "1");
    const dogrudan = d.toString();
    return { url, servis: "dropbox", ad: ad || undefined, medya, ...(medya === "gorsel" && { kucukResim: dogrudan }), ...((medya === "video" || medya === "ses") && { dogrudan }) };
  }
  return null;
};

/* Metindeki aktarım bağlantıları, her biri bir kez (aynı bağlantı imzada ve gövdede yinelenebiliyor). */
export const metindekiTransferler = (metin: string | undefined): Transfer[] => {
  if (!metin) return [];
  const gorulen = new Set<string>();
  const l: Transfer[] = [];
  for (const p of baglantiParcalari(metin)) {
    if (!p.href) continue;
    const t = transferCoz(p.href);
    if (t && !gorulen.has(t.url)) {
      gorulen.add(t.url);
      l.push(t);
    }
  }
  return l;
};

/* Postanın gününden bu yana aktarımın silinmiş olma olasılığı. */
export const suresiDolmusOlabilir = (t: Transfer, zaman: string | undefined, simdi = Date.now()): boolean => {
  const gun = SURE_GUN[t.servis];
  return !!gun && !!zaman && simdi - Date.parse(zaman) > gun * 86_400_000;
};

export interface KaynakliTransfer {
  t: Transfer;
  /** Bağlantının geldiği postanın zamanı (süre için); öneri alanında yok. */
  zaman?: string;
}

const tekil = (l: KaynakliTransfer[]) => l.filter((x, i) => l.findIndex((y) => y.t.url === x.t.url) === i);

/* Önerinin aktarımları: bağlantı alanı ve geldiği posta. */
export const oneriTransferleri = (d: Pick<Durum, "yanitlar">, o: Pick<Oneri, "baglantilar" | "yanitId">): KaynakliTransfer[] => {
  const y = o.yanitId ? d.yanitlar.find((x) => x.id === o.yanitId) : undefined;
  return tekil([
    ...(o.baglantilar ?? []).map((u) => transferCoz(u)).filter((t): t is Transfer => !!t).map((t) => ({ t })),
    ...metindekiTransferler(y?.metin).map((t) => ({ t, zaman: y?.zaman })),
  ]);
};

/*
 * Paketin aktarımları: önerisininkiler ve görevlendirme postasının yazışması
 * (muhabir dosyayı çoğu zaman o postaya yanıtla gönderiyor; yazışma konu
 * çekirdeğiyle tanınır, Posta'daki sohbetle aynı kural).
 */
export const paketTransferleri = (d: Pick<Durum, "yanitlar" | "oneriler" | "postaMesajlari">, p: Pick<Paket, "oneriId" | "takdirBildirimi">): KaynakliTransfer[] => {
  const o = p.oneriId ? d.oneriler.find((x) => x.id === p.oneriId) : undefined;
  const cekirdek = p.takdirBildirimi?.konu ? postaKonuCekirdegi(p.takdirBildirimi.konu) : "";
  const postalar = cekirdek.length >= 6 ? (d.postaMesajlari ?? []).filter((m) => !m.giden && postaKonuCekirdegi(m.konu) === cekirdek) : [];
  return tekil([...(o ? oneriTransferleri(d, o) : []), ...postalar.flatMap((m) => metindekiTransferler(m.metin).map((t) => ({ t, zaman: m.zaman })))]);
};
