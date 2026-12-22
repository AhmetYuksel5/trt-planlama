import { ct, kalipDilde } from "./cikti";
import { ciktiDili, ciktiYani, ciktiYonu } from "./ornekDili";
import { muhabirAdresi, muhabirAdresleri } from "./muhabirIletisim";
import { ciktiTarihi } from "./dil";
import { kisiAr, paketYeri, sehirAr } from "./etiketler";
import { postaKonuCekirdegi } from "./eposta";
import { OZEL_GOREV_SABLONU, PROGRAM_GOREV_SABLONU, STOK_GOREV_SABLONU, TAKDIR_SABLONU, adresler } from "./geriBildirim";
import { aylar, kalemSatiri, masrafMetni, paketSatiri, postaTablosu, type TabloSatiri } from "./stokTablosu";
import { paketinMasasi } from "./yetki";
import { disMuhabirMi, icMuhabirMi } from "./yapi";
import { baslikBul, kisiBul, oneriBul, planBul, type Durum, type GeriBildirimSablonu, type HaftalikKalem, type HaftalikPlan, type IcerikTuru, type Kisi, type Oneri, type Paket, type TakdirKolAyari, type TakdirKolu } from "./veri";
import { gundemde, kalemKesin, kalemTeslimGunu } from "./haftalik";

/*
 * Takdir bildirimi (kullanıcı: plan onaylanınca kabul edilen paketin
 * muhabirine hazır şablonla e-posta). Onaydan sonra planın bildirim sayfası
 * açılıyor, planlamacı paketleri tek tek işaretleyip gönderiyor; kendiliğinden
 * gitmiyor. Şablon geri bildirim şablonlarının koleksiyonunda sabit kimlikle
 * duruyor (ayrı koleksiyon açmamak için); oradaki listeye karışmıyor.
 * Metin "sen" diliyle ama cinsiyetsiz: hitap "مرحبًا", emir kipi yok (اعمل /
 * اعملي ayrışıyor), "نرجو منك" + mastar; harekesiz "منك" ikisine de uyuyor.
 */
export { TAKDIR_SABLONU };

export const VARSAYILAN_TAKDIR: GeriBildirimSablonu = {
  id: TAKDIR_SABLONU,
  ad: "PKG geri bildirimi",
  konu: "تكليف تقرير من {sehir} | {strap}",
  govde:
    "مرحبًا {muhabir}،\n\nنرجو منك إعداد التقرير التالي ليوم {gun}، وشكرًا على جهودك.\n\nعنوان التقرير: {strap}\nالملف: {baslik}\nالتفاصيل: {aciklama}\nالمكان: {yer}\nموعد التسليم: {teslim}\nملاحظة: {not}\n\nنرجو منك البقاء على تواصل مع غرفة الأخبار خلال العمل على التقرير.\n\nمع التحية،\n{gonderen}\nقسم التخطيط",
  cc: "",
  bcc: "",
};

export const TAKDIR_ALANLARI = ["muhabir", "gun", "teslim", "sehir", "strap", "baslik", "aciklama", "yer", "not", "masraf", "gonderen"] as const;

export const takdirSablonu = (d: Pick<Durum, "geriBildirimSablonlari">): GeriBildirimSablonu =>
  d.geriBildirimSablonlari?.find((s) => s.id === TAKDIR_SABLONU) ?? kalipDilde(VARSAYILAN_TAKDIR);

/* Planda kabul edilmiş, muhabiri belli paket: taslak, karar bekleyen, iptal (ret dahil) ve özel yayın paketi değil. */
export const takdirPaketleri = (d: Pick<Durum, "paketler">, planId: string): Paket[] =>
  d.paketler.filter((p) => p.planId === planId && !p.ozelId && !!p.muhabirId && !p.muhabirTbc && (p.durum === "onaylandi" || p.durum === "uretimde"));

/* Muhabirin adresi: kurumsal, yoksa kişisel (Excel'den gelenin çoğunda yalnız biri var). */
export const takdirAdresi = (k?: Kisi) => muhabirAdresi(k);

/*
 * Teslim günü (kullanıcı: postada "bu teslim gününe kadar" densin): paketin
 * teslim günü, yoksa önerinin teslim tahmini. Yayın günüyle aynıysa yazılmaz,
 * satır düşer: "ليوم {gun}" zaten söylüyor.
 */
const teslimYaz = (teslim: string | undefined, gun: string | undefined) => (teslim && teslim !== gun ? ciktiTarihi(teslim, ciktiDili()) : "");

