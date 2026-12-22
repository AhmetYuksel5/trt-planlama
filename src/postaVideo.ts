import { baglantiAyikla, kisiBul, planBul, type Durum, type Paket } from "./veri";
import { gunEkle } from "./tarih";
import { sehirAdi } from "./etiketler";
import { postaKonuCekirdegi, yeniMetin, type GelenEposta } from "./eposta";
import { muhabirAdresleri } from "./muhabirIletisim";
import { gorevPostasi } from "./takdir";
import { metindekiDosyaAdlari, transferCoz, videosuzDosyalar } from "./transfer";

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

/*
 * `fotografli`: postada yalnız fotoğraf ve belge dosya adları geçiyor, video adı yok (kullanıcı: WeTransfer'le
 * gönderilen JPEG'ler Videolar'a düşüyordu). O zaman adında dosya türü görünmeyen aktarım bağlantısı (WeTransfer,
 * Drive, Smash, OneDrive) video sayılmaz; uzantısı görünen (Dropbox, doğrudan dosya) kendi uzantısıyla.
 */
const videoMu = (u: string, fotografli = false): boolean => {
  const url = new URL(u);
  const t = transferCoz(u);
  if (t) return url.hostname !== "docs.google.com" && (t.medya === "video" || t.medya === "diger" || (!t.medya && !fotografli));
  return VIDEO_SITESI.test(url.hostname) || VIDEO_UZANTISI.test(url.pathname);
};
export const fotografliPosta = (metin: string) => {
  const adlar = metindekiDosyaAdlari(metin);
  return videosuzDosyalar(adlar);
};

/** Postanın yeni yazılan kısmındaki (alıntı ve imza hariç) video bağlantıları, sırasıyla. */
/* `alintiDahil`: alıntılanan eski yazışmadaki bağlantılar da (yalnız planlamacının seçtiği adaylar: postadakiVideolar). */
export const videoBaglantilari = (metin: string, alintiDahil = false): string[] => {
  const yeni = alintiDahil ? metin : yeniMetin(metin) || metin;
  // Adaylarda fotoğraf süzgeci yok: yazışma boyu "صور" geçiyor, seçen planlamacı (bağlantıyı açıp bakabilir).
  const f = !alintiDahil && fotografliPosta(yeni);
  return baglantiAyikla(yeni).filter((u) => videoMu(u, f));
};

/*
 * Birden çok bağlantı (kullanıcı: muhabir paketle birlikte rushes da gönderiyor; ana videoyu söyleyen bir ifade
 * kullanıyor): bağlantının satırında ya da hemen üstündeki satırda geçen ifadeye bakılır. Rushes işareti
 * paketinkinden önce sayılır ("لقطات خام للتقرير" rushes). İfade yoksa ilk bağlantı ana video. Dosya boyutu
 * ölçüt değil: ham görüntü çoğu zaman kurgulanmış paketten büyük. Karşılık bulunmayan ifade çıkarsa buraya.
 */
