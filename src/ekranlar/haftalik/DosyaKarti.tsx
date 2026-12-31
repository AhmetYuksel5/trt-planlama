import { GelismeYuzu, kalemGelismesiYaz } from "./GelismeYuzu";
import { gelismesiAyri, kalemKilitli } from "../../haftalik";
import { OneriyiAc } from "../oneri/OneriyiAc";
import { dosyaGorevPaketleri, gorevGelismeleri } from "../../haftaMasa";
import { dosyaMasasi } from "../../masaDosyasi";
import { MasaGelismeKaydi, MasaPaketKaydi } from "./GunMasa";
import { ArrowDown, ArrowUp, Combine, Lightbulb, Newspaper, Package, Pencil, Plus, Radio, Search, Trash2, Tv, Users } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { IslemMenusu } from "../../bilesenler/IslemMenusu";
import { Icerik, Rozet } from "../../bilesenler/Parcalar";
import { dosyaDuzeni, kalemPaketli } from "../../bilesenler/Haftalik";
import { useDil } from "../../dil";
import { kalemKaydet } from "../../eylemler";
import { gundemde } from "../../haftalik";
import { baslikBul, useVeri, type HaftalikKalem, type HaftalikPlan, type Kisi } from "../../veri";
import { haftalikDuzenler, yapabilir } from "../../yetki";
import { useYz } from "../../yz";
import { HizliGelisme } from "../nextday/BaslikKarti";
import { EkleDugmesi, IkonDugme } from "../nextday/Bolumler";
import { BaslikAdiPenceresi } from "../nextday/SatirIslemleri";
import { ProgramKutusu, haftaBagi } from "../nextday/Kutular";
import { DosyaGelenOneriler, DosyaPaylas, dosyaAdaylari, dosyaSirasi, useDosyaPenceresi } from "./Dosya";
import { DosyaMuhabirleri, dosyaMuhabirleri } from "./DosyaMuhabirleri";
import { DosyaCanlilari, GunCanliNafize, gunCanlilari, gunNafizeleri } from "./CanliNafize";
import { haftaSuruklenir, hfYer } from "./haftaSurukle";
import { KalemFormu, KalemKarti, yerOlay } from "./Kalem";

/*
 * Günün dosyası Next Day'in başlık kartının aynısı (kullanıcı: haftalığın gün gün kısmı tamamen Next Day'deki
 * düzen ve tasarımla; nextday/BaslikKarti.tsx): sıra numarası, ad, sayaçlar ve işlemlerle katlanır kart; içinde
 * Gelişmeler, Takip edecek muhabirler, Paket önerileri, Canlı yayınlar ve varsa gelen öneriler. Kayıt Weekly'nin
 * kendisi (kalem, dosya bilgisi); toplantının kararı satırın altında simgelerle.
 */
