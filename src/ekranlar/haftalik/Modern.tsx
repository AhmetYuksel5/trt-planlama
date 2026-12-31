import { GelismeYuzuFormu, gorevGelismesiKaydet, kalemGelismesiYaz } from "./GelismeYuzu";
import { gelismesiAyri } from "../../haftalik";
import { GelismeBagDugmesi } from "../nextday/Kutular";
import { ct } from "../../cikti";
import { ExternalLink, CalendarRange, ChevronDown, History, Lightbulb, MessageSquare, NotebookPen, Pencil, Plane, Plus, Trash2, Tv, X } from "lucide-react";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Icerik, TbcliSatir, Pencere } from "../../bilesenler/Parcalar";
import { BicimEki, KararRozeti, dosyaDuzeni, kalemPaketli, kalemPkgEtiketi, kalemStrapYazisi } from "../../bilesenler/Haftalik";
import { HareketGecmisi } from "../../bilesenler/Hareket";
import { ToplantiNotlari } from "./Toplanti";
import { gunAdi, kisaGunAdi, tarihYaz, useDil } from "../../dil";
import { haftaCanliNafizeSil, kalemSil } from "../../eylemler";
import { bicimEki, kisiAr, muhabirYeri, satir, sehirAr } from "../../etiketler";
import { kalemBicimEki, gundemde, haftaGunleri, kararAlir, haftaSonu, kalemKilitli, kalemPaketParcalari, kalemYapimTbc } from "../../haftalik";
import { baslikBul, kisiBul, sahaGorevi, useVeri, type HaftaCanli, type HaftaNafize, type HaftalikKalem, type HaftalikPlan, type Kisi } from "../../veri";
import { haftalikDuzenler, kararVerebilir, toplantiNotuGorur, yapabilir } from "../../yetki";
import { nafizeGorunumu, nafizeSatirlari } from "../nextday/Nafize";
import { AcikPencere, gunCanlilari, gunNafizeleri, type Acik as CnAcik } from "./CanliNafize";
import { useDosyaPenceresi } from "./Dosya";
import { KalemPostaDugmesi, postaliyiBirakir } from "./Takdir";
import { GelismeCikar, KalemFormu, KararNotlari, KararNotuFormu, KararSecici, gelismeCikarabilir, kalemBagDuzeni, notAdi, yerOlay } from "./Kalem";
import { AnaDosyalar, GelenOneriler, GundemeEkle, MuhabirHareketleri, OzelYayinBolumu, TakvimdenBolumu } from "./Plan";
import { gorevliMuhabirYeri, dosyaGorevPaketleri, gorevGelismeleri, masaDosyalariylaSirala, type GorevGelismesi } from "../../haftaMasa";
import { GorevGelismeMetni, MasaPaketMetni, gorevGelismeYeri } from "./GunMasa";
import { dosyaMasasi } from "../../masaDosyasi";
import { gunOzelGruplari, gunOzelNafizeleri, gunOzelPaketleri, gunOzelPaketYeri, gunOzelYayinlari } from "../belge/HaftalikBelge";
import { OzelNafizeKaydi, OzelScheduleSatirlari } from "../OzelCikti";
import { ozelEkipMuhabirleri, ozelEkipSatirlari, ozelMuhabirSatiri } from "../OzelEkip";
import { NafizeBilgileri } from "../nextday/Nafize";
import { ozelGunPlani, ozelGunProgrami } from "../../ozel";
import { paketMuhabirYeri } from "../../etiketler";
import { haftaSurukleKabi, haftaSuruklenir, hfYer } from "./haftaSurukle";
import { BolumAcik } from "../nextday/Bolumler";
import { useTelefon } from "../takvim/ortak";
import { OneriyiAc } from "../oneri/OneriyiAc";
import { AyliktanBolumu, AyligiAc } from "./Ayliktan";
import { haftaninOnerisi, oneriYeri } from "../../oneriPlanlari";

/*
 * Weekly'nin "Modern" tasarım dilindeki gövdesi (kullanıcı: özel yayın sayfasının dili; önce bu başlıkla
 * denensin, öbür yerler bugünkü gibi). Planın amacı: dosya dosya gelişme, onu takip eden muhabir(ler),
 * varsa paket, canlı ve nafize; toplantıda karar ve not. Üstte haftanın yan bilgileri kutucuk (pencerede
 * açılır), solda gün seçimi (Tüm hafta: önce haftanın ana dosyaları, sonra günler), ortada dosya kartı:
 * sağda dosyanın adı, ortada alt alta yalnız dolu satırlar, solda satırın işlevleri ve kendi "+"sı.
 * İşlevler mevcut formlar ve eylemler; yalnız yerleşim yeni.
 */

type Kutu = "oneri" | "hareket" | "takvim" | "ozel" | "not" | "gecmis";

/*
 * Telefon düzeni (kullanıcı: Modern'in mobili kullanışsızdı; iki tasarımcının ortak bulguları): satırın
 * işlevleri yalnız dokunulan satırda (bütün sayfada tek "etkin" satır), Tüm hafta'da kart kapalı gelir
 * (ad ve özet; dokununca açılır), gün seçiliyken açık. Masaüstünde hepsi açık, düğmeler her satırda.
 */