const RUSHES_IFADE = /\b(rush(es)?|raw|b-?roll|ham)\b|خام|لقطات|مشاهد إضافية|مشاهد اضافية|صور إضافية|إضافي/i;
const ANA_IFADE = /\b(pkg|package|paket|final|montaj|edited)\b|تقرير|التقرير|الحزمة|نهائي|النهائي|مونتاج|الممنتج|القصة/i;
export type BaglantiTuru = "ana" | "rushes" | null;
export const baglantiTurleri = (metin: string, linkler: string[]): BaglantiTuru[] => {
  const satirlar = (yeniMetin(metin) || metin).split(/\r?\n/);
  return linkler.map((u) => {
    const i = satirlar.findIndex((x) => x.includes(u));
    if (i < 0) return null;
    // Bağlantının kendisi ifade sanılmasın ("…/rushes.mp4" adres değil, dosya adı: o da sayılır).
    const yakin = [satirlar[i], ...satirlar.slice(Math.max(0, i - 1), i).filter((x) => x.trim() && !/https?:\/\//.test(x))].join(" ");
    const dosya = decodeURIComponent(u.split("?")[0].split("/").pop() ?? "");
    const bak = `${yakin.replace(u, " ")} ${dosya}`;
    return RUSHES_IFADE.test(bak) ? "rushes" : ANA_IFADE.test(bak) ? "ana" : null;
  });
};
/* Ana video ve öbürleri (rushes işaretli olanlar işaretiyle). */
export const anaVideoSec = (metin: string, linkler: string[]): { video: string; digerleri: { url: string; rushes: boolean }[] } => {
  const turler = baglantiTurleri(metin, linkler);
  const i = Math.max(0, turler.indexOf("ana") >= 0 ? turler.indexOf("ana") : turler.findIndex((x) => x !== "rushes"));
  return { video: linkler[i], digerleri: linkler.filter((_, j) => j !== i).map((url) => ({ url, rushes: turler[linkler.indexOf(url)] === "rushes" })) };
};

// Strap kısa olunca ("غزة") başka postanın konusunda da geçer; bu kadar kısası konudan eşleşmez.
const STRAP_EN_AZ = 8;
// Bundan eski görevin yanıtı gelmez; aynı strapla aylar önce kalmış paket yeni videoyu almasın.
const PENCERE_GUN = 45;

export type PostaVideoEslesmesi =
  /** `konusuz`: konu tutmadı, muhabirin video bekleyen tek paketi (gönderenden). */
  | { paketId: string; video: string; digerleri: { url: string; rushes: boolean }[]; konusuz?: true }
  /** Birden çok paket aynı ölçüde eşleşti: hiçbirine yazılmaz. */
  | { belirsiz: string[] };

/* Paketin görev günü: görev postası, görev anı, plan günü ya da teslim günü (hangisi biliniyorsa). */
const gorevGunu = (d: Durum, p: Paket) => (p.takdirBildirimi?.zaman ?? p.gorevZamani ?? planBul(d, p.planId)?.tarih ?? p.sonTarih ?? "").slice(0, 10);

/*
 * Konunun paketle eşleşme derecesi: 2 gönderilen (ya da gönderilecek) görev
 * postasının konusu, 1 konuda paketin strapı geçiyor, 0 eşleşmiyor.
 */
/*
 * Şablonun konusu paket ve kayıt değişmedikçe aynı: geçmiş postaları tararken (binlerce posta, yüzlerce paket)
 * her eşleştirmede yeniden kurulmasın. Paket nesnesi değişince (yeni nesne) önbellek kendiliğinden düşer.
 */
const konuOnbellegi = new WeakMap<Paket, { d: Durum; konu: string }>();
const gorevKonusu = (d: Durum, p: Paket): string => {
  const o = konuOnbellegi.get(p);
  if (o && o.d.planlar === d.planlar && o.d.kisiler === d.kisiler && o.d.geriBildirimSablonlari === d.geriBildirimSablonlari) return o.konu;
  const konu = postaKonuCekirdegi(gorevPostasi(d, p).konu);
  konuOnbellegi.set(p, { d, konu });
  return konu;
};

const konuDerecesi = (d: Durum, p: Paket, cekirdek: string): number => {
  const gonderilen = p.takdirBildirimi?.konu;
  if (gonderilen && postaKonuCekirdegi(gonderilen) === cekirdek) return 2;
  // Görev postası sistemden gitmemiş olabilir (Outlook'tan elle); şablonun bugünkü konusu.
  if (gorevKonusu(d, p) === cekirdek) return 2;
  const strap = postaKonuCekirdegi(p.baslik);
  return strap.length >= STRAP_EN_AZ && cekirdek.includes(strap) ? 1 : 0;
};

/*
 * Videolu postanın pakete gitmeme nedeni (Posta › geçmişi tara; kullanıcı: hangi koşul takıldı görünsün).
 * Sırası kuralın sırası: önce gönderen, sonra konu, sonra paketin durumu.
 */
export type PostaVideoNedeni = "gonderen" | "konu" | "yazili" | "dolu" | "durum" | "belirsiz";
export type PostaVideoIncelemesi = { eslesme: Extract<PostaVideoEslesmesi, { paketId: string }> } | { neden: PostaVideoNedeni; paketler?: string[]; /** Belirsiz, ama konusu hiçbir pakete uymuyor (muhabirin bekleyen paketleri aday). */ konusuz?: true };

/* Planlamacının "bu pakete ait değil" deyip kaldırdığı bağlantı o pakete bir daha yazılmaz (tarama yeniden bassa da). */
const reddetti = (p: Paket, linkler: string[]) => (p.reddedilenVideolar ?? []).some((u) => linkler.includes(u));

/*
 * Postadan video (kullanıcı 21 Aralık 2026, tahmin kuralları askıdan sonra): önce gönderen, sonra konu.
 * 1) Görev yazışması: konu gönderilen görev postasının konusu (kesin bağ).
 * 2) Değilse gönderen muhabirin takipteki paketleri arasında konu: postanın konusu ve ilk satırlarıyla paketin
 *    başlığı/görev konusu/şehri en az iki sözcükte ortak ve en iyisi öbürlerinden önde. Tek aday da bu şartla.
 * Gerçek veride (videosu kayıtlı 77 paket) 40 doğru, kesin yanlış yok; şablon konusu ve strap tahmini,
 * "bekleyen tek paket" kuralı bırakıldı. Postadan yazılmış video aynı işe sonradan gelen bağlantıyla değişir
 * (`videoPosta`), elle girilen değişmez.
 */
const TAKIP_GUN = 7;
const takipte = (d: Durum, p: Paket, zaman: string) => {
  const bas = p.takdirBildirimi?.zaman ?? p.gorevZamani ?? p.olusturma;
  if (!bas || bas > zaman) return false;
  const hedef = (planBul(d, p.planId)?.tarih ?? p.sonTarih)?.slice(0, 10);
  const son = hedef ? `${gunEkle(hedef, 2)}T23:59:59` : new Date(new Date(bas).getTime() + TAKIP_GUN * 86_400_000).toISOString();
  return zaman <= son;
};
const harfSade = (s: string) => s.replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").toLowerCase();
const sozcukler = (s: string) =>
  new Set(
    harfSade(s)
      .split(/[^\p{L}\p{N}]+/u)
      .map((w) => w.replace(/^(وال|بال|فال|لل|ال)/, ""))
      .filter((w) => w.length >= 3),
  );
// Her görev yazışmasında geçen sözler ortak sayılmaz.
const GENEL_SOZ = sozcukler("تقرير تكليف مراسل فيديو رابط مرفق الزملاء تحية شكرا report video link");
export const KONU_ESIGI = 2;
export const konuPuani = (d: Durum, p: Paket, gelen: Pick<GelenEposta, "konu" | "metin">) => {
  const posta = sozcukler(`${gelen.konu} ${gelen.metin.slice(0, 400)}`);
  const paket = sozcukler(`${p.baslik} ${p.takdirBildirimi?.konu ?? ""} ${p.sehir ? sehirAdi(p.sehir, "ar", d) : ""}`);
  let n = 0;
  for (const w of paket) if (!GENEL_SOZ.has(w) && posta.has(w)) n++;
  return n;
};
const gorevYazismasi = (p: Paket, cekirdek: string) => !!cekirdek && !!p.takdirBildirimi?.konu && postaKonuCekirdegi(p.takdirBildirimi.konu) === cekirdek;

/** Videosuz posta null; videolu postada eşleşme ya da eşleşmeme nedeni. */
export const postaVideoIncele = (d: Durum, gelen: GelenEposta): PostaVideoIncelemesi | null => {
  const linkler = videoBaglantilari(gelen.metin);
  if (!linkler.length) return null;
  const cekirdek = postaKonuCekirdegi(gelen.konu);
  const kimden = gelen.kimden.trim().toLowerCase();
  const zaman = gelen.zaman ?? new Date().toISOString();
  const muhabirin = d.paketler.filter((p) => p.muhabirId && muhabirAdresleri(kisiBul(d, p.muhabirId)).includes(kimden));
  if (!muhabirin.length) return { neden: "gonderen" };
  // Bağlantı muhabirin bir paketinde zaten varsa (ana video ya da ek listede): işlenmiş, ikinci kez gitmesin.
  const yazili = muhabirin.filter((p) => linkler.includes(p.video ?? "") || (p.ekVideolar ?? []).some((x) => linkler.includes(x.url)));
  if (yazili.length) return { neden: "yazili", paketler: yazili.map((p) => p.id) };
  const acik = (p: Paket) =>
    !p.reddedildi && !p.newsdeskRed && ["onaylandi", "uretimde", "tamamlandi"].includes(p.durum) && !reddetti(p, linkler) && (!p.takdirBildirimi || p.takdirBildirimi.zaman <= zaman);
  // Boş, iade edilmiş ya da postadan yazılmış (sonraki bağlantı yerine geçer); elle girilen video değişmez.
  const yazilabilir = (p: Paket) => !p.video?.trim() || !!p.videoIade || p.video === p.videoPosta;
  const sonuc = (p: Paket, konusuz?: true): PostaVideoIncelemesi =>
    yazilabilir(p) ? { eslesme: { paketId: p.id, ...anaVideoSec(gelen.metin, linkler), ...(konusuz && { konusuz }) } } : { neden: "dolu", paketler: [p.id] };
  // 1) Görev yazışması.
  const yazisma = muhabirin.filter((p) => gorevYazismasi(p, cekirdek));
  if (yazisma.length) {
    const uygun = yazisma.filter(acik);
    if (!uygun.length) return { neden: "durum", paketler: yazisma.map((p) => p.id) };
    return uygun.length === 1 ? sonuc(uygun[0]) : { neden: "belirsiz", paketler: uygun.map((p) => p.id) };
  }
  // 2) Gönderenin takipteki paketleri arasında konu.
  const adaylar = muhabirin.filter((p) => acik(p) && takipte(d, p, zaman));
  if (!adaylar.length) return { neden: "konu" };
  const sirali = adaylar.map((p) => ({ p, n: konuPuani(d, p, gelen) })).sort((a, b) => b.n - a.n);
  if (sirali[0].n < KONU_ESIGI) return { neden: "konu" };
  if (sirali.length === 1 || sirali[0].n > sirali[1].n) return sonuc(sirali[0].p, true);
  // Eşit puanlı birden çok paket: tahmin edilmez (konu sözcükleri tuttu; "konusuz" grubuna düşmez).
  return { neden: "belirsiz", paketler: sirali.filter((x) => x.n === sirali[0].n).map((x) => x.p.id) };
};

export const postaVideoEslesmesi = (d: Durum, gelen: GelenEposta): PostaVideoEslesmesi | null => {
  const r = postaVideoIncele(d, gelen);
  if (!r) return null;
  if ("eslesme" in r) return r.eslesme;
  return r.neden === "belirsiz" ? { belirsiz: r.paketler ?? [] } : null;
};

/*
 * Postadaki mukaddime (kullanıcı: videolu haberde görevlendirmedeki metin çok genel kalıyor; muhabir yapım
 * sırasında görev yazışmasına mukaddimeyi gönderdiyse istenince oradan alınsın). Görev postası muhabirden
 * "ستاند، نص، مقدمة، ستراب" istiyor; muhabir bunları başlıklı bölümler halinde yazıyor. Mukaddime, başlığı
 * satır başında duran bölüm: başlıktan sonraki satırlar, bir sonraki bölüm başlığına ya da bağlantıya kadar.
 * Başlıksız posta mukaddime sayılmaz: tahmin edilen metin açıklamanın yerine geçmesin.
 */
/*
 * Postalardaki biçimler (kullanıcının izniyle gerçek postalarda sayıldı): "المقدمة", "مقدمة:", "المقدمة //",
 * "مقدمة التقرير :", "مقدمة المذيع :", "الانتروو//", "انترو:", "Intro:", "INTRO"; ayraç iki nokta, tire, "/"
 * ya da "//". "انترو استاند أب" mukaddime değil (muhabirin girişteki stand-up'ı), alınmaz.
 */
const MUKADDIME_BASLIGI =
  /^[\s*•\-–#>]*(?:(?:ال)?(?:مقدمة|مقدمه)(?:\s+(?:التقرير|الخبر|المذيع|الإخبارية|الاخبارية|اخبارية|إخبارية))?|(?:ال)?(?:انترو+|إنترو+)ا*|intro|giriş|mukaddime)\s*(?:[:：\-–/]+|\.{2,})?\s*/iu;
/*
 * Mukaddimeden sonraki bölümün başı (gerçek postalarda sayıldı): metin, stand/PTC, strap, SOT/VO, röportaj ve
 * çevirisi, açıklama, ekip ve kod satırları, selamlama. Kısa satırda ve satır başındaysa bölüm başı sayılır.
 */
const BOLUM_SOZU =
  /^[\s*•\-–#>]*(?:(?:ال)?(?:نص|ستا+ند|ستر+ا+ب|سترابات|رابط|عنوان|سوت|مقابل[ةا]ت?|لقاءا?ت?|تعليق|جرافيك|غرافيك|صور|ترجمة|تصريحا?ت?|شخصيات|جزء)|أسماء|اسماء|بي تي سي|text|script|stand|ptc|strap|link|sot|vo|gfx|metin|başlık|runs|vw code|outwords|تحياتي|مع التحية|خالص|شكرا|best regards|regards)(?![\p{L}])/iu;
const bolumBasi = (s: string) => s.trim().length < 45 && BOLUM_SOZU.test(s);

/*
 * Başlıklı bölüm: başlık satırda yalnız ya da ayraçla ("المقدمة: …", "النص //"); "المقدمة مرفقة" cümledir,
 * başlık değil. Gövde başlıktan sonraki satırlar, `dur` diyen satıra ya da bağlantıya kadar.
 */
const bolumAyikla = (metin: string, baslikRe: RegExp, dur: (s: string) => boolean, enUzun: number): string | null => {
  const satirlar = metin.replace(/\r\n?/g, "\n").split("\n");
  const baslik = (s: string) => {
    const b = baslikRe.exec(s);
    if (!b) return false;
    const kalan = s.slice(b[0].length).trim();
    // "انترو استاند أب": muhabirin girişteki stand-up'ı, mukaddime değil.
    if (/استاند|ستاند|stand/i.test(kalan.slice(0, 12))) return false;
    return !kalan || /(?:[:：\-–/]|\.{2,})\s*$/.test(b[0]);
  };
  const i = satirlar.findIndex(baslik);
  if (i < 0) return null;
  const ilk = satirlar[i].replace(baslikRe, "").trim();
  const govde: string[] = ilk ? [ilk] : [];
  for (const s of satirlar.slice(i + 1)) {
    if (dur(s) || /https?:\/\//i.test(s)) break;
    govde.push(s);
  }
  let m = govde.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  // Bölüm sonu tanınmadıysa: uzunsa ilk paragraf (mukaddime gerçek postalarda ortası ~300 harf).
  if (m.length > enUzun) m = m.split(/\n\s*\n/)[0].trim();
  // Çok kısa: başlık geçiyor ama içerik değil ("المقدمة مرفقة").
  return m.length >= 20 ? m : null;
};

export const mukaddimeAyikla = (metin: string): string | null => bolumAyikla(metin, MUKADDIME_BASLIGI, bolumBasi, 1500);

/*
 * Metnin gövdesi (النص) röportajları (SOT, ترجمة, تصريح) içinde taşıyor: yalnız stand, strap, bağlantı,
 * ekip/kod ve selamlama satırında biter. Stand (PTC) kısa bölüm, her bölüm başında biter.
 */
const NOT_BASLIGI = /^[\s*•\-–#>]*(?:(?:ال)?نص(?:\s+(?:التقرير|الخبر))?|text|script)\s*(?:[:：\-–/]+|\.{2,})?\s*/iu;
const STAND_BASLIGI = /^[\s*•\-–#>]*(?:(?:ال)?انترو+\s+استاند\s+(?:أب|اب)(?:\s+مدقق\s+مسبقا)?|(?:ال)?ستا+ند(?:\s+(?:أب|اب|المراسل))?|stand(?:\s*up)?|ptc|بي تي سي)\s*(?:[:：\-–/]+|\.{2,})?\s*/iu;
const METIN_SONU =
  /^[\s*•\-–#>]*(?:(?:ال)?(?:ستا+ند|ستر+ا+ب|سترابات|رابط|شخصيات)|أسماء|اسماء|بي تي سي|stand|ptc|strap|link|runs|vw code|outwords|تحياتي|مع التحية|خالص|شكرا|best regards|regards)(?![\p{L}])/iu;
const metinSonu = (s: string) => s.trim().length < 45 && METIN_SONU.test(s);
const standBaslikMi = (s: string) => STAND_BASLIGI.test(s) && s.replace(STAND_BASLIGI, "").trim().length < 200;

/** Postadaki metin parçaları (yayın sırasıyla): mukaddime, metin, stand. Başlıksız bölüm alınmaz. */
export const postaParcalari = (metin: string): { tur: "intro" | "metin" | "stand"; metin: string }[] => {
  const intro = mukaddimeAyikla(metin);
  const govde = bolumAyikla(metin, NOT_BASLIGI, metinSonu, 20000);
  const stand = bolumAyikla(metin, STAND_BASLIGI, (s) => !standBaslikMi(s) && bolumBasi(s), 3000);
  return [
    ...(intro ? [{ tur: "intro" as const, metin: intro }] : []),
    ...(govde ? [{ tur: "metin" as const, metin: govde }] : []),
    ...(stand ? [{ tur: "stand" as const, metin: stand }] : []),
  ];
};

/*
 * Postadaki slug (kullanıcı: kod da yazışmada geçiyor). Önce başlıklı satır ("Slug: …", "السلاغ: …"), yoksa
 * metinde ya da ek adında tireli en az üç parçalı, içinde PKG olan kod. Gerçek postalarda çoğunlukla küçük
 * harfle ve başlıksız ("gaza-health-pkg-oh", sonunda gün-ay "…-12-18" ya da "_TR1" gibi ek); büyük harfe
 * çevrilir. Bağlantının içindeki yazı sayılmaz; dosya uzantısı atılır. Kalıba uymayan kod alınmaz.
 */
const SLUG_BASLIGI = /^[\s*•\-–#>]*(?:slug|sulg|ال?سلا?[غج]|ال?سلق|الاسم المرجعي|كود التقرير|kod)\s*[:：\-–/]+\s*(\S+)/iu;
const SLUG_KALIBI = /^[A-Z0-9]+(?:[-_][A-Z0-9]+){2,}$/;
const slugMu = (x: string) => SLUG_KALIBI.test(x) && x.split(/[-_]/).includes("PKG");
const slugTemizle = (x: string) =>
  x.replace(/['’]/g, "").replace(/\.(mp4|mov|mxf|m4v|avi|mkv|webm|docx?|pdf|txt)$/i, "").replace(/[.,;:،؛)\]]+$/, "").trim().toLocaleUpperCase("en");

export const slugAyikla = (metin: string, ekler: string[] = []): string | null => {
  const temiz = metin.replace(/\r\n?/g, "\n").replace(/https?:\/\/\S+/gi, " ");
  for (const s of temiz.split("\n")) {
    const b = SLUG_BASLIGI.exec(s);
    if (!b) continue;
    const k = slugTemizle(b[1]);
    if (SLUG_KALIBI.test(k)) return k;
  }
  // Başlıksız: PKG parçalı kod (cümledeki sıradan tireli söz alınmasın). Birden çok farklı kod geçiyorsa
  // posta bir listedir (gerçek postalarda planlamanın plan postası), tek paketin slug'ı değil: alınmaz.
  const kodlar = new Set([...ekler, ...(temiz.match(/[A-Za-z0-9][A-Za-z0-9._'’-]{6,}/g) ?? [])].map(slugTemizle).filter(slugMu));
  return kodlar.size === 1 ? [...kodlar][0] : null;
};

export interface PostaMukaddimesi {
  postaId: string;
  zaman: string;
  metin: string;
}

export interface PostaSlugu {
  postaId: string;
  zaman: string;
  slug: string;
}

/*
 * Paketin muhabirinden gelen, konusu paketle eşleşen (görev postasının konusu ya da strapı) ve görevden sonra
 * gelen postalar; yenisi önce. Düzenle penceresi buradan mukaddime ve slug önerir (BaslikKarti → PaketMetniFormu).
 */
/*
 * Konuda Strap'in sözcüklerinin çoğu (en az %70'i, 3 harften uzunlar) geçiyor: muhabir konuyu biraz değiştirip
 * yazınca (kullanıcı: eski stok haberlerinde açıklama postadan alınamıyordu) yazışma yine bulunsun. Yalnız
 * planlamacının seçtiği "Postadan al" adaylarında; kendiliğinden işleyen aşama kuralı (postaninPaketi) dar kalır.
 */
const STRAP_ORTAK = 0.7;
const strapaYakin = (p: Paket, cekirdek: string) => {
  const sozcukler = [...new Set(postaKonuCekirdegi(p.baslik).split(" ").filter((w) => w.length > 3))];
  return sozcukler.length >= 3 && sozcukler.filter((w) => cekirdek.includes(w)).length / sozcukler.length >= STRAP_ORTAK;
};

const paketinPostalari = (d: Durum, p: Paket) => {
  const adresler = p.muhabirId ? muhabirAdresleri(kisiBul(d, p.muhabirId)) : [];
  if (!adresler.length) return [];
  const gorev = p.takdirBildirimi?.zaman ?? p.gorevZamani;
  return [...(d.postaMesajlari ?? [])]
    .sort((a, b) => b.zaman.localeCompare(a.zaman))
    .filter((m) => {
      if (m.giden || !adresler.includes(m.kimden.trim().toLowerCase())) return false;
      if (gorev && m.zaman < gorev) return false;
      const cekirdek = postaKonuCekirdegi(m.konu);
      return !!cekirdek && (konuDerecesi(d, p, cekirdek) > 0 || strapaYakin(p, cekirdek));
    });
};

/*
 * Başlıksız açıklama (kullanıcı: muhabirler mukaddimeyi çoğu zaman başlıksız, tek paragraf yazıyor; tanınmayınca
 * "Postadan al" çıkmıyordu): yeni yazılan kısım tek paragraf, 80–1500 harf, bağlantısız. "تم الاستلام" gibi
 * kısa yanıt ve videolu posta sayılmaz. Planlamacı seçer; kendiliğinden yazılmaz.
 */
const basliksizParagraf = (m: { metin: string; tamMetin?: string }): string | null => {
  const ham = (yeniMetin(m.tamMetin || "") || m.metin || "").trim();
  const paragraflar = ham.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
  if (paragraflar.length === 1) {
    const x = paragraflar[0].replace(/\s+/g, " ");
    if (x.length >= 80 && x.length <= 1500 && !/https?:\/\//i.test(x)) return x;
  }
  return raporGirisi(ham);
};

/*
 * Raporun giriş paragrafı (kullanıcı: Special Coverage içeriğinde muhabir raporun tam metnini "نص التقرير للمراجعة"
 * diye gönderiyor, mukaddime bölümü yok; açıklama yine postadan alınsın): baştaki kısa istek/selam satırları
 * (80 harften kısa) ve "صور…" çekim listesinin satırları atlanır, ilk uzun satır (80–1500, bağlantısız) aday.
 */
const raporGirisi = (ham: string): string | null => {
  const satirlar = ham.split("\n").map((x) => x.trim()).filter(Boolean);
  let cekim = false;
  for (const s of satirlar) {
    if (/https?:\/\//i.test(s)) return null;
    if (s.length < 80) {
      cekim = /^صور|لقطات|shots?\b/i.test(s);
      continue;
    }
    if (cekim) continue;
    return s.length <= 1500 ? s.replace(/\s+/g, " ") : null;
  }
  return null;
};

/*
 * Yazışmadaki video bağlantıları, gönderen kim olursa olsun (kullanıcı: Special Coverage içeriğinin yazışmasında
 * WeTransfer görünüyor, neden çekilmiyor; muhabirin bağlantısı Newsdesk'in yanıtında alıntı olarak geliyor).
 * Konusu paketle eşleşen (görev konusu, strap ya da strapın çoğu), görevden sonra gelen postalar; kendiliğinden
 * yazılmaz (alıntıda başka işin bağlantısı da olabilir), paket sayfasında planlamacı seçer.
 */
export interface PostaVideosu {
  postaId: string;
  zaman: string;
  video: string;
}
export const postadakiVideolar = (d: Durum, p: Paket): PostaVideosu[] => {
  const gorev = p.takdirBildirimi?.zaman ?? p.gorevZamani;
  const reddedilen = new Set(p.reddedilenVideolar ?? []);
  const gorulen = new Set<string>([p.video ?? ""]);
  const sonuc: PostaVideosu[] = [];
  for (const m of [...(d.postaMesajlari ?? [])].sort((a, b) => b.zaman.localeCompare(a.zaman))) {
    if (m.giden || (gorev && m.zaman < gorev)) continue;
    const cekirdek = postaKonuCekirdegi(m.konu);
    if (!cekirdek || !(konuDerecesi(d, p, cekirdek) > 0 || strapaYakin(p, cekirdek))) continue;
    for (const u of videoBaglantilari(m.tamMetin || m.metin, true)) {
      if (gorulen.has(u) || reddedilen.has(u)) continue;
      gorulen.add(u);
      sonuc.push({ postaId: m.id, zaman: m.zaman, video: u });
    }
  }
  return sonuc;
};

/** Aynı metin iki postada geçerse bir kez. */
export const postadakiMukaddimeler = (d: Durum, p: Paket): PostaMukaddimesi[] => {
  const gorulen = new Set<string>();
  const sonuc: PostaMukaddimesi[] = [];
  for (const m of paketinPostalari(d, p)) {
    const metin = mukaddimeAyikla(m.metin) ?? mukaddimeAyikla(yeniMetin(m.tamMetin || "")) ?? basliksizParagraf(m);
    if (!metin || gorulen.has(metin)) continue;
    gorulen.add(metin);
    sonuc.push({ postaId: m.id, zaman: m.zaman, metin });
  }
  return sonuc;
};

export const postadakiSluglar = (d: Durum, p: Paket): PostaSlugu[] => {
  const gorulen = new Set<string>();
  const sonuc: PostaSlugu[] = [];
  for (const m of paketinPostalari(d, p)) {
    const slug = slugAyikla(m.metin, m.ekler) ?? slugAyikla(yeniMetin(m.tamMetin || ""));
    if (!slug || gorulen.has(slug)) continue;
    gorulen.add(slug);
    sonuc.push({ postaId: m.id, zaman: m.zaman, slug });
  }
  return sonuc;
};

/*
 * Postanın ait olduğu paket (üretim aşamaları postadan; kullanıcı: planlama dışında kimse sistemi kullanmasa da
 * aşamalar kayda geçsin): konusu görev postasının konusu ya da strapıyla eşleşen, görevden sonra gelen, bitmemiş
 * ya da yayını kaydedilmemiş paket. `muhabirden`: metin yalnız paketin muhabirinden; slug yazışmadaki herkesten
 * (Media Manager). En iyi eşleşen tek değilse tahmin edilmez.
 */
/* Plana (hazır paketlere) girmemiş stok ya da özel yayın paketi: ayrı yürür, yayın işareti postadan konmaz. */
export const ayriPaket = (d: Pick<Durum, "planlar">, p: Paket) => (!!p.stok || !!p.ozelId) && !d.planlar.some((x) => x.hazirPaketler.includes(p.id));

/*
 * `ayriDahil`: ayrı paket de aday (kullanıcı: Special Coverage içeriğinin yazışmasında slug görünüyor, neden
 * çekilmiyor). Yalnız bilgi yazan yol kullanır (slug); tamamlama ve yayın yine yalnız plandakine.
 */
export const postaninPaketi = (d: Durum, gelen: GelenEposta, muhabirden: boolean, slug?: string, ayriDahil = false): Paket | null => {
  const cekirdek = postaKonuCekirdegi(gelen.konu);
  const kimden = gelen.kimden.trim().toLowerCase();
  const zaman = gelen.zaman ?? new Date().toISOString();
  const enEski = new Date(new Date(zaman).getTime() - PENCERE_GUN * 86_400_000).toISOString().slice(0, 10);
  const uygun = (p: Paket) => {
      if (p.reddedildi || !["onaylandi", "uretimde", "tamamlandi"].includes(p.durum)) return false;
      // Stok ve özel yayın paketi ayrı yürür (kullanıcı): yalnız yayın günüyle bir planın hazır paketlerine girmişse.
      if (!ayriDahil && ayriPaket(d, p)) return false;
      if (muhabirden && !(p.muhabirId && muhabirAdresleri(kisiBul(d, p.muhabirId)).includes(kimden))) return false;
      const gorev = p.takdirBildirimi?.zaman ?? p.gorevZamani;
      if (gorev && gorev > zaman) return false;
      const gun = gorevGunu(d, p);
      return !gun || gun >= enEski;
  };
  /*
   * Slug kayıttaki bir paketinkiyle aynıysa konu aranmaz (gerçek postalarda 36 yazışmanın konusu paketle tutmuyor,
   * slug'ı planlama pakete yazmış): o paket, tekse.
   */
  if (slug) {
    const ayni = d.paketler.filter((p) => p.slug?.toUpperCase() === slug && uygun(p));
    if (ayni.length === 1) return ayni[0];
  }
  if (!cekirdek) return null;
  const adaylar = d.paketler
    .filter(uygun)
    .map((p) => ({ p, derece: konuDerecesi(d, p, cekirdek) }))
    .filter((x) => x.derece > 0);
  if (!adaylar.length) return null;
  const enIyi = Math.max(...adaylar.map((x) => x.derece));
  const ust = adaylar.filter((x) => x.derece === enIyi);
  return ust.length === 1 ? ust[0].p : null;
};

/*
 * Aynı işin slug'ı mı (gerçek yazışmalarda Newsdesk'in ilk slug'ını Media Manager düzeltiyor: "GAZABIRTHDEFECTS" →
 * "GAZA-BIRTH-DEFECTS", saat değişiyor; ama aynı iplikte başka işin kodu da geçebiliyor): PKG'den önceki adın
 * harfleri en az ilk dördünde aynı.
 */
export const ayniIsinSlugu = (a: string, b: string): boolean => {
  const ad = (x: string) => x.split(/[-_]PKG(?:[-_]|$)/)[0].replace(/[^A-Z]/g, "");
  const x = ad(a), y = ad(b);
  const n = Math.min(4, x.length, y.length);
  return n > 0 && x.slice(0, n) === y.slice(0, n);
};

/*
 * Slug'daki yayın günü (gerçek postalarda "…-PKG-MAH-1200-18": 18'inde 12:00): son parça iki haneli gün.
 * Postanın gününe en yakın (10 gün öncesi ile 10 gün sonrası) o ayın günü; yoksa null.
 */
/*
 * Askıda (kullanıcı 21 Aralık 2026: eski paketlerle uğraşılmasın, tahmin kuralları sağlıklı değil): Posta'daki
 * geçmiş video taraması ve geçmiş aşama işleme, Düzenle'deki slug "Postadan al". Yeni postada video ve görev
 * yazışmasındaki slug açık. Testler ve kuru deneme için yalnız o tarayıcıda açılır (localStorage), kayda girmez.
 */
export const POSTA_TARAMA_ANAHTARI = "trt-planlama-posta-video-slug";
export const postaTaramaAcik = (): boolean => {
  try {
    return localStorage.getItem(POSTA_TARAMA_ANAHTARI) === "ac";
  } catch {
    return false;
  }
};

/*
 * Slug postasının paketi, postadaki video bağlantısından (kullanıcı 22 Aralık 2026: görevlendirilen raporun
 * video linkinin bulunduğu mailler izlensin). Media Manager slug'ı yazarken muhabirin bağlantısı aynı postada
 * ya da alıntıda duruyor; bağlantı paketin ana ya da ek videosuysa o paket. Gerçek veride 43 slug postası tek
 * pakete düştü, slug'ı kayıtlı 23 pakette 23'ü aynı iş; birden çok pakete uyan yoktu. Gönderen adresi şart
 * değil (15 farklı adres). Birden çok pakete uyarsa ya da hiçbirine uymazsa null.
 */
const baglantiSade = (u: string) => u.trim().replace(/[?#].*$/, "").replace(/\/+$/, "").toLowerCase();
export const videoBaglantisininPaketi = (d: Durum, metin: string): Paket | null => {
  const linkler = new Set(videoBaglantilari(metin, true).map(baglantiSade));
  if (!linkler.size) return null;
  const l = d.paketler.filter(
    (p) => !p.reddedildi && p.durum !== "iptal" && [p.video, ...(p.ekVideolar ?? []).map((x) => x.url)].some((u) => !!u?.trim() && linkler.has(baglantiSade(u))),
  );
  return l.length === 1 ? l[0] : null;
};

export const slugGunu = (slug: string, postaGunu: string): string | null => {
  const son = slug.split(/[-_]/).at(-1) ?? "";
  if (!/^\d{2}$/.test(son)) return null;
  const gun = Number(son);
  if (gun < 1 || gun > 31) return null;
  const temel = new Date(`${postaGunu}T12:00:00Z`).getTime();
  for (let i = 0; i <= 10; i++)
    for (const yon of [-1, 1]) {
      const t = new Date(temel + yon * i * 86_400_000);
      if (t.getUTCDate() === gun) return t.toISOString().slice(0, 10);
    }
  return null;
};
