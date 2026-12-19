import { FolderOpen, Mail, MessageCircle } from "lucide-react";
import { useState, type ReactNode } from "react";
import { oburAd, useDil } from "../dil";
import { KISI_DURUM_ADI, sehirAdi } from "../etiketler";
import { kisiBugunDurumu, kisiOzeti, muhabirAdresi, type PostaYaniti } from "../muhabirIletisim";
import { useVeri, type Kisi } from "../veri";
import { birimAdi, disMuhabirMi, gorevAdi } from "../yapi";
import { kisitliKisi, sayfaGorebilir } from "../yetki";
import type { PostaSablonu } from "../ekranlar/posta/Posta";
import { IsPostasiPenceresi } from "./IsPostasi";
import { IslemMenusu } from "./IslemMenusu";
import { Avatar } from "./Parcalar";
import { WhatsAppDugmesi } from "./WhatsApp";

/*
 * Kişi çipi (yeni mimari; belgeler/planlama-yeni-mimari.md): muhabirin adı
 * geçtiği çalışma ekranlarında aynı bileşen. Ada basınca küçük kart: şehir,
 * ünvan, bugünkü durum (izin ve saha kaydından), açık işleri, WhatsApp,
 * posta (konu bağlamdan), kişinin sayfası. Önce muhabire ulaşmak için
 * profiline gitmek gerekiyordu; iletişim düğmesi yalnız Programlar'ın
 * içerik kartındaydı. Kart yalnız basınca açılır (tablo üstünde gezerken
 * patlamasın). Kısıtlı kişi (muhabirin kendisi) yalnız adı görür; çıktıda,
 * posta balonunda ve bildirimde de yalnız ad yazılır, çip kullanılmaz.
 */

const kisiSayfasi = (k: Kisi) => (disMuhabirMi(k) ? "muhabirler" : "personel");

/** İletişim düğmeleri; kartın içinde ve satır sonunda aynı sıra: WhatsApp, posta, kişinin sayfası. */
/** `sablonlar`: posta penceresinde gövdenin üstünde seçilecek şablonlar (özel yayın görevi…). */
export function KisiIletisim({ ben, kisi, konu, onPosta, dosya = true, yanit, sablonlar }: { ben: Kisi; kisi: Kisi; konu: string; onPosta?: () => void; dosya?: boolean; yanit?: PostaYaniti; sablonlar?: PostaSablonu[] }) {
  const { t } = useDil();
  const [posta, setPosta] = useState(false);
  if (kisitliKisi(ben)) return null;
  const adres = yanit?.kime || muhabirAdresi(kisi);
  const sayfa = kisiSayfasi(kisi);
  return (
    <span className="kisi-iletisim" data-kisi-iletisim={kisi.id}>
      {kisi.telefon ? (
        <WhatsAppDugmesi telefon={kisi.telefon} />
      ) : (
        <span className="ikon-dugme pasif" aria-disabled="true" title={t("kcTelefonYok")} aria-label={t("kcTelefonYok")}>
          <MessageCircle size={17} />
        </span>
      )}
      <button
        type="button"
        className="ikon-dugme"
        aria-disabled={!adres || undefined}
        title={!adres ? t("kcAdresYok") : yanit ? t("postaYanitla") : t("postaYeni")}
        aria-label={!adres ? t("kcAdresYok") : yanit ? t("postaYanitla") : t("postaYeni")}
        onClick={() => adres && (onPosta ? onPosta() : setPosta(true))}
        data-is-postasi={yanit ? "yanit" : ""}
      >
        <Mail size={17} />
      </button>
      {dosya && sayfaGorebilir(ben, sayfa) && (
        <a className="ikon-dugme" href={`#/${sayfa}/${kisi.id}`} title={t("kcDosya")} aria-label={t("kcDosya")} data-kisi-dosya>
          <FolderOpen size={17} />
        </a>
      )}
      {posta && <IsPostasiPenceresi ben={ben} kisi={kisi} konu={konu} yanit={yanit} sablonlar={sablonlar} kapat={() => setPosta(false)} />}
    </span>
  );
}

/**
 * `sade`: yalnız avatar (ad ipucunda); plan satırlarında ad zaten çıktının
 * biçimiyle ("YER / ad") yazılı, çip onu tekrar etmesin.
 */
export function KisiCipi({ ben, kisi, konu = "", ek, sade = false, yanit }: { ben: Kisi; kisi?: Kisi; konu?: string; ek?: ReactNode; sade?: boolean; yanit?: PostaYaniti }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const [posta, setPosta] = useState(false);
  if (!kisi) return null;
  const adi = ad(kisi);
  // Muhabir başka muhabiri ve iletişim kartını görmüyor: yalnız ad.
  if (kisitliKisi(ben))
    return sade ? (
      <Avatar kisi={kisi} boy="kucuk" />
    ) : (
      <span className="kisi-cipi duz">
        <Avatar kisi={kisi} boy="kucuk" /> <bdi>{adi}</bdi>
      </span>
    );
  const durum = kisiBugunDurumu(v, kisi);
  const oz = kisiOzeti(v, kisi.id);
  const obur = oburAd(kisi.ad, dil);
  return (
    <span className="kisi-cipi-kap" data-kisi-cipi={kisi.id}>
      <IslemMenusu
        etiket={adi}
        dugmeSinifi={`kisi-cipi${sade ? " sade" : ""}${durum === "izinli" ? " izinli" : ""}`}
        menuSinifi="kisi-karti"
        katman
        ikon={
          <>
            <Avatar kisi={kisi} boy="kucuk" />
            {!sade && <bdi>{adi}</bdi>}
            {ek}
          </>
        }
      >
        <div className="kisi-karti-bas">
          <Avatar kisi={kisi} />
          <div>
            <b>
              <bdi>{adi}</bdi>
            </b>
            {obur && <small><bdi>{obur}</bdi></small>}
            <small>
              {[kisi.sehir && sehirAdi(kisi.sehir), disMuhabirMi(kisi) ? gorevAdi(kisi.gorev) : birimAdi(kisi.birim)].filter(Boolean).join(" · ")}
            </small>
          </div>
        </div>
        <div className="kisi-karti-satir">
          <span className={`durum-hap kd-${durum}`} data-kisi-durum={durum}>
            {t(KISI_DURUM_ADI[durum])}
          </span>
          <span className="sonuk">{t("kcAcikIsler", { o: oz.oneri, t: oz.takip, p: oz.paket })}</span>
        </div>
        <div className="kisi-karti-eylem" onClick={(e) => e.stopPropagation()}>
          <KisiIletisim ben={ben} kisi={kisi} konu={konu} yanit={yanit} onPosta={() => setPosta(true)} />
        </div>
      </IslemMenusu>
      {posta && <IsPostasiPenceresi ben={ben} kisi={kisi} konu={konu} yanit={yanit} kapat={() => setPosta(false)} />}
    </span>
  );
}
