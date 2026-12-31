import { GelismeYuzuFormu, kalemGelismesiYaz } from "../haftalik/GelismeYuzu";
import { gelismesiAyri } from "../../haftalik";
import { vardiyaYaz } from "../../tarih";
import { haftaCanliGelismesi, kalemMuhabirSaati, teamAnahtari, type BagTuru } from "../../planBag";
import { GelismeBagDugmesi } from "../nextday/Kutular";
import { OneriyiAc } from "../oneri/OneriyiAc";
import { AyligiAc } from "../haftalik/Ayliktan";
import { ciktiDili, ciktiYonu } from "../../ornekDili";
import { BOS, OzelBelgesi, OzelNafizeKaydi, OzelScheduleSatirlari } from "../OzelCikti";
import { ozelGunPlani, ozelGunProgrami, ozelIcerikleri, ozelNafizeleri, ozelPlanda, yayinGunleri } from "../../ozel";
import { ozelEkipMuhabirleri, ozelEkipSatirlari, ozelMuhabirSatiri } from "../OzelEkip";
import { BicimliMetin, VurguluMetin } from "../../bilesenler/BicimliMetin";
import { Sicra } from "../../bilesenler/Etkilesim";
import { haftaSurukleKabi, haftaSuruklenir, hfYer } from "../haftalik/haftaSurukle";
import { Ban, CalendarClock, Check, Eye, Hourglass, MessageSquarePlus, Package, Printer } from "lucide-react";
import GeriAlDugmesi from "../../bilesenler/GeriAl";
import { Fragment, createContext, useContext, useRef, useState, type ReactNode, type Ref } from "react";
import { BicimEki, Gorusler, KalemTeslimGunu, KararRozeti, bicimSatiri, kalemMasaEtiketi, dosyaDuzeni, kalemPaketli, kalemPkgEtiketi, kalemStrapYazisi } from "../../bilesenler/Haftalik";
import trtArabi from "../../varliklar/trt-arabi.svg";
import trtArabiBeyaz from "../../varliklar/trt-arabi-beyaz.svg";
import type { Baski } from "./Baski";
import { MuhabirParcasi, Pencere } from "../../bilesenler/Parcalar";
import { aralikYaz, ciktiGunu, metin, sureYaz, useDil, type Anahtar } from "../../dil";
import { bicimEki, hareketTuruBelge, TBC, kisiAr, muhabirUnvani, muhabirParcasi, paketYeri, pkgGruplari, sehirAr } from "../../etiketler";
import { NafizeBilgileri, nafizeBasligi } from "../nextday/Nafize";
import { anaKonuKaydet, anaKonuSil, anaKonuTasi, baslikDuzenle, haftaDosyasiKilitli, haftaMuhabirSehri, kalemKarar, kalemKaydet, kalemSil, kalemTasi, type KalemGirdisi } from "../../eylemler";
import { kalemBicimEki, gundemde, haftaGunleri, kararAlir, karariBekler, kalemKilitli, haftaSonu, kalemPaketParcalari, kalemMuhabirParcasi } from "../../haftalik";
import { baslikBul, kisiBul, ozelIcerikMi, sahaGorevi, useVeri, type AnaKonu, type HaftalikKalem, type HaftalikPlan, type Karar, type Kisi, type Paket } from "../../veri";
import { haftalikDuzenler, kararNotuYazabilir, kararVerebilir, yapabilir } from "../../yetki";
import { GelismeEkleri, KalemFormu, KararNotuFormu, KosulFormu, gelismeCikarSor, kalemBagDuzeni, kalemGirdisi, notAdi, yerOlay } from "../haftalik/Kalem";
import { AnaKonuFormu } from "../haftalik/Plan";
import { GelismeProgrami, IkonDugme, gelismeTeamAdlari } from "../nextday/Bolumler";
import { DosyaAraclari, DosyaBilgisi, DosyaPaylas, HizliKalem, dosyaSirasi, useDosyaPenceresi } from "../haftalik/Dosya";
import { gunMasaPaketleri, masaDosyalariylaSirala } from "../../haftaMasa";
import { dosyaMasasi } from "../../masaDosyasi";
import { MasaGelismeSatirlari, MasaPaketSatirlari } from "../haftalik/GunMasa";
import { YzKisaltSerit } from "../../bilesenler/YzKisalt";
import { KararNotlari } from "../haftalik/Kalem";
import { KalemPostaDugmesi, postaliyiBirakir } from "../haftalik/Takdir";
import { GunCanliNafize, GunEkleDugmeleri, gunCanlilari, gunNafizeleri } from "../haftalik/CanliNafize";
import { BelgeSatiri, CiktiAraclari, EkleCubugu, EkleDugmesi, SatirSeridi, YerindeMetin, onayla } from "./Parcalar";

/**
 * Haftalık planın belgesi (الأجندة الأسبوعية): kurumun Word belgesinin
 * bölümleri ve sırası. تحركات المراسلين, أهم ملفات الأسبوع, الأجندة اليومية
 * (gün gün; dosya başlıkları altında "YER / metin", olayın adı varsa
 * "YER - OLAY / metin", muhabirler "isim / şehir", biçim satırı, sarı not),
 * زمانا غير مرتبطة.
 *
 * Kesinleşen planın çıktısında yalnız kabul ve bilgi kalemleri basılıyor;
 * kesinleşmeden önizleme karar bekleyenleri de basıyor, yoksa hazırlıkta
 * yapılan iş önizlemede hiç görünmüyordu. Yalnız kalemi olan günler görünüyor. Belgede yedi günün hepsi ve karar bekleyen kalemler de
 * var, kararlıyla aynı tonda (kullanıcı: onaylanmamış metin soluk olmasın); plan hazırlıkta bütün kalemler bekliyor, kağıt boş kalmasın,
 * toplantı kararı belgenin üzerinde verilebilsin. Reddedilen kalem ikisinde
 * de yok.
 */

export type HfPencere = { tur: "anaKonu"; mevcut?: AnaKonu; sonra?: string } | { tur: "kalem"; mevcut?: HaftalikKalem; tarih?: string; dosya?: string; sonra?: string; pkg?: boolean; gelisme?: boolean; gelismeKalemId?: string };

export interface HfDuzen {
  ben: Kisi;
  /** Toplantıdaysa şeritte karar düğmeleri. */
  karar: boolean;
  ac: (p: HfPencere) => void;
}

const c = (k: Anahtar, p?: Record<string, string | number>) => metin(k, ciktiDili(), p);

/*
 * "YER / metin" satırı; olayın adı yazılmışsa "YER - OLAY / metin" (kurumun
 * yazımı). Render dışında ki yazı kutusu her kayıtta sıfırlanmasın.
 */
