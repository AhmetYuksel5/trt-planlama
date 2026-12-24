import { Clock, Download, ExternalLink, Film, Link2, Loader2, Package, Play, Search, Volume2, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { HAK_ESIGI, aktarimBaglantisiGetir, aktarimBilgisiGetir, aktarimOnizlenebilir, aktarimPaketi, type AktarimBilgisi, type AktarimDosyasi } from "../aktarimKapi";
import { asamaListesi } from "../akis";
import Logo from "../bilesenler/Logo";
import { Avatar, Bos, Icerik } from "../bilesenler/Parcalar";
import { KARELI, MxfCerceve, aktarimDosyasiOynar, boyutYaz, paketDosyasi } from "../bilesenler/TransferKarti";
import { gecenSure, useDil, type Anahtar } from "../dil";
import { BICIM_KODU, sehirAr } from "../etiketler";
import { paketKimde } from "../newsdesk";
import { SERVIS_ADI, videosuzDosyalar } from "../transfer";
import { videosuzBaglantiyiAyir } from "../eylemler";
import { yapabilir } from "../yetki";
import { kisiBul, useVeri, type Kisi } from "../veri";
import { VITRIN_GRUPLARI, veriNotu, vitrinVideolari, type VeriNotu, type VitrinGrubu, type VitrinOgesi } from "../vitrin";
import { useBen } from "../oturum";
import { muhabirEkraniMi } from "../yapi";
import { pencereAdimi, useAdimDurumu } from "../yol";
import { useMedya } from "./takvim/ortak";
import { SayfaBasi } from "./ana/Planlama";

/*
 * Videolar (kullanıcı: gelen paketlerin videoları video sitesi gibi; elimizdekinin başka gösterimi).
 * Kural vitrin.ts'de. Tasarım üç taslağın karışımı (kullanıcı seçti): sık satırlı inceleme listesi,
 * küçük resimsiz videoya künye levhası, "Yakında silinecek" grubu en altta (en güncel üstte). Karta basınca pencere ya da
 * sayfa açılmaz (kullanıcı): video olduğu yerde oynar. Telefonda satırın yerinde açılır, ayrıntı
 * okunurken üstte yapışık kalır, öğeden çıkınca alt çubuğun üstünde mini şeride iner (aynı öğe,
 * yalnız biçimi değişir: oynatma kesilmez); geri tuşu önce oynatıcıyı kapatır. Masaüstünde liste ve
 * yanında sabit panel. Liste açılınca hiçbir video indirilmez (muhabirin dosyaları).
 */
const SUZGECLER = ["tumu", "izlenmedi", "siliniyor", "uretimde", "tamamlandi"] as const;
type Suzgec = (typeof SUZGECLER)[number];
const SUZGEC_ADI: Record<Suzgec, Anahtar> = { tumu: "vtTumu", izlenmedi: "vtIzlenmedi", siliniyor: "vtSiliniyor", uretimde: "vtUretimde", tamamlandi: "vtTamamlandi" };
const GRUP_ADI: Record<VitrinGrubu, Anahtar> = { siliniyor: "vtGrupSiliniyor", bugun: "vtGrupBugun", dun: "vtGrupDun", once: "vtGrupOnce" };

/*
 * İzlenenler kişinin kendi tarayıcısında (kullanıcının onayladığı: kayda yazılmaz, yalnız "izlenmedi"
 * noktası için; başka tarayıcıda yeniden izlenmemiş görünmesi zararsız).
 */
const izlenenAnahtari = (kisiId: string) => `trt-planlama-izlenen-${kisiId}`;
function useIzlenen(kisiId: string): [Set<string>, (id: string) => void] {
  const [l, setL] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(izlenenAnahtari(kisiId)) ?? "[]") as string[];
    } catch {
      return [];
    }
  });
  const isaretle = (id: string) =>
    setL((x) => {
      if (x.includes(id)) return x;
      const y = [id, ...x].slice(0, 500);
      try {
        localStorage.setItem(izlenenAnahtari(kisiId), JSON.stringify(y));
      } catch {
        /* özel pencere: nokta bu oturumda kalkar, yeter */
      }
      return y;
    });
  return [new Set(l), isaretle];
}

/*
 * İçinde video olmayan aktarım (kullanıcı: WeTransfer'le gelen JPEG'ler Videolar'a düşmüştü): WeTransfer kartlarının
 * dosya listesi arka planda kapıdan (birer birer), sonuç tarayıcıda; videosuz olan listeden düşer. Yetkili kişide
 * bağlantı paketin ana videosundan ek bağlantılara geçer (eylemler.ts → videosuzBaglantiyiAyir); muhabirde yalnız gizlenir.
 */
