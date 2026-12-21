/*
 * WeTransfer önizlemesi (kullanıcı: WeTransfer'le gelen videoların da önizlemesi olsun). WeTransfer'in
 * herkese açık bir önizleme yolu yok, sayfası da gömülmüyor; tarayıcı WeTransfer'e doğrudan istek
 * atamıyor (köken izni yok). Kapı, WeTransfer'in kendi indirme sayfasının kullandığı iki isteği yapıyor:
 * - prepare-download: aktarımın dosyaları (ad, boyut) ve son günü,
 * - download (tek dosya): geçici doğrudan indirme adresi.
 * Dosyanın kendisi kapıdan geçmez, saklanmaz: tarayıcı videoyu bu adresten WeTransfer'in sunucusundan
 * oynatır. Resmî bir hizmet değil; WeTransfer değiştirirse hata döner, kart eskisi gibi "Aç"la kalır.
 * Yalnız wetransfer.com ve we.tl adreslerine gidilir (kapı başka adrese istek attırılamaz).
 */

export interface AktarimDosyasi {
  id: string;
  ad: string;
  boyut?: number;
  /** WeTransfer'in kendi önizleme bilgisi (`previewable`); ham MXF'de false. */
  onizlenir?: boolean;
}
export interface AktarimBilgisi {
  dosyalar: AktarimDosyasi[];
  /** ISO zaman; WeTransfer'in verdiği son gün. */
  sonGun?: string;
  /** SwissTransfer'de bağlantının kalan indirme hakkı (gönderen belirliyor). */
  kalanHak?: number;
}
export type AktarimHata = { hata: "girdi" | "yok" | "servis" | "hak"; ayrinti?: string };

const API = "https://wetransfer.com/api/v4/transfers";
const TARAYICI = "Mozilla/5.0 (compatible; Plannersflow/1.0; +https://plannersflow.net)";

/* Kapının kabul ettiği adres: https, yalnız WeTransfer (kullanıcının kendi alt alanı da: firma.wetransfer.com). */
export const weTransferAdresi = (x: unknown): URL | null => {
  if (typeof x !== "string" || x.length > 600) return null;
  try {
    const u = new URL(x);
    const h = u.hostname.toLowerCase();
    if (u.protocol !== "https:") return null;
    return h === "we.tl" || h === "wetransfer.com" || h.endsWith(".wetransfer.com") ? u : null;
  } catch {
    return null;
  }
};

/*
 * SwissTransfer (kullanıcı: SwissTransfer'le gelen video da oynasın). WeTransfer gibi açık önizleme yolu
 * yok; kapı SwissTransfer'in kendi indirme sayfasının isteğiyle (isPasswordValid) dosyaları, son günü ve
 * kalan indirme hakkını alıyor. Her izleme haktan düşebilir, hak biterse Newsdesk dosyayı indiremez:
 * kalan hak HAK_ESIGI ve altındaysa oynatma adresi verilmez (kullanıcı: kalan hak varsa oynatsın).
 * Şifreli bağlantı açılmaz. Yalnız swisstransfer.com'a gidilir.
 */
export const HAK_ESIGI = 20;
const ST_KOK = "https://www.swisstransfer.com";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/* "/d/<bağlantı>" ya da "/dl/<bağlantı>"; bağlantı kimliği UUID. */
export const swissBaglantisi = (x: unknown): string | null => {
  if (typeof x !== "string" || x.length > 600) return null;
  try {
    const u = new URL(x);
    const h = u.hostname.toLowerCase();
    if (u.protocol !== "https:" || (h !== "swisstransfer.com" && h !== "www.swisstransfer.com")) return null;
    const p = u.pathname.split("/").filter(Boolean);
    return (p[0] === "d" || p[0] === "dl") && p.length === 2 && UUID.test(p[1]) ? p[1].toLowerCase() : null;
  } catch {
    return null;
  }
};

/* SwissTransfer'in yanıtı: sürüme göre çıplak ya da {data: …}. */
export const swissOku = (j: Record<string, unknown> | null): AktarimBilgisi | AktarimHata => {
  const d = (j && typeof j.data === "object" && j.data ? j.data : j) as Record<string, unknown> | null;
  const c = d?.container as Record<string, unknown> | undefined;
  if (!c || !Array.isArray(c.files)) return { hata: "servis", ayrinti: "bicim" };
  if (c.needPassword) return { hata: "yok", ayrinti: "sifre" };
  const sonGun = typeof d?.expiredDate === "string" ? d.expiredDate : undefined;
  if (sonGun && Date.parse(sonGun) < Date.now()) return { hata: "yok" };
  const kalanHak = typeof d?.downloadCounterCredit === "number" ? d.downloadCounterCredit : undefined;
  const dosyalar = (c.files as Record<string, unknown>[])
    .filter((x) => x && typeof x.UUID === "string" && UUID.test(x.UUID) && typeof x.fileName === "string" && !x.deletedDate)
    .map((x) => ({ id: (x.UUID as string).toLowerCase(), ad: (x.fileName as string).slice(0, 300), ...(typeof x.fileSizeInBytes === "number" ? { boyut: x.fileSizeInBytes } : {}) }))
    .slice(0, 200);
  return { dosyalar, ...(sonGun ? { sonGun } : {}), ...(kalanHak !== undefined ? { kalanHak } : {}) };
};

