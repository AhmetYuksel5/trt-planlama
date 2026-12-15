import { ciktiDili } from "../ornekDili";
import { SimgeGecisi } from "./Etkilesim";
import { Mail, MailCheck } from "lucide-react";
import { useRef, useState, type ReactNode, type RefObject } from "react";
import { aralikYaz, ciktiTarihi, gunAdi, metin as dilMetni, tarihYaz, saatYaz, useDil } from "../dil";
import { planGonderildi } from "../eylemler";
import { GERCEK } from "../kip";
import { govdeliHtml, planPostasi } from "../planGonder";
import { postaGonder } from "../posta-kapi";
import { useVeri, type HaftalikPlan, type Kisi, type NextDayPlan, type OzelYayin } from "../veri";
import { OzelBelgesi } from "../ekranlar/OzelCikti";
import { planGonderebilir } from "../yetki";
import { HaftalikBelgesi } from "../ekranlar/belge/HaftalikBelge";
import { NextDayBelgesi } from "../ekranlar/belge/NextDayBelge";
import { kapiHatasi } from "../yz";
import { base64Metin, epostaHtml, wordBelgesi } from "./indir";
import { gunEkle } from "../tarih";
import { Pencere, bildir } from "./Parcalar";

/*
 * Planı gönder (planGonder.ts): onaylanan Next Day ve kesinleşen Weekly'nin
 * üstünde zarf. Pencerede alıcılar ve konu Ayarlar'daki şablondan, altında
 * planın kendisi; gönderilen gövde "E-posta için kopyala"nın biçimi.
 * Gönderilmiş planda zarf işaretli, saati ipucunda.
 */
/* Özel yayın: tüm plan ya da seçili gün (`gun`); gönderim işareti tutulmaz (yayının kaydı tek, günleri ayrı gider). */
export type PlanGonderHedefi = { tur: "nextday"; plan: NextDayPlan } | { tur: "haftalik"; plan: HaftalikPlan } | { tur: "ozel"; plan: OzelYayin; gun?: string };
type Hedef = PlanGonderHedefi;

/* Özel yayının dosya adı: tüm plan ya da gün. */
export const ozelWordAdi = (o: Pick<OzelYayin, "tarih">, gun?: string) => `ozel-yayin-${gun ?? o.tarih}${gun ? "" : "-tum"}.doc`;

/*
 * `onizleme`: planın gönderilecek belgesi başka bir yüzeyden (Next Day'in serbest belgesi; kullanıcı:
 * Planı gönder serbest belgeye bağlansın). Verilmezse planın kurum çıktısı.
 */
type Onizleme = (ref: RefObject<HTMLElement | null>) => ReactNode;
export function PlanGonderDugmesi({ ben, hedef, onizleme }: { ben: Kisi; hedef: Hedef; onizleme?: Onizleme }) {
  const { t } = useDil();
  const [acik, setAcik] = useState(false);
  if (!planGonderebilir(ben, hedef.tur, hedef.plan)) return null;
  const g = hedef.tur === "ozel" ? undefined : hedef.plan.gonderildi;
  const ad = g ? `${t("pgGonder")} · ${t("pgGonderildi", { zaman: `${tarihYaz(g.zaman.slice(0, 10))} ${saatYaz(g.zaman)}` })}` : t("pgGonder");
  return (
    <>
      <button type="button" className={`dugme dugme-ikincil dugme-ikon${g ? " iyi-yazi" : ""}`} title={ad} aria-label={ad} onClick={() => setAcik(true)} data-plan-gonder={g ? "gonderildi" : ""}>
        <SimgeGecisi acik={!!g} once={<Mail size={16} />} sonra={<MailCheck size={16} />} />
      </button>
      {acik && <PlanGonderPenceresi ben={ben} hedef={hedef} onizleme={onizleme} kapat={() => setAcik(false)} />}
    </>
  );
}

