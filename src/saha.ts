import { BICIMLER, ONERI_SINIRI, SECILEN_TURLER, masaOnerisiGizli, type Bicim, type Durum, type Gorevlendirme, type IcerikTuru, type Oneri, type Paket, type SahaPaketi, type SahaTalebi } from "./veri";

/**
 * Saha görevi isteyen önerinin kuralları (saf; form, eylem ve görünüm aynısını okur). Kullanıcı: saha haberi
 * gerektiren işte muhabir mekanı elle, mekanın kendi bulunduğu yere uzaklığını, görevin tarih aralığını ve en az
 * dört paket girer; tamamlayamadığı paketi "daha sonra belirlenecek" diye açıklamasıyla bırakır.
 */
export const SAHA_EN_AZ_PAKET = 4;

/** Saha görevinin gün sayısı (iki uç dahil): günlük masrafın varsayılan gün sayısı. Tarih yoksa yok. */
export const sahaGunSayisi = (s?: Pick<SahaTalebi, "baslangic" | "bitis"> | null): number | undefined =>
  s?.baslangic && s.bitis && s.bitis >= s.baslangic ? Math.round((Date.parse(s.bitis) - Date.parse(s.baslangic)) / 86_400_000) + 1 : undefined;

/* Günlük kalemin tutarı: günlük × gün, kuruşa yuvarlı. */
export const gunlukTutar = (gunluk: number, gun: number) => Math.round(gunluk * gun * 100) / 100;
/** Bir görevde en çok bu kadar paket (form sınırsız büyümesin). */
export const SAHA_EN_COK_PAKET = 12;

export const bosSahaPaketi = (): SahaPaketi => ({ strap: "" });
export const bosSaha = (baslangic = "", bitis = ""): SahaTalebi => ({
  mekan: "",
  baslangic,
  bitis,
  paketler: Array.from({ length: SAHA_EN_AZ_PAKET }, bosSahaPaketi),
});

/** Paketin masası ve türü: kendi seçimi, yoksa önerininki (takip önerisinin paketi PKG). */
export const sahaPaketTuru = (p: SahaPaketi, o: Pick<Oneri, "tur" | "bicim">): { tur: IcerikTuru; bicim: Bicim } => ({
  tur: p.tur ?? o.tur,
  bicim: p.bicim ?? (BICIMLER.find((b) => b === o.bicim) ?? "pkg"),
});
/** Masası Programlar olan paketin programı: kendi seçimi, yoksa önerininki (kesin ya da tek adayı). */
export const sahaProgrami = (p: SahaPaketi, o: Pick<Oneri, "tur" | "bicim" | "programId" | "programAdaylari">): string | undefined =>
  sahaPaketTuru(p, o).tur !== "program" ? undefined : p.programId || o.programId || (o.programAdaylari?.length === 1 ? o.programAdaylari[0] : undefined);
/* Yalnız seçilebilen değerler yazılır; tanınmayan seçim önerininkine döner. */
const secimler = (p: Pick<SahaPaketi, "tur" | "bicim" | "programId">) => ({
  ...(p.programId && { programId: p.programId }),
  ...(p.tur && SECILEN_TURLER.includes(p.tur) && { tur: p.tur }),
  ...(p.bicim && (BICIMLER as readonly string[]).includes(p.bicim) && { bicim: p.bicim }),
});

/** Paket satırı dolu mu: Strap'i var ya da "daha sonra belirlenecek" ve açıklaması yazılmış. */
export const sahaPaketiDolu = (p: SahaPaketi) => (p.sonra ? !!p.aciklama?.trim() : !!p.strap?.trim());
/** Paketin metinleri önerinin sınırlarında mı (strap önerinin paket başlığı sınırıyla). */
export const sahaPaketiSinirda = (p: SahaPaketi) =>
  (p.strap ?? "").trim().length <= ONERI_SINIRI.paketBasligi &&
  (p.gelisme ?? "").trim().length <= ONERI_SINIRI.gelisme &&
  (p.islemeFikri ?? "").trim().length <= ONERI_SINIRI.islemeFikri &&
  (p.gorselIsleme ?? "").trim().length <= ONERI_SINIRI.gorselIsleme;
