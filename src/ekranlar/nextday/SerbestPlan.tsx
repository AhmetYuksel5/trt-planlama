import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";

import { Check, ExternalLink, Lock, Package, Plane, Radio, X } from "lucide-react";
import { GeriBag } from "../../bilesenler/GeriBag";
import GeriAlDugmesi from "../../bilesenler/GeriAl";
import { PlanBasiKalibi } from "../../bilesenler/PlanBasi";
import { PlanGonderDugmesi } from "../../bilesenler/PlanGonder";
import { Bos, PaketDurumRozeti, Pencere } from "../../bilesenler/Parcalar";
import { ciktiTarihi, kisaGunAdi, metin, sureYaz, tarihYaz, useDil, type Anahtar } from "../../dil";
import { ekipAdi, hareketTuruBelge, kisiAr, muhabirYeri, paketMuhabirAdi, paketYeri } from "../../etiketler";
import { serbestBaslikBagla } from "../../eylemler";
import { ciktiDili, ciktiYonu } from "../../ornekDili";
import { belgeCipleri, belgedeOlmayanlar, ekipKayitlari, haftalikEkler, paketDugumu, yapidanIcerik, type CipTuru } from "../../serbestBelge";
import { vardiyaYaz } from "../../tarih";
import { ekipGorevAdi } from "../../yapi";
import { planBeklenenleri } from "../../beklenenSira";
import { getir, kisiBul, paketBul, planBul, useVeri, type Gorevlendirme, type Kisi, type NextDayPlan, type Paket, type CanliYayin } from "../../veri";
import { planIcerikDuzenler, planOperasyonDuzenler } from "../../yetki";
import { AracCubugu, CipBag, Duzenleyici, SerbestIcerik, TANIMA, ilkDurum, useSerbestBelge, type CipBaglami, type CipCizimi } from "../serbest/Cekirdek";
import { bildir } from "../../bilesenler/Parcalar";
import { ekipSirasi, gorevEkibi } from "./Bolumler";
import { GorevlendirmeFormu, PaketFormu } from "./Formlar";
import { useNdAdimlari, useSiradakiIs } from "./Plan";
import { useLider } from "./SerbestEsitleyici";
import { planKayitDugmesi, planOnerisi, planYetimi, satirdanKayit } from "./SerbestKayit";
import { OneriAyrinti } from "../oneri/OneriGovde";
import { useOneriSimgesi } from "../oneri/OneriyiAc";
import { KAYIT_YENILE, KayitDugmesi, type KayitYazilari } from "../serbest/KayitDugmesi";
import { PKG_YENILE, PaketSatiri as PaketSatiriUzantisi, planPaketBagi, satirdanPaket, type PaketYazilari } from "./SerbestPaket";
import { arSade } from "../../planAktar";

/* Sonradan eklenen kaydın satırları belgeye bu kadar bekledikten sonra (kaydı açanın belgesi gelsin). */
const GEC_EKLEME = 4000;

/**
 * Next Day'in serbest belgesi (kullanıcı: plan Word dosyası gibi açılıp serbest yazılsın, sistemin zorunlu
 * istediği şey otomasyonla girsin; bir seçenek olarak). Çekirdek serbest/Cekirdek.tsx (düzenleyici, Yjs,
 * yazanlar, biçim çubuğu); burada Next Day'e özgü olan: çipler (PKG, muhabir hareketi), kilitli ekip,
 * önceki planın aktarımı, Weekly'den gelenler, paketin başlığı. Başlık kurumun Next Day çıktısınınki
 * (kullanıcı: alışılagelmiş metnimizle aynı olsun). Plan.tsx'te lazy.
 */

type SbPencere = { tur: "pkg"; mevcut?: Paket; pbId?: string } | { tur: "hareket"; mevcut?: Gorevlendirme };
const c = (k: Anahtar) => metin(k, ciktiDili());