export function PlanGonderPenceresi({ ben, hedef, kapat, onizleme }: { ben: Kisi; hedef: Hedef; kapat: () => void; onizleme?: Onizleme }) {
  const { t } = useDil();
  const v = useVeri();
  const tarih = hedef.tur === "nextday" ? hedef.plan.tarih : hedef.tur === "ozel" ? (hedef.gun ?? hedef.plan.tarih) : hedef.plan.baslangic;
  const ozelTarih = hedef.tur === "ozel" ? (hedef.gun ? `${gunAdi(hedef.gun, ciktiDili())} ${ciktiTarihi(hedef.gun, ciktiDili())}` : hedef.plan.bitis ? aralikYaz(hedef.plan.tarih, hedef.plan.bitis, ciktiDili()) : ciktiTarihi(hedef.plan.tarih, ciktiDili())) : "";
  const [p, setP] = useState(() => planPostasi(v, hedef.tur, tarih, hedef.tur === "ozel" ? { yayin: hedef.plan.ad, tarih: ozelTarih } : undefined));
  const [gidiyor, setGidiyor] = useState(false);
  const belge = useRef<HTMLElement>(null);
  // Ekin adı ve başlığı çıktı sayfasının "Word indir"iyle aynı.
  const wordAdi = hedef.tur === "nextday" ? `nextday-plan-${tarih}.doc` : hedef.tur === "ozel" ? ozelWordAdi(hedef.plan, hedef.gun) : `haftalik-plan-${tarih}.doc`;
  const wordBasligi =
    hedef.tur === "ozel"
      ? `${hedef.plan.ad} ${ozelTarih}`
      : hedef.tur === "nextday"
      ? `${dilMetni("ciktiBaslik", ciktiDili())} ${ciktiTarihi(tarih, ciktiDili())}`
      : `${dilMetni("haftalikCiktiBaslik", ciktiDili())} ${aralikYaz(tarih, gunEkle(tarih, 6), ciktiDili())}`;
  const gonder = async () => {
    if (!belge.current || gidiyor) return;
    if (hedef.tur !== "ozel" && hedef.plan.gonderildi && !confirm(t("pgYeniden"))) return;
    // Ekte Word: gövde yalnız şablonun metni, plan "Word indir"in dosyasının aynısı.
    const ekli = p.ek === "word";
    const html = ekli ? (p.govde.trim() ? govdeliHtml(p.govde, "") : undefined) : govdeliHtml(p.govde, epostaHtml(belge.current.innerHTML));
    const metin = ekli ? p.govde.trim() || p.konu.trim() : [p.govde, belge.current.innerText].filter((x) => x.trim()).join("\n\n");
    const ekler = ekli ? [{ ad: wordAdi, tur: "application/msword", icerik: base64Metin(wordBelgesi(wordBasligi, belge.current.innerHTML)) }] : undefined;
    setGidiyor(true);
    const r = GERCEK
      ? await postaGonder({ kime: p.kime, ...(p.gonderen ? { gonderen: p.gonderen } : {}), cc: p.cc, bcc: p.bcc, konu: p.konu.trim(), metin, ...(html && { html }), ...(ekler && { ekler }) })
      : { tamam: true as const };
    setGidiyor(false);
    if ("hata" in r && r.hata === "gonderenYetki") return bildir(t("pgGonderenYetki", { adres: p.gonderen }));
    if ("hata" in r) return bildir(r.hata === "eksikKimlik" ? t("bPostaCekKimlikYok") : r.hata === "kapali" ? t("bPostaCekKapali") : kapiHatasi(r, t("bPostaGonderHata")));
    if (hedef.tur !== "ozel") planGonderildi(ben, hedef.tur, hedef.plan.id);
    bildir(t("pgGitti"));
    kapat();
  };
  const satir = (etiket: string, l: string[], ozellik: string, bos?: string) => (
    <div className="pg-alici" {...{ [ozellik]: l.join(",") }}>
      <b>{etiket}</b> <span dir="ltr">{l.length ? l.join(", ") : <span className="sonuk">{bos ?? "—"}</span>}</span>
    </div>
  );
  return (
    <Pencere
      genis
      baslik={t("pgGonder")}
      kapat={kapat}
      altBilgi={
        <div className="form-alt">
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={kapat}>
            {t("iptal")}
          </button>
          <button type="button" className="dugme dugme-kucuk" disabled={gidiyor || !p.konu.trim()} onClick={gonder} data-plan-gonder-gonder>
            <Mail size={14} /> {t("gonder")}
          </button>
        </div>
      }
    >
      <div className="form" data-plan-gonder-penceresi>
        {satir(t("pgGonderen"), p.gonderen ? [p.gonderen] : [], "data-pg-gonderen", t("pgKendiHesabim"))}
        {satir(t("postaKime"), p.kime, "data-pg-kime", t("pgGrupKime"))}
        {p.cc.length > 0 && satir(t("gbCc"), p.cc, "data-pg-cc")}
        {p.bcc.length > 0 && satir(t("gbBcc"), p.bcc, "data-pg-bcc")}
        <label>
          {t("gbKonu")}
          <input dir="auto" value={p.konu} onChange={(e) => setP({ ...p, konu: e.target.value })} data-pg-konu />
        </label>
        {p.govde && (
          <p dir="auto" className="pg-govde">
            {p.govde}
          </p>
        )}
        {p.ek === "word" && (
          <div className="pg-alici" data-pg-ek={wordAdi}>
            <b>{t("pgEk")}</b> <span dir="ltr">{wordAdi}</span>
          </div>
        )}
        <div className="cikti-sarici pg-onizleme">
          {onizleme ? (
            onizleme(belge)
          ) : hedef.tur === "nextday" ? (
            <NextDayBelgesi plan={hedef.plan} belgeRef={belge} />
          ) : hedef.tur === "ozel" ? (
            <OzelBelgesi o={hedef.plan} gun={hedef.gun} belgeRef={belge} />
          ) : (
            <HaftalikBelgesi hafta={hedef.plan} belgeRef={belge} />
          )}
        </div>
      </div>
    </Pencere>
  );
}
