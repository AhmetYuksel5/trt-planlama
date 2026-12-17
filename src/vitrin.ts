import { bugun, gunEkle, yerelGun } from "./tarih";
import { SURE_GUN, suresiDolmusOlabilir, transferCoz, type Transfer } from "./transfer";
import type { Durum, Kisi, Paket } from "./veri";
import { muhabirEkraniMi } from "./yapi";
import { paketGorebilir } from "./yetki";

/*
 * Videolar sayfası (kullanıcı: gelen paketlerin videoları YouTube gibi, başlık, kısa açıklama
 * ve yapanla; ekstra bir şey değil, elimizdekinin başka gösterimi). Saklanmaz: paketin video
 * bağlantısından okunur, video kayda ya da depoya girmez, oynatma basınca servisin kendisinden.
 * Süresi biten kalkar (kullanıcı): WeTransfer/Smash bağlantısı geldiği günden 7 gün sonra
 * (transfer.ts → suresiDolmusOlabilir). Süresi olmayan bağlantı (Drive, YouTube…) vitrin olsun
 * diye 30 gün sonra düşer; paketin sayfasında durur.
 */
export const VITRIN_GUN = 30;

export interface VitrinOgesi {
  paket: Paket;
  video: string;
  /** Bağlantının geldiği an. */
  zaman: string;
  transfer: Transfer | null;
  /** YouTube bağlantısıysa videonun kimliği (küçük resim ve gömülü oynatıcı). */
  youtube?: string;
  /** Süreli serviste (WeTransfer, Smash) silinmeye kalan gün. */
  kalan?: number;
  grup: VitrinGrubu;
}

/*
 * Gruplar (kullanıcının seçtiği karışık tasarım): silinmek üzere olan en önde, çünkü kaybolacak olan
 * en yeniden acil; sonra geldiği güne göre.
 */
export const VITRIN_GRUPLARI = ["siliniyor", "bugun", "dun", "once"] as const;
export type VitrinGrubu = (typeof VITRIN_GRUPLARI)[number];
export const SILINIYOR_GUN = 2;

const YT = /^[\w-]{11}$/;
export const youtubeKimligi = (ham: string): string | undefined => {
  let u: URL;
  try {
    u = new URL(ham.trim());
  } catch {
    return undefined;
  }
  const host = u.hostname.replace(/^(www|m)\./, "");
  let id: string | undefined;
  if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
  else if (host === "youtube.com" || host === "youtube-nocookie.com")
    id = u.searchParams.get("v") ?? u.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1];
  return id && YT.test(id) ? id : undefined;
};

/*
 * Bağlantının geldiği an: kayıttaki (videoZamani), yoksa eski paketlerde teslim anı, son "video geldi"
 * hareketi, en son paketin son değişikliği.
 */
const gelisAni = (d: Pick<Durum, "hareketler">, p: Paket): string | undefined => {
  if (p.videoZamani) return p.videoZamani;
  if (p.muhabirTeslimi) return p.muhabirTeslimi;
  let h: string | undefined;
  for (const x of d.hareketler) if (x.paketId === p.id && x.tip === "videoGeldi" && (!h || x.zaman > h)) h = x.zaman;
  return h ?? p.guncelleme;
};

/*
 * Paketin videosu: oynatılabilir öğe ya da süresinin dolduğu (paket sayfası, kullanıcı: süresi dolan
 * bağlantı için işe yaramayan koca video alanı kalmasın; yerine künyede tek satır). Süresiz bağlantı
 * (Drive, YouTube) paketin sayfasında hep durur; vitrinin 30 günü yalnız Videolar sayfasının.
 */
