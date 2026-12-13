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
}
export type AktarimHata = { hata: "girdi" | "yok" | "servis"; ayrinti?: string };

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
  const u = weTransferAdresi(adres);
  if (!u || typeof dosya !== "string" || !/^[A-Za-z0-9]{4,80}$/.test(dosya)) return { hata: "girdi" };
  const p = await coz(u, f);
  if (!p) return { hata: "yok" };
  const { durum, j } = await istek(f, `${p.aktarim}/download`, { security_hash: p.kod, intent: "single_file", file_ids: [dosya], ...(p.alici ? { recipient_id: p.alici } : {}) });
  if (durum !== 200) return parcaHatasi(durum, j);
  const baglanti = typeof j?.direct_link === "string" ? j.direct_link : "";
  return /^https:\/\//.test(baglanti) ? { baglanti } : { hata: "servis", ayrinti: "baglanti" };
};
