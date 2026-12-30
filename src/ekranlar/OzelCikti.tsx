import { aylar, ct, virgul } from "../cikti";
import { ciktiDili, ciktiYonu } from "../ornekDili";
import { ozelYayinTarihi } from "../paketSonucu";
import { bugun } from "../tarih";
import { Fragment, useRef, type ReactNode, type RefObject } from "react";
import { Expand, FileDown, Printer } from "lucide-react";
import { Bos, Pencere } from "../bilesenler/Parcalar";
import { wordIndir } from "../bilesenler/indir";
import { hemenYazdirIste, useHemenYazdir } from "./belge/Baski";
import { aralikYaz, ciktiTarihi, gunAdi, metin, useDil, type Anahtar } from "../dil";
import { kisiAr, paketMuhabirYeri, paketYeri, satir, sehirAr } from "../etiketler";
import { nafizeGunBasligi, ozelGunPlani, ozelGunProgrami, ozelGunSirasiAr, ozelGorevlendirmeleri, ozelIcerikleri, ozelNafizeleri, ozelPaketSatirlari, yayinGunleri } from "../ozel";
import { canliMuhabirleri, kisiBul, useVeri, type CanliYayin, type Durum, type OzelMalzemeTuru, type OzelYayin, type ProgramSatiri } from "../veri";
import { CiktiAraclari } from "./belge/Parcalar";
import { NafizeBilgileri, konukYazisi, nafizeMuhabirleri, nafizeSatirlari, ozelNafizeGorunumu, saatAraligi, sunucuAdi } from "./nextday/Nafize";
import { ozelEkipMuhabirleri, ozelEkipSatirlari, ozelMuhabirSatiri } from "./OzelEkip";

/* Özel yayının Word dosyasının adı: burada, özel çıktı Planı gönder penceresini (ve plan belgelerini) çekmesin. */
export const ozelWordAdi = (o: Pick<OzelYayin, "tarih">, gun?: string) => `ozel-yayin-${gun ?? o.tarih}${gun ? "" : "-tum"}.doc`;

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

const ozelCiktiBasligi = (o: OzelYayin, gun?: string) => `${o.ad} ${gun ? `${gunAdi(gun, ciktiDili())} ${ciktiTarihi(gun, ciktiDili())}` : o.bitis ? aralikYaz(o.tarih, o.bitis, ciktiDili()) : ciktiTarihi(o.tarih, ciktiDili())}`;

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
/* Bölüm başlığı: belgede yeşil; Weekly'nin gün bölümünde gündemin alt başlığı. */
function Bb({ gomulu, children }: { gomulu: boolean; children: ReactNode }) {
  return gomulu ? <p className="alt-baslik">{children}</p> : <h2 className="yesil">{children}</h2>;
}

/*
 * Özel yayın nafizesinin çıktıdaki biçimi (kullanıcı: Weekly'deki de bu olsun): "SAAT / YER" kalın saat,
 * المذيع, الضيف, المراسلون, الملاحظة. Özel yayının çıktısı, Weekly ve Next Day ortak; hepsi kaydı okur,
 * yayında yapılan düzeltme hepsine birden yansır. Not ve muhabir boşsa satırı yazılmaz, konuk yoksa TBC
 * (kullanıcı: konuk belirlenmek zorunda değil).
 */
/*
 * Özel yayının SCHEDULE'u Next Day gelişmesinin Schedule biçiminde (kullanıcı: genel planın biçimine
 * uygun, günlük plandaki gibi): kalın "SCHEDULE", altında "SAAT / olay" (saat kalın), saatsizde yalnız olay.
 * `gunler`: birden çok günlü yayında her günün tarihi altı çizili üstte. Belge, Weekly ve Next Day ortak.
 */
export function OzelScheduleSatirlari({ gunler }: { gunler: { gun?: string; satirlar: ProgramSatiri[] }[] }) {
  const dolu = gunler.filter((g) => g.satirlar.length);
  if (!dolu.length) return null;
  return (
    <div data-ozel-schedule>
      <p>
        <b data-schedule>{metin("schedule", ciktiDili())}</b>
      </p>
      {dolu.map((g) => (
        <Fragment key={g.gun ?? ""}>
          {g.gun && (
            <p data-ozel-schedule-gun={g.gun}>
              <u>{gunAyYil(g.gun, false)}</u>
            </p>
          )}
          {g.satirlar.map((x, i) => (
            <p key={i} data-ozel-schedule-satir>
              {x.saat && <b>{x.saat} / </b>}
              {x.olay}
            </p>
          ))}
        </Fragment>
      ))}
    </div>
  );
}