const VIDEOSUZ = "trt-planlama-videosuz";
function useVideosuzlar(ben: Kisi, ogeler: VitrinOgesi[]): Set<string> {
  const [bilinen, setBilinen] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(VIDEOSUZ) ?? "{}") as Record<string, boolean>;
    } catch {
      return {};
    }
  });
  const sorulacak = aktarimOnizlenebilir() ? ogeler.filter((o) => o.transfer?.servis === "wetransfer" && !(o.transfer.url in bilinen)).map((o) => [o.transfer!.url, o.paket.id] as const) : [];
  const anahtar = sorulacak.map((x) => x[0]).join(" ");
  useEffect(() => {
    if (!sorulacak.length) return;
    let iptal = false;
    void (async () => {
      for (const [url, paketId] of sorulacak) {
        if (iptal) return;
        aktarimPaketi(url, paketId);
        const r = await aktarimBilgisiGetir(url).catch(() => null);
        if (iptal || !r?.tamam) continue;
        const yok = videosuzDosyalar(r.veri.dosyalar.map((d) => d.ad));
        setBilinen((x) => {
          const y = { ...x, [url]: yok };
          try {
            localStorage.setItem(VIDEOSUZ, JSON.stringify(y));
          } catch {
            /* özel pencere: bu oturumda yeter */
          }
          return y;
        });
        if (yok && yapabilir(ben, "paketGorevVer")) videosuzBaglantiyiAyir(ben, paketId);
      }
    })();
    return () => {
      iptal = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anahtar]);
  return new Set(Object.entries(bilinen).filter(([, yok]) => yok).map(([u]) => u));
}

export default function Videolar({ ben }: { ben: Kisi }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const genis = useMedya("(min-width: 1100px)");
  const tumu = vitrinVideolari(v, ben);
  const videosuz = useVideosuzlar(ben, tumu);
  const hepsi = tumu.filter((o) => !o.transfer || !videosuz.has(o.transfer.url));
  const [izlenen, izlendi] = useIzlenen(ben.id);
  const [suzgec, setSuzgec] = useAdimDurumu<Suzgec>("videolar:suzgec", "tumu");
  const [aranan, setAranan] = useState("");
  const [secili, setSecili] = useState<string | null>(null);
  const [oynuyor, setOynuyor] = useState(false);

  const uyar = (o: VitrinOgesi, s: Suzgec) =>
    s === "tumu" ||
    (s === "izlenmedi" && !izlenen.has(o.paket.id)) ||
    (s === "siliniyor" && o.grup === "siliniyor") ||
    (s === "tamamlandi" && o.paket.durum === "tamamlandi") ||
    (s === "uretimde" && o.paket.durum !== "tamamlandi");
  const q = aranan.trim().toLocaleLowerCase();
  const aranmis = q
    ? hepsi.filter((o) => `${o.paket.baslik} ${o.paket.aciklama ?? ""} ${ad(kisiBul(v, o.paket.muhabirId))} ${o.paket.yer ?? ""} ${sehirAr(o.paket.sehir)}`.toLocaleLowerCase().includes(q))
    : hepsi;
  // Ekrandaki sıra gruplarla (en güncel üstte, silinecekler altta): panelin ilk videosu da listenin ilki olsun.
  const liste = VITRIN_GRUPLARI.flatMap((g) => aranmis.filter((o) => o.grup === g && uyar(o, suzgec)));
  const sec = (id: string) => {
    setSecili(id);
    setOynuyor(true);
    izlendi(id);
  };
  const kapat = () => {
    setOynuyor(false);
    if (!genis) setSecili(null);
  };
  // Panelde seçili yoksa en yenisi kapağıyla durur (masaüstü); telefonda seçim yoksa hiçbir şey açık değil.
  const paneldeki = liste.find((o) => o.paket.id === secili) ?? (genis ? liste[0] : undefined);

  // Telefonda oynatıcı açıkken geri tuşu önce onu kapatsın (Pencere'nin kalıbı).
  const kapatRef = useRef(kapat);
  kapatRef.current = kapat;
  useEffect(() => {
    if (genis || !oynuyor || !secili) return;
    return pencereAdimi(() => kapatRef.current());
  }, [genis, oynuyor, secili]);

  const satir = (o: VitrinOgesi) =>
    !genis && secili === o.paket.id && oynuyor ? (
      <IzlemeAlani key={o.paket.id} o={o} oynuyor satirIci kapat={kapat} oynat={() => undefined} />
    ) : (
      <VideoSatiri key={o.paket.id} o={o} secili={genis && paneldeki?.paket.id === o.paket.id} izlenmedi={!izlenen.has(o.paket.id)} ac={() => sec(o.paket.id)} />
    );

  const listeBolumu = (
    <div className="vt-liste" data-vitrin>
      {liste.length === 0 ? (
        <Bos kucuk metin={t("vtYok")} />
      ) : (
        VITRIN_GRUPLARI.map((g) => {
          const l = liste.filter((o) => o.grup === g);
          if (!l.length) return null;
          return (
            <section key={g} className={`vt-grup${g === "siliniyor" ? " uyari" : ""}`} data-vt-grup={g}>
              <h2 className="vt-grup-basi">
                {t(GRUP_ADI[g])} <em>{l.length}</em>
              </h2>
              {l.map(satir)}
            </section>
          );
        })
      )}
    </div>
  );

  return (
    <div className="vt-sayfa">
      <SayfaBasi ikon={<Film size={26} />} baslik={t(muhabirEkraniMi(ben) ? "mVideolarim" : "mVideolar")} alt={hepsi.length ? t("vtOzet", { n: hepsi.length }) : undefined} />
      {hepsi.length === 0 ? (
        <Bos metin={t("vtYok")} ikon={<Film size={28} />} />
      ) : (
        <>
          <div className="vt-arac">
            <label className="arama arama-kutu vt-ara">
              <Search size={16} />
              <input type="search" dir="auto" value={aranan} onChange={(e) => setAranan(e.target.value)} placeholder={t("vtAra")} aria-label={t("vtAra")} />
            </label>
            <div className="cipler vt-cipler" data-vt-suzgecler>
              {SUZGECLER.map((s) => {
                const n = aranmis.filter((o) => uyar(o, s)).length;
                if (!n && s !== "tumu" && s !== suzgec) return null;
                return (
                  <button key={s} type="button" className={`cip cip-dugme${suzgec === s ? " secili" : ""}${s === "siliniyor" ? " uyari" : ""}`} aria-pressed={suzgec === s} onClick={() => setSuzgec(s)} data-vt-suzgec={s}>
                    {t(SUZGEC_ADI[s])} <em>{n}</em>
                  </button>
                );
              })}
            </div>
          </div>
          {genis ? (
            <div className="vt-duzen">
              {listeBolumu}
              <aside className="vt-panel" data-vt-panel>
                {paneldeki && (
                  <IzlemeAlani
                    key={paneldeki.paket.id}
                    o={paneldeki}
                    oynuyor={oynuyor && secili === paneldeki.paket.id}
                    oynat={() => sec(paneldeki.paket.id)}
                    kapat={kapat}
                  />
                )}
              </aside>
            </div>
          ) : (
            listeBolumu
          )}
        </>
      )}
    </div>
  );
}

