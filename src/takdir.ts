import { TABLO_YERI, belgeBicimli, belgeHtml, belgeMetni, metindenBelge, type PostaBelgesi, type PostaVurgusu } from "./postaBicim";
import { ct, kalipDilde, virgul } from "./cikti";
import { ciktiDili, ciktiYani, ciktiYonu } from "./ornekDili";
import { muhabirAdresi, muhabirAdresleri } from "./muhabirIletisim";
import { ciktiTarihi, metin } from "./dil";
import { bicimEki, kisiAr, paketYeri, sehirAr, bilinenSehirUlkesi, ulkeAdi } from "./etiketler";
import { postaKonuCekirdegi } from "./eposta";
import { OZEL_GOREV_SABLONU, PROGRAM_GOREV_SABLONU, STOK_GOREV_SABLONU, TAKDIR_SABLONU, adresler, planlamaAdresleri } from "./geriBildirim";
import { sahaIsleri, sahaProgrami } from "./saha";
import { aylar, kalemSatiri, masrafMetni, paketSatiri, paketYayinYeri, postaTablosu, sahaBasi, type TabloSatiri } from "./stokTablosu";
import { paketinMasasi } from "./yetki";
import { disMuhabirMi, icMuhabirMi } from "./yapi";
import { baslikBul, kisiBul, oneriBul, planBul, type Durum, type GeriBildirimSablonu, type HaftalikKalem, type HaftalikPlan, type IcerikTuru, type Kisi, type Oneri, type Paket, type TakdirKolAyari, type TakdirKolu } from "./veri";
import { gundemde, kalemKabulMu, kalemYapimTbc, kalemKesin, kalemMuhabiri, kalemPaketli, kalemTeslimGunu, kararGerekir, paketIsi } from "./haftalik";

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

/*
 * Görev postasının başlığı standart (kullanıcı): "تكليف تقرير للاقتصاد من إيران | STRAP", her masada aynı.
 * Şablon CC için kaydedilmişse konusu önceki varsayılanda donmuştu; o da yenisiyle okunur. Elle yazılan konu durur.
 */
const STANDART_KONU = "تكليف تقرير {jiha} من {ulke} | {strap}";
const ESKI_KONULAR = new Set(["{ulke} | تكليف مقترح تقرير {jiha} حول {strap}", "تكليف تقرير من {sehir} | {strap}"]);
const konuYenile = <T extends { konu?: string }>(x: T): T => (ESKI_KONULAR.has(x.konu?.trim() ?? "") ? { ...x, konu: STANDART_KONU } : x);
const konulariYenile = <T extends object>(m: T): T => Object.fromEntries(Object.entries(m).map(([k, x]) => [k, x && konuYenile(x)])) as T;
const kayitliSablon = (d: Pick<Durum, "geriBildirimSablonlari">, id: string): GeriBildirimSablonu | undefined => {
  const s = d.geriBildirimSablonlari?.find((x) => x.id === id);
  return s && { ...konuYenile(s), ...(s.kollar && { kollar: konulariYenile(s.kollar) }), ...(s.programlar && { programlar: konulariYenile(s.programlar) }) };
};

export const VARSAYILAN_TAKDIR: GeriBildirimSablonu = {
  id: TAKDIR_SABLONU,
  ad: "PKG geri bildirimi",
  konu: STANDART_KONU,
  govde:
    "مرحبًا {muhabir}،\n\nنرجو منك إعداد التقرير التالي ليوم {gun}، وشكرًا على جهودك.\n\nعنوان التقرير: {strap}\nالملف: {baslik}\nالتفاصيل: {aciklama}\nالمكان: {yer}\nموعد التسليم: {teslim}\nملاحظة: {not}\n\nنرجو منك البقاء على تواصل مع غرفة الأخبار خلال العمل على التقرير.\n\nمع التحية،\n{gonderen}\nقسم التخطيط",
  cc: "",
  bcc: "",
};

