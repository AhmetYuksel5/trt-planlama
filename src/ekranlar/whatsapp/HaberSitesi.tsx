import { useEkranKaydi } from "../../asistan/ekran";
import { CalendarPlus, ChevronRight, Copy, FileText, Image, Lightbulb, Newspaper, Video } from "lucide-react";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { BaglantiliMetin } from "../../bilesenler/BaglantiliMetin";
import { KisiCipi } from "../../bilesenler/KisiCipi";
import { Bos, Icerik, Pencere, bildir, icerikAlani } from "../../bilesenler/Parcalar";
import { TransferKartlari } from "../../bilesenler/TransferKarti";
import { WaVideolari } from "../../bilesenler/WaVideo";
import { YzKisalt } from "../../bilesenler/YzKisalt";
import { gecenSure, saatYaz, tarihYaz, useDil, type Anahtar } from "../../dil";
import { gelismeKaydet } from "../../eylemler";
import { PLAN_DURUM_ADI, sehirAdi, ulkeAdi } from "../../etiketler";
import { imza } from "../../gundem";
import { bugun, gunEkle, yerelGun } from "../../tarih";
import { baslikBul, getir, useVeri, type Durum, type Kisi, type Ulke } from "../../veri";
import { WA_TEMALARI, haberPlanda, ilgiliHaberler, onSayfa, planMetniHazir, uyanBaslik, type HaberAyrimi, type HaberParcasi, type WaHaberi, type WaTema } from "../../waHaber";
import { maskeliNumara, numaraAnahtari, waVideosu, type WaTur, type WhatsAppMesaji } from "../../whatsapp";
import { planIcerikDuzenler, yapabilir } from "../../yetki";
import { git, useAdimDurumu, useGeriKapatir } from "../../yol";
import { OneriyeCevir } from "../Gundem";

/*
 * Muhabir hatları haber sitesi gibi (kullanıcı: orası haber kaynaklarımdan biri, forum gibi olmasın; ülkeye ve temaya
 * göre ayrılmış, sütunlu, kullanıma hazır). Ön sayfa: manşet, dört haber, son haberler sütunu; altında ülke (ya da konu)
 * sütunları. Haber penceresinde bütün gelişmeler, gönderenler, dosyalar ve hazır metinle "Plana ekle". Kurallar waHaber.ts.
 */
export const TEMA_ADI: Record<WaTema, Anahtar> = { catisma: "hrTur_catisma", siyaset: "whSiyaset", toplanti: "hrTur_toplanti", insani: "hrTur_insani", ekonomi: "whEkonomi", gosteri: "hrTur_gosteri", faaliyet: "hrTur_faaliyet", afet: "hrTur_afet", diger: "hrTur_diger" };
const MEDYA_IKONU: Partial<Record<WaTur, ReactNode>> = { foto: <Image size={13} />, video: <Video size={13} />, belge: <FileText size={13} /> };
const SUTUNDA = 5;

interface Ortak {
  v: Durum;
  kisiler: Map<string, Kisi>;
  planda: Set<string>;
  ac: (h: WaHaberi) => void;
}