function Satir({ yer, olay, children }: { yer?: ReactNode; olay?: ReactNode; children: ReactNode }) {
  return (
    <p>
      {(yer || olay) && (
        <b>
          {yer}
          {yer && olay && " - "}
          {olay} /{" "}
        </b>
      )}
      {children}
    </p>
  );
}


const KARARLAR: { karar: Karar; ad: Anahtar; ikon: ReactNode }[] = [
  { karar: "kabul", ad: "krKabul", ikon: <Check size={15} /> },
  { karar: "sartli", ad: "krSartli", ikon: <Hourglass size={15} /> },
  { karar: "bilgi", ad: "krBilgi", ikon: <Eye size={15} /> },
  { karar: "ret", ad: "krRet", ikon: <Ban size={15} /> },
  { karar: "nextday", ad: "krNextday", ikon: <CalendarClock size={15} /> },
];

/** Bir kalem: "YER - OLAY / metin", muhabirler, biçim, not; bilgi kaleminde "(لا نتابع)". */
/*
 * Toplantı görünümü belgenin tamamını okur (kullanıcı: planlamacı toplantıyı
 * metnin bütününden, ana dosyalar dahil takip etsin); kalem tıklanınca seçilir,
 * kararı yan panelde verilir. Belge içinden Dosyalar'a geçirmemek için bağlam.
 */
export const ToplantiSecimi = createContext<{ secili?: string; sec: (id: string) => void } | null>(null);

/*
 * parca: dosyanın altında Next Day'in başlığı gibi (kullanıcı: Weekly'de başlık tek
 * paketin işi gibi görünüyordu): önce gelişmeler ("gelisme"), sonra başlığın
 * muhabirleri, en sonda paketler PKG / PKG PROPOSAL altında ("pkg"). Metni ve
 * paketi olan kalem iki yerde çizilir; kararı, toplantı seçimi ve notları paket
 * satırında. Dosyasız (متابعات) kalem bütün olarak.
 */
