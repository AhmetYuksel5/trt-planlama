import { ciktiDili, ciktiYonu } from "../../ornekDili";
import { BicimliMetin, GelismeSonu, VurguluMetin } from "../../bilesenler/BicimliMetin";
import { SaatGirdisi } from "../../bilesenler/TarihSaat";
import { gelismeMasaEtiketi } from "../../masaEtiketi";
import { suruklenir } from "./planSurukle";
import { CanliSonucDugmeleri } from "./SatirIslemleri";
import { YzKisaltSerit } from "../../bilesenler/YzKisalt";
import { canliSonucIsaretleyebilir, yapabilir } from "../../yetki";
import { CanliKunyesi } from "../../bilesenler/Kunye";
import { ndBaslikSecenekleri } from "../../baslikSecimi";
import { ekipAdayi, ekipGorevAdi, ekipGorevListesi, gorevAdi } from "../../yapi";
import { PaketMetniFormu, PaketSatiri } from "./BaslikKarti";
import { BagEtiketi, BaglaDugmesi, BagliSatirlar, GelismeBagDugmesi, planBagi, type BagDuzeni } from "./Kutular";
import { ArrowRightLeft, Check, ChevronDown, Package, Pencil, Plus, Trash2, X, House } from "lucide-react";
import { Fragment, createContext, useContext, useState, type ReactNode, type HTMLAttributes, type MouseEvent } from "react";
import { satiraNabiz } from "../../bilesenler/Etkilesim";
import { Avatar, Bos, Icerik, Pencere, Rozet, TurRozeti, icerikAlani } from "../../bilesenler/Parcalar";
import { metin, tarihYaz, useDil } from "../../dil";
import { baslikEkle, canliSil, gelismeKaydet, kisiPlanAdi, ekipCikar, ekipEkle, ekipGuncelle, gelismeBasligaTasi, gelismeSil, hazirPaketCikar, hazirPaketEkle, oncekiOnayla, paketMetniDuzenlenebilir, stokPaketiSil, stokPaketiSilinebilir, planBaslikEkle, planGorevlendirmeCikar, planGorevlendirmeEkle, type OncekiHedef, gelismeInhouse } from "../../eylemler";
import { GelismeHaftaNotu } from "../haftalik/Kalem";
import { bicimEki, gelismeBicimEki, paketNotEki, adParcalari, ekipAdi, planAdiYaz, HAREKET_TURU_ADI, kisiAr, paketYeri, satir, sehirAr } from "../../etiketler";
import { baskaPlandaHazir, hazirSecilebilir } from "../../akis";
import { useBen } from "../../oturum";
import { vardiyaYaz, yerelGun } from "../../tarih";
import { planCanliSirasi } from "../../beklenenSira";
import { gelismeProgrami, kisiBul, ozelIcerikMi, paketBul, useVeri, type CanliYayin, type Durum, type EkipGoreviId, type Gelisme, type Gorevlendirme, type Kisi, type NextDayPlan, type Paket, type PlanAdi } from "../../veri";
import { OneriyiAc, useOneriSimgesi } from "../oneri/OneriyiAc";
import { useTelefon } from "../takvim/ortak";
import { NafizeEkleDugmesi } from "./Nafize";
import { CanliFormu, GelismeFormu, HareketPenceresi, OneridenAl } from "./Formlar";

/**
 * Next Day planının bölümleri, promptun 4.3 maddesindeki ve kurumun
 * bugünkü çıktısındaki sırayla. Her bölüm açılıp kapanan bir kart; plan
 * kilitliyse (onaylandı ya da devralındı) düzenleme düğmeleri görünmüyor.
 *
 * Bölümler kapalı açılıyor: plan uzun, planlamacı o an hangi bölümde
 * çalışıyorsa onu açıyor. Başlıktaki sayı kapalıyken de neyin olduğunu
 * söylüyor.
 */

/*
 * Bölüm bir pencerenin ya da panelin içindeyse açık gelir (kullanıcı: Modern Weekly'de kutucuğa dokunmak
 * zaten açma isteği; pencere açılıp içinde ikinci kez dokunulacak kapalı bölüm duruyordu).
 */
export const BolumAcik = createContext(false);
export function Bolum({ no, baslik, ek, children, ar = false }: { no: number | string; baslik: string; ek?: ReactNode; children: ReactNode; ar?: boolean }) {
  // Kurumun Arapça bölüm adı yalnız çıktı Arapçayken sağdan sola (demoda çıktı arayüzün dilinde).
  ar = ar && ciktiDili() === "ar";
  const acik = useContext(BolumAcik);
  return (
    <details className={`bolum${ar ? " ar" : ""}`} open={acik || undefined}>
      {/* Next Day'in bölüm adları kurumun terimi: her arayüz dilinde çıktıdaki Arapçasıyla; satır da çıktıdaki gibi sağdan başlıyor. */}
      <summary>
        <span className="no">{no}</span>
        {ar ? (
          <bdi dir={ciktiYonu()} lang={ciktiDili()} className="bolum-ar">
            {baslik}
          </bdi>
        ) : (
          baslik
        )}
        {ek && (
          <span className="ek">
            <bdi>{ek}</bdi>
          </span>
        )}
        <ChevronDown size={18} className="ok" />
      </summary>
      <div className="bolum-govde">{children}</div>
    </details>
  );
}

export function IkonDugme({ ikon, etiket, onClick, ton = "", nabiz, basili }: { ikon: ReactNode; etiket: string; onClick: (e?: MouseEvent<HTMLButtonElement>) => void; ton?: string; nabiz?: boolean; basili?: boolean }) {
  return (
    <button type="button" className={`dugme dugme-sade dugme-ikon ${ton}`} onClick={onClick} title={etiket} aria-label={etiket} aria-pressed={basili} data-bugun-gecerli={nabiz ? "" : undefined}>
      {ikon}
    </button>
  );
}

