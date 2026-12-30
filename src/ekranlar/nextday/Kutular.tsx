import { Link2, Pencil, Trash2, X } from "lucide-react";
import { useState, type HTMLAttributes, type ReactNode } from "react";
import { Icerik, Pencere, icerikAlani } from "../../bilesenler/Parcalar";
import { ciktiDili } from "../../ornekDili";
import { metin, useDil } from "../../dil";
import { gelismeBagYaz, haftaBagTasi, haftaDosyasi, haftaDosyasiKilitli, haftaDosyaEkip, haftaGelismeBagYaz, planBagTasi, planBaslikEkip, type GelismeBagi } from "../../eylemler";
import { kisiAr, muhabirUnvani, satir, sehirAr } from "../../etiketler";
import { kalemKilitli } from "../../haftalik";
import { baslikGelismeleri, canliGelismesi, dosyaGelismeleri, haftaCanliGelismesi, kalemMuhabirSaati, kutuMuhabirleri, programKat, teamAnahtari, teamKat, type BagTuru } from "../../planBag";
import { vardiyaYaz } from "../../tarih";
import { gelismeMuhabirleri, gelismeProgrami, kisiBul, useVeri, type Durum, type Gelisme, type GelismeMuhabiri, type HaftalikKalem, type HaftalikPlan, type Kisi, type NextDayPlan, type PlanBasligi, type PlanMuhabiri, type ProgramSatiri, type TeamUyesi } from "../../veri";
import { haftaSuruklenir } from "../haftalik/haftaSurukle";
import { EkleDugmesi, GelismeProgrami, IkonDugme, gelismeTeamAdlari } from "./Bolumler";
import { FormAlt, MuhabirSecici, ScheduleAlani, TBC_SECIMI, TeamsAlani } from "./Formlar";
import { suruklenir } from "./planSurukle";

/*
 * Başlığın kutuları (kullanıcı: gelişmeler, muhabirler, paketler ve canlı yayınlar ayrı ayrı doldurulsun, sonra
 * sürükleyip birleştirilsin). Next Day başlığı ve Weekly dosyası aynı kutuları çiziyor: kaydın farkı `BagDuzeni`'nde
 * (planBagi, haftaBagi), ekran tek; ikisi ayrışmasın. Bağın kuralı src/planBag.ts.
 */
export interface BagGelismesi {
  id: string;
  ad: string;
  muhabirler: GelismeMuhabiri[];
  teams?: TeamUyesi[];
  program?: ProgramSatiri[];
  /** Next Day'e geçmiş Weekly gelişmesi: bağı görünür, değişmez. */
  kilitli?: boolean;
  /** Weekly'de gelişmenin muhabiri TBC olabilir; Next Day'de TBC başlığın, burada yok. */
  tbc?: boolean;
}
export interface BagCanlisi {
  id: string;
  ad: string;
  gelismeId?: string;
}
export interface BagDuzeni {
  duzenler: boolean;
  /** Kutunun kendisi (ekip, Schedule) düzenlenir; Next Day'e geçmiş dosyada kilitli, sonradan eklenen gelişmesi yine bağlanır. */
  kutuDuzenler: boolean;
  /** Başlıksız (متابعات) gelişmede yok: muhabir ve ekip doğrudan gelişmeye yazılır. */
  kutu?: { muhabirler: PlanMuhabiri[]; teams?: TeamUyesi[]; program?: ProgramSatiri[] };
  gelismeler: BagGelismesi[];
  canlilar: BagCanlisi[];
  /** Satırın sürükleme işareti; `gelismeId` verilirse o gelişmenin altındaki satır (dışarı bırakılınca bağı kalkar). */
  sur: (tur: BagTuru, id: string, gelismeId?: string, kutuda?: boolean) => HTMLAttributes<HTMLElement>;
  tasi: (tur: BagTuru, id: string, kaynakGelisme: string | undefined, hedefGelisme: string | undefined) => boolean;
  yaz: (gelismeId: string, b: GelismeBagi) => boolean;
  kutuYaz: (g: { teams?: TeamUyesi[]; program?: ProgramSatiri[] }) => boolean;
}

