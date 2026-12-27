/*
 * Postanın biçimli gövdesi (saf; kullanıcı: mail metninde kalın, yazı rengi, fon gibi temel biçimler olsun).
 * Gövde küçük bir belge: paragraflar ve bir kez stok tablosunun yeri. Düzenleyicinin (bilesenler/PostaDuzenleyici.tsx)
 * JSON'uyla aynı biçim; postanın HTML'i yalnız buradan yazılır: yapıştırılan yabancı biçim ve etiket postaya geçmez.
 */
export type PostaIsareti = { type: "bold" | "italic" | "underline" } | { type: "renk" | "fon"; attrs: { c: string } };
export interface PostaParcasi {
  type: string;
  text?: string;
  marks?: PostaIsareti[];
}
export interface PostaBelgesi {
  type: "doc";
  content: { type: string; content?: PostaParcasi[] }[];
}
export interface PostaVurgusu {
  metin: string;
  stil: string;
  /** Yalnız satır başındaki etiket. */
  basta?: boolean;
}

export const TABLO_YERI = "{tablo}";
export const TABLO_DUGUMU = "postaTablo";
/* Renkler sabit ve az: kurumun postalarında kullanılanlar; Outlook ve telefonda aynı görünür. */
export const YAZI_RENKLERI = ["#c00000", "#0b5394", "#38761d", "#b45f06", "#666666"] as const;
export const FON_RENKLERI = ["#ffff00", "#00ff00", "#00ffff", "#f4cccc", "#d9d9d9"] as const;
const RENK = /^#[0-9a-f]{6}$/i;

const kac = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const stildenIsaret = (stil: string): PostaIsareti[] =>
  stil.split(";").flatMap((s): PostaIsareti[] => {
    const [ad, deger] = s.split(":").map((x) => x.trim());
    if (ad === "color" && RENK.test(deger)) return [{ type: "renk", attrs: { c: deger } }];
    if (ad === "background" && RENK.test(deger)) return [{ type: "fon", attrs: { c: deger } }];
    return ad === "font-weight" ? [{ type: "bold" }] : [];
  });

/* Kurumun postasındaki sabit vurgular: "ملاحظة:" kırmızı, "حصراً" sarı. */
const SABIT: PostaVurgusu[] = [
  { metin: "ملاحظة:", stil: "color:#c00000", basta: true },
  { metin: "حصراً", stil: "background:#ffff00" },
];

const satirParcalari = (satir: string, vurgular?: PostaVurgusu[]): PostaParcasi[] => {
  if (!satir) return [];
  const stiller: string[] = Array.from({ length: satir.length }, () => "");
  for (const v of vurgular ? [...SABIT, ...vurgular] : []) {
    if (!v.metin) continue;
    for (let i = satir.indexOf(v.metin); i >= 0 && !(v.basta && i > 0); i = satir.indexOf(v.metin, i + v.metin.length)) stiller.fill(v.stil, i, i + v.metin.length);
  }
  const l: PostaParcasi[] = [];
  for (let i = 0; i < satir.length; ) {
    let j = i + 1;
    while (j < satir.length && stiller[j] === stiller[i]) j++;
    const marks = stildenIsaret(stiller[i]);
    l.push({ type: "text", text: satir.slice(i, j), ...(marks.length && { marks }) });
    i = j;
  }
  return l;
};
const satirDugumu = (satir: string, vurgular?: PostaVurgusu[]): PostaBelgesi["content"][number] => {
  const content = satirParcalari(satir, vurgular);
  return { type: "paragraph", ...(content.length && { content }) };
};

/** Düz metinden belge; `tablolu` postada "{tablo}" satırı tablonun yeri (metinde silinmişse tablo sona). */
export const metindenBelge = (metin: string, vurgular?: PostaVurgusu[], tablolu = false): PostaBelgesi => {
  let konan = false;
  const content = metin.split("\n").map((x) => {
    if (!tablolu || konan || x.trim() !== TABLO_YERI) return satirDugumu(x, vurgular);
    konan = true;
    return { type: TABLO_DUGUMU };
  });
  if (tablolu && !konan) content.push({ type: "paragraph" }, { type: TABLO_DUGUMU });
  return { type: "doc", content };
};

const parcaMetni = (p: PostaParcasi) => (p.type === "hardBreak" ? "\n" : (p.text ?? ""));
const dugumMetni = (n: PostaBelgesi["content"][number]) => (n.type === TABLO_DUGUMU ? TABLO_YERI : (n.content ?? []).map(parcaMetni).join(""));
export const belgeMetni = (b: PostaBelgesi): string => b.content.map(dugumMetni).join("\n");
export const belgeBicimli = (b: PostaBelgesi): boolean => b.content.some((n) => n.content?.some((p) => p.marks?.length));

const parcaHtml = (p: PostaParcasi): string => {
  if (p.type === "hardBreak") return "<br>";
  const stil = (p.marks ?? [])
    .flatMap((m) =>
      m.type === "bold" ? ["font-weight:bold"] : m.type === "italic" ? ["font-style:italic"] : m.type === "underline" ? ["text-decoration:underline"] : (m.type === "renk" || m.type === "fon") && RENK.test(m.attrs.c) ? [`${m.type === "renk" ? "color" : "background"}:${m.attrs.c}`] : [],
    )
    .join(";");
  const x = kac(p.text ?? "");
  return stil ? `<span style="${stil}">${x}</span>` : x;
};
export const belgeHtml = (b: PostaBelgesi, tablo = ""): string => b.content.map((n) => (n.type === TABLO_DUGUMU ? tablo : `<div>${(n.content ?? []).map(parcaHtml).join("") || "&nbsp;"}</div>`)).join("");

/** Metin dışarıdan değişti ("Arapça düzelt"): değişmeyen satırın elle verilmiş biçimi kalır. */
export const metniUygula = (b: PostaBelgesi, metin: string, vurgular?: PostaVurgusu[]): PostaBelgesi => {
  const eski = new Map(b.content.map((n) => [dugumMetni(n), n] as const));
  const yeni = metindenBelge(metin, vurgular, b.content.some((n) => n.type === TABLO_DUGUMU));
  return { ...yeni, content: yeni.content.map((n) => eski.get(dugumMetni(n)) ?? n) };
};

/** Tabloda değişen bilginin metindeki geçtiği yer (teslim günü, yayın yeri): biçimi korunarak. */
export const belgedeDegistir = (b: PostaBelgesi, eski: string, yeni: string): PostaBelgesi =>
  !eski || eski === yeni ? b : { ...b, content: b.content.map((n) => (n.content?.some((p) => p.text?.includes(eski)) ? { ...n, content: n.content.map((p) => (p.text?.includes(eski) ? { ...p, text: p.text.split(eski).join(yeni) } : p)).filter((p) => p.type !== "text" || p.text) } : n)) };
