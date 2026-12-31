import { useBen } from "../../oturum";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { FilePlus2, Lock, Package } from "lucide-react";
import { Bos, Pencere, bildir } from "../../bilesenler/Parcalar";
import { aralikYaz, metin, sureYaz, useDil, type Anahtar } from "../../dil";
import { BICIM_KODU, hareketTuruBelge, kisiAr, sehirAr } from "../../etiketler";
import { haftaDosyasiBagla, kalemKaydet } from "../../eylemler";
import { kalemKilitli, haftaSonu } from "../../haftalik";
import { arSade } from "../../planAktar";
import { satirdanKalemGirdisi } from "../../serbestHaftaBag";
import { ciktiDili, ciktiYonu } from "../../ornekDili";
import { belgeCipleri, gunDugumu, haftaBelgedeOlmayanlar, haftaIcerigi, haftaKalemEkleri, haftaOzelEkleri, cipDugumu, baslikDugumu, haftaTakipBasligi, kalemDugumleri } from "../../serbestBelge";
import { getir, haftaBul, kisiBul, sahaGorevi, useVeri, type Bicim, type HaftalikKalem, type HaftalikPlan, type Kisi } from "../../veri";
import { haftalikDuzenler } from "../../yetki";
import { AracCubugu, CipBag, Duzenleyici, KayitliIcerik, SerbestIcerik, TANIMA, ilkDurum, useSerbestBelge, type CipBaglami, type CipCizimi } from "../serbest/Cekirdek";
import { useLider } from "../nextday/SerbestEsitleyici";
import { haftaKayitDugmesi, haftaOnerisi, haftaSatirdanKayit, haftaYetimi } from "./SerbestHaftaKayit";
import { OneriAyrinti } from "../oneri/OneriGovde";
import { useOneriSimgesi } from "../oneri/OneriyiAc";
import { KAYIT_YENILE, KayitDugmesi, type KayitYazilari } from "../serbest/KayitDugmesi";
import { PKG_YENILE, PaketSatiri as PaketSatiriUzantisi, type PaketYazilari } from "../nextday/SerbestPaket";
import { gunMasaPaketleri } from "../../haftaMasa";
import { HAFTA_MASALARI, masaBasligi } from "../../masaDosyasi";
import { MasaGelismeSatirlari, MasaMuhabirleri, MasaPaketSatirlari } from "./GunMasa";
import { GunOzelIcerikleri } from "../belge/HaftalikBelge";
import { GunCanliNafize } from "./CanliNafize";
import { CipUcu, Icerikli } from "../nextday/SerbestPlan";
import { KalemFormu } from "./Kalem";

/* Sonradan eklenen kaydın satırları belgeye bu kadar bekledikten sonra (kaydı açanın belgesi gelsin). */
const GEC_EKLEME = 4000;

/**
 * Weekly'nin serbest belgesi (kullanıcı: Next Day'deki sistemin aynısı Weekly'de de). Çekirdek
 * serbest/Cekirdek.tsx; burada Weekly'ye özgü olan: çip kalem (Weekly kalemi, kararıyla), kurumun Weekly
 * çıktısının sırası (ana dosyalar, gün gün gündem), kilitli muhabir hareketleri, sonradan eklenen kalemin
 * kendiliğinden gününe girmesi. Plan.tsx'te lazy.
 */

type HfPencere = { pkg: boolean; mevcut?: HaftalikKalem; tarih?: string; dosya?: string };
const c = (k: Anahtar) => metin(k, ciktiDili());

