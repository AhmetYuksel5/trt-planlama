import { dosyaMasasi } from "../../masaDosyasi";
import { gelismesiAyri } from "../../haftalik";
import { OneriyiAc } from "../oneri/OneriyiAc";
import { AyligiAc } from "./Ayliktan";
import { ciktiDili } from "../../ornekDili";
import { BicimliMetin, GelismeSonu } from "../../bilesenler/BicimliMetin";
import { ArrowRightLeft, Ban, CalendarClock, Check, CircleCheck, Eye, Hourglass, House, MessageSquarePlus, Package, Pencil, Trash2, Undo2, X } from "lucide-react";
import { AnmaGirdisi } from "../../bilesenler/Anma";
import { useState, type ReactNode } from "react";
import { BicimEki, Gorusler, KalemTeslimGunu, KararRozeti, bicimSatiri, kalemMasaEtiketi, kalemPaketli, gelismeKalemi, kalemPkgEtiketi, kalemStrapYazisi } from "../../bilesenler/Haftalik";
import { Icerik, Pencere, Rozet, TbcliSatir, TurRozeti, bildir, icerikAlani } from "../../bilesenler/Parcalar";
import { gunAdi, metin, tarihYaz, useDil, type Anahtar } from "../../dil";
import { BICIM_ADI, TBC, kisiAr, muhabirUnvani, satir, sehirAdi, sehirAr, sehirListesi } from "../../etiketler";
import { KalemPostaDugmesi, postaliyiBirakir } from "./Takdir";
import { kalemKarar, kalemKararNotu, kalemKaydet, kalemSil, kalemSurukle, type KalemGirdisi } from "../../eylemler";
import { kalemBicimEki, gelismeninKalemi, kalemMuhabiri, gundemde, haftaGunleri, kararAlir, kalemIcerigiVar, kalemKilitli, haftaninDosyalari, teslimGunuSorulur, kalemPaketParcalari, kalemYapimTbc } from "../../haftalik";
import { BICIMLER, baslikBul, haftaDosyaSecenekleri, kisiBul, oneriBul, paketBul, planBul, useVeri, type Bicim, type HaftalikKalem, type HaftalikPlan, type Karar, type Kisi } from "../../veri";
import { haftalikDuzenler, kararNotuYazabilir, kararVerebilir, sartGorur } from "../../yetki";
import { useBen } from "../../oturum";
import { GelismeProgrami, GelismeTeamSatirlari, IkonDugme } from "../nextday/Bolumler";
import { bugun, girdidenIso, vardiyaYaz, yerelGirdi } from "../../tarih";
import { FormAlt, GelismeAlanlari, PaketAlanlari, type GelismeFormAlanlari, type PaketFormAlanlari } from "../nextday/Formlar";
import { oneriMasaKolu } from "../../masaEtiketi";
import { YzKisaltSerit } from "../../bilesenler/YzKisalt";
import { KisiCipi } from "../../bilesenler/KisiCipi";
import { IslemMenusu } from "../../bilesenler/IslemMenusu";
import { PaylasMenusu, PaylasSatirlari } from "../../bilesenler/Paylas";
import { TarihGirdisi } from "../../bilesenler/TarihSaat";
import { useYeniTasarim } from "../../tasarimSecimi";
import { BagliSatirlar, GelismeBagDugmesi, haftaBagi, kalemBagi } from "../nextday/Kutular";
import { haftaSuruklenir } from "./haftaSurukle";

/*
 * Haftalık gündemin kalemi: kurumun çıktısındaki satır ("ad - YER /
 * metin", muhabirler, biçim, not) ve toplantının kararı. Dosya merkezi
 * başlık havuzundan; yeni dosya havuza giriyor ve Next Day'de de aynı
 * başlık olarak kullanılıyor.
 */

const YENI_DOSYA = "__yeni";

/* Olay adı Yer'de "YER / OLAY" (kullanıcı: ayrı "Olayın adı" alanı kalktı). */
export const yerOlay = (yer?: string, olay?: string) => [yer?.trim(), olay?.trim()].filter(Boolean).join(" / ");

/* `dosya` ve `sonra` belgeden: "altına ekle" denen kalemin dosyası seçili gelir, yeni kalem onun arkasına girer. */
/*
 * `ilk`: yeni kalemin başlangıç değerleri (takvimden aktarımda faaliyetten
 * dolu); `kaydedildi`: kalem kaydedilince kimliğiyle haber veriyor ki
 * çağıran (takvim) bağlantısını kursun.
 */
