import { ArrowUpRight, AtSign, Check, CheckCheck, RotateCcw, Search } from "lucide-react";
import { AnildigimNotlar } from "../bilesenler/Anma";
import { useState } from "react";
import { sozcuklerUyar } from "../arama";
import { sureYazisi } from "../bilesenler/AsamaKutulari";
import { GeriBag } from "../bilesenler/GeriBag";
import { yolAdimiAdi } from "../bilesenler/OneriYolu";
import { Avatar, Bos, Icerik, Kart, bildir } from "../bilesenler/Parcalar";
import { OneriDurumRozeti } from "../bilesenler/Tablolar";
import { BICIM_KODU, sehirAdi } from "../etiketler";
import { gecenSure, tarihYaz, useDil, type Anahtar } from "../dil";
import { mesajKonusuKapat } from "../eylemler";
import { anahtarKonusu, kisininKonulari, konuBasligi, konuMuhabiri, konuOnerisi, konuSayfasi, type MesajKonusu } from "../mesajlasma";
import { beklemeTonu, karsiTaraf, konuIsi, kutuyuKur, type KapanmaNedeni, type KonuIsi, type KutuBolumu, type KutuSatiri } from "../mesajKutusu";
import { teslimeKalan } from "../stokSayfasi";
import { bugun } from "../tarih";
import { kisiBul, useVeri, type Bicim, type Durum, type Kisi } from "../veri";
import { birimAdi, disMuhabirMi } from "../yapi";
import { useAdimDurumu } from "../yol";
import { kisitliKisi, yapabilir } from "../yetki";
import { SayfaBasi } from "./ana/Planlama";
import { IsYazismasi } from "./oneri/Yazisma";

/*
 * Anmalar (kullanıcı: Mesajlar'daki işin yazışmaları aslında anma, buraya alındı; Mesajlar kişiden
 * kişiye oldu, ekranlar/Mesajlar.tsx). Başta notlarda anıldığı yerler (AnildigimNotlar), altında
 * işlerin yazışmaları.
 *
 * İşlerin yazışmaları (kullanıcı: yazışmanın nereden okunup takip edileceği belli
 * değildi; Posta'ya karışmasın; sonra: sayfa iş akışının devamlılığı için
 * önemli ama düz ve vurgusuz, beş tasarımcının ortak önerisi): kişinin
 * katıldığı iş yazışmaları sıraya göre üç bölümde (mesajKutusu.ts): yanıt
 * sende (en uzun bekleyen üstte), karşı tarafta, katlı kapalı. Satırda karşı
 * tarafın avatarı, Arapça başlık, işin tek çizgisi (tür, masa, yol, kimde,
 * teslim) ve son mesaj; konuşmanın başında aynı çizginin geniş hali. İçerik
 * her dilde sağdan sola ve sağa yaslı (`Icerik blok`, mesaj metni `dir="auto"`).
 */

const KAPANMA_ADI: Record<KapanmaNedeni, Anahtar> = { elle: "mjKapanmaElle", selam: "mjKapanmaSelam", bitti: "mjKapanmaBitti" };
const BOLUM_ADI: Record<KutuBolumu, Anahtar> = { sende: "mjYanitSende", karsida: "mjKarsida", kapali: "mjKapali" };

