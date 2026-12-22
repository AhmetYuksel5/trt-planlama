import { ct, virgul } from "../../cikti";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Icerik, Pencere, icerikAlani } from "../../bilesenler/Parcalar";
import { useDil } from "../../dil";
import { planNafizeKaydet, planNafizeleriEkle, planNafizeSil } from "../../eylemler";
import { kisiAr, muhabirUnvani } from "../../etiketler";
import { useBen } from "../../oturum";
import { SaatGirdisi } from "../../bilesenler/TarihSaat";
import { disMuhabirMi, ekipAdayi, icMuhabirMi } from "../../yapi";
import { planIcerikDuzenler } from "../../yetki";
import { canliMuhabirleri, kisiBul, nafizeKonuklari, nafizeSunuculari, useVeri, type CanliYayin, type Durum, type Kisi, type NafizeKonugu, type NafizeSunucusu, type NextDayPlan, type PlanNafize } from "../../veri";
import { BelgeSatiri, SatirSeridi } from "../belge/Parcalar";
import { EkleDugmesi, IkonDugme } from "./Bolumler";
import { MuhabirSecici } from "./Formlar";

/*
 * Nafize (kullanıcı): "مباشر"da değil, başlığın gelişmelerinin altında "نافذة"
 * (birden çoksa "نوافذ") başlığıyla. Her bilgi kalın etiketiyle kendi satırında
 * (kullanıcı: belge görünümünde başlıklar kalın, bilgiler alt alta): saat aralığı,
 * mekan, sunucular, konuklar (ad ve sıfat). Metin kurumun çıktısı gibi her dilde
 * Arapça. Özel yayının nafizesi de aynı satırlarla ve aynı sunucu/konuk alanlarıyla.
 */
export const baslikNafizeleri = (plan: NextDayPlan, pbId: string) =>
  (plan.nafizeler ?? []).filter((n) => n.planBaslikId === pbId).sort((a, b) => (a.saat || "99").localeCompare(b.saat || "99"));

type NafizeIcerigi = Pick<PlanNafize, "saat" | "bitis" | "yer" | "sunucular" | "sunucu" | "konuklar" | "muhabirler">;
/** Ekranın okuduğu biçim: eski tek sunucu ve düz ad listesi de buna çevrilir. */
export type NafizeGorunumu = { saat?: string; bitis?: string; yer?: string; sunucular: NafizeSunucusu[]; muhabirler?: string[]; elleMuhabirler?: string[]; konuklar: NafizeKonugu[] };
/* Özel yayın nafizesinin muhabirleri yazıyla: kayıtlılar Arapça adıyla, ardından elle yazılanlar; unvan ikisinin toplamından. */
export const nafizeMuhabirleri = (v: Durum, idler: string[], elle: string[] = []) => {
  const kisiler = idler.map((id) => kisiBul(v, id)).filter((k): k is Kisi => !!k);
  return { unvan: muhabirUnvani([...kisiler, ...elle.map(() => undefined)]), adlar: [...kisiler.map((k) => kisiAr(k)), ...elle] };
};
/* Özel yayının nafizesi (CanliYayin): iptal edilen konuk basılmaz; kalemde konuklar ayrı listede, orada `konuklarla` kapalı. */
export const ozelNafizeGorunumu = (n: CanliYayin, konuklarla = true): NafizeGorunumu => ({
  saat: n.saatGmt,
  bitis: n.bitisGmt,
  yer: n.yer,
  sunucular: n.sunucular ?? [],
  muhabirler: canliMuhabirleri(n),
  elleMuhabirler: n.elleMuhabirler,
  konuklar: konuklarla ? (n.konuklar ?? []).filter((k) => k.durum !== "iptal").map((k) => ({ ad: k.ad, unvan: k.unvan })) : [],
});
export const nafizeGorunumu = (n: NafizeIcerigi): NafizeGorunumu => ({ saat: n.saat, bitis: n.bitis, yer: n.yer, sunucular: nafizeSunuculari(n), muhabirler: n.muhabirler ?? [], konuklar: nafizeKonuklari(n) });

export const sunucuAdi = (v: Durum, s: NafizeSunucusu) => ("ad" in s ? s.ad : kisiAr(kisiBul(v, s.kisiId)) || "?");
export const konukYazisi = (k: NafizeKonugu) => (k.unvan?.trim() ? `${k.ad} - ${k.unvan.trim()}` : k.ad);
export const saatAraligi = (saat?: string, bitis?: string) => {
  const bas = saat ? `${saat}G` : "";
  const bit = bitis ? `${bitis}G` : "";
  return bas && bit ? `${bas} - ${bit}` : bas || (bit ? `TBC - ${bit}` : "TBC");
};

