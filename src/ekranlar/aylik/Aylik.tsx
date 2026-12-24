import { ct, virgul } from "../../cikti";
import { ciktiDili, ciktiYonu } from "../../ornekDili";
import { TarihGirdisi } from "../../bilesenler/TarihSaat";
import { Calendar, CalendarCheck, CalendarFold, Check, ChevronLeft, ChevronRight, ClipboardCopy, FileDown, Plus, Printer, Trash2, Undo2 } from "lucide-react";
import { useAdimDurumu } from "../../yol";
import { useRef, useState, type ReactNode, type RefObject } from "react";
import { Bos, Icerik, Kart, Pencere, Rozet, bildir, icerikAlani } from "../../bilesenler/Parcalar";
import { wordIndir } from "../../bilesenler/indir";
import { aralikYaz, metin, tarihYaz, useDil } from "../../dil";
import { ETIKET_KODU, GOREV_KODU, IS_KODU, SATIR_KODU, aylikGorevAdi, ekipGruplari, gorevKumeleri, gorevler, isKodlari, kapsamOzeti, olayBaglantilari, olayIsleri, olayKategorileri, olaylar, olaySonu } from "../../aylik";
import { EkipSatirDuzeni, OZEL_MUHABIR_GOREVI, bosEkipSatiri, ekipHazirGorevler, ekipSatiriAc, ekipSatiriKisileri, type EkipSatiri } from "../OzelEkip";
import { kisiAr } from "../../etiketler";
import { aylikDurum, aylikDuzenler, aylikKilitliPlan, aylikOlayKaydet, aylikOlaySil, yillikOlayiAyligaAl, type AylikOlayGirdisi } from "../../eylemler";
import { PlanSorumlusu } from "../../bilesenler/PlanSorumlusu";
import { ayinYillikAdaylari, yillikTarihYaz } from "../../yillik";
import { ayEkle, aySonu, bugun, gunEkle } from "../../tarih";
import { AYLIK_EKIP_GOREVLERI, AYLIK_GOREV_TURLERI, AYLIK_ISLERI, AYLIK_KATEGORILERI, AYLIK_SATIR_TURLERI, kisiBul, useVeri, type AylikEkip, type AylikGorevTuru, type AylikGun, type AylikIsi, type AylikOlay, type AylikPlan, type Durum, type Kisi } from "../../veri";
import { planAdimiYapabilir } from "../../yetki";
import { AdimYetkilileri } from "../organizasyon/PlanYetkileri";
import { TakvimdenListe } from "../takvim/Planlarda";
import { PlanBasiKalibi, adimlariKur } from "../../bilesenler/PlanBasi";

/*
 * Aylık plan kurumun "الخطة الشهرية المتوقعة" şablonunun hiyerarşisiyle:
 * ay planı → bölüm (ana kapsamlar, öne çıkan olaylar ve etkinlikler,
 * görevlendirmeler) → olay → kapsam günü → satır. Ana kapsam ayrı kayıt
 * değil, işaretli olay: 1. bölümde özetiyle, 2. bölümde ayrıntısıyla.
 * Görevlendirme tablosu olaylardan türer. Plan görünümü çalışma ekranı,
 * çıktı şablonun kağıdı. Kesin plan ama bağlayıcı değil: olaylar Weekly'de
 * yeniden değerlendirilir (aylik.ts → haftayaDusenler), Next Day'le bağı yok.
 */
type Form = { olay?: AylikOlay; yeni?: Partial<AylikOlayGirdisi> };