export const TAKDIR_ALANLARI = ["muhabir", "gun", "teslim", "jiha", "ulke", "sehir", "strap", "baslik", "aciklama", "yer", "not", "masraf", "gonderen"] as const;

export const takdirSablonu = (d: Pick<Durum, "geriBildirimSablonlari">): GeriBildirimSablonu =>
  kayitliSablon(d, TAKDIR_SABLONU) ?? kalipDilde(VARSAYILAN_TAKDIR);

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

/*
 * Konudaki ülke: haberin ülkesi (öneride seçilmiş), yoksa paketin yerinin ülkesi. Muhabirin şehrine bakılıyordu,
 * Beyrut'a giden Gazzeli muhabirin postası "من فلسطين" diyordu.
 */
const paketUlkesi = (d: Durum, p: Paket): string => {
  const u = oneriBul(d, p.oneriId)?.ulke ?? (p.inhouse || !p.sehir ? undefined : bilinenSehirUlkesi(p.sehir, d));
  return u ? metin(ulkeAdi(u), ciktiDili()) : "";
};
/* Konuyu doldurur. Ülkesi belli olmayan işte satır tümüyle düşüp posta konusuz kalmasın: yalnız "من {ulke}" düşer. */
const konuDoldur = (konu: string, a: Record<string, string>) =>
  takdirDoldur(a.ulke ? konu : konu.replace(/(من\s+)?\{ulke\}(\s*[|\-–])?\s*/g, (_, on?: string, ayrac?: string) => (on && ayrac ? "| " : "")), a).replace(/\s*\n\s*/g, " ");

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
    ulke: paketUlkesi(d, p),
    jiha: jihaLam(ct("الأخبار"), "haber"),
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
 * Postanın CC/BCC'si: Planlama (her zaman; geriBildirim.ts → planlamaAdresleri), şablonun genel adresleri ve masanın (kol, program) adresleri. Masanın adresleri
 * hangi görevlendirme şablonuna (PKG geri bildirimi, Stok görevlendirmesi) girildiyse hepsinde geçerli
 * (kullanıcı: programın CC'si kayıtlı olduğu halde postaya eklenmemişti; adres şablonun değil masanın).
 */
export const takdirAdresleri = (d: Pick<Durum, "geriBildirimSablonlari" | "cagrilar">, s: GeriBildirimSablonu, tur: IcerikTuru, programId?: string) => {
  const ayarlar = [s, takdirSablonu(d), stokGorevSablonu(d)].flatMap((x) => [takdirKolAyari(x, tur), programId ? x.programlar?.[programId] : undefined]);
  if (tur === "program") ayarlar.push(eskiProgramKopyalari(d));
  return { cc: birlesik(...planlamaAdresleri(d), s.cc, ...ayarlar.map((x) => x?.cc ?? "")), bcc: birlesik(s.bcc, ...ayarlar.map((x) => x?.bcc ?? "")) };
};

/*
 * Kaldırılan "Programlar görevi" şablonunda kayıtlı CC/BCC (kullanıcı: Programlar da stok görevlendirmesinin
 * şablonuyla): kayıt durdukça Programlar postasında sürer; stok şablonu kaydedilince onun Program sekmesine geçer.
 */
export const eskiProgramKopyalari = (d: Pick<Durum, "geriBildirimSablonlari">): TakdirKolAyari | undefined => {
  const e = d.geriBildirimSablonlari?.find((x) => x.id === PROGRAM_GOREV_SABLONU);
  return e && (e.cc.trim() || e.bcc.trim()) ? { cc: e.cc, bcc: e.bcc } : undefined;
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
export const ekonomiPaketi = (d: Pick<Durum, "oneriler">, p: Pick<Paket, "tur" | "masaTakibi" | "oneriId" | "sahaNo">): boolean =>
  p.tur === "ekonomi" || p.masaTakibi === "ekonomi" || (!p.sahaNo && oneriBul(d as Durum, p.oneriId)?.tur === "ekonomi");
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
  /** HTML gövdede biçimlenen parçalar (kurumun postasında yayın yeri renkli); basta: yalnız satır başındaki etiket. */
  vurgular?: PostaVurgusu[];
  /** Gönderirken pencerede biçimlenmiş gövde; varsa metnin yerine o gider. */
  icerik?: PostaBelgesi;
  /** Stok görevlendirmesinin tablodaki satırı: pencerede tablo metnin içinde çizilir ve düzeltilir. */
  satir?: TabloSatiri;
  /** Metne ve konuya kayıttan giren bilgiler; tabloda değişince elle düzeltilmiş metinde de yenilenir. */
  degerler?: string[];
}

/*
 * Gönderilecek gövde: "{tablo}" satırı düz metinde tablonun metni, HTML'de kendisi (kullanıcı: kurumun postası tablolu).
 * Pencerede biçimlenmiş gövde (`icerik`) varsa o, yoksa şablonun metni kurumun vurgularıyla (postaBicim.ts).
 */
export const postaGovdesi = (e: Pick<TakdirEpostasi, "metin" | "tablo" | "vurgular" | "icerik">): { metin: string; html?: string } => {
  if (!e.tablo && !e.vurgular?.length && !(e.icerik && belgeBicimli(e.icerik))) return { metin: e.metin };
  const belge = e.icerik ?? metindenBelge(e.metin, e.vurgular ?? [], !!e.tablo);
  const metin = belgeMetni(belge);
  return {
    metin: e.tablo ? metin.split("\n").map((x) => (x.trim() === TABLO_YERI ? e.tablo!.metin : x)).join("\n") : metin,
    html: `<div dir="${ciktiYonu()}" style="direction:${ciktiYonu()};text-align:${ciktiYani()};font-family:Arial,sans-serif;font-size:12pt;">${belgeHtml(belge, e.tablo?.html)}</div>`,
  };
};

/*
 * Masraf her görev postasında (kullanıcı: masraf belirtilen paketin masraf miktarı postada her türlü yazılsın).
 * Şablonda {masraf} varsa oraya; yoksa kapanış satırının ("مع التحية", "تحياتي") önüne, o da yoksa sona.
 * Stok görevlendirmesi tablosunun sütununda, Ekonomi, Spor ve Programlar görevi bilgi satırlarında yazıyor.
 */
const KAPANIS = /^(مع التحية|مع خالص التحية|تحياتي|Saygılarımla|Best regards|Regards)/;
const kapanisOnune = (govde: string, satir: string): string => {
  const l = govde.split("\n");
  const i = l.findIndex((x) => KAPANIS.test(x.trim()));
  if (i < 0) return `${govde.replace(/\s+$/, "")}\n\n${satir}`;
  return [...l.slice(0, i), satir, "", ...l.slice(i)].join("\n");
};
export const masrafiYaz = (govde: string, masraf: string): string => {
  const m = masraf.trim();
  return !m || govde.includes(m) ? govde : kapanisOnune(govde, `${ct("تكاليف إضافية")}:\n${m}`);
};
export const paketMasrafi = (d: Durum, p?: Paket, oneriId?: string) => masrafMetni(oneriBul(d, oneriId ?? p?.oneriId), p);

export const takdirEpostasi = (d: Durum, p: Paket, gonderen?: Kisi, s: GeriBildirimSablonu = takdirSablonu(d)): TakdirEpostasi => {
  if (gorevMasasi(d, p)) return masaGorevEpostasi(d, p, gonderen);
  const masraf = paketMasrafi(d, p);
  const a = { ...alanlar(d, p, gonderen), masraf };
  // CC ve metin aynı programdan (önce yalnız CC öneriye bakıyordu, metin yalnız paketin program bölümüne).
  const pid = postaProgrami(oneriBul(d, p.oneriId), p);
  return ekonomiCcli(d, {
    kime: muhabirAdresleri(kisiBul(d, p.muhabirId)),
    // Programlar'a konmuş pakette programın şablonu (kullanıcı: iki programın şablonları ayrı).
    ...takdirAdresleri(d, s, p.tur, pid),
    konu: konuDoldur(takdirKolMetni(s, p.tur, pid).konu, a),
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
/*
 * Görev postası gidecek kalemler: kabul edilmiş, muhabiri belli. Günü olan paket toplantıdan önce de (kullanıcı:
 * toplantıdan önce onaylanan paketin postası gönderilebilsin): kabul yeter, haftanın kesinleşmesi beklenmez. Günsüz
 * (Stok) kalem kesinleşince. Paketsiz gelişmeye posta yok (haftalik.ts → paketIsi). Doğan paketlerinin hepsi iptal
 * edilmiş kalem düşer (kullanıcı: üretimden iptal edilen paket görev postası listesinde kalıyordu).
 * Gelişmesine bağlı PKG'si olan gelişme listede yok: iş o PKG'nin, muhabire iki posta gitmesin.
 */
export const haftalikTakdirKalemleri = (h: HaftalikPlan, d: Pick<Durum, "paketler" | "oneriler">): HaftalikKalem[] =>
  h.kalemler
    .filter((k) => {
      if (!((kalemKesin(h, k) || kararGerekir(k)) && gundemde(k) && kalemKabulMu(d, k) && !k.muhabirTbc && !kalemYapimTbc(d, k) && paketIsi(d, h, k))) return false;
      if (!postaKalemi(h, k).muhabirler[0]) return false;
      if (!kalemPaketli(k) && h.kalemler.some((x) => x.gelismeKalemId === k.id && kalemPaketli(x))) return false;
      const pk = d.paketler.filter((p) => p.haftalikKalemId === k.id);
      return !pk.length || pk.some((p) => p.durum !== "iptal");
    })
    .map((k) => postaKalemi(h, k));

/*
 * Kalemin postadaki hali: gelişmeye bağlı PKG'nin muhabiri, önerisi ve metni gelişmede yazılı (paket de oradan doğuyor);
 * posta boş muhabirle ve ayrıntısız gitmesin.
 */
const postaKalemi = (h: HaftalikPlan, k: HaftalikKalem): HaftalikKalem => {
  if (!kalemPaketli(k)) return k;
  const m = kalemMuhabiri(h, k);
  const gelisme = k.gelismeKalemId ? h.kalemler.find((x) => x.id === k.gelismeKalemId) : undefined;
  if ((k.muhabirler[0] || !m) && !gelisme) return k;
  return { ...k, muhabirler: k.muhabirler[0] || !m ? k.muhabirler : [m], oneriId: k.oneriId ?? gelisme?.oneriId, metin: k.metin.trim() ? k.metin : (gelisme?.metin ?? "") };
};

/** Postası gitti mi: kalemde ya da doğan pakette (Next Day'den gönderilmiş de olabilir). */
export const kalemBildirimi = (d: Pick<Durum, "paketler">, k: HaftalikKalem) => {
  // Saha görevinin ayrı işlerinde her işin postası ayrı: hepsi gidince gitmiş sayılır.
  const isler = d.paketler.filter((p) => p.haftalikKalemId === k.id && p.sahaNo && p.durum !== "iptal");
  if (isler.length) return isler.every((p) => p.takdirBildirimi) ? isler.at(-1)!.takdirBildirimi : undefined;
  return k.takdirBildirimi ?? d.paketler.find((p) => p.haftalikKalemId === k.id && p.takdirBildirimi)?.takdirBildirimi;
};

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
    ulke: kalemSatiri(d, k).ulke.split(" - ")[0].trim(),
    jiha: jihaLam(ct("الأخبار"), "haber"),
    strap: kalemStrapi(d, k).trim(),
    baslik: baslikBul(d, k.baslikId)?.ad ?? "",
    aciklama: k.metin.trim(),
    yer,
    not: [k.kararNotu, k.ekTalep, k.not].map((x) => x?.trim()).filter(Boolean).join(" - "),
    gonderen: kisiAr(gonderen),
  };
};

export const kalemTakdirEpostasi = (d: Durum, k: HaftalikKalem, gonderen?: Kisi, s?: GeriBildirimSablonu): TakdirEpostasi => {
  const hafta = d.haftalik.find((h) => h.kalemler.some((x) => x.id === k.id));
  if (hafta) k = postaKalemi(hafta, k);
  // Günsüz (Stok ve programlar) kalem kurumun stok görevlendirmesiyle (kullanıcı); günü olan PKG geri bildirimiyle.
  // Günü olan Ekonomi, Spor ve Programlar kalemi stok görevlendirmesinin şablonuyla, tablo yerine bilgi satırları.
  if (!k.tarih) return stokGorevEpostasi(d, k, hafta?.id, gonderen, s);
  const masraf = paketMasrafi(d, d.paketler.find((p) => p.haftalikKalemId === k.id && p.durum !== "iptal"), k.oneriId);
  const a = { ...kalemAlanlari(d, k, gonderen), masraf };
  // Masa önerinin son halinden (stokGorevEpostasi'ndaki kural).
  const tur = oneriBul(d, k.oneriId)?.tur ?? k.tur;
  if (tur === "ekonomi" || tur === "spor" || tur === "program") {
    const satir = kalemSatiri(d, k);
    const o = oneriBul(d, k.oneriId);
    const pid = postaProgrami(o, satir.paket) ?? k.programId;
    const adaylar = pid ? [pid] : (o?.programAdaylari ?? []);
    return stokGorevi(d, { ...satir, teslim: kalemTeslimGunu(d, k) ?? satir.teslim ?? k.tarih }, kisiBul(d, k.muhabirler[0]), tur, pid, gonderen, s ?? stokGorevSablonu(d), tur === "ekonomi", {
      ...a,
      bicim: k.bicimler.map(bicimEki).filter(Boolean).join(virgul()),
      program: programAdlari(d, adaylar),
    });
  }
  s ??= takdirSablonu(d);
  return {
    kime: muhabirAdresleri(kisiBul(d, k.muhabirler[0])),
    ...takdirAdresleri(d, s, tur, postaProgrami(oneriBul(d, k.oneriId)) ?? k.programId),
    konu: konuDoldur(takdirKolMetni(s, tur).konu, a),
    metin: masrafiYaz(takdirDoldur(takdirKolMetni(s, tur).govde, a), masraf),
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
    cc: birlesik(...planlamaAdresleri(d), s.cc),
    bcc: adresler(s.bcc),
    konu: takdirDoldur(s.konu, a).replace(/\s*\n\s*/g, " "),
    metin: masrafiYaz(takdirDoldur(s.govde, a), masraf),
  }, ekonomiPaketi(d, p));
};

/* Programın adı: içeriğin aktarıldığı bölüm, yoksa Planlama'nın seçtiği program, yoksa muhabirin adayları. */
const programAdlari = (d: Durum, l: string[]) => l.map((id) => (d.programlar ?? []).find((x) => x.id === id)?.ad?.trim()).filter(Boolean).join(" / ");
const programAdi = (d: Durum, p: Paket) => {
  const o = oneriBul(d, p.oneriId);
  return programAdlari(d, [p.programBolumu?.programId ?? o?.programId ?? ""]) || programAdlari(d, o?.programAdaylari ?? []);
};

/*
 * Paketin görevlendirme postası (kullanıcı: paketin nereden geldiği fark etmesin,
 * paket sayfası tek yer; şartlı kabul edilen Weekly paketi hiçbir yola düşmüyordu).
 * Şablon paketin masasından: özel yayın içeriği kendi şablonu; Ekonomi, Spor ve Programlar stok
 * görevlendirmesinin şablonu; öbürü PKG geri bildirimi.
 */
export type GorevPostasiTuru = "takdir" | "ozel" | "stok";
/* Görevi stok görevlendirmesinin şablonuyla giden masa: masanın takibi, yoksa paketin (ya da önerisinin) kolu. */
const gorevMasasi = (d: Pick<Durum, "oneriler">, p: Paket): "program" | "ekonomi" | "spor" | undefined => {
  if (p.ozelId && p.gorev) return undefined;
  const m = paketinMasasi(p);
  if (m === "program" || (!m && (p.tur === "program" || p.programBolumu))) return "program";
  if (m === "spor") return "spor";
  if (ekonomiPaketi(d, p)) return "ekonomi";
  return p.tur === "spor" ? "spor" : undefined;
};
export const gorevPostasiTuru = (d: Pick<Durum, "oneriler">, p: Paket): GorevPostasiTuru => (p.ozelId && p.gorev ? "ozel" : p.sahaNo || gorevMasasi(d, p) ? "stok" : "takdir");
export const gorevPostasi = (d: Durum, p: Paket, gonderen?: Kisi): TakdirEpostasi => {
  const e = p.sahaNo ? sahaGorevEpostasi(d, p, gonderen) : gorevPostasiTuru(d, p) === "ozel" ? ozelGorevEpostasi(d, p, gonderen) : takdirEpostasi(d, p, gonderen);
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
  return kapanisOnune(govde, `${ct("رأي القسم")}:\n${gorus}`);
};

/*
 * Stoktan birimlere görevlendirme (kullanıcı: kurumun stok postaları; şablonu onlardan). Konu
 * "تكليف تقرير للأخبار من ÜLKE | STRAP" (kullanıcı: başlık standart olarak böyle), hitap ilk adla (kadın işaretliyse الزميلة العزيزة),
 * altında Stok tablosunun satırı renginde. CC kola ve programa göre (Ayarlar). Günsüz (stok) kalemde tabloyla;
 * Ekonomi, Spor ve Programlar görevinde tablo yerine bilgi satırları (masaGorevEpostasi).
 */
export { STOK_GOREV_SABLONU };

export const VARSAYILAN_STOK_GOREV: GeriBildirimSablonu = {
  id: STOK_GOREV_SABLONU,
  ad: "Stok, Ekonomi, Spor, Programlar görevi",
  konu: STANDART_KONU,
  govde:
    "{hitap} {ad}\nتحية طيبة\n\nيرجى إنجاز تقرير حول المقترح أدناه {jiha} وإرسال رشز وصور ثابتة.\nموعد التسليم {teslim}\n\nملاحظة: لن يتم قبول أي تقرير دون إرسال الصور الثابتة\nيرجى إرسال ستاند، نص، مقدمة، ستراب ورابط التقرير رداً على إيميل التكليف حصراً وعدم إرساله عبر إيميلات جديدة.\n\n{tablo}\n\nتحياتي",
  cc: "",
  bcc: "",
};

export const STOK_GOREV_ALANLARI = ["hitap", "ad", "muhabir", "ulke", "jiha", "strap", "teslim", "tablo", "gonderen"] as const;

export const stokGorevSablonu = (d: Pick<Durum, "geriBildirimSablonlari">): GeriBildirimSablonu =>
  kayitliSablon(d, STOK_GOREV_SABLONU) ?? kalipDilde(VARSAYILAN_STOK_GOREV);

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
 * Ekonomi, Spor ve Programlar'ın görev postası (kullanıcı: stok görevlendirmesinin postasını beğeniyorum, üçünde
 * de aynı şablon; stok dışında anlamı olmayan tablonun yerine öbür bilgiler). Aynı şablon, tablonun yerinde satırlar:
 * gönderen metinde görür ve düzeltir.
 */
