import { bagsizMuhabirler, baslikGelismeleri, canliGelismesi, kutuMuhabirleri, teamAnahtari, type BagTuru } from "../../planBag";
import { GelismeBagDugmesi, ProgramKutusu, TeamsKutusu, planBagi } from "../nextday/Kutular";
import { OzelGunOzeti, ozelBasligininYayini } from "../OzelGunOzeti";
import { ciktiDili, ciktiYonu } from "../../ornekDili";
import { BicimliMetin, GelismeSonu, VurguluMetin } from "../../bilesenler/BicimliMetin";
import { Sicra } from "../../bilesenler/Etkilesim";
import { useYz } from "../../yz";
import { gelismeMasaEtiketi } from "../../masaEtiketi";
import { MasaEki } from "../nextday/MasaEki";
import { NafizeBelgede, NafizeEkleDugmesi } from "../nextday/Nafize";
import { BaslikOnerileriDugmesi, BaslikaKatPenceresi, CanliSonucDugmeleri, PaketKararDugmeleri, PaketOneriBagi, SonGelismelerPenceresi } from "../nextday/SatirIslemleri";
import { PaketMetniFormu } from "../nextday/BaslikKarti";
import { OneridenAl } from "../nextday/Formlar";
import { SaatGirdisi } from "../../bilesenler/TarihSaat";
import { OneriyiAc } from "../oneri/OneriyiAc";
import { useBen } from "../../oturum";
import { takdirEpostasi, takdirPaketleri } from "../../takdir";
import { GelismeHaftaNotu, KararNotlari } from "../haftalik/Kalem";
import { ZarfDugmesi } from "../haftalik/Takdir";
import { ArrowRightLeft, ExternalLink, Package, PackageCheck, Printer, Combine, Search, GripVertical, Trash2, House } from "lucide-react";
// Kurumun logosu yalnız baskı tasarımlarında; kurumun düz çıktısı ve Word'de yok.
import type { Baski } from "./Baski";
import trtArabi from "../../varliklar/trt-arabi.svg";
import trtArabiBeyaz from "../../varliklar/trt-arabi-beyaz.svg";
import GeriAlDugmesi from "../../bilesenler/GeriAl";
import { YzKisaltSerit } from "../../bilesenler/YzKisalt";
import { Fragment, useRef, useState, type ReactNode, type Ref } from "react";
import {
  LiveKutusu,
  PaketDurumRozeti,
  Pencere,
  MuhabirParcasi,
  bildir,
  icerikAlani,
} from "../../bilesenler/Parcalar";
import { ciktiTarihi, metin, sureYaz, useDil, type Anahtar } from "../../dil";
import {
  TBC,
  adParcalari,
  ekipAdi,
  kisiAr,
  bicimEki,
  gelismeBicimEki,
  paketNotEki,
  muhabirUnvani,
  muhabirParcasi,
  paketYeri,
  pkgGruplari,
  sehirAr,
  hareketTuruBelge,
} from "../../etiketler";
import { takdirBildirildi, baslikDuzenle, canliKaydet, canliSil, ekipCikar, ekipGuncelle, ekipKisiDegistir, gelismeKaydet, gelismeSil, gelismeTasi, gorevlendirmeMetni, hazirPaketCikar, hazirPaketTasi, oncekiOnayla, paketKaydet, paketSil, paketStogaAl, paketStogaAlinabilir, paketTasi, planBaslikCikar, planBaslikTasi, planGorevlendirmeCikar, planGorevlendirmeTasi, planMuhabir, planMuhabirGuncelle, planMuhabirTasi, planMuhabirTbc, planBaslikLive, paketMetniDuzenlenebilir, stokPaketiSil, stokPaketiSilinebilir, paketMetniDuzenle, beklenenSiraKaydet, gelismeInhouse, canliSiraTasi } from "../../eylemler";
import { planBeklenenleri, planCanliSirasi } from "../../beklenenSira";
import { vardiyaYaz } from "../../tarih";
import {
  baslikBul,
  gelismeMuhabirleri,
  gelismeProgrami,
  kisiBul,
  ozelIcerikMi,
  paketBul,
  useVeri,
  type CanliYayin,
  type EkipGoreviId,
  type Gelisme,
  type Kisi,
  type NextDayPlan,
  type Paket,
  type PlanBasligi,
} from "../../veri";
import {
  paketSilinebilir,
  planIcerikDuzenler,
  planOperasyonDuzenler,
  yapabilir,
} from "../../yetki";
import {
  BaslikEkleFormu,
  BaslikaTasiPenceresi,
  EkipEkleFormu,
  IkonDugme,
  KayitliHareketSecici,
  PlanAdiSecici,
  StoktanSecici,
  ekipSirasi,
  gelismeTeamAdlari,
  gorevEkibi,
} from "../nextday/Bolumler";
import { PaketPlanNotlari } from "../nextday/PaketPlanNotlari";
import { paketHedefi, paketSuruklenir } from "../nextday/paketSurukle";
import { planSurukleKabi, suruklenir } from "../nextday/planSurukle";

/* Başlığın sürükleme tutamağı: başlık adı yazı alanı olduğu için oradan tutulamıyor. */
function BaslikTutamagi() {
  const { t } = useDil();
  return (
    <span className="baslik-tutamak" title={t("baslikSurukle")} aria-hidden="true">
      <GripVertical size={16} />
    </span>
  );
}
import { ekipAdayi, ekipGorevAdi, ekipGorevListesi } from "../../yapi";
import {
  CanliFormu,
  FormAlt,
  GelismeFormu,
  GorevlendirmeFormu,
  MuhabirSecici,
  TBC_SECIMI,
  PaketFormu,
} from "../nextday/Formlar";
import {
  BelgeSatiri,
  CiktiAraclari,
  EkleCubugu,
  EkleDugmesi,
  SatirSeridi,
  YerindeMetin,
  onayla,
 useArayuz,
} from "./Parcalar";

/**
 * Next Day planının belgesi (الأجندة الإخبارية). Biçim kurumun bugünkü
 * çıktısından: başlık gün adı ve tarihle; فريق العمل, تحركات وإجازات
 * المراسلين, مباشر, التقارير الجاهزة, التقارير المتوقعة, الأحداث الإخبارية
 * (başlık başlık: gelişmeler, المراسلون, PKG), متابعات. Satırlar "YER /
 * metin / kişi" kalıbında. Belge her arayüz dilinde Arapça ve sağdan sola.
 *
 * `duzen` yoksa çıktı: boş bölüm görünmüyor. Varsa aynı kağıt düzenleniyor:
 * boş bölüm de ekleme için görünüyor; yazılar yerinde, seçimler pencerede.
 * Yetki satır türüne göre plan ekranındakiyle aynı: ekip, hareket, hazır
 * paket, başlık, muhabir ve PKG içerik yetkisi; gelişme, canlı yayın ve
 * takip devirden sonra Newsdesk'in de işi (operasyon).
 */

export type NdPencere =
  | { tur: "ekipEkle"; gorev?: EkipGoreviId }
  | { tur: "ekipUye"; kisiId: string }
  | { tur: "hareketEkle" }
  | { tur: "canli"; mevcut?: CanliYayin; pbId?: string }
  | { tur: "hazirSec" }
  | { tur: "baslikEkle"; sonra?: string }
  | { tur: "gelisme"; planBaslikId?: string; mevcut?: Gelisme; sonra?: string }
  | { tur: "gelismeTasi"; gelisme: Gelisme }
  | { tur: "muhabirEkle"; pbId: string; sonra?: string }
  | { tur: "kutu"; pbId: string }
  | { tur: "muhabir"; pbId: string; kisiId: string }
  | { tur: "paket"; pbId: string; mevcut?: Paket; sonra?: string; gelismeId?: string }
  | { tur: "paketMetni"; paket: Paket }
  | { tur: "sonGelismeler"; pbId: string };

export interface NdDuzen {
  ben: Kisi;
  icerik: boolean;
  operasyon: boolean;
  ac: (p: NdPencere) => void;
  /** Yeni görünüm: başlığın altında hızlı ekleme satırı ("/" menüsü). */
  hizli?: boolean;
}

/*
 * Hızlı ekleme: yazıp Enter gelişme olarak ekler ("YER / metin" ise yer ayrılır);
 * "/" ile başlayınca menü, seçilen tür kendi penceresini açar (kararlar formda kalsın).
 * Render dışında: yazı kutusu her kayıtta sıfırlanmasın.
 */
