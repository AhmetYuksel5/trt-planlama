import { birimAdi } from "../yapi";
import { Building2, ChevronRight, Ellipsis, Landmark, Rss, Trash2, Tv, type LucideIcon } from "lucide-react";
import { epostaOnerisiSil, epostaOnerisiSilinir } from "../eylemler";
import { useBen } from "../oturum";
import { sayfaGorebilir } from "../yetki";
import { geciktiMi, gorunenSahip, stokDurumu } from "../akis";
import { aralikYaz, saatYaz, tarihYaz, useDil } from "../dil";
import { BICIM_ADI, KANAL_ADI, KAYNAK_ADI, ONERI_DURUM_ADI, ONERI_ETIKET_ADI, ONERI_DURUM_TONU, STOK_DURUM_ADI, sehirAdi, ulkeAdi } from "../etiketler";
import { bugun, yerelGun } from "../tarih";
import { oneriYapildi, oneriAraligi, oneriEtiketPlanlari, oneriEtiketleri, oneriYeri } from "../oneriPlanlari";
import { haftaSonu } from "../haftalik";
import { git, paketiAc } from "../yol";
import { kisiBul, useVeri, type Durum, type KaynakTuru, type Oneri, type Paket } from "../veri";
import { AsamaCubugu, Avatar, Bos, bildir, HaftalikRozeti, Icerik, KisiHucre, OncelikRozeti, PaketDurumRozeti, Rozet, TalimatRozeti, TurRozeti, oncelikliOnce } from "./Parcalar";

/*
 * Paket ve öneri tabloları: birçok ekran aynı sütunlarla gösteriyor, tek
 * yerde dursun. Yöneticinin öncelikli işaretlediği paket her tabloda başta.
 */

