import { useEffect, useRef, type ReactNode } from "react";
import { useDil } from "../../dil";

/*
 * Telefonda haritanın altındaki çekmece (kullanıcı: harita telefonda kullanışsızdı; harita tam ekran, liste alttan
 * çekilir). Üç durak: kapalı (başı görünür), yarım, tam. Boy React'te tutulmaz: sürüklerken her karede sayfa yeniden
 * çizilmesin. Durak dışarıdan da değişir (olay açılınca yarım).
 */
export type Durak = "kapali" | "yarim" | "tam";
const DURAKLAR: readonly Durak[] = ["kapali", "yarim", "tam"];
/** Kabın boyunun oranı; kapalıda sekmeler ve ilk satırın başı görünür. */
export const durakBoyu = (d: Durak, kap: number) => (d === "kapali" ? Math.min(150, kap * 0.3) : d === "yarim" ? kap * 0.55 : kap - 56);

export function AltListe({ durak, degistir, children }: { durak: Durak; degistir: (d: Durak) => void; children: ReactNode }) {
  const { t } = useDil();
  const kutu = useRef<HTMLElement>(null);
  const tut = useRef<{ y: number; boy: number; son: number; oynadi: boolean } | null>(null);
  const kapBoyu = () => kutu.current?.parentElement?.clientHeight ?? innerHeight;
  const boyla = (px: number) => kutu.current?.style.setProperty("--hr-cekmece", `${Math.round(px)}px`);
  useEffect(() => {
    const kur = () => boyla(durakBoyu(durak, kapBoyu()));
    kur();
    const g = new ResizeObserver(kur);
    g.observe(kutu.current!.parentElement!);
    return () => g.disconnect();
  }, [durak]);
  const birak = () => {
    const x = tut.current;
    tut.current = null;
    kutu.current?.classList.remove("tutuluyor");
    if (!x) return;
    // Yalnız basılan tutamak: kapalıysa açar, açıksa kapatır.
    if (!x.oynadi) return degistir(durak === "kapali" ? "yarim" : "kapali");
    const H = kapBoyu();
    // Hızlı çekişte yöndeki bir sonraki durak, yavaşta en yakını.
    const yon = x.son - x.boy;
    const yakin = DURAKLAR.reduce((a, b) => (Math.abs(durakBoyu(b, H) - x.son) < Math.abs(durakBoyu(a, H) - x.son) ? b : a));
    const hedef = yakin === durak && Math.abs(yon) > 40 ? DURAKLAR[Math.max(0, Math.min(2, DURAKLAR.indexOf(durak) + Math.sign(yon)))] : yakin;
    boyla(durakBoyu(hedef, H));
    degistir(hedef);
  };
  return (
    <aside ref={kutu} className="hr-yan hr-cekmece" data-hr-cekmece={durak}>
      <button
        type="button"
        className="hr-tutamak"
        aria-expanded={durak !== "kapali"}
        aria-label={t(durak === "kapali" ? "hrListeAc" : "hrListeKapat")}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          const boy = durakBoyu(durak, kapBoyu());
          tut.current = { y: e.clientY, boy, son: boy, oynadi: false };
          kutu.current?.classList.add("tutuluyor");
        }}
        onPointerMove={(e) => {
          const x = tut.current;
          if (!x) return;
          const H = kapBoyu();
          x.son = Math.max(durakBoyu("kapali", H) - 20, Math.min(durakBoyu("tam", H), x.boy + x.y - e.clientY));
          if (Math.abs(x.son - x.boy) > 6) x.oynadi = true;
          if (x.oynadi) boyla(x.son);
        }}
        onPointerUp={birak}
        onPointerCancel={birak}
        // Klavye ve ekran okuyucu: dokunuş pointer'da işlendi, tıklamanın ayrıntısı 0 ise klavyeden.
        onClick={(e) => e.detail === 0 && degistir(durak === "kapali" ? "yarim" : "kapali")}
        data-hr-tutamak
      >
        <i aria-hidden />
      </button>
      <div className="hr-cekmece-ic">{children}</div>
    </aside>
  );
}