export default function SerbestHafta({ ben, hafta }: { ben: Kisi; hafta: HaftalikPlan }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const duzenler = haftalikDuzenler(ben, hafta);
  const [pencere, setPencere] = useState<HfPencere | null>(null);
  const acRef = useRef<(pkg: boolean) => void>(() => {});
  // PKG satırı (kalemin PKG yüzü, "kp:"): yeşil zemin; tanınan bağsız satırda ✓ Weekly kalemi açar.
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
    belgeId: hafta.id,
    yazabilir: duzenler,
    varlikYazar: duzenler,
    ilkIcerik: () => {
      const y = haftaIcerigi(v, hafta);
      return { durum: ilkDurum(y.belge, { kalemler: y.kalemler }) };
    },
    // "/pkg" paket kalemi, "/k" kalem: satır silinir, kalem formu açılır, çip o satırın yerine.
    komut: (s) => {
      const pkg = /^\/(p|pk|pkg)$/.test(s) ? true : /^\/(k|ka|kalem)$/.test(s) ? false : null;
      if (pkg !== null) acRef.current(pkg);
      return pkg !== null;
    },
  });
  const { editor, ydoc, yuklendi } = b;
  paketYazisi.current = {
    t,
    // Karar rozeti ve paket bağlantısı yok (kullanıcı: serbest metin toplantı görünümü olmasın): yalnız zemin ve kilit.
    bagli: (bag) => {
      if (!bag.startsWith("kp:")) return null;
      const h = haftaBul(getir(), hafta.id);
      const k = h?.kalemler.find((x) => x.id === bag.slice(3));
      return h && k ? { id: k.id, kilitli: kalemKilitli(h, k) } : null;
    },
    // Haftada aynı metinli gelişme kalemi olan satır PKG önerisi değil.
    kayitli: () => new Set((haftaBul(getir(), hafta.id)?.kalemler ?? []).map((k) => arSade(k.metin)).filter(Boolean)),
    onayla: (pos) => {
      if (!editor) return;
      const st = editor.state;
      const i = st.doc.resolve(pos).index(0);
      const bloklar: Parameters<typeof satirdanKalemGirdisi>[1] = [];
      st.doc.forEach((n) => bloklar.push({ tur: n.type.name, seviye: n.type.name === "heading" ? Number(n.attrs.level) : undefined, gun: n.attrs.gun ?? undefined, metin: n.textContent, bag: n.attrs.bag ?? null }));
      const h = haftaBul(getir(), hafta.id);
      const g = h && satirdanKalemGirdisi(h, bloklar, TANIMA.getState(st)?.tanimlar ?? [], i);
      if (!g) return bildir(t("sbPkgStrapYok"));
      const dosya = g.dosyaId ?? (g.dosyaAdi ? (haftaDosyasiBagla(ben, hafta.id, g.dosyaAdi) ?? undefined) : undefined);
      const id = kalemKaydet(ben, hafta.id, {
        tarih: g.tarih,
        baslikId: dosya,
        ...(g.yer && { yer: g.yer }),
        metin: "",
        tur: "haber",
        bicimler: ["pkg"],
        ...(g.strap ? { paketBasligi: g.strap } : { paketIstendi: true }),
        muhabirler: g.muhabirler,
        ...(g.tbc && { muhabirTbc: true }),
        ...(g.yapimTbc && { yapimTbc: true }),
        ...(g.gelismeKalemId && { gelismeKalemId: g.gelismeKalemId }),
      });
      if (!id) return bildir(t("sbPkgStrapYok"));
      // Belgede zaten satırı var: sonradan eklenen kalem gibi ikinci kez girmesin.
      ydoc.transact(() => ydoc.getMap<boolean>("kalemler").set(id, true));
      const yeni = editor.state;
      let yer = -1;
      yeni.doc.forEach((_, p, j) => {
        if (j === i) yer = p;
      });
      if (yer >= 0) editor.view.dispatch(yeni.tr.setNodeAttribute(yer, "bag", `kp:${id}`).setNodeAttribute(yer, "kaynak", null).setMeta("kaynakKorunsun", true).setMeta("addToHistory", false));
      bildir(t("bKaydedildi"));
    },
  };
  kayitYazisi.current = {
    t,
    dugme: duzenler ? haftaKayitDugmesi(hafta.id) : () => null,
    yetim: haftaYetimi(hafta.id),
    ...(oneriSimgesi && { oneri: haftaOnerisi(hafta.id), oneriAc: setOneriAcik }),
    kaydet: (pos) => {
      if (!editor) return;
      const i = editor.state.doc.resolve(pos).index(0);
      const r = haftaSatirdanKayit(ben, hafta, editor.state, i);
      if ("hata" in r) return bildir(t(r.hata));
      // Belgede satırı olan kalem "alınmış": sonradan eklenen kalem gibi ikinci kez girmesin.
      if (r.kalem) ydoc.transact(() => ydoc.getMap<boolean>("kalemler").set(r.kalem!, true));
      const tr = editor.state.tr;
      editor.state.doc.forEach((_, p, j) => {
        const x = r.baglar.find((y) => y.i === j);
        if (x) tr.setNodeAttribute(p, "bag", x.bag).setNodeAttribute(p, "kaynak", null);
      });
      editor.view.dispatch(tr.setMeta("kaynakKorunsun", true).setMeta("addToHistory", false).setMeta(KAYIT_YENILE, true));
      bildir(t("sbKayitTamam"));
    },
  };
  // Kalem başka yerde değişince kilit zemini ve "Kaydı güncelle" düğmesi tazelensin.
  useEffect(() => {
    if (editor && !editor.isDestroyed) editor.view.dispatch(editor.state.tr.setMeta(PKG_YENILE, true).setMeta(KAYIT_YENILE, true).setMeta("addToHistory", false));
  }, [editor, hafta]);
  // Sonradan eklenen kalemleri belgeye ekleyen tek tarayıcı.
  const haftaId = hafta.id;
  const lider = useLider(b, (kisiId) => {
    const d = getir();
    const h = haftaBul(d, haftaId);
    const k = kisiBul(d, kisiId);
    return !!h && !!k && haftalikDuzenler(k, h);
  });
  const liderRef = useRef(lider);
  liderRef.current = lider;
  const eksikSure = useRef(new Map<string, number>());
  const ozelSure = useRef(new Map<string, number>());

  /*
   * Sonradan eklenen kalem (öneriden "Gündeme ekle", Aylık, klasik görünüm) belgeye kendiliğinden girer:
   * gününün başlığının bölümünde, dosyasının altına (dosya belgede yoksa ara başlığıyla). Alınanlar
   * Yjs'te (`kalemler`): iki tarayıcı aynı kalemi iki kez eklemesin; belgeden silinen geri gelmez.
   */
  useEffect(() => {
    // Yalnız eşitleyicinin lideri ekler: herkes eklerse açık tarayıcıların her biri aynı kalemi ve dosya başlığını
    // bir kez ekliyordu, belge çoğalıp tarayıcılar arasında ayrışıyordu (dayanıklılık denemesi).
    if (!editor || !duzenler || !yuklendi) return;
    /*
     * Saniyede bir bakılır; kalem ancak GEC_EKLEME boyunca eksik kaldıysa eklenir: açan tarayıcı satırlarını kendisi
     * ekliyor, kaydı onun belgesinden önce gelirse lider bir daha eklemesin. Kayıt değişince yeniden başlayan
     * sayaç dolmuyordu (belge açıkken kayıt birkaç saniyede bir değişiyor). Lider değilken de bakılır: öbür sekme
     * kapanınca liderlik buraya geçer.
     */
    const ekle = () => {
      if (editor.isDestroyed || !liderRef.current()) return;
      const v = getir();
      const hafta = haftaBul(v, haftaId);
      if (!hafta) return;
      const alinan = ydoc.getMap<boolean>("kalemler");
      const belgede = new Set([...alinan.keys(), ...belgeCipleri(editor.getJSON() as never).map((x) => x.kayitId)]);
      const takip = haftaTakipBasligi();
      const simdi = Date.now();
      const eksik = haftaKalemEkleri(v, hafta, belgede);
      for (const id of [...eksikSure.current.keys()]) if (!eksik.some((x) => x.kalemId === id)) eksikSure.current.delete(id);
      for (const x of eksik) if (!eksikSure.current.has(x.kalemId)) eksikSure.current.set(x.kalemId, simdi);
      for (const ek of eksik.filter((x) => simdi - eksikSure.current.get(x.kalemId)! >= GEC_EKLEME)) {
        const doc = editor.state.doc;
        // Dosyasız kalem klasikteki gibi günün "متابعات" ara başlığının altına; yeni dosya o başlıktan önce.
        const hedef = (ek.dosyaAdi ?? takip).trim();
        let takipYeri = -1;
        // Günün bölümü: gün başlığından bir sonraki gün ya da bölüm başlığına kadar.
        let gunYeri = -1;
        let gunSonu = doc.content.size;
        let dosyaYeri = -1;
        let dosyaSonu = -1;
        doc.forEach((n, pos) => {
          if (n.type.name !== "heading") return;
          const sev = Number(n.attrs.level);
          if (gunYeri < 0) {
            if (sev === 4 && n.attrs.gun === ek.gun) gunYeri = pos;
            return;
          }
          if (gunSonu !== doc.content.size) return;
          if (sev <= 2 || sev === 4) {
            gunSonu = pos;
            if (dosyaYeri >= 0 && dosyaSonu < 0) dosyaSonu = pos;
            return;
          }
          if (dosyaYeri >= 0 && dosyaSonu < 0) dosyaSonu = pos;
          if (dosyaYeri < 0 && n.textContent.trim() === hedef) dosyaYeri = pos;
          if (takipYeri < 0 && n.textContent.trim() === takip.trim()) takipYeri = pos;
        });
        if (dosyaYeri >= 0 && dosyaSonu < 0) dosyaSonu = gunSonu;
        const k = hafta.kalemler.find((x) => x.id === ek.kalemId);
        const satirlar = k ? kalemDugumleri(v, k, "haftalik") : [];
        if (!satirlar.length) continue;
        const dosyaBasligi = [baslikDugumu(hedef, "haftalik")];
        const [yer, dugumler] =
          gunYeri < 0
            ? [doc.content.size, [gunDugumu(ek.gun, "haftalik"), ...dosyaBasligi, ...satirlar]]
            : dosyaYeri >= 0
              ? [dosyaSonu, satirlar]
              : [ek.dosyaAdi && takipYeri >= 0 ? takipYeri : gunSonu, [...dosyaBasligi, ...satirlar]];
        editor.chain().insertContentAt(yer, dugumler).setMeta("kaynakKorunsun", true).run();
        ydoc.transact(() => alinan.set(ek.kalemId, true));
      }
      // Günün özel yayın bloğu: belgedeki alınmış sayılır, elle silinen geri gelmez; yeni planlanan gününe girer.
      const cipler = belgeCipleri(editor.getJSON() as never).filter((x) => x.tur === "hoz");
      const yeniCip = cipler.filter((x) => !alinan.has(`hoz:${x.kayitId}`));
      if (yeniCip.length) ydoc.transact(() => yeniCip.forEach((x) => alinan.set(`hoz:${x.kayitId}`, true)));
      const ozelEksik = haftaOzelEkleri(v, hafta, new Set(alinan.keys()));
      for (const g of [...ozelSure.current.keys()]) if (!ozelEksik.includes(g)) ozelSure.current.delete(g);
      for (const g of ozelEksik) if (!ozelSure.current.has(g)) ozelSure.current.set(g, simdi);
      for (const g of ozelEksik.filter((x) => simdi - ozelSure.current.get(x)! >= GEC_EKLEME)) {
        const doc = editor.state.doc;
        let gunYeri = -1;
        let yer = -1;
        // Klasikteki sıra: günün dosyalarından sonra, متابعات'tan önce.
        doc.forEach((n, pos) => {
          if (yer >= 0 || n.type.name !== "heading") return;
          const sev = Number(n.attrs.level);
          if (gunYeri < 0) {
            if (sev === 4 && n.attrs.gun === g) gunYeri = pos;
          } else if (sev <= 2 || sev === 4 || n.textContent.trim() === takip.trim()) yer = pos;
        });
        const blok = cipDugumu("hoz", g);
        editor
          .chain()
          .insertContentAt(yer >= 0 ? yer : doc.content.size, gunYeri < 0 ? [gunDugumu(g, "haftalik"), blok] : [blok])
          .setMeta("kaynakKorunsun", true)
          .run();
        ydoc.transact(() => alinan.set(`hoz:${g}`, true));
      }
    };
    const z = window.setInterval(ekle, 1000);
    return () => window.clearInterval(z);
  }, [editor, duzenler, yuklendi, haftaId, ydoc]);

  /* Yeni kalemin günü ve dosyası: imlecin üstündeki gün başlığı ve ara başlık. */
  const ac = (pkg: boolean) => {
    const ust = b.ustBasliklar();
    const ad = ust.gun ? ust.seviye[3] : undefined;
    const dosyaAdi = ad && arSade(ad) !== arSade(haftaTakipBasligi()) ? ad : undefined;
    const dosya = dosyaAdi ? (haftaDosyasiBagla(ben, hafta.id, dosyaAdi) ?? undefined) : undefined;
    setPencere({ pkg, tarih: ust.gun, dosya });
  };
  acRef.current = ac;
  /* Formdan ya da "Belgeye ekle"den gelen kalem imlecin yerine açık metin satırları olarak (çip değil). */
  const kalemEkle = (id: string) => {
    const k = haftaBul(getir(), hafta.id)?.kalemler.find((x) => x.id === id);
    if (!k) return;
    b.dugumEkle(kalemDugumleri(getir(), k));
    ydoc.transact(() => ydoc.getMap<boolean>("kalemler").set(id, true));
  };

  const disarda = haftaBelgedeOlmayanlar(hafta, belgeCipleri(b.json));
  const temiz = useRef<HTMLElement>(null);
  const bas = hafta.baslangic;
  const baglam = useMemo<CipBaglami>(
    () => ({
      ciz: (x) => (x.tur === "hcn" || x.tur === "hoz" ? <HaftaBlogu tur={x.tur} id={x.id} hafta={hafta} duzenler={duzenler} /> : <KalemCipi x={x} hafta={hafta} duzenler={duzenler} ac={setPencere} />),
      satir: (tur, id) => {
        if (tur === "hcn" || tur === "hoz") return <HaftaBlogu tur={tur} id={id} hafta={hafta} />;
        const k = hafta.kalemler.find((y) => y.id === id);
        return k ? <KalemOkunusu k={k} /> : null;
      },
    }),
    [hafta, duzenler],
  );

  return (
    <CipBag.Provider value={baglam}>
      <div className="serbest-plan" data-serbest-plan data-serbest-hafta>
        {acikOneri && <OneriAyrinti key={acikOneri.id} ben={ben} oneri={acikOneri} kapat={() => setOneriAcik(null)} />}
        <div className="yazdirma-gizle">
          <AracCubugu
            b={b}
            yazabilir={duzenler}
            gunBasligi
            temiz={temiz}
            word={{ ad: `haftalik-${bas}`, baslik: `${t("mHaftalik")} · ${aralikYaz(bas, haftaSonu(bas), dil)}` }}
            ekle={
              <>
                <button type="button" className="sb-dugme sb-yazili" onClick={() => ac(true)} title={t("pkgEkle")} data-sb-ekle="pkg">
                  <Package size={16} /> {t("sbPkgEkle")}
                </button>
                <button type="button" className="sb-dugme" onClick={() => ac(false)} title={t("kalemEkle")} aria-label={t("kalemEkle")} data-sb-ekle="kalem">
                  <FilePlus2 size={16} />
                </button>
              </>
            }
          />
          <article className="cikti sb-kagit" dir={ciktiYonu()} lang={ciktiDili()} data-sb-kagit>
            <h1 className="sb-kagit-bas">
              {c("haftalikCiktiBaslik")} {aralikYaz(bas, haftaSonu(bas), ciktiDili())}
            </h1>
            <HareketBolumu hafta={hafta} />
            {!b.belge && !duzenler ? <Bos metin={t("sbBelgeYok")} /> : <Duzenleyici b={b} />}
          </article>
          {duzenler && disarda.length > 0 && (
            <section className="sb-disarda" data-sb-disarda>
              <h2>{t("sbBelgedeYok")}</h2>
              <ul>
                {disarda.map((k) => (
                  <li key={k.id} data-sb-disarda-kalem={k.id}>
                    <Icerikli>
                      <KalemOkunusu k={k} />
                    </Icerikli>
                    <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => kalemEkle(k.id)} data-sb-yerlestir>
                      {t("sbBelgeyeEkle")}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <div className="cikti-sarici belge-temiz" aria-hidden="true">
          <HaftaTemiz hafta={hafta} ref={temiz} json={b.json} />
        </div>
        {pencere && (
          <Pencere baslik={t(pencere.mevcut ? "duzenle" : pencere.pkg ? "pkgEkle" : "kalemEkle")} kapat={() => setPencere(null)}>
            <KalemFormu
              ben={ben}
              hafta={hafta}
              mevcut={pencere.mevcut}
              tarih={pencere.tarih}
              dosya={pencere.dosya}
              pkg={pencere.pkg}
              kaydedildi={pencere.mevcut ? undefined : kalemEkle}
              kapat={() => setPencere(null)}
            />
          </Pencere>
        )}
      </div>
    </CipBag.Provider>
  );
}

/*
 * Temiz kopya (baskı, Word, e-posta, Planı gönder): kurumun Weekly çıktısının başlığı (kullanıcı:
 * alışılagelmiş metnimizle aynı), muhabir hareketleri, belge. `json` yoksa kayıttaki belge (Planı gönder
 * penceresi belge açık olmadan da).
 */
export function HaftaTemiz({ hafta, json, ref }: { hafta: HaftalikPlan; json?: Parameters<typeof SerbestIcerik>[0]["json"]; ref?: RefObject<HTMLElement | null> }) {
  const bas = hafta.baslangic;
  const baglam = useMemo<CipBaglami>(
    () => ({
      ciz: () => null,
      satir: (tur, id) => {
        if (tur === "hcn" || tur === "hoz") return <HaftaBlogu tur={tur} id={id} hafta={hafta} />;
        const k = hafta.kalemler.find((y) => y.id === id);
        return k ? <KalemOkunusu k={k} /> : null;
      },
    }),
    [hafta],
  );
  return (
    <CipBag.Provider value={baglam}>
      <article className="cikti sb-temiz" ref={ref} dir={ciktiYonu()} lang={ciktiDili()} data-sb-temiz>
        <h1>
          {c("haftalikCiktiBaslik")} {aralikYaz(bas, haftaSonu(bas), ciktiDili())}
        </h1>
        <HareketBolumu hafta={hafta} temiz />
        {json ? <SerbestIcerik json={json} /> : <KayitliIcerik belgeId={hafta.id} />}
      </article>
    </CipBag.Provider>
  );
}

/*
 * Muhabir hareketleri kilitli: saha görevlendirmelerinden türer (Weekly'de de salt), kurumun çıktısındaki
 * gibi aynı yere aynı süreyle giden ekip tek satırda. Değişiklik hareketin kendi yerinde.
 */
function HareketBolumu({ hafta, temiz }: { hafta: HaftalikPlan; temiz?: boolean }) {
  const { t } = useDil();
  const v = useVeri();
  const bas = hafta.baslangic;
  const bit = haftaSonu(bas);
  const hareketler = v.gorevlendirmeler.filter((g) => sahaGorevi(g) && g.baslangic <= bit && g.bitis >= bas && g.durum !== "talep").sort((a, b) => a.baslangic.localeCompare(b.baslangic));
  const anahtar = (g: (typeof hareketler)[number]) => `${g.yer}|${g.tur}|${g.baslangic}|${g.bitis}`;
  const gruplar = [...hareketler.reduce((m, g) => m.set(anahtar(g), [...(m.get(anahtar(g)) ?? []), g]), new Map<string, typeof hareketler>()).values()];
  if (temiz && !gruplar.length) return null;
  return (
    <section className={temiz ? undefined : "sb-kilitli"} data-sb-hareketler={temiz ? undefined : ""}>
      <h2 className="yesil">
        {c("ciktiHareketler")}
        {!temiz && (
          <span className="sb-kilit" title={t("sbKilitli")} aria-label={t("sbKilitli")}>
            <Lock size={14} />
          </span>
        )}
      </h2>
      {!gruplar.length && !temiz && <p className="sonuk-yazi">{t("kayitYok")}</p>}
      {gruplar.map((grup) => (
        <p key={grup[0].id}>
          <b>{grup[0].yer} / </b>
          {grup.map((x) => kisiAr(kisiBul(v, x.kisiId))).join(" - ")} / {hareketTuruBelge(grup[0])} / {sureYaz(grup[0].baslangic, grup[0].bitis, ciktiDili())}
        </p>
      ))}
    </section>
  );
}

/*
 * Klasik belgenin kayıttan çizilen blokları (birebir): günün ya da dosyanın canlı ve nafizeleri ("hcn",
 * "tarih~dosya"), günün özel yayınları ("hoz", tarih). Düzenleme klasikteki gibi kendi penceresinde.
 */
function HaftaBlogu({ tur, id, hafta, duzenler = false }: { tur: string; id: string; hafta: HaftalikPlan; duzenler?: boolean }) {
  const ben = useBen();
  const v = useVeri();
  if (tur === "hoz")
    return (
      <>
        {/* Masanın kalemleri belgenin kendi satırlarında; burada yalnız görevli paketleri. */}
        {HAFTA_MASALARI.filter((m) => gunMasaPaketleri(v, hafta, id, m).length).map((m) => (
          <div key={m} className="cikti-baslik" data-hafta-masa={m}>
            <h3>{masaBasligi(m)}</h3>
            <MasaGelismeSatirlari hafta={hafta} tarih={id} masa={m} duzenleyen={duzenler ? ben : undefined} />
            <MasaMuhabirleri hafta={hafta} tarih={id} masa={m} />
            <MasaPaketSatirlari hafta={hafta} tarih={id} masa={m} />
          </div>
        ))}
        <GunOzelIcerikleri tarih={id} />
      </>
    );
  const [tarih, dosya] = id.split("~");
  return <GunCanliNafize h={hafta} tarih={tarih} duzen={duzenler} dosya={dosya || undefined} />;
}

/* Kalemin satırı: "YER / strap ya da metin / muhabir" ve biçimleri (PKG, LIVE…), kurumun Weekly satırı gibi. */
function KalemOkunusu({ k }: { k: HaftalikKalem }) {
  const v = useVeri();
  const muhabirler = k.muhabirler.map((id) => kisiAr(kisiBul(v, id))).filter(Boolean);
  const yer = k.yer || (k.muhabirler[0] ? sehirAr(kisiBul(v, k.muhabirler[0])?.sehir) : "");
  const govde = (k.bicimler.includes("pkg") && k.paketBasligi?.trim()) || k.metin.trim() || k.baslik || "";
  const kodlar = k.bicimler.map((x: Bicim) => (x === "pkg" ? "PKG" : (BICIM_KODU[x] ?? ""))).filter(Boolean);
  return (
    <>
      {yer && <b>{yer} / </b>}
      {govde}
      {muhabirler.length > 0 && ` / ${muhabirler.join("، ")}`}
      {kodlar.length > 0 && <b> {kodlar.join(" + ")}</b>}
      {k.muhabirTbc && !muhabirler.length && " / TBC"}
    </>
  );
}

/*
 * Kalem çipi: yalnız satırı (basınca kalemin formu). Karar rozeti ve düğmeleri yok (kullanıcı: serbest
 * metin toplantı görünümü gibi olmasın, kabul ve ret burada verilmez; toplantı görünümünde).
 */
function KalemCipi({ x, hafta, duzenler, ac }: { x: CipCizimi; hafta: HaftalikPlan; duzenler: boolean; ac: (p: HfPencere) => void }) {
  const { t } = useDil();
  const k = hafta.kalemler.find((y) => y.id === x.id);
  return (
    <>
      <span className="sb-cip-ikon" aria-hidden="true">
        {k?.bicimler.includes("pkg") ? <Package size={16} /> : <FilePlus2 size={16} />}
      </span>
      {!k ? (
        <span className="sb-cip-govde sonuk-yazi">{t("sbKayitYok")}</span>
      ) : duzenler ? (
        <button type="button" className="sb-cip-govde" onClick={() => ac({ pkg: k.bicimler.includes("pkg"), mevcut: k })} title={t("duzenle")} data-sb-cip-duzenle>
          <KalemOkunusu k={k} />
        </button>
      ) : (
        <span className="sb-cip-govde">
          <KalemOkunusu k={k} />
        </span>
      )}
      <span className="sb-cip-uc">
        <CipUcu x={x} duzenler={duzenler} />
      </span>
    </>
  );
}