function Kalem({ k, hafta, duzen: d, ilk, son, parca }: { k: HaftalikKalem; hafta: HaftalikPlan; duzen?: HfDuzen; ilk: boolean; son: boolean; parca?: "gelisme" | "pkg" }) {
  const { t } = useDil();
  // Kesinleşmiş haftada Next Day'e ya da pakete geçmiş kalem çıktı gibi, düzenlenmez.
  const duzen = d && !kalemKilitli(hafta, k) ? d : undefined;
  const paketli = kalemPaketli(k);
  // Paketli kalemin gelişme yüzü yalnız metin: karar, muhabir ve notlar paket satırında.
  const asil = parca !== "gelisme" || !paketli;
  const metinGoster = parca !== "pkg";
  const pkgGoster = parca !== "gelisme" && paketli;
  const v = useVeri();
  const kisiAdi = (id?: string) => kisiAr(kisiBul(v, id));
  const ben = duzen?.ben;
  const yaz = (g: Partial<KalemGirdisi>) => ben && kalemKaydet(ben, hafta.id, kalemGirdisi(k, g));
  // Toplantının notları (şartlı kabulün koşulu dahil) planın çıktısında asla yok (kullanıcı); yalnız kalemin notu.
  const notlar = [k.not ?? ""].filter(Boolean);
  const bagliCanlilar = metinGoster && !paketli ? (hafta.canlilar ?? []).filter((x) => haftaCanliGelismesi(hafta, x) === k.id) : [];
  // Gelişmeye bağlı satır düzenlerken tutulup dışarı ya da başka gelişmeye sürüklenir (haftaSurukle.ts); çıktıda sarmal yok.
  const bagSatiri = (tur: BagTuru, id: string, icerik: ReactNode) =>
    duzen && ben && !paketli ? (
      <div key={`${tur}${id}`} className="bag-satiri" {...haftaSuruklenir(tur, id, true, { tarih: k.tarih ?? "", baslikId: k.baslikId ?? "", gelismeId: k.id })}>
        {icerik}
      </div>
    ) : (
      <Fragment key={`${tur}${id}`}>{icerik}</Fragment>
    );
  const bekliyor = karariBekler(k);
  // Gelişmede kabul ve ret yok: plandan çıkar ve not (haftalik.ts → kararAlir).
  const kararli = kararAlir(k);
  const tsBag = useContext(ToplantiSecimi);
  const ts = asil ? tsBag : null;
  const [kosulAcik, setKosulAcik] = useState(false);
  const [notAcik, setNotAcik] = useState(false);
  // Karar notu ve ek talep kesinleşmiş (kilitli) kalemde de yazılıyor; plan ekranının kartıyla aynı kural.
  const notYazar = !!d?.ben && kararNotuYazabilir(d.ben, hafta) && gundemde(k);
  // Gelişme satırında (eski birleşik kalem dahil) bu gelişmeye bağlı PKG; plan ekranındaki düğmenin eşi.
  const pkgDugme = parca === "gelisme" && duzen && ben && (
    <span data-gelisme-pkg-ekle={k.id}>
      <IkonDugme ikon={<Package size={15} />} etiket={t("gelismeyePkgEkle")} onClick={() => duzen.ac({ tur: "kalem", tarih: k.tarih ?? "", dosya: k.baslikId, sonra: k.id, pkg: true, gelismeKalemId: k.id })} />
    </span>
  );

  return (
    <BelgeSatiri
      duzen={!!duzen}
      ozellik={{ ...haftaSuruklenir("kalem", k.id, !!duzen && !!ben), ...(paketli ? {} : ({ "data-bag-gelisme": k.id } as object)) }}
      serit={
        !asil ? (
          duzen && ben && <SatirSeridi duzenle={() => duzen.ac({ tur: "kalem", mevcut: k, gelisme: true })} cikar={onayla(t("silinsinMi"), () => yaz({ metin: "", baslik: "" }))} ek={<>{pkgDugme}<OneriyiAc oneriId={k.oneriId} kisa /><AyligiAc hafta={hafta} kalem={k} kisa /><YzKisaltSerit metin={k.metin} kaydet={(m) => yaz({ metin: m })} /></>} />
        ) : !duzen && d?.ben && notYazar ? (
          <SatirSeridi ek={<IkonDugme ikon={<MessageSquarePlus size={15} />} etiket={t(notAdi(k))} onClick={() => setNotAcik(true)} />} />
        ) : (
        duzen &&
        ben && (
          <SatirSeridi
            yukari={ilk ? undefined : () => kalemTasi(ben, hafta.id, k.id, -1)}
            asagi={son ? undefined : () => kalemTasi(ben, hafta.id, k.id, 1)}
            ekle={() => duzen.ac({ tur: "kalem", tarih: k.tarih ?? "", dosya: k.baslikId, sonra: k.id })}
            ekleEtiket={t("kalemEkle")}
            duzenle={() => duzen.ac({ tur: "kalem", mevcut: k })}
            ek={
              <>
                {!paketli && <GelismeBagDugmesi bag={kalemBagDuzeni(ben, hafta, k, true)} id={k.id} />}
                {pkgDugme}
                {/* Öneriden gelen kalem: Next Day'in belge görünümündeki gibi 💡. */}
                <OneriyiAc oneriId={k.oneriId} kisa /><AyligiAc hafta={hafta} kalem={k} kisa />
                <YzKisaltSerit metin={k.metin} kaydet={(m) => yaz({ metin: m })} />
                <KararRozeti kalem={k} />
                {duzen.karar &&
                  kararli &&
                  KARARLAR.map((x) => (
                    <IkonDugme
                      key={x.karar}
                      ikon={x.ikon}
                      etiket={t(x.ad)}
                      ton={k.karar === x.karar ? "secili" : ""}
                      // Seçili karara yeniden basmak kararı kaldırır (plan ekranındaki gibi); şartlı kabul önce koşulun formu.
                      onClick={() => (k.karar === x.karar ? postaliyiBirakir(k, t) && kalemKarar(ben, hafta.id, k.id, "bekliyor") : x.karar === "sartli" ? setKosulAcik(true) : postaliyiBirakir(k, t, x.karar) && kalemKarar(ben, hafta.id, k.id, x.karar))}
                    />
                  ))}
                {notYazar && <IkonDugme ikon={<MessageSquarePlus size={15} />} etiket={t(notAdi(k))} onClick={() => setNotAcik(true)} />}
              </>
            }
            cikar={!kararli ? () => void gelismeCikarSor(ben, hafta, k, t) : onayla(t(k.takdirBildirimi ? "tkPostaGittiOnay" : "silinsinMi"), () => kalemSil(ben, hafta.id, k.id))}
          />
        )
        )
      }
    >
      <div
        className={`cikti-kalem${ts ? " toplanti-kalem" : ""}${ts?.secili === k.id ? " secili" : ""}`}
        {...(ts && {
          "data-toplanti-kalem": k.id,
          // Süzgeç ve sıradaki karar bundan: gelişme ve TBC notu "bekliyor" sayılmaz.
          "data-karar": kararli && (k.karar !== "bekliyor" || bekliyor) ? k.karar : "yok",
          role: "button",
          tabIndex: 0,
          "aria-current": ts.secili === k.id || undefined,
          onClick: () => ts.sec(k.id),
          onKeyDown: (e: React.KeyboardEvent) => e.key === "Enter" && ts.sec(k.id),
        })}
      >
        {/* Kabul edilen paketin görevlendirme postası satırın solunda; toplantıda kabulle birlikte de. */}
        {ts && <KalemPostaDugmesi hafta={hafta} kalem={k} />}
        {asil && kalemMasaEtiketi(k, v) && (
          <p className="alt-baslik" data-kalem-masa>
            {kalemMasaEtiketi(k, v)}
          </p>
        )}
        {/* Yalnız PKG'si olan kalem (dosyanın ek paketi) metin satırı çizmez. */}
        {!metinGoster || (!k.metin.trim() && !k.baslik) ? null : duzen ? (
          <Satir
            // Olayın adı ayrı alan değil (kullanıcı): eski kaydın adı Yer'de "YER / OLAY" olarak düzenlenir.
            yer={(k.yer || k.baslik) && <YerindeMetin acik deger={yerOlay(k.yer, k.baslik)} etiket={t("yer")} kaydet={(x) => yaz({ yer: x, baslik: "" })} />}
          >
            <YerindeMetin acik cokSatir bicimli vurgu={k.vurgu} deger={k.metin} etiket={t("metin")} kaydet={(x) => x && yaz({ metin: x })} />
            <GelismeEkleri kalem={k} />
          </Satir>
        ) : (
          <Satir yer={k.yer} olay={k.baslik}>
            {/* Satır sonu ve satır başındaki "YER /" kalın: Next Day gelişmesiyle aynı biçim (BicimliMetin). */}
            <BicimliMetin metin={k.metin} vurgu={k.vurgu} />
            {/* Saat Next Day'in gelişmesi gibi metnin sonunda kalın "12G". */}
            <GelismeEkleri kalem={k} />
          </Satir>
        )}
        {/* Schedule paragrafın hemen altında (Next Day'deki gibi). */}
        {metinGoster && bagSatiri("program", "program", <GelismeProgrami g={k} />)}
        {/*
          Muhabirler Next Day'deki gibi (kullanıcı: ikinci muhabir satırın yanına
          yazılıyordu): pakette tek muhabir "YER / strap / ad"; birden çoksa paket
          satırı "YER / strap", altında unvan (المراسلون) ve her muhabir "YER / ad".
        */}
        {pkgGoster && (
          <>
            {/* Dosyanın altında etiket grubun başında bir kez (DosyaBolumu). */}
            {!parca && (
              <p className="alt-baslik" data-kalem-pkg-etiketi>
                <bdi>{kalemPkgEtiketi(k)}</bdi>
              </p>
            )}
            <p data-kalem-pkg>
              {kalemPaketParcalari(v, k).yer} / <VurguluMetin metin={kalemStrapYazisi(k)} vurgu={k.strapVurgu} />
              <MuhabirParcasi x={kalemMuhabirParcasi(v, k)} />
              <BicimEki ek={kalemBicimEki(k)} />
            </p>
          </>
        )}
        {!asil ? null : !paketli && !k.muhabirler.length && k.muhabirTbc ? (
          <>
            <p className="alt-baslik">{c("ciktiMuhabir")}</p>
            <p data-tbc-satir>{TBC}</p>
          </>
        ) : (
          k.muhabirler.length > (paketli ? 1 : 0) && (
            <>
              <p className="alt-baslik" data-kalem-muhabir-unvani>
                {muhabirUnvani(k.muhabirler.map((id) => kisiBul(v, id)))}
              </p>
              {k.muhabirler.map((id) =>
                bagSatiri(
                  "muhabir",
                  id,
                  <Satir yer={duzen && ben ? <YerindeMetin acik deger={k.muhabirYerleri?.[id] ?? ""} goster={sehirAr(kisiBul(v, id)?.sehir)} etiket={t("yer")} kaydet={(y) => haftaMuhabirSehri(ben, hafta.id, k.tarih ?? "", k.baslikId ?? "", id, y)} /> : k.muhabirYerleri?.[id] || sehirAr(kisiBul(v, id)?.sehir)}>
                    {kisiAdi(id)}
                    {!paketli && kalemMuhabirSaati(hafta, k, id) && <b> {vardiyaYaz(kalemMuhabirSaati(hafta, k, id)!)}</b>}
                  </Satir>,
                ),
              )}
            </>
          )
        )}
        {/* Teams muhabirlerin altında (Next Day'deki gibi). */}
        {metinGoster && !!k.teams?.length && (
          <Satir>
            <b data-gelisme-teams>TEAMS</b>
          </Satir>
        )}
        {metinGoster && (k.teams ?? []).map((x) => bagSatiri("team", teamAnahtari(x), <Satir>{gelismeTeamAdlari({ teams: [x] }, v)[0]}</Satir>))}
        {/* Gelişmeye bağlanan canlı da altında (Next Day'deki gibi); günün "مباشر"ında da yazılı. */}
        {bagliCanlilar.length > 0 && (
          <Satir>
            <b data-gelisme-live>LIVE</b>
          </Satir>
        )}
        {bagliCanlilar.map((x) =>
          bagSatiri(
            "canli",
            x.id,
            <Satir yer={x.yer}>
              {x.konu} / <b>{x.saat ? vardiyaYaz(x.saat) : "TBC"}</b>
            </Satir>,
          ),
        )}
        {asil && bicimSatiri(k) && (
          <p>
            <b>
              <bdi>{bicimSatiri(k)}</bdi>
            </b>
          </p>
        )}
        {/* Boş not satır kaplamıyor (Next Day belgesi gibi); not "Düzenle" penceresinden giriliyor. */}
        {!asil ? null : duzen && k.not ? (
          <p>
            <mark>
              <YerindeMetin acik deger={k.not} etiket={t("kalemNotu")} kaydet={(x) => yaz({ not: x })} />
            </mark>
          </p>
        ) : (
          notlar.length > 0 && (
            <p>
              <mark>{notlar.join(" ")}</mark>
            </p>
          )
        )}
        {/* Toplantının karar notu ve ek talebi kurumun çıktısında yok; yalnız düzenlerken ekranda. */}
        {asil && (duzen || ts) && <KararNotlari kalem={k} gelisme={!kararli} />}
        {/* Ön inceleme görüşleri ve teslim günü plan ekranının kartında da; çıktıda yok. */}
        {asil && duzen && (
          <>
            <Gorusler kalem={k} d={v} />
            <KalemTeslimGunu kalem={k} />
          </>
        )}
        {ts && (
          <p className="toplanti-karar-satiri">
            <Sicra kimlik={k.id} deger={k.karar}>
              <KararRozeti kalem={k} />
            </Sicra>
          </p>
        )}
      </div>
      {notAcik && d?.ben && (
        <Pencere baslik={t(notAdi(k))} kapat={() => setNotAcik(false)}>
          <KararNotuFormu ben={d.ben} hafta={hafta} kalem={k} kapat={() => setNotAcik(false)} />
        </Pencere>
      )}
      {kosulAcik && ben && (
        <Pencere baslik={t("krSartli")} kapat={() => setKosulAcik(false)}>
          <KosulFormu ben={ben} hafta={hafta} kalem={k} kapat={() => setKosulAcik(false)} />
        </Pencere>
      )}
    </BelgeSatiri>
  );
}