export function DosyaKarti({ ben, hafta, tarih, baslikId, liste, sira, sirali }: { ben: Kisi; hafta: HaftalikPlan; tarih: string; baslikId: string; liste: HaftalikKalem[]; sira: number; sirali: string[] }) {
  const { t } = useDil();
  const v = useVeri();
  const [form, setForm] = useState<"" | "kalem" | "pkg" | "gelisme">("");
  // Gelişmenin "PKG ekle"si: form o gelişmenin altında açılır, paket ona bağlanır.
  const [pkgGelismesi, setPkgGelismesi] = useState("");
  const kutu = useRef<HTMLDetailsElement>(null);
  const [adPenceresi, setAdPenceresi] = useState(false);
  const [ac, pencere] = useDosyaPenceresi(ben, hafta, tarih, baslikId);
  const takipAcik = !!useYz("takipMetni");
  const duzenler = haftalikDuzenler(ben, hafta);
  const ad = baslikBul(v, baslikId)?.ad;
  const son = liste[liste.length - 1]?.id;
  /*
   * Eski birleşik kalem (gelişmesi ve kendi PKG'si tek kayıt) PKG bölümünde; kendisine PKG bağlanınca gelişmelerde,
   * bağlı paketleriyle (iki yerde aynı kart olmasın).
   */
  const duzen = dosyaDuzeni(liste);
  const gruplar = duzen.gruplar.filter((g) => gelismesiAyri(g.gelisme) || !kalemPaketli(g.gelisme) || g.paketler.length);
  const bagsiz = duzen.bagsiz.filter((k) => gelismesiAyri(k) || !gruplar.some((g) => g.gelisme.id === k.id));
  // Kabul edilen paketler (PKG) önce, öneriler (PKG PROPOSAL) sonra: çıktıdaki sıra.
  const paketler = [...bagsiz.filter((k) => k.karar === "kabul"), ...bagsiz.filter((k) => k.karar !== "kabul")];
  const canliSayisi = baslikId ? gunCanlilari(hafta, tarih).filter((c) => c.baslikId === baslikId).length + gunNafizeleri(hafta, tarih).filter((n) => n.baslikId === baslikId).length : 0;
  // Kutular ayrı doldurulur, satırlar gelişmeye sürüklenip bağlanır (nextday/Kutular.tsx; Next Day'inkiyle aynı).
  const bag = haftaBagi(ben, hafta, tarih, baslikId, duzenler);
  // Ekonomi ve Spor'un dosyasında o gün teslim edilecek görevli paketler de; muhabirleri kutuda (haftaMasa.ts).
  const masa = dosyaMasasi(baslikId);
  const gorevli = dosyaGorevPaketleri(v, hafta, tarih, baslikId);
  const gorevGelisme = gorevGelismeleri(v, hafta, tarih, baslikId, gorevli);
  const muhabirler = dosyaMuhabirleri(bag, liste, gorevli);
  const adaylar = dosyaAdaylari(v, hafta, tarih, baslikId);
  const degerlendirir = duzenler && yapabilir(ben, "oneriDegerlendir");
  const adaySayisi = adaylar.dosyanin.length + adaylar.gunun.length + adaylar.digerleri.length;
  const kapat = () => {
    setForm("");
    setPkgGelismesi("");
  };
  const oneridenAl = !!baslikId && degerlendirir && (
    <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => ac("oneri")} disabled={!adaySayisi} data-dosya-oneriden-al>
      <Lightbulb size={14} /> {t("onerilerdenAl")}
      {adaySayisi > 0 && <em className="dugme-sayi">{adaySayisi}</em>}
    </button>
  );
  const kalemFormu = (gelismeId?: string) => (
    <KalemFormu
      ben={ben}
      hafta={hafta}
      tarih={tarih}
      dosya={baslikId || undefined}
      sonra={son}
      pkg={form === "pkg"}
      gelisme={form === "gelisme"}
      gelismeKalemId={gelismeId}
      kart
      oneridenAl={oneridenAl}
      kapat={kapat}
    />
  );
  const kart = (k: HaftalikKalem, pkgEkle = false) => (
    <KalemKarti
      key={k.id}
      ben={ben}
      hafta={hafta}
      kalem={k}
      satirda
      pkgEkle={
        pkgEkle && duzenler
          ? () => {
              setPkgGelismesi(k.id);
              setForm("pkg");
            }
          : undefined
      }
    />
  );
  const gelismeFormu = (k: HaftalikKalem) => form === "pkg" && pkgGelismesi === k.id && kalemFormu(k.id);

  const { yukari, asagi, tasi, cikabilir, cikar } = dosyaSirasi(t, ben, hafta, tarih, baslikId, sirali);

  const sayaclar = [
    [Newspaper, liste.length - liste.filter(kalemPaketli).length + liste.filter(gelismesiAyri).length + gorevGelisme.length, t("gelismeler")],
    [Users, muhabirler.length, t("muhabirler")],
    [Package, liste.filter((k) => kalemPaketli(k) && gundemde(k)).length + gorevli.length, t("mPaketler")],
    [Radio, canliSayisi, t("canliYayinlar")],
  ] as const;

  return (
    <>
      <details ref={kutu} className="baslik-karti dosya-grubu" {...hfYer(tarih, baslikId)} data-dosya-karti={baslikId} {...(masa && { "data-hafta-masa": masa, "data-hafta-masa-gun": tarih })}>
        <summary {...haftaSuruklenir("dosya", `${tarih}|${baslikId}`, !!baslikId && !masa && duzenler)}>
          <span className="sira">{sira + 1}</span>
          <h3>{baslikId ? <Icerik>{ad}</Icerik> : t("dosyasiz")}</h3>
          <Sayaclar sayaclar={sayaclar} ek={degerlendirir && baslikId && adaylar.dosyanin.length > 0 && <Rozet ton="vurgu">{t("yeniOneriSayisi", { n: adaylar.dosyanin.length })}</Rozet>} />
          {baslikId && duzenler && (
            <span className="sag-uc" onClick={(e) => e.preventDefault()}>
              <IslemMenusu etiket={t("baslikIslemleri")} dugmeSinifi="dugme dugme-sade dugme-ikon" ikon={<Plus size={15} />} katman>
                {/* Uzun dosyada alttaki düğme gözden kaçıyordu (kullanıcı): başlıktan da, kapalıysa kart açılarak. */}
                <button
                  type="button"
                  role="menuitem"
                  className="acilir-satir"
                  onClick={() => {
                    if (kutu.current) kutu.current.open = true;
                    setPkgGelismesi("");
                    setForm("pkg");
                  }}
                  data-dosya-pkg-ust
                >
                  <Package size={16} /> {t("dosyayaPkgEkle")}
                </button>
                {!masa && (
                  <button type="button" role="menuitem" className="acilir-satir" onClick={() => ac("kat")} data-dosya-kat>
                    <Combine size={16} /> {t("baslikaKat")}
                  </button>
                )}
                {!masa && yapabilir(ben, "baslikYonet") && (
                  <button type="button" role="menuitem" className="acilir-satir" onClick={() => setAdPenceresi(true)} data-dosya-adi-ac>
                    <Pencil size={16} /> {t("baslik")}
                  </button>
                )}
                {takipAcik && (
                  <button type="button" role="menuitem" className="acilir-satir" onClick={() => ac("son")} data-dosya-son-gelismeler>
                    <Search size={16} /> {t("yzTakipMetni")}
                  </button>
                )}
                {!masa && (
                  <>
                <button type="button" role="menuitem" className="acilir-satir telefon-satiri" disabled={!yukari} onClick={() => tasi(-1)} data-dosya-yukari>
                  <ArrowUp size={16} /> {t("yukariTasi")}
                </button>
                <button type="button" role="menuitem" className="acilir-satir telefon-satiri" disabled={!asagi} onClick={() => tasi(1)} data-dosya-asagi>
                  <ArrowDown size={16} /> {t("asagiTasi")}
                </button>
                <button type="button" role="menuitem" className="acilir-satir telefon-satiri kotu-yazi" onClick={cikar} data-dosya-cikar>
                  <Trash2 size={16} /> {t("plandanCikar")}
                </button>
                  </>
                )}
              </IslemMenusu>
              <DosyaPaylas hafta={hafta} tarih={tarih} baslikId={baslikId} />
              {!masa && <span className="telefonda-gizli baslik-sira-dugmeleri">
                <IkonDugme ikon={<ArrowUp size={15} />} etiket={t("yukariTasi")} onClick={() => tasi(-1)} />
                <IkonDugme ikon={<ArrowDown size={15} />} etiket={t("asagiTasi")} onClick={() => tasi(1)} />
                <IkonDugme ikon={<Trash2 size={15} />} etiket={cikabilir ? t("plandanCikar") : t("paketliBaslikCikmaz")} onClick={cikar} />
              </span>}
            </span>
          )}
        </summary>

        <div className="baslik-govde">
          <section className={`alt-alan${baslikId ? "" : " alt-alan-genis"}`} data-dosya-gelismeler>
            <h4>
              <Newspaper size={14} /> {t("gelismeler")}
            </h4>
            {!gruplar.length && !gorevGelisme.length && !form && <p className="bos-kucuk">{t("gelismeYok")}</p>}
            {gruplar.map(({ gelisme, paketler: altinda }) => (
              <div key={gelisme.id} className="gelisme-grubu" data-hf-gelisme-grubu={gelisme.id} {...(!kalemPaketli(gelisme) && { "data-bag-gelisme": gelisme.id })}>
                {gelismesiAyri(gelisme) ? (
                  <GelismeYuzu
                    g={{ yer: yerOlay(gelisme.yer, gelisme.baslik), metin: gelisme.metin, vurgu: gelisme.vurgu }}
                    duzenler={duzenler && !kalemKilitli(hafta, gelisme)}
                    kaydet={(x) => kalemGelismesiYaz(ben, hafta, gelisme, x)}
                    veri={{ "data-gelisme-yuzu": gelisme.id }}
                    ek={
                      <>
                        <OneriyiAc oneriId={gelisme.oneriId} kisa />
                        {duzenler && !kalemKilitli(hafta, gelisme) && (
                          <span data-gelisme-pkg-ekle={gelisme.id}>
                            <IkonDugme
                              ikon={<Package size={15} />}
                              etiket={t("gelismeyePkgEkle")}
                              onClick={() => {
                                setPkgGelismesi(gelisme.id);
                                setForm("pkg");
                              }}
                            />
                          </span>
                        )}
                      </>
                    }
                  />
                ) : (
                  kart(gelisme, !!baslikId)
                )}
                {(altinda.length > 0 || pkgGelismesi === gelisme.id) && (
                  <div className="gelisme-alti">
                    {altinda.map((x) => (
                      <div key={x.id} data-hf-gelisme-pkg={gelisme.id}>
                        {kart(x)}
                      </div>
                    ))}
                    {gelismeFormu(gelisme)}
                  </div>
                )}
              </div>
            ))}
            {gorevGelisme.map((g) => (
              <MasaGelismeKaydi key={g.paket.id} g={g} hafta={hafta} duzenler={duzenler} />
            ))}
            {baslikId && <GunCanliNafize h={hafta} tarih={tarih} klasik dosya={baslikId} />}
            {duzenler &&
              (form === "gelisme" || form === "kalem" ? (
                kalemFormu()
              ) : (
                <>
                  <div className="ara-ust-2 ekle-yanyana">
                    <span data-dosya-gelisme-ekle>
                      <EkleDugmesi metin={t("gelismeEkle")} onClick={() => setForm(baslikId ? "gelisme" : "kalem")} />
                    </span>
                    {oneridenAl}
                  </div>
                </>
              ))}
            {/* Telefonda tek satırlık hızlı gelişme, Next Day'deki gibi. */}
            {duzenler && (
              <HizliGelisme iz={baslikId} ekle={(yer, govde) => !!kalemKaydet(ben, hafta.id, { tarih, baslikId: baslikId || undefined, yer, metin: govde, tur: "haber", bicimler: [], muhabirler: [] }, son)} />
            )}
          </section>

          {baslikId && <DosyaMuhabirleri ben={ben} hafta={hafta} tarih={tarih} baslikId={baslikId} muhabirler={muhabirler} konu={ad ?? ""} bag={bag} />}

          <section className={`alt-alan${baslikId ? "" : " alt-alan-genis"}`} data-dosya-paketler>
            <h4>
              <Package size={14} /> {t("paketOnerileri")} (PKG)
            </h4>
            {!paketler.length && !gorevli.length && form !== "pkg" && <p className="bos-kucuk">{t("paketOnerisiYok")}</p>}
            {paketler.map((k) => (
              <div key={k.id}>
                {/* Kendi gelişmesi olan eski kalem de başka paket alır; bağlanınca gelişmelere geçer. */}
                {kart(k, !gelismesiAyri(k) && !!baslikId && duzen.gruplar.some((g) => g.gelisme.id === k.id))}
                {!gelismesiAyri(k) && gelismeFormu(k)}
              </div>
            ))}
            {gorevli.map((p) => (
              <MasaPaketKaydi key={p.id} p={p} hafta={duzenler ? hafta : undefined} />
            ))}
            {duzenler &&
              (form === "pkg" && !pkgGelismesi ? (
                kalemFormu()
              ) : (
                <div className="ara-ust-2" data-dosya-pkg-ekle>
                  <EkleDugmesi
                    metin={t("paketOnerisiEkle")}
                    onClick={() => {
                      setPkgGelismesi("");
                      setForm("pkg");
                    }}
                  />
                </div>
              ))}
          </section>

          {baslikId && (
            <section className="alt-alan" data-dosya-canlilar data-bag-kutu="canli">
              <h4>
                <Radio size={14} /> {t("canliYayinlar")}
              </h4>
              <DosyaCanlilari ben={ben} h={hafta} tarih={tarih} baslikId={baslikId} duzenler={duzenler} nafizeAc={() => ac("nafize")} bag={bag} />
              <ProgramKutusu bag={bag} />
            </section>
          )}

          {baslikId && degerlendirir && adaylar.dosyanin.length > 0 && (
            <section className="alt-alan alt-alan-genis" data-dosya-gelen>
              <h4>
                <Lightbulb size={14} /> {t("buBasligaGelenOneriler")}
              </h4>
              <DosyaGelenOneriler ben={ben} hafta={hafta} tarih={tarih} baslikId={baslikId} oneriler={adaylar.dosyanin} />
            </section>
          )}
        </div>
      </details>
      {/* Pencereler kartın dışında: kapalı <details> içindekini göstermiyor. */}
      {pencere}
      {adPenceresi && <BaslikAdiPenceresi ben={ben} pb={{ id: baslikId, baslikId, muhabirler: [] }} kapat={() => setAdPenceresi(false)} />}
    </>
  );
}