export const planBagi = (ben: Kisi | undefined, v: Durum, plan: NextDayPlan, pb: PlanBasligi | undefined, duzenler: boolean): BagDuzeni => {
  const gelismeler = pb ? baslikGelismeleri(v, pb.id) : v.gelismeler.filter((g) => g.planId === plan.id && !g.planBaslikId);
  return {
    duzenler: duzenler && !!ben,
    kutuDuzenler: duzenler && !!ben && !!pb,
    kutu: pb && { muhabirler: kutuMuhabirleri(gelismeler, pb), teams: pb.teams, program: pb.program },
    gelismeler: gelismeler.map((g) => ({ id: g.id, ad: satir(g.yer, g.metin), muhabirler: gelismeMuhabirleri(g), teams: g.teams, program: g.program })),
    canlilar: pb
      ? v.canliYayinlar.filter((c) => c.planBaslikId === pb.id && !c.ozelId).map((c) => ({ id: c.id, ad: satir(c.yer, c.konu, c.saatGmt ? vardiyaYaz(c.saatGmt) : "TBC"), gelismeId: canliGelismesi(gelismeler, c) }))
      : [],
    sur: (tur, id, g, kutuda) => suruklenir(tur, id, pb?.id, duzenler && !!ben, g, kutuda),
    tasi: (tur, id, k, h) => !!ben && planBagTasi(ben, plan.id, tur, id, { pbId: pb?.id, gelismeId: k }, { pbId: pb?.id, gelismeId: h }),
    yaz: (gid, b) => !!ben && gelismeBagYaz(ben, gid, b),
    kutuYaz: (g) => !!ben && !!pb && planBaslikEkip(ben, plan.id, pb.id, g),
  };
};

export const haftaBagi = (ben: Kisi | undefined, hafta: HaftalikPlan, tarih: string, baslikId: string, duzenler: boolean, tek?: HaftalikKalem): BagDuzeni => {
  const kalemler = baslikId ? dosyaGelismeleri(hafta, tarih, baslikId) : tek ? [tek] : [];
  const x = haftaDosyasi(hafta, tarih, baslikId);
  const gelismeler = kalemler.map((k) => kalemBagi(hafta, k));
  const yer = { tarih, baslikId };
  const kilitli = !!baslikId && haftaDosyasiKilitli(hafta, tarih, baslikId);
  return {
    duzenler: duzenler && !!ben,
    kutuDuzenler: duzenler && !!ben && !!baslikId && !kilitli,
    kutu: baslikId ? { muhabirler: kutuMuhabirleri(gelismeler, x), teams: x.teams, program: x.program } : undefined,
    gelismeler,
    canlilar: baslikId
      ? (hafta.canlilar ?? []).filter((c) => c.tarih === tarih && c.baslikId === baslikId).map((c) => ({ id: c.id, ad: satir(c.yer, c.konu, c.saat ? vardiyaYaz(c.saat) : "TBC"), gelismeId: haftaCanliGelismesi(hafta, c) }))
      : [],
    sur: (tur, id, g, kutuda) => haftaSuruklenir(tur, id, duzenler && !!ben && (!kilitli || tur === "muhabir"), { tarih, baslikId, gelismeId: g, kutuda }),
    tasi: (tur, id, k, h) => !!ben && haftaBagTasi(ben, hafta.id, tur, id, { ...yer, gelismeId: k }, { ...yer, gelismeId: h }),
    yaz: (gid, b) => !!ben && haftaGelismeBagYaz(ben, hafta.id, gid, b),
    kutuYaz: (g) => !!ben && haftaDosyaEkip(ben, hafta.id, tarih, baslikId, g),
  };
};
/* Weekly kaleminin gelişme yüzü (muhabirin saati dosyadaki kaydından). */
export const kalemBagi = (h: HaftalikPlan, k: HaftalikKalem): BagGelismesi => ({
  id: k.id,
  ad: satir(k.yer, k.metin),
  muhabirler: k.muhabirler.map((kisiId) => ({ kisiId, yer: k.muhabirYerleri?.[kisiId], saat: kalemMuhabirSaati(h, k, kisiId) })),
  teams: k.teams,
  program: k.program,
  kilitli: kalemKilitli(h, k),
  tbc: !!k.muhabirTbc,
});

/** Kutudaki satırın bağlı olduğu gelişmeler, kısaca. */
export function BagEtiketi({ bag, idler }: { bag: BagDuzeni; idler: string[] }) {
  const { t } = useDil();
  const adlar = bag.gelismeler.filter((g) => idler.includes(g.id)).map((g) => g.ad);
  if (!adlar.length) return null;
  return (
    <span className="bag-etiketi" title={`${t("bagliGelisme")}: ${adlar.join(" · ")}`} data-bag-etiketi={idler.join(",")}>
      <Link2 size={12} aria-hidden="true" />
      <Icerik>{adlar.join(" · ")}</Icerik>
    </span>
  );
}

