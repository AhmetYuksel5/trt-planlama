import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useDil } from "../dil";
import { pencereAdimi } from "../yol";

/*
 * Salonun penceresi (kullanıcı: sayıya basınca premium hissiyatla, yumuşak açılan bir pencere; sağ üstte
 * güzel bir çarpı, basınca kibarca kapansın). Yerleşik <dialog>: odak ve Esc tarayıcının; kapanışta önce
 * solma (`kapaniyor`), sonra kapanır. Takvimin gün penceresi de bunu kullanır (tasarım birliği). Geri tuşu da kapatır (yol.ts → pencereAdimi). Az hareket isteyende anında.
 */
const SOLMA_MS = 220;
export function SalonPenceresi({ etiket, baslik, kapat, genis = false, children }: { etiket?: string; baslik: ReactNode; kapat: () => void; genis?: boolean; children: ReactNode }) {
  const { t } = useDil();
  const ref = useRef<HTMLDialogElement>(null);
  const [kapaniyor, setKapaniyor] = useState(false);
  const kapatRef = useRef(kapat);
  kapatRef.current = kapat;
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    const birak = pencereAdimi(() => kapatRef.current());
    return () => {
      d?.close();
      birak();
    };
  }, []);
  const yavasKapat = useCallback(() => {
    const az = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setKapaniyor(true);
    setTimeout(() => kapatRef.current(), az ? 0 : SOLMA_MS);
  }, []);
  return (
    <dialog
      ref={ref}
      className={`sl-pencere${genis ? " sl-pencere-genis" : ""}${kapaniyor ? " kapaniyor" : ""}`}
      aria-label={typeof baslik === "string" ? baslik : undefined}
      onCancel={(e) => {
        e.preventDefault();
        yavasKapat();
      }}
      onClick={(e) => e.target === ref.current && yavasKapat()}
      data-sl-pencere
    >
      <div className="sl-pencere-ic">
        <button type="button" className="sl-kapat" onClick={yavasKapat} aria-label={t("kapat")} data-sl-kapat>
          <X size={18} aria-hidden="true" />
        </button>
        {etiket && <span className="sl-etiket">{etiket}</span>}
        <h2 className="sl-pencere-baslik">{baslik}</h2>
        {children}
      </div>
    </dialog>
  );
}

