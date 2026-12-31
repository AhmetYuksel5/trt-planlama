import { AdresEkle } from "./AdresEkle";
import { Check, X } from "lucide-react";
import { Suspense, lazy, useState, type ReactNode } from "react";
import { saatYaz, tarihYaz, useDil, type Anahtar } from "../dil";
import { gorevPostasiGitti, gorevPostasiGonderebilir, paketDurum, paketReddet } from "../eylemler";
import { gorevBilgisi } from "../gorevBilgisi";
import { muhabirAdresi } from "../muhabirIletisim";
import { gorevPostasi, gorevPostasiTuru, postaGovdesi } from "../takdir";
import { getir, kisiBul, paketBul, useVeri, type Kisi, type Paket } from "../veri";
import { geriBildirimSablonuDuzenler, sartGorur } from "../yetki";
import { useBen } from "../oturum";
import { SABLON_BASLIGI } from "../ekranlar/sablonBasligi";
// Şablon düzenleme formu posta penceresinde açılınca iner (açılış hızı).
const TakdirFormuAgir = lazy(() => import("../ekranlar/GeriBildirimSablonlari").then((m) => ({ default: m.TakdirFormu })));
const TakdirFormu = (p: Parameters<typeof TakdirFormuAgir>[0]) => (
  <Suspense fallback={null}>
    <TakdirFormuAgir {...p} />
  </Suspense>
);
import type { PostaSablonu } from "../ekranlar/posta/Posta";
import { IsPostasiPenceresi } from "./IsPostasi";
import { PaketNotuSil } from "./PaketNotlari";
import { Icerik, Pencere, bildir } from "./Parcalar";

export function GorevlendirmePenceresi({ paket, kapat }: { paket: Paket; kapat: () => void }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const g = gorevBilgisi(v, paket);
  const ben = useBen();
  const an = (z: string) => `${tarihYaz(z, dil)} · ${saatYaz(z, dil)}`;
  const satir = (etiket: string, deger: ReactNode, veri?: string) => (
    <div className="gk-satir" data-gk={veri}>
      <dt>{etiket}</dt>
      <dd>{deger}</dd>
    </div>
  );
  const kaynak = [
    g.planTarihi && `Next Day · ${tarihYaz(g.planTarihi, dil)}`,
    g.haftalik && t("gkHaftalik"),
    g.ozelAd && t("gkOzel"),
    g.plansiz && t("gvGorevRozeti"),
  ].filter(Boolean);
  const metin = (s: string) => (
    <Icerik blok>
      <span className="gk-metin">{s}</span>
    </Icerik>
  );
  return (
    <Pencere baslik={t("gkBaslik")} kapat={kapat}>
      <dl className="gk-liste" data-gorevlendirme>
        {g.veren && satir(t("gkVeren"), <>{ad(kisiBul(v, g.veren))}{g.zaman && <span className="sonuk-yazi"> · {an(g.zaman)}</span>}</>, "veren")}
        {(kaynak.length > 0 || g.baslik || g.oneriId) &&
          satir(
            t("gkKaynak"),
            <>
              {kaynak.join(" · ")}
              {g.ozelAd && (
                <>
                  {" · "}
                  <Icerik>{g.ozelAd}</Icerik>
                </>
              )}
              {g.baslik && (
                <>
                  {kaynak.length > 0 && " · "}
                  <Icerik>{g.baslik}</Icerik>
                </>
              )}
              {g.oneriId && (
                <>
                  {" · "}
                  <a href={`#/oneriler/${g.oneriId}`}>{t("gkOneri")}</a>
                </>
              )}
            </>,
            "kaynak",
          )}
        {satir(t("ofStrap"), <Icerik>{g.strap}</Icerik>, "strap")}
        {satir(t("gkYer"), <Icerik>{g.yer}</Icerik>, "yer")}
        {g.aciklama && satir(t("aciklama"), metin(g.aciklama), "aciklama")}
        {g.teslim && satir(t("teslimGunu"), tarihYaz(g.teslim, dil), "teslim")}
        {g.yayinGunu && satir(t("gkYayinGunu"), tarihYaz(g.yayinGunu, dil), "yayin")}
        {g.isleme && satir(t("ofIsleme"), metin(g.isleme), "isleme")}
        {g.gorsel && satir(t("ofGorsel"), metin(g.gorsel), "gorsel")}
        {g.planNotu && satir(t("gkPlanNotu"), <span dir="auto" className="gk-metin">{g.planNotu}</span>, "plan-notu")}
        {g.kararNotu && satir(t("kararNotu"), <span dir="auto" className="gk-metin">{g.kararNotu}</span>, "karar-notu")}
        {g.ekTalep && satir(t("ekTalep"), <span dir="auto" className="gk-metin">{g.ekTalep}</span>, "ek-talep")}
        {g.kosul && sartGorur(ben, paket) && satir(t("krSartli"), <span dir="auto" className="gk-metin">{g.kosul}</span>, "kosul")}
        {g.notlar.length > 0 &&
          satir(
            t("notlar"),
            <ul className="gk-notlar">
              {g.notlar.map((n) => (
                <li key={n.id}>
                  <span dir="auto" className="gk-metin">{n.metin}</span>
                  <small className="sonuk-yazi">
                    {" "}
                    · {ad(kisiBul(v, n.kisiId))} · {an(n.zaman)}
                  </small>
                  <PaketNotuSil ben={ben} paketId={paket.id} not={n} />
                </li>
              ))}
            </ul>,
            "notlar",
          )}
        {g.posta &&
          satir(
            t("gkPosta"),
            <>
              <span className="sonuk-yazi">
                {t("tkGitti")} · {ad(kisiBul(v, g.posta.kisiId))} · {an(g.posta.zaman)}
              </span>
              {g.posta.metin ? (
                <div className="gk-posta">
                  {g.posta.konu && <b dir="auto">{g.posta.konu}</b>}
                  <span dir="auto" className="gk-metin">{g.posta.metin}</span>
                </div>
              ) : (
                <small className="sonuk-yazi"> · {t("gkPostaMetniYok")}</small>
              )}
            </>,
            "posta",
          )}
      </dl>
    </Pencere>
  );
}

