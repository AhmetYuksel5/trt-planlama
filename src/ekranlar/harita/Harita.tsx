import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type PointerEvent as RPointerEvent,
  type ReactNode,
} from "react";
import {
  ArrowLeft,
  BookOpen,
  Lightbulb,
  Map as MapIcon,
  MessageCircle,
  Search,
  X,
  Send,
  Layers,
  SlidersHorizontal,
  Swords,
  Handshake,
  Megaphone,
  CalendarDays,
  Tent,
  CloudLightning,
  CircleDot,
  MapPin,
  MapPinOff,
  type LucideIcon,
} from "lucide-react";
import { Bos, Icerik, Pencere, bildir, icerikAlani } from "../../bilesenler/Parcalar";
import { KisiCipi } from "../../bilesenler/KisiCipi";
import { FikraGonderPenceresi } from "../../bilesenler/Fikra";
import { saatYaz, tarihYaz, useDil, type Anahtar } from "../../dil";
import { ONERI_DURUM_ADI, PAKET_DURUM_ADI, ulkeAdi } from "../../etiketler";
import { olaylariKur } from "../../gundem";
import {
  ARALIKLAR,
  ISO_ULKE,
  OLAY_TURLERI,
  ULKE_HARITA,
  ulkeOzeti,
  yaklasanOlaylar,
  type YaklasanOlay,
  dugumler,
  yerAra,
  yerSehri,
  olayArsivle,
  haritaIsleri,
  haritaMuhabirleri,
  haritaOlaylari,
  olayGidisi,
  ulkeOlaylari,
  type Aralik,
  type Dugum,
  type HaritaIsi,
  type HaritaOlayi,
  type Konum,
  type OlayTuru,
  type Yer,
  type YerSonucu,
} from "../../harita";
import { bugun } from "../../tarih";
import { olayArsiviKat } from "../../olayArsivi";
import { gorunenFaaliyetler } from "../../takvim";
import { ajandaListesi } from "../../ajanda";
import { GERCEK } from "../../kip";
import { useVeri, type Kisi, type Ulke } from "../../veri";
import { fikraGonderebilir, gundemGorebilir, haritaYeriDuzeltebilir, sayfaGorebilir } from "../../yetki";
import { SayfaBasi } from "../ana/Planlama";
import {
  bizdeki,
  olayUlkeleri,
  OkumaPenceresi,
  OneriyeCevir,
  useGundemHaberleri,
} from "../Gundem";
import Akis from "./Kure";
import { useSakinVeri } from "./sakinVeri";
import { AltListe, durakBoyu, type Durak } from "./AltListe";
import { useTelefon } from "../takvim/ortak";
import { useGeriKapatir } from "../../yol";
import { GENISLIK, aralikKutusu, ulkeSiniri, ulkeYollari, yansit, type Kutu, type UlkeYolu } from "./cizim";
import { ArananIsareti, BOLGELER, DugumIsareti, KumeIsareti, UlkeIsareti, YakinlikDugmeleri, adlariYerlestir, firsatlar, kumeKutusu, kumele, sicakIsolar, type Bolge, type Hedef, type MasaOzellikleri, type Ortu } from "./isaretler";
import { HAT_ADRESI, gundemHali, hatHaberleri, hatUlkesi, hattanHaber, hattanMi } from "../../haritaKaynak";
import { mekanAra, olayMekani } from "../../sahneYeri";
import { ogretilebilir, type OkunanOlay } from "../../haritaYeri";
import { haritaYeriDuzelt, haritaYeriGeriAl, useHaritaYerleri } from "../../haritaYerVeri";
import { useWaMesajlari } from "../../waVeri";
import { WaVideolari } from "../../bilesenler/WaVideo";
import { numaraHaritasi } from "../../whatsapp";

/*
 * Olay türünün simgesi (kullanıcı: çatışma, toplantı, gösteri, faaliyet haritada belirli şekillerde):
 * haritada işaretin içinde, listede satırın başında, lejantta. Renk türü değil derecesini söyler.
 */
export const TUR_SIMGE: Record<OlayTuru, LucideIcon> = {
  catisma: Swords,
  toplanti: Handshake,
  gosteri: Megaphone,
  faaliyet: CalendarDays,
  insani: Tent,
  afet: CloudLightning,
  diger: CircleDot,
};
export function TurSimgesi({ tur, size = 14 }: { tur: OlayTuru; size?: number }) {
  const S = TUR_SIMGE[tur];
  return <S size={size} aria-hidden className="hr-tur-simge" />;
}

/* Geçmiş penceresi: saat (24 saat, 3, 7, 30 gün); olaylar arşivden 30 güne kadar kalır. */
const PENCERELER = [24, 72, 168, 720] as const;
type GecmisSaati = (typeof PENCERELER)[number];

/*
 * Dünya masası (belgeler/kurallar/harita.md): olay haritası ile günlük
 * masa birleşik. Harita sola, liste sağa (telefonda alt alta). Kural
 * harita.ts'te; bu dosya yalnız çiziyor ve seçimi tutuyor.
 */

type Katmanlar = { olay: boolean; hat: boolean; muhabir: boolean; plan: boolean; yaklasan: boolean };
type Secim =
  | { tur: "dugum"; anahtar: string }
  | { tur: "olay"; id: string }
  | { tur: "ulke"; ulke: Ulke }
  | null;

const TERCIH = "trt-planlama-harita";
const tercihOku = (): { katman: Katmanlar; aralik: Aralik; saat: GecmisSaati } => {
  const v = {
    katman: { olay: true, hat: true, muhabir: true, plan: true, yaklasan: true },
    aralik: "bugun" as Aralik,
    saat: 24 as GecmisSaati,
  };
  try {
    const x = JSON.parse(localStorage.getItem(TERCIH) ?? "{}");
    return {
      katman: { ...v.katman, ...x.katman },
      aralik: ARALIKLAR.includes(x.aralik) ? x.aralik : v.aralik,
      saat: (PENCERELER as readonly number[]).includes(x.saat) ? (x.saat as GecmisSaati) : 24,
    };
  } catch {
    return v;
  }
};
const tercihYaz = (x: ReturnType<typeof tercihOku>) => {
  try {
    localStorage.setItem(TERCIH, JSON.stringify(x));
  } catch {
    /* kapalı: bu açılışta bellekte */
  }
};

const SON_DAKIKA = 60 * 60_000;
/* Sayfa açık durdukça haber akışı bu aralıkla tazelenir (Gündem'in tazeleme süresi). */
const TAZELE = 10 * 60_000;
/* Listede olmayan mekân aramasında bir açılışta bakılan olay sayısı (sahneYeri.ts: saniyede bir istek). */
const MEKAN_ARAMA = 15;

