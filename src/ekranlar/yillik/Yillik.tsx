import { CalendarFold, Check, ChevronLeft, ChevronRight, ClipboardCopy, FileDown, Printer, Trash2, Undo2 } from "lucide-react";
import { useRef, useState, type RefObject } from "react";
import { ct } from "../../cikti";
import { ciktiDili, ciktiYonu } from "../../ornekDili";
import { TarihGirdisi } from "../../bilesenler/TarihSaat";
import { Bos, Icerik, Pencere, Rozet, bildir, icerikAlani } from "../../bilesenler/Parcalar";
import { PlanBasiKalibi, adimlariKur } from "../../bilesenler/PlanBasi";
import { PlanSorumlusu } from "../../bilesenler/PlanSorumlusu";
import { wordIndir } from "../../bilesenler/indir";
import { ayAdi, metin, useDil } from "../../dil";
import { ETIKET_KODU } from "../../aylik";
import { aylikDuzenler, yillikDurum, yillikDuzenler, yillikOlayKaydet, yillikOlaySil, yillikOlayiAyligaAl, type YillikOlayGirdisi } from "../../eylemler";
import { ayEkle, bugun } from "../../tarih";
import { AYLIK_ETIKETLERI, useVeri, type Durum, type Kisi, type YillikOlay } from "../../veri";
import { planAdimiYapabilir } from "../../yetki";
import { useAdimDurumu } from "../../yol";
import { ayaDuser, yilPlani, yilinOlaylari, yillikTarihYaz, type YilOlayi } from "../../yillik";
import { AdimYetkilileri } from "../organizasyon/PlanYetkileri";
import { AyBolumu, DuzenBolumu, EkleDugme } from "../aylik/Aylik";

/*
 * Yıllık plan (kullanıcı: aylık plana benzer, kurumun şablonu yok): yıl → olay.
 * Çalışma ekranı: on iki aylık yıl şeridi, ana kapsamlar, ay ay olaylar. Olay
 * aylığa alınınca künyesi aylık plana geçer, kapsamı ve ekibi orada dolar;
 * yönetici takvimi ikisinden okur (yakın ay aylıktan, uzak ay yıllıktan).
 */
const AYLAR = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));

