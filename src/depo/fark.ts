import { masaOnerisiGizli, type Durum, type NextDayPlan, type Oneri, type PlanBasligi } from "../veri";
import { MASA_HAREKETLERI } from "../masaSorusu";

/**
 * Gerçek kipte kayıt Firestore'da kayıt kayıt duruyor: `Durum`'un her dizi
 * alanı bir koleksiyon, her öğe bir belge; kişiye bağlı haritalarda her
 * anahtar bir belge. Eylemler bugünkü gibi bütün `Durum`'u değiştirip
 * `kaydet`'e veriyor; buradaki saf fonksiyon eski ile yeni arasındaki farkı
 * çıkarıyor ve yalnız değişen belgeler yazılıyor. Böylece iki kişinin
 * farklı kayıtlardaki işi birbirini ezmiyor; çakışma yalnız aynı kayıtta
 * olur, son yazan kazanır.
 *
 * Eylemler değişmeyen öğenin nesnesine dokunmuyor (yeni dizi, aynı öğe);
 * değişiklik bu yüzden önce nesne kimliğiyle anlaşılıyor.
 */

export const DIZI_ALANLARI = [
  "kisiler",
  "basliklar",
  "planlar",
  "gelismeler",
  "canliYayinlar",
  "gorevlendirmeler",
  "oneriler",
  "cagrilar",
  "yanitlar",
  "postaMesajlari",
  "paketler",
  "haftalik",
  "aylik",
  "yillik",
  "ozel",
  "toplantilar",
  "faaliyetler",
  "dosyalar",
  "hareketler",
  "mesajlar",
  "mesajTepkileri",
  "dogrudanMesajlar",
  "takipler",
  "geriBildirimSablonlari",
  "yzGorusleri",
  "masaSorulari",
  "toplantiNotlari",
  "asamaNotlari",
  "rotaProgramlari",
  "serbestBelgeler",
  "serbestVarliklar",
  "programlar",
  "uretimSablonlari",
  "sehirler",
  "gorevler",
  "isler",
  "bahsetmeler",
  "fikralar",
  "gundemKaynaklari",
  "gundemArsivi",
  "ajanda",
  "takvimAdaylari",
  "muhasebeTanimlari",
  "muhasebeAnlasmalari",
  "muhasebeKapanislari",
  "yapilar",
] as const satisfies readonly (keyof Durum)[];
export type DiziAlani = (typeof DIZI_ALANLARI)[number];

/*
 * Muhasebenin koleksiyonları: kural yalnız muhasebe birimine ve yönetime
 * okutuyor (firestore.rules → muhasebeci). Öbür kişinin tarayıcısı onları hiç
 * dinlemiyor; dinleseydi yetki reddi bütün dinlemeyi durdururdu.
 */
export const MUHASEBE_ALANLARI = ["muhasebeTanimlari", "muhasebeAnlasmalari", "muhasebeKapanislari"] as const satisfies readonly DiziAlani[];
/* Kuraldaki "yönetim": kademedeki varsayılan düğümler ve eski Yönetim birimi (yapi.ts); kurumun açtığı kademeye muhasebe hesap yetkisi verilir. */
export const YONETIM_DUGUMLERI = ["yonetim", "kHaberMerkezi", "bInput", "bOutput", "bProgram"] as const;
export const muhasebeOkur = (k: { birim?: string; rol?: string; hesapYoneticisi?: boolean; yetkiler?: readonly string[] }) =>
  k.birim === "muhasebe" || !!k.hesapYoneticisi || !!k.yetkiler?.includes("muhasebe") || (k.rol === "yonetici" && (YONETIM_DUGUMLERI as readonly string[]).includes(k.birim ?? ""));

/*
 * Fark okunan koleksiyonlar: belgede sunucu zamanı (`z`) var, silinen belge
 * kalkmıyor, "silindi" işaretiyle yazılıyor. Bir cihazda bir kez tam
 * okunduktan sonra açılışta yalnız değişenler okunuyor (depo/firebase.ts);
 * ücretsiz planda günlük okuma sınırı her açılışta bütün kaydı okumakla
 * doluyordu. Kişiler hariç: kuralı yazılabilecek alanları tek tek sayıyor
 * (`z` onu bozardı), hem de küçük.
 */
