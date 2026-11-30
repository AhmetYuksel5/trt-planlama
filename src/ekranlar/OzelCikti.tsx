import { Fragment, useRef, type RefObject } from "react";
import { Expand, FileDown, Printer } from "lucide-react";
import { Bos, Pencere } from "../bilesenler/Parcalar";
import { wordIndir } from "../bilesenler/indir";
import { ozelWordAdi } from "../bilesenler/PlanGonder";
import { hemenYazdirIste, useHemenYazdir } from "./belge/Baski";
import { aralikYaz, ciktiTarihi, gunAdi, gunAy, metin, useDil, type Anahtar } from "../dil";
import { BICIM_KODU, kisiAr, muhabirYeri, paketYeri, satir, sehirAr } from "../etiketler";
import { nafizeGunBasligi, ozelGunPlani, ozelGunSirasiAr, ozelGorevlendirmeleri, ozelIcerikleri, ozelNafizeleri, ozelPaketSatirlari, yayinGunleri } from "../ozel";
import { BICIMLER, kisiBul, useVeri, type Bicim, type Durum, type OzelYayin } from "../veri";
import { CiktiAraclari } from "./belge/Parcalar";
import { NafizeBilgileri, nafizeBasligi as baslikNafize, nafizeSatirlari, ozelNafizeGorunumu, saatAraligi, sunucuAdi } from "./nextday/Nafize";
import { ozelEkipMuhabirleri, ozelEkipSatirlari, ozelMuhabirSatiri } from "./OzelEkip";

/**
 * Özel yayın planının çıktısı: Next Day ve Weekly'nin kağıdıyla aynı biçim
 * (`.cikti`, Word'de aynı kurallar), her arayüz dilinde Arapça. İptal
 * edilen kalem basılmaz; onay bekleyen paket önerisi basılır, plan onaya
 * bu kağıtla götürülüyor.
 */
/* `gun`: yalnız o günün çıktısı (adres `#/ozel/<id>/cikti-<gün>`; kullanıcı: Genel bakış'ta seçilen gün). */
export default function OzelCikti({ id, gun }: { id: string; gun?: string }) {
  const { t } = useDil();
  const v = useVeri();
  const belge = useRef<HTMLElement>(null);
  useHemenYazdir(`ozel:${id}:${gun ?? ""}`);
  const o = v.ozel.find((x) => x.id === id);
  if (!o) return <Bos metin={t("oyYok")} />;
  return (
    <>
      <CiktiAraclari geri={{ href: `#/ozel/${o.id}`, metin: t("planaDon") }} belge={belge} word={{ ad: ozelWordAdi(o, gun), baslik: ozelCiktiBasligi(o, gun) }} />
      <div className="cikti-sarici">
        <OzelBelgesi o={o} gun={gun} belgeRef={belge} />
      </div>
    </>
  );
}

const ozelCiktiBasligi = (o: OzelYayin, gun?: string) => `${o.ad} ${gun ? `${gunAdi(gun, "ar")} ${ciktiTarihi(gun, "ar")}` : o.bitis ? aralikYaz(o.tarih, o.bitis, "ar") : ciktiTarihi(o.tarih, "ar")}`;

/*
 * Genel bakış'taki "Çıktı önizleme" (kullanıcı: çıktı ve önizleme bu sayfanın simgesiyle; tüm plan
 * ya da seçili gün; PDF ya da Word indirilsin). Kağıt pencerede; Word buradan iner, PDF tarayıcının
 * baskısıyla (tam sayfa açılır, baskı penceresi kendiliğinden: "PDF olarak kaydet"). Arapçayı düzgün
 * dizen PDF tarayıcıda kütüphane ister; Next Day'in yolu da bu.
 */
