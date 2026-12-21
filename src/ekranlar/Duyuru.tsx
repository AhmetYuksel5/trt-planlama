import { Megaphone } from "lucide-react";
import { useState } from "react";
import { GeriBag } from "../bilesenler/GeriBag";
import { Kart, icerikAlani } from "../bilesenler/Parcalar";
import { useDil } from "../dil";
import type { GidenEposta } from "../eposta";
import { bugun } from "../tarih";
import { muhabirler, useVeri } from "../veri";
import { SayfaBasi } from "./ana/Planlama";
import { AliciAlanlari, EpostaOnizleme, GonderDugmeleri, adresler, metinAr, sonKime } from "./oneri/Eposta";

/*
 * Genel duyuru e-postası (kullanıcı: plan maili gibi, Kime planlama, BCC'de bütün muhabirler hazır).
 * Çağrıdan farkı: yanıt beklenmez, kayıt ve etiket yok; izinliler de dahil (duyuru herkese), pasifler hariç.
 * Seçim çağrı listesini değiştirmez.
 */
export function Duyuru() {
  const { t } = useDil();
  const v = useVeri();
  const [kime, setKime] = useState(sonKime(v));
  const [bcc, setBcc] = useState<string[]>(() => muhabirler(v).filter((k) => !k.pasif).map((k) => k.id));
  const [konu, setKonu] = useState(metinAr("duyuruKonusu"));
  const [govde, setGovde] = useState(metinAr("duyuruSablonu"));
  const eposta: GidenEposta = { kime, bcc: adresler(v, bcc), konu, govde };
  return (
    <>
      <GeriBag href="#/muhabirler" metin={t("mMuhabirler")} />
      <SayfaBasi ikon={<Megaphone size={26} />} baslik={t("duyuruEpostasi")} />
      <Kart>
        <div className="form" data-duyuru>
          <AliciAlanlari kime={kime} setKime={setKime} bcc={bcc} setBcc={setBcc} kalici={false} />
          <label>
            {t("konu")}
            <input className="girdi" {...icerikAlani} value={konu} onChange={(e) => setKonu(e.target.value)} data-duyuru-konu />
          </label>
          <EpostaOnizleme eposta={eposta} govde={govde} setGovde={setGovde} />
          <GonderDugmeleri eposta={eposta} dosyaAdi={`duyuru-${bugun()}.eml`} />
        </div>
      </Kart>
    </>
  );
}
