import { Activity, BarChart3, Camera, FolderKanban, Newspaper, Pencil, Send, Trash2 } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { GeriBag } from "../bilesenler/GeriBag";
import { IslemMenusu } from "../bilesenler/IslemMenusu";
import { KisiIletisim } from "../bilesenler/KisiCipi";
import { IsSatiri, KisiDurumRozeti, PLAN_TURU } from "../bilesenler/MuhabirSimdi";
import { GorevlendirDugmesi } from "../bilesenler/PaketGorevi";
import { Avatar, Bos, Icerik, Kart, Rozet, bildir } from "../bilesenler/Parcalar";
import { OneriTablosu } from "../bilesenler/Tablolar";
import { baslikaGit } from "../bilesenler/baslikaGit";
import { ayAdi, gecenSure, kisaGunAdi, oburAd, tarihYaz, useDil, type Anahtar } from "../dil";
import { profilGuncelle } from "../eylemler";
import { BICIM_ADI, sehirAdi } from "../etiketler";
import { muhabirDosyasi } from "../muhabirDosyasi";
import {
  DONEMLER,
  ORAN_ESIGI,
  aylikIsler,
  bicimKarsilastirmasi,
  bitenIsler,
  donemAraligi,
  donemOlcusu,
  elindekiler,
  haberKaynaklari,
  musaitlikSeridi,
  pesindekiDosyalar,
  sonGeriDonusler,
  temas,
  type Donem,
  type GunDurumu,
  type HaberKaynagi,
} from "../muhabirSayfasi";
import { bugun } from "../tarih";
import { baslikBul, useVeri, type Kisi } from "../veri";
import { muhabireOneriGonderebilir, performansGorebilir, profilDuzenler } from "../yetki";
import { MuhabireOneriPenceresi, MuhabireOnerilenler } from "./oneri/Yazisma";
import { ProfilFormu, GorevListesi, fotoKucult } from "./Personel";
import { ProfilTakipleri } from "./Takipler";

/*
 * Muhabirin sayfası (kullanıcı: "neler yaptığını, ne önerdiğini hızlıca görelim; kalabalık olmasın;
 * ilk kez giren bile anlasın"; künye değil iş dosyası). Masa sayfasının kalıbı (Programlar'ın
 * kutucukları, muhabir rengi): sade başlık, dört bölüm, her bölüm kendi adresinde
 * (`#/muhabirler/<id>/<bölüm>`). Hesaplar `muhabirSayfasi.ts`; sayılar Muhasebe, Muhabir Raporu ve
 * Öneri Raporu'yla aynı tanımdan. Başkasının muhabir sayfası için; kendi profili ve personel eskisi gibi.
 */

export const MS_BOLUMLERI = ["bugun", "isler", "rapor", "dosyalar"] as const;
export type MsBolumu = (typeof MS_BOLUMLERI)[number];
const BOLUM_ADI: Record<MsBolumu, Anahtar> = { bugun: "msBugun", isler: "msIsleri", rapor: "msRapor", dosyalar: "msDosyalari" };
const BOLUM_IKONU: Record<MsBolumu, ReactNode> = { bugun: <Activity size={20} />, isler: <Newspaper size={20} />, rapor: <BarChart3 size={20} />, dosyalar: <FolderKanban size={20} /> };
const GUN_ADI: Record<GunDurumu, Anahtar> = { musait: "msMusait", izin: "msIzin", saha: "msSaha", tatil: "msTatil" };
const DONEM_ADI: Record<Donem, Anahtar> = { hafta: "msDonemHafta", ay: "msDonemAy", ceyrek: "msDonemCeyrek", yil: "msDonemYil" };
const KAYNAK_ADI: Record<HaberKaynagi, Anahtar> = { kendi: "msKendi", takip: "msTakip", talimat: "msTalimat", bizden: "msBizden" };

const yuzde = (pay: number, payda: number) => (payda >= ORAN_ESIGI ? `%${Math.round((pay / payda) * 100)}` : payda ? `${pay}/${payda}` : "—");