/* Sıfır sayaç çizilmez; adı ipucunda ve ekran okuyucuda (Next Day'deki gibi). */
function Sayaclar({ sayaclar, ek }: { sayaclar: readonly (readonly [typeof Users, number, string])[]; ek?: ReactNode }) {
  return (
    <span className="sayimlar">
      {sayaclar
        .filter(([, n]) => n > 0)
        .map(([Ikon, n, ad]) => (
          <span key={ad} title={ad} aria-label={`${ad}: ${n}`}>
            <Ikon size={12} aria-hidden="true" /> {n}
          </span>
        ))}
      {ek}
    </span>
  );
}

/* Günün özel yayını aynı kartla; salt okunur, düzenlemesi yayının sayfasında. */
export function OzelYayinKarti({ ad, id, children }: { ad: string; id: string; children: ReactNode }) {
  const { t } = useDil();
  return (
    <details className="baslik-karti dosya-grubu" data-gun-ozel-kutu={id}>
      <summary>
        <span className="sira">
          <Tv size={14} aria-hidden="true" />
        </span>
        <h3>
          <Icerik>{ad}</Icerik>
        </h3>
        <span className="sag-uc" onClick={(e) => e.preventDefault()}>
          <IkonDugme ikon={<Tv size={15} />} etiket={t("ozelYayiniAc")} onClick={() => (location.hash = `#/ozel/${id}`)} />
        </span>
      </summary>
      <div className="baslik-govde">
        <section className="alt-alan alt-alan-genis">{children}</section>
      </div>
    </details>
  );
}
