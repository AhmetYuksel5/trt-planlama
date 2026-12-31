import { useState } from "react";
import { Pencere } from "../../bilesenler/Parcalar";
import { aralikYaz, useDil } from "../../dil";
import { BICIM_ADI, bicimEki, kisiAr, paketMuhabirYeri, paketYeri } from "../../etiketler";
import { gundemde, haftaGunleri } from "../../haftalik";
import { ozelGunPlani } from "../../ozel";
import { bugun, gunEkle } from "../../tarih";
import { baslikBul, kisiBul, useVeri, type Bicim, type HaftalikPlan, type Kisi } from "../../veri";
import { haftalikDuzenler } from "../../yetki";
import { gorevGelismeleri, gunMasaPaketleri } from "../../haftaMasa";
import { HAFTA_MASALARI, masaBasligi, masaDosyaId } from "../../masaDosyasi";
import { gunOzelGruplari, gunOzelNafizeleri, gunOzelPaketleri, gunOzelYayinlari } from "../belge/HaftalikBelge";
import { ApPlan, type ApKart, type ApOge, type ApTur } from "../ap/ApPlan";
import { KalemFormu } from "./Kalem";

/*
 * Weekly'nin "AP" görünümü (kullanıcı: AP'nin planlama sayfasının aynısı, renkler bizim; ap/ApPlan.tsx). Gündemdeki
 * her kalem kendi gününün bandında bir kart: başlık dosyanın adı (yoksa kalemin başlığı ya da Strap'i), açıklama
 * kalemin metni, türler kalemin biçimlerinden (PKG, canlı, ULAY+SOT; öbürleri adıyla "biçim"). Geçmiş günler
 * "Geçmiş" sekmesinde, günsüz kalemler en sonda. "Düzenle" kalem formunu pencerede açar.
 */
const turu = (b: Bicim): ApTur => (b === "pkg" || b === "longPkg" ? "pkg" : b === "canli" ? "canli" : b === "ulaySot" || b === "ulay" || b === "sot" ? "ulaySot" : "bicim");

