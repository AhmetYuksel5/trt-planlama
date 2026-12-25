import { OneriyiAc } from "../oneri/OneriyiAc";
import { ciktiDili } from "../../ornekDili";
import { BicimliMetin } from "../../bilesenler/BicimliMetin";
import { Ban, CalendarClock, Check, CircleCheck, Eye, Hourglass, MessageSquarePlus, Package, Pencil, Trash2, Undo2, X } from "lucide-react";
import { AnmaGirdisi } from "../../bilesenler/Anma";
import { useState, type ReactNode } from "react";
import { Gorusler, KalemTeslimGunu, KararRozeti, bicimSatiri, kalemMasaEtiketi, kalemPaketli, gelismeKalemi, kalemPkgEtiketi, kalemStrapYazisi } from "../../bilesenler/Haftalik";
import { Icerik, Pencere, Rozet, TbcKutusu, TbcliSatir, TurRozeti, bildir, icerikAlani } from "../../bilesenler/Parcalar";
import { gunAdi, metin, tarihYaz, useDil, type Anahtar } from "../../dil";
import { BICIM_ADI, INHOUSE, TBC, TUR_ADI, kisiAr, muhabirUnvani, satir, sehirAdi, sehirAr } from "../../etiketler";
import { KalemPostaDugmesi, postaliyiBirakir } from "./Takdir";
import { kalemKarar, kalemKararNotu, kalemKaydet, kalemSil, type KalemGirdisi } from "../../eylemler";
import { gelismeninKalemi, gundemde, haftaGunleri, kararAlir, kalemIcerigiVar, kalemKilitli, haftaninDosyalari, teslimGunuSorulur, kalemPaketParcalari, kalemYapimTbc } from "../../haftalik";
import { BICIMLER, SECILEN_TURLER, baslikBul, kisiBul, oneriBul, paketBul, planBul, useVeri, type Bicim, type HaftalikKalem, type HaftalikPlan, type IcerikTuru, type Karar, type Kisi } from "../../veri";
import { haftalikDuzenler, kararNotuYazabilir, kararVerebilir, sartGorur } from "../../yetki";
import { useBen } from "../../oturum";
import { GelismeProgrami, GelismeTeamSatirlari, IkonDugme } from "../nextday/Bolumler";
import { vardiyaYaz } from "../../tarih";
import { FormAlt, FormAyrintilari, INHOUSE_SECIMI, MuhabirSecici, TBC_SECIMI, ScheduleAlani, TeamsAlani } from "../nextday/Formlar";
import { useTelefon } from "../takvim/ortak";
import { SaatGirdisi } from "../../bilesenler/TarihSaat";
import { oneriMasaKolu } from "../../masaEtiketi";
import { YzKisalt, YzKisaltSerit } from "../../bilesenler/YzKisalt";
import { KisiCipi } from "../../bilesenler/KisiCipi";
import { IslemMenusu } from "../../bilesenler/IslemMenusu";
import { PaylasMenusu, PaylasSatirlari } from "../../bilesenler/Paylas";
import { TarihGirdisi } from "../../bilesenler/TarihSaat";
import { bugun } from "../../tarih";
import { useYeniTasarim } from "../../tasarimSecimi";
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
  // Dosyanın "Gelişme ekle"si: PKG formda düğmeyle açılıyor, ayrı davranış yok.
  gelisme: _gelisme = false,
  kaydedildi,
  gelismeKalemId,
  kapat,
  yerSabit = false,
}: {
  ben: Kisi;
  hafta: HaftalikPlan;
  mevcut?: HaftalikKalem;
  tarih?: string;
  dosya?: string;
  sonra?: string;
  ilk?: Partial<Pick<HaftalikKalem, "baslik" | "yer" | "metin" | "tur" | "muhabirler">>;
  /** Dosyanın altına ek paket: Strap önde ve zorunlu, metin isteğe bağlı. */
  pkg?: boolean;
  /** Dosyanın gelişmesi (Next Day'in gelişmesi gibi): Strap sorulmaz, paket "PKG ekle"den ayrı kalem. */
  gelisme?: boolean;
  kaydedildi?: (id: string) => void;
  /** Gelişmenin "PKG ekle"si: yeni paket o gelişmeye bağlı açılır (Next Day'deki gibi). */
  gelismeKalemId?: string;
  kapat: () => void;
  /** Karttan açılan yeni kalem (Modern Weekly, telefon): gün ve dosya karttan belli, sorulmaz; form asıl alanla başlar. */
  yerSabit?: boolean;
}) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const [f, setF] = useState({
    tarih: mevcut ? (mevcut.tarih ?? "") : (tarih ?? ""),
    baslikId: mevcut?.baslikId ?? dosya ?? "",
    yeniBaslik: "",
    // "Olayın adı" kalktı (kullanıcı: dosya başlığı ve yer var, olay gerekirse Yer'e "/" ile): eski kaydın adı Yer'e katılır.
    yer: yerOlay(mevcut?.yer ?? ilk?.yer, mevcut?.baslik ?? (ilk?.baslik !== ilk?.metin ? ilk?.baslik : undefined)),
    metin: mevcut?.metin ?? ilk?.metin ?? "",
    tur: mevcut?.tur ?? ilk?.tur ?? ((tarih ? "haber" : "feature") as IcerikTuru),
    bicimler: mevcut?.bicimler ?? ((pkg || !tarih ? ["pkg"] : []) as Bicim[]),
    paketIste: pkg || (mevcut ? !!mevcut.paketIstendi || (!!mevcut.paketBasligi && mevcut.bicimler.some((b) => b !== "canli")) : !tarih),
    paketBasligi: mevcut?.paketBasligi ?? "",
    muhabirler: mevcut?.muhabirler ?? ilk?.muhabirler ?? ([] as string[]),
    muhabirTbc: !!mevcut?.muhabirTbc,
    yapimTbc: !!mevcut?.yapimTbc,
    inhouse: !!mevcut?.inhouse,
    muhabirAdi: mevcut?.inhouse ? mevcut.muhabirAdi ?? "" : "",
    kararNotu: mevcut?.kararNotu ?? "",
    ekTalep: mevcut?.ekTalep ?? "",
    not: mevcut?.not ?? "",
    teslimGunu: mevcut?.teslimGunu ?? "",
    // Next Day gelişmesinin alanları (saat, muhabirin yeri, Teams, Schedule); kaynak kalktı (kullanıcı: kullanılmıyor).
    saat: mevcut?.saat ?? "",
    muhabirYerleri: mevcut?.muhabirYerleri ?? ({} as Record<string, string>),
    teams: mevcut?.teams ?? [],
    schedule: !!mevcut?.program?.length,
    program: mevcut?.program ?? [],
    gelismeKalemId: mevcut ? (mevcut.gelismeKalemId ?? "") : (gelismeKalemId ?? ""),
  });
  const telefon = useTelefon();
  // Yalnız bu haftanın dosyaları: her hafta boş başlıyor, eski haftaların dosyaları önüne gelmiyor.
  const haftanin = new Set([...haftaninDosyalari(hafta), f.baslikId]);
  const dosyalar = v.basliklar.filter((b) => haftanin.has(b.id));
  // Günsüz ("Stok ve programlar") kalem ve "PKG ekle" hep paket; günlü kalemde PKG düğmesi.
  const paketIstenir = pkg || !f.tarih || f.paketIste;
  /*
   * Paketin gelişmesi (kullanıcı: Next Day'deki gibi gelişmenin altında birden çok PKG): aynı gün ve dosyadaki
   * gelişme kalemleri; kendisi değil. Dosyasız ve günsüz kalemde yok.
   */
  const gelismeAdaylari = f.tarih && f.baslikId && f.baslikId !== YENI_DOSYA ? hafta.kalemler.filter((x) => x.id !== mevcut?.id && x.tarih === f.tarih && x.baslikId === f.baslikId && gundemde(x) && gelismeKalemi(x)) : [];
  const kaydet = () => {
    const { schedule, program, paketIste: _p, ...g } = f;
    const id = kalemKaydet(ben, hafta.id, {
      ...g,
      baslik: "",
      // Paketsiz satırda masa yok (kullanıcı: masa yalnız paketi kimin yapacağıyla ilgili); gelişme haber olarak Next Day'e geçer.
      tur: paketIstenir ? g.tur : "haber",
      // PKG'siz satırda paket biçimi ve Strap gitmez; eski kayıttaki LIVE veride kalır.
      bicimler: paketIstenir ? g.bicimler : g.bicimler.filter((b) => b === "canli"),
      paketBasligi: paketIstenir ? g.paketBasligi : "",
      paketIstendi: paketIstenir,
      // In-house yalnız paketli kalemde; PKG kaldırılınca düşer.
      inhouse: paketIstenir && f.inhouse,
      yapimTbc: paketIstenir && f.yapimTbc,
      program: schedule ? program : [],
      id: mevcut?.id,
      baslikId: f.baslikId === YENI_DOSYA ? undefined : f.baslikId,
      yeniBaslik: f.baslikId === YENI_DOSYA ? f.yeniBaslik : undefined,
      // Gelişme bağı yalnız paketli kalemde ve seçilen gelişme hâlâ aynı gün ve dosyadaysa.
      gelismeKalemId: paketIstenir && gelismeAdaylari.some((x) => x.id === f.gelismeKalemId) ? f.gelismeKalemId : "",
    }, gelismeKalemId && !mevcut ? gelismeKalemId : sonra);
    if (id) {
      bildir(t("bKaydedildi"));
      kaydedildi?.(id);
      kapat();
    }
  };
  /*
   * PKG açılınca masa önerinin masasından: öneri bir masaya sorulup "Uygundur" dendiyse o masanın kolu
   * (masaEtiketi.ts → oneriMasaKolu); gelişme olarak duran kalemin türü "haber".
   */
  const paketSec = (x: boolean) =>
    setF({
      ...f,
      paketIste: x,
      bicimler: x && !f.bicimler.some((b) => b !== "canli") ? [...f.bicimler, "pkg"] : f.bicimler,
      tur: x && f.tur === "haber" ? (oneriMasaKolu(v, mevcut?.oneriId) ?? f.tur) : f.tur,
    });
  const bicimDegistir = (b: Bicim) => setF({ ...f, bicimler: f.bicimler.includes(b) ? f.bicimler.filter((x) => x !== b) : [...f.bicimler, b] });
  const yeniDosya = f.baslikId === YENI_DOSYA && (
    <label>
      {t("yeniDosya")}
      <input {...icerikAlani} value={f.yeniBaslik} onChange={(e) => setF({ ...f, yeniBaslik: e.target.value })} placeholder={metin("dosyaIpucu", ciktiDili())} data-kalem-yeni-dosya />
    </label>
  );
  const gunSecimi = (
    <label>
      {t("gun")}
      <select value={f.tarih} onChange={(e) => setF({ ...f, tarih: e.target.value })} data-kalem-gun>
        {haftaGunleri(hafta.baslangic).map((g) => (
          <option key={g} value={g}>
            {gunAdi(g, dil)} {tarihYaz(g, dil, "kisa")}
          </option>
        ))}
        {/* Stok ve programlar Weekly'de yok (Stok sayfasında); yalnız eski günsüz kalem düzenlenirken. */}
        {mevcut && !mevcut.tarih && <option value="">{t("stokVeProgramlar")}</option>}
      </select>
    </label>
  );
  const dosyaSecimi = (
    <label>
      {t("dosya")}
      <select value={f.baslikId} onChange={(e) => setF({ ...f, baslikId: e.target.value })} data-kalem-dosya>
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
  const dosyaAdi = baslikBul(v, f.baslikId)?.ad;

  return (
    <div className="form form-kutu ara-ust-2">
      {gunBelli && (
        <div className="form-baglam" data-kalem-baglam>
          <b>
            {gunAdi(f.tarih, dil)} {tarihYaz(f.tarih, dil, "kisa")}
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
          {!gunBelli && gunSecimi}
          {!dosyaBelli && dosyaSecimi}
        </div>
      )}
      {!mevcut && yeniDosya}
      {/* Günü olmayan paket önerisinde teslim günü (kullanıcı: zamana bağlı olmayabilir ama teslim süresi mutlaka belirlenir). */}
      {teslimGunuSorulur({ tarih: f.tarih || undefined, bicimler: f.bicimler }) && (
        <label>
          {t("teslimGunu")}
          <TarihGirdisi
            value={f.teslimGunu}
            min={f.teslimGunu && f.teslimGunu < bugun() ? f.teslimGunu : bugun()}
            onChange={(e) => setF({ ...f, teslimGunu: e.target.value })}
            data-kalem-teslim-gunu
          />
        </label>
      )}
      <div className="satir">
        <label>
          {t("yer")}
          <input {...icerikAlani} value={f.yer} onChange={(e) => setF({ ...f, yer: e.target.value })} placeholder={metin("yerIpucu", ciktiDili())} data-kalem-yer />
        </label>
        <label className="alan-dar">
          {t("saat")}
          <SaatGirdisi value={f.saat} onChange={(e) => setF({ ...f, saat: e.target.value })} data-kalem-saat />
        </label>
      </div>
      <label>
        {/* Strap'li paketin metni isteğe bağlı (kalemIcerigiVar): metinsiz PKG kalemi de kaydedilir. */}
        {t("metin")} {(pkg || !!f.paketBasligi.trim()) && <span className="ipucu">{t("varsa")}</span>}
        <textarea {...icerikAlani} rows={3} value={f.metin} onChange={(e) => setF({ ...f, metin: e.target.value })} placeholder={metin("kalemMetniIpucu", ciktiDili())} />
      </label>
      <YzKisalt metin={f.metin} degistir={(m) => setF((x) => ({ ...x, metin: m }))} />
      <div>
        <div className="alan-etiket">{t("muhabirler")}</div>
        {f.muhabirler.length > 0 && (
          <div className="cipler ara-ust">
            {f.muhabirler.map((id) => {
              const k = kisiBul(v, id);
              return (
                <span key={id} className="cip" data-kalem-muhabir={id}>
                  {ad(k)}
                  {/* Muhabirin o günkü yeri: şehrinden başka yerdeyse burada (Next Day'deki gibi). */}
                  <input
                    {...icerikAlani}
                    className="cip-yer"
                    value={f.muhabirYerleri[id] ?? ""}
                    placeholder={sehirAr(k?.sehir)}
                    aria-label={t("yer")}
                    title={k ? sehirAdi(k.sehir) : undefined}
                    data-kalem-muhabir-yer={id}
                    onChange={(e) => setF((x) => ({ ...x, muhabirYerleri: { ...x.muhabirYerleri, [id]: e.target.value } }))}
                  />
                  <button type="button" onClick={() => setF({ ...f, muhabirler: f.muhabirler.filter((x) => x !== id) })} aria-label={t("cikar")} title={t("cikar")}>
                    <X size={13} />
                  </button>
                </span>
              );
            })}
          </div>
        )}
        <div className="ara-ust">
          {/* In-house yalnız PKG'de (kullanıcı: Output'un paketi); seçilince muhabirler ve TBC kalkar. */}
          {f.inhouse ? (
            <span className="cipler" data-kalem-inhouse>
              <span className="cip">
                <span lang="en">{INHOUSE}</span>
                <button type="button" onClick={() => setF({ ...f, inhouse: false, muhabirAdi: "" })} aria-label={t("cikar")} title={t("cikar")}>
                  <X size={13} />
                </button>
              </span>
              <input {...icerikAlani} value={f.muhabirAdi} onChange={(e) => setF({ ...f, muhabirAdi: e.target.value })} placeholder={t("inhouseHazirlayan")} aria-label={t("inhouseHazirlayan")} data-inhouse-adi />
            </span>
          ) : (
            <MuhabirSecici
              tbc={!f.muhabirler.length}
              deger={f.muhabirTbc ? TBC_SECIMI : ""}
              degistir={(id) =>
                id === TBC_SECIMI || !id ? setF({ ...f, muhabirTbc: !!id }) : id === INHOUSE_SECIMI ? setF({ ...f, inhouse: true, muhabirler: [], muhabirTbc: false }) : !f.muhabirler.includes(id) && setF({ ...f, muhabirler: [...f.muhabirler, id], muhabirTbc: false })
              }
              bosEtiket={t("muhabirEkle")}
              inhouse={paketIstenir}
            />
          )}
        </div>
      </div>
      {/*
        * Tek PKG düğmesi ("Yalnız gelişme / Paket iste" yerine, kullanıcı): açılınca Strap, biçim ve masa.
        * Strap'i ya da muhabiri olmayan PKG "PKG … TBC" notu: Weekly'de karar beklemez, Next Day'in önüne düşer (haftalik.ts → pkgNotu).
        */}
      {!pkg && !!f.tarih && (
        <label className="secim-cip" data-kalem-pkg-dugmesi>
          <input type="checkbox" checked={f.paketIste} onChange={(e) => paketSec(e.target.checked)} data-kalem-paket-iste />
          PKG
        </label>
      )}
      {paketIstenir && (
        <div className="form kalem-pkg-alani" data-kalem-pkg-alani>
          <label>
            {t("onerilenPaketBasligi")} {!pkg && <span className="ipucu">{t("varsa")}</span>}
            <input {...icerikAlani} value={f.paketBasligi} onChange={(e) => setF({ ...f, paketBasligi: e.target.value })} data-kalem-strap />
          </label>
          <TbcKutusu secili={f.yapimTbc} degistir={(x) => setF({ ...f, yapimTbc: x })} />
          {gelismeAdaylari.length > 0 && (
            <label>
              {t("kalemGelismesi")}
              <select value={f.gelismeKalemId} onChange={(e) => setF({ ...f, gelismeKalemId: e.target.value })} data-kalem-gelisme>
                <option value="">{t("gelismesiz")}</option>
                {gelismeAdaylari.map((x) => (
                  <option key={x.id} value={x.id}>
                    {(yerOlay(x.yer, x.baslik) ? `${yerOlay(x.yer, x.baslik)} / ` : "") + (x.metin || x.paketBasligi || "").slice(0, 80)}
                  </option>
                ))}
              </select>
            </label>
          )}
          {/* LIVE kalemde seçilmez (kullanıcı: iki yerde görünüyordu); dosyanın LIVE'ı ve "Canlı yayın ekle" var. */}
          <fieldset className="secim-grubu" aria-label={t("bicimSatiri")}>
            {BICIMLER.filter((b) => b !== "canli").map((b) => (
              <label key={b} className="secim-cip">
                <input type="checkbox" checked={f.bicimler.includes(b)} onChange={() => bicimDegistir(b)} />
                {t(BICIM_ADI(b))}
              </label>
            ))}
          </fieldset>
          <label className="alan-dar">
            {t("tur")}
            <select value={f.tur} onChange={(e) => setF({ ...f, tur: e.target.value as IcerikTuru })} data-kalem-masa-sec>
              {SECILEN_TURLER.map((x) => (
                <option key={x} value={x}>
                  {t(TUR_ADI[x])}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      <label>
        {t("kalemNotu")}
        <AnmaGirdisi deger={f.not} degistir={(x) => setF({ ...f, not: x })} />
      </label>
      {/* Teams, Schedule ve (düzenlemede) gün/dosya taşıma; telefonda katlı. */}
      <FormAyrintilari telefon={telefon} acik={!!(f.teams.length || f.schedule)}>
        {mevcut && (
          <div className="satir" data-kalem-tasi>
            {gunSecimi}
            {dosyaSecimi}
          </div>
        )}
        {mevcut && yeniDosya}
        <TeamsAlani teams={f.teams} degistir={(teams) => setF((x) => ({ ...x, teams }))} />
        <ScheduleAlani acik={f.schedule} program={f.program} degistir={(schedule, program) => setF((x) => ({ ...x, schedule, program }))} />
      </FormAyrintilari>
      {/* Toplantının söyledikleri: hazırlıkta yok, toplantıda ya da önceden yazılmışsa var. */}
      {(hafta.durum === "toplantida" || f.kararNotu || f.ekTalep) && (
        <>
          <label>
            {t("kararNotu")}
            <AnmaGirdisi cokSatir rows={2} deger={f.kararNotu} degistir={(x) => setF({ ...f, kararNotu: x })} data-karar-notu />
          </label>
          <label>
            {t("ekTalep")}
            <AnmaGirdisi cokSatir rows={2} deger={f.ekTalep} degistir={(x) => setF({ ...f, ekTalep: x })} data-ek-talep />
          </label>
        </>
      )}
      <FormAlt kapat={kapat} kaydet={kaydet} devre={!kalemIcerigiVar(f) || (f.baslikId === YENI_DOSYA && !f.yeniBaslik.trim())} />
    </div>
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
  if (duzenle) return <KalemFormu ben={ben} hafta={hafta} mevcut={kalem} kapat={() => setDuzenle(false)} />;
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
          {kalem.metin.trim() && (
            <Icerik blok className="kalem-satiri">
              {kalem.yer && <b>{kalem.yer} / </b>}
              <BicimliMetin metin={kalem.metin} />
              {kalem.saat && <b data-gelisme-saat-eki> {vardiyaYaz(kalem.saat)}</b>}
            </Icerik>
          )}
          <GelismeProgrami g={kalem} />
          {/* Paket önerisi Next Day'deki gibi: "YER / strap / muhabir". */}
          {/* Birden çok muhabirde paket satırı "YER / strap", muhabirler altta unvanla (çıktıdaki gibi). */}
          {kalemPaketli(kalem) && (
            <div data-kalem-pkg>
              <Icerik blok className="kalem-satiri">
                {/* Next Day'in paket satırı gibi: bölüm paketlerin, durumu rozette (kullanıcı); önek yalnız karışık listede. */}
                {!satirda && <b>{kalemPkgEtiketi(kalem)} · </b>}
                <TbcliSatir metin={satir(kalemPaketParcalari(v, kalem).yer, kalemStrapYazisi(kalem), kalemPaketParcalari(v, kalem).muhabir)} tbc={kalemYapimTbc(v, kalem)} />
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
          {!kalemPaketli(kalem) && kalem.muhabirler.length > 0 && (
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
          <GelismeTeamSatirlari g={kalem} v={v} />
          {/* Konu (olayın adı) belgedeki gibi altta, Next Day'in paket satırı gibi. */}
          {kalem.baslik && (
            <Icerik blok className="kalem-satiri">
              {kalem.yer && <b>{kalem.yer} / </b>}
              {kalem.baslik}
            </Icerik>
          )}
          <small>
            {yeni && kalem.muhabirler.map((id) => <KisiCipi key={id} ben={ben} kisi={kisiBul(v, id)} konu={kalem.paketBasligi || kalem.metin} sade />)}
            {(!satirda || (kalem.tur !== "haber" && !kalemMasaEtiketi(kalem, v))) && <TurRozeti tur={kalem.tur} />}
            {bicimSatiri(kalem) && <bdi dir="ltr">{bicimSatiri(kalem)}</bdi>}
            <KararRozeti kalem={kalem} />
            <KalemTeslimGunu kalem={kalem} />
            {/* Öneriden gelen kalem: Next Day'deki gibi simge, pencere plan ekranının üstünde (sayfa değişmez). */}
            {oneri && !satirda && <OneriyiAc oneriId={oneri.id} />}
          </small>
          {kalem.not && (
            <p className="kalem-notu" dir="auto">
              {kalem.not}
            </p>
          )}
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
          {pkgEkle && duzenler && (
            <span data-gelisme-pkg-ekle={kalem.id}>
              <IkonDugme ikon={<Package size={15} />} etiket={t("gelismeyePkgEkle")} onClick={pkgEkle} />
            </span>
          )}
          {duzenler && (
            <>
              <IkonDugme ikon={<Pencil size={15} />} etiket={t("duzenle")} onClick={() => setDuzenle(true)} />
              <YzKisaltSerit metin={kalem.metin} kaydet={(m) => kalemKaydet(ben, hafta.id, kalemGirdisi(kalem, { metin: m }))} />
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
      {kosulFormu && <KosulFormu ben={ben} hafta={hafta} kalem={kalem} kapat={() => setKosulFormu(false)} />}
      {retFormu && <RetFormu ben={ben} hafta={hafta} kalem={kalem} kapat={() => setRetFormu(false)} />}
      {notFormu && <KararNotuFormu ben={ben} hafta={hafta} kalem={kalem} kapat={() => setNotFormu(false)} />}
    </div>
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