const MhBaglam = createContext<{ telefon: boolean; kapali: boolean; etkin: string | null; setEtkin: (x: string | null) => void }>({
  telefon: false,
  kapali: false,
  etkin: null,
  setEtkin: () => undefined,
});

export function ModernHaftalik({ ben, hafta }: { ben: Kisi; hafta: HaftalikPlan }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const telefon = useTelefon();
  const [gun, setGun] = useState<string>("");
  const [kutu, setKutu] = useState<Kutu | null>(null);
  const [etkin, setEtkin] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const icerikRef = useRef<HTMLDivElement>(null);
  // Açılan öneri paneli ekranın dışında kalmasın (telefonda bir ekran aşağıda açılıyordu).
  useEffect(() => {
    if (kutu === "oneri") panelRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [kutu]);
  // Telefonda gün değişince içeriğin başına: şerit sabit, içerik onun altından başlasın.
  const ilkGun = useRef(true);
  useEffect(() => {
    if (ilkGun.current) return void (ilkGun.current = false);
    if (telefon) icerikRef.current?.scrollIntoView({ block: "start" });
  }, [gun]); // eslint-disable-line react-hooks/exhaustive-deps
  // Sürüklenip bir güne ya da dosyaya bırakılan öneri: "Gündeme ekle" o yerle açılır (bugünkü plan ekranındaki gibi).
  const [birakilan, setBirakilan] = useState<{ oneriId: string; tarih: string; baslikId?: string } | null>(null);
  const birakilanOneri = birakilan ? v.oneriler.find((o) => o.id === birakilan.oneriId) : undefined;
  const duzenler = haftalikDuzenler(ben, hafta);
  const gunler = haftaGunleri(hafta.baslangic);
  const gundem = hafta.kalemler.filter((k) => gundemde(k) && !!k.tarih);
  // Kutucuğun sayısı (telefonda tek sıra çipte de okunsun): haftanın hareketleri, bekleyen öneri, toplantı notu.
  // Muhabir takipleri kutucuğu yok: başlıktaki "Takip" düğmesi aynı pencereyi açıyor (kullanıcı: o kalsın).
  const bit = haftaSonu(hafta.baslangic);
  const sayilar: Partial<Record<Kutu, number>> = {
    hareket: v.gorevlendirmeler.filter((g) => sahaGorevi(g) && g.baslangic <= bit && g.bitis >= hafta.baslangic && g.durum !== "talep").length,
    oneri: v.oneriler.filter((o) => haftaninOnerisi(o, hafta) && !oneriYeri(v, o) && o.durum !== "reddedildi").length,
    not: (v.toplantiNotlari ?? []).filter((n) => n.planId === hafta.id).length,
  };
  const kutular: { id: Kutu; ad: string; ek?: string; ikon: ReactNode; var: boolean }[] = [
    { id: "hareket", ad: t("muhabirHareketleriHafta"), ikon: <Plane size={18} />, var: true },
    { id: "oneri", ad: t("buHaftayaGelenOneriler"), ikon: <Lightbulb size={18} />, var: duzenler && yapabilir(ben, "oneriDegerlendir") },
    { id: "takvim", ad: t("takvimdenHafta"), ikon: <CalendarRange size={18} />, var: true },
    { id: "ozel", ad: t("ozel"), ikon: <Tv size={18} />, var: true },
    { id: "not", ad: t("toplantiNotlari"), ikon: <NotebookPen size={18} />, var: toplantiNotuGorur(ben) },
    { id: "gecmis", ad: t("hareketGecmisi"), ikon: <History size={18} />, var: true },
  ];
  const kutuIcerigi = (k: Kutu): ReactNode =>
    k === "hareket" ? (
      <MuhabirHareketleri hafta={hafta} />
    ) : k === "oneri" ? (
      <GelenOneriler ben={ben} hafta={hafta} />
    ) : k === "takvim" ? (
      <>
        <AyliktanBolumu ben={ben} hafta={hafta} ekleyebilir={duzenler} />
        <TakvimdenBolumu ben={ben} hafta={hafta} ekleyebilir={duzenler} />
      </>
    ) : k === "ozel" ? (
      <OzelYayinBolumu hafta={hafta} />
    ) : k === "not" ? (
      <ToplantiNotlari ben={ben} planId={hafta.id} kartsiz />
    ) : (
      <HareketGecmisi hareketler={v.hareketler.filter((h) => h.haftaId === hafta.id)} d={v} />
    );
  const gosterilen = gun ? [gun] : gunler;
  return (
    <div className="mh" data-modern-haftalik>
      <div className="mh-kutular" data-mh-kutular>
        {kutular
          .filter((k) => k.var)
          .map((k) => (
            <button key={k.id} type="button" className="mh-kutu" onClick={() => setKutu(kutu === k.id ? null : k.id)} aria-pressed={kutu === k.id} data-mh-kutu={k.id}>
              <span className="mh-kutu-ikon">{k.ikon}</span>
              <b>{k.ad}</b>
              {!!sayilar[k.id] && <em className="mh-kutu-say">{sayilar[k.id]}</em>}
            </button>
          ))}
      </div>
      {kutu && kutu !== "oneri" && (
        <Pencere genis baslik={kutular.find((k) => k.id === kutu)?.ad ?? ""} kapat={() => setKutu(null)}>
          <div className="mh-pencere">
            <BolumAcik.Provider value={true}>{kutuIcerigi(kutu)}</BolumAcik.Provider>
          </div>
        </Pencere>
      )}
      {birakilanOneri && birakilan && (
        <Pencere baslik={t("gundemeEkle")} kapat={() => setBirakilan(null)}>
          <GundemeEkle ben={ben} hafta={hafta} oneri={birakilanOneri} yer={{ tarih: birakilan.tarih, baslikId: birakilan.baslikId }} kapat={() => setBirakilan(null)} />
        </Pencere>
      )}
      {/* Sürükle-bırak (haftaSurukle.ts, kullanıcı: modern görünümde de): kalem başka kalemin yerine, başka dosyaya ya da
          güne; dosya adından tutunca dosya bütünüyle; ana dosyalar kendi aralarında; öneri kartı güne ya da dosyaya. */}
      <div className="mh-govde" {...(duzenler ? haftaSurukleKabi(ben, hafta, yapabilir(ben, "oneriDegerlendir") ? (oneriId, tarih, baslikId) => setBirakilan({ oneriId, tarih, baslikId }) : undefined) : {})}>
        <nav className="mh-gunler" aria-label={t("gun")} data-mh-gunler>
          <button type="button" className={`mh-gun${gun ? "" : " secili"}`} onClick={() => setGun("")} aria-pressed={!gun} data-mh-gun="">
            <span className="mh-gun-uzun">
              {t("mhTumHafta")}
              <small>{tarihYaz(gunler[0], dil, "kisa")} – {tarihYaz(gunler[6], dil, "kisa")}</small>
            </span>
            {/* Telefonda tek satıra sığan kısa hali (sabit şerit; kullanıcı: gün seçimi kaydırınca kayboluyordu). */}
            <span className="mh-gun-kisa">{t("mhTumu")}</span>
            <span className="mh-say">{gundem.length}</span>
          </button>
          {gunler.map((g) => (
            <button key={g} type="button" className={`mh-gun${gun === g ? " secili" : ""}`} onClick={() => setGun(g)} aria-pressed={gun === g} data-mh-gun={g}>
              <span className="mh-gun-uzun">
                {gunAdi(g, dil)}
                <small>{tarihYaz(g, dil, "kisa")}</small>
              </span>
              <span className="mh-gun-kisa">
                {kisaGunAdi(g, dil)}
                <b>{+g.slice(8)}</b>
              </span>
              <span className="mh-say">{gundem.filter((k) => k.tarih === g).length}</span>
            </button>
          ))}
        </nav>
        <div className="mh-icerik" ref={icerikRef}>
          {/* Gelen öneriler pencerede değil sayfada (açılır panel): kart güne ya da dosyaya sürüklenebilsin. */}
          {kutu === "oneri" && (
            <div className="mh-panel" data-mh-panel="oneri" ref={panelRef}>
              <button type="button" className="mh-panel-kapat" onClick={() => setKutu(null)} aria-label={t("kapat")} title={t("kapat")}>
                <X size={16} />
              </button>
              <BolumAcik.Provider value={true}>{kutuIcerigi("oneri")}</BolumAcik.Provider>
            </div>
          )}
          {/* Tüm hafta: önce haftanın ana dosyaları, sonra günler (kullanıcı). */}
          {!gun && <AnaDosyalar ben={ben} hafta={hafta} />}
          <MhBaglam.Provider value={{ telefon, kapali: telefon && !gun, etkin, setEtkin }}>
            {gosterilen.map((g) => (
              <MhGun key={g} ben={ben} hafta={hafta} tarih={g} />
            ))}
          </MhBaglam.Provider>
        </div>
      </div>
    </div>
  );
}

function MhGun({ ben, hafta, tarih }: { ben: Kisi; hafta: HaftalikPlan; tarih: string }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const [yeni, setYeni] = useState(false);
  const duzenler = haftalikDuzenler(ben, hafta);
  const kalemler = hafta.kalemler.filter((k) => gundemde(k) && k.tarih === tarih);
  // Dosyalar kalemlerin sırasıyla; dosyası olmayanlar (متابعات) en sonda.
  const dosyalar = [...new Set(kalemler.map((k) => k.baslikId ?? ""))];
  // Kalemi olmayan ama nafizesi ya da canlısı olan dosya da kart olur.
  for (const x of [...gunNafizeleri(hafta, tarih), ...gunCanlilari(hafta, tarih)]) if (x.baslikId && !dosyalar.includes(x.baslikId)) dosyalar.unshift(x.baslikId);
  // Ekonomi ve Spor öbür dosyalardan sonra, yalnız görevli paketi olan da (haftaMasa.ts).
  const sirali = [...masaDosyalariylaSirala(v, hafta, tarih, dosyalar.filter(Boolean)), ...(dosyalar.includes("") ? [""] : [])];
  const dosyasizCanli = gunCanlilari(hafta, tarih).filter((c) => !c.baslikId);
  const dosyasizNafize = gunNafizeleri(hafta, tarih).filter((n) => !n.baslikId);
  return (
    <section className="mh-gun-blok" data-hf-gun={tarih}>
      <h3 className="mh-gun-bas">
        {gunAdi(tarih, dil)} <span>{tarihYaz(tarih, dil, "uzun")}</span>
      </h3>
      {gunOzelYayinlari(v, tarih).map((o) => (
        <MhOzel key={o.id} ozelId={o.id} tarih={tarih} />
      ))}
      {sirali.map((b) => (
        <MhDosya key={b || "_"} ben={ben} hafta={hafta} tarih={tarih} baslikId={b} kalemler={kalemler.filter((k) => (k.baslikId ?? "") === b)} />
      ))}
      {(dosyasizCanli.length > 0 || dosyasizNafize.length > 0) && (
        <MhDosya ben={ben} hafta={hafta} tarih={tarih} baslikId="" kalemler={[]} canlilar={dosyasizCanli} nafizeler={dosyasizNafize} />
      )}
      {duzenler &&
        (yeni ? (
          <KalemFormu ben={ben} hafta={hafta} tarih={tarih} kapat={() => setYeni(false)} />
        ) : (
          <button type="button" className="mh-dosya-ekle" onClick={() => setYeni(true)} data-mh-dosya-ekle={tarih}>
            <Plus size={15} /> {t("mhDosyaEkle")}
          </button>
        ))}
    </section>
  );
}

type Form = { tur: "gelisme" } | { tur: "pkg"; gelisme?: string } | { tur: "duzen"; kalem: HaftalikKalem } | { tur: "gelismeYuzu"; kalem: HaftalikKalem } | { tur: "gorevGelisme"; g: GorevGelismesi } | { tur: "not"; kalem: HaftalikKalem } | null;

function MhDosya({
  ben,
  hafta,
  tarih,
  baslikId,
  kalemler,
  canlilar,
  nafizeler,
}: {
  ben: Kisi;
  hafta: HaftalikPlan;
  tarih: string;
  baslikId: string;
  kalemler: HaftalikKalem[];
  canlilar?: HaftaCanli[];
  nafizeler?: HaftaNafize[];
}) {
  const { t } = useDil();
  const v = useVeri();
  const { telefon, kapali, etkin, setEtkin } = useContext(MhBaglam);
  const [form, setForm] = useState<Form>(null);
  const [cn, setCn] = useState<CnAcik>();
  const kartAnahtari = `${tarih}|${baslikId}`;
  // Tüm hafta'da telefonda kart kapalı (ad ve özet), gün seçiliyken açık; dokununca değişir.
  const [acik, setAcik] = useState(!kapali);
  useEffect(() => setAcik(!kapali), [kapali]);
  const kartRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  // Açılan form görünsün (telefonda bir ekran aşağıda açılıyordu); kapanınca kartın kendisine dönülür.
  const oncekiForm = useRef<Form>(null);
  useEffect(() => {
    if (form) formRef.current?.scrollIntoView({ block: telefon ? "start" : "nearest", behavior: "smooth" });
    else if (oncekiForm.current) kartRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    oncekiForm.current = form;
  }, [form]); // eslint-disable-line react-hooks/exhaustive-deps
  const [acDosya, dosyaPenceresi] = useDosyaPenceresi(ben, hafta, tarih, baslikId);
  const duzenler = haftalikDuzenler(ben, hafta);
  const karar = kararVerebilir(ben, hafta);
  const ad = baslikId ? (baslikBul(v, baslikId)?.ad ?? "") : ct("متابعات");
  // Bağlı PKG'ler gelişmelerinin sırasıyla, bağsızlar sonda (Next Day başlık modülü gibi).
  const { gruplar, bagsiz } = dosyaDuzeni(kalemler);
  const gelismeler = gruplar.map((g) => g.gelisme);
  const paketler = gruplar.flatMap((g) => g.paketler).concat(bagsiz);

  const nf = nafizeler ?? gunNafizeleri(hafta, tarih).filter((n) => n.baslikId === baslikId);
  const cl = canlilar ?? gunCanlilari(hafta, tarih).filter((c) => !!baslikId && c.baslikId === baslikId);
  // Muhabir satırı: dosyanın muhabirleri ve gelişmelerin muhabirleri bir arada (aynı kişi bir kez), "YER / ad".
  const dosyaBilgisi = baslikId ? hafta.dosyaBilgileri?.find((d) => d.baslikId === baslikId && d.tarih === tarih) : undefined;
  const muhabirler: { kisiId: string; yer?: string }[] = [];
  for (const m of dosyaBilgisi?.muhabirler ?? []) if (!muhabirler.some((x) => x.kisiId === m.kisiId)) muhabirler.push({ kisiId: m.kisiId, yer: m.yer });
  for (const k of gelismeler) for (const id of k.muhabirler) if (!muhabirler.some((x) => x.kisiId === id)) muhabirler.push({ kisiId: id, yer: k.muhabirYerleri?.[id] });
  const gorevli = dosyaGorevPaketleri(v, hafta, tarih, baslikId);
  const gorevGelisme = gorevGelismeleri(v, hafta, tarih, baslikId, gorevli);
  for (const p of gorevli) if (p.muhabirId && !muhabirler.some((x) => x.kisiId === p.muhabirId)) muhabirler.push({ kisiId: p.muhabirId, yer: gorevliMuhabirYeri(gorevli, p.muhabirId) });
  const muhabirTbc = !muhabirler.length && (!!dosyaBilgisi?.muhabirTbc || gelismeler.some((k) => k.muhabirTbc));
  const muhabirVar = !!baslikId && (muhabirler.length > 0 || muhabirTbc);
  const son = kalemler[kalemler.length - 1]?.id;
  const ikon = (i: ReactNode, etiket: string, onClick: () => void, veri?: string) => (
    <button type="button" className="mh-ib" title={etiket} aria-label={etiket} onClick={onClick} {...(veri ? { [veri]: "" } : {})}>
      {i}
    </button>
  );
  const arti = (etiket: string, onClick: () => void, veri: string) => (
    <button type="button" className="mh-ib mh-arti" title={etiket} aria-label={etiket} onClick={onClick} {...{ [veri]: baslikId }}>
      <Plus size={16} />
    </button>
  );
  const kalemIslem = (k: HaftalikKalem, ekle?: ReactNode, yuz?: "gelisme") =>
    // Gelişme: kararı yok, notu ve "Plandan çıkar"ı var; karar verebilen de çıkarır.
    !kararAlir(k) ? (
      gelismeCikarabilir(ben, hafta, k) ? (
        <>
          {ekle}
          {duzenler && <GelismeBagDugmesi bag={kalemBagDuzeni(ben, hafta, k, true)} id={k.id} />}
          {duzenler && ikon(<Pencil size={15} />, t("duzenle"), () => setForm({ tur: "duzen", kalem: k }))}
          {ikon(<MessageSquare size={15} />, t(notAdi(k)), () => setForm({ tur: "not", kalem: k }), "data-karar-notu-ac")}
          <GelismeCikar ben={ben} hafta={hafta} kalem={k} simge />
        </>
      ) : null
    ) : duzenler && !kalemKilitli(hafta, k) ? (
      <>
        {ekle}
        {ikon(<Pencil size={15} />, t("duzenle"), () => setForm({ tur: yuz === "gelisme" && gelismesiAyri(k) ? "gelismeYuzu" : "duzen", kalem: k }))}
        {karar && ikon(<MessageSquare size={15} />, t("kararNotu"), () => setForm({ tur: "not", kalem: k }))}
        {yuz === "gelisme" && gelismesiAyri(k)
          ? ikon(<Trash2 size={15} />, t("cikar"), () => confirm(t("silinsinMi")) && kalemGelismesiYaz(ben, hafta, k, { yer: k.yer ?? "", metin: "" }))
          : ikon(<Trash2 size={15} />, t("sil"), () => (k.takdirBildirimi ? postaliyiBirakir(k, t) : confirm(t("silinsinMi"))) && kalemSil(ben, hafta.id, k.id))}
      </>
    ) : null;
  // Telefonda satırın işlevleri yalnız dokunulan (etkin) satırda (kullanıcı: kartın yarısı düğmeydi).
  const satirEtkin = (anahtar: string) => !telefon || etkin === `${kartAnahtari}|${anahtar}`;
  const kartEtkin = !telefon || (!!etkin && etkin.startsWith(`${kartAnahtari}|`));
  const satirEl = (anahtar: string, etiket: string, renk: string, icerik: ReactNode, islem: ReactNode, veri: Record<string, string> = {}, sur: object = {}) => {
    const acikSatir = satirEtkin(anahtar);
    return (
      <div className={`mh-satir${telefon && acikSatir ? " etkin" : ""}`} key={anahtar} {...veri} {...sur}>
        <div className="mh-satir-icerik" onClick={telefon && islem ? () => setEtkin(acikSatir ? null : `${kartAnahtari}|${anahtar}`) : undefined} data-mh-satir-dokun={anahtar}>
          <span className={`mh-etiket ${renk}`}>{etiket}</span>
          <Icerik blok>{icerik}</Icerik>
        </div>
        {acikSatir && <div className="mh-satir-islem">{islem}</div>}
      </div>
    );
  };
  const pkgSatiri = (k: HaftalikKalem, i: number, gelismeId?: string) =>
          satirEl(
            `p-${k.id}`,
            kalemPkgEtiketi(k),
            "e-pkg",
            <>
              <TbcliSatir metin={satir(kalemPaketParcalari(v, k).yer, kalemStrapYazisi(k), k.muhabirler.length > 1 ? `${muhabirYeri(k.muhabirler.map((id) => kisiAr(kisiBul(v, id))))}${kalemYapimTbc(v, k) ? " TBC" : ""}` : kalemPaketParcalari(v, k).muhabir)} strap={kalemStrapYazisi(k)} vurgu={k.strapVurgu} tbc={kalemYapimTbc(v, k)} />
              <BicimEki ek={kalemBicimEki(k)} />
              {/* Karar hazırlıkta da (diğer görünümlerdeki gibi); kabul edilenin görev postası yanında. */}
              <span className="mh-karar">
                {karar && <KararSecici ben={ben} hafta={hafta} kalem={k} adli={telefon} />}
                <KalemPostaDugmesi hafta={hafta} kalem={k} />
              </span>
              <KararNotlari kalem={k} />
              {/* Öneriden gelen PKG: diğer görünümlerdeki çip (kullanıcı: Modern'de de görünsün). */}
              {(k.oneriId || k.aylikOlayId) && (
                <span className="mh-oneri">
                  <OneriyiAc oneriId={k.oneriId} />
                  <AyligiAc hafta={hafta} kalem={k} />
                </span>
              )}
            </>,
            kalemIslem(k, i === 0 && duzenler ? arti(t("pkgEkle"), () => setForm({ tur: "pkg" }), "data-mh-arti-pkg") : undefined),
            { "data-kalem": k.id, ...(gelismeId && { "data-hf-gelisme-pkg": gelismeId }) },
            haftaSuruklenir("kalem", k.id, duzenler && !kalemKilitli(hafta, k)),
          );
  const eksik: { metin: string; ac: () => void; veri: string }[] = [];
  if (duzenler) {
    if (!gelismeler.length && baslikId) eksik.push({ metin: t("gelismeEkle"), ac: () => setForm({ tur: "gelisme" }), veri: "data-mh-ekle-gelisme" });
    if (!muhabirVar && baslikId) eksik.push({ metin: t("muhabirAta"), ac: () => acDosya("muhabir"), veri: "data-mh-ekle-muhabir" });
    if (!bagsiz.length) eksik.push({ metin: t("pkgEkle"), ac: () => setForm({ tur: "pkg" }), veri: "data-mh-ekle-pkg" });
    if (!nf.length) eksik.push({ metin: t("nafizeEkle"), ac: () => setCn({ tur: "nafize", dosya: baslikId || undefined }), veri: "data-mh-ekle-nafize" });
    if (!cl.length) eksik.push({ metin: t("mhCanliEkle"), ac: () => setCn({ tur: "canli", dosya: baslikId || undefined }), veri: "data-mh-ekle-canli" });
  }
  const ozet = [gelismeler.length + gorevGelisme.length > 0 && `${gelismeler.length + gorevGelisme.length} ${t("mhGelisme")}`, paketler.length + gorevli.length > 0 && `${paketler.length + gorevli.length} PKG`, nf.length && `${nf.length} ${t("mhNafize")}`, cl.length && `${cl.length} LIVE`].filter(Boolean).join(" · ");
  return (
    <section className={`mh-dosya${telefon && !acik ? " kapali" : ""}`} data-mh-dosya={baslikId} data-hafta-masa={dosyaMasasi(baslikId)} data-mh-acik={acik ? "" : undefined} {...hfYer(tarih, baslikId)} ref={kartRef}>
      <div
        className="mh-dosya-adi"
        {...haftaSuruklenir("dosya", `${tarih}|${baslikId}`, duzenler && !!baslikId && !dosyaMasasi(baslikId))}
        {...(telefon ? { role: "button", tabIndex: 0, "aria-expanded": acik, onClick: () => setAcik(!acik), onKeyDown: (e: React.KeyboardEvent) => e.key === "Enter" && setAcik(!acik) } : {})}
        data-mh-dosya-adi={baslikId}
      >
        <Icerik blok>
          <b>{ad}</b>
        </Icerik>
        {ozet && <small>{ozet}</small>}
        {telefon && <ChevronDown size={16} className="mh-ok" aria-hidden="true" />}
      </div>
      {(!telefon || acik) && (
      <div className="mh-satirlar">
        {gruplar.map(({ gelisme: k, paketler: altinda }, i) => [
          satirEl(
            `g-${k.id}`,
            t("mhGelisme"),
            "e-gel",
            <>
              {satir(k.yer || (k.baslik ? undefined : ""), k.baslik ? `${k.baslik} / ${k.metin}` : k.metin)}
              {/* Kendi paketi olan kalemin kararı ve notu PKG satırında; burada yalnız gelişmenin notu. */}
              {!kararAlir(k) && k.karar === "ret" && <KararRozeti kalem={k} />}
              {!kararAlir(k) ? <KararNotlari kalem={k} gelisme /> : !kalemPaketli(k) && <span className="mh-karar">{karar && <KararSecici ben={ben} hafta={hafta} kalem={k} adli={telefon} />}</span>}
              {kararAlir(k) && !kalemPaketli(k) && <KararNotlari kalem={k} />}
              {(k.oneriId || k.aylikOlayId) && (
                <span className="mh-oneri">
                  <OneriyiAc oneriId={k.oneriId} />
                  <AyligiAc hafta={hafta} kalem={k} />
                </span>
              )}
            </>,
            kalemIslem(
              k,
              duzenler ? (
                <>
                  {i === 0 && arti(t("gelismeEkle"), () => setForm({ tur: "gelisme" }), "data-mh-arti-gelisme")}
                  {!kalemKilitli(hafta, k) && arti(t("gelismeyePkgEkle"), () => setForm({ tur: "pkg", gelisme: k.id }), "data-gelisme-pkg-ekle")}
                </>
              ) : undefined,
              "gelisme",
            ),
            { "data-kalem": k.id },
            haftaSuruklenir("kalem", k.id, duzenler && !kalemKilitli(hafta, k)),
          ),
          // Gelişmenin kendi PKG'si (birleşik kalem) satırı zaten gelişme satırıdır.
          ...altinda.filter((p) => p.id !== k.id).map((p, j) => pkgSatiri(p, j + 1, k.id)),
        ])}
        {gorevGelisme.map((g) => satirEl(`gg-${g.paket.id}`, t("mhGelisme"), "e-gel", <GorevGelismeMetni g={g} />, 
          <>
            <OneriyiAc oneriId={g.paket.oneriId} kisa />
            {duzenler && ikon(<Pencil size={15} />, t("duzenle"), () => setForm({ tur: "gorevGelisme", g }))}
            {duzenler && ikon(<Trash2 size={15} />, t("cikar"), () => confirm(t("silinsinMi")) && gorevGelismesiKaydet(ben, hafta, g, { yer: gorevGelismeYeri(v, g), metin: "" }))}
          </>, { "data-masa-gelisme": g.paket.id }))}
        {muhabirVar &&
          satirEl(
            "m",
            t("mhMuhabir"),
            "e-muh",
            muhabirTbc ? (
              <b>TBC</b>
            ) : (
              muhabirler.map((m) => {
                const k = kisiBul(v, m.kisiId);
                return (
                  <span key={m.kisiId} className="mh-cip" data-mh-muhabir={m.kisiId}>
                    {satir(m.yer || sehirAr(k?.sehir), kisiAr(k))}
                  </span>
                );
              })
            ),
            duzenler && arti(t("muhabirAta"), () => acDosya("muhabir"), "data-mh-arti-muhabir"),
          )}
        {bagsiz.map((k, i) => pkgSatiri(k, i))}
        {gorevli.map((p) => satirEl(`gp-${p.id}`, "PKG", "e-pkg", <MasaPaketMetni p={p} />, ikon(<ExternalLink size={15} />, t("paketiAc"), () => (location.hash = `#/paketler/${p.id}`)), { "data-hafta-masa-paketi": p.id }))}
        {nf.map((n, i) =>
          satirEl(
            `n-${n.id}`,
            t("mhNafize"),
            "e-naf",
            <>
              {nafizeSatirlari(v, nafizeGorunumu(n)).map((x, j) => (
                <span key={j} className="mh-blok">
                  {x}
                </span>
              ))}
            </>,
            duzenler &&
              !n.aktarim && (
                <>
                  {i === 0 && arti(t("nafizeEkle"), () => setCn({ tur: "nafize", dosya: baslikId || undefined }), "data-mh-arti-nafize")}
                  {ikon(<Pencil size={15} />, t("duzenle"), () => setCn({ tur: "nafize", mevcut: n }))}
                  {ikon(<Trash2 size={15} />, t("sil"), () => confirm(t("silinsinMi")) && haftaCanliNafizeSil(ben, hafta.id, n.id))}
                </>
              ),
          ),
        )}
        {cl.map((c, i) =>
          satirEl(
            `c-${c.id}`,
            "LIVE",
            "e-live",
            <>
              {satir(c.yer, c.konu)} / <b>{c.saat ? `${c.saat}G` : "TBC"}</b>
              {c.muhabirId && <> / {kisiAr(kisiBul(v, c.muhabirId))}</>}
            </>,
            duzenler &&
              !c.aktarim && (
                <>
                  {i === 0 && arti(t("mhCanliEkle"), () => setCn({ tur: "canli", dosya: baslikId || undefined }), "data-mh-arti-canli")}
                  {ikon(<Pencil size={15} />, t("duzenle"), () => setCn({ tur: "canli", mevcut: c }))}
                  {ikon(<Trash2 size={15} />, t("sil"), () => confirm(t("silinsinMi")) && haftaCanliNafizeSil(ben, hafta.id, c.id))}
                </>
              ),
          ),
        )}
        {/* Boş satır görünmez (kullanıcı); o türü ilk kez eklemek için tek ince sıra (telefonda yalnız etkin kartta ya da kart boşsa). */}
        {eksik.length > 0 && (kartEtkin || (!gelismeler.length && !paketler.length && !nf.length && !cl.length && !muhabirVar)) && (
          <div className="mh-eksik">
            {eksik.map((e) => (
              <button key={e.veri} type="button" onClick={e.ac} {...{ [e.veri]: baslikId }}>
                <Plus size={13} /> {e.metin}
              </button>
            ))}
          </div>
        )}
        {form && (
          <div className="mh-form" ref={formRef}>
            {form.tur === "not" ? (
              <KararNotuFormu ben={ben} hafta={hafta} kalem={form.kalem} kapat={() => setForm(null)} />
            ) : form.tur === "gelismeYuzu" ? (
              <GelismeYuzuFormu ilk={{ yer: yerOlay(form.kalem.yer, form.kalem.baslik), metin: form.kalem.metin, vurgu: form.kalem.vurgu }} kaydet={(x) => kalemGelismesiYaz(ben, hafta, form.kalem, x)} kapat={() => setForm(null)} />
            ) : form.tur === "gorevGelisme" ? (
              <GelismeYuzuFormu ilk={{ yer: gorevGelismeYeri(v, form.g), metin: form.g.metin, vurgu: form.g.vurgu }} kaydet={(x) => gorevGelismesiKaydet(ben, hafta, form.g, x)} kapat={() => setForm(null)} />
            ) : form.tur === "duzen" ? (
              <KalemFormu ben={ben} hafta={hafta} mevcut={form.kalem} kapat={() => setForm(null)} />
            ) : (
              <KalemFormu ben={ben} hafta={hafta} tarih={tarih} dosya={baslikId || undefined} sonra={son} pkg={form.tur === "pkg"} gelisme={form.tur === "gelisme"} gelismeKalemId={form.tur === "pkg" ? form.gelisme : undefined} yerSabit={telefon} kapat={() => setForm(null)} />
            )}
          </div>
        )}
      </div>
      )}
      {cn && <AcikPencere h={hafta} tarih={tarih} acik={cn} kapat={() => setCn(undefined)} />}
      {dosyaPenceresi}
    </section>
  );
}

/*
 * O güne düşen özel yayın da dosya kartı biçiminde (kullanıcı: sağda başlık, ortada satırlar, solda düğmeler):
 * yayının adı dosya adı yerinde; satırlar günün planı (yazıldığı gibi), ekip, içerikler (PKG grupları) ve
 * nafizeler (özel yayın çıktısındaki biçim). Salt okunur; değişiklik özel yayının sayfasında, soldaki düğme oraya.
 */
function MhOzel({ ozelId, tarih }: { ozelId: string; tarih: string }) {
  const { t } = useDil();
  const v = useVeri();
  const o = v.ozel.find((x) => x.id === ozelId);
  if (!o) return null;
  const nafizeler = gunOzelNafizeleri(v, o.id, tarih);
  const paketler = gunOzelPaketleri(v, o.id, tarih);
  const plan = ozelGunPlani(o, tarih).split(/\n+/).filter((x) => x.trim());
  const program = ozelGunProgrami(o, tarih);
  const ekip = ozelEkipSatirlari(v, o);
  const muhabirler = ozelEkipMuhabirleri(o);
  const ac = (
    <button type="button" className="mh-ib" title={t("ozelYayiniAc")} aria-label={t("ozelYayiniAc")} onClick={() => (location.hash = `#/ozel/${o.id}`)} data-mh-ozel-ac={o.id}>
      <Tv size={15} />
    </button>
  );
  // Özel yayına götüren düğme yalnız ilk satırda (dosya kartındaki "+" gibi).
  let ilk = true;
  const satirEl = (anahtar: string, etiket: string, renk: string, icerik: ReactNode, veri: Record<string, string> = {}) => {
    const islem = ilk ? ac : null;
    ilk = false;
    return (
      <div className="mh-satir" key={anahtar} {...veri}>
        <div className="mh-satir-icerik">
          <span className={`mh-etiket ${renk}`}>{etiket}</span>
          <Icerik blok>{icerik}</Icerik>
        </div>
        <div className="mh-satir-islem">{islem}</div>
      </div>
    );
  };
  const satirlar: ReactNode[] = [];
  if (plan.length)
    satirlar.push(
      satirEl(
        "plan",
        t("plan"),
        "e-gel",
        plan.map((x, i) => (
          <span key={i} className="mh-blok">
            {x}
          </span>
        )),
        { "data-gun-ozel-plan": "" },
      ),
    );
  if (ekip.length || muhabirler.length)
    satirlar.push(
      satirEl(
        "ekip",
        t("ekip"),
        "e-muh",
        <>
          <NafizeBilgileri satirlar={ekip} />
          {muhabirler.length > 0 && <span className="mh-blok">{muhabirler.map((m) => ozelMuhabirSatiri(v, m)).join(" – ")}</span>}
        </>,
        { "data-gun-ozel-ekip": "" },
      ),
    );
  if (program.length) satirlar.push(satirEl("schedule", t("schedule"), "e-gel", <OzelScheduleSatirlari gunler={[{ satirlar: program }]} />, { "data-gun-ozel-schedule": "" }));
  for (const [ad, grup] of gunOzelGruplari(paketler))
    for (const p of grup)
      satirlar.push(
        satirEl(
          `p-${p.id}`,
          ad,
          "e-pkg",
          <>
            {satir(gunOzelPaketYeri(p), p.baslik, paketMuhabirYeri(p, (id) => kisiAr(kisiBul(v, id)), p.muhabirTbc || (!p.muhabirId && !p.muhabirAdi)))}
            {ad !== "VIDEOWALLS" && <BicimEki ek={bicimEki(p.bicim)} />}
          </>,
          { "data-gun-ozel-pkg": p.id },
        ),
      );
  for (const n of nafizeler)
    satirlar.push(
      satirEl(
        `n-${n.id}`,
        t("mhNafize"),
        "e-naf",
        <div className="mh-ozel-nafize">
          <OzelNafizeKaydi n={n} />
        </div>,
        { "data-gun-ozel-nafize-satir": n.id },
      ),
    );
  if (!satirlar.length) satirlar.push(satirEl("bos", t("plan"), "e-gel", "—"));
  const ozet = [paketler.length && `${paketler.length} PKG`, nafizeler.length && `${nafizeler.length} ${t("mhNafize")}`].filter(Boolean).join(" · ");
  return (
    <section className="mh-dosya mh-ozel" data-mh-ozel={o.id} data-gun-ozel={o.id} data-gun-ozel-tarih={tarih}>
      <div className="mh-dosya-adi">
        <Tv size={15} />
        <Icerik blok>
          <b>{o.ad}</b>
        </Icerik>
        {ozet && <small>{ozet}</small>}
      </div>
      <div className="mh-satirlar">{satirlar}</div>
    </section>
  );
}
