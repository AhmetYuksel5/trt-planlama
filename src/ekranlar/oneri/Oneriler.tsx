import { useEsitYazis } from "../../bilesenler/esitYazis";
import { muhabirEkraniMi } from "../../yapi";
import { GeriBag } from "../../bilesenler/GeriBag";
import { ONERI_ETIKETLERI, esCiftleri, takibinOnerisi, oneriEtiketleri, oneriPlanGunu, oneriSonGunu, type OneriEtiketi } from "../../oneriPlanlari";
import { GUN_GRUPLARI, ONERI_SEKMELERI, oneriGunGrubu, oneriSekmesi, type GunGrubu, type OneriSekmesi } from "../../oneriSekmeleri";
import { IslemMenusu } from "../../bilesenler/IslemMenusu";
import { MuhabireOneriPenceresi } from "./Yazisma";
import { Copy, Eye, Inbox, Lightbulb, Megaphone, Plus, Search, Send, SlidersHorizontal, X } from "lucide-react";
import { useTelefon } from "../takvim/ortak";
import { useState } from "react";
import { Bos, Icerik, Kart, NotKutu, Pencere, bildir } from "../../bilesenler/Parcalar";
import { OneriDurumRozeti, OneriPlanEtiketleri, OneriTablosu, useKaynakMetni } from "../../bilesenler/Tablolar";
import { tarihYaz, useDil, type Anahtar } from "../../dil";
import { fikraCevapla, oneriGonder } from "../../eylemler";
import { ONERI_ETIKET_ADI, TUR_ADI, ulkeAdi } from "../../etiketler";
import { bugun, gunEkle, haftaBasi } from "../../tarih";
import { OneriZamani, teslimEki, zamanBaslangic, zamanGecerli, zamanGirdisi, zamanModu } from "./OneriEkleri";
import { ONERI_EN_AZ, ONERI_SINIRI, SECILEN_TURLER, TAKIP_BICIMI, ULKELER, acikCagri, useVeri, type IcerikTuru, type Kisi, type Oneri, type Ulke } from "../../veri";
import { MasalardakiOneriler } from "./MasaSorusu";
import { oneriBirlestirebilir, muhabireOneriGonderebilir, oneriGorebilir, yapabilir } from "../../yetki";
import { useAdimDurumu, yerineGit } from "../../yol";
import { useSekmeAdi } from "../../sekmeAdi";
import { SayfaBasi } from "../ana/Planlama";
import { arsivdeYeni } from "../../paketSekmeleri";
import { OneriAlanlari, oneriFormuBaslangic, oneriFormuGecerli, oneriFormuGirdisi } from "./OneriFormu";
import { GorunumSecici, OneriKarti, useOneriGorunumu } from "./OneriKarti";
import { OneriAyrinti, esBirlestirSor } from "./OneriGovde";
import { bosSaha, sahaGecerli } from "../../saha";
import { sahaEksikMetni } from "./SahaKutusu";

/**
 * Öneriler: havuz, ayrıntı ve yeni öneri. Çağrı ve gelen e-posta yanıtları Eposta.tsx'te.
 *
 * Promptun 4.2 maddesindeki alanlar ve durumlar. Önerinin muhabirin
 * yazdığı hali hiç değişmiyor; değerlendirme (durum, bağlandığı başlık,
 * plan, gerekçe) ayrı alanlarda tutuluyor. Muhabir yalnız kendi
 * önerilerini görüyor.
 */

/*
 * Planlama'nın öneri listesi (muhabirin kendi ekranı MuhabirOnerilerim). Dört
 * sekme (oneriSekmeleri.ts): karar bekleyen (varsayılan), sırası başkasında,
 * planda / gündemde, arşiv. `arsiv` yalnız açılış sekmesi (#/oneriler/arsiv).
 * Sayılar öbür süzgeçlerle süzülmüş listeden: çip "12" deyip liste 3
 * göstermesin. Karar listesi gün gruplarında, önce bugünün işi.
 */