export const farkAlaniMi = (alan: string) => alan !== "kisiler" && (alan === PLAN_BASLIKLARI || (DIZI_ALANLARI as readonly string[]).includes(alan));

/*
 * Plan başlıkları ayrı belgelerde (kullanıcı: Weekly'den aktarılan işlerin
 * başlığı plandan düştü; başlıklar ayrı kayıtlara taşınsın). Uygulamanın içi
 * değişmedi, plan başlıklarını yine `basliklar`'da taşıyor; depo planı
 * başlıksız, her başlığı `planBasliklari` koleksiyonunda bir belge olarak
 * yazıyor (kimlik plan~başlık, sıra `s`). Bir tarayıcı yalnız eklediği,
 * değiştirdiği ya da sildiği başlığın belgesini yazar: görmediği başlığı
 * silemez. Başlıkları hâlâ plan belgesinde duran eski plan okunur
 * (depo/firebase.ts → planlariKur), plan yazılırken o başlıklar belgelere geçer.
 */
export const PLAN_BASLIKLARI = "planBasliklari";
export type DuzBaslik = PlanBasligi & { planId: string; pbId: string };
export const pbBelgesi = (planId: string, pbId: string) => `${planId}~${pbId}`;
const duzler = new WeakMap<PlanBasligi, DuzBaslik>();
const yalinlar = new WeakMap<NextDayPlan, Omit<NextDayPlan, "basliklar">>();
const acilmis = new WeakMap<DuzBaslik, PlanBasligi>();

export const duzBaslik = (planId: string, pb: PlanBasligi): DuzBaslik => {
  let x = duzler.get(pb);
  if (!x || x.planId !== planId) {
    duzler.set(pb, (x = { ...pb, id: pbBelgesi(planId, pb.id), planId, pbId: pb.id }));
    // Belgeden geri açılınca aynı nesne: plan yeniden kurulunca ekrandaki başlık değişmiş sayılmasın.
    acilmis.set(x, pb);
  }
  return x;
};
export const duzdenBaslik = (x: DuzBaslik): PlanBasligi => {
  let pb = acilmis.get(x);
  if (!pb) {
    const { planId: _p, pbId, ...r } = x;
    acilmis.set(x, (pb = { ...r, id: pbId }));
  }
  return pb;
};
const yalinPlan = (p: NextDayPlan) => {
  let y = yalinlar.get(p);
  if (!y) {
    const { basliklar: _b, ...r } = p;
    yalinlar.set(p, (y = r));
  }
  return y;
};

/** Depoya giden hal: planlar başlıksız, başlıklar düz listede. Önceki depo haliyle aynı kalan plan aynı nesne (yazılmaz). */
export type DepoHali = Durum & { planBasliklari: DuzBaslik[] };
export const depoHali = (d: Durum, onceki?: DepoHali): DepoHali => {
  const eski = new Map((onceki?.planlar ?? []).map((p) => [p.id, p]));
  const planlar = d.planlar.map((p) => {
    const y = yalinPlan(p);
    const o = eski.get(p.id);
    return (o && o !== y && JSON.stringify(o) === JSON.stringify(y) ? o : y) as NextDayPlan;
  });
  return { ...d, planlar, planBasliklari: d.planlar.flatMap((p) => (p.basliklar ?? []).map((pb) => duzBaslik(p.id, pb))) };
};

/*
 * Kısıtlı kişi (dış muhabir; yönetici onayı bekleyen kayıt): Firestore
 * kuralları ona yalnız erişim listesinde (`m`) adı geçen belgeyi veriyor,
 * tarayıcısı da yalnız onları istiyor (depo/firebase.ts). Muhabir yalnız
 * kendi işini görsün diye; ekrandaki süzme tek başına yetmiyordu, kayıt
 * tarayıcıya bütünüyle iniyordu.
 *
 * Kural kişiyi kayıt metninden (j) tanıyor, aynı desenle: JSON'da başka
 * yerde aynı dizi geçemez (metin içindeki tırnak kaçışlı yazılıyor).
 */
