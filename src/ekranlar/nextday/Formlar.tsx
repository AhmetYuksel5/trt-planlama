import { ct } from "../../cikti";
import { ciktiDili } from "../../ornekDili";
import { SaatGirdisi, TarihGirdisi } from "../../bilesenler/TarihSaat";
import { YzKisalt } from "../../bilesenler/YzKisalt";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useTelefon } from "../takvim/ortak";
import { kesinlesenPostasi } from "../../bilesenler/GorevlendirmeKarti";
import { Icerik, Pencere, TbcKutusu, bildir, icerikAlani } from "../../bilesenler/Parcalar";
import { Lightbulb, Plus } from "lucide-react";
import { metin, tarihYaz, useDil } from "../../dil";
import { canliKaydet, gelismeKaydet, hareketEkibiKaydet, hareketEkibiSil, oneriPaketsizGirer, oneriPlanaEkle, paketKaydet, formNotuKimligi } from "../../eylemler";
import { gelismeOneriAdaylari, oneriPaketBasligi } from "../../oneriPlanlari";
import { BICIM_ADI, BIRIM_ADI, HAREKET_TURU_ADI, TUR_ADI, sehirAdi, sehirAr, sehirListesi, sehirUlkesi, ulkeAdi } from "../../etiketler";
import { EkipSatirDuzeni, bosEkipSatiri, ekipHazirGorevler, ekipSatiriAc, ekipSatiriKisileri, type EkipSatiri } from "../OzelEkip";
import type { SunucuSatiri } from "./Nafize";
import { useBen } from "../../oturum";
import { bugun, girdidenIso, gunEkle, saatCoz, yerelGirdi, zaman } from "../../tarih";
import {
  BICIMLER,
  TAKIP_BICIMI,
  type OneriBicimi,
  HAREKET_TURLERI,
  SECILEN_HAREKET_TURLERI,
  SECILEN_TURLER,
  kisiBul,
  muhabirler,
  useVeri,
  type Bicim,
  type CanliYayin,
  type Gelisme,
  type TeamUyesi,
  type ProgramSatiri,
  type Gorevlendirme,
  type HareketTuru,
  type IcerikTuru,
  type Kisi,
  type NextDayPlan,
  type Oneri,
  type Paket,
  type Sehir,
  type Ulke,
  ULKELER,
  gelismeMuhabirleri,
} from "../../veri";
import { birimAdiDilde, disMuhabirMi, icMuhabirMi } from "../../yapi";
import { hareketDuzenleyebilir, yapabilir } from "../../yetki";

/*
 * Plan ekranının küçük formları. Promptun istediği gibi kısa: yalnız
 * belgedeki alanlar var, kaydet ve iptal hep aynı yerde. İçerik alanları
 * her arayüz dilinde sağdan sola ve örnekleri Arapça; yazılan metin
 * denetlenmiyor, Latin harfli özel isim serbest.
 */

/*
 * Telefonda satır içi formlar (mobil denetim M-10): gelişme ve PKG formu 10–12
 * alanlıydı, asıl alan dördüncü sıradaydı, Kaydet ~950 piksel aşağıdaydı.
 * Telefonda asıl alanlar önde, isteğe bağlılar bu katlı bölümde; masaüstünde
 * katlanmaz, alanlar yerinde. Doldurulmuş isteğe bağlı alan varsa açık gelir:
 * düzenlenen kayıtta bilgi gizli kalmasın.
 */
export function FormAyrintilari({ telefon, acik, children }: { telefon: boolean; acik: boolean; children: ReactNode }) {
  const { t } = useDil();
  if (!telefon) return <>{children}</>;
  return (
    <details className="form-ayrintilari" open={acik} data-form-ayrintilari>
      <summary>{t("digerAyrintilar")}</summary>
      <div className="form">{children}</div>
    </details>
  );
}

/* Telefonda açılan form ekrana kayar: başlık kartının altında açılıp görünmeden kalıyordu. Pencerede gerek yok. */
function useFormaKay(telefon: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const e = ref.current;
    if (telefon && e && !e.closest("dialog")) e.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [telefon]);
  return ref;
}

export function FormAlt({ kapat, kaydet, devre = false, kaydetMetni }: { kapat: () => void; kaydet: () => void; devre?: boolean; kaydetMetni?: string }) {
  const { t } = useDil();
  return (
    <div className="form-alt">
      <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={kapat}>
        {t("iptal")}
      </button>
      <button type="button" className="dugme dugme-kucuk" onClick={kaydet} disabled={devre}>
        {kaydetMetni ?? t("kaydet")}
      </button>
    </div>
  );
}

/** Haber türü seçici: adı terim, tanımı seçenek metninde. */
export function BicimSecici({ deger, degistir, secenekler = BICIMLER }: { deger: Bicim; degistir: (b: Bicim) => void; secenekler?: readonly Bicim[] }) {
  const { t } = useDil();
  return (
    <select value={deger} onChange={(e) => degistir(e.target.value as Bicim)} data-paket-bicim>
      {secenekler.map((b) => (
        <option key={b} value={b}>
          {t(BICIM_ADI(b))}
        </option>
      ))}
    </select>
  );
}

/** Öneride haber türü: biçimler ve en sonda ayrık "Takip" (paket değil, muhabirin takibine de giriyor). */
export function OneriBicimSecici({ deger, degistir, takipli = true }: { deger: OneriBicimi; degistir: (b: OneriBicimi) => void; takipli?: boolean }) {
  const { t } = useDil();
  return (
    <select value={deger} onChange={(e) => degistir(e.target.value as OneriBicimi)} data-oneri-bicim>
      {BICIMLER.map((b) => (
        <option key={b} value={b}>
          {t(BICIM_ADI(b))}
        </option>
      ))}
      {takipli && <option disabled>──────</option>}
      {takipli && <option value={TAKIP_BICIMI}>{t(BICIM_ADI(TAKIP_BICIMI))}</option>}
    </select>
  );
}

/**
 * Muhabir seçici: ad ve şehir, alfabetik. Plan ve paket işlerinde (`ic`)
 * haber merkezinin muhabirleri de ayrı grupta (ünvanı Organizasyon'da
 * "muhabir seçimlerinde" işaretli); öneri akışında yalnız dış muhabirler,
 * çünkü öneriyi muhabir kendi ekranından gönderiyor ve yanıtlıyor.
 */
/*
 * `output`: Output birimindeki kişiler (prodüksiyon) de seçilir, adının yanında "Output"
 * (kullanıcı: özel yayına içerik eklerken Output'un prodüksiyonları da muhabir listesinde olsun).
 */
/* `elle`: verilirse sonda "Elle yaz" seçeneği, değeri bu (listede olmayan muhabir). */
/*
 * `diger`: sonda "Diğer personel…" (kullanıcı: paket görevini haber merkezindeki herhangi birine de
 * verebileyim). Seçilince aynı kutu birimlere göre gruplu bütün personele döner; ayrı ikinci kutu
 * yerine aynı kutu, satır düzeni ve telefon genişliği bozulmasın. Muhabir olmayan biri seçiliyse
 * kutu o listede açılır ki seçili ad görünsün. Plan ve paket işlerinde (`ic`) varsayılan açık.
 */