export function KalemFormu({
  ben,
  hafta,
  mevcut,
  tarih,
  dosya,
  sonra,
  ilk,
  pkg = false,
  gelisme = false,
  kaydedildi,
  gelismeKalemId,
  kapat,
  yerSabit = false,
  kart = false,
  oneridenAl,
}: {
  ben: Kisi;
  hafta: HaftalikPlan;
  mevcut?: HaftalikKalem;
  tarih?: string;
  dosya?: string;
  sonra?: string;
  ilk?: Partial<Pick<HaftalikKalem, "baslik" | "yer" | "metin" | "tur" | "muhabirler">>;
  /** Paket formu (Next Day'in PKG formu): Strap önde, metin paketin açıklaması. */
  pkg?: boolean;
  /** Gelişme formu (Next Day'in gelişme formu): paket "PKG ekle"den ayrı kalem, burada sorulmaz. */
  gelisme?: boolean;
  kaydedildi?: (id: string) => void;
  /** Gelişmenin "PKG ekle"si: yeni paket o gelişmeye bağlı açılır (Next Day'deki gibi). */
  gelismeKalemId?: string;
  kapat: () => void;
  /** Karttan açılan yeni kalem (Modern Weekly, telefon): gün ve dosya karttan belli, sorulmaz; form asıl alanla başlar. */
  yerSabit?: boolean;
  /** Gün gün kartı: yalnız Next Day'in formundaki alanlar; başka güne ve dosyaya taşıma satırın düğmesinde. */
  kart?: boolean;
  /** Gelişme formunun üstündeki "Öneri ve takiplerden al" (Next Day'deki yerinde). */
  oneridenAl?: ReactNode;
}) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const eskiPaketli = !!mevcut && (!!mevcut.paketIstendi || (!!mevcut.paketBasligi && mevcut.bicimler.some((b) => b !== "canli")));
  const [genel, setGenel] = useState({
    tarih: mevcut ? (mevcut.tarih ?? "") : (tarih ?? ""),
    baslikId: mevcut?.baslikId ?? dosya ?? "",
    yeniBaslik: "",
    paketIste: pkg || (mevcut ? eskiPaketli : !tarih),
    kararNotu: mevcut?.kararNotu ?? "",
    ekTalep: mevcut?.ekTalep ?? "",
    teslimGunu: mevcut?.teslimGunu ?? "",
  });
  // "Olayın adı" kalktı (kullanıcı: dosya başlığı ve yer var, olay gerekirse Yer'e "/" ile): eski kaydın adı Yer'e katılır.
  const ilkYer = yerOlay(mevcut?.yer ?? ilk?.yer, mevcut?.baslik ?? (ilk?.baslik !== ilk?.metin ? ilk?.baslik : undefined));
  const ilkMuhabirler = mevcut?.muhabirler ?? ilk?.muhabirler ?? [];
  const [g, setG] = useState<GelismeFormAlanlari>({
    yer: ilkYer,
    metin: mevcut?.metin ?? ilk?.metin ?? "",
    tarih: "",
    saat: mevcut?.saat ?? "",
    ulaySot: !!mevcut?.ulaySot,
    inhouse: !!mevcut?.inhouseTakip,
    not: mevcut?.not ?? "",
    vurgu: mevcut?.vurgu ?? [],
  });
  /*
   * Gelişmenin muhabiri formda değil, muhabir kutusundan bağlanır (nextday/Kutular.tsx). Burada yalnız hazır gelen
   * (öneri, takvim) ya da PKG'den gelişmeye çevrilen kalemin muhabiri taşınır; yoksa kayıttaki son hali geçerli:
   * form açıkken kutudan bağlanan muhabir kaydederken silinmesin.
   */
  const [gMuhabirler, setGMuhabirler] = useState<{ kisiId: string; yer?: string }[] | null>(mevcut ? null : ilkMuhabirler.map((kisiId) => ({ kisiId })));
  const kayittaki = mevcut && (hafta.kalemler.find((x) => x.id === mevcut.id) ?? mevcut);
  const gelismeMuhabirleri = gMuhabirler ?? (kayittaki?.muhabirler ?? []).map((kisiId) => ({ kisiId, yer: kayittaki?.muhabirYerleri?.[kisiId] }));
  const [gTbc, setGTbc] = useState(!!mevcut?.muhabirTbc);
  /*
   * Paketin muhabiri Next Day'deki gibi tek; yeni pakette gelişmenin ya da dosyanın tek muhabiri önden dolu
   * (haftalik.ts → kalemMuhabiri). Birden çok muhabirli eski kalemin öbürleri formda ayrı durur, kaybolmaz.
   */
  const paketMuhabiri = ilkMuhabirler[0] ?? (mevcut ? undefined : kalemMuhabiri(hafta, { tarih: tarih || undefined, baslikId: dosya, gelismeKalemId, muhabirler: [] } as unknown as HaftalikKalem)) ?? "";
  const [ekMuhabirler, setEkMuhabirler] = useState(ilkMuhabirler.slice(1));
  const paketYeriYazisi = ilkYer || (mevcut?.muhabirYerleri?.[paketMuhabiri] ?? "");
  const yerSehri = sehirListesi().find((s) => sehirAr(s) === paketYeriYazisi);
  const [p, setP] = useState<PaketFormAlanlari>({
    baslik: mevcut?.paketBasligi ?? "",
    vurgu: mevcut?.strapVurgu ?? [],
    aciklamaVurgu: mevcut?.vurgu ?? [],
    sehir: yerSehri ?? kisiBul(v, paketMuhabiri)?.sehir ?? "istanbul",
    diger: !!paketYeriYazisi && !yerSehri,
    yer: yerSehri ? "" : paketYeriYazisi,
    muhabirId: paketMuhabiri,
    aciklama: mevcut?.metin ?? ilk?.metin ?? "",
    tur: mevcut?.tur ?? ilk?.tur ?? dosyaMasasi(dosya) ?? (tarih ? "haber" : "feature"),
    bicim: mevcut?.bicimler.find((b) => b !== "canli") ?? "pkg",
    teslimGun: mevcut?.teslim ? yerelGirdi(mevcut.teslim).slice(0, 10) : (mevcut?.tarih ?? tarih ?? ""),
    teslimSaat: mevcut?.teslim ? yerelGirdi(mevcut.teslim).slice(11, 16) : "",
    yayin: mevcut?.yayinSaati ?? "",
    sahaGerekli: !!mevcut?.sahaGerekli,
    slug: mevcut?.slug ?? "",
    muhabirTbc: !!mevcut?.muhabirTbc,
    yapimTbc: !!mevcut?.yapimTbc,
    not: mevcut?.not ?? "",
    gelismeId: mevcut ? (mevcut.gelismeKalemId ?? "") : (gelismeKalemId ?? ""),
    inhouse: !!mevcut?.inhouse,
    inhouseAdi: mevcut?.inhouse ? (mevcut.muhabirAdi ?? "") : "",
  });
  /*
   * Şehir listeden: elle seçilmedikçe kalemde yer yazılmaz (çıktı muhabirin şehrini basar), eski kaydın yazılı
   * yeri de dokunulmadıkça aynen kalır (gelişmesiyle tek kayıt olan eski kalemde o yer gelişmenin de yeri).
   */
  const [sehirYazisi, setSehirYazisi] = useState(p.diger ? "" : ilkYer);
  const [bicimSecildi, setBicimSecildi] = useState(false);
  const paketDegistir = (x: Partial<PaketFormAlanlari>) => {
    if (x.diger === false && x.sehir) setSehirYazisi(sehirAr(x.sehir));
    else if (x.muhabirId) setSehirYazisi("");
    if (x.bicim) setBicimSecildi(true);
    if (x.inhouse || x.muhabirTbc) setEkMuhabirler([]);
    setP((y) => ({ ...y, ...x }));
  };
  // Yalnız bu haftanın dosyaları: her hafta boş başlıyor, eski haftaların dosyaları önüne gelmiyor.
  const haftanin = new Set([...haftaninDosyalari(hafta), genel.baslikId]);
  const dosyalar = haftaDosyaSecenekleri(v, haftanin);
  // Günsüz ("Stok ve programlar") kalem ve "PKG ekle" hep paket.
  const paketli = pkg || !genel.tarih || genel.paketIste;
  /*
   * Paketin gelişmesi (kullanıcı: Next Day'deki gibi gelişmenin altında birden çok PKG): aynı gün ve dosyadaki
   * gelişme kalemleri; kendisi değil. Dosyasız ve günsüz kalemde yok.
   */
  const gelismeAdaylari =
    genel.tarih && genel.baslikId && genel.baslikId !== YENI_DOSYA ? hafta.kalemler.filter((x) => x.id !== mevcut?.id && x.tarih === genel.tarih && x.baslikId === genel.baslikId && gundemde(x) && gelismeKalemi(x)) : [];
  const eskiBicimler = mevcut?.bicimler ?? [];
  const canli = eskiBicimler.filter((b) => b === "canli");
  // Eski kalemin birden çok biçimi tür değiştirilmedikçe kalır (Next Day'de tek tür seçiliyor).
  const paketBicimleri: Bicim[] = !bicimSecildi && eskiBicimler.some((b) => b !== "canli") ? eskiBicimler : [p.bicim, ...canli];
  const icerik = { metin: paketli ? p.aciklama : g.metin, bicimler: paketli ? paketBicimleri : canli, paketBasligi: paketli ? p.baslik : "", vurgu: paketli ? p.aciklamaVurgu : g.vurgu, strapVurgu: paketli ? p.vurgu : [] };
  const kaydet = () => {
    const paketMuhabirleri = [...new Set([p.muhabirId, ...ekMuhabirler].filter(Boolean))];
    const id = kalemKaydet(ben, hafta.id, {
      id: mevcut?.id,
      tarih: genel.tarih,
      baslikId: genel.baslikId === YENI_DOSYA ? undefined : genel.baslikId,
      yeniBaslik: genel.baslikId === YENI_DOSYA ? genel.yeniBaslik : undefined,
      baslik: "",
      ...icerik,
      paketIstendi: paketli,
      kararNotu: genel.kararNotu,
      ekTalep: genel.ekTalep,
      teslimGunu: genel.teslimGunu,
      // Schedule, Teams ve öneren verilmez: kayıttaki gibi kalır (kutulardan bağlanır).
      saat: g.saat,
      ulaySot: g.ulaySot,
      inhouseTakip: g.inhouse,
      ...(paketli
        ? {
            yer: p.diger ? p.yer : sehirYazisi,
            tur: p.tur,
            muhabirler: paketMuhabirleri,
            muhabirYerleri: mevcut?.muhabirYerleri ?? {},
            muhabirTbc: p.muhabirTbc,
            yapimTbc: p.yapimTbc,
            inhouse: p.inhouse,
            muhabirAdi: p.inhouseAdi,
            not: p.not,
            teslim: p.teslimGun && p.teslimSaat ? girdidenIso(`${p.teslimGun}T${p.teslimSaat}`) : "",
            yayinSaati: p.yayin,
            slug: p.slug,
            sahaGerekli: p.sahaGerekli,
            // Gelişme bağı yalnız seçilen gelişme hâlâ aynı gün ve dosyadaysa.
            gelismeKalemId: gelismeAdaylari.some((x) => x.id === p.gelismeId) ? p.gelismeId : "",
          }
        : {
            yer: g.yer,
            // Paketsiz satırda masa yok (kullanıcı: masa yalnız paketi kimin yapacağıyla ilgili); gelişme haber olarak Next Day'e geçer.
            tur: "haber" as const,
            muhabirler: gelismeMuhabirleri.map((m) => m.kisiId),
            muhabirYerleri: Object.fromEntries(gelismeMuhabirleri.filter((m) => m.yer?.trim()).map((m) => [m.kisiId, m.yer!])),
            muhabirTbc: gTbc && !gelismeMuhabirleri.length,
            yapimTbc: false,
            inhouse: false,
            not: g.not,
            gelismeKalemId: "",
          }),
    }, gelismeKalemId && !mevcut ? gelismeKalemId : sonra);
    if (id) {
      bildir(t("bKaydedildi"));
      kaydedildi?.(id);
      kapat();
    }
  };
  /*
   * PKG düğmesi yalnız gün ve dosya kartı dışında eklenen kalemde (günün "Kalem ekle"si, takvimden aktarım, eski
   * kaydın düzenlenmesi): form paketinkine döner, ortak alanlar taşınır. Masa önerinin masasından (oneriMasaKolu).
   */
  const paketSec = (x: boolean) => {
    if (x) {
      const yerS = sehirListesi().find((s) => sehirAr(s) === g.yer.trim());
      setP((y) => ({
        ...y,
        aciklama: g.metin,
        not: g.not,
        muhabirId: gelismeMuhabirleri[0]?.kisiId ?? y.muhabirId,
        muhabirTbc: gTbc && !gelismeMuhabirleri.length,
        sehir: yerS ?? kisiBul(v, gelismeMuhabirleri[0]?.kisiId)?.sehir ?? y.sehir,
        diger: !!g.yer.trim() && !yerS,
        yer: yerS ? "" : g.yer.trim(),
        tur: y.tur === "haber" ? (oneriMasaKolu(v, mevcut?.oneriId) ?? y.tur) : y.tur,
      }));
      setSehirYazisi(yerS ? g.yer.trim() : "");
      setEkMuhabirler(gelismeMuhabirleri.slice(1).map((m) => m.kisiId));
    } else {
      const ml = [...new Set([p.muhabirId, ...ekMuhabirler].filter(Boolean))];
      setG((y) => ({ ...y, metin: p.aciklama, vurgu: p.aciklamaVurgu, not: p.not, yer: p.diger ? p.yer : sehirYazisi }));
      setGMuhabirler(ml.map((kisiId) => gelismeMuhabirleri.find((m) => m.kisiId === kisiId) ?? { kisiId }));
      setGTbc(p.muhabirTbc);
    }
    setGenel({ ...genel, paketIste: x });
  };
  const yeniDosya = genel.baslikId === YENI_DOSYA && (
    <label>
      {t("yeniDosya")}
      <input {...icerikAlani} value={genel.yeniBaslik} onChange={(e) => setGenel({ ...genel, yeniBaslik: e.target.value })} placeholder={metin("dosyaIpucu", ciktiDili())} data-kalem-yeni-dosya />
    </label>
  );
  const gunSec = (
    <GunSecici
      hafta={hafta}
      deger={genel.tarih}
      degistir={(x) => {
        setGenel({ ...genel, tarih: x });
        setP((y) => (y.teslimSaat ? y : { ...y, teslimGun: x }));
      }}
      gunsuz={!!mevcut && !mevcut.tarih}
    />
  );
  const gunSecimi = (
    <label>
      {t("gun")}
      {gunSec}
    </label>
  );
  const dosyaSecimi = (
    <label>
      {t("dosya")}
      <select value={genel.baslikId} onChange={(e) => setGenel({ ...genel, baslikId: e.target.value })} data-kalem-dosya>
        <option value="">{t("dosyasiz")}</option>
        {dosyalar.map((b) => (
          <option key={b.id} value={b.id}>
            {b.ad}
          </option>
        ))}
        <option value={YENI_DOSYA}>+ {t("yeniDosya")}</option>
      </select>
    </label>
  );
  // Yeni kalemde gün (ve karttan açılınca dosya) yerinden belli (kullanıcı: gün gün yapılırken yeniden gün seçmenin anlamı yok).
  const gunBelli = !mevcut && !!tarih;
  const dosyaBelli = !mevcut && (!!dosya || yerSabit);
  const dosyaAdi = baslikBul(v, genel.baslikId)?.ad;
  const eksik = !kalemIcerigiVar(icerik) || (genel.baslikId === YENI_DOSYA && !genel.yeniBaslik.trim()) || (paketli && p.diger && !p.inhouse && !p.yer.trim());
  // Kartta yok: orada form Next Day'inkiyle aynı alanlardan oluşur, yer kartın kendisinden belli.
  const ust = !kart && (
    <>
      {gunBelli && (
        <div className="form-baglam" data-kalem-baglam>
          <b>
            {gunAdi(genel.tarih, dil)} {tarihYaz(genel.tarih, dil, "kisa")}
          </b>
          {dosyaBelli && (
            <>
              {" · "}
              {dosyaAdi ? <Icerik>{dosyaAdi}</Icerik> : t("dosyasiz")}
            </>
          )}
        </div>
      )}
      {!mevcut && (!gunBelli || !dosyaBelli) && (
        <div className="satir">
          {!gunBelli && paketli && gunSecimi}
          {!dosyaBelli && dosyaSecimi}
        </div>
      )}
      {!mevcut && yeniDosya}
      {!pkg && !gelisme && !!genel.tarih && (
        <label className="secim-cip" data-kalem-pkg-dugmesi>
          <input type="checkbox" checked={genel.paketIste} onChange={(e) => paketSec(e.target.checked)} data-kalem-paket-iste />
          PKG
        </label>
      )}
    </>
  );
  const ek = (
    <>
      {mevcut && !kart && (
        <div className="satir" data-kalem-tasi>
          {paketli && gunSecimi}
          {dosyaSecimi}
        </div>
      )}
      {mevcut && !kart && yeniDosya}
      {/* Kartın dışındaki pencerede kutular yok: bağlar buradan. */}
      {mevcut && !kart && kayittaki && !paketli && !kalemPaketli(kayittaki) && <GelismeBagDugmesi bag={kalemBagDuzeni(ben, hafta, kayittaki, true)} id={mevcut.id} />}
      {/* Toplantının söyledikleri: hazırlıkta yok, toplantıda ya da önceden yazılmışsa var. */}
      {((hafta.durum === "toplantida" && !kart) || genel.kararNotu || genel.ekTalep) && (
        <>
          <label>
            {t("kararNotu")}
            <AnmaGirdisi cokSatir rows={2} deger={genel.kararNotu} degistir={(x) => setGenel({ ...genel, kararNotu: x })} data-karar-notu />
          </label>
          <label>
            {t("ekTalep")}
            <AnmaGirdisi cokSatir rows={2} deger={genel.ekTalep} degistir={(x) => setGenel({ ...genel, ekTalep: x })} data-ek-talep />
          </label>
        </>
      )}
    </>
  );
  return (
    <div data-kalem-formu={paketli ? "pkg" : "gelisme"}>
      {paketli ? (
        <PaketAlanlari
          f={p}
          degistir={paketDegistir}
          gelismeler={gelismeAdaylari.map((x) => ({ id: x.id, ad: (yerOlay(x.yer, x.baslik) ? `${yerOlay(x.yer, x.baslik)} / ` : "") + (x.metin || x.paketBasligi || "") }))}
          gelismeBelli={!!gelismeKalemId}
          aciklamaGizli={!!mevcut && gelismesiAyri(mevcut)}
          ust={ust}
          // LIVE kalemde seçilmez (kullanıcı: iki yerde görünüyordu); dosyanın LIVE'ı ve "Canlı yayın ekle" var.
          bicimler={BICIMLER.filter((b) => b !== "canli")}
          ekMuhabirler={
            ekMuhabirler.length > 0 && (
              <div className="cipler ara-ust">
                {ekMuhabirler.map((id) => (
                  <span key={id} className="cip" data-kalem-muhabir={id}>
                    {ad(kisiBul(v, id))}
                    <button type="button" onClick={() => setEkMuhabirler(ekMuhabirler.filter((x) => x !== id))} aria-label={t("cikar")} title={t("cikar")}>
                      <X size={13} />
                    </button>
                  </span>
                ))}
              </div>
            )
          }
          notAlani={<AnmaGirdisi deger={p.not} degistir={(not) => setP((y) => ({ ...y, not }))} />}
          // Günü olmayan paket önerisinde teslim günü (kullanıcı: zamana bağlı olmayabilir ama teslim süresi mutlaka belirlenir).
          teslimAlani={
            teslimGunuSorulur({ tarih: genel.tarih || undefined, bicimler: paketBicimleri }) ? (
              <label>
                {t("teslimGunu")}
                <TarihGirdisi
                  value={genel.teslimGunu}
                  min={genel.teslimGunu && genel.teslimGunu < bugun() ? genel.teslimGunu : bugun()}
                  onChange={(e) => setGenel({ ...genel, teslimGunu: e.target.value })}
                  data-kalem-teslim-gunu
                />
              </label>
            ) : undefined
          }
          ek={ek}
          kapat={kapat}
          kaydet={kaydet}
          devre={eksik}
        />
      ) : (
        <GelismeAlanlari
          f={g}
          degistir={(x) => setG((y) => ({ ...y, ...x }))}
          ust={!mevcut && oneridenAl}
          tarihAlani={gunSec}
          notAlani={<AnmaGirdisi cokSatir deger={g.not} degistir={(not) => setG((y) => ({ ...y, not }))} />}
          bas={ust}
          ek={ek}
          kapat={kapat}
          kaydet={kaydet}
          devre={eksik}
        />
      )}
    </div>
  );
}