/*
 * Sürüklemenin düğmeyle yapılanı (telefonda sürükleme yok): satırın bağlanacağı gelişme seçilir. Muhabir birden çok
 * gelişmeye bağlanır, öbürleri tek yerde durur.
 */
export function BaglaDugmesi({ bag, tur, id, ad, idler, yazili, ac }: { bag: BagDuzeni; tur: BagTuru; id: string; ad: string; idler: string[]; yazili?: boolean; ac?: (o: BagOgesi) => void }) {
  const { t } = useDil();
  const [acik, setAcik] = useState(false);
  if (!baglanabilir(bag, tur)) return null;
  return (
    <>
      <button type="button" onClick={() => (ac ? ac({ tur, id, ad }) : setAcik(true))} aria-label={t("gelismeyeBagla")} title={t("gelismeyeBagla")} className={yazili ? "dugme dugme-ikincil dugme-kucuk" : undefined} data-bagla={`${tur}:${id}`}>
        <Link2 size={yazili ? 15 : 13} /> {yazili && t("gelismeyeBagla")}
      </button>
      {acik && <BaglaPenceresi bag={bag} tur={tur} id={id} ad={ad} idler={idler} kapat={() => setAcik(false)} />}
    </>
  );
}
export type BagOgesi = { tur: BagTuru; id: string; ad: string };
const baglanabilir = (bag: BagDuzeni, tur: BagTuru) => (tur === "muhabir" || tur === "canli" ? bag.duzenler : bag.kutuDuzenler) && bag.gelismeler.some((g) => !g.kilitli);

export function BaglaPenceresi({ bag, tur, id, ad, idler, kapat }: BagOgesi & { bag: BagDuzeni; idler: string[]; kapat: () => void }) {
  const { t } = useDil();
  const degis = (gid: string, bagla: boolean) => {
    if (tur === "muhabir") bag.tasi(tur, id, bagla ? undefined : gid, bagla ? gid : undefined);
    else if (bag.tasi(tur, id, idler[0], bagla ? gid : undefined) && tur !== "canli") kapat();
  };
  return (
    <Pencere baslik={t("gelismeyeBagla")} alt={<Icerik>{ad}</Icerik>} kapat={kapat}>
      <div className="form" data-bagla-penceresi>
        {bag.gelismeler
          .filter((g) => !g.kilitli)
          .map((g) => (
            <label key={g.id} className="secim">
              <input type="checkbox" checked={idler.includes(g.id)} onChange={(e) => degis(g.id, e.target.checked)} data-bagla-gelisme={g.id} />
              <Icerik>{g.ad}</Icerik>
            </label>
          ))}
        <div className="form-alt">
          <button type="button" className="dugme" onClick={kapat} data-bagla-tamam>
            {t("bagTamam")}
          </button>
        </div>
      </div>
    </Pencere>
  );
}

/** Kutudaki kaydın bağlı olduğu gelişmeler. */
export const bagIdleri = (bag: BagDuzeni, tur: BagTuru, id: string) =>
  bag.gelismeler
    .filter((g) => (tur === "muhabir" ? g.muhabirler.some((m) => m.kisiId === id) : tur === "team" ? !!g.teams?.some((x) => teamAnahtari(x) === id) : tur === "canli" ? bag.canlilar.some((c) => c.id === id && c.gelismeId === g.id) : false))
    .map((g) => g.id);

/*
 * Belgenin satır şeridindeki "Gelişmeye bağla": plan ekranındaki kutu satırının düğmesi. `ac`: pencereyi belge açar;
 * bağlanan satır gelişmenin altına geçince kendi içindeki pencere kapanıyor, ikinci gelişme seçilemiyordu.
 */
export function Bagla({ bag, tur, id, ad, yazili, ac }: BagOgesi & { bag: BagDuzeni; yazili?: boolean; ac?: (o: BagOgesi) => void }) {
  return (
    <span className={yazili ? "bagla-yazili" : "bagla-dugmesi"}>
      <BaglaDugmesi bag={bag} tur={tur} id={id} ad={ad} idler={bagIdleri(bag, tur, id)} yazili={yazili} ac={ac} />
    </span>
  );
}

