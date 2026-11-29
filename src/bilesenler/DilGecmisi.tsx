import { ChevronDown, History, SpellCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { saatYaz, tarihYaz, gunAdi, useDil } from "../dil";
import { dilGecmisi, dilGecmisiGunleri } from "../dilGecmisi";
import { kisiAr } from "../etiketler";
import { HarekeliMetin } from "./Hareke";
import { Bos, Icerik, Kart } from "./Parcalar";
import { bugun, gunEkle } from "../tarih";
import { kisiBul, useVeri } from "../veri";
import { SayfaBasi } from "../ekranlar/ana/Planlama";

/* Menüde ve sayfada aynı liste: kayıt değişmedikçe yeniden kurulmasın (menü her çizimde soruyor). */
const useDilGecmisi = () => {
  const v = useVeri();
  const B = bugun();
  return useMemo(() => dilGecmisi(v, B), [v.paketler, v.hareketler, B]);
};

const acikIs = () => (typeof location !== "undefined" && location.hash.startsWith("#/dil/") ? decodeURIComponent(location.hash.slice(6)) : "");

/*
 * Sol menüde (ve telefonun menü panelinde) Script Editor'ün son yedi günü: gün gün, güne basınca o
 * günün işleri açılır, işe basınca kontrol edilmiş metni (dilGecmisi.ts). Boş gün sönük, açılmaz.
 */
export function DilGecmisiMenusu({ sec }: { sec?: () => void }) {
  const { t, dil } = useDil();
  const isler = useDilGecmisi();
  const B = bugun();
  const gunler = dilGecmisiGunleri(isler, B);
  const [hash, setHash] = useState(acikIs);
  useEffect(() => {
    const f = () => setHash(acikIs());
    addEventListener("hashchange", f);
    return () => removeEventListener("hashchange", f);
  }, []);
  // Açık işin günü kendiliğinden açık; yoksa bugün.
  const isGunu = isler.find((x) => x.anahtar === hash)?.gun;
  const [acik, setAcik] = useState<string[]>(() => [isGunu ?? B]);
  useEffect(() => {
    if (isGunu) setAcik((x) => (x.includes(isGunu) ? x : [...x, isGunu]));
  }, [isGunu]);
  const ad = (g: string) => (g === B ? t("bugun") : g === gunEkle(B, -1) ? t("dun") : `${gunAdi(g, dil)} ${tarihYaz(g, dil)}`);
  return (
    <div className="menu-grup dil-gecmisi" data-dil-gecmisi>
      <div className="menu-grup-ad">
        <History size={14} /> {t("ddGecmis")}
      </div>
      {gunler.map(({ gun, isler: l }) => {
        if (!l.length)
          return (
            <span key={gun} className="dg-gun bos" data-dg-gun={gun}>
              {ad(gun)}
            </span>
          );
        const ac = acik.includes(gun);
        return (
          <div key={gun}>
            <button
              type="button"
              className="dg-gun"
              aria-expanded={ac}
              onClick={() => setAcik((x) => (ac ? x.filter((y) => y !== gun) : [...x, gun]))}
              data-dg-gun={gun}
            >
              {ad(gun)}
              <span className="say">{l.length}</span>
              <ChevronDown size={14} className="ok" aria-hidden="true" />
            </button>
            {ac && (
              <div className="dg-isler">
                {l.map((x) => (
                  <a key={x.anahtar} href={`#/dil/${encodeURIComponent(x.anahtar)}`} className={hash === x.anahtar ? "acik" : ""} aria-current={hash === x.anahtar ? "page" : undefined} onClick={sec} data-dg-is={x.anahtar}>
                    <Icerik blok className="dg-baslik">
                      {x.baslik}
                    </Icerik>
                    <small>
                      {x.parcaAdi && <bdi dir="auto">{x.parcaAdi}</bdi>} {saatYaz(x.zaman, dil)}
                    </small>
                  </a>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* Kontrol edilmiş işin sayfası: son metin, kimin ne zaman baktığı, paketin sayfasına bağlantı. */
export function DilIsiSayfasi({ anahtar }: { anahtar: string }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const x = useDilGecmisi().find((y) => y.anahtar === anahtar);
  return (
    <>
      <SayfaBasi ikon={<History size={26} />} baslik={t("ddGecmis")} />
      {!x ? (
        <Bos metin={t("kayitYok")} ikon={<SpellCheck size={28} />} />
      ) : (
        <div data-dg-sayfa={x.anahtar}>
        <Kart className="dg-kart" baslik={<a href={`#/paketler/${x.paketId}`}><Icerik blok>{x.baslik}</Icerik></a>}>
          <small className="sonuk-yazi dg-kunye">
            {x.parcaAdi && (
              <>
                <b>
                  <bdi dir="auto">{x.parcaAdi}</bdi>
                </b>{" "}
                ·{" "}
              </>
            )}
            <Icerik>{kisiAr(kisiBul(v, x.muhabirId ?? ""))}</Icerik> · {t("ddKontrolEden")}: {ad(kisiBul(v, x.kisiId))} · {tarihYaz(x.gun, dil)} {saatYaz(x.zaman, dil)}
          </small>
          <div className="metin-kutu dg-metin" data-dg-metin>
            <HarekeliMetin metin={x.metin} />
          </div>
        </Kart>
        </div>
      )}
    </>
  );
}