/*
 * Görevlendirme postası (kullanıcı: Programlar için görevlendirilen, Weekly'de
 * şartlı kabul edilip sonra kabul edilen paketin postası hiçbir yerden
 * gönderilemiyordu; paket sayfası tek yer). Pencere paketin şablonuyla dolu
 * açılır (takdir.ts → gorevPostasi), gönderilince iz pakette; gitmişse düğme
 * yeşil, saati ipucunda, yeniden gönderim sorulur.
 */
export const GOREV_POSTASI_OLAYI = "gorev-postasi-ac";
/** Postayı olduğu yerde açar (GorevPostasiPenceresi, App'te): kabul edilen satır listeden düştüğü için pencere satırda duramaz. */
export const gorevPostasiAc = (paketId: string) => dispatchEvent(new CustomEvent(GOREV_POSTASI_OLAYI, { detail: paketId }));

/*
 * Görevlendirme postası (paket sayfasının işlem menüsünde "Bildir"): kime
 * gideceği, şablonu, izi ve penceresi. `bitti` verilirse pencere açık başlar, kapanınca haber verir.
 */
export function useGorevPostasi(ben: Kisi, paket: Paket, bitti?: () => void) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const [acik, setAcik] = useState(!!bitti);
  const muhabir = kisiBul(v, paket.muhabirId);
  const gorunur = !!muhabir && gorevPostasiGonderebilir(ben, paket);
  const adres = muhabir ? muhabirAdresi(muhabir) : "";
  const iz = paket.takdirBildirimi;
  const [adresAc, setAdresAc] = useState(false);
  // Saha görevinin ayrı işi tablolu postasıyla, listedeki pencerede (GorevPostasiPenceresi).
  const gonderAc = () => (paket.sahaNo ? gorevPostasiAc(paket.id) : setAcik(true));
  const ac = () => {
    if (!adres) return setAdresAc(true);
    if (iz && !confirm(t("pgYenidenGonder"))) return;
    gonderAc();
  };
  const ipucu = !adres ? t("gpAdresYok") : iz ? `${t("gpGitti")} · ${tarihYaz(iz.zaman, dil)} ${saatYaz(iz.zaman, dil)}` : undefined;
  let pencere: ReactNode = null;
  if (gorunur && adresAc && muhabir)
    pencere = (
      <Pencere baslik={ad(muhabir)} kapat={() => setAdresAc(false)}>
        <AdresEkle ben={ben} kisi={muhabir} eklendi={() => (setAdresAc(false), gonderAc())} />
      </Pencere>
    );
  if (gorunur && acik && muhabir) {
    const tur = gorevPostasiTuru(v, paket);
    const e = gorevPostasi(v, paket, ben);
    const sablon: PostaSablonu = {
      id: `gorev-${tur}`,
      ad: t(SABLON_BASLIGI[tur]),
      konu: e.konu,
      metin: e.metin,
      cc: e.cc,
      bcc: e.bcc,
      zorunluCc: e.zorunluCc,
      gitti: (x) => gorevPostasiGitti(ben, paket.id, x),
      // Ekonomi, Spor ve Programlar görevi stok görevlendirmesinin biçimleriyle (takdir.ts → masaGorevEpostasi).
      ...(e.vurgular && { vurgular: e.vurgular, govde: (x, icerik) => postaGovdesi({ ...e, metin: x, icerik }) }),
      ...(geriBildirimSablonuDuzenler(ben) ? { duzenleFormu: <TakdirFormu ben={ben} tur={tur} /> } : {}),
    };
    pencere = <IsPostasiPenceresi ben={ben} kisi={muhabir} konu={paket.baslik} sablonlar={[sablon]} secili={sablon.id} kapat={() => (setAcik(false), bitti?.())} />;
  }
  return { gorunur, adres, iz, ac, ipucu, pencere };
}

