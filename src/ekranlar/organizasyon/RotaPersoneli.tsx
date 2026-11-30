import { Sheet, Save } from "lucide-react";
import { useMemo, useState } from "react";
import { arapcaAdlariTamamla } from "../../arapcaAd";
import { BirimSecenekleri, UnvanSecenekleri } from "../../bilesenler/BirimSecimi";
import { Bos, Pencere, Rozet, bildir } from "../../bilesenler/Parcalar";
import { useDil, type Anahtar } from "../../dil";
import { rotaPersoneliUygula } from "../../eylemler";
import { kartLatinAdi, birimGecerli } from "../../postaKisileri";
import { rotaPersoneli, type RotaPersoneli } from "../../rotaProgrami";
import { useVeri, type BirimId, type GorevId, type Kisi } from "../../veri";
import { birimeUygunUnvan } from "../../yapi";
import { hesapYetkisi } from "../../yetki";

/*
 * Organizasyon › Kişiler › "Rotadan personel" (kullanıcı: haber merkezi personeli rota tablosundan
 * çekilsin; kurallar rotaProgrami.ts → rotaPersoneli). Rotanın son dönemindeki her ad ünvanıyla:
 * kayıtlı kişi, adı tamamlanacak kişi (kayıttaki kısa ad → rotadaki tam ad) ya da yeni kişi (birim ve
 * ünvan rotadaki ünvandan tahmin, satırda değişir). "Seçilenleri kaydet" tek yazış; Arapça adlar sonra
 * yapay zekadan (Ayarlar › Yapay zeka'da açıksa).
 */
type Kume = "yeni" | "tamamlanacak" | "kayitli";
const KUME_ADI: Record<Kume, Anahtar> = { yeni: "pkYeni", tamamlanacak: "rpKumeTamamlanacak", kayitli: "pkKayitli" };
interface Satir extends RotaPersoneli {
  sec: boolean;
  b: BirimId;
  g: GorevId;
}

function RotaPersoneliPenceresi({ ben, kapat }: { ben: Kisi; kapat: () => void }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const ilk = useMemo(
    () =>
      rotaPersoneli(v).map((s): Satir => {
        const b = s.birim ?? "";
        const g = s.gorev ?? "";
        return { ...s, b, g, sec: s.durum === "tamamlanacak" || (s.durum === "yeni" && birimGecerli(b, g)) };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const [satirlar, setSatirlar] = useState<Satir[]>(ilk);
  const kumeler = (["yeni", "tamamlanacak", "kayitli"] as Kume[]).filter((k) => satirlar.some((s) => s.durum === k));
  const [kume, setKume] = useState<Kume>(kumeler[0] ?? "yeni");
  const degistir = (i: number, x: Partial<Satir>) => setSatirlar((l) => l.map((s, j) => (j === i ? { ...s, ...x } : s)));
  const kaydedilecek = satirlar.filter((s) => s.sec && s.durum !== "kayitli" && (s.durum === "tamamlanacak" || birimGecerli(s.b, s.g)));
  const kaydet = () => {
    const r = rotaPersoneliUygula(
      ben,
      kaydedilecek.map((s) => (s.kisiId ? { ad: s.ad, kisiId: s.kisiId } : { ad: s.ad, birim: s.b, gorev: s.g })),
    );
    if (!r) return;
    bildir(t("rpPersonelKaydedildi", { eklenen: r.eklenen, guncellenen: r.guncellenen }));
    if (r.arapca.length) void arapcaAdlariTamamla(ben, r.arapca);
    kapat();
  };
  return (
    <Pencere
      genis
      baslik={t("rpPersonelBaslik")}
      kapat={kapat}
      altBilgi={
        <button type="button" className="dugme" disabled={!kaydedilecek.length} onClick={kaydet} data-rp-kaydet>
          <Save size={16} /> {t("rpPersonelKaydet", { n: kaydedilecek.length })}
        </button>
      }
    >
      {!satirlar.length ? (
        <Bos metin={t("rpPersonelYok")} />
      ) : (
        <div className="form" data-rp-penceresi>
          <div className="sekmeler" role="tablist">
            {kumeler.map((k) => (
              <button key={k} type="button" role="tab" aria-selected={kume === k} className={kume === k ? "acik" : ""} onClick={() => setKume(k)} data-rp-kume={k}>
                {t(KUME_ADI[k])} · {satirlar.filter((s) => s.durum === k).length}
              </button>
            ))}
          </div>
          <div className="tablo-sar">
            <table className="tablo kartli">
              <tbody>
                {satirlar.map((s, i) => {
                  if (s.durum !== kume) return null;
                  const k = s.kisiId ? v.kisiler.find((x) => x.id === s.kisiId) : undefined;
                  const l = k && kartLatinAdi(k, s.ad);
                  return (
                    <tr key={s.ad} data-rp-satir={s.ad} data-rp-durum={s.durum}>
                      <td>
                        {s.durum !== "kayitli" && <input type="checkbox" checked={s.sec} onChange={(e) => degistir(i, { sec: e.target.checked })} aria-label={t("sec")} data-rp-sec />}
                      </td>
                      <td className="birincil">
                        <bdi>{s.ad}</bdi>
                        <small className="sonuk">{[s.unvan, s.grup].filter(Boolean).join(" · ")}</small>
                      </td>
                      <td>
                        {k ? (
                          <>
                            {ad(k)}
                            {l && <small className="sonuk"> → {l}</small>}
                          </>
                        ) : (
                          <Rozet ton="iyi">{t("pkYeni")}</Rozet>
                        )}
                      </td>
                      {s.durum === "yeni" && (
                        <>
                          <td data-etiket={t("birim")}>
                            <select value={s.b} onChange={(e) => degistir(i, { b: e.target.value, g: e.target.value ? birimeUygunUnvan(e.target.value, s.g) : "" })} data-rp-birim>
                              <option value="">{t("pkBirimSec")}</option>
                              <BirimSecenekleri dahil={s.b || undefined} />
                            </select>
                          </td>
                          <td data-etiket={t("orgUnvan")}>
                            <select value={s.g} onChange={(e) => degistir(i, { g: e.target.value })} disabled={!s.b} data-rp-unvan>
                              {s.b ? <UnvanSecenekleri birim={s.b} dahil={s.g || undefined} /> : <option value="">{t("orgUnvan")}</option>}
                            </select>
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Pencere>
  );
}

/* Kişiler sekmesinin başında, "Postadan kişiler"in yanında. */
export function RotaPersoneliDugmesi({ ben }: { ben: Kisi }) {
  const { t } = useDil();
  const v = useVeri();
  const [acik, setAcik] = useState(false);
  if (!hesapYetkisi(ben, "kisiDuzenle") && !hesapYetkisi(ben, "hesapsizKisi")) return null;
  if (!(v.rotaProgramlari ?? []).length) return null;
  return (
    <>
      <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => setAcik(true)} data-rp-ac>
        <Sheet size={14} /> {t("rpPersonelBaslik")}
      </button>
      {acik && <RotaPersoneliPenceresi ben={ben} kapat={() => setAcik(false)} />}
    </>
  );
}