const alanlar = (d: Durum, p: Paket, gonderen?: Kisi): Record<string, string> => {
  const plan = planBul(d, p.planId);
  const pb = plan?.basliklar.find((b) => b.id === p.planBaslikId);
  // Plansız pakette (Weekly'den, plansız görev) gün teslim günü: "ليوم {gun}" satırı boş kalıp düşmesin.
  const gun = plan?.tarih ?? p.sonTarih;
  return {
    muhabir: kisiAr(kisiBul(d, p.muhabirId)),
    gun: gun ? ciktiTarihi(gun, ciktiDili()) : "",
    teslim: teslimYaz(p.sonTarih ?? oneriBul(d, p.oneriId)?.teslimTahmini, gun),
    sehir: paketYeri(p),
    strap: p.baslik.trim(),
    baslik: baslikBul(d, pb?.baslikId)?.ad ?? "",
    aciklama: p.aciklama.trim(),
    yer: paketYeri(p),
    not: (p.notlar ?? []).map((n) => n.metin.trim()).filter(Boolean).join(" - "),
    gonderen: kisiAr(gonderen),
  };
};

/*
 * Şablonu doldurur. Değeri boş alanın satırı ("ملاحظة: {not}") tümüyle düşer:
 * notsuz pakette boş "ملاحظة:" satırı gitmesin.
 */
export const takdirDoldur = (metin: string, a: Record<string, string>) =>
  metin
    .split("\n")
    .filter((satir) => ![...satir.matchAll(/\{(\w+)\}/g)].some((m) => m[1] in a && !a[m[1]]))
    .map((satir) => satir.replace(/\{(\w+)\}/g, (tam, ad: string) => (ad in a ? a[ad] : tam)))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

/* Şablonu kola göre ayarlanan kollar, Ayarlar'daki sırayla. */
export const TAKDIR_KOLLARI: readonly TakdirKolu[] = ["haber", "feature", "program", "ekonomi", "spor"];

/* Genel CC/BCC ve paketin kolunun ek adresleri; aynı adres bir kez (büyük-küçük harf ayrımsız). */
const birlesik = (...l: string[]) => {
  const g = new Set<string>();
  return l.flatMap(adresler).filter((a) => !g.has(a.toLowerCase()) && !!g.add(a.toLowerCase()));
};
/* Kolun ayarı; eski kayıtta adı kolAdresleri. */
export const takdirKolAyari = (s: GeriBildirimSablonu, tur: IcerikTuru): TakdirKolAyari | undefined =>
  tur === "ozel" ? undefined : (s.kollar?.[tur] ?? s.kolAdresleri?.[tur]);
/*
 * Postanın CC/BCC'si: şablonun genel adresleri ve masanın (kol, program) adresleri. Masanın adresleri
 * hangi görevlendirme şablonuna (PKG geri bildirimi, Stok görevlendirmesi) girildiyse hepsinde geçerli
 * (kullanıcı: programın CC'si kayıtlı olduğu halde postaya eklenmemişti; adres şablonun değil masanın).
 */
export const takdirAdresleri = (d: Pick<Durum, "geriBildirimSablonlari">, s: GeriBildirimSablonu, tur: IcerikTuru, programId?: string) => {
  const ayarlar = [s, takdirSablonu(d), stokGorevSablonu(d)].flatMap((x) => [takdirKolAyari(x, tur), programId ? x.programlar?.[programId] : undefined]);
  return { cc: birlesik(s.cc, ...ayarlar.map((x) => x?.cc ?? "")), bcc: birlesik(s.bcc, ...ayarlar.map((x) => x?.bcc ?? "")) };
};

/*
 * Ekonomi'nin zorunlu CC'si (kullanıcı: Ekonomi için giden her görev postası mutlaka Ekonomi'nin CC'sini taşısın,
 * asistandan gidende de; olmazsa olmaz). Adres hangi görevlendirme şablonunun Ekonomi sekmesine girildiyse geçerli.
 * Posta `zorunluCc` taşır: gönderen ekranlar onu kilitler, boşsa (adres girilmemiş) göndermez; sessizce CC'siz gitmesin.
 */
const GOREV_SABLONLARI = new Set([TAKDIR_SABLONU, STOK_GOREV_SABLONU, PROGRAM_GOREV_SABLONU, OZEL_GOREV_SABLONU]);
// Newsdesk'in adresi Ekonomi sekmesine yazılmış olsa da Ekonomi'nin sayılmaz: postada kalır ama çıkarılabilir (kullanıcı).
const NEWSDESK_ADRESI = /news[._-]?desk/i;
export const ekonomiAdresleri = (d: Pick<Durum, "geriBildirimSablonlari">): string[] =>
  birlesik(...(d.geriBildirimSablonlari ?? []).filter((s) => GOREV_SABLONLARI.has(s.id)).map((s) => takdirKolAyari(s, "ekonomi")?.cc ?? "")).filter((a) => !NEWSDESK_ADRESI.test(a));
/* Ekonomi işi: paketin kolu, masa takibi ya da önerisinin kolu (önerisi Ekonomi, paketi Feature olanın postası CC'siz gitmişti). */
export const ekonomiPaketi = (d: Pick<Durum, "oneriler">, p: Pick<Paket, "tur" | "masaTakibi" | "oneriId">): boolean =>
  p.tur === "ekonomi" || p.masaTakibi === "ekonomi" || oneriBul(d as Durum, p.oneriId)?.tur === "ekonomi";