const KISITLI_DESENLERI = [/"birim":"muhabir"[,}]/, /"kontrolBekliyor":true[,}]/];
export const kisitliJson = (j: string) => KISITLI_DESENLERI.some((d) => d.test(j));

/** Kısıtlı kişinin okuyabildiği koleksiyonlar (kendi belgeleri; kişiler ve yapı ayrıca). */
export const KISITLI_OKUR = ["oneriler", "paketler", "takipler", "gorevlendirmeler", "faaliyetler", "mesajlar", "mesajTepkileri", "dogrudanMesajlar", "yanitlar", "cagrilar", "hareketler", "bahsetmeler", "gelismeler", "fikralar"] as const;

type Kayit = { id: string; ulaySot?: boolean; muhabirler?: (string | { kisiId: string })[]; onerenId?: string; durum?: string; masa?: string; gorevTalebi?: unknown; muhabirId?: string; kisiId?: string; yazanId?: string; kime?: string; oneriId?: string; paketId?: string; bcc?: string[]; veri?: Record<string, string>; tur?: string; tarih?: string };
const bul = (d: Durum, alan: keyof Durum, id?: string) => (id ? ((d[alan] ?? []) as unknown as Kayit[]).find((x) => x.id === id) : undefined);

/**
 * Belgeyi görebilecek kişiler: muhabirin kendi işi ve ona bağlı olanlar
 * (önerisinin mesajı, paketinin hareketi, alıcısı olduğu çağrı). Listede
 * personel de olabilir; kural listeye yalnız kısıtlı kişide bakıyor.
 */
export const erisimListesi = (alan: string, oge: Oge, d: Durum): string[] => {
  const o = oge as Kayit;
  // Masanın gizli önerisinin muhabiri (masaOnerisiGizli) ona bağlı mesaj ve hareketin listesine de girmez:
  // yalnız önerinin kendisi süzülüyordu, ekibin yazışması ve hareketleri muhabirin tarayıcısına gidiyordu.
  const oneriMuhabiri = (id?: string) => {
    const x = bul(d, "oneriler", id);
    return x && !masaOnerisiGizli(x as unknown as Pick<Oneri, "masa" | "durum">) ? x.muhabirId : undefined;
  };
  // Planlama'nın onayını bekleyen görev talebi muhabire görev değil: onaya dek muhabirin tarayıcısına gitmesin.
  const talepte = (p: Kayit) => !!p.gorevTalebi && p.durum === "taslak";
  const paketMuhabirleri = (id?: string) => {
    const p = bul(d, "paketler", id);
    return p && !talepte(p) ? [p.muhabirId, oneriMuhabiri(p.oneriId)] : [];
  };
  let l: (string | undefined)[] = [];
  // Masanın önerisi karar verilene dek muhabire gitmez (yetki.ts → masaOnerisiGizli).
  if (alan === "oneriler") l = masaOnerisiGizli(o as Pick<Oneri, "masa" | "durum">) ? [] : [o.muhabirId];
  else if (alan === "takipler" || alan === "faaliyetler") l = [o.muhabirId];
  else if (alan === "paketler") l = talepte(o) ? [] : [o.muhabirId, oneriMuhabiri(o.oneriId)];
  else if (alan === "gorevlendirmeler" || alan === "yanitlar") l = [o.kisiId];
  /*
   * Gelişme muhabire yalnız ULAY+SOT ise gider: onun işi, Haberlerim'de görünsün (kullanıcı). Öbür
   * gelişmeler planın iç metni, muhabirin tarayıcısına gitmez.
   */
  else if (alan === "gelismeler") {
    const m = (o.muhabirler ?? []).map((x) => (typeof x === "string" ? x : x.kisiId));
    l = o.ulaySot ? (m.length ? m : [o.onerenId]) : [];
  }
  // Notta anma: anılan ve yazan (muhabir planlamacıyı da anabiliyor).
  else if (alan === "bahsetmeler") l = [o.kisiId, o.yazanId];
  // Fikra yalnız alan muhabire (ve gönderene).
  else if (alan === "fikralar") l = [o.kisiId, o.yazanId];
  // Kişiden kişiye mesaj: yalnız iki taraf (herkes için; kural personele de yalnız bunu okutuyor).
  else if (alan === "dogrudanMesajlar") l = [o.kisiId, o.kime];
  else if (alan === "mesajlar" || alan === "mesajTepkileri") l = o.oneriId ? [oneriMuhabiri(o.oneriId)] : paketMuhabirleri(o.paketId);
  else if (alan === "cagrilar") l = [...(o.bcc ?? [])];
  else if (alan === "hareketler") {
    const v = o.veri ?? {};
    // Çağrı hareketi çağrıyı tarih ve türle buluyor (yetki.ts → muhabirBildirimi).
    const cagri = (oge as { tip?: string }).tip === "cagriHazirlandi" ? ((d.cagrilar ?? []) as unknown as Kayit[]).find((c) => c.tarih === v.tarih && (c.tur === "haftalik") === !!v.hafta) : undefined;
    // Masaya sorma Planlama ile masa arasında: önerinin muhabirine gitmesin.
    const masa = (MASA_HAREKETLERI as readonly string[]).includes((oge as { tip?: string }).tip ?? "");
    l = [
      o.kisiId,
      ...(v.kime ? v.kime.split(",") : []),
      masa ? undefined : oneriMuhabiri(o.oneriId),
      ...paketMuhabirleri(o.paketId),
      bul(d, "takipler", v.takipId)?.muhabirId,
      bul(d, "faaliyetler", v.faaliyetId)?.muhabirId,
      ...(cagri?.bcc ?? []),
    ];
  }
  return [...new Set(l.filter((x): x is string => !!x))].sort();
};