export function HaberSitesi({ ben, haberler, medyalar, kisiler }: { ben: Kisi; haberler: WaHaberi[]; medyalar: WhatsAppMesaji[]; kisiler: Map<string, Kisi> }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const kok = useRef<HTMLDivElement>(null);
  const [ayrim, setAyrim] = useAdimDurumu<HaberAyrimi>("wh:ayrim", "ulke");
  const [bolum, setBolum] = useState("");
  // Bölümden geri tuşu ön sayfaya döner, sayfadan çıkmaz.
  useGeriKapatir(!!bolum, () => setBolum(""));
  const [acikId, setAcikId] = useState<string | null>(null);
  const B = bugun();
  const planda = useMemo(() => {
    const planlar = new Set(v.planlar.filter((p) => p.tarih >= B).map((p) => p.id));
    const imzalar = v.gelismeler.filter((g) => planlar.has(g.planId)).map((g) => imza(g.metin));
    return new Set(haberler.filter((h) => haberPlanda(h, imzalar)).map((h) => h.id));
  }, [v.planlar, v.gelismeler, haberler, B]);
  if (!haberler.length) return <Bos metin={t("whYok")} />;
  const s = onSayfa(haberler, ayrim, Date.now());
  const bolumAdi = (a: string) => (ayrim === "tema" ? t(TEMA_ADI[(WA_TEMALARI as readonly string[]).includes(a) ? (a as WaTema) : "diger"]) : a === "diger" ? t("hrTur_diger") : t(ulkeAdi(a as Ulke)));
  const o: Ortak = { v, kisiler, planda, ac: (h) => setAcikId(h.id) };
  // Sütundan bölüme geçince sayfa ortasında kalınmaz.
  const bolumeGit = (a: string) => {
    setBolum(a);
    kok.current?.scrollIntoView({ block: "start" });
  };
  const secili = s.bolumler.find((b) => b.anahtar === bolum);
  const acik = haberler.find((h) => h.id === acikId);
  const muhabir = new Set(haberler.flatMap((h) => h.numaralar)).size;
  return (
    <div className="wh" ref={kok} data-wh>
      <div className="wh-kunye">
        <span className="wa-canli">
          <span aria-hidden="true" /> {t("waCanli")}
        </span>
        <b>{tarihYaz(B, dil, "tam")}</b>
        <small>{t("waSonGuncelleme", { s: saatYaz(s.sonlar[0].son) })}</small>
        <small className="wh-sayilar">{t("whSayilar", { h: haberler.length, u: new Set(haberler.map((h) => h.ulke).filter(Boolean)).size, m: muhabir })}</small>
      </div>
      <nav className="wh-menu" aria-label={t("whBolumler")}>
        <div className="sekmeler kucuk" role="tablist">
          {(["ulke", "tema"] as const).map((a) => (
            <button key={a} type="button" role="tab" aria-selected={ayrim === a} className={ayrim === a ? "acik" : ""} onClick={() => (setAyrim(a), setBolum(""))} data-wh-ayrim={a}>
              {t(a === "ulke" ? "whUlkeye" : "whKonuya")}
            </button>
          ))}
        </div>
        <div className="wh-bolumler">
          <button type="button" className={secili ? "" : "acik"} aria-pressed={!secili} onClick={() => setBolum("")} data-wh-bolum="">
            {t("whOnSayfa")}
          </button>
          {s.bolumler.map((b) => (
            <button key={b.anahtar} type="button" className={secili === b ? "acik" : ""} aria-pressed={secili === b} onClick={() => setBolum(b.anahtar)} data-wh-bolum={b.anahtar}>
              {bolumAdi(b.anahtar)} <em>{b.haberler.length}</em>
            </button>
          ))}
        </div>
      </nav>
      {secili ? (
        <section className="wh-bolum-sayfasi" data-wh-bolum-sayfasi={secili.anahtar}>
          <h2 className="wh-bolum-adi">{bolumAdi(secili.anahtar)}</h2>
          <div className="wh-liste">
            {[...secili.haberler]
              .sort((a, b) => b.son.localeCompare(a.son))
              .map((h) => (
                <HaberKutusu key={h.id} h={h} o={o} boy="orta" ayrim={ayrim} />
              ))}
          </div>
        </section>
      ) : (
        <>
          <div className="wh-tepe">
            <div className="wh-manset">
              <HaberKutusu h={s.manset} o={o} boy="manset" />
              {s.ikinciler.length > 0 && (
                <div className="wh-ikinciler">
                  {s.ikinciler.map((h) => (
                    <HaberKutusu key={h.id} h={h} o={o} boy="orta" />
                  ))}
                </div>
              )}
            </div>
            <aside className="wh-sonlar" aria-label={t("whSonHaberler")}>
              <h2 className="wh-bolum-adi">{t("whSonHaberler")}</h2>
              <ol data-wh-sonlar>
                {s.sonlar.map((h) => (
                  <li key={h.id}>
                    <button type="button" onClick={() => o.ac(h)}>
                      <time className={yeniMi(h) ? "yeni" : ""}>{yerelGun(h.son) === B ? saatYaz(h.son) : gecenSure(h.son)}</time>
                      <Icerik blok>{h.baslik}</Icerik>
                    </button>
                  </li>
                ))}
              </ol>
            </aside>
          </div>
          <div className="wh-sutunlar">
            {s.sutunlar.map((b) => (
              <section key={b.anahtar} className="wh-sutun" data-wh-sutun={b.anahtar}>
                <h2 className="wh-bolum-adi">
                  <button type="button" onClick={() => bolumeGit(b.anahtar)}>
                    {bolumAdi(b.anahtar)} <ChevronRight size={16} className="yon" aria-hidden="true" />
                  </button>
                </h2>
                {b.haberler.slice(0, SUTUNDA).map((h, i) => (
                  <HaberKutusu key={h.id} h={h} o={o} boy={i ? "satir" : "sutunbasi"} ayrim={ayrim} />
                ))}
                {b.haberler.length > SUTUNDA && (
                  <button type="button" className="wh-daha" onClick={() => bolumeGit(b.anahtar)}>
                    {t("whDaha", { n: b.haberler.length - SUTUNDA })}
                  </button>
                )}
              </section>
            ))}
          </div>
          {medyalar.length > 0 && <Medyalar medyalar={medyalar} kisiler={kisiler} />}
        </>
      )}
      {acik && <HaberPenceresi ben={ben} h={acik} o={o} haberler={haberler} kapat={() => setAcikId(null)} />}
    </div>
  );
}

