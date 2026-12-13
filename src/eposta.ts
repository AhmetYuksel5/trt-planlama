import { ct } from "./cikti";
import { arapcaKur, ciktiDili, ciktiYani, ciktiYonu } from "./ornekDili";
import { aralikYaz, gunAdi, metin, sureYaz } from "./dil";
import { gunEkle } from "./tarih";
import { sehirUlkesi } from "./etiketler";
import { type Cagri, type CagriTuru, type Durum, type Kisi, type Oneri, type PostaMesaji, type Yanit } from "./veri";

/**
 * Öneri çağrısının e-posta tarafı.
 *
 * Kurumun bugünkü işleyişi: sabah planlama, Kime'de planlama grubu (bütün
 * planlama yazışmayı görsün), BCC'de muhabirler (her muhabirin yazışması
 * müstakil kalsın) olacak şekilde Arapça bir e-posta atıyor; muhabirler
 * "yanıtla" ile önerilerini gönderiyor. Yanıt planlama kutusuna düştüğü
 * için hangi istemciden (Outlook, Gmail, telefon) yazıldığı fark etmiyor.
 *
 * Buradaki işlevler saf: tarayıcıdaki içe aktarma da sunucu fazında
 * planlama kutusunu Microsoft Graph ile izleyecek hizmet de aynı kuralla
 * eşleştirsin, aynı kaydı üretsin diye (bkz. belgeler/eposta-entegrasyonu.md).
 */

/* --- Giden çağrı --- */

/** Planlama grubu adresi örnekte kurgusal; gerçeği çağrı ekranında giriliyor, bu herkese açık sitede yazmıyor. */
export const ORNEK_PLANLAMA_ADRESI = "planning@ornek.local";

/*
 * Konudaki eşleştirme etiketi: Next Day'de planın günü (ND-20260930),
 * haftalıkta haftanın Cumartesi'si (HP-20261003). "RE:", "FW:", "رد:"
 * eklense de etiket kalıyor.
 */
const ON_EK: Record<CagriTuru, string> = { nextday: "ND", haftalik: "HP" };
export const etiketUret = (tarih: string, tur: CagriTuru = "nextday") => `${ON_EK[tur]}-${tarih.replace(/-/g, "")}`;
export const etiketBul = (konu: string) => konu.match(/(ND|HP)-\d{8}/)?.[0];

/** Kurumun e-postasındaki tarih biçimi: 30.09.2026. */
export const noktali = (tarih: string) => tarih.split("-").reverse().join(".");

/** Haftalık e-postadaki dönem: "10 - 16 أكتوبر"; kurumun e-postasında kırmızı. */
export const haftaAraligiAr = (bas: string) => aralikYaz(bas, gunEkle(bas, 6), ciktiDili());

export const cagriKonusu = (tarih: string, tur: CagriTuru = "nextday") =>
  tur === "haftalik"
    ? `${metin("haftalikCagriKonu", ciktiDili(), { aralik: haftaAraligiAr(tarih) })} [${etiketUret(tarih, tur)}]`
    : `${metin("cagriKonu", ciktiDili(), { gun: gunAdi(tarih, ciktiDili()), tarih: sureYaz(tarih, tarih, ciktiDili()) })} [${etiketUret(tarih)}]`;

/*
 * Kurumun istediği başlıktan önce gönderilmiş çağrıların başlığı: etiketi
 * silinmiş yanıt o çağrıya hâlâ konusuyla bağlansın (eylemler.ts →
 * cagriYanitiysaIsle).
 */
export const cagriKonulari = (tarih: string, tur: CagriTuru = "nextday") => [
  ...new Set([
    cagriKonusu(tarih, tur),
    // Eşleştirme kurumun Arapça konusunu her zaman tanır (demoda çıktı başka dilde olsa da).
    ...arapcaKur(() => [
      cagriKonusu(tarih, tur),
      tur === "haftalik" ? `مقترحات الخطة الأسبوعية – ${haftaAraligiAr(tarih)}` : `خطة الغد – ${gunAdi(tarih, "ar")} ${noktali(tarih)}`,
    ]),
  ]),
];

/*
 * Çağrının altına hatırlatma (kullanıcı: haftalık çağrıdan sonra haftanın
 * belli vakitlerinde aynı postanın altına "تذكير"). Konu çağrınınki "RE:"
 * ile: etiket yerinde, muhabirin hatırlatmaya yanıtı da öneriye düşer. Başlık
 * iri, kalın, kırmızı (kapı kuruyor, ews.ts → baslikliHtml); altında not ve
 * çağrının kendi metni, posta programı bağı tanımasa da çağrı görünsün.
 */
export const HATIRLATMA_BASLIGI = "تذكير";
export const hatirlatmaKonusu = (c: Pick<Cagri, "tarih" | "tur">) => `RE: ${cagriKonusu(c.tarih, c.tur ?? "nextday")}`;
export const hatirlatmaMetni = (c: Pick<Cagri, "tarih" | "tur" | "metin">, not = "") =>
  [...(not.trim() ? [not.trim(), ""] : []), "________________________________", cagriKonusu(c.tarih, c.tur ?? "nextday"), "", c.metin.trim()].join("\n");
/*
 * Hatırlatmanın yanıtı olacağı posta: grup Kime'de olduğu için çağrı grup
 * kutusuna da düşüyor, Posta'da Message-ID'siyle duruyor. Aynı etiketli en
 * eski posta çağrının kendisi (yanıtlar ve hatırlatmalar sonra geliyor);
 * Posta'ya hiç çekilmediyse bağsız gider, konu yine aynı.
 */
export const cagriMesajKimligi = (postalar: PostaMesaji[], etiket: string): string | undefined =>
  postalar
    .filter((m) => m.mesajKimligi && etiketBul(m.konu) === etiket)
    .sort((a, b) => a.zaman.localeCompare(b.zaman))[0]?.mesajKimligi;

