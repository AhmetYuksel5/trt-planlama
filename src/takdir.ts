import { muhabirAdresi } from "./muhabirIletisim";
import { ciktiTarihi } from "./dil";
import { kisiAr, paketYeri, sehirAr } from "./etiketler";
import { OZEL_GOREV_SABLONU, PROGRAM_GOREV_SABLONU, TAKDIR_SABLONU, adresler } from "./geriBildirim";
import { paketinMasasi } from "./yetki";
import { baslikBul, kisiBul, oneriBul, planBul, type Durum, type GeriBildirimSablonu, type HaftalikKalem, type HaftalikPlan, type IcerikTuru, type Kisi, type Paket, type TakdirKolAyari, type TakdirKolu } from "./veri";
import { gundemde, kalemKesin } from "./haftalik";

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

export const TAKDIR_ALANLARI = ["muhabir", "gun", "teslim", "sehir", "strap", "baslik", "aciklama", "yer", "not", "gonderen"] as const;

export const takdirSablonu = (d: Pick<Durum, "geriBildirimSablonlari">): GeriBildirimSablonu =>
  d.geriBildirimSablonlari?.find((s) => s.id === TAKDIR_SABLONU) ?? VARSAYILAN_TAKDIR;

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
const teslimYaz = (teslim: string | undefined, gun: string | undefined) => (teslim && teslim !== gun ? ciktiTarihi(teslim, "ar") : "");

const alanlar = (d: Durum, p: Paket, gonderen?: Kisi): Record<string, string> => {
  const plan = planBul(d, p.planId);
  const pb = plan?.basliklar.find((b) => b.id === p.planBaslikId);
  // Plansız pakette (Weekly'den, plansız görev) gün teslim günü: "ليوم {gun}" satırı boş kalıp düşmesin.
  const gun = plan?.tarih ?? p.sonTarih;
  return {
    muhabir: kisiAr(kisiBul(d, p.muhabirId)),
    gun: gun ? ciktiTarihi(gun, "ar") : "",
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
export const takdirAdresleri = (s: GeriBildirimSablonu, tur: IcerikTuru) => {
  const kol = takdirKolAyari(s, tur);
  return { cc: birlesik(s.cc, kol?.cc ?? ""), bcc: birlesik(s.bcc, kol?.bcc ?? "") };
};
/* Kolun konusu ve metni; boşsa genelinki. */
export const takdirKolMetni = (s: GeriBildirimSablonu, tur: IcerikTuru) => {
  const kol = takdirKolAyari(s, tur);
  return { konu: kol?.konu?.trim() || s.konu, govde: kol?.govde?.trim() || s.govde };
};

export interface TakdirEpostasi {
  kime: string[];
  cc: string[];
  bcc: string[];
  konu: string;
  metin: string;
}

export const takdirEpostasi = (d: Durum, p: Paket, gonderen?: Kisi, s: GeriBildirimSablonu = takdirSablonu(d)): TakdirEpostasi => {
  const a = alanlar(d, p, gonderen);
  const adres = takdirAdresi(kisiBul(d, p.muhabirId));
  return {
    kime: adres ? [adres] : [],
    ...takdirAdresleri(s, p.tur),
    konu: takdirDoldur(takdirKolMetni(s, p.tur).konu, a).replace(/\s*\n\s*/g, " "),
    metin: takdirDoldur(takdirKolMetni(s, p.tur).govde, a),
  };
};

/*
 * Weekly'nin kabul edilen paketleri (kullanıcı: kesinleşen haftanın ⋯ menüsünde
 * "Kabul edilen paketler", dilediğine posta; gönderilmeyen Next Day hazırlanırken
 * karşısına çıksın). Paket doğuracak kalem: kabul (şartlı değil), muhabiri belli,
 * yalnız canlı değil. Muhabir kalemin ilki: doğan paketin muhabiri de o.
 * Reddedilenlere posta yok; muhabir önerisinin sayfasında görüyor.
 */
// Günü olan kalem Weekly kesinleşince, günsüz kalem Stok kesinleşince (kalemKesin).
export const haftalikTakdirKalemleri = (h: HaftalikPlan): HaftalikKalem[] =>
  h.kalemler.filter((k) => kalemKesin(h, k) && gundemde(k) && k.karar === "kabul" && !!k.muhabirler[0] && !k.muhabirTbc && (k.tur !== "haber" || !k.bicimler.length || k.bicimler.some((b) => b !== "canli")));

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
    gun: k.tarih ? ciktiTarihi(k.tarih, "ar") : "",
    teslim: teslimYaz(k.teslimGunu ?? oneriBul(d, k.oneriId)?.teslimTahmini, k.tarih),
    sehir: yer,
    strap: kalemStrapi(d, k).trim(),
    baslik: baslikBul(d, k.baslikId)?.ad ?? "",
    aciklama: k.metin.trim(),
    yer,
    not: [k.kararNotu, k.ekTalep, k.not].map((x) => x?.trim()).filter(Boolean).join(" - "),
    gonderen: kisiAr(gonderen),
  };
};

