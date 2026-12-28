import { Fragment, type CSSProperties, type ReactNode } from "react";
import { vurguParcalari, type MetinVurgusu, type VurguTuru } from "../metinVurgu";

/* Renkler satır içinde: Word ve e-posta kopyası da taşısın. Sarının üstünde yazı koyu: koyu temada da okunsun. */
export const VURGU_STILI: Record<VurguTuru, CSSProperties> = {
  kalin: { fontWeight: 700 },
  kirmizi: { color: "#c00000" },
  sari: { background: "#ffff00", color: "#111111" },
};

/** Biçimli söz (metinVurgu.ts). `kayma`: metin "YER / strap / ad" gibi uzun satırın içindeyse başladığı yer. */
export function VurguluMetin({ metin, vurgu, kayma }: { metin: string; vurgu?: readonly MetinVurgusu[]; kayma?: number }): ReactNode {
  if (!vurgu?.length) return <>{metin}</>;
  return (
    <>
      {vurguParcalari(metin, vurgu, kayma).map((x, i) =>
        x.t.length ? (
          <span key={i} data-vurgu={x.t.join(" ")} style={{ ...(x.t.includes("sari") && VURGU_STILI.sari), ...(x.t.includes("kalin") && VURGU_STILI.kalin), ...(x.t.includes("kirmizi") && VURGU_STILI.kirmizi) }}>
            {x.yazi}
          </span>
        ) : (
          <Fragment key={i}>{x.yazi}</Fragment>
        ),
      )}
    </>
  );
}

/*
 * Gelişme metninin belge biçimi (kullanıcı): Enter'la geçilen satır belgede de alt satır; satırın başından
 * ilk boşluklu "/" işaretine kadar olan kısım "/" ile kalın, yerin "YER /" yazılışı gibi (yer satır başında
 * yazılıyor; iki kelimelik yer de bütün kalın: "جنوب لبنان /"). Satırın ilerisindeki "/" metnin parçası;
 * bağlantıdaki (https://) ve "5/6" gibi bitişik eğik çizgi de kalın olmaz. `yersiz`: paketin açıklaması gibi yeri
 * ayrı metinde bu kalınlık yok, satır sonları ve biçimler var.
 */
const YER = /^(\s*)([^/]*?\S)(\s*\/)(?=\s|$)/;
export function BicimliMetin({ metin, vurgu, yersiz }: { metin: string; vurgu?: readonly MetinVurgusu[]; yersiz?: boolean }) {
  let bas = 0;
  // Biçimin yeri bütün metne göre: önce parçalanır, satırlara sonra bölünür.
  const parcalar = vurguParcalari(metin, vurgu);
  const dilim = (b: number, s: number) => {
    let i = 0;
    return parcalar.flatMap((p, k) => {
      const pb = i;
      i += p.yazi.length;
      const x = p.yazi.slice(Math.max(0, b - pb), Math.max(0, s - pb));
      return x ? [<VurguluMetin key={k} metin={x} vurgu={p.t.map((t) => ({ bas: 0, m: x, t }))} />] : [];
    });
  };
  return (
    <>
      {metin.split("\n").map((ham, i) => {
        const b = bas;
        bas += ham.length + 1;
        const s = ham.replace(/\r$/, "");
        const m = yersiz ? null : YER.exec(s);
        const n = m ? m[0].length : 0;
        return (
          <Fragment key={i}>
            {i > 0 && <br />}
            {m && <b>{dilim(b, b + n)}</b>}
            {dilim(b + n, b + s.length)}
          </Fragment>
        );
      })}
    </>
  );
}

/*
 * Gelişmenin sonundaki ekler: saat metnin sonunda kalın "07G", in-house yanında; ULAY+SOT alt satırda kalın.
 * Yan yana yazılınca o saatte yapılacak sanılıyordu (kullanıcı). Önerinin türü ULAY, SOT ya da ikisiyse o da orada;
 * öbür türler (VOXPOP…) eskisi gibi metnin yanında. Plan ekranı, belge, çıktı ve Weekly aynı.
 */
export function GelismeSonu({ saat, bicim, ulaySot, inhouse }: { saat?: string; bicim?: string; ulaySot?: boolean; inhouse?: boolean }) {
  const altta = /^(ULAY|SOT)/i.test(bicim ?? "");
  return (
    <>
      {bicim && !altta && <b data-bicim-eki> {bicim}</b>}
      {saat && <b data-gelisme-saat-eki> {saat}</b>}
      {inhouse && <b data-gelisme-inhouse-eki> INHOUSE</b>}
      {(ulaySot || altta) && (
        <>
          <br />
          {ulaySot ? <b data-gelisme-ulaysot-eki>ULAY+SOT</b> : <b data-bicim-eki>{bicim}</b>}
        </>
      )}
    </>
  );
}