export const cagriGovdesi = (tarih: string, sonSaat: string) =>
  metin("cagriSablonu", ciktiDili(), { gun: gunAdi(tarih, ciktiDili()), tarih: noktali(tarih), saat: sonSaat });

/** Haftalık çağrı: kurumun e-postası; yanıt adresi Kime'deki planlama adresi. */
export const haftalikGovde = (bas: string, adres: string) => metin("haftalikCagriSablonu", ciktiDili(), { aralik: haftaAraligiAr(bas), adres });

/** Haftalık e-postanın ekindeki tablo: muhabir her olayı bir satıra yazıyor. */
export const haftalikTablo = () => [ct("الدولة | المدينة"), ct("اليوم"), ct("التاريخ"), ct("الحدث و أهميته"), ct("مقترح التعامل مع الحدث")];

/* HTML'e giren metnin kaçışı: e-posta gövdesi, plan postası, stok tablosunun kopyası. */
export const kac = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const KIRMIZI = "#c00000";

/* Kurumun e-postasındaki tablo: kırmızı başlıklar, muhabirin dolduracağı üç boş satır. */
const tabloHtml = (basliklar: string[]) => {
  const hucre = "border:1px solid #808080;padding:6px 10px;vertical-align:top";
  const bas = basliklar.map((b) => `<th style="${hucre};background:#efe7e1;color:${KIRMIZI};text-align:${ciktiYani()}">${kac(b)}</th>`).join("");
  const bos = `<tr>${basliklar.map(() => `<td style="${hucre};height:28px">&nbsp;</td>`).join("")}</tr>`;
  return `<table dir="${ciktiYonu()}" style="border-collapse:collapse;margin-top:12px;font-size:12pt"><tr>${bas}</tr>${bos.repeat(3)}</table>`;
};

/**
 * Outlook'ta sağdan sola açılan gövde. "ملاحظة هامة" ve haftalık dönem
 * kurumun e-postasındaki gibi kırmızı; haftalıkta altında tablo.
 */
export const govdeHtml = (govde: string, ek: { vurgu?: string; tablo?: string[] } = {}) =>
  `<div dir="${ciktiYonu()}" lang="${ciktiDili()}" style="font-family:Calibri,Arial,sans-serif;font-size:14pt;text-align:${ciktiYani()}">` +
  govde
    .split("\n")
    .map((s) => {
      if (!s.trim()) return "<p>&nbsp;</p>";
      let h = kac(s).replace(/^(ملاحظة هامة\s*:?)/, `<b style="color:${KIRMIZI}">$1</b>`);
      if (ek.vurgu) h = h.replace(kac(ek.vurgu), `<b style="color:${KIRMIZI}">${kac(ek.vurgu)}</b>`);
      return `<p style="margin:0 0 8px">${h}</p>`;
    })
    .join("") +
  (ek.tablo ? tabloHtml(ek.tablo) : "") +
  `</div>`;

const utf8Base64 = (s: string) => {
  let ikili = "";
  for (const b of new TextEncoder().encode(s)) ikili += String.fromCharCode(b);
  return btoa(ikili);
};

export interface GidenEposta {
  kime: string;
  /** Bilgi: geri bildirimde şablonun CC'si. */
  cc?: string[];
  bcc: string[];
  konu: string;
  govde: string;
  /** Gövdede kırmızı yazılacak parça (haftalık dönem). */
  vurgu?: string;
  /** Gövdenin altındaki tablonun başlıkları (haftalık çağrı). */
  tablo?: string[];
}

/*
 * Outlook taslağı: X-Unsent başlığı Outlook'a dosyayı gönderilmemiş
 * taslak olarak açtırıyor; Kime, BCC, konu ve sağdan sola gövde dolu,
 * kullanıcı yalnız Gönder'e basıyor. Uzun BCC satırı 998 karakter
 * sınırını aşmasın diye katlanıyor.
 */
export const emlUret = (e: GidenEposta) => {
  const bcc = e.bcc.reduce<string[]>((satirlar, adres) => {
    const son = satirlar[satirlar.length - 1];
    if (son && son.length + adres.length < 900) satirlar[satirlar.length - 1] = `${son}, ${adres}`;
    else satirlar.push(adres);
    return satirlar;
  }, []);
  const govde = utf8Base64(`<html><body>${govdeHtml(e.govde, e)}</body></html>`).replace(/.{76}/g, "$&\r\n");
  return [
    `To: ${e.kime}`,
    ...(e.cc?.length ? [`Cc: ${e.cc.join(", ")}`] : []),
    `Bcc: ${bcc.join(",\r\n ")}`,
    `Subject: =?UTF-8?B?${utf8Base64(e.konu)}?=`,
    "X-Unsent: 1",
    "MIME-Version: 1.0",
    'Content-Type: text/html; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    govde,
  ].join("\r\n");
};

/*
 * Düz metinde tablo yok: başlıklar muhabirin doldurup yanıtlayacağı bir
 * form bloğu olarak gövdenin altına ekleniyor.
 */
export const duzMetin = (e: Pick<GidenEposta, "govde" | "tablo">) => (e.tablo ? `${e.govde}\n\n${e.tablo.map((b) => `${b}:`).join("\n")}` : e.govde);

/*
 * Telefondaki e-posta uygulaması (Gmail, Outlook, Mail) için; gövde düz
 * metin. Adres çubuğunun bir sınırı var: sığmayınca BCC adresten çıkıp
 * panoya gidiyor (GonderDugmeleri). Sıra Kime, BCC, konu, gövde: istemci
 * yine de keserse kesilen gövde olur, ekranda görülür.
 */
export const ADRES_SINIRI = 8000;

