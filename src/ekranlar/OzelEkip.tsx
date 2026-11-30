import { Pencil, Plus, Trash2, Users } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Bos, Icerik, Pencere, bildir, icerikAlani } from "../bilesenler/Parcalar";
import { useDil } from "../dil";
import { ozelEkipKaydet } from "../eylemler";
import { kisiAr, sehirAr } from "../etiketler";
import { kisiBul, useVeri, type Durum, type Kisi, type NafizeSunucusu, type OzelEkipGorevi, type OzelYayin } from "../veri";
import { disMuhabirMi, ekipGorevAdi, ekipGorevListesi } from "../yapi";
import { ozelDuzenler } from "../yetki";
import { FormAlt } from "./nextday/Formlar";
import { IkonDugme } from "./nextday/Bolumler";
import { sunucuAdi, sunucuSatirlari, sunucularaCevir, type SunucuSatiri } from "./nextday/Nafize";

/*
 * Özel yayının ekibi (kullanıcı: özel plana "Ekip ekle"; belgede genel plandan sonra
 * "الفريق" başlığıyla, nafize gibi her görev kalın etiketiyle kendi satırında). Görev
 * serbest Arapça metin; seçimde Plan ekibinin görev adları (منتج تنفيذي…) hazır gelir.
 */

/*
 * Yayını takip edecek muhabirler ekibin bir görevi (kullanıcı: paketi yapan ayrı, yayını takip eden
 * muhabir ayrı; muhabirler kendiliğinden içerikten değil, ekipten eklenir, muhabir tanımında olmayan
 * biri de seçilebilir ve seçilince muhabirler arasında yer alır). Belgede ekipte değil, kendi
 * "المراسلون" bölümünde.
 */
export const OZEL_MUHABIR_GOREVI = "المراسلون";
export const ekipAnahtari = (k: NafizeSunucusu) => ("kisiId" in k ? `k:${k.kisiId}` : `a:${k.ad.trim()}`);
/* Muhabirler, yerleriyle: elle verilen yer (kullanıcı: Next Day'deki gibi değiştirilebilir) ya da kişinin şehri. */
export const ozelEkipMuhabirleri = (o: OzelYayin) =>
  (o.ekip ?? []).filter((g) => g.gorev === OZEL_MUHABIR_GOREVI).flatMap((g) => g.kisiler.map((k) => ({ k, yer: g.yerler?.[ekipAnahtari(k)] })));
/* Belgedeki satır: "yer / ad"; yer elle verilmediyse kayıtlı kişinin şehri. */
export const ozelMuhabirSatiri = (v: Durum, m: { k: NafizeSunucusu; yer?: string }) => {
  const kisi = "kisiId" in m.k ? kisiBul(v, m.k.kisiId) : undefined;
  return [m.yer || (kisi ? sehirAr(kisi.sehir) : ""), kisi ? kisiAr(kisi) : sunucuAdi(v, m.k)].filter(Boolean).join(" / ");
};

/** Belgenin ve Genel bakış'ın satırları: "**المهمة:** ad، ad"; muhabirler kendi bölümünde. */
export const ozelEkipSatirlari = (v: Durum, o: OzelYayin, muhabirlerle = false): ReactNode[] =>
  (o.ekip ?? []).filter((g) => muhabirlerle || g.gorev !== OZEL_MUHABIR_GOREVI).map((g) => (
    <span key={g.id} data-ozel-ekip-gorev={g.id}>
      <b>{g.gorev}:</b> {g.kisiler.map((k) => sunucuAdi(v, k)).join("، ")}
    </span>
  ));

export function OzelEkipKarti({ ben, o }: { ben: Kisi; o: OzelYayin }) {
  const { t } = useDil();
  const v = useVeri();
  const [acik, setAcik] = useState(false);
  const satirlar = ozelEkipSatirlari(v, o, true);
  return (
    <section className="kart" data-ozel-ekip>
      <header className="kart-bas">
        <h2>
          <Users size={18} /> {t("oyEkip")}
        </h2>
        {ozelDuzenler(ben) && (
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => setAcik(true)} data-ozel-ekip-ac>
            {satirlar.length ? <Pencil size={14} /> : <Plus size={14} />} {t(satirlar.length ? "duzenle" : "oyEkipEkle")}
          </button>
        )}
      </header>
      {satirlar.length ? (
        satirlar.map((x, i) => (
          <Icerik key={i} blok className="kayit-metin">
            {x}
          </Icerik>
        ))
      ) : (
        <Bos kucuk metin={t("kayitYok")} />
      )}
      {acik && <EkipPenceresi ben={ben} o={o} kapat={() => setAcik(false)} />}
    </section>
  );
}

type Satir = { id: string; gorev: string; elle: boolean; kisiler: SunucuSatiri[]; yerler: Record<string, string> };
const satirAnahtari = (k: SunucuSatiri) => (k.kisiId ? `k:${k.kisiId}` : `a:${k.ad.trim()}`);
const DIGER = "__diger";