const ekonomiCcli = (d: Durum, e: TakdirEpostasi, ekonomi: boolean): TakdirEpostasi => {
  if (!ekonomi) return e;
  const zorunluCc = ekonomiAdresleri(d);
  return { ...e, cc: birlesik(...zorunluCc, ...e.cc), zorunluCc };
};
export const ekonomiCcEksik = (e: Pick<TakdirEpostasi, "zorunluCc">): boolean => !!e.zorunluCc && !e.zorunluCc.length;
/*
 * Şablonsuz yazılan posta (Posta'daki yeni posta, asistanın serbest postası): alıcıdaki muhabirin Ekonomi paketinin
 * adı geçiyorsa ya da metin muhabire Ekonomi görevi veriyorsa yine Ekonomi görevi sayılır.
 */
const GOREV_SOZU = /تكليف|إعداد|إنجاز|إنتاج|görev|assign/i;
const EKONOMI_SOZU = /اقتصاد|ekonomi|econom/i;
export const ekonomiGoreviYazisi = (d: Durum, kime: string[], konu: string, metin: string): boolean => {
  const alici = new Set(kime.map((a) => a.toLowerCase()));
  const muhabirler = new Set(d.kisiler.filter((k) => (disMuhabirMi(k) || icMuhabirMi(k)) && muhabirAdresleri(k).some((a) => alici.has(a.toLowerCase()))).map((k) => k.id));
  if (!muhabirler.size) return false;
  const yazi = `${konu}\n${metin}`;
  if (GOREV_SOZU.test(yazi) && EKONOMI_SOZU.test(yazi)) return true;
  const duz = postaKonuCekirdegi(yazi);
  return d.paketler.some((p) => {
    if (!p.muhabirId || !muhabirler.has(p.muhabirId) || p.durum === "iptal" || !ekonomiPaketi(d, p)) return false;
    const strap = postaKonuCekirdegi(p.baslik);
    return strap.length >= 8 && duz.includes(strap);
  });
};

/*
 * Postanın programı: paketin konduğu program bölümü, Planlama'nın seçtiği program, yoksa muhabirin tek
 * adayı (birden çok aday varsa program belli değil). Önce yalnız kesin program sayılıyordu; aday seçili
 * öneride programın CC'si gitmiyordu.
 */
export const postaProgrami = (o?: Pick<Oneri, "programId" | "programAdaylari">, p?: Pick<Paket, "programBolumu">) =>
  p?.programBolumu?.programId ?? o?.programId ?? (o?.programAdaylari?.length === 1 ? o.programAdaylari[0] : undefined);
/* Konu ve metin: programın, yoksa kolun, yoksa genelinki. */
export const takdirKolMetni = (s: GeriBildirimSablonu, tur: IcerikTuru, programId?: string) => {
  const kol = takdirKolAyari(s, tur);
  const pr = programId ? s.programlar?.[programId] : undefined;
  return { konu: pr?.konu?.trim() || kol?.konu?.trim() || s.konu, govde: pr?.govde?.trim() || kol?.govde?.trim() || s.govde };
};

export interface TakdirEpostasi {
  kime: string[];
  cc: string[];
  bcc: string[];
  /** Ekonomi işinde Ekonomi'nin CC'si (cc'nin içinde de var); boş dizi: adres girilmemiş, posta gitmez. */
  zorunluCc?: string[];
  konu: string;
  /** Metinde "{tablo}" satırı tablonun yeri (stok görevlendirmesi); gönderirken postaGovdesi açar. */
  metin: string;
  tablo?: { html: string; metin: string };
  /** HTML gövdede biçimlenen parçalar (kurumun postasında yayın yeri renkli). */
  vurgular?: { metin: string; stil: string }[];
}

/* Gönderilecek gövde: "{tablo}" satırı düz metinde tablonun metni, HTML'de kendisi (kullanıcı: kurumun postası tablolu). */
const TABLO_YERI = "{tablo}";
const kacHtml = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export const postaGovdesi = (e: Pick<TakdirEpostasi, "metin" | "tablo" | "vurgular">): { metin: string; html?: string } => {
  if (!e.tablo) return { metin: e.metin };
  const satirlar = e.metin.split("\n");
  // Metinde yeri silinmişse tablo sona.
  const yer = satirlar.some((x) => x.trim() === TABLO_YERI);
  const metin = yer ? satirlar.map((x) => (x.trim() === TABLO_YERI ? e.tablo!.metin : x)).join("\n") : `${e.metin}\n\n${e.tablo.metin}`;
  // Kurumun postasındaki vurgular: "ملاحظة:" kırmızı, "حصراً" sarı.
  const vurgu = (x: string) =>
    (e.vurgular ?? []).reduce(
      (h, v) => (v.metin ? h.split(kacHtml(v.metin)).join(`<span style="${v.stil}">${kacHtml(v.metin)}</span>`) : h),
      kacHtml(x).replace(/^ملاحظة:/, '<span style="color:#c00000">ملاحظة:</span>').replace(/حصراً/g, '<span style="background:#ffff00">حصراً</span>'),
    );
  const govde = satirlar.map((x) => (x.trim() === TABLO_YERI ? e.tablo!.html : `<div>${vurgu(x) || "&nbsp;"}</div>`)).join("");
  const html = `<div dir="${ciktiYonu()}" style="direction:${ciktiYonu()};text-align:${ciktiYani()};font-family:Arial,sans-serif;font-size:12pt;">${govde}${yer ? "" : e.tablo.html}</div>`;
  return { metin, html };
};