export default function Harita({ ben }: { ben: Kisi }) {
  const { t, dil } = useDil();
  const telefon = useTelefon();
  const mesgul = useRef(false);
  const v = useSakinVeri(useVeri(), telefon, mesgul);
  const gundemGorur = gundemGorebilir(v, ben);
  // Muhabir hatları ikinci kaynak: WhatsApp sayfasını görebilene (haritaKaynak.ts).
  const hatGorur = sayfaGorebilir(ben, "whatsapp");
  const olayGorur = gundemGorur || hatGorur;
  const { haberler, tara } = useGundemHaberleri(gundemGorur);
  const taraRef = useRef(tara);
  taraRef.current = tara;
  useEffect(() => {
    if (!gundemGorur) return;
    const i = setInterval(() => document.visibilityState === "visible" && void taraRef.current(), TAZELE);
    return () => clearInterval(i);
  }, [gundemGorur]);
  const ilk = useMemo(tercihOku, []);
  const [katman, setKatman] = useState<Katmanlar>(ilk.katman);
  const [aralik, setAralik] = useState<Aralik>(ilk.aralik);
  const [saat, setSaat] = useState<GecmisSaati>(ilk.saat);
  useEffect(() => tercihYaz({ katman, aralik, saat }), [katman, aralik, saat]);
  const [secim, setSecim] = useState<Secim>(null);
  const [liste, setListe] = useState<"olay" | "masa" | "yaklasan">(
    olayGorur ? "olay" : "masa",
  );
  // Görünüm: harita (olay, muhabir, plan) ya da akış (küre, video yayları; Kure.tsx).
  const [gorunum, setGorunum] = useState<"harita" | "akis">("harita");
  const kamera = useRef<(h: Hedef) => void>(() => {});
  const [aranan, setAranan] = useState<{ konum: Konum; ad: string }>();

  const b = bugun();
  const kisiler = useMemo(() => numaraHaritasi(v.kisiler), [v.kisiler]);
  // Hat mesajları canlı dinlenir; en çok bir hafta (daha gerisi okuma kotasını yer).
  const mesajlar = useWaMesajlari(saat === 24 ? 2 : 7, hatGorur && katman.hat);
  const hatlar = useMemo(() => (hatGorur && katman.hat && mesajlar ? hatHaberleri(mesajlar, kisiler, dil) : []), [hatGorur, katman.hat, mesajlar, kisiler, dil]);
  const simdi = useMemo(() => Date.now(), [haberler, hatlar, v]);
  // Bu haftanın olayları 30 günlük arşive katılır: olay haritada zamana bağlı kalır (olayArsivi.ts).
  const arsiv = useMemo(() => (gundemGorur ? olayArsiviKat(olaylariKur(haberler), Date.now(), !GERCEK) : []), [gundemGorur, haberler]);
  // Hattan gelen haber gündemdekiyle aynı olaya girer; arşive yazılmaz.
  const olaylar = useMemo(() => {
    if (!hatlar.length) return katman.olay ? arsiv : [];
    const l = olaylariKur([...(gundemGorur ? haberler : []), ...hatlar]);
    return olayArsivle(arsiv, l, Date.now()).filter((o) => katman.olay || o.haberler.some(hattanHaber));
  }, [arsiv, hatlar, haberler, gundemGorur, katman.olay]);
  // Önümüzdeki 7 gün: takvimdeki faaliyetler (görebildikleri) ve gündemi görenin ajandası, yerinde.
  const yaklasan = useMemo(
    () =>
      katman.yaklasan
        ? yaklasanOlaylar(v, gorunenFaaliyetler(v, ben), gundemGorur ? ajandaListesi(v, !GERCEK, b) : [], b, 7)
        : [],
    [v, ben, b, katman.yaklasan, gundemGorur],
  );
  const muhabirler = useMemo(() => haritaMuhabirleri(v, b), [v, b]);
  const isler = useMemo(() => haritaIsleri(v, b, aralik), [v, b, aralik]);
  // Haberden okunan yer (haritaYerVeri.ts); okunmamış olayda ad listesi.
  const { coz, acik: okunuyor } = useHaritaYerleri(v, olaylar, hatlar, kisiler, simdi, saat);
  const yalinOlaylar = useMemo(
    () => haritaOlaylari(v, olaylar, simdi, saat, muhabirler, isler, (o) => bizdeki(v, o), hatUlkesi(kisiler), coz, (o) => o.haberler.some(hattanHaber)),
    [v, olaylar, simdi, saat, muhabirler, isler, kisiler, coz],
  );
  // Listede olmayan mekân ("ملعب …", "قرية …") bulundukça nokta oraya geçer.
  const [mekanlar, setMekanlar] = useState<Record<string, Yer>>({});
  const aranacak = yalinOlaylar.filter((o) => !o.yer?.icinde && !coz(o.olay) && !(okunuyor && hattanMi(o))).slice(0, MEKAN_ARAMA).map((o) => o.olay.id).join("|");
  useEffect(() => {
    let iptal = false;
    void (async () => {
      for (const id of aranacak.split("|").filter(Boolean)) {
        const o = yalinOlaylar.find((x) => x.olay.id === id);
        const y = o && !iptal && (await olayMekani(o));
        if (iptal) return;
        if (y) setMekanlar((m) => (m[id]?.anahtar === y.anahtar ? m : { ...m, [id]: y }));
      }
    })();
    return () => {
      iptal = true;
    };
  }, [aranacak]);
  const gOlaylar = useMemo(() => yalinOlaylar.map((o) => (mekanlar[o.olay.id] && !coz(o.olay) ? { ...o, yer: mekanlar[o.olay.id] } : o)), [yalinOlaylar, mekanlar, coz]);
  const dug = useMemo(
    () =>
      dugumler(
        katman.muhabir ? muhabirler : [],
        katman.plan ? isler : [],
        gOlaylar,
        yaklasan,
      ),
    [katman, muhabirler, isler, gOlaylar, yaklasan],
  );
  const sonDakika = gOlaylar
    .filter(
      (o) =>
        o.derece !== "izlenen" && simdi - Date.parse(o.olay.son) < SON_DAKIKA,
    )
    .sort((a, b) => b.olay.son.localeCompare(a.olay.son))[0];

  const [yeniYer, setYeniYer] = useState<YeniYer | null>(null);

  /*
   * Telefon düzeni (kullanıcı: telefonda aşırı kullanışsız; görüntüsünü onayladı): harita üst çubuktan alt menüye
   * kadar, seçimler "Süzgeç"te, liste alttan çekilen çekmecede. Seçilen yer çekmecenin üstünde kalan alanda ortalanır.
   */
  const [durak, setDurak] = useState<Durak>("kapali");
  const [suzgec, setSuzgec] = useState(false);
  const telKap = useRef<HTMLDivElement>(null);
  const ortu = useRef<Ortu | null>(null);
  const ortuYaz = (d: Durak) => (ortu.current = telefon ? { ust: 116, alt: durakBoyu(d === "tam" ? "yarim" : d, telKap.current?.clientHeight ?? 600) } : null);
  ortuYaz(durak);
  const secimAcildi = () => {
    if (!telefon) return;
    setDurak((d) => (d === "kapali" ? "yarim" : d));
    ortuYaz("yarim");
  };
  const secimKapat = () => {
    setYeniYer(null);
    setSecim(null);
  };
  useGeriKapatir(telefon && !!secim, secimKapat);
  // Üst çubuk ve demo şeridinin altından başlar; boyu dile ve kipe göre değişiyor.
  useEffect(() => {
    if (!telefon || gorunum !== "harita") return;
    const l = [...document.querySelectorAll(".ust, .demo-serit")];
    const olc = () => telKap.current?.style.setProperty("--hr-tel-ust", `${Math.max(0, ...l.map((e) => e.getBoundingClientRect().bottom))}px`);
    scrollTo(0, 0);
    olc();
    const g = new ResizeObserver(olc);
    l.forEach((e) => g.observe(e));
    return () => g.disconnect();
  }, [telefon, gorunum]);
  const capKutusu = (y: Yer): Hedef => {
    const la = y.cap! / 111.3;
    const lo = la / Math.max(0.2, Math.cos((y.konum[1] * Math.PI) / 180));
    return { kutu: [y.konum[0] - lo, y.konum[1] - la, y.konum[0] + lo, y.konum[1] + la], enYakin: 12 };
  };
  const olayAc = (o: HaritaOlayi) => {
    setSecim({ tur: "olay", id: o.olay.id });
    secimAcildi();
    setYeniYer(null);
    if (o.yer?.cap) return kamera.current(capKutusu(o.yer));
    if (!o.yer && !o.ulke) return;
    kamera.current({ nokta: o.yer?.konum ?? ULKE_HARITA[o.ulke!].orta, yakinlik: !o.yer ? 4.8 : o.yer.icinde ? 14.4 : 10.5 });
  };
  // Ülke kartı: harita ülkenin (en büyük parçasının) sınırlarına yakınlaşır.
  const ulkeAc = (u: Ulke) => {
    setSecim({ tur: "ulke", ulke: u });
    secimAcildi();
    void ulkeSiniri(ULKE_HARITA[u].iso).then((k) => kamera.current(k ? { kutu: k, enYakin: 8.5 } : { nokta: ULKE_HARITA[u].orta, yakinlik: 5 }));
  };
  const dugumAc = (d: Dugum) => {
    setSecim({ tur: "dugum", anahtar: d.yer.anahtar });
    secimAcildi();
    if (d.yer.cap) return kamera.current(capKutusu(d.yer));
    kamera.current({ nokta: d.yer.konum, yakinlik: d.yer.yaklasik ? 5 : d.yer.icinde ? 14.4 : 10.5 });
  };
  const yereGit = (y: YerSonucu | { ad: string; konum: Konum }) => {
    if ("tur" in y && y.tur === "ulke") {
      setAranan(undefined);
      return ulkeAc(y.ulke);
    }
    setAranan({ konum: y.konum, ad: typeof y.ad === "string" ? y.ad : y.ad.ar });
    kamera.current({ nokta: y.konum, yakinlik: "tur" in y && y.tur === "sehir" ? 11 : 14 });
  };

  const secOlay =
    secim?.tur === "olay"
      ? gOlaylar.find((o) => o.olay.id === secim.id)
      : undefined;
  const secDugum =
    secim?.tur === "dugum"
      ? dug.find((d) => d.yer.anahtar === secim.anahtar)
      : undefined;

  let panel: ReactNode;
  if (secOlay)
    panel = (
      <OlayPaneli
        o={secOlay}
        ben={ben}
        simdi={simdi}
        geri={secimKapat}
        okunan={coz(secOlay.olay)}
        yeniYer={yeniYer}
        setYeniYer={setYeniYer}
        yereGit={(k) => kamera.current({ nokta: k, yakinlik: 12 })}
      />
    );
  else if (secDugum)
    panel = (
      <DugumPaneli
        d={secDugum}
        ben={ben}
        olayAc={olayAc}
        geri={() => setSecim(null)}
      />
    );
  else if (secim?.tur === "ulke")
    panel = (
      <UlkeKarti
        ulke={secim.ulke}
        ben={ben}
        ozet={ulkeOzeti(v, secim.ulke, gOlaylar, yaklasan, katman.muhabir ? muhabirler : [], katman.plan ? isler : [], b)}
        olayAc={olayAc}
        yaklasanAc={(y) => y.yer && dugumAc(dug.find((d) => d.yer.anahtar === y.yer!.anahtar)!)}
        geri={() => setSecim(null)}
      />
    );
  else
    panel = (
      <div className="hr-panel" data-hr-panel="liste">
        {(olayGorur || katman.yaklasan) && (
          <div className="hr-sekme" role="tablist">
            {olayGorur && (
            <button
              role="tab"
              aria-selected={liste === "olay"}
              className={liste === "olay" ? "acik" : ""}
              onClick={() => setListe("olay")}
              data-hr-liste="olay"
            >
              {t("hrOlayAkisi")}
            </button>
            )}
            <button
              role="tab"
              aria-selected={liste === "masa"}
              className={liste === "masa" ? "acik" : ""}
              onClick={() => setListe("masa")}
              data-hr-liste="masa"
            >
              {t("hrMasa")}
            </button>
            {katman.yaklasan && (
              <button
                role="tab"
                aria-selected={liste === "yaklasan"}
                className={liste === "yaklasan" ? "acik" : ""}
                onClick={() => setListe("yaklasan")}
                data-hr-liste="yaklasan"
              >
                {t("hrKatYaklasan")} <em>{yaklasan.length}</em>
              </button>
            )}
          </div>
        )}
        {liste === "yaklasan" ? (
          <YaklasanListesi l={yaklasan} ac={(y) => (y.yer ? dugumAc(dug.find((d) => d.yer.anahtar === y.yer!.anahtar)!) : y.ulke && ulkeAc(y.ulke))} />
        ) : liste === "olay" && olayGorur ? (
          <OlayListesi olaylar={gOlaylar} ac={olayAc} />
        ) : (
          <MasaListesi dug={dug} ac={dugumAc} />
        )}
      </div>
    );

  const katDugme = (k: keyof Katmanlar, ad: Anahtar) => (
    <button
      className={`hr-katman${katman[k] ? " acik" : ""}`}
      aria-pressed={katman[k]}
      onClick={() => setKatman({ ...katman, [k]: !katman[k] })}
      data-hr-katman={k}
    >
      {t(ad)}
    </button>
  );

  const gorunumSec = (
            <div className="hr-dilim" role="group">
              {(["harita", "akis"] as const).map((g) => (
                <button
                  key={g}
                  className={g === gorunum ? "acik" : ""}
                  aria-pressed={g === gorunum}
                  onClick={() => (setSuzgec(false), setGorunum(g))}
                  data-hr-gorunum={g}
                >
                  {t(g === "harita" ? "hrGorunumHarita" : "hrGorunumAkis")}
                </button>
              ))}
            </div>
  );
  const aralikSec = (
              <div className="hr-dilim" role="group">
                {ARALIKLAR.map((a) => (
                  <button
                    key={a}
                    className={a === aralik ? "acik" : ""}
                    aria-pressed={a === aralik}
                    onClick={() => setAralik(a)}
                    data-hr-aralik={a}
                  >
                    {t(
                      a === "bugun"
                        ? "hrBugun"
                        : a === "yarin"
                          ? "hrYarin"
                          : "hrHafta",
                    )}
                  </button>
                ))}
              </div>
  );
  const katmanSec = (
            <div className="hr-katmanlar">
              {gundemGorur && katDugme("olay", "hrKatOlaylar")}
              {hatGorur && katDugme("hat", "hrKatHatlar")}
              {katDugme("muhabir", "hrKatMuhabirler")}
              {katDugme("plan", "hrKatPlan")}
              {katDugme("yaklasan", "hrKatYaklasan")}
            </div>
  );
  const saatSec = ((gundemGorur && katman.olay) || (hatGorur && katman.hat)) && (
              <div className="hr-dilim kucuk" role="group">
                {PENCERELER.map((n) => (
                  <button
                    key={n}
                    className={n === saat ? "acik" : ""}
                    aria-pressed={n === saat}
                    onClick={() => setSaat(n)}
                    data-hr-saat={n}
                  >
                    {n === 24 ? t("hrSaat").replace("{n}", "24") : t("hrGun").replace("{n}", String(n / 24))}
                  </button>
                ))}
              </div>
            );
  const ulkeSec = (ac: (u: Ulke) => void) => (
            <UlkeSecici
              secili={secim?.tur === "ulke" ? secim.ulke : undefined}
              ulkeler={ulkeSayilari(gOlaylar, yaklasan, katman.muhabir ? muhabirler.map((m) => m.yer.ulke) : [], katman.plan ? isler.map((i) => i.yer.ulke) : [])}
              sec={ac}
            />
  );
  const sonDakikaSeridi = sonDakika && (
                <button
                  className="hr-sondakika"
                  onClick={() => olayAc(sonDakika)}
                  data-hr-sondakika
                >
                  <b>{t("hrSonDakika")}</b>
                  <Icerik>{sonDakika.olay.baslik}</Icerik>
                </button>
              );
  const haritaAlani = (
              <HaritaAlani
                kamera={kamera}
                ortu={ortu}
                telefon={telefon}
                mesgul={mesgul}
                dug={dug}
                olaylar={gOlaylar}
                muhabirGoster={katman.muhabir}
                secili={secim?.tur === "dugum" ? secim.anahtar : secOlay?.yer?.anahtar}
                seciliUlke={secim?.tur === "ulke" ? secim.ulke : undefined}
                aranan={yeniYer?.konum ? { konum: yeniYer.konum, ad: yeniYer.ad } : aranan}
                noktaSec={secOlay && yeniYer ? (k, iso) => setYeniYer({ ...yeniYer, konum: k, ulke: iso ? ISO_ULKE.get(iso) : undefined }) : undefined}
                dugumAc={dugumAc}
                olayAc={olayAc}
                ulkeAc={ulkeAc}
                simdi={simdi}
              />
  );

  if (telefon && gorunum === "harita") {
    // Varsayılandan ayrılan seçim sayısı düğmede: kapalı katman haritayı eksik göstermesin diye.
    const farkli = Object.values(katman).filter((x) => !x).length + Number(aralik !== "bugun") + Number(saat !== 24);
    return (
      <div ref={telKap} className="hr-sayfa hr-tel" data-harita data-hr-tel>
        <h1 className="gizli-metin">{t("mHarita")}</h1>
        <div className="hr-harita-kap">{haritaAlani}</div>
        <div className="hr-tel-ust">
          <YerArama git={yereGit} temizle={() => setAranan(undefined)} />
          <button type="button" className="hr-tel-suzgec" onClick={() => setSuzgec(true)} data-hr-suzgec-ac>
            <SlidersHorizontal size={16} aria-hidden /> {t("hrSuzgec")}
            {farkli > 0 && <em>{farkli}</em>}
          </button>
        </div>
        <AltListe durak={durak} degistir={setDurak}>
          {!secim && sonDakikaSeridi}
          {panel}
        </AltListe>
        {suzgec && (
          <Pencere baslik={t("hrSuzgec")} kapat={() => setSuzgec(false)}>
            <div className="hr-sayfa hr-tel-secimler" data-hr-suzgec>
              {gorunumSec}
              {aralikSec}
              {katmanSec}
              {saatSec}
              {ulkeSec((u) => (setSuzgec(false), ulkeAc(u)))}
            </div>
          </Pencere>
        )}
      </div>
    );
  }

  return (
    <div className="hr-sayfa" data-harita>
      <SayfaBasi
        ikon={<MapIcon size={26} />}
        baslik={t("mHarita")}
        sagUc={
          <div className="hr-araclar">
            {gorunumSec}
            {gorunum === "harita" && aralikSec}
          </div>
        }
      />
      {gorunum === "akis" ? (
        <Akis />
      ) : (
        <>
          <div className="hr-cubuk">
            {katmanSec}
            {saatSec}
            <YerArama git={yereGit} temizle={() => setAranan(undefined)} />
            {ulkeSec(ulkeAc)}
          </div>
          <div className="hr-govde">
            <div className="hr-harita-kap">
              {sonDakikaSeridi}
              {haritaAlani}
            </div>
            <aside className="hr-yan">{panel}</aside>
          </div>
        </>
      )}
    </div>
  );
}

