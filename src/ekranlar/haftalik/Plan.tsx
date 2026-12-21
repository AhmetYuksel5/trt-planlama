import { ciktiDili, ciktiYonu } from "../../ornekDili";
import { useTasarimDili } from "../../tasarimSecimi";
import { ModernHaftalik } from "./Modern";
import { AylikFarklar } from "./AylikFark";
import { BekleyenListesi } from "../../bilesenler/BekleyenListesi";
import { BicimliMetin } from "../../bilesenler/BicimliMetin";
import { useSekmeAdi } from "../../sekmeAdi";
import { PlanGonderDugmesi } from "../../bilesenler/PlanGonder";
import { GeriBag } from "../../bilesenler/GeriBag";
import { haftaninOnerisi, oneriAraligi, oneriYeri } from "../../oneriPlanlari";
import { Filter, Plus, SpellCheck, Tv } from "lucide-react";
import { ImlaPenceresi, useImlaAcik } from "../../bilesenler/YzImla";
import { ArrowDown, ArrowUp, BellRing, Binoculars, Check, CheckCheck, FilePen, Inbox, MailCheck, Megaphone, Pencil, Presentation, Printer, Send, Trash2, Undo2 } from "lucide-react";
import { PlanTakipleri, takipOnerileri } from "../Takipler";
import GeriAlDugmesi from "../../bilesenler/GeriAl";
import { IslemMenusu } from "../../bilesenler/IslemMenusu";
import { PlanBasiKalibi, adimlariKur } from "../../bilesenler/PlanBasi";
import { Fragment, Suspense, lazy, useState, type ReactNode } from "react";
import { ozelPlanda } from "../../ozel";
import { HareketGecmisi } from "../../bilesenler/Hareket";
import { Bos, Icerik, Pencere, Rozet, bildir, icerikAlani } from "../../bilesenler/Parcalar";
import { aralikYaz, gunAdi, metin, tarihYaz, useDil, type Anahtar } from "../../dil";
import { HAFTA_DURUM_ADI, pkgGruplari } from "../../etiketler";
import { dosyaDuzeni, gelismeKalemi, kalemPaketli } from "../../bilesenler/Haftalik";
import {
  anaKonuKaydet,
  aylikOlayiGundemeEkle,
  anaKonuSil,
  anaKonuTasi,
  haftalikDurum,
  kalanlariKabulEt,
  oneriGundemeEkle,
  } from "../../eylemler";
import { etiketUret } from "../../eposta";
import { gundemde, kalemKilitli, haftaGunleri, haftaSonu, haftaninDosyalari, kalemAdi, kararBekleyenler, nextDayeGider, teslimGunuSorulur, topluKabulAdaylari } from "../../haftalik";
import { bugun } from "../../tarih";
import { haftayaDusenler } from "../../aylik";
import { HaftaOzelBolumu, GunOzelIcerikleri, gunOzelYayinlari } from "../belge/HaftalikBelge";
import { HAFTA_DURUMLARI, ozelIcerikMi, paketBicimi, sahaGorevi, useVeri, type AnaKonu, type Gorevlendirme, type HaftalikKalem, type HaftalikPlan, type Kisi, type Oneri } from "../../veri";
import { TarihGirdisi } from "../../bilesenler/TarihSaat";
import { haftalikDuzenler, hareketDuzenleyebilir, kararVerebilir, planAdimiYapabilir, toplantiNotuGorur, yapabilir } from "../../yetki";
import { AdimYetkilileri } from "../organizasyon/PlanYetkileri";
import { Bolum, EkleDugmesi, IkonDugme } from "../nextday/Bolumler";
import { FormAlt, HareketPenceresi } from "../nextday/Formlar";
import { HareketListesi } from "../Hareketler";
import { useBen } from "../../oturum";
import { YzKisalt, YzKisaltSerit } from "../../bilesenler/YzKisalt";
import { YzSonGelismeler } from "../../bilesenler/YzTakip";
import { ElleOneriFormu } from "../oneri/OneriFormu";
import { GorunumSecici, useOneriGorunumu, type PencereDurumu } from "../oneri/OneriKarti";
import { OneriListesi } from "../oneri/OneriGovde";
import { plandakiFaaliyetler } from "../../takvim";
import { TakvimdenListe } from "../takvim/Planlarda";
import { KalemFormu, KalemKarti } from "./Kalem";
import { haftaSurukleKabi, haftaSuruklenir, hfYer } from "./haftaSurukle";
import { GozdenGecirme } from "./GozdenGecirme";
import { HaftalikCiktiOnizleme } from "./Cikti";
import { HaftalikTakdirPenceresi } from "./Takdir";
import { HatirlatmaPenceresi } from "./Cagri";
import { haftalikTakdirKalemleri, kalemBildirimi } from "../../takdir";
import { ToplantiNotlari } from "./Toplanti";
import { DosyaAraclari, DosyaBilgisi, HizliKalem, useDosyaPenceresi } from "./Dosya";
import { GunCanliNafize, GunEkleDugmeleri, gunCanlilari, gunNafizeleri } from "./CanliNafize";
import ApHafta from "./ApHafta";

/* Bekleyen listesinde kalemin adı: paket önerisinde Strap, yoksa kalemin adı. */
const kalemPkgAdi = (k: HaftalikKalem) => k.paketBasligi?.trim() || kalemAdi(k);

/**
 * Haftalık plan ekranı: Perşembe toplantısına giden planın hazırlandığı
 * ve toplantının kararının işlendiği yer.
 *
 * Üstte durum çizgisi (hazırlık → haftalık toplantıda → kesinleşti) ve
 * yetkiye göre eylemler; altında kurumun haftalık çıktısının bölümleri:
 * gelen öneriler, muhabir hareketleri, haftanın ana dosyaları, gün gün
 * gündem ve zamana bağlı olmayan (stok) dosya. Bölümler Next Day'deki
 * gibi kapalı açılıyor.
 */
/*
 * Weekly'nin iki görünümü (kullanıcı: Next Day'deki serbest sistemin aynısı Weekly'de de; bir seçenek olarak):
 * klasik (bölümler ve kartlar) ve serbest (Word gibi belge, SerbestHafta.tsx). Seçim tarayıcıda; serbest
 * düzenleyici büyük, yalnız o görünüm açılınca yüklenir.
 */
const HF_GORUNUM = "trt-planlama-hf-gorunum";
/* "ap" (kullanıcı: AP'nin planlama sayfasının aynısı, renkler bizim): gün bantlı sade liste (ApHafta.tsx). */
type HfGorunum = "klasik" | "serbest" | "ap";
const SerbestHafta = lazy(() => import("./SerbestHafta"));
const HaftaTemizKopya = lazy(() => import("./SerbestHafta").then((m) => ({ default: m.HaftaTemiz })));
const kayitliHfGorunum = (): HfGorunum => {
  try {
    const g = localStorage.getItem(HF_GORUNUM);
    return g === "serbest" || g === "ap" ? g : "klasik";
  } catch {
    return "klasik";
  }
};