const yeniMi = (h: WaHaberi) => {
  const f = Date.now() - Date.parse(h.son);
  return f >= 0 && f < 60 * 60_000;
};

/* Kısa imza: ilk muhabir, birden çoksa "+n"; yeri. */
function useImza(o: Ortak) {
  const { ad } = useDil();
  return (h: WaHaberi) => {
    const ilk = h.parcalar[0];
    const k = o.kisiler.get(numaraAnahtari(ilk.numara));
    return `${k ? ad(k) : ilk.ad || maskeliNumara(ilk.numara)}${h.numaralar.length > 1 ? ` +${h.numaralar.length - 1}` : ""}`;
  };
}

function HaberKutusu({ h, o, boy, ayrim }: { h: WaHaberi; o: Ortak; boy: "manset" | "orta" | "sutunbasi" | "satir"; ayrim?: HaberAyrimi }) {
  const { t, dil } = useDil();
  const imzasi = useImza(o);
  const yer = h.yer ? h.yer.ad[dil] : h.ulke ? t(ulkeAdi(h.ulke)) : "";
  // Bölümün kendi ayrımı etikette tekrar etmez: ülke sütununda tema, konu sütununda ülke yazar.
  const etiketler = [ayrim !== "ulke" && h.ulke ? t(ulkeAdi(h.ulke)) : "", ayrim !== "tema" && h.tema !== "diger" ? t(TEMA_ADI[h.tema]) : ""].filter(Boolean);
  const medya = (Object.entries(h.medya) as [WaTur, number][]).filter(([x]) => MEDYA_IKONU[x]);
  return (
    <article className={`wh-haber ${boy}`} data-wh-haber={h.id} data-wh-boy={boy} data-ulke={h.ulke} data-tema={h.tema}>
      <button type="button" onClick={() => o.ac(h)}>
        {(boy !== "satir" || h.acil) && (
          <span className="wh-ust">
            {h.acil && <strong className="wh-acil">{t("hrSonDakika")}</strong>}
            {boy !== "satir" && etiketler.map((x) => <span key={x}>{x}</span>)}
            {o.planda.has(h.id) && <span className="wh-planda">{t("hrKapsam_plan")}</span>}
          </span>
        )}
        <Icerik blok className="wh-baslik">
          {h.baslik}
        </Icerik>
        {boy !== "satir" && h.ozet && (
          <Icerik blok className="wh-ozet">
            {h.ozet}
          </Icerik>
        )}
        <span className="wh-alt">
          {yer && boy !== "satir" && <span>{yer}</span>}
          <span>{imzasi(h)}</span>
          <time className={yeniMi(h) ? "yeni" : ""}>{gecenSure(h.son)}</time>
          {h.parcalar.length > 1 && <span>{t("whGelismeSayisi", { n: h.parcalar.length })}</span>}
          {medya.map(([x, n]) => (
            <span key={x} className="wh-medya">
              {MEDYA_IKONU[x]} {n}
            </span>
          ))}
        </span>
      </button>
    </article>
  );
}

