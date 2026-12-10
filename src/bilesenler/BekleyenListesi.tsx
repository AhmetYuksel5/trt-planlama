import { Icerik } from "./Parcalar";

/*
 * Kararı bekleyenlerin adları (kullanıcı: "şu kadar onaylanmayan var" deniyor, hangileri olduğu tek tek
 * bakılarak bulunuyordu). Basınca öğe plandaki yerine kayar; kapalı bölümü açılır, kısa vurgu alır.
 */
export const yerineGit = (secici: string) => {
  const el = document.querySelector<HTMLElement>(secici);
  if (!el) return;
  for (let p = el.parentElement; p; p = p.parentElement) if (p instanceof HTMLDetailsElement) p.open = true;
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  el.classList.add("bekleyen-vurgu");
  setTimeout(() => el.classList.remove("bekleyen-vurgu"), 1600);
};

export function BekleyenListesi({ ogeler }: { ogeler: { id: string; ad: string; secici: string }[] }) {
  if (!ogeler.length) return null;
  return (
    <ul className="bekleyen-listesi" data-bekleyen-listesi>
      {ogeler.map((o) => (
        <li key={o.id}>
          <button type="button" className="bekleyen-oge" onClick={() => yerineGit(o.secici)} data-bekleyen-oge={o.id}>
            <Icerik>{o.ad}</Icerik>
          </button>
        </li>
      ))}
    </ul>
  );
}