export function MuhabirSayfasi({ ben, kisi, bolum: ilk }: { ben: Kisi; kisi: Kisi; bolum?: string }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const [duzen, setDuzen] = useState(false);
  const [oner, setOner] = useState(false);
  const foto = useRef<HTMLInputElement>(null);
  const rapor = performansGorebilir(ben, kisi);
  const bolumler = MS_BOLUMLERI.filter((b) => b !== "rapor" || rapor);
  const bolum: MsBolumu = (bolumler as readonly string[]).includes(ilk ?? "") ? (ilk as MsBolumu) : "bugun";
  const b = bugun();
  const elinde = elindekiler(v, kisi.id, b);
  const geciken = elinde.filter((x) => x.grup === "geciken").length;
  const yarin = musaitlikSeridi(v, kisi, b, 2)[1];
  const isler = bitenIsler(v, kisi.id);
  const buAy = isler.filter((x) => x.tarih.slice(0, 7) === b.slice(0, 7)).length;
  const gecenAy = (() => {
    const [y, a] = b.split("-").map(Number);
    const ay = a === 1 ? `${y - 1}-12` : `${y}-${String(a - 1).padStart(2, "0")}`;
    return isler.filter((x) => x.tarih.slice(0, 7) === ay).length;
  })();
  const ayOlcu = rapor ? donemOlcusu(v, kisi.id, donemAraligi("ay", b).bas, b) : null;
  const dosyalar = pesindekiDosyalar(v, kisi.id, b);
  const alt: Record<MsBolumu, string> = {
    bugun: [geciken ? t("msGecikenN", { n: geciken }) : elinde.length ? t("msElindeN", { n: elinde.length }) : t("msBosta"), yarin && t("msYarin", { d: t(GUN_ADI[yarin.durum]) })].filter(Boolean).join(" · "),
    isler: t("msBuAyGecen", { a: buAy, b: gecenAy }),
    rapor: ayOlcu ? t("msRaporAlt", { a: yuzde(ayOlcu.oneri.kabul, ayOlcu.oneri.kabul + ayOlcu.oneri.ret), b: yuzde(ayOlcu.teslim.zamaninda, ayOlcu.teslim.olculen) }) : "",
    dosyalar: dosyalar.length ? dosyalar.slice(0, 3).map((x) => baslikBul(v, x.baslikId)?.ad ?? "").filter(Boolean).join(" · ") : t("msDosyaYok"),
  };
  const obur = oburAd(kisi.ad, dil);
  const duzenler = profilDuzenler(ben, kisi);
  const onerir = muhabireOneriGonderebilir(ben, v);
  const bicimAdlari = kisi.bicimler.slice(0, 3).map((x) => t(BICIM_ADI(x))).join(", ");
  return (
    <div className="prg-masa masa-muhabir ms-sayfa" data-muhabir-sayfasi={kisi.id}>
      <GeriBag href="#/muhabirler" metin={t("mMuhabirler")} />
      <header className="ms-bas profil-bas" data-ms-bas>
        <Avatar kisi={kisi} boy="buyuk" durum />
        <div className="ms-kim">
          <h1>{ad(kisi)}</h1>
          {obur && (
            <p className="obur-ad">
              <bdi>{obur}</bdi>
            </p>
          )}
          <p className="ms-kunye">{[sehirAdi(kisi.sehir), bicimAdlari].filter(Boolean).join(" · ")}</p>
          <KisiDurumRozeti kisi={kisi} />
        </div>
        {(onerir || duzenler) && (
          <div className="ms-menu">
            <IslemMenusu etiket={t("digerIslemler")} dugmeSinifi="dugme dugme-ikincil dugme-ikon" menuSinifi="plan-menusu" katman>
              {onerir && (
                <button type="button" role="menuitem" className="acilir-satir ms-dar" onClick={() => setOner(true)} data-muhabire-oner>
                  <Send size={16} className="yon" /> {t("muhabireHaberOner")}
                </button>
              )}
              {duzenler && (
                <button type="button" role="menuitem" className="acilir-satir" onClick={() => setDuzen(true)} data-profil-duzenle>
                  <Pencil size={16} /> {t("profiliDuzenle")}
                </button>
              )}
              {duzenler && (
                <button type="button" role="menuitem" className="acilir-satir" onClick={() => foto.current?.click()} data-foto-yukle>
                  <Camera size={16} /> {t(kisi.foto ? "fotoDegistir" : "fotoYukle")}
                </button>
              )}
              {duzenler && kisi.foto && (
                <button type="button" role="menuitem" className="acilir-satir kotu-yazi" onClick={() => profilGuncelle(ben, kisi.id, { foto: undefined })}>
                  <Trash2 size={16} /> {t("fotoKaldir")}
                </button>
              )}
            </IslemMenusu>
          </div>
        )}
        <div className="ms-eylem">
          {!kisi.pasif && <GorevlendirDugmesi ben={ben} muhabirId={kisi.id} />}
          {onerir && (
            <button type="button" className="dugme dugme-ikincil ms-genis" onClick={() => setOner(true)}>
              <Send size={15} className="yon" /> {t("muhabireHaberOner")}
            </button>
          )}
          <KisiIletisim ben={ben} kisi={kisi} konu="" dosya={false} />
        </div>
        {duzenler && (
          <input
            ref={foto}
            type="file"
            accept="image/*"
            hidden
            onChange={async (e) => {
              const dosya = e.target.files?.[0];
              e.target.value = "";
              if (!dosya) return;
              try {
                if (profilGuncelle(ben, kisi.id, { foto: await fotoKucult(dosya) })) bildir(t("bProfilKaydedildi"));
              } catch {
                bildir(t("fotoOkunamadi"));
              }
            }}
          />
        )}
      </header>
      {oner && <MuhabireOneriPenceresi ben={ben} muhabirId={kisi.id} kapat={() => setOner(false)} />}
      {duzen && <ProfilFormu ben={ben} kisi={kisi} kapat={() => setDuzen(false)} />}
      <nav className="prg-kutular ms-kutular" role="tablist" aria-label={ad(kisi)}>
        {bolumler.map((x) => (
          <a
            key={x}
            href={`#/muhabirler/${kisi.id}/${x}`}
            role="tab"
            aria-selected={bolum === x}
            className={`prg-kutu prg-k-ms-${x}${bolum === x ? " secili" : ""}`}
            data-ms-kutu={x}
          >
            <span className="prg-kutu-ik">{BOLUM_IKONU[x]}</span>
            <b>{t(BOLUM_ADI[x])}</b>
            <small>{x === "dosyalar" ? <bdi>{alt[x]}</bdi> : alt[x]}</small>
            {x === "bugun" && geciken > 0 && <em className="prg-say">{geciken}</em>}
          </a>
        ))}
      </nav>
      <div className="ms-govde" data-ms-bolum={bolum}>
        {bolum === "bugun" && <Bugun kisi={kisi} />}
        {bolum === "isler" && <Isleri kisi={kisi} />}
        {bolum === "rapor" && rapor && <Rapor kisi={kisi} />}
        {bolum === "dosyalar" && <Dosyalari ben={ben} kisi={kisi} />}
      </div>
    </div>
  );
}

