import { ct } from "./cikti";
import { haftaSonu } from "./haftalik";
import { gunEkle } from "./tarih";
import type { AylikEkip, AylikEtiketi, AylikOlay, AylikPlan, AylikSatirTuru, Bicim, Durum, HaftalikPlan, IcerikTuru, TeamUyesi } from "./veri";

/*
 * Aylık planın okuma kuralları. Saklanmaz, kayıttan hesaplanır: olayların
 * sırası, Weekly'ye düşenler, görev tabloları, Özel yayın önerileri.
 */

export const olaylar = (p: AylikPlan | undefined): AylikOlay[] => [...(p?.olaylar ?? [])].sort((a, b) => a.tarih.localeCompare(b.tarih) || a.baslik.localeCompare(b.baslik));

export const olaySonu = (o: Pick<AylikOlay, "tarih" | "bitis">) => o.bitis && o.bitis > o.tarih ? o.bitis : o.tarih;

/** Ay "YYYY-MM"; olay ayın içine düşüyorsa o ayın planına girer (başladığı ay). */
/* Olayın bağlantıları; ilk sürümdeki tek bağlantı da listede. */
export const olayBaglantilari = (o: Pick<AylikOlay, "baglanti" | "baglantilar">): string[] =>
  [...new Set([...(o.baglantilar ?? []), ...(o.baglanti ? [o.baglanti] : [])].map((b) => b.trim()).filter(Boolean))];

export const olayAyi = (tarih: string) => tarih.slice(0, 7);

/*
 * Weekly'ye düşen olaylar: günleri (ya da gün gün kapsamı) haftayla kesişen,
 * her aylık planın (hazırlıkta da) olayları. Kesin değil, öneri: haftalıkta
 * yeniden değerlendiriliyor. Gündeme alınmış olan "gündemde" işaretli.
 */
export interface HaftayaDusen {
  plan: AylikPlan;
  olay: AylikOlay;
  /** Olayın bu haftadaki ilk günü: gündeme bu günle girer. */
  gun: string;
  kalemId?: string;
}
export const haftayaDusenler = (d: Durum, h: HaftalikPlan): HaftayaDusen[] => {
  const bas = h.baslangic;
  const bit = haftaSonu(bas);
  const l: HaftayaDusen[] = [];
  for (const plan of d.aylik)
    for (const olay of olaylar(plan)) {
      const ici = olay.gunler.map((g) => g.tarih).filter((g) => g >= bas && g <= bit).sort();
      const kesisir = olay.tarih <= bit && olaySonu(olay) >= bas;
      if (!kesisir && !ici.length) continue;
      const gun = ici[0] ?? (olay.tarih >= bas ? olay.tarih : bas);
      l.push({ plan, olay, gun, kalemId: h.kalemler.find((k) => k.aylikOlayId === olay.id)?.id });
    }
  return l.sort((a, b) => a.gun.localeCompare(b.gun));
};

/** Özel yayın önerileri: "ozel" etiketli, henüz açılmamış (açılanın yayını kendi bölümünde). */
export const ozelOnerileri = (d: Durum): { plan: AylikPlan; olay: AylikOlay }[] =>
  d.aylik.flatMap((plan) => olaylar(plan).filter((o) => o.etiketler.includes("ozel") && !(o.ozelId && d.ozel.some((x) => x.id === o.ozelId))).map((olay) => ({ plan, olay })));