export function Anmalar({ ben, secili }: { ben: Kisi; secili?: string }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const [ara, setAra] = useState("");
  const [kapaliAcik, setKapaliAcik] = useAdimDurumu<boolean>("anmalar:kapali", false);
  const degerlendirir = yapabilir(ben, "oneriDegerlendir");
  const konular = kisininKonulari(v, ben, degerlendirir);
  const uyan = ara.trim()
    ? konular.filter((k) => {
        const m = kisiBul(v, konuMuhabiri(v, k.konu));
        return sozcuklerUyar([konuBasligi(v, k.konu), m ? ad(m) : "", typeof m?.ad === "object" ? Object.values(m.ad).join(" ") : ""].join(" "), ara);
      })
    : konular;
  const kutu = kutuyuKur(v, ben, uyan);
  const konu = secili ? anahtarKonusu(secili) : null;
  const seciliSatir = [...kutu.sende, ...kutu.karsida, ...kutu.kapali].find((k) => k.anahtar === secili);
  const okunmamis = konular.reduce((n, k) => n + (k.okunmamis > 0 ? 1 : 0), 0);
  const satirlar = (l: KutuSatiri[]) => (
    <ul className="mesaj-konulari">
      {l.map((s) => (
        <KonuSatiri key={s.anahtar} ben={ben} s={s} secili={s.anahtar === secili} />
      ))}
    </ul>
  );
  const bolumBasi = (b: KutuBolumu, n: number) => (
    <h3 className={`mk-bolum mk-bolum-${b}`} data-mesaj-bolum-basi={b}>
      {t(BOLUM_ADI[b])} <em>{n}</em>
    </h3>
  );
  return (
    <>
      <SayfaBasi ikon={<AtSign size={26} />} baslik={t("mAnmalar")} />
      {!konu && <AnildigimNotlar ben={ben} />}
      <div className={`mesaj-duzen${konu ? " secili" : ""}`}>
        <Kart className="mesaj-liste">
          <div className="mk-ara">
            <label className="arama arama-kutu">
              <Search size={16} aria-hidden />
              <input type="search" value={ara} onChange={(e) => setAra(e.target.value)} placeholder={t("ara")} aria-label={t("ara")} data-mesaj-ara />
            </label>
            {okunmamis > 0 && (
              <span className="mk-okunmamis-sayi" title={t("msOkunmamis")} data-mesaj-okunmamis-toplam={okunmamis}>
                {okunmamis}
              </span>
            )}
          </div>
          {konular.length === 0 ? (
            <Bos metin={t("msYok")} />
          ) : uyan.length === 0 ? (
            <Bos metin={t("mjAramaYok")} />
          ) : (
            <>
              <section className="mk-grup" data-mesaj-bolum="sende">
                {bolumBasi("sende", kutu.sende.length)}
                {kutu.sende.length ? satirlar(kutu.sende) : <p className="mk-bos sonuk" data-mesaj-bekleyen-yok>
                  <CheckCheck size={15} aria-hidden /> {t("mjBekleyenYok")}
                </p>}
              </section>
              {kutu.karsida.length > 0 && (
                <section className="mk-grup" data-mesaj-bolum="karsida">
                  {bolumBasi("karsida", kutu.karsida.length)}
                  {satirlar(kutu.karsida)}
                </section>
              )}
              {kutu.kapali.length > 0 && (
                <details
                  className="mk-grup mk-kapali"
                  data-mesaj-bolum="kapali"
                  open={kapaliAcik || seciliSatir?.bolum === "kapali" || !!ara.trim()}
                  onToggle={(e) => setKapaliAcik((e.target as HTMLDetailsElement).open)}
                >
                  <summary>{bolumBasi("kapali", kutu.kapali.length)}</summary>
                  {satirlar(kutu.kapali)}
                </details>
              )}
            </>
          )}
        </Kart>
        {konu && (
          <section className="kart mesaj-konusma" data-mesaj-konusma={secili}>
            <KonusmaBasi ben={ben} konu={konu} satir={seciliSatir} />
            {/* Katılmadığı konuyu personel okur (yazamaz); muhabir yalnız kendi işini. */}
            {seciliSatir || (ben.birim !== "muhabir" && !ben.kontrolBekliyor && konuMuhabiri(v, konu)) ? (
              <IsYazismasi key={secili} ben={ben} konu={konu} kart={false} olaylar />
            ) : (
              <Bos metin={t("msYok")} />
            )}
          </section>
        )}
      </div>
    </>
  );
}