/* Haftanın günü; Stok ve programlar Weekly'de yok (Stok sayfasında), yalnız eski günsüz kalemde. */
export function GunSecici({ hafta, deger, degistir, gunsuz = false }: { hafta: HaftalikPlan; deger: string; degistir: (x: string) => void; gunsuz?: boolean }) {
  const { t, dil } = useDil();
  const gunler = haftaGunleri(hafta.baslangic);
  // Next Day'in tarih kutusu, haftanın günleriyle sınırlı; elle hafta dışı yazılan gün alınmaz (kayıt reddedilirdi).
  if (!gunsuz) return <TarihGirdisi value={deger} min={gunler[0]} max={gunler[6]} onChange={(e) => gunler.includes(e.target.value) && degistir(e.target.value)} data-kalem-gun />;
  return (
    <select value={deger} onChange={(e) => degistir(e.target.value)} data-kalem-gun>
      {gunler.map((x) => (
        <option key={x} value={x}>
          {gunAdi(x, dil)} {tarihYaz(x, dil, "kisa")}
        </option>
      ))}
      {gunsuz && <option value="">{t("stokVeProgramlar")}</option>}
    </select>
  );
}

/* Next Day'in "Başka başlığa taşı"sının karşılığı: kalem haftanın başka gününe ya da dosyasına (sürüklemeyle aynı eylem). */
function KalemTasiPenceresi({ ben, hafta, kalem, kapat }: { ben: Kisi; hafta: HaftalikPlan; kalem: HaftalikKalem; kapat: () => void }) {
  const { t } = useDil();
  const v = useVeri();
  const [gun, setGun] = useState(kalem.tarih ?? "");
  const [dosya, setDosya] = useState(kalem.baslikId ?? "");
  const haftanin = haftaDosyaSecenekleri(v, new Set(haftaninDosyalari(hafta)));
  return (
    <Pencere baslik={t("baskaBasligaTasi")} alt={<Icerik>{kalem.metin || kalem.paketBasligi || ""}</Icerik>} kapat={kapat}>
      <div className="form" data-kalem-tasi-penceresi={kalem.id}>
        <label>
          {t("gun")}
          <GunSecici hafta={hafta} deger={gun} degistir={setGun} gunsuz={!kalem.tarih} />
        </label>
        <label>
          {t("hedefBaslik")}
          <select value={dosya} onChange={(e) => setDosya(e.target.value)} data-kalem-dosya>
            <option value="">{t("dosyasiz")}</option>
            {haftanin.map((b) => (
              <option key={b.id} value={b.id}>
                {b.ad}
              </option>
            ))}
          </select>
        </label>
        <div className="form-alt">
          <button type="button" className="dugme dugme-ikincil" onClick={kapat}>
            {t("iptal")}
          </button>
          <button
            type="button"
            className="dugme"
            disabled={gun === (kalem.tarih ?? "") && dosya === (kalem.baslikId ?? "")}
            onClick={() => kalemSurukle(ben, hafta.id, kalem.id, { tarih: gun || undefined, baslikId: dosya || null }) && kapat()}
            data-kalem-tasi-tamam
          >
            {t("tasi")}
          </button>
        </div>
      </div>
    </Pencere>
  );
}