/* Satırlar: saat, mekan, sunucular; tek konuk etiketin yanında, birden çoğu her biri kendi satırında. */
export const nafizeSatirlari = (v: Durum, n: NafizeGorunumu): ReactNode[] => {
  const satirlar: ReactNode[] = [
    <>
      <b>التوقيت:</b> <span data-nafize-saat>{saatAraligi(n.saat, n.bitis)}</span>
    </>,
  ];
  if (n.yer?.trim())
    satirlar.push(
      <>
        <b>المكان:</b> {n.yer}
      </>,
    );
  const sunucular = n.sunucular.map((s) => sunucuAdi(v, s)).filter(Boolean);
  if (sunucular.length)
    satirlar.push(
      <span data-nafize-sunucular>
        <b>{sunucular.length > 1 ? ct("المذيعون:") : ct("المذيع:")}</b> {sunucular.join(virgul())}
      </span>,
    );
  // Muhabirler (kullanıcı: nafizeye birden çok muhabir); unvan çıktıdaki gibi (المراسل، المراسلة، المراسلون).
  const muhabirler = nafizeMuhabirleri(v, n.muhabirler ?? [], n.elleMuhabirler);
  if (muhabirler.adlar.length)
    satirlar.push(
      <span data-nafize-muhabirler>
        <b>{muhabirler.unvan}:</b> {muhabirler.adlar.join(virgul())}
      </span>,
    );
  if (n.konuklar.length === 1)
    satirlar.push(
      <span data-nafize-konuk>
        <b>الضيف:</b> {konukYazisi(n.konuklar[0])}
      </span>,
    );
  else if (n.konuklar.length > 1) {
    satirlar.push(<b>الضيوف:</b>);
    for (const k of n.konuklar) satirlar.push(<span data-nafize-konuk>{konukYazisi(k)}</span>);
  }
  return satirlar;
};

/* Belgede ve çıktıda satırlar <p> (Word ve posta kopyası paragraf ister); klasik ekranda içerik bloğu. */
export function NafizeBilgileri({ satirlar, blok }: { satirlar: ReactNode[]; blok?: boolean }) {
  return (
    <>
      {satirlar.map((x, i) =>
        blok ? (
          <Icerik key={i} blok className="kayit-metin">
            {x}
          </Icerik>
        ) : (
          <p key={i}>{x}</p>
        ),
      )}
    </>
  );
}

export const nafizeBasligi = (sayi: number) => (sayi > 1 ? ct("نوافذ") : ct("نافذة"));

/* --- Sunucu ve konuk alanları: Next Day, Weekly ve özel yayının formu ortak --- */

export type SunucuSatiri = { kisiId: string; ad: string };
export const sunucuSatirlari = (l: NafizeSunucusu[]): SunucuSatiri[] => l.map((s) => ("kisiId" in s ? { kisiId: s.kisiId, ad: "" } : { kisiId: "", ad: s.ad }));
export const sunucularaCevir = (l: SunucuSatiri[]): NafizeSunucusu[] => l.map((x) => (x.kisiId ? { kisiId: x.kisiId } : { ad: x.ad.trim() })).filter((x) => "kisiId" in x || x.ad);