/*
 * Masraf her görev postasında (kullanıcı: masraf belirtilen paketin masraf miktarı postada her türlü yazılsın).
 * Şablonda {masraf} varsa oraya; yoksa kapanış satırının ("مع التحية", "تحياتي") önüne, o da yoksa sona.
 * Stok görevlendirmesi masrafı tablosunun sütununda yazıyor, ona eklenmez.
 */
const KAPANIS = /^(مع التحية|مع خالص التحية|تحياتي|Saygılarımla|Best regards|Regards)/;
export const masrafiYaz = (govde: string, masraf: string): string => {
  const m = masraf.trim();
  if (!m || govde.includes(m)) return govde;
  const satir = `${ct("تكاليف إضافية")}:\n${m}`;
  const l = govde.split("\n");
  const i = l.findIndex((x) => KAPANIS.test(x.trim()));
  if (i < 0) return `${govde.replace(/\s+$/, "")}\n\n${satir}`;
  return [...l.slice(0, i), satir, "", ...l.slice(i)].join("\n");
};
export const paketMasrafi = (d: Durum, p?: Paket, oneriId?: string) => masrafMetni(oneriBul(d, oneriId ?? p?.oneriId), p);

export const takdirEpostasi = (d: Durum, p: Paket, gonderen?: Kisi, s: GeriBildirimSablonu = takdirSablonu(d)): TakdirEpostasi => {
  const masraf = paketMasrafi(d, p);
  const a = { ...alanlar(d, p, gonderen), masraf };
  // CC ve metin aynı programdan (önce yalnız CC öneriye bakıyordu, metin yalnız paketin program bölümüne).
  const pid = postaProgrami(oneriBul(d, p.oneriId), p);
  return ekonomiCcli(d, {
    kime: muhabirAdresleri(kisiBul(d, p.muhabirId)),
    // Programlar'a konmuş pakette programın şablonu (kullanıcı: iki programın şablonları ayrı).
    ...takdirAdresleri(d, s, p.tur, pid),
    konu: takdirDoldur(takdirKolMetni(s, p.tur, pid).konu, a).replace(/\s*\n\s*/g, " "),
    metin: masrafiYaz(takdirDoldur(takdirKolMetni(s, p.tur, pid).govde, a), masraf),
  }, ekonomiPaketi(d, p));
};

/*
 * Weekly'nin kabul edilen paketleri (kullanıcı: kesinleşen haftanın ⋯ menüsünde
 * "Kabul edilen paketler", dilediğine posta; gönderilmeyen Next Day hazırlanırken
 * karşısına çıksın). Paket doğuracak kalem: kabul (şartlı değil), muhabiri belli,
 * yalnız canlı değil. Muhabir kalemin ilki: doğan paketin muhabiri de o.
 * Reddedilenlere posta yok; muhabir önerisinin sayfasında görüyor.
 */
// Günü olan kalem Weekly kesinleşince, günsüz kalem Stok kesinleşince (kalemKesin).
/*
 * Görev postası gidecek kalemler: kesinleşmiş, kabul edilmiş, muhabiri belli. Doğan paketlerinin hepsi iptal
 * edilmiş kalem düşer (kullanıcı: üretimden iptal edilen paket görev postası listesinde kalıyordu).
 */
export const haftalikTakdirKalemleri = (h: HaftalikPlan, d: Pick<Durum, "paketler">): HaftalikKalem[] =>
  h.kalemler.filter((k) => {
    if (!(kalemKesin(h, k) && gundemde(k) && k.karar === "kabul" && !!k.muhabirler[0] && !k.muhabirTbc && (k.tur !== "haber" || !k.bicimler.length || k.bicimler.some((b) => b !== "canli")))) return false;
    const pk = d.paketler.filter((p) => p.haftalikKalemId === k.id);
    return !pk.length || pk.some((p) => p.durum !== "iptal");
  });

/** Postası gitti mi: kalemde ya da doğan pakette (Next Day'den gönderilmiş de olabilir). */
export const kalemBildirimi = (d: Pick<Durum, "paketler">, k: HaftalikKalem) =>
  k.takdirBildirimi ?? d.paketler.find((p) => p.haftalikKalemId === k.id && p.takdirBildirimi)?.takdirBildirimi;

const kalemStrapi = (d: Durum, k: HaftalikKalem) =>
  k.paketBasligi || oneriBul(d, k.oneriId)?.paketBasligi || k.baslik || (k.baslikId ? baslikBul(d, k.baslikId)?.ad : undefined) || k.metin;

