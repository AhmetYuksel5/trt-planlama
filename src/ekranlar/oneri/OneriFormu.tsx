import { ciktiDili } from "../../ornekDili";
import { muhabirEkraniMi } from "../../yapi";
import { useRef, useState, type ReactNode } from "react";
import { Icerik, bildir, icerikAlani } from "../../bilesenler/Parcalar";
import { muhabirinBenzerOnerileri } from "../../oneriPlanlari";
import type { Durum, Oneri, OneriGorseli, SahaTalebi } from "../../veri";
import { sahaGecerli, sahaGunSayisi } from "../../saha";
import { SahaGoster, SahaKutusu } from "./SahaKutusu";
import { GorselEkleAlani } from "../../bilesenler/OneriGorselleri";
import { gunAdi, metin, tarihYaz, useDil } from "../../dil";
import { bugun, gunEkle } from "../../tarih";
import { tabloTarihi } from "../../stokTablosu";
import { BaglantiAlani, EkBilgiler, MasrafKalemleri, OneriEkleriGoster, ProgramAdaylari, ekOzeti } from "./OneriEkleri";
import { KANAL_ADI, KAYNAK_ADI, TAKIP_TUR_ADI, TUR_ADI, ulkeAdi } from "../../etiketler";
import { oneriGonder, ulkesi, type OneriGirdisi, type OneriMasrafGirdisi } from "../../eylemler";
import { SECILEN_TURLER, KANALLAR, KAYNAK_TURLERI, ONERI_EN_AZ, ONERI_SINIRI, TAKIP_BICIMI, oneriEnAzIcinde, oneriSinirIcinde, type OneriSinirAlani, TAKIP_TURLERI, ULKELER, kisiBul, useVeri, type IcerikTuru, type Kanal, type KaynakTuru, type Kisi, type OneriBicimi, type TakipTuru, type Ulke } from "../../veri";
import { MuhabirSecici, OneriBicimSecici } from "../nextday/Formlar";
import { YzBicimle } from "../../bilesenler/YzOneri";
import { SayacliAlan } from "../../bilesenler/SayacliAlan";

/*
 * Önerinin alanları tek yerde: öneri sayfası (#/oneriler/yeni) ile plan
 * ekranlarındaki "Öneri ekle" aynı formu kullanıyor. Öneri yalnız sistemden
 * gelmiyor; Planlama telefonla, mesajla ya da yüz yüze geleni muhabir adına,
 * ajans, resmî duyuru ya da başka birimden geleni muhabir dışı kaynak olarak
 * giriyor. Muhabir kaynak seçmiyor: kendi adına gönderiyor.
 */

/*
 * Planlama'nın girdiği öneri varsayılan olarak Planlama'nın (kullanıcı: muhabir
 * adına girmek mantıksızdı, muhabir zaten kendi önerisini girebiliyor): muhabir
 * yalnız işi yapacak kişi, öneri ona teklif olarak gider. Fikir gerçekten
 * muhabirden geldiyse (telefon, mesaj) "Muhabirden" seçilir, öneri onun sayılır.
 */
export type KaynakSecimi = "planlama" | "muhabir" | "baska";

export interface OneriFormDurumu {
  kaynak: KaynakSecimi;
  muhabirId: string;
  /*
   * Planlama bir olay için öneri girer, muhabiri sonra atar (kullanıcı: önce
   * hep bir muhabir adına girmek gerekiyordu). Öneri muhabirsiz ve kaynaksız
   * kaydedilir, "atanmadı" görünür; muhabir pencereden atanır (oneriMuhabirAta).
   */
  muhabirSonra: boolean;
  kaynakTuru: KaynakTuru;
  kaynakAdi: string;
  kanal: Kanal;
  ulke: Ulke;
  haberBasligi: string;
  gelisme: string;
  paketBasligi: string;
  islemeFikri: string;
  gorselIsleme: string;
  masraflar: OneriMasrafGirdisi[];
  baglantilar: string[];
  /** Masa "Program"sa muhabirin işaretlediği programlar (birden çok). */
  programAdaylari: string[];
  tur: IcerikTuru;
  bicim: OneriBicimi;
  /** Tür "Takip" seçilince muhabirin takibine giden tür. */
  takipTuru: TakipTuru;
  sahaGerekli: boolean;
  /** Saha görevi kutusu (SahaKutusu): işaret `sahaGerekli`, alanlar burada; işaret kalkınca kayda gitmez. */
  saha?: SahaTalebi;
  gorseller: OneriGorseli[];
}