export default function HaftalikPlanEkrani({ ben, hafta }: { ben: Kisi; hafta: HaftalikPlan }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const [takipler, setTakipler] = useState(false);
  const bas = hafta.baslangic;
  useSekmeAdi(`${t("haftalik")} · ${aralikYaz(bas, haftaSonu(bas), dil)}`);
  const duzenler = haftalikDuzenler(ben, hafta);
  const bekleyen = kararBekleyenler(hafta).length;
  const topluKabul = topluKabulAdaylari(hafta).length;
  // Sonucu onay penceresinde sayıyla söylüyor; gündeme alınmamış öneriler için ayrıca soruyor.
  // Kesinleştirme gözden geçirme penceresinden: kararlar gruplu, değiştirilebilir, onay en altta.
  const [gozden, setGozden] = useState(false);
  const [onizleme, setOnizleme] = useState(false);
  const [takdir, setTakdir] = useState(false);
  const [hatirlatma, setHatirlatma] = useState(false);
  const [imla, setImla] = useState(false);
  const imlaAcik = useImlaAcik();
  // Sürüklenip bir güne ya da dosyaya bırakılan öneri: "Gündeme ekle" o yerle açılır.
  const [birakilan, setBirakilan] = useState<{ oneriId: string; tarih: string; baslikId?: string } | null>(null);
  const birakilanOneri = birakilan ? v.oneriler.find((o) => o.id === birakilan.oneriId) : undefined;
  const takdirKalemleri = haftalikTakdirKalemleri(hafta, v);
  const takdirBekleyen = takdirKalemleri.filter((k) => !kalemBildirimi(v, k)).length;
  const gundem = hafta.kalemler.filter(gundemde);
  const cagri = v.cagrilar.find((c) => c.etiket === etiketUret(bas, "haftalik"));
  // Günü geçmiş kalem artık aktarılmaz; yalnız bugün ve sonrası "bekliyor".
  const aktarimBekleyen = gundem.filter((k) => nextDayeGider(k) && !k.aktarim?.planId && k.tarih! >= bugun()).length;

  const modern = useTasarimDili() === "modern";
  const [gorunum, setGorunumDurumu] = useState(kayitliHfGorunum);
  const setGorunum = (g: HfGorunum) => {
    setGorunumDurumu(g);
    try {
      localStorage.setItem(HF_GORUNUM, g);
    } catch {
      /* tarayıcı saklamıyor: bu oturumda geçerli */
    }
  };
  const serbest = gorunum === "serbest";
  const durumDegistir = (yeni: "hazirlik" | "toplantida", mesaj: Anahtar) => haftalikDurum(ben, hafta.id, yeni) && bildir(t(mesaj));

  return (
    <>
      {/* Üst kısım Next Day'in kalıbıyla (bilesenler/PlanBasi): başlık, ↶ ⋯, "Sıradaki" kartı, künye ve takipler. */}
      <PlanBasiKalibi
        geri={
          <GeriBag ikon href="#/haftalik" metin={t("haftalikPlanlar")} />
        }
        baslik={`${t("mHaftalik")} · ${aralikYaz(bas, haftaSonu(bas), dil)}`}
        uc={
          <>
            {duzenler && <GeriAlDugmesi ben={ben} planId={hafta.id} />}
            {/* Serbest görünümde gönderilen belge serbest belge (Next Day'deki gibi). */}
            <PlanGonderDugmesi
              ben={ben}
              hedef={{ tur: "haftalik", plan: hafta }}
              onizleme={
                serbest
                  ? (ref) => (
                      <Suspense fallback={null}>
                        <HaftaTemizKopya hafta={hafta} ref={ref} />
                      </Suspense>
                    )
                  : undefined
              }
            />
            <IslemMenusu etiket={t("digerIslemler")} dugmeSinifi="dugme dugme-ikincil dugme-ikon" menuSinifi="plan-menusu" katman>
              {(kararVerebilir(ben, hafta) || toplantiNotuGorur(ben)) && (
                <a role="menuitem" className="acilir-satir" href={`#/haftalik/${hafta.id}/toplanti`} data-arac="toplanti">
                  <Presentation size={16} /> {t("toplantiGorunumu")}
                </a>
              )}
              {/* Next Day'deki gibi önizleme penceresi: baskı tasarımı seçilir, tam sayfa ya da yazdır. */}
              <button type="button" role="menuitem" className="acilir-satir" onClick={() => setOnizleme(true)} data-arac="cikti">
                <Printer size={16} /> {t("ciktiOnizleme")}
              </button>
              {/* Kesinleşen haftanın kabul edilen paketleri: dilediğine görevlendirme postası. */}
              {takdirKalemleri.length > 0 && yapabilir(ben, "haftalikDuzenle") && (
                <button type="button" role="menuitem" className="acilir-satir" onClick={() => setTakdir(true)} data-arac="kabul-paketler">
                  <MailCheck size={16} /> {t("kabulEdilenPaketler")}
                  {takdirBekleyen > 0 && <em className="dugme-sayi">{takdirBekleyen}</em>}
                </button>
              )}
              {duzenler && imlaAcik && (
                <button type="button" role="menuitem" className="acilir-satir" onClick={() => setImla(true)} data-arac="imla">
                  <SpellCheck size={16} /> {t("imDenetim")}
                </button>
              )}
              {duzenler && (
                <a role="menuitem" className="acilir-satir" href={`#/haftalik/${hafta.id}/belge`} data-arac="belge">
                  <FilePen size={16} /> {t("belgedeDuzenle")}
                </a>
              )}
              {yapabilir(ben, "cagriHazirla") && hafta.durum === "hazirlik" && (
                <a role="menuitem" className="acilir-satir" href={`#/haftalik/${hafta.id}/cagri`} data-arac="cagri">
                  <Megaphone size={16} /> {t(cagri ? "haftalikCagriyiAc" : "haftalikCagri")}
                </a>
              )}
              {cagri && yapabilir(ben, "cagriHazirla") && (
                <a role="menuitem" className="acilir-satir" href={`#/oneriler/yanitlar/${cagri.id}`} data-arac="yanitlar">
                  <Inbox size={16} /> {t("gelenYanitlar")}
                </a>
              )}
              {/* Çağrının altına "تذكير": kesinleşmemiş haftada, öneri toplanırken. */}
              {cagri && yapabilir(ben, "cagriHazirla") && hafta.durum !== "kesinlesti" && (
                <button type="button" role="menuitem" className="acilir-satir" onClick={() => setHatirlatma(true)} data-arac="hatirlatma">
                  <BellRing size={16} /> {t("htHatirlatma")}
                  {(cagri.hatirlatmalar?.length ?? 0) > 0 && <em className="dugme-sayi">{cagri.hatirlatmalar!.length}</em>}
                </button>
              )}
            </IslemMenusu>
          </>
        }
        adimlar={adimlariKur(HAFTA_DURUMLARI, hafta.durum, (d) => ({ ad: t(d === "toplantida" ? "pdKisaToplanti" : HAFTA_DURUM_ADI[d]), ipucu: t(HAFTA_DURUM_ADI[d]) }))}
        metin={
          hafta.durum === "toplantida" && bekleyen > 0 ? (
            <>
              {t("kesinlestirmeIcinKarar", { n: bekleyen })}
              <BekleyenListesi ogeler={kararBekleyenler(hafta).map((k) => ({ id: k.id, ad: kalemPkgAdi(k), secici: `[data-kalem="${k.id}"]` }))} />
            </>
          ) : hafta.durum === "toplantida" && duzenler && !planAdimiYapabilir(ben, "hfKesinlestir") ? (
            <>
              {t("kesinlestirmeYoneticide")} <AdimYetkilileri adim="hfKesinlestir" />
            </>
          ) : hafta.durum === "kesinlesti" && bekleyen > 0 ? (
            <span data-sonradan-bekleyen>
              {t("sonradanKararBekliyor", { n: bekleyen })}
              <BekleyenListesi ogeler={kararBekleyenler(hafta).map((k) => ({ id: k.id, ad: kalemPkgAdi(k), secici: `[data-kalem="${k.id}"]` }))} />
            </span>
          ) : hafta.durum === "kesinlesti" && aktarimBekleyen > 0 ? (
            t("aktarimBekliyor", { n: aktarimBekleyen })
          ) : null
        }
        dugmeler={
          <>
            {hafta.durum === "hazirlik" && planAdimiYapabilir(ben, "hfToplanti") && (
              <button type="button" className="dugme dugme-yumusak" onClick={() => durumDegistir("toplantida", "bHaftalikToplantida")}>
                <Send size={16} className="yon" /> {t("haftalikToplantiyaGotur")}
              </button>
            )}
            {/* Toplantı sürerken asıl çalışma yeri toplantı görünümü (kalem kalem karar, not, klavye). */}
            {hafta.durum === "toplantida" && (kararVerebilir(ben, hafta) || toplantiNotuGorur(ben)) && (
              <a className="dugme dugme-yumusak" href={`#/haftalik/${hafta.id}/toplanti`} data-toplanti-ac>
                <Presentation size={16} /> {t("toplantiGorunumu")}
              </a>
            )}
            {hafta.durum === "toplantida" && planAdimiYapabilir(ben, "hfToplanti") && (
              <button type="button" className="dugme dugme-sade" onClick={() => durumDegistir("hazirlik", "bHazirligaAlindi")}>
                <Undo2 size={16} /> {t("hazirligaGeriAl")}
              </button>
            )}
            {hafta.durum === "toplantida" && kararVerebilir(ben, hafta) && topluKabul > 0 && (
              <button type="button" className="dugme dugme-yumusak" onClick={() => confirm(t("kalanlarKabulOnay", { n: topluKabul })) && kalanlariKabulEt(ben, hafta.id) && bildir(t("bKalanlarKabul"))}>
                <CheckCheck size={16} /> {t("kalanlariKabulEt", { n: topluKabul })}
              </button>
            )}
            {hafta.durum === "toplantida" && planAdimiYapabilir(ben, "hfKesinlestir") && (
              <button type="button" className="dugme" disabled={bekleyen > 0} onClick={() => setGozden(true)} data-gozden-ac>
                <Check size={16} /> {t("kesinlestir")}
              </button>
            )}
          </>
        }
        kunye={t("haftaOzetSatiri", { kalem: gundem.length, bekleyen, dosya: hafta.anaKonular.length })}
        araclar={
          <>
            {duzenler && (
              <button type="button" className="dugme dugme-ikincil" onClick={() => setTakipler(true)} data-arac="takipler" title={t("mtAcikTakipler")}>
                <Binoculars size={16} /> {t("pbTakip")}
                {takipOnerileri(ben, v).length > 0 && <em className="dugme-sayi">{takipOnerileri(ben, v).length}</em>}
              </button>
            )}
            <div className="nd-gorunum yazdirma-gizle" role="group" aria-label={t("ndGorunum")}>
              {(["klasik", "serbest", "ap"] as const).map((g) => (
                <button key={g} type="button" aria-pressed={gorunum === g} className={gorunum === g ? "secili" : ""} onClick={() => setGorunum(g)} data-hf-gorunum={g}>
                  {t(g === "klasik" ? "ndKlasik" : g === "serbest" ? "ndSerbest" : "ndAp")}
                </button>
              ))}
            </div>
          </>
        }
      />

      {onizleme && <HaftalikCiktiOnizleme hafta={hafta} kapat={() => setOnizleme(false)} />}
      {takdir && <HaftalikTakdirPenceresi ben={ben} hafta={hafta} kapat={() => setTakdir(false)} />}
      {imla && <ImlaPenceresi ben={ben} hedef={{ tur: "haftalik", plan: hafta }} kapat={() => setImla(false)} />}
      {hatirlatma && cagri && <HatirlatmaPenceresi ben={ben} cagri={cagri} kapat={() => setHatirlatma(false)} />}
      {gozden && <GozdenGecirme ben={ben} hafta={hafta} kapat={() => setGozden(false)} />}
      {/* Muhabir takipleri gelen önerilerden ayrı pencerede; öneriye çevrilen haftanın ilk gününe düşer. */}
      {takipler && (
        <Pencere genis baslik={t("mtAcikTakipler")} alt={aralikYaz(bas, haftaSonu(bas), dil)} kapat={() => setTakipler(false)}>
          <PlanTakipleri ben={ben} />
        </Pencere>
      )}
      {/* Aylıkta değişen olayın kilitli kalemi: her görünümün üstünde (AylikFark.tsx). */}
      {duzenler && <AylikFarklar ben={ben} hafta={hafta} />}
      {/* Modern tasarım dili (kullanıcı: önce bu başlıkla denensin): gövde yeni düzende (Modern.tsx); başlık ortak. */}
      {serbest ? (
        <Suspense fallback={<div className="sb-yukleniyor" aria-busy="true" />}>
          <SerbestHafta ben={ben} hafta={hafta} />
        </Suspense>
      ) : gorunum === "ap" ? (
        <ApHafta ben={ben} hafta={hafta} />
      ) : modern ? (
        <ModernHaftalik ben={ben} hafta={hafta} />
      ) : (
        <>
      {duzenler && yapabilir(ben, "oneriDegerlendir") && <GelenOneriler ben={ben} hafta={hafta} />}
      <AyliktanBolumu ben={ben} hafta={hafta} ekleyebilir={duzenler} />
      <OzelYayinBolumu hafta={hafta} />
      <TakvimdenBolumu ben={ben} hafta={hafta} ekleyebilir={duzenler} />
      <MuhabirHareketleri hafta={hafta} />
      {/* Kalem, ana dosya ve öneri kartı sürükle-bırak (haftaSurukle.ts): tek dinleyici. */}
      <div className="plan-surukle" {...(duzenler ? haftaSurukleKabi(ben, hafta, yapabilir(ben, "oneriDegerlendir") ? (oneriId, tarih, baslikId) => setBirakilan({ oneriId, tarih, baslikId }) : undefined) : {})}>
        <AnaDosyalar ben={ben} hafta={hafta} />
        <GunlukGundem ben={ben} hafta={hafta} />
        {/* Stok ve programlar Weekly'de yok (kullanıcı: o süreç yalnız Stok sayfasından yürür). */}
      </div>
      {birakilanOneri && birakilan && (
        <Pencere baslik={t("gundemeEkle")} kapat={() => setBirakilan(null)}>
          <GundemeEkle ben={ben} hafta={hafta} oneri={birakilanOneri} yer={{ tarih: birakilan.tarih, baslikId: birakilan.baslikId }} kapat={() => setBirakilan(null)} />
        </Pencere>
      )}
      {toplantiNotuGorur(ben) && (hafta.durum !== "hazirlik" || (v.toplantiNotlari ?? []).some((n) => n.planId === hafta.id)) && (
        <Bolum no="✎" baslik={t("toplantiNotlari")} ek={String((v.toplantiNotlari ?? []).filter((n) => n.planId === hafta.id).length || "")}>
          <ToplantiNotlari ben={ben} planId={hafta.id} kartsiz />
        </Bolum>
      )}
      <Bolum no="↺" baslik={t("hareketGecmisi")}>
        <HareketGecmisi hareketler={v.hareketler.filter((h) => h.haftaId === hafta.id)} d={v} />
      </Bolum>
        </>
      )}
    </>
  );
}

