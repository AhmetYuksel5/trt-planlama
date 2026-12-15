import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, ClipboardCopy, Eraser, ExternalLink, FileDown, Heading, Lock, Package, Plane, Printer, X } from "lucide-react";
import { BicimliMetin } from "../../bilesenler/BicimliMetin";
import { GeriBag } from "../../bilesenler/GeriBag";
import GeriAlDugmesi from "../../bilesenler/GeriAl";
import { PlanBasiKalibi } from "../../bilesenler/PlanBasi";
import { PlanGonderDugmesi } from "../../bilesenler/PlanGonder";
import { Bos, PaketDurumRozeti, Pencere, bildir, icerikAlani } from "../../bilesenler/Parcalar";
import { epostaHtml, wordIndir, zenginKopyala } from "../../bilesenler/indir";
import { ciktiTarihi, kisaGunAdi, metin, sureYaz, tarihYaz, useDil, type Anahtar } from "../../dil";
import { TBC, bicimEki, ekipAdi, hareketTuruBelge, kisiAr, paketMuhabirAdi, paketYeri } from "../../etiketler";
import { serbestBelgeAc, serbestCipCikar, serbestCipEkle, serbestMetinYaz, serbestOncekileriTemizle, serbestOnayla } from "../../eylemler";
import { ciktiDili, ciktiYonu } from "../../ornekDili";
import { BASLIK_ISARETI, baslikSatiriMi, belgedeOlmayanlar, ekipKayitlari, serbestBelgeBul } from "../../serbestBelge";
import { vardiyaYaz } from "../../tarih";
import { ekipGorevAdi } from "../../yapi";
import { getir, kisiBul, paketBul, useVeri, type Gorevlendirme, type Kisi, type NextDayPlan, type Paket, type SerbestBlok } from "../../veri";
import { planIcerikDuzenler, planOperasyonDuzenler } from "../../yetki";
import { onayla } from "../belge/Parcalar";
import { ekipSirasi, gorevEkibi } from "./Bolumler";
import { GorevlendirmeFormu, PaketFormu } from "./Formlar";
import { useNdAdimlari, useSiradakiIs } from "./Plan";

/**
 * Next Day'in serbest belgesi (kullanıcı: planı şablon zorluyor; Word gibi açılıp serbest
 * yazılsın, sistemin zorunlu istediği şey otomasyonla girsin; bir seçenek olarak). Belge
 * metin parçaları ve çiplerden oluşur (serbestBelge.ts). Takip gereken iki şey çip: PKG
 * (paket görevlendirmesi) ve muhabir hareketi; çip gerçek kayda bağlı, kendi formuyla açılır.
 * Ekip kayıttan, kilitli gelir (kullanıcı: onlar değişmez). İlk açılışta önceki planın
 * belgesi metne aktarılır; dokunulmayan soluk durur.
 */

/* Belge içindeki son imleç yeri: çip ve ara başlık oraya girer. */
type Yer = { blokId: string; konum: number };
type SbPencere = { tur: "pkg"; mevcut?: Paket } | { tur: "hareket"; mevcut?: Gorevlendirme };

const c = (k: Anahtar) => metin(k, ciktiDili());
/* Bir saniye yazılmazsa kaydedilir; kutudan çıkınca hemen. */
const BEKLEME = 900;

/* "/pkg" ya da "/h…" yazılıp Enter: satır komut, ilgili form açılır. */
/* İmlecin satırının başı (imleç ilk satırdaysa 0). */
const satirBasi = (m: string, konum: number) => (konum <= 0 ? 0 : m.lastIndexOf("\n", konum - 1) + 1);

const komut = (satir: string): SbPencere["tur"] | null => {
  const s = satir.trim().toLocaleLowerCase();
  if (/^\/(p|pk|pkg)$/.test(s)) return "pkg";
  if (/^\/(h|ha|har|hareket|m)$/.test(s)) return "hareket";
  return null;
};

