/*
 * Kullanım panosu (kullanıcı: göz atınca nereler çok giriliyor, işler hangi yollarla yapılıyor, nerede
 * takılınıyor görülsün; teknik olmasın). Yalnız tam yönetici (yetki.ts → sayfaGorebilir "olcum"). Veri
 * olcum.ts'in günlük birim sayaçları; kişi yok, metin yok. Isı katmanı buradan açılır, sayfanın üstünde
 * (bilesenler/IsiKatmani.tsx).
 */
import { Flame } from "lucide-react";
import { useEffect, useState } from "react";
import { MENU } from "../bilesenler/AnaMenu";
import { Bos, Kart } from "../bilesenler/Parcalar";
import { useDil, type Anahtar } from "../dil";
import { GERCEK, firebaseYukle } from "../kip";
import { demoOlcumDeposu, enCok, isiKatmaniAyarla, olcumGonder, olcumTopla, sayfaTiklari, telefonPayi, tipOkunusu, type IsiAyari, type OlcumBelgesi } from "../olcum";
import { bugun, gunEkle } from "../tarih";
import type { Kisi } from "../veri";
import { birimAdi } from "../yapi";

export const olcumOku = async (gun: number): Promise<OlcumBelgesi[]> => {
  const ilk = gunEkle(bugun(), -(gun - 1));
  const depo = GERCEK ? (await firebaseYukle()).olcumDeposu : demoOlcumDeposu;
  return depo.oku(ilk);
};

const MADDELER = MENU.flatMap((g) => g.maddeler);
/** Sayfa kalıbının okunuşu: menüdeki adı (varsa) ve geri kalan parçalar. */
export const useSayfaAdi = () => {
  const { t } = useDil();
  return (kalip: string) => {
    const [ilk, ...geri] = kalip.split("/");
    const m = MADDELER.find((x) => x.sayfa === ilk || x.sayfa === `${ilk}/${geri[0]}`);
    return m ? [t(m.ad as Anahtar), ...geri.filter((x) => x !== ":id" && !m.sayfa.endsWith(`/${x}`))].join(" › ") : kalip;
  };
};

function Cubuklar({ satirlar, veri }: { satirlar: [string, number, string?][]; veri: string }) {
  const en = Math.max(1, ...satirlar.map((s) => s[1]));
  return (
    <ul className="olcum-cubuklar" data-olcum-liste={veri}>
      {satirlar.map(([ad, n, alt]) => (
        <li key={ad + (alt ?? "")}>
          <span className="olcum-ad">
            {ad}
            {alt && <small>{alt}</small>}
          </span>
          <span className="olcum-cubuk" aria-hidden>
            <i style={{ inlineSize: `${(n / en) * 100}%` }} />
          </span>
          <b>{n}</b>
        </li>
      ))}
    </ul>
  );
}

