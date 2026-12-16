import { useAsistanPenceresi } from "../../asistan/pencere";
import { Users } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pencere, bildir } from "../../bilesenler/Parcalar";
import { useDil } from "../../dil";
import { ekipPostadanYaz, rotaVaktiIsle } from "../../eylemler";
import { kartLatinAdi } from "../../postaKisileri";
import { arapcaAdlariTamamla } from "../../arapcaAd";
import { kayitlardanOneriler, kayitlariBirlestir, rotaKayitlari, rotaKimligi, rotaVakti, staffingCoz, staffingPostasi, sunucuKayitlari, type StaffingOnerisi } from "../../staffing";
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

/*
 * Rota tablosu (kullanıcı: staffing'i Google tablosundan çeksin): kapı tablo
 * ayarlıysa planın gününün satırlarını döndürür (kapıda 6 saat önbellek, tablo
 * gün başına bir kez okunur). Ayarlı değilse ya da gün tabloda yoksa null:
 * şerit postaya döner.
 */
type RotaSatirlari = [string, string, string][];

/*
 * Rota ve sunucular tablosunun günü. Yazım vakti (08:00, 16:00) gelince yeniden okunur; yazım sırası gelmişse
 * kapının önbelleği atlanır (kullanıcı: rota yanlış bilgilerle çekiliyordu): plan sayfası açık dururken 16:00
 * yazımı sabah okunmuş, kapıda 6 saat bekleyen rotayla yapılıyordu, gün içindeki düzeltme ekibe yansımıyordu.
 * `vakit`: okumanın vakti; kendiliğinden yazım yalnız o vaktin okumasıyla.
 */
function useRota(ben: Kisi, plan: NextDayPlan, vakit: string) {
  const duzenler = planIcerikDuzenler(ben, plan);
  const [rota, setRota] = useState<{ rota: RotaSatirlari | null; sunucu: RotaSatirlari | null; vakit?: string }>({ rota: null, sunucu: null });
  const islenen = useRef(plan.rotaVakti);
  islenen.current = plan.rotaVakti;
  useEffect(() => {
    setRota({ rota: null, sunucu: null });
  }, [plan.tarih]);
  useEffect(() => {
    // Demoda kapı yok; test sahte okumayla (rotaAktar.ts'teki gibi window.__rotaGetir).
    const sahte = window.__rotaGetir;
    if ((!GERCEK && !sahte) || !duzenler || izlemede()) return;
    let iptal = false;
    const yenile = islenen.current !== vakit;
    const al = (tur: "rota" | "sunucu") =>
      (sahte
        ? sahte(plan.tarih, tur).then((r) => r?.satirlar ?? null)
        : rotaGetir(plan.tarih, yenile, tur).then((r) => (r.tamam && r.veri.satirlar?.length ? r.veri.satirlar : null))
      )
        .then((x) => (x?.length ? x : null))
        .catch(() => null);
    void Promise.all([al("rota"), al("sunucu")]).then(([r, s]) => !iptal && setRota({ rota: r, sunucu: s, vakit }));
    return () => {
      iptal = true;
    };
  }, [plan.tarih, duzenler, vakit]);
  return rota;
}

/*
 * Günlük staffing postası (staffing.ts) bu planın gününe aitse ekibin
 * üstünde şerit; önizlemede görev görev kim, hangi saatle. Yazılan ya da
 * yoksayılan posta için şerit kalkar; düzeltilmiş posta gelince yeniden çıkar.
 * Rota tablosu kendiliğinden yazılır (kullanıcı: "Ekibe yaz"a basılmadan),
 * ama günde iki vakitte, 08:00 ve 16:00 (staffing.ts → rotaVakti; her açılışta
 * yazmak ekibi gün boyu değiştiriyordu): vakitten sonra planı düzenleyebilen
 * ilk açtığında ya da plan açıkken vakit gelince kesin eşleşen kişiler. Rota
 * son yazımdan beri aynıysa (staffingPosta) dokunulmaz, vakit işlenir. Eşleşmeyen ad varsa
 * bildirimden önizleme açılır. Posta (rota yoksa) eskisi gibi onayla: yanlış
 * eşleşen ad sessizce plana girerdi.
 */
