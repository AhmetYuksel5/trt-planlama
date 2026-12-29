import { icerir, normal } from "./gundem";
import { iso2Ulkesi, type BulunanKonum, type OkunanYer } from "./haritaYeri";
import { ULKE_HARITA, adliYer, km, mekanBul, metinTuru, metinYeri, ulkeYeri, type HaritaOlayi, type Konum, type SahneOgesi, type Yer } from "./harita";
import type { Durum, Ulke } from "./veri";
import { metin } from "./dil";

/*
 * Sahnenin odağı (harita.md › Toplantı sahnesi): maddenin haritada ineceği yer. Kullanıcı: "Berlin içine zoom
 * yapsın, haberin olduğu yere zoom yapsın". Metinde mekân (havalimanı, meydan, mahalle...) geçiyorsa oraya,
 * geçmiyorsa şehrin merkezine; tahmini nokta gösterilmez.
 *
 * Konumu kayıtta olmayan yer (kayda eklenen şehir, "YER /" başında listede olmayan ad, mekân) OpenStreetMap'in
 * ad aramasından (Nominatim). Kullanım kuralı: https://operations.osmfoundation.org/policies/nominatim/ —
 * saniyede en çok bir istek, sonuç saklanır, kaynak yazılır, toplu arama yok. Bu yüzden istekler sıraya girer,
 * yalnız gösterilen ve sıradaki madde aranır. Dışarı yalnız yerin adı gider, planın metni asla.
 */
export type OdakDuzeyi = "mekan" | "sehir" | "bolge" | "ulke";
export interface Odak {
  konum: Konum;
  duzey: OdakDuzeyi;
  /** Haritada ve görselin altında yazan ad (Arapça içerik). */
  ad: string;
  /** Görsel aramasının adı (Commons dosya adları çoğunlukla Latin harfli). */
  en?: string;
  /** Yerin içinde olduğu şehir: mekânın görseli bulunmazsa şehrinki. */
  sehirEn?: string;
  /** Adı başka anlama da gelen şehirde (Hama) aramayı yerinde tutar. */
  ulkeEn?: string;
  iso?: string;
}

/* Haberde ad olarak geçen ama şehir olmayan yer: sokağa inince boş çöl görünür. */
const BOLGELER = new Set(["darfur"]);

const MEKAN = ["مطار", "ميناء", "معبر", "مخيم", "حي", "ميدان", "ساحة", "شارع", "جسر", "مستشفى", "جامعة", "ملعب", "قصر", "محطة", "سجن", "ضاحية", "جزيرة", "مسجد", "كنيسة", "سوق", "بوابة"].map(normal);
const DURAK = new Set(["في", "من", "الي", "علي", "عن", "بعد", "قبل", "مع", "بين", "خلال", "وسط", "حول", "الذي", "التي", "ان", "او", "ثم", "هذا", "هذه"].map(normal));

/** Metindeki mekân adları: "مطار بيروت الدولي يستأنف" → ["مطار بيروت الدولي", "مطار بيروت"]. Uzun ad önce. */
export const mekanAdaylari = (m: string): string[] => {
  const s = m.replace(/[^\p{L}\p{N}\p{M}\s]+/gu, " | ").split(/\s+/).filter(Boolean);
  for (let i = 0; i < s.length - 1; i++) {
    const w = normal(s[i]).replace(/^[وبلف]?(?=مطار|ميناء|معبر|مخيم|حي$|ميدان|ساح|شارع|جسر|مستشفي|جامع|ملعب|قصر|محط|سجن|ضاحي|جزير|مسجد|كنيس|سوق|بواب)/, "");
    const yalin = MEKAN.find((x) => x === w);
    if (!yalin) continue;
    const ek: string[] = [];
    for (const k of s.slice(i + 1, i + 3)) {
      if (k === "|" || DURAK.has(normal(k))) break;
      ek.push(k);
    }
    if (!ek.length) continue;
    // Öneki ayıklanmış ad aranır ("بمطار بيروت" → "مطار بيروت").
    const bas = s[i].slice(Math.max(0, normal(s[i]).length - w.length));
    return ek.map((_, n) => [bas, ...ek.slice(0, ek.length - n)].join(" "));
  }
  return [];
};

