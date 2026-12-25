import { tbcKesinlestir } from "../bilesenler/GorevlendirmeKarti";
import { PlansizUyarisi } from "./PaketPlanaEkle";
import { CircleCheck, ChevronRight, ClipboardList, FolderOpen, Mail } from "lucide-react";
import { useState } from "react";
import { bitmisGorunum, bitmisTarihi } from "../bitmisPaket";
import { BICIM_ADI, TUR_ADI, sehirAdi } from "../etiketler";
import { gecenSure, saatYaz, tarihYaz, useDil } from "../dil";
import { paketKunyesi, type KunyeSatiri } from "../kunye";
import { yerelGun } from "../tarih";
import { SERVIS_ADI, transferCoz } from "../transfer";
import { anaVideoYap, paketAciklamasiniPostadanAl, paketVideosunuPostadanAl } from "../eylemler";
import { postaGorebilir, yapabilir, paketTbcDegisebilir } from "../yetki";
import { postadakiMukaddimeler, postadakiVideolar } from "../postaVideo";
import { kisiBul, useVeri, type Kisi, type Paket } from "../veri";
import { muhabirEkraniMi } from "../yapi";
import { paketVideosu } from "../vitrin";
import { GeriBag } from "../bilesenler/GeriBag";
import { Icerik, PaketDurumRozeti, Rozet } from "../bilesenler/Parcalar";
import { bitmisMi } from "../bitmisPaket";
import { geciktiMi } from "../akis";
import { PaketMetniKarti } from "../bilesenler/PaketMetni";
import { PaketIslemleri } from "../bilesenler/PaketIslemleri";
import { GorevlendirmePenceresi } from "../bilesenler/GorevlendirmeKarti";
import { YayinHazirligi } from "../bilesenler/YayinHazirligi";
import { NewsdeskSatirlari } from "../bilesenler/NewsdeskIslemleri";
import { SON_KUTU, listeKur, sureYazisi } from "../bilesenler/AsamaKutulari";
import { ROL_ADI } from "../bilesenler/Kunye";
import { PaketOynaticisi } from "./Videolar";

/*
 * Biten paketin sayfası "haber öğesi" (kullanıcı, üç tur taslaktan sonra: kartta çok düğme vardı;
 * paket ortaya çıktıktan sonra yapım aşamalarının fiili işlevi kalmıyor, ortaya çıkanın temiz bir
 * çıktısı olsun, süreç ana ekranda olmasın; ajans haber öğesi taslağı seçildi). Ana ekranda yalnız
 * ürün: kod satırı, imza, başlık, video, metin, künye. Aşamalar, kararlar, Newsdesk, yazışma, masraf,
 * dosyalar ve geçmiş tek "Yapım dosyası" girişinin arkasında (`#/paketler/<id>/yapim`, PaketDetay).
 * Süresi dolan videonun kutusu çizilmez (kullanıcı: işe yaramayan koca alan kalmasın), künyede tek satır.
 */