/* Haftaya düşen özel yayınlar: belgenin aynı salt okunur bölümü (karar kalemi değil, özel yayında görevlendirildi). */
export function OzelYayinBolumu({ hafta }: { hafta: HaftalikPlan }) {
  const { t } = useDil();
  const v = useVeri();
  const bas = hafta.baslangic;
  const bit = haftaSonu(bas);
  // Yalnız var olan yayınınki: silinmiş yayının kalmış kaydı bölümü boş başlıkla açıyordu.
  const var_ = new Set(v.ozel.filter((o) => ozelPlanda(o)).map((o) => o.id));
  const n = v.paketler.filter((p) => ozelIcerikMi(p) && var_.has(p.ozelId!) && p.durum !== "iptal" && !!p.yayinGunu && p.yayinGunu >= bas && p.yayinGunu <= bit).length + v.canliYayinlar.filter((x) => x.ozelId && var_.has(x.ozelId) && x.tarih >= bas && x.tarih <= bit).length;
  if (!n) return null;
  return (
    <Bolum no="◆" baslik={t("ozel")} ek={String(n)}>
      <article className="cikti hf" dir={ciktiYonu()} lang={ciktiDili()}>
        <HaftaOzelBolumu bas={bas} bit={bit} />
      </article>
    </Bolum>
  );
}

