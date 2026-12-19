import { ArrowLeft, ArrowRight, PenLine, Play } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Icerik, Pencere } from "../../bilesenler/Parcalar";
import { aralikYaz, ayAdi, tarihYaz, useDil, type Anahtar } from "../../dil";
import { sehirAdi } from "../../etiketler";
import { haftalikSeri, haftaOzeti, ilkMuhabirler, ozelKartlari, planBasliklari } from "../../kokpit";
import { muhabirRaporu } from "../../muhabirRaporu";
import { raporHaftalari } from "../../oneriRaporu";
import { ALAN_ADI } from "../program/masaAdlari";
import { AKTIF_ALANLAR, MASA_BIRIMLERI, MASA_YOLU, bugunkuProgramlar, icerikDurumAlani, masaIcerikleri, type MasaBirimi } from "../../programMasasi";
import { rapor } from "../../rapor";
import { TALIMAT_SONUCU, bugunSahada, guneGore, haftalikYayin, kapakRengi, selamAnahtari, sonIcerikler } from "../../salon";
import { bugun, gunEkle } from "../../tarih";
import { youtubeKimligi } from "../../vitrin";
import { kisiBul, useVeri, type Kisi, type Paket } from "../../veri";
import { birimAdi } from "../../yapi";
import { isEkleyebilir, kapsam, talimatVerebilir } from "../../yetki";
import { HaftalikBelgesi } from "../belge/HaftalikBelge";
import { NextDayBelgesi } from "../belge/NextDayBelge";
import { OzelBelgesi } from "../OzelCikti";
import { TalimatVer, talimatDurumu } from "../YoneticiPaneli";

/*
 * Yönetim salonu (kurallar salon.ts; kullanıcı: yöneticinin sayfası lüks, elit, sakin olsun; karar
 * bekleyen ve iş akışı ayrıntısı yok). Beş bölüm, menüyle aynı: Özet, Planlar, İçerikler, Ekip,
 * Raporlar. Düzen raporun tasarım ilkelerinden: baş ve son (manşet cümlesi başta), yakınlık (dört
 * sayı tek şeritte), kademeli açılım (ayrıntı "oku"yla), tanıma (kısaltma yok), ortak alan (her
 * bölüm kendi çerçevesinde). Tek müdahale küçük "Talimat" tuşu. Renk: açık ve koyu, cihaza göre
 * (tasarim.css › Yönetim salonu); belge kâğıdı her iki tonda da kâğıt.
 */

export type SalonBolumu = "ozet" | "planlar" | "icerikler" | "ekip" | "raporlar";
export const SALON_BOLUMLERI: SalonBolumu[] = ["planlar", "icerikler", "ekip", "raporlar"];

const RAKAM = ["I", "II", "III", "IV", "V", "VI"];
const yuzde = (x: number | null) => (x === null ? "—" : `%${Math.round(x * 100)}`);

export default function Salon({ ben, bolum = "ozet", alt }: { ben: Kisi; bolum?: SalonBolumu; alt?: string }) {
  return (
    <div className="salon" data-salon={bolum}>
      {bolum === "planlar" ? (
        <Planlar ben={ben} sekme={alt} />
      ) : bolum === "icerikler" ? (
        <Icerikler ben={ben} />
      ) : bolum === "ekip" ? (
        <Ekip ben={ben} />
      ) : bolum === "raporlar" ? (
        <Raporlar ben={ben} />
      ) : (
        <Ozet ben={ben} />
      )}
    </div>
  );
}

/* --- Ortak parçalar --- */

function Talimat({ ben }: { ben: Kisi }) {
  const { t } = useDil();
  const [acik, setAcik] = useState(false);
  if (!talimatVerebilir(ben) && !isEkleyebilir(ben)) return null;
  return (
    <>
      <button type="button" className="sl-talimat" onClick={() => setAcik(true)} aria-label={t("tlVer")} data-talimat-ac>
        <PenLine size={16} aria-hidden="true" />
        <span>{t("slTalimat")}</span>
      </button>
      {acik && (
        <Pencere baslik={t("slTalimat")} kapat={() => setAcik(false)}>
          <TalimatVer ben={ben} kapat={() => setAcik(false)} />
        </Pencere>
      )}
    </>
  );
}