const KARAR_KISA: Record<Karar, Anahtar> = { kabul: "kkKabul", sartli: "kkSartli", bilgi: "krBilgi", ret: "kkRet", nextday: "kkNextday", bekliyor: "kkKabul" };
const KARAR_DUGMELERI: { karar: Karar; ad: Anahtar; ikon: typeof Check; sinif: string }[] = [
  { karar: "kabul", ad: "krKabul", ikon: Check, sinif: "dugme-iyi" },
  { karar: "sartli", ad: "krSartli", ikon: Hourglass, sinif: "dugme-uyari" },
  { karar: "bilgi", ad: "krBilgi", ikon: Eye, sinif: "dugme-ikincil" },
  { karar: "ret", ad: "krRet", ikon: Ban, sinif: "dugme-kotu" },
  { karar: "nextday", ad: "krNextday", ikon: CalendarClock, sinif: "dugme-ikincil" },
];

/* Tek kalemin bağ düzeni: dosyanın kutularıyla, dosyasızda yalnız kendisi. */
export const kalemBagDuzeni = (ben: Kisi | undefined, hafta: HaftalikPlan, k: HaftalikKalem, duzenler: boolean) => haftaBagi(ben, hafta, k.tarih ?? "", k.baslikId ?? "", duzenler, k);