/*
 * Aylık plandan bu haftaya düşen olaylar: kesin değil, gündeme alınınca
 * karar bekleyen kalem olur ve toplantıda yeniden değerlendirilir.
 */
export function AyliktanBolumu({ ben, hafta, ekleyebilir }: { ben: Kisi; hafta: HaftalikPlan; ekleyebilir: boolean }) {
  const { t, dil } = useDil();
  const l = haftayaDusenler(useVeri(), hafta);
  if (!l.length) return null;
  return (
    <Bolum no="▤" baslik={t("ayAylikPlandan")} ek={String(l.length)}>
      <ul className="liste" data-aylik-plandan>
        {l.map(({ olay, kalemId }) => (
          <li key={olay.id}>
            <div className="ad">
              <b>
                <Icerik blok>{[olay.yer, olay.baslik].filter(Boolean).join(" / ")}</Icerik>
              </b>
              <small>
                {olay.bitis && olay.bitis > olay.tarih ? aralikYaz(olay.tarih, olay.bitis, dil) : tarihYaz(olay.tarih, dil)}
                {olay.tarihTbc && " · DATE TBC"}
              </small>
            </div>
            {kalemId ? (
              <Rozet ton="iyi">{t("ayGundemde")}</Rozet>
            ) : (
              ekleyebilir && (
                <button className="dugme dugme-ikincil dugme-kucuk" data-aylik-gundeme={olay.id} onClick={() => aylikOlayiGundemeEkle(ben, hafta.id, olay.id) && bildir(t("bAyGundemeAlindi"))}>
                  {t("gundemeEkle")}
                </button>
              )
            )}
          </li>
        ))}
      </ul>
    </Bolum>
  );
}

/* Planlama takviminden bu haftaya düşenler; gündeme kalem olarak, editör ekleyince giriyor. */
export function TakvimdenBolumu({ ben, hafta, ekleyebilir }: { ben: Kisi; hafta: HaftalikPlan; ekleyebilir: boolean }) {
  const { t } = useDil();
  const bit = haftaSonu(hafta.baslangic);
  const sayi = plandakiFaaliyetler(useVeri(), ben, hafta.baslangic, bit).length;
  if (!sayi) return null;
  return (
    <Bolum no="▦" baslik={t("takvimdenHafta")} ek={t("nFaaliyet", { n: sayi })}>
      <TakvimdenListe ben={ben} bas={hafta.baslangic} bit={bit} tur="haftalik" planId={hafta.id} ekleyebilir={ekleyebilir} eklemeMetni={t("gundemeEkle")} />
    </Bolum>
  );
}

/* --- Bu haftaya gelen öneriler: gündeme alınıyor ya da reddediliyor --- */

