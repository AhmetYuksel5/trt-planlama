import { VurguluMetin } from "./BicimliMetin";
import type { MetinVurgusu } from "../metinVurgu";
import { muhabirEkraniMi } from "../yapi";
import { useBen } from "../oturum";
import { icerikYonu, ornekDili } from "../ornekDili";
import { ArrowRight, CalendarRange, Check, ChevronDown, Construction, Flag, Inbox, Info, Lock, PenLine, X } from "lucide-react";
import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { SADE_ASAMA_ADI, adimAdi, type UretimAdimi, geciktiMi, paketYolu, sadeAkis, sadeSira, stokDurumu } from "../akis";
import { tarihYaz, useDil, type Anahtar } from "../dil";
import { BICIM_ACIKLAMA, BICIM_ADI, INHOUSE, PAKET_DURUM_ADI, STOK_DURUM_ADI, STOK_DURUM_TONU, TBC, TUR_ADI } from "../etiketler";
import type { OneriBicimi, IcerikTuru, Kisi, Oneri, Paket } from "../veri";
import { pencereAdimi } from "../yol";

/* Ekranların ortak parçaları: kendi başına veri okumuyor, ne verilirse onu çiziyor. */

/*
 * Kayıt içeriği her arayüz dilinde Arapça ve sağdan sola. Yön `auto`
 * değil sabit `rtl`: "OPEC+ …" gibi Latin özel isimle başlayan başlık da
 * sağdan sola aksın, Latin parça kendi içinde doğru okunsun. Satır içi
 * biçim (`bdi`) arayüz cümlesinin akışını bozmadan yalıtıyor; `blok`
 * kendi satırını, hücresini ya da paragrafını alıp sağa yaslanıyor.
 * Ekranlar `dir`/`lang` elle yazmıyor, yön yalnız buradan geliyor.
 */
export function Icerik({ children, blok = false, className = "" }: { children?: ReactNode; blok?: boolean; className?: string }) {
  if (children === undefined || children === null || children === "") return null;
  const Oge = blok ? "span" : "bdi";
  return (
    <Oge dir={icerikYonu()} lang={ornekDili()} className={`icerik${blok ? " blok" : ""}${className ? ` ${className}` : ""}`}>
      {children}
    </Oge>
  );
}

/*
 * İçerik yazılan form alanı: yazarken de sağdan sola. Dil denetimi yok; Latin özel isim serbest.
 * Demoda içerik arayüzün dilindeyse (ornekDili.ts) yön yazılana göre; değer her açılışta okunur
 * (`{...icerikAlani}`), dil değişince yeniden çizilen alan yenisini alır.
 */
export const icerikAlani = {
  get dir() {
    return icerikYonu();
  },
  get lang() {
    return ornekDili();
  },
};

/*
 * Katlanır kart (Ayarlar): başlık bir satır, basınca ayrıntı açılır. Kart
 * bileşenleri ayrı dosyalarda; her birine prop geçirmek yerine sayfa bu
 * bağlamı açar. İçteki kartlar katlanmaz.
 */
export const KatlanirKartlar = createContext(false);