export function Yillik({ ben, planId }: { ben: Kisi; planId?: string }) {
  const { t } = useDil();
  const v = useVeri();
  const [yil, setYil] = useState(() => (v.yillik ?? []).find((p) => p.id === planId)?.yil ?? bugun().slice(0, 4));
  const [gorunum, setGorunum] = useAdimDurumu<"plan" | "cikti">("yillik:gorunum", "plan");
  const [form, setForm] = useState<{ olay?: YillikOlay; yeni?: Partial<YillikOlayGirdisi> } | null>(null);
  const belge = useRef<HTMLElement>(null);
  const plan = yilPlani(v, yil);
  const duzenler = yillikDuzenler(ben) && plan?.durum !== "onayli";
  const onaylar = planAdimiYapabilir(ben, "ayOnay");
  // Aylık planların olayları da burada (yillik.ts → yilinOlaylari); onlar aylıkta düzenlenir.
  const ol = yilinOlaylari(v, yil);
  const kendi = plan?.olaylar.length ?? 0;
  const ana = ol.filter((o) => o.anaKapsam);
  const ac = duzenler ? (o: YillikOlay) => setForm({ olay: o }) : undefined;
  const kaydir = (n: number) => setYil(String(Number(yil) + n));
  const ayaGit = (ay: string) => document.getElementById(`yl-ay-${ay}`)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <>
      <PlanBasiKalibi
        geri={
          <button type="button" className="dugme dugme-sade dugme-ikon pb-geri" onClick={() => kaydir(-1)} aria-label={t("oncekiYil")} title={t("oncekiYil")}>
            <ChevronLeft size={18} className="yon" />
          </button>
        }
        baslik={<span aria-live="polite">{t("mYillik")} · {yil}</span>}
        baslikTekrar={false}
        uc={
          <button type="button" className="dugme dugme-sade dugme-ikon" onClick={() => kaydir(1)} aria-label={t("sonrakiYil")} title={t("sonrakiYil")}>
            <ChevronRight size={18} className="yon" />
          </button>
        }
        adimlar={adimlariKur(["hazirlik", "onayli"] as const, plan?.durum === "onayli" ? "onayli" : "hazirlik", (d) => ({ ad: t(d === "onayli" ? "ayOnayli" : "hazirlaniyor") }))}
        metin={
          plan?.durum === "hazirlik" && !onaylar && kendi > 0 ? (
            <>
              {t("ayOnayYetkili")} <AdimYetkilileri adim="ayOnay" />
            </>
          ) : null
        }
        dugmeler={
          <>
            {plan && plan.durum === "hazirlik" && onaylar && kendi > 0 && (
              <button className="dugme" data-yl-onayla onClick={() => confirm(t("ylOnayOnay")) && yillikDurum(ben, plan.id, "onayli") && bildir(t("bYlOnaylandi"))}>
                <Check size={16} /> {t("ylOnayla")}
              </button>
            )}
            {plan && plan.durum === "onayli" && onaylar && (
              <button className="dugme dugme-sade" data-yl-geri-al onClick={() => yillikDurum(ben, plan.id, "hazirlik") && bildir(t("bAyHazirliga"))}>
                <Undo2 size={16} /> {t("hazirligaGeriAl")}
              </button>
            )}
          </>
        }
        kunye={<PlanSorumlusu ben={ben} tur="yillik" donem={yil} sorumluId={plan?.sorumluId} />}
        araclar={
          <>
            <div className="secim-grubu" role="tablist">
              {(["plan", "cikti"] as const).map((g) => (
                <button key={g} type="button" role="tab" aria-selected={gorunum === g} data-yl-gorunum={g} className={`dugme dugme-kucuk ${gorunum === g ? "" : "dugme-ikincil"}`} onClick={() => setGorunum(g)}>
                  {t(g === "plan" ? "ayPlanGorunum" : "ayCiktiGorunum")}
                </button>
              ))}
            </div>
            {gorunum === "cikti" && ol.length > 0 && <BelgeAraclari belge={belge} yil={yil} />}
          </>
        }
      />

      {gorunum === "cikti" ? (
        ol.length ? (
          <div className="cikti-sarici ara-ust-2">
            <YillikBelgesi yil={yil} olaylar={ol} belgeRef={belge} />
          </div>
        ) : (
          <Bos metin={t("ylBos")} ikon={<CalendarFold size={28} />} />
        )
      ) : (
        <>
          {/* Yıl şeridi: on iki ay, her ayda olay sayısı ve ilk başlıklar; basınca o ayın bölümüne. */}
          <nav className="yl-serit ara-ust-2" aria-label={t("ylSerit")} data-yl-serit>
            {AYLAR.map((a) => {
              const ay = `${yil}-${a}`;
              const l = ol.filter((o) => ayaDuser(o, ay));
              return (
                <button key={a} type="button" className={`yl-ay${l.length ? "" : " bos"}`} data-yl-ay={ay} onClick={() => ayaGit(ay)} disabled={!l.some((o) => o.tarih.slice(0, 7) === ay)}>
                  <span className="yl-ay-ust">
                    <b>{ayAdi(ay + "-01")}</b>
                    {l.length > 0 && <span className="sayi-hap">{l.length}</span>}
                  </span>
                  {l.slice(0, 2).map((o) => (
                    <Icerik key={o.id} className={`yl-ay-olay${o.anaKapsam ? " onemli" : ""}`}>
                      {o.baslik}
                    </Icerik>
                  ))}
                  {l.length > 2 && <small className="sonuk-yazi">+{l.length - 2}</small>}
                </button>
              );
            })}
          </nav>

          <AyBolumu no={1} baslik={t("ayAnaKapsamlar")} sayi={ana.length} ekle={duzenler && <EkleDugme metin={t("ayAnaKapsamEkle")} veri="ana" tikla={() => setForm({ yeni: { anaKapsam: true } })} />}>
            {ana.map((o) => (
              <OlaySatiri key={o.id} o={o} d={v} ben={ben} ac={ac} ozet />
            ))}
          </AyBolumu>
          <AyBolumu no={2} baslik={t("ylAyAyOlaylar")} sayi={ol.length} ekle={duzenler && <EkleDugme metin={t("ayOlayEkle")} veri="olay" tikla={() => setForm({ yeni: {} })} birincil />}>
            {AYLAR.map((a) => {
              const ay = `${yil}-${a}`;
              const l = ol.filter((o) => o.tarih.slice(0, 7) === ay);
              if (!l.length) return null;
              return (
                <div key={a} id={`yl-ay-${ay}`} className="ay-gun-grubu" data-yl-grup={ay}>
                  <h3 className="ay-gun-baslik">{ayAdi(ay + "-01", undefined, "yil")}</h3>
                  {l.map((o) => (
                    <OlaySatiri key={o.id} o={o} d={v} ben={ben} ac={ac} />
                  ))}
                </div>
              );
            })}
          </AyBolumu>
        </>
      )}

      {form && <OlayDuzenle ben={ben} yil={yil} olay={form.olay} yeni={form.yeni} kapat={() => setForm(null)} />}
    </>
  );
}