/* `stok`: Stok sayfasından (kullanıcı: stok ekibi gelecek haftanın tekliflerini topluyor) gün boş gelir, teklif "Stok ve programlar"a düşer. */
// yer: öneri kartı bir güne ya da dosyaya bırakılınca (haftaSurukle.ts) o gün ve dosya seçili gelir.
export function GundemeEkle({ ben, hafta, oneri, kapat, stok, yer }: { ben: Kisi; hafta: HaftalikPlan; oneri: Oneri; kapat: () => void; stok?: boolean; yer?: { tarih: string; baslikId?: string } }) {
  const { t, dil } = useDil();
  const v = useVeri();
  // Muhabirin söylediği gün hazır gelsin; değiştirmek Planlama'nın elinde.
  // Önerinin dosyası pasifse listede yok; seçici başka seçeneği gösterip kayıt görünmeyen dosyaya gitmesin.
  const dosya = oneri.baslikId && v.basliklar.some((b) => b.id === oneri.baslikId && b.aktif) ? oneri.baslikId : "";
  // Haftanın dosyaları ve önerinin kendi dosyası; havuzun bütün eski başlıkları değil.
  const haftanin = new Set([...haftaninDosyalari(hafta), dosya, ...(yer?.baslikId ? [yer.baslikId] : [])]);
  // Günü (aralığının ilk günü) bu haftadaysa gün hazır gelir; hafta önceden başladıysa haftanın ilk günü.
  const aralik = oneriAraligi(oneri);
  const gun = oneri.haftaGunu ?? (oneri.hedefTarih && aralik ? (aralik[0] >= hafta.baslangic ? aralik[0] : hafta.baslangic) : "");
  const [f, setF] = useState({ tarih: yer ? yer.tarih : stok ? "" : gun && gun >= hafta.baslangic && gun <= haftaSonu(hafta.baslangic) ? gun : hafta.baslangic, baslikId: yer ? (yer.baslikId ?? dosya) : dosya, yeniBaslik: "", teslimGunu: oneri.teslimTahmini && oneri.teslimTahmini >= bugun() ? oneri.teslimTahmini : "" });
  // "Stok ve programlar"a giren paket önerisinde teslim günü (kalemin formundaki gibi).
  const pb = paketBicimi(oneri.bicim);
  const teslimSorulur = teslimGunuSorulur({ tarih: f.tarih || undefined, bicimler: pb ? [pb] : [] });
  const kaydet = () => {
    if (!confirm(t("gundemeEkleOnay"))) return;
    const id = oneriGundemeEkle(ben, hafta.id, oneri.id, {
      tarih: f.tarih || undefined,
      baslikId: f.baslikId === "yeni" ? undefined : f.baslikId,
      yeniBaslik: f.baslikId === "yeni" ? f.yeniBaslik : undefined,
      teslimGunu: teslimSorulur ? f.teslimGunu : undefined,
    });
    if (id) {
      bildir(t("bGundemeEklendi"));
      kapat();
    }
  };
  return (
    <div className="form form-kutu ara-ust-2" data-gundeme-ekle-formu={oneri.id}>
      <div className="satir">
        <label>
          {t("gun")}
          <select value={f.tarih} onChange={(e) => setF({ ...f, tarih: e.target.value })}>
            {stok && <option value="">{t("stokVeProgramlar")}</option>}
            {haftaGunleri(hafta.baslangic).map((g) => (
              <option key={g} value={g}>
                {gunAdi(g, dil)} {tarihYaz(g, dil, "kisa")}
              </option>
            ))}
          </select>
        </label>
        {teslimSorulur && (
          <label>
            {t("teslimGunu")}
            <TarihGirdisi value={f.teslimGunu} min={bugun()} onChange={(e) => setF({ ...f, teslimGunu: e.target.value })} data-ge-teslim-gunu />
          </label>
        )}
        <label>
          {t("dosya")}
          <select value={f.baslikId} onChange={(e) => setF({ ...f, baslikId: e.target.value })} data-ge-dosya>
            <option value="">{t("dosyasiz")}</option>
            {v.basliklar
              .filter((b) => haftanin.has(b.id))
              .map((b) => (
                <option key={b.id} value={b.id}>
                  {b.ad}
                </option>
              ))}
            <option value="yeni">+ {t("yeniDosya")}</option>
          </select>
        </label>
      </div>
      {f.baslikId === "yeni" && (
        <label>
          {t("yeniDosya")}
          <input {...icerikAlani} value={f.yeniBaslik} onChange={(e) => setF({ ...f, yeniBaslik: e.target.value })} placeholder={metin("dosyaIpucu", ciktiDili())} />
        </label>
      )}
      <FormAlt kapat={kapat} kaydet={kaydet} devre={f.baslikId === "yeni" && !f.yeniBaslik.trim()} kaydetMetni={t("gundemeEkle")} />
    </div>
  );
}

export function GelenOneriler({ ben, hafta }: { ben: Kisi; hafta: HaftalikPlan }) {
  const { t } = useDil();
  const v = useVeri();
  /* Perşembe toplantısına giden öneri de yalnız çağrıdan gelmiyor; telefonla ya da ajanstan geleni Planlama burada giriyor. */
  const [elle, setElle] = useState(false);
  const [gorunum, setGorunum] = useOneriGorunumu(ben);
  const [pencere, setPencere] = useState<PencereDurumu>(null);
  // Gündeme ya da Next Day'e giren öneri de listede kalıyor (en sonda, notuyla): ne geldiği ve ne olduğu bir arada.
  const sonda = (o: Oneri) => (oneriYeri(v, o) ? 2 : o.durum === "reddedildi" ? 1 : 0);
  // Yalnız haber önerileri (kullanıcı: tasarımı bozmayan bir süzgeç simgesi); tercih bu ekranda, kayıtta değil.
  const [yalnizHaber, setYalnizHaber] = useState(false);
  const oneriler = v.oneriler
    .filter((o) => haftaninOnerisi(o, hafta) && (!yalnizHaber || o.tur === "haber"))
    .sort((a, b) => sonda(a) - sonda(b) || b.zaman.localeCompare(a.zaman));
  const bekleyen = oneriler.filter((o) => !sonda(o)).length;
  return (
    <Bolum no="★" baslik={t("buHaftayaGelenOneriler")} ek={t("bekleyenSayisi", { n: bekleyen })}>
      {elle ? (
        <div className="ara-ust-2">
          <ElleOneriFormu
            ben={ben}
            hafta={hafta.baslangic}
            hemenMetni={t("kaydetVeGundemeEkle")}
            kapat={() => setElle(false)}
            kaydet={(id, hemen) => {
              setElle(false);
              if (hemen) setPencere({ id, mod: "ekle" });
            }}
          />
        </div>
      ) : (
        <div className="oneri-arac ara-ust-2 ara-alt-2">
          {yapabilir(ben, "oneriGonder") && <EkleDugmesi metin={t("oneriEkle")} onClick={() => setElle(true)} />}
          <span className="bosluk-esnek" />
          <button
            type="button"
            className={`ikon-dugme${yalnizHaber ? " acik" : ""}`}
            aria-pressed={yalnizHaber}
            onClick={() => setYalnizHaber(!yalnizHaber)}
            title={t("hfYalnizHaber")}
            aria-label={t("hfYalnizHaber")}
            data-hf-yalniz-haber
          >
            <Filter size={16} />
          </button>
          <GorunumSecici deger={gorunum} degistir={setGorunum} />
        </div>
      )}
      <OneriListesi
        ben={ben}
        d={v}
        oneriler={oneriler}
        gorunum={gorunum}
        pencere={pencere}
        setPencere={setPencere}
        ekleMetni={t("gundemeEkle")}
        ekleFormu={(o, kapat) => <GundemeEkle ben={ben} hafta={hafta} oneri={o} kapat={kapat} />}
      />
    </Bolum>
  );
}

/*
 * Muhabir hareketleri: haftaya düşen saha görevlendirmeleri. Kayıttan okunur;
 * ekleme ve düzeltme sayfa ve Next Day'le aynı pencerede (kullanıcı: hepsi aynı yeri açsın).
 */
