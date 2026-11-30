import { useEffect, useState } from "react";
import { Bos, Icerik, Kart, Pencere } from "../bilesenler/Parcalar";
import { saatYaz, tarihYaz, useDil, type Anahtar } from "../dil";
import { ONERI_DURUM_ADI } from "../etiketler";
import { GERCEK, firebaseYukle } from "../kip";
import type { KarakutuOlayi } from "../karakutu";
import { kisiBul, useVeri, type Kisi, type Oneri } from "../veri";
import type { KarakutuKaydi } from "../depo/firebase";

const OLAY_ADI: Record<KarakutuOlayi, Anahtar> = { eklendi: "kkEklendi", degisti: "kkDegisti", silindi: "kkSilindi", hareket: "kkHareket" };

/*
 * Gizli sayfa (#/karakutu, menüde yok): muhabir önerilerinin silinmez kaydı
 * (karakutu.ts). Yalnız tam yönetici, yalnız gerçek kipte. Sunucudan elle
 * okunuyor, dinlenmiyor: bakılmadığı sürece okuma kotası harcanmasın.
 */
export function Karakutu({ ben: _ben }: { ben: Kisi }) {
  const { t, dil, ad } = useDil();
  const v = useVeri();
  const [muhabir, setMuhabir] = useState("");
  const [oneri, setOneri] = useState("");
  const [kayitlar, setKayitlar] = useState<KarakutuKaydi[]>([]);
  const [devam, setDevam] = useState<unknown>(null);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState("");
  const [acik, setAcik] = useState<KarakutuKaydi | null>(null);

  const oku = async (ekle: boolean) => {
    setYukleniyor(true);
    setHata("");
    try {
      const f = await firebaseYukle();
      const s = await f.karakutuOku({ oneriId: oneri.trim() || undefined, muhabirId: muhabir || undefined, devam: ekle ? devam : undefined });
      setKayitlar(ekle ? [...kayitlar, ...s.kayitlar] : s.kayitlar);
      setDevam(s.devam);
    } catch (e) {
      console.error(e);
      setHata(String((e as { code?: string })?.code ?? e));
    } finally {
      setYukleniyor(false);
    }
  };
  useEffect(() => {
    if (GERCEK) void oku(false);
    // Süzgeç değişince baştan.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [muhabir, oneri]);

  if (!GERCEK)
    return (
      <div className="sayfa">
        <Kart baslik={t("karakutu")}>
          <Bos metin={t("kkYalnizGercek")} />
        </Kart>
      </div>
    );

  const muhabirler = v.kisiler.filter((k) => k.birim === "muhabir").sort((a, b) => ad(a).localeCompare(ad(b)));
  const zaman = (ms: number) => (ms ? `${tarihYaz(new Date(ms).toISOString(), dil, "uzun")} ${saatYaz(new Date(ms).toISOString(), dil)}` : "…");
  const oneriOf = (x: KarakutuKaydi): Partial<Oneri> => {
    try {
      return JSON.parse(x.j) as Partial<Oneri>;
    } catch {
      return {};
    }
  };
  const kisiAdi = (id: string) => ad(kisiBul(v, id)) || id;

  return (
    <div className="sayfa">
      <Kart baslik={t("karakutu")} ek={String(kayitlar.length)}>
        <div className="form"><div className="satir">
          <label>
            {t("muhabir")}
            <select value={muhabir} onChange={(e) => setMuhabir(e.target.value)}>
              <option value="">{t("hepsi")}</option>
              {muhabirler.map((k) => (
                <option key={k.id} value={k.id}>
                  {ad(k)}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("kkOneriKimligi")}
            <input value={oneri} onChange={(e) => setOneri(e.target.value)} dir="ltr" />
          </label>
        </div></div>
        {hata && <p className="uyari">{hata}</p>}
        {kayitlar.length === 0 ? (
          <Bos metin={yukleniyor ? t("yukleniyor") : t("kayitYok")} />
        ) : (
          <div className="tablo-sar">
            <table className="tablo kartli">
              <thead>
                <tr>
                  <th>{t("kkZaman")}</th>
                  <th>{t("kkOlay")}</th>
                  <th className="icerik-sutun">{t("baslik")}</th>
                  <th>{t("muhabir")}</th>
                  <th>{t("kkYapan")}</th>
                  <th>{t("durum")}</th>
                  <th>{t("kkHareket")}</th>
                </tr>
              </thead>
              <tbody>
                {kayitlar.map((x) => {
                  const o = oneriOf(x);
                  return (
                    <tr key={x.id}>
                      <td data-etiket={t("kkZaman")}>{zaman(x.zaman)}</td>
                      <td data-etiket={t("kkOlay")}>{t(OLAY_ADI[x.olay])}</td>
                      <td className="icerik-sutun birincil" data-etiket={t("baslik")}>
                        <button type="button" className="bag" onClick={() => setAcik(x)}>
                          <Icerik blok>{o.paketBasligi || o.haberBasligi || x.o}</Icerik>
                        </button>
                      </td>
                      <td data-etiket={t("muhabir")}>{kisiAdi(x.m)}</td>
                      <td data-etiket={t("kkYapan")}>{kisiAdi(x.k)}</td>
                      <td data-etiket={t("durum")}>{o.durum && ONERI_DURUM_ADI[o.durum] ? t(ONERI_DURUM_ADI[o.durum]) : ""}</td>
                      <td data-etiket={t("kkHareket")}>
                        <code>{x.h}</code>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {!!devam && (
          <button type="button" className="dugme" disabled={yukleniyor} onClick={() => void oku(true)}>
            {t("kkDahaFazla")}
          </button>
        )}
      </Kart>
      {acik && (
        <Pencere baslik={`${t(OLAY_ADI[acik.olay])} · ${zaman(acik.zaman)}`} kapat={() => setAcik(null)} genis>
          <p>
            {t("kkYapan")}: {kisiAdi(acik.k)} · {t("kkHesap")}: <code>{acik.u}</code> · {t("kkOneriKimligi")}: <code>{acik.o}</code>
          </p>
          <pre className="karakutu-json" dir="ltr">
            {(() => {
              try {
                return JSON.stringify(JSON.parse(acik.j), null, 2);
              } catch {
                return acik.j;
              }
            })()}
          </pre>
        </Pencere>
      )}
    </div>
  );
}