/* --- Harita --- */

/*
 * Sokak haritası (MapLibre) sonradan iner; inmezse ya da ekran kartı yetmezse aynı işaretler sokaksız çizimde.
 */
function HaritaAlani(p: MasaOzellikleri) {
  const { t } = useDil();
  const [Sokak, setSokak] = useState<ComponentType<MasaOzellikleri & { cokus: () => void }> | "yok" | null>(null);
  const [lejant, setLejant] = useState(false);
  useEffect(() => {
    import("./MasaHaritasi").then(
      (m) => setSokak(() => m.default),
      () => setSokak("yok"),
    );
  }, []);
  const cokus = useCallback(() => setSokak("yok"), []);
  return (
    <div className="hr-harita">
      {Sokak === "yok" ? <SokaksizCizim {...p} /> : Sokak && <Sokak {...p} cokus={cokus} />}
      <div className="hr-onayar" role="group">
        {(Object.keys(BOLGELER) as Bolge[]).map((o) => (
          <button key={o} type="button" onClick={() => p.kamera.current({ kutu: [...BOLGELER[o]] })} data-hr-onayar={o}>
            {t(`hrBolge_${o}`)}
          </button>
        ))}
      </div>
      <button type="button" className="hr-lejant-dugme" onClick={() => setLejant(!lejant)} aria-expanded={lejant} aria-label={t("hrLejant")} title={t("hrLejant")}>
        <Layers size={16} />
      </button>
      <div className={`hr-lejant${lejant ? " acik" : ""}`}>
        <span>
          <i className="hr-l-olay agir" />
          {t("hrDerece_agir")}
        </span>
        <span>
          <i className="hr-l-olay gelisen" />
          {t("hrDerece_gelisen")}
        </span>
        <span>
          <i className="hr-l-olay izlenen" />
          {t("hrDerece_izlenen")}
        </span>
        <span>
          <i className="hr-l-hat" />
          {t("hrLejantHat")}
        </span>
        <span>
          <i className="hr-l-plan" />
          {t("hrKapsam_plan")}
        </span>
        <span>
          <i className="hr-l-muhabir" />
          {t("hrLejantMuhabir")}
        </span>
        <span>
          <i className="hr-l-yaklasik" />
          {t("hrLejantYaklasik")}
        </span>
        <span>
          <i className="hr-l-firsat" />
          {t("hrLejantFirsat")}
        </span>
        <span>
          <i className="hr-l-yaklasan" />
          {t("hrLejantYaklasan")}
        </span>
        <span>
          <i className="hr-l-eski" />
          {t("hrLejantEski")}
        </span>
        {OLAY_TURLERI.filter((x) => x !== "diger").map((x) => (
          <span key={x} data-hr-lejant-tur={x}>
            <TurSimgesi tur={x} size={13} />
            {t(`hrTur_${x}`)}
          </span>
        ))}
      </div>
    </div>
  );
}