const kalemAlanlari = (d: Durum, k: HaftalikKalem, gonderen?: Kisi): Record<string, string> => {
  const m = kisiBul(d, k.muhabirler[0]);
  const yer = k.yer?.trim() || sehirAr(m?.sehir);
  return {
    muhabir: kisiAr(m),
    gun: k.tarih ? ciktiTarihi(k.tarih, ciktiDili()) : "",
    teslim: teslimYaz(kalemTeslimGunu(d, k), k.tarih),
    sehir: yer,
    strap: kalemStrapi(d, k).trim(),
    baslik: baslikBul(d, k.baslikId)?.ad ?? "",
    aciklama: k.metin.trim(),
    yer,
    not: [k.kararNotu, k.ekTalep, k.not].map((x) => x?.trim()).filter(Boolean).join(" - "),
    gonderen: kisiAr(gonderen),
  };
};

export const kalemTakdirEpostasi = (d: Durum, k: HaftalikKalem, gonderen?: Kisi, s?: GeriBildirimSablonu): TakdirEpostasi => {
  // Günsüz (Stok ve programlar) kalem kurumun stok görevlendirmesiyle (kullanıcı); günü olan PKG geri bildirimiyle.
  if (!k.tarih) return stokGorevEpostasi(d, k, d.haftalik.find((h) => h.kalemler.some((x) => x.id === k.id))?.id, gonderen, s);
  s ??= takdirSablonu(d);
  const masraf = paketMasrafi(d, d.paketler.find((p) => p.haftalikKalemId === k.id && p.durum !== "iptal"), k.oneriId);
  const a = { ...kalemAlanlari(d, k, gonderen), masraf };
  // Masa önerinin son halinden (stokGorevEpostasi'ndaki kural).
  const tur = oneriBul(d, k.oneriId)?.tur ?? k.tur;
  return ekonomiCcli(d, {
    kime: muhabirAdresleri(kisiBul(d, k.muhabirler[0])),
    ...takdirAdresleri(d, s, tur, postaProgrami(oneriBul(d, k.oneriId)) ?? k.programId),
    konu: takdirDoldur(takdirKolMetni(s, tur).konu, a).replace(/\s*\n\s*/g, " "),
    metin: masrafiYaz(takdirDoldur(takdirKolMetni(s, tur).govde, a), masraf),
  }, tur === "ekonomi");
};

/** Next Day'de bu planın, postası gitmemiş Weekly paketleri (Sıradaki kartında hatırlatılıyor). */
export const bildirilmemisHaftalik = (d: Pick<Durum, "paketler">, planId: string) => takdirPaketleri(d, planId).filter((p) => p.haftalikKalemId && !p.takdirBildirimi);

/*
 * Özel yayın görevi (kullanıcı: içerik doğrudan muhabire görevlendirilir,
 * sistemin içinden belirlenen kalıp posta gider). Şablon PKG geri bildirimiyle
 * aynı koleksiyonda, sabit kimlikle; aynı dil kuralı (cinsiyetsiz, emir kipsiz).
 */
export { OZEL_GOREV_SABLONU };

export const VARSAYILAN_OZEL_GOREV: GeriBildirimSablonu = {
  id: OZEL_GOREV_SABLONU,
  ad: "Özel yayın görevi",
  konu: "تكليف تقرير للتغطية الخاصة | {yayin} | {strap}",
  govde:
    "مرحبًا {muhabir}،\n\nنرجو منك إعداد التقرير التالي ضمن التغطية الخاصة «{yayin}»، وشكرًا على جهودك.\n\nعنوان التقرير: {strap}\nالتفاصيل: {aciklama}\nالمكان: {yer}\nيوم البث: {gun}\nموعد التسليم: {teslim}\nملاحظة: {not}\n\nنرجو منك البقاء على تواصل مع قسم التخطيط خلال العمل على التقرير.\n\nمع التحية،\n{gonderen}\nقسم التخطيط",
  cc: "",
  bcc: "",
};

export const OZEL_GOREV_ALANLARI = ["muhabir", "yayin", "gun", "teslim", "strap", "aciklama", "yer", "not", "masraf", "gonderen"] as const;

export const ozelGorevSablonu = (d: Pick<Durum, "geriBildirimSablonlari">): GeriBildirimSablonu =>
  d.geriBildirimSablonlari?.find((s) => s.id === OZEL_GOREV_SABLONU) ?? kalipDilde(VARSAYILAN_OZEL_GOREV);