/* `bosluksuz`: başlığın hemen altındaki ilk nafize; başlıkla arasında boş satır yok (kullanıcı), sonrakilerde var. */
export function OzelNafizeKaydi({ n, bosluksuz }: { n: CanliYayin; bosluksuz?: boolean }) {
  const v = useVeri();
  const sunucular = (n.sunucular ?? []).map((x) => sunucuAdi(v, x)).filter(Boolean);
  const konuklar = (n.konuklar ?? []).filter((k) => k.durum !== "iptal").map((k) => konukYazisi({ ad: k.ad, unvan: k.unvan }));
  const muh = nafizeMuhabirleri(v, canliMuhabirleri(n), n.elleMuhabirler).adlar;
  const not = (n.notlar || n.konu || "").trim();
  return (
    <div data-ozel-belge-nafize={n.id}>
      {!bosluksuz && BOS}
      <p>
        <b>{nafizeSaati(n.saatGmt)}</b>
        {n.yer ? ` / ${n.yer}` : ""}
      </p>
      <p>
        <b>{sunucular.length > 1 ? ct("المذيعون:") : ct("المذيع:")}</b> {sunucular.join(virgul())}
      </p>
      <p data-nafize-konuk>
        <b className="kucuk-yazi">{konuklar.length > 1 ? ct("الضيوف:") : ct("الضيف:")}</b> {konuklar.join(virgul()) || "TBC"}
      </p>
      {muh.length > 0 && (
        <p data-nafize-muhabir>
          <b>المراسلون:</b> {muh.join(virgul())}
        </p>
      )}
      {not && (
        <p data-nafize-not>
          <b>الملاحظة:</b> {not}
        </p>
      )}
    </div>
  );
}

