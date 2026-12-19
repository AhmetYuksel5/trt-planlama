import { birimAdi, guncelYapi, type DurakTuru, muhabirEkraniMi } from "../yapi";
import { PAKET_SIRALARI, PaketListesi, PaketSeridi, type PaketSirasi } from "../bilesenler/BitmisPaket";
import { PaketSonucDugmeleri } from "../bilesenler/PaketSonucu";
import { surenPaketGunu } from "../bitmisPaket";
import { useAdimDurumu } from "../yol";
import { ARSIV_SONUCLARI, PAKET_SEKMELERI, arsivSonucu, arsivdeYeni, paketArsivGunu, paketSekmesi, type ArsivSonucu, type PaketSekmesi } from "../paketSekmeleri";
import { Clapperboard, Landmark, MonitorPlay, Package, Search, SpellCheck, TrendingUp, Wallet, Workflow } from "lucide-react";
import { type ReactNode } from "react";
import { ADIM_ADI, adimAdi, adimTuru, durakSahibi, geciktiMi, sorumluBirimi } from "../akis";
import { AsamaCubugu, Avatar, Bos, Icerik, Kart, Kilitli, Rozet, TaslakEtiketi, TurRozeti } from "../bilesenler/Parcalar";
import { GorevTalepleri, SartliPaketler, GorevlendirDugmesi } from "../bilesenler/PaketGorevi";
import { MasaOnerileri, MasaTakibi } from "./oneri/MasaSorusu";
import { gecenSure, saatYaz, tarihYaz, useDil, yaz, type Anahtar } from "../dil";
import { ASAMA_ADI, PANO_SUTUNLARI, gfxAcik, panoMasasi, panoSutunu, type PanoSutunu } from "../uretim";
import { UZUN_DAKIKA, sonucBekliyor } from "../anaPano";
import { INHOUSE, PAKET_DURUM_ADI, TUR_ADI } from "../etiketler";
import { ICERIK_TURLERI, kisiBul, useVeri, type IcerikTuru, type Kisi, type Paket } from "../veri";
import { bugun, gunFarki, yerelGun } from "../tarih";
import { paketGorebilir, ucretGorebilir } from "../yetki";
import { SayfaBasi } from "./ana/Planlama";

/*
 * Liste ekranları. Hepsi aynı ortak kayıtların (paket önerileri) farklı
 * görünümü: haber paketleri, feature/ekonomi, program içerikleri, iş akışı
 * panoları ve ücretler. Kayıt bir kez giriliyor, her birim kendi
 * süzgeciyle görüyor.
 */

const ICERIK_SAYFASI: Record<string, { baslik: Anahtar; alt: Anahtar; ikon: ReactNode; turler?: IcerikTuru[] }> = {
  paketler: { baslik: "mPaketler", alt: "paketlerAlt", ikon: <Package size={26} /> },
  feature: { baslik: "mFeature", alt: "featureAlt", ikon: <TrendingUp size={26} />, turler: ["feature"] },
  ekonomi: { baslik: "mEkonomi", alt: "ekonomiAlt", ikon: <Landmark size={26} />, turler: ["ekonomi"] },
  programlar: { baslik: "mProgramlar", alt: "programlarAlt", ikon: <Clapperboard size={26} />, turler: ["program"] },
};

const PAKET_SEKME_ADI: Record<PaketSekmesi, Anahtar> = { karar: "psSekmeKarar", gorevli: "psSekmeGorevli", arsiv: "psSekmeArsiv" };
const ARSIV_SONUC_ADI: Record<ArsivSonucu, Anahtar> = { yapildi: "psYapilan", yapilmadi: "psYapilmayan", reddedildi: "psReddedilen", iptal: "psArsivIptal" };

/*
 * Paketler: üç sekme (paketSekmeleri.ts; kullanıcının çizdiği akışın paket
 * yarısı): karar bekleyen, görevlendirilmiş, arşiv. Önce on sekme vardı (aktif,
 * dört sonuç, altı durum, hepsi); ana sayfanın kutuları hiçbirine denk
 * gelmiyordu. "#/paketler/<sekme>" o sekmeyle açar; arşivin içinde sonuç
 * süzgeci, liste son 7 gün ve daha eski.
 */
