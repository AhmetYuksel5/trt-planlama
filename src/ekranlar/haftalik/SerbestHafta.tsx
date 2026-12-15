import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { FilePlus2, Lock, Package } from "lucide-react";
import { KararRozeti } from "../../bilesenler/Haftalik";
import { Bos, Pencere } from "../../bilesenler/Parcalar";
import { aralikYaz, metin, sureYaz, useDil, type Anahtar } from "../../dil";
import { BICIM_KODU, hareketTuruBelge, kisiAr, sehirAr } from "../../etiketler";
import { haftaDosyasiBagla } from "../../eylemler";
import { haftaSonu } from "../../haftalik";
import { ciktiDili, ciktiYonu } from "../../ornekDili";
import { belgeCipleri, gunDugumu, haftaBelgedeOlmayanlar, haftaIcerigi, haftaKalemEkleri, baslikDugumu, cipDugumu } from "../../serbestBelge";
import { kisiBul, sahaGorevi, useVeri, type Bicim, type HaftalikKalem, type HaftalikPlan, type Kisi } from "../../veri";
import { haftalikDuzenler, kararVerebilir } from "../../yetki";
import { AracCubugu, CipBag, Duzenleyici, KayitliIcerik, SerbestIcerik, ilkDurum, useSerbestBelge, type CipBaglami, type CipCizimi } from "../serbest/Cekirdek";
import { CipUcu, Icerikli } from "../nextday/SerbestPlan";
import { KalemFormu, KararSecici } from "./Kalem";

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
  const karar = kararVerebilir(ben, hafta);
  const [pencere, setPencere] = useState<HfPencere | null>(null);
  const acRef = useRef<(pkg: boolean) => void>(() => {});
  const b = useSerbestBelge({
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

  /*
   * Sonradan eklenen kalem (öneriden "Gündeme ekle", Aylık, klasik görünüm) belgeye kendiliğinden girer:
   * gününün başlığının bölümünde, dosyasının altına (dosya belgede yoksa ara başlığıyla). Alınanlar
   * Yjs'te (`kalemler`): iki tarayıcı aynı kalemi iki kez eklemesin; belgeden silinen geri gelmez.
   */
  useEffect(() => {
    if (!editor || !duzenler || !yuklendi) return;
    const alinan = ydoc.getMap<boolean>("kalemler");
    const belgede = new Set([...alinan.keys(), ...belgeCipleri(editor.getJSON() as never).map((x) => x.kayitId)]);
    for (const ek of haftaKalemEkleri(v, hafta, belgede)) {
      const doc = editor.state.doc;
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
        if (ek.dosyaAdi && dosyaYeri < 0 && n.textContent.trim() === ek.dosyaAdi.trim()) dosyaYeri = pos;
      });
      if (dosyaYeri >= 0 && dosyaSonu < 0) dosyaSonu = gunSonu;
      const cip = cipDugumu("kalem", ek.kalemId, "haftalik");
      const dosyaBasligi = ek.dosyaAdi ? [{ ...baslikDugumu(ek.dosyaAdi, "haftalik") }] : [];
      const [yer, dugumler] =
        gunYeri < 0 ? [doc.content.size, [gunDugumu(ek.gun, "haftalik"), ...dosyaBasligi, cip]] : dosyaYeri >= 0 ? [dosyaSonu, [cip]] : [gunSonu, [...dosyaBasligi, cip]];
      editor.chain().insertContentAt(yer, dugumler).setMeta("kaynakKorunsun", true).run();
      ydoc.transact(() => alinan.set(ek.kalemId, true));
    }
  }, [editor, duzenler, yuklendi, v, hafta, ydoc]);

  /* Yeni kalemin günü ve dosyası: imlecin üstündeki gün başlığı ve ara başlık. */
  const ac = (pkg: boolean) => {
    const ust = b.ustBasliklar();
    const dosyaAdi = ust.gun ? ust.seviye[3] : undefined;
    const dosya = dosyaAdi ? (haftaDosyasiBagla(ben, hafta.id, dosyaAdi) ?? undefined) : undefined;
    setPencere({ pkg, tarih: ust.gun, dosya });
  };
  acRef.current = ac;
  const kalemEkle = (id: string) => {
    b.cipEkle("kalem", id);
    ydoc.transact(() => ydoc.getMap<boolean>("kalemler").set(id, true));
  };

  const disarda = haftaBelgedeOlmayanlar(hafta, belgeCipleri(b.json));
  const temiz = useRef<HTMLElement>(null);
  const bas = hafta.baslangic;
  const baglam = useMemo<CipBaglami>(
    () => ({
      ciz: (x) => <KalemCipi x={x} ben={ben} hafta={hafta} duzenler={duzenler} karar={karar} ac={setPencere} />,
      satir: (_, id) => {
        const k = hafta.kalemler.find((y) => y.id === id);
        return k ? <KalemOkunusu k={k} /> : null;
      },
    }),
    [ben, hafta, duzenler, karar],
  );

  return (
    <CipBag.Provider value={baglam}>
      <div className="serbest-plan" data-serbest-plan data-serbest-hafta>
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
      satir: (_, id) => {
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

/* Kalem çipi: satırı (basınca kalemin formu), karar rozeti ve karar düğmeleri (toplantıda karar veren). */
function KalemCipi({ x, ben, hafta, duzenler, karar, ac }: { x: CipCizimi; ben: Kisi; hafta: HaftalikPlan; duzenler: boolean; karar: boolean; ac: (p: HfPencere) => void }) {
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
        {k && <KararRozeti kalem={k} />}
        {k && karar && <KararSecici ben={ben} hafta={hafta} kalem={k} />}
        <CipUcu x={x} duzenler={duzenler} />
      </span>
    </>
  );
}
