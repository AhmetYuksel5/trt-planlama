import { FlaskConical, Loader2 } from "lucide-react";
import { useState } from "react";
import { Icerik } from "../../bilesenler/Parcalar";
import { useDil } from "../../dil";
import { ulkeAdi } from "../../etiketler";
import { olaylariKur } from "../../gundem";
import { olayYeri, type OlayYeri } from "../../harita";
import { aranirMi, konumAnahtari, okunanYeri, type BulunanKonum, type OkunanYer } from "../../haritaYeri";
import { YER_ORNEKLERI } from "../../haritaYerOrnek";
import { yerModeli } from "../../haritaYerVeri";
import { okunanKonumu } from "../../sahneYeri";
import { yzHataMetni } from "../../yz";

/*
 * Ayarlar › Yapay zeka › Haritada yer: örnek mesajlar eski ve yeni yöntemle yan yana. Hiçbir şey saklanmaz;
 * model seçimi kaydedilmiş ayarla dener. Konumlar saniyede bir arandığı için satırlar sırayla dolar.
 */
const eskiYer = (metin: string): OlayYeri => {
  const [o] = olaylariKur([{ baslik: metin, baglanti: "dene", zaman: new Date().toISOString(), kaynakId: "dene", kaynak: "" }]);
  return o ? olayYeri(o) : null;
};

export default function YerDenemesi() {
  const { t } = useDil();
  const [suruyor, setSuruyor] = useState(false);
  const [hata, setHata] = useState("");
  const [okunan, setOkunan] = useState<Record<number, OkunanYer | null>>();
  const [konum, setKonum] = useState<Record<string, BulunanKonum>>({});

  const dene = async () => {
    const model = yerModeli();
    if (!model || suruyor) return;
    setSuruyor(true);
    setHata("");
    setOkunan({});
    setKonum({});
    const hepsi: Record<number, OkunanYer | null> = {};
    for (let b = 0; b < YER_ORNEKLERI.length; b += 10) {
      const l = YER_ORNEKLERI.slice(b, b + 10);
      const r = await model(l.map((metin) => ({ metin })));
      if (!r.tamam) {
        setHata(`${yzHataMetni(t, r.hata)}${r.ayrinti ? ` (${r.ayrinti})` : ""}`);
        break;
      }
      l.forEach((_, i) => (hepsi[b + i] = r.veri.yerler[i] ?? null));
      setOkunan({ ...hepsi });
    }
    for (const o of Object.values(hepsi)) {
      if (!o || !aranirMi(o)) continue;
      const k = await okunanKonumu(o);
      if (k) setKonum((x) => ({ ...x, [konumAnahtari(o)]: k }));
    }
    setSuruyor(false);
  };

  const yaz = (y: OlayYeri) => {
    if (!y) return <span className="sonuk">{t("hrBelirsiz")}</span>;
    if (y.tur === "ulke")
      return (
        <>
          <Icerik>{t(ulkeAdi(y.ulke))}</Icerik> <small className="sonuk">{t("hrUlkeDuzeyi")}</small>
        </>
      );
    return (
      <>
        <Icerik>{y.yer.ad.ar}</Icerik> {y.yer.cap && <small className="sonuk">{t("hrLejantYaklasik")}</small>}
      </>
    );
  };

  return (
    <div className="hr-dene" data-hr-dene>
      <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => void dene()} aria-disabled={suruyor} data-hr-dene-dugme>
        {suruyor ? <Loader2 size={15} className="donen" /> : <FlaskConical size={15} />} {t("yzHaritaDene")}
      </button>
      {hata && <small className="kotu-yazi">{hata}</small>}
      {okunan && (
        <ol>
          {YER_ORNEKLERI.map((m, i) => {
            const o = okunan[i];
            const y = o ? okunanYeri(o, { konum, adElle: {} }) : undefined;
            return (
              <li key={i} data-hr-dene-satir={i}>
                <Icerik blok>{m}</Icerik>
                <div>
                  <small>{t("yzHaritaEski")}</small> <span>{yaz(eskiYer(m))}</span>
                </div>
                <div data-hr-dene-yeni>
                  <small>{t("yzHaritaYeni")}</small> <span>{y === undefined ? "…" : y === "bekliyor" ? <Icerik>{`${o!.ar ?? o!.en} …`}</Icerik> : yaz(y)}</span>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
