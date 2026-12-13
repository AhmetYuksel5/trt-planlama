import { ct, virgul } from "../cikti";
import { ciktiDili } from "../ornekDili";
import { Check, Pencil, Plus, Trash2, Users, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Bos, Icerik, Pencere, bildir, icerikAlani } from "../bilesenler/Parcalar";
import { useDil, type Anahtar } from "../dil";
import { ozelEkipKaydet } from "../eylemler";
import { kisiAr, sehirAdi, sehirAr } from "../etiketler";
import { kisiBul, useVeri, type Durum, type Kisi, type NafizeSunucusu, type OzelEkipGorevi, type OzelYayin } from "../veri";
import { altindaMi, birimAdi, disMuhabirMi, ekipGorevAdi, ekipGorevListesi, icMuhabirMi } from "../yapi";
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
      <b>{ct(g.gorev)}:</b> {g.kisiler.map((k) => sunucuAdi(v, k)).join(virgul())}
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

/* `taslak`: kutuya yazılmış, "Elle ekle"ye basılmamış ad; Kaydet onu da ekler (kullanıcı: ikinci kişi kabul edilmiyordu). */
type Satir = { id: string; gorev: string; elle: boolean; kisiler: SunucuSatiri[]; yerler: Record<string, string>; taslak?: string };
const satirAnahtari = (k: SunucuSatiri) => (k.kisiId ? `k:${k.kisiId}` : `a:${k.ad.trim()}`);
const DIGER = "__diger";