const masaGorevEpostasi = (d: Durum, p: Paket, gonderen?: Kisi): TakdirEpostasi => {
  const tur = gorevMasasi(d, p) ?? p.tur;
  const satir = paketSatiri(d, p);
  const a = alanlar(d, p, gonderen);
  const plan = planBul(d, p.planId)?.tarih;
  return stokGorevi(
    d,
    // Paketin adı öneriden sonra değişmiş olabilir; posta paketin son halini taşır.
    { ...satir, strap: a.strap || satir.strap, ulke: a.ulke, teslim: p.sonTarih ?? oneriBul(d, p.oneriId)?.teslimTahmini ?? plan ?? satir.teslim },
    kisiBul(d, p.muhabirId),
    tur,
    postaProgrami(oneriBul(d, p.oneriId), p),
    gonderen,
    stokGorevSablonu(d),
    ekonomiPaketi(d, p),
    { ...a, gun: plan ? a.gun : "", bicim: bicimEki(p.bicim), program: programAdi(d, p), masraf: paketMasrafi(d, p) },
  );
};

/*
 * Saha görevinin ayrı işinin postası (kullanıcı: ek masraflar yalnız ilk giden postada ayrıntılı, öbürlerinde yalnız
 * ilgili görevin kapsamında diye atıf). "İlk" sıraya göre değil gönderime göre: görevin başka işinin postası gitmediyse
 * bu ilk. `atif`: aynı listede ondan önce gidecek işi olanın önizlemesi. Masraf önerinin, iş sayısınca çoğalmaz.
 */