export const HARITA_ALANLARI = ["okundu", "anaSayfa", "oneriGorunumu", "ortamlar", "kisayollar", "yapiTaslaklari", "gundemSepetleri", "postaOkunan", "mesajOkunan", "kullanim", "bildirimTercihleri", "asistanHafizasi"] as const satisfies readonly (keyof Durum)[];

/** Tekil değerler (paket kodu sayacı) tek belgede. */
export const GENEL = { koleksiyon: "ayar", id: "genel" } as const;

/** Belgedeki öğe: sıra ve JSON. Firestore iç içe diziyi ve `undefined`'ı saklamıyor; JSON ikisini de taşıyor. */
export interface OgeBelgesi {
  s: number;
  j: string;
  /* Kurallar kişi kaydında bunları okuyor (firestore.rules). */
  eposta?: string;
  pasif?: boolean;
  hesapYoneticisi?: boolean;
  kayitKodu?: string;
  hesapsiz?: boolean;
  oncekiKimlik?: string;
  yetkiler?: string[];
  yeniEposta?: string;
  birim?: string;
  rol?: string;
  gorev?: string;
  /** Hareket ve mesajda yazanın kimliği. */
  k?: string;
    /** Kişide: kural ona yalnız kendi belgelerini veriyor; kısıtlı kişi öbür kısıtlıları göremiyor. */
  kisitli?: boolean;
  /** Erişim listesi: kısıtlı kişilerden bu belgeyi görebilenler. */
  m?: string[];
}

export type Islem =
  | { tur: "yaz"; koleksiyon: string; id: string; veri: Record<string, unknown> }
  // Silinen belgenin erişim listesi "silindi" işaretinde kalıyor: kısıtlı kişi de silindiğini görsün.
  | { tur: "sil"; koleksiyon: string; id: string; m?: string[] };

/** Alan → öğe kimliği → sıra. Dizideki sıra ekrandaki sıra; belgelere sıra alanıyla taşınıyor. */
export type Siralar = Record<string, Map<string, number>>;

/* İki komşu sıra bu kadar yaklaşınca dizi baştan numaralanıyor (bütün belgeler bir kez yazılır). */
const EN_KUCUK_ARALIK = 1e-6;

/**
 * Yeni dizinin sıraları. Yerini koruyan öğeler eski sırasını alıyor
 * (en uzun artan alt dizi); yeni ya da taşınan öğeler komşularının arasına
 * giriyor. Başa eklenen hareket ya da sona eklenen plan yalnız kendi
 * belgesini yazdırıyor, bütün diziyi değil.
 */
