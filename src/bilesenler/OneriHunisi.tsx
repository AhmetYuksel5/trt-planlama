import { useDil } from "../dil";

/*
 * Önerinin yolu huni olarak (kullanıcı: satış hunisi gibi yukarıdan süzülsün; gelen, değerlendirilen, plana
 * giren… en altta elenmişlerden arınmış en temizleri kalsın; bunu söyleyen cümle yazılmadan, yalnız görselle).
 * Üç tasarım seçilsin diye yan yana: "huni" (daralan dilimler, renk aşağı doğru koyulaşır), "suzgec"
 * (öneriler nokta; elenenler kenara düşüp söner, kalanlar aşağıda parlar), "katman" (üstte dokulu kalabalık,
 * aşağıda pürüzsüz ve halkalı; basamak yanında elenen sayısı). Metin yalnız aşamanın adı, sayısı ve payı.
 */
export interface HuniAsamasi {
  ad: string;
  n: number;
}
export type HuniTasarimi = "huni" | "suzgec" | "katman";

const pay = (n: number, top: number) => (top ? n / top : 0);
const yuzdeYaz = (x: number) => `%${Math.round(x * 100)}`;
// Aşamalar artmaz: veri tutarsızsa (sonraki büyükse) huni genişlemesin.
const duzelt = (l: HuniAsamasi[]) => l.map((a, i) => ({ ...a, n: i ? Math.min(a.n, ...l.slice(0, i).map((x) => x.n)) : a.n }));
// En dar dilim de okunur kalsın.
const genislik = (n: number, top: number, enAz = 0.16) => (top ? enAz + (1 - enAz) * (n / top) : enAz);

export function OneriHunisi({ asamalar, tasarim }: { asamalar: HuniAsamasi[]; tasarim: HuniTasarimi }) {
  const l = duzelt(asamalar);
  if (tasarim === "suzgec") return <Suzgec l={l} />;
  if (tasarim === "katman") return <Katman l={l} />;
  return <Huni l={l} />;
}

/* 1. Huni: her dilim bir yamuk, üst kenarı kendi genişliği, alt kenarı sonrakinin; renk aşağı doğru koyulaşır. */
function Huni({ l }: { l: HuniAsamasi[] }) {
  const top = l[0]?.n ?? 0;
  return (
    <div className="hn hn-huni" data-huni="huni">
      {l.map((a, i) => {
        const ust = genislik(a.n, top);
        const alt = i < l.length - 1 ? genislik(l[i + 1].n, top) : ust * 0.86;
        const son = i === l.length - 1;
        return (
          <div className="hn-satir" key={a.ad} style={{ ["--i" as string]: i, ["--adim" as string]: l.length - 1 }}>
            <span className="hn-ad">{a.ad}</span>
            <span
              className={`hn-dilim${son ? " son" : ""}`}
              style={{ ["--ust" as string]: `${ust * 100}%`, ["--alt" as string]: `${alt * 100}%` }}
              aria-hidden="true"
            />
            <b className="hn-sayi">
              {a.n} <small>{yuzdeYaz(pay(a.n, top))}</small>
            </b>
          </div>
        );
      })}
    </div>
  );
}

/*
 * 2. Süzgeç: her aşama bir bant; bantta kalanlar kadar nokta (en çok 36), huninin içinde. Bir önceki
 * aşamadan elenenler bandın kenarında küçük, soluk ve dışarı süzülerek söner. Konumlar sabit tohumdan:
 * her açılışta aynı resim.
 */