function SokaksizCizim({ kamera, dug, olaylar, muhabirGoster, secili, seciliUlke, aranan, dugumAc, olayAc, ulkeAc, simdi }: MasaOzellikleri) {
  const { t } = useDil();
  const kap = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [boy, setBoy] = useState<[number, number]>([800, 600]);
  const [yollar, setYollar] = useState<UlkeYolu[] | null>(null);
  const [hata, setHata] = useState(false);
  const [kutu, setKutu] = useState<Kutu>(() => aralikKutusu(...BOLGELER.bolge));
  const kutuRef = useRef(kutu);
  kutuRef.current = kutu;
  const anim = useRef(0);
  const surukledi = useRef(false);
  useEffect(() => {
    let iptal = false;
    ulkeYollari().then(
      (y) => !iptal && setYollar(y),
      () => !iptal && setHata(true),
    );
    return () => {
      iptal = true;
    };
  }, []);

  useEffect(() => {
    const el = kap.current;
    if (!el) return;
    const g = () =>
      setBoy([Math.max(1, el.clientWidth), Math.max(1, el.clientHeight)]);
    g();
    const ro = new ResizeObserver(g);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const sinirla = (k: Kutu): Kutu => {
    const w = Math.min(GENISLIK * 1.15, Math.max(24, k[2]));
    const h = (k[3] / k[2]) * w;
    return [k[0] + (k[2] - w) / 2, k[1] + (k[3] - h) / 2, w, h];
  };

  const hedefKutusu = (h: Hedef): Kutu => {
    if ("kutu" in h) {
      const k = aralikKutusu(...h.kutu);
      const w = Math.max(28, k[2] * 1.15, k[3] * 1.15 * (W / H));
      return [k[0] + k[2] / 2 - w / 2, k[1] + k[3] / 2 - (w * H) / W / 2, w, (w * H) / W];
    }
    const [x, y] = yansit(h.nokta);
    const w = Math.max(28, (GENISLIK * W) / (512 * 2 ** h.yakinlik));
    return [x - w / 2, y - (w * H) / W / 2, w, (w * H) / W];
  };

  // Uçuş: önce biraz uzaklaşıp sonra yaklaşan yumuşak geçiş; kullanıcı dokununca durur.
  kamera.current = (h: Hedef) => {
    const hedef = hedefKutusu(h);
    cancelAnimationFrame(anim.current);
    const bas = kutuRef.current;
    const t0 = performance.now();
    const sure = 650;
    const ad = (an: number) => {
      let x = Math.min(1, (an - t0) / sure);
      x = x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
      const cx =
        bas[0] +
        bas[2] / 2 +
        (hedef[0] + hedef[2] / 2 - bas[0] - bas[2] / 2) * x;
      const cy =
        bas[1] +
        bas[3] / 2 +
        (hedef[1] + hedef[3] / 2 - bas[1] - bas[3] / 2) * x;
      const z = 1 + Math.sin(Math.PI * x) * 0.35;
      const w = (bas[2] + (hedef[2] - bas[2]) * x) * z;
      const h = w * (hedef[3] / hedef[2]);
      setKutu([cx - w / 2, cy - h / 2, w, h]);
      if (x < 1) anim.current = requestAnimationFrame(ad);
    };
    anim.current = requestAnimationFrame(ad);
  };

  const [W, H] = boy;
  const s = Math.max(kutu[2] / W, kutu[3] / H);
  const ox = kutu[0] - (W * s - kutu[2]) / 2;
  const oy = kutu[1] - (H * s - kutu[3]) / 2;

  const yakinlas = (oran: number, px = W / 2, py = H / 2) => {
    cancelAnimationFrame(anim.current);
    const k = kutuRef.current;
    const ss = Math.max(k[2] / W, k[3] / H);
    const ux = k[0] - (W * ss - k[2]) / 2 + px * ss;
    const uy = k[1] - (H * ss - k[3]) / 2 + py * ss;
    const w = k[2] * oran;
    const h = k[3] * oran;
    const yeni = sinirla([
      ux - (ux - k[0]) * oran,
      uy - (uy - k[1]) * oran,
      w,
      h,
    ]);
    setKutu(yeni);
  };

  // Tekerlek: pasif olmayan dinleyici (sayfa kaymasın).
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const f = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      yakinlas(
        Math.pow(1.0018, e.deltaY),
        e.clientX - r.left,
        e.clientY - r.top,
      );
    };
    el.addEventListener("wheel", f, { passive: false });
    return () => el.removeEventListener("wheel", f);
  });

  const parmaklar = useRef(new Map<number, [number, number]>());
  const basla = useRef<[number, number] | null>(null);
  const indi = (e: RPointerEvent) => {
    cancelAnimationFrame(anim.current);
    parmaklar.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (parmaklar.current.size === 1) {
      basla.current = [e.clientX, e.clientY];
      surukledi.current = false;
    }
  };
  const oynadi = (e: RPointerEvent) => {
    const p = parmaklar.current;
    const eski = p.get(e.pointerId);
    if (!eski) return;
    if (p.size === 1) {
      const dx = e.clientX - eski[0];
      const dy = e.clientY - eski[1];
      if (
        basla.current &&
        Math.hypot(e.clientX - basla.current[0], e.clientY - basla.current[1]) >
          5
      ) {
        if (!surukledi.current) svg.current?.setPointerCapture(e.pointerId);
        surukledi.current = true;
      }
      if (surukledi.current) {
        const k = kutuRef.current;
        const ss = Math.max(k[2] / W, k[3] / H);
        setKutu([k[0] - dx * ss, k[1] - dy * ss, k[2], k[3]]);
      }
      p.set(e.pointerId, [e.clientX, e.clientY]);
    } else if (p.size === 2) {
      const [a, b2] = [...p.entries()].map(([id, v]) =>
        id === e.pointerId ? [e.clientX, e.clientY] : v,
      );
      const [c, d2] = [...p.values()];
      const once = Math.hypot(c[0] - d2[0], c[1] - d2[1]);
      const sonra = Math.hypot(a[0] - b2[0], a[1] - b2[1]);
      p.set(e.pointerId, [e.clientX, e.clientY]);
      surukledi.current = true;
      if (once > 0 && sonra > 0) {
        const r = svg.current!.getBoundingClientRect();
        yakinlas(
          once / sonra,
          (a[0] + b2[0]) / 2 - r.left,
          (a[1] + b2[1]) / 2 - r.top,
        );
      }
    }
  };
  const kalkti = (e: RPointerEvent) => {
    parmaklar.current.delete(e.pointerId);
  };
  // Sürüklemenin sonundaki tık işaret açmasın.
  const tikla = (f: () => void) => () => {
    if (!surukledi.current) f();
  };

  const kumeler = useMemo(
    () =>
      kumele(
        dug,
        (k) => {
          const [x, y] = yansit(k);
          return [(x - ox) / s, (y - oy) / s];
        },
        secili,
      ),
    [dug, ox, oy, s, secili],
  );
  const adlar = useMemo(() => adlariYerlestir(kumeler), [kumeler]);
  const sicak = useMemo(() => sicakIsolar(olaylar), [olaylar]);
  const ulkeDuzeyi = useMemo(() => ulkeOlaylari(olaylar), [olaylar]);
  // İşaret ekran pikselinde çizilir, burada harita birimine ölçeklenir.
  const yerinde = (k: Konum) => {
    const [x, y] = yansit(k);
    return { transform: `translate(${x} ${y}) scale(${s})` };
  };

  return (
    <div className="hr-gl-kap" ref={kap}>
      {hata ? (
        <Bos metin={t("hrHaritaYuklenmedi")} />
      ) : (
        <svg
          ref={svg}
          className="hr-svg"
          viewBox={kutu.join(" ")}
          preserveAspectRatio="xMidYMid meet"
          onPointerDown={indi}
          onPointerMove={oynadi}
          onPointerUp={kalkti}
          onPointerCancel={kalkti}
          data-hr-svg
          data-hr-hazir={yollar ? "1" : undefined}
        >
          <rect x={kutu[0] - kutu[2]} y={kutu[1] - kutu[3]} width={kutu[2] * 3} height={kutu[3] * 3} className="hr-deniz" />
          <g className="hr-ulkeler">
            {/* Kayıttaki ülkeye basınca ülke kartı (kullanıcı: bir ülkeye bakınca oradaki olaylar). */}
            {yollar?.map((y) => {
              const ulke = ISO_ULKE.get(y.iso);
              const sinif = [sicak.has(y.iso) ? `sicak${sicak.get(y.iso)}` : "", ulke ? "secilebilir" : "", ulke && ulke === seciliUlke ? "secili-ulke" : ""].filter(Boolean).join(" ");
              return <path key={y.iso + y.d.length} d={y.d} className={sinif || undefined} {...(ulke && { onClick: tikla(() => ulkeAc(ulke)), "data-hr-ulke-yolu": ulke })} />;
            })}
          </g>
          {muhabirGoster &&
            firsatlar(olaylar).map((f) => {
              const [ax, ay] = yansit(f.a);
              const [bx, by] = yansit(f.b);
              return <path key={f.id} d={`M${ax},${ay} Q${(ax + bx) / 2},${(ay + by) / 2 - Math.hypot(bx - ax, by - ay) * 0.18} ${bx},${by}`} className="hr-firsat" style={{ strokeWidth: 1.5 * s, strokeDasharray: `${5 * s} ${4 * s}` }} />;
            })}
          {kumeler.map((k) => {
            const d = k.uyeler[0];
            return (
              <g key={d.yer.anahtar} {...yerinde(d.yer.konum)}>
                {k.uyeler.length > 1 ? (
                  <KumeIsareti k={k} ac={tikla(() => kamera.current(kumeKutusu(k)))} />
                ) : (
                  <DugumIsareti d={d} secili={secili === d.yer.anahtar} taraf={adlar.get(d.yer.anahtar)} simdi={simdi} ac={tikla(() => (d.olaylar.length === 1 && !d.isler.length && !d.muhabirler.length ? olayAc(d.olaylar[0]) : dugumAc(d)))} />
                )}
              </g>
            );
          })}
          {[...ulkeDuzeyi].map(([u, l]) => (
            <g key={`u-${u}`} {...yerinde(ULKE_HARITA[u].orta)}>
              <UlkeIsareti ulke={u} n={l.length} ac={tikla(() => ulkeAc(u))} />
            </g>
          ))}
          {aranan && (
            <g {...yerinde(aranan.konum)}>
              <ArananIsareti ad={aranan.ad} />
            </g>
          )}
        </svg>
      )}
      <YakinlikDugmeleri yap={(yon) => yakinlas(yon > 0 ? 0.6 : 1 / 0.6)} />
    </div>
  );
}