/*
 * Dosyalar kalemin dizideki ilk görünüşüne göre sıralı. Dosyasız kalemler
 * bölümün (günün, zamana bağlı olmayanların) en altında yeşil "متابعات"
 * başlığının altında, Next Day'in sonundaki متابعات gibi.
 */
function Dosyalar({ liste, hafta, duzen, tarih, ozel }: { liste: HaftalikKalem[]; hafta: HaftalikPlan; duzen?: HfDuzen; tarih: string; ozel?: ReactNode }) {
  const gruplar = new Map<string, HaftalikKalem[]>();
  for (const k of liste) gruplar.set(k.baslikId ?? "", [...(gruplar.get(k.baslikId ?? "") ?? []), k]);
  // Kalemsiz ama muhabiri ya da LIVE'ı girilmiş dosya (Next Day'in boş başlığı gibi); toplantı ve çıktıda da.
  for (const x of hafta.dosyaBilgileri ?? []) if (x.tarih === tarih && !gruplar.has(x.baslikId)) gruplar.set(x.baslikId, []);
  // Yalnız nafizesi olan dosya da açılır: nafize dosyanın altında.
  for (const n of gunNafizeleri(hafta, tarih)) if (n.baslikId && !gruplar.has(n.baslikId)) gruplar.set(n.baslikId, []);
  // Yalnız canlısı olan dosya düzenlerken başlığıyla durur, içine eklenebilsin (plan ekranındaki gibi); çıktıda canlı günün "مباشر"ında.
  if (duzen) for (const x of gunCanlilari(hafta, tarih)) if (x.baslikId && !gruplar.has(x.baslikId)) gruplar.set(x.baslikId, []);
  const dosyaIdleri = [...gruplar.entries()].filter(([b, ks]) => b && !dosyaMasasi(b) && ks.length).map(([b]) => b);
  const v = useVeri();
  // Ekonomi ve Spor öbür dosyalardan sonra, o gün yalnız görevli paketi varsa da (haftaMasa.ts).
  const dosyalar = masaDosyalariylaSirala(v, hafta, tarih, [...gruplar.keys()].filter(Boolean));
  const dosyasiz = gruplar.get("");
  return (
    <>
      {/* Özel yayın günün dosyalarından sonra, متابعات'tan önce (kullanıcı). */}
      {dosyalar.map((baslikId) => (
        <DosyaBolumu key={baslikId} baslikId={baslikId} ks={gruplar.get(baslikId) ?? []} hafta={hafta} duzen={duzen} tarih={tarih} sirali={dosyaIdleri} />
      ))}
      {ozel}
      {dosyasiz && <DosyaBolumu key="-" baslikId="" ks={dosyasiz} hafta={hafta} duzen={duzen} tarih={tarih} sirali={dosyaIdleri} />}
    </>
  );
}
function DosyaBolumu({ baslikId, ks, hafta, duzen, tarih, sirali }: { sirali: string[]; baslikId: string; ks: HaftalikKalem[]; hafta: HaftalikPlan; duzen?: HfDuzen; tarih: string }) {
  const { t } = useDil();
  const v = useVeri();
  const ben = duzen?.ben;
  const [acDosya, pencere] = useDosyaPenceresi(ben, hafta, tarih, baslikId);
  const ad = baslikId ? (baslikBul(v, baslikId)?.ad ?? "") : "";
  const son = ks[ks.length - 1]?.id;
  // Next Day'in başlık modülü gibi: bağlı PKG'ler gelişmesinin altında,
  // bağsızlar dosyanın PKG bölümünde.
  const { gruplar, bagsiz } = dosyaDuzeni(ks);
  const sonEtiket = pkgGruplari(bagsiz.map((k) => ({ durum: k.karar === "kabul" ? "onaylandi" : "taslak" }))).pop()?.[0];
  const masa = dosyaMasasi(baslikId);
  const sira = ben && baslikId && !masa ? dosyaSirasi(t, ben, hafta, tarih, baslikId, sirali) : undefined;
  const kilitli = haftaDosyasiKilitli(hafta, tarih, baslikId);
  return (
    <div className={`cikti-baslik${masa ? " hafta-masa" : ""}`} {...(masa && { "data-hafta-masa": masa })} {...hfYer(tarih, baslikId)}>
      {baslikId && (
        <BelgeSatiri
          duzen={!!duzen}
          ozellik={haftaSuruklenir("dosya", `${tarih}|${baslikId}`, !!duzen && !masa)}
          serit={
            duzen && (
              <SatirSeridi
                yukari={sira?.yukari ? () => sira.tasi(-1) : undefined}
                asagi={sira?.asagi ? () => sira.tasi(1) : undefined}
                ekle={() => duzen.ac({ tur: "kalem", tarih, dosya: baslikId, sonra: son, gelisme: true })}
                ekleEtiket={t("gelismeEkle")}
                cikar={sira?.cikar}
                cikarEtiket={t("plandanCikar")}
                ek={
                  <>
                    <span data-dosya-pkg-ekle>
                      <IkonDugme ikon={<Package size={15} />} etiket={t("dosyayaPkgEkle")} onClick={() => duzen.ac({ tur: "kalem", tarih, dosya: baslikId, sonra: son, pkg: true })} />
                    </span>
                    {ben && <DosyaAraclari ben={ben} hafta={hafta} tarih={tarih} baslikId={baslikId} ac={acDosya} />}
                    <DosyaPaylas hafta={hafta} tarih={tarih} baslikId={baslikId} />
                  </>
                }
              />
            )
          }
        >
          <h3>{ben && !masa && yapabilir(ben, "baslikYonet") ? <YerindeMetin acik deger={ad} etiket={t("dosya")} kaydet={(x) => x && baslikDuzenle(ben, baslikId, { ad: x })} /> : ad}</h3>
        </BelgeSatiri>
      )}
      {!baslikId && <h3 className="yesil">{c("takipler")}</h3>}
      {!baslikId &&
        ks.map((k, i) => <Kalem key={k.id} k={k} hafta={hafta} duzen={duzen} ilk={i === 0} son={i === ks.length - 1} />)}
      {/* Next Day'in başlığı gibi: gelişmeler, başlığın muhabirleri ve LIVE, en sonda paketler. */}
      {baslikId &&
        gruplar.map(({ gelisme: k, paketler: altinda }, i) => (
          <Fragment key={k.id}>
            <Kalem k={k} hafta={hafta} duzen={duzen} ilk={i === 0} son={i === gruplar.length - 1} parca="gelisme" />
            {/* Next Day'in gelişmesi gibi: girinti yok, PKG / PKG PROPOSAL başlığıyla (kullanıcı: muhabirin altında içeride duruyordu). */}
            {pkgGruplari(altinda.map((p) => ({ p, durum: p.karar === "kabul" ? "onaylandi" : "taslak" }))).map(([ad, grup]) => (
              <Fragment key={ad}>
                <p className="alt-baslik" data-kalem-pkg-etiketi data-pkg-grubu={ad} data-gelisme-pkg>
                  <bdi>{ad}</bdi>
                </p>
                {grup.map(({ p }, j) => (
                  <div key={p.id} data-hf-gelisme-pkg={k.id}>
                    <Kalem k={p} hafta={hafta} duzen={duzen} ilk={j === 0} son={j === grup.length - 1} parca="pkg" />
                  </div>
                ))}
              </Fragment>
            ))}
          </Fragment>
        ))}
      {masa && <MasaGelismeSatirlari hafta={hafta} tarih={tarih} masa={masa} duzenleyen={ben} />}
      {baslikId && <GunCanliNafize h={hafta} tarih={tarih} duzen={!!duzen} dosya={baslikId} />}
      {baslikId && <DosyaBilgisi hafta={hafta} tarih={tarih} baslikId={baslikId} belge duzen={duzen && { ben: duzen.ben, ac: acDosya }} />}
      {baslikId &&
        pkgGruplari(bagsiz.map((k) => ({ k, durum: k.karar === "kabul" ? "onaylandi" : "taslak" }))).map(([ad, grup]) => (
          <Fragment key={ad}>
            <p className="alt-baslik" data-kalem-pkg-etiketi data-pkg-grubu={ad}>
              <bdi>{ad}</bdi>
            </p>
            {grup.map(({ k }, i) => (
              <Kalem key={k.id} k={k} hafta={hafta} duzen={duzen} ilk={i === 0} son={i === grup.length - 1} parca="pkg" />
            ))}
          </Fragment>
        ))}
      {masa && <MasaPaketSatirlari hafta={hafta} tarih={tarih} masa={masa} ustEtiket={sonEtiket} />}
      {/* Next Day belgesindeki ekleme çubuğu: her kutu adıyla, şeridin simgelerinde aranmasın. */}
      {duzen && ben && baslikId && (
        <EkleCubugu>
          <span data-dosya-cubuk="gelisme">
            <EkleDugmesi metin={t("gelismeEkle")} onClick={() => duzen.ac({ tur: "kalem", tarih, dosya: baslikId, sonra: son, gelisme: true })} />
          </span>
          {!kilitli && (
            <span data-dosya-cubuk="muhabir">
              <EkleDugmesi metin={t("muhabirAta")} onClick={() => acDosya("muhabir")} />
            </span>
          )}
          <span data-dosya-cubuk="pkg">
            <EkleDugmesi metin={t("paketOnerisiEkle")} onClick={() => duzen.ac({ tur: "kalem", tarih, dosya: baslikId, sonra: son, pkg: true })} />
          </span>
          {tarih && (
            <>
              <span data-dosya-cubuk="canli">
                <EkleDugmesi metin={t("canliEkle")} onClick={() => acDosya("canli")} />
              </span>
              <span data-dosya-cubuk="nafize">
                <EkleDugmesi metin={t("nafizeEkle")} onClick={() => acDosya("nafize")} />
              </span>
            </>
          )}
          {!kilitli && (
            <span data-dosya-cubuk="ekip">
              <EkleDugmesi metin={t("teamsScheduleEkle")} onClick={() => acDosya("muhabir")} />
            </span>
          )}
        </EkleCubugu>
      )}
      {duzen && ben && <HizliKalem ben={ben} hafta={hafta} tarih={tarih} baslikId={baslikId} sonra={son} kalemAc={(pkg) => duzen.ac({ tur: "kalem", tarih, dosya: baslikId || undefined, sonra: son, pkg, gelisme: !pkg && !!baslikId })} ac={acDosya} />}
      {pencere}
    </div>
  );
}


