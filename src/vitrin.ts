import { SURE_GUN, suresiDolmusOlabilir, transferCoz, type Transfer } from "./transfer";
import type { Durum, Kisi, Paket } from "./veri";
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
}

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

export const vitrinVideolari = (d: Durum, ben: Kisi, simdi = Date.now()): VitrinOgesi[] => {
  const l: VitrinOgesi[] = [];
  for (const p of d.paketler) {
    const video = p.video?.trim();
    if (!video || p.durum === "iptal" || !paketGorebilir(ben, p, d)) continue;
    const zaman = gelisAni(d, p);
    if (!zaman) continue;
    const transfer = transferCoz(video);
    if (transfer && suresiDolmusOlabilir(transfer, zaman, simdi)) continue;
    if (simdi - Date.parse(zaman) > VITRIN_GUN * 86_400_000) continue;
    l.push({ paket: p, video, zaman, transfer, youtube: youtubeKimligi(video) });
  }
  return l.sort((a, b) => b.zaman.localeCompare(a.zaman));
};

/* Aktarımın silinmesine kalan gün (yalnız süreli servislerde); vitrinde "n gün kaldı". */
export const kalanGun = (o: VitrinOgesi, simdi = Date.now()): number | undefined => {
  const gun = o.transfer && SURE_GUN[o.transfer.servis];
  if (!gun) return undefined;
  return Math.max(0, Math.ceil((Date.parse(o.zaman) + gun * 86_400_000 - simdi) / 86_400_000));
};