export const oneriFormuBaslangic = (ben: Kisi, kanal: Kanal): OneriFormDurumu => {
  const muhabir = muhabirEkraniMi(ben);
  return {
    kaynak: muhabir ? "muhabir" : "planlama",
    muhabirId: muhabir ? ben.id : "",
    muhabirSonra: false,
    kaynakTuru: "ajans",
    kaynakAdi: "",
    kanal: muhabir ? "sistem" : kanal,
    ulke: muhabir ? ulkesi(ben.sehir) : "turkiye",
    haberBasligi: "",
    gelisme: "",
    paketBasligi: "",
    islemeFikri: "",
    gorselIsleme: "",
    masraflar: [],
    baglantilar: [],
    programAdaylari: [],
    tur: "haber",
    bicim: "pkg",
    takipTuru: "olay",
    sahaGerekli: false,
    gorseller: [],
  };
};

/*
 * Muhabirin formu dört alan (kurumun formu): strap, gelişme, işleme fikri,
 * görsel işleme; Header sorulmuyor, strap'ten (takipte 1. alan takibin
 * başlığı). Strap ve gelişme zorunlu, sınırlar aşılmaz. Planlama'nın elle
 * girdiğinde Header var, strap isteğe bağlı. Takipte paket önerilmiyor;
 * takip muhabire bağlı olduğundan muhabir dışı kaynakta seçilemiyor.
 */
export const oneriFormuGecerli = (f: OneriFormDurumu, strapGerekli = false) => {
  const takip = f.bicim === TAKIP_BICIMI;
  return (
    (f.kaynak === "baska" ? !takip : !!f.muhabirId || (f.muhabirSonra && !takip)) &&
    !!(f.haberBasligi.trim() || f.paketBasligi.trim()) &&
    !!f.gelisme.trim() &&
    (!strapGerekli || takip || !!f.paketBasligi.trim()) &&
    (!strapGerekli || (oneriSinirIcinde(f) && oneriEnAzIcinde(f, takip))) &&
    // Saha görevi istenince eksiksiz: mekan, tarih aralığı, en az dört paket (saha.ts).
    (takip || !f.sahaGerekli || (!!f.saha && sahaGecerli(f.saha)))
  );
};

/** Formdan eyleme: seçilmeyen kaynağın alanları gitmiyor, yoksa muhabir adına girilen öneri ajans gibi de görünürdü. */
export const oneriFormuGirdisi = (f: OneriFormDurumu): Omit<OneriGirdisi, "hedefTarih" | "hafta"> => ({
  muhabirId: f.kaynak !== "baska" && !f.muhabirSonra ? f.muhabirId : undefined,
  ...(f.kaynak !== "baska" && f.muhabirSonra && { muhabirSonra: true }),
  ...(f.kaynak === "planlama" && { planlama: true }),
  kaynakTuru: f.kaynak === "baska" ? f.kaynakTuru : undefined,
  kaynakAdi: f.kaynak === "baska" ? f.kaynakAdi.trim() : undefined,
  kanal: f.kanal,
  ulke: f.ulke,
  // Muhabirin formunda Header yok: 1. alan (strap; takipte takibin başlığı) Header da olur.
  haberBasligi: f.haberBasligi.trim() || f.paketBasligi.trim(),
  gelisme: f.gelisme.trim(),
  paketBasligi: f.bicim === TAKIP_BICIMI ? undefined : f.paketBasligi.trim() || undefined,
  ...(f.bicim !== TAKIP_BICIMI && {
    islemeFikri: f.islemeFikri.trim() || undefined,
    gorselIsleme: f.gorselIsleme.trim() || undefined,
    masraflar: f.masraflar,
    programAdaylari: f.tur === "program" ? f.programAdaylari : [],
  }),
  baglantilar: f.baglantilar,
  tur: f.tur,
  bicim: f.bicim,
  ...(f.bicim === TAKIP_BICIMI && { takipTuru: f.takipTuru }),
  sahaGerekli: f.sahaGerekli,
  ...(f.sahaGerekli && f.bicim !== TAKIP_BICIMI && f.saha && { saha: f.saha }),
  ...(f.gorseller?.length && { gorseller: f.gorseller }),
});

const ELLE_KANALLAR = KANALLAR.filter((k) => k !== "sistem");
const BASKA_KAYNAKLAR = KAYNAK_TURLERI.filter((k) => k !== "muhabir");