export function OzelOnizleme({ o, gun, kapat }: { o: OzelYayin; gun?: string; kapat: () => void }) {
  const { t } = useDil();
  const belge = useRef<HTMLElement>(null);
  const tam = `#/ozel/${o.id}/cikti${gun ? `-${gun}` : ""}`;
  return (
    <Pencere genis baslik={t("ciktiOnizleme")} alt={ozelCiktiBasligi(o, gun)} kapat={kapat}>
      <div className="onizleme-ust">
        <span className="bosluk-esnek" />
        <a className="dugme dugme-ikincil" href={tam} data-onizleme-tam>
          <Expand size={16} /> {t("tamSayfa")}
        </a>
        <button type="button" className="dugme dugme-ikincil" onClick={() => wordIndir(ozelWordAdi(o, gun), ozelCiktiBasligi(o, gun), belge.current?.innerHTML ?? "")} data-ozel-word>
          <FileDown size={16} /> {t("wordIndir")}
        </button>
        <a className="dugme" href={tam} onClick={() => hemenYazdirIste(`ozel:${o.id}:${gun ?? ""}`)} data-ozel-pdf>
          <Printer size={16} /> {t("pdfIndir")}
        </a>
      </div>
      <div className="cikti-sarici" data-onizleme>
        <OzelBelgesi o={o} gun={gun} belgeRef={belge} />
      </div>
    </Pencere>
  );
}

/*
 * Özel yayının kağıdı; çıktı sayfası ve Programlar'ın "Yayın planları" (salt okunur) aynı bileşeni çiziyor.
 * Sıra (kullanıcı): genel plan, ekip, muhabirler, paketler (türüne göre), nafizeler, günlük uygulama
 * planı (gün gün nafize ve paket); sonra dış görevlendirmeler ve yapılacaklar. Biçim Next Day'in
 * kağıdı: başlıkta plan ve tarih, yeşil bölüm başlıkları, kalın etiketli satırlar.
 */
/*
 * `gun` verilince yalnız o güne ayrılan kısım (kullanıcı: Genel bakış'ta güne basınca): giriş ve
 * ekip her gün; muhabirler, paketler, nafizeler, günlük plan, görevlendirmeler ve yapılacaklar o
 * günün kayıtlarından.
 */
