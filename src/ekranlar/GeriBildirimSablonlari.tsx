import { ciktiDili } from "../ornekDili";
import { MailCheck, Pencil, Plus, Send, Trash2 } from "lucide-react";
import { useState } from "react";
import { Kart, Pencere, bildir, icerikAlani } from "../bilesenler/Parcalar";
import { metin, useDil } from "../dil";
import { ONERI_DURUM_ADI, TUR_ADI } from "../etiketler";
import { stokGorevSablonuKaydet, geriBildirimSablonuKaydet, geriBildirimSablonuSil, ozelGorevSablonuKaydet, planGonderSablonuKaydet, takdirSablonuKaydet } from "../eylemler";
import { PLAN_GONDER_ALANLARI, VARSAYILAN_PLAN_GONDER, planGonderSablonu, type PlanGonderTuru } from "../planGonder";
import { sablonlar } from "../geriBildirim";
import { STOK_GOREV_ALANLARI, VARSAYILAN_STOK_GOREV, stokGorevSablonu, TAKDIR_KOLLARI, OZEL_GOREV_ALANLARI, TAKDIR_ALANLARI, VARSAYILAN_OZEL_GOREV, VARSAYILAN_TAKDIR, ozelGorevSablonu, takdirSablonu, eskiProgramKopyalari, type GorevPostasiTuru } from "../takdir";
import { GERI_BILDIRIM_KARARLARI, kimlik, useVeri, type GeriBildirimKarari, type GeriBildirimSablonu, type Kisi, type TakdirKolAyari, type TakdirKolu } from "../veri";

/*
 * Ayarlar › Muhabire geri bildirim: muhabire giden e-postanın şablonları. Tam
 * yönetici ve Planlama yöneticisi düzenliyor (yetki.ts →
 * geriBildirimSablonuDuzenler). PKG geri bildirimi (takdir) aynı işin plan
 * onayından sonraki postası: ayrı kartı vardı (kullanıcı: iki sekme aynı işi
 * görüyor), listenin ilk satırı oldu; silinmez, varsayılana döner.
 */