export function PaketOgesi({ ben, paket }: { ben: Kisi; paket: Paket }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const muhabirId = paket.muhabirId ?? paket.hazirlayanId;
  const video = paketVideosu(v, paket);
  const zaman = (z: string) => `${tarihYaz(yerelGun(z), dil, "kisa")} ${saatYaz(z, dil)}`;
  // Süren paket (kullanıcı: süren pakette de aynı kart): tarih teslim günü, imzada aşama, başlığın altında
  // durum şeridi ve Yapım dosyası düğmesi (üretimin işleri orada; bildirim aşama kutusuna doğrudan götürür).
  const suren = !bitmisMi(paket);
  const gun = suren ? (paket.sonTarih ?? paket.teslim?.slice(0, 10)) : bitmisTarihi(paket);
  const kod = [paket.bicim && t(BICIM_ADI(paket.bicim)), t(TUR_ADI[paket.tur]), sehirAdi(paket.sehir, dil, v), gun && tarihYaz(gun, dil, "kisa"), paket.sure].filter(Boolean);
  const ozet = yapimOzeti(ben, paket, t);
  return (
    <article className="pk-oge" data-pk-oge={paket.id}>
      <div className="pk-ust">
        <GeriBag href="#/paketler" metin={t(muhabirEkraniMi(ben) ? "mPaketlerim" : "mPaketler")} />
        {/* Yapım dosyası ve Görev yalnız künyenin altında (kullanıcı: aynı giriş iki yerde olmasın). */}
        <span className="pk-ust-sag">
          <PaketIslemleri ben={ben} paket={paket} />
        </span>
      </div>

      <header className="pk-bas">
        <p className="pk-kod" data-pk-kod>
          {kod.map((x, i) => (
            <span key={i}>{x}</span>
          ))}
        </p>
        <p className="pk-imza">
          {muhabirId && <bdi className="pk-muhabir">{ad(kisiBul(v, muhabirId))}</bdi>}
          {suren ? <PaketDurumRozeti paket={paket} /> : <Sonuc paket={paket} />}
        </p>
        <h1 className="pk-baslik">
          <Icerik blok>{paket.baslik}</Icerik>
        </h1>
      </header>

      {suren && (
        <div className="pk-suren" data-pk-suren>
          <PaketDurumRozeti paket={paket} />
          {geciktiMi(paket) && <Rozet ton="kotu">{t("gecikti")}</Rozet>}
          {gun && (
            <span className="sonuk-yazi">
              {t("teslim")}: {tarihYaz(gun, dil, "kisa")}
            </span>
          )}
          {paket.yapimTbc && paketTbcDegisebilir(ben, v, paket) && (
            <button type="button" className="dugme dugme-iyi dugme-kucuk" onClick={() => tbcKesinlestir(ben, paket.id, t)} data-tbc-kesinlesti={paket.id}>
              <CircleCheck size={15} /> {t("tbcKesinlesti")}
            </button>
          )}
        </div>
      )}

      <PlansizUyarisi ben={ben} paket={paket} />
      {/* Teslimin reddi ve stoka dönüş paketin sonucu: muhabir de bilmeli, süreç değil. */}
      <NewsdeskSatirlari ben={ben} paket={paket} />
      <YayinHazirligi ben={ben} paket={paket} />

      <div className={`pk-govde${video?.oge ? "" : " videosuz"}`}>
        <div className="pk-yan">
          {video?.oge && (
            <figure className="pk-video-sar">
              <PaketOynaticisi o={video.oge} />
              <figcaption>
                <span dir="ltr">{paket.klipKodu ?? ""}</span>
                <a href={video.oge.video} target="_blank" rel="noopener noreferrer" data-pk-kaynak>
                  {video.oge.transfer ? SERVIS_ADI[video.oge.transfer.servis] : t("pkVideo")} ↗
                </a>
              </figcaption>
            </figure>
          )}
          <EkVideolar ben={ben} paket={paket} />
          <section className="pk-kunye-bolum">
            <h2 className="pk-bolum-adi">{t("knBaslik")}</h2>
            <dl className="pk-kunye" data-kunye>
              <Satir ad={t("pkTurBicim")}>{[t(TUR_ADI[paket.tur]), paket.bicim && t(BICIM_ADI(paket.bicim))].filter(Boolean).join(" · ")}</Satir>
              {birlesikKunye(paketKunyesi(v, paket), muhabirId).map((s) => (
                <div key={s.roller.join()} className="pk-kunye-satir" data-kunye-rol={s.roller[0]}>
                  <dt>{[...new Set(s.roller.map((r) => t(ROL_ADI[r])))].join(", ")}</dt>
                  <dd>{s.ad ? <bdi>{s.ad}</bdi> : s.kisiler.map((k) => <bdi key={k}>{ad(kisiBul(v, k))}</bdi>)}</dd>
                </div>
              ))}
              {(paket.muhabirTeslimi ?? paket.teslim) && <Satir ad={t("teslim")}>{zaman((paket.muhabirTeslimi ?? paket.teslim)!)}</Satir>}
              {!suren && (
                <Satir ad={t("pkYayin")}>
                  <Sonuc paket={paket} uzun />
                </Satir>
              )}
              {/*
               * Künyede video değil slug (kullanıcı: video yukarıda zaten görünüyor; slug paketin yayındaki adı,
               * video silinse de sistemde ona slug ile ulaşılıyor).
               */}
              {paket.slug && (
                <Satir ad={t("slug")} veri="slug">
                  <span dir="ltr" className="pk-slug">{paket.slug}</span>
                </Satir>
              )}
              <GorevSatiri paket={paket} />
              <div className="pk-kunye-satir pk-kunye-yapim">
                <dt>{t("pkYapimDosyasi")}</dt>
                <dd>
                  <a href={`#/paketler/${paket.id}/yapim`} data-pk-yapim-ozet>
                    <FolderOpen size={15} aria-hidden="true" /> {ozet}
                    <ChevronRight size={15} className="yon" aria-hidden="true" />
                  </a>
                </dd>
              </div>
            </dl>
          </section>
        </div>
        <div className="pk-ana">
          <PostadanAciklama ben={ben} paket={paket} />
          <PaketMetniKarti paket={paket} sade />
        </div>
      </div>
    </article>
  );
}

/*
 * Açıklamayı postadan al (kullanıcı: daha önce yapılan haberlerin, özellikle stok haberlerin açıklaması postadan
 * çekilemiyordu; Düzenle penceresi yayınlanmış pakette açılmıyor): paketin yazışmasında bulunan açıklama adayları
 * (başlıklı mukaddime ya da başlıksız tek paragraf); "Bunu kullan" açıklamayı onunla değiştirir. Aday yoksa çizilmez.
 */