/* Kurumun belgesindeki kodlar; her dilde aynı (PKG gibi). */
export const SATIR_KODU: Record<AylikSatirTuru, string> = {
  pkg: "PKG",
  live: "LIVE",
  walktalk: "WALK & TALK",
  rebroadcast: "rebroadcast",
  // Arapça kodlar demoda çıktının dilinde (cikti.ts): her okunuşta.
  get nafize() {
    return ct("نافذة");
  },
  get konuk() {
    return ct("ضيف");
  },
  get grafik() {
    return ct("جرافيك");
  },
  diger: "",
};
export const ETIKET_KODU: Record<AylikEtiketi, string> = {
  inhouseOutput: "INHOUSE-COVERAGE / OUTPUT",
  inhouseInput: "INHOUSE-COVERAGE / INPUT",
  disGorev: "DEPLOYMENT",
  ozel: "SPECIAL COVERAGE",
  ekonomi: "ECONOMY",
  news: "NEWS",
  yeniSabah: "YENI SABAH",
};
/** Ana kapsam satırındaki "تشمل التغطية المقترحة ( تقارير + لايفات )": olayın satır türlerinden. */
const turAr = (): Partial<Record<AylikSatirTuru, string>> => ({ pkg: ct("تقارير"), live: ct("لايفات"), walktalk: ct("ووك آند توك"), nafize: ct("نوافذ"), konuk: ct("ضيوف"), grafik: ct("جرافيك") });
export const kapsamOzeti = (o: AylikOlay): string => [...new Set(o.gunler.flatMap((g) => g.satirlar.map((s) => turAr()[s.tur]).filter(Boolean)))].join(" + ");

/** Belgenin sonundaki görevlendirme tablosu, gidiş sırasıyla. */
export const gorevler = (p: AylikPlan | undefined) => olaylar(p).filter((o) => o.gorev).sort((a, b) => (a.gorev?.gidis ?? a.tarih).localeCompare(b.gorev?.gidis ?? b.tarih));

/** Weekly kaleminin biçimleri olayın satırlarından (PKG → pkg, LIVE → canli, Walk & Talk). */
export const olayBicimleri = (o: AylikOlay) => {
  const t = new Set(o.gunler.flatMap((g) => g.satirlar.map((s) => s.tur)));
  return [...(t.has("pkg") ? (["pkg"] as const) : []), ...(t.has("live") ? (["canli"] as const) : []), ...(t.has("walktalk") ? (["walktalk"] as const) : [])];
};

/*
 * Aylık olaydan özel yayına geçişte olayın kapsamı da gelir (yeni mimari, 3.
 * aşama; önce yalnız ad, gün ve açıklama geçiyordu, kapsam satırları, ekip ve
 * görevlendirme yeniden yazılıyordu). Saf; eylem (`aylikOlaydanOzel`) yazar.
 * - PKG ve Walk & Talk satırı paket önerisi (onaysız; olayın muhabiri varsa
 *   dış muhabir paketi, yoksa in-house), son tarihi satırın günü;
 * - LIVE ve نافذة satırı nafize (planlandı), günü satırın günü;
 * - öbür satırlar (konuk, grafik, tekrar yayın, diğer), ekip ve görevlendirme
 *   hazırlık maddesi, kurumun Arapça adlarıyla.
 * Öneriler planın onayıyla onaylanır, özel yayının kendi akışı değişmez.
 */
export interface OzeleGecenler {
  paketler: { baslik: string; muhabirId?: string; sonTarih: string; bicim: "pkg" | "walktalk"; tbc: boolean }[];
  nafizeler: { konu: string; tarih: string; yer?: string; muhabirId?: string; tbc: boolean }[];
  hazirlik: { metin: string; gun?: string }[];
}