function Bas({ ben, ust, baslik, children }: { ben: Kisi; ust: string; baslik: ReactNode; children?: ReactNode }) {
  return (
    <header className="sl-bas">
      <div className="sl-bas-ust">
        <span className="sl-tarih">{ust}</span>
        <Talimat ben={ben} />
      </div>
      <h1 className="sl-manset">{baslik}</h1>
      {children}
      <div className="sl-altin-cizgi" aria-hidden="true" />
    </header>
  );
}

function Bolum({ no, baslik, hepsi, children, veri }: { no?: number; baslik: string; hepsi?: { href: string; metin: string }; children: ReactNode; veri: string }) {
  return (
    <section className="sl-bolum" data-sl-bolum={veri}>
      <div className="sl-bolum-bas">
        <h2>
          {no !== undefined && <em>{RAKAM[no]}</em>}
          {baslik}
        </h2>
        {hepsi && (
          <a href={hepsi.href} className="sl-hepsi">
            {hepsi.metin} <ArrowRight size={14} className="yon" aria-hidden="true" />
          </a>
        )}
      </div>
      {children}
    </section>
  );
}

function Oku({ href, metin, veri }: { href: string; metin: string; veri?: string }) {
  return (
    <a className="sl-oku" href={href} data-sl-oku={veri}>
      {metin}
    </a>
  );
}

const Bosluk = ({ metin }: { metin: string }) => <p className="sl-bos">{metin}</p>;

function useKapsam(ben: Kisi) {
  const ks = kapsam(ben)!;
  return {
    ks,
    planli: ks.birimler.includes("planlama"),
    muhabirli: ks.birimler.includes("muhabir"),
    masalar: MASA_BIRIMLERI.filter((b) => ks.birimler.includes(b)),
  };
}

/* --- Özet --- */