function EkipPenceresi({ ben, o, kapat }: { ben: Kisi; o: OzelYayin; kapat: () => void }) {
  const { t } = useDil();
  const v = useVeri();
  const hazir = [...new Set([OZEL_MUHABIR_GOREVI, ...ekipGorevListesi().map((id) => ekipGorevAdi(id, "ar"))])];
  const ilk = (g: OzelEkipGorevi): Satir => ({ id: g.id, gorev: g.gorev, elle: !hazir.includes(g.gorev), kisiler: sunucuSatirlari(g.kisiler), yerler: g.yerler ?? {} });
  const [satirlar, setSatirlar] = useState<Satir[]>(o.ekip?.length ? o.ekip.map(ilk) : [{ id: "", gorev: hazir[0] ?? "", elle: !hazir.length, kisiler: [], yerler: {} }]);
  const degis = (i: number, f: Partial<Satir>) => setSatirlar((l) => l.map((x, j) => (j === i ? { ...x, ...f } : x)));
  const adSirasi = (a: Kisi, b: Kisi) => kisiAr(a).localeCompare(kisiAr(b), "ar");
  const etkin = v.kisiler.filter((k) => !k.pasif);
  const merkez = etkin.filter((k) => !disMuhabirMi(k)).sort(adSirasi);
  const dis = etkin.filter((k) => disMuhabirMi(k)).sort(adSirasi);
  const kaydet = () => {
    if (ozelEkipKaydet(ben, o.id, satirlar.map((x) => ({ id: x.id, gorev: x.gorev, kisiler: sunucularaCevir(x.kisiler), yerler: x.yerler })))) bildir(t("bKaydedildi"));
    kapat();
  };
  return (
    <Pencere baslik={t("oyEkip")} kapat={kapat}>
      <div className="form" data-ozel-ekip-formu>
        {satirlar.map((x, i) => {
          const kisiler = x.kisiler.length ? x.kisiler : [{ kisiId: "", ad: "" }];
          const kisiDegis = (l: SunucuSatiri[]) => degis(i, { kisiler: l });
          return (
            <div key={i} className="form form-kutu" data-ozel-ekip-satir={i}>
              <div className="satir">
                <label>
                  {t("oyEkipGorev")}
                  <select className="girdi" value={x.elle ? DIGER : x.gorev} onChange={(e) => degis(i, e.target.value === DIGER ? { elle: true, gorev: "" } : { elle: false, gorev: e.target.value })} data-ozel-ekip-gorev-sec>
                    {hazir.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                    <option value={DIGER}>{t("oyEkipDiger")}</option>
                  </select>
                </label>
                {x.elle && (
                  <label>
                    {t("oyEkipGorev")}
                    <input {...icerikAlani} className="girdi" value={x.gorev} onChange={(e) => degis(i, { gorev: e.target.value })} placeholder="المخرج" data-ozel-ekip-gorev />
                  </label>
                )}
              </div>
              <fieldset className="nafize-liste">
                <legend>{t("oyEkipKisiler")}</legend>
                {kisiler.map((k, j) => (
                  <div key={j} className="satir nafize-liste-satiri">
                    <select className="girdi" value={k.kisiId} onChange={(e) => kisiDegis(kisiler.map((y, n) => (n === j ? { kisiId: e.target.value, ad: "" } : y)))} aria-label={t("oyEkipKisiler")} data-ozel-ekip-kisi>
                      <option value="">—</option>
                      {(
                        [
                          ["oyEkipHaberMerkezi", merkez],
                          ["muhabirler", dis],
                        ] as const
                      ).map(([ad, liste]) =>
                        liste.length ? (
                          <optgroup key={ad} label={t(ad)}>
                            {liste.map((p) => (
                              <option key={p.id} value={p.id}>
                                {kisiAr(p)}
                              </option>
                            ))}
                          </optgroup>
                        ) : null,
                      )}
                    </select>
                    {!k.kisiId && <input {...icerikAlani} className="girdi" value={k.ad} onChange={(e) => kisiDegis(kisiler.map((y, n) => (n === j ? { ...y, ad: e.target.value } : y)))} placeholder={t("teamsElleAd")} aria-label={t("teamsElleAd")} data-ozel-ekip-kisi-ad />}
                    {/* Muhabirin yayındaki yeri: şehrinden başka yerdeyse (Next Day'deki gibi). */}
                    {x.gorev === OZEL_MUHABIR_GOREVI && (k.kisiId || k.ad.trim()) && (
                      <input
                        {...icerikAlani}
                        className="girdi"
                        value={x.yerler[satirAnahtari(k)] ?? ""}
                        placeholder={sehirAr(kisiBul(v, k.kisiId)?.sehir) || t("yer")}
                        aria-label={t("yer")}
                        onChange={(e) => degis(i, { yerler: { ...x.yerler, [satirAnahtari(k)]: e.target.value } })}
                        data-ozel-ekip-yer={j}
                      />
                    )}
                    {kisiler.length > 1 && <IkonDugme ikon={<Trash2 size={15} />} etiket={t("cikar")} onClick={() => kisiDegis(kisiler.filter((_, n) => n !== j))} />}
                  </div>
                ))}
                <div>
                  <button type="button" className="dugme dugme-sade dugme-kucuk" onClick={() => kisiDegis([...kisiler, { kisiId: "", ad: "" }])} data-ozel-ekip-kisi-ekle>
                    <Plus size={15} /> {t("oyEkipKisiEkle")}
                  </button>
                </div>
              </fieldset>
              {satirlar.length > 1 && (
                <div className="form-alt">
                  <IkonDugme ikon={<Trash2 size={15} />} etiket={t("cikar")} onClick={() => setSatirlar((l) => l.filter((_, j) => j !== i))} />
                </div>
              )}
            </div>
          );
        })}
        <div>
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => setSatirlar((l) => [...l, { id: "", gorev: hazir[0] ?? "", elle: !hazir.length, kisiler: [], yerler: {} }])} data-ozel-ekip-gorev-ekle>
            <Plus size={15} /> {t("oyEkipGorevEkle")}
          </button>
        </div>
        <FormAlt kapat={kapat} kaydet={kaydet} />
      </div>
    </Pencere>
  );
}