export function sirala(eski: Map<string, number>, idler: string[]): Map<string, number> {
  const n = idler.length;
  const degerler = idler.map((id) => eski.get(id));
  // En uzun artan alt dizi (sabit kalanlar), O(n log n).
  const uclar: number[] = [];
  const onceki = new Array<number>(n).fill(-1);
  for (let i = 0; i < n; i++) {
    const d = degerler[i];
    if (d === undefined) continue;
    let alt = 0;
    let ust = uclar.length;
    while (alt < ust) {
      const orta = (alt + ust) >> 1;
      if ((degerler[uclar[orta]] as number) < d) alt = orta + 1;
      else ust = orta;
    }
    if (alt > 0) onceki[i] = uclar[alt - 1];
    uclar[alt] = i;
  }
  const sabit = new Set<number>();
  for (let i = uclar.length ? uclar[uclar.length - 1] : -1; i >= 0; i = onceki[i]) sabit.add(i);

  const sonuc = new Array<number>(n);
  let i = 0;
  while (i < n) {
    if (sabit.has(i)) {
      sonuc[i] = degerler[i] as number;
      i++;
      continue;
    }
    // Sabitler arasındaki boşluğu eşit aralıklarla doldur.
    let j = i;
    while (j < n && !sabit.has(j)) j++;
    const sol = i > 0 ? sonuc[i - 1] : undefined;
    const sag = j < n ? (degerler[j] as number) : undefined;
    const adet = j - i;
    for (let k = 0; k < adet; k++) {
      sonuc[i + k] =
        sol !== undefined && sag !== undefined ? sol + ((sag - sol) * (k + 1)) / (adet + 1) : sol !== undefined ? sol + k + 1 : sag !== undefined ? sag - (adet - k) : k;
    }
    i = j;
  }
  for (let k = 1; k < n; k++) if (!(sonuc[k] - sonuc[k - 1] > EN_KUCUK_ARALIK)) return new Map(idler.map((id, x) => [id, x]));
  return new Map(idler.map((id, x) => [id, sonuc[x]]));
}

type Oge = { id: string };

/** Kişi kaydına kuralların okuduğu düz alanlar, kısıtlı kişinin okuduğu koleksiyonda erişim listesi eklenir. */
export const ogeBelgesi = (alan: string, oge: Oge, s: number, d?: Durum): OgeBelgesi => {
  const b: OgeBelgesi = { s, j: JSON.stringify(oge) };
  if (d && (KISITLI_OKUR as readonly string[]).includes(alan)) b.m = erisimListesi(alan, oge, d);
  // Yazanın kimliği: kural kısıtlı kişiye yalnız kendi adıyla kayıt açtırıyor (firestore.rules → yazanGecerli).
  if ((alan === "hareketler" || alan === "mesajlar" || alan === "mesajTepkileri" || alan === "dogrudanMesajlar") && typeof (oge as { kisiId?: unknown }).kisiId === "string") b.k = (oge as unknown as { kisiId: string }).kisiId;
  if (alan === "kisiler") {
    b.kisitli = kisitliJson(b.j);
    // Pozisyon düz alanda da: kural j ile karşılaştırıp kişinin kendi birimini, rolünü değiştirmesini engelliyor.
    const p = oge as Oge & { birim?: unknown; rol?: unknown; gorev?: unknown };
    if (typeof p.birim === "string") b.birim = p.birim;
    if (typeof p.rol === "string") b.rol = p.rol;
    if (typeof p.gorev === "string") b.gorev = p.gorev;
    const k = oge as Oge & { eposta?: string; pasif?: boolean; hesapYoneticisi?: boolean; kayitKodu?: string; hesapsiz?: boolean; oncekiKimlik?: string; yetkiler?: string[]; yeniEposta?: string };
    b.eposta = (k.eposta ?? "").toLowerCase();
    b.pasif = !!k.pasif;
    b.hesapYoneticisi = !!k.hesapYoneticisi;
    // Kayıt bağlantısıyla gelen kişide kural ilk yazışta bağlantıyı bu alandan buluyor.
    if (k.kayitKodu) b.kayitKodu = k.kayitKodu;
    /*
     * Yalnız doluyken yazılıyor: alanı olmayan eski kişi belgesine başkası
     * yazınca alan "eklenmiş" sayılmasın, kural yetki alanı değişti diye
     * reddetmesin.
     */
    if (k.hesapsiz) b.hesapsiz = true;
    if (k.oncekiKimlik) b.oncekiKimlik = k.oncekiKimlik;
    if (k.yetkiler?.length) b.yetkiler = [...k.yetkiler];
    if (k.yeniEposta) b.yeniEposta = k.yeniEposta.toLowerCase();
  }
  return b;
};