export function Paketler({ ben, sayfa, acilis = "gorevli" }: { ben: Kisi; sayfa: string; acilis?: PaketSekmesi }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const ayar = ICERIK_SAYFASI[sayfa] ?? ICERIK_SAYFASI.paketler;
  const [secilen, setSekme] = useAdimDurumu<PaketSekmesi>(`${sayfa}:sekme:${acilis}`, acilis);
  // Geçmişte eski sekme adı ("aktif", "hepsi"…) kalmış olabilir.
  const sekme: PaketSekmesi = (PAKET_SEKMELERI as readonly string[]).includes(secilen) ? secilen : acilis;
  const [sonuc, setSonuc] = useAdimDurumu<ArsivSonucu | "">(`${sayfa}:sonuc`, "");
  const [tur, setTur] = useAdimDurumu<IcerikTuru | "">(`${sayfa}:tur`, "");
  const [aranan, setAranan] = useAdimDurumu(`${sayfa}:ara`, "");
  const [sira, setSira] = useAdimDurumu<PaketSirasi>(`${sayfa}:sira`, "gun");
  const muhabir = muhabirEkraniMi(ben);
  const gorunen = v.paketler.filter((p) => paketGorebilir(ben, p, v) && (!ayar.turler || ayar.turler.includes(p.tur)));
  const q = aranan.trim().toLocaleLowerCase();
  // Sayılar arama ve tür süzgecinden geçmiş listeden: sekme "12" deyip liste 3 göstermesin.
  const suzulmus = gorunen.filter((p) => (!tur || p.tur === tur) && (!q || `${p.kod} ${p.baslik} ${ad(kisiBul(v, p.muhabirId))}`.toLocaleLowerCase().includes(q)));
  // Günü geçmiş, sonucu girilmemiş paket Görevli'de sayılmaz (ana sayfanın kutusuyla aynı): kendi listesinde (SonucBekleyenler).
  const B = bugun();
  const sekmesi = (p: Paket): PaketSekmesi | null => (paketSekmesi(p) === "gorevli" && sonucBekliyor(v, ben, p, B) ? null : paketSekmesi(p));
  const sonucBekleyen = suzulmus.filter((p) => paketSekmesi(p) === "gorevli" && !sekmesi(p)).length;
  const sekmede = suzulmus.filter((p) => sekmesi(p) === sekme);
  const liste = sekmede.filter((p) => sekme !== "arsiv" || !sonuc || arsivSonucu(p) === sonuc).sort((a, b) => b.guncelleme.localeCompare(a.guncelleme));
  const yeni = liste.filter((p) => arsivdeYeni(paketArsivGunu(v, p), B));
  const eski = liste.filter((p) => !arsivdeYeni(paketArsivGunu(v, p), B));
  return (
    <>
      <SayfaBasi ikon={ayar.ikon} baslik={`${t(muhabir && sayfa === "paketler" ? "mPaketlerim" : ayar.baslik)} · ${t(PAKET_SEKME_ADI[sekme])}`} sagUc={<GorevlendirDugmesi ben={ben} />} />
      <GorevTalepleri ben={ben} />
      <SartliPaketler ben={ben} />
      <MasaOnerileri ben={ben} />
      <MasaTakibi ben={ben} />
      <Kart>
        <div className="suzgec">
          <label className="arama arama-kutu">
            <Search size={16} />
            <input type="search" value={aranan} onChange={(e) => setAranan(e.target.value)} placeholder={t("ara")} aria-label={t("paketAra")} />
          </label>
          {!ayar.turler && (
            <select className="girdi" value={tur} onChange={(e) => setTur(e.target.value as IcerikTuru | "")} aria-label={t("tur")}>
              <option value="">{t("tumTurler")}</option>
              {ICERIK_TURLERI.map((x) => (
                <option key={x} value={x}>
                  {t(TUR_ADI[x])}
                </option>
              ))}
            </select>
          )}
          <select className="girdi" value={sira} onChange={(e) => setSira(e.target.value as PaketSirasi)} aria-label={t("psSirala")} title={t("psSirala")} data-paket-sira>
            {PAKET_SIRALARI.map((x) => (
              <option key={x.id} value={x.id}>
                {t(x.ad)}
              </option>
            ))}
          </select>
        </div>
        <div className="sekmeler suzgec" role="tablist" data-paket-sekmeleri>
          {PAKET_SEKMELERI.map((x) => (
            <button key={x} type="button" role="tab" aria-selected={sekme === x} className={sekme === x ? "acik" : ""} onClick={() => setSekme(x)} data-paket-sekme={x}>
              {t(PAKET_SEKME_ADI[x])} <em>{suzulmus.filter((p) => sekmesi(p) === x).length}</em>
            </button>
          ))}
        </div>
        {sekme === "gorevli" && sonucBekleyen > 0 && (
          <a href="#/paketler/sonuc" className="cip cip-dugme kotu-yazi ara-alt-2" data-sonuc-bagi>
            {t("apSonucBekleyen")} <em>{sonucBekleyen}</em>
          </a>
        )}
        {sekme === "arsiv" && (
          <div className="cipler ara-alt-2" data-arsiv-sonuc>
            {(["", ...ARSIV_SONUCLARI] as const).map((x) => {
              const n = x ? sekmede.filter((p) => arsivSonucu(p) === x).length : sekmede.length;
              if (x && !n && sonuc !== x) return null;
              return (
                <button key={x || "hepsi"} type="button" className={`cip cip-dugme${sonuc === x ? " secili" : ""}`} aria-pressed={sonuc === x} onClick={() => setSonuc(x)} data-paket-sonucu={x || "hepsi"}>
                  {t(x ? ARSIV_SONUC_ADI[x] : "hepsi")} <em>{n}</em>
                </button>
              );
            })}
          </div>
        )}
        {/* Her sekmede tablo yerine paket şeritleri (kullanıcı): yalnız başlık, muhabir, gün; basınca yapım aşamaları. */}
        {!liste.length ? (
          <Bos metin={t("kayitYok")} />
        ) : sekme === "arsiv" ? (
          // Arşiv son 7 gün ve daha eski: ana sayfanın "Arşiv · paket" kutusu ilk grubu sayar.
          ([["son7", yeni], ["eski", eski]] as const)
            .filter(([, l]) => l.length)
            .map(([g, l]) => (
              <section key={g} className="oneri-gun-grubu" data-paket-arsiv-grubu={g}>
                <h3 className="oneri-gun-basi">
                  {t(g === "son7" ? "arSon7" : "arDahaEski")} <em>{l.length}</em>
                </h3>
                <PaketListesi ben={ben} paketler={[...l]} sira={sira} artan={false} />
              </section>
            ))
        ) : (
          <PaketListesi ben={ben} paketler={liste} sira={sira} artan={false} />
        )}
      </Kart>
    </>
  );
}