export function OnerilerListe({ ben, arsiv = false }: { ben: Kisi; arsiv?: boolean }) {
  const { t } = useDil();
  const v = useVeri();
  const kaynakMetni = useKaynakMetni();
  // Seçimler geçmiş adımında: geri dönünce bırakıldığı gibi (yol.ts → useAdimDurumu).
  const on = arsiv ? "oneriArsiv" : "oneriler";
  const [sekme, setSekme] = useAdimDurumu<OneriSekmesi>(`${on}:sekme`, arsiv ? "arsiv" : "karar");
  const [tur, setTur] = useAdimDurumu<IcerikTuru | "">(`${on}:tur`, "");
  const [ulke, setUlke] = useAdimDurumu<Ulke | "">(`${on}:ulke`, "");
  const [aranan, setAranan] = useAdimDurumu(`${on}:ara`, "");
  // Plan etiketi: günlük ya da haftalık çalışan yalnız kendi planına düşen önerileri görsün.
  const [planEtiketi, setPlanEtiketi] = useAdimDurumu<OneriEtiketi | "yok" | "">(`${on}:plan`, "");
  const [gorunum, setGorunum] = useOneriGorunumu(ben);
  const [acikId, setAcikId] = useState<string | null>(null);
  const [muhabireOner, setMuhabireOner] = useState(false);
  const acik = acikId ? v.oneriler.find((o) => o.id === acikId) : undefined;
  const B = bugun();
  const kendi = v.oneriler.filter((o) => oneriGorebilir(ben, o) && !takibinOnerisi(v, o));
  const sekmesi = new Map(kendi.map((o) => [o.id, oneriSekmesi(v, o, B)]));
  const takipSayisi = kendi.filter((o) => sekmesi.get(o.id) === null).length;
  const q = aranan.trim().toLocaleLowerCase();
  const etiketler = new Map(kendi.map((o) => [o.id, oneriEtiketleri(v, o)]));
  const etiketli = (o: Oneri, e: OneriEtiketi | "yok" | "") => !e || (e === "yok" ? !etiketler.get(o.id)!.length : etiketler.get(o.id)!.includes(e));
  // Plan etiketi dışındaki süzgeçler; sekme ve çip sayıları da bunlardan.
  const suzulmus = kendi.filter(
    (o) => (!tur || o.tur === tur) && (!ulke || o.ulke === ulke) && (!q || `${o.haberBasligi} ${o.gelisme} ${kaynakMetni(o, v)}`.toLocaleLowerCase().includes(q)),
  );
  const sekmeSayisi = (s: OneriSekmesi) => suzulmus.filter((o) => sekmesi.get(o.id) === s && etiketli(o, planEtiketi)).length;
  const sekmede = suzulmus.filter((o) => sekmesi.get(o.id) === sekme);
  // Bekleyen yönetici talimatı Planlama'nın önünde en üstte; sonra gün, aynı günde yenisi önce.
  const talimat = (o: Oneri) => Number(!!o.talimatVeren && o.durum !== "planaEklendi");
  const liste = sekmede
    .filter((o) => etiketli(o, planEtiketi))
    .sort((a, b) =>
      sekme === "arsiv"
        ? b.zaman.localeCompare(a.zaman)
        : talimat(b) - talimat(a) || (oneriPlanGunu(a) ?? "~").localeCompare(oneriPlanGunu(b) ?? "~") || b.zaman.localeCompare(a.zaman),
    );
  // Arşiv son 7 gün ve daha eski: ana sayfanın "Arşiv · öneri" kutusu ilk grubu sayar (paketSekmeleri.ts → arsivdeYeni).
  const gruplar: [GunGrubu | "son7" | "eski", Oneri[]][] =
    sekme === "arsiv"
      ? ([["son7", liste.filter((o) => arsivdeYeni(oneriSonGunu(o), B))], ["eski", liste.filter((o) => !arsivdeYeni(oneriSonGunu(o), B))]] as [GunGrubu | "son7" | "eski", Oneri[]][]).filter(([, l]) => l.length)
      : GUN_GRUPLARI.map((g): [GunGrubu, Oneri[]] => [g, liste.filter((o) => oneriGunGrubu(o, B) === g)]).filter(([, l]) => l.length);
  const cagri = yapabilir(ben, "cagriHazirla");
  const oner = muhabireOneriGonderebilir(ben, v);
  /*
   * Telefonda (Konsept A, mobil denetim): ilk öneri 565 pikselde başlıyordu,
   * önünde altı kontrol satırı vardı. Arama ve "Süzgeç · n" tek satırda;
   * masa, ülke, plan ve görünüm pencerede; etkin süzgeçler kaldırılabilen çip.
   */
  const telefon = useTelefon();
  const [suzgecAcik, setSuzgecAcik] = useState(false);
  const etkinSayi = Number(!!tur) + Number(!!ulke) + Number(!!planEtiketi);
  const aramaKutusu = (
    <label className="arama arama-kutu">
      <Search size={16} />
      <input type="search" dir="auto" value={aranan} onChange={(e) => setAranan(e.target.value)} placeholder={t("ara")} aria-label={t("oneriAra")} />
    </label>
  );
  const turSecimi = (
    <select className="girdi" value={tur} onChange={(e) => setTur(e.target.value as IcerikTuru | "")} aria-label={t("tur")}>
      <option value="">{t("tumTurler")}</option>
      {SECILEN_TURLER.map((x) => (
        <option key={x} value={x}>
          {t(TUR_ADI[x])}
        </option>
      ))}
    </select>
  );
  const ulkeSecimi = (
    <select className="girdi" value={ulke} onChange={(e) => setUlke(e.target.value as Ulke | "")} aria-label={t("ulke")}>
      <option value="">{t("tumUlkeler")}</option>
      {ULKELER.map((x) => (
        <option key={x} value={x}>
          {t(ulkeAdi(x))}
        </option>
      ))}
    </select>
  );
  const planCipleri = (
    <div className="cipler ara-alt-2" data-plan-suzgec>
      {(["", ...ONERI_ETIKETLERI, "yok"] as const).map((e) => {
        const n = sekmede.filter((o) => etiketli(o, e)).length;
        if (e && !n && planEtiketi !== e) return null;
        return (
          <button
            key={e || "hepsi"}
            type="button"
            className={`cip cip-dugme${planEtiketi === e ? " secili" : ""}${e && e !== "yok" ? ` renk-${e}` : ""}`}
            aria-pressed={planEtiketi === e}
            onClick={() => setPlanEtiketi(e)}
            data-plan-suzgec-etiketi={e || "hepsi"}
          >
            {t(e === "" ? "tumPlanlar" : e === "yok" ? "plansiz" : ONERI_ETIKET_ADI[e])} <em>{n}</em>
          </button>
        );
      })}
    </div>
  );
  const etkinCip = (ad: string, kaldir: () => void, k: string) => (
    <button key={k} type="button" className="cip cip-dugme secili" onClick={kaldir} aria-label={`${t("suzgecKaldir")}: ${ad}`} data-etkin-suzgec={k}>
      {ad} <X size={14} />
    </button>
  );
  const listeyiCiz = (l: Oneri[]) =>
    gorunum === "liste" ? (
      <OneriTablosu oneriler={l} d={v} />
    ) : (
      <div className="oneri-kartlari">
        {l.map((o) => (
          <OneriKarti key={o.id} oneri={o} d={v} ac={() => setAcikId(o.id)} />
        ))}
      </div>
    );

  return (
    <>
      <SayfaBasi
        ikon={<Lightbulb size={26} />}
        // Açık sekme başlıkta da (kullanıcı: arşiv kutusu "Haber önerileri"ne düşüyor gibiydi).
        baslik={sekme === "karar" ? t("mOneriler") : `${t("mOneriler")} · ${t(SEKME_ADI[sekme])}`}
        sagUc={
          <>
            {(cagri || oner || takipSayisi > 0) && (
              <IslemMenusu etiket={t("digerIslemler")} dugmeSinifi="dugme dugme-ikincil dugme-ikon" menuSinifi="plan-menusu" katman>
                {cagri && (
                  <>
                    <a role="menuitem" className="acilir-satir" href="#/oneriler/yanitlar" data-oneri-menu="yanitlar">
                      <Inbox size={16} /> {t("gelenYanitlar")}
                    </a>
                    <a role="menuitem" className="acilir-satir" href="#/oneriler/cagri" data-oneri-menu="cagri">
                      <Megaphone size={16} /> {t("oneriCagrisi")}
                    </a>
                  </>
                )}
                {oner && (
                  <button type="button" role="menuitem" className="acilir-satir" onClick={() => setMuhabireOner(true)} data-muhabire-oner>
                    <Send size={16} className="yon" /> {t("muhabireHaberOner")}
                  </button>
                )}
                {takipSayisi > 0 && (
                  <a role="menuitem" className="acilir-satir" href="#/takipler" data-oneri-menu="takipler">
                    <Eye size={16} /> {t("mMuhabirTakipleri")} <em>{takipSayisi}</em>
                  </a>
                )}
              </IslemMenusu>
            )}
            {yapabilir(ben, "oneriGonder") && (
              <a className="dugme" href="#/oneriler/yeni" data-oneri-gir>
                <Plus size={16} /> {t("oneriGir")}
              </a>
            )}
          </>
        }
      />
      {muhabireOner && <MuhabireOneriPenceresi ben={ben} kapat={() => setMuhabireOner(false)} />}
      <div className="ust-cipler">
        <EsCiftleri ben={ben} />
        <MasalardakiOneriler ben={ben} katli />
      </div>
      <Kart>
        <div className="sekmeler ara-alt-2" role="tablist" data-oneri-sekmeleri>
          {ONERI_SEKMELERI.map((s) => {
            const n = sekmeSayisi(s);
            // Boş sekme yer kaplamasın; karar bekleyen ve seçili olan hep görünür.
            if (!n && s !== sekme && s !== "karar") return null;
            return (
              <button key={s} type="button" role="tab" aria-selected={s === sekme} className={s === sekme ? "acik" : ""} onClick={() => setSekme(s)} data-oneri-sekme={s}>
                {t(SEKME_ADI[s])} <em>{n}</em>
              </button>
            );
          })}
        </div>
        {telefon ? (
          <>
            <div className="suzgec suzgec-telefon">
              {aramaKutusu}
              <button type="button" className="dugme dugme-ikincil ikon-dugme suzgec-ac" onClick={() => setSuzgecAcik(true)} title={t("suzgecDugmesi")} aria-label={t("suzgecDugmesi")} data-suzgec-ac>
                <SlidersHorizontal size={20} />
                {etkinSayi > 0 && <em className="sayi-rozet">{etkinSayi}</em>}
              </button>
            </div>
            {etkinSayi > 0 && (
              <div className="cipler ara-alt-2">
                {tur && etkinCip(t(TUR_ADI[tur]), () => setTur(""), "tur")}
                {ulke && etkinCip(t(ulkeAdi(ulke)), () => setUlke(""), "ulke")}
                {planEtiketi && etkinCip(t(planEtiketi === "yok" ? "plansiz" : ONERI_ETIKET_ADI[planEtiketi]), () => setPlanEtiketi(""), "plan")}
              </div>
            )}
            {suzgecAcik && (
              <Pencere
                baslik={t("suzgecDugmesi")}
                kapat={() => setSuzgecAcik(false)}
                altBilgi={
                  <button type="button" className="dugme" onClick={() => setSuzgecAcik(false)} data-suzgec-goster>
                    {t("nOneriGoster", { n: liste.length })}
                  </button>
                }
              >
                <div className="form" data-suzgec-penceresi>
                  <label>
                    {t("tur")}
                    {turSecimi}
                  </label>
                  <label>
                    {t("ulke")}
                    {ulkeSecimi}
                  </label>
                  <div>
                    <div className="alan-etiket">{t("plan")}</div>
                    {planCipleri}
                  </div>
                  <div>
                    <div className="alan-etiket">{t("gorunum")}</div>
                    <GorunumSecici deger={gorunum} degistir={setGorunum} />
                  </div>
                </div>
              </Pencere>
            )}
          </>
        ) : (
          <>
            <div className="suzgec">
              {aramaKutusu}
              {turSecimi}
              {ulkeSecimi}
              <span className="bosluk-esnek" />
              <GorunumSecici deger={gorunum} degistir={setGorunum} />
            </div>
            {planCipleri}
          </>
        )}
        {liste.length === 0 ? (
          <Bos metin={t("oneriYok")} />
        ) : (
          gruplar.map(([g, l]) => (
            <section key={g} className="oneri-gun-grubu" data-oneri-gun={g}>
              <h3 className="oneri-gun-basi">
                {t(GUN_GRUBU_ADI[g])} <em>{l.length}</em>
              </h3>
              {listeyiCiz(l)}
            </section>
          ))
        )}
        {/* Karta basınca önerinin bütün ayrıntısı pencerede: ayrıca ayrıntı sayfasına gitmek gerekmiyor. */}
        {acik && <OneriAyrinti key={acik.id} ben={ben} oneri={acik} kapat={() => setAcikId(null)} />}
      </Kart>
    </>
  );
}