const NOKTA = 36;
const tohum = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
function Suzgec({ l }: { l: HuniAsamasi[] }) {
  const top = l[0]?.n ?? 0;
  const olcek = top > NOKTA ? NOKTA / top : 1;
  return (
    <div className="hn hn-suzgec" data-huni="suzgec">
      {l.map((a, i) => {
        const ust = genislik(a.n, top, 0.22);
        const alt = i < l.length - 1 ? genislik(l[i + 1].n, top, 0.22) : ust * 0.9;
        const kalan = Math.max(a.n ? 1 : 0, Math.round(a.n * olcek));
        const elenen = i ? Math.max(0, Math.round((l[i - 1].n - a.n) * olcek)) : 0;
        const son = i === l.length - 1;
        // SVG 200×56: huni ortada, genişlik kenarlara göre.
        const w = 200, h = 56;
        const u = (ust * w) / 2, a2 = (alt * w) / 2;
        const noktalar = Array.from({ length: kalan }, (_, k) => {
          const y = 8 + tohum(i * 97 + k) * (h - 16);
          const yari = u + ((a2 - u) * y) / h - 6;
          return { x: w / 2 + (tohum(i * 131 + k * 7) * 2 - 1) * Math.max(2, yari), y, k };
        });
        const dusen = Array.from({ length: Math.min(elenen, 14) }, (_, k) => {
          const sag = k % 2 === 0;
          const y = 6 + tohum(i * 53 + k * 3) * 22;
          const x = sag ? w / 2 + u + 4 + tohum(k * 11 + i) * 18 : w / 2 - u - 4 - tohum(k * 13 + i) * 18;
          return { x: Math.min(w - 3, Math.max(3, x)), y, sag, k };
        });
        return (
          <div className="hn-satir" key={a.ad} style={{ ["--i" as string]: i, ["--adim" as string]: l.length - 1 }}>
            <span className="hn-ad">{a.ad}</span>
            <svg className={`hn-bant${son ? " son" : ""}`} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" aria-hidden="true">
              <path className="hn-govde" d={`M${w / 2 - u} 0 L${w / 2 + u} 0 L${w / 2 + a2} ${h} L${w / 2 - a2} ${h} Z`} />
              {dusen.map((d) => (
                <circle key={`d${d.k}`} className={`hn-dusen ${d.sag ? "sag" : "sol"}`} cx={d.x} cy={d.y} r={1.6} style={{ animationDelay: `${(d.k % 7) * 0.6}s` }} />
              ))}
              {noktalar.map((d) => (
                <circle key={d.k} className="hn-nokta" cx={d.x} cy={d.y} r={son ? 2.6 : 2.1} style={{ animationDelay: `${(d.k % 9) * 0.45}s` }} />
              ))}
            </svg>
            <b className="hn-sayi">
              {a.n} <small>{yuzdeYaz(pay(a.n, top))}</small>
            </b>
          </div>
        );
      })}
    </div>
  );
}

/* 3. Katman: ortalanmış katmanlar daralır; üstte doku (kalabalık), aşağıda düz ve parlak; yanda elenen sayısı. */
function Katman({ l }: { l: HuniAsamasi[] }) {
  const top = l[0]?.n ?? 0;
  return (
    <div className="hn hn-katman" data-huni="katman">
      {l.map((a, i) => {
        const g = genislik(a.n, top, 0.55);
        const elenen = i ? l[i - 1].n - a.n : 0;
        const son = i === l.length - 1;
        return (
          <div className="hn-kat-satir" key={a.ad} style={{ ["--i" as string]: i, ["--adim" as string]: l.length - 1 }}>
            <span className="hn-elenen" aria-hidden={!elenen}>
              {elenen > 0 && <>−{elenen}</>}
            </span>
            <div className={`hn-kat${son ? " son" : ""}`} style={{ inlineSize: `${g * 100}%` }}>
              <span className="hn-ad">{a.ad}</span>
              <b className="hn-sayi">
                {a.n} <small>{yuzdeYaz(pay(a.n, top))}</small>
              </b>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function HuniSecimi({ deger, degistir }: { deger: HuniTasarimi | "cubuk"; degistir: (x: HuniTasarimi | "cubuk") => void }) {
  const { t } = useDil();
  return (
    <div className="sekmeler hn-secim yazdirma-gizle" role="tablist" aria-label={t("orYol")}>
      {(["huni", "suzgec", "katman", "cubuk"] as const).map((x) => (
        <button key={x} type="button" role="tab" aria-selected={deger === x} className={deger === x ? "acik" : ""} onClick={() => degistir(x)} data-huni-sec={x}>
          {t(x === "huni" ? "hnHuni" : x === "suzgec" ? "hnSuzgec" : x === "katman" ? "hnKatman" : "hnCubuk")}
        </button>
      ))}
    </div>
  );
}