/* Birden çok sunucu (kullanıcı); her biri kayıtlı kişi ya da kayıtta yoksa adı. Seçimde sunucular ve muhabirler (sunucu yerinde muhabir de olur). */
export function SunucuAlanlari({ deger, degistir, ekipSunuculari = [] }: { deger: SunucuSatiri[]; degistir: (l: SunucuSatiri[]) => void; ekipSunuculari?: string[] }) {
  const { t } = useDil();
  const v = useVeri();
  const adSirasi = (a: Kisi, b: Kisi) => kisiAr(a).localeCompare(kisiAr(b), "ar");
  const sunucular = v.kisiler.filter((k) => !k.pasif && !disMuhabirMi(k) && (ekipSunuculari.includes(k.id) || ekipAdayi(k, "sunucu"))).sort(adSirasi);
  const muhabirler = v.kisiler.filter((k) => !k.pasif && !sunucular.includes(k) && (disMuhabirMi(k) || icMuhabirMi(k))).sort(adSirasi);
  const satirlar = deger.length ? deger : [{ kisiId: "", ad: "" }];
  const degis = (i: number, f: Partial<SunucuSatiri>) => degistir(satirlar.map((x, j) => (j === i ? { ...x, ...f } : x)));
  return (
    <fieldset className="nafize-liste" data-nafize-sunucu-alani>
      <legend>{t("nafizeSunucular")}</legend>
      {satirlar.map((x, i) => (
        <div key={i} className="satir nafize-liste-satiri" data-nafize-sunucu-satiri={i}>
          <select className="girdi" value={x.kisiId} onChange={(e) => degis(i, { kisiId: e.target.value, ad: "" })} aria-label={t("nafizeSunucu")} data-nafize-sunucu>
            <option value="">—</option>
            {(
              [
                ["egSunucu", sunucular],
                ["muhabirler", muhabirler],
              ] as const
            ).map(([ad, liste]) =>
              liste.length ? (
                <optgroup key={ad} label={t(ad)}>
                  {liste.map((k) => (
                    <option key={k.id} value={k.id}>
                      {kisiAr(k)}
                    </option>
                  ))}
                </optgroup>
              ) : null,
            )}
          </select>
          {!x.kisiId && <input {...icerikAlani} className="girdi" value={x.ad} onChange={(e) => degis(i, { ad: e.target.value })} placeholder={t("teamsElleAd")} aria-label={t("teamsElleAd")} data-nafize-sunucu-ad />}
          {satirlar.length > 1 && <IkonDugme ikon={<Trash2 size={15} />} etiket={t("cikar")} onClick={() => degistir(satirlar.filter((_, j) => j !== i))} />}
        </div>
      ))}
      <div>
        <button type="button" className="dugme dugme-sade dugme-kucuk" onClick={() => degistir([...satirlar, { kisiId: "", ad: "" }])} data-nafize-sunucu-ekle>
          <Plus size={15} /> {t("nafizeSunucuEkle")}
        </button>
      </div>
    </fieldset>
  );
}

/* Birden çok muhabir (kullanıcı); her satır muhabir seçimi, boş satır kaydedilmez. */
export function MuhabirAlanlari({ deger, degistir }: { deger: string[]; degistir: (l: string[]) => void }) {
  const { t } = useDil();
  const satirlar = deger.length ? deger : [""];
  return (
    <fieldset className="nafize-liste" data-nafize-muhabir-alani>
      <legend>{t("nafizeMuhabirler")}</legend>
      {satirlar.map((x, i) => (
        <div key={i} className="satir nafize-liste-satiri" data-nafize-muhabir-satiri={i}>
          <span data-nafize-muhabir>
            <MuhabirSecici deger={x} degistir={(id) => degistir(satirlar.map((y, j) => (j === i ? id : y)))} bosEtiket="—" />
          </span>
          {satirlar.length > 1 && <IkonDugme ikon={<Trash2 size={15} />} etiket={t("cikar")} onClick={() => degistir(satirlar.filter((_, j) => j !== i))} />}
        </div>
      ))}
      <div>
        <button type="button" className="dugme dugme-sade dugme-kucuk" onClick={() => degistir([...satirlar, ""])} data-nafize-muhabir-ekle>
          <Plus size={15} /> {t("nafizeMuhabirEkle")}
        </button>
      </div>
    </fieldset>
  );
}
/** Formdaki muhabir satırları kayda: boş ve aynı kişi düşer. */
export const muhabirlereCevir = (l: string[]) => [...new Set(l.filter(Boolean))];