/* --- Kapak: servisin küçük resmi, yoksa künye levhası --- */

const kucukResim = (o: VitrinOgesi) => o.transfer?.kucukResim;
const yerAdi = (o: VitrinOgesi) => o.paket.yer?.trim() || sehirAr(o.paket.sehir);
const servisAdi = (o: VitrinOgesi, t: (a: Anahtar) => string) => (o.transfer ? SERVIS_ADI[o.transfer.servis] : t("vtBaglanti"));
/* Levhadaki saat GMT: haber merkezinin ortak saati (üst çubukta da GMT önde). */
const gmt = (iso: string) => {
  const d = new Date(iso);
  const iki = (n: number) => String(n).padStart(2, "0");
  return `${iki(d.getUTCDate())}.${iki(d.getUTCMonth() + 1)} · ${iki(d.getUTCHours())}:${iki(d.getUTCMinutes())} GMT`;
};

/*
 * Kapak Reuters'ın açılış karesi gibi (kullanıcı örnek kareyi gönderdi): koyudan ışığa geçen zemin, başta
 * kod ve slug, altında başlık, "Yer: …, Süre: …" satırları, dipte logo. Renkler markanın: lacivert ve petrolden
 * logo yeşiline, köşede açık ışık. Büyük kapakta servisin küçük resmi yok: bütün kapaklar tek düzende, yazı hep
 * okunur. Küçük karoda resim varsa o (video gözle tanınsın), yoksa aynı zemin; yalnız kod, yer ve süre.
 * Yazı kapağın genişliğiyle büyür (kapsayıcı birimi): panelde, telefonda ve salonun kartında aynı oran.
 */
