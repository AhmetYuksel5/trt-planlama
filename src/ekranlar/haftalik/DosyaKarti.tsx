import { ArrowDown, ArrowUp, Combine, Lightbulb, Newspaper, Package, Pencil, Plus, Radio, Search, StickyNote, Trash2, Tv, Users, X } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { IslemMenusu } from "../../bilesenler/IslemMenusu";
import { KisiCipi } from "../../bilesenler/KisiCipi";
import { Avatar, Icerik, LiveKutusu, Pencere, Rozet, bildir, icerikAlani } from "../../bilesenler/Parcalar";
import { PaylasMenusu } from "../../bilesenler/Paylas";
import { SaatGirdisi } from "../../bilesenler/TarihSaat";
import { dosyaDuzeni, kalemPaketli } from "../../bilesenler/Haftalik";
import { useDil } from "../../dil";
import { TBC, kisiAr, satir, sehirAr } from "../../etiketler";
import { dosyaSurukle, haftaDosyaCikar, haftaDosyaCikarilabilir, haftaDosyaMuhabiri, haftaDosyasi, haftaDosyasiDegistir, haftaDosyasiKilitli, kalemKaydet } from "../../eylemler";
import { gundemde } from "../../haftalik";
import { vardiyaYaz } from "../../tarih";
import { useYeniTasarim } from "../../tasarimSecimi";
import { baslikBul, kisiBul, useVeri, type HaftalikKalem, type HaftalikPlan, type Kisi, type PlanMuhabiri } from "../../veri";
import { haftalikDuzenler, yapabilir } from "../../yetki";
import { useYz } from "../../yz";
import { HizliGelisme, MuhabirNotuFormu } from "../nextday/BaslikKarti";
import { EkleDugmesi, IkonDugme } from "../nextday/Bolumler";
import { MuhabirSecici, TBC_SECIMI } from "../nextday/Formlar";
import { BaslikAdiPenceresi } from "../nextday/SatirIslemleri";
import { BagEtiketi, BaglaDugmesi, ProgramKutusu, TeamsKutusu, haftaBagi, type BagDuzeni } from "../nextday/Kutular";
import { DosyaGelenOneriler, dosyaAdaylari, useDosyaPenceresi } from "./Dosya";
import { DosyaCanlilari, GunCanliNafize, gunCanlilari, gunNafizeleri } from "./CanliNafize";
import { haftaSuruklenir, hfYer } from "./haftaSurukle";
import { KalemFormu, KalemKarti } from "./Kalem";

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
  const gruplar = duzen.gruplar.filter((g) => !kalemPaketli(g.gelisme) || g.paketler.length);
  const bagsiz = duzen.bagsiz.filter((k) => !gruplar.some((g) => g.gelisme.id === k.id));
  // Kabul edilen paketler (PKG) önce, öneriler (PKG PROPOSAL) sonra: çıktıdaki sıra.
  const paketler = [...bagsiz.filter((k) => k.karar === "kabul"), ...bagsiz.filter((k) => k.karar !== "kabul")];
  const canliSayisi = baslikId ? gunCanlilari(hafta, tarih).filter((c) => c.baslikId === baslikId).length + gunNafizeleri(hafta, tarih).filter((n) => n.baslikId === baslikId).length : 0;
  // Kutular ayrı doldurulur, satırlar gelişmeye sürüklenip bağlanır (nextday/Kutular.tsx; Next Day'inkiyle aynı).
  const bag = haftaBagi(ben, hafta, tarih, baslikId, duzenler);
  const muhabirler = dosyaMuhabirleri(bag, liste);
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

  // Sıra dosyanın o gün ilk geçtiği kalemden; kalemsiz dosya (yalnız muhabir ya da canlı) sıralanmaz.
  const yer = sirali.indexOf(baslikId);
  const tasi = (yon: -1 | 1) => {
    const komsu = sirali[yer + yon];
    if (yer < 0 || !komsu) return;
    if (yon < 0) dosyaSurukle(ben, hafta.id, { tarih, baslikId }, { tarih, onceBaslikId: komsu });
    else dosyaSurukle(ben, hafta.id, { tarih, baslikId: komsu }, { tarih, onceBaslikId: baslikId });
  };
  const yukari = yer > 0;
  const asagi = yer >= 0 && yer < sirali.length - 1;
  const cikabilir = haftaDosyaCikarilabilir(hafta, tarih, baslikId);
  const cikar = () => {
    if (!cikabilir) return bildir(t("paketliBaslikCikmaz"));
    if (confirm(t("baslikCikarilsinMi"))) haftaDosyaCikar(ben, hafta.id, tarih, baslikId);
  };

  const sayaclar = [
    [Newspaper, liste.length - liste.filter(kalemPaketli).length, t("gelismeler")],
    [Users, muhabirler.length, t("muhabirler")],
    [Package, liste.filter((k) => kalemPaketli(k) && gundemde(k)).length, t("mPaketler")],
    [Radio, canliSayisi, t("canliYayinlar")],
  ] as const;

  return (
    <>
      <details ref={kutu} className="baslik-karti dosya-grubu" {...hfYer(tarih, baslikId)} data-dosya-karti={baslikId}>
        <summary {...haftaSuruklenir("dosya", `${tarih}|${baslikId}`, !!baslikId && duzenler)}>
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
                <button type="button" role="menuitem" className="acilir-satir" onClick={() => ac("kat")} data-dosya-kat>
                  <Combine size={16} /> {t("baslikaKat")}
                </button>
                {yapabilir(ben, "baslikYonet") && (
                  <button type="button" role="menuitem" className="acilir-satir" onClick={() => setAdPenceresi(true)} data-dosya-adi-ac>
                    <Pencil size={16} /> {t("baslik")}
                  </button>
                )}
                {takipAcik && (
                  <button type="button" role="menuitem" className="acilir-satir" onClick={() => ac("son")} data-dosya-son-gelismeler>
                    <Search size={16} /> {t("yzTakipMetni")}
                  </button>
                )}
                <button type="button" role="menuitem" className="acilir-satir telefon-satiri" disabled={!yukari} onClick={() => tasi(-1)} data-dosya-yukari>
                  <ArrowUp size={16} /> {t("yukariTasi")}
                </button>
                <button type="button" role="menuitem" className="acilir-satir telefon-satiri" disabled={!asagi} onClick={() => tasi(1)} data-dosya-asagi>
                  <ArrowDown size={16} /> {t("asagiTasi")}
                </button>
                <button type="button" role="menuitem" className="acilir-satir telefon-satiri kotu-yazi" onClick={cikar} data-dosya-cikar>
                  <Trash2 size={16} /> {t("plandanCikar")}
                </button>
              </IslemMenusu>
              <PaylasMenusu
                dugmeSinifi="dugme dugme-sade dugme-ikon"
                dosyaAdi="dosya"
                icerik={{
                  baslik: ad ?? "",
                  satirlar: liste
                    .filter(gundemde)
                    .flatMap((k) => [k.metin.trim() && [k.yer, k.metin].filter(Boolean).join(" / "), k.paketBasligi && `PKG: ${k.paketBasligi}`])
                    .filter((x): x is string => !!x)
                    .concat(
                      gunCanlilari(hafta, tarih)
                        .filter((c) => c.baslikId === baslikId)
                        .map((c) => `LIVE: ${[c.konu, c.yer, c.saat && `${c.saat} GMT`].filter(Boolean).join(" · ")}`),
                    ),
                }}
              />
              <span className="telefonda-gizli baslik-sira-dugmeleri">
                <IkonDugme ikon={<ArrowUp size={15} />} etiket={t("yukariTasi")} onClick={() => tasi(-1)} />
                <IkonDugme ikon={<ArrowDown size={15} />} etiket={t("asagiTasi")} onClick={() => tasi(1)} />
                <IkonDugme ikon={<Trash2 size={15} />} etiket={cikabilir ? t("plandanCikar") : t("paketliBaslikCikmaz")} onClick={cikar} />
              </span>
            </span>
          )}
        </summary>

        <div className="baslik-govde">
          <section className={`alt-alan${baslikId ? "" : " alt-alan-genis"}`} data-dosya-gelismeler>
            <h4>
              <Newspaper size={14} /> {t("gelismeler")}
            </h4>
            {!gruplar.length && !form && <p className="bos-kucuk">{t("gelismeYok")}</p>}
            {gruplar.map(({ gelisme, paketler: altinda }) => (
              <div key={gelisme.id} className="gelisme-grubu" data-hf-gelisme-grubu={gelisme.id} {...(!kalemPaketli(gelisme) && { "data-bag-gelisme": gelisme.id })}>
                {kart(gelisme, !!baslikId)}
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
            {!paketler.length && form !== "pkg" && <p className="bos-kucuk">{t("paketOnerisiYok")}</p>}
            {paketler.map((k) => (
              <div key={k.id}>
                {/* Kendi gelişmesi olan eski kalem de başka paket alır; bağlanınca gelişmelere geçer. */}
                {kart(k, !!baslikId && duzen.gruplar.some((g) => g.gelisme.id === k.id))}
                {gelismeFormu(k)}
              </div>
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

type SatirMuhabiri = PlanMuhabiri & { kalemden?: true };
/*
 * Dosyanın kutusundaki muhabirler (gelişmeye bağlananlar da, etiketiyle), sonra paketlerine eklenenler (kullanıcı:
 * başlıkta kim varsa orada yazılır), aynı kişi bir kez.
 */
const dosyaMuhabirleri = (bag: BagDuzeni, liste: HaftalikKalem[]): SatirMuhabiri[] => {
  if (!bag.kutu) return [];
  const kendi = bag.kutu.muhabirler;
  const kalemden = [...new Set(liste.filter((k) => gundemde(k) && k.karar !== "ret" && kalemPaketli(k)).flatMap((k) => k.muhabirler))].filter((id) => !kendi.some((m) => m.kisiId === id));
  return [...kendi, ...kalemden.map((kisiId) => ({ kisiId, kalemden: true as const }))];
};

function DosyaMuhabirleri({ ben, hafta, tarih, baslikId, muhabirler, konu, bag }: { bag: BagDuzeni; ben: Kisi; hafta: HaftalikPlan; tarih: string; baslikId: string; muhabirler: SatirMuhabiri[]; konu: string }) {
  const { t } = useDil();
  const v = useVeri();
  const yeni = useYeniTasarim();
  const [ekle, setEkle] = useState(false);
  const [notKisi, setNotKisi] = useState<string | null>(null);
  const x = haftaDosyasi(hafta, tarih, baslikId);
  // Next Day'e geçmiş dosyanın bilgisi kilitli: değişiklik oraya gitmezdi.
  const icerik = haftalikDuzenler(ben, hafta) && !haftaDosyasiKilitli(hafta, tarih, baslikId);
  const yaz = (m: PlanMuhabiri, g: Partial<Pick<PlanMuhabiri, "yer" | "saat" | "not">>) => haftaDosyaMuhabiri(ben, hafta.id, tarih, baslikId, m.kisiId, { yer: m.yer, saat: m.saat, not: m.not, ...g });
  const degis = (f: Parameters<typeof haftaDosyasiDegistir>[4]) => haftaDosyasiDegistir(ben, hafta.id, tarih, baslikId, f);
  return (
    <section className="alt-alan" data-dosya-bilgisi={baslikId} data-bag-kutu="muhabir">
      <h4 data-dosya-muhabir-unvani>
        <Users size={14} /> {t("takipEdenMuhabirler")}
      </h4>
      <div className="cipler">
        {muhabirler.map((m) => {
          const k = kisiBul(v, m.kisiId);
          const duzenlenir = icerik && !m.kalemden;
          const bagi = bag.gelismeler.filter((g) => g.muhabirler.some((x) => x.kisiId === m.kisiId)).map((g) => g.id);
          return (
            <span key={m.kisiId} className="cip" data-dosya-muhabir={m.kisiId} {...(m.kalemden ? {} : bag.sur("muhabir", m.kisiId, undefined, true))}>
              {yeni && k ? <KisiCipi ben={ben} kisi={k} konu={konu} sade /> : <Avatar kisi={k} boy="kucuk" />}
              <Icerik>{satir(m.yer || sehirAr(k?.sehir), kisiAr(k) || "?")}</Icerik>
              {duzenlenir ? (
                <>
                  <input
                    key={m.yer ?? ""}
                    className="girdi muhabir-yer-girdi"
                    {...icerikAlani}
                    defaultValue={m.yer ?? ""}
                    placeholder={sehirAr(k?.sehir)}
                    title={t("yer")}
                    aria-label={t("yer")}
                    data-dosya-muhabir-yer
                    onBlur={(e) => e.target.value.trim() !== (m.yer ?? "") && yaz(m, { yer: e.target.value })}
                  />
                  <SaatGirdisi className="girdi vardiya-girdi" value={m.saat ?? ""} title={t("canliSaati")} aria-label={t("canliSaati")} onChange={(e) => yaz(m, { saat: e.target.value })} />
                  <BagEtiketi bag={bag} idler={bagi} />
                  <BaglaDugmesi bag={bag} tur="muhabir" id={m.kisiId} ad={kisiAr(k)} idler={bagi} />
                  <button onClick={() => setNotKisi(m.kisiId)} aria-label={t("muhabireNot")} title={m.not ? `${t("muhabireNot")}: ${m.not}` : t("muhabireNot")} data-dosya-muhabir-not={m.not ? "dolu" : "bos"}>
                    <StickyNote size={13} fill={m.not ? "currentColor" : "none"} />
                  </button>
                  <button onClick={() => haftaDosyaMuhabiri(ben, hafta.id, tarih, baslikId, m.kisiId, null)} aria-label={t("cikar")} title={t("cikar")}>
                    <X size={13} />
                  </button>
                </>
              ) : (
                <>
                  {m.saat && <Rozet>{vardiyaYaz(m.saat)}</Rozet>}
                  <BagEtiketi bag={bag} idler={bagi} />
                </>
              )}
            </span>
          );
        })}
      </div>
      {!muhabirler.length &&
        (x.muhabirTbc ? (
          <Rozet ton="uyari" title={t("tbcAdi")}>
            {TBC}
          </Rozet>
        ) : (
          <p className="bos-kucuk">{t("muhabirAtanmadi")}</p>
        ))}
      {x.live && !icerik && (
        <Rozet ton="vurgu" title={t("liveAdi")}>
          LIVE
        </Rozet>
      )}
      {icerik &&
        (ekle ? (
          <div className="form ara-ust-2">
            <MuhabirSecici
              tbc={!muhabirler.length}
              deger={x.muhabirTbc ? TBC_SECIMI : ""}
              degistir={(id) => {
                if (id === TBC_SECIMI || !id) degis((y) => ({ ...y, muhabirTbc: id ? true : undefined }));
                else haftaDosyaMuhabiri(ben, hafta.id, tarih, baslikId, id, {});
                setEkle(false);
              }}
            />
          </div>
        ) : (
          <div className="ara-ust-2 muhabir-eylem" data-dosya-muhabir-ac>
            <EkleDugmesi metin={t("muhabirAta")} onClick={() => setEkle(true)} />
            <LiveKutusu secili={!!x.live} degistir={(b) => degis((y) => ({ ...y, live: b ? true : undefined }))} />
          </div>
        ))}
      <TeamsKutusu bag={bag} />
      {notKisi && (
        <Pencere baslik={t("muhabireNot")} alt={kisiAr(kisiBul(v, notKisi))} kapat={() => setNotKisi(null)}>
          <MuhabirNotuFormu
            ilk={muhabirler.find((m) => m.kisiId === notKisi)?.not ?? ""}
            kaydet={(not) => {
              const m = muhabirler.find((y) => y.kisiId === notKisi);
              if (m) yaz(m, { not });
              setNotKisi(null);
            }}
            kapat={() => setNotKisi(null)}
          />
        </Pencere>
      )}
    </section>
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