/* Birden çok konuk, ad ve sıfat ayrı (kullanıcı). `id` özel yayında konuğun durumunu korumak için taşınır. */
export type KonukSatiri = NafizeKonugu & { id?: string };
export function KonukAlanlari({ deger, degistir }: { deger: KonukSatiri[]; degistir: (l: KonukSatiri[]) => void }) {
  const { t } = useDil();
  const satirlar = deger.length ? deger : [{ ad: "", unvan: "" }];
  const degis = (i: number, f: Partial<KonukSatiri>) => degistir(satirlar.map((x, j) => (j === i ? { ...x, ...f } : x)));
  return (
    <fieldset className="nafize-liste" data-nafize-konuk-alani>
      <legend>{t("nafizeKonuklar")}</legend>
      {satirlar.map((x, i) => (
        <div key={x.id ?? i} className="satir nafize-liste-satiri" data-nafize-konuk-satiri={i}>
          <input {...icerikAlani} className="girdi" value={x.ad} onChange={(e) => degis(i, { ad: e.target.value })} placeholder={t("oyKonukAdi")} aria-label={t("oyKonukAdi")} data-nafize-konuk-ad />
          <input {...icerikAlani} className="girdi" value={x.unvan ?? ""} onChange={(e) => degis(i, { unvan: e.target.value })} placeholder={t("oyUnvan")} aria-label={t("oyUnvan")} data-nafize-konuk-unvan />
          {satirlar.length > 1 && <IkonDugme ikon={<Trash2 size={15} />} etiket={t("cikar")} onClick={() => degistir(satirlar.filter((_, j) => j !== i))} />}
        </div>
      ))}
      <div>
        <button type="button" className="dugme dugme-sade dugme-kucuk" onClick={() => degistir([...satirlar, { ad: "", unvan: "" }])} data-nafize-konuk-ekle>
          <Plus size={15} /> {t("oyKonukEkle")}
        </button>
      </div>
    </fieldset>
  );
}
export const konuklaraCevir = (l: KonukSatiri[]): KonukSatiri[] =>
  l.filter((k) => k.ad.trim()).map((k) => ({ ...(k.id ? { id: k.id } : {}), ad: k.ad.trim(), ...(k.unvan?.trim() ? { unvan: k.unvan.trim() } : {}) }));

/* Başlangıç ve bitiş (GMT). */
export function SaatAraligi({ saat, bitis, degistir, saatEtiketi }: { saat: string; bitis: string; degistir: (f: { saat?: string; bitis?: string }) => void; saatEtiketi?: string }) {
  const { t } = useDil();
  return (
    <>
      <label>
        {saatEtiketi ?? t("nafizeBaslangic")}
        <SaatGirdisi value={saat} onChange={(e) => degistir({ saat: e.target.value })} placeholder="08:00" data-nafize-saat-girdi />
      </label>
      <label>
        {t("nafizeBitis")}
        <SaatGirdisi value={bitis} onChange={(e) => degistir({ bitis: e.target.value })} placeholder="09:00" data-nafize-bitis-girdi />
      </label>
    </>
  );
}

type FormSatiri = { saat: string; bitis: string; yer: string; sunucular: SunucuSatiri[]; muhabirler: string[]; konuklar: KonukSatiri[] };
const bosSatir = (onceki?: FormSatiri): FormSatiri => ({ saat: "", bitis: "", yer: onceki?.yer ?? "", sunucular: onceki?.sunucular ?? [], muhabirler: onceki?.muhabirler ?? [], konuklar: [] });
const satirdan = (n: NafizeIcerigi): FormSatiri => {
  const g = nafizeGorunumu(n);
  return { saat: g.saat ?? "", bitis: g.bitis ?? "", yer: n.yer, sunucular: sunucuSatirlari(g.sunucular), muhabirler: g.muhabirler ?? [], konuklar: g.konuklar };
};

export const YENI_DOSYA = "__yeni";
export type NafizeKaydi = Pick<PlanNafize, "saat" | "bitis" | "yer" | "sunucular" | "konuklar" | "muhabirler">;

/*
 * Yeni nafizede satırlar: bir sunucunun birkaç saatte nafizesi tek formda; yeni satır öncekinin
 * sunucuları ve mekanıyla gelir. Next Day'de başlık planın başlıkları, Weekly'de haftanın dosyaları.
 */