/*
 * Önceki günden gelip dokunulmamış kayıt hafif fonlu ("onceki" sınıfı).
 * Düğme kaydı değiştirmeden bugünün kaydı sayıyor; düzenlemek de fonu
 * kaldırıyor.
 */
export const oncekiSinif = (onceki: boolean | undefined, sinif: string) => (onceki ? `${sinif} onceki` : sinif);

export function OncekiDugmesi({ planId, hedef }: { planId: string; hedef: OncekiHedef }) {
  const { t } = useDil();
  const ben = useBen();
  return (
    <IkonDugme
      ikon={<Check size={15} />}
      etiket={t("bugunDeGecerli")}
      nabiz
      onClick={(e) => {
        if (ben && oncekiOnayla(ben, planId, hedef)) satiraNabiz(e?.currentTarget ?? null);
      }}
    />
  );
}

export function EkleDugmesi({ metin, onClick }: { metin: string; onClick: () => void }) {
  return (
    <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={onClick}>
      <Plus size={14} /> {metin}
    </button>
  );
}

/* --- 1. Çalışma ekibi --- */

/** Ekibe kişi ekleme: plan ekranında bölümün altında, belgede pencerede. */
/**
 * Planın ekip satırında kişinin hangi adı yazılsın: tam ad, ad ya da
 * soyad. Seçenekler adın kendisiyle görünüyor; seçim kişinin kaydında,
 * bütün planlarda geçerli (kisiPlanAdi).
 */
export function PlanAdiSecici({ kisi, sinif = "girdi" }: { kisi: Kisi; sinif?: string }) {
  const { t } = useDil();
  const ben = useBen();
  const tam = kisiAr(kisi);
  const parcalar = adParcalari(tam);
  if (parcalar.length < 2) return null;
  return (
    <select
      className={sinif}
      value={kisi.planAdi ?? ""}
      aria-label={t("planAdi")}
      title={t("planAdi")}
      onChange={(x) => ben && kisiPlanAdi(ben, kisi.id, (x.target.value || undefined) as PlanAdi | undefined)}
      data-plan-adi={kisi.id}
    >
      <option value="">{tam}</option>
      <option value="ad">{planAdiYaz(tam, "ad")}</option>
      <option value="soyad">{planAdiYaz(tam, "soyad")}</option>
    </select>
  );
}