const SEKME_ADI: Record<OneriSekmesi, Anahtar> = { karar: "kararBekleyen", teklif: "oneriTeklifleri", baskasinda: "oneriSirasiBaskasinda", planda: "oneriPlandaGundemde", arsiv: "oneriArsivi" };
const GUN_GRUBU_ADI: Record<GunGrubu | "son7" | "eski", Anahtar> = { bugun: "bugun", yarin: "yarin", ileri: "ileriGunler", gunsuz: "zamanaBagliDegil", son7: "arSon7", eski: "arDahaEski" };

/* Öneriler sayfasında eş çiftlerinin toplu görünümü: elle girilip takılmış eski çiftler buradan bulunur. */
function EsCiftleri({ ben }: { ben: Kisi }) {
  const { t } = useDil();
  const v = useVeri();
  const [acik, setAcik] = useState(false);
  const ciftler = esCiftleri(v).filter(([a, k]) => oneriBirlestirebilir(ben, a, k));
  if (!ciftler.length) return null;
  return (
    <>
      <button type="button" className="ust-cip uyari" onClick={() => setAcik(true)} data-es-ciftleri>
        <Copy size={15} /> {t("esCiftSayisi").replace("{n}", String(ciftler.length))}
      </button>
      {acik && (
        <Pencere genis baslik={t("esCiftSayisi").replace("{n}", String(ciftler.length))} kapat={() => setAcik(false)}>
          <ul className="liste" data-es-cift-listesi>
            {ciftler.map(([a, k]) => (
              <li key={`${a.id}|${k.id}`} data-es-cift>
                <div>
                  <small className="soluk">{t("esAsil")}</small> <a href={`#/oneriler/${a.id}`}><Icerik>{a.haberBasligi}</Icerik></a> <OneriDurumRozeti oneri={a} />
                </div>
                <div>
                  <small className="soluk">{t(k.giren ? "esElle" : "esAsil")}</small> <a href={`#/oneriler/${k.id}`}><Icerik>{k.haberBasligi}</Icerik></a> <OneriDurumRozeti oneri={k} />
                </div>
                <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => esBirlestirSor(ben, a, k, t)} data-es-cift-birlestir>
                  {t("esBirlestir")}
                </button>
              </li>
            ))}
          </ul>
        </Pencere>
      )}
    </>
  );
}