/*
 * Olayın aylığa alınacağı ay: başladığı ay; yayılan olayda başlangıç geçtiyse bu ay (geçmiş aya
 * alınmaz). Bitmiş olay alınmaz. Yalnız bu ay ve gelecek ay: aylık plan o zaman hazırlanıyor, ileri
 * ayın olayı yıllıkta kalır (aylık plan açılınca orada aday olarak görünür).
 */
const alinacakAy = (o: YillikOlay) => {
  const buAy = bugun().slice(0, 7);
  const ay = o.tarih.slice(0, 7) >= buAy ? o.tarih.slice(0, 7) : buAy;
  return ayaDuser(o, ay) && ay <= ayEkle(buAy + "-01", 1).slice(0, 7) ? ay : null;
};

function OlaySatiri({ o, d, ben, ac, ozet = false }: { o: YilOlayi; d: Durum; ben: Kisi; ac?: (o: YillikOlay) => void; ozet?: boolean }) {
  const { t, dil } = useDil();
  const ay = alinacakAy(o);
  const alir = !o.aylikta && ay && aylikDuzenler(ben) && !d.aylik.some((a) => a.ay === ay && a.durum === "onayli");
  const govde = (
    <>
      <div className="ay-satir-ust">
        <span className="ay-tarih">
          {yillikTarihYaz(o, dil)}
          {o.tarihTbc && <b className="ay-tbc"> · DATE TBC</b>}
        </span>
        {o.etiketler.map((e) => (
          <span key={e} className="ay-kod" dir="ltr">
            {ETIKET_KODU[e]}
          </span>
        ))}
      </div>
      <b>
        <Icerik blok>{[o.yer, o.baslik].filter(Boolean).join(" / ")}</Icerik>
      </b>
      {ozet && o.anaOzet && <Icerik blok>{o.anaOzet}</Icerik>}
    </>
  );
  return (
    <div className="yl-satir" data-yl-olay={o.id}>
      {o.aylikta ? (
        <a className="ay-satir tiklanir" href={`#/aylik/${o.aylikta.planId}`} data-yl-aylik-ac={o.id}>
          {govde}
        </a>
      ) : ac ? (
        <button type="button" className="ay-satir tiklanir" onClick={() => ac(o)}>
          {govde}
        </button>
      ) : (
        <div className="ay-satir">{govde}</div>
      )}
      {o.aylikta ? (
        <a className="yl-aylikta" href={`#/aylik/${o.aylikta.planId}`} data-yl-aylikta={o.id}>
          <Rozet ton="iyi">{t("ylAylikta", { ay: ayAdi(o.aylikta.ay + "-01") })}</Rozet>
        </a>
      ) : alir ? (
        <button type="button" className="dugme dugme-ikincil dugme-kucuk" data-yl-ayliga={o.id} onClick={() => yillikOlayiAyligaAl(ben, o.id, ay) && bildir(t("bYlAyligaAlindi"))}>
          {t("ylAyligaAl", { ay: ayAdi(ay + "-01") })}
        </button>
      ) : null}
    </div>
  );
}