/* Haberi olmayan dosyalar (metinsiz fotoğraf, bağlantı) atılmaz: en altta kimden geldiğiyle. */
function Medyalar({ medyalar, kisiler }: { medyalar: WhatsAppMesaji[]; kisiler: Map<string, Kisi> }) {
  const { t, ad } = useDil();
  return (
    <details className="wh-medyalar" data-wh-medyalar>
      <summary>
        {t("whDosyalar")} <em>{medyalar.length}</em>
      </summary>
      <ul>
        {medyalar.slice(0, 40).map((m) => {
          const k = kisiler.get(numaraAnahtari(m.numara));
          return (
            <li key={m.id}>
              <span className="wh-alt">
                {MEDYA_IKONU[m.tur]} <bdi>{k ? ad(k) : m.ad || maskeliNumara(m.numara)}</bdi> <time>{gecenSure(m.zaman)}</time> {m.sohbetAdi && <bdi>{m.sohbetAdi}</bdi>}
              </span>
              {(m.metin || m.dosyaAdi) && <Icerik blok>{m.metin || m.dosyaAdi}</Icerik>}
              <WaVideolari idler={[waVideosu(m)]} ad={m.metin || m.sohbetAdi || ""} />
              {m.metin && <TransferKartlari metin={m.metin} zaman={m.zaman} />}
            </li>
          );
        })}
      </ul>
    </details>
  );
}