/* Kişinin yanındaki yer: dış muhabirde şehir, ekipte birim. */
const kisiYeri = (k?: Kisi) => (k ? (disMuhabirMi(k) && k.sehir ? sehirAdi(k.sehir) : birimAdi(k.birim)) : "");

/* Satır: karşı tarafın avatarı; ad ve yer, bekleme; Arapça başlık; işin çizgisi; son mesaj. */
function KonuSatiri({ ben, s, secili }: { ben: Kisi; s: KutuSatiri; secili: boolean }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const karsi = kisiBul(v, karsiTaraf(v, ben, s));
  const yazan = kisiBul(v, s.son.kisiId);
  const is = konuIsi(v, s.konu, kisitliKisi(ben));
  const ton = beklemeTonu(s);
  const yer = kisiYeri(karsi);
  return (
    <li>
      <a
        href={`#/anmalar/${s.anahtar}`}
        className={`mesaj-konu mk-${s.bolum}${s.okunmamis ? " okunmamis" : ""}${secili ? " secili" : ""}`}
        aria-current={secili ? "true" : undefined}
        data-mesaj-konu={s.anahtar}
        data-mesaj-satir-bolum={s.bolum}
      >
        <Avatar kisi={karsi} />
        <span className="mk-govde">
          <span className="mk-ust">
            <span className="mk-kim">
              <b>{ad(karsi)}</b>
              {yer && <span className="sonuk"> · {yer}</span>}
            </span>
            <span className={`mk-bekleme${ton ? ` ${ton}` : ""}`} data-mesaj-bekleme={ton || "sakin"}>
              {s.bolum === "kapali" ? (
                <>
                  <time dateTime={s.son.zaman}>{gecenSure(s.son.zaman, dil)}</time>
                  {s.kapanma && <small> · {t(KAPANMA_ADI[s.kapanma])}</small>}
                </>
              ) : (
                <>
                  <time dateTime={s.beri}>{sureYazisi(Math.max(60_000, Date.now() - new Date(s.beri).getTime()), t)}</time>{" "}
                  <small>{t(s.bolum === "sende" ? "mjBekliyor" : "mjYanitYok")}</small>
                </>
              )}
            </span>
          </span>
          <Icerik blok className="mk-baslik">
            {konuBasligi(v, s.konu)}
          </Icerik>
          <IsCizgisi ben={ben} konu={s.konu} is={is} d={v} />
          <span className="mk-son">
            <small className="mk-yazan">{yazan?.id === ben.id ? t("mjSen") : ad(yazan)}:</small>
            <span className="mk-metin" dir="auto">
              {s.son.metin}
            </span>
            {s.okunmamis > 0 && (
              <em className="dugme-sayi" data-mesaj-okunmamis>
                {s.okunmamis}
              </em>
            )}
          </span>
        </span>
      </a>
    </li>
  );
}

/*
 * İşin çizgisi: tür (öneri ya da biçim kodu), masa noktası, yolun mini
 * çubuğu, şimdiki aşama ve kimde · ne zamandan beri, teslim yakınsa çip.
 * Satırda tek satır; konuşmanın başında (`genis`) çubuk uzun, teslim günüyle.
 */