export function PaketTablosu({
  paketler,
  d,
  bosMetin,
  sutunlar = ["kod", "baslik", "muhabir", "tur", "asama", "kimde", "teslim"],
}: {
  paketler: Paket[];
  d: Durum;
  bosMetin?: string;
  sutunlar?: ("kod" | "baslik" | "muhabir" | "tur" | "asama" | "kimde" | "teslim" | "plan" | "sure" | "stok")[];
}) {
  const { t, dil } = useDil();
  if (!paketler.length) return <Bos metin={bosMetin ?? t("kayitYok")} />;
  const var_ = (s: (typeof sutunlar)[number]) => sutunlar.includes(s);
  return (
    <div className="tablo-sar">
      <table className="tablo kartli">
        <thead>
          <tr>
            {var_("kod") && <th>{t("kod")}</th>}
            {var_("baslik") && <th className="icerik-sutun">{t("paketBasligi")}</th>}
            {var_("muhabir") && <th>{t("muhabir")}</th>}
            {var_("tur") && <th>{t("tur")}</th>}
            {var_("plan") && <th>{t("plan")}</th>}
            {var_("asama") && <th>{t("asama")}</th>}
            {var_("kimde") && <th>{t("simdiKimde")}</th>}
            {var_("teslim") && <th>{t("teslim")}</th>}
            {var_("sure") && <th>{t("sure")}</th>}
            {var_("stok") && <th>{t("planYayin")}</th>}
            <th className="dar" aria-hidden="true" />
          </tr>
        </thead>
        <tbody>
          {[...paketler].sort(oncelikliOnce).map((p) => {
            const sahip = gorunenSahip(p);
            const muhabir = kisiBul(d, p.muhabirId);
            const plan = d.planlar.find((x) => x.id === p.planId);
            return (
              <tr key={p.id} className="tiklanir" onClick={() => paketiAc(p.id)}>
                {var_("kod") && (
                  <td className="sonuk dar" data-etiket={t("kod")}>
                    {p.kod}
                  </td>
                )}
                {var_("baslik") && (
                  <td className="birincil icerik-sutun">
                    <a className="kalin" href={`#/paketler/${p.id}`} onClick={(e) => e.stopPropagation()}>
                      <Icerik blok>{p.baslik}</Icerik>
                    </a>
                    <small className="sonuk">
                      {p.oncelikli && <OncelikRozeti />} {p.haftalikKalemId && <HaftalikRozeti />} {p.yer ? <Icerik>{p.yer}</Icerik> : sehirAdi(p.sehir)}
                      {p.bicim && ` · ${t(BICIM_ADI(p.bicim))}`}
                    </small>
                  </td>
                )}
                {var_("muhabir") && (
                  <td data-etiket={t("muhabir")}>
                    <KisiHucre kisi={muhabir} />
                  </td>
                )}
                {var_("tur") && (
                  <td data-etiket={t("tur")}>
                    <TurRozeti tur={p.tur} />
                  </td>
                )}
                {var_("plan") && (
                  <td className="sonuk" data-etiket={t("plan")}>
                    {/* Planı olmayan: stok paketi durumuyla, tamamlanmış iş (arşiv) yayın tarihiyle, açık iş haftalık plandan. */}
                    {plan
                      ? tarihYaz(plan.tarih, dil, "kisa")
                      : stokDurumu(p)
                        ? t(STOK_DURUM_ADI[stokDurumu(p)!])
                        : p.durum === "tamamlandi" && p.yayin
                          ? tarihYaz(yerelGun(p.yayin), dil, "kisa")
                          : t("haftalikKaynak")}
                  </td>
                )}
                {var_("asama") && (
                  <td data-etiket={t("asama")}>
                    <AsamaCubugu paket={p} />
                    <div className="ara-ust">
                      <PaketDurumRozeti paket={p} />
                    </div>
                  </td>
                )}
                {var_("kimde") && <td data-etiket={t("simdiKimde")}>{sahip ? birimAdi(sahip) : "—"}</td>}
                {var_("teslim") && (
                  <td className="dar" data-etiket={t("teslim")}>
                    {p.teslim ? (
                      <Rozet ton={geciktiMi(p) ? "kotu" : ""}>
                        {tarihYaz(yerelGun(p.teslim), dil, "kisa")} {saatYaz(p.teslim, dil)}
                      </Rozet>
                    ) : (
                      <span className="sonuk">—</span>
                    )}
                  </td>
                )}
                {var_("sure") && (
                  <td className="sonuk dar" data-etiket={t("sure")}>
                    {p.sure ?? "—"}
                  </td>
                )}
                {var_("stok") && (
                  <td data-etiket={t("planYayin")}>
                    <StokYeri p={p} d={d} />
                  </td>
                )}
                <td className="dar sonuk ok-hucre">
                  <ChevronRight size={16} className="yon" />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Stok paketinin plandaki yeri: yayınlandığı plan ya da seçildiği, henüz devredilmemiş planlar. */
function StokYeri({ p, d }: { p: Paket; d: Durum }) {
  const { t, dil } = useDil();
  const yayin = d.planlar.find((x) => x.id === p.yayinlandi?.planId);
  if (yayin)
    return (
      <a href={`#/nextday/${yayin.id}`} onClick={(e) => e.stopPropagation()}>
        {t("nextday")} · {tarihYaz(yayin.tarih, dil, "kisa")}
      </a>
    );
  const secildi = d.planlar.filter((x) => x.durum !== "devralindi" && x.hazirPaketler.includes(p.id));
  if (!secildi.length) return <span className="sonuk">—</span>;
  return <Rozet ton="vurgu">{t("planaSecildi", { tarih: secildi.map((x) => tarihYaz(x.tarih, dil, "kisa")).join(", ") })}</Rozet>;
}

/*
 * `planaGizle`: kart ve pencerenin bilgi satırı plana girdiğini zaten
 * gösteriyor ("✓ Next Day · gün · başlık"); düz "plana eklendi" rozeti tekrar.
 */
export function OneriDurumRozeti({ oneri, planaGizle = false }: { oneri: Oneri; planaGizle?: boolean }) {
  const { t } = useDil();
  const v = useVeri();
  // Akıştan geçmeden yapılan iş (sonradan eklenen paket): "Yeni" değil, "Yapıldı" (kullanıcı).
  if (oneriYapildi(v, oneri))
    return (
      <span data-oneri-yapildi>
        <Rozet ton="iyi">{t("oyYapildi")}</Rozet>
      </span>
    );
  // Plana giren önerinin haberi bitince öneri de "tamamlandı" görünsün; "plana eklendi"de kalıyordu.
  if (oneri.durum === "planaEklendi" && v.paketler.some((p) => p.oneriId === oneri.id && p.durum === "tamamlandi"))
    return (
      <span data-oneri-tamamlandi>
        <Rozet ton="iyi">{t("pdTamamlandi")}</Rozet>
      </span>
    );
  // Planda paketi reddedilen haber gelişme olarak paketsiz kalıyor (paketReddet): öneri "plana eklendi"
  // görünüyor, ret hiçbir yerde yazmıyordu. Başka geçerli paketi yoksa ret yanında yazılı.
  const pk = v.paketler.filter((p) => p.oneriId === oneri.id);
  const paketRet = oneri.durum === "planaEklendi" && pk.some((p) => p.reddedildi) && !pk.some((p) => p.durum !== "iptal");
  // Bilgi satırının notu plandaki kayıttan (oneriYeri); muhabir planı okuyamadığı için not çıkmıyor, rozet de
  // gizlenince gerçek kipte "plana eklendi" muhabirin ekranında hiçbir yerde görünmüyordu (gercek-coklu.mjs).
  if (planaGizle && oneri.durum === "planaEklendi" && !paketRet && oneriYeri(v, oneri)) return null;
  // Paketsiz giren öneri: rozetin yanında yalnız gelişmesinin plana girdiği (paket beklenmiyor).
  const paketsiz =
    oneri.durum === "planaEklendi" &&
    !paketRet &&
    !oneri.hafta &&
    oneri.bicim !== "canli" &&
    !pk.some((p) => p.durum !== "iptal") &&
    // Weekly'de paketli kabul edildi, paketi planı açılınca doğacak (Oneri.paketBekleniyor).
    !(oneri.paketBekleniyor && !pk.length) &&
    !v.canliYayinlar.some((c) => c.oneriId === oneri.id);
  /*
   * Haftalık gündeme eklenen öneri kayıtta "değerlendiriliyor" (sekmeler, karar bekleyen ona bağlı) ama plana
   * girmiştir (kullanıcı: "Değerlendirme" kafa karıştırıyordu): kalemi reddedilmemişse "Haftalık plana eklendi".
   * Değerlendirme etiketi yalnız değerlendirmeye alınan, plana girmemiş öneride.
   */
  const haftalikta = oneri.durum === "degerlendiriliyor" && v.haftalik.some((h) => h.kalemler.some((k) => k.oneriId === oneri.id && k.karar !== "ret"));
  return (
    <>
      {haftalikta ? (
        <span data-oneri-haftalikta>
          <Rozet ton={ONERI_DURUM_TONU.planaEklendi}>{t("odHaftalikta")}</Rozet>
        </span>
      ) : (
        <Rozet ton={ONERI_DURUM_TONU[oneri.durum]}>{t(ONERI_DURUM_ADI[oneri.durum])}</Rozet>
      )}
      {oneri.durum === "teklif" && oneri.teklifKabul && (
        <span data-oneri-teklif-kabul>
          <Rozet ton="iyi">{t("odTeklifKabul")}</Rozet>
        </span>
      )}
      {paketsiz && (
        <span data-oneri-paketsiz>
          <Rozet>{t("odGelismeOlarak")}</Rozet>
        </span>
      )}
      {paketRet && (
        <span data-oneri-paket-ret>
          <Rozet ton="kotu">{t("oneriPaketReddedildi")}</Rozet>
        </span>
      )}
    </>
  );
}

/*
 * Önerinin kaynağı tek yerde: muhabir, yönetici talimatı ya da Planlama'nın
 * elle girdiği muhabir dışı kaynak (ajans, resmî duyuru, başka birim).
 * Elle girilende giren de görünüyor; öneriyi soran ona soruyor.
 */
const KAYNAK_IKONU: Record<KaynakTuru, LucideIcon> = { muhabir: Ellipsis, ajans: Rss, resmi: Landmark, medya: Tv, kurum: Building2, diger: Ellipsis };

/** Kişisi olan öneride kişinin avatarı, olmayanda kaynağın ikonu. */
export function OneriAvatari({ oneri, d, boy = "kucuk" }: { oneri: Oneri; d: Durum; boy?: "" | "kucuk" | "buyuk" }) {
  const kisi = kisiBul(d, oneri.muhabirId ?? oneri.talimatVeren);
  if (kisi || !oneri.kaynakTuru) return <Avatar kisi={kisi} boy={boy} />;
  const Ikon = KAYNAK_IKONU[oneri.kaynakTuru];
  return (
    <span className={`avatar avatar-kaynak ${boy}`} aria-hidden="true">
      <Ikon size={boy === "buyuk" ? 26 : boy === "kucuk" ? 13 : 16} />
    </span>
  );
}

export function KaynakRozeti({ oneri }: { oneri: Oneri }) {
  const { t } = useDil();
  if (!oneri.kaynakTuru) return null;
  return (
    <span className="rozet rozet-vurgu rozet-kaynak">
      {/* Tek satır içi öğe: rozet esnek kutu, parçalar ayrı öğe olursa dar alanda üç satıra bölünüyordu. */}
      <span>
        {t(KAYNAK_ADI[oneri.kaynakTuru])}
        {oneri.kaynakAdi && (
          <>
            {" · "}
            <bdi dir="auto">{oneri.kaynakAdi}</bdi>
          </>
        )}
      </span>
    </span>
  );
}

/** Satır içinde kaynak; hücre biçiminde avatar ve altında giren. */
export function OneriKaynagi({ oneri, d, hucre = false, girensiz = false }: { oneri: Oneri; d: Durum; hucre?: boolean; girensiz?: boolean }) {
  const { t, ad } = useDil();
  const muhabir = kisiBul(d, oneri.muhabirId);
  const giren = kisiBul(d, oneri.giren);
  const ana = oneri.talimatVeren ? (
    <TalimatRozeti veren={kisiBul(d, oneri.talimatVeren)} />
  ) : muhabir ? (
    <span>{ad(muhabir)}</span>
  ) : oneri.kaynakTuru ? (
    <KaynakRozeti oneri={oneri} />
  ) : (
    <span>{t("atanmadi")}</span>
  );
  // Planlama'nın muhabire önerdiği haberde gönderen "önerdi", elle girilende "girdi".
  // Kartta giren yok (karar için gerekmiyor); pencerenin Plan & Öneri bölümünde.
  const girdi = !girensiz && giren && t(oneri.yon ? "onerdi" : "girdi", { kisi: ad(giren) });
  if (!hucre)
    return (
      <>
        {ana}
        {girdi && <span className="sonuk">· {girdi}</span>}
      </>
    );
  return (
    <span className="kisi-hucre">
      <OneriAvatari oneri={oneri} d={d} />
      <span>
        {ana}
        {girdi && (
          <>
            <br />
            <small className="sonuk">{girdi}</small>
          </>
        )}
      </span>
    </span>
  );
}

/** Aramada ve düz metin gereken yerde kaynağın adı. */
export const useKaynakMetni = () => {
  const { t, ad } = useDil();
  return (o: Oneri, d: Durum): string => {
    const kisi = kisiBul(d, o.muhabirId ?? o.talimatVeren);
    if (kisi) return ad(kisi);
    if (!o.kaynakTuru) return "";
    return o.kaynakAdi ? `${t(KAYNAK_ADI[o.kaynakTuru])} · ${o.kaynakAdi}` : t(KAYNAK_ADI[o.kaynakTuru]);
  };
};

export function OneriTablosu({ oneriler, d, kisa = false }: { oneriler: Oneri[]; d: Durum; kisa?: boolean }) {
  const { t, dil } = useDil();
  if (!oneriler.length) return <Bos metin={t("oneriYok")} />;
  return (
    <div className="tablo-sar">
      <table className="tablo kartli">
        <thead>
          <tr>
            <th>{t("zaman")}</th>
            <th>{t("kaynak")}</th>
            <th className="icerik-sutun">{t("haberBasligi")}</th>
            {!kisa && <th>{t("tur")}</th>}
            <th>{t("ulke")}</th>
            {!kisa && <th>{t("kanal")}</th>}
            <th>{t("durum")}</th>
            <th className="dar" aria-hidden="true" />
          </tr>
        </thead>
        <tbody>
          {oneriler.map((o) => (
            <tr key={o.id} className="tiklanir" onClick={() => git(`oneriler/${o.id}`)}>
              <td className="sonuk dar" data-etiket={t("zaman")}>
                {kisa && yerelGun(o.zaman) === bugun() ? "" : `${tarihYaz(yerelGun(o.zaman), dil, "kisa")} `}
                {saatYaz(o.zaman, dil)}
              </td>
              <td data-etiket={t("kaynak")}>
                <OneriKaynagi oneri={o} d={d} hucre />
              </td>
              <td className="birincil icerik-sutun">
                <a className="kalin" href={`#/oneriler/${o.id}`} onClick={(e) => e.stopPropagation()}>
                  <Icerik blok>{o.haberBasligi}</Icerik>
                </a>
                {o.paketBasligi && !kisa && (
                  <small className="sonuk">
                    PKG · <Icerik>{o.paketBasligi}</Icerik>
                  </small>
                )}
              </td>
              {!kisa && (
                <td data-etiket={t("tur")}>
                  <TurRozeti tur={o.tur} />
                </td>
              )}
              <td data-etiket={t("ulke")}>{t(ulkeAdi(o.ulke))}</td>
              {!kisa && (
                <td className="sonuk" data-etiket={t("kanal")}>
                  {t(KANAL_ADI[o.kanal])}
                </td>
              )}
              <td data-etiket={t("durum")}>
                <OneriDurumRozeti oneri={o} />
                <OneriPlanEtiketleri oneri={o} d={d} />
              </td>
              <td className="dar sonuk ok-hucre" onClick={(e) => (e.target as HTMLElement).closest("button") && e.stopPropagation()}>
                <EpostaOneriSil oneri={o} ikon />
                <ChevronRight size={16} className="yon" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/*
 * E-postadan doğmuş, karara girmemiş önerinin izsiz silinmesi (muhabirin
 * "günaydın"ı gibi). Planlama öneriyi çoğunlukla plan ekranlarında ve ana
 * sayfada kartta görüyor: düğme kartta, satırda, pencerede ve ayrıntıda.
 */
export function EpostaOneriSil({ oneri, ikon = false, sonra }: { oneri: Oneri; ikon?: boolean; sonra?: () => void }) {
  const { t } = useDil();
  const ben = useBen();
  const v = useVeri();
  if (!ben || !epostaOnerisiSilinir(ben, v, oneri)) return null;
  const sil = () => {
    if (!confirm(t("epostaOnerisiSilOnay"))) return;
    if (epostaOnerisiSil(ben, oneri.id)) {
      bildir(t("oneriSilindi"));
      sonra?.();
    }
  };
  return ikon ? (
    <button type="button" className="dugme dugme-sade dugme-ikon kotu-yazi" onClick={sil} title={t("sil")} aria-label={t("sil")} data-eposta-oneri-sil>
      <Trash2 size={15} />
    </button>
  ) : (
    <button type="button" className="dugme dugme-sade dugme-kucuk kotu-yazi oneri-sil" onClick={sil} data-eposta-oneri-sil>
      <Trash2 size={14} /> {t("sil")}
    </button>
  );
}

/**
 * Önerinin düştüğü planların etiketleri (Next Day, Weekly, Özel yayın):
 * kartta, listede ve ayrıntıda. Renk planın kendi rengi; etiket her an
 * kayıttan hesaplanıyor (oneriPlanlari.ts).
 */
/*
 * Etiketin ipucunda düştüğü plan (aynı haftanın iki plan kaydı olursa ikisi
 * de); `bagli` (öneri ayrıntısı) etikete basınca o planı açar: "Weekly"
 * yazıp listede görünmeyen öneride hangi plana baktığı görülsün.
 */
export function OneriPlanEtiketleri({ oneri, d, bagli = false }: { oneri: Oneri; d: Durum; bagli?: boolean }) {
  const { t, dil } = useDil();
  const ben = useBen();
  const e = oneriEtiketleri(d, oneri);
  if (!e.length) return null;
  const p = oneriEtiketPlanlari(d, oneri);
  const hedef = (x: (typeof e)[number]) =>
    x === "nextday"
      ? p.nextday.map((n) => ({ ad: tarihYaz(n.tarih, dil), yol: `#/nextday/${n.id}` }))
      : p.haftalik.map((h) => ({ ad: aralikYaz(h.baslangic, haftaSonu(h.baslangic), dil), yol: `#/haftalik/${h.id}` }));
  return (
    <span className="plan-etiketleri">
      {e.map((x) => {
        const h = hedef(x);
        const ipucu = h.length ? `${t(ONERI_ETIKET_ADI[x])} · ${h.map((y) => y.ad).join(" / ")}` : undefined;
        const sinif = `rozet rozet-plan renk-${x}`;
        // Planı göremeyene (muhabir) bağlantı değil: basınca "erişimin yok" açılıyordu.
        return bagli && h.length && sayfaGorebilir(ben, x === "nextday" ? "nextday" : "haftalik") ? (
          <a key={x} className={sinif} href={h[0].yol} title={ipucu} data-oneri-etiketi={x}>
            {t(ONERI_ETIKET_ADI[x])}
          </a>
        ) : (
          <span key={x} className={sinif} title={ipucu} data-oneri-etiketi={x}>
            {t(ONERI_ETIKET_ADI[x])}
          </span>
        );
      })}
    </span>
  );
}

/** Önerinin günü: tek gün ya da "15 Eki – 17 Eki"; eski haftalık öneride hafta ve gün. */
export function useOneriGunu() {
  const { t, dil } = useDil();
  return (o: Oneri) => {
    if (o.hafta && !o.hedefTarih) return `${t("haftalik")} · ${o.haftaGunu ? tarihYaz(o.haftaGunu, dil, "tam") : t("zamanaBagliDegil")}`;
    const a = oneriAraligi(o);
    if (!a) return "—";
    return a[0] === a[1] ? tarihYaz(a[0], dil, "tam") : `${tarihYaz(a[0], dil, "tam")} – ${tarihYaz(a[1], dil, "tam")}`;
  };
}