export const sahaGorevEpostasi = (d: Durum, p: Paket, gonderen?: Kisi, atif = false): TakdirEpostasi => {
  const o = oneriBul(d, p.oneriId);
  const isler = sahaIsleri(d, p.oneriId);
  const buan = p.takdirBildirimi?.zaman ?? "9";
  const sonraki = atif || isler.some((x) => x.id !== p.id && !!x.takdirBildirimi && x.takdirBildirimi.zaman < buan);
  const s = o?.saha?.paketler.find((x) => x.paketId === p.id);
  const masraf = masrafMetni(o);
  const adet = isler.filter((x) => x.durum !== "iptal").length;
  const pid = s && o ? sahaProgrami(s, o) : undefined;
  // Tablo öbür stok görevlendirmelerindeki gibi (kullanıcı): saha görevi ve türü başlığın altında, masraf hücresinde ya
  // ayrıntı ya da atıf.
  const kapsam = [p.bicim && p.bicim !== "pkg" && `${ct("نوع التقرير")}: ${bicimEki(p.bicim)}`, sahaBasi(o)].filter(Boolean).join("\n");
  const hucre = sonraki
    ? masraf ? ct("ضمن المهمة الميدانية المذكورة، والتكاليف مفصّلة في إيميل التكليف الأول") : ct("ضمن المهمة الميدانية المذكورة")
    : masraf && adet > 1 ? `${masraf}\n(${ct("للمهمة كاملة بجميع تقاريرها")})` : masraf;
  const satir: TabloSatiri = {
    ...paketSatiri(d, p),
    ...paketYayinYeri(d, p.tur, pid),
    // Tablonun program hücresi paketin seçimiyle açılsın (PostaTablosu.tsx).
    ...(o && { oneri: { ...o, programId: pid } }),
    strap: p.baslik,
    isleme: (s?.islemeFikri || s?.gelisme || "").trim(),
    gorsel: s?.gorselIsleme?.trim() ?? "",
    teslim: p.sonTarih ?? o?.teslimTahmini,
    masraf: hucre,
    saha: kapsam,
  };
  return stokGorevi(d, satir, kisiBul(d, p.muhabirId), p.tur, pid, gonderen, stokGorevSablonu(d), ekonomiPaketi(d, p));
};