// baski: Next Day'in baskı tasarımları (belge/Baski.tsx); verilmezse kurumun düzeni.
/*
 * Haftaya düşen özel yayınlar (kullanıcı: özel yayın içerikleri haftalığa da
 * eklensin). Karar kalemi değil: içerik ve nafize özel yayında görevlendirildi,
 * toplantıda yeniden karar beklemesin. Salt okunur, kayıttan: yayın yayın, gün
 * gün nafizeler (LIVE, "YER / konu / saat") ve içerikler (PKG, "YER / strap /
 * muhabir"). Belge, çıktı ve toplantı görünümü aynı bölümü çizer.
 */
/*
 * Weekly'nin gün bölümünde o güne düşen özel yayınlar (kullanıcı: bir bütün olarak, planın biçeminde): yayının
 * adı dosya başlığı; altında günün planı yazıldığı gibi, önüne yer eklenmez (kullanıcı; günün planı yoksa yayının genel planı,
 * `ozelGunPlani`);
 * varsa ekip (الفريق, muhabirler son satır); varsa içerikler "PKG" / "PKG PROPOSAL" ile "YER / strap /
 * muhabir"; varsa nafizeler. متابعات'ın üstünde, salt okunur. Alttaki "التغطيات الخاصة" ayrıca bütün olarak.
 */
