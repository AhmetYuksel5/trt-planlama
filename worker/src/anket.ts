/*
 * Girişsiz anket (kullanıcı: claude.ai'deki ret gerekçeleri anketi giriş istiyor, insanları yorar; bağlantıyı
 * alan doğrudan girsin). Sayfa plannersflow.net/anket/ret.html; oylar kapının KV'sinde, kişi başına ayrı
 * anahtar (aynı anda oy verenler birbirini ezmesin). Kişi tarayıcısında üretilen kimlikle kendi oyunu değiştirir;
 * ad kişinin yazdığı (giriş yok, doğrulanmaz). Gerekçe kimlikleri sabit listeden; sınırlar kötüye kullanıma karşı.
 */
export interface AnketKV {
  get(k: string): Promise<string | null>;
  put(k: string, v: string): Promise<void>;
  list?(o: { prefix: string; cursor?: string }): Promise<{ keys: { name: string }[]; list_complete: boolean; cursor?: string }>;
}

export const RET_ANKETI = ["haberDegeri", "yeniGelisme", "guncellik", "izleyici", "yerel", "tekrar", "belirsiz", "denge", "duzenleyen", "gorsel", "olcek", "zamanlama", "oncelik", "benzer", "verildi", "icerden", "masraf", "politika", "diger"] as const;
const ONEK = "anket:ret:v:";
const EN_COK_KISI = 500;
/*
 * Anketten gelen öneriler (kullanıcı: notlara yazılan yeni gerekçeler de oylamaya girsin; notların çoğu öneri
 * değil, bu yüzden ayrı "Yeni gerekçe öner" kutusu): her öneri ayrı anahtarda, yazılınca herkesin oyuna açılır.
 * Önerilere oy isteğe bağlı (ana listedeki gibi zorunlu değil).
 */
const ONERI_ONEKI = "anket:ret:o:";
const EN_COK_ONERI = 40;

export interface AnketOyu {
  ad: string;
  secim: Record<string, "kal" | "cik">;
  not: string;
  zaman: number;
  /** Anketten gelen önerilere oy (öneri kimliği → seçim); isteğe bağlı. */
  osecim?: Record<string, "kal" | "cik">;
}

export interface AnketOnerisi {
  metin: string;
  ad: string;
  zaman: number;
}

const kimlikGecerli = (x: unknown): x is string => typeof x === "string" && /^[a-z0-9]{12,40}$/.test(x);

export const oyDenetle = (g: unknown, simdi: number): { id: string; oy: AnketOyu } | string => {
  const o = g as { id?: unknown; ad?: unknown; secim?: unknown; not?: unknown } | null;
  if (!o || !kimlikGecerli(o.id)) return "kimlik";
  const ad = typeof o.ad === "string" ? o.ad.trim().replace(/\s+/g, " ") : "";
  if (ad.length < 2 || ad.length > 60) return "ad";
  if (!o.secim || typeof o.secim !== "object") return "secim";
  const secim: Record<string, "kal" | "cik"> = {};
  for (const n of RET_ANKETI) {
    const v = (o.secim as Record<string, unknown>)[n];
    if (v !== "kal" && v !== "cik") return "secim";
    secim[n] = v;
  }
  const not = typeof o.not === "string" ? o.not.trim().slice(0, 1000) : "";
  // Önerilere oy: yalnız var olan öneriler (oyYaz denetler), kal/çık.
  const osecim: Record<string, "kal" | "cik"> = {};
  const os = (o as { osecim?: unknown }).osecim;
  if (os && typeof os === "object")
    for (const [k, v] of Object.entries(os as Record<string, unknown>)) if (/^o[a-z0-9]{6,20}$/.test(k) && (v === "kal" || v === "cik")) osecim[k] = v;
  return { id: o.id, oy: { ad, secim, not, zaman: simdi, ...(Object.keys(osecim).length && { osecim }) } };
};

