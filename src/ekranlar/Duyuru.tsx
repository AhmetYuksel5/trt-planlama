import { Loader2, Megaphone, Send } from "lucide-react";
import { useState } from "react";
import { GeriBag } from "../bilesenler/GeriBag";
import { Kart, bildir, icerikAlani } from "../bilesenler/Parcalar";
import { GERCEK } from "../kip";
import { govdeliHtml, planPostasi } from "../planGonder";
import { postaGonder } from "../posta-kapi";
import { kapiHatasi } from "../yz";
import { useDil } from "../dil";
import type { GidenEposta } from "../eposta";
import { bugun } from "../tarih";
import { ulasilanMuhabir } from "../muhabirIletisim";
import { kisiBul, muhabirler, useVeri } from "../veri";
import { SayfaBasi } from "./ana/Planlama";
import { AliciAlanlari, EpostaOnizleme, GonderDugmeleri, adresler, metinAr, sonKime } from "./oneri/Eposta";

/*
 * Genel duyuru e-postası (kullanıcı: plan maili gibi, Kime planlama, BCC'de bütün muhabirler hazır).
 * Çağrıdan farkı: yanıt beklenmez, kayıt ve etiket yok; izinliler de dahil (duyuru herkese), pasifler hariç.
 * Seçim çağrı listesini değiştirmez. Gönderim sistemin postasıyla (kullanıcı: doğrudan sistemden), plan
 * postası gibi Next Day şablonundaki gönderen adresinden; Outlook/telefon yedek yol. Kapı Planlama'ya
 * BCC'de 500 alıcıya kadar izin veriyor (worker/src/index.ts → POSTA_TOPLU_SINIR).
 */
const TOPLU_SINIR = 500;
export function Duyuru() {
  const { t } = useDil();
  const v = useVeri();
  const [kime, setKime] = useState(sonKime(v));
  const [bcc, setBcc] = useState<string[]>(() => muhabirler(v).filter((k) => !k.pasif).map((k) => k.id));
  const [konu, setKonu] = useState(metinAr("duyuruKonusu"));
  const [govde, setGovde] = useState(metinAr("duyuruSablonu"));
  const eposta: GidenEposta = { kime, bcc: adresler(v, bcc), konu, govde };
  // İki adresi olan bir muhabir: ekranda kişi, kapının sınırında adres sayılır.
  const kisi = ulasilanMuhabir(bcc.map((id) => kisiBul(v, id)), eposta.bcc);
  const gonderen = planPostasi(v, "nextday", bugun()).gonderen;
  const [gidiyor, setGidiyor] = useState(false);
  const gonder = async () => {
    if (gidiyor || !konu.trim() || !govde.trim()) return;
    if (eposta.bcc.length + 2 > TOPLU_SINIR) return bildir(t("duyuruCokAlici", { n: TOPLU_SINIR }));
    if (!confirm(t("duyuruOnay", { n: kisi }))) return;
    setGidiyor(true);
    const r = GERCEK
      ? await postaGonder({ kime: kime.trim() ? [kime.trim()] : [], ...(gonderen ? { gonderen } : {}), bcc: eposta.bcc, konu: konu.trim(), metin: govde, html: govdeliHtml(govde, "") })
      : { tamam: true as const };
    setGidiyor(false);
    if ("hata" in r && r.hata === "gonderenYetki") return bildir(t("pgGonderenYetki", { adres: gonderen }));
    if ("hata" in r) return bildir(r.hata === "eksikKimlik" ? t("bPostaCekKimlikYok") : r.hata === "kapali" ? t("bPostaCekKapali") : kapiHatasi(r, t("bPostaGonderHata")));
    bildir(t("duyuruGitti", { n: kisi }));
  };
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
          <EpostaOnizleme eposta={eposta} alici={kisi} govde={govde} setGovde={setGovde} />
          {gonderen && (
            <small className="soluk" data-duyuru-gonderen>
              {t("pgGonderen")}: <bdi dir="ltr">{gonderen}</bdi>
            </small>
          )}
          <div className="form-alt">
            <button type="button" className="dugme" disabled={gidiyor || !konu.trim() || !govde.trim() || !eposta.bcc.length} onClick={() => void gonder()} data-duyuru-gonder>
              {gidiyor ? <Loader2 size={16} className="donen" /> : <Send size={16} />} {t("gonder")}
            </button>
          </div>
          <details className="duyuru-yedek">
            <summary>{t("duyuruBaskaYol")}</summary>
            <GonderDugmeleri eposta={eposta} dosyaAdi={`duyuru-${bugun()}.eml`} />
          </details>
        </div>
      </Kart>
    </>
  );
}