export const ozelGorevEpostasi = (d: Durum, p: Paket, gonderen?: Kisi, s: GeriBildirimSablonu = ozelGorevSablonu(d)): TakdirEpostasi => {
  const a: Record<string, string> = {
    muhabir: kisiAr(kisiBul(d, p.muhabirId)),
    yayin: (d.ozel.find((o) => o.id === p.ozelId)?.ad ?? p.ozelAd ?? "").trim(),
    gun: p.yayinGunu ? ciktiTarihi(p.yayinGunu, ciktiDili()) : "",
    // Teslim yayın günüyse ayrıca yazılmaz (aynı günü iki satırda okumasın).
    teslim: p.sonTarih && p.sonTarih !== p.yayinGunu ? ciktiTarihi(p.sonTarih, ciktiDili()) : "",
    strap: p.baslik.trim(),
    aciklama: p.aciklama.trim(),
    yer: paketYeri(p),
    not: (p.notlar ?? []).map((n) => n.metin.trim()).filter(Boolean).join(" - "),
    gonderen: kisiAr(gonderen),
  };
  const masraf = paketMasrafi(d, p);
  a.masraf = masraf;
  return ekonomiCcli(d, {
    kime: muhabirAdresleri(kisiBul(d, p.muhabirId)),
    cc: adresler(s.cc),
    bcc: adresler(s.bcc),
    konu: takdirDoldur(s.konu, a).replace(/\s*\n\s*/g, " "),
    metin: masrafiYaz(takdirDoldur(s.govde, a), masraf),
  }, ekonomiPaketi(d, p));
};

/*
 * Programlar'ın görevlendirme postası (kullanıcı: Programlar için görevlendirilen
 * paketin postası ayrı şablonla; metin kurumun). Sabit kimlikle aynı koleksiyonda.
 * Destek numarası depoda değil: {telefon} gönderenin kendi telefonu, yoksa satır düşer.
 */
export { PROGRAM_GOREV_SABLONU };

export const VARSAYILAN_PROGRAM_GOREV: GeriBildirimSablonu = {
  id: PROGRAM_GOREV_SABLONU,
  ad: "Programlar görevi",
  konu: "تكليف تقرير لبرنامج «{program}» | {strap}",
  govde:
    "الزميل العزيز {muhabir}،\nتحية طيبة،\n\nيرجى إنجاز تقرير حول المقترح أدناه لبرنامج «{program}» وإرسال ريلز وصور ثابتة.\n\nعنوان التقرير: {strap}\nالتفاصيل: {aciklama}\n\nموعد التسليم: {teslim}.\n\nملاحظة: لن يتم قبول أي تقرير دون إرسال الصور الثابتة.\n\nيرجى إرسال الستاند والنص والمقدمة والستراب ورابط التقرير رداً على إيميل التكليف حصراً، وعدم إرسالها عبر إيميلات جديدة.\n\nكما تعلم، نحن في مرحلة الانتقال إلى منصة PlannersFlow. يمكنك تنفيذ الإجراءات المذكورة أعلاه عبر المنصة أيضاً أثناء إنجاز التقارير الخاصة بالبرامج.\nوللحصول على الدعم والإرشاد اللازمين خلال مرحلة الانتقال إلى المنصة، يمكنكم التواصل عبر الرقم التالي: {telefon}.\nمع الشكر.",
  cc: "",
  bcc: "",
};

export const PROGRAM_GOREV_ALANLARI = ["muhabir", "program", "strap", "aciklama", "teslim", "yer", "not", "telefon", "masraf", "gonderen"] as const;

export const programGorevSablonu = (d: Pick<Durum, "geriBildirimSablonlari">): GeriBildirimSablonu =>
  d.geriBildirimSablonlari?.find((s) => s.id === PROGRAM_GOREV_SABLONU) ?? kalipDilde(VARSAYILAN_PROGRAM_GOREV);

/* "25 نوفمبر 2026": kurumun postasındaki biçim (gün adı yok, yıl var). */
const tamTarih = (iso: string) => {
  const t = new Date(iso.slice(0, 10) + "T12:00:00");
  return `${t.getDate()} ${new Intl.DateTimeFormat(ciktiDili(), { month: "long" }).format(t)} ${t.getFullYear()}`;
};

/* Programın adı: içeriğin aktarıldığı bölüm, yoksa Planlama'nın seçtiği program, yoksa muhabirin adayları. */
const programAdi = (d: Durum, p: Paket) => {
  const o = oneriBul(d, p.oneriId);
  const ad = (id?: string) => (d.programlar ?? []).find((x) => x.id === id)?.ad;
  const kesin = ad(p.programBolumu?.programId) ?? ad(o?.programId);
  return (kesin ?? (o?.programAdaylari ?? []).map(ad).filter(Boolean).join(" / ")).trim();
};

export const programGorevEpostasi = (d: Durum, p: Paket, gonderen?: Kisi, s: GeriBildirimSablonu = programGorevSablonu(d)): TakdirEpostasi => {
  const teslim = p.sonTarih ?? oneriBul(d, p.oneriId)?.teslimTahmini;
  const a: Record<string, string> = {
    muhabir: kisiAr(kisiBul(d, p.muhabirId)),
    program: programAdi(d, p) || ct("البرامج"),
    strap: p.baslik.trim(),
    aciklama: p.aciklama.trim(),
    teslim: teslim ? tamTarih(teslim) : "",
    yer: paketYeri(p),
    not: (p.notlar ?? []).map((n) => n.metin.trim()).filter(Boolean).join(" - "),
    telefon: (gonderen?.telefon ?? "").trim(),
    gonderen: kisiAr(gonderen),
  };
  const masraf = paketMasrafi(d, p);
  a.masraf = masraf;
  return ekonomiCcli(d, {
    kime: muhabirAdresleri(kisiBul(d, p.muhabirId)),
    // Programlar görevi de programın ve program kolunun adreslerini alır (görevlendirme şablonlarında girilen).
    ...takdirAdresleri(d, s, "program", postaProgrami(oneriBul(d, p.oneriId), p)),
    konu: takdirDoldur(s.konu, a).replace(/\s*\n\s*/g, " "),
    metin: masrafiYaz(takdirDoldur(s.govde, a), masraf),
  }, ekonomiPaketi(d, p));
};

