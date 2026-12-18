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

export interface AnketOyu {
  ad: string;
  secim: Record<string, "kal" | "cik">;
  not: string;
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
  return { id: o.id, oy: { ad, secim, not, zaman: simdi } };
};

const anahtarlar = async (kv: AnketKV): Promise<string[]> => {
  if (!kv.list) return [];
  const l: string[] = [];
  let cursor: string | undefined;
  do {
    const r = await kv.list({ prefix: ONEK, cursor });
    l.push(...r.keys.map((k) => k.name));
    cursor = r.list_complete ? undefined : r.cursor;
  } while (cursor && l.length < EN_COK_KISI + 50);
  return l;
};

/** Bütün oylar: kimlikler dışarı verilmez (kişinin kendi oyunu bulması için yalnız kendi kimliği eşleşir). */
export const oylariOku = async (kv: AnketKV, benim?: string) => {
  const l = await anahtarlar(kv);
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
  return { oylar };
};

export const oyYaz = async (kv: AnketKV, g: unknown, simdi: number): Promise<{ tamam: true } | { hata: string }> => {
  const d = oyDenetle(g, simdi);
  if (typeof d === "string") return { hata: d };
  const var_ = await kv.get(ONEK + d.id);
  if (!var_ && (await anahtarlar(kv)).length >= EN_COK_KISI) return { hata: "dolu" };
  await kv.put(ONEK + d.id, JSON.stringify(d.oy));
  return { tamam: true };
};