function Ozet({ ben }: { ben: Kisi }) {
  const { t, dil, ad } = useDil();
  const v = useVeri();
  const { ks, planli, muhabirli, masalar } = useKapsam(ben);
  const B = bugun();
  const yarin = planli ? v.planlar.find((p) => p.tarih === gunEkle(B, 1)) : undefined;
  const hy = haftalikYayin(v, ks.kollar, B);
  const oz = planli ? ozelKartlari(v, B, 1)[0] : undefined;
  const r = rapor(v, 7, ks.kollar);
  const sahada = muhabirli ? bugunSahada(v, B) : [];
  const cumle = [
    yarin && yarin.basliklar.length ? t("slCumlePlan", { n: yarin.basliklar.length }) : "",
    t("slCumleYayin", { n: hy.bu }),
    oz ? (oz.kalanGun ? t("slCumleOzel", { n: oz.kalanGun }) : t("slCumleOzelBugun")) : "",
  ].filter(Boolean);
  const ilkAd = ad(ben).split(" ")[0];
  let no = 0;
  return (
    <>
      <Bas ben={ben} ust={tarihYaz(B, dil, "tam")} baslik={t(selamAnahtari(new Date().getHours()), { ad: ilkAd })}>
        <p className="sl-cumle" data-sl-cumle>
          {cumle.join(" ")}
        </p>
      </Bas>
      <dl className="sl-serit" data-sl-serit>
        <Sayi ad={t("slYayinaGiren")} deger={hy.bu} not={t("slGecenHafta", { n: hy.onceki })} />
        <Sayi ad={t("zamanindaTeslim")} deger={yuzde(r.ozet.zamaninda)} not={t("slSon7Gun")} />
        <Sayi ad={t("oneriKabul")} deger={yuzde(r.ozet.oneriKabul)} not={t("slSon7Gun")} />
        {muhabirli ? (
          <Sayi ad={t("slSahada")} deger={sahada.length} not={t("slSahadaNot")} />
        ) : (
          <Sayi ad={t("ilkSeferdeKabul")} deger={yuzde(r.ozet.ilkSeferde)} not={t("slSon7Gun")} />
        )}
      </dl>
      {planli && (
        <Bolum no={no++} baslik={t("slPlanlarSonHali")} hepsi={{ href: "#/salon/planlar", metin: t("slButunPlanlar") }} veri="planlar">
          <PlanKartlari />
        </Bolum>
      )}
      {masalar.length > 0 && (
        <Bolum no={no++} baslik={t("slMasalar")} veri="masalar">
          <div className="sl-masalar">
            {masalar.map((b) => (
              <MasaKarti key={b} birim={b} />
            ))}
          </div>
        </Bolum>
      )}
      <Bolum no={no++} baslik={t("slYayinaGirenler")} hepsi={{ href: "#/salon/icerikler", metin: t("slButunIcerikler") }} veri="icerikler">
        <IcerikIzgarasi paketler={sonIcerikler(v, ks.kollar, B).slice(0, 4)} kaydir />
      </Bolum>
      {muhabirli && (
        <Bolum no={no++} baslik={t("slEkip")} hepsi={{ href: "#/salon/ekip", metin: t("slEkibinTamami") }} veri="ekip">
          <div className="sl-iki">
            <IlkBes />
            <div className="sl-kart">
              <UretimCizgisi />
              <Sahada />
            </div>
          </div>
        </Bolum>
      )}
      <Bolum no={no++} baslik={t("slRaporlar")} hepsi={{ href: "#/salon/raporlar", metin: t("slArsiv") }} veri="raporlar">
        <RaporKapaklari en={3} />
      </Bolum>
      <Talimatlariniz ben={ben} />
    </>
  );
}

function Sayi({ ad, deger, not }: { ad: string; deger: ReactNode; not: string }) {
  return (
    <div className="sl-sayi">
      <dt>{ad}</dt>
      <dd>
        <b>{deger}</b>
        <small>{not}</small>
      </dd>
    </div>
  );
}