export function NafizeFormu({
  baslik,
  secenekler,
  ilkBaslik,
  baslikSor,
  yeniDosya,
  ekipSunuculari = [],
  mevcut,
  kaydet: kaydetFn,
  kapat,
}: {
  baslik: string;
  secenekler: { id: string; ad: string }[];
  ilkBaslik: string;
  baslikSor: boolean;
  yeniDosya?: boolean;
  ekipSunuculari?: string[];
  mevcut?: NafizeIcerigi;
  kaydet: (baslikId: string, kayitlar: NafizeKaydi[], yeniDosya?: string) => void;
  kapat: () => void;
}) {
  const { t } = useDil();
  const [pbId, setPbId] = useState(ilkBaslik);
  const [yeniAd, setYeniAd] = useState("");
  const [satirlar, setSatirlar] = useState<FormSatiri[]>(mevcut ? [satirdan(mevcut)] : [bosSatir()]);
  const baslikEksik = !pbId || (pbId === YENI_DOSYA && !yeniAd.trim());
  const degis = (i: number, f: Partial<FormSatiri>) => setSatirlar((l) => l.map((x, j) => (j === i ? { ...x, ...f } : x)));
  const kaydet = () => {
    if (baslikEksik) return;
    const kayitlar = satirlar.map((x) => ({
      saat: x.saat || undefined,
      ...(x.bitis ? { bitis: x.bitis } : {}),
      yer: x.yer,
      sunucular: sunucularaCevir(x.sunucular),
      ...(muhabirlereCevir(x.muhabirler).length ? { muhabirler: muhabirlereCevir(x.muhabirler) } : {}),
      konuklar: konuklaraCevir(x.konuklar).map(({ ad, unvan }) => ({ ad, ...(unvan ? { unvan } : {}) })),
    }));
    kaydetFn(pbId === YENI_DOSYA ? "" : pbId, kayitlar, pbId === YENI_DOSYA ? yeniAd.trim() : undefined);
    kapat();
  };
  return (
    <Pencere baslik={baslik} kapat={kapat}>
      <div className="form" data-nafize-formu>
        {baslikSor && (
          <label>
            {t("baslik")}
            <select className="girdi" value={pbId} onChange={(e) => setPbId(e.target.value)} data-nafize-baslik>
              {!secenekler.length && !yeniDosya && <option value="">{t("nafizeBaslikYok")}</option>}
              {yeniDosya && !pbId && <option value="">—</option>}
              {secenekler.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.ad}
                </option>
              ))}
              {yeniDosya && <option value={YENI_DOSYA}>+ {t("yeniDosya")}</option>}
            </select>
          </label>
        )}
        {pbId === YENI_DOSYA && (
          <label>
            {t("yeniDosya")}
            <input {...icerikAlani} className="girdi" value={yeniAd} onChange={(e) => setYeniAd(e.target.value)} data-nafize-yeni-dosya />
          </label>
        )}
        {satirlar.map((x, i) => (
          <div key={i} className="form form-kutu" data-nafize-satir={i}>
            <div className="satir">
              <SaatAraligi saat={x.saat} bitis={x.bitis} degistir={(f) => degis(i, f)} />
              <label>
                {t("yer")}
                <input {...icerikAlani} className="girdi" value={x.yer} onChange={(e) => degis(i, { yer: e.target.value })} placeholder={ct("استوديو 1")} data-nafize-yer />
              </label>
            </div>
            <SunucuAlanlari deger={x.sunucular} degistir={(l) => degis(i, { sunucular: l })} ekipSunuculari={ekipSunuculari} />
            <MuhabirAlanlari deger={x.muhabirler} degistir={(l) => degis(i, { muhabirler: l })} />
            <KonukAlanlari deger={x.konuklar} degistir={(l) => degis(i, { konuklar: l })} />
            {satirlar.length > 1 && (
              <div className="form-alt">
                <IkonDugme ikon={<Trash2 size={15} />} etiket={t("cikar")} onClick={() => setSatirlar((l) => l.filter((_, j) => j !== i))} />
              </div>
            )}
          </div>
        ))}
        {!mevcut && (
          <div>
            <button type="button" className="dugme dugme-ikincil dugme-kucuk" data-nafize-satir-ekle onClick={() => setSatirlar((l) => [...l, bosSatir(l.at(-1))])}>
              <Plus size={15} /> {t("nafizeSatirEkle")}
            </button>
          </div>
        )}
        <div className="form-alt">
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={kapat}>
            {t("iptal")}
          </button>
          <button type="button" className="dugme dugme-kucuk" onClick={kaydet} disabled={baslikEksik} data-nafize-kaydet>
            {t("kaydet")}
          </button>
        </div>
      </div>
    </Pencere>
  );
}