// satirda: dosya kartının bölümünde Next Day'in kayıt satırı gibi: bütün işlemler tek satır simge, seyrekleri "⋯" menüsünde.
// kisayol: toplantı görünümünde karar düğmelerinde klavye rakamı (1 kabul, 2 şartlı, 3 bilgi, 4 ret).
export function KalemKarti({ ben, hafta, kalem, dosyaGoster = false, kisayol = false, satirda = false, pkgEkle }: { ben: Kisi; hafta: HaftalikPlan; kalem: HaftalikKalem; dosyaGoster?: boolean; kisayol?: boolean; satirda?: boolean; pkgEkle?: () => void }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const yeni = useYeniTasarim();
  const [duzenle, setDuzenle] = useState(false);
  const [notFormu, setNotFormu] = useState(false);
  const [kosulFormu, setKosulFormu] = useState(false);
  const [retFormu, setRetFormu] = useState(false);
  const [tasi, setTasi] = useState(false);
  // Next Day'e ya da pakete geçmiş kalem kesinleşmiş haftada kilitli; sonradan eklenen düzenlenir, karar alır.
  const kilitli = kalemKilitli(hafta, kalem);
  const duzenler = haftalikDuzenler(ben, hafta) && !kilitli;
  // Gelişmede kabul ve ret yok (kullanıcı): plandan çıkar ve not; karar yalnız paket önerisinde.
  const kararli = kararAlir(kalem);
  const karar = kararVerebilir(ben, hafta) && gundemde(kalem) && !kilitli && kararli;
  const cikarir = !kararli && gelismeCikarabilir(ben, hafta, kalem);
  const notYazar = kararNotuYazabilir(ben, hafta) && gundemde(kalem);
  const plan = planBul(v, kalem.aktarim?.planId);
  const paket = paketBul(v, kalem.aktarim?.paketId);
  const dosya = baslikBul(v, kalem.baslikId);
  const oneri = oneriBul(v, kalem.oneriId);
  // Gelişmenin muhabiri, ekibi, Schedule'u ve canlısı kutulardan bağlanır (nextday/Kutular.tsx); dosyasızda pencereden yazılır.
  const bag = kalemPaketli(kalem) ? undefined : kalemBagDuzeni(ben, hafta, kalem, duzenler && !kisayol);
  // Dosyadaki öneriden gelen kalemin gelişmesi Gelişmeler'de (GelismeYuzu.tsx); burada yalnız paketi.
  const yalnizPkg = satirda && gelismesiAyri(kalem);
  if (duzenle) return <KalemFormu ben={ben} hafta={hafta} mevcut={kalem} kart={satirda} pkg={satirda && kalemPaketli(kalem)} kapat={() => setDuzenle(false)} />;
  const kalemNotu = kalem.not && (
    <p className="kalem-notu" dir="auto">
      {kalem.not}
    </p>
  );
  const paylasilan = {
    baslik: dosya?.ad || kalem.baslik || kalem.paketBasligi || kalem.metin,
    satirlar: [
      [kalem.tarih && tarihYaz(kalem.tarih, dil, "uzun"), kalem.saat && `${kalem.saat} GMT`].filter(Boolean).join(" ") || undefined,
      kalem.yer ? `${kalem.yer} / ${kalem.metin}` : kalem.metin,
      kalem.paketBasligi && `PKG: ${kalem.paketBasligi}`,
      kalem.bicimler.length ? kalem.bicimler.map((b) => t(BICIM_ADI(b))).join(" · ") : undefined,
    ],
  };
  const kararVer = (k: Karar) => {
    const secili = kalem.karar === k;
    // Şartlı kabul koşulsuz verilmiyor: önce koşulun formu. Ret sebebi sorulur (kullanıcı).
    if (!secili && k === "sartli") return setKosulFormu(true);
    if (!secili && k === "ret") return setRetFormu(true);
    const yeniKarar: Karar = secili ? "bekliyor" : k;
    if (postaliyiBirakir(kalem, t, yeniKarar)) kalemKarar(ben, hafta.id, kalem.id, yeniKarar);
  };
  return (
    <div {...haftaSuruklenir("kalem", kalem.id, duzenler && gundemde(kalem) && !kisayol)} className={`kayit ${satirda ? "kalem-satirda" : "kalem"} ${gundemde(kalem) ? "" : "dusmus"}`} data-karar={kalem.karar} data-kalem={kalem.id}>
      <div className="kayit-bas">
        <div>
          {dosyaGoster && dosya && (
            <small>
              <Icerik>{dosya.ad}</Icerik>
            </small>
          )}
          {kalemMasaEtiketi(kalem, v) && (
            <Icerik blok className="kalem-satiri">
              <b data-kalem-masa>{kalemMasaEtiketi(kalem, v)}</b>
            </Icerik>
          )}
          {kalem.metin.trim() && !yalnizPkg && (
            <Icerik blok className="kalem-satiri">
              {kalem.yer && <b>{kalem.yer} / </b>}
              <BicimliMetin metin={kalem.metin} vurgu={kalem.vurgu} />
              <GelismeEkleri kalem={kalem} />
            </Icerik>
          )}
          {bag ? <BagliSatirlar bag={bag} g={kalemBagi(hafta, kalem)} /> : <GelismeProgrami g={kalem} />}
          {/* Paket önerisi Next Day'deki gibi: "YER / strap / muhabir". */}
          {/* Birden çok muhabirde paket satırı "YER / strap", muhabirler altta unvanla (çıktıdaki gibi). */}
          {kalemPaketli(kalem) && (
            <div data-kalem-pkg className={satirda ? "kalin-bag" : undefined}>
              <Icerik blok className="kalem-satiri">
                {/* Next Day'in paket satırı gibi: bölüm paketlerin, durumu rozette (kullanıcı); önek yalnız karışık listede. */}
                {!satirda && <b>{kalemPkgEtiketi(kalem)} · </b>}
                <TbcliSatir metin={satir(kalemPaketParcalari(v, kalem).yer, kalemStrapYazisi(kalem), kalemPaketParcalari(v, kalem).muhabir)} strap={kalemStrapYazisi(kalem)} vurgu={kalem.strapVurgu} tbc={kalemYapimTbc(v, kalem)} />
                <BicimEki ek={kalemBicimEki(kalem)} />
              </Icerik>
              {kalem.muhabirler.length > 1 && (
                <>
                  <Icerik blok className="kalem-satiri">
                    <b>{muhabirUnvani(kalem.muhabirler.map((id) => kisiBul(v, id)))}</b>
                  </Icerik>
                  {kalem.muhabirler.map((id) => (
                    <Icerik key={id} blok className="kalem-satiri">
                      {satir(kalem.muhabirYerleri?.[id] || sehirAr(kisiBul(v, id)?.sehir), kisiAr(kisiBul(v, id)))}
                    </Icerik>
                  ))}
                </>
              )}
            </div>
          )}
          {!kalemPaketli(kalem) && !kalem.muhabirler.length && kalem.muhabirTbc && (
            <small>
              <Rozet ton="uyari" title={t("tbcAdi")}>
                {TBC}
              </Rozet>
            </small>
          )}
          {!satirda && !bag && !kalemPaketli(kalem) && kalem.muhabirler.length > 0 && (
            <small>
              {kalem.muhabirler.map((id) => {
                const k = kisiBul(v, id);
                return (
                  <span key={id}>
                    {ad(k)} · {kalem.muhabirYerleri?.[id] ? <Icerik>{kalem.muhabirYerleri[id]}</Icerik> : k && sehirAdi(k.sehir)}
                  </span>
                );
              })}
            </small>
          )}
          {!bag && <GelismeTeamSatirlari g={kalem} v={v} />}
          {/* Konu (olayın adı) belgedeki gibi altta, Next Day'in paket satırı gibi. */}
          {kalem.baslik && !yalnizPkg && (
            <Icerik blok className="kalem-satiri">
              {kalem.yer && <b>{kalem.yer} / </b>}
              {kalem.baslik}
            </Icerik>
          )}
          {satirda && !kalemPaketli(kalem) && kalemNotu}
          <small>
            {satirda && !kalemPaketli(kalem) && (
              <span>
                {(kalem.onerenId ?? oneri?.muhabirId) && `${ad(kisiBul(v, kalem.onerenId ?? oneri?.muhabirId))} · `}
                {kalem.tarih && tarihYaz(kalem.tarih, dil, "kisa")}
              </span>
            )}
            {yeni && (!satirda || kalemPaketli(kalem)) && kalem.muhabirler.map((id) => <KisiCipi key={id} ben={ben} kisi={kisiBul(v, id)} konu={kalem.paketBasligi || kalem.metin} sade />)}
            {(!satirda || (kalem.tur !== "haber" && !kalemMasaEtiketi(kalem, v))) && <TurRozeti tur={kalem.tur} />}
            {bicimSatiri(kalem) && !(satirda && bicimSatiri(kalem) === "PKG") && <bdi dir="ltr">{bicimSatiri(kalem)}</bdi>}
            <KararRozeti kalem={kalem} />
            {kalem.yayinSaati && (
              <span>
                · {t("yayin")} {kalem.yayinSaati}
              </span>
            )}
            {kalem.sahaGerekli && <Rozet ton="uyari">{t("saha")}</Rozet>}
            <KalemTeslimGunu kalem={kalem} />
            {/* Öneriden gelen kalem: Next Day'deki gibi simge, pencere plan ekranının üstünde (sayfa değişmez). */}
            {oneri && !satirda && <OneriyiAc oneriId={oneri.id} />}
            {!satirda && <AyligiAc hafta={hafta} kalem={kalem} />}
          </small>
          {!(satirda && !kalemPaketli(kalem)) && kalemNotu}
          <KararNotlari kalem={kalem} gelisme={!kararli} />
          {(plan || paket) && (
            <small className="iyi-yazi">
              {plan && <a href={`#/nextday/${plan.id}`}>{t("aktarildi", { tarih: tarihYaz(plan.tarih, dil, "kisa") })}</a>}
              {paket && <a href={`#/paketler/${paket.id}`}>{paket.kod}</a>}
            </small>
          )}
        </div>
        <div className="islemler">
          {/* Kabul edilen paketin görev postası kartından (kullanıcı: toplantıdan önce de gönderilebilsin). */}
          <KalemPostaDugmesi hafta={hafta} kalem={kalem} />
          {satirda && oneri && <OneriyiAc oneriId={oneri.id} kisa />}
          {satirda && <AyligiAc hafta={hafta} kalem={kalem} kisa />}
          {bag && duzenler && <GelismeBagDugmesi bag={bag} id={kalem.id} />}
          {pkgEkle && duzenler && (
            <span data-gelisme-pkg-ekle={kalem.id}>
              <IkonDugme ikon={<Package size={15} />} etiket={t("gelismeyePkgEkle")} onClick={pkgEkle} />
            </span>
          )}
          {duzenler && (
            <>
              <IkonDugme ikon={<Pencil size={15} />} etiket={t("duzenle")} onClick={() => setDuzenle(true)} />
              {!yalnizPkg && <YzKisaltSerit metin={kalem.metin} kaydet={(m) => kalemKaydet(ben, hafta.id, kalemGirdisi(kalem, { metin: m }))} />}
              {satirda && !kararli && (
                <span data-gelisme-inhouse-dugme={kalem.id}>
                  <IkonDugme ikon={<House size={15} />} etiket={t(kalem.inhouseTakip ? "gelismeInhouseKaldir" : "gelismeInhouseIsaretle")} basili={!!kalem.inhouseTakip} onClick={() => kalemKaydet(ben, hafta.id, kalemGirdisi(kalem, { inhouseTakip: !kalem.inhouseTakip }))} />
                </span>
              )}
              {satirda && karar && <SatirKararlari kalem={kalem} ver={kararVer} />}
              {/* Gelişmede silmek "Plandan çıkar"ın kendisi: iki düğme olmasın. */}
              {kararli && (
                <IkonDugme
                  ikon={<Trash2 size={15} />}
                  etiket={t("sil")}
                  ton="kotu-yazi"
                  onClick={() => (kalem.takdirBildirimi ? postaliyiBirakir(kalem, t) : confirm(t("silinsinMi"))) && kalemSil(ben, hafta.id, kalem.id)}
                />
              )}
            </>
          )}
          {!duzenler && satirda && karar && <SatirKararlari kalem={kalem} ver={kararVer} />}
          {satirda && cikarir && <GelismeCikar ben={ben} hafta={hafta} kalem={kalem} simge />}
          {/* Paylaş herkese (okuyan da paylaşır); düzenle ve sil yetkiliye. */}
          {satirda ? (
            <IslemMenusu etiket={t("digerIslemler")} dugmeSinifi="dugme dugme-sade dugme-ikon" katman>
              {karar && kalem.karar !== "bekliyor" && (
                <button type="button" role="menuitem" className="acilir-satir" onClick={() => kararVer(kalem.karar)} data-karar-geri>
                  <Undo2 size={16} /> {t("geriAl")}: {t(KARAR_DUGMELERI.find((k) => k.karar === kalem.karar)!.ad)}
                </button>
              )}
              {karar &&
                KARAR_DUGMELERI.filter((k) => ["sartli", "bilgi", "nextday"].includes(k.karar) && k.karar !== kalem.karar).map((k) => (
                  <button key={k.karar} type="button" role="menuitem" className="acilir-satir" onClick={() => kararVer(k.karar)} data-karar-dugme={k.karar}>
                    <k.ikon size={16} /> {t(k.ad)}
                  </button>
                ))}
              {duzenler && gundemde(kalem) && (
                <button type="button" role="menuitem" className="acilir-satir" onClick={() => setTasi(true)} data-kalem-tasi-ac={kalem.id}>
                  <ArrowRightLeft size={16} /> {t("baskaBasligaTasi")}
                </button>
              )}
              {notYazar && (
                <button type="button" role="menuitem" className="acilir-satir" onClick={() => setNotFormu(true)} data-karar-notu-ac>
                  <MessageSquarePlus size={16} /> {t(notAdi(kalem))}
                </button>
              )}
              <PaylasSatirlari dosyaAdi="kalem" icerik={paylasilan} />
            </IslemMenusu>
          ) : (
            <PaylasMenusu dugmeSinifi="dugme dugme-sade dugme-ikon" dosyaAdi="kalem" icerik={paylasilan} />
          )}
        </div>
      </div>
      <Gorusler kalem={kalem} d={v} />
      {!satirda && (karar || cikarir || notYazar) && (
        <div className="dugmeler ara-ust">
          {karar &&
            KARAR_DUGMELERI.map((k, i) => {
              const Ikon = k.ikon;
              const secili = kalem.karar === k.karar;
              return (
                <button key={k.karar} className={`dugme dugme-kucuk ${secili ? k.sinif : "dugme-sade"}`} aria-pressed={secili} data-karar-dugme={k.karar} onClick={() => kararVer(k.karar)}>
                  <Ikon size={14} /> {t(k.ad)}
                  {kisayol && <kbd>{i + 1}</kbd>}
                </button>
              );
            })}
          {cikarir && <GelismeCikar ben={ben} hafta={hafta} kalem={kalem} tus={kisayol ? "4" : undefined} />}
          {notYazar && !notFormu && (
            <button className="dugme dugme-sade dugme-kucuk" onClick={() => setNotFormu(true)} data-karar-notu-ac>
              <MessageSquarePlus size={14} /> {t(notAdi(kalem))}
              {kisayol && !kararli && <kbd>N</kbd>}
            </button>
          )}
        </div>
      )}
      {tasi && <KalemTasiPenceresi ben={ben} hafta={hafta} kalem={kalem} kapat={() => setTasi(false)} />}
      {kosulFormu && <KosulFormu ben={ben} hafta={hafta} kalem={kalem} kapat={() => setKosulFormu(false)} />}
      {retFormu && <RetFormu ben={ben} hafta={hafta} kalem={kalem} kapat={() => setRetFormu(false)} />}
      {notFormu && <KararNotuFormu ben={ben} hafta={hafta} kalem={kalem} kapat={() => setNotFormu(false)} />}
    </div>
  );
}