/* Tablonun yerine geçen satırlar; boş olan yazılmaz, aynı metin (gelişme hem ayrıntı hem işleme) bir kez. */
const BILGI_ETIKETLERI = ["عنوان التقرير", "الملف", "التفاصيل", "زاوية المعالجة", "المعادل البصري", "المكان", "يوم البث", "نوع التقرير", "تكاليف إضافية", "ملاحظات"] as const;
const bilgiSatirlari = (satir: TabloSatiri, a: Record<string, string>): string => {
  const ayni = (x: string) => x.replace(/\s+/g, " ").trim();
  const degerler = [satir.strap, a.baslik, a.aciklama, satir.isleme, satir.gorsel, a.yer, a.gun, a.bicim, a.masraf, a.not];
  const gorulen = new Set<string>();
  const l = BILGI_ETIKETLERI.flatMap((ad, i) => {
    const x = (degerler[i] ?? "").trim();
    if (!x || gorulen.has(ayni(x))) return [];
    gorulen.add(ayni(x));
    return [`${ct(ad)}:${x.includes("\n") ? "\n" : " "}${x}`];
  });
  // Saha görevinin satırları kendi etiketini taşıyor (stokTablosu.ts → sahaMetni).
  if (satir.saha.trim()) l.splice(1, 0, satir.saha.trim());
  return l.join("\n");
};