function BelgeAraclari({ belge, yil }: { belge: RefObject<HTMLElement | null>; yil: string }) {
  const { t } = useDil();
  const kopyala = async () => {
    try {
      await navigator.clipboard.writeText(belge.current?.innerText ?? "");
      bildir(t("bKopyalandi"));
    } catch {
      bildir(t("kopyalanamadi"));
    }
  };
  return (
    <>
      <span className="bosluk-esnek" />
      <button className="dugme dugme-ikincil" onClick={kopyala}>
        <ClipboardCopy size={16} /> {t("metniKopyala")}
      </button>
      <button className="dugme dugme-ikincil" onClick={() => wordIndir(`yillik-plan-${yil}.doc`, yilBasligi(yil), belge.current?.innerHTML ?? "")}>
        <FileDown size={16} /> {t("wordIndir")}
      </button>
      <button className="dugme dugme-ikincil" onClick={() => window.print()}>
        <Printer size={16} /> {t("rpYazdir")}
      </button>
    </>
  );
}

const yilBasligi = (yil: string) => metin("ylCiktiBaslik", ciktiDili()).replace("{yil}", yil);
const AYRAC = "—----------------";

/*
 * Çıktı aylığın kağıdına benzer (kurumun yıllık şablonu yok), her arayüz dilinde Arapça: başlık;
 * 1. ana kapsamlar (gri bantta "yer / zaman / olay", özet); 2. ay ay olaylar (ay başlığı, gri bantta
 * "yer / olay" ve kategori kodu, sarı zaman kutusu, açıklama, ** önemi, not).
 */
export function YillikBelgesi({ yil, olaylar: ol, belgeRef }: { yil: string; olaylar: YillikOlay[]; belgeRef?: RefObject<HTMLElement | null> }) {
  const ana = ol.filter((o) => o.anaKapsam);
  const zaman = (o: YillikOlay) => yillikTarihYaz(o, ciktiDili()) + (o.tarihTbc ? " (DATE TBC)" : "");
  return (
    <article ref={belgeRef} className="cikti ay-belge" dir={ciktiYonu()} lang={ciktiDili()} data-yl-belge>
      <h1>{yilBasligi(yil)}</h1>
      {ana.length > 0 && (
        <section>
          <h2>**{metin("ylCiktiAna", ciktiDili()).replace("{yil}", yil)}</h2>
          {ana.map((o) => (
            <div key={o.id} className="ay-kayit">
              <p className="ay-bant">-{[o.yer, zaman(o), o.baslik].filter(Boolean).join(" / ")}</p>
              {o.anaOzet && <p>**{o.anaOzet}</p>}
              <p className="ay-ayrac">{AYRAC}</p>
            </div>
          ))}
        </section>
      )}
      {AYLAR.map((a) => {
        const ay = `${yil}-${a}`;
        const l = ol.filter((o) => o.tarih.slice(0, 7) === ay);
        if (!l.length) return null;
        return (
          <section key={a}>
            <h2>**{ayAdi(ay + "-01", ciktiDili(), "yil")} :</h2>
            {l.map((o) => (
              <div key={o.id} className="ay-kayit" data-yl-belge-olay={o.id}>
                <p className="ay-bant">
                  -{[o.yer, o.baslik].filter(Boolean).join(" / ")}
                  {o.etiketler.length > 0 && (
                    <>
                      {" "}
                      <span className="ay-kirmizi" dir="ltr">
                        {o.etiketler.map((e) => ETIKET_KODU[e]).join(" / ")}
                      </span>
                    </>
                  )}
                </p>
                <p>
                  <span className="ay-sari">{zaman(o)}</span>
                </p>
                {o.aciklama && <p>{o.aciklama}</p>}
                {o.onem && <p>** {o.onem}</p>}
                {(o.baglantilar ?? []).length > 0 && (
                  <>
                    <p>{metin("ayBaglanti", ciktiDili())} :</p>
                    {o.baglantilar!.map((b) => (
                      <p key={b} className="ay-baglanti" dir="ltr">
                        {b}
                      </p>
                    ))}
                  </>
                )}
                {o.not && (
                  <p>
                    <b>{metin("ayNotBolum", ciktiDili())} //</b> {o.not}
                  </p>
                )}
                <p className="ay-ayrac">{AYRAC}</p>
              </div>
            ))}
          </section>
        );
      })}
    </article>
  );
}