export function OzelBelgesi({ o, belgeRef, gun }: { o: OzelYayin; belgeRef?: RefObject<HTMLElement | null>; gun?: string }) {
  const v = useVeri();
  const c = (k: Anahtar) => metin(k, "ar");
  const tarih = gun ? `${gunAdi(gun, "ar")} ${ciktiTarihi(gun, "ar")}` : o.bitis ? aralikYaz(o.tarih, o.bitis, "ar") : ciktiTarihi(o.tarih, "ar");
  const nafizeler = ozelNafizeleri(v, o.id).filter((n) => !gun || n.tarih === gun);
  const gorevler = ozelGorevlendirmeleri(v, o.id).filter((g) => !gun || (g.baslangic <= gun && (g.bitis ?? g.baslangic) >= gun));
  const ekip = ozelEkipSatirlari(v, o);
  const paketler = ozelBelgePaketleri(v, o).filter((p) => !gun || p.gun === gun);
  const muhabirler = ozelEkipMuhabirleri(o);
  const maddeler = o.hazirlik.filter((h) => !gun || h.gun === gun);
  const gunler = yayinGunleri(o, v)
    .filter((g) => !gun || g === gun)
    .map((gun) => ({
      gun,
      nafizeler: nafizeler.filter((n) => n.tarih === gun),
      paketler: paketler.filter((p) => p.gun === gun).sort((a, b) => (a.saat || "99").localeCompare(b.saat || "99")),
      sunucular: (o.sunucular ?? []).filter((x) => x.gun === gun).sort((a, b) => a.saat.localeCompare(b.saat)),
    }))
    .filter((g) => g.nafizeler.length + g.paketler.length + g.sunucular.length > 0);
  const paketSatiri = (p: BelgePaketi) => (
    <p key={p.id} data-ozel-belge-paket={p.id}>
      {p.saat && <b>{`${p.saat}G`} - </b>}
      {satir(p.yer, p.baslik, p.kim)}
    </p>
  );
  if (gun) {
    /*
     * Günün kısmı (kullanıcı): en başta yayının adı, altında tarih ve kaçıncı gün; günün genel planı
     * (varsayılan yayınınki, değiştirilebilir: `ozelGunPlani`); ekip; raporlar (bitmeyen المتوقعة,
     * biten الجاهزة); günün nafizeleri (başlıkta tarih yok, ayrıntılar alt alta); muhabirler.
     */
    const g = gunler[0];
    const plan = ozelGunPlani(o, gun);
    const gunPaketleri = [...paketler].sort((a, b) => (a.saat || "99").localeCompare(b.saat || "99"));
    return (
      <article className="cikti" ref={belgeRef} dir="rtl" lang="ar" data-ozel-belge={gun}>
        <h1 data-ozel-belge-ad>{o.ad}</h1>
        <h2 className="kirmizi ortali" data-ozel-belge-tarih>
          {`${tarih} (${ozelGunSirasiAr(o, gun)})`}
        </h2>
        {plan && (
          <section data-bolum="genel">
            <h2 className="yesil">{c("oyAciklama")}</h2>
            {plan
              .split(/\n+/)
              .filter((x) => x.trim())
              .map((x, i) => (
                <p key={i} className="cikti-aciklama">
                  {x}
                </p>
              ))}
          </section>
        )}
        {ekip.length > 0 && (
          <section data-bolum="ekip">
            <h2 className="yesil">{c("oyEkip")}</h2>
            <NafizeBilgileri satirlar={ekip} />
          </section>
        )}
        {(
          [
            ["beklenen", "ciktiBeklenen", gunPaketleri.filter((p) => !p.hazir)],
            ["hazir", "ciktiHazir", gunPaketleri.filter((p) => p.hazir)],
          ] as const
        ).map(
          ([tur, baslik, liste]) =>
            liste.length > 0 && (
              <section key={tur} data-bolum={`paketler-${tur}`}>
                <h2 className="yesil">{c(baslik)}</h2>
                {liste.map(paketSatiri)}
              </section>
            ),
        )}
        {nafizeler.length > 0 && (
          <section data-bolum="nafizeler">
            <h2 className="yesil">{c("oyNafizeler")}</h2>
            {nafizeler.map((n) => (
              <div key={n.id} data-ozel-belge-nafize={n.id}>
                <h3>{nafizeGunBasligi(n)}</h3>
                {n.konu && <p>{n.konu}</p>}
                <NafizeBilgileri satirlar={nafizeSatirlari(v, ozelNafizeGorunumu(n))} />
              </div>
            ))}
          </section>
        )}
        {g && g.sunucular.length > 0 && (
          <section data-bolum="sunucular">
            <h2 className="yesil">{g.sunucular.some((x) => x.kisiler.length > 1) || g.sunucular.length > 1 ? "المذيعون" : "المذيع"}</h2>
            {g.sunucular.map((x) => (
              <p key={x.id} data-ozel-belge-sunucu={x.id}>
                <b>{saatAraligi(x.saat, x.bitis)}</b> - {x.kisiler.map((k) => sunucuAdi(v, k)).join("، ")}
              </p>
            ))}
          </section>
        )}
        {muhabirler.length > 0 && (
          <section data-bolum="muhabirler">
            <h2 className="yesil">{c("oyMuhabirler")}</h2>
            {muhabirler.map((m, i) => (
              <p key={i} data-ozel-belge-muhabir={"kisiId" in m.k ? m.k.kisiId : i}>
                {ozelMuhabirSatiri(v, m)}
              </p>
            ))}
          </section>
        )}
        {gorevler.length > 0 && (
          <section data-bolum="gorevler">
            <h2 className="yesil">{c("oyGorevler")}</h2>
            {gorevler.map((x) => (
              <p key={x.id}>{satir(x.yer, kisiAr(kisiBul(v, x.kisiId)), aralikYaz(x.baslangic, x.bitis, "ar"))}</p>
            ))}
          </section>
        )}
        {maddeler.length > 0 && (
          <section data-bolum="hazirlik">
            <h2 className="yesil">{c("oyHazirlik")}</h2>
            {maddeler.map((h) => (
              <p key={h.id}>
                {h.tamam ? "✓ " : "☐ "}
                {h.metin}
              </p>
            ))}
          </section>
        )}
      </article>
    );
  }
  return (
    <article className="cikti" ref={belgeRef} dir="rtl" lang="ar" data-ozel-belge={gun ?? "tum"}>
      <h1>
        {c("oyCiktiBaslik")} {tarih}
      </h1>
      <h2 className="kirmizi ortali" data-ozel-belge-ad>
        {o.ad}
      </h2>
      {o.aciklama && (
        <section data-bolum="genel">
          <h2 className="yesil">{c("oyAciklama")}</h2>
          {o.aciklama
            .split(/\n+/)
            .filter((x) => x.trim())
            .map((x, i) => (
              <p key={i} className="cikti-aciklama">
                {x}
              </p>
            ))}
        </section>
      )}
      {ekip.length > 0 && (
        <section data-bolum="ekip">
          <h2 className="yesil">{c("oyEkip")}</h2>
          <NafizeBilgileri satirlar={ekip} />
        </section>
      )}
      {muhabirler.length > 0 && (
        <section data-bolum="muhabirler">
          <h2 className="yesil">{c("oyMuhabirler")}</h2>
          {muhabirler.map((m, i) => (
              <p key={i} data-ozel-belge-muhabir={"kisiId" in m.k ? m.k.kisiId : i}>
                {ozelMuhabirSatiri(v, m)}
              </p>
            ))}
        </section>
      )}
      {(
        [
          ["beklenen", "ciktiBeklenen", paketler.filter((p) => !p.hazir)],
          ["hazir", "ciktiHazir", paketler.filter((p) => p.hazir)],
        ] as const
      ).map(
        ([tur, baslik, liste]) =>
          liste.length > 0 && (
            <section key={tur} data-bolum={`paketler-${tur}`}>
              <h2 className="yesil">{c(baslik)}</h2>
              {bicimGruplari([...liste]).map(([bicim, l]) => (
                <Fragment key={bicim}>
                  <p className="alt-baslik" data-ozel-belge-bicim={bicim}>
                    {BICIM_KODU[bicim as Bicim] ?? bicim}
                  </p>
                  {l.map((p) => (
                    <p key={p.id} data-ozel-belge-paket={p.id} data-ozel-paket-hazir={p.hazir || undefined}>
                      {satir(p.yer, p.baslik, p.kim)}
                      {` · ${c("oyYayinGunu")}: ${p.gun ? gunAy(p.gun, "ar") : "TBC"}`}
                    </p>
                  ))}
                </Fragment>
              ))}
            </section>
          ),
      )}
      {nafizeler.length > 0 && (
        <section data-bolum="nafizeler">
          <h2 className="yesil">{c("oyNafizeler")}</h2>
          {/* Gün gün (kullanıcı): tarih günün başlığında, nafizenin başlığında tekrar edilmez. */}
          {[...new Set(nafizeler.map((n) => n.tarih))].sort().map((t) => (
            <Fragment key={t}>
              <p className="alt-baslik" data-ozel-belge-nafize-gun={t}>{`${gunAdi(t, "ar")} ${ciktiTarihi(t, "ar")}`}</p>
              {nafizeler
                .filter((n) => n.tarih === t)
                .sort((a, b) => (a.saatGmt || "99").localeCompare(b.saatGmt || "99"))
                .map((n) => (
                  <div key={n.id} data-ozel-belge-nafize={n.id}>
                    <h3>{nafizeGunBasligi(n)}</h3>
                    {n.konu && <p>{n.konu}</p>}
                    {/* Next Day nafizesinin satırları: her bilgi kalın etiketiyle alt alta. */}
                    <NafizeBilgileri satirlar={nafizeSatirlari(v, ozelNafizeGorunumu(n))} />
                  </div>
                ))}
            </Fragment>
          ))}
        </section>
      )}
      {gunler.length > 0 && (
        <section data-bolum="gunluk">
          <h2 className="yesil">{c("oyGunlukPlan")}</h2>
          {gunler.map((g) => (
            <div key={g.gun} data-ozel-belge-gun={g.gun}>
              <h3>{`${gunAdi(g.gun, "ar")} ${ciktiTarihi(g.gun, "ar")}`}</h3>
              {g.sunucular.length > 0 && (
                <>
                  <p className="alt-baslik">{g.sunucular.some((x) => x.kisiler.length > 1) || g.sunucular.length > 1 ? "المذيعون" : "المذيع"}</p>
                  {g.sunucular.map((x) => (
                    <p key={x.id} data-ozel-belge-sunucu={x.id}>
                      <b>{saatAraligi(x.saat, x.bitis)}</b> - {x.kisiler.map((k) => sunucuAdi(v, k)).join("، ")}
                    </p>
                  ))}
                </>
              )}
              {g.nafizeler.length > 0 && (
                <>
                  <p className="alt-baslik">{baslikNafize(g.nafizeler.length)}</p>
                  {g.nafizeler.map((n) => (
                    <p key={n.id} data-ozel-belge-gun-nafize={n.id}>
                      <b>{saatAraligi(n.saatGmt, n.bitisGmt)}</b>
                      {[n.konu, n.yer].filter(Boolean).map((x) => ` - ${x}`)}
                    </p>
                  ))}
                </>
              )}
              {g.paketler.length > 0 && (
                <>
                  <p className="alt-baslik">PKG</p>
                  {g.paketler.map(paketSatiri)}
                </>
              )}
            </div>
          ))}
        </section>
      )}
      {gorevler.length > 0 && (
        <section data-bolum="gorevler">
          <h2 className="yesil">{c("oyGorevler")}</h2>
          {gorevler.map((g) => (
            <p key={g.id}>{satir(g.yer, kisiAr(kisiBul(v, g.kisiId)), aralikYaz(g.baslangic, g.bitis, "ar"))}</p>
          ))}
        </section>
      )}
      {maddeler.length > 0 && (
        <section data-bolum="hazirlik">
          <h2 className="yesil">{c("oyHazirlik")}</h2>
          {maddeler.map((h) => (
            <p key={h.id}>
              {h.tamam ? "✓ " : "☐ "}
              {h.metin}
              {h.gun ? ` · ${gunAy(h.gun, "ar")}` : ""}
            </p>
          ))}
        </section>
      )}
    </article>
  );
}