export function EkipEkleFormu({ plan, gorev: ilkGorev, kapat }: { plan: NextDayPlan; gorev?: EkipGoreviId; kapat: () => void }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const ben = useBen();
  const gorevler = ekipGorevListesi();
  const [kisiId, setKisiId] = useState("");
  const [gorev, setGorev] = useState<EkipGoreviId>(ilkGorev ?? gorevler[0] ?? "diger");
  const [vardiya, setVardiya] = useState("08:00");
  // Önce görev seçiliyor; personel listesinde yalnız görevin kuralına uyanlar (Organizasyon › Plan ekibi: birimler ve ünvanlar).
  const adaylar = v.kisiler
    .filter((k) => !k.pasif && !plan.ekip.some((e) => e.kisiId === k.id) && ekipAdayi(k, gorev))
    .sort((a, b) => ad(a).localeCompare(ad(b)));

  const kaydet = () => {
    if (!ben || !kisiId) return;
    ekipEkle(ben, plan.id, { kisiId, gorev, vardiya });
    kapat();
  };

  return (
    <div className="form form-kutu ara-ust-2">
      <div className="satir">
        <label>
          {t("gorev")}
          <select
            value={gorev}
            onChange={(e) => {
              setGorev(e.target.value);
              // Seçili kişi yeni görevin listesinde yok; boş kalsın ki yanlış görevle eklenmesin.
              setKisiId("");
            }}
          >
            {gorevler.map((x) => (
              <option key={x} value={x} lang={ciktiDili()}>
                {ekipGorevAdi(x)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("personel")}
          <select value={kisiId} onChange={(e) => setKisiId(e.target.value)}>
            <option value="">{t(adaylar.length ? "seciniz" : "gorevdePersonelYok")}</option>
            {adaylar.map((k) => (
              <option key={k.id} value={k.id}>
                {ad(k)} · {gorevAdi(k.gorev)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t("vardiyaGmt")}
          <SaatGirdisi value={vardiya} onChange={(e) => setVardiya(e.target.value)} />
        </label>
      </div>
      <div className="form-alt">
        <button className="dugme dugme-ikincil dugme-kucuk" onClick={kapat}>
          {t("iptal")}
        </button>
        <button className="dugme dugme-kucuk" onClick={kaydet} disabled={!kisiId}>
          {t("ekle")}
        </button>
      </div>
    </div>
  );
}

/** Planın ekibi görev sırasıyla: kurumun görev listesi, sonra listeden kalkmış ama planda duran görevler. */
export const ekipSirasi = (plan: NextDayPlan): EkipGoreviId[] => {
  const l = ekipGorevListesi();
  return [...l, ...new Set(plan.ekip.map((e) => e.gorev).filter((g) => !l.includes(g)))];
};

/*
 * Görevin ekibi vardiya saatiyle sıralı: kurumun çıktısında sunucular ve
 * ekip saat sırasıyla yazılıyor. Sıra saklanmıyor, her çizimde saatten
 * çıkıyor; saat değişince kişi kendiliğinden yerine geçiyor. Saatsiz olan
 * sonda, aynı saattekiler eklenme sırasıyla.
 */
export const gorevEkibi = (plan: NextDayPlan, g: EkipGoreviId) =>
  plan.ekip.filter((e) => e.gorev === g).sort((a, b) => (a.vardiya || "99:99").localeCompare(b.vardiya || "99:99"));

export function EkipBolumu({ plan, duzenler }: { plan: NextDayPlan; duzenler: boolean }) {
  const { t } = useDil();
  const v = useVeri();
  const ben = useBen();
  const [ekle, setEkle] = useState(false);
  // Telefonda ekip okunacak liste (M-37): çipte denetimler satır satır form gibi çiziliyordu, açık planın üçte biri.
  const telefon = useTelefon();
  const [secili, setSecili] = useState<string | null>(null);
  const seciliUye = secili ? plan.ekip.find((e) => e.kisiId === secili) : undefined;

  return (
    <Bolum ar no={1} baslik={metin("calismaEkibi", ciktiDili())} ek={t("kisiSayisi", { n: plan.ekip.length })}>
      {plan.ekip.length === 0 && <Bos kucuk metin={t("ekipBos")} />}
      {ekipSirasi(plan).map((g) => {
        const uyeler = gorevEkibi(plan, g);
        if (!uyeler.length) return null;
        return (
          <div key={g} className="ara-ust-2">
            <div className="alan-etiket">{ekipGorevAdi(g)}</div>
            <div className="cipler ara-ust">
              {uyeler.map((e) => {
                const k = kisiBul(v, e.kisiId);
                if (telefon)
                  return duzenler ? (
                    <button key={e.kisiId} type="button" className={oncekiSinif(e.onceki, "cip ekip-oku")} data-ekip-uye={e.kisiId} onClick={() => setSecili(e.kisiId)} aria-label={`${k ? ekipAdi(k) : "?"} · ${t("duzenle")}`}>
                      <Avatar kisi={k} boy="kucuk" />
                      {k ? <Icerik>{ekipAdi(k)}</Icerik> : "?"}
                      <Rozet>{vardiyaYaz(e.vardiya)}</Rozet>
                    </button>
                  ) : (
                    <span key={e.kisiId} className={oncekiSinif(e.onceki, "cip ekip-oku")}>
                      <Avatar kisi={k} boy="kucuk" />
                      {k ? <Icerik>{ekipAdi(k)}</Icerik> : "?"}
                      <Rozet>{vardiyaYaz(e.vardiya)}</Rozet>
                    </span>
                  );
                return (
                  <span key={e.kisiId} className={oncekiSinif(e.onceki, "cip")} title={e.onceki ? t("oncekiGunden") : undefined}>
                    <Avatar kisi={k} boy="kucuk" />
                    {k ? <Icerik>{ekipAdi(k)}</Icerik> : "?"}
                    {duzenler ? (
                      <>
                        {k && <PlanAdiSecici kisi={k} sinif="girdi ad-secici" />}
                        <SaatGirdisi
                          className="girdi vardiya-girdi"
                         
                          value={e.vardiya}
                          aria-label={t("vardiya")}
                          onChange={(x) => ben && ekipGuncelle(ben, plan.id, e.kisiId, { vardiya: x.target.value })}
                        />
                        <select className="girdi gorev-secici" value={e.gorev} aria-label={t("gorev")} onChange={(x) => ben && ekipGuncelle(ben, plan.id, e.kisiId, { gorev: x.target.value })}>
                          {ekipGorevListesi(e.gorev).map((x) => (
                            <option key={x} value={x}>
                              {ekipGorevAdi(x)}
                            </option>
                          ))}
                        </select>
                        <button onClick={() => ben && ekipCikar(ben, plan.id, e.kisiId)} aria-label={t("cikar")} title={t("cikar")}>
                          <X size={13} />
                        </button>
                      </>
                    ) : (
                      <Rozet>{vardiyaYaz(e.vardiya)}</Rozet>
                    )}
                  </span>
                );
              })}
            </div>
          </div>
        );
      })}
      {seciliUye && duzenler && (
        <EkipUyesiPenceresi plan={plan} uye={seciliUye} kapat={() => setSecili(null)} />
      )}
      {duzenler &&
        (ekle ? (
          <EkipEkleFormu plan={plan} kapat={() => setEkle(false)} />
        ) : (
          <div className="ara-ust-2">
            <EkleDugmesi metin={t("ekibeEkle")} onClick={() => setEkle(true)} />
          </div>
        ))}
    </Bolum>
  );
}

/** Telefonda ekip üyesinin düzenlemesi: masaüstünde çipin içindeki denetimler. Her değişiklik hemen kaydedilir. */
function EkipUyesiPenceresi({ plan, uye, kapat }: { plan: NextDayPlan; uye: NextDayPlan["ekip"][number]; kapat: () => void }) {
  const { t } = useDil();
  const v = useVeri();
  const ben = useBen();
  const k = kisiBul(v, uye.kisiId);
  return (
    <Pencere baslik={k ? <Icerik>{ekipAdi(k)}</Icerik> : "?"} alt={ekipGorevAdi(uye.gorev)} kapat={kapat}>
      <div className="form" data-ekip-penceresi>
        {k && adParcalari(kisiAr(k)).length > 1 && (
          <label>
            {t("planAdi")}
            <PlanAdiSecici kisi={k} sinif="girdi" />
          </label>
        )}
        <label>
          {t("vardiya")}
          <SaatGirdisi className="girdi" value={uye.vardiya} onChange={(x) => ben && ekipGuncelle(ben, plan.id, uye.kisiId, { vardiya: x.target.value })} />
        </label>
        <label>
          {t("gorev")}
          <select className="girdi" value={uye.gorev} onChange={(x) => ben && ekipGuncelle(ben, plan.id, uye.kisiId, { gorev: x.target.value })}>
            {ekipGorevListesi(uye.gorev).map((x) => (
              <option key={x} value={x}>
                {ekipGorevAdi(x)}
              </option>
            ))}
          </select>
        </label>
        <div className="form-alt">
          <button
            type="button"
            className="dugme dugme-ikincil"
            data-ekip-cikar
            onClick={() => {
              if (ben) ekipCikar(ben, plan.id, uye.kisiId);
              kapat();
            }}
          >
            <X size={15} /> {t("cikar")}
          </button>
        </div>
      </div>
    </Pencere>
  );
}

/* --- 2. Muhabir hareketleri ve izinleri --- */

/** O güne düşen, plana henüz bağlanmamış hareketler; seçilen plana bağlanıyor. */
export function KayitliHareketSecici({ plan, kapat }: { plan: NextDayPlan; kapat: () => void }) {
  const { t } = useDil();
  const v = useVeri();
  const ben = useBen();
  const eklenebilir = v.gorevlendirmeler.filter((g) => !plan.gorevlendirmeler.includes(g.id) && g.bitis >= plan.tarih && g.baslangic <= plan.tarih);
  return (
    <div className="form form-kutu ara-ust-2">
      {eklenebilir.length === 0 ? (
        <Bos kucuk metin={t("kayitYok")} />
      ) : (
        eklenebilir.map((g) => {
          const k = kisiBul(v, g.kisiId);
          return (
            <div key={g.id} className="dugmeler">
              <button className="dugme dugme-ikincil dugme-kucuk" onClick={() => ben && planGorevlendirmeEkle(ben, plan.id, g.id)} aria-label={t("ekle")}>
                <Plus size={14} />
              </button>
              <Icerik>{satir(g.yer, kisiAr(k))}</Icerik> · {t(HAREKET_TURU_ADI[g.tur])}
            </div>
          );
        })
      )}
      <div className="form-alt">
        <button className="dugme dugme-ikincil dugme-kucuk" onClick={kapat}>
          {t("kapat")}
        </button>
      </div>
    </div>
  );
}

export function HareketBolumu({ plan, duzenler }: { plan: NextDayPlan; duzenler: boolean }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const ben = useBen();
  const [form, setForm] = useState<"" | "yeni" | "mevcut">("");
  const [duzenlenen, setDuzenlenen] = useState<Gorevlendirme | null>(null);
  const bagli = plan.gorevlendirmeler.map((id) => v.gorevlendirmeler.find((g) => g.id === id)).filter((g) => g !== undefined);
  return (
    <Bolum ar no={2} baslik={metin("muhabirHareketleri", ciktiDili())} ek={String(bagli.length)}>
      {bagli.length === 0 ? (
        <Bos kucuk metin={t("kayitYok")} />
      ) : (
        bagli.map((g) => {
          const k = kisiBul(v, g.kisiId);
          const onceki = plan.oncekiHareketler?.includes(g.id);
          return (
            <div key={g.id} className={oncekiSinif(onceki, "kayit")} title={onceki ? t("oncekiGunden") : undefined}>
              <div className="kayit-bas">
                <Avatar kisi={k} boy="kucuk" />
                <div>
                  <b>
                    <Icerik blok>{satir(g.yer, kisiAr(k))}</Icerik>
                  </b>
                  <Icerik blok className="kayit-metin">
                    {g.aciklama}
                  </Icerik>
                  <small>
                    <Rozet>{t(HAREKET_TURU_ADI[g.tur])}</Rozet>
                    {tarihYaz(g.baslangic, dil, "kisa")} – {tarihYaz(g.bitis, dil, "kisa")}
                  </small>
                </div>
                {duzenler && (
                  <div className="islemler">
                    {onceki && <OncekiDugmesi planId={plan.id} hedef={{ hareket: g.id }} />}
                    <IkonDugme ikon={<Pencil size={15} />} etiket={t("hareketDuzenle")} onClick={() => setDuzenlenen(g)} />
                    <IkonDugme ikon={<Trash2 size={15} />} etiket={t("plandanCikar")} onClick={() => ben && planGorevlendirmeCikar(ben, plan.id, g.id)} />
                  </div>
                )}
              </div>
            </div>
          );
        })
      )}
      {duzenler && form === "yeni" && <HareketPenceresi plan={plan} kapat={() => setForm("")} />}
      {duzenler && duzenlenen && <HareketPenceresi mevcut={duzenlenen} kapat={() => setDuzenlenen(null)} />}
      {duzenler && form === "mevcut" && <KayitliHareketSecici plan={plan} kapat={() => setForm("")} />}
      {duzenler && !form && (
        <div className="dugmeler ara-ust-2">
          <EkleDugmesi metin={t("yeniHareket")} onClick={() => setForm("yeni")} />
          <EkleDugmesi metin={t("kayitliHareketEkle")} onClick={() => setForm("mevcut")} />
          <a className="dugme dugme-sade dugme-kucuk" href="#/hareketler" data-tum-hareketler>
            {t("tumHareketler")}
          </a>
        </div>
      )}
    </Bolum>
  );
}

/* --- 3. Canlı yayınlar ve etkinlikler (başlığa bağlı olmayanlar) --- */

export function CanliListesi({ plan, canlilar, duzenler, planBaslikId, bag }: { plan: NextDayPlan; canlilar: CanliYayin[]; duzenler: boolean; planBaslikId?: string; bag?: BagDuzeni }) {
  const oneriSimgesi = useOneriSimgesi();
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const ben = useBen();
  const [form, setForm] = useState<string>("");
  const bagi = (id: string) => bag?.canlilar.flatMap((c) => (c.id === id && c.gelismeId ? [c.gelismeId] : [])) ?? [];
  return (
    <>
      {canlilar.length === 0 && form !== "yeni" && <Bos kucuk metin={t("kayitYok")} />}
      {planCanliSirasi(plan, canlilar).map((c) =>
          form === c.id ? (
            <CanliFormu key={c.id} plan={plan} planBaslikId={planBaslikId} mevcut={c} kapat={() => setForm("")} />
          ) : (
            <div key={c.id} {...suruklenir("canli", c.id, c.planBaslikId, duzenler && !!ben)} className={oncekiSinif(c.onceki, "kayit")} title={c.onceki ? t("oncekiGunden") : undefined}>
              <div className="kayit-bas">
                <div>
                  <b>
                    <Icerik blok>{satir(c.yer, c.konu, c.saatGmt ? vardiyaYaz(c.saatGmt) : "TBC")}</Icerik>
                  </b>
                  <Icerik blok className="kayit-metin">
                    {[c.aciklama, c.notlar].filter(Boolean).join(" · ")}
                  </Icerik>
                  <small>
                    {c.tarih !== plan.tarih && <Rozet ton="uyari">{tarihYaz(c.tarih, dil, "kisa")}</Rozet>}
                    {c.muhabirId && <span>{ad(kisiBul(v, c.muhabirId))}</span>}
                    {c.ozelId && (
                      <a href={`#/ozel/${c.ozelId}`} data-canli-ozel={c.ozelId}>
                        <Rozet ton="vurgu">{v.ozel.find((o) => o.id === c.ozelId)?.ad ?? t("ozelYayinCanli")}</Rozet>
                      </a>
                    )}
                    {c.sonuc && (
                      <Rozet ton={c.sonuc.durum === "yapildi" ? "iyi" : "uyari"}>
                        <span data-canli-sonuc={c.sonuc.durum}>{t(c.sonuc.durum === "yapildi" ? "csYapildi" : "csYapilmadi")}</span>
                      </Rozet>
                    )}
                  </small>
                  {bag && <BagEtiketi bag={bag} idler={bagi(c.id)} />}
                  <CanliKunyesi c={c} />
                </div>
                {/* Yapıldı mı (Newsdesk; muhasebe yapılanı sayar): plan kilitli olsa da işaretlenir. */}
                {ben && c.muhabirId && canliSonucIsaretleyebilir(ben) && (
                  <div className="islemler canli-sonuc">
                    <CanliSonucDugmeleri ben={ben} canli={c} />
                  </div>
                )}
                {(duzenler || (oneriSimgesi && c.oneriId)) && (
                  <div className="islemler">
                    <OneriyiAc oneriId={c.oneriId} kisa />
                    {bag && !c.ozelId && (
                      <span className="bagla-dugmesi">
                        <BaglaDugmesi bag={bag} tur="canli" id={c.id} ad={satir(c.yer, c.konu)} idler={bagi(c.id)} />
                      </span>
                    )}
                    {duzenler && c.onceki && <OncekiDugmesi planId={plan.id} hedef={{ canli: c.id }} />}
                    {duzenler && <IkonDugme ikon={<Pencil size={15} />} etiket={t("duzenle")} onClick={() => setForm(c.id)} />}
                    {/* Özel yayının nafizesi yalnız özel yayından silinir (tek kayıt). */}
                    {duzenler && !c.ozelId && (!c.oneriId || (ben && yapabilir(ben, "oneriDegerlendir"))) && <IkonDugme ikon={<Trash2 size={15} />} etiket={t("sil")} onClick={() => ben && confirm(t("silinsinMi")) && canliSil(ben, c.id)} />}
                  </div>
                )}
              </div>
            </div>
          ),
        )}
      {duzenler && form === "yeni" && <CanliFormu plan={plan} planBaslikId={planBaslikId} kapat={() => setForm("")} />}
      {!form && (duzenler || planBaslikId) && (
        <div className="ara-ust-2 ekle-yanyana">
          {duzenler && <EkleDugmesi metin={t("canliEkle")} onClick={() => setForm("yeni")} />}
          {/* Nafize başlığın canlı kutusundan eklenir (kullanıcı: üstteki "مباشر"la ilgisi yok), gelişmelerin altına girer. */}
          {planBaslikId && <NafizeEkleDugmesi plan={plan} planBaslikId={planBaslikId} />}
        </div>
      )}
    </>
  );
}

export function CanliBolumu({ plan, duzenler, d }: { plan: NextDayPlan; duzenler: boolean; d: Durum }) {
  const canlilar = d.canliYayinlar.filter((c) => c.planId === plan.id && !c.planBaslikId);
  return (
    <Bolum ar no={3} baslik={metin("canliYayinlar", ciktiDili())} ek={String(canlilar.length)}>
      {/* Başlığa bağlı canlı buraya bırakılınca bağı kalkar (planSurukle.ts). */}
      <div data-sur-canli>
        <CanliListesi plan={plan} canlilar={canlilar} duzenler={duzenler} />
      </div>
    </Bolum>
  );
}

/* --- 4. Hazır paketler: stoktan seçiliyor; ŞEHİR / BAŞLIK / MUHABİR --- */

/*
 * Stoktaki paket (bitmiş feature, ekonomi ya da günü olmayan haber) plana
 * seçiliyor; seçildiği an kullanılmış sayılıp stoktan arşive geçiyor
 * (eylemler.ts → hazirYayiniEsitle). Çıktıdaki "التقارير الجاهزة" bölümü bunlar.
 */
function HazirSatiri({ p, d }: { p: Paket; d: Durum }) {
  return (
    <>
      <a href={`#/paketler/${p.id}`} className="kalin-bag">
        <Icerik blok><VurguluMetin metin={satir(paketYeri(p), p.baslik, kisiAr(kisiBul(d, p.muhabirId)))} vurgu={p.vurgu} kayma={paketYeri(p) ? paketYeri(p).length + 3 : 0} />{bicimEki(p.bicim) && <b data-bicim-eki> {bicimEki(p.bicim)}</b>}{paketNotEki(p) && <span data-paket-notu>{paketNotEki(p)}</span>}</Icerik>
      </a>
      <Icerik blok className="kayit-metin">
        <BicimliMetin yersiz metin={p.aciklama ?? ""} vurgu={p.aciklamaVurgu} />
      </Icerik>
      <small>
        <TurRozeti tur={p.tur} />
        {p.slug && (
          <span dir="ltr" className="slug">
            {p.slug}
          </span>
        )}
        {p.sure && <span>· {p.sure}</span>}
      </small>
    </>
  );
}

/** Stoktaki ya da masanın (ekonomi, program, spor) bitirdiği, plana henüz seçilmemiş paketler. */
export function StoktanSecici({ plan, d, kapat }: { plan: NextDayPlan; d: Durum; kapat: () => void }) {
  const { t } = useDil();
  const ben = useBen();
  const stokta = d.paketler.filter((p) => hazirSecilebilir(p) && !plan.hazirPaketler.includes(p.id) && !baskaPlandaHazir(d, p.id, plan.id));
  return (
    <div className="form form-kutu ara-ust-2">
      <div className="alan-etiket">{t("stoktakiPaketler")}</div>
      {stokta.length === 0 && <Bos kucuk metin={t("stokBos")} />}
      {stokta.map((p) => (
        <div key={p.id} className="kayit">
          <div className="kayit-bas">
            <div>
              <HazirSatiri p={p} d={d} />
            </div>
            <button className="dugme dugme-ikincil dugme-kucuk" onClick={() => ben && hazirPaketEkle(ben, plan.id, p.id)} data-hazir-sec={p.id}>
              <Plus size={14} /> {t("sec")}
            </button>
          </div>
        </div>
      ))}
      <div className="form-alt">
        <button className="dugme dugme-ikincil dugme-kucuk" onClick={kapat}>
          {t("kapat")}
        </button>
      </div>
    </div>
  );
}

export function HazirBolumu({ plan, duzenler, d }: { plan: NextDayPlan; duzenler: boolean; d: Durum }) {
  const { t } = useDil();
  const ben = useBen();
  const [sec, setSec] = useState(false);
  const [duzenle, setDuzenle] = useState<string | null>(null);
  const secili = plan.hazirPaketler.map((id) => paketBul(d, id)).filter((p): p is Paket => !!p);
  // Biten özel yayın içeriği de hazır raporlarda (belgedeki gibi, NextDayBelge → ozelHazirlar); taşınmaz, çıkarılmaz.
  const ozelHazir = d.paketler.filter((p) => p.planId === plan.id && ozelIcerikMi(p) && p.durum === "tamamlandi" && !plan.hazirPaketler.includes(p.id));
  const liste = [...secili, ...ozelHazir];
  return (
    <Bolum ar no={4} baslik={metin("hazirPaketler", ciktiDili())} ek={String(liste.length)}>
      {liste.length === 0 && <Bos kucuk metin={t("kayitYok")} />}
      {liste.map((p) => (
        <div key={p.id} className="kayit">
          <div className="kayit-bas">
            <div>
              <HazirSatiri p={p} d={d} />
            </div>
            {duzenler && (
              <div className="islemler" data-hazir-islem={p.id}>
                {paketMetniDuzenlenebilir(ben, d, p) && <IkonDugme ikon={<Pencil size={15} />} etiket={t("duzenle")} onClick={() => setDuzenle(duzenle === p.id ? null : p.id)} />}
                {/* Plandan çıkar paketi stoka geri bırakır; bu planda stoka alınmış paket ayrıca silinir. */}
                {!ozelHazir.includes(p) && <IkonDugme ikon={<X size={15} />} etiket={t("plandanCikar")} onClick={() => ben && hazirPaketCikar(ben, plan.id, p.id)} />}
                {ben && stokPaketiSilinebilir(ben, d, plan, p) && (
                  <IkonDugme ikon={<Trash2 size={15} />} etiket={t("sil")} ton="kotu" onClick={() => confirm(t("silinsinMi")) && stokPaketiSil(ben, plan.id, p.id)} />
                )}
              </div>
            )}
          </div>
          {duzenle === p.id && ben && <PaketMetniFormu ben={ben} paket={p} kapat={() => setDuzenle(null)} />}
        </div>
      ))}
      {duzenler &&
        (sec ? (
          <StoktanSecici plan={plan} d={d} kapat={() => setSec(false)} />
        ) : (
          <div className="ara-ust-2">
            <EkleDugmesi metin={t("stoktanSec")} onClick={() => setSec(true)} />
          </div>
        ))}
    </Bolum>
  );
}

/** Habere başlık: havuzdan seç ya da havuza yeni başlık aç. Belgede "altına ekle" ile `sonra` geliyor. */
export function BaslikEkleFormu({ plan, sonra, kapat }: { plan: NextDayPlan; sonra?: string; kapat: () => void }) {
  const { t } = useDil();
  const v = useVeri();
  const ben = useBen();
  const [yeni, setYeni] = useState("");
  // Bütün havuz değil, dünün başlıkları (baslikSecimi.ts); başka ad yazılınca havuzdaki aynı adlı başlık kullanılıyor.
  const havuz = ndBaslikSecenekleri(v, plan).onceki;

  const yeniEkle = () => {
    if (!ben || !yeni.trim()) return;
    const id = baslikEkle(ben, yeni);
    if (id) planBaslikEkle(ben, plan.id, id, sonra);
    setYeni("");
    kapat();
  };

  return (
    <div className="form form-kutu ara-ust-2">
      {havuz.length > 0 && <div className="alan-etiket">{t("oncekiGununBasliklari")}</div>}
      <div className="cipler">
        {havuz.map((b) => (
          <button
            key={b.id}
            className="dugme dugme-ikincil dugme-kucuk"
            onClick={() => {
              if (ben) planBaslikEkle(ben, plan.id, b.id, sonra);
              // Belgede tek başlık ekleniyor; plan ekranında arka arkaya seçilebilsin diye form açık kalıyor.
              if (sonra !== undefined) kapat();
            }}
          >
            <Plus size={13} /> <Icerik>{b.ad}</Icerik>
          </button>
        ))}
      </div>
      <div className="satir">
        <label>
          {t("havuzaYeniBaslik")}
          <input {...icerikAlani} value={yeni} onChange={(e) => setYeni(e.target.value)} placeholder={metin("yeniBaslikIpucu", ciktiDili())} onKeyDown={(e) => e.key === "Enter" && yeniEkle()} />
        </label>
      </div>
      <div className="form-alt">
        <button className="dugme dugme-ikincil dugme-kucuk" onClick={kapat}>
          {t("kapat")}
        </button>
        <button className="dugme dugme-kucuk" onClick={yeniEkle} disabled={!yeni.trim()}>
          {t("olusturVeEkle")}
        </button>
      </div>
    </div>
  );
}

/* --- Gelişme satırı: başlık altında da takiplerde de aynı --- */

// gelismeAlti: gelişmeye bağlı PKG'ler ve onların formu (başlık kartı verir); paketEkle: gelişmenin satırında "Bu gelişmeye PKG ekle".
export function GelismeListesi({
  plan,
  gelismeler,
  duzenler,
  planBaslikId,
  gelismeAlti,
  paketEkle,
  hedef,
  bag: verilenBag,
}: {
  plan: NextDayPlan;
  gelismeler: Gelisme[];
  duzenler: boolean;
  planBaslikId?: string;
  gelismeAlti?: (g: Gelisme) => ReactNode;
  paketEkle?: (g: Gelisme) => void;
  /** PKG bırakma alanı (paketSurukle.ts): gelişme ve altındaki paketler. */
  hedef?: (g: Gelisme) => HTMLAttributes<HTMLDivElement>;
  /** Kutuların bağı (Kutular.tsx); başlıksız takiplerde verilmez, burada kurulur. */
  bag?: BagDuzeni;
}) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const ben = useBen();
  const [form, setForm] = useState("");
  const [tasinan, setTasinan] = useState<Gelisme | null>(null);
  const oneriSimgesi = useOneriSimgesi();
  const bag = verilenBag ?? planBagi(ben ?? undefined, v, plan, plan.basliklar.find((b) => b.id === planBaslikId), duzenler);
  return (
    <>
      {tasinan && <BaslikaTasiPenceresi plan={plan} gelisme={tasinan} kapat={() => setTasinan(null)} />}
      {gelismeler.length === 0 && form !== "yeni" && <Bos kucuk metin={t("gelismeYok")} />}
      {gelismeler.map((g) =>
        form === g.id ? (
          <GelismeFormu key={g.id} plan={plan} planBaslikId={planBaslikId} mevcut={g} kapat={() => setForm("")} />
        ) : (
          <Fragment key={g.id}>
          <div {...hedef?.(g)} {...suruklenir("gelisme", g.id, planBaslikId, duzenler && !!ben)} data-gelisme={g.id} data-bag-gelisme={g.id} className={oncekiSinif(g.onceki, "kayit")} title={g.onceki ? t("oncekiGunden") : undefined}>
            <div className="kayit-bas">
              <div>
                <Icerik blok className="kayit-metin">
                  {(g.yer || g.onerenId) && <b>{g.yer || sehirAr(kisiBul(v, g.onerenId)?.sehir)} / </b>}
                  <BicimliMetin metin={g.metin} vurgu={g.vurgu} />
                  {gelismeMasaEtiketi(v, g) && (
                    <>
                      {" - "}
                      <b data-plan-masa={g.id}>{gelismeMasaEtiketi(v, g)}</b>
                    </>
                  )}
                  <GelismeSonu saat={g.saat && vardiyaYaz(g.saat)} bicim={gelismeBicimEki(v, g)} ulaySot={g.ulaySot} inhouse={g.inhouse} />
                </Icerik>
                {bag.gelismeler.filter((x) => x.id === g.id).map((x) => (
                  <BagliSatirlar key={x.id} bag={bag} g={x} />
                ))}
                {g.not && (
                  <p className="kalem-notu" dir="auto" data-gelisme-not>
                    {g.not}
                  </p>
                )}
                <GelismeHaftaNotu g={g} />
                <small>
                  {g.onerenId && <span>{ad(kisiBul(v, g.onerenId))} · </span>}
                  <span>
                    {tarihYaz(yerelGun(g.tarih), dil, "kisa")}
                  </span>
                </small>
              </div>
              {(duzenler || paketEkle || (oneriSimgesi && g.oneriId)) && (
                <div className="islemler">
                  <OneriyiAc oneriId={g.oneriId} kisa />
                  {duzenler && <GelismeBagDugmesi bag={bag} id={g.id} />}
                  {paketEkle && <IkonDugme ikon={<Package size={15} />} etiket={t("gelismeyePkgEkle")} onClick={() => paketEkle(g)} />}
                  {duzenler && (
                    <>
                      {g.onceki && <OncekiDugmesi planId={plan.id} hedef={{ gelisme: g.id }} />}
                      <IkonDugme ikon={<Pencil size={15} />} etiket={t("duzenle")} onClick={() => setForm(g.id)} />
                      {ben && <YzKisaltSerit metin={g.metin} kaydet={(m) => gelismeKaydet(ben, { ...g, metin: m })} />}
                      <span data-gelisme-inhouse-dugme={g.id}>
                        <IkonDugme ikon={<House size={15} />} etiket={t(g.inhouse ? "gelismeInhouseKaldir" : "gelismeInhouseIsaretle")} basili={!!g.inhouse} onClick={() => ben && gelismeInhouse(ben, g.id, !g.inhouse)} />
                      </span>
                      {(plan.basliklar.length > 1 || (plan.basliklar.length === 1 && !g.planBaslikId)) && (
                        <IkonDugme ikon={<ArrowRightLeft size={15} />} etiket={t("baskaBasligaTasi")} onClick={() => setTasinan(g)} />
                      )}
                      {(!g.oneriId || (ben && yapabilir(ben, "oneriDegerlendir"))) && <IkonDugme ikon={<Trash2 size={15} />} etiket={t("sil")} onClick={() => ben && confirm(t("silinsinMi")) && gelismeSil(ben, g.id)} />}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
          {gelismeAlti && <div {...hedef?.(g)} data-bag-gelisme={g.id} className="gelisme-alti">{gelismeAlti(g)}</div>}
          </Fragment>
        ),
      )}
      {duzenler && form === "yeni" && <GelismeFormu plan={plan} planBaslikId={planBaslikId} kapat={() => setForm("")} />}
      {duzenler && !form && (
        <div className="ara-ust-2 ekle-yanyana">
          <EkleDugmesi metin={t("gelismeEkle")} onClick={() => setForm("yeni")} />
          {planBaslikId && <OneridenAl plan={plan} planBaslikId={planBaslikId} />}
        </div>
      )}
    </>
  );
}

/*
 * Gelişmeyi başka başlığa (ya da başlıksız متابعات'e) taşıma penceresi; plan
 * ekranı da belge de bunu açıyor. Pencere kartın dışında çizilmeli (kapalı
 * <details> içini göstermiyor): çağıran listenin en üstünde.
 */
export function BaslikaTasiPenceresi({ plan, gelisme: g, kapat }: { plan: NextDayPlan; gelisme: Gelisme; kapat: () => void }) {
  const { t } = useDil();
  const v = useVeri();
  const ben = useBen();
  const hedefler = plan.basliklar.filter((b) => b.id !== g.planBaslikId);
  const [hedef, setHedef] = useState(hedefler[0]?.id ?? "");
  const tasi = () => {
    if (ben && gelismeBasligaTasi(ben, g.id, hedef || undefined)) kapat();
  };
  return (
    <Pencere baslik={t("baskaBasligaTasi")} alt={<Icerik>{g.metin}</Icerik>} kapat={kapat}>
      <div className="form" data-baslika-tasi={g.id}>
        <label>
          {t("hedefBaslik")}
          <select value={hedef} onChange={(e) => setHedef(e.target.value)} data-tasi-hedef>
            {hedefler.map((b) => (
              <option key={b.id} value={b.id}>
                {v.basliklar.find((x) => x.id === b.baslikId)?.ad}
              </option>
            ))}
            {g.planBaslikId && <option value="">{metin("takipler", ciktiDili())}</option>}
          </select>
        </label>
        <div className="form-alt">
          <button type="button" className="dugme dugme-ikincil" onClick={kapat}>
            {t("iptal")}
          </button>
          <button type="button" className="dugme" onClick={tasi} disabled={!hedef && !g.planBaslikId} data-tasi-tamam>
            {t("tasi")}
          </button>
        </div>
      </div>
    </Pencere>
  );
}

/* --- Takipler (متابعات): başlığa bağlı olmayan gelişmeler --- */

export function TakipBolumu({ plan, duzenler, icerik, d, no }: { plan: NextDayPlan; duzenler: boolean; icerik: boolean; d: Durum; no: number }) {
  const [paketForm, setPaketForm] = useState("");
  const takipler = d.gelismeler.filter((g) => g.planId === plan.id && !g.planBaslikId);
  /*
   * Başlığa bağlı olmayan beklenen paket (doğrudan verilen haber görevi, verilen günün planına
   * düşüyor; kullanıcı). Çıktıda التقارير المتوقعة'nın sonunda; ekranda başka yeri olmadığı için burada.
   */
  const basliksiz = d.paketler.filter(
    (p) => p.planId === plan.id && !p.planBaslikId && p.durum !== "iptal" && !plan.hazirPaketler.includes(p.id) && !((p.stok || ozelIcerikMi(p)) && p.durum === "tamamlandi"),
  );
  return (
    <Bolum ar no={no} baslik={metin("takipler", ciktiDili())} ek={String(takipler.length + basliksiz.length)}>
      {/* Başlığın gelişmesi buraya bırakılınca başlıksız متابعات olur (planSurukle.ts). */}
      <div data-sur-takip>
        <GelismeListesi plan={plan} gelismeler={takipler} duzenler={duzenler} />
      </div>
      {basliksiz.map((p) => (
        <div key={p.id} data-nd-basliksiz-paket={p.id}>
          <PaketSatiri plan={plan} p={p} icerik={icerik} acik={paketForm === p.id} ac={(x) => setPaketForm(x ? p.id : "")} />
        </div>
      ))}
    </Bolum>
  );
}

/* Gelişmenin "Schedule"ı: başlık satırı, altında "SAAT / olay"; saatsiz satırda yalnız olay. */
export function GelismeProgrami({ g }: { g: Pick<Gelisme, "program"> }) {
  const program = gelismeProgrami(g);
  if (!program.length) return null;
  return (
    <>
      <Icerik blok>
        <b data-schedule>{metin("schedule", ciktiDili())}</b>
      </Icerik>
      {program.map((x, i) => (
        <Icerik key={i} blok>
          {x.saat && <b>{x.saat} / </b>}
          {x.olay}
        </Icerik>
      ))}
    </>
  );
}

/* Teams'teki adlar Arapça yazımıyla; kayıtlı olmayan elle yazıldığı gibi; görevi varsa önde ("مصور: ad"). */
export const gelismeTeamAdlari = (g: Pick<Gelisme, "teams">, v: Durum): string[] =>
  (g.teams ?? []).map((x) => {
    const ad = "ad" in x ? x.ad : kisiAr(kisiBul(v, x.kisiId)) || "?";
    return x.gorev ? `${x.gorev}: ${ad}` : ad;
  });

/* Gelişmenin ekibi muhabirlerin altında: kalın "TEAMS", altında her ad bir satır. */
export function GelismeTeamSatirlari({ g, v }: { g: Pick<Gelisme, "teams">; v: Durum }) {
  const adlar = gelismeTeamAdlari(g, v);
  if (!adlar.length) return null;
  return (
    <>
      <Icerik blok>
        <b data-gelisme-teams>TEAMS</b>
      </Icerik>
      {adlar.map((a, i) => (
        <Icerik key={i} blok>
          {a}
        </Icerik>
      ))}
    </>
  );
}