export function OlcumSayfasi({ ben: _ben }: { ben: Kisi }) {
  const { t } = useDil();
  const sayfaAdi = useSayfaAdi();
  const [gun, setGun] = useState(7);
  const [cihaz, setCihaz] = useState<"" | "m" | "d">("");
  const [birim, setBirim] = useState("");
  const [belgeler, setBelgeler] = useState<OlcumBelgesi[] | null>(null);
  useEffect(() => {
    let iptal = false;
    // Bu sekmede biriken sayaç da önce gitsin: yönetici az önce yaptığını görsün.
    olcumGonder();
    setBelgeler(null);
    void olcumOku(gun)
      .then((b) => !iptal && setBelgeler(b))
      .catch((e) => {
        console.error("olcum", e);
        if (!iptal) setBelgeler([]);
      });
    return () => {
      iptal = true;
    };
  }, [gun]);

  const top = olcumTopla(belgeler ?? [], { birim: birim || undefined, cihaz: cihaz || undefined });
  const birimler = [...new Set((belgeler ?? []).map((b) => b.b))].sort((a, b) => birimAdi(a).localeCompare(birimAdi(b)));
  const toplam = (m: Record<string, number>) => Object.values(m).reduce((a, b) => a + b, 0);
  const sayfalar = enCok(top.s, 15);
  // İşin yolu: her işin en çok kullanılan üç düğmesi.
  const isler = enCok(top.i, 12).map(([tip, n]) => {
    const yollar = enCok(Object.fromEntries(Object.entries(top.y).filter(([k]) => k.startsWith(`${tip}|`)).map(([k, x]) => [k.slice(tip.length + 1), x])), 3);
    return [tipOkunusu(tip), n, yollar.map(([o, x]) => `${o} ${Math.round((x / n) * 100)}%`).join(" · ")] as [string, number, string];
  });
  const sinyal = (onek: "?" | "!") =>
    enCok(
      Object.fromEntries(
        Object.entries(top.t)
          .filter(([k]) => k.split("|")[1]?.startsWith(onek))
          .map(([k, n]) => [k, n]),
      ),
      8,
    ).map(([k, n]) => {
      const [s, o] = k.split("|");
      return [o.slice(1), n, sayfaAdi(s)] as [string, number, string];
    });
  const acilan = new Set(Object.keys(top.s).map((k) => k.split("/")[0]));
  const acilmayan = [...new Set(MADDELER.map((m) => m.sayfa.split("/")[0]))].filter((s) => !acilan.has(s) && s !== "olcum");
  const isiAc = (sayfa: string) => {
    const a: IsiAyari = { gun, cihaz, birim };
    isiKatmaniAyarla(a);
    location.hash = `#/${sayfa.split("/").filter((x) => x !== ":id").join("/")}`;
  };
  const [isiSayfa, setIsiSayfa] = useState("");
  const isiSecenekleri = sayfalar.map(([s]) => s).filter((s) => !s.includes(":id"));

  return (
    <div className="sayfa olcum-sayfasi" data-olcum-sayfasi>
      <Kart baslik={t("olcumBaslik")}>
        <div className="form">
          <div className="satir">
            <label>
              <select value={gun} onChange={(e) => setGun(Number(e.target.value))} aria-label={t("olcumSon7")} data-olcum-gun>
                <option value={1}>{t("olcumBugun")}</option>
                <option value={7}>{t("olcumSon7")}</option>
                <option value={30}>{t("olcumSon30")}</option>
              </select>
            </label>
            <label>
              <select value={cihaz} onChange={(e) => setCihaz(e.target.value as "" | "m" | "d")} aria-label={t("olcumCihazHepsi")} data-olcum-cihaz>
                <option value="">{t("olcumCihazHepsi")}</option>
                <option value="m">{t("olcumTelefon")}</option>
                <option value="d">{t("olcumMasaustu")}</option>
              </select>
            </label>
            <label>
              <select value={birim} onChange={(e) => setBirim(e.target.value)} aria-label={t("olcumBirimHepsi")} data-olcum-birim>
                <option value="">{t("olcumBirimHepsi")}</option>
                {birimler.map((b) => (
                  <option key={b} value={b}>
                    {birimAdi(b) || b}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        {belgeler === null ? (
          <Bos kucuk metin={t("yukleniyor")} />
        ) : !belgeler.length ? (
          <Bos metin={t("olcumVeriYok")} />
        ) : (
          <div className="olcum-sayilar" data-olcum-sayilar>
            <div>
              <b>{toplam(top.s)}</b>
              <span>{t("olcumAcilis")}</span>
            </div>
            <div>
              <b>{toplam(top.i)}</b>
              <span>{t("olcumIs")}</span>
            </div>
            <div>
              <b>{toplam(top.t)}</b>
              <span>{t("olcumTiklama")}</span>
            </div>
            <div>
              <b>{Math.round(telefonPayi(belgeler, birim || undefined) * 100)}%</b>
              <span>{t("olcumTelefonPayi")}</span>
            </div>
          </div>
        )}
      </Kart>
      {!!belgeler?.length && (
        <>
          <Kart baslik={t("olcumIsiBaslik")} ikon={<Flame size={18} />}>
            <div className="form">
              <div className="satir">
                <label>
                  <select value={isiSayfa || isiSecenekleri[0] || "ana"} onChange={(e) => setIsiSayfa(e.target.value)} aria-label={t("olcumIsiBaslik")} data-olcum-isi-sayfa>
                    {(isiSecenekleri.length ? isiSecenekleri : ["ana"]).map((s) => (
                      <option key={s} value={s}>
                        {sayfaAdi(s)}
                      </option>
                    ))}
                  </select>
                </label>
                <button type="button" className="dugme dugme-birincil" onClick={() => isiAc(isiSayfa || isiSecenekleri[0] || "ana")} data-olcum-isi-ac>
                  <Flame size={16} /> {t("olcumIsiAc")}
                </button>
              </div>
            </div>
          </Kart>
          <Kart baslik={t("olcumSayfalar")}>
            <Cubuklar veri="sayfalar" satirlar={sayfalar.map(([s, n]) => [sayfaAdi(s), n])} />
          </Kart>
          <Kart baslik={t("olcumIsler")}>{isler.length ? <Cubuklar veri="isler" satirlar={isler} /> : <Bos kucuk metin={t("olcumVeriYok")} />}</Kart>
          <Kart baslik={t("olcumSorunlar")}>
            <h3 className="alan-etiket">{t("olcumOlu")}</h3>
            {sinyal("?").length ? <Cubuklar veri="olu" satirlar={sinyal("?")} /> : <Bos kucuk metin="—" />}
            <h3 className="alan-etiket">{t("olcumOfke")}</h3>
            {sinyal("!").length ? <Cubuklar veri="ofke" satirlar={sinyal("!")} /> : <Bos kucuk metin="—" />}
          </Kart>
          <Kart baslik={t("olcumKullanilmayan")}>
            <p className="olcum-acilmayan" data-olcum-acilmayan>
              {acilmayan.map((s) => sayfaAdi(s)).join(" · ") || "—"}
            </p>
          </Kart>
        </>
      )}
    </div>
  );
}

/* Isı katmanının bir sayfadaki tıklamaları (bilesenler/IsiKatmani.tsx kullanıyor). */
export const sayfaIsisi = (belgeler: OlcumBelgesi[], a: IsiAyari, kalip: string) => sayfaTiklari(olcumTopla(belgeler, { birim: a.birim || undefined, cihaz: a.cihaz || undefined }).t, kalip);
