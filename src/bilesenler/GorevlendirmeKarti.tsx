import { ClipboardList, Mail, MailCheck } from "lucide-react";
import { useState, type ReactNode } from "react";
import { saatYaz, tarihYaz, useDil } from "../dil";
import { gorevPostasiGitti, gorevPostasiGonderebilir, paketDurum } from "../eylemler";
import { gorevBilgisi } from "../gorevBilgisi";
import { muhabirAdresi } from "../muhabirIletisim";
import { gorevPostasi, gorevPostasiTuru } from "../takdir";
import { getir, kisiBul, paketBul, useVeri, type Kisi, type Paket } from "../veri";
import { geriBildirimSablonuDuzenler } from "../yetki";
import { SABLON_BASLIGI, TakdirFormu } from "../ekranlar/GeriBildirimSablonlari";
import { IsPostasiPenceresi, type PostaSablonu } from "../ekranlar/posta/Posta";
import { Icerik, Pencere, bildir } from "./Parcalar";

/*
 * Paketin görevlendirmesi (kullanıcı: paket yapılırken ya da sonra, muhabire
 * görevlendirmede ne söylendiği, ne üzerine görevlendirildiği istenince
 * görülsün). Sayfanın başında düğme, içerik pencerede: aşamadan bağımsız,
 * muhabir de kendi paketinde görüyor. Bilgiler kayıttan (gorevBilgisi.ts).
 */
export function GorevlendirmeDugmesi({ paket }: { paket: Paket }) {
  const { t } = useDil();
  const [acik, setAcik] = useState(false);
  return (
    <>
      <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => setAcik(true)} data-gorevlendirme-ac>
        <ClipboardList size={16} /> {t("gkBaslik")}
      </button>
      {acik && <GorevlendirmePenceresi paket={paket} kapat={() => setAcik(false)} />}
    </>
  );
}

export function GorevlendirmePenceresi({ paket, kapat }: { paket: Paket; kapat: () => void }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const g = gorevBilgisi(v, paket);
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
        {g.kosul && satir(t("krSartli"), <span dir="auto" className="gk-metin">{g.kosul}</span>, "kosul")}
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
let acilacakPaket: string | null = null;
/** Şartlı kabulün bildirimindeki düğme: paketin sayfasına gidip postayı açar. */
export const gorevPostasinaGit = (paketId: string) => {
  acilacakPaket = paketId;
  location.hash = `#/paketler/${paketId}`;
};

/*
 * Görevlendirme postası (paket sayfasının işlem menüsünde "Bildir"): kime
 * gideceği, şablonu, izi ve penceresi. Şartlı kabulün bildiriminden gelince
 * (gorevPostasinaGit) sayfa açılır açılmaz pencere açık gelir.
 */
export function useGorevPostasi(ben: Kisi, paket: Paket) {
  const { t, dil } = useDil();
  const v = useVeri();
  const [acik, setAcik] = useState(() => {
    const ac = acilacakPaket === paket.id;
    if (ac) acilacakPaket = null;
    return ac;
  });
  const muhabir = kisiBul(v, paket.muhabirId);
  const gorunur = !!muhabir && gorevPostasiGonderebilir(ben, paket);
  const adres = muhabir ? muhabirAdresi(muhabir) : "";
  const iz = paket.takdirBildirimi;
  const ac = () => {
    if (!adres) return bildir(t("gpAdresYok"));
    if (iz && !confirm(t("pgYenidenGonder"))) return;
    setAcik(true);
  };
  const ipucu = !adres ? t("gpAdresYok") : iz ? `${t("gpGitti")} · ${tarihYaz(iz.zaman, dil)} ${saatYaz(iz.zaman, dil)}` : undefined;
  let pencere: ReactNode = null;
  if (gorunur && acik && muhabir) {
    const tur = gorevPostasiTuru(paket);
    const e = gorevPostasi(v, paket, ben);
    const sablon: PostaSablonu = {
      id: `gorev-${tur}`,
      ad: t(SABLON_BASLIGI[tur]),
      konu: e.konu,
      metin: e.metin,
      cc: e.cc,
      bcc: e.bcc,
      gitti: (x) => gorevPostasiGitti(ben, paket.id, x),
      ...(geriBildirimSablonuDuzenler(ben) ? { duzenleFormu: <TakdirFormu ben={ben} tur={tur} /> } : {}),
    };
    pencere = <IsPostasiPenceresi ben={ben} kisi={muhabir} konu={paket.baslik} sablonlar={[sablon]} secili={sablon.id} kapat={() => setAcik(false)} />;
  }
  return { gorunur, adres, iz, ac, ipucu, pencere };
}

export function GorevPostasiDugmesi({ ben, paket }: { ben: Kisi; paket: Paket }) {
  const { t } = useDil();
  const g = useGorevPostasi(ben, paket);
  if (!g.gorunur) return null;
  return (
    <>
      <button
        type="button"
        className={`dugme dugme-kucuk ${g.iz ? "dugme-iyi" : "dugme-ikincil"}`}
        onClick={g.ac}
        aria-disabled={!g.adres || undefined}
        title={g.ipucu}
        data-gorev-postasi={g.iz ? "gitti" : "yok"}
      >
        {g.iz ? <MailCheck size={16} /> : <Mail size={16} />} {t(g.iz ? "gpGitti" : "gpDugme")}
      </button>
      {g.pencere}
    </>
  );
}

/*
 * Şartlı kabul bekleyen paketin kabulü (kullanıcı: görevlendirme postası şart
 * kabul edildikten sonra atılsın): kabulün bildiriminde postaya götüren düğme.
 */
export const sartliKabulEt = (ben: Kisi, p: Paket, t: (k: "gpSartliKabul" | "gpDugme") => string) => {
  if (!paketDurum(ben, p.id, "onaylandi")) return;
  const yeni = paketBul(getir(), p.id);
  if (yeni && gorevPostasiGonderebilir(ben, yeni)) bildir(t("gpSartliKabul"), { ad: t("gpDugme"), f: () => gorevPostasinaGit(p.id) });
};