function IsCizgisi({ ben, konu, is, d, genis = false }: { ben: Kisi; konu: MesajKonusu; is: KonuIsi; d: Durum; genis?: boolean }) {
  const { t, ad, dil } = useDil();
  const tur = is.tur === "oneri" ? t("mjOneri") : is.bicim && is.bicim in BICIM_KODU ? BICIM_KODU[is.bicim as Bicim] : "PKG";
  const kimKisi = is.kimde?.kisiId ? kisiBul(d, is.kimde.kisiId) : undefined;
  const kim = kimKisi ? ad(kimKisi) : is.kimde?.birim ? birimAdi(is.kimde.birim) : "";
  const asama = is.asama ?? (is.yolAdimi ? t(yolAdimiAdi(is.yolAdimi, is.gundem)) : is.bitti ? t("oyBitti") : "");
  const kalan = is.teslim ? teslimeKalan(is.teslim, bugun()) : undefined;
  const o = kisitliKisi(ben) && is.tur === "oneri" ? konuOnerisi(d, konu) : undefined;
  const masa = is.masa === "program" || is.masa === "ekonomi" || is.masa === "spor" ? is.masa : undefined;
  return (
    <span className={`mk-is${genis ? " genis" : ""}`} data-mesaj-is-cizgisi>
      <span className="mk-tur">{tur}</span>
      {masa && (
        <span className="mk-masa" data-masa={masa}>
          {birimAdi(masa)}
        </span>
      )}
      {is.adimlar.length > 0 && (
        <span className="mk-serit" role="img" aria-label={asama}>
          {is.adimlar.map((a, i) => (
            <i key={i} className={`oy-${a}`} />
          ))}
        </span>
      )}
      {asama && <span className="mk-asama">{asama}</span>}
      {kim && (
        <span className="mk-kimde sonuk">
          {kim}
          {is.beri && <> · {sureYazisi(Math.max(60_000, Date.now() - new Date(is.beri).getTime()), t)}</>}
        </span>
      )}
      {o && <OneriDurumRozeti oneri={o} />}
      {kalan !== undefined && (genis || kalan <= 1) && (
        <span className={`mk-teslim${kalan < 0 ? " kotu" : kalan <= 1 ? " dikkat" : ""}`} data-mesaj-teslim={kalan}>
          {kalan < 0 ? t("skGunGecikti", { n: -kalan }) : kalan === 0 ? t("skBugunTeslim") : kalan === 1 ? t("mjTeslimYarin") : `${t("teslim")}: ${tarihYaz(is.teslim!, dil, "kisa")}`}
        </span>
      )}
    </span>
  );
}

/* Konuşmanın başı: geri, Arapça başlık, işin çizgisi; "Yanıt gerekmez" ya da "Yeniden aç", "İşi aç". */
function KonusmaBasi({ ben, konu, satir }: { ben: Kisi; konu: MesajKonusu; satir?: KutuSatiri }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const karsi = kisiBul(v, satir ? karsiTaraf(v, ben, satir) : konuMuhabiri(v, konu));
  const yer = kisiYeri(karsi);
  const is = konuIsi(v, konu, kisitliKisi(ben));
  const elle = satir?.kapanma === "elle";
  const kapat = () => {
    if (!satir) return;
    if (mesajKonusuKapat(ben, satir.anahtar, elle ? null : satir.son.zaman) && !elle) {
      bildir(t("mjKapaliya"));
      location.hash = "#/anmalar";
    }
  };
  return (
    <div className="mesaj-konusma-bas">
      <div className="mkb-ust">
        <GeriBag href="#/anmalar" metin={t("mAnmalar")} />
        <span className="mkb-araclar">
          {satir && (satir.bolum !== "kapali" || elle) && (
            <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={kapat} data-mesaj-kapat={elle ? "ac" : "kapat"}>
              {elle ? <RotateCcw size={14} /> : <Check size={14} />} {t(elle ? "mjYenidenAc" : "mjYanitGerekmez")}
            </button>
          )}
          <a className="dugme dugme-ikincil dugme-kucuk" href={konuSayfasi(v, konu)} data-mesaj-is>
            <ArrowUpRight size={14} /> {t("msIsiAc")}
          </a>
        </span>
      </div>
      {karsi && (
        <span className="mkb-kim" data-mesaj-karsi={karsi.id}>
          <Avatar kisi={karsi} boy="kucuk" />
          <b>{ad(karsi)}</b>
          {yer && <span className="sonuk">· {yer}</span>}
        </span>
      )}
      <Icerik blok className="mkb-baslik">
        {konuBasligi(v, konu)}
      </Icerik>
      <IsCizgisi ben={ben} konu={konu} is={is} d={v} genis />
    </div>
  );
}