export function StaffingSeridi({ ben, plan }: { ben: Kisi; plan: NextDayPlan }) {
  const { t } = useDil();
  const v = useVeri();
  const [acik, setAcik] = useState(false);
  // Asistan "staffing'i ekibe yaz" deyince önizleme açılır; yazmayı kişi pencerede onaylar.
  useAsistanPenceresi("staffing", plan.id, () => setAcik(true));
  useStaffingPostasi(ben, plan);
  // Plan açık dururken vakit gelince de yazılsın: dakikada bir bakılır. Test vakti window.__rotaVakti'yle verir.
  const vakitBul = () => window.__rotaVakti ?? rotaVakti(new Date());
  const [vakit, setVakit] = useState(vakitBul);
  useEffect(() => {
    const z = setInterval(() => setVakit(vakitBul()), 60_000);
    return () => clearInterval(z);
  }, []);
  const { rota, sunucu, vakit: okunanVakit } = useRota(ben, plan, vakit);
  const posta = staffingPostasi(v.postaMesajlari, plan.tarih);
  const kisiler = v.kisiler;
  // Rota tablosu varsa o (önceden belli, tam liste); yoksa günün staffing postası.
  // Sunucular kendi tablosundan; yalnız o varsa da şerit tablodan sayılır.
  const tablodan = !!rota || (!!sunucu && !posta);
  const kaynak =
    rota || sunucu || posta
      ? { id: rota || sunucu ? rotaKimligi(plan.tarih, [...(rota ?? (posta ? [["posta", posta.id, ""] as [string, string, string]] : [])), ...(sunucu ?? [])]) : posta!.id, rota: tablodan }
      : null;
  const oneriler = useMemo(() => {
    const uygun = (k: Kisi, g: Parameters<typeof ekipAdayi>[1]) => ekipAdayi(k, g);
    const ana = rota ? rotaKayitlari(rota) : posta ? staffingCoz(posta.tamMetin || posta.metin) : [];
    return kayitlardanOneriler(kayitlariBirlestir(ana, sunucu ? sunucuKayitlari(sunucu) : null), kisiler, plan.ekip, v.staffingEslesmeleri, uygun);
  }, [rota, sunucu, posta, kisiler, plan.ekip, v.staffingEslesmeleri]);
  const kendiliginden = !!kaynak?.rota && okunanVakit === vakit && plan.rotaVakti !== vakit && planIcerikDuzenler(ben, plan) && !izlemede() && oneriler.length > 0;
  useEffect(() => {
    if (!kendiliginden || !kaynak) return;
    if (plan.staffingPosta === kaynak.id) {
      rotaVaktiIsle(ben, plan.id, vakit);
      return;
    }
    const eslesen = oneriler.filter((o) => o.kisiId);
    const yazilacak = eslesen.map((o) => ({ kisiId: o.kisiId!, gorev: o.gorev, vardiya: o.vardiya }));
    const adlar = eslesen.map((o) => ({ ad: o.ad, kisiId: o.kisiId! }));
    if (!ekipPostadanYaz(ben, plan.id, kaynak.id, yazilacak, [], adlar, vakit)) return;
    const eksik = oneriler.length - eslesen.length;
    bildir(t(eksik ? "stOtomatikEksik" : "stOtomatik", { n: yazilacak.length, m: eksik }), { ad: t("stAc"), f: () => setAcik(true) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kendiliginden, kaynak?.id, vakit]);
  if (!kaynak || !planIcerikDuzenler(ben, plan) || (plan.staffingPosta === kaynak.id && !acik) || !oneriler.length) return null;
  return (
    <>
      {plan.staffingPosta !== kaynak.id && (
        <div className="onceki-seridi" data-staffing-seridi data-staffing-kaynak={kaynak.rota ? "rota" : "posta"}>
          <span className="onceki-sayi">
            <Users size={16} /> {t(kaynak.rota ? "stSeritRota" : "stSerit", { n: oneriler.length })}
          </span>
          <button className="dugme" onClick={() => setAcik(true)} data-staffing-ac>
            {t("stAc")}
          </button>
        </div>
      )}
      {acik && <StaffingPenceresi ben={ben} plan={plan} mesajId={kaynak.id} rota={kaynak.rota} oneriler={oneriler} kapat={() => setAcik(false)} />}
    </>
  );
}

function StaffingPenceresi({ ben, plan, mesajId, rota, oneriler, kapat }: { ben: Kisi; plan: NextDayPlan; mesajId: string; rota: boolean; oneriler: StaffingOnerisi[]; kapat: () => void }) {
  const { t, ad } = useDil();
  const v = useVeri();
  // Satır başına seçili kişi ve işaret; eşleşmeyen satır seçilene dek işaretsiz.
  const [kisi, setKisi] = useState<(string | undefined)[]>(() => oneriler.map((o) => o.kisiId));
  const [secili, setSecili] = useState<boolean[]>(() => oneriler.map((o) => !!o.kisiId));
  const secenekler = useMemo(
    () => v.kisiler.filter((k) => !k.pasif && k.birim !== "muhabir").sort((a, b) => ad(a).localeCompare(ad(b))),
    [v.kisiler, ad],
  );
  // "Diğer personel…" seçilen satırlar: bütün etkin personel (muhabir dahil).
  const [tumu, setTumu] = useState<Set<number>>(new Set());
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
  const ogren = oneriler.flatMap((o, i) => (secili[i] && kisi[i] && kisi[i] !== o.kisiId ? [{ ad: o.ad, kisiId: kisi[i]! }] : []));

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
                  <input type="checkbox" checked={secili[i]} disabled={!kisi[i]} aria-label={o.ad} onChange={(e) => setSecili((s) => s.map((x, j) => (j === i ? e.target.checked : x)))} />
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
                        setTumu((x) => new Set([...x, i]));
                        return;
                      }
                      const id = e.target.value || undefined;
                      setKisi((s) => s.map((x, j) => (j === i ? id : x)));
                      setSecili((s) => s.map((x, j) => (j === i ? !!id : x)));
                    }}
                  >
                    <option value="">{o.kisiId ? t("stKisiSec") : t("stBulunamadi")}</option>
                    {gorevSecenekleri(o, kisi[i], tumu.has(i)).map((k) => (
                      <option key={k.id} value={k.id}>
                        {ad(k)}
                      </option>
                    ))}
                    {!tumu.has(i) && <option value="__tumu">{t("stDigerPersonel")}</option>}
                  </select>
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
