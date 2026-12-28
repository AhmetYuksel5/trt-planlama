import { Sparkles, Trash2 } from "lucide-react";
import { Kart } from "../bilesenler/Parcalar";
import { useDil } from "../dil";
import { asistanHafizadanSil } from "../eylemler";
import { useVeri, type Kisi } from "../veri";

/* Kişi asistanın neyi hatırladığını görür ve tek tek siler; ekleme konuşmadan (asistan/araclar.ts → hafizayaAl). */
export function AsistanHafizasi({ ben }: { ben: Kisi }) {
  const { t } = useDil();
  const l = useVeri().asistanHafizasi?.[ben.id] ?? [];
  return (
    <Kart baslik={t("asHafiza")} ikon={<Sparkles size={18} />}>
      {l.length ? (
        <ul className="asistan-hafiza" data-asistan-hafiza>
          {l.map((x) => (
            <li key={x.id}>
              <span dir="auto">{x.metin}</span>
              <button type="button" className="dugme dugme-sade dugme-ikon" onClick={() => asistanHafizadanSil(ben, x.id)} title={t("asHafizaSil")} aria-label={`${t("asHafizaSil")}: ${x.metin}`} data-hafiza-sil>
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="sonuk" data-asistan-hafiza-bos>{t("asHafizaBos")}</p>
      )}
    </Kart>
  );
}
