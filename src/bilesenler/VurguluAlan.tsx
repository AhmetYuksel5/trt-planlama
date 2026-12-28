import { Bold, Highlighter, Type } from "lucide-react";
import { useLayoutEffect, useRef, type ReactNode, type SyntheticEvent } from "react";
import { useDil, type Anahtar } from "../dil";
import { vurguDegistir, vurguParcalari, vurguTasi, type MetinVurgusu, type VurguTuru } from "../metinVurgu";
import { icerikAlani } from "./Parcalar";

/*
 * Biçimli yazı kutusu (kullanıcı: plan kutucuklarında kalın, kırmızı, sarı fosforlu). Kutu olağan yazı kutusu kalır
 * (klavye, dikte, imla olduğu gibi); biçim varken yazısı saydam, arkasındaki eş metin renkli çizer. Seçim yoksa imlecin
 * satırı biçimlenir. Araçlar DOM'da kutudan sonra: etiket (label) ilk düğmeye değil kutuya bağlansın.
 */
const ARACLAR: [VurguTuru, Anahtar, ReactNode][] = [
  ["kalin", "pbKalin", <Bold size={16} key="k" />],
  ["kirmizi", "mvKirmizi", <Type size={16} key="r" />],
  ["sari", "mvSari", <Highlighter size={16} key="s" />],
];

export function VurguluAlan({ deger, vurgu, degistir, tekSatir, veri, id }: { deger: string; vurgu: MetinVurgusu[]; degistir: (metin: string, vurgu: MetinVurgusu[]) => void; tekSatir?: boolean; veri?: Record<string, string>; id?: string }) {
  const { t } = useDil();
  const kutu = useRef<HTMLTextAreaElement & HTMLInputElement>(null);
  const arka = useRef<HTMLDivElement>(null);
  const secim = useRef<[number, number] | null>(null);
  const kaydir = () => {
    if (!kutu.current || !arka.current) return;
    arka.current.scrollTop = kutu.current.scrollTop;
    arka.current.scrollLeft = kutu.current.scrollLeft;
  };
  useLayoutEffect(() => {
    // Eş metnin ölçüsü kutununkiyle birebir: tema, telefon ve kutunun büyütülmesi değiştirebiliyor.
    const [e, a] = [kutu.current, arka.current];
    if (e && a) {
      const c = getComputedStyle(e);
      for (const o of ["font", "lineHeight", "letterSpacing", "padding", "borderWidth", "textAlign", "direction"] as const) a.style[o] = c[o];
      a.style.width = `${e.offsetWidth}px`;
      a.style.height = `${e.offsetHeight}px`;
    }
    if (secim.current && kutu.current) kutu.current.setSelectionRange(...secim.current);
    secim.current = null;
    kaydir();
  });
  const yer = (): [number, number] => {
    const e = kutu.current;
    if (!e) return [0, 0];
    const [b, s] = [e.selectionStart ?? 0, e.selectionEnd ?? 0];
    if (s > b) return [b, s];
    const son = deger.indexOf("\n", b);
    return [b ? deger.lastIndexOf("\n", b - 1) + 1 : 0, son < 0 ? deger.length : son];
  };
  const bicimle = (tur: VurguTuru) => {
    const e = kutu.current;
    if (!e) return;
    const [b, s] = yer();
    secim.current = [e.selectionStart ?? 0, e.selectionEnd ?? 0];
    e.focus();
    degistir(deger, vurguDegistir(deger, vurgu, b, s, tur));
  };
  const ortak = {
    ...icerikAlani,
    ...veri,
    id,
    ref: kutu,
    value: deger,
    onChange: (e: SyntheticEvent<HTMLTextAreaElement | HTMLInputElement>) => degistir(e.currentTarget.value, vurguTasi(deger, vurgu, e.currentTarget.value)),
    onScroll: kaydir,
    onSelect: kaydir,
    // Kutu köşesinden büyütülünce eş metin de.
    onPointerUp: () => arka.current && kutu.current && (arka.current.style.height = `${kutu.current.offsetHeight}px`),
  };
  return (
    <span className={`vurgulu-alan${vurgu.length ? " bicimli" : ""}`}>
      <span className="vurgulu-kap">
        {vurgu.length > 0 && (
          <div ref={arka} aria-hidden="true" className={`vurgulu-arka${tekSatir ? " tek" : ""}`} {...icerikAlani}>
            {vurguParcalari(deger, vurgu).map((x, i) => (
              <span key={i} className={x.t.map((y) => `v-${y}`).join(" ")}>
                {x.yazi}
              </span>
            ))}
            {"\u200b"}
          </div>
        )}
        {tekSatir ? <input {...ortak} /> : <textarea {...ortak} />}
      </span>
      <span className="vurgulu-arac" role="toolbar" aria-label={t("pbBicim")}>
        {ARACLAR.map(([tur, ad, ikon]) => (
          // Basınca yazıdaki seçim kaybolmasın.
          <button key={tur} type="button" className={`v-dugme v-${tur}`} title={t(ad)} aria-label={t(ad)} onPointerDown={(e) => e.preventDefault()} onMouseDown={(e) => e.preventDefault()} onClick={() => bicimle(tur)} data-vurgu-arac={tur}>
            {ikon}
          </button>
        ))}
      </span>
    </span>
  );
}