function HaberPenceresi({ ben, h, o, haberler, kapat }: { ben: Kisi; h: WaHaberi; o: Ortak; haberler: WaHaberi[]; kapat: () => void }) {
  const { t, dil } = useDil();
  const [is, setIs] = useState<"" | "plan" | "oneri">("");
  const planlar = o.v.planlar.filter((p) => p.tarih >= bugun() && planIcerikDuzenler(ben, p));
  const metin = planMetniHazir(h);
  // Asistan "bu haberi analiz et", "bunu plana ekle"yi anlasın.
  useEkranKaydi(`muhabir hattı haberi ${h.id} «${h.baslik.slice(0, 120)}» (hatHaberi ile okunur)`);
  const yer = h.yer?.ad.ar ?? "";
  const ilgili = ilgiliHaberler(h, haberler);
  const yazan = o.kisiler.get(numaraAnahtari((h.parcalar.find((p) => p.baslik === h.baslik) ?? h.parcalar[0]).numara));
  const kopyala = () =>
    navigator.clipboard.writeText(yer ? `${yer} / ${metin}` : metin).then(
      () => bildir(t("apKopyalandi")),
      () => bildir(t("kopyalanamadi")),
    );
  const kaynaklar = h.numaralar.map((n) => {
    const k = o.kisiler.get(numaraAnahtari(n));
    return k ? (typeof k.ad === "string" ? k.ad : k.ad.ar || k.ad.tr) : (h.parcalar.find((p) => p.numara === n)?.ad ?? maskeliNumara(n));
  });
  return (
    <Pencere baslik={<span className="wh-ust">{[h.ulke && t(ulkeAdi(h.ulke)), h.tema !== "diger" && t(TEMA_ADI[h.tema])].filter(Boolean).join(" · ") || t("waHatlar")}</span>} kapat={kapat} genis>
      <div className="wh-okuma" data-wh-okuma={h.id}>
        <header>
          {h.acil && <strong className="wh-acil">{t("hrSonDakika")}</strong>}
          <h2>
            <Icerik blok className="wh-baslik">
              {h.baslik}
            </Icerik>
          </h2>
          <p className="wh-alt">
            {h.yer && <bdi>{h.yer.ad[dil]}</bdi>}
            <time>
              {tarihYaz(yerelGun(h.ilk), dil, "kisa")} {saatYaz(h.ilk)}
              {h.son !== h.ilk && ` – ${yerelGun(h.son) !== yerelGun(h.ilk) ? `${tarihYaz(yerelGun(h.son), dil, "kisa")} ` : ""}${saatYaz(h.son)}`}
            </time>
            {o.planda.has(h.id) && <span className="wh-planda">{t("hrKapsam_plan")}</span>}
          </p>
          <div className="dugmeler">
            {planlar.length > 0 && (
              <button type="button" className={`dugme dugme-kucuk${is === "plan" ? " dugme-ikincil" : ""}`} aria-expanded={is === "plan"} onClick={() => setIs(is === "plan" ? "" : "plan")} data-wh-plana>
                <CalendarPlus size={15} /> {t("planaEkle")}
              </button>
            )}
            {yapabilir(ben, "oneriGonder") && (
              <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => setIs("oneri")} data-wh-oneriye>
                <Lightbulb size={15} /> {t("gdOneriyeCevir")}
              </button>
            )}
            <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={kopyala} data-wh-kopyala>
              <Copy size={15} /> {t("pyMetin")}
            </button>
          </div>
        </header>
        {is === "plan" && <PlanaGelisme ben={ben} h={h} metin={metin} yer={yer} planlar={planlar} o={o} bitti={() => setIs("")} />}
        <ol className="wh-gelismeler">
          {h.parcalar.map((p) => (
            <Parca key={p.id} ben={ben} p={p} kisi={o.kisiler.get(numaraAnahtari(p.numara))} o={o} />
          ))}
        </ol>
        {ilgili.length > 0 && (
          <section className="wh-ilgili">
            <h3 className="wh-bolum-adi">{t("whIlgili")}</h3>
            {ilgili.map((x) => (
              <HaberKutusu key={x.id} h={x} o={o} boy="satir" />
            ))}
          </section>
        )}
      </div>
      {is === "oneri" && <OneriyeCevir ben={ben} baslik={h.baslik} kaynaklar={kaynaklar} gelisme={metin} ulkeler={h.ulke ? [h.ulke] : []} muhabirId={yazan?.birim === "muhabir" ? yazan.id : undefined} kapat={() => setIs("")} />}
    </Pencere>
  );
}

function Parca({ ben, p, kisi, o }: { ben: Kisi; p: HaberParcasi; kisi?: Kisi; o: Ortak }) {
  const { t } = useDil();
  const ham = p.mesajlar.map((m) => m.metin ?? "").join("\n");
  return (
    <li data-wh-parca={p.id}>
      <div className="wh-parca-ust">
        {kisi ? <KisiCipi ben={ben} kisi={kisi} konu={p.baslik} /> : <bdi data-wa-gonderen="kayitsiz">{p.ad || maskeliNumara(p.numara)}</bdi>}
        <span className="wh-alt">
          {kisi?.sehir && <bdi>{sehirAdi(kisi.sehir, undefined, o.v)}</bdi>}
          <time>{saatYaz(p.zaman)}</time>
          {p.sohbetAdi && <bdi>{p.sohbetAdi}</bdi>}
        </span>
      </div>
      <Icerik blok className="wh-metin">
        <BaglantiliMetin>{p.govde && !p.metin.startsWith(p.govde) ? `${p.baslik}\n${p.govde}` : p.metin}</BaglantiliMetin>
      </Icerik>
      {p.mesajlar.some((m) => m.tur !== "metin") && (
        <span className="wh-alt">
          {p.mesajlar
            .filter((m) => MEDYA_IKONU[m.tur])
            .map((m) => (
              <span key={m.id} className="wh-medya" hidden={!!waVideosu(m)}>
                {MEDYA_IKONU[m.tur]} {m.dosyaAdi ? <bdi>{m.dosyaAdi}</bdi> : t(m.tur === "foto" ? "waTurFoto" : m.tur === "video" ? "waTurVideo" : "waTurBelge")}
              </span>
            ))}
        </span>
      )}
      <WaVideolari idler={p.mesajlar.map(waVideosu)} ad={p.baslik} />
      {ham.trim() && <TransferKartlari metin={ham} zaman={p.zaman} />}
    </li>
  );
}