function PostadanAciklama({ ben, paket }: { ben: Kisi; paket: Paket }) {
  const { t } = useDil();
  const v = useVeri();
  const [acik, setAcik] = useState<"" | "aciklama" | "video">("");
  if (paket.durum === "iptal" || !yapabilir(ben, "planDuzenle") || !postaGorebilir(ben)) return null;
  const adaylar = postadakiMukaddimeler(v, paket).filter((x) => x.metin !== (paket.aciklama ?? "").trim());
  // Video yalnız boşsa ya da iade edildiyse (postadakiVideolar: yazışmadaki bağlantılar, gönderen kim olursa olsun).
  const videolar = !paket.video?.trim() || paket.videoIade ? postadakiVideolar(v, paket) : [];
  if (!adaylar.length && !videolar.length) return null;
  const dugme = (tur: "aciklama" | "video", say: number) => (
    <button type="button" className="dugme dugme-sade dugme-kucuk" onClick={() => setAcik(acik === tur ? "" : tur)} aria-expanded={acik === tur} data-postadan-al={tur === "aciklama" ? "mukaddime" : "video"}>
      <Mail size={15} /> {t("pmPostadanAl")} <em>{say}</em>
    </button>
  );
  return (
    <section className="pk-postadan" data-pk-postadan>
      {adaylar.length > 0 && (
        <>
          <div className="pm-posta-etiket">
            <h2 className="pk-bolum-adi">{t("aciklama")}</h2>
            {dugme("aciklama", adaylar.length)}
          </div>
          {paket.aciklama?.trim() && <Icerik blok>{paket.aciklama}</Icerik>}
          {acik === "aciklama" && (
            <ul className="pm-posta-liste" aria-label={t("pmPostadakiMukaddime")} data-postadan-liste="mukaddime">
              {adaylar.map((x) => (
                <li key={x.postaId} data-postadan-aday={x.postaId}>
                  <small className="soluk">{gecenSure(x.zaman)}</small>
                  <Icerik blok>{x.metin}</Icerik>
                  <button
                    type="button"
                    className="dugme dugme-ikincil dugme-kucuk"
                    onClick={() => {
                      if (paket.aciklama?.trim() && !confirm(t("eminMisin"))) return;
                      if (paketAciklamasiniPostadanAl(ben, paket.id, x.postaId)) setAcik("");
                    }}
                    data-postadan-kullan
                  >
                    {t("pmBunuKullan")}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      {videolar.length > 0 && (
        <>
          <div className="pm-posta-etiket">
            <h2 className="pk-bolum-adi">{t("pkVideo")}</h2>
            {dugme("video", videolar.length)}
          </div>
          {acik === "video" && (
            <ul className="pm-posta-liste" data-postadan-liste="video">
              {videolar.map((x) => (
                <li key={x.video} data-postadan-video={x.video}>
                  <small className="soluk">{gecenSure(x.zaman)}</small>
                  <span dir="ltr" className="pk-video-adres">
                    {transferCoz(x.video) ? SERVIS_ADI[transferCoz(x.video)!.servis] : new URL(x.video).hostname}
                  </span>
                  <a href={x.video} target="_blank" rel="noopener noreferrer" className="dugme dugme-sade dugme-kucuk">
                    {t("ac")} ↗
                  </a>
                  <button
                    type="button"
                    className="dugme dugme-ikincil dugme-kucuk"
                    onClick={() => confirm(t("eminMisin")) && paketVideosunuPostadanAl(ben, paket.id, x.video) && setAcik("")}
                    data-postadan-video-kullan
                  >
                    {t("pmBunuKullan")}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

/* Görevlendirmenin nasıl yapıldığı (kim, kime, ne zaman, ne istendi): eskiden İşlemler menüsündeydi. */
function GorevSatiri({ paket }: { paket: Paket }) {
  const { t } = useDil();
  const [acik, setAcik] = useState(false);
  if (paket.durum === "taslak" || paket.durum === "degerlendiriliyor") return null;
  return (
    <div className="pk-kunye-satir pk-kunye-yapim">
      <dt>{t("piGorev")}</dt>
      <dd>
        <button type="button" className="baglanti-dugme" onClick={() => setAcik(true)} data-gorevlendirme-ac>
          <ClipboardList size={15} aria-hidden="true" /> {t("pkGorevNasil")}
          <ChevronRight size={15} className="yon" aria-hidden="true" />
        </button>
        {acik && <GorevlendirmePenceresi paket={paket} kapat={() => setAcik(false)} />}
      </dd>
    </div>
  );
}

function Satir({ ad, veri, children }: { ad: string; veri?: string; children: React.ReactNode }) {
  return (
    <div className="pk-kunye-satir" data-pk-satir={veri}>
      <dt>{ad}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/* Paketin sonucu: yayın (günüyle), stok, yayın bekliyor ya da yapılmadı (sebebiyle). */
function Sonuc({ paket: p, uzun = false }: { paket: Paket; uzun?: boolean }) {
  const { t, dil } = useDil();
  if (p.durum === "iptal")
    return (
      <span className="pk-sonuc kotu" data-pk-sonuc="yapilmadi">
        {t("yapilmadi")}
        {uzun && p.yapilmadi?.sebep && (
          <>
            {" · "}
            <span dir="auto">{p.yapilmadi.sebep}</span>
          </>
        )}
      </span>
    );
  if (p.yayinlandi)
    return (
      <span className="pk-sonuc iyi" data-pk-sonuc="yayin">
        {t("sdYayinlandi")} · {tarihYaz(p.yayinlandi.tarih.slice(0, 10), dil, "kisa")}
      </span>
    );
  if (p.stok)
    return (
      <span className="pk-sonuc" data-pk-sonuc="stok">
        {t("sdStokta")}
      </span>
    );
  return (
    <span className="pk-sonuc" data-pk-sonuc="bekliyor">
      {t("pkYayinBekliyor")}
    </span>
  );
}

/*
 * Künye satırları birleşik (kullanıcı: aynı kişinin adı dört kez geçiyordu): aynı kişi ya da kişilere
 * düşen roller tek satır; muhabir imzada olduğu için künyede yalnız başka rolüyle.
 */
type BirlesikSatir = { roller: KunyeSatiri["rol"][]; ad?: string; kisiler: string[] };
export const birlesikKunye = (l: KunyeSatiri[], muhabirId?: string): BirlesikSatir[] => {
  const sonuc: BirlesikSatir[] = [];
  for (const s of l) {
    if (s.rol === "muhabir" && !s.ad && s.kisiler.every((k) => k.kisiId === muhabirId)) continue;
    const kisiler = [...new Set(s.kisiler.map((k) => k.kisiId))];
    const anahtar = s.ad ?? kisiler.join();
    const eski = sonuc.find((x) => (x.ad ?? x.kisiler.join()) === anahtar);
    if (eski) eski.roller.push(s.rol);
    else sonuc.push({ roller: [s.rol], ad: s.ad, kisiler });
  }
  return sonuc;
};

/* "5 aşama · 2 gün · 1 iade": süre ve iade yalnız görebilene (bitmisGorunum; muhabir görmez). */
const yapimOzeti = (ben: Kisi, p: Paket, t: ReturnType<typeof useDil>["t"]): string => {
  const g = bitmisGorunum(ben);
  const asamalar = listeKur(p).filter((a) => !SON_KUTU.has(a.id) && a.id !== "gfx");
  let sure = 0;
  let iade = 0;
  for (const a of asamalar) {
    const iz = p.asamaIzi?.[a.id];
    if (!iz || !g.sure(a.masa)) continue;
    sure += iz.sure;
    iade += iz.iade ?? 0;
  }
  return [t("pkAsamaSayisi", { n: asamalar.length }), sure >= 60_000 && sureYazisi(sure, t), iade > 0 && t("pkIadeSayisi", { n: iade })].filter(Boolean).join(" · ");
};

/*
 * Videoyla gelen öbür bağlantılar (kullanıcı: muhabir paketle birlikte rushes da gönderiyor; ana videoyu postadaki
 * ifadeden seçiyoruz, yanlışsa tek tıkla düzeltilsin): rushes ya da ek görüntü, "Ana video yap" yer değiştirir.
 */
function EkVideolar({ ben, paket }: { ben: Kisi; paket: Paket }) {
  const { t } = useDil();
  const ekler = paket.ekVideolar ?? [];
  if (!ekler.length) return null;
  const degistirir = yapabilir(ben, "paketGorevVer");
  return (
    <section className="pk-ek-videolar" data-pk-ek-videolar>
      <h2 className="pk-bolum-adi">{t("pkEkVideolar")}</h2>
      <ul>
        {ekler.map((x) => {
          const servis = transferCoz(x.url)?.servis;
          return (
            <li key={x.url} data-pk-ek-video={x.url}>
              <Rozet ton={x.rushes ? "uyari" : undefined}>{t(x.rushes ? "pkRushes" : "pkEkGoruntu")}</Rozet>
              <a href={x.url} target="_blank" rel="noopener noreferrer" dir="ltr">
                {servis ? SERVIS_ADI[servis] : new URL(x.url).hostname} ↗
              </a>
              {degistirir && (
                <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => anaVideoYap(ben, paket.id, x.url)} data-pk-ana-video>
                  {t("pkAnaVideoYap")}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