export function Kapak({ o, kucuk = false, children }: { o: VitrinOgesi; kucuk?: boolean; children?: ReactNode }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const [resimYok, setResimYok] = useState(false);
  const resim = kucuk ? kucukResim(o) : undefined;
  const resimVar = !!resim && !resimYok;
  const p = o.paket;
  const muhabir = kisiBul(v, p.muhabirId);
  const bicim = BICIM_KODU[p.bicim ?? "pkg"] ?? "PKG";
  const sure = p.sure?.trim();
  const asama = p.durum === "tamamlandi" ? t("vtTamamlandi") : paketKimde(v, p).asama || t("vtUretimde");
  const satir = (etiket: string, deger: ReactNode, sinif = "") => (
    <span className={`vt-k-satir ${sinif}`}>
      {etiket}: <b>{deger}</b>
    </span>
  );
  return (
    <span className={`vt-kapak${kucuk ? " kucuk" : ""}${resimVar ? "" : " levha"}`} data-vt-kapak={resimVar ? "resim" : "levha"}>
      {resimVar && <img src={resim} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setResimYok(true)} />}
      {kucuk ? (
        <span className="vt-k-yazi">
          <span className="vt-k-kod" dir="ltr">
            {p.slug?.trim() || p.kod || bicim}
          </span>
          <Icerik className="vt-k-yer">{yerAdi(o)}</Icerik>
          {sure && (
            <span className="vt-k-sure" dir="ltr">
              {sure}
            </span>
          )}
        </span>
      ) : (
        <span className="vt-k-yazi">
          <span className="vt-k-kod">
            <bdi dir="ltr">{[p.kod, bicim].filter(Boolean).join(" · ")}</bdi>
          </span>
          {p.slug?.trim() && (
            <span className="vt-k-kod">
              <bdi dir="ltr">{p.slug.trim()}</bdi>
            </span>
          )}
          <Icerik className="vt-k-baslik">{p.baslik}</Icerik>
          {satir(t("yer"), <Icerik>{yerAdi(o)}</Icerik>)}
          {muhabir && satir(t("muhabir"), <bdi>{ad(muhabir)}</bdi>)}
          {sure && satir(t("sure"), <bdi dir="ltr">{sure}</bdi>)}
          {satir(t("vtGelis"), <bdi dir="ltr">{gmt(o.zaman)}</bdi>)}
          {o.kalan !== undefined && o.kalan <= 2
            ? satir(
                servisAdi(o, t),
                <span className="uyari" data-vitrin-kalan={o.kalan}>
                  {t("vtKalan", { n: o.kalan })}
                </span>,
              )
            : satir(t("asama"), asama)}
        </span>
      )}
      {!kucuk && <Logo koyu />}
      {children}
    </span>
  );
}

/* --- Liste satırı --- */

function Kunye({ o }: { o: VitrinOgesi }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const muhabir = kisiBul(v, o.paket.muhabirId);
  const tamam = o.paket.durum === "tamamlandi";
  const asama = tamam ? "" : paketKimde(v, o.paket).asama;
  return (
    <span className="vt-kunye">
      <span className="vt-kunye-kisi">
        <Avatar kisi={muhabir} boy="kucuk" />
        {muhabir && <bdi>{ad(muhabir)}</bdi>}
        <span className="soluk">· {gecenSure(o.zaman)}</span>
      </span>
      <span className="vt-kunye-durum">
        {o.kalan !== undefined && (
          <span className={`vt-gun${o.kalan <= 2 ? " uyari" : ""}`} data-vitrin-kalan={o.kalan}>
            <Clock size={12} /> {t("vtKalan", { n: o.kalan })}
          </span>
        )}
        <span className={`vt-asama${tamam ? " tamam" : ""}`}>{tamam ? t("vtTamamlandi") : asama || t("vtUretimde")}</span>
      </span>
    </span>
  );
}

function VideoSatiri({ o, secili, izlenmedi, ac }: { o: VitrinOgesi; secili: boolean; izlenmedi: boolean; ac: () => void }) {
  const { t } = useDil();
  return (
    <button type="button" className={`vt-satir${secili ? " secili" : ""}`} onClick={ac} aria-current={secili || undefined} data-vitrin-paket={o.paket.id}>
      <Kapak o={o} kucuk>
        <span className="vt-oynat-kucuk" aria-hidden="true">
          <Play size={16} />
        </span>
      </Kapak>
      <span className="vt-satir-yazi">
        <Icerik blok className="vt-baslik">
          {o.paket.baslik}
        </Icerik>
        {o.paket.aciklama?.trim() && (
          <Icerik blok className="vt-aciklama">
            {o.paket.aciklama}
          </Icerik>
        )}
      </span>
      <Kunye o={o} />
      {izlenmedi && <span className="vt-yeni" title={t("vtIzlenmedi")} aria-label={t("vtIzlenmedi")} data-vt-izlenmedi />}
    </button>
  );
}