/** Boş satırlar sayılmaz; dolu satır sayısı. */
export const sahaPaketSayisi = (s: SahaTalebi) => s.paketler.filter(sahaPaketiDolu).length;

/* Gün "YYYY-MM-DD". */
const gun = (x: string | undefined) => !!x && /^\d{4}-\d{2}-\d{2}$/.test(x);

/** Eksik ne: formdaki uyarı ve eylemin reddi aynı listeden. */
export type SahaEksigi = "mekan" | "uzaklik" | "tarih" | "paket";
export const sahaEksikleri = (s: SahaTalebi): SahaEksigi[] => {
  const l: SahaEksigi[] = [];
  if (!s.mekan.trim()) l.push("mekan");
  if (s.uzaklikKm !== undefined && !(Number.isFinite(s.uzaklikKm) && s.uzaklikKm >= 0)) l.push("uzaklik");
  if (!gun(s.baslangic) || !gun(s.bitis) || s.bitis < s.baslangic) l.push("tarih");
  // Yarım satır (açıklamasız "sonra") da eksik: dolu sayılmaz.
  if (sahaPaketSayisi(s) < SAHA_EN_AZ_PAKET || s.paketler.some((p) => (p.sonra && !p.aciklama?.trim()) || !sahaPaketiSinirda(p))) l.push("paket");
  return l;
};
export const sahaGecerli = (s: SahaTalebi) => sahaEksikleri(s).length === 0;

/** Kayda giden biçim: boş satır atılır, metinler kırpılır, uzaklık tam sayıya yuvarlanır. Geçersizse null. */
export const sahaTemiz = (s: SahaTalebi | undefined): SahaTalebi | null => {
  if (!s || !sahaGecerli(s)) return null;
  const paketler = s.paketler
    .filter(sahaPaketiDolu)
    .slice(0, SAHA_EN_COK_PAKET)
    .map((p): SahaPaketi => {
      // Güncelleme isteği ve yanıtı formdan geçerken düşmesin (önerinin düzenleme formu da bu yoldan kaydediyor).
      const iz = { ...secimler(p), ...(p.istek && { istek: p.istek }), ...(p.guncelleme && { guncelleme: p.guncelleme }), ...(p.notlar?.length && { notlar: p.notlar }), ...(p.ret && { ret: p.ret }), ...(p.onay && { onay: p.onay }), ...(p.paketId && { paketId: p.paketId }) };
      if (p.sonra) return { sonra: true, aciklama: p.aciklama!.trim(), ...iz };
      const x: SahaPaketi = { strap: p.strap!.trim(), ...iz };
      for (const k of ["gelisme", "islemeFikri", "gorselIsleme", "aciklama"] as const) if (p[k]?.trim()) x[k] = p[k]!.trim();
      return x;
    });
  return {
    mekan: s.mekan.trim(),
    ...(s.uzaklikKm !== undefined && { uzaklikKm: Math.round(s.uzaklikKm) }),
    baslangic: s.baslangic,
    bitis: s.bitis,
    paketler,
  };
};

/*
 * Önerinin görevlendirme talebi: muhabire mekan ve tarihlerle, durum "talep" (Talepler'de onaylanır, onaylanınca
 * günlerine düşen Next Day planlarının hareketlerine girer; eylemler.ts → hareketPlanlariEsitle). Öneri başına
 * bir kez: plana da gündeme de girse ikinci talep açılmaz.
 */
export const sahaGorevlendirmesi = (d: Durum, o: Oneri, muhabirId: string | undefined, id: string): Gorevlendirme | null => {
  if (!o.saha || !muhabirId || d.gorevlendirmeler.some((g) => g.oneriId === o.id)) return null;
  const uzaklik = o.saha.uzaklikKm !== undefined ? ` (${o.saha.uzaklikKm} km)` : "";
  return {
    id,
    kisiId: muhabirId,
    tur: "gorevlendirme",
    yer: o.saha.mekan,
    baslangic: o.saha.baslangic,
    bitis: o.saha.bitis,
    aciklama: `${(o.paketBasligi || o.haberBasligi).trim()}${uzaklik}`,
    durum: "talep",
    oneriId: o.id,
  };
};

