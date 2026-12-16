import { useAsistanPenceresi } from "../../asistan/pencere";
import { Loader2, RefreshCw, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Pencere, bildir } from "../../bilesenler/Parcalar";
import { useDil } from "../../dil";
import { ekipPostadanYaz } from "../../eylemler";
import { kartLatinAdi } from "../../postaKisileri";
import { arapcaAdlariTamamla } from "../../arapcaAd";
import { kayitlardanOneriler, kayitlariBirlestir, rotaKayitlari, rotaKimligi, staffingCoz, staffingPostasi, sunucuKayitlari, type StaffingOnerisi } from "../../staffing";
import { vardiyaYaz } from "../../tarih";
import { useVeri, type Kisi, type NextDayPlan } from "../../veri";
import { ekipAdayi, ekipGorevAdi, ekipGorevListesi } from "../../yapi";
import { izlemede } from "../../izleme";
import { GERCEK } from "../../kip";
import { rotaGetir } from "../../posta-kapi";
import { useSessizPosta } from "../../bilesenler/sessizPosta";
import { planIcerikDuzenler } from "../../yetki";

function useStaffingPostasi(ben: Kisi, plan: NextDayPlan) {
  useSessizPosta(ben, planIcerikDuzenler(ben, plan));
}

type RotaSatirlari = [string, string, string][];

/*
 * Rota tablosu yalnız basınca okunur (kullanıcı: otomatik çekme olmasın, ne zaman basarsam o zaman gelsin; daha
 * sağlıklı). Eskiden plan açılınca okunuyor, 08:00 ve 16:00'da ekibe onaysız yazılıyordu. "Rotadan çek" tabloyu
 * o an okur (kapının önbelleği atlanır, `yenile`), sunucular tablosu da; önizleme açılır, kişi "Ekibe yaz"la
 * yazar. Demoda kapı yok: test sahte okumayla (`window.__rotaGetir`).
 */
const rotaOku = async (tarih: string): Promise<{ rota: RotaSatirlari | null; sunucu: RotaSatirlari | null }> => {
  const sahte = window.__rotaGetir;
  const al = (tur: "rota" | "sunucu") =>
    (sahte ? sahte(tarih, tur).then((r) => r?.satirlar ?? null) : rotaGetir(tarih, true, tur).then((r) => (r.tamam && r.veri.satirlar?.length ? r.veri.satirlar : null)))
      .then((x) => (x?.length ? x : null))
      .catch(() => null);
  const [rota, sunucu] = await Promise.all([al("rota"), al("sunucu")]);
  return { rota, sunucu };
};

/*
 * Ekibin üstünde: günlük staffing postası (staffing.ts) bu planın gününe aitse şerit ve önizleme (yazılan ya da
 * yoksayılan posta için şerit kalkar, düzeltilmiş posta gelince yeniden çıkar); yanında "Rotadan çek". Rota
 * çekilince önizleme rotadan (sunucular kendi tablosundan); yazınca plan rotanın o anki halini tutar.
 */