/* --- İzleme alanı: oynatıcı (ya da kapak) ve ayrıntı --- */

function IzlemeAlani({ o, oynuyor, satirIci = false, oynat, kapat }: { o: VitrinOgesi; oynuyor: boolean; satirIci?: boolean; oynat: () => void; kapat: () => void }) {
  const { t } = useDil();
  const telefon = useMedya("(max-width: 760px)");
  const kutu = useRef<HTMLElement>(null);
  const [mini, setMini] = useState(false);
  const [not, setNot] = useState<VeriNotu>(null);
  const [acik, setAcik] = useState(false);

  // Telefonda öğenin dışına kaydırılınca mini şerit: aynı oynatıcı, yalnız yeri değişir (oynatma kesilmez).
  useEffect(() => {
    if (!satirIci || !kutu.current || typeof IntersectionObserver === "undefined") return;
    const g = new IntersectionObserver(([e]) => setMini(!e.isIntersecting), { threshold: 0 });
    g.observe(kutu.current);
    return () => g.disconnect();
  }, [satirIci]);

  // İlk açılışta satır yerine geçen oynatıcı ekranda kalsın (satırın yeri üst çubuğun altına gelir).
  useEffect(() => {
    if (satirIci) kutu.current?.scrollIntoView({ block: "nearest" });
  }, [satirIci]);

  // Mobil veri notu yalnız oynatma başladıktan sonra, videonun altında (kullanıcı: önce uyarı yok).
  const oynadi = (boyut?: number) => {
    const c = (navigator as Navigator & { connection?: { type?: string; saveData?: boolean } }).connection;
    setNot(veriNotu(c, telefon, boyut));
  };

  const yol = asamaListesi(o.paket);
  return (
    <section ref={kutu} className={`vt-izleme${satirIci ? " satir-ici" : ""}`} data-vt-izleme={o.paket.id}>
      {/* Drive'ın oynatıcısı videonun üstüne ve altına kendi çubuklarını koyuyor: 16:9 kutuda denetimler kesiliyordu (kullanıcı). */}
      <div className={`vt-oynatici-yer${oynuyor && o.transfer?.servis === "drive" ? " drive" : ""}`}>
        <div className={`vt-oynatici${mini && oynuyor ? " mini" : ""}`} data-vitrin-oynatici={oynuyor ? o.paket.id : undefined}>
          <div className="vt-oynatici-medya">
            {oynuyor ? (
              <Oynatici o={o} oynadi={oynadi} />
            ) : (
              <button type="button" className="vt-kapak-dugme" onClick={oynat} aria-label={t("vtOynat")} data-vt-oynat={o.paket.id}>
                <Kapak o={o}>
                  <span className="vt-oynat" aria-hidden="true">
                    <Play size={26} />
                  </span>
                </Kapak>
              </button>
            )}
          </div>
          {mini && oynuyor && (
            <button type="button" className="vt-mini-baslik" onClick={() => kutu.current?.scrollIntoView({ block: "start", behavior: "smooth" })} data-vt-mini>
              <Icerik blok>{o.paket.baslik}</Icerik>
            </button>
          )}
          {oynuyor && satirIci && (
            <button type="button" className="vt-kapat" onClick={kapat} aria-label={t("kapat")} title={t("kapat")} data-vt-kapat>
              <X size={18} />
            </button>
          )}
        </div>
      </div>
      {not && (
        <p className="vt-veri-notu" data-vt-veri-notu={not.tur}>
          {not.boyut !== undefined ? t(not.tur === "mobil" ? "vtVeriMobil" : "vtVeriBelki", { b: boyutYaz(not.boyut) }) : t("vtVeriMobilBoyutsuz")}
        </p>
      )}
      <div className="vt-ayrinti">
        <Icerik blok className="vt-izleme-baslik">
          {o.paket.baslik}
        </Icerik>
        <Kunye o={o} />
        <div className="vt-eylemler">
          <a className="dugme" href={`#/paketler/${o.paket.id}`} data-vitrin-paket-ac>
            <Package size={16} /> {t("vtPaketiAc")}
          </a>
          <a className="dugme dugme-ikincil" href={o.video} target="_blank" rel="noopener noreferrer" data-vt-kaynak>
            <Link2 size={16} /> {servisAdi(o, t)}
          </a>
        </div>
        {o.paket.aciklama?.trim() && (
          <div className={`vt-uzun${acik ? " acik" : ""}`} data-vt-aciklama>
            <Icerik blok>{o.paket.aciklama}</Icerik>
            <button type="button" className="dugme dugme-sade dugme-kucuk" onClick={() => setAcik(!acik)} aria-expanded={acik} data-vt-devami>
              {t(acik ? "vtDahaAz" : "vtDevami")}
            </button>
          </div>
        )}
        {yol.length > 1 && (
          <ol className="vt-yol" data-vt-yol aria-label={t("vtPaketYolu")}>
            {yol.map((a) => (
              <li key={a.id} className={a.durum || undefined}>
                <span />
                <small>{a.ad}</small>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

/*
 * Paket sayfasının videosu (kullanıcının seçtiği "haber öğesi" tasarımı): Videolar'ın kapağı ve
 * oynatıcısı, yerinde; mini şerit ve ayrıntı yok (başlık ve künye sayfanın kendisinde).
 */
/** `hemen`: kapağa basılarak açıldıysa (yönetim salonu) video beklemeden oynar. */
export function PaketOynaticisi({ o, hemen = false }: { o: VitrinOgesi; hemen?: boolean }) {
  const { t } = useDil();
  const telefon = useMedya("(max-width: 760px)");
  const [oynuyor, setOynuyor] = useState(hemen);
  const [not, setNot] = useState<VeriNotu>(null);
  const oynadi = (boyut?: number) => {
    const c = (navigator as Navigator & { connection?: { type?: string; saveData?: boolean } }).connection;
    setNot(veriNotu(c, telefon, boyut));
  };
  return (
    <div className="pk-video" data-pk-video={o.paket.id}>
      <div className={`vt-oynatici-yer${oynuyor && o.transfer?.servis === "drive" ? " drive" : ""}`}>
        <div className="vt-oynatici" data-vitrin-oynatici={oynuyor ? o.paket.id : undefined}>
          <div className="vt-oynatici-medya">
            {oynuyor ? (
              <Oynatici o={o} oynadi={oynadi} />
            ) : (
              <button type="button" className="vt-kapak-dugme" onClick={() => setOynuyor(true)} aria-label={t("vtOynat")} data-vt-oynat={o.paket.id}>
                <Kapak o={o}>
                  <span className="vt-oynat" aria-hidden="true">
                    <Play size={26} />
                  </span>
                </Kapak>
              </button>
            )}
          </div>
        </div>
      </div>
      {not && (
        <p className="vt-veri-notu" data-vt-veri-notu={not.tur}>
          {not.boyut !== undefined ? t(not.tur === "mobil" ? "vtVeriMobil" : "vtVeriBelki", { b: boyutYaz(not.boyut) }) : t("vtVeriMobilBoyutsuz")}
        </p>
      )}
    </div>
  );
}

/** Videonun servisinin adı (WeTransfer, Google Drive…): paket sayfasının bağlantısı da bu adla. */
export { servisAdi as videoServisAdi };

/* --- Oynatıcı: servisin kendisinden; dosya kayda ya da depoya girmez --- */

function Oynatici({ o, oynadi }: { o: VitrinOgesi; oynadi: (boyut?: number) => void }) {
  const tr = o.transfer;
  const ilk = useRef(false);
  const bir = (boyut?: number) => {
    if (ilk.current) return;
    ilk.current = true;
    oynadi(boyut);
  };
  // Çerçevede oynayanın "başladı" anı okunamıyor: çerçeve açıldığında sayılır (Drive'da çerçeveye düşünce DriveOynatici sayar).
  const cerceve = !!tr?.cerceve && tr.servis !== "drive";
  useEffect(() => {
    if (cerceve) bir();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cerceve]);
  if (tr?.servis === "drive" && !tr.klasor && tr.cerceve) return <DriveOynatici o={o} cerceve={tr.cerceve} bir={bir} />;
  if (tr?.cerceve) return <iframe src={tr.cerceve} title={o.paket.baslik} allow="autoplay; fullscreen" allowFullScreen referrerPolicy="no-referrer" />;
  if (tr?.dogrudan && tr.medya === "video") return <KendiligindenVideo src={tr.dogrudan} onPlaying={() => bir()} />;
  if (tr?.servis === "wetransfer" || tr?.servis === "swisstransfer") return <WeTransferOynatici o={o} oynadi={bir} />;
  return <KaynaktaAc o={o} />;
}

/*
 * Kendiliğinden oynayan video (kullanıcı: videoya basınca doğrudan oynasın, ikinci dokunuş istemesin). Bağlantı
 * kapıdan geç gelince (WeTransfer) tarayıcı basışın iznini düşürüp sesli oynatmayı engelliyor: önce sesli,
 * olmazsa sessiz başlar, ses düğmesi videonun üstünde.
 */
function KendiligindenVideo({ src, onPlaying, onError, veri }: { src: string; onPlaying?: () => void; onError?: () => void; veri?: string }) {
  const { t } = useDil();
  const r = useRef<HTMLVideoElement>(null);
  const [sessiz, setSessiz] = useState(false);
  const baslat = () => {
    const v = r.current;
    if (!v) return;
    v.play().catch(() => {
      v.muted = true;
      setSessiz(true);
      void v.play().catch(() => undefined);
    });
  };
  return (
    <>
      <video
        ref={r}
        src={src}
        controls
        playsInline
        preload="metadata"
        onLoadedMetadata={baslat}
        onPlaying={onPlaying}
        onError={onError}
        onVolumeChange={() => r.current && !r.current.muted && setSessiz(false)}
        data-vt-video={veri}
      />
      {sessiz && (
        <button
          type="button"
          className="vt-ses-ac"
          onClick={() => {
            const v = r.current;
            if (!v) return;
            v.muted = false;
            setSessiz(false);
            void v.play().catch(() => undefined);
          }}
          data-vt-ses-ac
        >
          <Volume2 size={16} aria-hidden="true" /> {t("vtSesiAc")}
        </button>
      )}
    </>
  );
}

/*
 * Drive: önce dosya doğrudan video olarak (kendiliğinden oynar); dosya büyükse ya da paylaşım kapalıysa Drive
 * indirme yerine bir sayfa döndürüyor, o zaman Drive'ın oynatıcısı (orada oynat'a ayrıca basılır).
 */
function DriveOynatici({ o, cerceve, bir }: { o: VitrinOgesi; cerceve: string; bir: (boyut?: number) => void }) {
  const [olmadi, setOlmadi] = useState(false);
  const id = /\/file\/d\/([^/]+)/.exec(cerceve)?.[1];
  useEffect(() => {
    if (olmadi || !id) bir();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [olmadi]);
  if (olmadi || !id) return <iframe src={cerceve} title={o.paket.baslik} allow="autoplay; fullscreen" allowFullScreen referrerPolicy="no-referrer" />;
  return <KendiligindenVideo src={`https://drive.google.com/uc?export=download&id=${id}`} onPlaying={() => bir()} onError={() => setOlmadi(true)} />;
}

function KaynaktaAc({ o, metin, n }: { o: VitrinOgesi; metin?: Anahtar; n?: number }) {
  const { t } = useDil();
  return (
    <div className="vt-durum" data-vt-durum="kaynak">
      {metin && <p>{t(metin, { n: String(n ?? "") })}</p>}
      <a className="dugme dugme-ikincil" href={o.video} target="_blank" rel="noopener noreferrer" data-vitrin-ac>
        <ExternalLink size={16} /> {t("vtKaynaktaAc")}
      </a>
    </div>
  );
}

/*
 * WeTransfer: dosya listesi ve tek dosyanın geçici adresi kapıdan (aktarimKapi.ts), video tarayıcıda
 * doğrudan WeTransfer'den oynar. Oynayan ilk dosya kendiliğinden açılır; birden çok dosyada çipler.
 * Ham MXF'te film şeridi, öbür ham biçimde "İndir". Demoda kapı yok: kaynakta aç.
 */
function WeTransferOynatici({ o, oynadi }: { o: VitrinOgesi; oynadi: (boyut?: number) => void }) {
  const { t } = useDil();
  const ben = useBen();
  const url = o.transfer!.url;
  const [bilgi, setBilgi] = useState<AktarimBilgisi | "yukleniyor" | "yok" | "hata">("yukleniyor");
  const [secili, setSecili] = useState<AktarimDosyasi | null>(null);
  const [baglanti, setBaglanti] = useState<string | "hata" | "oynatma" | null>(null);
  // Muhabir de kendi paketinin videosunu önizler: kapı adresi bu paketin belgesinde arıyor (aktarimKapi.ts).
  const kapiVar = aktarimOnizlenebilir() && !!ben;
  aktarimPaketi(url, o.paket.id);
  const sec = async (d: AktarimDosyasi) => {
    setSecili(d);
    setBaglanti(null);
    if (!aktarimDosyasiOynar(d)) return;
    const r = await aktarimBaglantisiGetir(url, d.id).catch(() => null);
    setBaglanti(r?.tamam ? r.veri.baglanti : "hata");
  };
  useEffect(() => {
    if (!kapiVar) return;
    let iptal = false;
    void aktarimBilgisiGetir(url)
      .catch(() => null)
      .then((r) => {
        if (iptal) return;
        if (!r?.tamam) return setBilgi(r && !r.tamam && r.hata === "yok" ? "yok" : "hata");
        setBilgi(r.veri);
        // Birden çok videoda haber paketinin dosyası (adı "تقرير", PKG…), yoksa oynayan ilk dosya.
        const ilk = paketDosyasi(r.veri.dosyalar) ?? r.veri.dosyalar.find(aktarimDosyasiOynar) ?? r.veri.dosyalar[0];
        if (ilk) void sec(ilk);
      });
    return () => {
      iptal = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, kapiVar]);
  const indir = async (d: AktarimDosyasi) => {
    const w = window.open("", "_blank");
    if (w) w.opener = null;
    const r = await aktarimBaglantisiGetir(url, d.id).catch(() => null);
    if (r?.tamam) {
      if (w) w.location.href = r.veri.baglanti;
      else location.href = r.veri.baglanti;
    } else w?.close();
  };
  if (!kapiVar) return <KaynaktaAc o={o} />;
  if (bilgi === "yukleniyor" || (secili && aktarimDosyasiOynar(secili) && baglanti === null))
    return (
      <div className="vt-durum yukleniyor" data-vt-durum="yukleniyor">
        <Kapak o={o} />
        <span className="vt-hazirlaniyor">
          <Loader2 size={18} className="donen" /> {t("vtHazirlaniyor")}
        </span>
      </div>
    );
  if (bilgi === "yok" || bilgi === "hata") return <KaynaktaAc o={o} metin={bilgi === "yok" ? "tfBulunamadi" : "tfUlasilamadi"} />;
  // SwissTransfer: kalan indirme hakkı azsa oynatılmaz, Newsdesk'in hakkı tükenmesin (kullanıcı).
  if (bilgi.kalanHak !== undefined && bilgi.kalanHak <= HAK_ESIGI) return <KaynaktaAc o={o} metin="tfHakAz" n={bilgi.kalanHak} />;
  const paketin = paketDosyasi(bilgi.dosyalar);
  const dosyalar = paketin ? [paketin, ...bilgi.dosyalar.filter((d) => d.id !== paketin.id)] : bilgi.dosyalar;
  const cipler =
    dosyalar.length > 1 ? (
      <div className="vt-dosyalar" data-vt-dosyalar>
        {dosyalar.map((d, i) => (
          <button key={d.id} type="button" className={`cip cip-dugme${secili?.id === d.id ? " secili" : ""}`} aria-pressed={secili?.id === d.id} onClick={() => void sec(d)} data-vt-dosya={d.id}>
            {d.id === paketin?.id ? <b>{t("vtHaberPaketi")}</b> : i + 1} · <bdi>{d.ad}</bdi>
          </button>
        ))}
      </div>
    ) : null;
  let govde: ReactNode = null;
  if (secili && KARELI.test(secili.ad) && !!secili.boyut && o.transfer?.servis === "wetransfer")
    govde = <MxfCerceve key={secili.id} url={url} d={secili} kapak={<Kapak o={o} />} indir={() => void indir(secili)} oynadi={() => oynadi(secili.boyut)} />;
  else if (secili && !aktarimDosyasiOynar(secili))
    govde = (
      <div className="vt-durum koyu" data-vt-durum="ham">
        <p>{t("tfHamVideo", { u: secili.ad.split(".").pop()!.toUpperCase() })}</p>
        <button type="button" className="dugme dugme-ikincil" onClick={() => void indir(secili)} data-vt-indir>
          <Download size={16} /> {t("tfIndir")} {secili.boyut !== undefined && <small>· {boyutYaz(secili.boyut)}</small>}
        </button>
      </div>
    );
  else if (secili && (baglanti === "hata" || baglanti === "oynatma"))
    govde = (
      <div className="vt-durum koyu" data-vt-durum={baglanti}>
        <p>{t(baglanti === "oynatma" ? "tfOynatilamiyor" : "tfUlasilamadi")}</p>
        <button type="button" className="dugme dugme-ikincil" onClick={() => void indir(secili)} data-vt-indir>
          <Download size={16} /> {t("tfIndir")}
        </button>
      </div>
    );
  else if (secili && baglanti)
    govde = (
      <KendiligindenVideo key={baglanti} src={baglanti} onPlaying={() => oynadi(secili.boyut)} onError={() => setBaglanti("oynatma")} veri={secili.id} />
    );
  return (
    <div className="vt-wetransfer">
      {govde}
      {cipler}
    </div>
  );
}