/* --- Bugün: yarın ona iş verebilir miyim? --- */

function Bugun({ kisi }: { kisi: Kisi }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const b = bugun();
  const serit = musaitlikSeridi(v, kisi, b);
  const f = muhabirDosyasi(v, kisi.id, b);
  const elinde = elindekiler(v, kisi.id, b);
  const paketIdleri = new Set(elinde.map((x) => x.paket.id));
  // Sırası onda olan öneriler (teklif, düzeltme); paketleri "Elinde"de teslim günüyle.
  const ondaOneri = f.onda.filter((x) => !x.paket || !paketIdleri.has(x.paket.id));
  const tm = temas(v, kisi.id, b);
  const teslimRozeti = (grup: string, gun?: string, gecikme?: number) =>
    grup === "geciken" ? (
      <Rozet ton="kotu">{t("msGecikti", { n: gecikme ?? 1 })}</Rozet>
    ) : grup === "bugun" ? (
      <Rozet ton="uyari">{t("msBugunTeslim")}</Rozet>
    ) : grup === "yarin" ? (
      <Rozet ton="vurgu">{t("msYarinTeslim")}</Rozet>
    ) : gun ? (
      <span className="sonuk">{t("msTeslim", { t: tarihYaz(gun, dil, "kisa") })}</span>
    ) : (
      <span className="sonuk">{t("msTeslimsiz")}</span>
    );
  return (
    <>
      <ol className="ms-serit" data-ms-serit>
        {serit.map((g, i) => (
          <li key={g.tarih} className={`ms-gun ms-${g.durum}${i === 0 ? " bugun" : ""}`} data-ms-gun={g.durum} title={g.not}>
            <span>{i === 0 ? t("msBugunKisa") : kisaGunAdi(g.tarih, dil)}</span>
            <b>{Number(g.tarih.slice(8))}</b>
            <i>{t(GUN_ADI[g.durum])}</i>
          </li>
        ))}
      </ol>
      <div className="ms-izgara">
        <Kart baslik={t("msElinde")} ek={String(elinde.length + ondaOneri.length)} className="ms-kart">
          <div data-md="onda">
            {!elinde.length && !ondaOneri.length ? (
              <Bos kucuk metin={t("msBosta")} />
            ) : (
              <ul className="md-liste">
                {elinde.map((x) => (
                  <li key={x.paket.id} data-md-is={x.paket.oneriId ?? x.paket.id} data-ms-elinde={x.grup}>
                    <a href={`#/paketler/${x.paket.id}`}>
                      <Icerik blok>{x.paket.baslik}</Icerik>
                    </a>
                    <small className="ms-alt">
                      {teslimRozeti(x.grup, x.gun, x.gecikme)}
                      {x.paket.bicim && <span className="sonuk">{t(BICIM_ADI(x.paket.bicim))}</span>}
                    </small>
                  </li>
                ))}
                {ondaOneri.map((x) => (
                  <IsSatiri key={x.oneri?.id ?? x.paket?.id} is={x} />
                ))}
              </ul>
            )}
          </div>
        </Kart>
        {f.bizde.length > 0 && (
          <Kart baslik={t("mdBizde")} ek={String(f.bizde.length)} className="ms-kart">
            <ul className="md-liste" data-md="bizde">
              {f.bizde.map((x) => (
                <IsSatiri key={x.oneri?.id ?? x.paket?.id} is={x} />
              ))}
            </ul>
          </Kart>
        )}
        {f.planda.length > 0 && (
          <Kart baslik={t("mdPlanda")} ek={String(f.planda.length)} className="ms-kart">
            <ul className="md-liste" data-md="planda">
              {f.planda.map((s, i) => (
                <li key={i}>
                  <button type="button" className="md-bag" onClick={() => baslikaGit(s.plan.id, s.planBaslikId)} data-md-plan={s.plan.id}>
                    <Icerik blok>{s.metin}</Icerik>
                  </button>
                  <small className="sonuk">
                    {t(PLAN_TURU[s.tur])} · {t("nextday")} {tarihYaz(s.plan.tarih, dil, "kisa")}
                  </small>
                </li>
              ))}
            </ul>
          </Kart>
        )}
        {f.takipler.length > 0 && (
          <Kart baslik={t("mdTakipler")} ek={String(f.takipler.length)} className="ms-kart">
            <ul className="md-liste" data-md="takip">
              {f.takipler.map((o) => (
                <li key={o.id}>
                  <a href={`#/oneriler/${o.id}`}>
                    <Icerik blok>{o.haberBasligi}</Icerik>
                  </a>
                  <small className="sonuk">{gecenSure((o.satirlar ?? []).at(-1)?.zaman ?? o.zaman, dil)}</small>
                </li>
              ))}
            </ul>
          </Kart>
        )}
        <Kart baslik={t("msTemas")} className="ms-kart">
          <dl className="ms-temas" data-ms-temas>
            <div>
              <dt>{t("msSonGorev")}</dt>
              <dd>{tm.sonGorev ? gecenSure(tm.sonGorev, dil) : "—"}</dd>
            </div>
            <div>
              <dt>{t("msSonIs")}</dt>
              <dd>{tm.sonIs ? tarihYaz(tm.sonIs, dil, "kisa") : "—"}</dd>
            </div>
            <div>
              <dt>{t("msSonYazisma")}</dt>
              <dd>{f.sonTemas ? gecenSure(f.sonTemas, dil) : "—"}</dd>
            </div>
            <div>
              <dt>{t("msSonCagri")}</dt>
              <dd className="ms-cagrilar">
                {tm.cagrilar.length
                  ? tm.cagrilar.map((c) => (
                      <span key={c.id} className={c.yanit ? "iyi-yazi" : "kotu-yazi"} title={`${tarihYaz(c.tarih, dil, "kisa")} · ${t(c.yanit ? "msCagriYanit" : "msCagriYanitsiz")}`} data-ms-cagri={c.yanit ? "1" : "0"}>
                        {c.yanit ? "✓" : "✗"}
                      </span>
                    ))
                  : "—"}
              </dd>
            </div>
          </dl>
        </Kart>
      </div>
      {f.izin && <p className="sonuk ms-not">{t("mdIzin", { sure: `${tarihYaz(f.izin.baslangic.slice(0, 10), dil, "kisa")} – ${tarihYaz(f.izin.bitis.slice(0, 10), dil, "kisa")}` })}</p>}
    </>
  );
}