interface Bulunan {
  konum: Konum;
  ad: string;
  en?: string;
  /** Ülkesi (ISO, iki harf); yalnız adres istenen aramada. */
  iso?: string;
}
const ANAHTAR = "trt-planlama-sahne-yer";
const ARAMA = "https://nominatim.openstreetmap.org/search";
let kayitli: Record<string, Bulunan | null> | null = null;
const onbellek = () => {
  if (kayitli) return kayitli;
  try {
    kayitli = JSON.parse(localStorage.getItem(ANAHTAR) ?? "{}");
  } catch {
    /* depolama kapalı: yalnız bu oturumda */
  }
  return (kayitli ??= {});
};
const suren = new Map<string, Promise<Bulunan | null>>();
let sira: Promise<unknown> = Promise.resolve();

interface NominatimYeri {
  lat: string;
  lon: string;
  name?: string;
  category?: string;
  address?: { country_code?: string };
  /** güney, kuzey, batı, doğu */
  boundingbox?: string[];
  namedetails?: Record<string, string> | null;
}

/* Tek istek, sıradan ve saniyede bir (kullanım kuralı). Ağ hatasında null. */
const sor = (q: Record<string, string>): Promise<NominatimYeri[] | null> => {
  const is = sira.then(async () => {
    try {
      const r = await fetch(`${ARAMA}?${new URLSearchParams({ format: "jsonv2", limit: "3", namedetails: "1", "accept-language": "ar", ...q })}`, { signal: AbortSignal.timeout(6000) });
      return r.ok ? ((await r.json()) as NominatimYeri[]) : null;
    } catch {
      return null;
    }
  });
  sira = is.then(() => new Promise((t) => setTimeout(t, 1100)));
  return is;
};

/* Bir ad aranır; `uygun` sonucu süzer. Ağ hatası saklanmaz (sonra yeniden denenir), "yok" saklanır. */
const ara = (anahtar: string, q: Record<string, string>, uygun: (y: NominatimYeri) => boolean): Promise<Bulunan | null> => {
  const o = onbellek();
  if (anahtar in o) return Promise.resolve(o[anahtar]);
  const var_ = suren.get(anahtar);
  if (var_) return var_;
  const is = sor(q).then((l) => {
    suren.delete(anahtar);
    if (!l) return null;
    const y = l.find(uygun);
    const iso = y?.address?.country_code;
    const b = y ? { konum: [+y.lon, +y.lat] as Konum, ad: y.namedetails?.["name:ar"] ?? y.name ?? q.q, ...(y.namedetails?.["name:en"] && { en: y.namedetails["name:en"] }), ...(iso && { iso }) } : null;
    o[anahtar] = b;
    try {
      localStorage.setItem(ANAHTAR, JSON.stringify(o));
    } catch {
      /* dolu ya da kapalı depolama: aramayı bozmasın */
    }
    return b;
  });
  suren.set(anahtar, is);
  return is;
};

/* Şehrin çevresinde mekân adı. Arama gevşek eşleşiyor: adında aranan söz geçmeyen sonuç başka bir yer. */
const sehirdeAra = (aday: string, [lo, la]: Konum, uzaklik = 45) => {
  const soz = normal(aday).split(/\s+/).slice(1);
  return ara(
    `m:${lo.toFixed(1)},${la.toFixed(1)}:${normal(aday)}`,
    { q: aday, bounded: "1", viewbox: [lo - 0.4, la + 0.4, lo + 0.4, la - 0.4].map((n) => n.toFixed(2)).join(",") },
    (y) => km([lo, la], [+y.lon, +y.lat]) < uzaklik && soz.every((s) => icerir(normal(`${y.name ?? ""} ${Object.values(y.namedetails ?? {}).join(" ")}`), s)),
  );
};