/*
 * `inhouse`: sonda "In-house" (kullanıcı: Planlama görevlendirmiyor, Output organize ediyor); seçilince değer
 * INHOUSE_SECIMI, formu kişisiz pakete çevirir (Paket.inhouse).
 */
const DIGER_PERSONEL = "__diger_personel";
const MUHABIRLERE_DON = "__muhabirlere_don";
export const INHOUSE_SECIMI = "__inhouse";
/* `tbc`: "TBC (muhabir belli değil)" seçeneği (kullanıcı: muhabirin belli olmadığı listeden seçilsin; TBC kutusu paketin). */
export const TBC_SECIMI = "__tbc";
export function MuhabirSecici({ deger, degistir, bosEtiket, ic = true, output = false, elle, diger = ic, inhouse = false, tbc = false }: { deger: string; degistir: (id: string) => void; bosEtiket?: string; ic?: boolean; output?: boolean; elle?: string; diger?: boolean; inhouse?: boolean; tbc?: boolean }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const sirali = (l: Kisi[]) => [...l].sort((a, b) => ad(a).localeCompare(ad(b)));
  const dis = sirali(muhabirler(v));
  const icler = ic ? sirali(v.kisiler.filter((k) => !k.pasif && icMuhabirMi(k))) : [];
  const outputlar = output ? sirali(v.kisiler.filter((k) => !k.pasif && k.birim === "output" && !icler.includes(k))) : [];
  const listede = new Set([...dis, ...icler, ...outputlar].map((k) => k.id));
  const digerler = diger ? sirali(v.kisiler.filter((k) => !k.pasif && k.birim !== "muhabir" && !listede.has(k.id))) : [];
  const [digerAcik, setDigerAcik] = useState(false);
  const kutu = useRef<HTMLSelectElement>(null);
  const digerde = digerler.length > 0 && (digerAcik || digerler.some((k) => k.id === deger));
  // Kutu personel listesine dönünce liste kendiliğinden açılsın; ikinci kez tıklatmasın.
  useEffect(() => {
    if (!digerAcik) return;
    try {
      kutu.current?.focus();
      kutu.current?.showPicker?.();
    } catch {
      /* showPicker kullanıcı hareketi ister; olmazsa kutu odakta kalır */
    }
  }, [digerAcik]);
  if (digerde) {
    const gruplar = new Map<string, Kisi[]>();
    for (const k of digerler) gruplar.set(k.birim, [...(gruplar.get(k.birim) ?? []), k]);
    const adli = [...gruplar].map(([b, l]) => [birimAdiDilde(b, dil), l] as const).sort((a, b) => a[0].localeCompare(b[0]));
    return (
      <select
        ref={kutu}
        value={digerler.some((k) => k.id === deger) ? deger : ""}
        onChange={(e) => {
          if (e.target.value === MUHABIRLERE_DON) {
            setDigerAcik(false);
            if (digerler.some((k) => k.id === deger)) degistir("");
            return;
          }
          degistir(e.target.value);
        }}
        data-diger-personel-kutusu
      >
        <option value="">{t("digerPersonelSec")}</option>
        <option value={MUHABIRLERE_DON} data-muhabirlere-don>
          {t("muhabirlereDon")}
        </option>
        {adli.map(([b, l]) => (
          <optgroup key={b} label={b}>
            {l.map((k) => (
              <option key={k.id} value={k.id}>
                {ad(k)}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    );
  }
  const secenek = (k: Kisi) => (
    <option key={k.id} value={k.id}>
      {ad(k)} · {sehirAdi(k.sehir)}
    </option>
  );
  const outputSecenegi = (k: Kisi) => (
    <option key={k.id} value={k.id} data-output-kisi>
      {ad(k)} · {t(BIRIM_ADI.output)}
    </option>
  );
  return (
    <select
      ref={kutu}
      value={deger}
      onChange={(e) => {
        if (e.target.value === DIGER_PERSONEL) setDigerAcik(true);
        else degistir(e.target.value);
      }}
    >
      <option value="">{bosEtiket ?? t("seciniz")}</option>
      {tbc && (
        <option value={TBC_SECIMI} data-tbc-secenek>
          {t("tbcSecenek")}
        </option>
      )}
      {icler.length || outputlar.length ? (
        <>
          <optgroup label={t("orgKokDis")}>{dis.map(secenek)}</optgroup>
          {icler.length > 0 && <optgroup label={t("icMuhabirler")}>{icler.map(secenek)}</optgroup>}
          {outputlar.length > 0 && <optgroup label={t(BIRIM_ADI.output)}>{outputlar.map(outputSecenegi)}</optgroup>}
        </>
      ) : (
        dis.map(secenek)
      )}
      {elle && (
        <option value={elle} data-muhabir-elle-secenek>
          {t("nkMuhabirElle")}
        </option>
      )}
      {inhouse && (
        <option value={INHOUSE_SECIMI} data-inhouse-secenek>
          {t("inhouseSecenek")}
        </option>
      )}
      {digerler.length > 0 && (
        <option value={DIGER_PERSONEL} data-diger-personel>
          {t("digerPersonel")}
        </option>
      )}
    </select>
  );
}

/* `sonra`: belgede "altına ekle" denen satır; yeni kayıt onun arkasına giriyor. */
export function GelismeFormu({ plan, planBaslikId, mevcut, sonra, kapat }: { plan: NextDayPlan; planBaslikId?: string; mevcut?: Gelisme; sonra?: string; kapat: () => void }) {
  const ben = useBen();
  const [f, setF] = useState<GelismeFormAlanlari>({
    yer: mevcut?.yer ?? "",
    metin: mevcut?.metin ?? "",
    onerenId: mevcut?.onerenId ?? "",
    // Gün varsayılan olarak ertesi gün (kullanıcı: Next Day'de ertesi günün planı yapılır): yarının planında
    // planın günü, bugünün ya da geçmiş günün planında yarın. Saat isteğe bağlı, ayrı alanda.
    tarih: mevcut ? yerelGirdi(mevcut.tarih).slice(0, 10) : plan.tarih > bugun() ? plan.tarih : gunEkle(bugun(), 1),
    saat: mevcut?.saat ?? "",
    ulaySot: !!mevcut?.ulaySot,
    inhouse: !!mevcut?.inhouse,
    muhabirler: mevcut ? gelismeMuhabirleri(mevcut) : [],
    teams: mevcut?.teams ?? [],
    not: mevcut?.not ?? "",
    schedule: !!mevcut?.program?.length,
    program: mevcut?.program?.length ? mevcut.program : [{ saat: "", olay: "" }],
  });
  const program = f.schedule ? f.program.map((x) => ({ saat: x.saat, olay: x.olay.trim() })).filter((x) => x.olay) : [];
  const kaydet = () => {
    if (!ben || !f.metin.trim()) return;
    gelismeKaydet(ben, {
      id: mevcut?.id,
      planId: plan.id,
      planBaslikId,
      yer: f.yer.trim() || undefined,
      metin: f.metin.trim(),
      // Kaynak formdan kalktı (kullanıcı: kullanılmıyor); eski kayıttaki veride kalır, görünmez.
      kaynakTuru: mevcut?.kaynakTuru ?? "diger",
      kaynakAdi: mevcut?.kaynakAdi ?? "",
      tarih: f.tarih ? new Date(`${f.tarih}T00:00`).toISOString() : "",
      saat: f.saat || undefined,
      ulaySot: f.ulaySot || undefined,
      inhouse: f.inhouse || undefined,
      onerenId: f.onerenId || undefined,
      oneriId: mevcut?.oneriId,
      muhabirler: f.muhabirler.length ? f.muhabirler.map((m) => (m.yer?.trim() ? { kisiId: m.kisiId, yer: m.yer.trim() } : { kisiId: m.kisiId })) : undefined,
      teams: f.teams.length ? f.teams : undefined,
      not: f.not.trim() || undefined,
      program: program.length ? program : undefined,
    }, sonra);
    kapat();
  };
  return (
    <GelismeAlanlari
      f={f}
      degistir={(g) => setF((x) => ({ ...x, ...g }))}
      ust={!mevcut && planBaslikId ? <OneridenAl plan={plan} planBaslikId={planBaslikId} eklendi={kapat} /> : undefined}
      kapat={kapat}
      kaydet={kaydet}
      devre={!f.metin.trim()}
    />
  );
}

/*
 * Gelişme formunun alanları: Next Day'in gelişmesi ve Weekly'nin gün gün gelişmesi aynı formu çiziyor
 * (kullanıcı: ikisi tamamen aynı olsun; ayrı yazılmış iki form her değişiklikte ayrışıyordu). Kayıt çağıranda.
 */
export interface GelismeFormAlanlari {
  yer: string;
  metin: string;
  onerenId: string;
  tarih: string;
  saat: string;
  ulaySot: boolean;
  inhouse: boolean;
  muhabirler: { kisiId: string; yer?: string }[];
  teams: Team[];
  not: string;
  schedule: boolean;
  program: ProgramSatiri[];
}
export function GelismeAlanlari({
  f,
  degistir,
  bas,
  ust,
  tarihAlani,
  notAlani,
  ek,
  tbc,
  kapat,
  kaydet,
  devre,
}: {
  f: GelismeFormAlanlari;
  degistir: (g: Partial<GelismeFormAlanlari>) => void;
  /** Weekly'de kart dışından açılan formun gün, dosya ve PKG seçimi. */
  bas?: ReactNode;
  ust?: ReactNode;
  /** Weekly'de tarih haftanın günlerinden seçilir. */
  tarihAlani?: ReactNode;
  notAlani?: ReactNode;
  ek?: ReactNode;
  /** Weekly'nin "muhabir belli değil" kalmış kalemi: seçici TBC'yi gösterir, kaldırılabilir. */
  tbc?: { secili: boolean; degistir: (x: boolean) => void };
  kapat: () => void;
  kaydet: () => void;
  devre: boolean;
}) {
  const { t, ad } = useDil();
  const v = useVeri();
  const telefon = useTelefon();
  const ref = useFormaKay(telefon);
  const yerAlani = (
    <label>
      {t("yer")}
      <input {...icerikAlani} value={f.yer} onChange={(e) => degistir({ yer: e.target.value })} placeholder={metin("yerIpucu", ciktiDili())} />
    </label>
  );
  const metinAlani = (
    <>
      <label>
        {t("gelismeMetni")}
        <textarea {...icerikAlani} value={f.metin} onChange={(e) => degistir({ metin: e.target.value })} data-gelisme-metni />
      </label>
      <YzKisalt metin={f.metin} degistir={(m) => degistir({ metin: m })} />
    </>
  );
  return (
    <div className="form form-kutu" ref={ref}>
      {bas}
      {ust && <div className="form-ust-uc">{ust}</div>}
      {telefon ? (
        <>
          {metinAlani}
          {yerAlani}
        </>
      ) : (
        <>
          {yerAlani}
          {metinAlani}
        </>
      )}
      <FormAyrintilari telefon={telefon} acik={!!(f.onerenId || f.muhabirler.length || f.teams.length || f.schedule || f.not)}>
      <div className="satir">
        <label>
          {t("tarih")}
          {tarihAlani ?? <TarihGirdisi value={f.tarih} onChange={(e) => degistir({ tarih: e.target.value })} data-gelisme-tarih />}
        </label>
        <label>
          {t("saat")}
          <SaatGirdisi value={f.saat} onChange={(e) => degistir({ saat: e.target.value })} data-gelisme-saat />
        </label>
        <label className="onay-satiri">
          <input type="checkbox" checked={f.ulaySot} onChange={(e) => degistir({ ulaySot: e.target.checked })} data-gelisme-ulaysot /> {t("bc_ulaySot")}
        </label>
        <label className="onay-satiri">
          <input type="checkbox" checked={f.inhouse} onChange={(e) => degistir({ inhouse: e.target.checked })} data-gelisme-inhouse /> {t("gelismeInhouse")}
        </label>
        <label>
          {t("onerenMuhabir")}
          <MuhabirSecici deger={f.onerenId} degistir={(id) => degistir({ onerenId: id })} bosEtiket={t("yok")} ic={false} />
        </label>
      </div>
      <div className="form">
        <span>{t("gelismeMuhabirleri")}</span>
        {f.muhabirler.length > 0 && (
          <div className="form" data-gelisme-muhabirleri>
            {f.muhabirler.map((m) => (
              <div key={m.kisiId} className="satir">
                <span>{ad(kisiBul(v, m.kisiId))}</span>
                {/* Muhabirin o günkü yeri: şehrinden başka yerdeyse burada yazılıyor. */}
                <input
                  {...icerikAlani}
                  value={m.yer ?? ""}
                  placeholder={sehirAr(kisiBul(v, m.kisiId)?.sehir)}
                  aria-label={t("yer")}
                  onChange={(e) => degistir({ muhabirler: f.muhabirler.map((y) => (y.kisiId === m.kisiId ? { ...y, yer: e.target.value } : y)) })}
                />
                <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => degistir({ muhabirler: f.muhabirler.filter((y) => y.kisiId !== m.kisiId) })} title={t("cikar")} aria-label={t("cikar")}>
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
        <MuhabirSecici
          tbc={!!tbc && !f.muhabirler.length}
          deger={tbc?.secili && !f.muhabirler.length ? TBC_SECIMI : ""}
          degistir={(id) => {
            if (id === TBC_SECIMI || (!id && tbc)) tbc?.degistir(!!id);
            else if (id && !f.muhabirler.some((y) => y.kisiId === id)) degistir({ muhabirler: [...f.muhabirler, { kisiId: id }] });
          }}
          bosEtiket={t("muhabirAta")}
        />
      </div>
      <TeamsAlani teams={f.teams} degistir={(teams) => degistir({ teams })} />
      {/* Weekly kaleminden gelen sarı not (aylık olayın konuk, grafik, kategori…); yeni gelişmede de yazılabilir. */}
      <label>
        {t("kalemNotu")}
        {notAlani ?? <textarea {...icerikAlani} value={f.not} onChange={(e) => degistir({ not: e.target.value })} data-gelisme-not-alani />}
      </label>
      <ScheduleAlani acik={f.schedule} program={f.program} degistir={(schedule, program) => degistir({ schedule, program })} />
      </FormAyrintilari>
      {ek}
      <FormAlt kapat={kapat} kaydet={kaydet} devre={devre} />
    </div>
  );
}

/*
 * Gelişmenin Teams'i ve Schedule'u (Next Day gelişme formu ve Weekly kalem formu ortak;
 * kullanıcı: Weekly'nin gün gündemi Next Day'in başlık altıyla birebir aynı yetenekte olsun).
 */
export type Team = TeamUyesi;
/* Görev önerileri: çıktıda aynı yazılsın diye önce kayıtlarda kullanılanlar, sonra yaygın olanlar (içerik, Arapça). */
const teamGorevleri = () => [ct("مصور"), ct("مونتاج"), ct("منتج"), ct("مترجم")];
export function TeamsAlani({ teams, degistir }: { teams: Team[]; degistir: (t: Team[]) => void }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const [teamAd, setTeamAd] = useState("");
  const [gorev, setGorev] = useState("");
  const listeId = useId();
  const kullanilan = [...v.gelismeler.flatMap((g) => g.teams ?? []), ...v.haftalik.flatMap((h) => h.kalemler.flatMap((k) => k.teams ?? []))]
    .map((x) => x.gorev?.trim())
    .filter((x): x is string => !!x);
  const oneriler = [...new Set([...kullanilan, ...teamGorevleri()])];
  const ekle = (x: { kisiId: string } | { ad: string }) => {
    degistir([...teams, { ...x, ...(gorev.trim() && { gorev: gorev.trim() }) }]);
    setGorev("");
  };
  return (
    // Teams (kullanıcı): görevi elle yazılır; kişi kayıtlı personelden seçilir, kayıtta yoksa adı elle yazılır.
    <div className="form" data-gelisme-teams-formu>
      <span>{t("gelismeTeams")}</span>
      {teams.map((x, i) => (
        <div key={i} className="satir" data-teams-uye>
          <span>
            {x.gorev && <Icerik>{x.gorev}: </Icerik>}
            {"ad" in x ? <Icerik>{x.ad}</Icerik> : ad(kisiBul(v, x.kisiId))}
          </span>
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => degistir(teams.filter((_, j) => j !== i))} title={t("cikar")} aria-label={t("cikar")}>
            ×
          </button>
        </div>
      ))}
      <div className="satir">
        <input {...icerikAlani} list={listeId} data-teams-gorev value={gorev} aria-label={t("teamsGorev")} placeholder={t("teamsGorev")} onChange={(e) => setGorev(e.target.value)} />
        <datalist id={listeId}>
          {oneriler.map((x) => (
            <option key={x} value={x} />
          ))}
        </datalist>
        <select
          value=""
          data-teams-sec
          aria-label={t("teamsKisiSec")}
          onChange={(e) => {
            const id = e.target.value;
            if (id) ekle({ kisiId: id });
          }}
        >
          <option value="">{t("teamsKisiSec")}</option>
          {v.kisiler
            .filter((k) => !k.pasif && !disMuhabirMi(k) && !teams.some((z) => "kisiId" in z && z.kisiId === k.id))
            .sort((a, b) => ad(a).localeCompare(ad(b)))
            .map((k) => (
              <option key={k.id} value={k.id}>
                {ad(k)}
              </option>
            ))}
        </select>
      </div>
      <div className="satir">
        <input {...icerikAlani} data-teams-ad value={teamAd} aria-label={t("teamsElleAd")} placeholder={t("teamsElleAd")} onChange={(e) => setTeamAd(e.target.value)} />
        <button
          type="button"
          className="dugme dugme-ikincil dugme-kucuk"
          data-teams-ekle
          disabled={!teamAd.trim()}
          onClick={() => {
            ekle({ ad: teamAd.trim() });
            setTeamAd("");
          }}
        >
          + {t("ekle")}
        </button>
      </div>
    </div>
  );
}

export function ScheduleAlani({ acik, program, degistir }: { acik: boolean; program: ProgramSatiri[]; degistir: (acik: boolean, program: ProgramSatiri[]) => void }) {
  const { t } = useDil();
  const satirlar = program.length ? program : [{ saat: "", olay: "" }];
  const degis = (i: number, alan: "saat" | "olay", deger: string) => degistir(acik, satirlar.map((y, j) => (j === i ? { ...y, [alan]: deger } : y)));
  return (
    <>
      <label className="secim">
        <input type="checkbox" data-schedule-kutusu checked={acik} onChange={(e) => degistir(e.target.checked, satirlar)} />
        {t("schedule")}
      </label>
      {acik && (
        <div className="form" data-program>
          {satirlar.map((x, i) => (
            <div key={i} className="satir">
              <SaatGirdisi value={x.saat} aria-label={t("saat")} onChange={(e) => degis(i, "saat", e.target.value)} />
              <input {...icerikAlani} value={x.olay} aria-label={t("programOlay")} onChange={(e) => degis(i, "olay", e.target.value)} />
              <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => degistir(acik, satirlar.length > 1 ? satirlar.filter((_, j) => j !== i) : [{ saat: "", olay: "" }])} title={t("cikar")} aria-label={t("cikar")}>
                ×
              </button>
            </div>
          ))}
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => degistir(acik, [...satirlar, { saat: "", olay: "" }])}>
            + {t("programSatiriEkle")}
          </button>
        </div>
      )}
    </>
  );
}

/*
 * "Önerilerden al": başlığa gelişmeyi muhabirin önerisinden eklemek. Öneri
 * "Plana ekle" ile aynı eylemle bu başlığa giriyor (öneri plana eklendi,
 * muhabir başlığa, muhabire bildirim, strap'i varsa PKG önerisi). Önceden
 * gelişme yalnız elle yazılıyordu; aynı haber elle girilince öneri listede
 * bağsız kalıyor, muhabire haber gitmiyordu. Formun içinde seçim kutusu
 * denendi; ayrı pencere istendi.
 */
export function OneridenAl({ plan, planBaslikId, eklendi }: { plan: NextDayPlan; planBaslikId: string; eklendi?: () => void }) {
  const { t, ad, dil } = useDil();
  const ben = useBen();
  const v = useVeri();
  const [acik, setAcik] = useState(false);
  const baslikId = plan.basliklar.find((b) => b.id === planBaslikId)?.baslikId;
  if (!ben || !baslikId || !yapabilir(ben, "oneriDegerlendir")) return null;
  const { buGun, digerleri } = gelismeOneriAdaylari(v, plan);
  // Takip önerileri de adaylarda (gelismeOneriAdaylari).
  const sayi = buGun.length + digerleri.length;
  const ekle = (o: Oneri) => {
    // Paketin doğup doğmayacağına eylem bakıyor (strap, muhabirin önerisi, Live); burada hep isteniyor.
    // Takip paketsiz giriyor; öbürlerinde paket ya da canlı eylemin kuralından (strap, muhabirin önerisi, Live).
    const paketOlustur = o.bicim !== TAKIP_BICIMI && o.durum !== "takip";
    const paketsiz = oneriPaketsizGirer(o, { paketli: paketOlustur && !!oneriPaketBasligi(o) && o.bicim !== "canli", canli: paketOlustur && o.bicim === "canli", muhabirId: o.muhabirId });
    if (!confirm(t(paketsiz ? "takipPaketsizOnay" : "planaEkleOnay"))) return;
    if (!oneriPlanaEkle(ben, o.id, { planId: plan.id, baslikId, paketOlustur })) return;
    bildir(t("bOneriPlanda", { tarih: tarihYaz(plan.tarih, dil, "kisa") }));
    setAcik(false);
    eklendi?.();
  };
  const kart = (o: Oneri, gunlu: boolean) => (
    <li key={o.id} className="oneriden-al-satir" data-oneriden-al={o.id}>
      <div className="ad">
        <small>
          {ad(kisiBul(v, o.muhabirId))}
          {gunlu && o.hedefTarih && ` · ${tarihYaz(o.hedefTarih, dil, "kisa")}`}
        </small>
        <b>
          <Icerik blok>{o.haberBasligi}</Icerik>
        </b>
        {o.gelisme && <Icerik blok>{o.gelisme}</Icerik>}
        {o.paketBasligi && (
          <small>
            PKG · <Icerik>{o.paketBasligi}</Icerik>
          </small>
        )}
      </div>
      <button type="button" className="dugme dugme-kucuk" onClick={() => ekle(o)} data-oneriden-ekle={o.id}>
        <Plus size={14} /> {t("ekle")}
      </button>
    </li>
  );
  return (
    <>
      <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => setAcik(true)} disabled={!sayi} data-oneriden-al-ac>
        <Lightbulb size={14} /> {t("onerilerdenAl")}
        {sayi > 0 && <em className="dugme-sayi">{sayi}</em>}
      </button>
      {acik && (
        <Pencere baslik={t("onerilerdenAl")} kapat={() => setAcik(false)}>
          {buGun.length > 0 && (
            <>
              <h3 className="pencere-ara-baslik">{t("buPlanaGelenOneriler")}</h3>
              <ul className="liste oneriden-al">{buGun.map((o) => kart(o, false))}</ul>
            </>
          )}
          {digerleri.length > 0 && (
            <>
              <h3 className="pencere-ara-baslik">{t("digerGunlerinOnerileri")}</h3>
              <ul className="liste oneriden-al">{digerleri.map((o) => kart(o, true))}</ul>
            </>
          )}
        </Pencere>
      )}
    </>
  );
}

export function CanliFormu({ plan, planBaslikId, mevcut, kapat }: { plan: NextDayPlan; planBaslikId?: string; mevcut?: CanliYayin; kapat: () => void }) {
  const ben = useBen();
  const [f, setF] = useState({
    konu: mevcut?.konu ?? "",
    aciklama: mevcut?.aciklama ?? "",
    yer: mevcut?.yer ?? "",
    tarih: mevcut?.tarih ?? plan.tarih,
    saatGmt: mevcut?.saatGmt ?? "",
    muhabirId: mevcut?.muhabirId ?? "",
    notlar: mevcut?.notlar ?? "",
  });
  const saat = saatCoz(f.saatGmt);
  const kaydet = () => {
    if (!ben || !f.konu.trim() || saat === null) return;
    canliKaydet(ben, { id: mevcut?.id, planId: plan.id, planBaslikId, ...f, saatGmt: saat, muhabirId: f.muhabirId || undefined });
    kapat();
  };
  return <CanliAlanlari f={f} degistir={(g) => setF((x) => ({ ...x, ...g }))} kapat={kapat} kaydet={kaydet} devre={!f.konu.trim() || saat === null} />;
}

/* Canlı yayın formunun alanları: Next Day ve Weekly ortak (GelismeAlanlari gibi). */
export interface CanliFormAlanlari {
  konu: string;
  aciklama: string;
  yer: string;
  tarih: string;
  saatGmt: string;
  muhabirId: string;
  notlar: string;
}
export function CanliAlanlari({ f, degistir, tarihAlani, ek, kapat, kaydet, devre }: { f: CanliFormAlanlari; degistir: (g: Partial<CanliFormAlanlari>) => void; tarihAlani?: ReactNode; ek?: ReactNode; kapat: () => void; kaydet: () => void; devre: boolean }) {
  const { t } = useDil();
  const saat = saatCoz(f.saatGmt);
  return (
    <div className="form form-kutu">
      <div className="satir">
        <label>
          {t("etkinlikAdi")}
          <input {...icerikAlani} data-canli-konu value={f.konu} onChange={(e) => degistir({ konu: e.target.value })} />
        </label>
        <label>
          {t("yer")}
          <input {...icerikAlani} data-canli-yer value={f.yer} onChange={(e) => degistir({ yer: e.target.value })} placeholder={metin("yerIpucu", ciktiDili())} />
        </label>
      </div>
      <div className="satir">
        <label>
          {t("tarih")}
          {tarihAlani ?? <TarihGirdisi value={f.tarih} onChange={(e) => degistir({ tarih: e.target.value })} />}
        </label>
        <label>
          {t("saatGmt")}
          {/* Düz yazı: kurum "14G", "1430" diye yazıyor; saat kutusu dakikasız saati boş sayıyordu. */}
          <input
            value={f.saatGmt}
            onChange={(e) => degistir({ saatGmt: e.target.value })}
            onBlur={() => saat && degistir({ saatGmt: saat })}
            placeholder={metin("saatYerTutucu", "tr")}
            aria-invalid={saat === null || undefined}
            data-canli-saat
          />
        </label>
        <label>
          {t("muhabir")}
          <MuhabirSecici deger={f.muhabirId} degistir={(id) => degistir({ muhabirId: id })} bosEtiket={t("yok")} />
        </label>
      </div>
      <label>
        {t("aciklama")}
        <input {...icerikAlani} value={f.aciklama} onChange={(e) => degistir({ aciklama: e.target.value })} />
      </label>
      <label>
        {t("yayinNotlari")}
        <input {...icerikAlani} value={f.notlar} onChange={(e) => degistir({ notlar: e.target.value })} />
      </label>
      {ek}
      <FormAlt kapat={kapat} kaydet={kaydet} devre={devre} />
    </div>
  );
}

/* Şehir listesinde "Diğer": Sehir değerlerinden biri olamayacak bir değer. */
const DIGER = "__diger";

/* `kaydedildi`: yeni paketin kimliği (serbest belge onu çip olarak yerleştiriyor). */
export function PaketFormu({ plan, planBaslikId, mevcut, sonra, gelismeId, kapat, kaydedildi }: { plan: NextDayPlan; planBaslikId?: string; mevcut?: Paket; sonra?: string; gelismeId?: string; kapat: () => void; kaydedildi?: (id: string) => void }) {
  const { t } = useDil();
  const v = useVeri();
  const ben = useBen();
  /*
   * Yeni PKG'nin muhabiri gelişmenin muhabiri, yoksa başlığın tek muhabiri (kullanıcı: gelişmenin içinde görevlendirilen
   * paket muhabire düşmüyordu; form muhabiri boş açılıyor, seçilmezse paket TBC kalıyordu). Weekly'deki kalemPaketMuhabiri'nin karşılığı.
   */
  const ilkMuhabir = (() => {
    if (mevcut) return "";
    const g = gelismeId ? v.gelismeler.find((x) => x.id === gelismeId) : undefined;
    const gm = g ? gelismeMuhabirleri(g)[0]?.kisiId : undefined;
    if (gm) return gm;
    const pb = plan.basliklar.find((b) => b.id === planBaslikId);
    return pb?.muhabirler.length === 1 ? pb.muhabirler[0].kisiId : "";
  })();
  const [f, setF] = useState({
    baslik: mevcut?.baslik ?? "",
    sehir: (mevcut?.sehir ?? (ilkMuhabir && v.kisiler.find((k) => k.id === ilkMuhabir)?.sehir) ?? "istanbul") as Sehir,
    // "Diğer": listede olmayan yer elle; şehir alanı muhabirinki kalıyor (ülke ve süzgeçler ondan).
    diger: !!mevcut?.yer,
    yer: mevcut?.yer ?? "",
    muhabirId: mevcut?.muhabirId ?? ilkMuhabir,
    aciklama: mevcut?.aciklama ?? "",
    tur: (mevcut?.tur ?? "haber") as IcerikTuru,
    bicim: (mevcut?.bicim ?? "pkg") as Bicim,
    // Teslim günü varsayılan olarak planın günü; saat girilmezse teslim yazılmaz.
    teslimGun: mevcut?.teslim ? yerelGirdi(mevcut.teslim).slice(0, 10) : plan.tarih,
    teslimSaat: mevcut?.teslim ? yerelGirdi(mevcut.teslim).slice(11, 16) : "",
    yayin: mevcut?.yayin ? yerelGirdi(mevcut.yayin).slice(11) : "",
    sahaGerekli: mevcut?.sahaGerekli ?? false,
    slug: mevcut?.slug ?? "",
    muhabirTbc: !!mevcut?.muhabirTbc,
    yapimTbc: !!mevcut?.yapimTbc,
    not: mevcut ? (mevcut.notlar ?? []).find((n) => n.id === formNotuKimligi(mevcut.id))?.metin ?? "" : "",
    gelismeId: mevcut ? mevcut.gelismeId ?? "" : gelismeId ?? "",
    inhouse: !!mevcut?.inhouse,
    inhouseAdi: mevcut?.inhouse ? mevcut.muhabirAdi ?? "" : "",
  });
  // Paketin yeri: başlığın PKG'si ya da başlığın içindeki daha özel konunun (gelişmenin) hemen altı.
  // Başlıksız (متابعات) paketin altına girebileceği gelişme yok: takip gelişmesinin altı çizilmiyor.
  const gelismeler = planBaslikId ? v.gelismeler.filter((g) => g.planId === plan.id && g.planBaslikId === planBaslikId) : [];
  const yer = f.diger && !f.inhouse ? f.yer.trim() : "";
  const kaydet = () => {
    if (!ben || !f.baslik.trim() || (f.diger && !f.inhouse && !yer)) return;
    const id = paketKaydet(ben, {
      id: mevcut?.id,
      planId: plan.id,
      planBaslikId,
      baslik: f.baslik.trim(),
      sehir: f.sehir,
      yer: yer || undefined,
      muhabirId: f.muhabirId || undefined,
      aciklama: f.aciklama.trim(),
      tur: f.tur,
      bicim: f.bicim,
      teslim: f.teslimGun && f.teslimSaat ? girdidenIso(`${f.teslimGun}T${f.teslimSaat}`) : undefined,
      yayin: f.yayin ? zaman(plan.tarih, f.yayin) : undefined,
      sahaGerekli: f.sahaGerekli,
      slug: f.slug.trim() || undefined,
      muhabirTbc: f.muhabirTbc,
      yapimTbc: f.yapimTbc,
      gelismeId: gelismeler.some((g) => g.id === f.gelismeId) ? f.gelismeId : undefined,
      not: f.not,
      // In-house'tan muhabire dönünce adı da kalkar; öbür pakette elle yazılmış ad (Newsdesk) korunur.
      ...(f.inhouse ? { inhouse: true, muhabirAdi: f.inhouseAdi } : mevcut?.inhouse ? { inhouse: false, muhabirAdi: undefined } : {}),
    }, sonra);
    if (id) bildir(t(mevcut ? "bKaydedildi" : "bPaketEklendi"));
    // TBC kalkınca kesinleşen paketin görev postası dolu açılır (kullanıcı).
    if (id && mevcut?.yapimTbc && !f.yapimTbc) kesinlesenPostasi(ben, id, t);
    if (id && !mevcut) kaydedildi?.(id);
    kapat();
  };
  return (
    <PaketAlanlari
      f={f}
      degistir={(g) => setF((x) => ({ ...x, ...g }))}
      gelismeler={gelismeler.map((g) => ({ id: g.id, ad: g.metin }))}
      gelismeBelli={!!gelismeId}
      kapat={kapat}
      kaydet={kaydet}
      devre={!f.baslik.trim() || (f.diger && !yer)}
    />
  );
}

/* PKG formunun alanları: Next Day ve Weekly ortak (GelismeAlanlari gibi). */
export interface PaketFormAlanlari {
  baslik: string;
  sehir: Sehir;
  diger: boolean;
  yer: string;
  muhabirId: string;
  aciklama: string;
  tur: IcerikTuru;
  bicim: Bicim;
  teslimGun: string;
  teslimSaat: string;
  yayin: string;
  sahaGerekli: boolean;
  slug: string;
  muhabirTbc: boolean;
  yapimTbc: boolean;
  not: string;
  gelismeId: string;
  inhouse: boolean;
  inhouseAdi: string;
}
export function PaketAlanlari({
  f,
  degistir,
  gelismeler,
  gelismeBelli = false,
  ust,
  ekMuhabirler,
  notAlani,
  teslimAlani,
  bicimler,
  ek,
  kapat,
  kaydet,
  devre,
}: {
  f: PaketFormAlanlari;
  degistir: (g: Partial<PaketFormAlanlari>) => void;
  /** "Planda yeri": paketin altına girebileceği gelişmeler. */
  gelismeler: { id: string; ad: string }[];
  /** Gelişmenin kendi "PKG ekle"sinden açıldı: yeri belli, ayrıntılar bu yüzden açılmaz. */
  gelismeBelli?: boolean;
  ust?: ReactNode;
  /** Weekly'nin birden çok muhabirli eski kalemi: öbürleri seçicinin altında. */
  ekMuhabirler?: ReactNode;
  notAlani?: ReactNode;
  /** Weekly'nin günsüz (stok) kaleminde teslim günü ayrı alan. */
  teslimAlani?: ReactNode;
  bicimler?: readonly Bicim[];
  ek?: ReactNode;
  kapat: () => void;
  kaydet: () => void;
  devre: boolean;
}) {
  const { t } = useDil();
  const v = useVeri();
  const telefon = useTelefon();
  const ref = useFormaKay(telefon);
  /* Muhabir seçilince şehir onun şehrine geliyor; çıktıdaki "ŞEHİR /" çoğu zaman muhabirin yeri. TBC kalkıyor. */
  const muhabirSec = (id: string) => {
    if (id === TBC_SECIMI) return degistir({ inhouse: false, muhabirId: "", muhabirTbc: true });
    if (id === INHOUSE_SECIMI) return degistir({ inhouse: true, muhabirId: "", muhabirTbc: false });
    const k = v.kisiler.find((x) => x.id === id);
    degistir({ inhouse: false, muhabirId: id, sehir: k?.sehir ?? f.sehir, muhabirTbc: false });
  };
  const muhabirAlani = (
        <div className="muhabir-sutunu">
          <label>
            {t("muhabir")}
            <MuhabirSecici deger={f.inhouse ? INHOUSE_SECIMI : f.muhabirTbc ? TBC_SECIMI : f.muhabirId} degistir={muhabirSec} bosEtiket={t("atanmadi")} inhouse tbc />
          </label>
          {f.inhouse && (
            <label>
              {t("inhouseHazirlayan")}
              <input {...icerikAlani} value={f.inhouseAdi} onChange={(e) => degistir({ inhouseAdi: e.target.value })} data-inhouse-adi />
            </label>
          )}
          {ekMuhabirler}
        </div>
  );
  const ozellikAlanlari = (
    <>
        {!f.inhouse && (
        <label>
          {t("sehirUlke")}
          <select value={f.diger ? DIGER : f.sehir} onChange={(e) => degistir(e.target.value === DIGER ? { diger: true } : { diger: false, sehir: e.target.value as Sehir })} data-paket-sehir>
            {sehirListesi().map((s) => (
              <option key={s} value={s}>
                {sehirAdi(s)}
              </option>
            ))}
            <option value={DIGER}>{t("sehirDiger")}</option>
          </select>
        </label>
        )}
        {f.diger && !f.inhouse && (
          <label>
            {t("sehirDigerAdi")}
            <input {...icerikAlani} value={f.yer} onChange={(e) => degistir({ yer: e.target.value })} placeholder={ct("الدوحة")} autoFocus data-paket-yer />
          </label>
        )}
        <label>
          {t("tur")}
          <select value={f.tur} onChange={(e) => degistir({ tur: e.target.value as IcerikTuru })} data-paket-tur>
            {SECILEN_TURLER.map((x) => (
              <option key={x} value={x}>
                {t(TUR_ADI[x])}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("haberTuru")}
          <BicimSecici secenekler={bicimler} deger={f.bicim} degistir={(b) => degistir({ bicim: b })} />
        </label>
    </>
  );
  return (
    <div className="form form-kutu" ref={ref}>
      {ust}
      <label>
        {t("paketBasligi")}
        <input {...icerikAlani} value={f.baslik} onChange={(e) => degistir({ baslik: e.target.value })} data-paket-strap />
      </label>
      {/* Paketin TBC'si başlığının altında: muhabirin altında dururken muhabir belli değil diye okunuyordu. */}
      <TbcKutusu secili={f.yapimTbc} degistir={(x) => degistir({ yapimTbc: x })} />
      {telefon ? (
        muhabirAlani
      ) : (
        <div className="satir">
          {muhabirAlani}
          {ozellikAlanlari}
        </div>
      )}
      <FormAyrintilari telefon={telefon} acik={!!(f.diger || f.aciklama || f.not || f.teslimSaat || f.yayin || f.slug || f.sahaGerekli || (f.gelismeId && !gelismeBelli))}>
        {telefon && <div className="satir">{ozellikAlanlari}</div>}
      <label>
        {t("kisaAciklama")}
        <textarea {...icerikAlani} value={f.aciklama} onChange={(e) => degistir({ aciklama: e.target.value })} />
      </label>
      {gelismeler.length > 0 && (
        <label>
          {t("paketinYeri")}
          <select value={f.gelismeId} onChange={(e) => degistir({ gelismeId: e.target.value })} data-paket-gelisme>
            <option value="">{t("baslikPkgAltinda")}</option>
            {gelismeler.map((g) => (
              <option key={g.id} value={g.id}>
                {g.ad.length > 70 ? `${g.ad.slice(0, 70)}…` : g.ad}
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        {t("not")}
        {notAlani ?? <input dir="auto" value={f.not} onChange={(e) => degistir({ not: e.target.value })} data-paket-form-notu />}
      </label>
      <div className="satir">
        {teslimAlani ?? (
        <label>
          {t("teslim")}
          <span className="tarih-saat-girdisi">
            <TarihGirdisi value={f.teslimGun} onChange={(e) => degistir({ teslimGun: e.target.value })} data-paket-teslim-gun />
            <SaatGirdisi value={f.teslimSaat} onChange={(e) => degistir({ teslimSaat: e.target.value })} aria-label={t("saat")} data-paket-teslim-saat />
          </span>
        </label>
        )}
        <label>
          {t("yayinSaati")}
          <SaatGirdisi value={f.yayin} onChange={(e) => degistir({ yayin: e.target.value })} />
        </label>
        <label>
          {t("slug")}
          <input value={f.slug} onChange={(e) => degistir({ slug: e.target.value.toLocaleUpperCase("en") })} placeholder="GAZA-HEALTH-PKG-OH" dir="ltr" />
        </label>
      </div>
      <label className="secim">
        <input type="checkbox" checked={f.sahaGerekli} onChange={(e) => degistir({ sahaGerekli: e.target.checked })} />
        {t("sahaGerekli")}
      </label>
      </FormAyrintilari>
      {ek}
      <FormAlt kapat={kapat} kaydet={kaydet} devre={devre} />
    </div>
  );
}

/*
 * Muhabir hareketinin tek formu (kullanıcı: menüdeki "Muhabir hareketleri",
 * Next Day ve Weekly aynı yeri açsın): yeni kayıt ya da var olanın düzeltmesi;
 * Next Day'den açılınca o plana bağlanır (`plan`), gün varsayılanı planın günü.
 */
/*
 * Görevlendirme (muhabir hareketi) formu: Saha görevlendirmeleri, Next Day, Weekly ve serbest belge aynı
 * formu açar. Kişiler özel yayının ekibindeki gibi görev satırlarıyla (kullanıcı: "Ekip ekle" düzeni
 * burada da olsun; OzelEkip.tsx → EkipSatirDuzeni), yer gidilecek ülke ve şehirden (kullanıcı: ülke ve
 * şehrin adı da olsun). Kayıt eylemler.ts → hareketEkibiKaydet: kayıtlı kişi başına bir hareket.
 */
const DIGER_SEHIR = "__diger";
export function GorevlendirmeFormu({ plan, mevcut, gun, kapat, kaydedildi }: { plan?: NextDayPlan; mevcut?: Gorevlendirme; gun?: string; kapat: () => void; kaydedildi?: (id: string) => void }) {
  const { t } = useDil();
  const ben = useBen();
  const v = useVeri();
  const ilk = gun ?? plan?.tarih ?? "";
  const hazir = ekipHazirGorevler();
  // Ekip: grubun bütün kayıtları (ekipsiz eski kayıtta yalnız kendisi), görevlerine göre satır satır.
  const grup = mevcut ? (mevcut.ekipId ? v.gorevlendirmeler.filter((x) => x.ekipId === mevcut.ekipId) : [mevcut]) : [];
  const [satirlar, setSatirlar] = useState<EkipSatiri[]>(() => {
    if (!grup.length) return [bosEkipSatiri(hazir)];
    const gorevler = new Map<string, SunucuSatiri[]>();
    const ekle = (g: string, k: SunucuSatiri) => gorevler.set(g, [...(gorevler.get(g) ?? []), k]);
    for (const x of grup) ekle(x.gorev || hazir[0] || "", { kisiId: x.kisiId, ad: "" });
    for (const x of grup[0].ekipElle ?? []) ekle(x.gorev || hazir[0] || "", { kisiId: "", ad: x.ad });
    return [...gorevler].map(([g, k]) => ekipSatiriAc(hazir, "", g, k));
  });
  const [f, setF] = useState({
    tur: (mevcut?.tur ?? "gorevlendirme") as HareketTuru,
    ulke: (mevcut?.ulke ?? (mevcut?.sehir ? sehirUlkesi(mevcut.sehir) : "")) as Ulke | "",
    // Eski kayıtta yalnız yazılı yer: "Diğer"de durur, kaybolmaz.
    sehir: mevcut ? (mevcut.sehir ?? (mevcut.yer ? DIGER_SEHIR : "")) : "",
    yerElle: mevcut && !mevcut.sehir ? mevcut.yer : "",
    baslangic: mevcut?.baslangic ?? ilk,
    bitis: mevcut?.bitis ?? ilk,
    aciklama: mevcut?.aciklama ?? "",
  });
  const sehirler = f.ulke ? sehirListesi().filter((x) => sehirUlkesi(x) === f.ulke) : sehirListesi();
  const diger = f.sehir === DIGER_SEHIR;
  // Kayıttaki yer "şehir، ülke" (kullanıcı: ülke ve şehrin adı); Next Day satırı, rota ve liste bunu okuyor.
  const sehirYazisi = diger ? f.yerElle.trim() : f.sehir ? sehirAr(f.sehir) : "";
  const ulkeYazisi = f.ulke ? metin(ulkeAdi(f.ulke), ciktiDili()) : "";
  const yer = [sehirYazisi, ulkeYazisi && ulkeYazisi !== sehirYazisi ? ulkeYazisi : ""].filter(Boolean).join("، ");
  const uyeler = satirlar.flatMap((x) => ekipSatiriKisileri(x).map((k) => ({ gorev: x.gorev, kisiId: k.kisiId || undefined, ad: k.ad })));
  const kayitliVar = uyeler.some((u) => u.kisiId);
  const devre = !kayitliVar || !sehirYazisi || !f.baslangic;
  const kaydet = () => {
    if (!ben || devre) return;
    const id = hareketEkibiKaydet(
      ben,
      { tur: f.tur, yer, ulke: f.ulke || undefined, sehir: diger || !f.sehir ? undefined : f.sehir, baslangic: f.baslangic, bitis: f.bitis, aciklama: f.aciklama, uyeler },
      { ekipId: mevcut?.ekipId, mevcutId: mevcut && !mevcut.ekipId ? mevcut.id : undefined, planId: mevcut ? undefined : plan?.id },
    );
    if (id) {
      bildir(t("bKaydedildi"));
      if (!mevcut) kaydedildi?.(id);
      kapat();
    }
  };
  const sil = () => {
    if (!ben || !mevcut || !confirm(t("hareketSilinsinMi"))) return;
    if (hareketEkibiSil(ben, mevcut.id)) {
      bildir(t("bSilindi"));
      kapat();
    }
  };
  return (
    <div className="form form-kutu" data-hareket-formu={mevcut?.id ?? "yeni"}>
      <div className="satir">
        <label>
          {t("hareketTuru")}
          <select value={f.tur} onChange={(e) => setF({ ...f, tur: e.target.value as HareketTuru })} data-hareket-tur>
            {HAREKET_TURLERI.filter((x) => SECILEN_HAREKET_TURLERI.includes(x) || x === f.tur).map((x) => (
              <option key={x} value={x}>
                {t(HAREKET_TURU_ADI[x])}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("ulke")}
          <select value={f.ulke} onChange={(e) => setF({ ...f, ulke: e.target.value as Ulke | "", sehir: diger ? f.sehir : "" })} data-hareket-ulke>
            <option value="">—</option>
            {ULKELER.map((u) => (
              <option key={u} value={u}>
                {t(ulkeAdi(u))}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("sehir")}
          <select
            value={f.sehir}
            onChange={(e) => {
              const x = e.target.value;
              setF({ ...f, sehir: x, ulke: x && x !== DIGER_SEHIR ? sehirUlkesi(x) : f.ulke });
            }}
            data-hareket-sehir
          >
            <option value="">—</option>
            {sehirler.map((x) => (
              <option key={x} value={x}>
                {sehirAdi(x)}
              </option>
            ))}
            <option value={DIGER_SEHIR}>{t("sehirDiger")}</option>
          </select>
        </label>
        {diger && (
          <label>
            {t("sehirDigerAdi")}
            <input {...icerikAlani} value={f.yerElle} onChange={(e) => setF({ ...f, yerElle: e.target.value })} placeholder={metin("yerIpucu", ciktiDili())} data-hareket-yer />
          </label>
        )}
      </div>
      <div className="satir">
        <label>
          {t("baslangic")}
          <TarihGirdisi value={f.baslangic} onChange={(e) => setF({ ...f, baslangic: e.target.value, bitis: f.bitis < e.target.value ? e.target.value : f.bitis })} data-hareket-baslangic />
        </label>
        <label>
          {t("bitis")}
          <TarihGirdisi value={f.bitis} min={f.baslangic} onChange={(e) => setF({ ...f, bitis: e.target.value })} data-hareket-bitis />
        </label>
      </div>
      <EkipSatirDuzeni satirlar={satirlar} setSatirlar={setSatirlar} hazir={hazir} />
      <label>
        {t("aciklama")}
        <input {...icerikAlani} value={f.aciklama} onChange={(e) => setF({ ...f, aciklama: e.target.value })} data-hareket-aciklama />
      </label>
      {yer && (
        <p className="sonuk-yazi" data-hareket-yer-ozet>
          <Icerik>{yer}</Icerik>
        </p>
      )}
      {mevcut && ben && hareketDuzenleyebilir(ben) && (
        <div className="dugmeler">
          <button type="button" className="dugme dugme-kotu dugme-kucuk" onClick={sil} data-hareket-sil>
            {t("sil")}
          </button>
        </div>
      )}
      <FormAlt kapat={kapat} kaydet={kaydet} devre={devre} />
    </div>
  );
}

/* Hareketin penceresi: sayfa, Next Day ve Weekly aynı formu aynı pencerede açar. */
export function HareketPenceresi({ plan, mevcut, gun, kapat }: { plan?: NextDayPlan; mevcut?: Gorevlendirme; gun?: string; kapat: () => void }) {
  const { t } = useDil();
  return (
    <Pencere baslik={t(mevcut ? "hareketDuzenle" : "yeniHareket")} kapat={kapat}>
      <GorevlendirmeFormu plan={plan} mevcut={mevcut} gun={gun} kapat={kapat} />
    </Pencere>
  );
}