export function MuhabirHareketleri({ hafta }: { hafta: HaftalikPlan }) {
  const { t } = useDil();
  const v = useVeri();
  const ben = useBen();
  const [pencere, setPencere] = useState<Gorevlendirme | "yeni" | null>(null);
  const bit = haftaSonu(hafta.baslangic);
  const liste = v.gorevlendirmeler
    .filter((g) => sahaGorevi(g) && g.baslangic <= bit && g.bitis >= hafta.baslangic && g.durum !== "talep")
    .sort((a, b) => a.baslangic.localeCompare(b.baslangic));
  const duzenler = hareketDuzenleyebilir(ben);
  // Yeni hareketin günü haftanın bugünden sonraki ilk günü: geçmiş güne hareket nadiren giriliyor.
  const gun = bugun() > hafta.baslangic && bugun() <= bit ? bugun() : hafta.baslangic;
  return (
    <Bolum no={1} baslik={t("muhabirHareketleriHafta")} ek={String(liste.length)}>
      {liste.length === 0 ? <Bos kucuk metin={t("kayitYok")} /> : <HareketListesi hareketler={liste} duzenle={duzenler ? setPencere : undefined} />}
      <div className="dugmeler ara-ust-2">
        {duzenler && <EkleDugmesi metin={t("yeniHareket")} onClick={() => setPencere("yeni")} />}
        <a className="dugme dugme-sade dugme-kucuk" href="#/hareketler" data-tum-hareketler>
          {t("tumHareketler")}
        </a>
      </div>
      {pencere && <HareketPenceresi mevcut={pencere === "yeni" ? undefined : pencere} gun={gun} kapat={() => setPencere(null)} />}
    </Bolum>
  );
}

/* --- Haftanın ana dosyaları (أهم ملفات الأسبوع) --- */

const YENI_BASLIK = "__yeni";

/*
 * Ana dosyanın başlığı havuzdaki hazır başlıklardan seçiliyor (önce bu
 * haftanın gündemindeki dosyalar), yoksa yeni başlık yazılıyor ve havuza
 * giriyor. Eski kayıttaki havuzda olmayan başlık yazısıyla "yeni"de gelir.
 */
export function AnaKonuFormu({ ben, hafta, mevcut, sonra, kapat }: { ben: Kisi; hafta: HaftalikPlan; mevcut?: AnaKonu; sonra?: string; kapat: () => void }) {
  const { t } = useDil();
  const v = useVeri();
  const ilk = mevcut?.baslikId ?? (mevcut && v.basliklar.find((b) => b.ad === mevcut.baslik)?.id);
  const [f, setF] = useState({ baslikId: ilk ?? (mevcut ? YENI_BASLIK : ""), yeniBaslik: ilk ? "" : (mevcut?.baslik ?? ""), metin: mevcut?.metin ?? "" });
  const yeni = f.baslikId === YENI_BASLIK;
  // Yalnız bu haftanın dosyaları (haftaya eklenenler, gündemdekiler); hafta boş başlıyor.
  const haftanin = new Set([...haftaninDosyalari(hafta), f.baslikId]);
  const secilebilir = v.basliklar.filter((b) => haftanin.has(b.id));
  // Bu haftanın ana dosyası olan başlık ikinci kez seçilmesin (kendisi hariç).
  const kullanilan = new Set(hafta.anaKonular.filter((a) => a.id !== mevcut?.id).map((a) => a.baslikId));
  const secenek = (b: { id: string; ad: string }) => (
    <option key={b.id} value={b.id} disabled={kullanilan.has(b.id)}>
      {b.ad}
    </option>
  );
  const kaydet = () =>
    anaKonuKaydet(ben, hafta.id, { id: mevcut?.id, ...(yeni ? { yeniBaslik: f.yeniBaslik } : { baslikId: f.baslikId }), metin: f.metin }, sonra) && kapat();
  return (
    <div className="form form-kutu ara-ust-2" data-ana-konu-formu>
      <label>
        {t("dosyaBasligi")}
        <select value={f.baslikId} onChange={(e) => setF({ ...f, baslikId: e.target.value })} data-ana-konu-baslik>
          <option value="" disabled>
            {t("seciniz")}
          </option>
          {secilebilir.length > 0 && <optgroup label={t("buHaftaninDosyalari")}>{secilebilir.map(secenek)}</optgroup>}
          {yapabilir(ben, "baslikYonet") && <option value={YENI_BASLIK}>+ {t("yeniBaslik")}</option>}
        </select>
      </label>
      {yeni && (
        <label>
          {t("yeniBaslik")}
          <input {...icerikAlani} value={f.yeniBaslik} onChange={(e) => setF({ ...f, yeniBaslik: e.target.value })} placeholder={metin("anaDosyaIpucu", ciktiDili())} data-ana-konu-yeni />
        </label>
      )}
      <label>
        {t("durumOzeti")}
        <textarea {...icerikAlani} rows={4} value={f.metin} onChange={(e) => setF({ ...f, metin: e.target.value })} />
      </label>
      <YzKisalt metin={f.metin} degistir={(m) => setF((x) => ({ ...x, metin: m }))} />
      {/* Durum özeti çoğu zaman dosyanın son gelişmeleri: yapay zeka arayıp yazıyor, producer düzeltip kaydediyor. */}
      <YzSonGelismeler
        baslik={yeni ? f.yeniBaslik : (v.basliklar.find((b) => b.id === f.baslikId)?.ad ?? "")}
        baslikId={yeni ? undefined : f.baslikId}
        ekleMetni={t("yzFormaYaz")}
        ekle={(s) => setF((x) => ({ ...x, metin: s.metin }))}
      />
      <FormAlt kapat={kapat} kaydet={kaydet} devre={yeni ? !f.yeniBaslik.trim() : !f.baslikId} />
    </div>
  );
}