/* Next Day: başlıktan açılınca başlık sorulmaz. */
export function NafizePenceresi({ plan, planBaslikId, mevcut, kapat }: { plan: NextDayPlan; planBaslikId?: string; mevcut?: PlanNafize; kapat: () => void }) {
  const { t } = useDil();
  const v = useVeri();
  const ben = useBen();
  return (
    <NafizeFormu
      baslik={t(mevcut ? "nafizeDuzenle" : "nafizeEkle")}
      secenekler={plan.basliklar.map((b) => ({ id: b.id, ad: v.basliklar.find((x) => x.id === b.baslikId)?.ad ?? "" }))}
      ilkBaslik={mevcut?.planBaslikId ?? planBaslikId ?? plan.basliklar[0]?.id ?? ""}
      baslikSor={!planBaslikId || !!mevcut}
      ekipSunuculari={plan.ekip.filter((u) => u.gorev === "sunucu").map((u) => u.kisiId)}
      mevcut={mevcut}
      kaydet={(pbId, kayitlar) => {
        if (!ben) return;
        if (mevcut) planNafizeKaydet(ben, plan.id, { ...kayitlar[0], planBaslikId: pbId, id: mevcut.id });
        else planNafizeleriEkle(ben, plan.id, kayitlar.map((k) => ({ ...k, planBaslikId: pbId })));
      }}
      kapat={kapat}
    />
  );
}

export function NafizeEkleDugmesi({ plan, planBaslikId }: { plan: NextDayPlan; planBaslikId?: string }) {
  const { t } = useDil();
  const ben = useBen();
  const [acik, setAcik] = useState(false);
  if (!ben || !planIcerikDuzenler(ben, plan)) return null;
  return (
    <span data-nafize-ekle>
      <EkleDugmesi metin={t("nafizeEkle")} onClick={() => setAcik(true)} />
      {acik && <NafizePenceresi plan={plan} planBaslikId={planBaslikId} kapat={() => setAcik(false)} />}
    </span>
  );
}

/* Klasik plan ekranı: başlık kartında gelişmelerin altında. */
export function NafizeListesi({ plan, pbId }: { plan: NextDayPlan; pbId: string }) {
  const { t } = useDil();
  const v = useVeri();
  const ben = useBen();
  const [duzen, setDuzen] = useState<PlanNafize>();
  const liste = baslikNafizeleri(plan, pbId);
  if (!liste.length) return null;
  const yazar = !!ben && planIcerikDuzenler(ben, plan);
  return (
    <div data-nafizeler={pbId}>
      <Icerik blok>
        <b>{nafizeBasligi(liste.length)}</b>
      </Icerik>
      {liste.map((n) => {
        return (
          <div key={n.id} className="kayit" data-nafize={n.id}>
            <div className="kayit-bas">
              <div>
                <NafizeBilgileri blok satirlar={nafizeSatirlari(v, nafizeGorunumu(n))} />
              </div>
              {yazar && (
                <div className="islemler">
                  <IkonDugme ikon={<Pencil size={15} />} etiket={t("duzenle")} onClick={() => setDuzen(n)} />
                  <IkonDugme ikon={<Trash2 size={15} />} etiket={t("sil")} onClick={() => ben && confirm(t("silinsinMi")) && planNafizeSil(ben, plan.id, n.id)} />
                </div>
              )}
            </div>
          </div>
        );
      })}
      {duzen && <NafizePenceresi plan={plan} mevcut={duzen} kapat={() => setDuzen(undefined)} />}
    </div>
  );
}

/* Belge ve çıktı: gelişmelerin altında alt başlık ve satırlar; düzenlerken şerit. */
export function NafizeBelgede({ plan, pbId, duzen }: { plan: NextDayPlan; pbId: string; duzen: boolean }) {
  const { t } = useDil();
  const v = useVeri();
  const ben = useBen();
  const [acik, setAcik] = useState<PlanNafize>();
  const liste = baslikNafizeleri(plan, pbId);
  if (!liste.length) return null;
  const yazar = duzen && !!ben && planIcerikDuzenler(ben, plan);
  return (
    <>
      <p className="alt-baslik" data-nafizeler={pbId}>
        {nafizeBasligi(liste.length)}
      </p>
      {liste.map((n) => {
        return (
          <BelgeSatiri key={n.id} duzen={yazar} serit={<SatirSeridi duzenle={() => setAcik(n)} cikar={() => ben && confirm(t("silinsinMi")) && planNafizeSil(ben, plan.id, n.id)} />}>
            <div className="nafize-bilgileri" data-nafize={n.id}>
              <NafizeBilgileri satirlar={nafizeSatirlari(v, nafizeGorunumu(n))} />
            </div>
          </BelgeSatiri>
        );
      })}
      {acik && <NafizePenceresi plan={plan} mevcut={acik} kapat={() => setAcik(undefined)} />}
    </>
  );
}