/* Öneri metni: kısa, tek satır; aynısı (boşluk ve harf büyüklüğü dışında) varsa yenisi açılmaz. */
const oneriMetni = (x: unknown) => (typeof x === "string" ? x.trim().replace(/\s+/g, " ") : "");
const esMetin = (x: string) => x.toLocaleLowerCase("tr").replace(/[\s.،,؛;:!?«»"'()-]+/g, "");

const anahtarlar = async (kv: AnketKV, onek = ONEK): Promise<string[]> => {
  if (!kv.list) return [];
  const l: string[] = [];
  let cursor: string | undefined;
  do {
    const r = await kv.list({ prefix: onek, cursor });
    l.push(...r.keys.map((k) => k.name));
    cursor = r.list_complete ? undefined : r.cursor;
  } while (cursor && l.length < EN_COK_KISI + 50);
  return l;
};

const onerileriOku = async (kv: AnketKV) => {
  const l = await anahtarlar(kv, ONERI_ONEKI);
  return (await Promise.all(l.map(async (k) => ({ id: k.slice(ONERI_ONEKI.length), v: await kv.get(k) }))))
    .map(({ id, v }) => {
      try {
        return { id, ...(JSON.parse(v ?? "") as AnketOnerisi) };
      } catch {
        return null;
      }
    })
    .filter((x): x is AnketOnerisi & { id: string } => !!x)
    .sort((a, b) => a.zaman - b.zaman);
};

/** Bütün oylar: kimlikler dışarı verilmez (kişinin kendi oyunu bulması için yalnız kendi kimliği eşleşir). */
export const oylariOku = async (kv: AnketKV, benim?: string) => {
  const l = await anahtarlar(kv, ONEK);
  const oylar = (await Promise.all(l.map(async (k) => ({ k, v: await kv.get(k) }))))
    .map(({ k, v }) => {
      try {
        const oy = JSON.parse(v ?? "") as AnketOyu;
        return { ...oy, benim: !!benim && k === ONEK + benim };
      } catch {
        return null;
      }
    })
    .filter((x): x is AnketOyu & { benim: boolean } => !!x)
    .sort((a, b) => a.zaman - b.zaman);
  return { oylar, oneriler: await onerileriOku(kv) };
};

/*
 * Yeni öneri (oyla birlikte ya da tek başına: oy vermeden de önerilebilir, `secim` yoksa yalnız öneri yazılır).
 * Öneren kendi önerisine "kalsın" sayılır. Kimlik sunucuda üretilir.
 */
const oneriYaz = async (kv: AnketKV, metin: string, ad: string, simdi: number): Promise<{ id: string } | { hata: string }> => {
  if (metin.length < 3 || metin.length > 160) return { hata: "oneri" };
  const var_ = await onerileriOku(kv);
  const ayni = var_.find((x) => esMetin(x.metin) === esMetin(metin));
  if (ayni) return { id: ayni.id };
  if (var_.length >= EN_COK_ONERI) return { hata: "oneriDolu" };
  const id = "o" + simdi.toString(36) + Math.random().toString(36).slice(2, 6);
  await kv.put(ONERI_ONEKI + id, JSON.stringify({ metin, ad, zaman: simdi } satisfies AnketOnerisi));
  return { id };
};

export const oyYaz = async (kv: AnketKV, g: unknown, simdi: number): Promise<{ tamam: true; oneri?: string } | { hata: string }> => {
  const o = g as { id?: unknown; ad?: unknown; secim?: unknown; oneri?: unknown } | null;
  const metin = oneriMetni(o?.oneri);
  // Yalnız öneri: oy yok, ad ve kimlik yine gerekli.
  if (metin && o && o.secim === undefined) {
    if (!kimlikGecerli(o.id)) return { hata: "kimlik" };
    const ad = typeof o.ad === "string" ? o.ad.trim().replace(/\s+/g, " ") : "";
    if (ad.length < 2 || ad.length > 60) return { hata: "ad" };
    const r = await oneriYaz(kv, metin, ad, simdi);
    return "hata" in r ? r : { tamam: true, oneri: r.id };
  }
  const d = oyDenetle(g, simdi);
  if (typeof d === "string") return { hata: d };
  const var_ = await kv.get(ONEK + d.id);
  if (!var_ && (await anahtarlar(kv)).length >= EN_COK_KISI) return { hata: "dolu" };
  let yeni: string | undefined;
  if (metin) {
    const r = await oneriYaz(kv, metin, d.oy.ad, simdi);
    if ("hata" in r) return r;
    yeni = r.id;
  }
  const gecerli = new Set((await onerileriOku(kv)).map((x) => x.id));
  const osecim = Object.fromEntries(Object.entries({ ...d.oy.osecim, ...(yeni && { [yeni]: "kal" as const }) }).filter(([k]) => gecerli.has(k)));
  const oy: AnketOyu = { ad: d.oy.ad, secim: d.oy.secim, not: d.oy.not, zaman: d.oy.zaman, ...(Object.keys(osecim).length && { osecim }) };
  await kv.put(ONEK + d.id, JSON.stringify(oy));
  return { tamam: true, ...(yeni && { oneri: yeni }) };
};