export function olaydanOzele(o: AylikOlay, ekipAdi: (e: AylikOlay["ekip"][number]) => string, gorevAdi: (g: AylikOlay["ekip"][number]["gorev"]) => string): OzeleGecenler {
  const muhabirId = o.ekip.find((e) => e.gorev === "muhabir" && e.kisiId)?.kisiId;
  const g: OzeleGecenler = { paketler: [], nafizeler: [], hazirlik: [] };
  for (const gun of [...o.gunler].sort((a, b) => a.tarih.localeCompare(b.tarih)))
    for (const s of gun.satirlar) {
      const metin = s.metin.trim();
      if (s.tur === "pkg" || s.tur === "walktalk")
        g.paketler.push({ baslik: metin || o.baslik, muhabirId, sonTarih: gun.tarih, bicim: s.tur, tbc: !!s.tbc });
      else if (s.tur === "live" || s.tur === "nafize") g.nafizeler.push({ konu: metin || o.baslik, tarih: gun.tarih, yer: o.yer, muhabirId: s.tbc ? undefined : muhabirId, tbc: !!s.tbc || !muhabirId });
      else g.hazirlik.push({ metin: [SATIR_KODU[s.tur], metin].filter(Boolean).join(" · "), gun: gun.tarih });
    }
  for (const e of o.ekip) g.hazirlik.push({ metin: `${gorevAdi(e.gorev)}: ${e.tbc ? "TBC" : ekipAdi(e)}` });
  if (o.gorev?.gidis || o.gorev?.donus) g.hazirlik.push({ metin: `DEPLOYMENT: ${o.gorev.gidis ?? "?"} – ${o.gorev.donus ?? "?"}` });
  return g;
}

/*
 * Aylık olayın Weekly'deki karşılığı (kullanıcı: aylıkta girilen bilgilerin haftalıkta
 * karşılığı olsun, aylıkta değişen haftalığa da yansısın). Saf; eylemler
 * (`aylikOlayiGundemeEkle`, `aylikKalemleriEsitle`) yazar.
 *
 * Haftadaki günler: kapsam satırı olan her gün ayrı kalem (o günün satırlarıyla);
 * satırsız olayda olayın haftaya düşen her günü (önce yalnız ilk gün açılıyordu,
 * çok günlü olayın bitişi kayboluyordu).
 */
export const olayKalemGunleri = (o: AylikOlay, bas: string, bit: string): string[] => {
  const satirli = o.gunler.filter((g) => g.satirlar.length && g.tarih >= bas && g.tarih <= bit).map((g) => g.tarih);
  if (satirli.length) return [...new Set(satirli)].sort();
  const l: string[] = [];
  for (let g = o.tarih < bas ? bas : o.tarih; g <= olaySonu(o) && g <= bit; g = gunEkle(g, 1)) l.push(g);
  return l;
};

export interface OlayKalemi {
  yer?: string;
  metin: string;
  tur: IcerikTuru;
  bicimler: Bicim[];
  paketBasligi?: string;
  muhabirler: string[];
  muhabirTbc?: true;
  /** Muhabir dışındaki ekip ve kayıtta olmayan muhabir: Next Day gelişmesinin Teams'ine taşınır. */
  teams?: TeamUyesi[];
  not?: string;
}

/*
 * Kalemin alanları: açıklama ve önem metinde; PKG/LIVE/Walk & Talk biçimde (ilk PKG
 * satırı paket başlığı); kayıtlı muhabirler kalemde, TBC işaretiyle. Muhabir dışındaki
 * ekip ve kayıtta olmayan muhabir kalemin Teams'inde (kullanıcı: aylık, haftalık ve günlük
 * tamamen uyuşsun; notta kalınca Next Day'e geçmiyordu, Teams gelişmeye taşınıyor). Kalemin
 * alanı olmayanlar sarı notta, kurumun kodlarıyla: öbür kapsam satırları (konuk, grafik…),
 * kategoriler (ECONOMY türde), kapsam süresi, bağlantılar ve kayıtlı kişisi olmayan
 * görevlendirme (kayıtlısınınki muhabir hareketinde).
 */