/** Ayrıntı sayfası (`#/oneriler/:id`): pencereyle aynı gövde, bölümler açık. */
export function OneriDetay({ ben, oneri }: { ben: Kisi; oneri: Oneri }) {
  return <OneriAyrinti ben={ben} oneri={oneri} />;
}

export function YeniOneri({ ben, haftalik = false, fikraId }: { ben: Kisi; haftalik?: boolean; fikraId?: string }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const muhabir = muhabirEkraniMi(ben);
  const B = bugun();
  const cagri = acikCagri(v, "nextday", B);
  /*
   * Haftalık hedef: muhabire açık haftalık çağrının haftası; Planlama
   * telefonla gelen öneriyi kesinleşmemiş her gelecek haftaya girebiliyor.
   */
  const haftalikCagri = acikCagri(v, "haftalik", B);
  /*
   * Next Day / haftalık ayrımı yok: muhabir günü ve çok günlü etkinlikte
   * bitişi yazıyor; öneri Planlama'nın çalıştığı hangi planın günlerine
   * düşüyorsa o planın etiketini alıyor (oneriPlanlari.ts). Haftalık
   * çağrıdan gelinince gün haftanın ilk günüyle başlıyor.
   */
  /*
   * Zaman tek soru (kullanıcı: tarih, bitiş ve teslim üç alan kafa
   * karıştırıyordu): olayın günü varsa gün (isteğe bağlı son gün, feature ya da
   * programa yapılan işte teslim olaydan önce); zamana bağlı değilse yalnız
   * teslim günü, öneri o günün haftasında (Weekly › Stok ve programlar).
   */
  const [z, setZ] = useState(() => zamanBaslangic(haftalik && haftalikCagri ? (haftalikCagri.tarih > B ? haftalikCagri.tarih : B) : (cagri?.tarih ?? gunEkle(B, 1))));
  /*
   * Fikradan gelince (fikra.ts, "Öneriye çevir") form fikrayla dolu: muhabirin formunda başlık alanı yok
   * (Strap'i kendisi yazar), haberin başlığı ve Planlama'nın notu gelişmeye, haberin bağlantısı bağlantılara.
   */
  const fikra = fikraId ? v.fikralar?.find((x) => x.id === fikraId && x.kisiId === ben.id && !x.cevap) : undefined;
  const [f, setF] = useState(() => {
    const ilk = oneriFormuBaslangic(ben, "eposta");
    if (!fikra) return ilk;
    return { ...ilk, gelisme: [fikra.baslik, fikra.not ?? ""].filter(Boolean).join("\n"), baglantilar: fikra.adres ? [fikra.adres] : [] };
  });
  const takipFormu = f.bicim === TAKIP_BICIMI;
  const mod = zamanModu(z, f.tur, takipFormu);
  const zaman = zamanGirdisi(z, mod, haftaBasi);
  const gecerli = oneriFormuGecerli(f, muhabir) && zamanGecerli(z, mod);
  // Formda seçilen günlere göre düşeceği planlar: muhabir göndermeden görsün.
  const onizleme = { id: "", ...(zaman.hedefTarih ? { hedefTarih: zaman.hedefTarih, ...(zaman.bitisTarih && { bitisTarih: zaman.bitisTarih }) } : { hafta: zaman.hafta }) } as Oneri;
  // Sayfanın başlığı yok, doğrudan form; adı sekmede.
  useSekmeAdi(t(muhabir ? "yeniOneriGonder" : "oneriKaydet"));
  /*
   * Pasif Gönder'in nedeni görünür ve basınca ilk eksik alana gidilir:
   * muhabir neden gönderemediğini bilmiyordu (mobil denetim). Kural
   * oneriFormuGecerli'nin muhabir kısmı: strap ve gelişme.
   */
  // Eksik, kısa ya da sınırı aşan alan adıyla: basınca ona gidilir.
  const alanDurumu = (ad: "ofStrap" | "ofGelisme" | "ofIsleme" | "ofGorsel", deger: string, sinir: number, enAz = 0): string | null => {
    const n = deger.trim().length;
    if (enAz && !n) return t(ad);
    if (enAz && n < enAz) return t("ofKisa", { alan: t(ad), n: enAz });
    if (n > sinir) return t("ofUzun", { alan: t(ad) });
    return null;
  };
  const eksikler = [
    !takipFormu ? { alan: "oneri-strap", m: alanDurumu("ofStrap", f.paketBasligi, ONERI_SINIRI.paketBasligi, muhabir ? ONERI_EN_AZ.paketBasligi : 1) } : null,
    { alan: "oneri-gelisme", m: alanDurumu("ofGelisme", f.gelisme, ONERI_SINIRI.gelisme, muhabir ? ONERI_EN_AZ.gelisme : 1) },
    !takipFormu && muhabir ? { alan: "oneri-isleme", m: alanDurumu("ofIsleme", f.islemeFikri, ONERI_SINIRI.islemeFikri) } : null,
    !takipFormu && muhabir ? { alan: "oneri-gorsel", m: alanDurumu("ofGorsel", f.gorselIsleme, ONERI_SINIRI.gorselIsleme) } : null,
    !mod ? { alan: "zaman-sec", m: t("ozZamanSec") } : null,
    // Saha görevi işaretliyse eksikleri (mekan, tarih aralığı, en az dört paket); basınca kutuya gidilir.
    f.sahaGerekli && !takipFormu && !(f.saha && sahaGecerli(f.saha)) ? { alan: "saha-kutusu", m: t("sahaEksik", { alanlar: sahaEksikMetni(t, f.saha ?? bosSaha()) }) } : null,
  ].filter((x): x is { alan: string; m: string } => !!x?.m);
  const eksigeGit = () => {
    const a = eksikler[0] && document.querySelector<HTMLElement>(`[data-${eksikler[0].alan}]`);
    // Kapalı "Ek bilgiler"in içindeki alana gidilecekse önce açılsın.
    a?.closest("details")?.setAttribute("open", "");
    a?.scrollIntoView({ block: "center" });
    a?.focus({ preventScroll: true });
  };
  // Kayıt eşitlenmemişse eşitlenince gider (esitYazis.ts); olmazsa neden sessizce kaldığı söylenir, metin formda durur.
  const { bekliyor, calistir } = useEsitYazis();
  const gonder = () => {
    if (!gecerli || !confirm(t("eminMisin"))) return;
    calistir(yolla);
  };
  const yolla = () => {
    const id = oneriGonder(ben, { ...oneriFormuGirdisi(f), ...zaman });
    if (id && fikra) fikraCevapla(ben, fikra.id, f.bicim === TAKIP_BICIMI ? "takip" : "oneri", id);
    if (id && f.bicim === TAKIP_BICIMI) {
      // Takip Takip aşamasında öneri; muhabir onu Takiplerim'de izliyor.
      // Gönderilen form geçmişte kalmasın: geri tuşu boş forma dönüyordu (mobil denetim).
      bildir(t("bTakipKaydedildi"));
      yerineGit("takipler");
    } else if (id) {
      bildir(t(muhabir ? "bOneriGonderildi" : "bOneriKaydedildi"));
      yerineGit(`oneriler/${id}`);
    } else bildir(t("oneriGitmedi"));
  };
  return (
    <>
      <GeriBag href="#/oneriler" metin={t(muhabir ? "mOnerilerim" : "mOneriler")} />
      {cagri && (
        <NotKutu ton="vurgu" ikon={<Megaphone size={18} />}>
          {t("acikCagri", { tarih: tarihYaz(cagri.tarih, dil, "uzun") })} · {t("acikCagriAciklama", { saat: cagri.sonSaat })}
        </NotKutu>
      )}
      <Kart>
        {/* Muhabirde içerik alanları önde, gün ve tür ardında; telefonda Gönder yapışık (mobil denetim). */}
        <div className={`form${muhabir ? " muhabir-formu" : ""}`}>
          <OneriAlanlari
            ben={ben}
            f={f}
            setF={setF}
            hedef={<OneriZamani z={z} setZ={setZ} tur={f.tur} takip={takipFormu} min={B} />}
          />
          <div className="cipler" data-oneri-plan-onizleme>
            <OneriPlanEtiketleri oneri={onizleme} d={v} />
            {mod === "zamansiz" && z.teslim && <span className="sonuk-yazi">{teslimEki(z.teslim, dil, t)}</span>}
          </div>
          <div className="form-alt oneri-gonder-alt">
            {muhabir && !gecerli && eksikler.length > 0 && (
              <p className="oneri-eksik" role="status" data-oneri-eksik>
                {t("eksikAlan", { alanlar: eksikler.map((x) => x.m).join(" · ") })}
              </p>
            )}
            <a className="dugme dugme-ikincil" href="#/oneriler">
              {t("iptal")}
            </a>
            <button className="dugme" onClick={() => (gecerli ? gonder() : eksigeGit())} aria-disabled={!gecerli || undefined} disabled={bekliyor} data-oneri-gonder>
              <Send size={16} className="yon" /> {t(bekliyor ? "esitleninceYazilacak" : muhabir ? "gonder" : "kaydet")}
            </button>
          </div>
        </div>
      </Kart>
    </>
  );
}
