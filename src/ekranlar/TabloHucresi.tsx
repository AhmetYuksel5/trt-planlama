import { X } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { icerikAlani } from "../bilesenler/Parcalar";
import { TarihGirdisi } from "../bilesenler/TarihSaat";
import type { TabloSutunu } from "../stokTablosu";
import { bugun } from "../tarih";
import { useVeri } from "../veri";

/* Rapor önerileri tablosunun hücresini yerinde düzelten alan: Stok'taki tablo ve görevlendirme postasının tablosu ortak. */
export function HucreDuzeni({ c, ilk, bitir }: { c: TabloSutunu; ilk: string; bitir: (x: string | null) => void }) {
  const [x, setX] = useState(ilk);
  const v = useVeri();
  const programlar = (v.programlar ?? []).filter((p) => !p.pasif || p.id === ilk);
  const alan = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const a = alan.current;
    if (!a) return;
    a.focus();
    a.setSelectionRange(a.value.length, a.value.length);
  }, []);
  // Önerilen yayın yeri: Programlar'ın tanımlı programı ya da boş (masa adı görünür).
  if (c === "jiha")
    return (
      <span className="st-tarih" onClick={(e) => e.stopPropagation()}>
        <select
          autoFocus
          value={x}
          onChange={(e) => bitir(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), bitir(null))}
          onBlur={() => bitir(null)}
          data-tablo-duzen={c}
        >
          <option value="">—</option>
          {programlar.map((p) => (
            <option key={p.id} value={p.id}>
              {p.ad}
            </option>
          ))}
        </select>
      </span>
    );
  if (c === "teslim")
    return (
      <span className="st-tarih" onClick={(e) => e.stopPropagation()}>
        <TarihGirdisi value={x} min={bugun()} onChange={(e) => bitir(e.target.value)} data-tablo-duzen={c} />
        <button type="button" className="dugme dugme-ikincil dugme-kucuk dugme-ikon" onClick={() => bitir(null)} aria-label="Esc">
          <X size={14} />
        </button>
      </span>
    );
  // Enter kaydeder, Shift+Enter alt satır, Esc vazgeçer (Excel'in hücresi gibi).
  const tus = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      bitir(null);
    } else if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      bitir(x);
    }
  };
  return (
    <textarea
      ref={alan}
      {...(c === "masraf" ? { dir: "auto" } : icerikAlani)}
      value={x}
      rows={c === "isleme" || c === "gorsel" ? 6 : 2}
      onChange={(e) => setX(e.target.value)}
      onKeyDown={tus}
      onBlur={() => bitir(x)}
      onClick={(e) => e.stopPropagation()}
      data-tablo-duzen={c}
    />
  );
}
