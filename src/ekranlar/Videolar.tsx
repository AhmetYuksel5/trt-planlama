import { Clock, ExternalLink, Film, Play } from "lucide-react";
import { useState } from "react";
import { Avatar, Bos, Icerik, Pencere, Rozet } from "../bilesenler/Parcalar";
import { TransferKarti } from "../bilesenler/TransferKarti";
import { gecenSure, tarihYaz, useDil } from "../dil";
import { SERVIS_ADI } from "../transfer";
import { kisiBul, useVeri, type Kisi } from "../veri";
import { kalanGun, vitrinVideolari, type VitrinOgesi } from "../vitrin";
import { SayfaBasi } from "./ana/Planlama";

/*
 * Videolar (kullanıcı: gelen paketlerin videoları video sitesi gibi; başlık, kısa açıklama, yapan).
 * Kural vitrin.ts'de: elimizdekinin başka gösterimi, süresi biten kalkar. Liste açılınca hiçbir
 * video indirilmez (muhabirin dosyaları): kartta yalnız servisin küçük resmi, oynatma basınca
 * pencerede, servisin kendi oynatıcısında (TransferKarti; YouTube gömülü).
 */
export default function Videolar({ ben }: { ben: Kisi }) {
  const { t } = useDil();
  const v = useVeri();
  const liste = vitrinVideolari(v, ben);
  const [acikId, setAcikId] = useState<string | null>(null);
  const acik = liste.find((o) => o.paket.id === acikId);
  return (
    <>
      <SayfaBasi ikon={<Film size={26} />} baslik={t("mVideolar")} alt={liste.length ? t("vtOzet", { n: liste.length }) : undefined} />
      {liste.length === 0 ? (
        <Bos metin={t("vtYok")} ikon={<Film size={28} />} />
      ) : (
        <div className="vitrin" data-vitrin>
          {liste.map((o) => (
            <VitrinKarti key={o.paket.id} o={o} ac={() => setAcikId(o.paket.id)} />
          ))}
        </div>
      )}
      {acik && <VitrinPenceresi o={acik} kapat={() => setAcikId(null)} />}
    </>
  );
}

const kucukResim = (o: VitrinOgesi) => (o.youtube ? `https://i.ytimg.com/vi/${o.youtube}/hqdefault.jpg` : o.transfer?.kucukResim);

function VitrinKarti({ o, ac }: { o: VitrinOgesi; ac: () => void }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const [resimYok, setResimYok] = useState(false);
  const muhabir = kisiBul(v, o.paket.muhabirId);
  const resim = kucukResim(o);
  const kalan = kalanGun(o);
  return (
    <button type="button" className="vitrin-kart" onClick={ac} data-vitrin-paket={o.paket.id}>
      <span className="vitrin-medya">
        {resim && !resimYok ? (
          <img src={resim} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setResimYok(true)} />
        ) : null}
        <Play size={36} className="vitrin-oynat" aria-hidden="true" />
        <span className="vitrin-servis">{o.youtube ? "YouTube" : o.transfer ? SERVIS_ADI[o.transfer.servis] : t("vtBaglanti")}</span>
      </span>
      <span className="vitrin-govde">
        <Avatar kisi={muhabir} boy="kucuk" />
        <span className="vitrin-yazi">
          <Icerik blok className="vitrin-baslik">
            {o.paket.baslik}
          </Icerik>
          {o.paket.aciklama?.trim() && (
            <Icerik blok className="vitrin-aciklama">
              {o.paket.aciklama}
            </Icerik>
          )}
          <small className="vitrin-kunye">
            {muhabir && <bdi>{ad(muhabir)}</bdi>}
            {muhabir && " · "}
            {gecenSure(o.zaman)}
            {kalan !== undefined && (
              <span data-vitrin-kalan={kalan}>
                {" "}
                <Rozet ton={kalan <= 2 ? "uyari" : ""}>
                  <Clock size={12} /> {t("vtKalan", { n: kalan })}
                </Rozet>
              </span>
            )}
          </small>
        </span>
      </span>
    </button>
  );
}

function VitrinPenceresi({ o, kapat }: { o: VitrinOgesi; kapat: () => void }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const muhabir = kisiBul(v, o.paket.muhabirId);
  return (
    <Pencere
      genis
      icerikBasligi
      baslik={<Icerik>{o.paket.baslik}</Icerik>}
      alt={
        <>
          {muhabir && <bdi>{ad(muhabir)}</bdi>}
          {muhabir && " · "}
          {tarihYaz(o.zaman.slice(0, 10), dil, "kisa")}
        </>
      }
      kapat={kapat}
    >
      <div className="vitrin-oynatici" data-vitrin-oynatici={o.paket.id}>
        {o.youtube ? (
          <div className="transfer-onizleme">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${o.youtube}?autoplay=1`}
              title={o.paket.baslik}
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        ) : o.transfer ? (
          <TransferKarti t={o.transfer} zaman={o.zaman} hemen />
        ) : (
          <a className="dugme" href={o.video} target="_blank" rel="noopener noreferrer" data-vitrin-ac>
            <ExternalLink size={16} /> {t("vtVideoyuAc")}
          </a>
        )}
      </div>
      {o.paket.aciklama?.trim() && (
        <p className="ara-ust-3">
          <Icerik blok>{o.paket.aciklama}</Icerik>
        </p>
      )}
      <div className="dugmeler ara-ust-3">
        <a className="dugme dugme-ikincil" href={`#/paketler/${o.paket.id}`} onClick={kapat} data-vitrin-paket-ac>
          {t("vtPaketiAc")}
        </a>
      </div>
    </Pencere>
  );
}