const swissBilgisi = async (link: string, f: typeof fetch): Promise<AktarimBilgisi | AktarimHata> => {
  const r = await f(`${ST_KOK}/api/isPasswordValid`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json", "user-agent": TARAYICI },
    body: JSON.stringify({ linkUUID: link, password: "" }),
    signal: AbortSignal.timeout(8000),
  });
  const j = (await r.json().catch(() => null)) as Record<string, unknown> | null;
  if (r.status !== 200) return parcaHatasi(r.status, j);
  return swissOku(j);
};

/* Kapının kabul ettiği aktarım adresi: WeTransfer ya da SwissTransfer. */
export const aktarimAdresi = (x: unknown): string | null => weTransferAdresi(x)?.toString() ?? (swissBaglantisi(x) ? new URL(x as string).toString() : null);

/*
 * Muhabir (kısıtlı kişi) kapıyı yalnız kendi paketinin videosu için kullanır (kullanıcı: muhabir kendi
 * videosunun önizlemesini görsün). Kapı açık kalsa herhangi bir WeTransfer bağlantısı kurum adına
 * çözdürülebilirdi. Paket belgesini kapı muhabirin kendi oturumuyla okuyor (Firestore kuralı başkasının
 * paketini vermiyor); burada yalnız adresin o paketin ana ya da ek video bağlantısı olduğuna bakılır.
 */
export const paketteAktarimVar = (j: string, adres: unknown): boolean => {
  const aranan = aktarimAdresi(adres);
  if (!aranan) return false;
  let p: { video?: unknown; ekVideolar?: unknown };
  try {
    p = JSON.parse(j) as typeof p;
  } catch {
    return false;
  }
  const ek = Array.isArray(p.ekVideolar) ? p.ekVideolar.map((x) => (x && typeof x === "object" ? (x as { url?: unknown }).url : undefined)) : [];
  return [p.video, ...ek].some((x) => typeof x === "string" && aktarimAdresi(x.trim()) === aranan);
};

/* "/downloads/<aktarım>/<kod>" ya da alıcılı "/downloads/<aktarım>/<alıcı>/<kod>". */
export const weTransferParcala = (u: URL): { aktarim: string; kod: string; alici?: string } | null => {
  const p = u.pathname.split("/").filter(Boolean);
  if (p[0] !== "downloads") return null;
  const ok = (s?: string) => !!s && /^[A-Za-z0-9]{4,80}$/.test(s);
  if (p.length === 3 && ok(p[1]) && ok(p[2])) return { aktarim: p[1], kod: p[2] };
  if (p.length === 4 && ok(p[1]) && ok(p[2]) && ok(p[3])) return { aktarim: p[1], alici: p[2], kod: p[3] };
  return null;
};

/* we.tl kısa bağlantısı WeTransfer'in indirme sayfasına yönlenir; yalnız varılan adres okunur. */
const coz = async (u: URL, f: typeof fetch) => {
  if (u.hostname.toLowerCase() !== "we.tl") return weTransferParcala(u);
  const r = await f(u.toString(), { headers: { "user-agent": TARAYICI }, redirect: "follow", signal: AbortSignal.timeout(8000) });
  await r.body?.cancel().catch(() => {});
  const son = weTransferAdresi(r.url);
  return son ? weTransferParcala(son) : null;
};

const istek = async (f: typeof fetch, yol: string, govde: Record<string, unknown>) => {
  const r = await f(`${API}/${yol}`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json", "user-agent": TARAYICI },
    body: JSON.stringify(govde),
    signal: AbortSignal.timeout(8000),
  });
  const j = (await r.json().catch(() => null)) as Record<string, unknown> | null;
  return { durum: r.status, j };
};

/* WeTransfer'in yanıtından dosyalar: alan adı sürüme göre "files" ya da "items" (klasör öğesi atlanır). */
export const dosyalariOku = (j: Record<string, unknown> | null): AktarimBilgisi => {
  const liste = (Array.isArray(j?.files) ? j.files : Array.isArray(j?.items) ? j.items : []) as Record<string, unknown>[];
  const dosyalar = liste
    .filter((x) => x && typeof x.id === "string" && typeof x.name === "string" && x.content_identifier !== "folder" && x.type !== "folder")
    .map((x) => ({ id: x.id as string, ad: (x.name as string).slice(0, 300), ...(typeof x.size === "number" ? { boyut: x.size } : {}), ...(typeof x.previewable === "boolean" ? { onizlenir: x.previewable } : {}) }))
    .slice(0, 200);
  const sonGun = typeof j?.expires_at === "string" ? j.expires_at : undefined;
  return { dosyalar, ...(sonGun ? { sonGun } : {}) };
};