export function OzelBelgesi({ o, belgeRef, gun, nafizesiz }: { o: OzelYayin; belgeRef?: RefObject<HTMLElement | null>; gun?: string; nafizesiz?: boolean }) {
  /*
   * nafizesiz = Weekly'nin gün bölümü: başlık günün öbür dosya başlıkları gibi (kullanıcı: kırmızı başlık
   * olmasın, gündemin stiline yedirilsin); tarih satırı yok, bölüm başlıkları alt başlık.
   */
  const gomulu = !!nafizesiz;
  const v = useVeri();
  const c = (k: Anahtar) => metin(k, ciktiDili());
  const tarih = gun ? `${gunAdi(gun, ciktiDili())} ${ciktiTarihi(gun, ciktiDili())}` : o.bitis ? aralikYaz(o.tarih, o.bitis, ciktiDili()) : ciktiTarihi(o.tarih, ciktiDili());
  // nafizesiz: Weekly'nin gün bölümü (kullanıcı: nafizeler günlere dağılmasın).
  const nafizeler = nafizesiz ? [] : ozelNafizeleri(v, o.id).filter((n) => !gun || n.tarih === gun);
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
      <article className={gomulu ? "cikti cikti-baslik" : "cikti"} ref={belgeRef} dir={ciktiYonu()} lang={ciktiDili()} data-ozel-belge={gun}>
        {gomulu ? (
          <h3 data-ozel-belge-ad>{o.ad}</h3>
        ) : (
          <>
            <h1 data-ozel-belge-ad>{o.ad}</h1>
            <h2 className="kirmizi ortali" data-ozel-belge-tarih>
              {`${tarih} (${ozelGunSirasiAr(o, gun)})`}
            </h2>
          </>
        )}
        {plan && (
          <section data-bolum="genel">
            <Bb gomulu={gomulu}>{c("oyAciklama")}</Bb>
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
        {/* Muhabirler ekibin parçası (kullanıcı): ayrı bölüm değil, ekibin son satırı. */}
        {(ekip.length > 0 || muhabirler.length > 0) && (
          <section data-bolum="ekip">
            <Bb gomulu={gomulu}>{c("oyEkip")}</Bb>
            <NafizeBilgileri satirlar={ekip} />
            {muhabirler.length > 0 && (
              <p data-bolum="muhabirler">
                <b>{c("oyMuhabirler")}:</b> {muhabirler.map((m) => ozelMuhabirSatiri(v, m)).join(" – ")}
              </p>
            )}
          </section>
        )}
        {/* SCHEDULE ekibin hemen altında (kullanıcı). */}
        {ozelGunProgrami(o, gun).length > 0 && (
          <section data-bolum="schedule">
            <OzelScheduleSatirlari gunler={[{ satirlar: ozelGunProgrami(o, gun) }]} />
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
                <Bb gomulu={gomulu}>{c(baslik)}</Bb>
                {liste.map(paketSatiri)}
              </section>
            ),
        )}
        {nafizeler.length > 0 && (
          <section data-bolum="nafizeler">
            <Bb gomulu={gomulu}>{c("oyNafizeler")}</Bb>
            {nafizeler.map((n) => (
              <div key={n.id} data-ozel-belge-nafize={n.id}>
                <h3>{nafizeGunBasligi(n)}</h3>
                {n.konu && <p>{n.konu}</p>}
                {/* Saat ve yer başlıkta (nafizeGunBasligi); satırlarda tekrar etmesin (kullanıcı). */}
                <NafizeBilgileri satirlar={nafizeSatirlari(v, { ...ozelNafizeGorunumu(n), yer: undefined }).slice(1)} />
              </div>
            ))}
          </section>
        )}
        {g && g.sunucular.length > 0 && (
          <section data-bolum="sunucular">
            <Bb gomulu={gomulu}>{g.sunucular.some((x) => x.kisiler.length > 1) || g.sunucular.length > 1 ? ct("المذيعون") : ct("المذيع")}</Bb>
            {g.sunucular.map((x) => (
              <p key={x.id} data-ozel-belge-sunucu={x.id}>
                <b>{saatAraligi(x.saat, x.bitis)}</b> - {x.kisiler.map((k) => sunucuAdi(v, k)).join(virgul())}
              </p>
            ))}
          </section>
        )}
        {gorevler.length > 0 && (
          <section data-bolum="gorevler">
            <Bb gomulu={gomulu}>{c("oyGorevler")}</Bb>
            {gorevler.map((x) => (
              <p key={x.id}>{satir(x.yer, kisiAr(kisiBul(v, x.kisiId)), aralikYaz(x.baslangic, x.bitis, ciktiDili()))}</p>
            ))}
          </section>
        )}
        {maddeler.length > 0 && (
          <section data-bolum="hazirlik">
            <Bb gomulu={gomulu}>{c("oyHazirlik")}</Bb>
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
  /*
   * Bütün yayının planı kurumun şablonuyla, biçimi de birebir (kullanıcı: "tam olarak bu şekilde";
   * şablon uygulamanın Word çıktısının kurumda düzeltilmiş hali): başlık üç satır kırmızı ortalı
   * (plan, ad, küçük puntoyla tarih); açıklama iki yana yaslı; الفريق الميداني ve مواد التغطية açık
   * yeşil, النوافذ koyu yeşil kalın; المراسلون satırı küçük; STING, PANORAMA, PROMO, PKGS, SCHEDULE,
   * TBC kalın, هيدر ve VIDEOWALLS düz; paket satırında şehir kalın, gün kırmızı; klip yoksa
   * klip kodu yalnız girildiyse; nafize günü kalın altı çizili, ardından boş satır; nafizeler arası bir,
   * günler arası iki boş satır; الضيف etiketi küçük.
   */
  const ozelTarih = ozelTarihAraligi(o);
  const satirPaket = (p: BelgePaketi) => (
    <Fragment key={p.id}>
      <p data-ozel-belge-paket={p.id} data-ozel-paket-hazir={p.hazir || undefined}>
        {p.yer && <b>{p.yer} / </b>}
        {[p.baslik, p.kim].filter(Boolean).join(" / ")}
        {" - "}
        <span className="kirmizi-yazi">{p.gun ? gunAyYil(p.gun, false) : "TBC"}</span>
      </p>
      {p.klip && <p className="ozel-klip">{p.klip}</p>}
    </Fragment>
  );
  /*
   * Kaplama malzemesi (OzelYayin.tsx → KaplamaMalzemeleri): şablondaki adı ve kalınlığı, klip kodu (girilmemişse satır yok), notu.
   * Girilmemiş malzemenin başlığı da yok (kullanıcı: veri verilmemiş başlık olmasın); boşalan satır kayıttan kalkar.
   */
  const malzemeVar = (tur: OzelMalzemeTuru) => (o.malzemeler ?? []).some((x) => x.tur === tur);
  const malzeme = (tur: OzelMalzemeTuru) => {
    const m = (o.malzemeler ?? []).find((x) => x.tur === tur);
    if (!m) return null;
    const yer = tur === "schedule" ? "TBC" : "";
    return (
      <Fragment key={tur}>
        <p className={tur === "header" ? undefined : "alt-baslik"} data-ozel-belge-malzeme={tur}>
          {tur === "header" ? ct("هيدر") : tur.toUpperCase()}
        </p>
        {(m?.klip || yer) && <p className={!m?.klip && tur === "schedule" ? "alt-baslik" : "ozel-klip"}>{m?.klip || yer}</p>}
        {m?.not && <p dir="auto">{m.not}</p>}
      </Fragment>
    );
  };
  const videowall = paketler.filter((p) => p.bicim === "videowall");
  const pkgler = paketler.filter((p) => p.bicim !== "videowall");
  const sirali = (l: BelgePaketi[]) => [...l].sort((x, y) => (x.gun || "9").localeCompare(y.gun || "9"));
  const muhabirSatiri = muhabirler.map((m) => ozelMuhabirSatiri(v, m)).join(" – ");
  const nafizeGunleri = [...new Set(nafizeler.map((n) => n.tarih))].sort();
  const yGunleri = yayinGunleri(o, v);
  const programGunleri = yGunleri.filter((g) => ozelGunProgrami(o, g).length);
  const tekGun = yGunleri.length <= 1;
  return (
    <article className="cikti ozel-sablon" ref={belgeRef} dir={ciktiYonu()} lang={ciktiDili()} data-ozel-belge={gun ?? "tum"}>
      {/* Şablon tek aralıklı: paragraflar arası boşluk yok, yalnız gerçek boş satırlar */}
      <div className="sik">
      <h1 data-ozel-belge-ad>
        {c("oyPlanBaslik")}
        <br />
        {o.ad}
        <br />
        <span className="ozel-baslik-tarih">({ozelTarih})</span>
      </h1>
      {BOS}
      {o.aciklama &&
        o.aciklama
          .split(/\n+/)
          .filter((x) => x.trim())
          .map((x, i) => (
            <p key={i} className="iki-yana" data-bolum={i === 0 ? "genel" : undefined}>
              {x}
            </p>
          ))}
      {(ekip.length > 0 || muhabirler.length > 0) && (
        <section data-bolum="ekip">
          <p className="yesil-baslik">{c("oyFariqMaydani")}</p>
          <NafizeBilgileri satirlar={ekip} />
          {muhabirler.length > 0 && (
            <p className="kucuk-satir" data-bolum="muhabirler">
              <b>{c("oyMuhabirler")} :</b> {muhabirSatiri}
            </p>
          )}
        </section>
      )}
      {/* SCHEDULE ekibin hemen altında (kullanıcı); birden çok günlü yayında gün gün. */}
      {programGunleri.length > 0 && (
        <section data-bolum="schedule">
          {BOS}
          <OzelScheduleSatirlari gunler={programGunleri.map((g) => ({ gun: tekGun ? undefined : g, satirlar: ozelGunProgrami(o, g) }))} />
        </section>
      )}
      {(paketler.length > 0 || (["sting", "header", "panorama", "promo", "schedule"] as const).some(malzemeVar)) && (
        <section data-bolum="malzemeler">
          <p className="yesil-baslik">{c("oyMawadd")}</p>
          {malzeme("sting")}
          {malzeme("header")}
          {malzeme("panorama")}
          {malzeme("promo")}
          {pkgler.length > 0 && (
            <>
              <p className="alt-baslik" data-ozel-belge-bicim="pkg">PKGS</p>
              {sirali(pkgler).map(satirPaket)}
            </>
          )}
          {videowall.length > 0 && (
            <>
              <p data-ozel-belge-bicim="videowall">VIDEOWALLS</p>
              {sirali(videowall).map(satirPaket)}
            </>
          )}
          {malzeme("schedule")}
        </section>
      )}
      {nafizeler.length > 0 && (
        <section data-bolum="nafizeler">
          {BOS}
          {BOS}
          <p className="alt-baslik koyu-yesil">{c("oyNafizeler")}</p>
          {nafizeGunleri.map((t, gi) => (
            <Fragment key={t}>
              {gi > 0 && (
                <>
                  {BOS}
                  {BOS}
                </>
              )}
              <p className="alt-baslik" data-ozel-belge-nafize-gun={t}>
                <u>{gunAyYil(t, true)}</u>
              </p>
              {nafizeler
                .filter((n) => n.tarih === t)
                .sort((a, b) => (a.saatGmt || "99").localeCompare(b.saatGmt || "99"))
                .map((n) => (
                  <OzelNafizeKaydi key={n.id} n={n} />
                ))}
            </Fragment>
          ))}
        </section>
      )}
      </div>
    </article>
  );
}

/* Kurumun belgesindeki boş satır: Word ve posta kopyası ekranın stilini almıyor, boşluk gerçek paragraf. */
export const BOS = <p className="bos-satir">&nbsp;</p>;
/* Şablonun yer tutucusu: klip kodu girilmemiş malzeme (kurumun belgesindeki gibi). */
/* "0800G": nafizenin saati, GMT. */
const nafizeSaati = (saat?: string) => (saat ? `${saat.replace(":", "")}G` : "TBC");
/* "08 ديسمبر" ya da yıllı "08 ديسمبر 2026". */
const gunAyYil = (iso: string, yil: boolean) => {
  const [y, a, g] = iso.split("-");
  return `${g} ${aylar()[+a - 1]}${yil ? ` ${y}` : ""}`;
};
/* Başlığın tarihi: "8-9 ديسمبر 2026" (ay ve yıl değişirse ikisi de yazılır). */
const ozelTarihAraligi = (o: OzelYayin) => {
  const [y1, a1, g1] = o.tarih.split("-");
  if (!o.bitis || o.bitis === o.tarih) return `${+g1} ${aylar()[+a1 - 1]} ${y1}`;
  const [y2, a2, g2] = o.bitis.split("-");
  if (y1 !== y2) return `${+g1} ${aylar()[+a1 - 1]} ${y1} - ${+g2} ${aylar()[+a2 - 1]} ${y2}`;
  if (a1 !== a2) return `${+g1} ${aylar()[+a1 - 1]} - ${+g2} ${aylar()[+a2 - 1]} ${y2}`;
  return `${+g1}-${+g2} ${aylar()[+a1 - 1]} ${y1}`;
};

/* Belgedeki paket: yeni düzenin içeriği ve eski düzenin paket satırı aynı biçimde. */
/* `hazir`: üretimi bitti (kullanıcı: Next Day gibi, bitmeyen التقارير المتوقعة, biten kendiliğinden التقارير الجاهزة). */
export type BelgePaketi = { id: string; bicim: string; yer: string; baslik: string; kim?: string; gun?: string; saat?: string; hazir: boolean; yayinlandi?: boolean; klip?: string };

export const ozelBelgePaketleri = (v: Durum, o: OzelYayin): BelgePaketi[] => [
  ...ozelIcerikleri(v, o.id).map((p) => ({ id: p.id, bicim: p.bicim ?? "pkg", yer: paketYeri(p), baslik: p.baslik, kim: paketMuhabirYeri(p, (id) => kisiAr(kisiBul(v, id))), gun: p.yayinGunu, saat: p.yayinSaati, hazir: p.durum === "tamamlandi", yayinlandi: !!ozelYayinTarihi(p), klip: p.klipKodu })),
  ...ozelPaketSatirlari(o, v).map((s) => {
    const yapan = kisiBul(v, s.muhabirId ?? s.paket?.hazirlayanId);
    return {
      id: s.id,
      bicim: s.paket?.bicim ?? "pkg",
      yer: s.paket ? paketYeri(s.paket) : sehirAr(yapan?.sehir),
      baslik: s.baslik,
      kim: yapan ? kisiAr(yapan) : s.kaynak === "inhouse" ? metin("oyInhouse", ciktiDili()) : undefined,
      gun: s.sonTarih?.slice(0, 10),
      hazir: s.paket?.durum === "tamamlandi",
      yayinlandi: s.paket?.durum === "tamamlandi" && (!!s.paket.yayinlandi || (!!s.sonTarih && s.sonTarih.slice(0, 10) < bugun())),
      klip: s.paket?.klipKodu,
    };
  }),
];