export const mailtoUret = (e: GidenEposta, bccli = true) =>
  `mailto:${encodeURIComponent(e.kime)}?` +
  [e.cc?.length ? `cc=${e.cc.map(encodeURIComponent).join(",")}` : "", bccli && e.bcc.length ? `bcc=${e.bcc.map(encodeURIComponent).join(",")}` : "", `subject=${encodeURIComponent(e.konu)}`, `body=${encodeURIComponent(duzMetin(e))}`].filter(Boolean).join("&");

/* --- Gelen yanıt --- */

export interface GelenEposta {
  kimden: string;
  kimdenAd?: string;
  konu: string;
  metin: string;
  zaman?: string;
  mesajKimligi?: string;
  ekler?: string[];
  /** Sunucudan (Graph) gelen ipliğin kimliği; içe aktarmada yok, konudan türetiliyor. */
  konuKimligi?: string;
  /** Alıcılar (To, Cc); kim kime yazdı ve "tümünü yanıtla" için. */
  kime?: string[];
  cc?: string[];
}

/*
 * Posta sohbetini konuya göre ipliklere ayırmak için konunun çekirdeği:
 * baştaki "RE:", "FW:", "FWD:", "رد:", "إعادة توجيه:" gibi önekler ve
 * boşluklar atılıp küçük harfe indiriliyor. Aynı yazışmanın yanıtları
 * böylece tek sohbette toplanıyor. Sunucuda conversationId varsa o kullanılır.
 */
// Rusça ("Отв.:", "Пересл.:"), Almanca ("AW:", "WG:"), İskandinav ("SV:"), Türkçe ("YNT:", "İLT:") önekleri de: Rusça Outlook'tan gelen yanıt ayrı sohbet açıyordu.
const KONU_ON_EK = /^\s*(re|fw|fwd|rv|aw|wg|sv|enc|ynt|yanıt|ilt|ilet|отв|ответ|пересл|اعادة توجيه|إعادة توجيه|رد|ردود|回复|回覆)\s*(\[\d+\])?\s*\.?\s*:\s*/iu;
export const postaKonuCekirdegi = (konu: string) => {
  let k = (konu ?? "").replace(/\r\n?/g, " ").trim();
  let onceki;
  do {
    onceki = k;
    k = k.replace(KONU_ON_EK, "");
  } while (k !== onceki);
  return k.replace(/\s+/g, " ").trim().toLowerCase();
};

/*
 * Ekranda gösterilecek mesaj gövdesini sadeleştirir: bağlantılar (http, www,
 * t.me, mailto) atılır, sondaki imza bloğu (boş satır, e-posta, telefon,
 * sosyal, kısa ünvan/iletişim satırları) kesilir. Yalnız mesajın kendisi
 * kalsın. Tam metin ayrıca saklanıyor (PostaMesaji.tamMetin), hiçbir şey
 * kaybolmuyor.
 */
const BAGLANTI = /\bhttps?:\/\/\S+|\bwww\.\S+|\bt\.me\/\S+|\bmailto:\S+/gi;
const IMZA_SATIRI = [
  /^[-_–—=*.·•]{2,}\s*$/, // ayraç çizgisi
  /@[^\s@]+\.[^\s@]+/, // e-posta adresi
  /(?:\+?\d[\d ()\-]{6,}\d)/, // telefon
  /\b(?:facebook|twitter|instagram|youtube|linkedin|tiktok|telegram|snapchat|whatsapp)\b/i,
  /تابعونا|تابعنا|follow us|bizi takip/i,
];
// Kısa satırda ünvan/iletişim sözcüğü (cümle noktalaması yoksa): imza say.
// JS \b yalnız ASCII sınırıdır; Arapça/Türkçe sözcükleri de yakalamak için
// Unicode harf/rakam sınırı (lookaround).
const UNVAN_SOZCUK =
  /(?<![\p{L}\p{N}])(?:محرر|محرره|مراسل|مراسلة|منتج|منتجة|مذيع|مذيعة|مقدم|مقدمة|مدير|مديرة|رئيس|رئيسة|نائب|مسؤول|مسئول|منسق|منسقة|قسم|إدارة|ادارة|وحدة|دائرة|مكتب|هاتف|جوال|موبايل|محمول|تلفون|فاكس|البريد|بريد|العنوان|عنوان|داخلي|تحويلة|editor|reporter|correspondent|producer|presenter|anchor|manager|director|head|chief|coordinator|desk|department|tel|phone|mobile|mob|fax|office|e-?mail|address|adres|telefon|cep|faks|dahili|birim|müdür|editör|muhabir|yapımcı|sunucu)(?![\p{L}\p{N}])/iu;
// İmza kapanış selamı: "مع التحية", "Saygılarımla", "Best regards"…
const KAPANIS =
  /^[\s\p{P}]*(?:مع التحية|مع تحياتي|تحياتي|وتقبلوا|مع خالص|خالص التحية|مع فائق|وتفضلوا بقبول|مع الشكر|شكرا|شكراً|وشكرا|وشكراً|دمتم|تحية طيبة وبعد|saygılarımla|saygılarımızla|saygılar|iyi çalışmalar|kolay gelsin|teşekkürler|teşekkür eder|selamlar|iyi günler|best regards|kind regards|warm regards|best wishes|regards|sincerely|cheers|thank you)(?![\p{L}\p{N}])/iu;
// İmza bloğundaki kurum/birim satırı.
const KURUM_SATIRI = /(?<![\p{L}\p{N}])(?:TRT|تي ?آر ?تي|قناة|شبكة|إذاعة|اذاعة|channel|network|broadcast)(?![\p{L}\p{N}])/iu;
// İçerik sözcüğü taşıyan satır isim sanılmasın (yanlış kesmeyi önler).
const ICERIK_SOZ =
  /(?<![\p{L}\p{N}])(?:رجاء|يرجى|نرجو|ارجو|أرجو|مراجعة|اجتماع|خبر|تقرير|موضوع|بخصوص|مقترح|اقتراح|تغطية|برنامج|حلقة|ضيف|please|lütfen|rica|toplantı|haber|öneri|konu|hakkında|program|rapor)(?![\p{L}\p{N}])/iu;