export const gunOzelYayinlari = (v: ReturnType<typeof useVeri>, g: string) =>
  v.ozel.filter((o) => ozelPlanda(o) && yayinGunleri(o, v).includes(g));
export const gunOzelPaketleri = (v: ReturnType<typeof useVeri>, ozelId: string, g: string) =>
  ozelIcerikleri(v, ozelId)
    .filter((p) => p.yayinGunu === g)
    .sort((a, b) => (a.yayinSaati || "99").localeCompare(b.yayinSaati || "99"));
/* Günün içerikleri özel yayında planlandığı türle: videowall "PKG" sayılmaz, yayının belgesindeki gibi ayrı. */
export const gunOzelGruplari = (paketler: Paket[]): [string, Paket[]][] => {
  const duvar = paketler.filter((p) => p.bicim === "videowall");
  return [...pkgGruplari(paketler.filter((p) => p.bicim !== "videowall")), ...(duvar.length ? [["VIDEOWALLS", duvar] as [string, Paket[]]] : [])];
};
/* "0900G - YER": yayın saati girilmişse yerin önünde (yayının gün belgesindeki gibi). */
export const gunOzelPaketYeri = (p: Paket) => [p.yayinSaati && `${p.yayinSaati.replace(":", "")}G`, paketYeri(p)].filter(Boolean).join(" - ");
export const gunOzelNafizeleri = (v: ReturnType<typeof useVeri>, ozelId: string, g: string) => ozelNafizeleri(v, ozelId).filter((c) => c.tarih === g);

/* `klasik`: plan ekranının dosya kartının içi (başlık kartın başlık satırında, belgenin kâğıt biçimi yok). */
export function GunOzelIcerikleri({ tarih, ozelId, klasik }: { tarih: string; ozelId?: string; klasik?: boolean }) {
  const v = useVeri();
  const yayinlar = gunOzelYayinlari(v, tarih).filter((o) => !ozelId || o.id === ozelId);
  if (!yayinlar.length) return null;
  return (
    <>
      {yayinlar.map((o) => {
        const nafizeler = gunOzelNafizeleri(v, o.id, tarih);
        const paketler = gunOzelPaketleri(v, o.id, tarih);
        const plan = ozelGunPlani(o, tarih).split(/\n+/).filter((x) => x.trim());
        const ekip = ozelEkipSatirlari(v, o);
        const muhabirler = ozelEkipMuhabirleri(o);
        return (
          <div key={o.id} className={klasik ? "gun-ozel-icerik" : "cikti-baslik"} data-gun-ozel={o.id} data-gun-ozel-tarih={tarih}>
            {!klasik && <h3>{o.ad}</h3>}
            {plan.map((x, i) => (
              <p key={i} data-gun-ozel-plan>
                {x}
              </p>
            ))}
            {(ekip.length > 0 || muhabirler.length > 0) && (
              <div data-gun-ozel-ekip>
                {/* Ekip ve nafize başlığından önce bir boş satır, başlıkla ilk satır arasında yok (kullanıcı). */}
                {!klasik && BOS}
                <p className="alt-baslik">{c("oyEkip")}</p>
                <NafizeBilgileri satirlar={ekip} />
                {muhabirler.length > 0 && (
                  <p>
                    <b>{c("oyMuhabirler")}:</b> {muhabirler.map((m) => ozelMuhabirSatiri(v, m)).join(" – ")}
                  </p>
                )}
              </div>
            )}
            {/* SCHEDULE ekibin altında, Next Day gelişmesinin biçiminde (kullanıcı). */}
            {ozelGunProgrami(o, tarih).length > 0 && (
              <div data-gun-ozel-schedule>
                {!klasik && BOS}
                <OzelScheduleSatirlari gunler={[{ satirlar: ozelGunProgrami(o, tarih) }]} />
              </div>
            )}
            {gunOzelGruplari(paketler).map(([ad, grup]) => (
              <Fragment key={ad}>
                <p className="alt-baslik" data-gun-ozel-pkg={ad}>
                  <bdi>{ad}</bdi>
                </p>
                {grup.map((p) => (
                  <Satir key={p.id} yer={gunOzelPaketYeri(p)}>
                    {p.baslik}
                    <MuhabirParcasi x={muhabirParcasi(p, (id) => kisiAr(kisiBul(v, id)), p.muhabirTbc || (!p.muhabirId && !p.muhabirAdi))} />
                    {ad !== "VIDEOWALLS" && <BicimEki ek={bicimEki(p.bicim)} />}
                  </Satir>
                ))}
              </Fragment>
            ))}
            {nafizeler.length > 0 && (
              <>
                {!klasik && BOS}
                <p className="alt-baslik" data-gun-ozel-nafize>
                  {nafizeBasligi(nafizeler.length)}
                </p>
              </>
            )}
            {/* Özel yayın çıktısındaki biçim (kullanıcı): "SAAT / YER", المذيع, الضيف, المراسلون, الملاحظة. */}
            {nafizeler.map((n, i) => (
              <div key={n.id} data-gun-ozel-nafize-satir={n.id}>
                <OzelNafizeKaydi n={n} bosluksuz={i === 0} />
              </div>
            ))}
          </div>
        );
      })}
    </>
  );
}