/** Muhabir kutusunun altındaki ekip: kamera, montaj… Gelişmeye bağlananı da burada, etiketiyle. */
export function TeamsKutusu({ bag }: { bag: BagDuzeni }) {
  const { t } = useDil();
  const v = useVeri();
  const [ekle, setEkle] = useState(false);
  if (!bag.kutu) return null;
  const satirlar = [...(bag.kutu.teams ?? []).map((x) => ({ x, g: undefined as string | undefined })), ...bag.gelismeler.flatMap((g) => (g.teams ?? []).map((x) => ({ x, g: g.id as string | undefined })))];
  if (!satirlar.length && !bag.kutuDuzenler) return null;
  return (
    <div className="ara-ust-2" data-bag-kutu="team">
      {satirlar.length > 0 && (
        <>
          <b className="kutu-alt-baslik">{t("gelismeTeams")}</b>
          <div className="cipler">
            {satirlar.map(({ x, g }) => {
              const id = teamAnahtari(x);
              const [yazi] = gelismeTeamAdlari({ teams: [x] }, v);
              return (
                <span key={`${g ?? ""}|${id}`} className="cip cip-duz" {...bag.sur("team", id, g, true)} data-kutu-team={id}>
                  <Icerik>{yazi}</Icerik>
                  <BagEtiketi bag={bag} idler={g ? [g] : []} />
                  <BaglaDugmesi bag={bag} tur="team" id={id} ad={yazi} idler={g ? [g] : []} />
                  {bag.kutuDuzenler && !g && (
                    <button type="button" onClick={() => bag.kutuYaz({ teams: (bag.kutu?.teams ?? []).filter((y) => teamAnahtari(y) !== id) })} aria-label={t("cikar")} title={t("cikar")}>
                      <X size={13} />
                    </button>
                  )}
                </span>
              );
            })}
          </div>
        </>
      )}
      {bag.kutuDuzenler &&
        (ekle ? (
          <div className="form form-kutu ara-ust-2">
            <TeamsAlani teams={bag.kutu.teams ?? []} degistir={(teams) => bag.kutuYaz({ teams })} />
            <div className="form-alt">
              <button type="button" className="dugme" onClick={() => setEkle(false)} data-teams-tamam>
                {t("bagTamam")}
              </button>
            </div>
          </div>
        ) : (
          <div className="ara-ust-2" data-teams-ac>
            <EkleDugmesi metin={t("teamsEkle")} onClick={() => setEkle(true)} />
          </div>
        ))}
    </div>
  );
}

/** Canlı kutusundaki Schedule: başlığın kendisininki ve gelişmelere bağlananlar. */
export function ProgramKutusu({ bag }: { bag: BagDuzeni }) {
  const { t } = useDil();
  // "" başlığın kendi Schedule'u; öbürleri gelişmenin kimliği.
  const [form, setForm] = useState<{ g?: string; program: ProgramSatiri[] } | null>(null);
  if (!bag.kutu) return null;
  const bloklar = [...(bag.kutu.program?.length ? [{ g: undefined as string | undefined, program: bag.kutu.program }] : []), ...bag.gelismeler.filter((g) => g.program?.length).map((g) => ({ g: g.id as string | undefined, program: g.program! }))];
  const kaydet = () => {
    if (!form) return;
    const g = bag.gelismeler.find((x) => x.id === form.g);
    if (form.g ? g && bag.yaz(g.id, { muhabirler: g.muhabirler, teams: g.teams ?? [], program: form.program, canlilar: bag.canlilar.filter((c) => c.gelismeId === g.id).map((c) => c.id) }) : bag.kutuYaz({ program: form.program })) setForm(null);
  };
  const formu = form && (
    <div className="form form-kutu" data-program-formu>
      <ScheduleAlani acik kutusuz program={form.program} degistir={(_, program) => setForm({ ...form, program })} />
      <FormAlt kapat={() => setForm(null)} kaydet={kaydet} devre={!form.program.some((x) => x.olay.trim())} />
    </div>
  );
  return (
    <div data-bag-kutu="program">
      {bloklar.map((b) =>
        form && form.g === b.g ? (
          <div key={b.g ?? "-"}>{formu}</div>
        ) : (
          <div key={b.g ?? "-"} className="kayit" {...bag.sur("program", "program", b.g, true)} data-kutu-program={b.g ?? ""}>
            <div className="kayit-bas">
              <div>
                <GelismeProgrami g={b} />
                <BagEtiketi bag={bag} idler={b.g ? [b.g] : []} />
              </div>
              {bag.kutuDuzenler && (
                <div className="islemler">
                  <span className="bagla-dugmesi">
                    <BaglaDugmesi bag={bag} tur="program" id="program" ad={metin("schedule", ciktiDili())} idler={b.g ? [b.g] : []} />
                  </span>
                  <IkonDugme ikon={<Pencil size={15} />} etiket={t("duzenle")} onClick={() => setForm({ g: b.g, program: b.program })} />
                  {!b.g && <IkonDugme ikon={<Trash2 size={15} />} etiket={t("sil")} onClick={() => confirm(t("silinsinMi")) && bag.kutuYaz({ program: [] })} />}
                </div>
              )}
            </div>
          </div>
        ),
      )}
      {form && !form.g && !bag.kutu.program?.length && formu}
      {bag.kutuDuzenler && !form && !bag.kutu.program?.length && (
        <div className="ara-ust-2" data-program-ekle>
          <EkleDugmesi metin={t("scheduleEkle")} onClick={() => setForm({ program: [{ saat: "", olay: "" }] })} />
        </div>
      )}
    </div>
  );
}

