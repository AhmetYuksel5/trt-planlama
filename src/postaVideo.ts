import { baglantiAyikla, kisiBul, planBul, type Durum, type Paket } from "./veri";
import { postaKonuCekirdegi, yeniMetin, type GelenEposta } from "./eposta";
import { muhabirAdresleri } from "./muhabirIletisim";
import { gorevPostasi } from "./takdir";
import { transferCoz } from "./transfer";

/*
 * Görevlendirme postasının yanıtındaki video bağlantısı (kullanıcı: muhabirler
 * videonun linkini görevlendirme yazışmasının sonunda gönderiyor; konusu
 * paketle eşleşince pakete kendiliğinden yazılsın). Saf: yalnız hangi pakete
 * hangi bağlantının gideceğini söyler, yazmak eylemlerde (postaVideosunuIsle).
 *
 * Yanlış bağlantı pakete yazılırsa kaçırılan bağlantıdan daha çok zarar verir
 * (Newsdesk yanlış videoyu kontrol eder, iş muhabirden kapanmış görünür). Bu
 * yüzden kural dar: gönderen paketin muhabiri, konu görev postasının konusu
 * (ya da strapı), metinde paylaşım sitesinin bağlantısı; iki paket eşit
 * eşleşirse hiçbirine yazılmaz, posta Posta sohbetinde kalır.
 */

/*
 * Muhabirin videoyu yüklediği yerler: aktarım servisleri Paket sayfasının
 * "Gönderilen dosyalar"ıyla aynı kuraldan (transfer.ts → transferCoz), üstüne
 * video siteleri. İmzadaki kurum sitesi, sosyal hesap ya da haber kaynağı
 * video sanılmasın diye açık liste; listede olmayan yerden gelen dosya
 * uzantısıyla tanınır. Metin de çoğu zaman bağlantıyla geliyor: Google
 * Docs'taki belge ve Dropbox'taki görsel/belge video değil. YouTube listede değil (kullanıcı: muhabirler
 * haberi YouTube'dan göndermiyor; yanıttaki YouTube bağlantısı kaynak ya da kanal, paketin videosu sanılıyordu).
 */
const VIDEO_SITESI = /(^|\.)(vimeo\.com|dailymotion\.com|db\.tt|mega\.nz|icloud\.com|box\.com|filemail\.com|swisstransfer\.com|transfernow\.net|mediafire\.com|frame\.io|f\.io)$/i;
const VIDEO_UZANTISI = /\.(mp4|mov|mxf|m4v|avi|mkv|webm)$/i;

const videoMu = (u: string): boolean => {
  const url = new URL(u);
  const t = transferCoz(u);
  if (t) return url.hostname !== "docs.google.com" && (!t.medya || t.medya === "video" || t.medya === "diger");
  return VIDEO_SITESI.test(url.hostname) || VIDEO_UZANTISI.test(url.pathname);
};

/** Postanın yeni yazılan kısmındaki (alıntı ve imza hariç) video bağlantıları, sırasıyla. */
export const videoBaglantilari = (metin: string): string[] => baglantiAyikla(yeniMetin(metin) || metin).filter(videoMu);

// Strap kısa olunca ("غزة") başka postanın konusunda da geçer; bu kadar kısası konudan eşleşmez.
const STRAP_EN_AZ = 8;
// Bundan eski görevin yanıtı gelmez; aynı strapla aylar önce kalmış paket yeni videoyu almasın.
const PENCERE_GUN = 45;

export type PostaVideoEslesmesi =
  | { paketId: string; video: string; digerleri: string[] }
  /** Birden çok paket aynı ölçüde eşleşti: hiçbirine yazılmaz. */
  | { belirsiz: string[] };

/* Paketin görev günü: görev postası, görev anı, plan günü ya da teslim günü (hangisi biliniyorsa). */
const gorevGunu = (d: Durum, p: Paket) => (p.takdirBildirimi?.zaman ?? p.gorevZamani ?? planBul(d, p.planId)?.tarih ?? p.sonTarih ?? "").slice(0, 10);

/*
 * Konunun paketle eşleşme derecesi: 2 gönderilen (ya da gönderilecek) görev
 * postasının konusu, 1 konuda paketin strapı geçiyor, 0 eşleşmiyor.
 */
