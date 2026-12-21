import { youtubeMu } from "../vitrin";
import { ciktiDili } from "../ornekDili";
import { MetinKutusu, OkumaSuresi } from "./MetinKutusu";
import { useGonderimBildirimi } from "./MuhabirDurumSeridi";
import { CircleCheck, Copy, Lock, Mail, Plus, Send, Undo2 } from "lucide-react";
import { HarekeliAlan, HarekeliMetin } from "./Hareke";
import { Fragment, useEffect, useRef, useState } from "react";
import { useMetinTaslagi } from "./metinTaslagi";
import { sozcukFarki } from "../metinFarki";
import { parcalarHazir } from "../akis";
import { gecenSure, metin as dilMetni, useDil, type Anahtar } from "../dil";
import { adimIlerle, parcaBirak, parcaDuzelt, parcaGonder, parcaIade, parcaSonHal, parcaUstlen } from "../eylemler";
import { getir, kisiBul, useVeri, type Durum, type Kisi, type MetinParcasi, type Paket, type ParcaTuru } from "../veri";
import { baskasiUstlendi, parcaDevralabilir, ustlenenKisi, ustlenmeYenilenmeli } from "../parcaUstlenme";
import { parcaYapabilir } from "../yetki";
import { birimAdi } from "../yapi";
import { parcaTuru } from "../paketMetni";
import { PARCA_ADI, eksikParcalar } from "../uretim";
import { Icerik, Kart, NotKutu, Rozet, bildir, icerikAlani } from "./Parcalar";

const ASAMA_ROZETI: Record<MetinParcasi["asama"], [Anahtar, string]> = {
  muhabir: ["pa_muhabir", "uyari"],
  newsdesk: ["pa_newsdesk", ""],
  dil: ["pa_dil", ""],
  tamam: ["pa_tamam", "iyi"],
};

/* Balonla yürüyen pakette editoryal kontrol ve dil denetimi seçilen masada: rozet aşamayı ve masayı söyler. */
const rozetAdi = (t: ReturnType<typeof useDil>["t"], paket: Paket, asama: MetinParcasi["asama"], ad: Anahtar) =>
  paket.uretim && (asama === "newsdesk" || asama === "dil")
    ? `${t(asama === "newsdesk" ? "urEditoryal" : "urDil")} · ${birimAdi(asama === "newsdesk" ? paket.uretim.yol.editoryal : paket.uretim.yol.dil)}`
    : t(ad);

/*
 * Parçalı metin durağı: parçaların hepsi herkese görünür (kayıtlı süreç);
 * düğme yalnız parçanın sırası gelen elde. Muhabir parça ekler ve iade
 * edileni yeniden gönderir; bütün parçalar Script Editor'den dönünce video
 * bağlantısını gönderir.
 */
export function ParcaliMetin({ ben, paket }: { ben: Kisi; paket: Paket }) {
  const { t } = useDil();
  const parcalar = paket.parcalar ?? [];
  const muhabir = parcaYapabilir(ben, paket, "muhabir");
  const [yeni, setYeni] = useState(false);
  const [video, setVideo] = useState(paket.video ?? "");
  const hazir = parcalarHazir(paket);
  const gonderildi = useGonderimBildirimi();
  return (
    <Kart baslik={t("parcalar")}>
      <div className="form" data-parcali-metin>
        {paket.videoIade && muhabir && <NotKutu>{paket.videoIade}</NotKutu>}
        {parcalar.map((x) => (
          <ParcaSatiri key={x.id} ben={ben} paket={paket} parca={x} />
        ))}
        {/* Balonda seçilip henüz gelmeyen parçalar: metin bunlar gelmeden bitmiş sayılmıyor. */}
        {eksikParcalar(paket).map((x) => (
          <div key={x} className="parca-bekleniyor sonuk-yazi" data-parca-bekleniyor={x}>
            {t("parcaBekleniyor", { ad: t(PARCA_ADI[x]) })}
          </div>
        ))}
        {muhabir && (yeni ? <ParcaFormu ben={ben} paket={paket} kapat={() => setYeni(false)} /> : (
          <div className="dugmeler">
            <button className="dugme dugme-ikincil" onClick={() => setYeni(true)} data-parca-ekle>
              <Plus size={15} /> {t("parcaEkle")}
            </button>
          </div>
        ))}
        {muhabir && (
          <>
            <label>
              {t("videoBaglantisi")}
              <input value={video} onChange={(e) => setVideo(e.target.value)} placeholder="https://" dir="ltr" disabled={!hazir} data-parca-video />
            </label>
            {!hazir && <small className="sonuk-yazi">{t("videoParcaBekliyor")}</small>}
            {youtubeMu(video) && <small className="kotu-yazi" data-video-youtube>{t("videoYoutubeOlmaz")}</small>}
            <div className="form-alt">
              <button className="dugme" disabled={!hazir || !video.trim() || youtubeMu(video)} data-parca-video-gonder onClick={() => confirm(t("eminMisin")) && adimIlerle(ben, paket.id, { video }) && bildir(gonderildi(paket.id))}>
                {t("videoyuGonder")}
              </button>
            </div>
          </>
        )}
      </div>
    </Kart>
  );
}