/*
 * Kişi belgesinden kişi: yetki alanları metinden (j) değil düz alanlardan.
 * Kural yalnız düz alanları koruyor; j'yi kişinin kendisi de yazabiliyor.
 * j'deki "hesapYoneticisi": true okunsaydı yöneticinin tarayıcısı o kişiyi
 * bir sonraki yazışta düz alana da taşıyacaktı (yetki kendiliğinden yükselirdi).
 */
export const kisiBelgedenOku = (v: OgeBelgesi): Record<string, unknown> => {
  const k = JSON.parse(v.j) as Record<string, unknown>;
  for (const a of ["hesapYoneticisi", "pasif", "hesapsiz", "oncekiKimlik", "yetkiler", "yeniEposta"]) delete k[a];
  if (v.hesapYoneticisi) k.hesapYoneticisi = true;
  if (v.pasif) k.pasif = true;
  if (v.hesapsiz) k.hesapsiz = true;
  if (v.oncekiKimlik) k.oncekiKimlik = v.oncekiKimlik;
  if (v.yetkiler?.length) k.yetkiler = [...v.yetkiler];
  if (v.yeniEposta) k.yeniEposta = v.yeniEposta;
  // Giriş adresi düz alandaki; metindeki yalnız yazımı (büyük harf) taşıyor.
  if (typeof v.eposta === "string" && String(k.eposta ?? "").toLowerCase() !== v.eposta) k.eposta = v.eposta || undefined;
  return k;
};