// Kişi adı gibi kısa satır: en çok 3 sözcük, kısa, rakam/bağlantı/cümle-işaret
// bitişi ve içerik sözcüğü yok. Gövdedeki kısa cümleyi isim sanmasın diye dar.
// Latin yazımlı tam ad dört sözcük olabiliyor ("Basel Awni Al TANANY"); tek başına çıpa olmadığı için kesmeyi o başlatmaz.
const adGibiSatir = (t: string): boolean =>
  !!t && t.length <= 36 && !/\d/.test(t) && !/[.!؟?،؛,:]\s*$/.test(t) && !/https?:|www\./i.test(t) && !ICERIK_SOZ.test(t) && t.split(/\s+/).length <= 4;
// Satır neredeyse yalnız bağlantıdan mı ibaret (imza sitesi/sosyal): bağlantı
// dışında çok az metin. Gövdedeki "şu haberi okuyun <link>" cümlesi değildir;
// o yüzden ana metindeki bağlantılar korunur, yalnız imza bağlantısı atılır.
// Dosya aktarım bağlantısı (transfer.ts) içeriktir: muhabir yanıtında yalnız WeTransfer bağlantısını
// gönderince satır imzadaki site bağlantısı sanılıp atılıyor, posta "yalnızca imza" görünüyordu.
const AKTARIM_BAGLANTISI = /(?:we\.tl|wetransfer\.com|fromsmash\.com|drive\.google\.com|docs\.google\.com|dropbox\.com|dropboxusercontent\.com|1drv\.ms|onedrive\.live\.com|sharepoint\.com)\//i;
const baglantiSatiri = (t: string): boolean => {
  if (!/(?:https?:\/\/|www\.|t\.me\/|mailto:)/i.test(t)) return false;
  if (AKTARIM_BAGLANTISI.test(t)) return false;
  return t.replace(BAGLANTI, "").replace(/[\s\p{P}]/gu, "").length <= 10;
};
// Alttan başlayan yasal uyarı / tarama bildirimi bloğu: buradan sona atılır.
const SORUMLULUK =
  /^[\s\p{P}]*(?:هذه الرسالة|هذا البريد|تحتوي هذه|المعلومات الواردة|قد تحتوي|تم فحص|this (?:e-?mail|message)|the information|this email and|confidential|disclaimer|please consider|virus|yasal uyarı|gizlilik|bu (?:e-?posta|mesaj|elektronik|ileti)|işbu|bu elektronik posta)/iu;
// Bağlantısı atılınca boş kalan etiket satırı ("رابط:", "Link:"): atılır.
const BOS_ETIKET = /^\s*(?:رابط|الرابط|link|url|detay|detaylar|kaynak|المصدر|source)\s*:\s*$/i;
// HTML postanın metne dönüşünde kalan gömülü görsel izleri: [cid:…], [image: …], <logo.png>.
const GORSEL_REF = /\[cid:[^\]]*\]|\[image:?[^\]]*\]|\[صورة[^\]]*\]|<[^<>\s]+\.(?:png|jpe?g|gif|bmp|svg|webp|ico)>/gi;
// Yalnız bir görsel dosya adından ibaret satır (imza logosu): atılır.
const GORSEL_SATIR = /^\s*\S+\.(?:png|jpe?g|gif|bmp|svg|webp|ico)\s*$/i;

/*
 * Ek standardı (kullanıcı: 1x1 piksellik "pastedImage" gibi saçma dosyalar ek
 * diye görünüyordu; bir standart olsun, uymayan hiç görünmesin). Ek yalnız
 * tanınan bir türse görünür:
 * 1. Belge, tablo, sunum, arşiv, ses, video ve iletilmiş posta her zaman.
 * 2. Fotoğraf (jpg, jpeg, png, heic, heif) yalnız adı istemcinin verdiği
 *    otomatik ad ya da imza görseli değilse. Kapı (worker/src/ews.ts →
 *    imzaGorseliMi) gömülü ve 30 KB'tan küçük görseli zaten listeye almıyor;
 *    adı kayıtta kalmış eski postalar için ada bakılıyor. Telefonun fotoğrafı
 *    (IMG_1234.JPG) otomatik ad sayılmaz, Outlook'un image001.png'si sayılır.
 * 3. Gerisi görünmez: gif, svg, bmp, webp, ico, tiff, emz/wmz, winmail.dat,
 *    takvim/kartvizit/imza dosyaları ve uzantısız adlar.
 */
