import { AlertTriangle, ClipboardCheck, Undo2 } from "lucide-react";
import { useState } from "react";
import { Bos, Rozet, bildir } from "../bilesenler/Parcalar";
import { sozcuklerUyar } from "../arama";
import { tarihYaz, useDil } from "../dil";
import { talimatGeriAl } from "../eylemler";
import { adimHali, sonTarihDurumu, talimatAdimlari, talimatDurumu, talimatListesi, talimatSorumlulari } from "../talimat";
import { bugun } from "../tarih";
import { kisiBul, useVeri, type Kisi } from "../veri";
import { TALIMAT_DURUM_ADI, TALIMAT_DURUM_TONU } from "./talimatAdlari";
import { TalimatIlerleme } from "./TalimatAdimlari";

/*
 * Talimatlar (kullanıcı: talimat kolaylıkla siliniyor, bir daha bulamıyorum): verilen ve alınan bütün talimatlar.
 * Biten kaybolmaz, Bitenler'de durur; kaldırılan geri alınır. Satırda ne kadarı yapıldı, ne eksik.
 */
const SEKMELER = [
  ["suren", "tlSuren"],
  ["biten", "tlBiten"],
  ["kaldirilan", "tlKaldirilan"],
] as const;

export default function Talimatlar({ ben }: { ben: Kisi }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const [sekme, setSekme] = useState<(typeof SEKMELER)[number][0]>("suren");
  const [sorgu, setSorgu] = useState("");
  const B = bugun();
  const l = talimatListesi(v, ben, sekme).filter((x) => sozcuklerUyar([x.baslik, x.aciklama, x.teslim?.not, ...talimatAdimlari(x).map((a) => adimHali(v, a).baslik), ...[x.olusturan, ...talimatSorumlulari(x)].map((k) => ad(kisiBul(v, k)))].filter(Boolean).join(" "), sorgu));
  return (
    <div className="talimatlar-sayfasi" data-talimatlar>
      <div className="talimatlar-ust">
        <div className="dugmeler">
          {SEKMELER.map(([s, a]) => {
            const n = talimatListesi(v, ben, s).length;
            // Kaldırılan yoksa sekmesi de yok.
            if (s === "kaldirilan" && !n && sekme !== s) return null;
            return (
              <button key={s} type="button" className={`cip cip-dugme${sekme === s ? " secili" : ""}`} aria-pressed={sekme === s} onClick={() => setSekme(s)} data-talimatlar-sekme={s}>
                {t(a)} {n > 0 && <b>{n}</b>}
              </button>
            );
          })}
        </div>
        <input type="search" dir="auto" className="girdi" value={sorgu} onChange={(e) => setSorgu(e.target.value)} placeholder={t("ara")} aria-label={t("ara")} data-talimatlar-ara />
      </div>
      {l.length === 0 && <Bos metin={t("kayitYok")} ikon={<ClipboardCheck size={28} />} />}
      <ul className="talimatlar-liste">
        {l.map((x) => {
          const d = talimatDurumu(x, B);
          const st = sonTarihDurumu(x, B);
          return (
            <li key={x.id} className={x.acil && d !== "kapandi" ? "acil" : ""} data-talimatlar-satir={x.id}>
              <a href={`#/talimat/${x.id}`}>
                <span className="talimatlar-baslik">
                  <b dir="auto">
                    {x.acil && d !== "kapandi" && <AlertTriangle size={15} aria-label={t("tlAcil")} />} {x.baslik}
                  </b>
                  <Rozet ton={TALIMAT_DURUM_TONU[d]}>{t(TALIMAT_DURUM_ADI[d])}</Rozet>
                </span>
                <small className="sonuk">
                  {ad(kisiBul(v, x.olusturan))} → {talimatSorumlulari(x).map((k) => ad(kisiBul(v, k))).join(", ")}
                  {x.sonTarih && (
                    <>
                      {" · "}
                      <span className={st === "gecikti" ? "kotu-yazi" : ""}>
                        {t("tlSonTarih")} {tarihYaz(x.sonTarih, dil, "kisa")}
                      </span>
                    </>
                  )}
                </small>
                <TalimatIlerleme x={x} eksikler />
              </a>
              {sekme === "kaldirilan" && (
                <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => talimatGeriAl(ben, x.id) && bildir(t("bTlGeriAlindi"))} data-talimat-geri-al>
                  <Undo2 size={15} /> {t("geriAl")}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