const parcaHatasi = (durum: number, j: Record<string, unknown> | null): AktarimHata =>
  durum === 404 || durum === 410 ? { hata: "yok" } : { hata: "servis", ayrinti: `${durum} ${String(j?.message ?? "").slice(0, 120)}`.trim() };

export const aktarimBilgisi = async (adres: unknown, f: typeof fetch): Promise<AktarimBilgisi | AktarimHata> => {
  const st = swissBaglantisi(adres);
  if (st) return swissBilgisi(st, f);
  const u = weTransferAdresi(adres);
  if (!u) return { hata: "girdi" };
  const p = await coz(u, f);
  if (!p) return { hata: "yok" };
  const { durum, j } = await istek(f, `${p.aktarim}/prepare-download`, { security_hash: p.kod, ...(p.alici ? { recipient_id: p.alici } : {}) });
  if (durum !== 200) return parcaHatasi(durum, j);
  if (typeof j?.state === "string" && j.state !== "downloadable") return { hata: "yok" };
  return dosyalariOku(j);
};

/* Tek dosyanın geçici doğrudan adresi (yalnız https). */
export const aktarimBaglantisi = async (adres: unknown, dosya: unknown, f: typeof fetch): Promise<{ baglanti: string } | AktarimHata> => {
  const st = swissBaglantisi(adres);
  if (st) {
    // Hak her istekte yeniden okunur: önbellekteki listeyle eşik aşılmasın.
    if (typeof dosya !== "string" || !UUID.test(dosya)) return { hata: "girdi" };
    const b = await swissBilgisi(st, f);
    if ("hata" in b) return b;
    if (!b.dosyalar.some((x) => x.id === dosya.toLowerCase())) return { hata: "yok" };
    if (b.kalanHak !== undefined && b.kalanHak <= HAK_ESIGI) return { hata: "hak", ayrinti: String(b.kalanHak) };
    return { baglanti: `${ST_KOK}/api/download/${st}/${dosya.toLowerCase()}` };
  }
  const u = weTransferAdresi(adres);
  if (!u || typeof dosya !== "string" || !/^[A-Za-z0-9]{4,80}$/.test(dosya)) return { hata: "girdi" };
  const p = await coz(u, f);
  if (!p) return { hata: "yok" };
  const { durum, j } = await istek(f, `${p.aktarim}/download`, { security_hash: p.kod, intent: "single_file", file_ids: [dosya], ...(p.alici ? { recipient_id: p.alici } : {}) });
  if (durum !== 200) return parcaHatasi(durum, j);
  const baglanti = typeof j?.direct_link === "string" ? j.direct_link : "";
  return /^https:\/\//.test(baglanti) ? { baglanti } : { hata: "servis", ayrinti: "baglanti" };
};

/*
 * Ham videonun (MXF) önizlemesi için dosyanın bir parçası (kullanıcı: ücretsiz, yalnız önizleme):
 * tarayıcı WeTransfer'in indirme sunucusuna köken izni olmadığından doğrudan istek atamıyor; kapı
 * aralık isteğiyle (Range) en çok PARCA_SINIRI bayt getirir, saklamaz. Tarayıcı başındaki bilgi kısmı
 * ve videonun birkaç yerinden aldığı parçalarla kareleri kendisi çözer (src/mxfSerit.ts).
 */
export const PARCA_SINIRI = 4 * 1024 * 1024;
export const parcaGecerli = (bas: unknown, uzunluk: unknown): bas is number =>
  Number.isInteger(bas) && (bas as number) >= 0 && Number.isInteger(uzunluk) && (uzunluk as number) > 0 && (uzunluk as number) <= PARCA_SINIRI;

/* Geçici adres yalnız WeTransfer'in indirme sunucusundaysa kullanılır (kapı başka adrese istek attırılamaz). */
export const indirmeAdresiGecerli = (x: string) => {
  try {
    const u = new URL(x);
    return u.protocol === "https:" && (u.hostname === "download.wetransfer.com" || u.hostname.endsWith(".wetransfer.net") || u.hostname.endsWith(".wetransfer.com"));
  } catch {
    return false;
  }
};

export const aktarimParcasi = async (baglanti: string, bas: number, uzunluk: number, f: typeof fetch): Promise<Response | AktarimHata> => {
  if (!indirmeAdresiGecerli(baglanti)) return { hata: "servis", ayrinti: "adres" };
  const r = await f(baglanti, { headers: { range: `bytes=${bas}-${bas + uzunluk - 1}`, "user-agent": TARAYICI }, signal: AbortSignal.timeout(20000) });
  if (r.status === 404 || r.status === 410 || r.status === 403) return { hata: "yok" };
  if (r.status !== 206 && r.status !== 200) return { hata: "servis", ayrinti: String(r.status) };
  // Sunucu aralığı tanımazsa (200) bütün dosyayı göndermesin: yalnız istenen kadar okunur.
  const veri = new Uint8Array(await new Response(r.body).arrayBuffer()).slice(0, uzunluk);
  return new Response(veri, { headers: { "content-type": "application/octet-stream", "cache-control": "no-store", ...(r.headers.get("content-range") ? { "x-aralik": r.headers.get("content-range")! } : {}) } });
};