const IZINLI_EK = /\.(pdf|docx?|odt|rtf|txt|pages|xlsx?|xlsm|csv|ods|numbers|pptx?|odp|key|zip|rar|7z|mp3|wav|m4a|aac|ogg|opus|mp4|mov|m4v|avi|mkv|webm|mxf|3gp|eml|msg|srt)$/i;
const FOTOGRAF = /\.(jpe?g|png|heic|heif)$/i;
// İstemcinin gövdeye yapıştırılan ya da gömülü görsele verdiği ad: image001.png, pastedImage(1).png,
// Outlook-a1b2.png, clip_image002.jpg, ~WRL0001.jpg, part1.png, unnamed.png.
const OTOMATIK_GORSEL = /^(?:image\d{3}|image|pasted[ _-]?image|clip_image\d*|~wr[dl]\d*|oledata|outlook-emoji|part\d*|unnamed|noname|att\d+|logo|signature|sig|footer|header|banner|icon|emoji)[-_. ]?(?:\(\d+\))?\d*\.|^outlook-[\w-]+\./i;
// Gövdeye gömülü görselin otomatik adındaki GUID/uzun onaltılık öbek.
const GUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
// Adında imza/sosyal/logo geçen görsel ("trtlogo" gibi bitişik de); "çevreye duyarlı olalım,
// yazdırmayın" ve ünvan/başlık şeridi görselleri de (kullanıcı: imzadaki abidik görseller kalksın).
const IMZA_GORSEL_SOZ = /(logo|signature|imza|banner|footer|header|icon|avatar|facebook|twitter|instagram|linkedin|youtube|whatsapp|telegram|tiktok|sosyal|social|trt[-_]?ar|environment|environnement|umwelt|[cç]evre|print|title|unvan|disclaimer|^x[-_.])/i;
export const ekGorunur = (ad: string): boolean => {
  const t = ad.trim();
  if (IZINLI_EK.test(t)) return true;
  if (!FOTOGRAF.test(t)) return false;
  return !OTOMATIK_GORSEL.test(t) && !GUID.test(t) && !IMZA_GORSEL_SOZ.test(t);
};
/** Standart dışı ek (ekranda gösterilmez). */
export const gizliEkMi = (ad: string): boolean => !ekGorunur(ad);

/*
 * Sondaki imza bölgesinin başladığı satır. Sadeleştirme onu atıyor, kişi
 * aktarımı (postaKisileri.ts) aynı bölgeden ünvan ve telefon okuyor: iki
 * yerde ayrı kural olsaydı biri imzayı başka yerde keserdi.
 */
const imzaBolgesi = (satirlar: string[], gonderenAd: string): { son: number; sert: boolean } => {
  // Gönderen adının sözcükleri: imzadaki ad satırını (tam ad ya da adın bir
  // parçası, ör. "محمد صفا") tanır, altında ünvan/telefon olmasa da.
  const adKelime = gonderenAd.trim().toLowerCase().split(/\s+/).filter((w) => w.length >= 2);
  const adSatiri = (t: string): boolean => {
    const kel = t.trim().toLowerCase().split(/\s+/).filter((w) => w.length >= 2);
    return adKelime.length > 0 && kel.length > 0 && kel.length <= 4 && kel.every((w) => adKelime.includes(w));
  };
  // Sondaki imza bölgesi: kesintisiz boş / güçlü çıpa (telefon, e-posta, sosyal,
  // ünvan, kurum, kapanış) / gönderen adı / kısa ad-gibi / yalnız-bağlantı
  // satırları. Bölge yalnız gerçek bir çıpa (ya da gönderen adı) içeriyorsa
  // kesilir; yoksa hiçbir şey atılmaz, böylece ana metin ve içindeki
  // bağlantılar korunur.
  let j = satirlar.length;
  let cipa = false;
  let sert = false; // bölgede "sert" çıpa var mı: e-posta/telefon/bağlantı/ünvan/kurum
  while (j > 0) {
    const t = satirlar[j - 1].trim();
    if (t === "") { j--; continue; }
    // Aktarım bağlantısı içeriktir; içindeki uzun sayı (t_exp=…) telefon sanılmasın.
    if (AKTARIM_BAGLANTISI.test(t)) break;
    // Sert çıpa: kimse bunu mesaj gövdesi olarak yazmaz (iletişim/kurum/bağlantı/ünvan).
    const sertCipa =
      IMZA_SATIRI.some((r) => r.test(t)) || KURUM_SATIRI.test(t) || baglantiSatiri(t) ||
      (UNVAN_SOZCUK.test(t) && t.length <= 60 && !/[.!؟?]\s*$/.test(t));
    if (sertCipa) { cipa = true; sert = true; j--; continue; }
    if (KAPANIS.test(t) || adSatiri(t)) { cipa = true; j--; continue; } // yumuşak: kapanış, gönderen adı
    if (adGibiSatir(t)) { j--; continue; } // tek başına çıpa değil
    break;
  }
  return { son: cipa ? j : satirlar.length, sert };
};

export const postaMetniSadelestir = (metin: string, gonderenAd = ""): string => {
  // Bağlantılar koşulsuz silinmiyor: ana metindeki bağlantı içeriktir, yalnız
  // imza bloğundaki site/sosyal bağlantısı (ve en sondaki isim) atılacak.
  let satirlar = metin
    .replace(GORSEL_REF, "")
    .split(/\r?\n/)
    .map((s) => (BOS_ETIKET.test(s) || GORSEL_SATIR.test(s) ? "" : s));
  // Yasal uyarı / tarama bildirimi: ilk satırından sona kadar at.
  const uyari = satirlar.findIndex((s) => SORUMLULUK.test(s.trim()));
  if (uyari >= 0) satirlar = satirlar.slice(0, uyari);
  const { son, sert } = imzaBolgesi(satirlar, gonderenAd);
  const sade = satirlar.slice(0, son).join("\n").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  // Gövde tümüyle imza çıktıysa: sert çıpa (imza bloğu) varsa boş döndür, ekran
  // "metin yok" yer tutucusu gösterir; yalnız kapanış/ad ise (ör. "شكرا") özgün
  // kısa metni ver, boş balon olmasın.
  return sade || (sert ? "" : metin.replace(GORSEL_REF, "").trim());
};

/*
 * Postanın kendi imzası (kişi aktarımı, postaKisileri.ts): alıntıdan önceki
 * metnin sondaki imza bölgesi. "--" ayracı ve "Sent from" satırları
 * sadeleştirmede kesiliyor ama imza onların altında da olabiliyor; burada
 * yalnız alıntı ve yasal uyarı kesiliyor.
 */
