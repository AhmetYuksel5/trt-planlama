import { Play } from "lucide-react";
import { useState } from "react";
import { useDil } from "../dil";
import { DriveCercevesi } from "./DriveCercevesi";
import { Pencere } from "./Parcalar";

/*
 * WhatsApp'tan Drive'a inen videolar (kullanıcı: Dünya masasından ve muhabir hatlarından basınca açılsın): küçük resme
 * basınca pencerede oynar. Drive yeni yüklenen videoyu birkaç dakika işliyor, o sırada küçük resim gelmez; düğme yine durur.
 */
export function WaVideolari({ idler, ad }: { idler: (string | undefined)[]; ad: string }) {
  const { t } = useDil();
  const [acik, setAcik] = useState<string | null>(null);
  const l = [...new Set(idler.filter((x): x is string => !!x))];
  if (!l.length) return null;
  return (
    <div className="wa-videolar">
      {l.map((id) => (
        <button key={id} type="button" className="wa-video" onClick={() => setAcik(id)} aria-label={t("waVideoOynat")} title={t("waVideoOynat")} data-wa-video={id}>
          <img src={`https://drive.google.com/thumbnail?id=${id}&sz=w400`} alt="" loading="lazy" referrerPolicy="no-referrer" onError={(e) => (e.currentTarget.hidden = true)} />
          <span aria-hidden>
            <Play size={20} />
          </span>
        </button>
      ))}
      {acik && (
        <Pencere genis baslik={ad} icerikBasligi kapat={() => setAcik(null)}>
          <DriveCercevesi src={`https://drive.google.com/file/d/${acik}/preview`} baslik={ad} />
        </Pencere>
      )}
    </div>
  );
}