/*
 * Sonucu girilmemiş paketler (ana sayfanın kutusu, "#/paketler/sonuc"; kullanıcı: Görevli'de birikmiş,
 * kimisi yapılmış ama muhabir girmemiş). Teslim gününe göre, en yeni üstte: yakın günü hatırlamak kolay.
 * Satırda paket sayfasının sonuç düğmeleri; kapanan liste dışına düşer.
 */
export function SonucBekleyenler({ ben }: { ben: Kisi }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const B = bugun();
  const liste = v.paketler.filter((p) => paketGorebilir(ben, p, v) && sonucBekliyor(v, ben, p, B));
  // Muhabirin son girişi (kullanıcı: kimi arayacağını listeden bilsin); kullanım izi yalnız tam yöneticide (organizasyon.md).
  const kullanimGorur = !!ben.hesapYoneticisi;
  const gruplar = new Map<string, Paket[]>();
  for (const p of liste.sort((a, b) => (surenPaketGunu(v, b) ?? "").localeCompare(surenPaketGunu(v, a) ?? ""))) {
    const g = surenPaketGunu(v, p) ?? "";
    gruplar.set(g, [...(gruplar.get(g) ?? []), p]);
  }
  return (
    <>
      <SayfaBasi ikon={<Package size={26} />} baslik={`${t("psSonucBaslik")} · ${liste.length}`} />
      <Kart>
        {!liste.length ? (
          <Bos metin={t("kayitYok")} />
        ) : (
          <div className="bp-gruplar" data-sonuc-bekleyen>
            {[...gruplar].map(([g, l]) => (
              <section key={g} className="bp-grup" data-paket-grup={g}>
                <h3 className="bp-grup-baslik">
                  {tarihYaz(g, dil, "tam")} <em>{l.length}</em>
                </h3>
                <div className="bp-liste">
                  {l.map((p) => (
                    <div key={p.id} className="sonuc-satiri" data-sonuc-satiri={p.id}>
                      <PaketSeridi ben={ben} paket={p} />
                      {kullanimGorur && <SonGiris v={v} kisiId={p.muhabirId} b={B} />}
                      <PaketSonucDugmeleri ben={ben} paket={p} kucuk />
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </Kart>
    </>
  );
}

/* Son giriş gün olarak: iz günde bir yazılıyor, saat yanıltır. Hesapsız muhabirde yok. */
function SonGiris({ v, kisiId, b }: { v: ReturnType<typeof useVeri>; kisiId?: string; b: string }) {
  const { t } = useDil();
  const k = kisiBul(v, kisiId);
  if (!k || k.hesapsiz) return null;
  const son = v.kullanim?.[k.id]?.son;
  const gun = son ? gunFarki(yerelGun(son), b) : -1;
  const metin = !son ? t("sgHicGirmedi") : gun <= 0 ? t("sgBugun") : gun === 1 ? t("sgDun") : t("sgGunOnce", { n: gun });
  return (
    <small className={`sonuc-son-giris${!son || gun >= 3 ? " kotu-yazi" : ""}`} data-son-giris={kisiId}>
      {t("sgSonGiris")}: {metin}
    </small>
  );
}

/* --- İş akışları: üretim adımlarına göre pano --- */

/* Sayfanın gösterdiği durak türleri; boşsa hepsi (yöneticinin eklediği genel duraklar da). */
const PANO: Record<string, { baslik: Anahtar; ikon: ReactNode; turler?: readonly DurakTuru[] }> = {
  uretim: { baslik: "mUretim", ikon: <Workflow size={26} /> },
  metinkontrol: { baslik: "mMetinKontrol", ikon: <SpellCheck size={26} />, turler: ["metin", "kontrol", "dil"] },
  video: { baslik: "mVideo", ikon: <MonitorPlay size={26} />, turler: ["video", "iletim", "media", "inews"] },
};

/*
 * Haber üretimi panosu (kullanıcı: güncel sisteme göre): sütunlar üretim
 * balonunun aşamaları (uretim.ts → panoSutunu). Kartta paket, muhabir, işin
 * masası ve aşamada geçen süre; uzun bekleyen turuncu (ana sayfadaki kuralla).
 * Grafik yan iş, kendi sütununda da; boş grafik ve eski akış sütunu çizilmez.
 */
function UretimPanosu() {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const uretimde = v.paketler.filter((p) => p.durum === "uretimde");
  const sutunda = (s: PanoSutunu) => uretimde.filter((p) => (s === "grafik" ? gfxAcik(p) : panoSutunu(p) === s));
  const ADI: Record<PanoSutunu, Anahtar> = { ...ASAMA_ADI, muhabir: "pa_muhabir", eski: "urEskiAkis" };
  return (
    <>
      <SayfaBasi ikon={<Workflow size={26} />} baslik={t("mUretim")} />
      <div className="pano" data-uretim-panosu>
        {PANO_SUTUNLARI.map((s) => {
          const paketler = sutunda(s).sort((a, b) => (a.asamaIzi?.[a.adim ?? ""]?.giris ?? a.guncelleme).localeCompare(b.asamaIzi?.[b.adim ?? ""]?.giris ?? b.guncelleme));
          if ((s === "grafik" || s === "eski") && !paketler.length) return null;
          return (
            <section key={s} className="pano-sutun" data-pano-sutun={s}>
              <header>
                <b>{t(ADI[s])}</b>
                <Rozet>{paketler.length}</Rozet>
              </header>
              {paketler.length === 0 && <p className="bos-kucuk">{t("bos")}</p>}
              {paketler.map((p) => {
                const masa = s === "eski" ? durakSahibi(p, p.adim ?? "") : panoMasasi(p, s);
                const beri = (s === "grafik" ? undefined : p.asamaIzi?.[p.adim ?? ""]?.giris) ?? p.guncelleme;
                const uzun = (Date.now() - new Date(beri).getTime()) / 60_000 > UZUN_DAKIKA;
                return (
                  <a key={p.id} className={`pano-kart ${geciktiMi(p) ? "gecikmis" : ""}`} href={`#/paketler/${p.id}`} data-pano-paket={p.id}>
                    <b>
                      <Icerik blok>{p.baslik}</Icerik>
                    </b>
                    <span className="kisi-hucre">
                      <Avatar kisi={kisiBul(v, p.muhabirId)} boy="kucuk" />
                      <small>{p.muhabirId ? ad(kisiBul(v, p.muhabirId)) : p.inhouse ? [INHOUSE, p.muhabirAdi].filter(Boolean).join(" · ") : p.muhabirAdi || t("atanmadi")}</small>
                    </span>
                    <span className="pano-alt">
                      {masa && masa !== "muhabir" && <Rozet>{birimAdi(masa)}</Rozet>}
                      {s === "eski" && <small>{adimAdi(p.adim ?? "", p)}</small>}
                      <small className={uzun ? "uyari-yazi" : "sonuk-yazi"} title={`${tarihYaz(beri.slice(0, 10), dil)} ${saatYaz(beri, dil)}`}>
                        {gecenSure(beri, dil)}
                      </small>
                      {s !== "grafik" && gfxAcik(p) && <Rozet ton="vurgu">{t("urGrafik")}</Rozet>}
                      {geciktiMi(p) && <Rozet ton="kotu">{t("gecikti")}</Rozet>}
                    </span>
                  </a>
                );
              })}
            </section>
          );
        })}
      </div>
    </>
  );
}

/*
 * Sütunlar yayındaki akışın durakları. Eski sürümün akışıyla süren paketin
 * durağı bugünkü akışta yoksa kendi sütununda, sonda: yarım iş görünmez
 * olmasın.
 */
export function IsAkisi({ sayfa }: { sayfa: string }) {
  if (sayfa === "uretim") return <UretimPanosu />;
  return <DurakPanosu sayfa={sayfa} />;
}

function DurakPanosu({ sayfa }: { sayfa: string }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const ayar = PANO[sayfa] ?? PANO.uretim;
  const uretimde = v.paketler.filter((p) => p.durum === "uretimde" && (!ayar.turler || ayar.turler.includes(adimTuru(p) ?? "is")));
  const y = guncelYapi(v);
  const duraklar = y.akislar.flatMap((a) => a.duraklar).filter((d, i, l) => l.findIndex((x) => x.id === d.id) === i && (!ayar.turler || ayar.turler.includes(d.tur)));
  const sutunlar = [
    ...duraklar.map((d) => ({ id: d.id, ad: d.ad ? yaz(d.ad) : d.tur === "is" ? d.id : t(ADIM_ADI[d.tur]), sahip: sorumluBirimi(d.sorumlu, "haber", y) })),
    ...[...new Set(uretimde.map((p) => p.adim ?? ""))]
      .filter((a) => a && !duraklar.some((d) => d.id === a))
      .map((a) => {
        const p = uretimde.find((x) => x.adim === a)!;
        return { id: a, ad: adimAdi(a, p), sahip: durakSahibi(p, a) };
      }),
  ];
  return (
    <>
      <SayfaBasi ikon={ayar.ikon} baslik={t(ayar.baslik)} />
      <div className="pano">
        {sutunlar.map((s) => {
          const paketler = uretimde.filter((p) => p.adim === s.id);
          return (
            <section key={s.id} className="pano-sutun" data-pano-sutun={s.id}>
              <header>
                <b>{s.ad}</b>
                <Rozet>{paketler.length}</Rozet>
                <small>{birimAdi(s.sahip)}</small>
              </header>
              {paketler.length === 0 && <p className="bos-kucuk">{t("bos")}</p>}
              {paketler.map((p) => {
                const sahip = durakSahibi(p, s.id);
                return (
                  <a key={p.id} className={`pano-kart ${geciktiMi(p) ? "gecikmis" : ""}`} href={`#/paketler/${p.id}`}>
                    <b>
                      <Icerik blok>{p.baslik}</Icerik>
                    </b>
                    <span className="kisi-hucre">
                      <Avatar kisi={kisiBul(v, p.muhabirId)} boy="kucuk" />
                      <small>{p.muhabirId ? ad(kisiBul(v, p.muhabirId)) : p.inhouse ? [INHOUSE, p.muhabirAdi].filter(Boolean).join(" · ") : p.muhabirAdi || t("atanmadi")}</small>
                    </span>
                    <span className="pano-alt">
                      <TurRozeti tur={p.tur} />
                      {/* Sütunun sahibi haber koluna göre; stok paketinde adım başka birimdeyse kartta yazıyor. */}
                      {sahip !== s.sahip && <Rozet ton="vurgu">{birimAdi(sahip)}</Rozet>}
                      {geciktiMi(p) && <Rozet ton="kotu">{t("gecikti")}</Rozet>}
                      <AsamaCubugu paket={p} />
                    </span>
                  </a>
                );
              })}
            </section>
          );
        })}
      </div>
    </>
  );
}

/* --- Ücretler: Newsdesk'in örnek ekranı; alan bazlı yetkinin gösterimi --- */

export function Ucretler({ ben }: { ben: Kisi }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const ucretli = v.paketler.filter((p) => p.ucret);
  const gorebilir = ucretli.some((p) => ucretGorebilir(ben, p));
  const toplam = (durum: string) =>
    ucretli.filter((p) => p.ucret?.durum === durum && ucretGorebilir(ben, p)).reduce((s, p) => s + (p.ucret?.tutar ?? 0), 0);
  return (
    <>
      <SayfaBasi ikon={<Wallet size={26} />} baslik={t("mUcretler")} sagUc={<TaslakEtiketi metin={t("ornekEkran")} />} />
      {gorebilir && (
        <div className="sayaclar">
          {(["bekliyor", "onaylandi", "odendi"] as const).map((d) => (
            <div key={d} className="sayac">
              <div>
                <span>{t(`uc_${d}`)}</span>
                <b>{toplam(d)} USD</b>
              </div>
            </div>
          ))}
        </div>
      )}
      <Kart>
        {ucretli.length === 0 ? (
          <Bos metin={t("kayitYok")} />
        ) : (
          <div className="tablo-sar">
            <table className="tablo kartli">
              <thead>
                <tr>
                  <th>{t("muhabir")}</th>
                  <th className="icerik-sutun">{t("paketBasligi")}</th>
                  <th>{t("durum")}</th>
                  <th>{t("ucret")}</th>
                </tr>
              </thead>
              <tbody>
                {ucretli.map((p: Paket) => (
                  <tr key={p.id}>
                    <td data-etiket={t("muhabir")}>
                      <span className="kisi-hucre">
                        <Avatar kisi={kisiBul(v, p.muhabirId)} boy="kucuk" /> {ad(kisiBul(v, p.muhabirId))}
                      </span>
                    </td>
                    <td className="birincil icerik-sutun">
                      <a className="kalin" href={`#/paketler/${p.id}`}>
                        <Icerik blok>{p.baslik}</Icerik>
                      </a>
                    </td>
                    <td data-etiket={t("durum")}>
                      <Rozet>{t(PAKET_DURUM_ADI[p.durum])}</Rozet>
                    </td>
                    <td data-etiket={t("ucret")}>
                      {ucretGorebilir(ben, p) ? (
                        <b>
                          {p.ucret!.tutar} {p.ucret!.para} · {t(`uc_${p.ucret!.durum}`)}
                        </b>
                      ) : (
                        <Kilitli metin={t("maliAlanKilitli")} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Kart>
    </>
  );
}