export const imzaSatirlari = (tam: string, gonderenAd = ""): string[] => {
  let m = tam.replace(/\r\n?/g, "\n");
  for (const k of ALINTI) {
    const i = m.search(k);
    if (i >= 0) m = m.slice(0, i);
  }
  let satirlar = m.replace(GORSEL_REF, "").split("\n").map((s) => (BOS_ETIKET.test(s) || GORSEL_SATIR.test(s) ? "" : s));
  const uyari = satirlar.findIndex((s) => SORUMLULUK.test(s.trim()));
  if (uyari >= 0) satirlar = satirlar.slice(0, uyari);
  const { son } = imzaBolgesi(satirlar, gonderenAd);
  return satirlar.slice(son).map((s) => s.trim()).filter((s) => s && !IMZA_SATIRI[0].test(s));
};

/*
 * İmza satırını göstermek için: Outlook adresin yanına "<mailto:…>" kopyasını
 * yazıyor, ekranda "...mailto:ad@alan" gibi çöp görünüyordu. Kopya ve "mailto:"
 * öneki atılır ("Tel:" etiketi kalır), aynı satır iki kez yazılmaz.
 */
export const imzaSatiriTemizle = (satirlar: string[]): string[] => {
  const temiz = satirlar
    .map((s) => s.replace(/<\s*(?:mailto|tel):[^>]*>/gi, "").replace(/mailto:/gi, "").replace(/^[.…\s]+|[.…\s]+$/g, "").replace(/\s+/g, " ").trim())
    .filter(Boolean);
  return temiz.filter((s, i) => temiz.indexOf(s) === i);
};

const TELEFON = /\+?\d[\d ()\-./]{7,}\d/;
// Cep numarası önce: masa hattına değil kişiye ulaşılsın.
const MOBIL = /(?<![\p{L}\p{N}])(?:mob|mobile|gsm|cep|cell|whatsapp|جوال|موبايل|محمول|واتساب|واتس)(?![\p{L}\p{N}])/iu;
// İmzada kişinin işini anlatan sözcük (iletişim sözcükleri hariç).
const ROL_SOZCUK =
  /(?<![\p{L}\p{N}])(?:محرر|محررة|مراسل|مراسلة|منتج|منتجة|مذيع|مذيعة|مقدم|مقدمة|مدير|مديرة|رئيس|رئيسة|نائب|مسؤول|مسؤولة|مسئول|منسق|منسقة|مخطط|مخططة|مترجم|مترجمة|مدقق|مدققة|مونتير|مصور|قسم|إدارة|ادارة|وحدة|دائرة|editor|reporter|correspondent|producer|presenter|anchor|manager|director|head|chief|coordinator|planner|translator|desk|department|editör|muhabir|yapımcı|sunucu|müdür|müdürü|koordinatör|planlamacı|tercüman|şefi?|sorumlusu?)(?![\p{L}\p{N}])/iu;
const ILETISIM_SATIRI = (s: string) => /@/.test(s) || TELEFON.test(s) || /https?:|www\./i.test(s) || IMZA_SATIRI[3].test(s) || IMZA_SATIRI[4].test(s);

export interface ImzaBilgisi {
  telefon?: string;
  /** Ünvan satırı, kurum adı ayıklanmış ("Senior Producer · Newsdesk"). */
  unvan?: string;
  /** İmzadaki Arapça ad satırı. */
  adAr?: string;
  /** İletişim dışındaki satırlar: birim ve ünvanı Organizasyon'daki adlarla eşlemek için. */
  metin: string;
}

/*
 * İmzadan telefon, ünvan ve Arapça ad. Herkesin imzası başka; bunlar öneri,
 * kişi aktarımında yönetici görüp düzeltiyor.
 */
export const imzaBilgisi = (satirlar: string[]): ImzaBilgisi => {
  const tel = satirlar.flatMap((s) => {
    const m = s.match(TELEFON);
    return m && m[0].replace(/\D/g, "").length >= 9 ? [{ s, n: m[0].replace(/\s+/g, " ").trim() }] : [];
  });
  const telefon = (tel.find((x) => MOBIL.test(x.s)) ?? tel[0])?.n;
  const yazi = satirlar.filter((s) => !ILETISIM_SATIRI(s) && !KAPANIS.test(s));
  const unvanSatiri = yazi.find((s) => s.length <= 90 && ROL_SOZCUK.test(s));
  const unvan = unvanSatiri
    ?.split(/\s*[|•·–—,،]\s*|\s+-\s+/)
    .map((p) => p.trim())
    .filter((p) => p && !(KURUM_SATIRI.test(p) && !ROL_SOZCUK.test(p)))
    .join(" · ");
  const adAr = yazi.find((s) => /^[\u0600-\u06FF\s]+$/.test(s) && s.split(/\s+/).length >= 2 && s.split(/\s+/).length <= 5 && !ROL_SOZCUK.test(s) && !KURUM_SATIRI.test(s))?.replace(/\s+/g, " ");
  return { ...(telefon ? { telefon } : {}), ...(unvan ? { unvan } : {}), ...(adAr ? { adAr } : {}), metin: yazi.join(" | ") };
};

/** Sohbetin ekranda görünen başlığı: önekler atılmış ama özgün büyük/küçük harfiyle konu. */
/*
 * Sohbet yanıtındaki alıcı satırları (kullanıcı: alıcı ayrı alanda değil,
 * metne yazılsın): "@Ali, Veli" Kime, "cc: …" (ya da "cc …") CC, "bcc: …"
 * BCC; Arapça klavyede "نسخة:" CC, "مخفية:" ya da "نسخة مخفية:" BCC. Arapçada
 * iki nokta şart: "نسخة من التقرير…" sıradan cümle CC sanılmasın. Virgülle
 * (Arapça "،" ve ";" de) birden çok; öğenin başındaki @ atılır. Bu satırlar
 * postanın metnine girmez. Satır nerede olursa olsun okunur.
 */