export function StaffingSeridi({ ben, plan }: { ben: Kisi; plan: NextDayPlan }) {
  const { t } = useDil();
  const v = useVeri();
  const [acik, setAcik] = useState(false);
  const [cekilen, setCekilen] = useState<{ rota: RotaSatirlari | null; sunucu: RotaSatirlari | null } | null>(null);
  const [cekiliyor, setCekiliyor] = useState(false);
  // Asistan "staffing'i ekibe yaz" deyince önizleme açılır; yazmayı kişi pencerede onaylar.
  useAsistanPenceresi("staffing", plan.id, () => setAcik(true));
  useStaffingPostasi(ben, plan);
  useEffect(() => setCekilen(null), [plan.tarih]);
  const duzenler = planIcerikDuzenler(ben, plan);
  const rotaVar = (GERCEK || !!window.__rotaGetir) && duzenler && !izlemede();
  const posta = staffingPostasi(v.postaMesajlari, plan.tarih);
  const rota = cekilen?.rota ?? null;
  const sunucu = cekilen?.sunucu ?? null;
  const kisiler = v.kisiler;
  // Rota çekildiyse o (tam liste); yoksa günün staffing postası.
  const tablodan = !!cekilen;
  const kaynak =
    tablodan || posta
      ? { id: tablodan ? rotaKimligi(plan.tarih, [...(rota ?? []), ...(sunucu ?? [])]) : posta!.id, rota: tablodan }
      : null;
  const oneriler = useMemo(() => {
    const uygun = (k: Kisi, g: Parameters<typeof ekipAdayi>[1]) => ekipAdayi(k, g);
    const ana = tablodan ? (rota ? rotaKayitlari(rota) : []) : posta ? staffingCoz(posta.tamMetin || posta.metin) : [];
    return kayitlardanOneriler(kayitlariBirlestir(ana, sunucu ? sunucuKayitlari(sunucu) : null), kisiler, plan.ekip, v.staffingEslesmeleri, uygun);
  }, [tablodan, rota, sunucu, posta, kisiler, plan.ekip, v.staffingEslesmeleri]);
  const cek = async () => {
    setCekiliyor(true);
    const r = await rotaOku(plan.tarih);
    setCekiliyor(false);
    if (!r.rota && !r.sunucu) return bildir(t("stRotaYok"));
    setCekilen(r);
    setAcik(true);
  };
  if (!duzenler) return null;
  const postaSeridi = !tablodan && !!posta && plan.staffingPosta !== posta.id && oneriler.length > 0;
  if (!postaSeridi && !rotaVar && !acik) return null;
  return (
    <>
      <div className="onceki-seridi" data-staffing-seridi={postaSeridi ? "" : undefined} data-staffing-kaynak={postaSeridi ? "posta" : "rota"}>
        <span className="onceki-sayi">
          <Users size={16} /> {postaSeridi ? t("stSerit", { n: oneriler.length }) : t("stRotaBaslik")}
        </span>
        {postaSeridi && (
          <button className="dugme" onClick={() => setAcik(true)} data-staffing-ac>
            {t("stAc")}
          </button>
        )}
        {rotaVar && (
          <button className={postaSeridi ? "dugme dugme-ikincil" : "dugme"} onClick={() => void cek()} disabled={cekiliyor} aria-busy={cekiliyor || undefined} data-rota-cek>
            {cekiliyor ? <Loader2 size={16} className="donen" /> : <RefreshCw size={16} />} {t("stRotaCek")}
          </button>
        )}
      </div>
      {acik && kaynak && oneriler.length > 0 && (
        <StaffingPenceresi
          ben={ben}
          plan={plan}
          mesajId={kaynak.id}
          rota={kaynak.rota}
          oneriler={oneriler}
          kapat={() => {
            setAcik(false);
            setCekilen(null);
          }}
        />
      )}
    </>
  );
}