/* Gelişme metninin sonundaki kalın ekler, Next Day'in satırındaki sırayla (kart, belge ve çıktı). */
export function GelismeEkleri({ kalem: k }: { kalem: Pick<HaftalikKalem, "saat" | "ulaySot" | "inhouseTakip"> }) {
  return (
    <>
      <GelismeSonu saat={k.saat && vardiyaYaz(k.saat)} ulaySot={k.ulaySot} inhouse={k.inhouseTakip} />
    </>
  );
}

/*
 * Next Day'in paket satırındaki kararlar (kullanıcı: iki sıra simge karmaşaydı): kabul ve ret; verilen kararın
 * düğmesi çizilmez, geri alması ve seyrek kararlar "⋯" menüsünde.
 */
function SatirKararlari({ kalem, ver }: { kalem: HaftalikKalem; ver: (k: Karar) => void }) {
  const { t } = useDil();
  const dugme = (karar: Karar, ad: Anahtar, ikon: ReactNode) => (
    <button type="button" className="dugme dugme-sade dugme-ikon" onClick={() => ver(karar)} title={t(ad)} aria-label={t(ad)} data-karar-dugme={karar}>
      {ikon}
    </button>
  );
  return (
    <>
      {kalem.karar !== "kabul" && dugme("kabul", "krKabul", <CircleCheck size={15} />)}
      {kalem.karar !== "ret" && dugme("ret", "krRet", <Ban size={15} />)}
    </>
  );
}