/*
 * Olayın düzenleme penceresi aylığınkinin künyesiyle: ad, yer, zaman (gün ya da yalnız ay, bitiş,
 * DATE TBC), açıklama, kategori; önem ve ana kapsam; bağlantı ve not. Kapsam, ekip ve
 * görevlendirme aylıkta.
 */
function OlayDuzenle({ ben, yil, olay, yeni, kapat }: { ben: Kisi; yil: string; olay?: YillikOlay; yeni?: Partial<YillikOlayGirdisi>; kapat: () => void }) {
  const { t } = useDil();
  const [f, setF] = useState<YillikOlayGirdisi>(() => olay ?? { baslik: "", tarih: "", etiketler: [], ...yeni });
  const [acik, setAcik] = useState(() => ({ onem: !!(f.onem || f.anaKapsam), not: !!(f.not || f.baglantilar?.length) }));
  const baglantilar = f.baglantilar?.length ? f.baglantilar : [""];
  const gecerli = !!f.baslik.trim() && !!f.tarih;
  const aySecici = (deger: string, degis: (ay: string) => void, bos: boolean, veri: string) => (
    <select value={deger ? deger.slice(5, 7) : ""} onChange={(e) => degis(e.target.value ? `${yil}-${e.target.value}-01` : "")} {...{ [veri]: "" }}>
      {bos && <option value="">—</option>}
      {!bos && !deger && <option value="">—</option>}
      {AYLAR.map((a) => (
        <option key={a} value={a}>
          {ayAdi(`${yil}-${a}-01`)}
        </option>
      ))}
    </select>
  );
  const kaydet = () => {
    if (!gecerli) return bildir(t(f.baslik.trim() ? "ayGunGerekli" : "ayAdGerekli"));
    if (yillikOlayKaydet(ben, { ...f, baglantilar: baglantilar.filter((b) => b.trim()) })) {
      bildir(t("bAyOlayKaydedildi"));
      kapat();
    }
  };
  const sil = () => olay && confirm(t("ayOlaySilOnay")) && yillikOlaySil(ben, olay.id) && (bildir(t("bAyOlaySilindi")), kapat());
  return (
    <Pencere
      genis
      baslik={t(olay ? "ayOlayDuzenle" : "ayOlayEkle")}
      kapat={kapat}
      altBilgi={
        <div className="form-alt ay-form-alt">
          {olay && (
            <button type="button" className="dugme dugme-sade dugme-kucuk" onClick={sil} title={t("sil")} aria-label={t("sil")}>
              <Trash2 size={16} />
            </button>
          )}
          <span className="bosluk-esnek" />
          <button type="button" className="dugme dugme-ikincil" onClick={kapat}>
            {t("iptal")}
          </button>
          <button type="button" className="dugme" data-yl-kaydet onClick={kaydet}>
            {t("kaydet")}
          </button>
        </div>
      }
    >
      <div className="form ay-duzen">
        <DuzenBolumu baslik={t("ayKunye")} acik>
          <label>
            {t("ayOlay")}
            <input {...icerikAlani} data-yl-baslik autoFocus value={f.baslik} onChange={(e) => setF({ ...f, baslik: e.target.value })} placeholder={ct("القمة العربية")} />
          </label>
          <label className="secim">
            <input type="checkbox" data-yl-yalniz-ay checked={!!f.yalnizAy} onChange={(e) => setF({ ...f, yalnizAy: e.target.checked || undefined, tarih: e.target.checked && f.tarih ? f.tarih.slice(0, 7) + "-01" : f.tarih, bitis: undefined })} />
            {t("ylYalnizAy")}
          </label>
          <div className="satir ay-tarih-satiri">
            <label>
              {t("ayYer")}
              <input {...icerikAlani} value={f.yer ?? ""} onChange={(e) => setF({ ...f, yer: e.target.value })} placeholder={ct("مصر / القاهرة")} />
            </label>
            <label>
              {t(f.yalnizAy ? "ylBasAy" : "ayBas")}
              {f.yalnizAy ? (
                aySecici(f.tarih, (x) => setF({ ...f, tarih: x, bitis: f.bitis && f.bitis < x ? undefined : f.bitis }), false, "data-yl-ay-sec")
              ) : (
                <TarihGirdisi data-yl-tarih value={f.tarih} min={`${yil}-01-01`} onChange={(e) => setF({ ...f, tarih: e.target.value, bitis: f.bitis && f.bitis < e.target.value ? undefined : f.bitis })} />
              )}
            </label>
            <label>
              {t(f.yalnizAy ? "ylBitisAy" : "ayBitis")}
              {f.yalnizAy ? (
                aySecici(f.bitis ?? "", (x) => setF({ ...f, bitis: x || undefined }), true, "data-yl-bitis-ay")
              ) : (
                <TarihGirdisi value={f.bitis ?? ""} min={f.tarih || undefined} onChange={(e) => setF({ ...f, bitis: e.target.value || undefined })} />
              )}
            </label>
            <label className="secim ay-tarih-tbc">
              <input type="checkbox" data-yl-tbc checked={!!f.tarihTbc} onChange={(e) => setF({ ...f, tarihTbc: e.target.checked || undefined })} />
              <span dir="ltr">DATE TBC</span>
            </label>
          </div>
          <label>
            {t("ayAciklama")}
            <textarea {...icerikAlani} value={f.aciklama ?? ""} onChange={(e) => setF({ ...f, aciklama: e.target.value })} />
          </label>
          <div>
            <span className="alan-adi">{t("ayKategori")}</span>
            <div className="ay-etiketler">
              {/* DEPLOYMENT artık kategori değil (aylığın ekibinde iş); eski kayıtta işaretliyse kaldırılabilsin. */}
              {AYLIK_ETIKETLERI.filter((e) => e !== "disGorev" || olay?.etiketler.includes(e)).map((e) => (
                <label key={e} className="secim">
                  <input type="checkbox" checked={f.etiketler.includes(e)} onChange={(x) => setF({ ...f, etiketler: x.target.checked ? [...f.etiketler, e] : f.etiketler.filter((y) => y !== e) })} />
                  <span dir="ltr">{ETIKET_KODU[e]}</span>
                </label>
              ))}
            </div>
          </div>
        </DuzenBolumu>

        <DuzenBolumu baslik={t("ayOnemBolum")} acik={acik.onem} ac={() => setAcik({ ...acik, onem: true })}>
          <label>
            {t("ayOnem")}
            <textarea {...icerikAlani} value={f.onem ?? ""} onChange={(e) => setF({ ...f, onem: e.target.value })} placeholder={ct("وتكمن أهمية الحدث في…")} />
          </label>
          <label className="secim">
            <input type="checkbox" data-yl-ana checked={!!f.anaKapsam} onChange={(e) => setF({ ...f, anaKapsam: e.target.checked || undefined })} />
            {t("ayAnaKapsam")}
          </label>
          {f.anaKapsam && (
            <label>
              {t("ayAnaOzet")}
              <input {...icerikAlani} value={f.anaOzet ?? ""} onChange={(e) => setF({ ...f, anaOzet: e.target.value })} />
            </label>
          )}
        </DuzenBolumu>

        <DuzenBolumu baslik={`${t("ayBaglanti")} · ${t("ayNotBolum")}`} acik={acik.not} ac={() => setAcik({ ...acik, not: true })}>
          <label>
            {t("ayBaglanti")}
            {baglantilar.map((b, i) => (
              <span key={i} className="ay-baglanti-alani">
                <input type="url" dir="ltr" value={b} aria-label={t("ayBaglanti")} onChange={(e) => setF({ ...f, baglantilar: baglantilar.map((x, j) => (j === i ? e.target.value : x)) })} />
              </span>
            ))}
          </label>
          <button type="button" className="dugme dugme-ikincil dugme-kucuk ay-baglanti-ekle" onClick={() => setF({ ...f, baglantilar: [...baglantilar, ""] })}>
            + {t("ayBaglantiEkle")}
          </button>
          <label>
            {t("ayNotBolum")}
            <textarea dir="auto" value={f.not ?? ""} onChange={(e) => setF({ ...f, not: e.target.value })} />
          </label>
        </DuzenBolumu>
      </div>
    </Pencere>
  );
}