export function GeriBildirimAyarlari({ ben }: { ben: Kisi }) {
  const { t } = useDil();
  const v = useVeri();
  const liste = sablonlar(v);
  const [duzenlenen, setDuzenlenen] = useState<GeriBildirimSablonu | null>(null);
  const [takdir, setTakdir] = useState<GorevPostasiTuru | null>(null);
  return (
    <Kart baslik={t("gbAyarBaslik")} ikon={<MailCheck size={18} />}>
      <ul className="liste" data-gb-sablonlari>
        <li data-gb-sablonu="takdir">
          <div className="ad">
            <b>{t("tkAyarBaslik")}</b>
            <small>{t("tkPlanOnayi")}</small>
          </div>
          <button type="button" className="dugme dugme-sade dugme-ikon" onClick={() => setTakdir("takdir")} title={t("duzenle")} aria-label={t("duzenle")} data-takdir-duzenle>
            <Pencil size={15} />
          </button>
        </li>
        <li data-gb-sablonu="stok-gorev">
          <div className="ad">
            <b>{t("sgSablonBaslik")}</b>
            <small>{t("sgSablonAlt")}</small>
          </div>
          <button type="button" className="dugme dugme-sade dugme-ikon" onClick={() => setTakdir("stok")} title={t("duzenle")} aria-label={t("duzenle")} data-stok-gorev-duzenle>
            <Pencil size={15} />
          </button>
        </li>
        <li data-gb-sablonu="ozel-gorev">
          <div className="ad">
            <b>{t("ozgSablonBaslik")}</b>
            <small>{t("oyIcerikGorevlendir")}</small>
          </div>
          <button type="button" className="dugme dugme-sade dugme-ikon" onClick={() => setTakdir("ozel")} title={t("duzenle")} aria-label={t("duzenle")} data-ozel-gorev-duzenle>
            <Pencil size={15} />
          </button>
        </li>
        {liste.map((s) => (
          <li key={s.id} data-gb-sablonu={s.id}>
            <div className="ad">
              <b>{s.ad}</b>
              <small>{s.karar ? t(ONERI_DURUM_ADI[s.karar]) : t("gbKararsiz")}</small>
            </div>
            <button type="button" className="dugme dugme-sade dugme-ikon" onClick={() => setDuzenlenen(s)} title={t("duzenle")} aria-label={t("duzenle")} data-gb-sablon-duzenle>
              <Pencil size={15} />
            </button>
            <button
              type="button"
              className="dugme dugme-sade dugme-ikon kotu-yazi"
              onClick={() => confirm(t("silinsinMi")) && geriBildirimSablonuSil(ben, s.id)}
              title={t("sil")}
              aria-label={t("sil")}
              data-gb-sablon-sil
            >
              <Trash2 size={15} />
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="dugme dugme-ikincil dugme-kucuk ara-ust-2"
        onClick={() => setDuzenlenen({ id: kimlik("gb"), ad: "", konu: "", govde: "", cc: "", bcc: "" })}
        data-gb-sablon-ekle
      >
        <Plus size={14} /> {t("gbSablonEkle")}
      </button>
      {duzenlenen && <SablonPenceresi ben={ben} sablon={duzenlenen} kapat={() => setDuzenlenen(null)} />}
      {takdir && (
        <Pencere baslik={t(SABLON_BASLIGI[takdir])} kapat={() => setTakdir(null)}>
          <TakdirFormu ben={ben} tur={takdir} />
        </Pencere>
      )}
    </Kart>
  );
}

function SablonPenceresi({ ben, sablon, kapat }: { ben: Kisi; sablon: GeriBildirimSablonu; kapat: () => void }) {
  const { t } = useDil();
  const [s, setS] = useState(sablon);
  const kaydet = () => {
    if (geriBildirimSablonuKaydet(ben, { ...s, ad: s.ad.trim(), ...(s.karar ? {} : { karar: undefined }) })) {
      bildir(t("bKaydedildi"));
      kapat();
    }
  };
  return (
    <Pencere baslik={sablon.ad || t("gbSablonEkle")} kapat={kapat}>
      <div className="form" data-gb-sablon-formu>
        <div className="satir">
          <label>
            {t("gbSablonAdi")}
            <input dir="auto" value={s.ad} onChange={(e) => setS({ ...s, ad: e.target.value })} data-gb-sablon-ad />
          </label>
          <label>
            {t("gbKarar")}
            <select value={s.karar ?? ""} onChange={(e) => setS({ ...s, karar: (e.target.value || undefined) as GeriBildirimKarari | undefined })} data-gb-sablon-karar>
              <option value="">{t("gbKararsiz")}</option>
              {GERI_BILDIRIM_KARARLARI.map((k) => (
                <option key={k} value={k}>
                  {t(ONERI_DURUM_ADI[k])}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="satir">
          <label>
            {t("gbCc")}
            <input dir="ltr" value={s.cc} onChange={(e) => setS({ ...s, cc: e.target.value })} placeholder="planning@ornek.local" data-gb-sablon-cc />
          </label>
          <label>
            {t("gbBcc")}
            <input dir="ltr" value={s.bcc} onChange={(e) => setS({ ...s, bcc: e.target.value })} data-gb-sablon-bcc />
          </label>
        </div>
        <label>
          {t("gbKonu")}
          <input {...icerikAlani} value={s.konu} onChange={(e) => setS({ ...s, konu: e.target.value })} data-gb-sablon-konu />
        </label>
        <label>
          {t("gbMetin")}
          <textarea {...icerikAlani} rows={8} value={s.govde} onChange={(e) => setS({ ...s, govde: e.target.value })} placeholder={metin("gbMetinIpucu", ciktiDili())} data-gb-sablon-metin />
        </label>
        <small className="sonuk" dir="ltr">
          {"{muhabir} {header} {strap} {plan} {gerekce} {not}"}
        </small>
        <div className="form-alt">
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={kapat}>
            {t("iptal")}
          </button>
          <button type="button" className="dugme dugme-kucuk" disabled={!s.ad.trim() || !s.konu.trim() || !s.govde.trim()} onClick={kaydet} data-gb-sablon-kaydet>
            {t("kaydet")}
          </button>
        </div>
      </div>
    </Pencere>
  );
}

/*
 * PKG geri bildirimi şablonu (src/takdir.ts): plan onaylanınca muhabire giden
 * "تكليف تقرير" postası. Konu, metin, CC ve BCC buradan; Kime muhabirin
 * adresi, planning grubu kapıda her zaman CC'de.
 */
export { SABLON_BASLIGI } from "./sablonBasligi";
import { SABLON_BASLIGI } from "./sablonBasligi";

/* Görevlendirme postalarının şablonları (PKG geri bildirimi, özel yayın, stok ve masalar): aynı form; şablon, alanlar ve kayıt eylemi değişiyor. */
const SABLON_TURU = {
  takdir: { kayitli: takdirSablonu, varsayilan: VARSAYILAN_TAKDIR, kaydet: takdirSablonuKaydet, alanlar: TAKDIR_ALANLARI },
  ozel: { kayitli: ozelGorevSablonu, varsayilan: VARSAYILAN_OZEL_GOREV, kaydet: ozelGorevSablonuKaydet, alanlar: OZEL_GOREV_ALANLARI },
  stok: { kayitli: stokGorevSablonu, varsayilan: VARSAYILAN_STOK_GOREV, kaydet: stokGorevSablonuKaydet, alanlar: STOK_GOREV_ALANLARI },
};

export function TakdirFormu({ ben, tur }: { ben: Kisi; tur: GorevPostasiTuru }) {
  const { t } = useDil();
  const v = useVeri();
  const st = SABLON_TURU[tur];
  const kayitli = st.kayitli(v);
  const varsayilan = st.varsayilan;
  const takdirSablonuKaydet_ = st.kaydet;
  // Eski kayıtta kolların adı kolAdresleri; formda kollar'a taşınır, kaydedilince öyle yazılır.
  const kollar = kayitli.kollar ?? kayitli.kolAdresleri;
  // Kaldırılan "Programlar görevi" şablonunun CC/BCC'si Program sekmesinde görünür, kaydedilince buraya geçer.
  const eskiProgram = tur === "stok" ? eskiProgramKopyalari(v) : undefined;
  const ekle = (a = "", b = "") => [a.trim(), b.trim()].filter(Boolean).join(", ");
  const ilk: GeriBildirimSablonu = {
    ...kayitli,
    kollar: eskiProgram ? { ...kollar, program: { ...kollar?.program, cc: ekle(kollar?.program?.cc, eskiProgram.cc), bcc: ekle(kollar?.program?.bcc, eskiProgram.bcc) } } : kollar,
  };
  const [s, setS] = useState(ilk);
  const [sekme, setSekme] = useState<"genel" | TakdirKolu>("genel");
  const degisti =
    s.konu !== ilk.konu || s.govde !== ilk.govde || s.cc !== ilk.cc || s.bcc !== ilk.bcc || (s.ek ?? "") !== (ilk.ek ?? "") || JSON.stringify(s.kollar ?? {}) !== JSON.stringify(ilk.kollar ?? {}) || JSON.stringify(s.programlar ?? {}) !== JSON.stringify(ilk.programlar ?? {});
  const kolDegis = (kol: TakdirKolu, g: Partial<TakdirKolAyari>) => {
    const eski = s.kollar?.[kol] ?? { cc: "", bcc: "" };
    setS({ ...s, kollar: { ...s.kollar, [kol]: { ...eski, ...g } } });
  };
  const kaydet = (x = s) => {
    if (takdirSablonuKaydet_(ben, x)) {
      setS(x);
      bildir(t("bKaydedildi"));
    }
  };
  const programlar = (v.programlar ?? []).filter((p) => !p.pasif);
  // Program sekmesinde alt sekme: "" Tüm programlar (program kolu), yoksa programın kimliği.
  const [prSekme, setPrSekme] = useState("");
  const programModu = sekme === "program" && !!prSekme;
  const programDegis = (id: string, g: Partial<TakdirKolAyari>) => {
    const eski = s.programlar?.[id] ?? { cc: "", bcc: "" };
    setS({ ...s, programlar: { ...s.programlar, [id]: { ...eski, ...g } } });
  };
  const ayar: TakdirKolAyari | undefined = sekme === "genel" ? undefined : programModu ? s.programlar?.[prSekme] : s.kollar?.[sekme];
  const degis = (g: Partial<TakdirKolAyari>) => (sekme === "genel" ? undefined : programModu ? programDegis(prSekme, g) : kolDegis(sekme, g));
  // Boş bırakılınca gidecek metin (yer tutucu ve kopya): programda program kolununki, yoksa genel.
  const ustKonu = programModu ? s.kollar?.program?.konu?.trim() || s.konu : s.konu;
  const ustGovde = programModu ? s.kollar?.program?.govde?.trim() || s.govde : s.govde;
  const anahtar = programModu ? prSekme : sekme;
  // Ekonomi, Spor ve Programlar'ın metni stok görevlendirmesinin şablonunda; PKG geri bildiriminde yalnız adresleri.
  const metinsiz = tur === "takdir" && (sekme === "program" || sekme === "ekonomi" || sekme === "spor");
  const metinli = (x?: TakdirKolAyari) => !!(x?.konu?.trim() || x?.govde?.trim());
  // Kendi metni olan kol ve program sekmede işaretli.
  const ozelMetin = (k: TakdirKolu) => (tur === "stok" || k === "haber" || k === "feature") && (metinli(s.kollar?.[k]) || (k === "program" && Object.values(s.programlar ?? {}).some(metinli)));
  return (
      <div className="form" data-takdir-sablonu={tur}>
        {/* Kollar (kullanıcı: program, ekonomi, feature… paketinin postası ayrı CC'lerle ve ayrı metinle). */}
        {(tur === "takdir" || tur === "stok") && (
          <div className="sekmeler" role="tablist" aria-label={t("tkKolAdresleri")} data-takdir-kollar>
            {(["genel", ...TAKDIR_KOLLARI] as const).map((x) => (
              <button key={x} type="button" role="tab" aria-selected={sekme === x} className={sekme === x ? "acik" : ""} onClick={() => setSekme(x)} data-takdir-kol-sekme={x}>
                {x === "genel" ? t("tkGenel") : t(TUR_ADI[x])}
                {x !== "genel" && ozelMetin(x) && <em aria-hidden> •</em>}
              </button>
            ))}
          </div>
        )}
        {sekme === "genel" ? (
          <>
            <div className="satir">
              <label>
                {t("gbCc")}
                <input dir="ltr" value={s.cc} onChange={(e) => setS({ ...s, cc: e.target.value })} data-takdir-cc />
              </label>
              <label>
                {t("gbBcc")}
                <input dir="ltr" value={s.bcc} onChange={(e) => setS({ ...s, bcc: e.target.value })} data-takdir-bcc />
              </label>
            </div>
            <label>
              {t("gbKonu")}
              <input {...icerikAlani} value={s.konu} onChange={(e) => setS({ ...s, konu: e.target.value })} data-takdir-konu />
            </label>
            <label>
              {t("gbMetin")}
              <textarea {...icerikAlani} rows={12} value={s.govde} onChange={(e) => setS({ ...s, govde: e.target.value })} data-takdir-metin />
            </label>
          </>
        ) : (
          // Kolun ek adresleri genele eklenir; boş konu ve metin genelinkini alır (yer tutucuda genel görünür).
          <div className="form" data-takdir-kol={anahtar}>
            {/* Programlar (kullanıcı: iki programın şablonları ayrı): Tüm programlar ve her program kendi sekmesinde. */}
            {sekme === "program" && programlar.length > 0 && (
              <div className="sekmeler" role="tablist" aria-label={t("tkProgramaGore")} data-takdir-programlar>
                {[{ id: "", ad: t("tkTumProgramlar") }, ...programlar].map((pr) => (
                  <button key={pr.id || "_"} type="button" role="tab" aria-selected={prSekme === pr.id} className={prSekme === pr.id ? "acik" : ""} onClick={() => setPrSekme(pr.id)} data-takdir-program-sekme={pr.id}>
                    <bdi>{pr.ad}</bdi>
                    {tur === "stok" && pr.id && metinli(s.programlar?.[pr.id]) && <em aria-hidden> •</em>}
                  </button>
                ))}
              </div>
            )}
            <div className="satir">
              <label>
                {t("tkEkCc")}
                <input dir="ltr" value={ayar?.cc ?? ""} onChange={(e) => degis({ cc: e.target.value })} data-takdir-kol-cc={anahtar} />
              </label>
              <label>
                {t("tkEkBcc")}
                <input dir="ltr" value={ayar?.bcc ?? ""} onChange={(e) => degis({ bcc: e.target.value })} data-takdir-kol-bcc={anahtar} />
              </label>
            </div>
            {!metinsiz && (
              <>
                <label>
                  {t("gbKonu")}
                  <input {...icerikAlani} value={ayar?.konu ?? ""} placeholder={ustKonu} onChange={(e) => degis({ konu: e.target.value })} data-takdir-kol-konu={anahtar} />
                </label>
                <label>
                  {t("gbMetin")}
                  <textarea {...icerikAlani} rows={12} value={ayar?.govde ?? ""} placeholder={ustGovde} onChange={(e) => degis({ govde: e.target.value })} data-takdir-kol-metin={anahtar} />
                </label>
                <div>
                  {metinli(ayar) ? (
                    <button type="button" className="dugme dugme-sade dugme-kucuk" onClick={() => degis({ konu: "", govde: "" })} data-takdir-kol-genel={anahtar}>
                      {t("tkGenelMetneDon")}
                    </button>
                  ) : (
                    <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => degis({ konu: ustKonu, govde: ustGovde })} data-takdir-kol-kopyala={anahtar}>
                      {t("tkGeneldenKopyala")}
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        )}
        <small className="sonuk" dir="ltr">
          {st.alanlar.map((a) => `{${a}}`).join(" ")}
        </small>
        <div className="form-alt">
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => kaydet({ ...varsayilan })} data-takdir-varsayilan>
            {t("tkVarsayilan")}
          </button>
          <button type="button" className="dugme dugme-kucuk" disabled={!degisti || !s.konu.trim() || !s.govde.trim()} onClick={() => kaydet()} data-takdir-kaydet>
            {t("kaydet")}
          </button>
        </div>
      </div>
  );
}

/*
 * Planı gönder şablonu (planGonder.ts): onaylanan planın postasının alıcıları ve
 * konusu bir kez burada. Metin isteğe bağlı, planın üstüne girer; gövde planın kendisi.
 */
/*
 * Ayarlar › Planların postası (kullanıcı: planların gönderimi Ayarlar'da ayrı
 * yerde; şablonu, göndereni, CC'si, başlığı orada). Önce "Muhabire geri
 * bildirim" kartının içindeydi, aranınca bulunmuyordu.
 */
const PG_TUR_ADI = { nextday: "nextday", haftalik: "mHaftalik", ozel: "ozel" } as const;

export function PlanPostasiAyarlari({ ben }: { ben: Kisi }) {
  const { t } = useDil();
  const [acik, setAcik] = useState<PlanGonderTuru | null>(null);
  return (
    <Kart baslik={t("pgAyarBaslik")} ikon={<Send size={18} />}>
      <ul className="liste" data-plan-postasi>
        {(["nextday", "haftalik", "ozel"] as const).map((tur) => (
          <li key={tur} data-gb-sablonu={`plan-gonder-${tur}`}>
            <div className="ad">
              <b>{t(PG_TUR_ADI[tur])}</b>
              <small>{t("pgAyarAlt")}</small>
            </div>
            <button type="button" className="dugme dugme-sade dugme-ikon" onClick={() => setAcik(tur)} title={t("duzenle")} aria-label={t("duzenle")} data-plan-gonder-duzenle={tur}>
              <Pencil size={15} />
            </button>
          </li>
        ))}
      </ul>
      {acik && (
        <Pencere baslik={`${t("pgGonder")} · ${t(PG_TUR_ADI[acik])}`} kapat={() => setAcik(null)}>
          <PlanGonderFormu ben={ben} tur={acik} />
        </Pencere>
      )}
    </Kart>
  );
}

function PlanGonderFormu({ ben, tur }: { ben: Kisi; tur: PlanGonderTuru }) {
  const { t } = useDil();
  const v = useVeri();
  const kayitli = planGonderSablonu(v, tur);
  const [s, setS] = useState(kayitli);
  const degisti = s.konu !== kayitli.konu || s.govde !== kayitli.govde || (s.kime ?? "") !== (kayitli.kime ?? "") || (s.gonderen ?? "") !== (kayitli.gonderen ?? "") || s.cc !== kayitli.cc || s.bcc !== kayitli.bcc;
  const kaydet = (x = s) => {
    if (planGonderSablonuKaydet(ben, tur, x)) {
      setS(x);
      bildir(t("bKaydedildi"));
    }
  };
  return (
    <div className="form" data-plan-gonder-sablonu={tur}>
      <label>
        {t("pgGonderen")}
        <input dir="ltr" value={s.gonderen ?? ""} onChange={(e) => setS({ ...s, gonderen: e.target.value })} placeholder={t("pgKendiHesabim")} data-pg-sablon-gonderen />
      </label>
      <label>
        {t("postaKime")}
        <input dir="ltr" value={s.kime ?? ""} onChange={(e) => setS({ ...s, kime: e.target.value })} placeholder={t("pgGrupKime")} data-pg-sablon-kime />
      </label>
      <div className="satir">
        <label>
          {t("gbCc")}
          <input dir="ltr" value={s.cc} onChange={(e) => setS({ ...s, cc: e.target.value })} data-pg-sablon-cc />
        </label>
        <label>
          {t("gbBcc")}
          <input dir="ltr" value={s.bcc} onChange={(e) => setS({ ...s, bcc: e.target.value })} data-pg-sablon-bcc />
        </label>
      </div>
      <label>
        {t("gbKonu")}
        <input {...icerikAlani} value={s.konu} onChange={(e) => setS({ ...s, konu: e.target.value })} data-pg-sablon-konu />
      </label>
      <label>
        {t("gbMetin")}
        <textarea {...icerikAlani} rows={4} value={s.govde} onChange={(e) => setS({ ...s, govde: e.target.value })} data-pg-sablon-metin />
      </label>
      <label>
        {t("pgEkSecimi")}
        <select value={s.ek ?? VARSAYILAN_PLAN_GONDER[tur].ek} onChange={(e) => setS({ ...s, ek: e.target.value as "metin" | "word" })} data-pg-sablon-ek>
          <option value="metin">{t("pgEkMetin")}</option>
          <option value="word">{t("pgEkWord")}</option>
        </select>
      </label>
      <small className="sonuk" dir="ltr">
        {PLAN_GONDER_ALANLARI[tur].map((a) => `{${a}}`).join(" ")}
      </small>
      <div className="form-alt">
        <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => kaydet({ ...VARSAYILAN_PLAN_GONDER[tur] })} data-pg-sablon-varsayilan>
          {t("tkVarsayilan")}
        </button>
        <button type="button" className="dugme dugme-kucuk" disabled={!degisti || !s.konu.trim()} onClick={() => kaydet()} data-pg-sablon-kaydet>
          {t("kaydet")}
        </button>
      </div>
    </div>
  );
}