export function Kart({
  baslik,
  ikon,
  ek,
  sagUc,
  children,
  className = "",
}: {
  baslik?: ReactNode;
  ikon?: ReactNode;
  ek?: ReactNode;
  sagUc?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const katlanir = useContext(KatlanirKartlar);
  if (katlanir && baslik)
    return (
      <details className={`kart katlanir ${className}`}>
        <summary className="kart-bas">
          <h2>
            {ikon}
            {baslik}
          </h2>
          {ek && <span className="ek">{ek}</span>}
          <ChevronDown size={18} className="katlanir-ok" aria-hidden="true" />
        </summary>
        <KatlanirKartlar.Provider value={false}>
          <div className="katlanir-govde">
            {sagUc && <div className="dugmeler">{sagUc}</div>}
            {children}
          </div>
        </KatlanirKartlar.Provider>
      </details>
    );
  return (
    <section className={`kart ${className}`}>
      {(baslik || sagUc) && (
        <header className="kart-bas">
          {baslik && (
            <h2>
              {ikon}
              {baslik}
            </h2>
          )}
          {ek && <span className="ek">{ek}</span>}
          {sagUc && <div className="sag-uc">{sagUc}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

export function Tumu({ href, metin }: { href: string; metin?: string }) {
  const { t } = useDil();
  return (
    <a className="tumu" href={href}>
      {metin ?? t("tumu")} <ArrowRight size={13} className="yon" />
    </a>
  );
}

export function Rozet({ ton, children, title }: { ton?: string; children: ReactNode; title?: string }) {
  return (
    <span className={`rozet ${ton ? (ton.startsWith("tur-") ? ton : `rozet-${ton}`) : ""}`} title={title}>
      {children}
    </span>
  );
}

/* In-house paketin muhabir yeri: rozet ve (biliniyorsa) hazırlayanın adı; TBC uyarısı yerine. */
export function InhouseEtiketi({ p }: { p: Pick<Paket, "muhabirAdi"> }) {
  return (
    <span className="inhouse-etiketi" data-inhouse-etiketi>
      <Rozet ton="plan">
        <span lang="en">{INHOUSE}</span>
      </Rozet>
      {p.muhabirAdi && <Icerik>{p.muhabirAdi}</Icerik>}
    </span>
  );
}

export function TurRozeti({ tur }: { tur: IcerikTuru }) {
  const { t } = useDil();
  return <Rozet ton={`tur-${tur}`}>{t(TUR_ADI[tur])}</Rozet>;
}

/** Haber türü (biçim): adı terim, üzerine gelince tanımı. */
export function BicimRozeti({ bicim }: { bicim: OneriBicimi }) {
  const { t } = useDil();
  return (
    <span className="rozet rozet-bicim" title={t(BICIM_ACIKLAMA(bicim))}>
      {t(BICIM_ADI(bicim))}
    </span>
  );
}

/* --- Yöneticinin izi: öncelik ve talimat her listede görünüyor ve başa geçiyor --- */

export function OncelikRozeti() {
  const { t } = useDil();
  return (
    <span className="rozet rozet-oncelik">
      <Flag size={12} /> {t("oncelikli")}
    </span>
  );
}

/** Haftalık toplantıda kabul edilen kalemden doğan iş: Next Day'e ya da kolun sahibine kendiliğinden geldi. */
export function HaftalikRozeti() {
  const { t } = useDil();
  return (
    <span className="rozet rozet-haftalik">
      <CalendarRange size={12} /> {t("haftalikPlandan")}
    </span>
  );
}

/** Önerinin yerinde talimatı veren yönetici; Planlama'nın talimatı muhabir önerisinden ayırması için. */
export function TalimatRozeti({ veren }: { veren?: Kisi }) {
  const { t, ad } = useDil();
  return (
    <span className="rozet rozet-talimat">
      <PenLine size={12} /> {t("yoneticiTalimati")}
      {veren && ` · ${ad(veren)}`}
    </span>
  );
}

/* Sıralama yardımcıları: sıralamanın kalanını bozmadan (Array.sort kararlı) öne alıyor. */
export const oncelikliOnce = (a: Paket, b: Paket) => Number(!!b.oncelikli) - Number(!!a.oncelikli);
export const talimatOnce = (a: Oneri, b: Oneri) => Number(!!b.talimatVeren) - Number(!!a.talimatVeren);

/*
 * Renk kişiye sabit: aynı kişi her ekranda aynı tonda görünsün. Kimlikler
 * birbirine çok benzediği için (pl1, pl2) karma altın açıyla dağıtılıyor;
 * yoksa ardışık kişiler aynı renge düşüyordu.
 */
const ton = (id: string) => Math.round(([...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7) * 137.508) % 360);

export function Avatar({ kisi, boy = "", durum = false }: { kisi?: Kisi; boy?: "" | "kucuk" | "buyuk" | "dev"; durum?: boolean }) {
  const { ad: adi } = useDil();
  if (!kisi) return <span className={`avatar ${boy} avatar-fazla`}>?</span>;
  const ad = typeof kisi.ad === "string" ? kisi.ad : kisi.ad.tr;
  const harf = ad
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toLocaleUpperCase("tr");
  return (
    <span
      className={`avatar ${boy} ${durum ? `durum-${kisi.durum}` : ""} ${kisi.foto ? "fotolu" : ""}`}
      style={{ ["--ton" as string]: ton(kisi.id) }}
      title={adi(kisi)}
      aria-hidden="true"
    >
      {kisi.foto ? <img src={kisi.foto} alt="" /> : harf}
      {durum && <i className="durum-nokta" />}
    </span>
  );
}

export function KisiHucre({ kisi, alt }: { kisi?: Kisi; alt?: ReactNode }) {
  const { ad, t } = useDil();
  return (
    <span className="kisi-hucre">
      <Avatar kisi={kisi} boy="kucuk" />
      <span>
        {kisi ? ad(kisi) : t("atanmadi")}
        {alt && (
          <>
            <br />
            <small className="sonuk">{alt}</small>
          </>
        )}
      </span>
    </span>
  );
}

export function Sayac({
  ikon,
  etiket,
  deger,
  alt,
  ton = "",
  renk = "",
  href,
}: {
  ikon: ReactNode;
  etiket: string;
  /** Sayı ya da (planın durumu gibi) küçük bir rozet. */
  deger: ReactNode;
  alt?: string;
  ton?: "" | "iyi" | "kotu" | "uyari";
  renk?: string;
  href?: string;
}) {
  const icerik = (
    <>
      <span className="ikon">{ikon}</span>
      <div>
        <span>{etiket}</span>
        <b>{deger}</b>
        {alt && <small>{alt}</small>}
      </div>
    </>
  );
  const sinif = `sayac ${ton} ${renk}`;
  return href ? (
    <a className={sinif} href={href}>
      {icerik}
    </a>
  ) : (
    <div className={sinif}>{icerik}</div>
  );
}

/* Yazılınca kaybolabilecek alan: arama kutusu ve basınca kaydedilen işaret kutuları sayılmaz. */
const DOLDURULAN_ALAN = 'textarea, select, [contenteditable="true"], input:not([type="search"], [type="checkbox"], [type="radio"], [type="hidden"])';

/**
 * Ayrıntı penceresi: tarayıcının kendi modal diyaloğu. Odak içeride
 * kalıyor, Esc ve (form taşımıyorsa) arka plana basmak kapatıyor; panel gibi özet ekranlar
 * ayrıntıyı sayfayı uzatmadan burada gösteriyor.
 */
export function Pencere({
  baslik,
  alt,
  kapat,
  children,
  altBilgi,
  genis = false,
  icerikBasligi = false,
}: {
  baslik: ReactNode;
  alt?: ReactNode;
  kapat: () => void;
  children: ReactNode;
  altBilgi?: ReactNode;
  /** Liste ya da kart ızgarası taşıyan pencere (plan araçları). */
  genis?: boolean;
  /** Başlık içerik (Arapça): her arayüz dilinde sağa yaslı, kapatma solda. */
  icerikBasligi?: boolean;
}) {
  const { t } = useDil();
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  // Geri tuşu pencereyi kapatsın (yol.ts → pencereAdimi); kapat her çizimde değişebilir, son hali çağrılır.
  const kapatRef = useRef(kapat);
  kapatRef.current = kapat;
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    // Açılıştan sonraki an gövde dokunuş almaz (M-59): kutuya çift dokunuşun ikincisi pencerenin ilk kartını açıyordu.
    d?.setAttribute("data-yeni-acildi", "");
    const zaman = setTimeout(() => d?.removeAttribute("data-yeni-acildi"), 350);
    const birak = pencereAdimi(() => kapatRef.current());
    return () => {
      clearTimeout(zaman);
      d?.close();
      birak();
    };
  }, []);
  /*
   * Arka plana basınca kapanır, ama pencerenin kendi boş alanına basınca
   * değil: tam boy pencerede (telefon, yeni tasarım) içeriğin altındaki
   * boşluk da <dialog>'un kendisi, yarım form dokununca kapanıyordu.
   * Doldurulan pencere arka plandan hiç kapanmaz (kullanıcı: aylıkta olay eklerken dışarı tıklayınca
   * yazılanlar kaydedilmeden gidiyordu); ×, Vazgeç ya da Kaydet ile kapanır.
   */
  const disarida = (e: { clientX: number; clientY: number }) => {
    const r = ref.current!.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  const doldurulan = () => !!ref.current!.querySelector(DOLDURULAN_ALAN);
  // React close olayını üstteki pencerelere de iletiyor; içteki pencere kapanınca dıştaki kapanmasın.
  return (
    <dialog ref={ref} className={`pencere${genis ? " genis" : ""}`} aria-labelledby={id} onClose={(e) => e.target === ref.current && kapat()} onClick={(e) => e.target === ref.current && disarida(e) && !doldurulan() && kapat()}>
      <header className={icerikBasligi ? "icerik-basi" : undefined}>
        <div>
          <h2 id={id}>{baslik}</h2>
          {alt && <small>{alt}</small>}
        </div>
        <button type="button" className="dugme dugme-sade dugme-ikon" onClick={kapat} aria-label={t("kapat")} title={t("kapat")}>
          <X size={18} />
        </button>
      </header>
      <div className="pencere-govde">{children}</div>
      {altBilgi && <footer>{altBilgi}</footer>}
    </dialog>
  );
}

/** Aşama çizgisi: geçilenler işaretli, şimdiki vurgulu; bitince hepsi geçilmiş. */
export function DurumCizgisi({ asamalar, simdi, bitti = false, etiket }: { asamalar: string[]; simdi: number; bitti?: boolean; etiket: string }) {
  return (
    <div className="durum-cizgisi" aria-label={etiket}>
      {asamalar.map((a, i) => {
        const gecti = i < simdi || (bitti && i === simdi);
        return (
          <span key={a} className={gecti ? "gecti" : i === simdi ? "simdi" : ""} aria-current={i === simdi ? "step" : undefined}>
            {i > 0 && <span className="ayrac" aria-hidden="true" />}
            <i>{gecti ? <Check size={11} /> : i + 1}</i>
            {a}
          </span>
        );
      })}
    </div>
  );
}

export function Ilerleme({ oran, renk = "" }: { oran: number; renk?: string }) {
  const yuzde = Math.round(Math.max(0, Math.min(1, oran)) * 100);
  return (
    <div className="ilerleme-satir">
      <div className={`ilerleme ${renk}`} role="progressbar" aria-valuenow={yuzde} aria-valuemin={0} aria-valuemax={100}>
        <i style={{ width: `${yuzde}%` }} />
      </div>
      <b>%{yuzde}</b>
    </div>
  );
}

export function Bos({ metin, kucuk = false, ikon }: { metin: string; kucuk?: boolean; ikon?: ReactNode }) {
  if (kucuk) return <p className="bos-kucuk">{metin}</p>;
  return (
    <div className="bos">
      {ikon ?? <Inbox size={28} />}
      <span>{metin}</span>
    </div>
  );
}

/** Raporun tasarım ilkesi: tanımı bitmemiş akış kesinmiş gibi görünmesin. */
export function TaslakEtiketi({ metin }: { metin?: string }) {
  const { t } = useDil();
  return (
    <span className="taslak-etiketi" title={t("taslakAkisAciklama")}>
      <Construction size={13} /> {metin ?? t("taslakAkis")}
    </span>
  );
}

export function NotKutu({ ton = "", children, ikon }: { ton?: "" | "vurgu" | "uyari" | "iyi"; children: ReactNode; ikon?: ReactNode }) {
  return (
    <div className={`not-kutu ${ton}`}>
      {ikon ?? <Info size={16} />}
      <div>{children}</div>
    </div>
  );
}

export function Kilitli({ metin }: { metin: string }) {
  return (
    <span className="kilitli">
      <Lock size={13} /> {metin}
    </span>
  );
}

/* --- Paket durumu: beş aşama ve ince adımlar --- */

const PAKET_DURUM_TONU: Record<Paket["durum"], string> = {
  taslak: "",
  degerlendiriliyor: "uyari",
  onaylandi: "vurgu",
  uretimde: "vurgu",
  tamamlandi: "iyi",
  iptal: "kotu",
};

/** Paketin durum etiketi; üretimdeyse hangi adımda, stok paketiyse stokta mı yayınlandı mı olduğunu da söylüyor. */
export function PaketDurumRozeti({ paket }: { paket: Paket }) {
  const { t, dil } = useDil();
  const ben = useBen();
  if (paket.durum === "uretimde" && paket.adim) {
    const asama = <Rozet ton={geciktiMi(paket) ? "kotu" : "vurgu"}>{adimAdi(paket.adim as UretimAdimi, paket)}</Rozet>;
    if (!paket.ertelendi) return asama;
    return (
      <>
        {asama} <Rozet ton="uyari">{`${t("ynErtelendi")} → ${tarihYaz(paket.ertelendi.gun, dil, "kisa")}`}</Rozet>
      </>
    );
  }
  if (paket.durum === "iptal" && paket.reddedildi) return <Rozet ton="kotu">{t("pdReddedildi")}</Rozet>;
  if (paket.newsdeskRed) return <Rozet ton="kotu">{t("nkRedRozet")}</Rozet>;
  if (paket.durum === "iptal" && paket.devredildi) return <Rozet>{t("pdDevredildi")}</Rozet>;
  if (paket.durum === "iptal" && paket.yapilmadi && paket.yapimTbc) return <Rozet>{`${TBC} · ${t("yapilmadi")}`}</Rozet>;
  if (paket.durum === "iptal" && paket.yapilmadi) return paket.yapilmadi.neden === "ertelendi" ? <Rozet ton="uyari">{t("ynErtelendi")}</Rozet> : <Rozet ton="kotu">{t(paket.yapilmadi.neden === "haber" ? "ynHaber" : "yapilmadi")}</Rozet>;
  if (paket.yapimTbc && (paket.durum === "taslak" || paket.durum === "degerlendiriliyor"))
    return (
      <Rozet ton="uyari" title={t("yapimTbcAdi")}>
        {TBC}
      </Rozet>
    );
  if (paket.isaret && paket.durum === "onaylandi") return <Rozet ton="uyari">{t("isaretOnayBekliyor")}</Rozet>;
  // Teslim alınmış, yayına hazırlanan paket: iç aşama, muhabire "Teslim alındı" (kullanıcı).
  if (paket.durum === "tamamlandi" && paket.hazirlaniyor) return <Rozet ton={(!!ben && muhabirEkraniMi(ben)) ? "iyi" : "uyari"}>{t((!!ben && muhabirEkraniMi(ben)) ? "thTeslimAlindi" : "thHazirlaniyor")}</Rozet>;
  // Sonradan eklenen yapılmış paket her listede ayrı görünsün: akıştan geçmiş tamamlanmış paketle karışmasın.
  if (paket.sonradan && paket.durum === "tamamlandi") return <Rozet ton="cizgi">{t("ypRozet")}</Rozet>;
  const stok = stokDurumu(paket);
  if (stok === "stokta" || stok === "yayinlandi" || stok === "bekliyor") return <Rozet ton={STOK_DURUM_TONU[stok]}>{t(STOK_DURUM_ADI[stok])}</Rozet>;
  return <Rozet ton={PAKET_DURUM_TONU[paket.durum]}>{t(PAKET_DURUM_ADI[paket.durum])}</Rozet>;
}

/* Sade akış (Newsdesk yokken): üç adımın hangisi geçti, hangisi şimdi. */
const sadeDurum = (paket: Paket, i: number) => {
  const sira = sadeSira(paket);
  return i < sira || sira === 2 ? "gecti" : i === sira ? "simdi" : "";
};

export function AsamaCubugu({ paket }: { paket: Paket }) {
  const { t } = useDil();
  if (sadeAkis(paket))
    return (
      <span className="asama" title={t(SADE_ASAMA_ADI[sadeSira(paket)])} data-sade-asama={sadeSira(paket)}>
        {SADE_ASAMA_ADI.map((a, i) => (
          <i key={a} className={sadeDurum(paket, i)} />
        ))}
      </span>
    );
  const yol = paketYolu(paket);
  const iptal = paket.durum === "iptal";
  return (
    <span
      className={`asama ${iptal ? "iptal" : ""}`}
      title={iptal ? t("pdIptal") : (yol.find((a) => a.durum === "simdi" || a.durum === "gecikti") ?? yol[yol.length - 1]).ad}
      data-masa-asama
    >
      {yol.map((a, i) => (
        <i key={i} className={a.durum} />
      ))}
    </span>
  );
}

/* --- Kısa bildirim: eylemin sonucunu söyleyip kayboluyor. --- */

/** Bildirimdeki tek düğme ("Geri al"): yanlış basılan kapatma onaysız geri alınsın. */
export interface BildiriEylemi {
  ad: string;
  f: () => void;
}

interface BildiriMesaji {
  metin: string;
  eylem?: BildiriEylemi;
}

let goster: ((m: BildiriMesaji) => void) | null = null;
export const bildir = (metin: string, eylem?: BildiriEylemi) => goster?.({ metin, eylem });

/* Düğmeli bildirim daha uzun duruyor; fare üstündeyken ya da odaktayken kaybolmuyor ki "Geri al"a yetişilsin. */
const SURE = 3200;
const EYLEMLI_SURE = 6000;

export function Bildiri() {
  const [mesaj, setMesaj] = useState<BildiriMesaji | null>(null);
  const [tutuluyor, setTutuluyor] = useState(false);
  useEffect(() => {
    goster = setMesaj;
    return () => {
      goster = null;
    };
  }, []);
  useEffect(() => {
    if (!mesaj || tutuluyor) return;
    const z = setTimeout(() => setMesaj(null), mesaj.eylem ? EYLEMLI_SURE : SURE);
    return () => clearTimeout(z);
  }, [mesaj, tutuluyor]);
  if (!mesaj) return null;
  const tut = () => setTutuluyor(true);
  const birak = () => setTutuluyor(false);
  return (
    <div className="bildiri" role="status" onMouseEnter={tut} onMouseLeave={birak} onFocus={tut} onBlur={birak}>
      <span>{mesaj.metin}</span>
      {mesaj.eylem && (
        <button
          type="button"
          className="bildiri-eylem"
          onClick={() => {
            mesaj.eylem?.f();
            setMesaj(null);
            setTutuluyor(false);
          }}
        >
          {mesaj.eylem.ad}
        </button>
      )}
    </div>
  );
}

/* Başlıkta canlı yayın alınabileceğini plana "LIVE" olarak yazdıran kutucuk. */
export function LiveKutusu({ secili, degistir }: { secili: boolean; degistir: (x: boolean) => void }) {
  const { t } = useDil();
  return (
    <label className="secim tbc-kutusu" title={t("liveAdi")}>
      <input type="checkbox" checked={secili} onChange={(e) => degistir(e.target.checked)} aria-label={t("liveAdi")} data-live />
      LIVE
    </label>
  );
}

/*
 * Paketin TBC'si: yapılıp yapılmayacağı belli değil (Paket.yapimTbc). Muhabirin belli olmadığı muhabir listesindeki
 * "TBC" seçeneğinden (Formlar.tsx → TBC_SECIMI; kullanıcı: ikisi ayrı şey). Özel yayında yayın günü için, kendi adıyla.
 */
export function TbcKutusu({ secili, degistir, ad = "yapimTbcAdi" }: { secili: boolean; degistir: (x: boolean) => void; ad?: Anahtar }) {
  const { t } = useDil();
  return (
    <label className="secim tbc-kutusu" title={t(ad)}>
      <input type="checkbox" checked={secili} onChange={(e) => degistir(e.target.checked)} aria-label={t(ad)} data-tbc />
      {TBC}
    </label>
  );
}

/* Çıktı satırının sonu: " / ad", paketin yapılması kesin değilse yanında kalın TBC; yalnız muhabir belli değilse TBC ince. */
export function MuhabirParcasi({ x }: { x: { ad: string; ince: boolean; tbc: boolean } }) {
  if (!x.ad && !x.tbc) return null;
  return (
    <>
      {" "}/ {x.ad && (x.ince ? <span data-muhabir-tbc>{x.ad}</span> : <b>{x.ad}</b>)}
      {x.ad && x.tbc && " "}
      {x.tbc && <b className="yapim-tbc" data-yapim-tbc>{TBC}</b>}
    </>
  );
}
/* Düz yazılan paket satırında ("YER / strap / ad TBC") paketin TBC'si kalın. */
/* `strap` ve `vurgu`: satırın içindeki Strap'in biçimleri (metinVurgu.ts). */
export function TbcliSatir({ metin, tbc, strap, vurgu }: { metin: string; tbc?: boolean; strap?: string; vurgu?: MetinVurgusu[] }) {
  const yaz = (x: string) => <VurguluMetin metin={x} vurgu={vurgu} kayma={strap ? Math.max(0, x.indexOf(strap)) : 0} />;
  if (!tbc || !metin.endsWith(TBC)) return yaz(metin);
  return (
    <>
      {yaz(metin.slice(0, -TBC.length))}
      <b className="yapim-tbc" data-yapim-tbc>{TBC}</b>
    </>
  );
}