export interface PostaKomutlari {
  govde: string;
  kime: string[];
  cc: string[];
  bcc: string[];
}

export type KomutTuru = "kime" | "cc" | "bcc";

/* Satırın alıcı satırı olup olmadığı ve listenin satırdaki başlangıcı. */
export const komutSatiri = (satir: string): { tur: KomutTuru; bas: number } | null => {
  const bcc = satir.match(/^\s*(?:bcc\s*[:：]?\s+|bcc\s*[:：]\s*|(?:نسخة\s+)?مخفية\s*[:：]\s*)/i);
  if (bcc) return { tur: "bcc", bas: bcc[0].length };
  const cc = satir.match(/^\s*(?:cc\s*[:：]?\s+|cc\s*[:：]\s*|نسخة\s*[:：]\s*)/i);
  if (cc) return { tur: "cc", bas: cc[0].length };
  const kime = satir.match(/^\s*@/);
  if (kime) return { tur: "kime", bas: kime[0].length - 1 };
  return null;
};

export const postaOgeleri = (liste: string): string[] =>
  liste
    .split(/[,،;]+/)
    .map((x) => x.trim().replace(/^@+/, "").trim())
    .filter(Boolean);

export const postaKomutlari = (metin: string): PostaKomutlari => {
  const k: PostaKomutlari = { govde: "", kime: [], cc: [], bcc: [] };
  const kalan: string[] = [];
  for (const satir of metin.split(/\r?\n/)) {
    const komut = komutSatiri(satir);
    if (komut) k[komut.tur].push(...postaOgeleri(satir.slice(komut.bas)));
    else kalan.push(satir);
  }
  k.govde = kalan.join("\n").trim();
  return k;
};

export const postaKonuBasligi = (konu: string) => {
  let k = (konu ?? "").replace(/\r\n?/g, " ").trim();
  let onceki;
  do {
    onceki = k;
    k = k.replace(KONU_ON_EK, "");
  } while (k !== onceki);
  return k.replace(/\s+/g, " ").trim();
};

/*
 * Yanıtın altına eklenen alıntı ve imza: Outlook (Türkçe, Arapça, İngilizce
 * arayüz), Gmail ve telefon uygulamalarının kalıpları. Kesim yanlış olsa
 * da tam metin ayrıca saklanıyor; hiçbir şey kaybolmuyor.
 */