function HizliEkle({
  ben,
  plan,
  pbId,
  sonra,
  icerik,
  ac,
}: {
  ben: Kisi;
  plan: NextDayPlan;
  pbId: string;
  sonra?: string;
  icerik: boolean;
  ac: (p: NdPencere) => void;
}) {
  const { t } = useDil();
  const [yazi, setYazi] = useState("");
  const [secili, setSecili] = useState(0);
  const menu = yazi.startsWith("/");
  const takipAcik = !!useYz("takipMetni");
  const secenekler: [Anahtar, NdPencere][] = [
    ["gelismeEkle", { tur: "gelisme", planBaslikId: pbId, sonra }],
    ...(icerik
      ? ([
          ["paketOnerisiEkle", { tur: "paket", pbId }],
          ["muhabirAta", { tur: "muhabirEkle", pbId }],
        ] as [Anahtar, NdPencere][])
      : []),
    ["canliEkle", { tur: "canli", pbId }],
    ...(takipAcik ? ([["yzTakipMetni", { tur: "sonGelismeler", pbId }]] as [Anahtar, NdPencere][]) : []),
  ];
  const ara = yazi.slice(1).trim().toLocaleLowerCase();
  const uyan = secenekler.filter(
    ([k]) => !ara || t(k).toLocaleLowerCase().includes(ara),
  );
  const sec = (p: NdPencere) => {
    setYazi("");
    ac(p);
  };
  const ekle = () => {
    const ham = yazi.trim();
    if (!ham) return;
    const i = ham.indexOf(" / ");
    const yer = i > 0 && i < 30 ? ham.slice(0, i).trim() : undefined;
    const govde = yer ? ham.slice(i + 3).trim() : ham;
    if (!govde) return;
    if (
      gelismeKaydet(
        ben,
        {
          planId: plan.id,
          planBaslikId: pbId,
          yer,
          metin: govde,
          kaynakTuru: "ajans",
          kaynakAdi: "",
          tarih: "",
        },
        sonra,
      )
    )
      setYazi("");
  };
  return (
    <div className="hizli-ekle">
      <input
        {...icerikAlani}
        value={yazi}
        placeholder={t("hizliEkleYer")}
        aria-label={t("hizliEkleYer")}
        onChange={(e) => {
          setYazi(e.target.value);
          setSecili(0);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") setYazi("");
          if (menu && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            e.preventDefault();
            setSecili(
              (x) =>
                (x + (e.key === "ArrowDown" ? 1 : uyan.length - 1)) %
                Math.max(uyan.length, 1),
            );
          }
          if (e.key === "Enter") {
            e.preventDefault();
            if (menu) uyan[secili] && sec(uyan[secili][1]);
            else ekle();
          }
        }}
        data-hizli-ekle={pbId}
      />
      {menu && uyan.length > 0 && (
        <div className="hizli-menu" role="listbox">
          {uyan.map(([k, p], i) => (
            <button
              key={k}
              type="button"
              role="option"
              aria-selected={i === secili}
              className={i === secili ? "secili" : ""}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => sec(p)}
              data-hizli-secenek={p.tur}
            >
              {t(k)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* "YER / metin" satırı: yer kalın, kurumun belgesindeki gibi. Render dışında: içindeki yazı kutusu her kayıtta sıfırlanmasın. */
function Satir({ yer, children }: { yer?: ReactNode; children: ReactNode }) {
  return (
    <p>
      {yer && <b>{yer} / </b>}
      {children}
    </p>
  );
}

const c = (k: Anahtar, p?: Record<string, string | number>) =>
  metin(k, ciktiDili(), p);

/* Belgede yazılan paket başlığı için: paket eylemi bütün alanları istiyor, değişen yalnız başlık. */
const paketGirdisi = (p: Paket, baslik: string) => ({
  id: p.id,
  planId: p.planId ?? "",
  planBaslikId: p.planBaslikId ?? "",
  baslik,
  sehir: p.sehir,
  yer: p.yer,
  muhabirId: p.muhabirId,
  aciklama: p.aciklama,
  tur: p.tur,
  bicim: p.bicim,
  teslim: p.teslim,
  yayin: p.yayin,
  sahaGerekli: p.sahaGerekli,
  slug: p.slug,
  muhabirTbc: p.muhabirTbc,
  gelismeId: p.gelismeId,
});

/*
 * sutunlu: ekranda deneme düzeni (kullanıcının çizimi). Başlıklar geniş alanda, günün
 * az değişen bölümleri (ekip, hareketler, canlı, hazır, متابعات) dar sütunda; çıktı,
 * baskı ve Word tek sütunda kurumun sırasıyla kalır.
 */
/* Toplantıdaki PKG'nin kararı: kararı bekleyen "PKG PROPOSAL", gerisi kabul (ret plandan çıkıyor). */
export const paketKarari = (p: Paket) => (p.durum === "taslak" || p.durum === "degerlendiriliyor" ? "bekliyor" : "kabul");

function ToplantiPaketi({ plan, paket: p, toplanti, children }: { plan: NextDayPlan; paket: Paket; toplanti?: { secili?: string; sec: (id: string) => void }; children: ReactNode }) {
  const v = useVeri();
  const ben = useBen();
  if (!toplanti) return <>{children}</>;
  // Onaydan sonra kabul edilen paketin görevlendirme postası satırın solunda (Weekly'deki gibi).
  const zarf = (plan.durum === "onayli" || plan.durum === "devralindi") && !!ben && yapabilir(ben, "planDuzenle") && takdirPaketleri(v, plan.id).some((x) => x.id === p.id);
  return (
    <div
      className={`toplanti-kalem${toplanti.secili === p.id ? " secili" : ""}`}
      data-toplanti-kalem={p.id}
      data-karar={paketKarari(p)}
      role="button"
      tabIndex={0}
      aria-current={toplanti.secili === p.id || undefined}
      onClick={() => toplanti.sec(p.id)}
      onKeyDown={(e) => e.key === "Enter" && toplanti.sec(p.id)}
    >
      {zarf && (
        <ZarfDugmesi gitti={p.takdirBildirimi} muhabirId={p.muhabirId} eposta={(d, g) => takdirEpostasi(d, paketBul(d, p.id) ?? p, g)} isaretle={(b, e) => takdirBildirildi(b, p.id, e)} />
      )}
      {children}
      {/* Toplantının karar notu ve ek talebi kurumun çıktısında yok; yalnız toplantı görünümünde. */}
      <KararNotlari kalem={p} />
      <p className="toplanti-karar-satiri">
        <Sicra kimlik={p.id} deger={paketKarari(p)}>
          <PaketDurumRozeti paket={p} />
        </Sicra>
      </p>
    </div>
  );
}

export function NextDayBelgesi({
  plan,
  duzen,
  belgeRef,
  sutunlu,
  baski,
  toplanti,
}: {
  plan: NextDayPlan;
  /*
   * Toplantı görünümü (nextday/Toplanti.tsx): PKG satırı tıklanınca seçilir,
   * kararı ve notu yan kartta; onaydan sonra kabul edilen paketin solunda zarf.
   */
  toplanti?: { secili?: string; sec: (id: string) => void };
  duzen?: NdDuzen;
  belgeRef?: Ref<HTMLElement>;
  sutunlu?: boolean;
  /** Çıktı sayfasındaki baskı denemesi (1 klasik, 2 manşetli iki sütun, 3 gazete akışı, 4 künye bandı ve üç sütun); yoksa kurumun düzeni. */
  baski?: Baski;
}) {
  // 2. baskı iki sütun ama kurumun sırasıyla: متابعات sütunlardan sonra, tam genişlikte.
  const ikiSutun = sutunlu || baski === 2;
  const takipSonda = baski === 2;
  const { t } = useDil();
  const v = useVeri();
  // Son gelişmeler (yapay zeka) açıksa gelişmelerin altında da (kullanıcı: Weekly'deki gibi).
  const takipAcik = !!useYz("takipMetni");
  const kisiAdi = (id?: string) => kisiAr(kisiBul(v, id));
  const sehir = (id?: string) => sehirAr(kisiBul(v, id)?.sehir);
  const ben = duzen?.ben;
  const ic = !!duzen?.icerik;
  const arayuzOzelligi = useArayuz();
  const op = !!duzen?.operasyon;
  const d = !!duzen;
  const ac = (p: NdPencere) => duzen?.ac(p);
  const sil = (f: () => unknown) => onayla(t("silinsinMi"), f);
  // Ucta olan satırda ok yok: taşınacak komşu kalmadı.
  const yukari = (i: number, f: () => unknown) => (i > 0 ? f : undefined);
  const asagi = (i: number, n: number, f: () => unknown) =>
    i < n - 1 ? f : undefined;

  const gorevlendirmeler = plan.gorevlendirmeler
    .map((id) => v.gorevlendirmeler.find((g) => g.id === id))
    .filter((g) => g !== undefined);
  // Sürüklenerek verilen öncelik (planCanliSirasi); yoksa saat sırası.
  const canlilar = planCanliSirasi(plan, v.canliYayinlar.filter((x) => x.planId === plan.id));
  const canliKomsu = (liste: CanliYayin[], i: number, yon: -1 | 1) => () => ben && canliSiraTasi(ben, plan.id, liste[i].id, liste[i + yon].id);
  // Genel "مباشر": özel yayının nafizesi yayının başlığında (kullanıcı: genel bölüme gelmez); başlığı yoksa burada.
  const genelCanlilar = canlilar.filter((x) => !(x.ozelId && x.planBaslikId));
  const paketler = v.paketler.filter(
    (p) => p.planId === plan.id && p.durum !== "iptal",
  );
  /*
   * Biten özel yayın içeriği hazır raporlarda (kullanıcı: özel yayının belgesindeki gibi üretimi biten
   * التقارير الجاهزة'ya): planın hazır listesine yazılmaz (yayın izi, stoka geri alma stok paketinin
   * kuralı), gösterimde katılır; taşınmaz, çıkarılmaz, metni düzeltilir.
   */
  const ozelHazirlar = paketler.filter((p) => ozelIcerikMi(p) && p.durum === "tamamlandi" && !plan.hazirPaketler.includes(p.id));
  const ozelHazir = (p: Paket) => ozelHazirlar.includes(p);
  const hazirlar = [
    ...plan.hazirPaketler.map((id) => paketBul(v, id)).filter((h) => h !== undefined),
    ...ozelHazirlar,
  ];
  // Hazır paketlere alınan beklenenlerde ikinci kez basılmaz; başlığın altında kalması planlamacının seçimi.
  // Stoka alınmış (yapılmış) paket hazırdan çıkarılsa da "beklenen" değil.
  const stokta = (p: Paket) => (!!p.stok && p.durum === "tamamlandi") || ozelHazir(p);
  // Karar bekleyen (PKG PROPOSAL) yalnız başlığının ya da gelişmesinin altında; kabul edilince beklenenlere girer (kullanıcı).
  // Sıra ve süzgeç serbest belgeyle ortak (beklenenSira.ts → planBeklenenleri).
  const beklenenler = planBeklenenleri(v, plan);
  const beklenenIdleri = beklenenler.map((p) => p.id);
  const beklenenKomsu = (i: number, yon: -1 | 1) => () => {
    if (!ben) return;
    const ids = [...beklenenIdleri];
    [ids[i], ids[i + yon]] = [ids[i + yon], ids[i]];
    beklenenSiraKaydet(ben, plan.id, ids);
  };
  const takipler = v.gelismeler.filter(
    (g) => g.planId === plan.id && !g.planBaslikId,
  );
  // Plana dosyasız giren haber (başlığa bağlanmamış paket) çıktıda hiç görünmüyordu; متابعات'in altında. Hazır paketler kendi bölümünde.
  const dosyasizPaketler = paketler.filter(
    (p) =>
      !plan.basliklar.some((pb) => pb.id === p.planBaslikId) &&
      !plan.hazirPaketler.includes(p.id) &&
      !stokta(p),
  );

  // Gelişmesi bu başlıkta duran paket gelişmenin altında çizilir; gelişme gittiyse başlığın PKG'sinde kalır.
  const gelismeAltinda = (p: Paket, gelismeler: Gelisme[]) =>
    !!p.gelismeId && gelismeler.some((g) => g.id === p.gelismeId);

  /* PKG satırı: başlığın PKG bölümünde de gelişmenin altında da aynı. */
  const paketSatiri = (pbId: string, grup: Paket[]) => (p: Paket, j: number) => {
                              // Değerlendirmeden ileri gitmiş paket burada değişmiyor; ayrıntısı paket sayfasında.
                              const acikPaket =
                                p.durum === "taslak" ||
                                p.durum === "degerlendiriliyor";
                              return (
                                <BelgeSatiri
                                  key={p.id}
                                  duzen={ic}
                                  ozellik={paketSuruklenir(p, ic && !!ben && !!p.planBaslikId, ben ?? undefined)}
                                  serit={
                                    <SatirSeridi
                                      yukari={yukari(
                                        j,
                                        () => ben && paketTasi(ben, p.id, -1),
                                      )}
                                      asagi={asagi(
                                        j,
                                        grup.length,
                                        () => ben && paketTasi(ben, p.id, 1),
                                      )}
                                      ekle={() =>
                                        ac({
                                          tur: "paket",
                                          pbId,
                                          sonra: p.id,
                                          gelismeId: p.gelismeId,
                                        })
                                      }
                                      ekleEtiket={t("paketOnerisiEkle")}
                                      duzenle={
                                        acikPaket
                                          ? () =>
                                              ac({
                                                tur: "paket",
                                                pbId,
                                                mevcut: p,
                                              })
                                          : paketMetniDuzenlenebilir(ben, v, p)
                                            ? () => ac({ tur: "paketMetni", paket: p })
                                            : undefined
                                      }
                                      ek={
                                        <>
                                          <OneriyiAc oneriId={p.oneriId} kisa />
                                          <PaketOneriBagi ben={ben} paket={p} />
                                          <PaketKararDugmeleri ben={ben} paket={p} />
                                          <PaketBaglantisi id={p.id} />
                                          {paketStogaAlinabilir(p) && (
                                            <IkonDugme
                                              ikon={<PackageCheck size={15} />}
                                              etiket={t("stokPaketOlarakEkle")}
                                              onClick={() =>
                                                ben &&
                                                confirm(t("stokPaketOnay")) &&
                                                paketStogaAl(
                                                  ben,
                                                  p.id,
                                                  confirm(t("stokBaslikta")),
                                                )
                                              }
                                            />
                                          )}
                                        </>
                                      }
                                      cikar={
                                        ben && p.stok && stokPaketiSilinebilir(ben, v, plan, p)
                                          ? sil(() => stokPaketiSil(ben, plan.id, p.id))
                                          : paketSilinebilir(p)
                                          ? onayla(
                                              t("silinsinMi"),
                                              () => ben && paketSil(ben, p.id),
                                            )
                                          : undefined
                                      }
                                    />
                                  }
                                >
                                  <ToplantiPaketi plan={plan} paket={p} toplanti={toplanti}>
                                  <Satir yer={paketYeri(p)}>
                                    {ic && acikPaket ? (
                                      <YerindeMetin
                                        acik
                                        deger={p.baslik} vurgu={p.vurgu}
                                        etiket={t("paketBasligi")}
                                        kaydet={(x) =>
                                          x &&
                                          ben &&
                                          paketKaydet(ben, paketGirdisi(p, x))
                                        }
                                      />
                                    ) : (
                                      <VurguluMetin metin={p.baslik} vurgu={p.vurgu} />
                                    )}
<MuhabirParcasi x={muhabirParcasi(p, kisiAdi)} />
                                    <MasaEki d={v} p={p} />
                                    {bicimEki(p.bicim) && (
                                      <b data-bicim-eki> {bicimEki(p.bicim)}</b>
                                    )}
                                    {paketNotEki(p) && (
                                      <span data-paket-notu>
                                        {paketNotEki(p)}
                                      </span>
                                    )}
                                  </Satir>
                                  {/* Paketin kodu (slug) satırın hemen altında, hazır paketlerdeki gibi. */}
                                  {p.slug && (
                                    <p className="cikti-slug" data-paket-kodu>
                                      <bdi>{p.slug}</bdi>
                                    </p>
                                  )}
                                  <PaketPlanNotlari paket={p} ben={ic && ben ? ben : undefined} />
                                  </ToplantiPaketi>
                                </BelgeSatiri>
                              );
                            };

  /*
   * Beklenen paketler: aşağıdaki PKG satırıyla aynı kayıt (kullanıcı: belgede
   * burada da düzenlensin, aşağıda da aynı düzelsin). Sıra sürükleyerek ya da
   * oklarla; elle sıra varken başlıkta "Başlık sırasına dön".
   */
  const beklenenBolumu = (
    <section data-beklenen>
      <h2 className="yesil">
        {c("ciktiBeklenen")}
        {ic && ben && plan.beklenenSira?.length ? (
          <button type="button" className="dugme dugme-sade dugme-kucuk beklenen-varsayilan" onClick={() => beklenenSiraKaydet(ben, plan.id, undefined)} data-beklenen-varsayilan {...arayuzOzelligi}>
            {t("beklenenBaslikSirasi")}
          </button>
        ) : null}
      </h2>
      {beklenenler.map((p, i) => {
        const acikPaket = p.durum === "taslak" || p.durum === "degerlendiriliyor";
        const metinDuzenlenir = paketMetniDuzenlenebilir(ben, v, p);
        return (
          <BelgeSatiri
            key={p.id}
            duzen={ic}
            ozellik={suruklenir("beklenen", p.id, p.planBaslikId, ic && !!ben)}
            serit={
              <SatirSeridi
                yukari={yukari(i, beklenenKomsu(i, -1))}
                asagi={asagi(i, beklenenler.length, beklenenKomsu(i, 1))}
                duzenle={
                  acikPaket
                    ? () => ac({ tur: "paket", pbId: p.planBaslikId ?? "", mevcut: p })
                    : metinDuzenlenir
                      ? () => ac({ tur: "paketMetni", paket: p })
                      : undefined
                }
              />
            }
          >
            <Satir yer={paketYeri(p)}>
              {ic && ben && (acikPaket || metinDuzenlenir) ? (
                <YerindeMetin
                  acik
                  deger={p.baslik} vurgu={p.vurgu}
                  etiket={t("paketBasligi")}
                  kaydet={(x) =>
                    x &&
                    (acikPaket ? paketKaydet(ben, paketGirdisi(p, x)) : paketMetniDuzenle(ben, p.id, { baslik: x, aciklama: p.aciklama ?? "" }))
                  }
                />
              ) : (
                <VurguluMetin metin={p.baslik} vurgu={p.vurgu} />
              )}
<MuhabirParcasi x={muhabirParcasi(p, kisiAdi)} />
              <MasaEki d={v} p={p} />
              {bicimEki(p.bicim) && <b data-bicim-eki> {bicimEki(p.bicim)}</b>}
              {paketNotEki(p) && <span data-paket-notu>{paketNotEki(p)}</span>}
            </Satir>
          </BelgeSatiri>
        );
      })}
    </section>
  );

  const bagliCanlilar = (g: Gelisme) => canlilar.filter((x) => !x.ozelId && canliGelismesi([g], x) === g.id);
  /* Gelişmenin altındaki bağlı satır: yalnız düzenlerken sarmalı, çıktı ve Word sade kalır. */
  const bagSatiri = (tur: BagTuru, id: string, g: Gelisme, pbId: string | undefined, icerik: ReactNode) =>
    op && ben ? (
      <div key={`${tur}${id}`} className="bag-satiri" {...suruklenir(tur, id, pbId, true, g.id)}>
        {icerik}
      </div>
    ) : (
      <Fragment key={`${tur}${id}`}>{icerik}</Fragment>
    );
  /* Başlığın gelişmeye bağlanmamış ekibi ve Schedule'u, muhabirlerinin altında (gelişmedekiyle aynı biçim). */
  const baslikEkibi = (pb: NextDayPlan["basliklar"][number]) => {
    const satirEl = (tur: BagTuru, id: string, icerik: ReactNode) => (
      <BelgeSatiri key={`${tur}${id}`} duzen={op} ozellik={suruklenir(tur, id, pb.id, op && !!ben)} serit={<SatirSeridi duzenle={() => ac({ tur: "kutu", pbId: pb.id })} />}>
        {icerik}
      </BelgeSatiri>
    );
    return (
      <>
        {!!pb.teams?.length && (
          <p className="alt-baslik" data-baslik-teams>
            <bdi>TEAMS</bdi>
          </p>
        )}
        {(pb.teams ?? []).map((x) => satirEl("team", teamAnahtari(x), <Satir>{gelismeTeamAdlari({ teams: [x] }, v)[0]}</Satir>))}
        {gelismeProgrami(pb).length > 0 &&
          satirEl("program", "program", <>
            <p className="alt-baslik" data-baslik-schedule>
              <bdi>{c("schedule")}</bdi>
            </p>
            {gelismeProgrami(pb).map((x, i) => (
              <Satir key={i} yer={x.saat || undefined}>
                {x.olay}
              </Satir>
            ))}
          </>)}
      </>
    );
  };

  /* Gelişme satırı: başlığın altında da takiplerde de aynı; başlıkta yer yoksa öneren muhabirin şehri. */
  const gelismeSatiri = (
    g: Gelisme,
    i: number,
    liste: Gelisme[],
    planBaslikId?: string,
  ) => {
    const varsayilanYer =
      planBaslikId && g.onerenId ? sehir(g.onerenId) : undefined;
    // Gelişmeye bağlı PKG'ler (başlığın içindeki daha özel konu) gelişmenin hemen altında, PKG / PKG PROPOSAL alt başlığıyla.
    const altPaketler = planBaslikId
      ? paketler.filter(
          (p) => p.planBaslikId === planBaslikId && p.gelismeId === g.id,
        )
      : [];
    // Belgede gelişme (ve altındaki PKG'ler) paket bırakma alanı; çıktıda ve Word'de yalnız Fragment.
    const Kap = ic && ben && planBaslikId ? "div" : Fragment;
    const kapOz = Kap === "div" ? { className: "pkg-hedef", "data-pkg-hedef": g.id, "data-bag-gelisme": g.id, ...paketHedefi(ben, planBaslikId!, g.id, true) } : {};
    return (
      <Kap key={g.id} {...kapOz}>
      <BelgeSatiri
        duzen={op}
        onceki={g.onceki}
        ozellik={{ ...suruklenir("gelisme", g.id, planBaslikId, op && !!ben), ...({ "data-bag-gelisme": g.id } as object) }}
        serit={
          <SatirSeridi
            yukari={yukari(i, () => ben && gelismeTasi(ben, g.id, -1))}
            asagi={asagi(
              i,
              liste.length,
              () => ben && gelismeTasi(ben, g.id, 1),
            )}
            ekle={() => ac({ tur: "gelisme", planBaslikId, sonra: g.id })}
            ekleEtiket={t(planBaslikId ? "gelismeEkle" : "takipEkle")}
            duzenle={() => ac({ tur: "gelisme", planBaslikId, mevcut: g })}
            onceki={
              g.onceki
                ? () => ben && oncekiOnayla(ben, plan.id, { gelisme: g.id })
                : undefined
            }
            ek={
              <>
                <OneriyiAc oneriId={g.oneriId} kisa />
                {op && <GelismeBagDugmesi bag={planBagi(ben, v, plan, plan.basliklar.find((b) => b.id === planBaslikId), true)} id={g.id} />}
                {ic && planBaslikId && (
                  <IkonDugme
                    ikon={<Package size={15} />}
                    etiket={t("gelismeyePkgEkle")}
                    onClick={() =>
                      ac({ tur: "paket", pbId: planBaslikId, gelismeId: g.id })
                    }
                  />
                )}
                {(plan.basliklar.length > 1 ||
                  (plan.basliklar.length === 1 && !planBaslikId)) && (
                  <IkonDugme
                    ikon={<ArrowRightLeft size={15} />}
                    etiket={t("baskaBasligaTasi")}
                    onClick={() => ac({ tur: "gelismeTasi", gelisme: g })}
                  />
                )}
                <YzKisaltSerit
                  metin={g.metin}
                  kaydet={(m) => ben && gelismeKaydet(ben, { ...g, metin: m })}
                />
                <span data-gelisme-inhouse-dugme={g.id}>
                  <IkonDugme ikon={<House size={15} />} etiket={t(g.inhouse ? "gelismeInhouseKaldir" : "gelismeInhouseIsaretle")} basili={!!g.inhouse} onClick={() => ben && gelismeInhouse(ben, g.id, !g.inhouse)} />
                </span>
              </>
            }
            cikar={
              !g.oneriId || (ben && yapabilir(ben, "oneriDegerlendir"))
                ? sil(() => ben && gelismeSil(ben, g.id))
                : undefined
            }
          />
        }
      >
        <Satir
          yer={
            op ? (
              <YerindeMetin
                acik
                deger={g.yer ?? ""}
                goster={varsayilanYer}
                etiket={t("yer")}
                kaydet={(x) =>
                  ben && gelismeKaydet(ben, { ...g, yer: x || undefined })
                }
              />
            ) : (
              g.yer || varsayilanYer
            )
          }
        >
          {op ? (
            <YerindeMetin
              acik
              cokSatir
              deger={g.metin}
              vurgu={g.vurgu}
              etiket={t("gelismeMetni")}
              kaydet={(x) => x && ben && gelismeKaydet(ben, { ...g, metin: x })}
              bicimli
            />
          ) : (
            <BicimliMetin metin={g.metin} vurgu={g.vurgu} />
          )}
          {gelismeMasaEtiketi(v, g) && (
            <>
              {" - "}
              <b data-plan-masa={g.id}>{gelismeMasaEtiketi(v, g)}</b>
            </>
          )}
          {/* Saat metnin sonunda, ULAY+SOT altında kalın (kullanıcı; BicimliMetin.tsx → GelismeSonu). */}
          <GelismeSonu saat={g.saat && vardiyaYaz(g.saat)} bicim={gelismeBicimEki(v, g)} ulaySot={g.ulaySot} inhouse={g.inhouse} />
        </Satir>
        {/* Gelişmeye bağlı olanlar (planBag.ts): Schedule, muhabir, Teams, canlı; düzenlerken her satır tutulup taşınır. */}
        {gelismeProgrami(g).length > 0 &&
          bagSatiri("program", "program", g, planBaslikId, <>
            <Satir>
              <b data-schedule>{c("schedule")}</b>
            </Satir>
            {gelismeProgrami(g).map((x, i) => (
              <Satir key={i} yer={x.saat || undefined}>
                {x.olay}
              </Satir>
            ))}
          </>)}
        {gelismeMuhabirleri(g).length > 0 && (
          <Satir>
            <b data-gelisme-muhabir>
              {muhabirUnvani(
                gelismeMuhabirleri(g).map((m) => kisiBul(v, m.kisiId)),
              )}
            </b>
          </Satir>
        )}
        {gelismeMuhabirleri(g).map((m) =>
          bagSatiri("muhabir", m.kisiId, g, planBaslikId,
            <Satir yer={m.yer || sehirAr(kisiBul(v, m.kisiId)?.sehir)}>
              {ic && planBaslikId ? (
                <button type="button" className="belge-kisi" title={t("duzenle")} onClick={() => ac({ tur: "muhabir", pbId: planBaslikId, kisiId: m.kisiId })}>
                  {kisiAdi(m.kisiId)}
                </button>
              ) : (
                kisiAdi(m.kisiId)
              )}
              {m.saat && <b> {vardiyaYaz(m.saat)}</b>}
            </Satir>,
          ),
        )}
        {!!g.teams?.length && (
          <Satir>
            <b data-gelisme-teams>TEAMS</b>
          </Satir>
        )}
        {(g.teams ?? []).map((x) => bagSatiri("team", teamAnahtari(x), g, planBaslikId, <Satir>{gelismeTeamAdlari({ teams: [x] }, v)[0]}</Satir>))}
        {planBaslikId && bagliCanlilar(g).length > 0 && (
          <Satir>
            <b data-gelisme-live>LIVE</b>
          </Satir>
        )}
        {planBaslikId &&
          bagliCanlilar(g).map((x) =>
            bagSatiri("canli", x.id, g, planBaslikId,
              <Satir yer={x.yer}>
                <span data-baslik-canli>{x.konu}</span> / <b>{x.saatGmt ? vardiyaYaz(x.saatGmt) : "TBC"}</b>
              </Satir>,
            ),
          )}
        {/* Weekly'deki sarı not gibi (HaftalikBelge): kalemden gelen not. */}
        {g.not && (
          <Satir>
            <mark data-gelisme-not>
              {g.not}
            </mark>
          </Satir>
        )}
        {(d || toplanti) && <GelismeHaftaNotu g={g} />}
      </BelgeSatiri>
      {planBaslikId &&
        pkgGruplari(altPaketler).map(([ad, grup]) => (
          <Fragment key={ad}>
            <p className="alt-baslik" data-pkg-grubu={ad} data-gelisme-pkg>
              <bdi>{ad}</bdi>
            </p>
            {grup.map(paketSatiri(planBaslikId, grup))}
          </Fragment>
        ))}
      </Kap>
    );
  };

  const takipBolumu = (takipler.length > 0 ||
    dosyasizPaketler.length > 0 ||
    op) && (
    <section data-sur-takip>
      <h2 className="yesil">{c("takipler")}</h2>
      {takipler.map((g, i) => gelismeSatiri(g, i, takipler))}
      {dosyasizPaketler.map((p) => (
        <BelgeSatiri
          key={p.id}
          duzen={ic}
          serit={<SatirSeridi ek={<PaketBaglantisi id={p.id} />} />}
        >
          <Satir yer={paketYeri(p)}>
            <VurguluMetin metin={p.baslik} vurgu={p.vurgu} />
            <MuhabirParcasi x={muhabirParcasi(p, kisiAdi)} />
            <MasaEki d={v} p={p} />
            {bicimEki(p.bicim) && <b data-bicim-eki> {bicimEki(p.bicim)}</b>}
            {paketNotEki(p) && <span data-paket-notu>{paketNotEki(p)}</span>}
          </Satir>
        </BelgeSatiri>
      ))}
      {op && (
        <EkleCubugu>
          <EkleDugmesi
            metin={t("takipEkle")}
            onClick={() => ac({ tur: "gelisme", sonra: takipler.at(-1)?.id })}
          />
        </EkleCubugu>
      )}
    </section>
  );

  return (
    <article
      className={`cikti${sutunlu ? " cikti-sutunlu" : ""}${baski ? ` baski-${baski}` : ""}`}
      ref={belgeRef}
      dir={ciktiYonu()}
      lang={ciktiDili()}
      // Düzenlerken gelişme, muhabir ve canlı sürükle-bırakı (planSurukle.ts); çıktıda dinleyici yok.
      {...(duzen ? planSurukleKabi(ben, plan) : {})}
    >
      {baski && baski !== 2 && (
        <div className="baski-logo">
          <img src={trtArabi} alt="TRT عربي" />
        </div>
      )}
      {baski === 2 ? (
        <Manset plan={plan} />
      ) : (
        <h1>
          {c("ciktiBaslik")} {ciktiTarihi(plan.tarih, ciktiDili())}
        </h1>
      )}

      {ikiSutun ? (
        <>
          <div className="nd-sutunlar">
            <div className="nd-ana">
              {beklenenler.length > 0 && beklenenBolumu}

              {(plan.basliklar.length > 0 || ic) && (
                <section>
                  <h2 className="kirmizi ortali">{c("ciktiOlaylar")}</h2>
                  {plan.basliklar.map((pb, i) => {
                    const gelismeler = v.gelismeler.filter(
                      (g) => g.planBaslikId === pb.id,
                    );
                    const pkg = paketler.filter(
                      (p) =>
                        p.planBaslikId === pb.id &&
                        !gelismeAltinda(p, gelismeler),
                    );
                    // Başlığa bağlı canlı yayın üstteki "مباشر"da ve başlığın altında da; okuyan haberle birlikte görsün.
                    // Özel yayının nafizesi LIVE satırında değil, özetinde yayının biçiminde (OzelGunOzeti; kullanıcı).
                    // Gelişmeye bağlanan muhabir ve canlı o gelişmenin altında; başlıkta tekrar etmez (planBag.ts).
                    const pbMuhabirler = bagsizMuhabirler(gelismeler, pb);
                    const pbCanli = canlilar.filter(
                      (x) => x.planBaslikId === pb.id && !x.ozelId && !canliGelismesi(gelismeler, x),
                    );
                    const pbOzelNafize = canlilar.some((x) => x.planBaslikId === pb.id && x.ozelId);
                    // Çıktıda boş başlık görünmüyor; belgede görünüyor ki içine eklenebilsin.
                    if (
                      !d &&
                      !gelismeler.length &&
                      !pb.muhabirler.length && !pb.teams?.length && !pb.program?.length &&
                      !pb.muhabirTbc &&
                      !pb.live &&
                      !pbCanli.length &&
                      !pbOzelNafize &&
                      // Özel yayının başlığı özetiyle (günün planı, ekip, SCHEDULE) dolu; boş sayılmaz.
                      !ozelBasligininYayini(v, plan, pb.id) &&
                      !pkg.length
                    )
                      return null;
                    const ad = baslikBul(v, pb.baslikId)?.ad ?? "";
                    const cikabilir = !pkg.length;
                    return (
                      <div
                        key={pb.id}
                        className="cikti-baslik"
                        data-nd-baslik={pb.id}
                        {...paketHedefi(ben, pb.id, undefined, ic)}
                      >
                        <BelgeSatiri
                          duzen={ic}
                          ozellik={suruklenir("baslik", pb.id, pb.id, ic && !!ben)}
                          serit={
                            <SatirSeridi
                              yukari={yukari(
                                i,
                                () =>
                                  ben &&
                                  planBaslikTasi(ben, plan.id, pb.id, -1),
                              )}
                              asagi={asagi(
                                i,
                                plan.basliklar.length,
                                () =>
                                  ben && planBaslikTasi(ben, plan.id, pb.id, 1),
                              )}
                              ekle={() =>
                                ac({ tur: "baslikEkle", sonra: pb.id })
                              }
                              ekleEtiket={t("baslikEkle")} ek={ben && <BaslikSeritEki ben={ben} plan={plan} pb={pb} icerik={ic} />}
                              cikar={() => {
                                if (!ben) return;
                                if (!cikabilir)
                                  return bildir(t("paketliBaslikCikmaz"));
                                if (confirm(t("baslikCikarilsinMi")))
                                  planBaslikCikar(ben, plan.id, pb.id);
                              }}
                              cikarEtiket={t("plandanCikar")}
                            />
                          }
                        >
                          <h3>
                            {ic && ben && <BaslikTutamagi />}
                            {ic && ben && yapabilir(ben, "baslikYonet") ? (
                              <YerindeMetin
                                acik
                                deger={ad}
                                etiket={t("baslik")}
                                kaydet={(x) =>
                                  x &&
                                  baslikDuzenle(ben, pb.baslikId, { ad: x })
                                }
                              />
                            ) : (
                              ad
                            )}
                          </h3>
                        </BelgeSatiri>
                        {/* Özel yayının başlığında Weekly'deki gibi "ŞEHİR / günün planı" ve ekip (kullanıcı). */}
                        <OzelGunOzeti plan={plan} pbId={pb.id} duzen={d} />
                        {gelismeler.map((g, j) =>
                          gelismeSatiri(g, j, gelismeler, pb.id),
                        )}
                        <NafizeBelgede plan={plan} pbId={pb.id} duzen={ic} />
                        {pbMuhabirler.length > 0 && (
                          <>
                            <p className="alt-baslik">
                              {c(
                                pbMuhabirler.length > 1
                                  ? "ciktiMuhabirler"
                                  : "ciktiMuhabir",
                              )}
                            </p>
                            {pbMuhabirler.map((m, j) => (
                              <BelgeSatiri
                                key={m.kisiId}
                                duzen={ic}
                                ozellik={suruklenir("muhabir", m.kisiId, pb.id, ic && !!ben)}
                                onceki={m.onceki}
                                serit={
                                  <SatirSeridi
                                    yukari={yukari(
                                      j,
                                      () =>
                                        ben &&
                                        planMuhabirTasi(
                                          ben,
                                          plan.id,
                                          pb.id,
                                          m.kisiId,
                                          -1,
                                        ),
                                    )}
                                    asagi={asagi(
                                      j,
                                      pbMuhabirler.length,
                                      () =>
                                        ben &&
                                        planMuhabirTasi(
                                          ben,
                                          plan.id,
                                          pb.id,
                                          m.kisiId,
                                          1,
                                        ),
                                    )}
                                    ekle={() =>
                                      ac({
                                        tur: "muhabirEkle",
                                        pbId: pb.id,
                                        sonra: m.kisiId,
                                      })
                                    }
                                    ekleEtiket={t("muhabirAta")}
                                    duzenle={() =>
                                      ac({
                                        tur: "muhabir",
                                        pbId: pb.id,
                                        kisiId: m.kisiId,
                                      })
                                    }
                                    onceki={
                                      m.onceki
                                        ? () =>
                                            ben &&
                                            oncekiOnayla(ben, plan.id, {
                                              muhabir: [pb.id, m.kisiId],
                                            })
                                        : undefined
                                    }
                                    cikar={sil(
                                      () =>
                                        ben &&
                                        planMuhabir(
                                          ben,
                                          plan.id,
                                          pb.id,
                                          m.kisiId,
                                          false,
                                        ),
                                    )}
                                  />
                                }
                              >
                                <Satir
                                  yer={
                                    ic ? (
                                      <YerindeMetin
                                        acik
                                        deger={m.yer ?? ""}
                                        goster={sehir(m.kisiId)}
                                        etiket={t("yer")}
                                        kaydet={(x) =>
                                          ben &&
                                          planMuhabirGuncelle(
                                            ben,
                                            plan.id,
                                            pb.id,
                                            m.kisiId,
                                            { yer: x || undefined },
                                          )
                                        }
                                      />
                                    ) : (
                                      m.yer || sehir(m.kisiId)
                                    )
                                  }
                                >
                                  {kisiAdi(m.kisiId)}{" "}
                                  {m.saat && <b>{vardiyaYaz(m.saat)}</b>}
                                </Satir>
                              </BelgeSatiri>
                            ))}
                          </>
                        )}
                        {!pb.muhabirler.length && pb.muhabirTbc && (
                          <>
                            <p className="alt-baslik">{c("ciktiMuhabir")}</p>
                            <BelgeSatiri
                              duzen={ic}
                              serit={
                                <SatirSeridi
                                  ekle={() =>
                                    ac({ tur: "muhabirEkle", pbId: pb.id })
                                  }
                                  ekleEtiket={t("muhabirAta")}
                                  cikar={() =>
                                    ben &&
                                    planMuhabirTbc(ben, plan.id, pb.id, false)
                                  }
                                />
                              }
                            >
                              <Satir>
                                <span data-tbc-satir>{TBC}</span>
                              </Satir>
                            </BelgeSatiri>
                          </>
                        )}
                        {baslikEkibi(pb)}
                        {pbCanli.length > 0 && (
                          <>
                            <p className="alt-baslik">
                              <bdi>LIVE</bdi>
                            </p>
                            {pbCanli.map((x, i) => (
                              <BelgeSatiri
                                key={x.id}
                                duzen={op}
                                ozellik={suruklenir("canli", x.id, x.planBaslikId, op && !!ben)}
                                onceki={x.onceki}
                                serit={
                                  <SatirSeridi
                                    yukari={yukari(i, canliKomsu(pbCanli, i, -1))}
                                    asagi={asagi(i, pbCanli.length, canliKomsu(pbCanli, i, 1))}
                                    duzenle={() =>
                                      ac({ tur: "canli", mevcut: x })
                                    }
                                    ek={<><OneriyiAc oneriId={x.oneriId} kisa /><CanliSonucDugmeleri ben={ben} canli={x} /></>}
                                    onceki={x.onceki ? () => ben && oncekiOnayla(ben, plan.id, { canli: x.id }) : undefined}
                                    cikar={
                                      !x.oneriId ||
                                      (ben &&
                                        yapabilir(ben, "oneriDegerlendir"))
                                        ? (x.ozelId ? undefined : sil(() => ben && canliSil(ben, x.id)))
                                        : undefined
                                    }
                                  />
                                }
                              >
                                <Satir yer={x.yer}>
                                  <span data-baslik-canli>{x.konu}</span> / <b>{x.saatGmt ? vardiyaYaz(x.saatGmt) : "TBC"}</b>
                                </Satir>
                              </BelgeSatiri>
                            ))}
                          </>
                        )}
                        {pb.live && (
                          <BelgeSatiri
                            duzen={ic}
                            serit={
                              <SatirSeridi
                                cikar={() =>
                                  ben &&
                                  planBaslikLive(ben, plan.id, pb.id, false)
                                }
                              />
                            }
                          >
                            <Satir>
                              <b data-live-satir>LIVE</b>
                            </Satir>
                          </BelgeSatiri>
                        )}
                        {/* Kararı verilmemiş paket "PKG PROPOSAL", kabul edilen "PKG" altında (kurumun isteği). */}
                        {pkgGruplari(pkg).map(([ad, grup]) => (
                          <Fragment key={ad}>
                            <p className="alt-baslik" data-pkg-grubu={ad}>
                              <bdi>{ad}</bdi>
                            </p>
                            {grup.map(paketSatiri(pb.id, grup))}
                          </Fragment>
                        ))}
                        {(ic || op) && (
                          <EkleCubugu>
                            {op && (
                              <EkleDugmesi
                                metin={t("gelismeEkle")}
                                onClick={() =>
                                  ac({
                                    tur: "gelisme",
                                    planBaslikId: pb.id,
                                    sonra: gelismeler.at(-1)?.id,
                                  })
                                }
                              />
                            )}
                            {op && <OneridenAl plan={plan} planBaslikId={pb.id} />}
                        {op && takipAcik && (
                          <span data-nd-son-gelismeler={pb.id}>
                            <EkleDugmesi metin={t("yzTakipMetni")} onClick={() => ac({ tur: "sonGelismeler", pbId: pb.id })} />
                          </span>
                        )}
                            {op && <EkleDugmesi metin={t("canliEkle")} onClick={() => ac({ tur: "canli", pbId: pb.id })} />}
<NafizeEkleDugmesi plan={plan} planBaslikId={pb.id} />
{op && <EkleDugmesi metin={t("teamsScheduleEkle")} onClick={() => ac({ tur: "kutu", pbId: pb.id })} />}
                            {ic && (
                              <EkleDugmesi
                                metin={t("muhabirAta")}
                                onClick={() =>
                                  ac({
                                    tur: "muhabirEkle",
                                    pbId: pb.id,
                                    sonra: pb.muhabirler.at(-1)?.kisiId,
                                  })
                                }
                              />
                            )}
                            {ic && (
                              <EkleDugmesi
                                metin={t("paketOnerisiEkle")}
                                onClick={() =>
                                  ac({
                                    tur: "paket",
                                    pbId: pb.id,
                                    sonra: pkg.at(-1)?.id,
                                  })
                                }
                              />
                            )}
                          </EkleCubugu>
                        )}
                        {duzen?.hizli && op && (
                          <HizliEkle
                            ben={duzen.ben}
                            plan={plan}
                            pbId={pb.id}
                            sonra={gelismeler.at(-1)?.id}
                            icerik={ic}
                            ac={ac}
                          />
                        )}
                      </div>
                    );
                  })}
                  {ic && (
                    <EkleCubugu>
                      <EkleDugmesi
                        metin={t("baslikEkle")}
                        onClick={() =>
                          ac({
                            tur: "baslikEkle",
                            sonra: plan.basliklar.at(-1)?.id,
                          })
                        }
                      />
                    </EkleCubugu>
                  )}
                </section>
              )}
            </div>
            <aside className="nd-yan">
              {(plan.ekip.length > 0 || ic) && (
                <section data-bolum="ekip">
                  <h2 className="yesil">{c("calismaEkibi")}</h2>
                  {ekipSirasi(plan).map((g) => {
                    const uyeler = gorevEkibi(plan, g);
                    if (!uyeler.length) return null;
                    return (
                      <BelgeSatiri
                        key={g}
                        duzen={ic}
                        serit={
                          <SatirSeridi
                            ekle={() => ac({ tur: "ekipEkle", gorev: g })}
                            ekleEtiket={t("ekibeEkle")}
                          />
                        }
                      >
                        <p>
                          <b>{ekipGorevAdi(g)}: </b>
                          {ic
                            ? uyeler.map((e, i) => (
                                <Fragment key={e.kisiId}>
                                  {i > 0 && " | "}
                                  <button
                                    type="button"
                                    className={`belge-kisi${e.onceki ? " onceki" : ""}`}
                                    title={
                                      e.onceki
                                        ? t("oncekiGunden")
                                        : t("duzenle")
                                    }
                                    onClick={() =>
                                      ac({ tur: "ekipUye", kisiId: e.kisiId })
                                    }
                                  >
                                    {ekipAdi(kisiBul(v, e.kisiId))}{" "}
                                    {vardiyaYaz(e.vardiya)}
                                  </button>
                                </Fragment>
                              ))
                            : uyeler
                                .map(
                                  (e) =>
                                    `${ekipAdi(kisiBul(v, e.kisiId))} ${vardiyaYaz(e.vardiya)}`,
                                )
                                .join(" | ")}
                        </p>
                      </BelgeSatiri>
                    );
                  })}
                  {ic && (
                    <EkleCubugu>
                      <EkleDugmesi
                        metin={t("ekibeEkle")}
                        onClick={() => ac({ tur: "ekipEkle" })}
                      />
                    </EkleCubugu>
                  )}
                </section>
              )}

              {(gorevlendirmeler.length > 0 || ic) && (
                <section data-bolum="hareket">
                  <h2 className="yesil">{c("muhabirHareketleri")}</h2>
                  {gorevlendirmeler.map((g, i) => {
                    const onceki = plan.oncekiHareketler?.includes(g.id);
                    return (
                      <BelgeSatiri
                        key={g.id}
                        duzen={ic}
                        onceki={onceki}
                        serit={
                          <SatirSeridi
                            yukari={yukari(
                              i,
                              () =>
                                ben &&
                                planGorevlendirmeTasi(ben, plan.id, g.id, -1),
                            )}
                            asagi={asagi(
                              i,
                              gorevlendirmeler.length,
                              () =>
                                ben &&
                                planGorevlendirmeTasi(ben, plan.id, g.id, 1),
                            )}
                            onceki={
                              onceki
                                ? () =>
                                    ben &&
                                    oncekiOnayla(ben, plan.id, {
                                      hareket: g.id,
                                    })
                                : undefined
                            }
                            cikar={sil(
                              () =>
                                ben &&
                                planGorevlendirmeCikar(ben, plan.id, g.id),
                            )}
                            cikarEtiket={t("plandanCikar")}
                          />
                        }
                      >
                        <Satir
                          yer={
                            ic ? (
                              <YerindeMetin
                                acik
                                deger={g.yer}
                                etiket={t("yer")}
                                kaydet={(x) =>
                                  x &&
                                  ben &&
                                  gorevlendirmeMetni(ben, plan.id, g.id, {
                                    yer: x,
                                  })
                                }
                              />
                            ) : (
                              g.yer
                            )
                          }
                        >
                          {kisiAdi(g.kisiId)} / {hareketTuruBelge(g)} / {sureYaz(g.baslangic, g.bitis, ciktiDili())}
                        </Satir>
                      </BelgeSatiri>
                    );
                  })}
                  {ic && (
                    <EkleCubugu>
                      <EkleDugmesi
                        metin={t("yeniHareket")}
                        onClick={() => ac({ tur: "hareketEkle" })}
                      />
                    </EkleCubugu>
                  )}
                </section>
              )}

              {(genelCanlilar.length > 0 || op) && (
                <section data-bolum="canli" data-sur-canli>
                  <h2 className="kirmizi">{c("ciktiCanli")}</h2>
                  {genelCanlilar.map((x, i) => (
                    <BelgeSatiri
                      key={x.id}
                      duzen={op}
                      ozellik={suruklenir("canli", x.id, x.planBaslikId, op && !!ben)}
                      onceki={x.onceki}
                      serit={
                        <SatirSeridi
                          yukari={yukari(i, canliKomsu(genelCanlilar, i, -1))}
                          asagi={asagi(i, genelCanlilar.length, canliKomsu(genelCanlilar, i, 1))}
                          duzenle={() => ac({ tur: "canli", mevcut: x })} ek={<><OneriyiAc oneriId={x.oneriId} kisa /><CanliSonucDugmeleri ben={ben} canli={x} /></>}
                          onceki={
                            x.onceki
                              ? () =>
                                  ben &&
                                  oncekiOnayla(ben, plan.id, { canli: x.id })
                              : undefined
                          }
                          cikar={
                            !x.oneriId ||
                            (ben && yapabilir(ben, "oneriDegerlendir"))
                              ? (x.ozelId ? undefined : sil(() => ben && canliSil(ben, x.id)))
                              : undefined
                          }
                        />
                      }
                    >
                      {/* Kurumun istediği sıra (kullanıcı): YER / etkinlik / saat ("16G"). */}
                      <Satir yer={x.yer}>
{op ? (
                          <YerindeMetin
                            acik
                            deger={x.konu}
                            etiket={t("etkinlikAdi")}
                            kaydet={(k) =>
                              k && ben && canliKaydet(ben, { ...x, konu: k })
                            }
                          />
                        ) : (
                          x.konu
                        )} / <b>{x.saatGmt ? vardiyaYaz(x.saatGmt) : "TBC"}</b>
                      </Satir>
                    </BelgeSatiri>
                  ))}
                  {op && (
                    <EkleCubugu>
                      <EkleDugmesi
                        metin={t("canliEkle")}
                        onClick={() => ac({ tur: "canli" })}
                      />
                    </EkleCubugu>
                  )}
                </section>
              )}

              {(hazirlar.length > 0 || ic) && (
                <section>
                  <h2 className="yesil">{c("ciktiHazir")}</h2>
                  {hazirlar.map((h, i) => (
                    <BelgeSatiri
                      key={h.id}
                      duzen={ic}
                      serit={
                        <SatirSeridi
                          yukari={ozelHazir(h) ? undefined : yukari(
                            i,
                            () => ben && hazirPaketTasi(ben, plan.id, h.id, -1),
                          )}
                          asagi={ozelHazir(h) ? undefined : asagi(
                            i,
                            plan.hazirPaketler.length,
                            () => ben && hazirPaketTasi(ben, plan.id, h.id, 1),
                          )}
                          duzenle={
                            paketMetniDuzenlenebilir(ben, v, h)
                              ? () => ac({ tur: "paketMetni", paket: h })
                              : undefined
                          }
                          ek={
                            <>
                              <PaketBaglantisi id={h.id} />
                              {ben && stokPaketiSilinebilir(ben, v, plan, h) && (
                                <IkonDugme
                                  ikon={<Trash2 size={15} />}
                                  etiket={t("sil")}
                                  ton="kotu"
                                  onClick={() => confirm(t("silinsinMi")) && stokPaketiSil(ben, plan.id, h.id)}
                                />
                              )}
                            </>
                          }
                          cikar={ozelHazir(h) ? undefined : sil(
                            () => ben && hazirPaketCikar(ben, plan.id, h.id),
                          )}
                          cikarEtiket={t("plandanCikar")}
                        />
                      }
                    >
                      <div className="cikti-paket">
                        <Satir yer={paketYeri(h)}>
                          <VurguluMetin metin={h.baslik} vurgu={h.vurgu} /> / <b>{kisiAdi(h.muhabirId)}</b>
                          {paketNotEki(h) && (
                            <span data-paket-notu>{paketNotEki(h)}</span>
                          )}
                        </Satir>
                        <p className="cikti-aciklama"><BicimliMetin yersiz metin={h.aciklama ?? ""} vurgu={h.aciklamaVurgu} /></p>
                        {h.slug && (
                          <p className="cikti-slug">
                            <bdi>{h.slug}</bdi>
                          </p>
                        )}
                      </div>
                    </BelgeSatiri>
                  ))}
                  {ic && (
                    <EkleCubugu>
                      <EkleDugmesi
                        metin={t("stoktanSec")}
                        onClick={() => ac({ tur: "hazirSec" })}
                      />
                    </EkleCubugu>
                  )}
                </section>
              )}

              {!takipSonda && takipBolumu}
            </aside>
          </div>
          {takipSonda && takipBolumu}
        </>
      ) : (
        <>
          {(plan.ekip.length > 0 || ic) && (
            <section data-bolum="ekip">
              <h2 className="yesil">{c("calismaEkibi")}</h2>
              {ekipSirasi(plan).map((g) => {
                const uyeler = gorevEkibi(plan, g);
                if (!uyeler.length) return null;
                return (
                  <BelgeSatiri
                    key={g}
                    duzen={ic}
                    serit={
                      <SatirSeridi
                        ekle={() => ac({ tur: "ekipEkle", gorev: g })}
                        ekleEtiket={t("ekibeEkle")}
                      />
                    }
                  >
                    <p>
                      <b>{ekipGorevAdi(g)}: </b>
                      {ic
                        ? uyeler.map((e, i) => (
                            <Fragment key={e.kisiId}>
                              {i > 0 && " | "}
                              <button
                                type="button"
                                className={`belge-kisi${e.onceki ? " onceki" : ""}`}
                                title={
                                  e.onceki ? t("oncekiGunden") : t("duzenle")
                                }
                                onClick={() =>
                                  ac({ tur: "ekipUye", kisiId: e.kisiId })
                                }
                              >
                                {ekipAdi(kisiBul(v, e.kisiId))}{" "}
                                {vardiyaYaz(e.vardiya)}
                              </button>
                            </Fragment>
                          ))
                        : uyeler
                            .map(
                              (e) =>
                                `${ekipAdi(kisiBul(v, e.kisiId))} ${vardiyaYaz(e.vardiya)}`,
                            )
                            .join(" | ")}
                    </p>
                  </BelgeSatiri>
                );
              })}
              {ic && (
                <EkleCubugu>
                  <EkleDugmesi
                    metin={t("ekibeEkle")}
                    onClick={() => ac({ tur: "ekipEkle" })}
                  />
                </EkleCubugu>
              )}
            </section>
          )}

          {(gorevlendirmeler.length > 0 || ic) && (
            <section data-bolum="hareket">
              <h2 className="yesil">{c("muhabirHareketleri")}</h2>
              {gorevlendirmeler.map((g, i) => {
                const onceki = plan.oncekiHareketler?.includes(g.id);
                return (
                  <BelgeSatiri
                    key={g.id}
                    duzen={ic}
                    onceki={onceki}
                    serit={
                      <SatirSeridi
                        yukari={yukari(
                          i,
                          () =>
                            ben &&
                            planGorevlendirmeTasi(ben, plan.id, g.id, -1),
                        )}
                        asagi={asagi(
                          i,
                          gorevlendirmeler.length,
                          () =>
                            ben && planGorevlendirmeTasi(ben, plan.id, g.id, 1),
                        )}
                        onceki={
                          onceki
                            ? () =>
                                ben &&
                                oncekiOnayla(ben, plan.id, { hareket: g.id })
                            : undefined
                        }
                        cikar={sil(
                          () =>
                            ben && planGorevlendirmeCikar(ben, plan.id, g.id),
                        )}
                        cikarEtiket={t("plandanCikar")}
                      />
                    }
                  >
                    <Satir
                      yer={
                        ic ? (
                          <YerindeMetin
                            acik
                            deger={g.yer}
                            etiket={t("yer")}
                            kaydet={(x) =>
                              x &&
                              ben &&
                              gorevlendirmeMetni(ben, plan.id, g.id, { yer: x })
                            }
                          />
                        ) : (
                          g.yer
                        )
                      }
                    >
                      {kisiAdi(g.kisiId)} / {hareketTuruBelge(g)} / {sureYaz(g.baslangic, g.bitis, ciktiDili())}
                    </Satir>
                  </BelgeSatiri>
                );
              })}
              {ic && (
                <EkleCubugu>
                  <EkleDugmesi
                    metin={t("yeniHareket")}
                    onClick={() => ac({ tur: "hareketEkle" })}
                  />
                </EkleCubugu>
              )}
            </section>
          )}

          {(genelCanlilar.length > 0 || op) && (
            <section data-bolum="canli" data-sur-canli>
              <h2 className="kirmizi">{c("ciktiCanli")}</h2>
              {genelCanlilar.map((x, i) => (
                <BelgeSatiri
                  key={x.id}
                  duzen={op}
                  ozellik={suruklenir("canli", x.id, x.planBaslikId, op && !!ben)}
                  onceki={x.onceki}
                  serit={
                    <SatirSeridi
                      yukari={yukari(i, canliKomsu(genelCanlilar, i, -1))}
                      asagi={asagi(i, genelCanlilar.length, canliKomsu(genelCanlilar, i, 1))}
                      duzenle={() => ac({ tur: "canli", mevcut: x })} ek={<><OneriyiAc oneriId={x.oneriId} kisa /><CanliSonucDugmeleri ben={ben} canli={x} /></>}
                      onceki={
                        x.onceki
                          ? () =>
                              ben && oncekiOnayla(ben, plan.id, { canli: x.id })
                          : undefined
                      }
                      cikar={
                        !x.oneriId ||
                        (ben && yapabilir(ben, "oneriDegerlendir"))
                          ? (x.ozelId ? undefined : sil(() => ben && canliSil(ben, x.id)))
                          : undefined
                      }
                    />
                  }
                >
                  {/* Kurumun istediği sıra (kullanıcı): YER / etkinlik / saat ("16G"). */}
                  <Satir yer={x.yer}>
{op ? (
                      <YerindeMetin
                        acik
                        deger={x.konu}
                        etiket={t("etkinlikAdi")}
                        kaydet={(k) =>
                          k && ben && canliKaydet(ben, { ...x, konu: k })
                        }
                      />
                    ) : (
                      x.konu
                    )} / <b>{x.saatGmt ? vardiyaYaz(x.saatGmt) : "TBC"}</b>
                  </Satir>
                </BelgeSatiri>
              ))}
              {op && (
                <EkleCubugu>
                  <EkleDugmesi
                    metin={t("canliEkle")}
                    onClick={() => ac({ tur: "canli" })}
                  />
                </EkleCubugu>
              )}
            </section>
          )}

          {(hazirlar.length > 0 || ic) && (
            <section>
              <h2 className="yesil">{c("ciktiHazir")}</h2>
              {hazirlar.map((h, i) => (
                <BelgeSatiri
                  key={h.id}
                  duzen={ic}
                  serit={
                    <SatirSeridi
                      yukari={ozelHazir(h) ? undefined : yukari(
                        i,
                        () => ben && hazirPaketTasi(ben, plan.id, h.id, -1),
                      )}
                      asagi={ozelHazir(h) ? undefined : asagi(
                        i,
                        plan.hazirPaketler.length,
                        () => ben && hazirPaketTasi(ben, plan.id, h.id, 1),
                      )}
                      duzenle={paketMetniDuzenlenebilir(ben, v, h) ? () => ac({ tur: "paketMetni", paket: h }) : undefined}
                      ek={
                        <>
                          <PaketBaglantisi id={h.id} />
                          {ben && stokPaketiSilinebilir(ben, v, plan, h) && (
                            <IkonDugme ikon={<Trash2 size={15} />} etiket={t("sil")} ton="kotu" onClick={() => confirm(t("silinsinMi")) && stokPaketiSil(ben, plan.id, h.id)} />
                          )}
                        </>
                      }
                      cikar={ozelHazir(h) ? undefined : sil(
                        () => ben && hazirPaketCikar(ben, plan.id, h.id),
                      )}
                      cikarEtiket={t("plandanCikar")}
                    />
                  }
                >
                  <div className="cikti-paket">
                    <Satir yer={paketYeri(h)}>
                      <VurguluMetin metin={h.baslik} vurgu={h.vurgu} /> / <b>{kisiAdi(h.muhabirId)}</b>
                      {paketNotEki(h) && (
                        <span data-paket-notu>{paketNotEki(h)}</span>
                      )}
                    </Satir>
                    <p className="cikti-aciklama"><BicimliMetin yersiz metin={h.aciklama ?? ""} vurgu={h.aciklamaVurgu} /></p>
                    {h.slug && (
                      <p className="cikti-slug">
                        <bdi>{h.slug}</bdi>
                      </p>
                    )}
                  </div>
                </BelgeSatiri>
              ))}
              {ic && (
                <EkleCubugu>
                  <EkleDugmesi
                    metin={t("stoktanSec")}
                    onClick={() => ac({ tur: "hazirSec" })}
                  />
                </EkleCubugu>
              )}
            </section>
          )}

          {beklenenler.length > 0 && beklenenBolumu}

          {(plan.basliklar.length > 0 || ic) && (
            <section>
              <h2 className="kirmizi ortali">{c("ciktiOlaylar")}</h2>
              {plan.basliklar.map((pb, i) => {
                const gelismeler = v.gelismeler.filter(
                  (g) => g.planBaslikId === pb.id,
                );
                const pkg = paketler.filter(
                  (p) =>
                    p.planBaslikId === pb.id && !gelismeAltinda(p, gelismeler),
                );
                // Başlığa bağlı canlı yayın üstteki "مباشر"da ve başlığın altında da; okuyan haberle birlikte görsün.
                // Özel yayının nafizesi LIVE satırında değil, özetinde yayının biçiminde (OzelGunOzeti; kullanıcı).
                // Gelişmeye bağlanan muhabir ve canlı o gelişmenin altında; başlıkta tekrar etmez (planBag.ts).
                    const pbMuhabirler = bagsizMuhabirler(gelismeler, pb);
                    const pbCanli = canlilar.filter(
                      (x) => x.planBaslikId === pb.id && !x.ozelId && !canliGelismesi(gelismeler, x),
                    );
                const pbOzelNafize = canlilar.some((x) => x.planBaslikId === pb.id && x.ozelId);
                // Çıktıda boş başlık görünmüyor; belgede görünüyor ki içine eklenebilsin.
                if (
                  !d &&
                  !gelismeler.length &&
                  !pb.muhabirler.length && !pb.teams?.length && !pb.program?.length &&
                  !pb.muhabirTbc &&
                  !pb.live &&
                  !pbCanli.length &&
                  !pbOzelNafize &&
                      // Özel yayının başlığı özetiyle (günün planı, ekip, SCHEDULE) dolu; boş sayılmaz.
                      !ozelBasligininYayini(v, plan, pb.id) &&
                  !pkg.length
                )
                  return null;
                const ad = baslikBul(v, pb.baslikId)?.ad ?? "";
                const cikabilir = !pkg.length;
                return (
                  <div
                    key={pb.id}
                    className="cikti-baslik"
                    data-nd-baslik={pb.id}
                    {...paketHedefi(ben, pb.id, undefined, ic)}
                  >
                    <BelgeSatiri
                      duzen={ic}
                      ozellik={suruklenir("baslik", pb.id, pb.id, ic && !!ben)}
                      serit={
                        <SatirSeridi
                          yukari={yukari(
                            i,
                            () =>
                              ben && planBaslikTasi(ben, plan.id, pb.id, -1),
                          )}
                          asagi={asagi(
                            i,
                            plan.basliklar.length,
                            () => ben && planBaslikTasi(ben, plan.id, pb.id, 1),
                          )}
                          ekle={() => ac({ tur: "baslikEkle", sonra: pb.id })}
                          ekleEtiket={t("baslikEkle")} ek={ben && <BaslikSeritEki ben={ben} plan={plan} pb={pb} icerik={ic} />}
                          cikar={() => {
                            if (!ben) return;
                            if (!cikabilir)
                              return bildir(t("paketliBaslikCikmaz"));
                            if (confirm(t("baslikCikarilsinMi")))
                              planBaslikCikar(ben, plan.id, pb.id);
                          }}
                          cikarEtiket={t("plandanCikar")}
                        />
                      }
                    >
                      <h3>
                        {ic && ben && <BaslikTutamagi />}
                        {ic && ben && yapabilir(ben, "baslikYonet") ? (
                          <YerindeMetin
                            acik
                            deger={ad}
                            etiket={t("baslik")}
                            kaydet={(x) =>
                              x && baslikDuzenle(ben, pb.baslikId, { ad: x })
                            }
                          />
                        ) : (
                          ad
                        )}
                      </h3>
                    </BelgeSatiri>
                    <OzelGunOzeti plan={plan} pbId={pb.id} duzen={d} />
                    {gelismeler.map((g, j) =>
                      gelismeSatiri(g, j, gelismeler, pb.id),
                    )}
                    <NafizeBelgede plan={plan} pbId={pb.id} duzen={ic} />
                    {pbMuhabirler.length > 0 && (
                      <>
                        <p className="alt-baslik">
                          {c(
                            pbMuhabirler.length > 1
                              ? "ciktiMuhabirler"
                              : "ciktiMuhabir",
                          )}
                        </p>
                        {pbMuhabirler.map((m, j) => (
                          <BelgeSatiri
                            key={m.kisiId}
                            duzen={ic}
                            ozellik={suruklenir("muhabir", m.kisiId, pb.id, ic && !!ben)}
                            onceki={m.onceki}
                            serit={
                              <SatirSeridi
                                yukari={yukari(
                                  j,
                                  () =>
                                    ben &&
                                    planMuhabirTasi(
                                      ben,
                                      plan.id,
                                      pb.id,
                                      m.kisiId,
                                      -1,
                                    ),
                                )}
                                asagi={asagi(
                                  j,
                                  pbMuhabirler.length,
                                  () =>
                                    ben &&
                                    planMuhabirTasi(
                                      ben,
                                      plan.id,
                                      pb.id,
                                      m.kisiId,
                                      1,
                                    ),
                                )}
                                ekle={() =>
                                  ac({
                                    tur: "muhabirEkle",
                                    pbId: pb.id,
                                    sonra: m.kisiId,
                                  })
                                }
                                ekleEtiket={t("muhabirAta")}
                                duzenle={() =>
                                  ac({
                                    tur: "muhabir",
                                    pbId: pb.id,
                                    kisiId: m.kisiId,
                                  })
                                }
                                onceki={
                                  m.onceki
                                    ? () =>
                                        ben &&
                                        oncekiOnayla(ben, plan.id, {
                                          muhabir: [pb.id, m.kisiId],
                                        })
                                    : undefined
                                }
                                cikar={sil(
                                  () =>
                                    ben &&
                                    planMuhabir(
                                      ben,
                                      plan.id,
                                      pb.id,
                                      m.kisiId,
                                      false,
                                    ),
                                )}
                              />
                            }
                          >
                            <Satir
                              yer={
                                ic ? (
                                  <YerindeMetin
                                    acik
                                    deger={m.yer ?? ""}
                                    goster={sehir(m.kisiId)}
                                    etiket={t("yer")}
                                    kaydet={(x) =>
                                      ben &&
                                      planMuhabirGuncelle(
                                        ben,
                                        plan.id,
                                        pb.id,
                                        m.kisiId,
                                        { yer: x || undefined },
                                      )
                                    }
                                  />
                                ) : (
                                  m.yer || sehir(m.kisiId)
                                )
                              }
                            >
                              {kisiAdi(m.kisiId)}{" "}
                              {m.saat && <b>{vardiyaYaz(m.saat)}</b>}
                            </Satir>
                          </BelgeSatiri>
                        ))}
                      </>
                    )}
                    {!pb.muhabirler.length && pb.muhabirTbc && (
                      <>
                        <p className="alt-baslik">{c("ciktiMuhabir")}</p>
                        <BelgeSatiri
                          duzen={ic}
                          serit={
                            <SatirSeridi
                              ekle={() =>
                                ac({ tur: "muhabirEkle", pbId: pb.id })
                              }
                              ekleEtiket={t("muhabirAta")}
                              cikar={() =>
                                ben &&
                                planMuhabirTbc(ben, plan.id, pb.id, false)
                              }
                            />
                          }
                        >
                          <Satir>
                            <span data-tbc-satir>{TBC}</span>
                          </Satir>
                        </BelgeSatiri>
                      </>
                    )}
                    {baslikEkibi(pb)}
                    {pbCanli.length > 0 && (
                      <>
                        <p className="alt-baslik">
                          <bdi>LIVE</bdi>
                        </p>
                        {pbCanli.map((x, i) => (
                          <BelgeSatiri
                            key={x.id}
                            duzen={op}
                            ozellik={suruklenir("canli", x.id, x.planBaslikId, op && !!ben)}
                            onceki={x.onceki}
                            serit={
                              <SatirSeridi
                                yukari={yukari(i, canliKomsu(pbCanli, i, -1))}
                                asagi={asagi(i, pbCanli.length, canliKomsu(pbCanli, i, 1))}
                                duzenle={() => ac({ tur: "canli", mevcut: x })} ek={<><OneriyiAc oneriId={x.oneriId} kisa /><CanliSonucDugmeleri ben={ben} canli={x} /></>} onceki={x.onceki ? () => ben && oncekiOnayla(ben, plan.id, { canli: x.id }) : undefined}
                                cikar={
                                  !x.oneriId ||
                                  (ben && yapabilir(ben, "oneriDegerlendir"))
                                    ? (x.ozelId ? undefined : sil(() => ben && canliSil(ben, x.id)))
                                    : undefined
                                }
                              />
                            }
                          >
                            <Satir yer={x.yer}>
                              <span data-baslik-canli>{x.konu}</span> / <b>{x.saatGmt ? vardiyaYaz(x.saatGmt) : "TBC"}</b>
                            </Satir>
                          </BelgeSatiri>
                        ))}
                      </>
                    )}
                    {pb.live && (
                      <BelgeSatiri
                        duzen={ic}
                        serit={
                          <SatirSeridi
                            cikar={() =>
                              ben && planBaslikLive(ben, plan.id, pb.id, false)
                            }
                          />
                        }
                      >
                        <Satir>
                          <b data-live-satir>LIVE</b>
                        </Satir>
                      </BelgeSatiri>
                    )}
                    {/* Kararı verilmemiş paket "PKG PROPOSAL", kabul edilen "PKG" altında (kurumun isteği). */}
                    {pkgGruplari(pkg).map(([ad, grup]) => (
                      <Fragment key={ad}>
                        <p className="alt-baslik" data-pkg-grubu={ad}>
                          <bdi>{ad}</bdi>
                        </p>
                        {grup.map(paketSatiri(pb.id, grup))}
                      </Fragment>
                    ))}
                    {(ic || op) && (
                      <EkleCubugu>
                        {op && (
                          <EkleDugmesi
                            metin={t("gelismeEkle")}
                            onClick={() =>
                              ac({
                                tur: "gelisme",
                                planBaslikId: pb.id,
                                sonra: gelismeler.at(-1)?.id,
                              })
                            }
                          />
                        )}
                        {op && <OneridenAl plan={plan} planBaslikId={pb.id} />}
                        {op && takipAcik && (
                          <span data-nd-son-gelismeler={pb.id}>
                            <EkleDugmesi metin={t("yzTakipMetni")} onClick={() => ac({ tur: "sonGelismeler", pbId: pb.id })} />
                          </span>
                        )}
                        {op && <EkleDugmesi metin={t("canliEkle")} onClick={() => ac({ tur: "canli", pbId: pb.id })} />}
<NafizeEkleDugmesi plan={plan} planBaslikId={pb.id} />
{op && <EkleDugmesi metin={t("teamsScheduleEkle")} onClick={() => ac({ tur: "kutu", pbId: pb.id })} />}
                        {ic && (
                          <EkleDugmesi
                            metin={t("muhabirAta")}
                            onClick={() =>
                              ac({
                                tur: "muhabirEkle",
                                pbId: pb.id,
                                sonra: pb.muhabirler.at(-1)?.kisiId,
                              })
                            }
                          />
                        )}
                        {ic && (
                          <EkleDugmesi
                            metin={t("paketOnerisiEkle")}
                            onClick={() =>
                              ac({
                                tur: "paket",
                                pbId: pb.id,
                                sonra: pkg.at(-1)?.id,
                              })
                            }
                          />
                        )}
                      </EkleCubugu>
                    )}
                    {duzen?.hizli && op && (
                      <HizliEkle
                        ben={duzen.ben}
                        plan={plan}
                        pbId={pb.id}
                        sonra={gelismeler.at(-1)?.id}
                        icerik={ic}
                        ac={ac}
                      />
                    )}
                  </div>
                );
              })}
              {ic && (
                <EkleCubugu>
                  <EkleDugmesi
                    metin={t("baslikEkle")}
                    onClick={() =>
                      ac({
                        tur: "baslikEkle",
                        sonra: plan.basliklar.at(-1)?.id,
                      })
                    }
                  />
                </EkleCubugu>
              )}
            </section>
          )}

          {!takipSonda && takipBolumu}
        </>
      )}
    </article>
  );
}

export type { Baski };

/* 2. baskının manşeti: günün tarihi büyük, belgenin adı, günün sayıları (başlık, PKG, canlı). */
function Manset({ plan }: { plan: NextDayPlan }) {
  const v = useVeri();
  const pkg = v.paketler.filter(
    (p) => p.planId === plan.id && p.durum !== "iptal",
  ).length;
  const canli = v.canliYayinlar.filter((x) => x.planId === plan.id).length;
  const gun = plan.tarih.split("-")[2];
  return (
    <header className="baski-manset">
      <img className="bm-logo" src={trtArabiBeyaz} alt="TRT عربي" />
      <span className="bm-gun">{gun}</span>
      <span className="bm-ad">
        {c("ciktiBaslik")}
        <small>{ciktiTarihi(plan.tarih, ciktiDili())}</small>
      </span>
      <span className="bm-sayilar">
        <span>
          <b>{plan.basliklar.length}</b>
          {c("bmBaslik")}
        </span>
        <span>
          <b>{pkg}</b>PKG
        </span>
        <span>
          <b>{canli}</b>LIVE
        </span>
      </span>
    </header>
  );
}

/*
 * Belgede başlık şeridinin ek işleri, klasik başlık kartının "+" menüsüyle aynı
 * (kullanıcı: belge ile plan ekranının özellikleri eşit olsun): gelen öneriler,
 * başka başlığa katma, son gelişmeler. Pencereler kendi durumunda.
 */
function BaslikSeritEki({ ben, plan, pb, icerik }: { ben: Kisi; plan: NextDayPlan; pb: PlanBasligi; icerik: boolean }) {
  const { t } = useDil();
  const takipAcik = !!useYz("takipMetni");
  const [kat, setKat] = useState(false);
  const [takip, setTakip] = useState(false);
  return (
    <>
      {icerik && <BaslikOnerileriDugmesi ben={ben} plan={plan} pb={pb} />}
      {icerik && plan.basliklar.length > 1 && (
        <span data-baslika-kat>
          <IkonDugme ikon={<Combine size={15} />} etiket={t("baslikaKat")} onClick={() => setKat(true)} />
        </span>
      )}
      {icerik && takipAcik && <IkonDugme ikon={<Search size={15} />} etiket={t("yzTakipMetni")} onClick={() => setTakip(true)} />}
      {kat && <BaslikaKatPenceresi ben={ben} plan={plan} pb={pb} kapat={() => setKat(false)} />}
      {takip && <SonGelismelerPenceresi ben={ben} plan={plan} pb={pb} kapat={() => setTakip(false)} />}
    </>
  );
}

function PaketBaglantisi({ id }: { id: string }) {
  const { t } = useDil();
  return (
    <a
      className="dugme dugme-sade dugme-ikon"
      href={`#/paketler/${id}`}
      title={t("paketiAc")}
      aria-label={t("paketiAc")}
    >
      <ExternalLink size={15} />
    </a>
  );
}

/* --- Pencereler: seçimler bugünkü formlarla --- */

function EkipUyesi({
  ben,
  plan,
  kisiId,
  kapat,
}: {
  ben: Kisi;
  plan: NextDayPlan;
  kisiId: string;
  kapat: () => void;
}) {
  const { t } = useDil();
  const v = useVeri();
  const e = plan.ekip.find((x) => x.kisiId === kisiId);
  const kisi = kisiBul(v, kisiId);
  if (!e) return null;
  // Seçenekler görevin kuralına uyanlar (Organizasyon › Plan ekibi); ekipte başka satırda olan çıkmaz, şimdiki kişi hep listede.
  const adaylar = v.kisiler
    .filter(
      (k) =>
        k.id === kisiId ||
        (!k.pasif &&
          !plan.ekip.some((x) => x.kisiId === k.id) &&
          ekipAdayi(k, e.gorev)),
    )
    .sort((a, b) => kisiAr(a).localeCompare(kisiAr(b), "ar"));
  return (
    <div className="form">
      <div className="satir">
        <label>
          {t("ad")}
          <select
            value={kisiId}
            onChange={(x) => {
              if (ekipKisiDegistir(ben, plan.id, kisiId, x.target.value))
                kapat();
            }}
            data-ekip-kisi
          >
            {adaylar.map((k) => (
              <option key={k.id} value={k.id} lang={ciktiDili()}>
                {kisiAr(k)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("gorev")}
          <select
            value={e.gorev}
            onChange={(x) =>
              ekipGuncelle(ben, plan.id, kisiId, { gorev: x.target.value })
            }
          >
            {ekipGorevListesi(e.gorev).map((x) => (
              <option key={x} value={x} lang={ciktiDili()}>
                {ekipGorevAdi(x)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("vardiyaGmt")}
          <SaatGirdisi
           
            value={e.vardiya}
            onChange={(x) =>
              ekipGuncelle(ben, plan.id, kisiId, { vardiya: x.target.value })
            }
          />
        </label>
        {kisi && adParcalari(kisiAr(kisi)).length > 1 && (
          <label>
            {t("planAdi")}
            <PlanAdiSecici kisi={kisi} sinif="" />
          </label>
        )}
      </div>
      <SatirSeridi
        onceki={
          e.onceki
            ? () => oncekiOnayla(ben, plan.id, { ekip: kisiId })
            : undefined
        }
        cikar={onayla(
          t("silinsinMi"),
          () => ekipCikar(ben, plan.id, kisiId) && kapat(),
        )}
      />
    </div>
  );
}

function MuhabirAyari({
  ben,
  plan,
  pbId,
  kisiId,
  kapat,
}: {
  ben: Kisi;
  plan: NextDayPlan;
  pbId: string;
  kisiId: string;
  kapat: () => void;
}) {
  const { t } = useDil();
  const v = useVeri();
  // Yalnız gelişmede yazılı muhabir (eski kayıt) de düzenlenir: kutunun listesinden.
  const pb = plan.basliklar.find((b) => b.id === pbId);
  const m = pb && kutuMuhabirleri(baslikGelismeleri(v, pbId), pb).find((x) => x.kisiId === kisiId);
  const [f, setF] = useState({
    saat: m?.saat ?? "",
    yer: m?.yer ?? "",
    not: m?.not ?? "",
  });
  if (!m) return null;
  return (
    <div className="form">
      <div className="satir">
        <label>
          {t("canliSaati")}
          <SaatGirdisi
           
            value={f.saat}
            onChange={(e) => setF({ ...f, saat: e.target.value })}
          />
        </label>
        <label>
          {t("yer")}
          <input
            {...icerikAlani}
            value={f.yer}
            onChange={(e) => setF({ ...f, yer: e.target.value })}
            placeholder={metin("yerIpucu", ciktiDili())}
          />
        </label>
      </div>
      <label>
        {t("muhabireNot")}
        <textarea
          dir="auto"
          value={f.not}
          onChange={(e) => setF({ ...f, not: e.target.value })}
        />
      </label>
      <FormAlt
        kapat={kapat}
        kaydet={() =>
          planMuhabirGuncelle(ben, plan.id, pbId, kisiId, {
            saat: f.saat || undefined,
            yer: f.yer.trim() || undefined,
            not: f.not.trim() || undefined,
          }) && kapat()
        }
      />
    </div>
  );
}

function HareketEkle({
  plan,
  kapat,
}: {
  plan: NextDayPlan;
  kapat: () => void;
}) {
  const { t } = useDil();
  const [secim, setSecim] = useState<"yeni" | "mevcut">("yeni");
  return (
    <>
      <div className="sekmeler" role="tablist">
        <button
          role="tab"
          aria-selected={secim === "yeni"}
          className={secim === "yeni" ? "acik" : ""}
          onClick={() => setSecim("yeni")}
        >
          {t("yeniHareket")}
        </button>
        <button
          role="tab"
          aria-selected={secim === "mevcut"}
          className={secim === "mevcut" ? "acik" : ""}
          onClick={() => setSecim("mevcut")}
        >
          {t("kayitliHareketEkle")}
        </button>
      </div>
      {secim === "yeni" ? (
        <GorevlendirmeFormu plan={plan} kapat={kapat} />
      ) : (
        <KayitliHareketSecici plan={plan} kapat={kapat} />
      )}
    </>
  );
}

export function NdPencereIcerik({
  ben,
  plan,
  p,
  kapat,
}: {
  ben: Kisi;
  plan: NextDayPlan;
  p: NdPencere;
  kapat: () => void;
}) {
  const { t } = useDil();
  const v = useVeri();
  const pencere = (baslik: ReactNode, govde: ReactNode) => (
    <Pencere baslik={baslik} kapat={kapat}>
      {govde}
    </Pencere>
  );
  switch (p.tur) {
    case "gelismeTasi":
      // Kendi penceresi var (plan ekranıyla ortak).
      return (
        <BaslikaTasiPenceresi plan={plan} gelisme={p.gelisme} kapat={kapat} />
      );
    case "ekipEkle":
      return pencere(
        t("ekibeEkle"),
        <EkipEkleFormu plan={plan} gorev={p.gorev} kapat={kapat} />,
      );
    case "ekipUye":
      return pencere(
        kisiAr(kisiBul(v, p.kisiId)) || t("calismaEkibi"),
        <EkipUyesi ben={ben} plan={plan} kisiId={p.kisiId} kapat={kapat} />,
      );
    case "hareketEkle":
      return pencere(
        t("muhabirHareketleri"),
        <HareketEkle plan={plan} kapat={kapat} />,
      );
    case "canli":
      return pencere(
        t(p.mevcut ? "duzenle" : "canliEkle"),
        <CanliFormu
          plan={plan}
          planBaslikId={p.mevcut?.planBaslikId ?? p.pbId}
          mevcut={p.mevcut}
          kapat={kapat}
        />,
      );
    case "hazirSec":
      return pencere(
        t("stoktanSec"),
        <StoktanSecici plan={plan} d={v} kapat={kapat} />,
      );
    case "baslikEkle":
      return pencere(
        t("baslikEkle"),
        <BaslikEkleFormu plan={plan} sonra={p.sonra} kapat={kapat} />,
      );
    case "gelisme":
      return pencere(
        t(p.mevcut ? "duzenle" : p.planBaslikId ? "gelismeEkle" : "takipEkle"),
        <GelismeFormu
          plan={plan}
          planBaslikId={p.planBaslikId}
          mevcut={p.mevcut}
          sonra={p.sonra}
          kapat={kapat}
        />,
      );
    case "muhabirEkle":
      return pencere(
        t("muhabirAta"),
        <div className="form">
          <MuhabirSecici
            tbc={!plan.basliklar.find((b) => b.id === p.pbId)?.muhabirler.length}
            deger={plan.basliklar.find((b) => b.id === p.pbId)?.muhabirTbc ? TBC_SECIMI : ""}
            degistir={(id) =>
              (id === TBC_SECIMI || !id ? planMuhabirTbc(ben, plan.id, p.pbId, !!id) : planMuhabir(ben, plan.id, p.pbId, id, true, p.sonra)) && kapat()
            }
          />
          <LiveKutusu
            secili={!!plan.basliklar.find((b) => b.id === p.pbId)?.live}
            degistir={(x) => planBaslikLive(ben, plan.id, p.pbId, x) && kapat()}
          />
        </div>,
      );
    case "kutu": {
      // Başlığın ekibi ve Schedule'u: plan ekranının kutuları (nextday/Kutular.tsx).
      const bag = planBagi(ben, v, plan, plan.basliklar.find((b) => b.id === p.pbId), true);
      return pencere(
        t("teamsScheduleEkle"),
        <div className="form">
          <TeamsKutusu bag={bag} />
          <ProgramKutusu bag={bag} />
        </div>,
      );
    }
    case "muhabir":
      return pencere(
        kisiAr(kisiBul(v, p.kisiId)),
        <MuhabirAyari
          ben={ben}
          plan={plan}
          pbId={p.pbId}
          kisiId={p.kisiId}
          kapat={kapat}
        />,
      );
    case "sonGelismeler": {
      // Weekly'deki "Son gelişmeler" gibi: bulunan metin başlığın altına gelişme olarak (kendi penceresi).
      const pb = plan.basliklar.find((b) => b.id === p.pbId);
      return pb ? <SonGelismelerPenceresi ben={ben} plan={plan} pb={pb} kapat={kapat} /> : null;
    }
    case "paketMetni":
      // Onaylı paketin yalnız metni (Strap, açıklama); plan ekranının kalemiyle aynı form.
      return pencere(t("duzenle"), <PaketMetniFormu ben={ben} paket={p.paket} kapat={kapat} />);
    case "paket":
      return pencere(
        t(p.mevcut ? "duzenle" : "paketOnerisiEkle"),
        <PaketFormu
          plan={plan}
          planBaslikId={p.pbId}
          mevcut={p.mevcut}
          sonra={p.sonra}
          gelismeId={p.gelismeId}
          kapat={kapat}
        />,
      );
  }
}

/**
 * Belge sayfası: planı çıktının üzerinde düzenleme. Ekranda düzenlenen
 * kopya, baskıda temiz kopya; kopyala ve Word de temiz kopyadan.
 */
export default function NextDayBelge({
  ben,
  plan,
}: {
  ben: Kisi;
  plan: NextDayPlan;
}) {
  const { t } = useDil();
  const icerik = planIcerikDuzenler(ben, plan);
  const operasyon = planOperasyonDuzenler(ben, plan);
  const [pencere, setPencere] = useState<NdPencere | null>(null);
  const temiz = useRef<HTMLElement>(null);
  const duzen =
    icerik || operasyon
      ? { ben, icerik, operasyon, ac: setPencere, hizli: true }
      : undefined;

  return (
    <>
      <CiktiAraclari
        geri={{ href: `#/nextday/${plan.id}`, metin: t("planaDon") }}
        belge={temiz}
        word={{
          ad: `nextday-plan-${plan.tarih}.doc`,
          baslik: `${c("ciktiBaslik")} ${ciktiTarihi(plan.tarih, ciktiDili())}`,
        }}
        ek={
          <>
            <a
              className="dugme dugme-ikincil"
              href={`#/nextday/${plan.id}/cikti`}
            >
              <Printer size={16} /> {t("ciktiOnizleme")}
            </a>
            {(icerik || operasyon) && (
              <GeriAlDugmesi ben={ben} planId={plan.id} />
            )}
          </>
        }
      />
      <div className="cikti-sarici belge-duzen yazdirma-gizle">
        <NextDayBelgesi plan={plan} duzen={duzen} />
      </div>
      <div className="cikti-sarici belge-temiz" aria-hidden="true">
        <NextDayBelgesi plan={plan} belgeRef={temiz} />
      </div>
      {pencere && duzen && (
        <NdPencereIcerik
          ben={ben}
          plan={plan}
          p={pencere}
          kapat={() => setPencere(null)}
        />
      )}
    </>
  );
}