export default function SerbestPlan({ ben, plan, secim }: { ben: Kisi; plan: NextDayPlan; secim: ReactNode }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const icerik = planIcerikDuzenler(ben, plan);
  const operasyon = planOperasyonDuzenler(ben, plan);
  const [pencere, setPencere] = useState<SbPencere | null>(null);
  const is = useSiradakiIs(ben, plan);
  const adimlar = useNdAdimlari(plan);
  const acRef = useRef<(tur: SbPencere["tur"]) => void>(() => {});

  /*
   * İlk açılış: planın kendi kaydı, klasik belgeyle birebir (serbestBelge.ts → yapidanIcerik). Dünün
   * belgesi kopyalanmaz (kullanıcı: yeni planda serbestte fazlalık vardı); dünden taşınan, plan açılırken
   * kayda taşınandır (yarinPlaniniAc), klasikte ne varsa o.
   */
  const ilkIcerik = () => {
    const y = yapidanIcerik(getir(), plan);
    return { durum: ilkDurum(y.belge, { haftalik: y.haftalik }) };
  };
  // PKG satırı (3. aşama): yeşil zemin, aşama rozeti; tanınan bağsız satırda ✓ taslak paket açar.
  const paketYazisi = useRef<PaketYazilari>({ t, onayla: () => {}, bagli: () => null, kayitli: () => new Set() });
  // Satırı kayda elle dönüştürme (kullanıcı: bağları elle yapalım, düğmeyle kayda dönüştürsün).
  // Öneriden gelen kayda bağlı satırın 💡'si: önerinin penceresi plan ekranının üstünde.
  const oneriSimgesi = useOneriSimgesi();
  const [oneriAcik, setOneriAcik] = useState<string | null>(null);
  const acikOneri = oneriAcik ? v.oneriler.find((o) => o.id === oneriAcik) : undefined;
  const kayitYazisi = useRef<KayitYazilari>({ t, dugme: () => null, kaydet: () => {} });
  const [ekUzantilar] = useState(() => [PaketSatiriUzantisi(paketYazisi), KayitDugmesi(kayitYazisi)]);
  const b = useSerbestBelge({
    ekUzantilar,
    ben,
    belgeId: plan.id,
    yazabilir: icerik,
    varlikYazar: icerik || operasyon,
    ilkIcerik,
    // "/pkg" ya da "/h": satır silinir, form açılır, çip o satırın yerine girer.
    komut: (s) => {
      const tur = /^\/(p|pk|pkg)$/.test(s) ? "pkg" : /^\/(h|ha|har|hareket|m)$/.test(s) ? "hareket" : null;
      if (tur) acRef.current(tur);
      return !!tur;
    },
  });
  const { editor, ydoc, yuklendi } = b;
  paketYazisi.current = {
    t,
    bagli: planPaketBagi(t),
    // Planda aynı metinli gelişmesi olan satır PKG önerisi değil.
    kayitli: () => new Set(getir().gelismeler.filter((g) => g.planId === plan.id).map((g) => arSade(g.metin))),
    onayla: (pos) => {
      if (!editor) return;
      const st = editor.state;
      const i = st.doc.resolve(pos).index(0);
      const id = satirdanPaket(ben, plan, st.doc, TANIMA.getState(st)?.tanimlar ?? [], i);
      if (!id) return bildir(t("sbPkgStrapYok"));
      // Basıldığı andan bu yana belge değişmiş olabilir: satır yeniden bulunur.
      const yeni = editor.state;
      let yer = -1;
      yeni.doc.forEach((_, p, j) => {
        if (j === i) yer = p;
      });
      if (yer >= 0) editor.view.dispatch(yeni.tr.setNodeAttribute(yer, "bag", `p:${id}`).setNodeAttribute(yer, "kaynak", null).setMeta("kaynakKorunsun", true).setMeta("addToHistory", false));
      bildir(t("bPaketEklendi"));
    },
  };
  kayitYazisi.current = {
    t,
    dugme: icerik ? planKayitDugmesi(plan.id) : () => null,
    yetim: planYetimi(plan.id),
    ...(oneriSimgesi && { oneri: planOnerisi(plan.id), oneriAc: setOneriAcik }),
    kaydet: (pos) => {
      if (!editor) return;
      const i = editor.state.doc.resolve(pos).index(0);
      const r = satirdanKayit(ben, plan, editor.state, i);
      if ("hata" in r) return bildir(t(r.hata));
      // Bağ basıldığı satıra (ve kaydedilen üst başlığa); belge arada değişmişse sıra yeniden bulunur.
      if (r.baglar.length) {
        const tr = editor.state.tr;
        editor.state.doc.forEach((_, p, j) => {
          const x = r.baglar.find((y) => y.i === j);
          if (x) tr.setNodeAttribute(p, "bag", x.bag).setNodeAttribute(p, "kaynak", null);
        });
        editor.view.dispatch(tr.setMeta("kaynakKorunsun", true).setMeta("addToHistory", false).setMeta(KAYIT_YENILE, true));
      } else editor.view.dispatch(editor.state.tr.setMeta(KAYIT_YENILE, true).setMeta("addToHistory", false));
      bildir(t("sbKayitTamam"));
    },
  };
  // Paket ya da gelişme başka yerde değişince rozet ve "Kaydı güncelle" düğmesi tazelensin.
  useEffect(() => {
    if (editor && !editor.isDestroyed) editor.view.dispatch(editor.state.tr.setMeta(PKG_YENILE, true).setMeta(KAYIT_YENILE, true).setMeta("addToHistory", false));
  }, [editor, v.paketler, v.gelismeler, planBul(v, plan.id)]);
  // Weekly'den gelen satırları ekleyen tek tarayıcı.
  const lider = useLider(b, (kisiId) => {
    const d = getir();
    const p = planBul(d, plan.id);
    return !!p && planIcerikDuzenler(kisiBul(d, kisiId), p);
  });
  const liderRef = useRef(lider);
  liderRef.current = lider;
  const eksikSure = useRef(new Map<string, number>());
  const planId = plan.id;

  /*
   * Weekly'den gelenler (kullanıcı: kendiliğinden gelsin, olmazsa olmaz): plana aktarılmış ve belgede olmayan
   * kalem, aktarımın başlığının bölümünün sonuna (başlık belgede yoksa sona, başlığıyla), Weekly işaretiyle.
   * Alınanlar Yjs'te (`haftalik` haritası): iki tarayıcı aynı kalemi iki kez eklemesin. Yalnız eşitleyicinin lideri
   * ekler (herkes eklerse aynı anda açık tarayıcıların her biri bir kez ekliyordu).
   */
  useEffect(() => {
    if (!editor || !icerik || !yuklendi) return;
    // Saniyede bir; kalem ancak GEC_EKLEME boyunca eksik kaldıysa ve yalnız liderde (Weekly'deki gibi: SerbestHafta).
    const ekle = () => {
      if (editor.isDestroyed || !liderRef.current()) return;
      const v = getir();
      const plan = planBul(v, planId);
      if (!plan) return;
      const alinan = ydoc.getMap<boolean>("haftalik");
      const simdi = Date.now();
      const eksik = haftalikEkler(v, plan, new Set(alinan.keys()));
      for (const id of [...eksikSure.current.keys()]) if (!eksik.some((x) => x.kalemId === id)) eksikSure.current.delete(id);
      for (const x of eksik) if (!eksikSure.current.has(x.kalemId)) eksikSure.current.set(x.kalemId, simdi);
      for (const ek of eksik.filter((x) => simdi - eksikSure.current.get(x.kalemId)! >= GEC_EKLEME)) {
        const doc = editor.state.doc;
        let yer = doc.content.size;
        let bulundu = -1;
        if (ek.baslikAdi)
          doc.forEach((n, pos) => {
            if (n.type.name !== "heading") return;
            if (bulundu >= 0) {
              if (yer === doc.content.size && pos > bulundu) yer = pos;
            } else if (n.textContent.trim() === ek.baslikAdi!.trim()) bulundu = pos;
          });
        const dugumler = ek.baslikAdi && bulundu < 0 ? [{ type: "heading", attrs: { level: 3, kaynak: "haftalik" }, content: [{ type: "text", text: ek.baslikAdi }] }, ...ek.dugumler] : ek.dugumler;
        editor.chain().insertContentAt(yer, dugumler).setMeta("kaynakKorunsun", true).run();
        ydoc.transact(() => alinan.set(ek.kalemId, true));
      }
    };
    const z = window.setInterval(ekle, 1000);
    return () => window.clearInterval(z);
  }, [editor, icerik, yuklendi, planId, ydoc]);

  const ac = (tur: SbPencere["tur"]) => {
    if (tur === "hareket") return setPencere({ tur });
    // Paketin başlığı: imlecin üstündeki son ara başlık (kullanıcı: hangi başlığın altındaysa klasikte de orada).
    const adi = b.ustBasliklar().seviye[3];
    setPencere({ tur, pbId: adi ? (serbestBaslikBagla(ben, plan.id, adi) ?? undefined) : undefined });
  };
  acRef.current = ac;

  const disarda = belgedeOlmayanlar(v, plan, belgeCipleri(b.json));
  /* Yeni ya da belgede olmayan paket açık metin PKG satırı olarak (çip değil). */
  const pkgSatiriEkle = (id: string) => {
    const d = getir();
    const p = d.paketler.find((x) => x.id === id);
    if (p) b.dugumEkle(paketDugumu(d, p));
  };
  const temiz = useRef<HTMLElement>(null);
  const baslik = `${t("nextday")} · ${tarihYaz(plan.tarih, dil, "kisa")} ${kisaGunAdi(plan.tarih, dil)}`;
  const baglam = useMemo<CipBaglami>(
    () => ({
      ciz: (x) => <NdCip x={x} duzenler={icerik} ac={setPencere} />,
      satir: (tur, id) => (tur === "pkg" ? <PaketSatiri id={id} /> : tur === "bkl" ? <BeklenenSatirlari planId={id} /> : <HareketSatiri id={id} />),
    }),
    [icerik],
  );
  /*
   * Gönderilen ve kopyalanan belge: temiz kopya (Planı gönder de bunu gönderir; kullanıcı). Başlık
   * kurumun Next Day çıktısınınki (kullanıcı: alışılagelmiş metnimizle aynı olsun, farklı başlık verme).
   */
  const temizBelge = (ref: RefObject<HTMLElement | null>) => (
    <CipBag.Provider value={baglam}>
      <article className="cikti sb-temiz" ref={ref} dir={ciktiYonu()} lang={ciktiDili()} data-sb-temiz>
        <h1>
          {c("ciktiBaslik")} {ciktiTarihi(plan.tarih, ciktiDili())}
        </h1>
        <EkipBolumu plan={plan} temiz />
        <SerbestIcerik json={b.json} />
      </article>
    </CipBag.Provider>
  );

  return (
    <CipBag.Provider value={baglam}>
      <div className="serbest-plan" data-serbest-plan>
        {acikOneri && <OneriAyrinti key={acikOneri.id} ben={ben} oneri={acikOneri} kapat={() => setOneriAcik(null)} />}
        <div className="yazdirma-gizle">
          <PlanBasiKalibi
            geri={<GeriBag ikon href="#/nextday" metin={t("nextdayPlanlari")} />}
            baslik={baslik}
            uc={
              <>
                {(icerik || operasyon) && <GeriAlDugmesi ben={ben} planId={plan.id} />}
                <PlanGonderDugmesi ben={ben} hedef={{ tur: "nextday", plan }} onizleme={temizBelge} />
              </>
            }
            adimlar={adimlar}
            metin={is.metin}
            dugmeler={is.dugmeler}
            araclar={secim}
          />
          <AracCubugu
            b={b}
            yazabilir={icerik}
            temiz={temiz}
            word={{ ad: `next-day-${plan.tarih}`, baslik }}
            ekle={
              <>
                <button type="button" className="sb-dugme sb-yazili" onClick={() => ac("pkg")} title={t("paketOnerisiEkle")} data-sb-ekle="pkg">
                  <Package size={16} /> {t("sbPkgEkle")}
                </button>
                <button type="button" className="sb-dugme" onClick={() => ac("hareket")} title={t("sbHareket")} aria-label={t("sbHareket")} data-sb-ekle="hareket">
                  <Plane size={16} />
                </button>
              </>
            }
          />
          <article className="cikti sb-kagit" dir={ciktiYonu()} lang={ciktiDili()} data-sb-kagit>
            <h1 className="sb-kagit-bas">
              {c("ciktiBaslik")} {ciktiTarihi(plan.tarih, ciktiDili())}
            </h1>
            <EkipBolumu plan={plan} />
            {!b.belge && !icerik ? <Bos metin={t("sbBelgeYok")} /> : <Duzenleyici b={b} />}
          </article>

          {icerik && (disarda.paketler.length > 0 || disarda.hareketler.length > 0) && (
            <section className="sb-disarda" data-sb-disarda>
              <h2>{t("sbBelgedeYok")}</h2>
              <ul>
                {disarda.paketler.map((p) => (
                  <li key={p.id} data-sb-disarda-pkg={p.id}>
                    <Icerikli>
                      <PaketOkunusu p={p} />
                    </Icerikli>
                    <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => pkgSatiriEkle(p.id)} data-sb-yerlestir>
                      {t("sbBelgeyeEkle")}
                    </button>
                  </li>
                ))}
                {disarda.hareketler.map((g) => (
                  <li key={g.id} data-sb-disarda-hareket={g.id}>
                    <Icerikli>
                      <HareketOkunusu g={g} />
                    </Icerikli>
                    <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => b.cipEkle("hareket", g.id)} data-sb-yerlestir>
                      {t("sbBelgeyeEkle")}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Baskı, Word ve e-posta kopyası bu temiz kopyadan: araç çubuğu, renkli şerit ve çip denetimleri yok. */}
        <div className="cikti-sarici belge-temiz" aria-hidden="true">
          {temizBelge(temiz)}
        </div>

        {pencere?.tur === "pkg" && (
          <Pencere baslik={t(pencere.mevcut ? "duzenle" : "paketOnerisiEkle")} kapat={() => setPencere(null)}>
            <PaketFormu plan={plan} planBaslikId={pencere.mevcut ? pencere.mevcut.planBaslikId : pencere.pbId} mevcut={pencere.mevcut} kapat={() => setPencere(null)} kaydedildi={(id) => pkgSatiriEkle(id)} />
          </Pencere>
        )}
        {pencere?.tur === "hareket" && (
          <Pencere baslik={t(pencere.mevcut ? "hareketDuzenle" : "yeniHareket")} kapat={() => setPencere(null)}>
            <GorevlendirmeFormu plan={plan} mevcut={pencere.mevcut} kapat={() => setPencere(null)} kaydedildi={(id) => b.cipEkle("hareket", id)} />
          </Pencere>
        )}
      </div>
    </CipBag.Provider>
  );
}

/* Arapça içerik bloğu (belgenin dışındaki listede): yön içeriğin. */
export function Icerikli({ children }: { children: ReactNode }) {
  return (
    <span className="sb-icerik" dir={ciktiYonu()} lang={ciktiDili()}>
      {children}
    </span>
  );
}

/*
 * Ekip kilitli: staffing postasından ya da rotadan plana yazılan ekip (kullanıcı: ekipler otomatik gelir,
 * değişmez). Belgede düzenlenmez; değişiklik ekibin kendi yerinde.
 */
function EkipBolumu({ plan, temiz }: { plan: NextDayPlan; temiz?: boolean }) {
  const { t } = useDil();
  const v = useVeri();
  const satirlar = ekipSirasi(plan)
    .map((g) => ({ g, uyeler: gorevEkibi(plan, g) }))
    .filter((x) => x.uyeler.length);
  if (temiz && !satirlar.length) return null;
  return (
    <section className={temiz ? undefined : "sb-kilitli"} data-sb-ekip={temiz ? undefined : ""}>
      <h2 className="yesil">
        {c("calismaEkibi")}
        {!temiz && (
          <span className="sb-kilit" title={t("sbKilitli")} aria-label={t("sbKilitli")}>
            <Lock size={14} />
          </span>
        )}
      </h2>
      {!satirlar.length && <p className="sonuk-yazi">{t("ekipBos")}</p>}
      {satirlar.map(({ g, uyeler }) => (
        <p key={g}>
          <b>{ekipGorevAdi(g)}: </b>
          {uyeler.map((e) => `${ekipAdi(kisiBul(v, e.kisiId))} ${vardiyaYaz(e.vardiya)}`.trim()).join(" | ")}
        </p>
      ))}
    </section>
  );
}

/* PKG satırının okunuşu: "YER / Strap / muhabir"; çıktıdaki satır gibi (biçim kodu yok). */
function PaketOkunusu({ p }: { p: Paket }) {
  const v = useVeri();
  const muhabir = muhabirYeri([paketMuhabirAdi(p, (id) => kisiAr(kisiBul(v, id)))], p.muhabirTbc);
  return (
    <>
      <b>{paketYeri(p)} / </b>
      {p.baslik}
      {muhabir && ` / ${muhabir}`}
    </>
  );
}
/* Hareketin satırı; ekipli görevlendirmede bütün ekip, görevleriyle ("ad (مصور)، ad"). */
function HareketOkunusu({ g }: { g: Gorevlendirme }) {
  const v = useVeri();
  const ekip = ekipKayitlari(v, g.id);
  const kisiler =
    ekip.length > 1 || ekip[0]?.gorev || g.ekipElle?.length
      ? [...ekip.map((x) => ({ ad: kisiAr(kisiBul(v, x.kisiId)), gorev: x.gorev })), ...(g.ekipElle ?? [])].map((x) => (x.gorev ? `${x.ad} (${x.gorev})` : x.ad)).join("، ")
      : kisiAr(kisiBul(v, g.kisiId));
  return (
    <>
      <b>{g.yer} / </b>
      {kisiler} / {hareketTuruBelge(g)} / {sureYaz(g.baslangic, g.bitis, ciktiDili())}
    </>
  );
}
/* Canlının satırı kurumun sırasıyla: "YER / etkinlik / saat" (klasik belge ve çıktı gibi). */
function CanliOkunusu({ c }: { c: CanliYayin }) {
  return (
    <>
      <b>{c.yer ? `${c.yer} / ` : ""}</b>
      {c.konu} / <b>{c.saatGmt ? vardiyaYaz(c.saatGmt) : "TBC"}</b>
    </>
  );
}
function PaketSatiri({ id }: { id: string }) {
  const p = paketBul(useVeri(), id);
  return p ? <PaketOkunusu p={p} /> : null;
}
/* Beklenen paketler (التقارير المتوقعة): kayıttan, klasik belgenin sırasıyla; her paket bir satır. */
function BeklenenSatirlari({ planId }: { planId: string }) {
  const v = useVeri();
  const plan = v.planlar.find((x) => x.id === planId);
  return plan ? (
    <>
      {planBeklenenleri(v, plan).map((p) => (
        <p key={p.id} data-sb-beklenen={p.id}>
          <PaketOkunusu p={p} />
        </p>
      ))}
    </>
  ) : null;
}
function HareketSatiri({ id }: { id: string }) {
  const g = useVeri().gorevlendirmeler.find((x) => x.id === id);
  return g ? <HareketOkunusu g={g} /> : null;
}

/*
 * Çipin içi: gerçek kayda bağlı satır. PKG değerlendirmedeyken formu açılır, ilerlemişse paketin sayfası.
 * Silmek yalnız belgeden çıkarır (kayıt "belgede olmayanlar"a düşer).
 */
function NdCip({ x, duzenler, ac }: { x: CipCizimi; duzenler: boolean; ac: (p: SbPencere) => void }) {
  const { t } = useDil();
  const v = useVeri();
  const tur = x.tur as CipTuru;
  if (tur === "bkl")
    return (
      <>
        <div className="sb-cip-govde sb-cip-blok" data-sb-beklenenler>
          <BeklenenSatirlari planId={x.id} />
        </div>
        <span className="sb-cip-uc">
          <CipUcu x={x} duzenler={duzenler} />
        </span>
      </>
    );
  const p = tur === "pkg" ? paketBul(v, x.id) : undefined;
  const g = tur === "hareket" ? v.gorevlendirmeler.find((y) => y.id === x.id) : undefined;
  const c = tur === "canli" ? (v.canliYayinlar ?? []).find((y) => y.id === x.id) : undefined;
  const acikPaket = !!p && (p.durum === "taslak" || p.durum === "degerlendiriliyor");
  const govde = p ? <PaketOkunusu p={p} /> : g ? <HareketOkunusu g={g} /> : c ? <CanliOkunusu c={c} /> : null;
  return (
    <>
      <span className="sb-cip-ikon" aria-hidden="true">
        {tur === "pkg" ? <Package size={16} /> : tur === "canli" ? <Radio size={16} /> : <Plane size={16} />}
      </span>
      {!govde ? (
        <span className="sb-cip-govde sonuk-yazi">{t("sbKayitYok")}</span>
      ) : duzenler && (g || acikPaket) ? (
        <button type="button" className="sb-cip-govde" onClick={() => ac(p ? { tur: "pkg", mevcut: p } : { tur: "hareket", mevcut: g })} title={t("duzenle")} data-sb-cip-duzenle>
          {govde}
        </button>
      ) : (
        <span className="sb-cip-govde">{govde}</span>
      )}
      <span className="sb-cip-uc">
        {p && <PaketDurumRozeti paket={p} />}
        {p && (
          <a className="dugme-ikon dugme dugme-sade" href={`#/paketler/${p.id}`} title={t("sbPaketiAc")} aria-label={t("sbPaketiAc")}>
            <ExternalLink size={16} />
          </a>
        )}
        <CipUcu x={x} duzenler={duzenler} />
      </span>
    </>
  );
}

/* Çipin ortak denetimleri: dünden gelende "bugün de geçerli", belgeden çıkar. Weekly de kullanır. */
export function CipUcu({ x, duzenler }: { x: CipCizimi; duzenler: boolean }) {
  const { t } = useDil();
  return (
    <>
      {duzenler && x.kaynak && (
        <button type="button" className="dugme-ikon dugme dugme-sade" onClick={() => x.guncelle({ kaynak: null })} title={t("bugunDeGecerli")} aria-label={t("bugunDeGecerli")} data-sb-onayla>
          <Check size={16} />
        </button>
      )}
      {duzenler && (
        <button type="button" className="dugme-ikon dugme dugme-sade" onClick={() => x.sil()} title={t("sbBelgedenCikar")} aria-label={t("sbBelgedenCikar")} data-sb-cikar>
          <X size={16} />
        </button>
      )}
    </>
  );
}