/*
 * Formun sırası (tasarımcı ajanı, onaylı öneri sayfası): formu yönlendiren
 * seçimler önde (masa ve tür, programsa programlar, zaman), sonra dört metin,
 * isteğe bağlı her şey katlı "Ek bilgiler"de (saha, masraf, bağlantı, görsel).
 */
export function OneriAlanlari({ ben, f, setF, hedef }: { ben: Kisi; f: OneriFormDurumu; setF: (f: OneriFormDurumu) => void; hedef?: ReactNode }) {
  // Görsel yüklenirken yazılan metin gitmesin: yükleme bitince formun en taze hali.
  const sonF = useRef(f);
  sonF.current = f;
  const { t } = useDil();
  const v = useVeri();
  const muhabir = muhabirEkraniMi(ben);
  const kanalSecici = (
    <label>
      {t("kanal")}
      <select value={f.kanal} onChange={(e) => setF({ ...f, kanal: e.target.value as Kanal })}>
        {ELLE_KANALLAR.map((k) => (
          <option key={k} value={k}>
            {t(KANAL_ADI[k])}
          </option>
        ))}
      </select>
    </label>
  );
  /*
   * Ülke muhabirin bulunduğu yerden geliyor, sormak gereksizdi. Yalnız saha
   * görevlendirmesi istenince (muhabir başka ülkeye gidebilir) ve muhabiri
   * olmayan kaynakta soruluyor.
   */
  const ulkeSecici = (
    <label>
      {t("ulke")}
      <select value={f.ulke} onChange={(e) => setF({ ...f, ulke: e.target.value as Ulke })} data-oneri-ulke>
        {ULKELER.map((u) => (
          <option key={u} value={u}>
            {t(ulkeAdi(u))}
          </option>
        ))}
      </select>
    </label>
  );
  const baskaKaynak = !muhabir && f.kaynak === "baska";
  const takip = f.bicim === TAKIP_BICIMI;
  return (
    <>
      {!muhabir && (
        <>
          <div>
            <div className="alan-etiket">{t("kaynak")}</div>
            <div className="sekmeler ara-ust" role="tablist" aria-label={t("kaynak")}>
              <button type="button" role="tab" aria-selected={f.kaynak === "planlama"} className={f.kaynak === "planlama" ? "acik" : ""} onClick={() => setF({ ...f, kaynak: "planlama", ...(f.bicim === TAKIP_BICIMI && { bicim: "pkg" }) })} data-oneri-kaynak="planlama">
                {t("kyPlanlama")}
              </button>
              <button type="button" role="tab" aria-selected={f.kaynak === "muhabir"} className={f.kaynak === "muhabir" ? "acik" : ""} onClick={() => setF({ ...f, kaynak: "muhabir" })} data-oneri-kaynak="muhabir">
                {t("kyMuhabirden")}
              </button>
              <button type="button" role="tab" aria-selected={f.kaynak === "baska"} className={f.kaynak === "baska" ? "acik" : ""} onClick={() => setF({ ...f, kaynak: "baska", ...(f.bicim === TAKIP_BICIMI && { bicim: "pkg" }) })}>
                {t("baskaKaynak")}
              </button>
            </div>
          </div>
          <div className="satir">
            {f.kaynak !== "baska" ? (
              <label>
                {t("muhabir")}
                <span className="tbc-satiri">
                  {!f.muhabirSonra && (
                    <MuhabirSecici
                      ic={false}
                      deger={f.muhabirId}
                      degistir={(id) => {
                        const k = kisiBul(v, id);
                        setF({ ...f, muhabirId: id, ulke: k ? ulkesi(k.sehir) : f.ulke });
                      }}
                    />
                  )}
                  {/* Olay önerisi: muhabir sonra (takip muhabire bağlı, o zaman seçilmez). */}
                  <span className="secim">
                    <input
                      type="checkbox"
                      checked={f.muhabirSonra}
                      onChange={(e) => setF({ ...f, muhabirSonra: e.target.checked, muhabirId: "", ...(e.target.checked && f.bicim === TAKIP_BICIMI && { bicim: "pkg" }) })}
                      data-oneri-muhabir-sonra
                    />
                    {t("ofMuhabirSonra")}
                  </span>
                </span>
              </label>
            ) : (
              <>
                <label>
                  {t("kaynakTuru")}
                  <select value={f.kaynakTuru} onChange={(e) => setF({ ...f, kaynakTuru: e.target.value as KaynakTuru })}>
                    {BASKA_KAYNAKLAR.map((k) => (
                      <option key={k} value={k}>
                        {t(KAYNAK_ADI[k])}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t("kaynakAdi")}
                  <input dir="auto" value={f.kaynakAdi} onChange={(e) => setF({ ...f, kaynakAdi: e.target.value })} placeholder={t("kaynakAdiIpucu")} />
                </label>
              </>
            )}
            {/* Kanal fikrin nasıl geldiği; Planlama'nın kendi önerisinde sorulmaz. */}
            {f.kaynak !== "planlama" && kanalSecici}
            {baskaKaynak && ulkeSecici}
          </div>
        </>
      )}
      {!takip && (
        <SahaKutusu
          acik={f.sahaGerekli}
          saha={f.saha}
          ana={f}
          min={bugun()}
          // Ülke artık sorulmuyor (mekan elle): işaret kalkınca da öneri muhabirin ülkesinde.
          degistir={(acik, saha) => setF({ ...f, sahaGerekli: acik, saha })}
        >
          <MasrafKalemleri l={f.masraflar} gun={sahaGunSayisi(f.saha)} degistir={(masraflar) => setF({ ...sonF.current, masraflar })} />
        </SahaKutusu>
      )}
      <div className="satir oneri-meta-satir">
        <label>
          {t("tur")}
          <select value={f.tur} onChange={(e) => setF({ ...f, tur: e.target.value as IcerikTuru })}>
            {SECILEN_TURLER.map((x) => (
              <option key={x} value={x}>
                {t(TUR_ADI[x])}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("haberTuru")}
          <OneriBicimSecici deger={f.bicim} degistir={(b) => setF({ ...f, bicim: b })} takipli={!baskaKaynak} />
        </label>
        {takip && (
          <label>
            {t("mtTakipTuru")}
            <select value={f.takipTuru} onChange={(e) => setF({ ...f, takipTuru: e.target.value as TakipTuru })} data-oneri-takip-turu>
              {TAKIP_TURLERI.map((x) => (
                <option key={x} value={x}>
                  {t(TAKIP_TUR_ADI[x])}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {f.tur === "program" && !takip && <ProgramAdaylari secili={f.programAdaylari} degistir={(programAdaylari) => setF({ ...f, programAdaylari })} />}
      {hedef}
      {!muhabir && (
        <label>
          {t("haberBasligi")}
          <input {...icerikAlani} value={f.haberBasligi} onChange={(e) => setF({ ...f, haberBasligi: e.target.value })} placeholder={metin("haberBasligiIpucu", ciktiDili())} data-oneri-header />
        </label>
      )}
      {!muhabir && f.kaynak !== "baska" && <EsUyarisi v={v} muhabirId={f.muhabirId} header={f.haberBasligi} />}
      <OneriMetinAlanlari f={f} setF={(p) => setF({ ...f, ...p })} strapli={muhabir || !takip} islemeli={!takip} strapIstege={!muhabir} kendi={muhabir} />
      <YzBicimle
        deger={f}
        muhabirId={muhabir ? ben.id : f.kaynak !== "baska" ? f.muhabirId : undefined}
        strapli={!takip}
        uygula={(p) => setF({ ...f, ...p, paketBasligi: p.paketBasligi ?? f.paketBasligi, bicim: p.bicim ?? f.bicim })}
      />
      <EkBilgiler ozet={ekOzeti(t, f)} dolu={f.masraflar.length > 0 || f.baglantilar.length > 0 || (f.gorseller?.length ?? 0) > 0}>
      {/* Saha görevinde masraf saha kutusunda (yukarıda). */}
      {!takip && !f.sahaGerekli && <MasrafKalemleri l={f.masraflar} degistir={(masraflar) => setF({ ...sonF.current, masraflar })} />}
      <BaglantiAlani l={f.baglantilar} degistir={(baglantilar) => setF({ ...sonF.current, baglantilar })} />
      <GorselEkleAlani ben={ben} klasor={muhabir ? ben : kisiBul(v, f.muhabirId)} gorseller={f.gorseller ?? []} degistir={(gorseller) => setF({ ...sonF.current, gorseller })} />
      </EkBilgiler>
    </>
  );
}

/*
 * Dört sınırlı alan, kurumun formundaki sırayla (OneriAlanlari, masanın
 * önerisi ve KisaOneriFormu ortak). Takipte yalnız ilk ikisi. `kendi`:
 * muhabirin kendi gönderimi, sayaçta alt sınır görünür (strap 15, gelişme 50).
 * Teslim, masraf ve program artık burada değil: zaman formun başında,
 * masraf ve bağlantı "Ek bilgiler"de, program masa "Program"sa adaylarla.
 */
export function OneriMetinAlanlari({
  f,
  setF,
  strapli,
  islemeli,
  strapIstege,
  kendi,
}: {
  f: { paketBasligi?: string; gelisme: string; islemeFikri?: string; gorselIsleme?: string };
  setF: (p: Partial<Record<OneriSinirAlani, string>>) => void;
  strapli: boolean;
  islemeli: boolean;
  /** Planlama'nın girdiğinde strap zorunlu değil. */
  strapIstege?: boolean;
  kendi?: boolean;
}) {
  const { t } = useDil();
  return (
    <>
      {strapli && (
        <SayacliAlan etiket="ofStrap" deger={f.paketBasligi ?? ""} degistir={(x) => setF({ paketBasligi: x })} sinir={ONERI_SINIRI.paketBasligi} satir={2} veri="oneri-strap" enAz={kendi ? ONERI_EN_AZ.paketBasligi : undefined} ek={strapIstege && <span className="ipucu">{t("varsa")}</span>} />
      )}
      <SayacliAlan etiket="ofGelisme" deger={f.gelisme} degistir={(x) => setF({ gelisme: x })} sinir={ONERI_SINIRI.gelisme} satir={4} veri="oneri-gelisme" enAz={kendi ? ONERI_EN_AZ.gelisme : undefined} />
      {islemeli && (
        <>
          <SayacliAlan etiket="ofIsleme" deger={f.islemeFikri ?? ""} degistir={(x) => setF({ islemeFikri: x })} sinir={ONERI_SINIRI.islemeFikri} satir={3} veri="oneri-isleme" />
          <SayacliAlan etiket="ofGorsel" deger={f.gorselIsleme ?? ""} degistir={(x) => setF({ gorselIsleme: x })} sinir={ONERI_SINIRI.gorselIsleme} satir={3} veri="oneri-gorsel" />
        </>
      )}
    </>
  );
}

/* Önerinin işleme fikri ve görsel işlemesi: ayrıntıda ve pencerede, yazılmışsa. */
export function OneriIslemeMetinleri({ o }: { o: Pick<Oneri, "id" | "islemeFikri" | "gorselIsleme" | "teslimTahmini" | "ekMasraf" | "programId" | "programAdaylari" | "masraflar" | "baglantilar" | "saha"> }) {
  const v = useVeri();
  const program = o.programId ? (v.programlar ?? []).find((p) => p.id === o.programId) : undefined;
  return (
    <>
      {([["ofIsleme", o.islemeFikri, "isleme"], ["ofGorsel", o.gorselIsleme, "gorsel"]] as const).map(([k, x, ad]) =>
        x ? (
          <div className="ara-ust-2" key={k} data-oneri-metni={ad}>
            <div className="alan-etiket">
              <Icerik>{metin(k, ciktiDili())}</Icerik>
            </div>
            <div className="metin-kutu">
              <Icerik blok>{x}</Icerik>
            </div>
          </div>
        ) : null,
      )}
      {(o.teslimTahmini || o.ekMasraf || program) && (
        <div className="satir ara-ust-2 oneri-ek-bilgi" data-oneri-ek-bilgi>
          {o.teslimTahmini && (
            <span>
              <Icerik>{metin("ofTeslim", ciktiDili())}</Icerik>: <bdi dir="ltr">{tabloTarihi(o.teslimTahmini)}</bdi>
            </span>
          )}
          {program && (
            <span>
              <Icerik>{metin("ofProgram", ciktiDili())}</Icerik>: <Icerik>{program.ad}</Icerik>
            </span>
          )}
          {o.ekMasraf && (
            <span>
              <Icerik>{metin("ofMasraf", ciktiDili())}</Icerik>: <bdi dir="auto">{o.ekMasraf}</bdi>
            </span>
          )}
        </div>
      )}
      {/* Saha görevi: mekan, uzaklık, tarihler, paketler (planlamacı değerlendirirken görsün). */}
      {o.saha && <SahaGoster saha={o.saha} oneriId={o.id} />}
      <OneriEkleriGoster o={o} />
    </>
  );
}

/*
 * Planlamacı muhabir adına öneri girerken muhabirin aynı haberi zaten göndermişse:
 * elle girilen ikinci kayıt plana girince muhabirin kendi önerisi "değerlendiriliyor"da
 * kalıyordu. Engellemez, gösterir; asıl öneri bağlantıdan açılır.
 */
function EsUyarisi({ v, muhabirId, header }: { v: Durum; muhabirId: string; header: string }) {
  const { t } = useDil();
  const esler = muhabirinBenzerOnerileri(v, muhabirId, header);
  if (!esler.length) return null;
  return (
    <p className="uyari-satiri" data-es-uyari>
      {t("esOneriVar")}:{" "}
      {esler.map((x, i) => (
        <span key={x.id}>
          {i > 0 && " · "}
          <a href={`#/oneriler/${x.id}`} target="_blank" rel="noopener">
            <Icerik>{x.haberBasligi}</Icerik>
          </a>
        </span>
      ))}
    </p>
  );
}

/**
 * Plan ekranındaki "Öneri ekle": hedef sabit (Next Day'de planın günü,
 * haftalıkta haftanın Cumartesi'si). Öneri her durumda listeye "yeni"
 * olarak düşüyor; "hemen" düğmesi kaydedip plana ekleme formunu açıyor,
 * çünkü toplantıda karar çoğu zaman o an veriliyor.
 */
export function ElleOneriFormu({
  ben,
  hedefTarih,
  hafta,
  hemenMetni,
  kaydet,
  kapat,
}: {
  ben: Kisi;
  hedefTarih?: string;
  hafta?: string;
  hemenMetni?: string;
  kaydet: (id: string, hemen: boolean) => void;
  kapat: () => void;
}) {
  const { t, dil } = useDil();
  const [f, setF] = useState(() => oneriFormuBaslangic(ben, "telefon"));
  /*
   * Weekly'den girilen öneride gün soruluyor (kullanıcı: öneri hangi günün,
   * belli olmuyordu; yalnız haftaya bağlanıyordu). Gün seçilirse öneri o günü
   * taşır, hafta günden çıkar; "zamana bağlı değil" eskisi gibi yalnız hafta.
   */
  const gunler = hafta ? Array.from({ length: 7 }, (_, i) => gunEkle(hafta, i)) : [];
  const [gun, setGun] = useState("");
  const [bitis, setBitis] = useState("");
  const gecerli = oneriFormuGecerli(f) && (!hafta || !!gun);
  const gonder = (hemen: boolean) => {
    if (!confirm(t("eminMisin"))) return;
    const tarihli = !!hafta && gun !== "yok";
    const zaman = !hafta ? { hedefTarih, hafta } : tarihli ? { hedefTarih: gun, bitisTarih: bitis > gun ? bitis : undefined } : { hafta };
    const id = oneriGonder(ben, { ...oneriFormuGirdisi(f), ...zaman });
    if (id && f.bicim === TAKIP_BICIMI) {
      bildir(t("bTakipKaydedildi"));
      kapat();
    } else if (id) {
      bildir(t("bOneriKaydedildi"));
      kaydet(id, hemen);
    } else bildir(t("oneriGitmedi"));
  };
  return (
    <div className="form form-kutu ara-alt-2 elle-oneri">
      {hafta && (
        <div className="satir">
          <label>
            {t("gun")}
            <select
              value={gun}
              onChange={(e) => {
                setGun(e.target.value);
                if (bitis && bitis <= e.target.value) setBitis("");
              }}
              data-elle-oneri-gun
            >
              <option value="" disabled>
                {t("hfGunSec")}
              </option>
              {gunler.map((g) => (
                <option key={g} value={g}>
                  {gunAdi(g, dil)} {tarihYaz(g, dil, "kisa")}
                </option>
              ))}
              <option value="yok">{t("zamanaBagliDegil")}</option>
            </select>
          </label>
          {gun && gun !== "yok" && (
            <label>
              {t("bitis")}
              <select value={bitis} onChange={(e) => setBitis(e.target.value)} data-elle-oneri-bitis>
                <option value="">—</option>
                {gunler
                  .filter((g) => g > gun)
                  .map((g) => (
                    <option key={g} value={g}>
                      {gunAdi(g, dil)} {tarihYaz(g, dil, "kisa")}
                    </option>
                  ))}
              </select>
            </label>
          )}
        </div>
      )}
      <OneriAlanlari ben={ben} f={f} setF={setF} />
      <div className="form-alt">
        <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={kapat}>
          {t("iptal")}
        </button>
        <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => gonder(false)} disabled={!gecerli}>
          {t("kaydet")}
        </button>
        {hemenMetni && (
          <button type="button" className="dugme dugme-kucuk" onClick={() => gonder(true)} disabled={!gecerli}>
            {hemenMetni}
          </button>
        )}
      </div>
    </div>
  );
}
