import { FileText } from "lucide-react";
import { useMemo } from "react";
import { Kart } from "../bilesenler/Parcalar";
import { aralikYaz, useDil } from "../dil";
import { oneriRaporu, raporHaftalari } from "../oneriRaporu";
import { gunEkle } from "../tarih";
import { useVeri } from "../veri";

/* Yönetici panelinin üstündeki kart: son raporun kısa sayıları; basınca rapor açılır, önceki haftalar altta. */
export function OneriRaporuKarti() {
  const { t, dil } = useDil();
  const v = useVeri();
  const haftalar = raporHaftalari(4);
  const r = useMemo(() => oneriRaporu(v, haftalar[0]), [v, haftalar[0]]);
  const sessiz = r.dikkat.find((x) => x.tur === "sessiz")?.sayi ?? 0;
  return (
    <Kart baslik={t("orBaslik")} ikon={<FileText size={18} />} className="or-panel-karti">
      <a className="or-panel-ana" href={`#/oneri-raporu/${haftalar[0]}`} data-or-panel>
        <span className="or-panel-aralik">{aralikYaz(gunEkle(haftalar[0], -7), haftalar[0], dil)}</span>
        <span className="or-panel-sayilar">
          <span>
            <b>{r.bu.gelen}</b> {t("orGelen")}
          </span>
          <span>
            <b>{r.bu.kabul}</b> {t("orPlanaGiren")}
          </span>
          <span>
            <b>
              {r.gonderenSayisi}/{r.muhabirSayisi}
            </b>{" "}
            {t("orGonderenMuhabir")}
          </span>
          {sessiz > 0 && (
            <span className="or-dus">
              <b>{sessiz}</b> {t("orGondermeyen")}
            </span>
          )}
        </span>
        <span className="dugme dugme-kucuk">{t("orAc")}</span>
      </a>
      <div className="or-panel-gecmis">
        {haftalar.slice(1).map((h) => (
          <a key={h} href={`#/oneri-raporu/${h}`}>
            {aralikYaz(gunEkle(h, -7), h, dil)}
          </a>
        ))}
      </div>
    </Kart>
  );
}