/*
 * Paketin görevlendirme postası (kullanıcı: paketin nereden geldiği fark etmesin,
 * paket sayfası tek yer; şartlı kabul edilen Weekly paketi hiçbir yola düşmüyordu).
 * Şablon paketin masasından: özel yayın içeriği kendi şablonu, Programlar paketi
 * Programlar'ınki, öbürü PKG geri bildirimi.
 */
export type GorevPostasiTuru = "takdir" | "ozel" | "program" | "stok";
export const gorevPostasiTuru = (p: Paket): GorevPostasiTuru =>
  p.ozelId && p.gorev ? "ozel" : paketinMasasi(p) === "program" ? "program" : p.masaTakibi === "spor" ? "stok" : "takdir";
export const gorevPostasi = (d: Durum, p: Paket, gonderen?: Kisi): TakdirEpostasi => {
  const tur = gorevPostasiTuru(p);
  const e = tur === "ozel" ? ozelGorevEpostasi(d, p, gonderen) : tur === "program" ? programGorevEpostasi(d, p, gonderen) : tur === "stok" ? masaGorevEpostasi(d, p, gonderen) : takdirEpostasi(d, p, gonderen);
  return { ...e, metin: gorusuYaz(e.metin, birimGorusu(d, p.oneriId)) };
};

/*
 * Birimin görüşü görevlendirme postasında (kullanıcı: birimin görüşü görevlendirme postasına eklensin): masanın
 * "Uygundur" yanıtındaki not. Masaya sorma kuralı notu muhabirin ekranına koymuyor; postada Planlama gönderirken
 * görür, isterse siler. Yeri masraf gibi kapanış satırının önü.
 */
export const birimGorusu = (d: Pick<Durum, "masaSorulari">, oneriId?: string): string => {
  if (!oneriId) return "";
  const l = (d.masaSorulari ?? []).filter((m) => m.oneriId === oneriId && m.cevap?.kabul && m.cevap.not?.trim());
  return l.sort((a, b) => a.zaman.localeCompare(b.zaman)).at(-1)?.cevap?.not?.trim() ?? "";
};
export const gorusuYaz = (govde: string, gorus: string): string => {
  if (!gorus || govde.includes(gorus)) return govde;
  const satir = `${ct("رأي القسم")}:\n${gorus}`;
  const l = govde.split("\n");
  const i = l.findIndex((x) => KAPANIS.test(x.trim()));
  if (i < 0) return `${govde.replace(/\s+$/, "")}\n\n${satir}`;
  return [...l.slice(0, i), satir, "", ...l.slice(i)].join("\n");
};

/*
 * Stoktan birimlere görevlendirme (kullanıcı: kurumun stok postaları; şablonu onlardan). Konu
 * "ÜLKE | تكليف مقترح تقرير للأخبار حول STRAP", hitap ilk adla (kadın işaretliyse الزميلة العزيزة),
 * altında Stok tablosunun satırı renginde. CC kola ve programa göre (Ayarlar). Günsüz (stok) kalem için.
 */
export { STOK_GOREV_SABLONU };

export const VARSAYILAN_STOK_GOREV: GeriBildirimSablonu = {
  id: STOK_GOREV_SABLONU,
  ad: "Stok görevlendirmesi",
  konu: "{ulke} | تكليف مقترح تقرير {jiha} حول {strap}",
  govde:
    "{hitap} {ad}\nتحية طيبة\n\nيرجى إنجاز تقرير حول المقترح أدناه {jiha} وإرسال رشز وصور ثابتة.\nموعد التسليم {teslim}\n\nملاحظة: لن يتم قبول أي تقرير دون إرسال الصور الثابتة\nيرجى إرسال ستاند، نص، مقدمة، ستراب ورابط التقرير رداً على إيميل التكليف حصراً وعدم إرساله عبر إيميلات جديدة.\n\n{tablo}\n\nتحياتي",
  cc: "",
  bcc: "",
};

export const STOK_GOREV_ALANLARI = ["hitap", "ad", "muhabir", "ulke", "jiha", "strap", "teslim", "tablo", "gonderen"] as const;

export const stokGorevSablonu = (d: Pick<Durum, "geriBildirimSablonlari">): GeriBildirimSablonu =>
  d.geriBildirimSablonlari?.find((s) => s.id === STOK_GOREV_SABLONU) ?? kalipDilde(VARSAYILAN_STOK_GOREV);