/* "بلدة عيترون", "قرية …": şehri yazılmamış haberde köyün kendisi; ülkesinde aranır. */
const KOY = /(?:^|\s)[وبلف]?(?:ال)?(?:بلده|قريه|مدينه|قضاء)\s+/;
const koyAdi = (m: string): string | undefined => {
  const s = m.replace(/[^\p{L}\p{N}\p{M}\s]+/gu, " | ").split(/\s+/).filter(Boolean);
  const i = s.findIndex((x) => KOY.test(`${normal(x)} `));
  const ad = i >= 0 ? s[i + 1] : undefined;
  return ad && ad !== "|" && !DURAK.has(normal(ad)) && ad.length > 2 ? ad : undefined;
};
/* İngilizce başlıkta mekân: "Shifa Hospital", "Republic Square". */
const EN_MEKAN = /\b((?:[A-Z][\w'’-]+\s+){1,3})(Square|Hospital|Airport|Port|University|Stadium|Camp|Mosque|Church|Bridge|Prison|Crossing|Park)\b/;

/**
 * Dünya masasında olayın mekânı, hazır listede yoksa: başlığındaki mekân ya da köy adı bir kez aranır, sonuç
 * (bulunamayan da) saklanır. Dışarı yalnız yerin adı gider.
 */
export const olayMekani = async (o: HaritaOlayi): Promise<Yer | undefined> => {
  for (const { baslik } of o.olay.haberler.slice(0, 3)) {
    if (o.yer && !o.yer.yaklasik) {
      const adaylar = [...mekanAdaylari(baslik), ...(EN_MEKAN.exec(baslik)?.[0] ? [EN_MEKAN.exec(baslik)![0]] : [])];
      for (const aday of adaylar) {
        const b = await sehirdeAra(aday, o.yer.konum);
        if (b) return { anahtar: `n:${b.konum.map((x) => x.toFixed(3)).join(",")}`, ad: { ar: b.ad, tr: b.ad, en: b.en ?? b.ad }, konum: b.konum, ulke: o.ulke, icinde: o.yer };
      }
    } else if (!o.yer && o.ulke) {
      const koy = koyAdi(baslik);
      const ulke = metin(`u_${o.ulke}`, "en");
      const b = koy && (await ara(`k:${o.ulke}:${normal(koy)}`, { q: `${koy}, ${ulke}`, featureType: "settlement" }, (y) => icerir(normal(`${y.name ?? ""} ${Object.values(y.namedetails ?? {}).join(" ")}`), normal(koy))));
      if (b) return { anahtar: `n:${b.konum.map((x) => x.toFixed(3)).join(",")}`, ad: { ar: koy, tr: b.en ?? koy, en: b.en ?? koy }, konum: b.konum, ulke: o.ulke };
    }
  }
  return undefined;
};

/** Haritadaki arama kutusu: yazılan ad, dünyanın her yerinde. */
export const mekanAra = async (q: string): Promise<{ ad: string; konum: Konum; ulke?: Ulke } | null> => {
  const b = await ara(`a2:${normal(q)}`, { q, addressdetails: "1" }, () => true);
  return b && { ad: b.ad, konum: b.konum, ulke: iso2Ulkesi(b.iso) };
};

/* --- Haberden okunan yerin konumu (haritaYeri.ts) --- */

/* Latin yazımda sesli harf ve ek oynuyor ("Ayta ash Shab", "Aita al-Shaab"): sessizlerin iskeletine bakılır. */
const iskelet = (x: string) => x.toLowerCase().normalize("NFKD").replace(/\b(?:al|el|ash|esh|as|es|an|en|ad|ed|ar|er|at|et)\b[-\s]*/g, "").replace(/[^a-z]/g, "").replace(/[aeiouyhw]/g, "").replace(/(.)\1+/g, "$1").replace(/q/g, "k");
const adiTutar = (y: NominatimYeri, ad: string) => {
  const adlar = [y.name ?? "", ...Object.values(y.namedetails ?? {})];
  if (/[\u0600-\u06ff]/.test(ad)) {
    // "ال" eki yazılıp yazılmayabilir.
    const soz = normal(ad).split(" ").filter((w) => w.length > 1).map((w) => w.replace(/^ال/, ""));
    return adlar.some((a) => { const n = ` ${normal(a)} `; return soz.every((w) => n.includes(` ${w} `) || n.includes(` ال${w} `)); });
  }
  const i = iskelet(ad);
  return i.length > 1 && adlar.some((a) => /[a-z]/i.test(a) && iskelet(a).includes(i));
};
const EN_AZ_CAP = 12;
const kutuCapi = (y: NominatimYeri) => {
  const [g, k, b, d] = (y.boundingbox ?? []).map(Number);
  return [g, k, b, d].every(Number.isFinite) ? km([b, g], [d, k]) / 2 : 0;
};
const sikistir = (n: number, en: number, cok: number) => Math.round(Math.min(cok, Math.max(en, n)));

/**
 * Okunan adın konumu: ülkesinde aranır, aynı adlı birkaç yer varsa şehrine ya da bölgesine en yakını. Bulunamazsa
 * şehrinin (o da yoksa bölgesinin) çevresi, geniş daireyle. null: servis yanıt vermedi, sonra yeniden aransın.
 */
export const okunanKonumu = async (o: OkunanYer): Promise<BulunanKonum | null> => {
  // Kudüs ve çevresi OpenStreetMap'te iki kodla geçiyor.
  const ulke: Record<string, string> = o.iso ? { countrycodes: o.iso === "PS" || o.iso === "IL" ? "ps,il" : o.iso.toLowerCase() } : {};
  if (o.tur === "ulke") {
    const l = await sor({ q: new Intl.DisplayNames("en", { type: "region" }).of(o.iso!) ?? o.iso!, featureType: "country" });
    return l && (l[0] ? { k: [+l[0].lon, +l[0].lat], cap: sikistir(kutuCapi(l[0]), 80, 300) } : {});
  }
  let merkez: { k: Konum; sinir: number; cap: number } | undefined;
  if (o.sehir && normal(o.sehir) !== normal(o.en ?? "")) {
    const y = adliYer([o.sehir], iso2Ulkesi(o.iso), !!o.iso);
    const l = y ? undefined : await sor({ q: o.sehir, ...ulke, featureType: "settlement" });
    if (l === null) return null;
    const k = y?.konum ?? (l?.[0] && ([+l[0].lon, +l[0].lat] as Konum));
    if (k) merkez = { k, sinir: o.tur === "mekan" || o.tur === "mahalle" ? 45 : 90, cap: EN_AZ_CAP };
  }
  if (!merkez && o.bolge && normal(o.bolge) !== normal(o.en ?? "")) {
    const l = await sor({ q: o.bolge, ...ulke });
    if (!l) return null;
    const b = l.find((y) => y.category === "boundary" || y.category === "place");
    if (b) merkez = { k: [+b.lon, +b.lat], sinir: Math.max(60, kutuCapi(b) * 1.3), cap: sikistir(kutuCapi(b), 25, 200) };
  }
  const yakin: Record<string, string> = merkez ? { viewbox: [merkez.k[0] - 1, merkez.k[1] + 1, merkez.k[0] + 1, merkez.k[1] - 1].map((n) => n.toFixed(2)).join(",") } : {};
  for (const ad of [...new Set([o.ar, o.en].filter((x): x is string => !!x))]) {
    const l = await sor({ q: ad, ...ulke, ...yakin, limit: "8" });
    if (!l) return null;
    const uygun = l
      .filter((y) => adiTutar(y, ad) && (o.tur === "mekan" || y.category === "place" || y.category === "boundary" || (o.tur === "bolge" && y.category === "natural")))
      .map((y) => ({ y, k: [+y.lon, +y.lat] as Konum, uzak: merkez ? km(merkez.k, [+y.lon, +y.lat]) : 0 }))
      .filter((x) => !merkez || x.uzak <= merkez.sinir)
      .sort((a, b) => a.uzak - b.uzak);
    if (uygun[0]) return { k: uygun[0].k, ...(o.tur === "bolge" && { cap: sikistir(kutuCapi(uygun[0].y), 15, 300) }) };
  }
  return merkez ? { k: merkez.k, cap: merkez.cap } : {};
};

/** Kayıttan bilinen odak: hemen gösterilir, arama beklenmez. */
export const kayittakiOdak = (o: SahneOgesi): Odak | undefined => {
  const y = o.yer;
  if (!y) return undefined;
  return { konum: y.konum, duzey: y.yaklasik ? "ulke" : BOLGELER.has(y.anahtar) ? "bolge" : "sehir", ad: y.ad.ar, en: y.yaklasik ? undefined : y.ad.en, ...(y.ulke && { ulkeEn: metin(`u_${y.ulke}`, "en"), iso: ULKE_HARITA[y.ulke].iso }) };
};

/* Yazılan yerin içindeki ülke adı ("جنوب لبنان" → Lübnan). */
const yazilanUlke = (m: string): Ulke | undefined => {
  const n = normal(m);
  return (Object.keys(ULKE_HARITA) as Ulke[]).find((u) => icerir(n, normal(metin(`u_${u}`, "ar"))));
};

/** Aramayla kesinleşen odak; bulunmayan yerde kayıttaki kalır. */
export const odakBul = async (o: SahneOgesi, d: Pick<Durum, "sehirler">): Promise<Odak | undefined> => {
  let odak = kayittakiOdak(o);
  if (o.tur === "baslik") return odak;
  const yazilan = o.gelisme?.yer?.split(/[،,/-]/)[0].trim();
  const listede = yazilan ? metinYeri(o.gelisme?.yer, d) : undefined;
  if (yazilan && !listede) {
    const b = await ara(`s:${normal(yazilan)}`, { q: yazilan, featureType: "city" }, () => true);
    if (b) odak = { ...b, duzey: "sehir", ad: yazilan };
    else {
      // Şehir değil ("جنوب لبنان" bir bölge): türsüz ad aramasıyla bölge düzeyinde.
      const bolge = await ara(`b:${normal(yazilan)}`, { q: yazilan }, () => true);
      // Dosyanın yerine düşmek başka ülkeyi gösterirdi (Tahran dosyasında "جنوب لبنان"): yazılandaki ülke, o da yoksa yer yok.
      const u = yazilanUlke(yazilan);
      odak = bolge
        ? { konum: bolge.konum, duzey: "bolge", ad: yazilan, ...(u && { ulkeEn: metin(`u_${u}`, "en"), iso: ULKE_HARITA[u].iso }) }
        : u
          ? { konum: ulkeYeri(u).konum, duzey: "ulke", ad: metin(`u_${u}`, "ar"), iso: ULKE_HARITA[u].iso }
          : undefined;
    }
  } else if (o.yer?.sehir && o.yer.yaklasik && o.yer.ulke) {
    const { ad, ulke } = o.yer;
    const b = await ara(`s:${ulke}:${normal(ad.ar)}`, { q: `${ad.en}, ${metin(`u_${ulke}`, "en")}`, featureType: "city" }, () => true);
    if (b) odak = { konum: b.konum, duzey: "sehir", ad: ad.ar, en: b.en ?? ad.en, ulkeEn: odak?.ulkeEn, iso: odak?.iso };
  }
  if (odak?.duzey !== "sehir") return odak;
  const sehir = odak;
  // Önce hazır liste (mekanlar.ts): aramasız ve gözden geçirilmiş.
  const hazir = o.yer && mekanBul(normal(o.baslik), o.yer);
  if (hazir) return { konum: hazir.konum, duzey: "mekan", ad: hazir.ad.ar, en: hazir.ad.en, sehirEn: sehir.en, ulkeEn: sehir.ulkeEn, iso: sehir.iso };
  for (const aday of mekanAdaylari(o.baslik)) {
    const b = await sehirdeAra(aday, sehir.konum);
    if (b) return { konum: b.konum, duzey: "mekan", ad: aday, en: b.en, sehirEn: sehir.en, ulkeEn: sehir.ulkeEn, iso: sehir.iso };
  }
  return sehir;
};

/* --- Arşiv görseli (Wikimedia Commons) --- */

export interface ArsivGorseli {
  adres: string;
  sayfa: string;
  yil?: string;
  kisi?: string;
  lisans?: string;
}

/* Başlıktaki faaliyetin arşivdeki karşılığı. Çatışma, afet ve insani olay yok: eski bir fotoğraf o olay sanılır. */
const FAALIYET: [string, string][] = [
  ["مظاهرة", "protest"], ["مظاهرات", "protest"], ["احتجاج", "protest"], ["احتجاجات", "protest"], ["انتخابات", "election"], ["البرلمان", "parliament"],
  ["مؤتمر", "conference"], ["قمة", "summit"], ["مهرجان", "festival"], ["معرض", "exhibition"], ["مطار", "airport"], ["ميناء", "port"], ["جامعة", "university"], ["ملعب", "stadium"],
];
export const faaliyetSozu = (baslik: string): string | undefined => {
  if (["catisma", "afet", "insani"].includes(metinTuru(baslik))) return undefined;
  const n = normal(baslik);
  return FAALIYET.find(([a]) => icerir(n, a))?.[1];
};

const sozVar = (m: string, s: string) => new RegExp(`(^|[^\\p{L}])${s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[^\\p{L}])`, "iu").test(m);
/* Harita, bayrak, arma, tarama belge ve takım fotoğrafı yeri göstermez. */
const ELENEN = /\b(map|flag|coat of arms|seal|logo|locator|plan|diagram|stamp|coin|portrait|poster|painting|engraving|drawing|basketball|football|marathon|nasa|iss\d*)\b/i;

const metinYap = (h?: string) => (h ? (new DOMParser().parseFromString(h, "text/html").body.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 60) : undefined);
const aramalar = new Map<string, Promise<ArsivGorseli[]>>();

const commons = (ad: string, konu: string): Promise<ArsivGorseli[]> => {
  const k = `${ad}|${konu}`;
  let is = aramalar.get(k);
  if (is) return is;
  is = fetch(
    `https://commons.wikimedia.org/w/api.php?${new URLSearchParams({
      action: "query", format: "json", formatversion: "2", origin: "*", generator: "search", gsrnamespace: "6", gsrlimit: "20",
      gsrsearch: `filetype:bitmap intitle:"${ad.replace(/"/g, "")}" ${konu}`.trim(),
      prop: "imageinfo", iiprop: "url|size|mime|extmetadata", iiurlwidth: "960", iiextmetadatafilter: "Artist|LicenseShortName|DateTimeOriginal",
    })}`,
    { signal: AbortSignal.timeout(8000) },
  )
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .then((j) => {
      type Bilgi = { thumburl?: string; descriptionurl: string; width: number; height: number; mime: string; extmetadata?: Record<string, { value: string }> };
      const l = ((j.query?.pages ?? []) as { title: string; index: number; imageinfo?: Bilgi[] }[]).sort((a, b) => a.index - b.index);
      return l.flatMap(({ title, imageinfo }) => {
        const b = imageinfo?.[0];
        const oran = b ? b.width / b.height : 0;
        if (!b?.thumburl?.startsWith("https://") || b.mime !== "image/jpeg" || b.width < 1000 || oran < 1.2 || oran > 2.6 || ELENEN.test(title)) return [];
        if (!sozVar(title, ad) || (FAALIYET.some(([, e]) => e === konu) && !sozVar(title, konu))) return [];
        const yil = b.extmetadata?.DateTimeOriginal?.value.match(/\b(1[89]|20)\d\d\b/)?.[0];
        return [{ adres: b.thumburl, sayfa: b.descriptionurl, yil, kisi: metinYap(b.extmetadata?.Artist?.value), lisans: b.extmetadata?.LicenseShortName?.value }];
      });
    })
    .catch(() => {
      aramalar.delete(k);
      return [];
    });
  aramalar.set(k, is);
  return is;
};

/** Yerin ve faaliyetin arşiv görselleri, en belirliden genele: mekân, şehirdeki faaliyet, şehrin görünümü. */
export const arsivGorselleri = async (odak: Odak | undefined, baslik: string): Promise<ArsivGorseli[]> => {
  if (!odak || (odak.duzey !== "mekan" && odak.duzey !== "sehir")) return [];
  const sehir = odak.duzey === "mekan" ? odak.sehirEn : odak.en;
  const konu = faaliyetSozu(baslik);
  const l = (await Promise.all([
    odak.duzey === "mekan" && odak.en ? commons(odak.en, "") : [],
    sehir && konu ? commons(sehir, konu) : [],
    sehir ? commons(sehir, "skyline") : [],
  ])).flat();
  const tek = [...new Map(l.map((x) => [x.adres, x])).values()].slice(0, 12);
  return tek.length || !sehir ? tek : (await commons(sehir, odak.ulkeEn ?? "")).slice(0, 12);
};