function StaffingPenceresi({ ben, plan, mesajId, rota, oneriler, kapat }: { ben: Kisi; plan: NextDayPlan; mesajId: string; rota: boolean; oneriler: StaffingOnerisi[]; kapat: () => void }) {
  const { t, ad } = useDil();
  const v = useVeri();
  // Satır başına seçili kişi ve işaret; eşleşmeyen satır seçilene dek işaretsiz.
  /*
   * Elle değiştirilen satırlar satırın kendisine bağlı (görev, ad, saat), sırasına değil: pencere açıkken liste
   * değişince (ekip güncellenince, rota yeniden okununca) sıra kayıyor, seçim başka ada geçiyor ve o yanlış çift
   * (ad → başka kişi) öğreniliyordu (kullanıcı: isimler doğru eşleşmiyordu). Değişmeyen satır sistemin bulduğunu gösterir.
   */
  const anahtar = (o: StaffingOnerisi) => `${o.gorev}|${o.ad}|${o.saat ?? ""}|${o.unvan}`;
  const [degisen, setDegisen] = useState<Record<string, { kisi?: string; secili: boolean }>>({});
  const kisi = oneriler.map((o) => (anahtar(o) in degisen ? degisen[anahtar(o)].kisi : o.kisiId));
  const secili = oneriler.map((o) => (anahtar(o) in degisen ? degisen[anahtar(o)].secili : !!o.kisiId));
  const secenekler = useMemo(
    () => v.kisiler.filter((k) => !k.pasif && k.birim !== "muhabir").sort((a, b) => ad(a).localeCompare(ad(b))),
    [v.kisiler, ad],
  );
  // "Diğer personel…" seçilen satırlar: bütün etkin personel (muhabir dahil).
  const [tumu, setTumu] = useState<Set<string>>(new Set());
  const herkes = useMemo(() => v.kisiler.filter((k) => !k.pasif).sort((a, b) => ad(a).localeCompare(ad(b))), [v.kisiler, ad]);
  const gorevler = ekipGorevListesi();
  /*
   * Yalnız görevin Plan ekibi kuralına uyanlar (kullanıcı: sunucu satırında
   * bütün personel değil sunucular). Postanın adayları önde; seçili kişi
   * kurala uymasa da listede kalır, seçim kaybolmasın.
   */
  /*
   * Kişi Kişiler'de göreve uymayan birim ya da ünvanla kayıtlıysa listede hiç çıkmıyordu (kullanıcı: eşleştirme bir
   * yerden sonra tutmuyordu): listenin sonunda "Diğer personel…", seçilince o satırda herkes, göreve uyanlar önde.
   */
  const gorevSecenekleri = (o: StaffingOnerisi, seciliId: string | undefined, hepsi: boolean) => {
    const uyar = (k: Kisi) => ekipAdayi(k, o.gorev) || k.id === seciliId || k.id === o.kisiId;
    const uyan = secenekler.filter(uyar);
    const sirali = [...uyan.filter((k) => o.adaylar.includes(k.id)), ...uyan.filter((k) => !o.adaylar.includes(k.id))];
    return hepsi ? [...sirali, ...herkes.filter((k) => !sirali.includes(k))] : sirali;
  };
  const yazilacak = oneriler.flatMap((o, i) => (secili[i] && kisi[i] ? [{ kisiId: kisi[i]!, gorev: o.gorev, vardiya: o.vardiya }] : []));
  // Elle seçilen ya da değiştirilen kişi öğrenilir; sistemin kendi bulduğu öğrenilmez (kural değişirse eskisi takılı kalmasın).
  // İşaretli her satırın seçimi kaydedilir (kullanıcı: yaptığım seçenekleri kaydet, bir dahakine kayıtlı çıkart);
  // sistemin bulup kişinin onayladığı da.
  const ogren = [
    ...oneriler.flatMap((o, i) => (secili[i] && kisi[i] ? [{ ad: o.ad, kisiId: kisi[i]! }] : [])),
    // Kayıtlı seçim boşaltıldıysa silinir (boş kişi: eylem anahtarı siler).
    ...oneriler.flatMap((o, i) => (o.ogrenildi && !kisi[i] ? [{ ad: o.ad, kisiId: "" }] : [])),
  ];

  const yaz = () => {
    const adlar = oneriler.flatMap((o, i) => (secili[i] && kisi[i] ? [{ ad: o.ad, kisiId: kisi[i]! }] : []));
    // Latin adı yazılacak kişiler (yazmadan önce): ardından Arapça tam ad yapay zekadan.
    const arapca = adlar.flatMap((x) => {
      const k = v.kisiler.find((y) => y.id === x.kisiId);
      const l = k && kartLatinAdi(k, x.ad);
      return l && k ? [{ kisiId: k.id, latin: l, kisa: typeof k.ad === "string" ? k.ad : k.ad.ar }] : [];
    });
    if (ekipPostadanYaz(ben, plan.id, mesajId, yazilacak, ogren, adlar)) bildir(t("stYazildi", { n: yazilacak.length }));
    if (arapca.length) void arapcaAdlariTamamla(ben, arapca);
    kapat();
  };
  const yoksay = () => {
    ekipPostadanYaz(ben, plan.id, mesajId, []);
    kapat();
  };

  return (
    <Pencere
      genis
      baslik={t(rota ? "stBaslikRota" : "stBaslik")}
      kapat={kapat}
      altBilgi={
        <>
          <button className="dugme dugme-ikincil" onClick={yoksay} data-staffing-yoksay>
            {t("stYoksay")}
          </button>
          <button className="dugme" onClick={yaz} aria-disabled={!yazilacak.length || undefined} disabled={!yazilacak.length} data-staffing-yaz>
            {t("stUygula", { n: yazilacak.length })}
          </button>
        </>
      }
    >
      {gorevler
        .filter((g) => oneriler.some((o) => o.gorev === g))
        .map((g) => (
          <div key={g} className="ara-ust-2" data-staffing-gorev={g}>
            <div className="alan-etiket">{ekipGorevAdi(g)}</div>
            {oneriler.map((o, i) =>
              o.gorev !== g ? null : (
                <div key={i} className="staffing-satir" data-staffing-satir={i} data-eslesti={o.kisiId ? "1" : "0"} data-ogrenildi={o.ogrenildi ? "1" : undefined}>
                  <input type="checkbox" checked={secili[i]} disabled={!kisi[i]} aria-label={o.ad} onChange={(e) => setDegisen((d) => ({ ...d, [anahtar(o)]: { kisi: kisi[i], secili: e.target.checked } }))} />
                  <span className="staffing-saat">{vardiyaYaz(o.vardiya)}</span>
                  <span className="staffing-posta">
                    <bdi>{o.ad}</bdi>
                    <small className="sonuk">{o.unvan}</small>
                  </span>
                  <select
                    className={`girdi${kisi[i] ? "" : " uyari"}`}
                    value={kisi[i] ?? ""}
                    aria-label={t("stKisiSec")}
                    onChange={(e) => {
                      if (e.target.value === "__tumu") {
                        setTumu((x) => new Set([...x, anahtar(o)]));
                        return;
                      }
                      const id = e.target.value || undefined;
                      setDegisen((d) => ({ ...d, [anahtar(o)]: { kisi: id, secili: !!id } }));
                    }}
                  >
                    <option value="">{o.kisiId ? t("stKisiSec") : t("stBulunamadi")}</option>
                    {gorevSecenekleri(o, kisi[i], tumu.has(anahtar(o))).map((k) => (
                      <option key={k.id} value={k.id}>
                        {ad(k)}
                      </option>
                    ))}
                    {!tumu.has(anahtar(o)) && <option value="__tumu">{t("stDigerPersonel")}</option>}
                  </select>
                  {o.ogrenildi && kisi[i] === o.kisiId && (
                    <small className="sonuk staffing-kart-adi" data-staffing-onceki>
                      {t("stOncekiSecim")}
                    </small>
                  )}
                  {/* Kartın adı rotadaki tam ad olur; ekip satırında Arapça kısa ad kalır (kullanıcı). */}
                  {secili[i] && kisi[i] && (() => {
                    const k = v.kisiler.find((x) => x.id === kisi[i]);
                    const l = k && kartLatinAdi(k, o.ad);
                    return l ? (
                      <small className="sonuk staffing-kart-adi" data-staffing-kart-adi={kisi[i]}>
                        {t("stKartAdi", { ad: l })}
                      </small>
                    ) : null;
                  })()}
                </div>
              ),
            )}
          </div>
        ))}
    </Pencere>
  );
}