export default function SerbestPlan({ ben, plan, secim }: { ben: Kisi; plan: NextDayPlan; secim: ReactNode }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const icerik = planIcerikDuzenler(ben, plan);
  const operasyon = planOperasyonDuzenler(ben, plan);
  const belge = serbestBelgeBul(v, plan.id);
  const [yer, setYer] = useState<Yer | null>(null);
  const [pencere, setPencere] = useState<(SbPencere & { yer?: Yer }) | null>(null);
  const [kopyalandi, setKopyalandi] = useState(false);
  const temiz = useRef<HTMLElement>(null);
  const is = useSiradakiIs(ben, plan);
  const adimlar = useNdAdimlari(plan);

  // Belge ilk kez açılıyor: önceki planın belgesi ya da planın kendi içeriği aktarılır.
  useEffect(() => {
    if (!belge && icerik) serbestBelgeAc(ben, plan.id);
  }, [belge, icerik, ben, plan.id]);

  const disarda = belgedeOlmayanlar(v, plan, belge);
  const dunden = !!belge?.bloklar.some((b) => b.onceki);
  const ac = (tur: SbPencere["tur"], y = yer ?? undefined) => setPencere({ tur, yer: y });
  const cipEkle = (cip: { tur: "pkg"; paketId: string } | { tur: "hareket"; hareketId: string }, y?: Yer) => serbestCipEkle(ben, plan.id, cip, y);

  /*
   * Ara başlık: imlecin olduğu satır "# " ile başlar ya da başlamaz. Düğmeye basınca yazı kutusu
   * kapanıp kaydediyor (odak düğmeye geçiyor); metin kayıttan okunur. Odak kutuda tutulsaydı kutu
   * kendi eski değerini sonradan geri yazardı.
   */
  const araBaslik = () => {
    if (!yer) return;
    const b = serbestBelgeBul(getir(), plan.id)?.bloklar.find((x) => x.id === yer.blokId);
    if (b?.tur !== "metin") return;
    const bas = satirBasi(b.metin, yer.konum);
    const sonu = b.metin.indexOf("\n", bas);
    const satir = b.metin.slice(bas, sonu < 0 ? undefined : sonu);
    const yeni = baslikSatiriMi(satir) ? satir.slice(BASLIK_ISARETI.length) : BASLIK_ISARETI + satir;
    serbestMetinYaz(ben, plan.id, b.id, b.metin.slice(0, bas) + yeni + (sonu < 0 ? "" : b.metin.slice(sonu)));
  };

  const kopyala = async () => {
    const el = temiz.current;
    if (!el) return;
    const oldu = await zenginKopyala(epostaHtml(el.innerHTML), el.innerText);
    bildir(t(oldu ? "bKopyalandi" : "kopyalanamadi"));
    if (oldu) {
      setKopyalandi(true);
      setTimeout(() => setKopyalandi(false), 1600);
    }
  };
  const baslik = `${t("nextday")} · ${tarihYaz(plan.tarih, dil, "kisa")} ${kisaGunAdi(plan.tarih, dil)}`;

  return (
    <div className="serbest-plan" data-serbest-plan>
      <div className="yazdirma-gizle">
        <PlanBasiKalibi
          geri={<GeriBag ikon href="#/nextday" metin={t("nextdayPlanlari")} />}
          baslik={baslik}
          uc={
            <>
              {(icerik || operasyon) && <GeriAlDugmesi ben={ben} planId={plan.id} />}
              <PlanGonderDugmesi ben={ben} hedef={{ tur: "nextday", plan }} />
            </>
          }
          adimlar={adimlar}
          metin={is.metin}
          dugmeler={is.dugmeler}
          araclar={secim}
        />
        <div className="sb-arac" role="toolbar" aria-label={t("sbMetin")} data-sb-arac>
          {icerik && (
            <>
              <button type="button" className="dugme dugme-ikincil" onClick={araBaslik} disabled={!yer} aria-label={t("sbAraBaslik")} data-sb-arabaslik>
                <Heading size={16} /> <span className="sb-etiket">{t("sbAraBaslik")}</span>
              </button>
              <button type="button" className="dugme dugme-ikincil" onClick={() => ac("pkg")} data-sb-ekle="pkg">
                <Package size={16} /> {t("sbPkgEkle")}
              </button>
              <button type="button" className="dugme dugme-ikincil" onClick={() => ac("hareket")} aria-label={t("sbHareket")} data-sb-ekle="hareket">
                <Plane size={16} /> <span className="sb-etiket">{t("sbHareket")}</span>
              </button>
              {dunden && (
                <button type="button" className="dugme dugme-sade" onClick={onayla(t("sbTemizleSoru"), () => serbestOncekileriTemizle(ben, plan.id))} aria-label={t("sbTemizle")} data-sb-temizle>
                  <Eraser size={16} /> <span className="sb-etiket">{t("sbTemizle")}</span>
                </button>
              )}
            </>
          )}
          <span className="bosluk-esnek" />
          <button type="button" className="dugme dugme-ikincil" onClick={kopyala} aria-label={t("metniKopyala")} data-kopyala={kopyalandi ? "oldu" : ""}>
            {kopyalandi ? <Check size={16} /> : <ClipboardCopy size={16} />} <span className="sb-etiket">{t("metniKopyala")}</span>
          </button>
          <button type="button" className="dugme dugme-ikincil" onClick={() => wordIndir(`next-day-${plan.tarih}`, baslik, temiz.current?.innerHTML ?? "")} aria-label={t("wordIndir")} data-sb-word>
            <FileDown size={16} /> <span className="sb-etiket">{t("wordIndir")}</span>
          </button>
          <button type="button" className="dugme dugme-ikincil" onClick={() => window.print()} aria-label={t("yazdir")} data-sb-yazdir>
            <Printer size={16} /> <span className="sb-etiket">{t("yazdir")}</span>
          </button>
        </div>

        <article className="cikti sb-kagit" dir={ciktiYonu()} lang={ciktiDili()} data-sb-kagit>
          <h1 className="sb-kagit-bas">{c("nextday")} · {ciktiTarihi(plan.tarih, ciktiDili())}</h1>
          <EkipBolumu plan={plan} />
          {!belge ? (
            <Bos metin={t("sbBelgeYok")} />
          ) : (
            belge.bloklar.map((b) =>
              b.tur === "metin" ? (
                <SerbestMetin key={b.id} ben={ben} plan={plan} blok={b} duzenler={icerik} yerSec={setYer} komut={(tur, y) => ac(tur, y)} />
              ) : (
                <Cip key={b.id} ben={ben} plan={plan} blok={b} duzenler={icerik} ac={setPencere} />
              ),
            )
          )}
        </article>

        {icerik && (disarda.paketler.length > 0 || disarda.hareketler.length > 0) && (
          <section className="sb-disarda" data-sb-disarda>
            <h2>{t("sbBelgedeYok")}</h2>
            <ul>
              {disarda.paketler.map((p) => (
                <li key={p.id} data-sb-disarda-pkg={p.id}>
                  <Icerikli>
                    <PaketOkunusu p={p} />
                  </Icerikli>
                  <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => cipEkle({ tur: "pkg", paketId: p.id }, yer ?? undefined)} data-sb-yerlestir>
                    {t("sbBelgeyeEkle")}
                  </button>
                </li>
              ))}
              {disarda.hareketler.map((g) => (
                <li key={g.id} data-sb-disarda-hareket={g.id}>
                  <Icerikli>
                    <HareketOkunusu g={g} />
                  </Icerikli>
                  <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => cipEkle({ tur: "hareket", hareketId: g.id }, yer ?? undefined)} data-sb-yerlestir>
                    {t("sbBelgeyeEkle")}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {/* Baskı, Word ve e-posta kopyası bu temiz kopyadan: düğmeler, soluk fon ve çip denetimleri yok. */}
      <div className="cikti-sarici belge-temiz" aria-hidden="true">
        <article className="cikti sb-temiz" ref={temiz} dir={ciktiYonu()} lang={ciktiDili()}>
          <h1>
            {c("nextday")} · {ciktiTarihi(plan.tarih, ciktiDili())}
          </h1>
          <EkipBolumu plan={plan} temiz />
          {(belge?.bloklar ?? []).map((b) =>
            b.tur === "metin" ? (
              <MetinGorunumu key={b.id} metin={b.metin} />
            ) : (
              <p key={b.id}>{b.tur === "pkg" ? <PaketSatiri id={b.paketId} /> : <HareketSatiri id={b.hareketId} />}</p>
            ),
          )}
        </article>
      </div>

      {pencere?.tur === "pkg" && (
        <Pencere baslik={t(pencere.mevcut ? "duzenle" : "paketOnerisiEkle")} kapat={() => setPencere(null)}>
          <PaketFormu plan={plan} mevcut={pencere.mevcut} kapat={() => setPencere(null)} kaydedildi={(id) => cipEkle({ tur: "pkg", paketId: id }, pencere.yer)} />
        </Pencere>
      )}
      {pencere?.tur === "hareket" && (
        <Pencere baslik={t(pencere.mevcut ? "hareketDuzenle" : "yeniHareket")} kapat={() => setPencere(null)}>
          <GorevlendirmeFormu plan={plan} mevcut={pencere.mevcut} kapat={() => setPencere(null)} kaydedildi={(id) => cipEkle({ tur: "hareket", hareketId: id }, pencere.yer)} />
        </Pencere>
      )}
    </div>
  );
}

/* Arapça içerik bloğu (belgenin dışındaki listede): yön içeriğin. */
function Icerikli({ children }: { children: ReactNode }) {
  return (
    <span className="sb-icerik" dir={ciktiYonu()} lang={ciktiDili()}>
      {children}
    </span>
  );
}

/*
 * Ekip kilitli: staffing postasından ya da rotadan plana yazılan ekip (kullanıcı: ekipler
 * otomatik gelir, değişmez). Belgede düzenlenmez; değişiklik ekibin kendi yerinde.
 */
function EkipBolumu({ plan, temiz }: { plan: NextDayPlan; temiz?: boolean }) {
  const { t } = useDil();
  const v = useVeri();
  const satirlar = ekipSirasi(plan)
    .map((g) => ({ g, uyeler: gorevEkibi(plan, g) }))
    .filter((x) => x.uyeler.length);
  if (temiz && !satirlar.length) return null;
  return (
    <section className={temiz ? undefined : "sb-kilitli"} data-sb-ekip={temiz ? undefined : ""}>
      <h2 className="yesil">
        {c("calismaEkibi")}
        {!temiz && (
          <span className="sb-kilit" title={t("sbKilitli")} aria-label={t("sbKilitli")}>
            <Lock size={14} />
          </span>
        )}
      </h2>
      {!satirlar.length && <p className="sonuk-yazi">{t("ekipBos")}</p>}
      {satirlar.map(({ g, uyeler }) => (
        <p key={g}>
          <b>{ekipGorevAdi(g)}: </b>
          {uyeler.map((e) => `${ekipAdi(kisiBul(v, e.kisiId))} ${vardiyaYaz(e.vardiya)}`.trim()).join(" | ")}
        </p>
      ))}
    </section>
  );
}

/* Metin parçasının okunuşu: "# " satırı ara başlık, öbür satırda yer ("طهران /") kalın. */
function MetinGorunumu({ metin: m }: { metin: string }) {
  if (!m) return null;
  return (
    <>
      {m.split("\n").map((satir, i) =>
        baslikSatiriMi(satir) ? (
          <h3 key={i} data-satir={i}>
            {satir.slice(BASLIK_ISARETI.length)}
          </h3>
        ) : satir.trim() ? (
          <p key={i} data-satir={i}>
            <BicimliMetin metin={satir} />
          </p>
        ) : (
          <p key={i} data-satir={i} className="sb-bos-satir">
            <br />
          </p>
        ),
      )}
    </>
  );
}

/*
 * Metin parçası: yazılmıyorken biçimli okunur (ara başlık, kalın yer), tıklanınca yazı kutusu
 * (YerindeMetin gibi: düzenlerken düz). Yazı kutusu kendi değerini tutar; kayıt başka yerden
 * değişse de yazarken altından kaymaz, bırakınca kayıttakine döner.
 */
function SerbestMetin({
  ben,
  plan,
  blok,
  duzenler,
  yerSec,
  komut: komutAc,
}: {
  ben: Kisi;
  plan: NextDayPlan;
  blok: Extract<SerbestBlok, { tur: "metin" }>;
  duzenler: boolean;
  yerSec: (y: Yer) => void;
  komut: (tur: SbPencere["tur"], y: Yer) => void;
}) {
  const { t } = useDil();
  const [duzenliyor, setDuzenliyor] = useState(false);
  const [deger, setDeger] = useState(blok.metin);
  const kutu = useRef<HTMLTextAreaElement>(null);
  const bekleyen = useRef<string | null>(null);
  const zaman = useRef<number | undefined>(undefined);
  const ilkSatir = useRef<number | null>(null);
  const kaydetSimdi = () => {
    window.clearTimeout(zaman.current);
    if (bekleyen.current === null) return;
    const x = bekleyen.current;
    bekleyen.current = null;
    serbestMetinYaz(ben, plan.id, blok.id, x);
  };
  const kaydetRef = useRef(kaydetSimdi);
  kaydetRef.current = kaydetSimdi;
  // Sayfa değişirken bekleyen yazı kaybolmasın.
  useEffect(() => () => kaydetRef.current(), []);
  useEffect(() => {
    if (!duzenliyor) setDeger(blok.metin);
  }, [blok.metin, duzenliyor]);
  // Kutu yazdıkça uzar: belge kağıt gibi akar, kutunun içinde kaydırma yok.
  useEffect(() => {
    const el = kutu.current;
    if (!el) return;
    el.style.blockSize = "auto";
    el.style.blockSize = `${el.scrollHeight}px`;
  }, [deger, duzenliyor]);
  // Açılınca imleç tıklanan satırın sonunda.
  useEffect(() => {
    const el = kutu.current;
    if (!duzenliyor || !el) return;
    el.focus();
    const satirlar = el.value.split("\n");
    const n = ilkSatir.current ?? satirlar.length - 1;
    const konum = satirlar.slice(0, n + 1).join("\n").length;
    el.setSelectionRange(konum, konum);
    yerSec({ blokId: blok.id, konum });
    // Yalnız açılışta; yerSec her çizimde yeni.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duzenliyor]);

  const yerBildir = () => {
    const el = kutu.current;
    if (el) yerSec({ blokId: blok.id, konum: el.selectionStart });
  };
  const degistir = (x: string) => {
    setDeger(x);
    bekleyen.current = x;
    window.clearTimeout(zaman.current);
    zaman.current = window.setTimeout(kaydetSimdi, BEKLEME);
  };

  if (!duzenler)
    return (
      <div className={`sb-metin${blok.onceki ? " onceki" : ""}`} data-sb-metin={blok.id}>
        <MetinGorunumu metin={blok.metin} />
      </div>
    );
  if (!duzenliyor)
    return (
      <div
        className={`sb-metin sb-tiklanir${blok.onceki ? " onceki" : ""}${blok.metin ? "" : " bos"}`}
        role="textbox"
        tabIndex={0}
        aria-label={t("sbMetin")}
        title={blok.onceki ? t("oncekiGunden") : undefined}
        data-sb-metin={blok.id}
        onClick={(e) => {
          const s = (e.target as HTMLElement).closest("[data-satir]")?.getAttribute("data-satir");
          ilkSatir.current = s == null ? null : Number(s);
          setDuzenliyor(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            ilkSatir.current = null;
            setDuzenliyor(true);
          }
        }}
      >
        <MetinGorunumu metin={blok.metin} />
      </div>
    );
  return (
    <textarea
      ref={kutu}
      {...icerikAlani}
      className="sb-metin sb-yazi"
      value={deger}
      rows={1}
      aria-label={t("sbMetin")}
      data-sb-yazi={blok.id}
      onChange={(e) => degistir(e.target.value)}
      onSelect={yerBildir}
      onKeyUp={yerBildir}
      onClick={yerBildir}
      onBlur={() => {
        kaydetSimdi();
        setDuzenliyor(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.currentTarget.blur();
          return;
        }
        if (e.key !== "Enter" || e.shiftKey) return;
        const el = e.currentTarget;
        const bas = satirBasi(el.value, el.selectionStart);
        const son = el.value.indexOf("\n", el.selectionStart);
        const satir = el.value.slice(bas, son < 0 ? undefined : son);
        const tur = komut(satir);
        if (!tur) return;
        // Komut satırı metinden silinir, çip satırın yerine girer.
        e.preventDefault();
        const kalan = el.value.slice(0, bas) + el.value.slice(son < 0 ? el.value.length : son + 1);
        degistir(kalan);
        kaydetSimdi();
        // Çip komut satırının yerine: önceki satırın sonu; ilk satırsa parçanın başı (-1).
        komutAc(tur, { blokId: blok.id, konum: bas - 1 });
      }}
    />
  );
}

/* PKG satırının okunuşu: "YER / Strap / muhabir" ve biçim; çıktıdaki satır gibi. */
function PaketOkunusu({ p }: { p: Paket }) {
  const v = useVeri();
  const muhabir = paketMuhabirAdi(p, (id) => kisiAr(kisiBul(v, id))) || (p.muhabirTbc ? TBC : "");
  return (
    <>
      <b>{paketYeri(p)} / </b>
      {p.baslik}
      {muhabir && ` / ${muhabir}`} <b>{bicimEki(p.bicim) || "PKG"}</b>
    </>
  );
}
function PaketSatiri({ id }: { id: string }) {
  const p = paketBul(useVeri(), id);
  return p ? <PaketOkunusu p={p} /> : null;
}
/* Hareketin satırı; ekipli görevlendirmede bütün ekip, görevleriyle ("ad، ad (مصور)"). */
function HareketOkunusu({ g }: { g: Gorevlendirme }) {
  const v = useVeri();
  const ekip = ekipKayitlari(v, g.id);
  const kisiler = ekip.length > 1 || ekip[0]?.gorev || g.ekipElle?.length
    ? [...ekip.map((x) => ({ ad: kisiAr(kisiBul(v, x.kisiId)), gorev: x.gorev })), ...(g.ekipElle ?? [])]
        .map((x) => (x.gorev ? `${x.ad} (${x.gorev})` : x.ad))
        .join("، ")
    : kisiAr(kisiBul(v, g.kisiId));
  return (
    <>
      <b>{g.yer} / </b>
      {kisiler} / {hareketTuruBelge(g)} / {sureYaz(g.baslangic, g.bitis, ciktiDili())}
    </>
  );
}
function HareketSatiri({ id }: { id: string }) {
  const g = useVeri().gorevlendirmeler.find((x) => x.id === id);
  return g ? <HareketOkunusu g={g} /> : null;
}

/*
 * Çip: gerçek kayda bağlı satır. PKG değerlendirmedeyken formu açılır, ilerlemişse paketin
 * sayfası (planın PKG satırındaki kural). Çıkarmak yalnız belgeden çıkarır.
 */
function Cip({
  ben,
  plan,
  blok,
  duzenler,
  ac,
}: {
  ben: Kisi;
  plan: NextDayPlan;
  blok: Exclude<SerbestBlok, { tur: "metin" }>;
  duzenler: boolean;
  ac: (p: SbPencere) => void;
}) {
  const { t } = useDil();
  const v = useVeri();
  const p = blok.tur === "pkg" ? paketBul(v, blok.paketId) : undefined;
  const g = blok.tur === "hareket" ? v.gorevlendirmeler.find((x) => x.id === blok.hareketId) : undefined;
  if (!p && !g) return null;
  const acikPaket = !!p && (p.durum === "taslak" || p.durum === "degerlendiriliyor");
  const duzenle = () => (p ? ac({ tur: "pkg", mevcut: p }) : g && ac({ tur: "hareket", mevcut: g }));
  const govde = p ? <PaketOkunusu p={p} /> : <HareketOkunusu g={g!} />;
  return (
    <div
      className={`sb-cip sb-cip-${blok.tur}${blok.onceki ? " onceki" : ""}`}
      title={blok.onceki ? t("oncekiGunden") : undefined}
      data-sb-cip={blok.tur}
      data-sb-kayit={p?.id ?? g?.id}
    >
      <span className="sb-cip-ikon" aria-hidden="true">
        {p ? <Package size={16} /> : <Plane size={16} />}
      </span>
      {duzenler && (!p || acikPaket) ? (
        <button type="button" className="sb-cip-govde" onClick={duzenle} title={t("duzenle")} data-sb-cip-duzenle>
          {govde}
        </button>
      ) : (
        <span className="sb-cip-govde">{govde}</span>
      )}
      <span className="sb-cip-uc">
        {p && <PaketDurumRozeti paket={p} />}
        {p && (
          <a className="dugme-ikon dugme dugme-sade" href={`#/paketler/${p.id}`} title={t("sbPaketiAc")} aria-label={t("sbPaketiAc")}>
            <ExternalLink size={16} />
          </a>
        )}
        {duzenler && blok.onceki && (
          <button type="button" className="dugme-ikon dugme dugme-sade" onClick={() => serbestOnayla(ben, plan.id, blok.id)} title={t("bugunDeGecerli")} aria-label={t("bugunDeGecerli")} data-sb-onayla>
            <Check size={16} />
          </button>
        )}
        {duzenler && (
          <button type="button" className="dugme-ikon dugme dugme-sade" onClick={() => serbestCipCikar(ben, plan.id, blok.id)} title={t("sbBelgedenCikar")} aria-label={t("sbBelgedenCikar")} data-sb-cikar>
            <X size={16} />
          </button>
        )}
      </span>
    </div>
  );
}