/* --- İşleri: ay ay biten işler, sonra görevlendirmeler --- */

const TUR_ADI = { paket: "msPkg", canli: "msCanli", nafize: "msNafize" } as const;

function Isleri({ kisi }: { kisi: Kisi }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const [hepsi, setHepsi] = useState(false);
  const isler = bitenIsler(v, kisi.id);
  const aylar = [...new Set(isler.map((x) => x.tarih.slice(0, 7)))];
  const gorunen = hepsi ? aylar : aylar.slice(0, 6);
  const gorevler = v.gorevlendirmeler.filter((g) => g.kisiId === kisi.id);
  return (
    <>
      {!isler.length && <Bos metin={t("msIsYok")} />}
      {gorunen.map((ay) => {
        const l = isler.filter((x) => x.tarih.startsWith(ay));
        return (
          <Kart key={ay} baslik={ayAdi(`${ay}-01`, dil, "yil")} ek={String(l.length)} className="ms-kart">
            <ul className="ms-isler" data-ms-ay={ay}>
              {l.map((x) => (
                <li key={`${x.tur}-${x.id}`} data-ms-is={x.tur}>
                  <span className="ms-tarih">{tarihYaz(x.tarih, dil, "kisa")}</span>
                  <span className={`ms-tur ms-tur-${x.tur}`}>{x.tur === "paket" ? t(BICIM_ADI(x.bicim as never)) : t(TUR_ADI[x.tur])}</span>
                  {x.tur === "paket" ? (
                    <a href={`#/paketler/${x.id}`}>
                      <Icerik blok>{x.baslik}</Icerik>
                    </a>
                  ) : (
                    <Icerik blok>{x.baslik}</Icerik>
                  )}
                </li>
              ))}
            </ul>
          </Kart>
        );
      })}
      {!hepsi && aylar.length > gorunen.length && (
        <button type="button" className="dugme dugme-ikincil" onClick={() => setHepsi(true)} data-ms-daha>
          {t("msDahaFazla")} ({aylar.length - gorunen.length})
        </button>
      )}
      <Kart baslik={t("gorevlendirmeler")} ek={String(gorevler.length)} className="ms-kart">
        {gorevler.length === 0 ? <Bos kucuk metin={t("gorevlendirmeYok")} /> : <GorevListesi gorevler={gorevler} />}
      </Kart>
    </>
  );
}