/* Planların son hali: Next Day yarın, haftanın dosyaları, sıradaki özel yayın. Basınca belge olarak okunur. */
function PlanKartlari() {
  const { t, dil } = useDil();
  const v = useVeri();
  const B = bugun();
  const yarin = v.planlar.find((p) => p.tarih === gunEkle(B, 1));
  const basliklar = yarin ? planBasliklari(v, yarin) : [];
  const hz = haftaOzeti(v, gunEkle(B, 7)) ?? haftaOzeti(v, B);
  // Ana dosyalar önce, sonra en kalabalık dosyalar; aynı ad bir kez.
  const dosyalar = hz
    ? [...hz.anaDosyalar.map((a) => ({ ad: a.ad, n: a.dosya?.kalemler.length ?? 0, pkg: a.dosya?.pkg ?? 0 })), ...hz.dosyalar.map((d) => ({ ad: d.ad, n: d.kalemler.length, pkg: d.pkg }))]
        .filter((x, i, l) => x.ad && l.findIndex((y) => y.ad === x.ad) === i)
        .slice(0, 4)
    : [];
  const oz = ozelKartlari(v, B, 1)[0];
  const paket = yarin ? basliklar.reduce((n, b) => n + b.paketler.length, 0) : 0;
  const canli = yarin ? basliklar.reduce((n, b) => n + b.canlilar.length, 0) : 0;
  return (
    <div className="sl-uc">
      <article className="sl-kart" data-sl-plan="yarin">
        <span className="sl-etiket">
          {t("nextday")} · {t("yarin")}
        </span>
        <h3>{tarihYaz(gunEkle(B, 1), dil, "tam")}</h3>
        {yarin ? (
          <>
            <p className="sl-alt">{t("slPlanOzeti", { b: basliklar.length, p: paket, c: canli })}</p>
            <ol className="sl-basliklar">
              {basliklar.slice(0, 6).map((b, i) => (
                <li key={b.pb.id} data-sl-baslik>
                  <span className="sl-no">{i + 1}</span>
                  <Icerik>{b.ad}</Icerik>
                  <small>
                    {[b.gelismeler.length ? t("slGelisme", { n: b.gelismeler.length }) : "", b.paketler.length ? t("slPkg", { n: b.paketler.length }) : "", b.live ? t("slLive") : ""].filter(Boolean).join(" · ")}
                  </small>
                </li>
              ))}
            </ol>
            <Oku href="#/salon/planlar/yarin" metin={t("slPlaniOku")} veri="yarin" />
          </>
        ) : (
          <Bosluk metin={t("slPlanYok")} />
        )}
      </article>
      <article className="sl-kart" data-sl-plan="hafta">
        <span className="sl-etiket">{t("haftalik")}</span>
        {hz ? (
          <>
            <h3>{aralikYaz(hz.hafta.baslangic, gunEkle(hz.hafta.baslangic, 6), dil)}</h3>
            <ul className="sl-dosyalar">
              {dosyalar.map((d, i) => (
                <li key={i}>
                  <Icerik>{d.ad}</Icerik>
                  {(d.n > 0 || d.pkg > 0) && <small>{[d.n ? t("slKalem", { n: d.n }) : "", d.pkg ? t("slPkg", { n: d.pkg }) : ""].filter(Boolean).join(" · ")}</small>}
                </li>
              ))}
            </ul>
            <Oku href="#/salon/planlar/hafta" metin={t("slHaftayiOku")} veri="hafta" />
          </>
        ) : (
          <Bosluk metin={t("slHaftaYok")} />
        )}
      </article>
      <article className="sl-kart" data-sl-plan="ozel">
        <span className="sl-etiket">{t("mOzel")}</span>
        {oz ? (
          <>
            <h3>{t("slSiradaki")}</h3>
            <div className="sl-ozel">
              <Icerik blok>{oz.o.ad}</Icerik>
              <div className="sl-ozel-gun">
                <b>{oz.kalanGun}</b>
                <span>
                  {t("slGunKaldi")} · {tarihYaz(oz.o.tarih, dil, "kisa")}
                </span>
              </div>
              {oz.icerik > 0 && (
                <>
                  <div className="sl-dolum" aria-hidden="true">
                    <i style={{ inlineSize: `${Math.round((oz.hazir / oz.icerik) * 100)}%` }} />
                  </div>
                  <small>{t("slHazirIcerik", { h: oz.hazir, n: oz.icerik })}</small>
                </>
              )}
            </div>
            <Oku href={`#/salon/planlar/oz-${oz.o.id}`} metin={t("slYayinPlaniniOku")} veri="ozel" />
          </>
        ) : (
          <Bosluk metin={t("slOzelYok")} />
        )}
      </article>
    </div>
  );
}