export function Aylik({ ben, planId }: { ben: Kisi; planId?: string }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const buAy = bugun().slice(0, 7);
  const [ay, setAy] = useState(() => v.aylik.find((a) => a.id === planId)?.ay ?? buAy);
  const [gorunum, setGorunum] = useAdimDurumu<"plan" | "cikti">("aylik:gorunum", "plan");
  const [form, setForm] = useState<Form | null>(null);
  const belge = useRef<HTMLElement>(null);
  const plan = v.aylik.find((a) => a.ay === ay);
  const bas = ay + "-01";
  const duzenler = aylikDuzenler(ben) && plan?.durum !== "onayli";
  const onaylar = planAdimiYapabilir(ben, "ayOnay");
  const kaydir = (n: number) => setAy(ayEkle(bas, n).slice(0, 7));
  const ol = olaylar(plan);
  const ana = ol.filter((o) => o.anaKapsam);
  const gorev = gorevler(plan);
  const ac = duzenler ? (o: AylikOlay) => setForm({ olay: o }) : undefined;
  const ekle = (yeni: Partial<AylikOlayGirdisi>) => setForm({ yeni });
  const yillikAdaylari = ayinYillikAdaylari(v, ay);

  return (
    <>
      {/* Üst kısım plan ekranlarının ortak kalıbıyla (bilesenler/PlanBasi): ‹ ay ›, "Sıradaki" kartı, Plan/Çıktı. */}
      <PlanBasiKalibi
        geri={
          <button type="button" className="dugme dugme-sade dugme-ikon pb-geri" onClick={() => kaydir(-1)} aria-label={t("oncekiAy")} title={t("oncekiAy")}>
            <ChevronLeft size={18} className="yon" />
          </button>
        }
        baslik={<span aria-live="polite">{t("mAylik")} · {tarihYaz(bas, dil, "ay")}</span>}
        baslikTekrar={false}
        uc={
          <button type="button" className="dugme dugme-sade dugme-ikon" onClick={() => kaydir(1)} aria-label={t("sonrakiAy")} title={t("sonrakiAy")}>
            <ChevronRight size={18} className="yon" />
          </button>
        }
        adimlar={adimlariKur(["hazirlik", "onayli"] as const, plan?.durum === "onayli" ? "onayli" : "hazirlik", (d) => ({ ad: t(d === "onayli" ? "ayOnayli" : "hazirlaniyor") }))}
        metin={
          plan?.durum === "hazirlik" && !onaylar && ol.length > 0 ? (
            <>
              {t("ayOnayYetkili")} <AdimYetkilileri adim="ayOnay" />
            </>
          ) : null
        }
        dugmeler={
          <>
            {plan && plan.durum === "hazirlik" && onaylar && ol.length > 0 && (
              <button className="dugme" data-ay-onayla onClick={() => confirm(t("ayOnayOnay")) && aylikDurum(ben, plan.id, "onayli") && bildir(t("bAyOnaylandi"))}>
                <Check size={16} /> {t("ayOnayla")}
              </button>
            )}
            {plan && plan.durum === "onayli" && onaylar && (
              <button className="dugme dugme-sade" data-ay-geri-al onClick={() => aylikDurum(ben, plan.id, "hazirlik") && bildir(t("bAyHazirliga"))}>
                <Undo2 size={16} /> {t("hazirligaGeriAl")}
              </button>
            )}
          </>
        }
        kunye={<PlanSorumlusu ben={ben} tur="aylik" donem={ay} sorumluId={plan?.sorumluId} />}
        araclar={
          <>
            <div className="secim-grubu" role="tablist">
              {(["plan", "cikti"] as const).map((g) => (
                <button key={g} type="button" role="tab" aria-selected={gorunum === g} data-ay-gorunum={g} className={`dugme dugme-kucuk ${gorunum === g ? "" : "dugme-ikincil"}`} onClick={() => setGorunum(g)}>
                  {t(g === "plan" ? "ayPlanGorunum" : "ayCiktiGorunum")}
                </button>
              ))}
            </div>
            {gorunum === "cikti" && ol.length > 0 && <BelgeAraclari belge={belge} ay={ay} />}
          </>
        }
      />

      {gorunum === "cikti" ? (
        ol.length ? (
          <div className="cikti-sarici ara-ust-2">
            <AylikBelgesi plan={plan!} d={v} belgeRef={belge} />
          </div>
        ) : (
          <Bos metin={t("ayBos")} ikon={<Calendar size={28} />} />
        )
      ) : (
        <>
          <AyBolumu no={1} baslik={t("ayAnaKapsamlar")} sayi={ana.length} ekle={duzenler && <EkleDugme metin={t("ayAnaKapsamEkle")} veri="ana" tikla={() => ekle({ anaKapsam: true })} />}>
            {ana.map((o) => (
              <OlaySatiri key={o.id} o={o} d={v} ac={ac} ozet />
            ))}
          </AyBolumu>
          <AyBolumu
            no={2}
            baslik={t("ayOneCikanlar")}
            sayi={ol.length}
            ekle={
              duzenler && (
                <>
                  <EkleDugme metin={t("ayOlayEkle")} veri="olay" tikla={() => ekle({})} birincil />
                  <EkleDugme metin={t("ayUlusGunEkle")} veri="gun" tikla={() => ekle({ tur: "gun" })} />
                </>
              )
            }
          >
            {gunGruplari(ol).map(([gun, l]) => (
              <div key={gun} className="ay-gun-grubu">
                <h3 className="ay-gun-baslik">{tarihYaz(gun, dil, "tam")}</h3>
                {l.map((o) => (
                  <OlaySatiri key={o.id} o={o} d={v} ac={ac} />
                ))}
              </div>
            ))}
          </AyBolumu>
          <AyBolumu no={3} baslik={t("ayGorevler")} sayi={gorev.length}>
            {gorevKumeleri(plan).map((k) => (
              <div key={k.tur ?? "eski"} className="ay-gun-grubu" data-ay-gorev-kumesi={k.tur ?? ""}>
                <h3 className="ay-gun-baslik">{t(k.tur ? `ayGorev_${k.tur}` : "ayGorevTuru")}</h3>
                {k.olaylar.map((o) => (
                  <OlaySatiri key={o.id} o={o} d={v} ac={ac} gorev />
                ))}
              </div>
            ))}
          </AyBolumu>
          {yillikAdaylari.length > 0 && (
            // Bu aya düşen, henüz alınmamış yıllık olaylar (yillik.ts → ayinYillikAdaylari); künyesi aylığa geçer.
            <Kart baslik={t("ylYillikten")} ikon={<CalendarFold size={18} />} className="ara-ust-2 ay-yillikten">
              {yillikAdaylari.map((o) => (
                <div key={o.id} className="yl-satir" data-ay-yillik-olay={o.id}>
                  <div className="ay-satir">
                    <span className="ay-tarih">
                      {yillikTarihYaz(o, dil)}
                      {o.tarihTbc && <b className="ay-tbc"> · DATE TBC</b>}
                    </span>
                    <b>
                      <Icerik blok>{[o.yer, o.baslik].filter(Boolean).join(" / ")}</Icerik>
                    </b>
                  </div>
                  {duzenler && (
                    <button type="button" className="dugme dugme-ikincil dugme-kucuk" data-ay-yillik-al={o.id} onClick={() => yillikOlayiAyligaAl(ben, o.id, ay) && bildir(t("bYlAyligaAlindi"))}>
                      <Plus size={14} /> {t("planaEkle")}
                    </button>
                  )}
                </div>
              ))}
            </Kart>
          )}
          <Kart baslik={t("takvimdenAy")} ikon={<CalendarCheck size={18} />} className="ara-ust-2">
            <TakvimdenListe ben={ben} bas={bas} bit={aySonu(bas)} tur="aylik" planId={plan?.id} ekleyebilir={aylikDuzenler(ben)} eklemeMetni={t("planaEkle")} />
          </Kart>
        </>
      )}

      {form && <OlayDuzenle ben={ben} ay={ay} olay={form.olay} yeni={form.yeni} kapat={() => setForm(null)} />}
    </>
  );
}