/* --- Listeler ve paneller --- */

function KapsamCipi({ o, kisa = false }: { o: HaritaOlayi; kisa?: boolean }) {
  const { t } = useDil();
  const ad =
    o.kapsam === "firsat" && kisa
      ? t("hrKapsam_firsatKisa")
      : t(`hrKapsam_${o.kapsam}`);
  return (
    <span className={`hr-kapsam ${o.kapsam}`} data-hr-kapsam={o.kapsam}>
      {ad}
    </span>
  );
}

const arapcaMi = (s: string) => /[\u0600-\u06ff]/.test(s);

/*
 * "YER / başlık" kurumun biçimi; tek içerik parçası (iki ayrı parça sağdan
 * sola sırayı karıştırıyordu). Başlık Arapça değilse yer alt satırda.
 */
function OlayBasligi({ o, blok = true }: { o: HaritaOlayi; blok?: boolean }) {
  return (
    <Icerik blok={blok} className="hr-satir-baslik">
      {o.yer && arapcaMi(o.olay.baslik) && (
        <b className="hr-yer">{yerSehri(o.yer).ad.ar} / </b>
      )}
      {o.olay.baslik}
    </Icerik>
  );
}

/* Bugünün olayı saatle, daha eskisi günle ("14 Ara 09:30"): olaylar 30 güne kadar kalıyor. */
const olayZamani = (z: string, dil: Parameters<typeof saatYaz>[1]) =>
  Date.now() - Date.parse(z) < 20 * 3_600_000 ? saatYaz(z, dil) : `${tarihYaz(z.slice(0, 10), dil, "kisa")} ${saatYaz(z, dil)}`;

/* Olay aynıysa satır yeniden çizilmez: çekmece ve seçim her değiştiğinde yüzlerce satır baştan kuruluyordu. */
const OlaySatiri = memo(OlaySatiriCiz, (a, b) => a.o === b.o);
function OlaySatiriCiz({ o, ac }: { o: HaritaOlayi; ac: () => void }) {
  const { t, dil } = useDil();
  return (
    <li>
      <button className="hr-satir" onClick={ac} data-hr-olay={o.olay.id}>
        <OlayBasligi o={o} />
        <span className="hr-satir-alt">
          <i className={`hr-nokta ${o.derece}`} aria-hidden />
          <TurSimgesi tur={o.tur} size={13} />
          {t(`hrTur_${o.tur}`)} ·{" "}
          {t("hrKaynak").replace("{n}", String(o.olay.kaynaklar.length))}
          {!o.yer && ` · ${t(o.ulke ? "hrUlkeDuzeyi" : "hrBelirsiz")}`}
          {o.yer?.cap && ` · ${t("hrLejantYaklasik")}`}
          {o.yer && (o.yer.icinde || !arapcaMi(o.olay.baslik)) && (
            <>
              {" · "}
              <Icerik>{o.yer.ad.ar}</Icerik>
            </>
          )}
          {hattanMi(o) && (
            <span className="hr-hat-cip" data-hr-hat-cip>
              <MessageCircle size={12} aria-hidden /> {t("hrHattan")}
            </span>
          )}
          <span className="hr-saat">{olayZamani(o.olay.son, dil)}</span>
          <span className="hr-bosluk" />
          <KapsamCipi o={o} kisa />
        </span>
      </button>
    </li>
  );
}

function OlayListesi({
  olaylar,
  ac,
}: {
  olaylar: HaritaOlayi[];
  ac: (o: HaritaOlayi) => void;
}) {
  const { t } = useDil();
  const [suz, setSuz] = useState<OlayTuru | "firsat" | "hat" | "belirsiz" | "">("");
  const haber = olaylar.reduce((a, o) => a + o.olay.haberler.length, 0);
  const turler = OLAY_TURLERI
    .map((x) => [x, olaylar.filter((o) => o.tur === x).length] as const)
    .filter(([, n]) => n);
  const firsat = olaylar.filter((o) => o.kapsam === "firsat").length;
  const gor = olaylar.filter(
    (o) => !suz || (suz === "firsat" ? o.kapsam === "firsat" : suz === "hat" ? hattanMi(o) : suz === "belirsiz" ? !o.yer : o.tur === suz),
  );
  const hattan = olaylar.filter(hattanMi).length;
  const belirsiz = olaylar.filter((o) => !o.yer).length;
  return (
    <>
      <div className="hr-liste-basi">
        <span className="hr-sayi">
          {t("hrOlaySayisi")
            .replace("{n}", String(olaylar.length))
            .replace("{h}", String(haber))}
        </span>
        <div className="hr-suzgec">
          <button className={!suz ? "acik" : ""} onClick={() => setSuz("")}>
            {t("hrTumu")} <em>{olaylar.length}</em>
          </button>
          {turler.map(([x, n]) => (
            <button
              key={x}
              className={suz === x ? "acik" : ""}
              onClick={() => setSuz(suz === x ? "" : x)}
              data-hr-suz={x}
            >
              <TurSimgesi tur={x} size={13} /> {t(`hrTur_${x}`)} <em>{n}</em>
            </button>
          ))}
          {hattan > 0 && (
            <button className={suz === "hat" ? "acik" : ""} onClick={() => setSuz(suz === "hat" ? "" : "hat")} data-hr-suz="hat">
              <MessageCircle size={13} aria-hidden /> {t("hrKatHatlar")} <em>{hattan}</em>
            </button>
          )}
          {belirsiz > 0 && (
            <button className={suz === "belirsiz" ? "acik" : ""} onClick={() => setSuz(suz === "belirsiz" ? "" : "belirsiz")} data-hr-suz="belirsiz">
              <MapPinOff size={13} aria-hidden /> {t("hrBelirsiz")} <em>{belirsiz}</em>
            </button>
          )}
          {firsat > 0 && (
            <button
              className={`firsat${suz === "firsat" ? " acik" : ""}`}
              onClick={() => setSuz(suz === "firsat" ? "" : "firsat")}
              data-hr-suz="firsat"
            >
              {t("hrKapsam_firsat")} <em>{firsat}</em>
            </button>
          )}
        </div>
      </div>
      {gor.length ? (
        <ul className="hr-liste">
          {gor.map((o) => (
            <OlaySatiri key={o.olay.id} o={o} ac={() => ac(o)} />
          ))}
        </ul>
      ) : (
        <Bos kucuk metin={t("hrOlayYok")} />
      )}
    </>
  );
}