export type PaketVideosu = { oge: VitrinOgesi; doldu?: undefined } | { oge?: undefined; doldu: { transfer: Transfer; zaman: string } };
export const paketVideosu = (d: Pick<Durum, "hareketler">, p: Paket, simdi = Date.now()): PaketVideosu | null => {
  const video = p.video?.trim();
  const zaman = video && gelisAni(d, p);
  if (!video || !zaman) return null;
  const transfer = transferCoz(video);
  if (transfer && suresiDolmusOlabilir(transfer, zaman, simdi)) return { doldu: { transfer, zaman } };
  const kalan = kalanGunu(transfer, zaman, simdi);
  const gun = yerelGun(zaman);
  const b = bugun();
  const grup: VitrinGrubu = kalan !== undefined && kalan <= SILINIYOR_GUN ? "siliniyor" : gun >= b ? "bugun" : gun === gunEkle(b, -1) ? "dun" : "once";
  return { oge: { paket: p, video, zaman, transfer, youtube: youtubeKimligi(video), kalan, grup } };
};

export const vitrinVideolari = (d: Durum, ben: Kisi, simdi = Date.now()): VitrinOgesi[] => {
  const l: VitrinOgesi[] = [];
  for (const p of d.paketler) {
    if (p.durum === "iptal" || !paketGorebilir(ben, p, d)) continue;
    // Muhabir ekranında (iç muhabir de) yalnız kendi paketinin videosu: iç muhabir bütün paketleri görebiliyor
    // ama sayfa onun "Videolarım"ı (kullanıcı: muhabir kendi videosunu görsün).
    if (muhabirEkraniMi(ben) && p.muhabirId !== ben.id && d.oneriler.find((o) => o.id === p.oneriId)?.muhabirId !== ben.id) continue;
    const o = paketVideosu(d, p, simdi)?.oge;
    if (!o || simdi - Date.parse(o.zaman) > VITRIN_GUN * 86_400_000) continue;
    l.push(o);
  }
  return l.sort((a, b) => b.zaman.localeCompare(a.zaman));
};

/* Aktarımın silinmesine kalan gün (yalnız süreli servislerde); vitrinde "n gün kaldı". */
const kalanGunu = (t: Transfer | null, zaman: string, simdi: number): number | undefined => {
  const gun = t && SURE_GUN[t.servis];
  if (!gun) return undefined;
  return Math.max(0, Math.ceil((Date.parse(zaman) + gun * 86_400_000 - simdi) / 86_400_000));
};

/*
 * Küçük resimsiz videonun kapağı "künye levhası" (kullanıcı: boş lacivert kutu amatör duruyordu):
 * paketin yeri büyük, kodu ve geliş saati küçük. Ton yerden: aynı yer hep aynı renk, liste alaca olmaz.
 */
export const LEVHA_TONU_SAYISI = 4;
export const levhaTonu = (anahtar: string): number => {
  let h = 0;
  for (const c of anahtar) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % LEVHA_TONU_SAYISI;
};
/* "TRT-AR-2026-0412" → "0412": levhada yalnız sayı okunuyor. */
export const kisaKod = (kod: string) => kod.split("-").pop() || kod;

/*
 * Mobil veri notu (kullanıcı: bağırmadan, video başladıktan sonra altında kibarca). Tarayıcı bağlantı
 * türünü yalnız Android Chrome'da söylüyor: mobil verideyse (ya da veri tasarrufu açıksa) boyutu
 * bilinmeyen ya da 50 MB üstü dosyada; tür bilinmiyorsa (iPhone) yalnız telefonda ve 200 MB üstünde.
 * Wi-Fi'da hiç. YouTube kaliteyi bağlantıya göre ayarladığı için onda çağrılmaz.
 */
export type VeriNotu = { tur: "mobil" | "belki"; boyut?: number } | null;
export const MOBIL_ESIK = 50e6;
export const BELKI_ESIK = 200e6;
export const veriNotu = (baglanti: { type?: string; saveData?: boolean } | undefined, telefon: boolean, boyut?: number): VeriNotu => {
  const tur = baglanti?.type;
  if (tur === "wifi" || tur === "ethernet") return null;
  if (tur === "cellular" || baglanti?.saveData) return boyut === undefined || boyut > MOBIL_ESIK ? { tur: "mobil", boyut } : null;
  if (!tur && telefon && boyut !== undefined && boyut > BELKI_ESIK) return { tur: "belki", boyut };
  return null;
};