export function olaydanKalem(o: AylikOlay, gun: string, gunSayisi: number, ekipAdi: (e: AylikEkip) => string, gorevAdi: (g: AylikEkip["gorev"]) => string): OlayKalemi {
  // Birden çok satırlı gün varsa her kalem kendi gününün satırları; yoksa olayın bütün satırları.
  const gunler = gunSayisi > 1 && o.gunler.some((g) => g.tarih === gun && g.satirlar.length) ? o.gunler.filter((g) => g.tarih === gun) : o.gunler;
  const parca = { ...o, gunler };
  const satirlar = gunler.flatMap((g) => g.satirlar);
  const muhabirler = o.ekip.filter((e) => e.gorev === "muhabir" && e.kisiId).map((e) => e.kisiId!);
  const bicimler = olayBicimleri(parca) as Bicim[];
  const notlar = [
    // Takdiri günler Weekly'de de belli olsun (kullanıcı).
    o.tarihTbc ? "DATE TBC" : "",
    o.not?.trim(),
    ...satirlar.filter((x) => !["pkg", "live", "walktalk"].includes(x.tur)).map((x) => [SATIR_KODU[x.tur], x.metin.trim()].filter(Boolean).join(" · ")),
    o.etiketler.filter((e) => e !== "ekonomi").map((e) => ETIKET_KODU[e]).join(" · "),
    // Kurumun tablosundaki gibi 20.12.2026.
    o.kapsamBas || o.kapsamBit ? `${ct("مدة التغطية")}: ${[o.kapsamBas, o.kapsamBit].filter((x): x is string => !!x).map((x) => x.split("-").reverse().join(".")).join(" – ")}` : "",
    ...olayBaglantilari(o),
    (o.gorev?.gidis || o.gorev?.donus) && !o.ekip.some((e) => e.kisiId) ? `DEPLOYMENT: ${o.gorev.gidis ?? "?"} – ${o.gorev.donus ?? "?"}` : "",
  ].filter(Boolean);
  // Kayıtlı muhabir kalemin muhabiri; TBC muhabir muhabirTbc. Öbürü Teams: kayıtlı kişi kimliğiyle, öbürü adıyla, TBC "TBC".
  const teams: TeamUyesi[] = o.ekip
    .filter((e) => e.gorev !== "muhabir" || (!e.kisiId && !e.tbc))
    .map((e): TeamUyesi | null => (e.kisiId ? { kisiId: e.kisiId, gorev: gorevAdi(e.gorev) } : e.tbc ? { ad: "TBC", gorev: gorevAdi(e.gorev) } : ekipAdi(e).trim() ? { ad: ekipAdi(e).trim(), gorev: gorevAdi(e.gorev) } : null))
    .filter((x): x is TeamUyesi => !!x);
  const paketBasligi = bicimler.some((b) => b !== "canli") ? satirlar.find((x) => x.tur === "pkg" && x.metin.trim())?.metin.trim() : undefined;
  return {
    // Olayın adı Yer'de "YER / OLAY" (kullanıcı: kalemde ayrı "Olayın adı" yok); açıklama yoksa ad metnin kendisi.
    ...((o.yer?.trim() || o.aciklama?.trim()) && { yer: [o.yer?.trim(), o.aciklama?.trim() ? o.baslik.trim() : ""].filter(Boolean).join(" / ") }),
    metin: [(o.aciklama || o.baslik).trim(), o.onem?.trim()].filter(Boolean).join("\n\n"),
    tur: o.etiketler.includes("ekonomi") ? "ekonomi" : "haber",
    bicimler,
    ...(paketBasligi && { paketBasligi }),
    muhabirler,
    ...(!muhabirler.length && o.ekip.some((e) => e.gorev === "muhabir" && e.tbc) && { muhabirTbc: true as const }),
    ...(teams.length && { teams }),
    ...(notlar.length && { not: notlar.join("\n") }),
  };
}

/* Olayın görevlendirmesi muhabir hareketi olur: ekipteki her kayıtlı kişiye, gidişten dönüşe. */
export const olayHareketleri = (o: AylikOlay): { kisiId: string; baslangic: string; bitis: string }[] => {
  const bas = o.gorev?.gidis || o.gorev?.donus;
  if (!bas) return [];
  const bit = o.gorev?.donus && o.gorev.donus > bas ? o.gorev.donus : bas;
  return [...new Set(o.ekip.filter((e) => e.kisiId).map((e) => e.kisiId!))].map((kisiId) => ({ kisiId, baslangic: bas, bitis: bit }));
};