/** Gelişmenin notu düz "Not"; paketinki karar notu ve ek talep. */
export const notAdi = (k: HaftalikKalem): Anahtar => (kararAlir(k) ? "kararNotuEkTalep" : "not");

/** Gelişmeyi plandan çıkarabilen: haftayı düzenleyen ya da toplantıda karar veren (eylemler.ts → kalemSil ile aynı). */
export const gelismeCikarabilir = (ben: Kisi, hafta: HaftalikPlan, k: HaftalikKalem) =>
  !kararAlir(k) && gundemde(k) && !kalemKilitli(hafta, k) && (haftalikDuzenler(ben, hafta) || kararVerebilir(ben, hafta));

/* Onay sorusu sonucu söyler: bağlı paket planda kalır, öneri açık önerilere döner. */
export const gelismeCikarSor = (ben: Kisi, hafta: HaftalikPlan, k: HaftalikKalem, t: (a: Anahtar) => string) => {
  const pkg = hafta.kalemler.some((x) => x.gelismeKalemId === k.id);
  return confirm([t("gcOnay"), pkg && t("gcPkgKalir"), k.oneriId && !pkg && t("gcOneriAcik")].filter(Boolean).join("\n")) && kalemSil(ben, hafta.id, k.id);
};

/*
 * Gelişmenin tek kararı: plandan çıkar. Karar kalkmadan önce "Plandan kaldır" denmiş gelişmede o kararı geri
 * almak da burada (rozeti yanında durur, kesinleşince düşer).
 */
export function GelismeCikar({ ben, hafta, kalem, simge = false, tus, cikti }: { ben: Kisi; hafta: HaftalikPlan; kalem: HaftalikKalem; simge?: boolean; tus?: string; cikti?: () => void }) {
  const { t } = useDil();
  const sinif = `dugme dugme-kucuk dugme-sade${simge ? " dugme-ikon" : ""}`;
  return (
    <>
      {kalem.karar === "ret" && kararVerebilir(ben, hafta) && (
        <button type="button" className={sinif} onClick={() => kalemKarar(ben, hafta.id, kalem.id, "bekliyor")} title={t("geriAl")} aria-label={t("geriAl")} data-gelisme-geri>
          <Undo2 size={15} /> {!simge && t("geriAl")}
        </button>
      )}
      <button type="button" className={`${sinif} kotu-yazi`} onClick={() => gelismeCikarSor(ben, hafta, kalem, t) && cikti?.()} title={t("gcCikar")} aria-label={t("gcCikar")} data-gelisme-cikar={kalem.id}>
        <Trash2 size={15} /> {!simge && t("gcCikar")}
        {tus && <kbd>{tus}</kbd>}
      </button>
    </>
  );
}

/* Toplantının karar notu ve ek talebi; kartta, kalemin altında. `gelisme`: karar almayan gelişmenin notu, adı "Not". */
export function KararNotlari({ kalem: k, gelisme = false }: { gelisme?: boolean; kalem: Pick<HaftalikKalem, "kararNotu" | "ekTalep" | "kosul" | "kosulSon"> & { muhabirId?: string; muhabirler?: string[] } }) {
  const { t, dil } = useDil();
  const ben = useBen();
  // Şartlı kabulün koşulu haber merkezinin iç işi: muhabire asla görünmez (yetki.ts → sartGorur).
  const kalem = sartGorur(ben, k) && !(ben && k.muhabirler?.includes(ben.id)) ? k : { ...k, kosul: undefined, kosulSon: undefined };
  if (!kalem.kararNotu && !kalem.ekTalep && !kalem.kosul) return null;
  // Toplantının notları yalnız ekranda (kullanıcı: önizlemede görünsün, basılan ve indirilen belgede olmasın).
  return (
    <div className="karar-notlari yazdirma-gizle" data-karar-notlari>
      {kalem.kosul && (
        <p data-kosul>
          <b>{t("kosul")}:</b> <span dir="auto">{kalem.kosul}</span>
          {kalem.kosulSon && <span className="sonuk"> · {t("kosulSonKisa", { gun: tarihYaz(kalem.kosulSon, dil, "kisa") })}</span>}
        </p>
      )}
      {kalem.kararNotu && (
        <p>
          <b>{t(gelisme ? "not" : "kararNotu")}:</b> <span dir="auto">{kalem.kararNotu}</span>
        </p>
      )}
      {kalem.ekTalep && (
        <p>
          <b>{t("ekTalep")}:</b> <span dir="auto">{kalem.ekTalep}</span>
        </p>
      )}
    </div>
  );
}

/** Next Day gelişmesinin altında Weekly'deki notu; yalnız ekranda (haftalik.ts → gelismeninKalemi). */
export function GelismeHaftaNotu({ g }: { g: { haftalikKalemId?: string } }) {
  const k = gelismeninKalemi(useVeri(), g);
  return k ? <KararNotlari kalem={k} gelisme /> : null;
}

