import { ciktiDili } from "../ornekDili";
import { Copy, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { metin as dilMetni, saatYaz, tarihYaz, useDil, type Anahtar } from "../dil";
import { masrafEkle, masrafOnayla, masrafSil } from "../eylemler";
import { gunlukTutar } from "../saha";
import { masrafToplami, masrafYaz, paketSenaryosu, paraBirimleri, type SenaryoTuru } from "../paketMetni";
import { MASRAF_TURLERI, kisiBul, useVeri, type Kisi, type Masraf, type MasrafTuru, type Paket } from "../veri";
import { masrafGirebilir, masrafOnaylayabilir } from "../yetki";
import { HarekeliMetin } from "./Hareke";
import { MetinKutusu } from "./MetinKutusu";
import { okumaSaniyesi, okunanSozcukler, sureYaz, VARSAYILAN_OKUMA_HIZI } from "../okumaSuresi";
import { Icerik, Kart, Rozet, bildir } from "./Parcalar";

const TUR_ADI: Record<SenaryoTuru, Anahtar> = { strap: "pmStrap", intro: "pt_intro", metin: "pt_metin", roportaj: "pt_roportaj", stand: "pt_stand" };

/*
 * Paketin metni yayındaki sırasıyla (paketMetni.ts → paketSenaryosu): Strap,
 * intro, metin (röportajlar içinde, aslıyla), stand. Yalnız Strap varsa (metin
 * henüz gelmedi) kart çizilmez: başlık sayfanın üstünde zaten.
 */
export function PaketMetniKarti({ paket, sade = false }: { paket: Paket; /** Biten paketin haber öğesi görünümü: kartsız, senaryo düzeni. */ sade?: boolean }) {
  const { t } = useDil();
  const v = useVeri();
  const l = paketSenaryosu(paket);
  if (l.length < 2) return null;
  // Kopya düz metin, kurumun yazışındaki gibi Arapça; tür adları da Arapça (çıktının dili).
  const kopyala = async () => {
    const yazi = l.map((x) => `${dilMetni(TUR_ADI[x.tur], ciktiDili())}\n${x.asil ? `${x.asil}\n` : ""}${x.metin}`).join("\n\n");
    try {
      await navigator.clipboard.writeText(yazi);
      bildir(t("bKopyalandi"));
    } catch {
      /* Pano izni yoksa sessiz: metin ekranda seçilebilir. */
    }
  };
  if (sade) {
    const hiz = v.okumaHizi ?? VARSAYILAN_OKUMA_HIZI;
    const hepsi = l.filter((x) => x.tur !== "strap").map((x) => x.metin).join(" ");
    return (
      <section className="pk-metin" data-pk-metin>
        <header className="pk-bolum-bas">
          <h2>{t("metin")}</h2>
          <small>{t("pkMetinBilgi", { n: okunanSozcukler(hepsi), s: sureYaz(okumaSaniyesi(hepsi, hiz)) })}</small>
          <button type="button" className="dugme dugme-sade dugme-kucuk" onClick={kopyala} data-pm-kopyala>
            {t("pkTumunuKopyala")}
          </button>
        </header>
        <ol className="pk-senaryo" data-paket-metni>
          {l.map((x) => (
            <li key={x.id} className={`pk-parca pm-${x.tur}`} data-pm-tur={x.tur}>
              <div className="pk-parca-bas">
                <small>
                  {t(TUR_ADI[x.tur])}
                  {okumaSaniyesi(x.metin, hiz) > 0 && <> ≈<span dir="ltr">{sureYaz(okumaSaniyesi(x.metin, hiz))}</span></>}
                </small>
                <ParcaKopyala metin={x.metin} />
              </div>
              {x.asil && (
                <p className="pm-asil" dir="auto">
                  {x.asil}
                </p>
              )}
              <Icerik blok className="pk-parca-metin">
                <HarekeliMetin metin={x.metin} />
              </Icerik>
            </li>
          ))}
        </ol>
      </section>
    );
  }
  return (
    <Kart
      baslik={t("pmBaslik")}
      sagUc={
        <button type="button" className="dugme dugme-sade dugme-ikon" onClick={kopyala} title={t("pmKopyala")} aria-label={t("pmKopyala")} data-pm-kopyala>
          <Copy size={16} />
        </button>
      }
    >
      <ol className="pm-liste" data-paket-metni>
        {l.map((x) => (
          <li key={x.id} className={`pm-parca pm-${x.tur}`} data-pm-tur={x.tur}>
            <small className="pm-tur">{t(TUR_ADI[x.tur])}</small>
            {x.asil && (
              <p className="pm-asil" dir="auto">
                {x.asil}
              </p>
            )}
            {x.tur === "strap" ? (
              <div className="pm-strap">
                <Icerik blok>{x.metin}</Icerik>
              </div>
            ) : (
              <MetinKutusu metin={x.metin}>
                <Icerik blok>
                  <HarekeliMetin metin={x.metin} />
                </Icerik>
              </MetinKutusu>
            )}
          </li>
        ))}
      </ol>
    </Kart>
  );
}

function ParcaKopyala({ metin }: { metin: string }) {
  const { t } = useDil();
  const kopyala = async () => {
    try {
      await navigator.clipboard.writeText(metin);
      bildir(t("bKopyalandi"));
    } catch {
      /* Pano izni yoksa sessiz: metin seçilebilir. */
    }
  };
  return (
    <button type="button" className="ikon-dugme" onClick={() => void kopyala()} title={t("mkTumunuKopyala")} aria-label={t("mkTumunuKopyala")} data-metin-kopyala>
      <Copy size={15} />
    </button>
  );
}

/** Onaylanmış ya da bekleyen masrafların salt listesi (paket sayfası, Muhasebe'nin iş satırı). */
export function MasrafListesi({ masraflar, sil }: { masraflar: Masraf[]; sil?: (id: string) => void }) {
  const { t } = useDil();
  return (
    <ul className="ms-liste" data-masraf-listesi>
      {masraflar.map((m) => (
        <li key={m.id} data-masraf={m.tur}>
          <b>{t(`ms_${m.tur}` as Anahtar)}</b>
          <span className="ms-tutar" dir="ltr">
            {m.gunluk && m.gun ? t("msGunlukHesap", { g: m.gunluk, n: m.gun, t: m.tutar, p: m.para }) : `${m.tutar} ${m.para}`}
          </span>
          {m.aciklama && (
            <span className="sonuk-yazi" dir="auto">
              {m.aciklama}
            </span>
          )}
          {sil && (
            <button type="button" className="dugme dugme-sade dugme-ikon" onClick={() => sil(m.id)} title={t("msSil")} aria-label={t("msSil")} data-masraf-sil>
              <Trash2 size={15} />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

/*
 * Ek masraflar (kullanıcı: muhabir girer, Planlama onaylar; "Yapıldı"nın onayı
 * masrafı da onaylar, künyeyle Muhasebe'ye gider). Onaydan sonra salt okunur.
 */
export function MasrafKarti({ ben, paket }: { ben: Kisi; paket: Paket }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const l = paket.masraflar ?? [];
  const girer = masrafGirebilir(ben, paket);
  const onaylar = masrafOnaylayabilir(ben, paket);
  const [acik, setAcik] = useState(false);
  if (!l.length && !girer) return null;
  const onay = paket.masrafOnayi;
  return (
    <Kart
      baslik={t("msMasraf")}
      sagUc={l.length > 0 && <b dir="ltr">{masrafYaz(masrafToplami(l))}</b>}
    >
      <div data-masraf-karti>
        {l.length > 0 && <MasrafListesi masraflar={l} sil={girer ? (id) => masrafSil(ben, paket.id, id) : undefined} />}
        {l.length > 0 &&
          (onay ? (
            <p className="sonuk-yazi" data-masraf-onayli>
              <Rozet ton="iyi">{t("msOnayli", { ad: ad(kisiBul(v, onay.kisiId)) })}</Rozet> {tarihYaz(onay.zaman.slice(0, 10), dil, "kisa")} {saatYaz(onay.zaman, dil)}
            </p>
          ) : (
            <p className="sonuk-yazi" data-masraf-bekliyor>
              {t("msOnayBekliyor")}
            </p>
          ))}
        {onaylar && (
          <div className="dugmeler">
            <button type="button" className="dugme dugme-iyi" onClick={() => confirm(t("msOnayOnay")) && masrafOnayla(ben, paket.id)} data-masraf-onayla>
              {t("msOnayla")}
            </button>
          </div>
        )}
        {girer &&
          (acik ? (
            <MasrafFormu ben={ben} paket={paket} kapat={() => setAcik(false)} />
          ) : (
            <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => setAcik(true)} data-masraf-ac>
              <Plus size={15} /> {t("msEkle")}
            </button>
          ))}
      </div>
    </Kart>
  );
}

function MasrafFormu({ ben, paket, kapat }: { ben: Kisi; paket: Paket; kapat: () => void }) {
  const { t } = useDil();
  const v = useVeri();
  const paralar = paraBirimleri(v);
  const son = paket.masraflar?.at(-1)?.para;
  const [tur, setTur] = useState<MasrafTuru>("ulasim");
  const [tutar, setTutar] = useState("");
  const [para, setPara] = useState(son ?? paralar[0]);
  const [aciklama, setAciklama] = useState("");
  // Günlük kalem: tutar alanı günlük tutar, gün sayısıyla çarpılır (kullanıcı: konaklama, kameraman günlük).
  const [gunluk, setGunluk] = useState(false);
  const [gun, setGun] = useState("1");
  const sayi = Number(tutar.replace(",", "."));
  const gunSayi = Math.floor(Number(gun) || 0);
  const gecerli = sayi > 0 && (!gunluk || (gunSayi >= 1 && gunSayi <= 366)) && (tur !== "diger" || aciklama.trim());
  const ekle = () => {
    if (masrafEkle(ben, paket.id, { tur, tutar: sayi, para, aciklama, ...(gunluk && { gunluk: sayi, gun: gunSayi }) })) {
      bildir(t("bMasrafEklendi"));
      kapat();
    }
  };
  return (
    <div className="form form-kutu" data-masraf-formu>
      <div className="dugmeler" role="group" aria-label={t("msMasraf")}>
        {MASRAF_TURLERI.map((x) => (
          <button key={x} type="button" className="dugme dugme-ikincil dugme-kucuk" aria-pressed={tur === x} onClick={() => setTur(x)} data-masraf-tur={x}>
            {t(`ms_${x}` as Anahtar)}
          </button>
        ))}
      </div>
      <button type="button" className={`dugme dugme-ikincil dugme-kucuk${gunluk ? " secili" : ""}`} aria-pressed={gunluk} onClick={() => setGunluk(!gunluk)} data-masraf-gunluk>
        {t("msGunluk")}
      </button>
      <div className="satir">
        <label>
          {t(gunluk ? "msGunlukTutar" : "mhTutar")}
          <input inputMode="decimal" value={tutar} onChange={(e) => setTutar(e.target.value)} dir="ltr" data-masraf-tutar />
        </label>
        {gunluk && (
          <label>
            {t("msGun")}
            <input inputMode="numeric" value={gun} onChange={(e) => setGun(e.target.value)} dir="ltr" data-masraf-gun />
          </label>
        )}
        <label>
          {t("mhPara")}
          <select value={para} onChange={(e) => setPara(e.target.value)} data-masraf-para>
            {paralar.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
      </div>
      {gunluk && sayi > 0 && gunSayi >= 1 && (
        <p className="masraf-hesap soluk" dir="ltr" data-masraf-hesap>
          {t("msGunlukHesap", { g: sayi, n: gunSayi, t: gunlukTutar(sayi, gunSayi), p: para })}
        </p>
      )}
      <label>
        {t("aciklama")}
        <input value={aciklama} onChange={(e) => setAciklama(e.target.value)} dir="auto" data-masraf-aciklama />
      </label>
      <div className="form-alt">
        <button type="button" className="dugme dugme-ikincil" onClick={kapat}>
          {t("iptal")}
        </button>
        <button type="button" className="dugme" disabled={!gecerli} onClick={ekle} data-masraf-ekle>
          {t("msEkle")}
        </button>
      </div>
    </div>
  );
}