/*
 * Saha görevinin ayrı işlere dönüşmesi (kullanıcı): kabul edilen her paket kendi masası ve türüyle ayrı iş. Hiçbiri tek
 * tek kabul edilmemiş görev eskisi gibi tek iş; tek işi açılmış ya da postası gitmiş eski göreve dokunulmaz.
 */
export const sahaIsleri = (d: Pick<Durum, "paketler">, oneriId: string | undefined): Paket[] =>
  oneriId ? d.paketler.filter((p) => p.oneriId === oneriId && !!p.sahaNo).sort((a, b) => a.sahaNo! - b.sahaNo!) : [];
const isiAcik = (d: Pick<Durum, "paketler">, p: SahaPaketi) => !!p.paketId && d.paketler.some((x) => x.id === p.paketId && x.durum !== "iptal");
/** Kabul edilmiş, işi henüz açılmamış paketlerin sırası (0'dan). */
export const acilacakSahaPaketleri = (d: Pick<Durum, "paketler">, o: Pick<Oneri, "id" | "saha"> | undefined): number[] =>
  !o?.saha || d.paketler.some((p) => p.oneriId === o.id && !p.sahaNo && p.durum !== "iptal")
    ? []
    : o.saha.paketler.flatMap((p, i) => (p.onay && !p.ret && !isiAcik(d, p) ? [i] : []));
/** Ayrılmış görevde kararı verilmemiş paket: işler Üretim'e geçse de görev Stok tablosunda kalır, gözden kaçmasın. */
export const sahaKararsizi = (o: Pick<Oneri, "saha"> | undefined): boolean => !!o?.saha?.paketler.some((p) => sahaPaketiDolu(p) && !p.onay && !p.ret);
/** Paketin işteki metinleri: başlığı, açıklaması, masası ve türü. */
export const sahaIsAlanlari = (o: Oneri, i: number): Pick<Paket, "baslik" | "aciklama" | "tur" | "bicim"> => {
  const p = o.saha!.paketler[i];
  return { baslik: (p.strap || p.aciklama || "").trim(), aciklama: (p.gelisme || p.islemeFikri || p.strap || p.aciklama || "").trim(), ...sahaPaketTuru(p, o) };
};

/** Paketin tek başına düzeltilen metinleri (Stok hücresi, öneri sayfasındaki paket düzenleyicisi). */
export type SahaPaketMetni = Partial<Pick<SahaPaketi, "strap" | "gelisme" | "islemeFikri" | "gorselIsleme" | "tur" | "bicim" | "programId">>;

/*
 * Tek paketin düzeltilmiş hali (kullanıcı: saha paketleri tek tek revize edilsin). Strap yazılırsa
 * "daha sonra belirlenecek" kalkar; boş strap "sonra" değilse kabul edilmez, sınırı aşan da. İstek ve
 * yanıt alanlarına dokunulmaz (eylem kendisi yazar). Geçersizse null.
 */
export const sahaPaketiYaz = (p: SahaPaketi, m: SahaPaketMetni): SahaPaketi | null => {
  const x: SahaPaketi = { ...p, ...secimler(m) };
  if (m.programId === "") delete x.programId;
  for (const k of ["strap", "gelisme", "islemeFikri", "gorselIsleme"] as const) {
    if (m[k] === undefined) continue;
    const v = m[k]!.trim();
    if (v) x[k] = v;
    else delete x[k];
  }
  if (m.strap?.trim() && x.sonra) {
    delete x.sonra;
    delete x.aciklama;
  }
  if (!x.sonra && !x.strap) return null;
  return sahaPaketiSinirda(x) ? x : null;
};

/** Muhabirden güncelleme istenmiş saha paketleri (muhabirin Yapılacaklar'ı): öneri ve paketin sırası. */
export const sahaIstekleri = (d: Pick<Durum, "oneriler">, muhabirId: string): { oneri: Oneri; sira: number; paket: SahaPaketi }[] =>
  d.oneriler.flatMap((o) =>
    o.muhabirId !== muhabirId || o.durum === "reddedildi" || o.durum === "geriCekildi" || masaOnerisiGizli(o)
      ? []
      : (o.saha?.paketler ?? []).flatMap((paket, sira) => (paket.istek && !paket.ret ? [{ oneri: o, sira, paket }] : [])),
  );
