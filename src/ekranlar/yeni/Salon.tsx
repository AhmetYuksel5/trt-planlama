import { ArrowLeft, ArrowRight, CheckCheck, ChevronRight, Clapperboard, PenLine, Play, Radio, UserCheck } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Icerik, Pencere, Rozet } from "../../bilesenler/Parcalar";
import { aralikYaz, ayAdi, kisaGunAdi, tarihYaz, useDil, type Anahtar } from "../../dil";
import { BICIM_KODU, paketYeri, sehirAdi } from "../../etiketler";
import { paketKimde } from "../../newsdesk";
import { haftalikSeri, haftaOzeti, ilkMuhabirler, ozelKartlari, planBasliklari } from "../../kokpit";
import { muhabirRaporu } from "../../muhabirRaporu";
import { raporHaftalari } from "../../oneriRaporu";
import { ALAN_ADI } from "../program/masaAdlari";
import { AKTIF_ALANLAR, MASA_BIRIMLERI, MASA_YOLU, bugunkuProgramlar, icerikDurumAlani, masaIcerikleri, type MasaBirimi } from "../../programMasasi";
import { rapor } from "../../rapor";
import { HABER_ALANLARI, TALIMAT_SONUCU, bugunSahada, haberMasasi, type HaberAlani, guneGore, haftalikYayin, sonIcerikler, yakinGorevler } from "../../salon";
import { bugun, gunEkle } from "../../tarih";
import { paketVideosu, type VitrinOgesi } from "../../vitrin";
import { PaketMetniKarti } from "../../bilesenler/PaketMetni";
import { Kapak as VideoKapagi, PaketOynaticisi } from "../Videolar";
import { kisiBul, useVeri, type Kisi, type Paket } from "../../veri";
import { birimAdi } from "../../yapi";
import { isEkleyebilir, kapsam, talimatVerebilir } from "../../yetki";
import { SalonPenceresi } from "../../bilesenler/SalonPenceresi";
import { HaftalikBelgesi } from "../belge/HaftalikBelge";
import { NextDayBelgesi } from "../belge/NextDayBelge";
import { OzelBelgesi } from "../OzelCikti";
import { TalimatVer, talimatDurumu } from "../YoneticiPaneli";
import { YoneticiTakvimi } from "./YoneticiTakvimi";
import { talimatDurumu as gorevTalimatDurumu, talimatSorumlulari, verdigimTalimatlar } from "../../talimat";
import { TALIMAT_DURUM_ADI } from "../talimatAdlari";
import { TalimatIlerleme } from "../TalimatAdimlari";

/*
 * Yönetim salonu (kurallar salon.ts; kullanıcı: yöneticinin sayfası lüks, elit, sakin olsun; karar
 * bekleyen ve iş akışı ayrıntısı yok). Beş bölüm, menüyle aynı: Özet, Planlar, İçerikler, Ekip,
 * Raporlar. Düzen raporun tasarım ilkelerinden: yakınlık (dört sayı tek şeritte), kademeli açılım
 * (sayıya basınca sakin bir pencerede ayrıntı, plan "oku"yla; kullanıcı: cümle okutma, hap bilgi), tanıma (kısaltma yok), ortak alan (her
 * bölüm kendi çerçevesinde). Tek müdahale küçük "Talimat" tuşu. Renk: açık ve koyu, cihaza göre
 * (tasarim.css › Yönetim salonu); belge kâğıdı her iki tonda da kâğıt.
 */

export type SalonBolumu = "ozet" | "planlar" | "takvim" | "icerikler" | "ekip" | "raporlar" | "haber";
export const SALON_BOLUMLERI: SalonBolumu[] = ["planlar", "icerikler", "ekip", "raporlar"];

const RAKAM = ["I", "II", "III", "IV", "V", "VI"];
const yuzde = (x: number | null) => (x === null ? "—" : `%${Math.round(x * 100)}`);