function EkipPenceresi({ ben, o, kapat }: { ben: Kisi; o: OzelYayin; kapat: () => void }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const hazir = [...new Set([OZEL_MUHABIR_GOREVI, ...ekipGorevListesi().map((id) => ekipGorevAdi(id, ciktiDili()))])];
  const ilk = (g: OzelEkipGorevi): Satir => ({ id: g.id, gorev: g.gorev, elle: !hazir.includes(g.gorev), kisiler: sunucuSatirlari(g.kisiler), yerler: g.yerler ?? {} });
  const [satirlar, setSatirlar] = useState<Satir[]>(o.ekip?.length ? o.ekip.map(ilk) : [{ id: "", gorev: hazir[0] ?? "", elle: !hazir.length, kisiler: [], yerler: {} }]);
  const degis = (i: number, f: Partial<Satir>) => setSatirlar((l) => l.map((x, j) => (j === i ? { ...x, ...f } : x)));
  const kaydet = () => {
    const kisileri = (x: Satir) => {
      const a = x.taslak?.trim();
      return a && !x.kisiler.some((k) => !k.kisiId && k.ad.trim() === a) ? [...x.kisiler, { kisiId: "", ad: a }] : x.kisiler;
    };
    if (ozelEkipKaydet(ben, o.id, satirlar.map((x) => ({ id: x.id, gorev: x.gorev, kisiler: sunucularaCevir(kisileri(x)), yerler: x.yerler })))) bildir(t("bKaydedildi"));
    kapat();
  };
  return (
    <Pencere baslik={t("oyEkip")} kapat={kapat}>
      <div className="form" data-ozel-ekip-formu>
        {satirlar.map((x, i) => {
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
                    <input {...icerikAlani} className="girdi" value={x.gorev} onChange={(e) => degis(i, { gorev: e.target.value })} placeholder={ct("المخرج")} data-ozel-ekip-gorev />
                  </label>
                )}
              </div>
              <fieldset className="nafize-liste">
                <legend>{t("oyEkipKisiler")}</legend>
                {/* Seçilenler arayüz dilinde; kayıtta ve belgede Arapça (sunucuAdi). */}
                {x.kisiler.length > 0 && (
                  <div className="ok-secilenler">
                    {x.kisiler.map((k, j) => {
                      const kisi = k.kisiId ? kisiBul(v, k.kisiId) : undefined;
                      return (
                        <div key={satirAnahtari(k)} className="ok-secili" data-ozel-ekip-secili={k.kisiId || k.ad}>
                          <span className="ok-secili-ad">{kisi ? ad(kisi) : <Icerik>{k.ad}</Icerik>}</span>
                          {/* Muhabirin yayındaki yeri: şehrinden başka yerdeyse (Next Day'deki gibi). */}
                          {x.gorev === OZEL_MUHABIR_GOREVI && (
                            <input
                              {...icerikAlani}
                              className="girdi"
                              value={x.yerler[satirAnahtari(k)] ?? ""}
                              placeholder={sehirAr(kisi?.sehir) || t("yer")}
                              aria-label={t("yer")}
                              onChange={(e) => degis(i, { yerler: { ...x.yerler, [satirAnahtari(k)]: e.target.value } })}
                              data-ozel-ekip-yer={j}
                            />
                          )}
                          <IkonDugme ikon={<X size={15} />} etiket={t("cikar")} onClick={() => degis(i, { kisiler: x.kisiler.filter((_, n) => n !== j) })} />
                        </div>
                      );
                    })}
                  </div>
                )}
                <KisiKutulari secili={x.kisiler} degis={(l) => degis(i, { kisiler: l })} elle={x.taslak ?? ""} setElle={(a) => degis(i, { taslak: a })} />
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

/*
 * Ekibe kişi seçimi (kullanıcı: Next Day'in plan ekibinden ayrı; dış muhabirler, Output, iç muhabirler
 * kutucuk, tıklanınca kişileri ayrıntısıyla; adlar ekranda arayüz dilinde, eklenince kayda ve belgeye
 * Arapçası; ayrıca elle ekle). Kalan haber merkezi "Diğer"de. Seçili kişiye tıklamak çıkarır.
 */
type Kume = "dis" | "output" | "ic" | "diger";
const KUME_ADI: Record<Kume, Anahtar> = { dis: "okDisMuhabirler", output: "okOutput", ic: "okIcMuhabirler", diger: "okDiger" };
function KisiKutulari({ secili, degis, elle, setElle }: { secili: SunucuSatiri[]; degis: (l: SunucuSatiri[]) => void; elle: string; setElle: (a: string) => void }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const [acik, setAcik] = useState<Kume | null>(null);
  const kume = (k: Kisi): Kume => (disMuhabirMi(k) ? "dis" : icMuhabirMi(k) ? "ic" : altindaMi(k.birim, "output") ? "output" : "diger");
  const etkin = v.kisiler.filter((k) => !k.pasif).sort((a, b) => ad(a).localeCompare(ad(b), dil));
  const secildi = (id: string) => secili.some((s) => s.kisiId === id);
  const dokun = (id: string) => degis(secildi(id) ? secili.filter((s) => s.kisiId !== id) : [...secili, { kisiId: id, ad: "" }]);
  const elleEkle = () => {
    const a = elle.trim();
    if (!a) return;
    if (!secili.some((s) => !s.kisiId && s.ad.trim() === a)) degis([...secili, { kisiId: "", ad: a }]);
    setElle("");
  };
  return (
    <div className="ok-kutular-alan">
      <div className="ok-kutular" role="tablist">
        {(Object.keys(KUME_ADI) as Kume[]).map((x) => {
          const n = etkin.filter((k) => kume(k) === x);
          if (!n.length) return null;
          const s = n.filter((k) => secildi(k.id)).length;
          return (
            <button key={x} type="button" role="tab" aria-selected={acik === x} className={`ok-kutu${acik === x ? " acik" : ""}`} onClick={() => setAcik(acik === x ? null : x)} data-ok-kutu={x}>
              <Users size={16} />
              <b>{t(KUME_ADI[x])}</b>
              <small>{s ? `${s} / ${n.length}` : n.length}</small>
            </button>
          );
        })}
      </div>
      {acik && (
        <ul className="ok-kisiler" data-ok-kisiler={acik}>
          {etkin
            .filter((k) => kume(k) === acik)
            .map((k) => (
              <li key={k.id}>
                <button type="button" className={`ok-kisi${secildi(k.id) ? " secili" : ""}`} aria-pressed={secildi(k.id)} onClick={() => dokun(k.id)} data-ok-kisi={k.id}>
                  {secildi(k.id) ? <Check size={15} /> : <Plus size={15} />}
                  <span>
                    <b>{ad(k)}</b>
                    <small>{[sehirAdi(k.sehir, dil), birimAdi(k.birim)].filter(Boolean).join(" · ")}</small>
                  </span>
                </button>
              </li>
            ))}
        </ul>
      )}
      <div className="satir ok-elle">
        <input {...icerikAlani} className="girdi" value={elle} onChange={(e) => setElle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), elleEkle())} placeholder={t("teamsElleAd")} aria-label={t("teamsElleAd")} data-ozel-ekip-kisi-ad />
        <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={elleEkle} disabled={!elle.trim()} data-ozel-ekip-elle>
          <Plus size={15} /> {t("okElleEkle")}
        </button>
      </div>
    </div>
  );
}