export function AnaDosyalar({ ben, hafta }: { ben: Kisi; hafta: HaftalikPlan }) {
  const { t } = useDil();
  const [form, setForm] = useState<string | null>(null);
  const duzenler = haftalikDuzenler(ben, hafta);
  return (
    <Bolum no={2} baslik={t("haftaninAnaDosyalari")} ek={String(hafta.anaKonular.length)}>
      {hafta.anaKonular.length === 0 && <Bos kucuk metin={t("kayitYok")} />}
      {hafta.anaKonular.map((a, i) =>
        form === a.id ? (
          <AnaKonuFormu key={a.id} ben={ben} hafta={hafta} mevcut={a} kapat={() => setForm(null)} />
        ) : (
          <div key={a.id} {...haftaSuruklenir("ana", a.id, duzenler)} className="kayit">
            <div className="kayit-bas">
              <div>
                <b>
                  <Icerik blok className="ana-dosya-basligi">
                    {a.baslik}
                  </Icerik>
                </b>
                <Icerik blok className="kayit-metin">
                  <BicimliMetin metin={a.metin} />
                </Icerik>
              </div>
              {duzenler && (
                <div className="islemler">
                  <IkonDugme ikon={<ArrowUp size={15} />} etiket={t("yukari")} onClick={() => i > 0 && anaKonuTasi(ben, hafta.id, a.id, -1)} />
                  <IkonDugme ikon={<ArrowDown size={15} />} etiket={t("asagi")} onClick={() => anaKonuTasi(ben, hafta.id, a.id, 1)} />
                  <IkonDugme ikon={<Pencil size={15} />} etiket={t("duzenle")} onClick={() => setForm(a.id)} />
                  <YzKisaltSerit metin={a.metin} kaydet={(m) => anaKonuKaydet(ben, hafta.id, { id: a.id, metin: m })} />
                  <IkonDugme ikon={<Trash2 size={15} />} etiket={t("sil")} ton="kotu-yazi" onClick={() => confirm(t("silinsinMi")) && anaKonuSil(ben, hafta.id, a.id)} />
                </div>
              )}
            </div>
          </div>
        ),
      )}
      {duzenler &&
        (form === "" ? (
          <AnaKonuFormu ben={ben} hafta={hafta} kapat={() => setForm(null)} />
        ) : (
          <div className="ara-ust-2">
            <EkleDugmesi metin={t("anaDosyaEkle")} onClick={() => setForm("")} />
          </div>
        ))}
    </Bolum>
  );
}

/* --- Gün gün gündem: her gün dosyalara göre gruplu --- */

/** Kalemleri dosyalarına göre grupluyor; sıra dosyanın o gün ilk geçtiği yer. */
const dosyalaraGore = (kalemler: HaftalikKalem[]) => {
  const gruplar = new Map<string, HaftalikKalem[]>();
  for (const k of kalemler) gruplar.set(k.baslikId ?? "", [...(gruplar.get(k.baslikId ?? "") ?? []), k]);
  return [...gruplar.entries()];
};

/*
 * Dosyanın altına ek paket (kullanıcı: bir dosyaya istediği kadar PKG eklemek
 * istiyordu): her kalem tek paket taşıdığı için aynı gün ve dosyada yeni kalem,
 * Strap önde, metin isteğe bağlı; her paket kendi kararını alır, ayrı paket doğar.
 */
function DosyaGruplari({ ben, hafta, kalemler, tarih, ozel }: { ben: Kisi; hafta: HaftalikPlan; kalemler: HaftalikKalem[]; tarih: string; ozel?: ReactNode }) {
  // Kalemi olmayan ama muhabiri ya da LIVE'ı girilmiş dosya da görünür (Next Day'in boş başlığı gibi).
  const gruplar = dosyalaraGore(kalemler);
  for (const x of hafta.dosyaBilgileri ?? []) if (x.tarih === tarih && !gruplar.some(([b]) => b === x.baslikId)) gruplar.push([x.baslikId, []]);
  // Yalnız nafizesi olan dosya da açılır: nafize dosyanın altında.
  for (const n of gunNafizeleri(hafta, tarih)) if (n.baslikId && !gruplar.some(([b]) => b === n.baslikId)) gruplar.push([n.baslikId, []]);
  return (
    <>
      {/* Özel yayın dosyalardan sonra, dosyasızlardan (متابعات) önce (kullanıcı). */}
      {gruplar.filter(([b]) => b).map(([baslikId, liste]) => (
        <DosyaGrubu key={baslikId} ben={ben} hafta={hafta} tarih={tarih} baslikId={baslikId} liste={liste} />
      ))}
      {ozel}
      {gruplar.filter(([b]) => !b).map(([baslikId, liste]) => (
        <DosyaGrubu key="-" ben={ben} hafta={hafta} tarih={tarih} baslikId={baslikId} liste={liste} />
      ))}
    </>
  );
}

/*
 * Günün dosyası Next Day'in başlığı gibi (kullanıcı: birebir aynı yetenek, Weekly'nin tasarımı
 * kalsın): başlıkta araçlar (gelen öneriler, öneri ve takiplerden al, muhabir, canlı, nafize, son
 * gelişmeler, başka dosyaya kat), kalemlerin altında dosyanın muhabirleri ve LIVE, hızlı ekleme
 * satırı ve "Bu dosyaya PKG ekle" (her kalem tek paket: aynı gün ve dosyada yeni kalem).
 */