/* Toplantıda karar verilirken hızlı not: kalemin bütün formunu açmadan. */
/* Kalemin düzeltilen tek alanı için: eylem bütün alanları istiyor. */
export const kalemGirdisi = (k: HaftalikKalem, g: Partial<KalemGirdisi>): KalemGirdisi => ({
  id: k.id,
  tarih: k.tarih,
  baslikId: k.baslikId,
  baslik: k.baslik,
  yer: k.yer,
  metin: k.metin,
  tur: k.tur,
  bicimler: k.bicimler,
  // Strap'siz paket isteği: verilmezse yerinde düzenlemede paket düşüyordu.
  paketIstendi: k.paketIstendi,
  paketBasligi: k.paketBasligi,
  muhabirler: k.muhabirler,
  muhabirTbc: k.muhabirTbc,
  kararNotu: k.kararNotu,
  ekTalep: k.ekTalep,
  not: k.not,
  teslimGunu: k.teslimGunu,
  saat: k.saat ?? "",
  program: k.program ?? [],
  teams: k.teams ?? [],
  muhabirYerleri: k.muhabirYerleri ?? {},
  kaynakTuru: k.kaynakTuru,
  kaynakAdi: k.kaynakAdi ?? "",
  ...g,
});

export function KararNotuFormu({ ben, hafta, kalem, kapat }: { ben: Kisi; hafta: HaftalikPlan; kalem: HaftalikKalem; kapat: () => void }) {
  const { t } = useDil();
  const [f, setF] = useState({ kararNotu: kalem.kararNotu ?? "", ekTalep: kalem.ekTalep ?? "" });
  return (
    <div className="form form-kutu ara-ust" data-karar-notu-formu>
      <label>
        {t(kararAlir(kalem) ? "kararNotu" : "not")}
        <AnmaGirdisi cokSatir rows={2} deger={f.kararNotu} degistir={(x) => setF({ ...f, kararNotu: x })} data-karar-notu />
      </label>
      {/* Ek talep paketin işi; gelişmede yalnız eskiden yazılmışsa durur. */}
      {(kararAlir(kalem) || kalem.ekTalep) && (
        <label>
          {t("ekTalep")}
          <AnmaGirdisi cokSatir rows={2} deger={f.ekTalep} degistir={(x) => setF({ ...f, ekTalep: x })} data-ek-talep />
        </label>
      )}
      <FormAlt kapat={kapat} kaydet={() => kalemKararNotu(ben, hafta.id, kalem.id, f) && (bildir(t("bKaydedildi")), kapat())} />
    </div>
  );
}

/*
 * Plandan kaldırmanın (ret) sebebi (kullanıcı: reddedildiğinde sebep yazılabilsin): karar notu olur, öneri
 * reddedilince gerekçesine geçer (kalemKarar). Not önce yazılır ki ret onu öneriye taşısın.
 */
export function RetFormu({ ben, hafta, kalem, kapat }: { ben: Kisi; hafta: HaftalikPlan; kalem: HaftalikKalem; kapat: () => void }) {
  const { t } = useDil();
  const [sebep, setSebep] = useState(kalem.kararNotu ?? "");
  const kaydet = () => {
    if (!postaliyiBirakir(kalem, t, "ret")) return;
    if (sebep.trim() !== (kalem.kararNotu ?? "")) kalemKararNotu(ben, hafta.id, kalem.id, { kararNotu: sebep, ekTalep: kalem.ekTalep ?? "" });
    if (kalemKarar(ben, hafta.id, kalem.id, "ret")) kapat();
  };
  return (
    <div className="form form-kutu ara-ust" data-ret-formu>
      <label>
        {t("retSebebi")}
        <textarea rows={2} value={sebep} onChange={(e) => setSebep(e.target.value)} dir="auto" autoFocus data-ret-sebep />
      </label>
      <FormAlt kapat={kapat} kaydet={kaydet} />
    </div>
  );
}

/*
 * Stok tablosunun satırında kalemin kararı (kullanıcı: stokta da kabul, şartlı kabul gibi seçenekler olsun):
 * toplantının düğmeleri; şartlı koşul, ret sebep formuyla (pencerede).
 */
/*
 * `hazirla`: kalemi henüz olmayan satır (Stok tablosunda Weekly'ye alınmamış teklif; kullanıcı: toplantıda
 * öbür satırlarla aynı seçenekler). Düğmeye basınca önce kalemi açar, kararı ona yazar.
 */
// `adli`: düğmelerde kısa ad (Modern Weekly'de telefonda; kullanıcı: simgeler adsızdı, ret ile sil yan yana).
export function KararSecici({ ben, hafta, kalem, hazirla, adli = false }: { ben: Kisi; hafta: HaftalikPlan; kalem?: HaftalikKalem; hazirla?: () => HaftalikKalem | null; adli?: boolean }) {
  const { t } = useDil();
  const [acik, setAcik] = useState<{ tur: "sartli" | "ret"; kalem: HaftalikKalem } | null>(null);
  return (
    <>
      {KARAR_DUGMELERI.filter((k) => k.karar !== "bilgi").map((k) => {
        const Ikon = k.ikon;
        const secili = kalem?.karar === k.karar;
        return (
          <button
            key={k.karar}
            type="button"
            // Tablonun dar durum sütununda yalnız simge; adı ipucunda ve ekran okuyucuda.
            className={`dugme dugme-kucuk${adli ? " karar-adli" : " dugme-ikon"} ${secili ? k.sinif : "dugme-ikincil"}`}
            aria-pressed={secili}
            title={t(k.ad)}
            aria-label={t(k.ad)}
            data-tablo-karar={k.karar}
            onClick={(e) => {
              e.stopPropagation();
              const hedef = kalem ?? hazirla?.();
              if (!hedef) return bildir(t("sttKaydedilemedi"));
              if (!secili && (k.karar === "sartli" || k.karar === "ret")) setAcik({ tur: k.karar, kalem: hedef });
              else if (postaliyiBirakir(hedef, t, secili ? "bekliyor" : k.karar) && kalemKarar(ben, hafta.id, hedef.id, secili ? "bekliyor" : k.karar)) bildir(t("bKaydedildi"));
            }}
          >
            <Ikon size={14} />
            {adli && <span>{t(KARAR_KISA[k.karar])}</span>}
          </button>
        );
      })}
      {acik && (
        <Pencere baslik={t(acik.tur === "sartli" ? "krSartli" : "krRet")} kapat={() => setAcik(null)}>
          {acik.tur === "sartli" ? <KosulFormu ben={ben} hafta={hafta} kalem={acik.kalem} kapat={() => setAcik(null)} /> : <RetFormu ben={ben} hafta={hafta} kalem={acik.kalem} kapat={() => setAcik(null)} />}
        </Pencere>
      )}
    </>
  );
}

/* Şartlı kabulün koşulu: toplantıda o an, kalemin bütün formunu açmadan. Kaydedince karar "şartlı" olur. */
export function KosulFormu({ ben, hafta, kalem, kapat }: { ben: Kisi; hafta: HaftalikPlan; kalem: HaftalikKalem; kapat: () => void }) {
  const { t } = useDil();
  const [kosul, setKosul] = useState(kalem.kosul ?? "");
  const [son, setSon] = useState(kalem.kosulSon ?? "");
  return (
    <div className="form form-kutu ara-ust" data-kosul-formu>
      <label>
        {t("kosul")}
        <textarea rows={2} value={kosul} onChange={(e) => setKosul(e.target.value)} dir="auto" autoFocus data-kosul-girdi />
      </label>
      <label>
        {t("kosulSon")}
        <TarihGirdisi value={son} onChange={(e) => setSon(e.target.value)} min={bugun()} data-kosul-son />
      </label>
      <FormAlt kapat={kapat} devre={!kosul.trim()} kaydet={() => postaliyiBirakir(kalem, t, "sartli") && kalemKarar(ben, hafta.id, kalem.id, "sartli", kosul, son || undefined) && kapat()} />
    </div>
  );
}