/* --- Rapor: dönem dönem ne üretti? --- */

function Rapor({ kisi }: { kisi: Kisi }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const [donem, setDonem] = useState<Donem>("ay");
  const b = bugun();
  const r = donemAraligi(donem, b);
  const bu = donemOlcusu(v, kisi.id, r.bas, r.bit);
  const once = donemOlcusu(v, kisi.id, r.onceBas, r.onceBit);
  const aylik = aylikIsler(v, kisi.id, b);
  const enCok = Math.max(1, ...aylik.map((x) => x.paket + x.canli + x.nafize));
  const fark = (a: number, onceki: number) => (a > onceki ? <span className="iyi-yazi">▲</span> : a < onceki ? <span className="kotu-yazi">▼</span> : null);
  const oranFark = (p: number, q: number, op: number, oq: number) => (q >= ORAN_ESIGI && oq >= ORAN_ESIGI ? fark(p / q, op / oq) : null);
  return (
    <>
      <div className="ms-donem" role="tablist">
        {DONEMLER.map((x) => (
          <button key={x} type="button" role="tab" aria-selected={donem === x} className={`dugme dugme-kucuk ${donem === x ? "" : "dugme-ikincil"}`} onClick={() => setDonem(x)} data-ms-donem={x}>
            {t(DONEM_ADI[x])}
          </button>
        ))}
      </div>
      <div className="ms-olculer" data-ms-olculer>
        <div className="ms-olcu" data-ms-olcu="is">
          <small>{t("msYapilanIs")}</small>
          <b>
            {bu.is.toplam} {fark(bu.is.toplam, once.is.toplam)}
          </b>
          <em>
            {[bu.is.paket && `${bu.is.paket} ${t("msPkg")}`, bu.is.canli && `${bu.is.canli} ${t("msCanli")}`, bu.is.nafize && `${bu.is.nafize} ${t("msNafize")}`].filter(Boolean).join(" · ") || "—"}
            {" · "}
            {t("msOnceki", { n: once.is.toplam })}
          </em>
        </div>
        <div className="ms-olcu" data-ms-olcu="oneri">
          <small>{t("msOneriPlan")}</small>
          <b>
            {yuzde(bu.oneri.kabul, bu.oneri.kabul + bu.oneri.ret)} {oranFark(bu.oneri.kabul, bu.oneri.kabul + bu.oneri.ret, once.oneri.kabul, once.oneri.kabul + once.oneri.ret)}
          </b>
          <em>{t("msOneridenN", { n: bu.oneri.gelen, m: bu.oneri.kabul })}</em>
        </div>
        <div className="ms-olcu" data-ms-olcu="zamaninda">
          <small>{t("msZamaninda")}</small>
          <b>
            {yuzde(bu.teslim.zamaninda, bu.teslim.olculen)} {oranFark(bu.teslim.zamaninda, bu.teslim.olculen, once.teslim.zamaninda, once.teslim.olculen)}
          </b>
          <em>
            {t("msPayPayda", { n: bu.teslim.olculen, m: bu.teslim.zamaninda })}
            {bu.teslim.ortancaSaat !== null && ` · ${t("msOrtanca", { n: Math.round(bu.teslim.ortancaSaat) })}`}
          </em>
        </div>
        <div className="ms-olcu" data-ms-olcu="ilk">
          <small>{t("msIlkSefer")}</small>
          <b>
            {yuzde(bu.ilkSeferde.gecen, bu.ilkSeferde.olculen)} {oranFark(bu.ilkSeferde.gecen, bu.ilkSeferde.olculen, once.ilkSeferde.gecen, once.ilkSeferde.olculen)}
          </b>
          <em>{t("msPayPayda", { n: bu.ilkSeferde.olculen, m: bu.ilkSeferde.gecen })}</em>
        </div>
      </div>
      <Kart baslik={t("msSon12Ay")} className="ms-kart">
        <div className="ms-cubuklar" data-ms-grafik role="img" aria-label={t("msSon12Ay")}>
          {aylik.map((x) => {
            const toplam = x.paket + x.canli + x.nafize;
            return (
              <div key={x.ay} className={`ms-cubuk${x.ay === b.slice(0, 7) ? " bu" : ""}`} title={`${ayAdi(`${x.ay}-01`, dil, "yil")}: ${toplam}`}>
                <b>{toplam || ""}</b>
                <span className="ms-yigin" style={{ blockSize: `${(toplam / enCok) * 100}%` }}>
                  {x.nafize > 0 && <i className="ms-nafize" style={{ flexGrow: x.nafize }} />}
                  {x.canli > 0 && <i className="ms-canli" style={{ flexGrow: x.canli }} />}
                  {x.paket > 0 && <i className="ms-paket" style={{ flexGrow: x.paket }} />}
                </span>
                <small>{ayAdi(`${x.ay}-01`, dil, "kisa")}</small>
              </div>
            );
          })}
        </div>
        <p className="ms-lejant">
          <span>
            <i className="ms-paket" /> {t("msPkg")}
          </span>
          <span>
            <i className="ms-canli" /> {t("msCanli")}
          </span>
          <span>
            <i className="ms-nafize" /> {t("msNafize")}
          </span>
        </p>
      </Kart>
      <Kart baslik={`${t("msHuni")} · ${t(DONEM_ADI[donem])}`} className="ms-kart">
        <p className="ms-huni" data-ms-huni>
          <b>{t("msHuniOneri", { n: bu.oneri.gelen })}</b>→<b>{t("msHuniKabul", { n: bu.oneri.kabul })}</b>→<b>{t("msHuniVerilen", { n: bu.verilen })}</b>→<b>{t("msHuniBiten", { n: bu.is.toplam })}</b>
        </p>
      </Kart>
    </>
  );
}