/** Gelişmenin altında bağlı olanlar, çıktının sırası ve biçimiyle; düzenleyende her satır tutulup dışarı ya da başka gelişmeye sürüklenir. */
export function BagliSatirlar({ bag, g, sirada = "span" }: { bag: BagDuzeni; g: BagGelismesi; sirada?: "span" }) {
  const v = useVeri();
  const Kap = sirada;
  const satirEl = (tur: BagTuru, id: string, icerik: ReactNode) => (
    <Kap key={`${tur}${id}`} className="bag-satiri" {...bag.sur(tur, id, g.id)}>
      {icerik}
    </Kap>
  );
  const kisiler = g.muhabirler.map((m) => kisiBul(v, m.kisiId));
  const canlilar = bag.canlilar.filter((c) => c.gelismeId === g.id);
  return (
    <>
      {gelismeProgrami(g).length > 0 && satirEl("program", "program", <GelismeProgrami g={g} />)}
      {g.muhabirler.length > 0 && (
        <Icerik blok>
          <b data-gelisme-muhabir>{muhabirUnvani(kisiler)}</b>
        </Icerik>
      )}
      {g.muhabirler.map((m, i) =>
        satirEl(
          "muhabir",
          m.kisiId,
          <Icerik blok>
            {satir(m.yer || sehirAr(kisiler[i]?.sehir), kisiAr(kisiler[i]) || "?")}
            {m.saat && <b> {vardiyaYaz(m.saat)}</b>}
          </Icerik>,
        ),
      )}
      {!!g.teams?.length && (
        <Icerik blok>
          <b data-gelisme-teams>TEAMS</b>
        </Icerik>
      )}
      {(g.teams ?? []).map((x) => satirEl("team", teamAnahtari(x), <Icerik blok>{gelismeTeamAdlari({ teams: [x] }, v)[0]}</Icerik>))}
      {canlilar.length > 0 && (
        <Icerik blok>
          <b data-gelisme-live>LIVE</b>
        </Icerik>
      )}
      {canlilar.map((c) => satirEl("canli", c.id, <Icerik blok>{c.ad}</Icerik>))}
    </>
  );
}

/** Gelişmenin satırındaki "Bağla": kutudakilerden seçilir ya da burada eklenir. Her görünümde (belge, Modern, telefon) aynı pencere. */
export function GelismeBagDugmesi({ bag, id }: { bag: BagDuzeni; id: string }) {
  const { t } = useDil();
  const [acik, setAcik] = useState(false);
  const g = bag.gelismeler.find((x) => x.id === id);
  if (!bag.duzenler || !g || g.kilitli) return null;
  return (
    <span data-gelisme-bag-dugme={id}>
      <IkonDugme ikon={<Link2 size={15} />} etiket={t("gelismeBagla")} onClick={() => setAcik(true)} />
      {acik && <GelismeBagPenceresi bag={bag} g={g} kapat={() => setAcik(false)} />}
    </span>
  );
}