export function HaftaOzelBolumu({ bas, bit }: { bas: string; bit: string }) {
  const v = useVeri();
  const icerik = v.paketler.filter((p) => ozelIcerikMi(p) && p.durum !== "iptal" && !!p.yayinGunu && p.yayinGunu >= bas && p.yayinGunu <= bit);
  const canli = v.canliYayinlar.filter((x) => x.ozelId && x.tarih >= bas && x.tarih <= bit);
  const yayinlar = v.ozel.filter((o) => ozelPlanda(o) && (icerik.some((p) => p.ozelId === o.id) || canli.some((x) => x.ozelId === o.id))).sort((a, b) => a.tarih.localeCompare(b.tarih));
  if (!yayinlar.length) return null;
  return (
    <section data-bolum="ozel" data-hafta-ozel>
      <h2 className="kirmizi ortali">{c("hfOzelYayinlar")}</h2>
      {/*
       * Yayın bütün olarak (kullanıcı: "genel belgeyle aynı olsun"): özel yayının genel belgesi aynen;
       * o günün içerikleri ayrıca Weekly'nin gün bölümünde yayının adıyla (GunOzelIcerikleri).
       */}
      {yayinlar.map((o) => (
        <div key={o.id} className="hf-ozel-yayin" data-hafta-ozel-yayin={o.id}>
          <OzelBelgesi o={o} />
        </div>
      ))}
    </section>
  );
}

export function HaftalikBelgesi({
  hafta,
  duzen,
  belgeRef,
  baski,
  toplanti,
}: {
  hafta: HaftalikPlan;
  duzen?: HfDuzen;
  belgeRef?: Ref<HTMLElement>;
  baski?: Baski;
  toplanti?: { secili?: string; sec: (id: string) => void };
}) {
  const { t } = useDil();
  const v = useVeri();
  const ben = duzen?.ben;
  const bas = hafta.baslangic;
  const bit = haftaSonu(bas);
  const kisiAdi = (id?: string) => kisiAr(kisiBul(v, id));

  const hareketler = v.gorevlendirmeler
    .filter((g) => sahaGorevi(g) && g.baslangic <= bit && g.bitis >= bas && g.durum !== "talep")
    .sort((a, b) => a.baslangic.localeCompare(b.baslangic));
  /* Aynı yere aynı süreyle giden ekip tek satırda, kurumun belgesindeki gibi: "YER / ad - ad - ad في مهمة حتى …". */
  const hareketSatirlari = [...hareketler.reduce((m, g) => m.set(`${g.yer}|${g.tur}|${g.baslangic}|${g.bitis}`, [...(m.get(`${g.yer}|${g.tur}|${g.baslangic}|${g.bitis}`) ?? []), g]), new Map<string, typeof hareketler>()).values()];
  // Toplantıda reddedilen de görünür: karar geri alınabilsin.
  /*
   * Çıktı plan kâğıdıyla birebir (kullanıcı): plan ekranında görünen her kalem, aynı sırayla, Stok ve
   * programlar dahil; ekonomi, spor, feature, program da. Yalnız toplantı reddedileni de gösterir (karar
   * geri alınabilsin). Önceden çıktı kesinleşince karar bekleyeni ve stok kolunu düşürüyordu.
   */
  const kalemler = toplanti ? hafta.kalemler.filter(gundemde) : hafta.kalemler.filter((k) => gundemde(k) && k.karar !== "ret");
  const gunler = duzen ? haftaGunleri(bas) : haftaGunleri(bas).filter((g) => kalemler.some((k) => k.tarih === g) || gunCanlilari(hafta, g).length || gunNafizeleri(hafta, g).length || gunOzelYayinlari(v, g).length || gunMasaPaketleri(v, hafta, g).length);

  const hareketBolumu = (
    <>
      {hareketSatirlari.length > 0 && (
        <section data-bolum="hareket">
          <h2 className="yesil">{c("ciktiHareketler")}</h2>
          {hareketSatirlari.map((grup) => {
            const g = grup[0];
            return (
              <Satir key={g.id} yer={g.yer}>
                {grup.map((x) => kisiAdi(x.kisiId)).join(" - ")} / {hareketTuruBelge(g)} / {sureYaz(g.baslangic, g.bitis, ciktiDili())}
              </Satir>
            );
          })}
        </section>
      )}
    </>
  );
  const anaBolum = (
    <>
      {(hafta.anaKonular.length > 0 || duzen) && (
        <section data-bolum="ana">
          <h2 className="kirmizi ortali">{c("haftaninAnaDosyalari")}</h2>
          {hafta.anaKonular.map((a, i) => (
            <div key={a.id} className="cikti-baslik">
              <BelgeSatiri
                duzen={!!duzen}
                ozellik={haftaSuruklenir("ana", a.id, !!duzen && !!ben)}
                serit={
                  duzen &&
                  ben && (
                    <SatirSeridi
                      yukari={i > 0 ? () => anaKonuTasi(ben, hafta.id, a.id, -1) : undefined}
                      asagi={i < hafta.anaKonular.length - 1 ? () => anaKonuTasi(ben, hafta.id, a.id, 1) : undefined}
                      ekle={() => duzen.ac({ tur: "anaKonu", sonra: a.id })}
                      ekleEtiket={t("anaDosyaEkle")}
                      duzenle={() => duzen.ac({ tur: "anaKonu", mevcut: a })}
                      ek={<YzKisaltSerit metin={a.metin} kaydet={(m) => anaKonuKaydet(ben, hafta.id, { id: a.id, metin: m })} />}
                      cikar={onayla(t("silinsinMi"), () => anaKonuSil(ben, hafta.id, a.id))}
                    />
                  )
                }
              >
                {/* Başlık havuzdan seçiliyor: yazıyla değil, şeritteki "Düzenle" penceresinden. */}
                <h3>{a.baslik}</h3>
                {ben ? (
                  <p>
                    <YerindeMetin acik cokSatir bicimli deger={a.metin} etiket={t("durumOzeti")} kaydet={(x) => anaKonuKaydet(ben, hafta.id, { id: a.id, metin: x })} />
                  </p>
                ) : (
                  a.metin && (
                    <p>
                      <BicimliMetin metin={a.metin} />
                    </p>
                  )
                )}
              </BelgeSatiri>
            </div>
          ))}
          {duzen && (
            <EkleCubugu>
              <EkleDugmesi metin={t("anaDosyaEkle")} onClick={() => duzen.ac({ tur: "anaKonu", sonra: hafta.anaKonular.at(-1)?.id })} />
            </EkleCubugu>
          )}
        </section>
      )}
    </>
  );
  const gunlukBolum = (
    <>
      {gunler.length > 0 && (
        <section>
          <h2 className="kirmizi ortali">{c("gunlukGundem")}</h2>
          {gunler.map((g) => (
            <div key={g} className="cikti-gun" {...hfYer(g)}>
              <h4 className="gun">{ciktiGunu(g, ciktiDili())}</h4>
              <Dosyalar liste={kalemler.filter((k) => k.tarih === g)} hafta={hafta} duzen={duzen} tarih={g} ozel={<GunOzelIcerikleri tarih={g} />} />
              <GunCanliNafize h={hafta} tarih={g} duzen={!!duzen} />
              {duzen && (
                <EkleCubugu>
                  <EkleDugmesi metin={t("kalemEkle")} onClick={() => duzen.ac({ tur: "kalem", tarih: g })} />
                  <span data-gun-pkg-ekle={g}>
                    <EkleDugmesi metin={t("pkgEkle")} onClick={() => duzen.ac({ tur: "kalem", tarih: g, pkg: true })} />
                  </span>
                  <GunEkleDugmeleri h={hafta} tarih={g} />
                </EkleCubugu>
              )}
            </div>
          ))}
        </section>
      )}
    </>
  );

  return (
    <ToplantiSecimi.Provider value={toplanti ?? null}>
    <article className={`cikti hf${baski ? ` baski-${baski}` : ""}${toplanti ? " toplanti-belgesi" : ""}`} ref={belgeRef} dir={ciktiYonu()} lang={ciktiDili()} {...(duzen?.ben ? haftaSurukleKabi(duzen.ben, hafta) : {})}>
      {baski && baski !== 2 && (
        <div className="baski-logo">
          <img src={trtArabi} alt="TRT عربي" />
        </div>
      )}
      {baski === 2 ? (
        <HaftaManset hafta={hafta} kalemler={kalemler} />
      ) : (
        <h1>
          {c("haftalikCiktiBaslik")} {aralikYaz(bas, bit, ciktiDili())}
        </h1>
      )}
      {/* 2. tasarımda Next Day'deki gibi iki sütun: sağda hareketler ve zamana bağlı olmayanlar, solda dosyalar ve günler. */}
      {baski === 2 ? (
        <div className="nd-sutunlar">
          <div className="nd-ana">
            {anaBolum}
            {gunlukBolum}
            <HaftaOzelBolumu bas={bas} bit={bit} />
          </div>
          <div className="nd-yan">
            {hareketBolumu}
          </div>
        </div>
      ) : (
        <>
          {hareketBolumu}
          {anaBolum}
          {gunlukBolum}
          <HaftaOzelBolumu bas={bas} bit={bit} />
        </>
      )}
    </article>
    </ToplantiSecimi.Provider>
  );
}