/* --- Dosyaları: gazeteci olarak kim? --- */

function Dosyalari({ ben, kisi }: { ben: Kisi; kisi: Kisi }) {
  const { t } = useDil();
  const v = useVeri();
  const b = bugun();
  const dosyalar = pesindekiDosyalar(v, kisi.id, b);
  const enCok = Math.max(1, ...dosyalar.map((x) => x.oneri + x.biten));
  const kaynak = haberKaynaklari(v, kisi.id, b);
  const kaynakToplam = Object.values(kaynak).reduce((a, x) => a + x, 0);
  const bicimler = bicimKarsilastirmasi(v, kisi, b);
  const geri = sonGeriDonusler(v, kisi.id);
  const oneriler = v.oneriler.filter((o) => o.muhabirId === kisi.id).sort((x, y) => y.zaman.localeCompare(x.zaman));
  return (
    <>
      <div className="ms-izgara">
        <Kart baslik={t("msPesinde")} className="ms-kart">
          {!dosyalar.length ? (
            <Bos kucuk metin={t("msDosyaYok")} />
          ) : (
            <ul className="ms-dosyalar" data-ms-dosyalar>
              {dosyalar.slice(0, 8).map((x) => (
                <li key={x.baslikId}>
                  <Icerik>{baslikBul(v, x.baslikId)?.ad ?? "—"}</Icerik>
                  <small>
                    {t("msOneriN", { n: x.oneri })} · {t("msBitenN", { n: x.biten })}
                  </small>
                  <i style={{ inlineSize: `${((x.oneri + x.biten) / enCok) * 100}%` }} />
                </li>
              ))}
            </ul>
          )}
        </Kart>
        <Kart baslik={t("msKaynak")} className="ms-kart">
          {!kaynakToplam ? (
            <Bos kucuk metin={t("kayitYok")} />
          ) : (
            <ul className="ms-kaynak" data-ms-kaynak>
              {(Object.keys(KAYNAK_ADI) as HaberKaynagi[])
                .filter((k) => kaynak[k])
                .map((k) => (
                  <li key={k}>
                    <b>{kaynakToplam >= ORAN_ESIGI ? `%${Math.round((kaynak[k] / kaynakToplam) * 100)}` : kaynak[k]}</b> {t(KAYNAK_ADI[k])}
                  </li>
                ))}
            </ul>
          )}
        </Kart>
        <Kart baslik={t("msBicimler")} className="ms-kart">
          <p className="ms-bicimler" data-ms-bicimler>
            {bicimler.map((x) => (
              <span key={x.bicim} className={`ms-bicim${x.sayi ? " var" : ""}${x.beyan ? "" : " beyansiz"}`} title={x.beyan ? undefined : t("msBeyanDisi")}>
                {t(BICIM_ADI(x.bicim as never))} · {x.sayi || t("msHic")}
              </span>
            ))}
          </p>
        </Kart>
        {geri.length > 0 && (
          <Kart baslik={t("msGeriDonus")} className="ms-kart">
            <ul className="ms-geri" data-ms-geri>
              {geri.map((x) => (
                <li key={x.oneri.id}>
                  <Rozet ton={x.tur === "ret" ? "kotu" : "uyari"}>{t(x.tur === "ret" ? "msRet" : "msDuzeltme")}</Rozet>
                  <a href={`#/oneriler/${x.oneri.id}`}>
                    <Icerik>{x.metin}</Icerik>
                  </a>
                </li>
              ))}
            </ul>
          </Kart>
        )}
      </div>
      <ProfilTakipleri ben={ben} kisi={kisi} />
      <MuhabireOnerilenler ben={ben} kisi={kisi} />
      <Kart baslik={t("oneriGecmisi")} ek={String(oneriler.length)} className="ms-kart">
        <OneriTablosu oneriler={oneriler} d={v} kisa />
      </Kart>
    </>
  );
}