/** Olaylar başladıkları güne göre; şablonun 2. bölümü tarih sırasıyla. */
const gunGruplari = (l: AylikOlay[]): [string, AylikOlay[]][] => {
  const m = new Map<string, AylikOlay[]>();
  for (const o of l) m.set(o.tarih, [...(m.get(o.tarih) ?? []), o]);
  return [...m];
};

export function AyBolumu({ no, baslik, sayi, ekle, children }: { no: number; baslik: string; sayi: number; ekle?: ReactNode; children: ReactNode }) {
  const { t } = useDil();
  return (
    <section className="kart ay-bolum ara-ust-2" data-ay-bolum={no}>
      <header className="ay-bolum-ust">
        <span className="ay-bolum-no">{no}</span>
        <h2>{baslik}</h2>
        <span className="sayi-hap">{sayi}</span>
        <span className="bosluk-esnek" />
        {ekle}
      </header>
      {sayi ? <div className="ay-satirlar">{children}</div> : <p className="bos-kucuk">{t("ayBolumBos")}</p>}
    </section>
  );
}

export function EkleDugme({ metin: m, veri, tikla, birincil = false }: { metin: string; veri: string; tikla: () => void; birincil?: boolean }) {
  return (
    <button type="button" className={`dugme dugme-kucuk ${birincil ? "" : "dugme-ikincil"}`} data-ay-ekle={veri} onClick={tikla}>
      <Plus size={14} /> {m}
    </button>
  );
}

/*
 * Bölüm satırı: yer / olay, gün, kategori kodları, kapsam ve ekip özeti.
 * Ana kapsamda kapsam cümlesi, görevlendirmede gidiş-dönüş öne çıkar.
 */
function OlaySatiri({ o, d, ac, ozet = false, gorev = false }: { o: AylikOlay; d: Durum; ac?: (o: AylikOlay) => void; ozet?: boolean; gorev?: boolean }) {
  const { t, dil, ad } = useDil();
  const gunSayisi = o.gunler.filter((g) => g.satirlar.length).length;
  const isler = isKodlari(o);
  const ekip = o.ekip.map((e) => (e.tbc ? "TBC" : e.ad || ad(kisiBul(d, e.kisiId ?? "")) || "TBC"));
  const ic = (
    <>
      <div className="ay-satir-ust">
        <span className="ay-tarih">
          {olaySonu(o) > o.tarih ? aralikYaz(o.tarih, olaySonu(o), dil) : tarihYaz(o.tarih, dil)}
          {o.tarihTbc && <b className="ay-tbc" data-ay-tbc> · DATE TBC</b>}
        </span>
        {o.tur === "gun" && <Rozet>{t("ayUlusGun")}</Rozet>}
        {o.yillikOlayId && <Rozet title={t("ylYillikten")}>{t("ylYillik")}</Rozet>}
        {olayKategorileri(o).map((e) => (
          <span key={e} className="ay-kod" dir="ltr">
            {ETIKET_KODU[e]}
          </span>
        ))}
      </div>
      <b>
        <Icerik blok>{[o.yer, o.baslik].filter(Boolean).join(" / ")}</Icerik>
      </b>
      {ozet && (o.anaOzet || kapsamOzeti(o)) && <Icerik blok>{[o.anaOzet, kapsamOzeti(o) && `( ${kapsamOzeti(o)} )`].filter(Boolean).join(" ")}</Icerik>}
      {(gunSayisi > 0 || ekip.length > 0 || isler.length > 0 || (gorev && o.gorev)) && (
        <small className="sonuk-yazi ay-satir-alt">
          {gunSayisi > 0 && <span>{t("ayGunSayisi", { n: gunSayisi })}</span>}
          {ekip.length > 0 && <Icerik>{ekip.join(virgul())}</Icerik>}
          {isler.length > 0 && (
            <span className="ay-kod" dir="ltr" data-ay-isler-yazi>
              {isler.join(" / ")}
            </span>
          )}
          {gorev && o.gorev && <span>{[o.gorev.gidis && tarihYaz(o.gorev.gidis, dil), o.gorev.donus && tarihYaz(o.gorev.donus, dil)].filter(Boolean).join(" → ")}</span>}
        </small>
      )}
    </>
  );
  return ac ? (
    <button type="button" className="ay-satir tiklanir" data-ay-olay={o.id} onClick={() => ac(o)}>
      {ic}
    </button>
  ) : (
    <div className="ay-satir" data-ay-olay={o.id}>
      {ic}
    </div>
  );
}