const stokGorevi = (d: Durum, satir: TabloSatiri, m: Kisi | undefined, tur: IcerikTuru, pid: string | undefined, gonderen: Kisi | undefined, s: GeriBildirimSablonu, ekonomi = false, bilgi?: Record<string, string>): TakdirEpostasi => {
  // Bilgi satırlı postada masa kesin: Ekonomi ve Spor işinde öneride program adayı da olsa yayın yeri masanın.
  const programId = !bilgi || tur === "program" ? pid : undefined;
  const program = programId ? (d.programlar ?? []).find((p) => p.id === programId)?.ad : undefined;
  const jiha = !bilgi ? satir.jiha : ct(tur === "ekonomi" ? "الاقتصاد" : tur === "spor" ? "الرياضة" : "البرامج");
  const bilgiler = bilgi && bilgiSatirlari(satir, bilgi);
  const a: Record<string, string> = {
    hitap: m?.kadin ? ct("الزميلة العزيزة") : ct("الزميل العزيز"),
    ad: kisiAr(m).split(/\s+/)[0] ?? "",
    muhabir: kisiAr(m),
    // Konuda yalnız ülke ("العراق - بغداد" değil).
    ulke: satir.ulke.split(" - ")[0].trim(),
    jiha: jihaLam(jiha, tur, program ?? (tur === "program" ? bilgi?.program || undefined : undefined)),
    strap: satir.strap,
    teslim: uzunTarih(satir.teslim),
    // Tablonun yeri metinde kalır, postaGovdesi açar; bilgi satırları doğrudan metne girer.
    tablo: bilgiler ?? TABLO_YERI,
    gonderen: kisiAr(gonderen),
  };
  const sablon = takdirKolMetni(s, tur, programId);
  const metin = takdirDoldur(sablon.govde, a);
  return ekonomiCcli(d, {
    kime: muhabirAdresleri(m),
    ...takdirAdresleri(d, s, tur, pid),
    konu: konuDoldur(sablon.konu, a),
    // Kendi metninde tablonun yeri olmayan şablonda bilgiler kapanıştan önce.
    metin: bilgiler && !sablon.govde.includes(TABLO_YERI) ? kapanisOnune(metin, bilgiler) : metin,
    ...(!bilgi && { tablo: postaTablosu(satir), satir, degerler: [a.teslim, a.jiha, a.strap] }),
    vurgular: [...(bilgi ? BILGI_ETIKETLERI.map((x) => ({ metin: `${ct(x)}:`, stil: "font-weight:bold", basta: true })) : []), { metin: a.jiha, stil: JIHA_STILI(tur, satir.renk, tur === "program" || !!program) }],
  }, tur === "ekonomi" || ekonomi);
};