export default function ApHafta({ ben, hafta }: { ben: Kisi; hafta: HaftalikPlan }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const duzenler = haftalikDuzenler(ben, hafta);
  const [form, setForm] = useState<string | null>(null);
  const b = bugun();
  const adres = `${location.origin}${location.pathname}#/haftalik/${hafta.id}`;
  /*
   * Günün özel yayını da kart (kullanıcı: gün gün planlanan paketler haftalıkta planlandığı gibi): açıklama günün
   * planı, maddeler içerikler ve nafizeler plandaki sırayla. Düzenleme yayının kendi sayfasında.
   */
  const ozeller: ApKart[] = haftaGunleri(hafta.baslangic).flatMap((g) =>
    gunOzelYayinlari(v, g).map((o): ApKart => {
      const paketler = gunOzelGruplari(gunOzelPaketleri(v, o.id, g));
      const nafizeler = gunOzelNafizeleri(v, o.id, g);
      const ogeler: ApOge[] = [
        ...paketler.flatMap(([ad, l]) =>
          l.map((p): ApOge => ({
            tur: "pkg",
            ...(ad !== "PKG" ? { ad } : bicimEki(p.bicim) && { ad: bicimEki(p.bicim) }),
            baslik: [paketYeri(p), p.baslik, paketMuhabirYeri(p, (id) => kisiAr(kisiBul(v, id)), p.muhabirTbc || (!p.muhabirId && !p.muhabirAdi))].filter(Boolean).join(" / "),
            saat: p.yayinSaati,
          })),
        ),
        ...nafizeler.map((n): ApOge => ({ tur: "nafize", baslik: [n.yer, n.konu].filter(Boolean).join(" / ") || o.ad, saat: n.saatGmt })),
      ];
      return {
        id: `oz-${o.id}-${g}`,
        gun: g,
        baslik: o.ad,
        aciklama: ozelGunPlani(o, g) || undefined,
        oncelik: nafizeler.length ? 1 : paketler.length ? 2 : 3,
        ogeler,
        gecmis: g < b,
        adres: `${location.origin}${location.pathname}#/ozel/${o.id}`,
        ...(duzenler && { duzenle: () => (location.hash = `#/ozel/${o.id}`) }),
      };
    }),
  );
  /* Ekonomi ve Spor'un o gün teslim edilecek görevli paketleri de kart (haftaMasa.ts); kalemleri zaten aşağıda. */
  const masalar: ApKart[] = haftaGunleri(hafta.baslangic).flatMap((g) =>
    HAFTA_MASALARI.flatMap((m): ApKart[] => {
      const l = gunMasaPaketleri(v, hafta, g, m);
      if (!l.length) return [];
      return [{
        id: `ms-${m}-${g}`,
        gun: g,
        baslik: masaBasligi(m),
        oncelik: 2,
        ogeler: [...gorevGelismeleri(v, hafta, g, masaDosyaId(m), l).map((x): ApOge => ({ tur: "gelisme", baslik: x.metin })), ...l.map((p): ApOge => ({ tur: "pkg", ...(bicimEki(p.bicim) && { ad: bicimEki(p.bicim) }), baslik: [paketYeri(p), p.baslik, paketMuhabirYeri(p, (id) => kisiAr(kisiBul(v, id)), p.muhabirTbc || (!p.muhabirId && !p.muhabirAdi))].filter(Boolean).join(" / ") }))],
        gecmis: g < b,
        adres,
      }];
    }),
  );
  const kalemler: ApKart[] = hafta.kalemler
    .filter(gundemde)
    .map((k, sira) => ({ k, sira }))
    .sort((x, y) => (x.k.tarih ?? "9").localeCompare(y.k.tarih ?? "9") || x.sira - y.sira)
    .map(({ k }) => {
      const dosya = baslikBul(v, k.baslikId)?.ad;
      const baslik = dosya || k.baslik || k.paketBasligi || k.metin;
      const ogeler: ApOge[] = [
        ...(k.metin.trim() ? [{ tur: "gelisme" as const, baslik: k.yer ? `${k.yer} / ${k.metin}` : k.metin, saat: k.saat }] : []),
        ...k.bicimler.map((x): ApOge => ({ tur: turu(x), ...((turu(x) === "bicim" || x === "longPkg") && { ad: t(BICIM_ADI(x as never)) }), baslik: turu(x) === "pkg" ? k.paketBasligi || k.metin : k.paketBasligi || baslik, saat: k.saat })),
      ];
      const canli = k.bicimler.includes("canli");
      const pkg = k.bicimler.some((x) => turu(x) === "pkg") || !!k.paketIstendi;
      return {
        id: k.id,
        gun: k.tarih,
        saat: k.saat,
        baslik,
        aciklama: baslik === k.metin ? undefined : k.metin,
        yer: k.yer,
        oncelik: canli ? 1 : pkg ? 2 : 3,
        ogeler,
        gecmis: !!k.tarih && k.tarih < b,
        adres,
        ...(duzenler && { duzenle: () => setForm(k.id) }),
      };
    });
  const kartlar = [...kalemler, ...masalar, ...ozeller].sort((x, y) => (x.gun ?? "9").localeCompare(y.gun ?? "9"));
  const kalem = hafta.kalemler.find((x) => x.id === form);
  return (
    <div className="ap-sayfa ap-haftalik-sayfa" data-ap-haftalik>
      {/* AP'nin açık tonlu başlık bandı (kullanıcı: Weekly'de yoktu, sayfa AP'ye benzemiyordu). */}
      <header className="ap-bas" data-ap-hafta-bas>
        <h1 className="ap-bas-ad">
          {t("haftalik")} · {aralikYaz(hafta.baslangic, gunEkle(hafta.baslangic, 6), dil)}
        </h1>
      </header>
      <ApPlan kartlar={kartlar} bolum="haftalik" sekmeli baslik={`${t("haftalik")} · ${aralikYaz(hafta.baslangic, gunEkle(hafta.baslangic, 6), dil)}`} />
      {kalem && (
        <Pencere baslik={t("duzenle")} kapat={() => setForm(null)}>
          <KalemFormu ben={ben} hafta={hafta} mevcut={kalem} kapat={() => setForm(null)} />
        </Pencere>
      )}
    </div>
  );
}