const ILETI = /^-{2,}\s*(Forwarded Message|İletilen İleti|İletilmiş İleti|الرسالة المُعاد توجيهها|الرسالة المعاد توجيهها|رسالة معاد توجيهها)\s*-{2,}/im;
const ALINTI = [
  /^-{2,}\s*(Original Message|Özgün İleti|Orijinal İleti|الرسالة الأصلية)\s*-{2,}/im,
  // İletilen posta (Yahoo "----- Forwarded Message -----", Gmail "---------- Forwarded message ---------", Apple "Begin forwarded message:"):
  // tanınmayınca ayraç ve iletenin imzası balonda kalıyordu.
  ILETI,
  /^Begin forwarded message\s*:/im,
  /^_{10,}\s*$/m,
  /^(On|Le|Am) .+(wrote|a écrit|schrieb)\s*:\s*$/m,
  /^.+ tarihinde .+ şunu yazdı\s*:\s*$/m,
  /^في .+ كتب.*:\s*$/m,
  /^(From|Kimden|من|De|Von)\s*:.+\n(.+\n){0,3}?(Sent|Date|Gönderildi|Tarih|تاريخ الإرسال|أرسلت|التاريخ|Envoyé|Gesendet)\s*:/im,
  /^>/m,
];
// Yahoo uygulaması "Sent from" olmadan da yazıyor ("Yahoo Mail: Search, Organize, Conquer<bağlantı>").
// Rusça telefon imzası ("Отправлено из Yahoo Почты на iPhone<bağlantı>") da: kuyruk sohbette kalıyordu.
const IMZA = [/^--\s*$/m, /^(Sent from|Get Outlook for|Gönderen:? iPhone|iPhone'umdan gönderildi|أُرسلت من|ارسلت من|تم الإرسال من|Отправлено (из|с) )/im, /^(Sent from )?Yahoo (Mail|Почт)/im];

export const yeniMetin = (tam: string) => {
  let m = tam.replace(/\r\n?/g, "\n");
  for (const k of [...ALINTI, ...IMZA]) {
    const i = m.search(k);
    if (i >= 0) m = m.slice(0, i);
  }
  return m.replace(/\n{3,}/g, "\n\n").trim();
};

// Alıntı bloğunun başlık satırları (atılır): From/Sent/To/Subject… ve "On … wrote:".
const ALINTI_BASLIK =
  /^\s*>*\s*(?:(?:From|Kimden|من|De|Von|Sent|Date|Gönderildi|Tarih|To|Kime|إلى|Cc|CC|Bcc|Subject|Konu|الموضوع|أرسلت|التاريخ|تاريخ الإرسال|Envoyé|Gesendet|Reply-To)\s*:|-{2,}\s*(?:Original Message|Özgün İleti|Orijinal İleti|الرسالة الأصلية|Forwarded Message|İletilen İleti|İletilmiş İleti|الرسالة المُعاد توجيهها|الرسالة المعاد توجيهها|رسالة معاد توجيهها)\s*-{2,}|Begin forwarded message\s*:|_{10,}\s*$|(?:On|Le|Am) .+(?:wrote|a écrit|schrieb)\s*:\s*$|.+ tarihinde .+ şunu yazdı\s*:\s*$|في .+ كتب.*:\s*$)/i;

/*
 * Yanıtın kendi yeni metni yoksa (ör. muhabir kontrol metnini mail üzerinden
 * düzeltip yalnız imzasıyla dönmüş), düzeltilen metin alıntı bloğundadır.
 * tamMetin'deki ilk alıntı bloğunu çıkarır: alıntı başlıklarını ve "> " ön
 * eklerini atar, ikinci (iç içe eski) alıntı başlığında durur, kalanı imza
 * temizliğinden geçirir. Böylece dönen düzeltilmiş metin ekranda görünür.
 */
export const postaAlintiMetni = (tam: string, gonderenAd = ""): string => {
  const metin = (tam ?? "").replace(/\r\n?/g, "\n");
  let kesim = -1;
  for (const k of ALINTI) {
    const i = metin.search(k);
    if (i >= 0 && (kesim < 0 || i < kesim)) kesim = i;
  }
  if (kesim < 0) return "";
  const satirlar = metin.slice(kesim).split("\n").map((s) => s.replace(/^\s*>+\s?/, ""));
  const govde: string[] = [];
  let basladi = false;
  for (const s of satirlar) {
    if (ALINTI_BASLIK.test(s)) {
      if (basladi) break; // ikinci alıntı başlığı: iç içe eski alıntı, dur
      continue; // ilk alıntının başlık satırları
    }
    if (s.trim()) basladi = true;
    govde.push(s);
  }
  return postaMetniSadelestir(govde.join("\n"), gonderenAd);
};

/*
 * E-posta herkesten yanıt istiyor ("حتى و لو لم يكن لديكم"): "لا يوجد"
 * gibi kısa yanıt öneri listesini doldurmasın, "yanıt verdi, önerisi yok"
 * olarak işaretlensin. Yalnız kısa ve bu kalıplardan biriyle başlayan yanıt.
 */
const BOS = /^(لا يوجد|لايوجد|لا شيء|لا شي|لا جديد|ليس لدي|ليس لدينا|لا مقترحات|لا يوجد لدي|nothing|no news|none|yok|bende yok)/i;
/*
 * Yalnız selam ya da teşekkür ("günaydın", "صباح الخير", "شكرا") da öneri
 * değil: muhabir çağrıya selamla dönünce öneri açılıyordu. Kısa metinden
 * bu kalıplar ve noktalama atılınca bir şey kalmıyorsa selamdır.
 */
const SELAM = [
  "صباح الخير", "صباح النور", "مساء الخير", "مساء النور", "السلام عليكم", "وعليكم السلام", "مرحبا", "اهلا", "أهلا", "شكرا جزيلا", "شكراً", "شكرا",
  "تمام", "حسنا", "حسناً", "وصلت", "تم", "يعطيكم العافية", "الله يعطيكم العافية", "تحياتي",
  "günaydın", "iyi günler", "iyi akşamlar", "merhaba", "selam", "teşekkür ederim", "teşekkürler", "sağ olun", "sağol", "tamam", "kolay gelsin",
  "good morning", "good afternoon", "hello", "hi", "thank you", "thanks", "noted", "received", "ok", "okay", "regards", "best",
];
export const selamMi = (m: string) => {
  if (m.length > 60) return false;
  let k = ` ${m.toLocaleLowerCase("tr").replace(/[\p{P}\p{S}\d]+/gu, " ").replace(/\s+/g, " ")} `;
  // Aynı kalıp art arda gelebilir ("شكرا شكرا"): değişiklik kalmayana dek sil.
  for (const s of [...SELAM].sort((a, b) => b.length - a.length)) {
    const p = ` ${s.toLocaleLowerCase("tr")} `;
    while (k.includes(p)) k = k.replace(p, " ");
  }
  return !k.trim();
};
export const bosYanitMi = (m: string) => (m.length <= 80 && BOS.test(m.replace(/^[\s\p{P}]+/u, ""))) || selamMi(m);

const kucuk = (s?: string) => (s ?? "").trim().toLowerCase();

/** Gönderen adresi muhabirin kurumsal ya da kişisel adresiyle eşleşiyor mu. */
export const gondereniBul = (d: Durum, adres: string): Kisi | undefined =>
  d.kisiler.find((k) => kucuk(k.eposta) === kucuk(adres) || kucuk(k.kurumEposta) === kucuk(adres) || kucuk(k.kisiselEposta) === kucuk(adres));

/** Önce konudaki etiket; etiket silinmişse muhabirin e-postadan önceki son çağrısı. */
export const cagriyiBul = (d: Durum, konu: string, zaman: string, kisi?: Kisi): Cagri | undefined => {
  const etiket = etiketBul(konu);
  if (etiket) return d.cagrilar.find((c) => c.etiket === etiket);
  if (!kisi) return undefined;
  return [...d.cagrilar].filter((c) => c.zaman <= zaman && c.bcc.includes(kisi.id)).sort((a, b) => b.zaman.localeCompare(a.zaman))[0];
};

/** Yanıttan öneri: başlık ilk satır, gelişme bütün metin; plancı sonra düzenliyor ve bölüyor. */
export const yanittanOneriTaslagi = (y: Yanit, kisi: Kisi, cagri: Cagri, id: string): Oneri => {
  const ilk = y.metin.split("\n").find((s) => s.trim()) ?? y.konu;
  return {
    id,
    muhabirId: kisi.id,
    ulke: sehirUlkesi(kisi.sehir),
    haberBasligi: ilk.trim().slice(0, 140),
    gelisme: y.metin,
    tur: "haber",
    sahaGerekli: false,
    zaman: y.zaman,
    kanal: "eposta",
    // Haftalık çağrının yanıtı o haftanın önerisi; Next Day planlarına karışmıyor.
    ...(cagri.tur === "haftalik" ? { hafta: cagri.tarih } : { hedefTarih: cagri.tarih }),
    durum: "yeni",
    cagriId: cagri.id,
    yanitId: y.id,
  };
};