/* Firestore belge kimliğinde "/" olamıyor; harita anahtarları kişi kimliği, yine de korunsun. */
export const belgeKimligi = (anahtar: string) => anahtar.replace(/\//g, "%2F");
export const anahtarKimligi = (id: string) => id.replace(/%2F/g, "/");

/**
 * Eski ve yeni `Durum` arasındaki yazılacak belgeler. Sıralar yeni
 * durumunkiyle döner; bir sonraki farkın temeli o.
 */
export function farkCikar(eski: Durum, yeni: Durum, siralar: Siralar, bagliErisim = false): { islemler: Islem[]; siralar: Siralar } {
  const islemler: Islem[] = [];
  const yeniSiralar: Siralar = { ...siralar };
  const bagli = bagliErisim ? bagliDegisenler(eski, yeni) : undefined;

  for (const alan of [...DIZI_ALANLARI, PLAN_BASLIKLARI] as (keyof Durum)[]) {
    const a = (eski[alan] ?? []) as Oge[];
    const b = (yeni[alan] ?? []) as Oge[];
    const eskiSira = siralar[alan] ?? new Map<string, number>();
    const bagliAlan = !!bagli && (BAGLI_ALANLAR as readonly string[]).includes(alan);
    if (a === b && eskiSira.size === b.length && !bagliAlan) continue;
    const eskiOge = new Map(a.map((o) => [o.id, o]));
    const idler = b.map((o) => o.id);
    const sira = sirala(eskiSira, idler);
    yeniSiralar[alan] = sira;
    for (const o of b) {
      const s = sira.get(o.id) as number;
      if (eskiOge.get(o.id) === o && eskiSira.get(o.id) === s) {
        if (!bagliAlan || !bagliMi(alan, o, bagli!) || esit(erisimListesi(alan, o, eski), erisimListesi(alan, o, yeni))) continue;
      }
      islemler.push({ tur: "yaz", koleksiyon: alan, id: belgeKimligi(o.id), veri: { ...ogeBelgesi(alan, o, s, yeni) } });
    }
    const kalan = new Set(idler);
    const erisimli = (KISITLI_OKUR as readonly string[]).includes(alan);
    for (const o of a) if (!kalan.has(o.id)) islemler.push({ tur: "sil", koleksiyon: alan, id: belgeKimligi(o.id), ...(erisimli ? { m: erisimListesi(alan, o, eski) } : {}) });
  }

  for (const alan of HARITA_ALANLARI) {
    const a = (eski[alan] ?? {}) as Record<string, unknown>;
    const b = (yeni[alan] ?? {}) as Record<string, unknown>;
    if (a === b) continue;
    for (const [k, v] of Object.entries(b)) if (a[k] !== v) islemler.push({ tur: "yaz", koleksiyon: alan, id: belgeKimligi(k), veri: { j: JSON.stringify(v) } });
    for (const k of Object.keys(a)) if (!(k in b)) islemler.push({ tur: "sil", koleksiyon: alan, id: belgeKimligi(k) });
  }

  // Genel belge tek parça yazılıyor (set): değişen alan ötekini silmesin diye ikisi birlikte.
  if (eski.sayac !== yeni.sayac || eski.geriBildirimAyari !== yeni.geriBildirimAyari || eski.newsdeskDevrede !== yeni.newsdeskDevrede || eski.sayimBaslangici !== yeni.sayimBaslangici || eski.gundemPaylasim !== yeni.gundemPaylasim || eski.staffingEslesmeleri !== yeni.staffingEslesmeleri || eski.cagriDisi !== yeni.cagriDisi || eski.gorselAdresi !== yeni.gorselAdresi || eski.oneriRaporlari !== yeni.oneriRaporlari || eski.okumaHizi !== yeni.okumaHizi)
    islemler.push({
      tur: "yaz",
      koleksiyon: GENEL.koleksiyon,
      id: GENEL.id,
      veri: { sayac: yeni.sayac, ...(yeni.geriBildirimAyari && { geriBildirimAyari: yeni.geriBildirimAyari }), ...(yeni.newsdeskDevrede && { newsdeskDevrede: true }), ...(yeni.sayimBaslangici && { sayimBaslangici: yeni.sayimBaslangici }), ...(yeni.gundemPaylasim && { gundemPaylasim: yeni.gundemPaylasim }), ...(yeni.staffingEslesmeleri && { staffingEslesmeleri: yeni.staffingEslesmeleri }), ...(yeni.cagriDisi?.length && { cagriDisi: yeni.cagriDisi }), ...(yeni.gorselAdresi && { gorselAdresi: yeni.gorselAdresi }), ...(yeni.oneriRaporlari?.length && { oneriRaporlari: yeni.oneriRaporlari }), ...(yeni.okumaHizi && { okumaHizi: yeni.okumaHizi }) },
    });

  return { islemler, siralar: yeniSiralar };
}

/*
 * Paketin muhabiri değişince ona bağlı hareket ve mesajın erişim listesi de değişiyor, ama bu belgeler
 * değişmediği için yazılmıyordu: yeni muhabir paketinin geçmişini, mesajlarını görmüyor, eskisi görmeye
 * devam ediyordu; tam yönetici uygulamayı açana dek (erisimiTazele). Önerinin muhabiri ya da masada
 * gizliliği değişince paketlerinin listesi de öyle. Değişen paket ve öneriye bağlı, kendisi değişmemiş
 * belge listesi farklıysa aynı yazışta yeniden yazılıyor. Kısıtlı tarayıcı yapmıyor: listesinden çıkan
 * belgeyi kural ona yazdırmaz, toplu yazışın tamamı reddedilirdi.
 */
const BAGLI_ALANLAR = ["paketler", "hareketler", "mesajlar", "mesajTepkileri"] as const;
type Bagli = { oneriler: Set<string>; paketler: Set<string> };

const bagliDegisenler = (eski: Durum, yeni: Durum): Bagli | undefined => {
  const degisen = (alan: "oneriler" | "paketler") => {
    const e = new Map(((eski[alan] ?? []) as Oge[]).map((o) => [o.id, o]));
    const l = new Set<string>();
    for (const o of (yeni[alan] ?? []) as Oge[]) {
      const x = e.get(o.id);
      if (x && x !== o && !esit(erisimListesi(alan, x, eski), erisimListesi(alan, o, yeni))) l.add(o.id);
    }
    return l;
  };
  const oneriler = degisen("oneriler");
  const paketler = degisen("paketler");
  // Önerinin muhabiri paketin listesine de giriyor: listesi değişen öneri paketinin bağlılarını da etkiler.
  if (oneriler.size) for (const p of (yeni.paketler ?? []) as { id: string; oneriId?: string }[]) if (p.oneriId && oneriler.has(p.oneriId)) paketler.add(p.id);
  return oneriler.size || paketler.size ? { oneriler, paketler } : undefined;
};

const bagliMi = (alan: string, o: Oge, b: Bagli) => {
  const x = o as { oneriId?: string; paketId?: string };
  return (!!x.oneriId && b.oneriler.has(x.oneriId)) || (alan !== "paketler" && !!x.paketId && b.paketler.has(x.paketId));
};

/*
 * Plan ve haftalık belgesi üç yönlü birleşir (kullanıcı: Weekly'den Next
 * Day'e aktarılan işlerin başlığı plandan düşüyordu, "Başlığı kaybolmuş 12
 * kayıt"). Plan tek belge, başlıkları ve nafizeleri içinde; haftalık da
 * kalemleriyle tek belge. Başka bir tarayıcı (açılış işi, aktarım, başka
 * planlamacı) araya bir şey yazınca elindeki eski haliyle bütün belgeyi
 * yazan tarayıcı onu eziyordu. Temel bu tarayıcının yazmadan önceki hali:
 * değiştirmediği alan sunucudakidir; değiştirdiği kimlikli dizide kendi
 * eklediği, çıkardığı ve değiştirdiği öğe uygulanır, başkasının eklediği
 * kalır, başkasının değiştirdiği (bu tarayıcının dokunmadığı) sunucudaki
 * haliyle kalır. Aynı öğede ikisi de değiştirdiyse son yazan kazanır.
 */
/*
 * Paket ve öneri de (kullanıcı: "yapılmadı" onaylanıp kapanan paket yeniden açık göründü): eski haliyle
 * yazan tarayıcı (açılış işi, künye, bağlama) paketin kapanışını, önerinin kararını eziyordu.
 */
export const BIRLESEN_ALANLAR: readonly DiziAlani[] = ["planlar", "haftalik", "paketler", "oneriler"];

type Kimlikli = { id: string };
const esit = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const kimlikliDizi = (x: unknown): x is Kimlikli[] =>
  Array.isArray(x) && x.every((o) => !!o && typeof o === "object" && typeof (o as { id?: unknown }).id === "string");

export const diziBirlestir = <T extends Kimlikli>(eski: T[], yeni: T[], sunucu: T[]): T[] => {
  const E = new Map(eski.map((o) => [o.id, o]));
  const Y = new Set(yeni.map((o) => o.id));
  const S = new Map(sunucu.map((o) => [o.id, o]));
  const sonuc: T[] = [];
  for (const y of yeni) {
    const e = E.get(y.id);
    const s = S.get(y.id);
    // Bu tarayıcı dokunmadı: sunucudaki hali (başkası değiştirdiyse onunki; sildiyse düşer).
    if (e && esit(e, y)) {
      if (s) sonuc.push(s);
    } else sonuc.push(y);
  }
  // Başkasının eklediği (bu tarayıcı hiç görmediği).
  for (const s of sunucu) if (!Y.has(s.id) && !E.has(s.id)) sonuc.push(s);
  return sonuc;
};

export const belgeBirlestir = <T extends object>(eski: T, yeni: T, sunucu: T): T => {
  const e = eski as Record<string, unknown>;
  const y = yeni as Record<string, unknown>;
  const s = sunucu as Record<string, unknown>;
  const sonuc: Record<string, unknown> = { ...y };
  for (const k of new Set([...Object.keys(e), ...Object.keys(y), ...Object.keys(s)])) {
    if (esit(e[k], y[k])) {
      if (s[k] === undefined) delete sonuc[k];
      else sonuc[k] = s[k];
    } else if (Array.isArray(y[k]) && kimlikliDizi(y[k]) && kimlikliDizi(e[k] ?? []) && kimlikliDizi(s[k] ?? [])) {
      sonuc[k] = diziBirlestir((e[k] ?? []) as Kimlikli[], y[k] as Kimlikli[], (s[k] ?? []) as Kimlikli[]);
    }
  }
  return sonuc as T;
};