/*
 * Parçanın satırı: paket sayfasındaki metin kutusunda ve dil denetmeninin
 * sayfasında aynısı (iki ayrı kod ayrışıyordu). Editörün ve dil denetmeninin
 * adımında onay sorulmaz: düzeltip geçirmek her gün onlarca kez yapılıyor.
 */
export function ParcaSatiri({ ben, paket, parca }: { ben: Kisi; paket: Paket; parca: MetinParcasi }) {
  const { t, ad: kisiAdi } = useDil();
  const v = useVeri();
  const [metin, setMetin, taslakSil] = useMetinTaslagi(`${paket.id}:${parca.id}:${parca.asama}`, parca.metin);
  const [iade, setIade] = useState<string | null>(null);
  const [duzen, setDuzen] = useState(false);
  // Onaylarken muhabire isteğe bağlı kısa not (kullanıcı): onayın hareketiyle muhabire gider.
  const [not, setNot] = useState("");
  const [cakisma, setCakisma] = useState<{ kisiId?: string; metin: string } | null>(null);
  const [ad, rozet] = ASAMA_ROZETI[parca.asama];
  const denetim = parca.asama === "newsdesk" || parca.asama === "dil";
  const yetkili = parca.asama !== "tamam" && parcaYapabilir(ben, paket, parca.asama);
  /*
   * Üstlenme (parcaUstlenme.ts): başkası düzeltiyorsa alan kapalı, yalnız "X düzeltiyor"; süresi
   * dolunca kendiliğinden açılsın diye yarım dakikada bir yeniden bakılır.
   */
  const tutan = denetim ? baskasiUstlendi(parca, ben) : undefined;
  const bende = denetim && ustlenenKisi(parca) === ben.id;
  const elde = yetkili && !tutan;
  const [, setTik] = useState(0);
  useEffect(() => {
    if (!tutan) return;
    const i = setInterval(() => setTik((x) => x + 1), 30_000);
    return () => clearInterval(i);
  }, [tutan]);
  /*
   * Açılıştaki metin (çakışma denetimi): gönderirken parça bu metinden değişmişse yazılmaz. Aşama
   * değişince yeni aşamanın metni; o arada kişinin gönderilmemiş yazısı varsa ve aşamayı başkası
   * geçirdiyse kaybolmasın diye çakışma satırı açılır.
   */
  const acilis = useRef({ asama: parca.asama, metin: parca.metin, yazi: metin });
  useEffect(() => {
    const o = acilis.current;
    if (o.asama !== parca.asama) {
      const yazdi = (o.asama === "newsdesk" || o.asama === "dil") && o.yazi.trim() && o.yazi !== o.metin;
      const kim = sonDegistiren(getir(), paket.id, parca.ad);
      if (yazdi && kim && kim !== ben.id) setCakisma({ kisiId: kim, metin: o.yazi });
      acilis.current = { asama: parca.asama, metin: parca.metin, yazi: metin };
    } else acilis.current.yazi = metin;
  });
  const yaz = (s: string) => {
    setMetin(s);
    if (denetim && yetkili && ustlenmeYenilenmeli(parca, ben)) parcaUstlen(ben, paket.id, parca.id);
  };
  /* Gönderim reddedildiyse nedeni: parça o arada değiştiyse kim değiştirdi, metin panoya. */
  const reddedildi = (yazi: string) => {
    const g = getir().paketler.find((x) => x.id === paket.id)?.parcalar?.find((x) => x.id === parca.id);
    if (!g || (g.asama === parca.asama && g.metin === acilis.current.metin && !baskasiUstlendi(g, ben))) return;
    setCakisma({ kisiId: baskasiUstlendi(g, ben) ?? sonDegistiren(getir(), paket.id, parca.ad), metin: yazi });
    void navigator.clipboard?.writeText(yazi).catch(() => undefined);
  };
  const beklenen = acilis.current.metin;
  if (duzen) return <ParcaFormu ben={ben} paket={paket} parca={parca} kapat={() => setDuzen(false)} />;
  return (
    <div className="form-kutu form" data-parca={parca.ad} data-parca-asama={parca.asama}>
      <div className="kayit-bas">
        <b>
          <Icerik>{parca.ad}</Icerik>
        </b>
        <Rozet ton={rozet || undefined}>{rozetAdi(t, paket, parca.asama, ad)}</Rozet>
        {/* Postayla gelen ya da kontrolü postayla geçen parça (kullanıcı: otomatik olduğu belli olsun). */}
        {parca.posta && (
          <Rozet>
            <span data-parca-posta={parca.posta.gecti ? "gecti" : "geldi"} title={t("akPostaIleNot")}>
              <Mail size={12} aria-hidden="true" /> {t(parca.posta.gecti ? "akPostaGecti" : "akPostaParca")}
            </span>
          </Rozet>
        )}
      </div>
      {parca.iade && parca.asama === "muhabir" && <NotKutu>{parca.iade}</NotKutu>}
      {parca.not && parca.asama !== "muhabir" && (
        <small className="sonuk-yazi" dir="auto" data-parca-onay-notu>
          {parca.not}
        </small>
      )}
      {cakisma && (
        <NotKutu ton="uyari" ikon={<Copy size={16} />}>
          <span data-parca-cakisma>
            {t(cakisma.kisiId ? "puCakisma" : "puCakismaKimsiz", { kisi: kisiAdi(kisiBul(v, cakisma.kisiId)) })}{" "}
            <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => void navigator.clipboard?.writeText(cakisma.metin).then(() => bildir(t("bKopyalandi")), () => undefined)} data-parca-cakisma-kopyala>
              {t("puKopyala")}
            </button>{" "}
            <button type="button" className="dugme dugme-sade dugme-kucuk" onClick={() => setCakisma(null)}>
              {t("kapat")}
            </button>
          </span>
        </NotKutu>
      )}
      {tutan && yetkili && (
        <NotKutu ikon={<Lock size={16} />}>
          <span data-parca-ustlenen={tutan}>
            {t("puDuzeltiyor", { kisi: kisiAdi(kisiBul(v, tutan)), sure: gecenSure(parca.ustlenen!.zaman) })}
            {parcaDevralabilir(ben) && (
              <>
                {" "}
                <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => confirm(t("puDevralOnay", { kisi: kisiAdi(kisiBul(v, tutan)) })) && parcaUstlen(ben, paket.id, parca.id, true)} data-parca-devral>
                  {t("puDevral")}
                </button>
              </>
            )}
          </span>
        </NotKutu>
      )}
      {bende && elde && (
        <small className="sonuk-yazi" data-parca-bende>
          {t("puSende")} ·{" "}
          <button type="button" className="bag-dugme" onClick={() => parcaBirak(ben, paket.id, parca.id)} data-parca-birak>
            {t("puBirak")}
          </button>
        </small>
      )}
      {/* Düzelten kişi yazarken fark ayrı, katlanır; okuyanda (muhabir dahil) tek kutuda Temiz / Değişiklikler. */}
      {elde && parca.asama !== "muhabir" && parca.ilk && parca.ilk !== parca.metin && <ParcaFarki eski={parca.ilk} yeni={parca.metin} />}
      {elde && parca.asama !== "muhabir" ? (
        <div className="metin-kutu-sar">
          <HarekeliAlan {...icerikAlani} className="dd-alan" rows={6} value={metin} onChange={(e) => yaz(e.target.value)} aria-label={parca.ad} data-parca-alan />
          <OkumaSuresi metin={metin} />
        </div>
      ) : (
        <DuzeltilmisMetin parca={parca} />
      )}
      {elde && parca.asama === "muhabir" && (
        <div className="form-alt">
          <button className="dugme" onClick={() => setDuzen(true)} data-parca-duzenle>
            {t("duzenle")}
          </button>
        </div>
      )}
      {elde && (parca.asama === "newsdesk" || parca.asama === "dil") && iade === null && (
        <input dir="auto" value={not} onChange={(e) => setNot(e.target.value)} placeholder={t("pmMuhabireNot")} aria-label={t("pmMuhabireNot")} maxLength={200} data-parca-not />
      )}
      {elde && parca.asama === "newsdesk" && iade === null && (
        <div className="form-alt">
          <button className="dugme dugme-kotu" onClick={() => (setIade(""), ustlenmeYenilenmeli(parca, ben) && parcaUstlen(ben, paket.id, parca.id))} data-parca-iade>
            <Undo2 size={15} /> {t("parcaIadeEt")}
          </button>
          <button className="dugme dugme-iyi" disabled={!metin.trim()} onClick={() => (parcaDuzelt(ben, paket.id, parca.id, metin, not, beklenen) ? (taslakSil(), setNot(""), bildir(t("bAdimTamam"))) : reddedildi(metin))} data-parca-ilerlet>
            <CircleCheck size={15} /> {t("parcaDuzeltGonder")}
          </button>
        </div>
      )}
      {elde && parca.asama === "dil" && (
        <div className="form-alt">
          <button className="dugme dugme-iyi" disabled={!metin.trim()} onClick={() => (parcaSonHal(ben, paket.id, parca.id, metin, not, beklenen) ? (taslakSil(), setNot(""), bildir(t("ddGonderildi"))) : reddedildi(metin))} data-parca-ilerlet data-dd-gonder>
            <Send size={15} className="yon" /> {t("ddGonder")}
          </button>
        </div>
      )}
      {iade !== null && (
        <>
          <label>
            {t("parcaIadeGerekcesi")}
            <textarea dir="auto" value={iade} onChange={(e) => setIade(e.target.value)} autoFocus data-parca-iade-gerekce />
          </label>
          <div className="form-alt">
            <button className="dugme dugme-ikincil" onClick={() => setIade(null)}>
              {t("iptal")}
            </button>
            <button className="dugme dugme-kotu" disabled={!iade.trim()} onClick={() => (parcaIade(ben, paket.id, parca.id, iade, beklenen) ? (setIade(null), bildir(t("bGeriGonderildi"))) : reddedildi(metin))} data-parca-iade-gonder>
              {t("parcaIadeEt")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/*
 * Muhabirin yeni ya da iade edilen parçası: türü (intro, metin, röportaj, stand;
 * balonda gfx seçildiyse gfx), adı (türden gelir, serbest) ve metin. Röportajda
 * konuşmanın aslı ayrı, metin alanı Arapça çevirisi (kullanıcı: paketin metni
 * röportajlarıyla ve tercümeleriyle sırayla okunsun).
 */
const TURLER: ParcaTuru[] = ["intro", "metin", "roportaj", "stand"];
function ParcaFormu({ ben, paket, parca, kapat }: { ben: Kisi; paket: Paket; parca?: MetinParcasi; kapat: () => void }) {
  const { t } = useDil();
  const turler = paket.uretim?.parca.gfx ? [...TURLER, "gfx" as const] : TURLER;
  const [tur, setTur] = useState<ParcaTuru>(parca ? parcaTuru(parca) : "metin");
  const [ad, setAd] = useState(parca?.ad ?? (parca ? "" : t(`pt_${tur}`)));
  const [asil, setAsil] = useState(parca?.asil ?? "");
  const [metin, setMetin, taslakSil] = useMetinTaslagi(`${paket.id}:${parca?.id ?? "yeni"}:muhabir`, parca?.metin ?? "");
  const gonderildi = useGonderimBildirimi();
  // Ad elle değiştirilmediyse türle birlikte değişir.
  const turSec = (x: ParcaTuru) => {
    if (!ad.trim() || turler.some((y) => ad === t(`pt_${y}`))) setAd(t(`pt_${x}`));
    setTur(x);
  };
  const gonder = () => {
    if (parcaGonder(ben, paket.id, { id: parca?.id, ad, metin, tur, asil })) {
      taslakSil();
      bildir(gonderildi(paket.id));
      kapat();
    }
  };
  return (
    <div className="form-kutu form" data-parca-formu>
      {parca?.iade && <NotKutu>{parca.iade}</NotKutu>}
      <div className="dugmeler" role="group" aria-label={t("pmTur")} data-parca-onerileri>
        {turler.map((x) => (
          <button key={x} type="button" className="dugme dugme-ikincil dugme-kucuk" aria-pressed={tur === x} onClick={() => turSec(x)} data-parca-tur={x}>
            {t(`pt_${x}`)}
          </button>
        ))}
      </div>
      <label>
        {t("parcaAdi")}
        <input value={ad} onChange={(e) => setAd(e.target.value)} dir="auto" placeholder="INTRO" data-parca-adi />
      </label>
      {tur === "roportaj" && (
        <label>
          {t("pmAsilAlan")}
          <textarea rows={3} dir="auto" value={asil} onChange={(e) => setAsil(e.target.value)} data-parca-asil />
        </label>
      )}
      <textarea {...icerikAlani} rows={6} value={metin} onChange={(e) => setMetin(e.target.value)} placeholder={dilMetni("metinIpucu", ciktiDili())} aria-label={t("parcaAdi")} data-parca-metni />
      <div className="form-alt">
        <button className="dugme dugme-ikincil" onClick={kapat}>
          {t("iptal")}
        </button>
        <button className="dugme" disabled={!ad.trim() || !metin.trim()} onClick={gonder} data-parca-gonder>
          <Send size={15} className="yon" /> {t("parcaGonder")}
        </button>
      </div>
    </div>
  );
}

/*
 * Sözcük farkı: silinen üstü çizili, eklenen vurgulu. Silinenin hemen ardından eklenen gelince araya
 * boşluk (yoksa iki sözcük yapışık okunuyordu: "اليومالسورية").
 */
function FarkYazisi({ eski, yeni }: { eski: string; yeni: string }) {
  const l = sozcukFarki(eski, yeni);
  return (
    <>
      {l.map((x, i) => {
        const once = l[i - 1];
        const ara = once && once.tur !== "ayni" && x.tur !== "ayni" && !/\s$/.test(once.metin) && !/^\s/.test(x.metin) ? " " : "";
        return x.tur === "ayni" ? (
          <span key={i}>{x.metin}</span>
        ) : x.tur === "silindi" ? (
          <Fragment key={i}>
            {ara}
            <del>{x.metin}</del>
          </Fragment>
        ) : (
          <Fragment key={i}>
            {ara}
            <ins>{x.metin}</ins>
          </Fragment>
        );
      })}
    </>
  );
}

/* Düzelten kişi yazarken: muhabirin gönderdiğiyle bugünkü metnin farkı, katlanır. */
function ParcaFarki({ eski, yeni }: { eski: string; yeni: string }) {
  const { t } = useDil();
  return (
    <details className="parca-farki" data-parca-farki>
      <summary>{t("akFark")}</summary>
      <div className="metin-kutu parca-farki-metni">
        <Icerik blok>
          <FarkYazisi eski={eski} yeni={yeni} />
        </Icerik>
      </div>
    </details>
  );
}

/*
 * Okuyanın kutusu (kullanıcı: muhabir editörün düzelttiği hali görsün, metinler birbirine girmesin):
 * tek kutu; düzeltme varsa üstünde iki seçenek, "Temiz metin" (varsayılan) ve "Değişiklikler" (muhabirin
 * gönderdiğine göre silinen kırmızı üstü çizili, eklenen yeşil; altında küçük açıklama). Kopyala hep temiz metni.
 */
function DuzeltilmisMetin({ parca }: { parca: MetinParcasi }) {
  const { t } = useDil();
  const [fark, setFark] = useState(false);
  const duzeltildi = !!parca.ilk && parca.ilk !== parca.metin && parca.asama !== "muhabir";
  return (
    <div className="duzeltilmis-metin" data-duzeltilmis-metin>
      {duzeltildi && (
        <div className="prg-seg duzeltme-secimi" role="group" aria-label={t("akFark")}>
          <button type="button" className={fark ? "" : "acik"} aria-pressed={!fark} onClick={() => setFark(false)} data-metin-gorunum="temiz">
            {t("akTemiz")}
          </button>
          <button type="button" className={fark ? "acik" : ""} aria-pressed={fark} onClick={() => setFark(true)} data-metin-gorunum="fark">
            {t("akDegisiklikler")}
          </button>
        </div>
      )}
      <MetinKutusu metin={parca.metin} className={fark && duzeltildi ? "parca-farki-metni" : ""}>
        <Icerik blok>{fark && duzeltildi ? <FarkYazisi eski={parca.ilk!} yeni={parca.metin} /> : <HarekeliMetin metin={parca.metin} />}</Icerik>
      </MetinKutusu>
      {fark && duzeltildi && (
        <small className="fark-aciklama" data-fark-aciklama>
          <del>{t("akCikan")}</del> <ins>{t("akEklenen")}</ins>
        </small>
      )}
    </div>
  );
}

/* Parçayı en son değiştiren (gönderen, düzelten, iade eden): bu paketin o adlı parçasının son hareketi. */
const sonDegistiren = (d: Durum, paketId: string, parcaAdi: string) => d.hareketler.find((h) => h.paketId === paketId && h.veri?.parca === parcaAdi)?.kisiId;