export const kalemTakdirEpostasi = (d: Durum, k: HaftalikKalem, gonderen?: Kisi, s: GeriBildirimSablonu = takdirSablonu(d)): TakdirEpostasi => {
  const a = kalemAlanlari(d, k, gonderen);
  const adres = takdirAdresi(kisiBul(d, k.muhabirler[0]));
  return {
    kime: adres ? [adres] : [],
    ...takdirAdresleri(s, k.tur),
    konu: takdirDoldur(takdirKolMetni(s, k.tur).konu, a).replace(/\s*\n\s*/g, " "),
    metin: takdirDoldur(takdirKolMetni(s, k.tur).govde, a),
  };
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

export const OZEL_GOREV_ALANLARI = ["muhabir", "yayin", "gun", "teslim", "strap", "aciklama", "yer", "not", "gonderen"] as const;

export const ozelGorevSablonu = (d: Pick<Durum, "geriBildirimSablonlari">): GeriBildirimSablonu =>
  d.geriBildirimSablonlari?.find((s) => s.id === OZEL_GOREV_SABLONU) ?? VARSAYILAN_OZEL_GOREV;

export const ozelGorevEpostasi = (d: Durum, p: Paket, gonderen?: Kisi, s: GeriBildirimSablonu = ozelGorevSablonu(d)): TakdirEpostasi => {
  const a: Record<string, string> = {
    muhabir: kisiAr(kisiBul(d, p.muhabirId)),
    yayin: (d.ozel.find((o) => o.id === p.ozelId)?.ad ?? p.ozelAd ?? "").trim(),
    gun: p.yayinGunu ? ciktiTarihi(p.yayinGunu, "ar") : "",
    // Teslim yayın günüyse ayrıca yazılmaz (aynı günü iki satırda okumasın).
    teslim: p.sonTarih && p.sonTarih !== p.yayinGunu ? ciktiTarihi(p.sonTarih, "ar") : "",
    strap: p.baslik.trim(),
    aciklama: p.aciklama.trim(),
    yer: paketYeri(p),
    not: (p.notlar ?? []).map((n) => n.metin.trim()).filter(Boolean).join(" - "),
    gonderen: kisiAr(gonderen),
  };
  const adres = takdirAdresi(kisiBul(d, p.muhabirId));
  return {
    kime: adres ? [adres] : [],
    cc: adresler(s.cc),
    bcc: adresler(s.bcc),
    konu: takdirDoldur(s.konu, a).replace(/\s*\n\s*/g, " "),
    metin: takdirDoldur(s.govde, a),
  };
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

export const PROGRAM_GOREV_ALANLARI = ["muhabir", "program", "strap", "aciklama", "teslim", "yer", "not", "telefon", "gonderen"] as const;

export const programGorevSablonu = (d: Pick<Durum, "geriBildirimSablonlari">): GeriBildirimSablonu =>
  d.geriBildirimSablonlari?.find((s) => s.id === PROGRAM_GOREV_SABLONU) ?? VARSAYILAN_PROGRAM_GOREV;

/* "25 نوفمبر 2026": kurumun postasındaki biçim (gün adı yok, yıl var). */
const tamTarih = (iso: string) => {
  const t = new Date(iso.slice(0, 10) + "T12:00:00");
  return `${t.getDate()} ${new Intl.DateTimeFormat("ar", { month: "long" }).format(t)} ${t.getFullYear()}`;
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
    program: programAdi(d, p) || "البرامج",
    strap: p.baslik.trim(),
    aciklama: p.aciklama.trim(),
    teslim: teslim ? tamTarih(teslim) : "",
    yer: paketYeri(p),
    not: (p.notlar ?? []).map((n) => n.metin.trim()).filter(Boolean).join(" - "),
    telefon: (gonderen?.telefon ?? "").trim(),
    gonderen: kisiAr(gonderen),
  };
  const adres = takdirAdresi(kisiBul(d, p.muhabirId));
  return {
    kime: adres ? [adres] : [],
    cc: adresler(s.cc),
    bcc: adresler(s.bcc),
    konu: takdirDoldur(s.konu, a).replace(/\s*\n\s*/g, " "),
    metin: takdirDoldur(s.govde, a),
  };
};

/*
 * Paketin görevlendirme postası (kullanıcı: paketin nereden geldiği fark etmesin,
 * paket sayfası tek yer; şartlı kabul edilen Weekly paketi hiçbir yola düşmüyordu).
 * Şablon paketin masasından: özel yayın içeriği kendi şablonu, Programlar paketi
 * Programlar'ınki, öbürü PKG geri bildirimi.
 */
export type GorevPostasiTuru = "takdir" | "ozel" | "program";
export const gorevPostasiTuru = (p: Paket): GorevPostasiTuru => (p.ozelId && p.gorev ? "ozel" : paketinMasasi(p) === "program" ? "program" : "takdir");
export const gorevPostasi = (d: Durum, p: Paket, gonderen?: Kisi): TakdirEpostasi => {
  const tur = gorevPostasiTuru(p);
  return tur === "ozel" ? ozelGorevEpostasi(d, p, gonderen) : tur === "program" ? programGorevEpostasi(d, p, gonderen) : takdirEpostasi(d, p, gonderen);
};