const konuDerecesi = (d: Durum, p: Paket, cekirdek: string): number => {
  const gonderilen = p.takdirBildirimi?.konu;
  if (gonderilen && postaKonuCekirdegi(gonderilen) === cekirdek) return 2;
  // Görev postası sistemden gitmemiş olabilir (Outlook'tan elle); şablonun bugünkü konusu.
  if (postaKonuCekirdegi(gorevPostasi(d, p).konu) === cekirdek) return 2;
  const strap = postaKonuCekirdegi(p.baslik);
  return strap.length >= STRAP_EN_AZ && cekirdek.includes(strap) ? 1 : 0;
};

/*
 * Videolu postanın pakete gitmeme nedeni (Posta › geçmişi tara; kullanıcı: hangi koşul takıldı görünsün).
 * Sırası kuralın sırası: önce gönderen, sonra konu, sonra paketin durumu.
 */
export type PostaVideoNedeni = "gonderen" | "konu" | "yazili" | "dolu" | "durum" | "belirsiz";
export type PostaVideoIncelemesi = { eslesme: Extract<PostaVideoEslesmesi, { paketId: string }> } | { neden: PostaVideoNedeni; paketler?: string[] };

/** Videosuz posta null; videolu postada eşleşme ya da eşleşmeme nedeni. */
export const postaVideoIncele = (d: Durum, gelen: GelenEposta): PostaVideoIncelemesi | null => {
  const linkler = videoBaglantilari(gelen.metin);
  if (!linkler.length) return null;
  const cekirdek = postaKonuCekirdegi(gelen.konu);
  const kimden = gelen.kimden.trim().toLowerCase();
  const zaman = gelen.zaman ?? new Date().toISOString();
  const enEski = new Date(new Date(zaman).getTime() - PENCERE_GUN * 86_400_000).toISOString().slice(0, 10);
  const muhabirin = d.paketler.filter((p) => p.muhabirId && muhabirAdresleri(kisiBul(d, p.muhabirId)).includes(kimden));
  if (!muhabirin.length) return { neden: "gonderen" };
  const konulu = cekirdek ? muhabirin.map((p) => ({ p, derece: konuDerecesi(d, p, cekirdek) })).filter((x) => x.derece > 0) : [];
  if (!konulu.length) return { neden: "konu" };
  const uygun = konulu.filter(({ p }) => {
    if (p.reddedildi || p.newsdeskRed || !["onaylandi", "uretimde", "tamamlandi"].includes(p.durum)) return false;
    if (p.takdirBildirimi && p.takdirBildirimi.zaman > zaman) return false;
    const gun = gorevGunu(d, p);
    return !gun || gun >= enEski;
  });
  if (!uygun.length) return { neden: "durum", paketler: konulu.map((x) => x.p.id) };
  // Video zaten var: yalnız Newsdesk iade ettiyse (ve bu başka bağlantıysa) yenisi beklenir.
  const bos = uygun.filter(({ p }) => (!p.video?.trim() || !!p.videoIade) && !linkler.includes(p.video ?? ""));
  if (!bos.length) {
    // Bu postanın bağlantısı pakette: daha önce işlenmiş (ya da elle aynısı girilmiş), takılan bir şey yok.
    const yazili = uygun.filter(({ p }) => linkler.includes(p.video ?? ""));
    return yazili.length ? { neden: "yazili", paketler: yazili.map((x) => x.p.id) } : { neden: "dolu", paketler: uygun.map((x) => x.p.id) };
  }
  const enIyi = Math.max(...bos.map((x) => x.derece));
  const adaylar = bos.filter((x) => x.derece === enIyi).map((x) => x.p);
  if (adaylar.length > 1) return { neden: "belirsiz", paketler: adaylar.map((p) => p.id) };
  const [video, ...digerleri] = linkler;
  return { eslesme: { paketId: adaylar[0].id, video, digerleri } };
};

export const postaVideoEslesmesi = (d: Durum, gelen: GelenEposta): PostaVideoEslesmesi | null => {
  const r = postaVideoIncele(d, gelen);
  if (!r) return null;
  if ("eslesme" in r) return r.eslesme;
  return r.neden === "belirsiz" ? { belirsiz: r.paketler ?? [] } : null;
};