/*
 * Haberi Next Day'e gelişme olarak ekler: yer ve metin hazır gelir (çıktıda "YER / metin"), başlık haberle aynı konudaki
 * plan başlığı önerilir. Kaynak muhabir; kayıtlıysa gelişme onun adına.
 */
function PlanaGelisme({ ben, h, metin, yer, planlar, o, bitti }: { ben: Kisi; h: WaHaberi; metin: string; yer: string; planlar: Durum["planlar"]; o: Ortak; bitti: () => void }) {
  const { t, dil } = useDil();
  const basliklari = (planId: string) => (o.v.planlar.find((p) => p.id === planId)?.basliklar ?? []).map((b) => ({ id: b.id, ad: baslikBul(o.v, b.baslikId)?.ad ?? "" })).filter((b) => b.ad);
  const ilkPlan = (planlar.find((p) => p.tarih === gunEkle(bugun(), 1)) ?? planlar[0]).id;
  const [f, setF] = useState({ planId: ilkPlan, pbId: uyanBaslik(h, basliklari(ilkPlan)), yer, metin });
  const ekle = () => {
    const ana = h.parcalar.find((p) => p.baslik === h.baslik) ?? h.parcalar[0];
    const k = o.kisiler.get(numaraAnahtari(ana.numara));
    const plan = getir().planlar.find((p) => p.id === f.planId);
    if (!plan || !gelismeKaydet(ben, { planId: f.planId, ...(f.pbId && { planBaslikId: f.pbId }), metin: f.metin.trim(), ...(f.yer.trim() && { yer: f.yer.trim() }), kaynakTuru: "muhabir", kaynakAdi: k ? "" : (ana.ad ?? ""), tarih: "", ...(k && { onerenId: k.id }) })) return bildir(t("waKaydedilemedi"));
    bildir(t("whPlanaEklendi", { t: tarihYaz(plan.tarih, dil, "kisa") }), { ad: t("ac"), f: () => git(`nextday/${plan.id}`) });
    bitti();
  };
  return (
    <div className="form form-kutu" data-wh-plan-formu>
      <div className="satir">
        <label>
          {t("plan")}
          <select value={f.planId} onChange={(e) => setF({ ...f, planId: e.target.value, pbId: uyanBaslik(h, basliklari(e.target.value)) })} data-wh-plan>
            {[...planlar]
              .sort((a, b) => a.tarih.localeCompare(b.tarih))
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {tarihYaz(p.tarih, dil, "tam")} · {t(PLAN_DURUM_ADI[p.durum])}
                </option>
              ))}
          </select>
        </label>
        <label>
          {t("baslik")}
          <select value={f.pbId} onChange={(e) => setF({ ...f, pbId: e.target.value })} data-wh-baslik>
            <option value="">{t("asOBasliksiz")}</option>
            {basliklari(f.planId).map((b) => (
              <option key={b.id} value={b.id}>
                {b.ad}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("yer")}
          <input {...icerikAlani} value={f.yer} onChange={(e) => setF({ ...f, yer: e.target.value })} data-wh-yer />
        </label>
      </div>
      <label>
        {t("gelismeMetni")}
        <textarea {...icerikAlani} rows={4} value={f.metin} onChange={(e) => setF({ ...f, metin: e.target.value })} data-wh-metin />
        <YzKisalt metin={f.metin} degistir={(x) => setF((e) => ({ ...e, metin: x }))} />
      </label>
      <div className="form-alt">
        <button type="button" className="dugme dugme-ikincil" onClick={bitti}>
          {t("iptal")}
        </button>
        <button type="button" className="dugme" disabled={!f.metin.trim()} onClick={ekle} data-wh-plana-kaydet>
          <Newspaper size={15} /> {t("planaEkle")}
        </button>
      </div>
    </div>
  );
}
