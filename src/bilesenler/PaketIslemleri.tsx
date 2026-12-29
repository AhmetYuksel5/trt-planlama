import { Ban, CircleHelp, CircleSlash, ClipboardCheck, CalendarClock, ChevronDown, Mail, MailCheck, SlidersHorizontal, UserRoundPen, VideoOff } from "lucide-react";
import { useState } from "react";
import { surenPaketGunu } from "../bitmisPaket";
import { saatYaz, tarihYaz, useDil } from "../dil";
import { paketTbcMi } from "../etiketler";
import { adimKoyabilir, talimatAdimlari, talimatListesi } from "../talimat";
import { paketIptalEt, paketTbcYaz, talimatAdimEkle, uretimdekiPaketSonucu, videoYanlisPaket, yanlisVideoAdaylari } from "../eylemler";
import { kisiBul, useVeri, type Kisi, type Paket, type YapilmamaNedeni } from "../veri";
import { paketGorebilir, paketIptalEdilebilir, paketMuhabirAtayabilir, paketTbcDegisebilir, teslimGunuBelirleyebilir, uretimdeErteleyebilir, uretimdeYapilmadiDiyebilir, yapabilir } from "../yetki";
import { useGorevPostasi } from "./GorevlendirmeKarti";
import { IslemMenusu } from "./IslemMenusu";
import { MuhabirAtaPenceresi } from "./NewsdeskIslemleri";
import { Icerik, NotKutu, Pencere, bildir } from "./Parcalar";
import { NedenSecimi } from "./PaketSonucu";
import { TarihGirdisi } from "./TarihSaat";
import { bugun, gunEkle } from "../tarih";
import { TeslimGunuPenceresi } from "./TeslimGunu";

/*
 * Paket sayfasının işlemleri (kullanıcı: başlığın altındaki dört düğme yer
 * kaplıyordu; "Görevlendirme" Görev, postası Bildir olsun, basınca açılan şık
 * bir menüde; iptal de gelsin): muhabir ata/değiştir, Görev (görevlendirmede
 * ne söylendi), Bildir (görevlendirme postası), teslim günü, yanlış pakete yazılmış video ve paketi iptal.
 * Menüde yalnız kişinin yapabildikleri; hiçbiri yoksa düğme çizilmez. Görev menüde değil, paket
 * sayfasının künyesinin altında, Yapım dosyası'nın yanında (kullanıcı: aynı şey iki yerde olmasın; her
 * pakette standart).
 */
type Acik = "muhabir" | "teslim" | "video" | "iptal" | "talimat" | "yapilmadi" | null;