function BelgeAraclari({ belge, ay }: { belge: RefObject<HTMLElement | null>; ay: string }) {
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
      <button className="dugme dugme-ikincil" onClick={() => wordIndir(`aylik-plan-${ay}.doc`, ayBasligi(ay), belge.current?.innerHTML ?? "")}>
        <FileDown size={16} /> {t("wordIndir")}
      </button>
      <button className="dugme dugme-ikincil" onClick={() => window.print()}>
        <Printer size={16} /> {t("rpYazdir")}
      </button>
    </>
  );
}

const ayAdiAr = (ay: string) => tarihYaz(ay + "-01", ciktiDili(), "ay");
const ayBasligi = (ay: string) => `${metin("ayCiktiBaslik", ciktiDili())} ${ayAdiAr(ay)}`;
const gunYaz = (bas: string, bit?: string) => (bit && bit > bas ? aralikYaz(bas, bit, ciktiDili()) : tarihYaz(bas, ciktiDili(), "uzun"));
const ekipAdi = (d: Durum, e: AylikEkip) => (e.tbc ? "TBC" : e.ad || kisiAr(kisiBul(d, e.kisiId ?? "")) || "TBC");
/* Belgenin ekip satırları görev başına tek satır (özel yayının belgesindeki gibi); birden çok muhabirde çoğul ad. */
const ekipYazilari = (d: Durum, o: AylikOlay): string[] =>
  ekipGruplari(o.ekip).map((g) => `${g.gorev === "muhabir" && g.kisiler.length > 1 ? ct(OZEL_MUHABIR_GOREVI) : aylikGorevAdi(g.gorev)} : ${g.kisiler.map((e) => ekipAdi(d, e)).join(virgul())}`);
const AYRAC = "—----------------";

/*
 * Çıktı şablonun kağıdı, her arayüz dilinde Arapça: başlık; 1. ana kapsamlar
 * (gri bantta "yer / gün / olay", planlanan kapsam cümlesi); 2. öne çıkan
 * olaylar (gri bantta "yer / olay" ve kırmızı kategori kodu, sarı tarih
 * kutusu, açıklama, ** önemi, önerilen kapsam: süre ve gün gün satırlar,
 * ekip, bağlantı, not); 3. görevlendirme tablosu.
 */