/* 2. tasarımın manşeti: haftanın günleri büyük, belgenin adı, haftanın sayıları (dosya, PKG, canlı). */
function HaftaManset({ hafta, kalemler }: { hafta: HaftalikPlan; kalemler: HaftalikKalem[] }) {
  const bas = hafta.baslangic;
  const bit = haftaSonu(bas);
  const dosya = new Set([...hafta.anaKonular.map((a) => a.baslikId ?? a.id), ...kalemler.map((k) => k.baslikId).filter(Boolean)]).size;
  return (
    <header className="baski-manset">
      <img className="bm-logo" src={trtArabiBeyaz} alt="TRT عربي" />
      <span className="bm-gun">
        {bas.split("-")[2]}–{bit.split("-")[2]}
      </span>
      <span className="bm-ad">
        {c("haftalikCiktiBaslik")}
        <small>{aralikYaz(bas, bit, ciktiDili())}</small>
      </span>
      <span className="bm-sayilar">
        <span>
          <b>{dosya}</b>
          {c("bmDosya")}
        </span>
        <span>
          <b>{kalemler.filter(kalemPaketli).length}</b>PKG
        </span>
        <span>
          <b>{kalemler.filter((k) => k.bicimler.includes("canli")).length}</b>LIVE
        </span>
      </span>
    </header>
  );
}

function HfPencereIcerik({ ben, hafta, p, kapat }: { ben: Kisi; hafta: HaftalikPlan; p: HfPencere; kapat: () => void }) {
  const { t } = useDil();
  if (p.tur === "anaKonu")
    return (
      <Pencere baslik={t(p.mevcut ? "duzenle" : "anaDosyaEkle")} kapat={kapat}>
        <AnaKonuFormu ben={ben} hafta={hafta} mevcut={p.mevcut} sonra={p.sonra} kapat={kapat} />
      </Pencere>
    );
  const k = p.mevcut;
  // Paketle aynı kayıttaki gelişmenin kalemi: yalnız gelişmenin formu, paketinki değil.
  if (k && p.gelisme && gelismesiAyri(k))
    return (
      <Pencere baslik={t("duzenle")} kapat={kapat}>
        <GelismeYuzuFormu ilk={{ yer: yerOlay(k.yer, k.baslik), metin: k.metin, vurgu: k.vurgu }} kaydet={(x) => kalemGelismesiYaz(ben, hafta, k, x)} kapat={kapat} />
      </Pencere>
    );
  return (
    <Pencere baslik={t(p.mevcut ? "duzenle" : p.gelisme ? "gelismeEkle" : p.pkg ? "dosyayaPkgEkle" : "kalemEkle")} kapat={kapat}>
      <KalemFormu ben={ben} hafta={hafta} mevcut={p.mevcut} tarih={p.tarih} dosya={p.dosya} sonra={p.sonra} pkg={p.pkg} gelisme={p.gelisme} gelismeKalemId={p.gelismeKalemId} kapat={kapat} />
    </Pencere>
  );
}

/** Belge sayfası: haftalık planı çıktının üzerinde düzenleme; baskı, Word ve kopya temiz kopyadan. */
export default function HaftalikBelge({ ben, hafta }: { ben: Kisi; hafta: HaftalikPlan }) {
  const { t } = useDil();
  const duzenler = haftalikDuzenler(ben, hafta);
  const karar = kararVerebilir(ben, hafta);
  const [pencere, setPencere] = useState<HfPencere | null>(null);
  const temiz = useRef<HTMLElement>(null);
  const duzen = duzenler ? { ben, karar, ac: setPencere } : undefined;
  const bas = hafta.baslangic;

  return (
    <>
      <CiktiAraclari
        geri={{ href: `#/haftalik/${hafta.id}`, metin: t("haftalikPlanaDon") }}
        belge={temiz}
        word={{ ad: `haftalik-plan-${bas}.doc`, baslik: `${c("haftalikCiktiBaslik")} ${aralikYaz(bas, haftaSonu(bas), ciktiDili())}` }}
        yazdirMetni="rpYazdir"
        ek={
          <>
            <a className="dugme dugme-ikincil" href={`#/haftalik/${hafta.id}/cikti`}>
              <Printer size={16} /> {t("ciktiOnizleme")}
            </a>
            {duzenler && <GeriAlDugmesi ben={ben} planId={hafta.id} />}
          </>
        }
      />
      <div className="cikti-sarici belge-duzen yazdirma-gizle">
        <HaftalikBelgesi hafta={hafta} duzen={duzen} />
      </div>
      <div className="cikti-sarici belge-temiz" aria-hidden="true">
        <HaftalikBelgesi hafta={hafta} belgeRef={temiz} />
      </div>
      {pencere && duzen && <HfPencereIcerik ben={ben} hafta={hafta} p={pencere} kapat={() => setPencere(null)} />}
    </>
  );
}