export function PaketIslemleri({ ben, paket }: { ben: Kisi; paket: Paket }) {
  const { t } = useDil();
  const v = useVeri();
  const [acik, setAcik] = useState<Acik>(null);
  const posta = useGorevPostasi(ben, paket);
  const muhabirAta = paketMuhabirAtayabilir(ben, v, paket);
  const tbc = paketTbcMi(paket);
  // Stok, feature ve masa paketinin teslim günü (plansız görevde günü görev künyesinde, özel yayında yayının formunda).
  const teslimVar = !paket.planId && !paket.ozelId && !paket.gorev && (paket.durum === "onaylandi" || paket.durum === "uretimde");
  const teslim = teslimVar && teslimGunuBelirleyebilir(ben, paket);
  const iptal = paketIptalEdilebilir(ben, v, paket);
  const yapilmadi = uretimdeYapilmadiDiyebilir(ben, v, paket);
  // Yanlış pakete yazılmış video (kullanıcı: postadan otomatik yazıldı, planlamacı kaldırabilsin); paket sayfasında düğme yok, menüde.
  const videoYanlis = !!paket.video?.trim() && yapabilir(ben, "paketGorevVer") && paketGorebilir(ben, paket, v);
  // Süren talimatı olan kişi yaptığı paketi oradan bağlar (kullanıcı: planlamacı yaptıklarını talimata bağlayabilsin).
  const talimatlar = talimatListesi(v, ben, "suren").filter((x) => adimKoyabilir(x, ben) && !talimatAdimlari(x).some((a) => a.bag?.tur === "paket" && a.bag.id === paket.id));
  const kapat = () => setAcik(null);
  // Kabul edilmiş paket yeniden belirsizleşebilir (kullanıcı: muhabir belli, paketin yapılması değil); TBC'yi kaldırmak "Kesinleşti"yle.
  const tbcOlur = paket.durum === "onaylandi" && !paket.yapimTbc && paketTbcDegisebilir(ben, v, paket);
  return (
    <>
      {(talimatlar.length > 0 || tbcOlur || muhabirAta || posta.gorunur || teslim || videoYanlis || iptal) && (
        <span className="paket-islemleri" data-paket-islemler>
          <IslemMenusu
            etiket={t("piIslemler")}
            dugmeSinifi="dugme dugme-ikincil dugme-kucuk"
            ikon={
              <>
                <SlidersHorizontal size={15} /> {t("piIslemler")} <ChevronDown size={14} />
              </>
            }
            menuSinifi="paket-islem-menusu"
          >
            {muhabirAta && (
              <button type="button" role="menuitem" className="acilir-satir" onClick={() => setAcik("muhabir")} data-paket-muhabir-ata={paket.id}>
                <UserRoundPen size={16} /> {t(tbc ? "nkMuhabirAta" : "nkMuhabirDegistir")}
              </button>
            )}
            {tbcOlur && (
              <button type="button" role="menuitem" className="acilir-satir" onClick={() => confirm(t("tbcYapOnay")) && paketTbcYaz(ben, paket.id, true) && bildir(t("bKaydedildi"))} data-paket-tbc-yap={paket.id}>
                <CircleHelp size={16} /> {t("tbcYap")}
              </button>
            )}
            {posta.gorunur && (
              <button
                type="button"
                role="menuitem"
                className={`acilir-satir${posta.iz ? " iyi-yazi" : ""}`}
                onClick={posta.ac}
                aria-disabled={!posta.adres || undefined}
                title={posta.ipucu}
                data-gorev-postasi={posta.iz ? "gitti" : "yok"}
              >
                {posta.iz ? <MailCheck size={16} /> : <Mail size={16} />} {t(posta.iz ? "piBildirildi" : "piBildir")}
              </button>
            )}
            {teslim && (
              <button type="button" role="menuitem" className="acilir-satir" onClick={() => setAcik("teslim")} data-teslim-belirle={paket.id}>
                <CalendarClock size={16} /> {t("piTeslimGunu")}
              </button>
            )}
            {talimatlar.length > 0 && (
              <button type="button" role="menuitem" className="acilir-satir" onClick={() => setAcik("talimat")} data-paket-talimata>
                <ClipboardCheck size={16} /> {t("tlTalimataBagla")}
              </button>
            )}
            {videoYanlis && (
              <button type="button" role="menuitem" className="acilir-satir" onClick={() => setAcik("video")} data-pk-video-yanlis>
                <VideoOff size={16} /> {t("pkVideoYanlis")}
              </button>
            )}
            {iptal && (
              <>
                <hr />
                {yapilmadi && (
                  <button type="button" role="menuitem" className="acilir-satir" onClick={() => setAcik("yapilmadi")} data-paket-yapilmadi-ac>
                    <CircleSlash size={16} /> {t("piYapilmadi")}
                  </button>
                )}
                <button type="button" role="menuitem" className="acilir-satir kotu-yazi" onClick={() => setAcik("iptal")} data-paket-iptal-ac>
                  <Ban size={16} /> {t("piIptal")}
                </button>
              </>
            )}
          </IslemMenusu>
        </span>
      )}
      {acik === "muhabir" && <MuhabirAtaPenceresi ben={ben} paket={paket} kapat={kapat} />}
      {acik === "teslim" && <TeslimGunuPenceresi ben={ben} p={paket} gun={surenPaketGunu(v, paket)} kapat={kapat} />}
      {acik === "iptal" && <IptalPenceresi ben={ben} paket={paket} kapat={kapat} />}
      {acik === "yapilmadi" && <YapilmadiPenceresi ben={ben} paket={paket} kapat={kapat} />}
      {acik === "video" && <VideoYanlisPenceresi ben={ben} paket={paket} kapat={kapat} />}
      {acik === "talimat" && (
        <Pencere baslik={t("tlTalimataBagla")} alt={<Icerik>{paket.baslik}</Icerik>} kapat={kapat}>
          <ul className="talimat-adaylar">
            {talimatlar.map((x) => (
              <li key={x.id}>
                <button type="button" onClick={() => talimatAdimEkle(ben, x.id, { bag: { tur: "paket", id: paket.id } }) && (bildir(t("bTlBaglandi")), kapat())} data-talimata-bagla={x.id}>
                  <ClipboardCheck size={16} /> <span dir="auto">{x.baslik}</span>
                </button>
              </li>
            ))}
          </ul>
        </Pencere>
      )}
      {posta.pencere}
    </>
  );
}

/*
 * Yanlış pakete yazılmış video: yalnız kaldır ya da muhabirin video bekleyen öbür paketine taşı
 * (eylemler.ts → videoYanlisPaket; paket ilerlemişse video durağına döner).
 */
function VideoYanlisPenceresi({ ben, paket, kapat }: { ben: Kisi; paket: Paket; kapat: () => void }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const [hedef, setHedef] = useState("");
  const adaylar = yanlisVideoAdaylari(v, paket);
  const uygula = () => {
    if (!confirm(t("eminMisin"))) return;
    if (videoYanlisPaket(ben, paket.id, hedef || undefined)) {
      bildir(t(hedef ? "pkVideoTasindi" : "pkVideoKaldirildi"));
      kapat();
    }
  };
  return (
    <Pencere
      baslik={t("pkVideoYanlisPencere")}
      alt={<Icerik>{paket.baslik}</Icerik>}
      kapat={kapat}
      altBilgi={
        <button type="button" className="dugme" onClick={uygula} data-pk-video-yanlis-uygula>
          {t(hedef ? "pkVideoTasi" : "pkVideoKaldir")}
        </button>
      }
    >
      <fieldset className="pk-video-hedef" data-pk-video-hedefler>
        <legend>{t("pkVideoDogruPaket")}</legend>
        <label>
          <input type="radio" name="vy-hedef" checked={!hedef} onChange={() => setHedef("")} data-pk-video-hedef="" />
          {t("pkVideoYalnizKaldir")}
        </label>
        {adaylar.map((x) => (
          <label key={x.id}>
            <input type="radio" name="vy-hedef" checked={hedef === x.id} onChange={() => setHedef(x.id)} data-pk-video-hedef={x.id} />
            <Icerik>{x.baslik}</Icerik>
            {x.sonTarih && <small className="sonuk">{tarihYaz(x.sonTarih, dil, "kisa")}</small>}
          </label>
        ))}
      </fieldset>
    </Pencere>
  );
}