/* Masa müdürü (Programlar, Ekonomi, Spor): masanın içerikleri dört alanda, bugün yayındaki programlar. Karar yok. */
function MasaKarti({ birim }: { birim: MasaBirimi }) {
  const { t } = useDil();
  const v = useVeri();
  const icerik = masaIcerikleri(v, birim);
  const programlar = birim === "program" ? bugunkuProgramlar(v, bugun()) : [];
  return (
    <article className="sl-kart" data-sl-masa={birim}>
      <div className="sl-kart-bas">
        <span className="sl-etiket">{birimAdi(birim)}</span>
        <a className="sl-hepsi" href={`#/${MASA_YOLU[birim]}`}>
          {t("kpMasayiAc")} <ArrowRight size={14} className="yon" aria-hidden="true" />
        </a>
      </div>
      <dl className="sl-masa-sayilari">
        {AKTIF_ALANLAR.map((a) => (
          <div key={a}>
            <dt>{t(ALAN_ADI[a])}</dt>
            <dd>{icerik.filter((p) => icerikDurumAlani(p) === a).length}</dd>
          </div>
        ))}
      </dl>
      {programlar.length > 0 && (
        <ul className="sl-programlar">
          {programlar.map((p) => (
            <li key={p.id}>
              {p.saat && <b>{p.saat}</b>}
              <Icerik>{p.ad}</Icerik>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

/* --- İçerik kartı: kapak, başlık, muhabir ve yer, gün --- */

function IcerikKarti({ p, gun }: { p: Paket; gun: string }) {
  const { dil, ad } = useDil();
  const v = useVeri();
  const yt = p.video ? youtubeKimligi(p.video) : undefined;
  const muhabir = p.inhouse ? p.muhabirAdi : ad(kisiBul(v, p.muhabirId));
  const yer = p.inhouse ? "" : sehirAdi(p.sehir);
  return (
    <a className="sl-icerik" href={`#/paketler/${p.id}`} data-sl-icerik={p.id}>
      <span className="sl-kapak" style={yt ? undefined : { background: kapakRengi(p.id) }}>
        {yt && <img src={`https://i.ytimg.com/vi/${yt}/hqdefault.jpg`} alt="" loading="lazy" />}
        <span className="sl-oynat" aria-hidden="true">
          <Play size={18} fill="currentColor" />
        </span>
      </span>
      <span className="sl-icerik-govde">
        <Icerik blok>{p.baslik}</Icerik>
        <small>
          <span>{[muhabir, yer].filter(Boolean).join(" · ")}</span>
          <span>{tarihYaz(gun, dil, "kisa")}</span>
        </small>
      </span>
    </a>
  );
}

function IcerikIzgarasi({ paketler, kaydir = false }: { paketler: { p: Paket; gun: string }[]; kaydir?: boolean }) {
  const { t } = useDil();
  if (!paketler.length) return <Bosluk metin={t("slIcerikYok")} />;
  return (
    <div className={`sl-icerikler${kaydir ? " sl-kaydir" : ""}`}>
      {paketler.map((x) => (
        <IcerikKarti key={x.p.id} p={x.p} gun={x.gun} />
      ))}
    </div>
  );
}

/* --- Ekip parçaları --- */

function IlkBes() {
  const { t, dil, ad } = useDil();
  const v = useVeri();
  const B = bugun();
  const ilk = ilkMuhabirler(v, B.slice(0, 7));
  const en = Math.max(1, ...ilk.map((s) => s.bu.biten));
  return (
    <article className="sl-kart" data-sl-ilk-bes>
      <span className="sl-etiket">{t("slAyinEnCokBitiren", { ay: ayAdi(B, dil) })}</span>
      {ilk.length ? (
        <ol className="sl-kisiler">
          {ilk.map((s, i) => (
            <li key={s.kisi.id}>
              <span className="sl-no">{i + 1}</span>
              <span className="sl-kisi-ad">
                <b>{ad(s.kisi)}</b>
                <small>{sehirAdi(s.kisi.sehir)}</small>
              </span>
              <span className="sl-cubuk" aria-hidden="true">
                <i style={{ inlineSize: `${(s.bu.biten / en) * 100}%` }} />
              </span>
              <span className="sl-deger">{s.bu.biten}</span>
            </li>
          ))}
        </ol>
      ) : (
        <Bosluk metin={t("slEkipBos")} />
      )}
    </article>
  );
}

/* Son sekiz hafta: yayına giren (altın) ve gelen öneri (kesik). Eksen yok; sayı sonda. */
function UretimCizgisi() {
  const { t } = useDil();
  const v = useVeri();
  const seri = haftalikSeri(v, bugun());
  const en = Math.max(1, ...seri.map((s) => Math.max(s.oneri, s.yayin)));
  const G = 400;
  const Y = 100;
  const nokta = (k: "oneri" | "yayin") => seri.map((s, i) => `${(i / (seri.length - 1)) * G},${Y - 8 - (s[k] / en) * (Y - 16)}`).join(" ");
  const son = seri[seri.length - 1];
  return (
    <div className="sl-cizgi" data-sl-cizgi>
      <span className="sl-etiket">{t("slSon8Hafta")}</span>
      <svg viewBox={`0 0 ${G} ${Y}`} preserveAspectRatio="none" role="img" aria-label={t("slSon8Hafta")}>
        <polyline className="sl-cizgi-oneri" points={nokta("oneri")} />
        <polyline className="sl-cizgi-yayin" points={nokta("yayin")} />
      </svg>
      <div className="sl-efsane">
        <span>
          <i className="sl-e-yayin" /> {t("slYayinaGiren")} <b>{son.yayin}</b>
        </span>
        <span>
          <i className="sl-e-oneri" /> {t("slGelenOneri")} <b>{son.oneri}</b>
        </span>
      </div>
    </div>
  );
}

function Sahada() {
  const { t, ad } = useDil();
  const v = useVeri();
  const l = bugunSahada(v, bugun());
  return (
    <div className="sl-sahada" data-sl-sahada>
      <span className="sl-etiket">{t("slBugunSahada")}</span>
      {l.length ? (
        <ul>
          {l.slice(0, 8).map((g) => (
            <li key={g.id}>
              <b>{ad(kisiBul(v, g.kisiId))}</b> <Icerik>{g.yer}</Icerik>
            </li>
          ))}
          {l.length > 8 && <li>{t("slVeDahasi", { n: l.length - 8 })}</li>}
        </ul>
      ) : (
        <Bosluk metin={t("slSahadaKimseYok")} />
      )}
    </div>
  );
}

/* --- Rapor kapakları --- */

function RaporKapaklari({ en }: { en: number }) {
  const { t, dil } = useDil();
  const B = bugun();
  const haftalar = raporHaftalari(4);
  const kapaklar: { etiket: string; baslik: ReactNode; alt: string; href: string; tarih: string }[] = [
    ...haftalar.map((h) => ({
      etiket: t("slHaftalik"),
      baslik: (
        <>
          {t("orBaslik")}
          <br />
          {aralikYaz(gunEkle(h, -7), h, dil)}
        </>
      ),
      alt: t("slRaporOneriAlt"),
      href: `#/oneri-raporu/${h}`,
      tarih: tarihYaz(h, dil, "kisa"),
    })),
    { etiket: ayAdi(B, dil, "yil"), baslik: t("slRaporEkip"), alt: t("slRaporEkipAlt"), href: "#/raporlar", tarih: t("slHerGun") },
  ];
  const secilen = en >= kapaklar.length ? kapaklar : [kapaklar[0], kapaklar[kapaklar.length - 1], ...kapaklar.slice(1, en - 1)].slice(0, en);
  return (
    <div className="sl-raporlar">
      {secilen.map((k) => (
        <a key={k.href} className="sl-rapor" href={k.href} data-sl-rapor>
          <span className="sl-etiket">{k.etiket}</span>
          <h4>{k.baslik}</h4>
          <p>{k.alt}</p>
          <span className="sl-rapor-alt">
            <span>{k.tarih}</span>
            <b>{t("slOku")}</b>
          </span>
        </a>
      ))}
    </div>
  );
}

/* --- Talimatlarınız: son üç talimat ve nerede olduğu --- */

function Talimatlariniz({ ben }: { ben: Kisi }) {
  const { t } = useDil();
  const v = useVeri();
  const l = v.oneriler
    .filter((o) => o.talimatVeren === ben.id)
    .sort((a, b) => b.zaman.localeCompare(a.zaman))
    .slice(0, 3);
  if (!l.length) return null;
  return (
    <aside className="sl-talimatlar" data-sl-talimatlar>
      <span className="sl-etiket">{t("slTalimatlariniz")}</span>
      <ul>
        {l.map((o) => {
          const s = talimatDurumu(o, v);
          return (
            <li key={o.id}>
              <Icerik>{o.haberBasligi}</Icerik>
              <small>{s.iptal ? t("tdIptal") : t(TALIMAT_SONUCU[s.adim] as Anahtar)}</small>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

/* --- Alt sayfa başı: geri ve başlık --- */

function AltBas({ ben, baslik }: { ben: Kisi; baslik: string }) {
  const { t, dil } = useDil();
  return (
    <>
      <a className="sl-geri" href="#/">
        <ArrowLeft size={16} className="yon" aria-hidden="true" /> {t("slOzet")}
      </a>
      <Bas ben={ben} ust={tarihYaz(bugun(), dil, "tam")} baslik={baslik} />
    </>
  );
}

/* --- Planlar: kurumun belgesi, son haliyle --- */

function Planlar({ ben, sekme }: { ben: Kisi; sekme?: string }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const { planli } = useKapsam(ben);
  const B = bugun();
  const ozeller = planli ? ozelKartlari(v, B, 3) : [];
  const hafta = v.haftalik.find((h) => h.baslangic <= gunEkle(B, 7) && gunEkle(h.baslangic, 6) >= gunEkle(B, 7)) ?? v.haftalik.find((h) => h.baslangic <= B && gunEkle(h.baslangic, 6) >= B);
  const sekmeler: { id: string; ad: ReactNode }[] = [
    { id: "yarin", ad: t("yarin") },
    { id: "bugun", ad: t("bugun") },
    { id: "hafta", ad: t("haftalik") },
    ...ozeller.map((o) => ({ id: `oz-${o.o.id}`, ad: <Icerik>{o.o.ad}</Icerik> })),
  ];
  const secili = sekmeler.some((s) => s.id === sekme) ? sekme! : "yarin";
  const gun = secili === "bugun" ? B : gunEkle(B, 1);
  const plan = secili === "yarin" || secili === "bugun" ? v.planlar.find((p) => p.tarih === gun) : undefined;
  const ozel = secili.startsWith("oz-") ? v.ozel.find((o) => o.id === secili.slice(3)) : undefined;
  return (
    <>
      <AltBas ben={ben} baslik={t("slPlanlar")} />
      {planli ? (
        <>
          <nav className="sl-sekmeler" aria-label={t("slPlanlar")}>
            {sekmeler.map((s) => (
              <a key={s.id} href={`#/salon/planlar/${s.id}`} className={s.id === secili ? "acik" : ""} aria-current={s.id === secili ? "page" : undefined} data-sl-sekme={s.id}>
                {s.ad}
              </a>
            ))}
          </nav>
          <div className="sl-kagit" data-sl-kagit={secili}>
            {plan ? (
              <NextDayBelgesi plan={plan} />
            ) : secili === "hafta" && hafta ? (
              <HaftalikBelgesi hafta={hafta} />
            ) : ozel ? (
              <OzelBelgesi o={ozel} />
            ) : (
              <Bosluk metin={secili === "hafta" ? t("slHaftaYok") : t("slPlanYokGun", { gun: tarihYaz(gun, dil, "uzun") })} />
            )}
          </div>
          {(plan || (secili === "hafta" && hafta) || ozel) && (
            <a className="sl-hepsi sl-kaynak" href={plan ? `#/nextday/${plan.id}` : ozel ? `#/ozel/${ozel.id}` : `#/haftalik/${hafta!.id}`}>
              {t("slPlaninKendisi")} <ArrowRight size={14} className="yon" aria-hidden="true" />
            </a>
          )}
        </>
      ) : (
        <Bosluk metin={t("slPlanKapsamDisi")} />
      )}
    </>
  );
}

/* --- İçerikler: son otuz gün, gün gün --- */

function Icerikler({ ben }: { ben: Kisi }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const { ks } = useKapsam(ben);
  const gunler = guneGore(sonIcerikler(v, ks.kollar, bugun(), 30));
  return (
    <>
      <AltBas ben={ben} baslik={t("slYayinaGirenler")} />
      {gunler.length ? (
        gunler.map((g) => (
          <section key={g.gun} className="sl-gun" data-sl-gun={g.gun}>
            <h2 className="sl-gun-bas">{tarihYaz(g.gun, dil, "tam")}</h2>
            <IcerikIzgarasi paketler={g.ogeler} />
          </section>
        ))
      ) : (
        <Bosluk metin={t("slIcerikYok")} />
      )}
    </>
  );
}

/* --- Ekip: ayın tablosu, üretim çizgisi, sahadakiler --- */

function Ekip({ ben }: { ben: Kisi }) {
  const { t, dil, ad } = useDil();
  const v = useVeri();
  const { muhabirli } = useKapsam(ben);
  const B = bugun();
  const satirlar = muhabirli
    ? muhabirRaporu(v, B.slice(0, 7))
        .filter((s) => !s.bos)
        .sort((a, b) => b.bu.biten - a.bu.biten || b.bu.oneri - a.bu.oneri || b.onceki.biten - a.onceki.biten)
    : [];
  const en = Math.max(1, ...satirlar.map((s) => s.bu.biten));
  return (
    <>
      <AltBas ben={ben} baslik={t("slEkip")} />
      {muhabirli ? (
        <>
          <div className="sl-iki">
            <div className="sl-kart">
              <UretimCizgisi />
            </div>
            <div className="sl-kart">
              <Sahada />
            </div>
          </div>
          <Bolum baslik={ayAdi(B, dil, "yil")} veri="ekip-tablo">
            <div className="sl-kart sl-tablo" role="table" aria-label={t("slEkip")} data-sl-ekip-tablo>
              <div className="sl-satir sl-satir-bas" role="row">
                <span role="columnheader">{t("slMuhabir")}</span>
                <span role="columnheader">{t("slBitenIs")}</span>
                <span role="columnheader" className="sl-genis">{t("slOneri")}</span>
                <span role="columnheader" className="sl-genis">{t("slKabulOrani")}</span>
                <span role="columnheader">{t("slGecenAy")}</span>
              </div>
              {satirlar.map((s) => (
                <div key={s.kisi.id} className="sl-satir" role="row" data-sl-ekip-satir>
                  <span role="cell" className="sl-kisi-ad">
                    <b>{ad(s.kisi)}</b>
                    <small>{sehirAdi(s.kisi.sehir)}</small>
                  </span>
                  <span role="cell" className="sl-biten">
                    <span className="sl-cubuk" aria-hidden="true">
                      <i style={{ inlineSize: `${(s.bu.biten / en) * 100}%` }} />
                    </span>
                    <b>{s.bu.biten}</b>
                  </span>
                  <span role="cell" className="sl-genis">{s.bu.oneri}</span>
                  <span role="cell" className="sl-genis">{yuzde(s.bu.kabulOrani)}</span>
                  <span role="cell" className="sl-sonuk">{s.onceki.biten}</span>
                </div>
              ))}
              {!satirlar.length && <Bosluk metin={t("slEkipBos")} />}
            </div>
          </Bolum>
        </>
      ) : (
        <Bosluk metin={t("slEkipKapsamDisi")} />
      )}
    </>
  );
}

/* --- Raporlar: kapaklar --- */

function Raporlar({ ben }: { ben: Kisi }) {
  const { t } = useDil();
  return (
    <>
      <AltBas ben={ben} baslik={t("slRaporlar")} />
      <RaporKapaklari en={99} />
    </>
  );
}