/*
 * Şartlı işin iki düğmesi, durduğu her yerde aynı (kullanıcı: şart karşılanınca görevlendirme postası için seçenek
 * orada hazır olsun, doğrudan kabul olsun): "Şart karşılandı" paketi kabul eder ve postayı dolu açar.
 */
const sartKarsilandi = (ben: Kisi, p: Paket, t: (k: Anahtar) => string) => {
  if (!confirm(t("sartKarsilandiOnay")) || !paketDurum(ben, p.id, "onaylandi")) return;
  kesinlesenPostasi(ben, p.id, t);
};
/* Kabul edilen (şartı karşılanan, TBC'si kalkan) paketin görev postası dolu açılır; gönderilemiyorsa nedeni. Paket hâlâ planın onayını bekliyorsa bir şey yapmaz. */
export const kesinlesenPostasi = (ben: Kisi, id: string, t: (k: Anahtar) => string) => {
  const yeni = paketBul(getir(), id);
  if (!yeni || !["onaylandi", "uretimde"].includes(yeni.durum)) return;
  if (yeni.takdirBildirimi || !gorevPostasiGonderebilir(ben, yeni)) return bildir(t("gpSartliKabul"));
  if (!muhabirAdresi(kisiBul(getir(), yeni.muhabirId))) return bildir(`${t("gpSartliKabul")}. ${t("gpAdresYok")}`);
  gorevPostasiAc(id);
};
/** TBC paketi kesinleştirir: kabul, görev ve posta tek adımda. */
export const tbcKesinlestir = (ben: Kisi, id: string, t: (k: Anahtar) => string) => {
  if (confirm(t("tbcKesinlestiOnay")) && paketDurum(ben, id, "onaylandi")) kesinlesenPostasi(ben, id, t);
};
export function SartDugmeleri({ ben, p }: { ben: Kisi; p: Paket }) {
  const { t } = useDil();
  return (
    <>
      <button type="button" className="dugme dugme-kucuk dugme-iyi" onClick={(e) => (e.stopPropagation(), sartKarsilandi(ben, p, t))} data-sartli-kabul={p.id}>
        <Check size={14} /> {t("sartKarsilandi")}
      </button>
      <button type="button" className="dugme dugme-kucuk dugme-kotu" onClick={(e) => (e.stopPropagation(), confirm(t("paketRetOnay")) && paketReddet(ben, p.id))} data-sartli-ret={p.id}>
        <X size={14} /> {t("reddet")}
      </button>
    </>
  );
}