/* Üretimdeki paketin yapılmadığı: haber düştü, muhabir yapamadı (paket kapanır) ya da ertelendi (açık kalır, günü değişir). */
function YapilmadiPenceresi({ ben, paket, kapat }: { ben: Kisi; paket: Paket; kapat: () => void }) {
  const { t } = useDil();
  const v = useVeri();
  const [neden, setNeden] = useState<YapilmamaNedeni | null>(null);
  const [gun, setGun] = useState("");
  const [sebep, setSebep] = useState("");
  const ertele = neden === "ertelendi";
  const gecerli = !!neden && (!ertele || gun > bugun());
  const uygula = () => {
    if (!neden || !gecerli || (!ertele && !confirm(t("piYapilmadiOnay")))) return;
    if (uretimdekiPaketSonucu(ben, paket.id, neden, sebep, ertele ? gun : undefined)) {
      bildir(t(ertele ? "piErtelendi" : "piYapilmadiKaydedildi"));
      kapat();
    }
  };
  return (
    <Pencere baslik={t("piYapilmadi")} alt={<Icerik>{paket.baslik}</Icerik>} kapat={kapat}>
      <div className="form" data-paket-yapilmadi-penceresi>
        <NedenSecimi neden={neden} sec={setNeden} erteleme={uretimdeErteleyebilir(ben, v, paket)} />
        {ertele && (
          <label>
            {t("ynErtelemeGunu")}
            <TarihGirdisi value={gun} min={gunEkle(bugun(), 1)} onChange={(e) => setGun(e.target.value)} data-erteleme-gunu />
          </label>
        )}
        <label>
          {t("piIptalSebep")}
          <textarea dir="auto" rows={2} value={sebep} onChange={(e) => setSebep(e.target.value)} data-paket-yapilmadi-sebep />
        </label>
        <div className="form-alt">
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={kapat}>
            {t("piVazgec")}
          </button>
          <button type="button" className={`dugme dugme-kucuk${ertele ? "" : " dugme-kotu"}`} onClick={uygula} disabled={!gecerli} data-paket-yapilmadi-uygula>
            {t(ertele ? "piErtele" : "piYapilmadiKapat")}
          </button>
        </div>
      </div>
    </Pencere>
  );
}

/* İptal: sebep isteğe bağlı; muhabiri belliyse sorusu bildirimin gideceğini söyler. */
function IptalPenceresi({ ben, paket, kapat }: { ben: Kisi; paket: Paket; kapat: () => void }) {
  const { t } = useDil();
  const [sebep, setSebep] = useState("");
  const bildirimli = !!paket.muhabirId && !paket.muhabirTbc;
  const iptalEt = () => {
    if (!confirm(t(bildirimli ? "piIptalOnayBildirimli" : "piIptalOnay"))) return;
    if (paketIptalEt(ben, paket.id, sebep)) {
      bildir(t("piIptalEdildi"));
      kapat();
    }
  };
  return (
    <Pencere baslik={t("piIptal")} alt={<Icerik>{paket.baslik}</Icerik>} kapat={kapat}>
      <div className="form" data-paket-iptal-formu>
        <label>
          {t("piIptalSebep")}
          <textarea dir="auto" rows={3} value={sebep} onChange={(e) => setSebep(e.target.value)} data-paket-iptal-sebep />
        </label>
        <div className="form-alt">
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={kapat}>
            {t("piVazgec")}
          </button>
          <button type="button" className="dugme dugme-kotu dugme-kucuk" onClick={iptalEt} data-paket-iptal-et>
            <Ban size={15} /> {t("piIptal")}
          </button>
        </div>
      </div>
    </Pencere>
  );
}

/* İptal edilen paketin satırı: kim, ne zaman, neden (muhabir de görür). */
export function IptalSatiri({ paket }: { paket: Paket }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const i = paket.iptal;
  if (!i || paket.durum !== "iptal") return null;
  return (
    <NotKutu ton="uyari" ikon={<Ban size={16} />}>
      <span data-paket-iptal-satiri>
        <b>{t("piIptalSatiri", { kisi: ad(kisiBul(v, i.kisiId)), zaman: `${tarihYaz(i.zaman, dil, "kisa")} ${saatYaz(i.zaman, dil)}` })}</b>
        {i.sebep && (
          <>
            {" · "}
            <span dir="auto">{i.sebep}</span>
          </>
        )}
      </span>
    </NotKutu>
  );
}