/* "09 نوفمبر 2026" (kurumun postasındaki teslim günü). */
const uzunTarih = (g?: string) => {
  if (!g) return "";
  const [y, a, gun] = g.split("-");
  return `${gun} ${aylar()[+a - 1]} ${y}`;
};

/* Yayın yerinin "ل"li hali: للأخبار, للاقتصاد, للرياضة, لبرنامج <ad> (kurumun konusu ve metni). */
export const jihaLam = (jiha: string, tur: IcerikTuru, programAdi?: string) => {
  // Demoda çıktı başka dildeyse (cikti.ts): "Haber için" / "for News", "… programı için" / "for the … programme".
  const d = ciktiDili();
  if (d !== "ar") {
    const ad = programAdi ? (d === "tr" ? `${programAdi} programı` : `the ${programAdi} programme`) : tur === "haber" || tur === "feature" ? ct("الأخبار") : jiha;
    return d === "tr" ? `${ad} için` : `for ${ad}`;
  }
  if (programAdi) return `لبرنامج ${programAdi}`;
  if (tur === "haber" || tur === "feature" || jiha === "Feature") return "للأخبار";
  return jiha.startsWith("ال") ? `لل${jiha.slice(2)}` : `ل${jiha}`;
};

/*
 * Yayın yerinin metindeki biçimi, kurumun postalarındaki gibi: haber, feature ve ekonomi kırmızı yazı,
 * spor yeşil, programlar sarı, sabah programı (tablodaki mavi satır) camgöbeği vurgu.
 */
const JIHA_STILI = (tur: IcerikTuru, renk: string, program: boolean) =>
  program ? `background:${renk === "mavi" ? "#00ffff" : "#ffff00"}` : tur === "spor" ? "background:#00ff00" : "color:#c00000";

export const stokGorevEpostasi = (d: Durum, k: HaftalikKalem, haftaId?: string, gonderen?: Kisi, s: GeriBildirimSablonu = stokGorevSablonu(d)): TakdirEpostasi => {
  const satir = kalemSatiri(d, k, haftaId);
  const o = oneriBul(d, k.oneriId);
  // Masa önerinin son halinden (kullanıcı: Stok'ta masa değişince CC eski masada kalıyordu); kalem ve öneri artık
  // birlikte değişiyor (eylemler.ts → masaYay), önceden ayrışmış kayıtta öneri kazanır.
  // Önerisiz kalemde program kalemde (postada seçilir).
  return stokGorevi(d, satir, kisiBul(d, k.muhabirler[0]), o?.tur ?? k.tur, postaProgrami(o, satir.paket) ?? k.programId, gonderen, s);
};

/*
 * Spor masasının görev paketi (kullanıcı: Spor için görevlendirilen içeriğin postası, Spor'a stoktan
 * gönderdiğimiz görevlendirmeyle aynı gitsin): stok görevlendirmesi şablonu, satır paketin kendisinden.
 */
export const masaGorevEpostasi = (d: Durum, p: Paket, gonderen?: Kisi, s: GeriBildirimSablonu = stokGorevSablonu(d)): TakdirEpostasi => {
  const satir = paketSatiri(d, p);
  return stokGorevi(d, satir, kisiBul(d, p.muhabirId), oneriBul(d, p.oneriId)?.tur ?? p.tur, postaProgrami(oneriBul(d, p.oneriId), p), gonderen, s, ekonomiPaketi(d, p));
};

const stokGorevi = (d: Durum, satir: TabloSatiri, m: Kisi | undefined, tur: IcerikTuru, pid: string | undefined, gonderen: Kisi | undefined, s: GeriBildirimSablonu, ekonomi = false): TakdirEpostasi => {
  const program = pid ? (d.programlar ?? []).find((p) => p.id === pid) : undefined;
  const tablo = postaTablosu(satir);
  const a: Record<string, string> = {
    hitap: m?.kadin ? ct("الزميلة العزيزة") : ct("الزميل العزيز"),
    ad: kisiAr(m).split(/\s+/)[0] ?? "",
    muhabir: kisiAr(m),
    // Konuda yalnız ülke ("العراق - بغداد" değil).
    ulke: satir.ulke.split(" - ")[0].trim(),
    jiha: jihaLam(satir.jiha, tur, program?.ad),
    strap: satir.strap,
    teslim: uzunTarih(satir.teslim),
    // Tablonun yeri metinde kalır; postaGovdesi açar.
    tablo: TABLO_YERI,
    gonderen: kisiAr(gonderen),
  };
  const metin = takdirKolMetni(s, tur, pid);
  return ekonomiCcli(d, {
    kime: muhabirAdresleri(m),
    ...takdirAdresleri(d, s, tur, pid),
    konu: takdirDoldur(metin.konu, a).replace(/\s*\n\s*/g, " "),
    metin: takdirDoldur(metin.govde, a),
    tablo,
    vurgular: [{ metin: a.jiha, stil: JIHA_STILI(tur, satir.renk, !!program) }],
  }, tur === "ekonomi" || ekonomi);
};
