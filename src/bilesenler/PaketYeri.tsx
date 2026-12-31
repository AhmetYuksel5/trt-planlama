import { MapPin } from "lucide-react";
import { useState } from "react";
import { useDil } from "../dil";
import { paketYeri } from "../etiketler";
import { paketYeriDegisir, paketYeriYaz } from "../eylemler";
import type { Kisi, Paket } from "../veri";
import { Icerik, Pencere, icerikAlani } from "./Parcalar";

/*
 * Paketin "YER /"i her aşamada (kullanıcı: eklediğimiz muhabirin şehrini her yerde ve her hâlükârda elle değiştirelim).
 * Düzenle formu onaydan sonra çoğu pakette kapalı; muhabir yola çıkınca plandaki şehir düzeltilemiyordu. `yazili`:
 * düğmede şehir de okunur (paket sayfası).
 */
export function PaketYeriDugmesi({ ben, p, yazili }: { ben: Kisi | undefined | null; p: Paket; yazili?: boolean }) {
  const { t } = useDil();
  const [yer, setYer] = useState<string | null>(null);
  if (!ben || !paketYeriDegisir(ben, p)) return null;
  const kapat = () => setYer(null);
  return (
    <>
      <button type="button" className={`dugme dugme-sade ${yazili ? "dugme-kucuk" : "dugme-ikon"}`} title={t("sehriDegistir")} aria-label={t("sehriDegistir")} onClick={() => setYer(p.yer ?? "")} data-paket-yeri={p.id}>
        <MapPin size={15} /> {yazili && <Icerik>{paketYeri(p)}</Icerik>}
      </button>
      {yer !== null && (
        <Pencere baslik={t("sehriDegistir")} alt={<Icerik>{p.baslik}</Icerik>} kapat={kapat}>
          <form
            className="form"
            onSubmit={(e) => {
              e.preventDefault();
              paketYeriYaz(ben, p.id, yer);
              kapat();
            }}
          >
            <input {...icerikAlani} value={yer} placeholder={paketYeri({ ...p, yer: undefined })} aria-label={t("yer")} onChange={(e) => setYer(e.target.value)} data-paket-yeri-girdi autoFocus />
            <div className="form-alt">
              <button type="button" className="dugme dugme-ikincil" onClick={kapat}>
                {t("iptal")}
              </button>
              <button type="submit" className="dugme" data-paket-yeri-kaydet>
                {t("kaydet")}
              </button>
            </div>
          </form>
        </Pencere>
      )}
    </>
  );
}
