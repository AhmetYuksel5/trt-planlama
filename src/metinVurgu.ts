/*
 * Plan metnindeki biçimler (kullanıcı: gelişme ve paket kutucuğunda kalın, kırmızı, sarı fosforlu). Metin düz kalır:
 * arama, imla, asistan ve eski kayıt onu olduğu gibi okur; biçim yanında ayrı liste. Yeri ve kendi sözüyle saklanır:
 * metin başka yerden değişince (Kısalt, asistan, belgede düzeltme) söz en yakın geçtiği yerde bulunur, yoksa biçim düşer.
 */
export const VURGU_TURLERI = ["kalin", "kirmizi", "sari"] as const;
export type VurguTuru = (typeof VURGU_TURLERI)[number];
export interface MetinVurgusu {
  bas: number;
  /** Biçimlenen söz. */
  m: string;
  t: VurguTuru;
}
export interface VurguParcasi {
  yazi: string;
  t: VurguTuru[];
}
interface Aralik {
  bas: number;
  son: number;
  t: VurguTuru;
}

/* Sözün metindeki yeri: yazıldığı yer, değilse en yakın geçtiği. `kayma`: metin daha uzun bir satırın içindeyse başı. */
const yerler = (metin: string, v: readonly MetinVurgusu[] | undefined, kayma = 0): Aralik[] =>
  (v ?? []).flatMap((x) => {
    if (!x.m) return [];
    const ist = x.bas + kayma;
    if (metin.startsWith(x.m, ist)) return [{ bas: ist, son: ist + x.m.length, t: x.t }];
    let en = -1;
    for (let i = metin.indexOf(x.m, kayma); i >= 0; i = metin.indexOf(x.m, i + 1)) if (en < 0 || Math.abs(i - ist) < Math.abs(en - ist)) en = i;
    return en < 0 ? [] : [{ bas: en, son: en + x.m.length, t: x.t }];
  });

/* Aynı türün değen aralıkları birleşir; yazılacak hal. */
const topla = (metin: string, l: Aralik[]): MetinVurgusu[] =>
  VURGU_TURLERI.flatMap((t) => {
    const s = l.filter((x) => x.t === t && x.son > x.bas).sort((a, b) => a.bas - b.bas);
    const r: Aralik[] = [];
    for (const x of s) {
      const son = r[r.length - 1];
      if (son && x.bas <= son.son) son.son = Math.max(son.son, x.son);
      else r.push({ ...x });
    }
    return r.map((x) => ({ bas: x.bas, m: metin.slice(x.bas, x.son), t }));
  });

export const vurguParcalari = (metin: string, v?: readonly MetinVurgusu[], kayma = 0): VurguParcasi[] => {
  const l = yerler(metin, v, kayma);
  if (!l.length) return metin ? [{ yazi: metin, t: [] }] : [];
  const kesim = [...new Set([0, metin.length, ...l.flatMap((x) => [x.bas, x.son])])].sort((a, b) => a - b);
  return kesim.slice(0, -1).map((b, i) => ({ yazi: metin.slice(b, kesim[i + 1]), t: VURGU_TURLERI.filter((t) => l.some((x) => x.t === t && x.bas <= b && x.son >= kesim[i + 1])) }));
};

/** Seçili yer: hepsi o biçimdeyse kalkar, değilse hepsi olur. Uçlardaki boşluk biçimlenmez. */
export const vurguDegistir = (metin: string, v: readonly MetinVurgusu[] | undefined, bas: number, son: number, t: VurguTuru): MetinVurgusu[] => {
  while (bas < son && /\s/.test(metin[bas])) bas++;
  while (son > bas && /\s/.test(metin[son - 1])) son--;
  const l = yerler(metin, v);
  if (son <= bas) return topla(metin, l);
  const hepsi = vurguluMu(metin, v, bas, son, t);
  const kalan = l.flatMap((x) => (x.t !== t || x.son <= bas || x.bas >= son ? [x] : [{ ...x, son: bas }, { ...x, bas: son }].filter((y) => y.son > y.bas)));
  return topla(metin, hepsi ? kalan : [...kalan, { bas, son, t }]);
};
export const vurguluMu = (metin: string, v: readonly MetinVurgusu[] | undefined, bas: number, son: number, t: VurguTuru): boolean => {
  const l = yerler(metin, topla(metin, yerler(metin, v))).filter((x) => x.t === t);
  return son > bas && l.some((x) => x.bas <= bas && x.son >= son);
};

/** Metin değişince (yazarken ya da başka yerden) biçimler yerinde kalır; ortasına yazılan söz de biçimi alır. */
export const vurguTasi = (eski: string, v: readonly MetinVurgusu[] | undefined, yeni: string): MetinVurgusu[] => {
  if (!v?.length) return [];
  if (eski === yeni) return [...v];
  let b = 0;
  while (b < eski.length && b < yeni.length && eski[b] === yeni[b]) b++;
  let s = 0;
  while (s < eski.length - b && s < yeni.length - b && eski[eski.length - 1 - s] === yeni[yeni.length - 1 - s]) s++;
  const fark = yeni.length - eski.length;
  const son = eski.length - s;
  return topla(
    yeni,
    yerler(eski, v).map((x) => ({
      t: x.t,
      bas: x.bas < b || (x.bas === b && son > b) ? x.bas : x.bas >= son ? x.bas + fark : b,
      son: x.son <= b ? x.son : x.son >= son ? x.son + fark : b,
    })),
  );
};

/**
 * Kayda yazılacak biçim. `verilen` formdan geldiyse o (boş liste kaldırır); metni yalnız başka yerden değişen kayıtta
 * (`verilen` yok ya da eskisinin aynısı) eskisi yeni metne taşınır.
 */
export const vurguYaz = (eskiMetin: string, eski: MetinVurgusu[] | undefined, yeniMetin: string, verilen?: MetinVurgusu[]): MetinVurgusu[] | undefined => {
  if (eskiMetin === yeniMetin && (verilen === undefined || verilen === eski)) return eski;
  const l = verilen === undefined || verilen === eski ? vurguTasi(eskiMetin, eski, yeniMetin) : topla(yeniMetin, yerler(yeniMetin, verilen));
  return l.length ? l : undefined;
};