function IsSatiri({ i }: { i: HaritaIsi }) {
  const { t, dil } = useDil();
  const durum =
    i.tur === "paket" && i.paket
      ? t(PAKET_DURUM_ADI[i.paket.durum])
      : i.tur === "canli" && i.saat
        ? `${i.saat} GMT`
        : i.tur === "oneri" && i.oneriDurum
          ? t(ONERI_DURUM_ADI[i.oneriDurum])
          : i.saat
            ? tarihYaz(i.saat, dil, "kisa")
            : "";
  return (
    <li>
      <a className="hr-is-satir" href={i.href} data-hr-is={i.tur}>
        <span className="hr-kod">{t(`hrIsTur_${i.tur}`)}</span>
        <Icerik className="hr-is-baslik">{i.baslik}</Icerik>
        {durum && <span className="hr-is-durum">{durum}</span>}
      </a>
    </li>
  );
}

function MasaListesi({ dug, ac }: { dug: Dugum[]; ac: (d: Dugum) => void }) {
  const { t, ad } = useDil();
  const l = dug
    .filter((d) => d.isler.length)
    .sort((a, b) => b.isler.length - a.isler.length);
  if (!l.length) return <Bos kucuk metin={t("hrIsYok")} />;
  return (
    <ul className="hr-masa">
      {l.map((d) => (
        <li
          key={d.yer.anahtar}
          className="hr-grup"
          data-hr-grup={d.yer.anahtar}
        >
          <button className="hr-grup-basi" onClick={() => ac(d)}>
            <Icerik className="hr-grup-ad">{d.yer.ad.ar}</Icerik>
            <span className="hr-grup-muhabir">
              {d.muhabirler.map((m) => (
                <span key={m.kisi.id} className={`hr-m ${m.hal}`}>
                  <i aria-hidden />
                  {ad(m.kisi)}
                </span>
              ))}
            </span>
          </button>
          <ul>
            {d.isler.map((i) => (
              <IsSatiri key={i.tur + i.id} i={i} />
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

function PanelBasi({
  geri,
  baslik,
  alt,
}: {
  geri: () => void;
  baslik: ReactNode;
  alt?: ReactNode;
}) {
  const { t } = useDil();
  return (
    <div className="hr-panel-basi">
      <button className="dugme dugme-sade hr-geri" onClick={geri} data-hr-geri>
        <ArrowLeft size={16} /> {t("hrGeri")}
      </button>
      <div className="hr-panel-baslik">{baslik}</div>
      {alt && <div className="hr-panel-alt">{alt}</div>}
    </div>
  );
}

function DugumPaneli({
  d,
  ben,
  olayAc,
  geri,
}: {
  d: Dugum;
  ben: Kisi;
  olayAc: (o: HaritaOlayi) => void;
  geri: () => void;
}) {
  const { t } = useDil();
  return (
    <div className="hr-panel" data-hr-panel="dugum">
      <PanelBasi
        geri={geri}
        baslik={<Icerik blok>{d.yer.ad.ar}</Icerik>}
        alt={
          <>
            {d.yer.ulke && t(ulkeAdi(d.yer.ulke))}
            {d.yer.cap && <span>{t("hrCevresi").replace("{n}", String(d.yer.cap))}</span>}
            {d.yer.yaklasik && ` · ${t("hrYaklasik")}`}
          </>
        }
      />
      {d.muhabirler.length > 0 && (
        <section>
          <h3>
            {t("hrMuhabirlerimiz").replace("{n}", String(d.muhabirler.length))}
          </h3>
          <ul className="hr-muhabirler">
            {d.muhabirler.map((m) => (
              <li key={m.kisi.id}>
                <KisiCipi ben={ben} kisi={m.kisi} />
                <span className={`hr-hal ${m.hal}`}>
                  {t(`hrMuhabirHal_${m.hal}`)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {d.isler.length > 0 && (
        <section>
          <h3>{t("hrPaketlerimiz").replace("{n}", String(d.isler.length))}</h3>
          <ul className="hr-isler">
            {d.isler.map((i) => (
              <IsSatiri key={i.tur + i.id} i={i} />
            ))}
          </ul>
        </section>
      )}
      {d.yaklasanlar.length > 0 && (
        <section>
          <h3>{t("hrYaklasanlar").replace("{n}", String(d.yaklasanlar.length))}</h3>
          <ul className="hr-liste">
            {d.yaklasanlar.map((y) => (
              <YaklasanSatiri key={y.id} y={y} />
            ))}
          </ul>
        </section>
      )}
      {d.olaylar.length > 0 && (
        <section>
          <h3>
            {t("hrOlaylarBurada").replace("{n}", String(d.olaylar.length))}
          </h3>
          <ul className="hr-liste">
            {d.olaylar.map((o) => (
              <OlaySatiri key={o.olay.id} o={o} ac={() => olayAc(o)} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function OlayPaneli({
  o,
  ben,
  simdi,
  geri,
  okunan,
  yeniYer,
  setYeniYer,
  yereGit,
}: {
  o: HaritaOlayi;
  ben: Kisi;
  simdi: number;
  geri: () => void;
  okunan?: OkunanOlay;
  yeniYer: YeniYer | null;
  setYeniYer: (y: YeniYer | null) => void;
  yereGit: (k: Konum) => void;
}) {
  const { t, dil } = useDil();
  const [oku, setOku] = useState(false);
  const [cevir, setCevir] = useState(false);
  const [fikra, setFikra] = useState(false);
  const gidis = olayGidisi(o.olay, simdi);
  const enCok = Math.max(1, ...gidis);
  const son = gidis.slice(-2).reduce((a, b) => a + b, 0);
  const once = gidis.slice(-4, -2).reduce((a, b) => a + b, 0);
  const gorsel = o.olay.haberler.find((h) => h.gorsel)?.gorsel;
  // Muhabire giden bağlantı ve okuma penceresi yalnız gündemin haberini açar; grup mesajının adresi yok.
  const gundem = gundemHali(o.olay);
  return (
    <div className="hr-panel" data-hr-panel="olay">
      <PanelBasi
        geri={geri}
        baslik={<OlayBasligi o={o} />}
        alt={
          <>
            <i className={`hr-nokta ${o.derece}`} aria-hidden />{" "}
            {t(`hrDerece_${o.derece}`)} · <TurSimgesi tur={o.tur} size={13} /> {t(`hrTur_${o.tur}`)} ·{" "}
            {olayZamani(o.olay.ilk, dil)}–{olayZamani(o.olay.son, dil)}
          </>
        }
      />
      <p className="hr-yer-satiri" data-hr-yer-satiri>
        {okunan?.elle
          ? t("hrYerElle")
          : o.yer?.cap
            ? t("hrCevresi").replace("{n}", String(o.yer.cap))
            : t(o.yer ? (o.yer.icinde ? "hrYerMekan" : "hrYerMetinden") : o.ulke ? "hrYerUlke" : "hrBelirsiz")}
        {(o.yer || o.ulke) && (
          <>
            {" · "}
            <Icerik>{!o.yer ? t(ulkeAdi(o.ulke!)) : o.yer.icinde ? `${o.yer.icinde.ad.ar} / ${o.yer.ad.ar}` : o.yer.ad.ar}</Icerik>
          </>
        )}
      </p>
      {haritaYeriDuzeltebilir(ben) && <YerDuzelt o={o} ben={ben} okunan={okunan} yeni={yeniYer} setYeni={setYeniYer} yereGit={yereGit} />}
      {gorsel && <HaberGorseli adres={gorsel} />}
      {gidis.some(Boolean) && (
      <section>
        <h3>{t("hrGidis")}</h3>
        <div className="hr-gidis" aria-hidden>
          {gidis.map((n, i) => (
            <i
              key={i}
              style={{ height: `${Math.max(4, (n / enCok) * 100)}%` }}
              className={i >= gidis.length - 2 && n ? "son" : ""}
            />
          ))}
        </div>
        {son !== once && (
          <p className="hr-gidis-yorum">
            {t(son > once ? "hrYukseliyor" : "hrSakinlesiyor")}
          </p>
        )}
      </section>
      )}
      <section>
        <h3>
          {t("hrKaynaklar").replace("{n}", String(o.olay.kaynaklar.length))}
        </h3>
        {/* Olayı yazan muhabirlerin videoları listede altıncıdan sonra da kalsa görünür. */}
        <WaVideolari idler={o.olay.haberler.flatMap((h) => h.videolar ?? [])} ad={o.olay.baslik} />
        <ul className="hr-kaynaklar">
          {o.olay.haberler.slice(0, 6).map((h) => (
            <li key={h.baglanti}>
              <a {...(hattanHaber(h) ? { href: HAT_ADRESI, "data-hr-hat-haberi": true } : { href: h.baglanti, target: "_blank", rel: "noopener noreferrer" })}>
                <Icerik blok>{h.baslik}</Icerik>
                {hattanHaber(h) && h.ozet && <Icerik blok className="hr-hat-metni">{h.ozet}</Icerik>}
                <span>
                  {hattanHaber(h) && <MessageCircle size={12} aria-label={t("hrHattan")} />}{" "}
                  {h.kaynak} · {saatYaz(h.zaman, dil)}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3>{t("hrKapsamimiz")}</h3>
        <p className="hr-kapsam-satiri">
          <KapsamCipi o={o} />
          {o.planda && (
            <span>
              {t("hrPlandaBaslik")
                .replace("{ad}", o.planda.ad)
                .replace("{tarih}", tarihYaz(o.planda.tarih, dil, "kisa"))}
            </span>
          )}
        </p>
        {o.yakin && (
          <div className="hr-yakin" data-hr-yakin={o.yakin.kisi.id}>
            <span className="hr-yakin-ad">{t("hrEnYakin")}</span>
            <KisiCipi ben={ben} kisi={o.yakin.kisi} />
            <span>
              {o.yakin.yer.ad[dil === "ar" ? "ar" : dil]} ·{" "}
              {t("hrKm").replace("{n}", String(o.yakin.km))}
            </span>
          </div>
        )}
      </section>
      <div className="hr-eylemler">
        {gundem && fikraGonderebilir(ben) && (
          <button
            className="dugme"
            onClick={() => setFikra(true)}
            data-hr-fikra
          >
            <Send size={15} /> {t("fkMuhabireAt")}
          </button>
        )}
        <button
          className="dugme dugme-ikincil"
          onClick={() => setCevir(true)}
          data-hr-cevir
        >
          <Lightbulb size={15} /> {t("gdOneriyeCevir")}
        </button>
        {gundem && (
          <button className="dugme dugme-ikincil" onClick={() => setOku(true)} data-hr-oku>
            <BookOpen size={15} /> {t("hrOku")}
          </button>
        )}
      </div>
      {oku && gundem && (
        <OkumaPenceresi o={gundem} ben={ben} kapat={() => setOku(false)} />
      )}
      {fikra && gundem && (
        <FikraGonderPenceresi
          baslik={o.olay.baslik}
          kaynak={gundem.haberler[0].kaynak}
          adres={gundem.haberler[0].baglanti}
          ulkeler={olayUlkeleri(o.olay)}
          kapat={() => setFikra(false)}
        />
      )}
      {cevir && (
        <OneriyeCevir
          baslik={o.olay.baslik}
          kaynaklar={o.olay.kaynaklar}
          gelisme={o.olay.haberler[0].ozet}
          ulkeler={olayUlkeleri(o.olay)}
          ben={ben}
          kapat={() => setCevir(false)}
        />
      )}
    </div>
  );
}

interface YeniYer {
  ad: string;
  konum?: Konum;
  ulke?: Ulke;
  /** "Bu ad hep burada" kutusu. */
  hep: boolean;
}
/*
 * Olayın yerini elle koymak (kullanıcı: yanlış yeri düzelteyim, sistem öğrensin). Ad öğretmek yalnız adın yeri
 * bulunamamışken önseçili: "Ramallah" okunmuş haberi köye taşımak bütün Ramallah haberlerini köye götürmesin.
 */
function YerDuzelt({ o, ben, okunan, yeni, setYeni, yereGit }: { o: HaritaOlayi; ben: Kisi; okunan?: OkunanOlay; yeni: YeniYer | null; setYeni: (y: YeniYer | null) => void; yereGit: (k: Konum) => void }) {
  const { t } = useDil();
  const [yazilan, setYazilan] = useState(false);
  const ad = ogretilebilir(okunan?.okunan) ? okunan.okunan : undefined;
  const adi = ad?.ar ?? ad?.en ?? "";
  const bitir = (r: boolean) => {
    bildir(t(r ? "hrYerKaydedildi" : "hrYerKaydedilemedi"));
    if (r) setYeni(null);
  };
  if (!yeni)
    return (
      <div className="hr-yer-duzelt">
        <button type="button" className="dugme dugme-sade dugme-kucuk" onClick={() => (setYazilan(false), setYeni({ ad: adi, hep: !!ad && !okunan?.elle && (!o.yer || !!o.yer.cap) }))} data-hr-yer-duzelt>
          <MapPin size={15} /> {t(o.yer ? "hrYeriDuzelt" : "hrYeriKoy")}
        </button>
        {okunan?.elle && (
          <button type="button" className="dugme dugme-sade dugme-kucuk" onClick={() => void haritaYeriGeriAl(ben, o.olay, ad).then(bitir)} data-hr-yer-geri>
            {t("geriAl")}
          </button>
        )}
      </div>
    );
  const gecerli = !!yeni.konum && !!yeni.ad.trim();
  return (
    <form
      className="hr-yer-duzelt acik"
      onSubmit={(e) => {
        e.preventDefault();
        if (gecerli) void haritaYeriDuzelt(ben, o.olay, { konum: yeni.konum!, ad: yeni.ad, ulke: yeni.ulke }, yeni.hep ? ad : undefined).then(bitir);
      }}
      data-hr-yer-formu
    >
      <YerArama
        ipucu={t("hrYerSec")}
        git={(y) => {
          setYeni({ ...yeni, konum: y.konum, ulke: y.ulke, ...(!yazilan && { ad: typeof y.ad === "string" ? y.ad : y.ad.ar }) });
          yereGit(y.konum);
        }}
        temizle={() => {}}
      />
      <label>
        {t("hrYerAdi")}
        <input {...icerikAlani} value={yeni.ad} maxLength={80} onChange={(e) => (setYazilan(true), setYeni({ ...yeni, ad: e.target.value }))} data-hr-yer-adi />
      </label>
      {ad && (
        <label className="secim">
          <input type="checkbox" checked={yeni.hep} onChange={(e) => setYeni({ ...yeni, hep: e.target.checked })} data-hr-yer-hep />
          <span>{t("hrYerHep").replace("{ad}", adi)}</span>
        </label>
      )}
      <div>
        <button type="submit" className="dugme dugme-kucuk" aria-disabled={!gecerli} data-hr-yer-kaydet>
          {t("kaydet")}
        </button>
        <button type="button" className="dugme dugme-sade dugme-kucuk" onClick={() => setYeni(null)}>
          {t("iptal")}
        </button>
      </div>
    </form>
  );
}

/*
 * Haberin fotoğrafı (kapı akıştan okur): yalnız https; yüklenemezse yer kaplamaz. Yönlendiren adres
 * gönderilmez (bazı siteler başka kökenden gelen resmi geri çeviriyor).
 */
export function HaberGorseli({ adres, sinif = "hr-gorsel" }: { adres: string; sinif?: string }) {
  const [hata, setHata] = useState(false);
  // Demoda önerinin görseli küçültülmüş data adresi (gorsel.ts); dışarıdan gelen yalnız https.
  if (hata || !/^(https:\/\/|data:image\/(png|jpeg|webp);base64,)/.test(adres)) return null;
  return <img className={sinif} src={adres} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setHata(true)} data-hr-gorsel />;
}

/* --- Yaklaşan (takvim ve ajanda) --- */

function YaklasanSatiri({ y, ac }: { y: YaklasanOlay; ac?: () => void }) {
  const { t, dil } = useDil();
  const ic = (
    <>
      <Icerik blok className="hr-satir-baslik">
        {y.yer && arapcaMi(y.baslik) && <b className="hr-yer">{y.yer.ad.ar} / </b>}
        {y.baslik}
      </Icerik>
      <span className="hr-satir-alt">
        <TurSimgesi tur={y.tur} size={13} />
        {t(`hrTur_${y.tur}`)} · {tarihYaz(y.bas, dil, "kisa")}
        {y.bit !== y.bas && `–${tarihYaz(y.bit, dil, "kisa")}`}
        {y.saat && ` · ${y.saat} GMT`}
        {!y.yer && y.ulke && ` · ${t(ulkeAdi(y.ulke))}`}
        <span className="hr-bosluk" />
        <a className="hr-kaynak-cip" href={y.href} onClick={(e) => e.stopPropagation()}>
          {t(`hrYaklasanKaynak_${y.kaynak}`)}
        </a>
      </span>
    </>
  );
  return (
    <li>
      {ac ? (
        <div className="hr-satir hr-yaklasan-satir" role="button" tabIndex={0} onClick={ac} onKeyDown={(e) => e.key === "Enter" && ac()} data-hr-yaklasan={y.id}>
          {ic}
        </div>
      ) : (
        <div className="hr-satir hr-yaklasan-satir" data-hr-yaklasan={y.id}>
          {ic}
        </div>
      )}
    </li>
  );
}

function YaklasanListesi({ l, ac }: { l: YaklasanOlay[]; ac: (y: YaklasanOlay) => void }) {
  const { t } = useDil();
  return (
    <>
      <div className="hr-liste-basi">
        <span className="hr-sayi">{t("hrYaklasanListe")}</span>
      </div>
      {l.length ? (
        <ul className="hr-liste">
          {l.map((y) => (
            <YaklasanSatiri key={y.id} y={y} ac={() => ac(y)} />
          ))}
        </ul>
      ) : (
        <Bos kucuk metin={t("hrYaklasanYok")} />
      )}
    </>
  );
}

/* --- Ülke: seçici ve kart --- */

/** Haritada bir şeyi olan ülkeler, olay sayısına göre (seçicide). */
const ulkeSayilari = (olaylar: HaritaOlayi[], yaklasan: YaklasanOlay[], muhabir: (Ulke | undefined)[], is: (Ulke | undefined)[]): [Ulke, number][] => {
  const m = new Map<Ulke, number>();
  for (const o of olaylar) if (o.ulke) m.set(o.ulke, (m.get(o.ulke) ?? 0) + 1);
  for (const u of [...yaklasan.map((y) => y.ulke), ...muhabir, ...is]) if (u && !m.has(u)) m.set(u, 0);
  return [...m].sort((a, b) => b[1] - a[1]);
};

function UlkeSecici({ secili, ulkeler, sec }: { secili?: Ulke; ulkeler: [Ulke, number][]; sec: (u: Ulke) => void }) {
  const { t } = useDil();
  if (!ulkeler.length) return null;
  return (
    <label className="hr-ulke-sec">
      <span className="gizli-metin">{t("hrUlkeSec")}</span>
      <select value={secili ?? ""} onChange={(e) => e.target.value && sec(e.target.value as Ulke)} data-hr-ulke-sec>
        <option value="">{t("hrUlkeSec")}</option>
        {ulkeler.map(([u, n]) => (
          <option key={u} value={u}>
            {t(ulkeAdi(u))}
            {n ? ` · ${n}` : ""}
          </option>
        ))}
      </select>
    </label>
  );
}

/*
 * Ülke kartı (kullanıcı: bir ülkeye bakınca oradaki olayları, çatışmaları, toplantıları yerinde göreyim):
 * türlere göre sayılar, muhabirlerimiz ve işlerimiz, yaklaşanlar, olaylar ve son paketlerimiz.
 */
function UlkeKarti({
  ulke,
  ben,
  ozet,
  olayAc,
  yaklasanAc,
  geri,
}: {
  ulke: Ulke;
  ben: Kisi;
  ozet: ReturnType<typeof ulkeOzeti>;
  olayAc: (o: HaritaOlayi) => void;
  yaklasanAc: (y: YaklasanOlay) => void;
  geri: () => void;
}) {
  const { t, dil } = useDil();
  const bos = !ozet.olaylar.length && !ozet.yaklasan.length && !ozet.muhabirler.length && !ozet.isler.length && !ozet.sonPaketler.length;
  return (
    <div className="hr-panel" data-hr-panel="ulke" data-hr-ulke-karti={ulke}>
      <PanelBasi geri={geri} baslik={t(ulkeAdi(ulke))} />
      {ozet.turler.length > 0 && (
        <div className="hr-tur-cipler" data-hr-ulke-turler>
          {ozet.turler.map(([x, n]) => (
            <span key={x} className="hr-tur-cip" data-hr-tur-sayi={x}>
              <TurSimgesi tur={x} size={14} /> {t(`hrTur_${x}`)} <em>{n}</em>
            </span>
          ))}
        </div>
      )}
      {bos && <Bos kucuk metin={t("hrUlkeBos")} />}
      {ozet.muhabirler.length > 0 && (
        <section>
          <h3>{t("hrMuhabirlerimiz").replace("{n}", String(ozet.muhabirler.length))}</h3>
          <ul className="hr-muhabirler">
            {ozet.muhabirler.map((m) => (
              <li key={m.kisi.id}>
                <KisiCipi ben={ben} kisi={m.kisi} />
                <span className={`hr-hal ${m.hal}`}>{t(`hrMuhabirHal_${m.hal}`)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {ozet.isler.length > 0 && (
        <section>
          <h3>{t("hrPaketlerimiz").replace("{n}", String(ozet.isler.length))}</h3>
          <ul className="hr-isler">
            {ozet.isler.map((i) => (
              <IsSatiri key={i.tur + i.id} i={i} />
            ))}
          </ul>
        </section>
      )}
      {ozet.yaklasan.length > 0 && (
        <section>
          <h3>{t("hrYaklasanlar").replace("{n}", String(ozet.yaklasan.length))}</h3>
          <ul className="hr-liste">
            {ozet.yaklasan.map((y) => (
              <YaklasanSatiri key={y.id} y={y} ac={y.yer ? () => yaklasanAc(y) : undefined} />
            ))}
          </ul>
        </section>
      )}
      {ozet.olaylar.length > 0 && (
        <section>
          <h3>{t("hrUlkeOlaylari").replace("{n}", String(ozet.olaylar.length))}</h3>
          <ul className="hr-liste">
            {ozet.olaylar.map((o) => (
              <OlaySatiri key={o.olay.id} o={o} ac={() => olayAc(o)} />
            ))}
          </ul>
        </section>
      )}
      {ozet.sonPaketler.length > 0 && (
        <section>
          <h3>{t("hrSonPaketler").replace("{n}", String(ozet.sonPaketler.length))}</h3>
          <ul className="hr-isler">
            {ozet.sonPaketler.map((p) => (
              <li key={p.id}>
                <a className="hr-is-satir" href={`#/paketler/${p.id}`} data-hr-son-paket={p.id}>
                  <span className="hr-kod">PKG</span>
                  <Icerik className="hr-is-baslik">{p.baslik}</Icerik>
                  {p.teslim && <span className="hr-is-durum">{tarihYaz(p.teslim.slice(0, 10), dil, "kisa")}</span>}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/* Yer arama: listedekiler yazarken çıkar, listede olmayan Enter ile haritada aranır (yalnız yazılan ad gider). */
type BulunanYer = YerSonucu | { ad: string; konum: Konum; ulke?: Ulke };
function YerArama({ git, temizle, ipucu }: { git: (y: BulunanYer) => void; temizle: () => void; ipucu?: string }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const [q, setQ] = useState("");
  const [acik, setAcik] = useState(false);
  const [durum, setDurum] = useState<"" | "ariyor" | "yok">("");
  const sonuc = useMemo(() => yerAra(q, v), [q, v.sehirler]);
  const sec = (y: BulunanYer) => {
    setQ(typeof y.ad === "string" ? y.ad : y.ad[dil]);
    setAcik(false);
    // Telefonda klavye kapansın: bulunan yerin yarısını örtüyordu.
    if (matchMedia("(pointer: coarse)").matches) (document.activeElement as HTMLElement | null)?.blur();
    git(y);
  };
  // Düzeltme formunun içinde de duruyor: iç içe form olmasın diye kutu form değil, Enter elle dinlenir.
  return (
    <div
      className="hr-yer-ara"
      role="search"
      onKeyDown={(e) => {
        if (e.key !== "Enter" || !(e.target instanceof HTMLInputElement)) return;
        e.preventDefault();
        if (sonuc[0]) return sec(sonuc[0]);
        if (q.trim().length < 2) return;
        setDurum("ariyor");
        void mekanAra(q.trim()).then((y) => {
          setDurum(y ? "" : "yok");
          if (y) sec(y);
        });
      }}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setAcik(false)}
      data-hr-yer-ara
    >
      <Search size={15} aria-hidden />
      <input
        type="search"
        dir="auto"
        value={q}
        placeholder={ipucu ?? t("hrYerAra")}
        aria-label={ipucu ?? t("hrYerAra")}
        enterKeyHint="search"
        onFocus={() => setAcik(true)}
        onChange={(e) => {
          setQ(e.target.value);
          setAcik(true);
          setDurum("");
          if (!e.target.value) temizle();
        }}
      />
      {q && (
        <button type="button" onClick={() => (setQ(""), setDurum(""), temizle())} aria-label={t("temizle")} title={t("temizle")}>
          <X size={14} />
        </button>
      )}
      {acik && q.trim().length > 1 && (sonuc.length > 0 || durum) && (
        <ul>
          {sonuc.map((y) => (
            <li key={y.anahtar}>
              <button type="button" onClick={() => sec(y)} data-hr-yer-sonuc={y.anahtar}>
                <span dir="auto">{y.ad[dil]}</span>
                <small>{y.tur === "ulke" ? "" : t(ulkeAdi(y.ulke))}</small>
              </button>
            </li>
          ))}
          {!sonuc.length && durum && <li className="hr-yer-bos">{t(durum === "yok" ? "hrYerYok" : "hrYerAraniyor")}</li>}
        </ul>
      )}
    </div>
  );
}
