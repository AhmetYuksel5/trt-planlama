import { useEffect, useState } from "react";
import { Bos, Icerik, Kart, Pencere } from "../bilesenler/Parcalar";
import { saatYaz, tarihYaz, useDil, type Anahtar } from "../dil";
import { ONERI_DURUM_ADI, PAKET_DURUM_ADI } from "../etiketler";
import { GERCEK, firebaseYukle } from "../kip";
import { SISTEM_ONEKI, type KarakutuOlayi } from "../karakutu";
import { kisiBul, useVeri, type Kisi, type Oneri } from "../veri";
import type { KarakutuKaydi } from "../depo/firebase";
import { birimAdi } from "../yapi";

const OLAY_ADI: Record<KarakutuOlayi, Anahtar> = { eklendi: "kkEklendi", degisti: "kkDegisti", silindi: "kkSilindi", hareket: "kkHareket" };

/*
 * Gizli sayfa (#/karakutu, menüde yok): muhabir önerilerinin silinmez kaydı
 * (karakutu.ts). Yalnız tam yönetici, yalnız gerçek kipte. Sunucudan elle
 * okunuyor, dinlenmiyor: bakılmadığı sürece okuma kotası harcanmasın.
 */
export function Karakutu({ ben: _ben }: { ben: Kisi }) {
  const { t, dil, ad } = useDil();
  const v = useVeri();
  const [kisi, setKisi] = useState("");
  const [ara, setAra] = useState("");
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
      // Muhabir seçilince onun önerilerinin kaydı, başka personel seçilince onun yaptığı işlemler.
      const secili = kisiBul(v, kisi);
      const s = await f.karakutuOku({
        oneriId: oneri.trim() || undefined,
        muhabirId: secili?.birim === "muhabir" ? secili.id : undefined,
        kisiId: secili && secili.birim !== "muhabir" ? secili.id : undefined,
        devam: ekle ? devam : undefined,
      });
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
  }, [kisi, oneri]);

  if (!GERCEK)
    return (
      <div className="sayfa">
        <Kart baslik={t("karakutu")}>
          <Bos metin={t("kkYalnizGercek")} />
        </Kart>
      </div>
    );

  /*
   * Personel birimlerine göre gruplu (kullanıcı: bütün adlar tek listede çıkmasın); arama kutusu listeyi
   * adla daraltır. Seçili kişi aramada düşmesin.
   */
  const kucuk = (s: string) => s.toLocaleLowerCase("tr");
  const gruplar = new Map<string, Kisi[]>();
  for (const k of v.kisiler.filter((k) => !k.pasif || k.id === kisi).sort((a, b) => ad(a).localeCompare(ad(b))))
    if (k.id === kisi || !ara.trim() || kucuk(ad(k)).includes(kucuk(ara.trim()))) {
      const b = birimAdi(k.birim) || k.birim;
      gruplar.set(b, [...(gruplar.get(b) ?? []), k]);
    }
  const zaman = (ms: number) => (ms ? `${tarihYaz(new Date(ms).toISOString(), dil, "uzun")} ${saatYaz(new Date(ms).toISOString(), dil)}` : "…");
  const oneriOf = (x: KarakutuKaydi): Partial<Oneri> => {
    try {
      return JSON.parse(x.j) as Partial<Oneri>;
    } catch {
      return {};
    }
  };
  const kisiAdi = (id: string) => ad(kisiBul(v, id)) || id;
  // Sistem işinin satırı (karakutu.ts → sistemIsiyle): "Sistem · işin adı".
  const yapanAdi = (id: string) => (id.startsWith(SISTEM_ONEKI) ? `${t("kkSistem")} · ${id.slice(SISTEM_ONEKI.length)}` : kisiAdi(id));
  // Öneri dışı kayıt (paket, silinen her şey): koleksiyonun adı, bilinmeyende kendisi.
  const TUR: Record<string, Anahtar> = { oneriler: "kkTurOneri", paketler: "kkTurPaket", ozel: "kkTurOzel" };
  const turAdi = (x: KarakutuKaydi) => (!x.a ? t("kkTurOneri") : TUR[x.a] ? t(TUR[x.a]) : x.a);
  /*
   * Kaydın başlığı her zaman metin: kişi gibi kayıtlarda `ad` üç dilli nesne ({ar, en, tr}); ekrana nesne
   * basılınca sayfa çöküyordu (kullanıcı: kara kutu açılmıyor, React #31).
   */
  const yazi = (v: unknown): string => {
    if (typeof v === "string") return v;
    if (v && typeof v === "object") {
      const o = v as Record<string, unknown>;
      const s = o[dil] ?? o.ar ?? o.tr ?? o.en;
      return typeof s === "string" ? s : "";
    }
    return "";
  };
  const basligi = (x: KarakutuKaydi) => {
    const o = oneriOf(x) as Record<string, unknown>;
    return (
      ["paketBasligi", "haberBasligi", "baslik", "ad", "konu"].map((k) => yazi(o[k])).find(Boolean) ||
      (typeof o.metin === "string" ? o.metin.slice(0, 120) : "") ||
      x.b ||
      x.o
    );
  };
  const durumAdi = (x: KarakutuKaydi) => {
    const d = (oneriOf(x) as { durum?: unknown }).durum;
    if (typeof d !== "string" || !d) return "";
    if (x.a === "paketler") return d in PAKET_DURUM_ADI ? t(PAKET_DURUM_ADI[d as keyof typeof PAKET_DURUM_ADI]) : d;
    return ONERI_DURUM_ADI[d as keyof typeof ONERI_DURUM_ADI] ? t(ONERI_DURUM_ADI[d as keyof typeof ONERI_DURUM_ADI]) : "";
  };

  return (
    <div className="sayfa">
      <Kart baslik={t("karakutu")} ek={String(kayitlar.length)}>
        <div className="form"><div className="satir">
          <label>
            {t("kkPersonelAra")}
            <input type="search" value={ara} onChange={(e) => setAra(e.target.value)} dir="auto" data-kk-ara />
          </label>
          <label>
            {t("kkPersonel")}
            <select value={kisi} onChange={(e) => setKisi(e.target.value)} data-kk-kisi>
              <option value="">{t("hepsi")}</option>
              {[...gruplar].sort(([a], [b]) => a.localeCompare(b)).map(([b, l]) => (
                <optgroup key={b} label={b}>
                  {l.map((k) => (
                    <option key={k.id} value={k.id}>
                      {ad(k)}
                    </option>
                  ))}
                </optgroup>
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
                  <th>{t("kkKayit")}</th>
                  <th className="icerik-sutun">{t("baslik")}</th>
                  <th>{t("muhabir")}</th>
                  <th>{t("kkYapan")}</th>
                  <th>{t("durum")}</th>
                  <th>{t("kkHareket")}</th>
                </tr>
              </thead>
              <tbody>
                {kayitlar.map((x) => {
                  return (
                    <tr key={x.id}>
                      <td data-etiket={t("kkZaman")}>{zaman(x.zaman)}</td>
                      <td data-etiket={t("kkOlay")}>{t(OLAY_ADI[x.olay])}</td>
                      <td data-etiket={t("kkKayit")}>{turAdi(x)}</td>
                      <td className="icerik-sutun birincil" data-etiket={t("baslik")}>
                        <button type="button" className="bag" onClick={() => setAcik(x)}>
                          <Icerik blok>{basligi(x)}</Icerik>
                        </button>
                      </td>
                      <td data-etiket={t("muhabir")}>{x.m ? kisiAdi(x.m) : ""}</td>
                      <td data-etiket={t("kkYapan")}>{yapanAdi(x.k)}</td>
                      <td data-etiket={t("durum")}>{durumAdi(x)}</td>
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
            {t("kkYapan")}: {yapanAdi(acik.k)} · {t("kkHesap")}: <code>{acik.u}</code> · {turAdi(acik)}: <code>{acik.b ?? acik.o}</code>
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