export default function Salon({ ben, bolum = "ozet", alt }: { ben: Kisi; bolum?: SalonBolumu; alt?: string }) {
  const { t } = useDil();
  return (
    // Takvim tam sayfa (kullanıcı: yöneticinin bütüncül görmek istediği yer): salonun dar sütunu yok.
    <div className={`salon${bolum === "takvim" ? " salon-genis" : ""}`} data-salon={bolum}>
      {bolum === "planlar" ? (
        <Planlar ben={ben} sekme={alt} />
      ) : bolum === "takvim" ? (
        <>
          <AltBas ben={ben} baslik={t("slTakvim")} />
          <YoneticiTakvimi alt={alt} />
        </>
      ) : bolum === "icerikler" ? (
        <Icerikler ben={ben} />
      ) : bolum === "ekip" ? (
        <Ekip ben={ben} />
      ) : bolum === "raporlar" ? (
        <Raporlar ben={ben} />
      ) : bolum === "haber" ? (
        <HaberMasasi ben={ben} alan={alt} />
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

/* Başlık; Özet'te yalnız ekran okuyucuya (kullanıcı: karşılama ve cümle okutma, göz hap bilgiye gitsin). */
function Bas({ ben, ust, baslik, gizli = false, children }: { ben: Kisi; ust: string; baslik: ReactNode; gizli?: boolean; children?: ReactNode }) {
  return (
    <header className={`sl-bas${gizli ? " sl-bas-sade" : ""}`}>
      <div className="sl-bas-ust">
        <span className="sl-tarih">{ust}</span>
        <Talimat ben={ben} />
      </div>
      <h1 className={gizli ? "gizli-metin" : "sl-manset"}>{baslik}</h1>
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
  // Output müdürü de (kullanıcı: Haber masası Output'u doğrudan ilgilendiriyor; muhabirleri de görsün).
  const output = ks.birimler.includes("output");
  return {
    ks,
    planli: ks.birimler.includes("planlama"),
    haberli: ks.birimler.includes("planlama") || output,
    muhabirli: ks.birimler.includes("muhabir") || output,
    masalar: MASA_BIRIMLERI.filter((b) => ks.birimler.includes(b)),
  };
}

/* --- Özet --- */

function Ozet({ ben }: { ben: Kisi }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const { ks, planli, haberli, muhabirli, masalar } = useKapsam(ben);
  const B = bugun();
  const hy = haftalikYayin(v, ks.kollar, B);
  const r = rapor(v, 7, ks.kollar);
  const sahada = muhabirli ? bugunSahada(v, B) : [];
  const [acik, setAcik] = useState<SayiPenceresi | null>(null);
  let no = 0;
  return (
    <>
      <Bas ben={ben} ust={tarihYaz(B, dil, "tam")} baslik={t("slOzet")} gizli />
      <div className="sl-serit" data-sl-serit>
        <Sayi id="yayin" ad={t("slYayinaGiren")} deger={hy.bu} not={t("slGecenHafta", { n: hy.onceki })} ac={setAcik} />
        <Sayi id="teslim" ad={t("zamanindaTeslim")} deger={yuzde(r.ozet.zamaninda)} not={t("slSon7Gun")} ac={setAcik} />
        <Sayi id="oneri" ad={t("oneriKabul")} deger={yuzde(r.ozet.oneriKabul)} not={t("slSon7Gun")} ac={setAcik} />
        {muhabirli ? (
          <Sayi id="sahada" ad={t("slSahada")} deger={sahada.length} not={t("slSahadaNot")} ac={setAcik} />
        ) : (
          <Sayi id="teslim" ad={t("ilkSeferdeKabul")} deger={yuzde(r.ozet.ilkSeferde)} not={t("slSon7Gun")} ac={setAcik} />
        )}
      </div>
      {acik && <SayiAyrintisi ben={ben} id={acik} kapat={() => setAcik(null)} />}
      {planli && (
        <Bolum no={no++} baslik={t("slPlanlarSonHali")} hepsi={{ href: "#/salon/planlar", metin: t("slButunPlanlar") }} veri="planlar">
          <PlanKartlari />
        </Bolum>
      )}
      {(haberli || masalar.length > 0) && (
        <Bolum no={no++} baslik={t("slMasalar")} veri="masalar">
          <div className="sl-masalar">
            {/* En büyük masa haber masası (kullanıcı): önce o, yöneticiye özel sayfasıyla. */}
            {haberli && <HaberMasaKarti />}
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

type SayiPenceresi = "yayin" | "teslim" | "oneri" | "sahada";

function Sayi({ id, ad, deger, not, ac }: { id: SayiPenceresi; ad: string; deger: ReactNode; not: string; ac: (id: SayiPenceresi) => void }) {
  return (
    <button type="button" className="sl-sayi" onClick={() => ac(id)} aria-haspopup="dialog" data-sl-sayi={id}>
      <span className="sl-sayi-ad">{ad}</span>
      <b>{deger}</b>
      <small>{not}</small>
    </button>
  );
}

/* Dönem karşılaştırması: satır adı, son 7 gün, son 30 gün. */
function Kiyas({ satirlar }: { satirlar: [string, ReactNode, ReactNode][] }) {
  const { t } = useDil();
  return (
    <div className="sl-kiyas" role="table">
      <div className="sl-kiyas-satir sl-kiyas-bas" role="row">
        <span role="columnheader" />
        <span role="columnheader">{t("slSon7Gun")}</span>
        <span role="columnheader">{t("slSon30Gun")}</span>
      </div>
      {satirlar.map(([ad, a, b]) => (
        <div key={ad} className="sl-kiyas-satir" role="row">
          <span role="rowheader">{ad}</span>
          <b role="cell">{a}</b>
          <b role="cell">{b}</b>
        </div>
      ))}
    </div>
  );
}

function SayiAyrintisi({ ben, id, kapat }: { ben: Kisi; id: SayiPenceresi; kapat: () => void }) {
  const { t, dil, ad } = useDil();
  const v = useVeri();
  const { ks } = useKapsam(ben);
  const B = bugun();
  if (id === "yayin") {
    const hy = haftalikYayin(v, ks.kollar, B);
    const son = sonIcerikler(v, ks.kollar, B, 7);
    const gunler = Array.from({ length: 7 }, (_, i) => gunEkle(B, i - 6)).map((g) => ({ g, n: son.filter((x) => x.gun === g).length }));
    const en = Math.max(1, ...gunler.map((x) => x.n));
    return (
      <SalonPenceresi etiket={t("slSon7Gun")} baslik={t("slYayinaGiren")} kapat={kapat}>
        <p className="sl-buyuk">
          <b>{hy.bu}</b>
          <small>{t("slGecenHafta", { n: hy.onceki })}</small>
        </p>
        <ol className="sl-gunler" aria-label={t("slGunGun")}>
          {gunler.map((x) => (
            <li key={x.g}>
              <small>{x.n}</small>
              <i style={{ blockSize: `${Math.max(2, (x.n / en) * 64)}px` }} aria-hidden="true" />
              <span>{kisaGunAdi(x.g, dil)}</span>
            </li>
          ))}
        </ol>
        {son.length > 0 && (
          <ul className="sl-p-liste">
            {son.slice(0, 5).map((x) => (
              <li key={x.p.id}>
                <a href={`#/paketler/${x.p.id}`}>
                  <Icerik>{x.p.baslik}</Icerik>
                </a>
                <small>{tarihYaz(x.gun, dil, "kisa")}</small>
              </li>
            ))}
          </ul>
        )}
        <a className="sl-hepsi" href="#/salon/icerikler">
          {t("slButunIcerikler")} <ArrowRight size={14} className="yon" aria-hidden="true" />
        </a>
      </SalonPenceresi>
    );
  }
  if (id === "teslim" || id === "oneri") {
    const r7 = rapor(v, 7, ks.kollar);
    const r30 = rapor(v, 30, ks.kollar);
    const saat = (x: number | null) => (x === null ? "—" : t("slSaat", { n: Math.round(x) }));
    const satirlar: [string, ReactNode, ReactNode][] =
      id === "teslim"
        ? [
            [t("zamanindaTeslim"), yuzde(r7.ozet.zamaninda), yuzde(r30.ozet.zamaninda)],
            [t("ilkSeferdeKabul"), yuzde(r7.ozet.ilkSeferde), yuzde(r30.ozet.ilkSeferde)],
            [t("slOrtSure"), saat(r7.ozet.ortSaat), saat(r30.ozet.ortSaat)],
            [t("slTamamlanan"), r7.ozet.tamamlanan, r30.ozet.tamamlanan],
          ]
        : [
            [t("oneriKabul"), yuzde(r7.ozet.oneriKabul), yuzde(r30.ozet.oneriKabul)],
            [t("slGelenOneri"), r7.oneriler.gelen, r30.oneriler.gelen],
            [t("slPlanaGiren"), r7.oneriler.planaEklenen, r30.oneriler.planaEklenen],
            [t("slReddedilen"), r7.oneriler.reddedilen, r30.oneriler.reddedilen],
          ];
    const ana = id === "teslim" ? r7.ozet.zamaninda : r7.ozet.oneriKabul;
    return (
      <SalonPenceresi etiket={t("slSon7Gun")} baslik={t(id === "teslim" ? "zamanindaTeslim" : "oneriKabul")} kapat={kapat}>
        <p className="sl-buyuk">
          <b>{yuzde(ana)}</b>
          {ana === null && <small>{t("slVeriYok")}</small>}
        </p>
        <Kiyas satirlar={satirlar} />
        <a className="sl-hepsi" href="#/salon/raporlar">
          {t("slArsiv")} <ArrowRight size={14} className="yon" aria-hidden="true" />
        </a>
      </SalonPenceresi>
    );
  }
  const l = bugunSahada(v, B);
  const yakin = yakinGorevler(v, B, 7);
  const Satir = ({ g }: { g: (typeof l)[number] }) => (
    <li>
      <span>
        <b>{ad(kisiBul(v, g.kisiId))}</b> <Icerik>{g.yer}</Icerik>
      </span>
      <small>
        {tarihYaz(g.baslangic.slice(0, 10), dil, "kisa")}
        {g.bitis && g.bitis.slice(0, 10) !== g.baslangic.slice(0, 10) ? ` – ${tarihYaz(g.bitis.slice(0, 10), dil, "kisa")}` : ""}
      </small>
    </li>
  );
  return (
    <SalonPenceresi etiket={t("slBugun")} baslik={t("slSahada")} kapat={kapat}>
      <p className="sl-buyuk">
        <b>{l.length}</b>
        <small>{t("slSahadaNot")}</small>
      </p>
      {l.length ? (
        <ul className="sl-p-liste">
          {l.map((g) => (
            <Satir key={g.id} g={g} />
          ))}
        </ul>
      ) : (
        <Bosluk metin={t("slSahadaKimseYok")} />
      )}
      {yakin.length > 0 && (
        <>
          <span className="sl-etiket sl-p-ara">{t("slYakinGorevler")}</span>
          <ul className="sl-p-liste">
            {yakin.slice(0, 6).map((g) => (
              <Satir key={g.id} g={g} />
            ))}
          </ul>
        </>
      )}
      <a className="sl-hepsi" href="#/salon/ekip">
        {t("slEkibinTamami")} <ArrowRight size={14} className="yon" aria-hidden="true" />
      </a>
    </SalonPenceresi>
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

/* Haber masası kartı: öbür masaların kartı gibi dört alan; yöneticiye özel sayfayı açar. */
const HABER_ALAN_ADI: Record<HaberAlani, Anahtar> = { gorevli: "hmGorevli", uretimde: "hmUretimde", hazir: "hmHazir", yayinda: "hmYayinda" };
const HABER_ALAN_IKONU: Record<HaberAlani, ReactNode> = { gorevli: <UserCheck size={20} />, uretimde: <Clapperboard size={20} />, hazir: <CheckCheck size={20} />, yayinda: <Radio size={20} /> };

/* Haber masasının kolları her müdürde aynı (Output müdürünün kapsamında haber kolu yok, masayı yine görür). */
const HABER_KOLLARI = ["haber", "feature", "ozel"] as const;

function HaberMasaKarti() {
  const { t } = useDil();
  const v = useVeri();
  const m = haberMasasi(v, HABER_KOLLARI, bugun());
  return (
    <article className="sl-kart" data-sl-masa="haber">
      <div className="sl-kart-bas">
        <span className="sl-etiket">{t("hmHaberMasasi")}</span>
        <a className="sl-hepsi" href="#/salon/haber">
          {t("kpMasayiAc")} <ArrowRight size={14} className="yon" aria-hidden="true" />
        </a>
      </div>
      <dl className="sl-masa-sayilari">
        {HABER_ALANLARI.map((a) => (
          <div key={a}>
            <dt>{t(HABER_ALAN_ADI[a])}</dt>
            <dd>{m[a].length}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

/*
 * Haber masası sayfası (kullanıcı: Planlama'nın sayfası yöneticiye karmakarışık; öbür masaların kalıbında,
 * yöneticiye özel). Masa sayfasının kutuları (alan, sayı) ve altında alanın paketleri; salt okunur, karar yok.
 */
function HaberMasasi({ ben, alan: ilk }: { ben: Kisi; alan?: string }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const { haberli } = useKapsam(ben);
  const B = bugun();
  const m = haberMasasi(v, HABER_KOLLARI, B);
  const alan: HaberAlani = (HABER_ALANLARI as readonly string[]).includes(ilk ?? "") ? (ilk as HaberAlani) : (HABER_ALANLARI.find((a) => m[a].length) ?? "gorevli");
  const alt: Record<HaberAlani, string> = {
    gorevli: t("hmGorevliAlt"),
    uretimde: t("hmUretimdeAlt"),
    hazir: t("hmHazirAlt"),
    yayinda: t("slSon7Gun"),
  };
  return (
    <>
      <AltBas ben={ben} baslik={t("hmHaberMasasi")} />
      {!haberli ? (
        <Bosluk metin={t("slEkipKapsamDisi")} />
      ) : (
        <div className="prg-masa masa-haber" data-haber-masasi>
          <div className="prg-kutular kutu-4" role="tablist">
            {HABER_ALANLARI.map((a) => (
              <a key={a} href={`#/salon/haber/${a}`} role="tab" aria-selected={a === alan} className={`prg-kutu${a === alan ? " secili" : ""}`} data-hm-kutu={a}>
                <span className="prg-kutu-ik">{HABER_ALAN_IKONU[a]}</span>
                <b>{t(HABER_ALAN_ADI[a])}</b>
                <small>{alt[a]}</small>
                {m[a].length > 0 && <em className="prg-say">{m[a].length}</em>}
              </a>
            ))}
          </div>
          {m[alan].length ? (
            <div className="prg-icerikler" data-hm-liste={alan}>
              {m[alan].map(({ p, gun }) => {
                const muhabir = kisiBul(v, p.muhabirId);
                return (
                  <a key={p.id} href={`#/paketler/${p.id}`} className="prg-icerik hm-icerik" data-hm-icerik={p.id}>
                    <span className="prg-icerik-ust">
                      <Rozet ton="masa">{BICIM_KODU[p.bicim ?? "pkg"] ?? "PKG"}</Rozet>
                      <Icerik>{paketYeri(p)}</Icerik>
                      <span className="soluk ayracli">{tarihYaz(gun, dil, "kisa")}</span>
                      <span className="bosluk-esnek" />
                      <Rozet ton={alan === "yayinda" || alan === "hazir" ? "iyi" : alan === "uretimde" ? "uyari" : undefined}>
                        {alan === "uretimde" ? paketKimde(v, p).asama || t("hmUretimde") : t(HABER_ALAN_ADI[alan])}
                      </Rozet>
                    </span>
                    <Icerik blok className="prg-icerik-baslik">
                      {p.baslik}
                    </Icerik>
                    <span className="prg-icerik-alt soluk">{p.inhouse ? p.muhabirAdi : muhabir ? ad(muhabir) : t("atanmadi")}</span>
                  </a>
                );
              })}
            </div>
          ) : (
            <Bosluk metin={t("kayitYok")} />
          )}
        </div>
      )}
    </>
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

/*
 * İçerik kartı (kullanıcı: kapağa basınca ara sayfa değil video açılsın; yazıya basınca doğrudan paketin
 * bilgileri, videosuz). İki düğme, ikisi de salonun penceresinde; videosu olmayan paketin kapağı da bilgiyi açar.
 */
type IcerikAcik = { p: Paket; gun: string; tur: "video" | "bilgi" };
const kisiVeYer = (p: Paket, ad: string) => [p.inhouse ? p.muhabirAdi : ad, p.inhouse ? "" : sehirAdi(p.sehir)].filter(Boolean).join(" · ");

function IcerikKarti({ p, gun, ac }: { p: Paket; gun: string; ac: (x: IcerikAcik) => void }) {
  const { t, dil, ad } = useDil();
  const v = useVeri();
  const oge = paketVideosu(v, p)?.oge;
  const video = !!oge;
  /*
   * Kapak Videolar'ınkiyle aynı (kullanıcı: kapak eski haline dönmüş; salonda düz renk geçişi kalmıştı): biçim, süre,
   * yer bandı, ortada oynat. Videosu olmayan paketin kapağı da aynı levha, oynatsız.
   */
  const kapak: VitrinOgesi = oge ?? { paket: p, video: "", zaman: p.guncelleme, transfer: null, grup: "once" };
  return (
    <article className="sl-icerik" data-sl-icerik={p.id}>
      <button type="button" className="sl-kapak" onClick={() => ac({ p, gun, tur: video ? "video" : "bilgi" })} aria-label={t(video ? "vtOynat" : "slPaketBilgisi")} data-sl-icerik-video={video || undefined}>
        <VideoKapagi o={kapak} kucuk>
          {video && (
            <span className="vt-oynat" aria-hidden="true">
              <Play size={22} />
            </span>
          )}
        </VideoKapagi>
      </button>
      <button type="button" className="sl-icerik-govde" onClick={() => ac({ p, gun, tur: "bilgi" })} data-sl-icerik-bilgi>
        <Icerik blok>{p.baslik}</Icerik>
        <small>
          <span>{kisiVeYer(p, ad(kisiBul(v, p.muhabirId)))}</span>
          <span>{tarihYaz(gun, dil, "kisa")}</span>
        </small>
      </button>
    </article>
  );
}

function IcerikPenceresi({ x, kapat }: { x: IcerikAcik; kapat: () => void }) {
  const { t, dil, ad } = useDil();
  const v = useVeri();
  const p = v.paketler.find((y) => y.id === x.p.id) ?? x.p;
  const oge = paketVideosu(v, p)?.oge;
  const kim = kisiVeYer(p, ad(kisiBul(v, p.muhabirId)));
  if (x.tur === "video" && oge)
    return (
      <SalonPenceresi etiket={`${kim} · ${tarihYaz(x.gun, dil, "kisa")}`} baslik={<Icerik>{p.baslik}</Icerik>} kapat={kapat} genis>
        <div className="sl-p-video" data-sl-p-video={p.id}>
          <PaketOynaticisi o={oge} hemen />
        </div>
      </SalonPenceresi>
    );
  const bilgiler: [Anahtar, ReactNode][] = [
    ["slMuhabir", kim],
    ["slYayinGunu", tarihYaz(x.gun, dil, "uzun")],
    ...(p.sure ? [["slSure", p.sure] as [Anahtar, ReactNode]] : []),
  ];
  return (
    <SalonPenceresi etiket={t("slPaketBilgisi")} baslik={<Icerik>{p.baslik}</Icerik>} kapat={kapat} genis>
      <div className="sl-p-bilgi" data-sl-p-bilgi={p.id}>
        <dl className="sl-p-kunye">
          {bilgiler.map(([k, d]) => (
            <div key={k}>
              <dt>{t(k)}</dt>
              <dd>{d}</dd>
            </div>
          ))}
        </dl>
        {p.aciklama.trim() && <Icerik blok>{p.aciklama}</Icerik>}
        <PaketMetniKarti paket={p} sade />
        <a className="sl-hepsi" href={`#/paketler/${p.id}/yapim`} data-dogrudan>
          {t("slPaketSayfasi")} <ArrowRight size={14} className="yon" aria-hidden="true" />
        </a>
      </div>
    </SalonPenceresi>
  );
}

function IcerikIzgarasi({ paketler, kaydir = false }: { paketler: { p: Paket; gun: string }[]; kaydir?: boolean }) {
  const { t } = useDil();
  const [acik, setAcik] = useState<IcerikAcik | null>(null);
  if (!paketler.length) return <Bosluk metin={t("slIcerikYok")} />;
  return (
    <div className={`sl-icerikler${kaydir ? " sl-kaydir" : ""}`}>
      {acik && <IcerikPenceresi x={acik} kapat={() => setAcik(null)} />}
      {paketler.map((x) => (
        <IcerikKarti key={x.p.id} p={x.p} gun={x.gun} ac={setAcik} />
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
  const { t, ad } = useDil();
  const v = useVeri();
  const B = bugun();
  // Talimat kaydı olan haber talimatı (talimatVer) aşağıdaki listede; burada yalnız eskiler.
  const kayitli = new Set((v.isler ?? []).map((x) => x.haberOneriId).filter(Boolean));
  const l = v.oneriler
    .filter((o) => o.talimatVeren === ben.id && !kayitli.has(o.id))
    .sort((a, b) => b.zaman.localeCompare(a.zaman))
    .slice(0, 3);
  /*
   * Görev talimatları (talimat.ts; kullanıcı: kim okudu, nerede, onay bekleyen önde): açık olanların
   * hepsi ve son kapanan; tek sözcük durum, sorumluların adı ve okuma işareti, basınca talimatın sayfası.
   */
  const gorevler = verdigimTalimatlar(v, ben.id, B);
  const acik = gorevler.filter((x) => x.durum !== "bitti");
  const gorunen = [...acik, ...gorevler.filter((x) => x.durum === "bitti").slice(0, 1)];
  if (!l.length && !gorunen.length) return null;
  return (
    <aside className="sl-talimatlar" data-sl-talimatlar>
      <a className="sl-etiket" href="#/talimatlar">{t("slTalimatlariniz")}</a>
      {gorunen.length > 0 && (
        <ul className="sl-gorev-talimatlari" data-sl-gorev-talimatlari>
          {gorunen.map((x) => {
            const s = gorevTalimatDurumu(x, B);
            return (
              <li key={x.id} className={`td-${s}`}>
                <a href={`#/talimat/${x.id}`} data-sl-talimat={x.id}>
                  <span dir="auto">{x.baslik}</span>
                  <small data-sl-talimat-durum={s}>{t(TALIMAT_DURUM_ADI[s])}</small>
                  <TalimatIlerleme x={x} />
                  <span className="sl-talimat-kisiler">
                    {talimatSorumlulari(x).map((k) => (
                      <span key={k} className={x.okuyanlar?.[k] ? "okudu" : ""} title={t(x.okuyanlar?.[k] ? "tlOkudu" : "tlOkumadi")}>
                        {ad(kisiBul(v, k))}
                        {x.okuyanlar?.[k] ? " ✓" : ""}
                      </span>
                    ))}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      )}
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
        .sort((a, b) => ad(a.kisi).localeCompare(ad(b.kisi)))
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
            {/*
             * Kişiye basınca sayfasının performans bölümü (kullanıcı: yönetici ekibi tek tek açıp performansına
             * baksın; önce dış muhabirler, karman çorman olmasın). Bu ay işi olmayanlar grubun altında katlı.
             */}
            {(["dis", "ic"] as const).map((grup) => {
              const liste = satirlar.filter((s) => (grup === "ic") === s.ic);
              const isli = liste.filter((s) => !s.bos);
              const bos = liste.filter((s) => s.bos);
              if (!liste.length) return null;
              const satir = (s: (typeof satirlar)[number]) => (
                <a key={s.kisi.id} href={`#/muhabirler/${s.kisi.id}/rapor`} className={`sl-satir sl-satir-bag${s.bos ? " sl-satir-bos" : ""}`} role="row" data-sl-ekip-satir={s.kisi.id}>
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
                  <span role="cell" className="sl-sonuk">
                    {s.onceki.biten}
                    <ChevronRight size={16} className="yon sl-satir-ok" aria-hidden="true" />
                  </span>
                </a>
              );
              return (
                <div key={grup} className="sl-kart sl-tablo sl-ekip-grup" role="table" aria-label={t(grup === "dis" ? "slDisMuhabirler" : "slIcMuhabirler")} data-sl-ekip-tablo={grup}>
                  <div className="sl-ekip-grup-ad">
                    {t(grup === "dis" ? "slDisMuhabirler" : "slIcMuhabirler")} <em>{liste.length}</em>
                  </div>
                  <div className="sl-satir sl-satir-bas" role="row">
                    <span role="columnheader">{t("slMuhabir")}</span>
                    <span role="columnheader">{t("slBitenIs")}</span>
                    <span role="columnheader" className="sl-genis">{t("slOneri")}</span>
                    <span role="columnheader" className="sl-genis">{t("slKabulOrani")}</span>
                    <span role="columnheader">{t("slGecenAy")}</span>
                  </div>
                  {isli.map(satir)}
                  {!isli.length && <Bosluk metin={t("slEkipBos")} />}
                  {bos.length > 0 && (
                    <details className="sl-ekip-bos" data-sl-ekip-bos={grup}>
                      <summary>
                        {t("slBuAyIssiz")} <em>{bos.length}</em>
                      </summary>
                      {bos.map(satir)}
                    </details>
                  )}
                </div>
              );
            })}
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