export function AylikBelgesi({ plan, d, belgeRef }: { plan: AylikPlan; d: Durum; belgeRef?: RefObject<HTMLElement | null> }) {
  const ol = olaylar(plan);
  const ana = ol.filter((o) => o.anaKapsam);
  const kodlar = (o: AylikOlay) =>
    olayKategorileri(o).length > 0 && (
      <>
        {" "}
        <span className="ay-kirmizi" dir="ltr">
          {olayKategorileri(o).map((e) => ETIKET_KODU[e]).join(" / ")}
        </span>
      </>
    );
  return (
    <article ref={belgeRef} className="cikti ay-belge" dir={ciktiYonu()} lang={ciktiDili()}>
      <h1>{ayBasligi(plan.ay)}</h1>
      {ana.length > 0 && (
        <section>
          <h2>**{metin("ayCiktiAna", ciktiDili()).replace("{ay}", ayAdiAr(plan.ay))}</h2>
          {ana.map((o) => (
            <div key={o.id} className="ay-kayit">
              <p className="ay-bant">
                -{[o.yer, gunYaz(o.tarih, o.bitis) + (o.tarihTbc ? " (DATE TBC)" : ""), o.baslik].filter(Boolean).join(" / ")}
              </p>
              {o.anaOzet && <p>**{o.anaOzet}</p>}
              {kapsamOzeti(o) && <p>{metin("ayKapsamCumlesi", ciktiDili()).replace("{tur}", kapsamOzeti(o))}</p>}
              <p className="ay-ayrac">{AYRAC}</p>
            </div>
          ))}
        </section>
      )}
      <section>
        <h2>**{metin("ayCiktiOlaylar", ciktiDili()).replace("{ay}", ayAdiAr(plan.ay))} :</h2>
        {ol.map((o) => {
          const kapsam = o.gunler.filter((g) => g.satirlar.length);
          return (
            <div key={o.id} className="ay-kayit" data-ay-belge-olay={o.id}>
              <p className="ay-bant">
                -{o.tur === "gun" && `${metin("ayUlusGun", ciktiDili())} / `}
                {[o.yer, o.baslik].filter(Boolean).join(" / ")}
                {kodlar(o)}
              </p>
              <p>
                <span className="ay-sari">
                  {gunYaz(o.tarih, o.bitis)}
                  {o.tarihTbc && " (DATE TBC)"}
                </span>
              </p>
              {o.aciklama && <p>{o.aciklama}</p>}
              {o.onem && <p>** {o.onem}</p>}
              {kapsam.length > 0 && (
                <>
                  <p>
                    <b className="ay-alti-cizili">{metin("ayKapsamBolum", ciktiDili())}:</b>
                  </p>
                  {(o.kapsamBas || o.kapsamBit) && (
                    <p>
                      <b>{metin("ayKapsamSuresi", ciktiDili())}:</b> {gunYaz(o.kapsamBas ?? o.tarih, o.kapsamBit)}
                    </p>
                  )}
                  {kapsam.map((g) => (
                    <div key={g.tarih}>
                      <p>
                        <span className="ay-sari">{tarihYaz(g.tarih, ciktiDili(), "kisa")}</span>
                      </p>
                      {g.satirlar.map((s) => (
                        <p key={s.id}>
                          <b dir="ltr">{[SATIR_KODU[s.tur], s.tbc && "TBC"].filter(Boolean).join(" ")}</b>
                          {SATIR_KODU[s.tur] || s.tbc ? " / " : ""}
                          {s.metin}
                        </p>
                      ))}
                    </div>
                  ))}
                </>
              )}
              {(o.ekip.length > 0 || olayIsleri(o).length > 0) && (
                <>
                  <p>
                    <b className="ay-alti-cizili">{metin("ayEkipBolum", ciktiDili())}:</b>
                  </p>
                  {ekipYazilari(d, o).map((x) => (
                    <p key={x}>{x}</p>
                  ))}
                  {olayIsleri(o).length > 0 && (
                    <p data-ay-belge-isler>
                      <b dir="ltr">{isKodlari(o).join(" / ")}</b>
                    </p>
                  )}
                </>
              )}
              {/* Kullanıcı: bağlantılar başlığın yanında değil, altında satır satır. */}
              {olayBaglantilari(o).length > 0 && (
                <>
                  <p>{metin("ayBaglanti", ciktiDili())} :</p>
                  {olayBaglantilari(o).map((b) => (
                    // Adres Latin harfli: kullanıcı sola yaslı istedi; dir Word'de de hizayı veriyor.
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
          );
        })}
      </section>
      {gorevKumeleri(plan).map((k) => (
        <section key={k.tur ?? "eski"} data-ay-gorev-tablosu={k.tur ?? ""}>
          <table className="ay-tablo">
            <thead>
              <tr>
                <th colSpan={3}>
                  **{metin(k.tur ? `ayCiktiGorev_${k.tur}` : "ayCiktiGorevler", ciktiDili()).replace("{ay}", ayAdiAr(plan.ay))}
                </th>
              </tr>
              <tr>
                <th>{metin("ayTabloKapsam", ciktiDili())}</th>
                <th>{metin("ayTabloUlke", ciktiDili())}</th>
                <th>{metin("ayTabloTarih", ciktiDili())}</th>
              </tr>
            </thead>
            <tbody>
              {k.olaylar.map((o) => (
                <tr key={o.id}>
                  <td>
                    <b>{o.baslik}</b>
                    <br />
                    {gunYaz(o.kapsamBas ?? o.tarih, o.kapsamBit ?? o.bitis)}
                    {ekipYazilari(d, o).map((x) => (
                      <span key={x}>
                        <br />
                        {x}
                      </span>
                    ))}
                  </td>
                  <td>{o.yer}</td>
                  <td>
                    {o.gorev?.gidis && `${metin("ayGidis", ciktiDili())} : ${tarihYaz(o.gorev.gidis, ciktiDili(), "kisa")}`}
                    {o.gorev?.donus && (
                      <>
                        <br />
                        {`${metin("ayDonus", ciktiDili())} : ${tarihYaz(o.gorev.donus, ciktiDili(), "kisa")}`}
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </article>
  );
}

const yeniId = () => Math.random().toString(36).slice(2, 10);

/** Kapsam günleri: kapsam süresi (yoksa olayın günleri), en çok 31; var olan satırlar korunur. */
const gunleriKur = (f: Pick<AylikOlayGirdisi, "tarih" | "bitis" | "kapsamBas" | "kapsamBit" | "gunler">): AylikGun[] => {
  const bas = f.kapsamBas || f.tarih;
  if (!bas) return [];
  const bit = f.kapsamBit || f.bitis || f.tarih;
  const son = bit && bit > bas ? bit : bas;
  const l: AylikGun[] = [];
  for (let g = bas; g <= son && l.length < 31; g = gunEkle(g, 1)) l.push(f.gunler.find((x) => x.tarih === g) ?? { tarih: g, satirlar: [] });
  return l;
};

/** Şablondaki başlıkla bir düzenleme bölümü; boş isteğe bağlı bölüm "+ …" düğmesiyle açılır. */
export function DuzenBolumu({ baslik, acik, ac, acMetni, children }: { baslik: string; acik: boolean; ac?: () => void; acMetni?: string; children: ReactNode }) {
  if (!acik && ac)
    return (
      <button type="button" className="dugme dugme-ikincil dugme-kucuk ay-bolum-ac" onClick={ac}>
        <Plus size={14} /> {acMetni ?? baslik}
      </button>
    );
  return (
    <fieldset className="ay-duzen-bolum">
      <legend>{baslik}</legend>
      {children}
    </fieldset>
  );
}

/*
 * Olayın tek düzenleme penceresi, şablonun başlıklarıyla alt alta: künye,
 * önemi, önerilen kapsam, ekip (yapılacak iş ve görevlendirme günleri içinde), bağlantı ve not. Zorunlu
 * yalnız ad ve gün; isteğe bağlı bölümler boşken kapalı, küçük olay iki
 * satırda biter. Uluslararası günde yalnız künye, açıklama ve not.
 */
/*
 * Ekip özel yayının ekip düzeniyle seçilir (kullanıcı: "tıpkı özel yayındaki gibi"): görev görev satırlar,
 * kişiler kutucuklardan. Kayıtta kişi kişi durur; yerleşik görevler koduyla, Weekly'deki karşılığı değişmesin.
 */
const yerlesikGorev = (yazi: string) => (yazi === OZEL_MUHABIR_GOREVI ? "muhabir" : AYLIK_EKIP_GOREVLERI.find((g) => aylikGorevAdi(g) === yazi.trim()) ?? yazi.trim());
const ekipSatirlari = (hazir: string[], ekip: AylikEkip[]): EkipSatiri[] =>
  ekip.length
    ? ekipGruplari(ekip).map((g, i) => ({
        ...ekipSatiriAc(hazir, String(i), g.gorev === "muhabir" ? OZEL_MUHABIR_GOREVI : aylikGorevAdi(g.gorev), g.kisiler.filter((e) => !e.tbc && (e.kisiId || e.ad?.trim())).map((e) => ({ kisiId: e.kisiId ?? "", ad: e.kisiId ? "" : (e.ad ?? "") }))),
        tbc: g.kisiler.some((e) => e.tbc),
      }))
    : [bosEkipSatiri(hazir)];
const satirlardanEkip = (l: EkipSatiri[]): AylikEkip[] =>
  l.flatMap((x) => {
    const gorev = yerlesikGorev(x.gorev);
    if (!gorev) return [];
    return [...ekipSatiriKisileri(x).map((k): AylikEkip => (k.kisiId ? { gorev, kisiId: k.kisiId } : { gorev, ad: k.ad.trim() })), ...(x.tbc ? [{ gorev, tbc: true as const }] : [])];
  });

function OlayDuzenle({ ben, ay, olay, yeni, kapat }: { ben: Kisi; ay: string; olay?: AylikOlay; yeni?: Partial<AylikOlayGirdisi>; kapat: () => void }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const [f, setF] = useState<AylikOlayGirdisi>(() => {
    const x: AylikOlayGirdisi = olay ?? { baslik: "", tarih: "", etiketler: [], gunler: [], ekip: [], ...yeni };
    return { ...x, etiketler: olayKategorileri(x), isler: olayIsleri(x) };
  });
  // Kameraman, sunucu, yapımcı aylığın eski görevleri: seçimde kalıyor.
  const hazir = [...new Set([...ekipHazirGorevler(), ...AYLIK_EKIP_GOREVLERI.filter((g) => g !== "muhabir").map(aylikGorevAdi)])];
  const [ekip, setEkip] = useState<EkipSatiri[]>(() => ekipSatirlari(hazir, f.ekip));
  const gunMu = f.tur === "gun";
  const [acik, setAcik] = useState(() => ({
    onem: !!(f.onem || f.anaKapsam),
    kapsam: f.gunler.some((g) => g.satirlar.length) || !!f.kapsamBas,
    not: !!(f.not || olayBaglantilari(f).length),
  }));
  const gunler = gunleriKur(f);
  // Boş olsa da bir alan görünsün; eski tek bağlantı da listede gelir.
  const baglantiAlanlari = f.baglantilar ?? (olayBaglantilari(f).length ? olayBaglantilari(f) : [""]);
  const gecerli = !!f.baslik.trim() && !!f.tarih;
  const gunDegis = (tarih: string, satirlar: AylikGun["satirlar"]) => setF((x) => ({ ...x, gunler: gunleriKur(x).map((g) => (g.tarih === tarih ? { ...g, satirlar } : g)) }));
  const isSec = (i: AylikIsi, secili: boolean, tur?: AylikGorevTuru) =>
    setF((x) => ({ ...x, isler: AYLIK_ISLERI.filter((y) => (y === i ? secili : x.isler?.includes(y))), ...(i === "deployment" && { gorev: secili ? { ...x.gorev, ...(tur && { tur }) } : undefined }) }));
  // Günü onaylı aya düşen olay kaydedilmez; sebep gün seçilir seçilmez yazılı, onaylayan buradan hazırlığa alır.
  const kilitli = aylikKilitliPlan(v, { id: olay?.id, tarih: f.tarih });
  const kilitMetni = kilitli && t("ayKilitli", { ay: tarihYaz(kilitli.ay + "-01", dil, "ay") });
  const kaydet = () => {
    if (!gecerli) return bildir(t(f.baslik.trim() ? "ayGunGerekli" : "ayAdGerekli"));
    if (kilitMetni) return bildir(kilitMetni);
    if (aylikOlayKaydet(ben, { ...f, ...(!gunMu && { ekip: satirlardanEkip(ekip) }), gunler: gunler.filter((g) => g.satirlar.length) })) {
      bildir(t("bAyOlayKaydedildi"));
      kapat();
    }
  };
  const sil = () => olay && confirm(t("ayOlaySilOnay")) && aylikOlaySil(ben, olay.id) && (bildir(t("bAyOlaySilindi")), kapat());

  return (
    <Pencere
      genis
      baslik={t(gunMu ? "ayUlusGunDuzenle" : olay ? "ayOlayDuzenle" : "ayOlayEkle")}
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
          <button type="button" className="dugme" data-ay-kaydet onClick={kaydet}>
            {t("kaydet")}
          </button>
        </div>
      }
    >
      <div className="form ay-duzen">
        <DuzenBolumu baslik={t("ayKunye")} acik>
          <label>
            {t("ayOlay")}
            <input {...icerikAlani} data-ay-baslik autoFocus value={f.baslik} onChange={(e) => setF({ ...f, baslik: e.target.value })} placeholder={gunMu ? ct("اليوم العالمي للقهوة") : ct("القمة العربية الطارئة")} />
          </label>
          {/* Yer, başlangıç, bitiş ve Date TBC tek satırda dört kolon (kullanıcı: uzun alanlar sıkışsın). */}
          <div className={`satir${gunMu ? "" : " ay-tarih-satiri"}`}>
            {!gunMu && (
              <label>
                {t("ayYer")}
                <input {...icerikAlani} value={f.yer ?? ""} onChange={(e) => setF({ ...f, yer: e.target.value })} placeholder={ct("مصر / القاهرة")} />
              </label>
            )}
            <label>
              {t("ayBas")}
              <TarihGirdisi data-ay-tarih value={f.tarih} min={ay + "-01"} onChange={(e) => setF({ ...f, tarih: e.target.value, bitis: f.bitis && f.bitis < e.target.value ? undefined : f.bitis })} />
            </label>
            {!gunMu && (
              <label>
                {t("ayBitis")}
                <TarihGirdisi value={f.bitis ?? ""} min={f.tarih || undefined} onChange={(e) => setF({ ...f, bitis: e.target.value || undefined })} />
              </label>
            )}
            {!gunMu && (
              <label className="secim ay-tarih-tbc">
                <input type="checkbox" data-ay-tarih-tbc checked={!!f.tarihTbc} onChange={(e) => setF({ ...f, tarihTbc: e.target.checked || undefined })} />
                <span dir="ltr">DATE TBC</span>
              </label>
            )}
          </div>
          {kilitli && (
            <p className="uyari-yazi ay-kilitli" data-ay-kilitli={kilitli.ay}>
              {kilitMetni}
              {planAdimiYapabilir(ben, "ayOnay") && (
                <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => aylikDurum(ben, kilitli.id, "hazirlik") && bildir(t("bAyHazirliga"))} data-ay-kilit-ac>
                  <Undo2 size={14} /> {t("hazirligaGeriAl")}
                </button>
              )}
            </p>
          )}
          <label>
            {t("ayAciklama")}
            <textarea {...icerikAlani} value={f.aciklama ?? ""} onChange={(e) => setF({ ...f, aciklama: e.target.value })} />
          </label>
          <div>
            <span className="alan-adi">{t("ayKategori")}</span>
            <div className="ay-etiketler">
              {AYLIK_KATEGORILERI.map((e) => (
                <label key={e} className="secim">
                  <input type="checkbox" checked={f.etiketler.includes(e)} onChange={(x) => setF({ ...f, etiketler: x.target.checked ? [...f.etiketler, e] : f.etiketler.filter((y) => y !== e) })} />
                  <span dir="ltr">{ETIKET_KODU[e]}</span>
                </label>
              ))}
            </div>
          </div>
        </DuzenBolumu>

        {!gunMu && (
          <>
            <DuzenBolumu baslik={t("ayOnemBolum")} acik={acik.onem} ac={() => setAcik({ ...acik, onem: true })}>
              <label>
                {t("ayOnem")}
                <textarea {...icerikAlani} data-ay-onem value={f.onem ?? ""} onChange={(e) => setF({ ...f, onem: e.target.value })} placeholder={ct("وتكمن أهمية الحدث في…")} />
              </label>
              <label className="secim">
                <input type="checkbox" data-ay-ana checked={!!f.anaKapsam} onChange={(e) => setF({ ...f, anaKapsam: e.target.checked || undefined })} />
                {t("ayAnaKapsam")}
              </label>
              {f.anaKapsam && (
                <label>
                  {t("ayAnaOzet")}
                  <input {...icerikAlani} value={f.anaOzet ?? ""} onChange={(e) => setF({ ...f, anaOzet: e.target.value })} placeholder={ct("من المخطط أن تبدأ التغطية…")} />
                </label>
              )}
            </DuzenBolumu>

            <DuzenBolumu baslik={t("ayKapsamBolum")} acik={acik.kapsam} ac={() => setAcik({ ...acik, kapsam: true })} acMetni={t("ayKapsamAc")}>
              <div className="satir">
                <label>
                  {t("ayKapsamSuresi")} · {t("ayBas")}
                  <TarihGirdisi value={f.kapsamBas ?? ""} onChange={(e) => setF({ ...f, kapsamBas: e.target.value || undefined })} />
                </label>
                <label>
                  {t("ayKapsamSuresi")} · {t("ayBitis")}
                  <TarihGirdisi value={f.kapsamBit ?? ""} min={f.kapsamBas || f.tarih || undefined} onChange={(e) => setF({ ...f, kapsamBit: e.target.value || undefined })} />
                </label>
              </div>
              {gunler.map((g) => (
                <div key={g.tarih} className="ay-gun" data-ay-gun={g.tarih}>
                  <b>{tarihYaz(g.tarih, dil, "tam")}</b>
                  {g.satirlar.map((s, i) => (
                    <div key={s.id} className="ay-kapsam-satiri">
                      <select value={s.tur} aria-label={t("ayKapsamBolum")} onChange={(e) => gunDegis(g.tarih, g.satirlar.map((x, j) => (j === i ? { ...x, tur: e.target.value as typeof s.tur } : x)))}>
                        {AYLIK_SATIR_TURLERI.map((tr) => (
                          <option key={tr} value={tr}>
                            {SATIR_KODU[tr] || t("ayDiger")}
                          </option>
                        ))}
                      </select>
                      <input {...icerikAlani} value={s.metin} aria-label={t("ayAciklama")} onChange={(e) => gunDegis(g.tarih, g.satirlar.map((x, j) => (j === i ? { ...x, metin: e.target.value } : x)))} />
                      <label className="secim">
                        <input type="checkbox" checked={!!s.tbc} onChange={(e) => gunDegis(g.tarih, g.satirlar.map((x, j) => (j === i ? { ...x, tbc: e.target.checked || undefined } : x)))} />
                        TBC
                      </label>
                      <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => gunDegis(g.tarih, g.satirlar.filter((_, j) => j !== i))} title={t("cikar")} aria-label={t("cikar")}>
                        ×
                      </button>
                    </div>
                  ))}
                  <button type="button" className="dugme dugme-sade dugme-kucuk" data-ay-satir-ekle onClick={() => gunDegis(g.tarih, [...g.satirlar, { id: yeniId(), tur: g.satirlar.length ? "live" : "pkg", metin: "" }])}>
                    <Plus size={14} /> {t("aySatirEkle")}
                  </button>
                </div>
              ))}
            </DuzenBolumu>

            <DuzenBolumu baslik={t("ayEkipBolum")} acik>
              <EkipSatirDuzeni satirlar={ekip} setSatirlar={setEkip} hazir={hazir} tbc />
              <div className="ay-etiketler" role="group" aria-label={t("ayEkipBolum")} data-ay-isler>
                {/* Yurt dışı ve yurt içi birbirinin yerine geçer; türsüz DEPLOYMENT yalnız eski kayıtta, türü seçilene kadar. */}
                {AYLIK_GOREV_TURLERI.map((x) => (
                  <label key={x} className="secim">
                    <input type="checkbox" checked={f.gorev?.tur === x} onChange={(e) => isSec("deployment", e.target.checked, x)} data-ay-is={`deployment-${x}`} />
                    <span dir="ltr">{GOREV_KODU[x]}</span>
                  </label>
                ))}
                {AYLIK_ISLERI.filter((x) => x !== "deployment" || (f.isler?.includes(x) && !f.gorev?.tur)).map((x) => (
                  <label key={x} className="secim">
                    <input type="checkbox" checked={!!f.isler?.includes(x)} onChange={(e) => isSec(x, e.target.checked)} data-ay-is={x} />
                    <span dir="ltr">{IS_KODU[x]}</span>
                  </label>
                ))}
              </div>
              {f.isler?.includes("deployment") && (
                <div className="satir">
                  <label>
                    {t("ayGidis")}
                    <TarihGirdisi data-ay-gidis value={f.gorev?.gidis ?? ""} onChange={(e) => setF({ ...f, gorev: { ...f.gorev, gidis: e.target.value || undefined } })} />
                  </label>
                  <label>
                    {t("ayDonus")}
                    <TarihGirdisi value={f.gorev?.donus ?? ""} onChange={(e) => setF({ ...f, gorev: { ...f.gorev, donus: e.target.value || undefined } })} />
                  </label>
                </div>
              )}
            </DuzenBolumu>
          </>
        )}

        <DuzenBolumu baslik={`${t("ayBaglanti")} · ${t("ayNotBolum")}`} acik={acik.not || gunMu} ac={() => setAcik({ ...acik, not: true })}>
          {!gunMu && (
            <label>
              {t("ayBaglanti")}
              {baglantiAlanlari.map((b, i) => (
                <span key={i} className="ay-baglanti-alani">
                  <input
                    type="url"
                    dir="ltr"
                    value={b}
                    onChange={(e) => setF({ ...f, baglanti: undefined, baglantilar: baglantiAlanlari.map((x, j) => (j === i ? e.target.value : x)) })}
                    aria-label={t("ayBaglanti")}
                    data-ay-baglanti
                  />
                  {baglantiAlanlari.length > 1 && (
                    <button type="button" className="dugme-ikon" onClick={() => setF({ ...f, baglanti: undefined, baglantilar: baglantiAlanlari.filter((_, j) => j !== i) })} title={t("cikar")} aria-label={t("cikar")}>
                      ×
                    </button>
                  )}
                </span>
              ))}
            </label>
          )}
          {!gunMu && (
            <button type="button" className="dugme dugme-ikincil dugme-kucuk ay-baglanti-ekle" onClick={() => setF({ ...f, baglanti: undefined, baglantilar: [...baglantiAlanlari, ""] })} data-ay-baglanti-ekle>
              + {t("ayBaglantiEkle")}
            </button>
          )}
          <label>
            {t("ayNotBolum")}
            <textarea dir="auto" value={f.not ?? ""} onChange={(e) => setF({ ...f, not: e.target.value })} />
          </label>
        </DuzenBolumu>
      </div>
    </Pencere>
  );
}