/* Belgedeki paket: yeni düzenin içeriği ve eski düzenin paket satırı aynı biçimde. */
/* `hazir`: üretimi bitti (kullanıcı: Next Day gibi, bitmeyen التقارير المتوقعة, biten kendiliğinden التقارير الجاهزة). */
export type BelgePaketi = { id: string; bicim: string; yer: string; baslik: string; kim?: string; gun?: string; saat?: string; hazir: boolean };

export const ozelBelgePaketleri = (v: Durum, o: OzelYayin): BelgePaketi[] => [
  ...ozelIcerikleri(v, o.id).map((p) => ({ id: p.id, bicim: p.bicim ?? "pkg", yer: paketYeri(p), baslik: p.baslik, kim: muhabirYeri([kisiAr(kisiBul(v, p.muhabirId))], p.muhabirTbc), gun: p.yayinGunu, saat: p.yayinSaati, hazir: p.durum === "tamamlandi" })),
  ...ozelPaketSatirlari(o, v).map((s) => {
    const yapan = kisiBul(v, s.muhabirId ?? s.paket?.hazirlayanId);
    return {
      id: s.id,
      bicim: s.paket?.bicim ?? "pkg",
      yer: s.paket ? paketYeri(s.paket) : sehirAr(yapan?.sehir),
      baslik: s.baslik,
      kim: yapan ? kisiAr(yapan) : s.kaynak === "inhouse" ? metin("oyInhouse", "ar") : undefined,
      gun: s.sonTarih?.slice(0, 10),
      hazir: s.paket?.durum === "tamamlandi",
    };
  }),
];

/* Paketler türüne göre (kullanıcı): türler BICIMLER sırasıyla, her türün içinde yayın günüyle. */
const bicimGruplari = (l: BelgePaketi[]): [string, BelgePaketi[]][] => {
  const sira = (b: string) => {
    const i = (BICIMLER as readonly string[]).indexOf(b);
    return i < 0 ? 99 : i;
  };
  const gruplar = new Map<string, BelgePaketi[]>();
  for (const p of l) gruplar.set(p.bicim, [...(gruplar.get(p.bicim) ?? []), p]);
  return [...gruplar.entries()].sort((a, b) => sira(a[0]) - sira(b[0])).map(([b, x]) => [b, [...x].sort((p, q) => (p.gun || "9").localeCompare(q.gun || "9"))]);
};