function GelismeBagPenceresi({ bag, g, kapat }: { bag: BagDuzeni; g: BagGelismesi; kapat: () => void }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const [muhabirler, setMuhabirler] = useState(g.muhabirler);
  const [tbc, setTbc] = useState(!!g.tbc);
  const [teams, setTeams] = useState(g.teams ?? []);
  const [acik, setAcik] = useState(!!g.program?.length);
  const [program, setProgram] = useState(g.program ?? []);
  const [canlilar, setCanlilar] = useState(bag.canlilar.filter((c) => c.gelismeId === g.id).map((c) => c.id));
  const liste = kutuMuhabirleri([{ muhabirler }], { muhabirler: bag.kutu?.muhabirler ?? [] });
  const bostaki = (bag.kutu?.teams ?? []).filter((x) => !teams.some((y) => teamAnahtari(y) === teamAnahtari(x)));
  const kutuProgrami = bag.kutu?.program;
  const kaydet = () => bag.yaz(g.id, { muhabirler, teams, program: acik ? program : [], canlilar, muhabirTbc: tbc }) && kapat();
  return (
    <Pencere baslik={t("gelismeBagla")} alt={<Icerik>{g.ad}</Icerik>} kapat={kapat}>
      <div className="form" data-gelisme-bag-formu={g.id}>
        <b>{t("takipEdenMuhabirler")}</b>
        {liste.map((m) => {
          const bagli = muhabirler.find((x) => x.kisiId === m.kisiId);
          return (
            <div key={m.kisiId} className="satir" data-bag-muhabir={m.kisiId}>
              <label className="secim">
                <input type="checkbox" checked={!!bagli} onChange={(e) => setMuhabirler(e.target.checked ? [...muhabirler, { kisiId: m.kisiId, yer: m.yer, saat: m.saat }] : muhabirler.filter((x) => x.kisiId !== m.kisiId))} />
                {ad(kisiBul(v, m.kisiId))}
              </label>
              {bagli && (
                <input
                  {...icerikAlani}
                  value={bagli.yer ?? ""}
                  placeholder={sehirAr(kisiBul(v, m.kisiId)?.sehir)}
                  aria-label={t("yer")}
                  onChange={(e) => setMuhabirler(muhabirler.map((x) => (x.kisiId === m.kisiId ? { ...x, yer: e.target.value } : x)))}
                />
              )}
            </div>
          );
        })}
        <MuhabirSecici
          tbc={g.tbc !== undefined && !muhabirler.length}
          deger={tbc && !muhabirler.length ? TBC_SECIMI : ""}
          degistir={(id) => {
            setTbc(id === TBC_SECIMI);
            if (id && id !== TBC_SECIMI && !muhabirler.some((x) => x.kisiId === id)) setMuhabirler([...muhabirler, { kisiId: id }]);
          }}
          bosEtiket={t("muhabirAta")}
        />
        {bostaki.length > 0 && (
          <div className="cipler">
            {bostaki.map((x) => (
              <button key={teamAnahtari(x)} type="button" className="cip cip-dugme" onClick={() => setTeams(teamKat(teams, [x]) ?? [])} data-bag-team={teamAnahtari(x)}>
                + <Icerik>{gelismeTeamAdlari({ teams: [x] }, v)[0]}</Icerik>
              </button>
            ))}
          </div>
        )}
        <TeamsAlani teams={teams} degistir={setTeams} />
        {/* Kutudaki bağsız Schedule, satırlarıyla: basınca gelişmeye alınır. */}
        {!!kutuProgrami?.length && !(acik && kutuProgrami.every((x) => program.some((y) => y.saat === x.saat && y.olay === x.olay))) && (
          <div className="cipler">
            <button
              type="button"
              className="cip cip-dugme"
              onClick={() => {
                setProgram(programKat(acik ? program : undefined, kutuProgrami) ?? []);
                setAcik(true);
              }}
              data-bag-program
            >
              + <Icerik>{kutuProgrami.map((x) => satir(x.saat, x.olay)).join(" · ")}</Icerik>
            </button>
          </div>
        )}
        <ScheduleAlani
          acik={acik}
          program={program}
          degistir={(a, p) => {
            setAcik(a);
            setProgram(p);
          }}
        />
        {bag.canlilar.length > 0 && <b>{t("canliYayinlar")}</b>}
        {bag.canlilar.map((c) => (
          <label key={c.id} className="secim">
            <input type="checkbox" checked={canlilar.includes(c.id)} onChange={(e) => setCanlilar(e.target.checked ? [...canlilar, c.id] : canlilar.filter((x) => x !== c.id))} data-bag-canli={c.id} />
            <Icerik>{c.ad}</Icerik>
          </label>
        ))}
        <FormAlt kapat={kapat} kaydet={kaydet} />
      </div>
    </Pencere>
  );
}

/** Gelişmenin kaydından bağ görünümü (düzeni olmayan salt okunur yerde de çizilsin). */
export const gelismeBagi = (g: Gelisme): BagGelismesi => ({ id: g.id, ad: satir(g.yer, g.metin), muhabirler: gelismeMuhabirleri(g), teams: g.teams, program: g.program });