function DosyaGrubu({ ben, hafta, tarih, baslikId, liste }: { ben: Kisi; hafta: HaftalikPlan; tarih: string; baslikId: string; liste: HaftalikKalem[] }) {
  const { t } = useDil();
  const v = useVeri();
  const [form, setForm] = useState<"" | "kalem" | "pkg" | "gelisme">("");
  // Gelişmenin "PKG ekle"si: yeni paket o gelişmeye bağlı (Next Day'deki gibi).
  const [pkgGelismesi, setPkgGelismesi] = useState("");
  const duzenler = haftalikDuzenler(ben, hafta);
  const [ac, pencere] = useDosyaPenceresi(ben, hafta, tarih, baslikId);
  const son = liste[liste.length - 1]?.id;
  // Dosya Next Day'in başlığı gibi (kullanıcı): gelişme, altında paketleri; bağsız paketler PKG bölümünde.
  // Klasik kartta eski birleşik kalem (gelişme ve kendi PKG'si tek kart) PKG bölümünde kalır; kendisine
  // PKG bağlanınca gelişme grubunda, bağlı PKG'leriyle (iki yerde aynı kart olmasın).
  const duzen = dosyaDuzeni(liste);
  const gruplar = duzen.gruplar.filter((g) => !kalemPaketli(g.gelisme) || g.paketler.length);
  const bagsiz = duzen.bagsiz.filter((k) => !gruplar.some((g) => g.gelisme.id === k.id));
  // Eski birleşik kalemde de (kullanıcı): PKG bölümündeki kartının altında, bağlanan PKG ile kalem gruba geçer.
  const pkgEkle = (gelisme: HaftalikKalem) =>
    duzenler &&
    !kalemKilitli(hafta, gelisme) && (
      <button
        type="button"
        className="baglanti-dugme gelisme-pkg-ekle"
        onClick={() => {
          setPkgGelismesi(gelisme.id);
          setForm("pkg");
        }}
        data-gelisme-pkg-ekle={gelisme.id}
      >
        <Plus size={14} /> {t("gelismeyePkgEkle")}
      </button>
    );
  return (
    <div className="dosya-grubu" {...hfYer(tarih, baslikId)}>
      <div className="alan-etiket dosya-basi" {...haftaSuruklenir("dosya", `${tarih}|${baslikId}`, !!baslikId && duzenler)}>
        {baslikId ? <Icerik>{v.basliklar.find((b) => b.id === baslikId)?.ad}</Icerik> : t("dosyasiz")}
        {baslikId && duzenler && (
          // Alttaki düğme uzun dosyada gözden kaçıyordu (kullanıcı: başlığa birden çok paket); simge satırında da.
          <DosyaAraclari ben={ben} hafta={hafta} tarih={tarih} baslikId={baslikId} ac={ac} pkg={() => setForm("pkg")} />
        )}
      </div>
      {/* Next Day'in başlığı gibi (kullanıcı: başlık tek paketin işi gibi görünüyordu): gelişmeler, başlığın muhabirleri, sonra paketler. */}
      {baslikId
        ? gruplar.map(({ gelisme, paketler }) => (
            <div key={gelisme.id} className="gelisme-grubu" data-hf-gelisme-grubu={gelisme.id}>
              <KalemKarti ben={ben} hafta={hafta} kalem={gelisme} />
              {paketler
                .filter((x) => x.id !== gelisme.id)
                .map((x) => (
                  <div key={x.id} className="gelisme-pkg" data-hf-gelisme-pkg={gelisme.id}>
                    <KalemKarti ben={ben} hafta={hafta} kalem={x} />
                  </div>
                ))}
              {pkgEkle(gelisme)}
            </div>
          ))
        : liste.map((k) => <KalemKarti key={k.id} ben={ben} hafta={hafta} kalem={k} />)}
      {baslikId && <GunCanliNafize h={hafta} tarih={tarih} klasik dosya={baslikId} />}
      {baslikId && <DosyaBilgisi hafta={hafta} tarih={tarih} baslikId={baslikId} />}
      {baslikId &&
        pkgGruplari(bagsiz.map((k) => ({ k, durum: k.karar === "kabul" ? "onaylandi" : "taslak" }))).map(([ad, grup]) => (
          <Fragment key={ad}>
            <div className="alt-baslik ara-ust" data-pkg-grubu={ad}>
              <bdi>{ad}</bdi>
            </div>
            {grup.map(({ k }) => (
              <Fragment key={k.id}>
                <KalemKarti ben={ben} hafta={hafta} kalem={k} />
                {gelismeKalemi(k) && pkgEkle(k)}
              </Fragment>
            ))}
          </Fragment>
        ))}
      {/* Dosyasız grupta da (kullanıcı: başlığın altına metinsiz başka paket eklenemiyordu). */}
      {duzenler &&
        (form ? (
          <KalemFormu
            ben={ben}
            hafta={hafta}
            tarih={tarih}
            dosya={baslikId || undefined}
            sonra={son}
            pkg={form === "pkg"}
            gelisme={form === "gelisme"}
            gelismeKalemId={form === "pkg" ? pkgGelismesi || undefined : undefined}
            kapat={() => {
              setForm("");
              setPkgGelismesi("");
            }}
          />
        ) : (
          <>
            <HizliKalem ben={ben} hafta={hafta} tarih={tarih} baslikId={baslikId} sonra={son} kalemAc={(pkg) => setForm(pkg ? "pkg" : baslikId ? "gelisme" : "kalem")} ac={ac} />
            <div className="ara-ust ekle-satiri">
              {baslikId && (
                <span data-dosya-gelisme-ekle>
                  <EkleDugmesi metin={t("gelismeEkle")} onClick={() => setForm("gelisme")} />
                </span>
              )}
              <span data-dosya-pkg-ekle>
                <EkleDugmesi metin={t("dosyayaPkgEkle")} onClick={() => setForm("pkg")} />
              </span>
            </div>
          </>
        ))}
      {pencere}
    </div>
  );
}


/*
 * O güne düşen özel yayın, متابعات'tan önce (kullanıcı: belgenin kâğıt biçimiyle kartların arasında bağımsız
 * duruyordu): öbür dosyalar gibi başlık satırı (yayının adı, yayının sayfasına bağlantı) ve kart; salt okunur.
 */
export function GunOzelKutusu({ tarih }: { tarih: string }) {
  const { t } = useDil();
  const v = useVeri();
  return (
    <>
      {gunOzelYayinlari(v, tarih).map((o) => (
        <div key={o.id} className="dosya-grubu" data-gun-ozel-kutu={o.id}>
          <div className="alan-etiket dosya-basi">
            <Icerik>{o.ad}</Icerik>
            {/* Öbür dosyaların başlık simgeleriyle aynı (dosya-araclari, IkonDugme). */}
            <span className="dosya-araclari">
              <IkonDugme ikon={<Tv size={15} />} etiket={t("ozelYayiniAc")} onClick={() => (location.hash = `#/ozel/${o.id}`)} />
            </span>
          </div>
          <div className="kayit">
            <Icerik blok>
              <GunOzelIcerikleri tarih={tarih} ozelId={o.id} klasik />
            </Icerik>
          </div>
        </div>
      ))}
    </>
  );
}

function GunlukGundem({ ben, hafta }: { ben: Kisi; hafta: HaftalikPlan }) {
  const { t, dil } = useDil();
  const [form, setForm] = useState<string | null>(null);
  const duzenler = haftalikDuzenler(ben, hafta);
  const gunlu = hafta.kalemler.filter((k) => k.tarih);
  const v = useVeri();
  return (
    <Bolum no={3} baslik={t("gunlukGundem")} ek={t("kalemSayisi", { n: gunlu.length })}>
      {haftaGunleri(hafta.baslangic).map((g, i) => {
        const kalemler = gunlu.filter((k) => k.tarih === g);
        return (
          // Günler sırayla iki tonda (kullanıcı: uzun planda hangi dosyanın hangi günde olduğu ayırt edilsin); belgede yok.
          <section key={g} className={`gun-blogu${i % 2 ? " gun-ton" : ""}`} {...hfYer(g)}>
            <h3>
              {gunAdi(g, dil)} <span>{tarihYaz(g, dil, "uzun")}</span>
            </h3>
            {kalemler.length === 0 && !gunCanlilari(hafta, g).length && !gunNafizeleri(hafta, g).length && !gunOzelYayinlari(v, g).length && !form?.startsWith(g) && <p className="bos-kucuk">{t("buGunKalemYok")}</p>}
            <DosyaGruplari ben={ben} hafta={hafta} kalemler={kalemler} tarih={g} ozel={<GunOzelKutusu tarih={g} />} />
            <GunCanliNafize h={hafta} tarih={g} klasik />
            {duzenler &&
              (form === g || form === g + "|pkg" ? (
                <KalemFormu ben={ben} hafta={hafta} tarih={g} pkg={form !== g} kapat={() => setForm(null)} />
              ) : (
                <div className="ara-ust ekle-yanyana">
                  <EkleDugmesi metin={t("kalemEkle")} onClick={() => setForm(g)} />
                  <span data-gun-pkg-ekle={g}>
                    <EkleDugmesi metin={t("pkgEkle")} onClick={() => setForm(g + "|pkg")} />
                  </span>
                  <GunEkleDugmeleri h={hafta} tarih={g} />
                </div>
              ))}
          </section>
        );
      })}
    </Bolum>
  );
}


