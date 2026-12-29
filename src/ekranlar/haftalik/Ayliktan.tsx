import { CalendarRange, SquareArrowOutUpRight } from "lucide-react";
import { useState } from "react";
import { Icerik, Pencere, Rozet, bildir, icerikAlani } from "../../bilesenler/Parcalar";
import { haftayaDusenler, isKodlari, olayKalemGunleri, olayParcalari, olaySonu, type AylikParca, type HaftayaDusen } from "../../aylik";
import { aralikYaz, gunAdi, tarihYaz, useDil, type Anahtar } from "../../dil";
import { aylikHaftaDisi, aylikKalemHali, aylikOlayiGundemeEkle } from "../../eylemler";
import { haftaSonu, haftaninDosyalari } from "../../haftalik";
import { ciktiDili, ciktiYonu } from "../../ornekDili";
import { useBen } from "../../oturum";
import { useVeri, type HaftalikKalem, type HaftalikPlan, type Kisi } from "../../veri";
import { haftalikDuzenler, sayfaGorebilir, yapabilir } from "../../yetki";
import { OlayBelgesi } from "../aylik/OlayBelgesi";
import { useArayuz } from "../belge/Parcalar";
import { Bolum } from "../nextday/Bolumler";

/*
 * Aylık plandan bu haftaya düşen olaylar (kullanıcı: üstüne basınca aylıktaki ayrıntılar görünsün, aktarma sağlıklı
 * olsun): karar bekleyenler, gündemdekiler, altta kapalı "bu hafta alınmayacak". Satıra basınca olayın aylıktaki kaydı
 * pencerede; gündeme alma da orada, gün, dosya ve parça seçilerek.
 */
// Aylığı göremeyen birim olayın yalnız adını ve gününü görür; ekip ve görevlendirme aylık planın bilgisi.
const ayrintiGorur = (ben: Kisi, hafta: HaftalikPlan) => sayfaGorebilir(ben, "aylik") || haftalikDuzenler(ben, hafta);

export function AyliktanBolumu({ ben, hafta, ekleyebilir }: { ben: Kisi; hafta: HaftalikPlan; ekleyebilir: boolean }) {
  const { t } = useDil();
  const l = haftayaDusenler(useVeri(), hafta);
  const [acik, setAcik] = useState<string | null>(null);
  if (!l.length) return null;
  const bekleyen = l.filter((x) => !x.kalemId && !x.alinmaz);
  const gundemde = l.filter((x) => x.kalemId);
  const alinmayan = l.filter((x) => x.alinmaz);
  const secili = l.find((x) => x.olay.id === acik);
  const satir = (x: HaftayaDusen) => <OlaySatiri key={x.olay.id} ben={ben} hafta={hafta} x={x} ekleyebilir={ekleyebilir} ac={ayrintiGorur(ben, hafta) ? () => setAcik(x.olay.id) : undefined} />;
  return (
    <Bolum no="▤" baslik={t("ayAylikPlandan")} ek={String(bekleyen.length || l.length)}>
      <div data-aylik-plandan>
        {(bekleyen.length > 0 || gundemde.length > 0) && (
          <ul className="liste">
            {bekleyen.map(satir)}
            {gundemde.map(satir)}
          </ul>
        )}
        {alinmayan.length > 0 && (
          <details data-aylik-alinmayan>
            <summary className="sonuk-yazi">
              {t("hfAyAlinmayan")} ({alinmayan.length})
            </summary>
            <ul className="liste">{alinmayan.map(satir)}</ul>
          </details>
        )}
      </div>
      {secili && <AylikOlayPenceresi ben={ben} hafta={hafta} x={secili} ekleyebilir={ekleyebilir} kapat={() => setAcik(null)} />}
    </Bolum>
  );
}

function OlaySatiri({ ben, hafta, x, ekleyebilir, ac }: { ben: Kisi; hafta: HaftalikPlan; x: HaftayaDusen; ekleyebilir: boolean; ac?: () => void }) {
  const { t, dil } = useDil();
  const o = x.olay;
  const ic = (
    <>
      <b>
        <Icerik blok>{[o.yer, o.baslik].filter(Boolean).join(" / ")}</Icerik>
      </b>
      <small>
        {olaySonu(o) > o.tarih ? aralikYaz(o.tarih, olaySonu(o), dil) : tarihYaz(o.tarih, dil)}
        {o.tarihTbc && " · DATE TBC"}
        {isKodlari(o).length > 0 && (
          <>
            {" · "}
            <bdi dir="ltr">{isKodlari(o).join(" / ")}</bdi>
          </>
        )}
        {x.plan.durum !== "onayli" && ` · ${t("hfAyTaslak")}`}
      </small>
    </>
  );
  return (
    <li>
      {ac ? (
        <button type="button" className="ad ayliktan-ac" onClick={ac} data-aylik-olay-ac={o.id}>
          {ic}
        </button>
      ) : (
        <div className="ad">{ic}</div>
      )}
      <span className="ayliktan-islem">
        {x.kalemId && (
          <Rozet ton="iyi">
            {t("ayGundemde")} · {x.kalemGunleri.filter(Boolean).sort().map((g) => gunAdi(g, dil)).join(", ")}
          </Rozet>
        )}
        {ekleyebilir && x.alinmaz && (
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => aylikHaftaDisi(ben, hafta.id, o.id, false)} data-aylik-geri={o.id}>
            {t("hfAyGeriAl")}
          </button>
        )}
        {ekleyebilir && !x.kalemId && !x.alinmaz && (
          <>
            <button type="button" className="dugme dugme-sade dugme-kucuk" onClick={() => aylikHaftaDisi(ben, hafta.id, o.id, true)} data-aylik-alma={o.id}>
              {t("hfAyAlinmayan")}
            </button>
            <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={ac} data-aylik-gundeme={o.id}>
              {t("gundemeEkle")}
            </button>
          </>
        )}
      </span>
    </li>
  );
}

const PARCA_ADI: Record<AylikParca, Anahtar> = { pkg: "hfAyPkg", canli: "hfAyCanli", ekip: "hfAyEkip" };

/* Olayın aylıktaki kaydı ve altında gündeme alma: hazır gelen seçimle tek basış, istenirse gün, dosya, parça değişir. */
function AylikOlayPenceresi({ ben, hafta, x, ekleyebilir, kapat }: { ben: Kisi; hafta: HaftalikPlan; x: HaftayaDusen; ekleyebilir: boolean; kapat: () => void }) {
  const { t, dil } = useDil();
  const v = useVeri();
  const o = x.olay;
  const gunler = olayKalemGunleri(o, hafta.baslangic, haftaSonu(hafta.baslangic));
  const bos = gunler.filter((g) => !x.kalemGunleri.includes(g));
  // Kapsamı gün gün yazılmış olayda bütün günler, yazılmamışta yalnız ilk gün: aynı metin beş güne açılıyordu.
  const kapsamli = o.gunler.some((g) => g.satirlar.length && gunler.includes(g.tarih));
  const kardes = v.haftalik.flatMap((h) => h.kalemler).find((k) => k.aylikOlayId === o.id);
  const dosyalar = [...new Set([...haftaninDosyalari(hafta), kardes?.baslikId ?? ""])].map((id) => v.basliklar.find((b) => b.id === id && b.aktif)).filter((b) => !!b);
  const [secili, setSecili] = useState<string[]>(() => (x.kalemId ? [] : kapsamli ? bos : bos.slice(0, 1)));
  const [dosya, setDosya] = useState(() => (dosyalar.some((b) => b.id === kardes?.baslikId) ? kardes!.baslikId! : ""));
  const [yeniDosya, setYeniDosya] = useState("");
  const [haric, setHaric] = useState<AylikParca[]>(kardes?.aylikHaric ?? []);
  const parcalar = [...new Set(gunler.flatMap((g) => olayParcalari(aylikKalemHali(v, hafta, o, g))))];
  const sec = <T,>(l: T[], y: T, var_: boolean) => (var_ ? [...l, y] : l.filter((z) => z !== y));
  const hazir = secili.length > 0 && (dosya !== "yeni" || !!yeniDosya.trim());
  const ekle = () => {
    if (!aylikOlayiGundemeEkle(ben, hafta.id, o.id, { gunler: secili, baslikId: dosya === "yeni" ? undefined : dosya, yeniBaslik: dosya === "yeni" ? yeniDosya : undefined, haric })) return bildir(t("asYapilamadi"));
    bildir(t("bAyGundemeAlindi"));
    kapat();
  };
  return (
    <Pencere
      genis
      baslik={o.baslik}
      icerikBasligi
      alt={`${olaySonu(o) > o.tarih ? aralikYaz(o.tarih, olaySonu(o), dil) : tarihYaz(o.tarih, dil)}${x.plan.durum !== "onayli" ? ` · ${t("hfAyTaslak")}` : ""}`}
      kapat={kapat}
    >
      <div className="form" data-aylik-olay-penceresi={o.id}>
        <article className="cikti ay-belge ay-olay-belge" dir={ciktiYonu()} lang={ciktiDili()}>
          <OlayBelgesi o={o} d={v} ayrintili />
        </article>
        {ekleyebilir && bos.length > 0 && (
          <div className="form form-kutu" data-aylik-secim>
            <fieldset className="ayliktan-gunler">
              <legend>{t("hfAyGunler")}</legend>
              {gunler.map((g) => (
                <label key={g}>
                  <input type="checkbox" checked={secili.includes(g) || !bos.includes(g)} disabled={!bos.includes(g)} onChange={(e) => setSecili(sec(secili, g, e.target.checked))} data-aylik-gun={g} />
                  {gunAdi(g, dil)} {tarihYaz(g, dil, "kisa")}
                </label>
              ))}
            </fieldset>
            {parcalar.length > 0 && (
              <fieldset className="ayliktan-gunler">
                <legend>{t("hfAyParcalar")}</legend>
                {parcalar.map((p) => (
                  <label key={p}>
                    <input type="checkbox" checked={!haric.includes(p)} onChange={(e) => setHaric(sec(haric, p, !e.target.checked))} data-aylik-parca={p} />
                    {t(PARCA_ADI[p])}
                  </label>
                ))}
              </fieldset>
            )}
            <div className="satir">
              <label>
                {t("hfAyDosya")}
                <select value={dosya} onChange={(e) => setDosya(e.target.value)} data-aylik-dosya>
                  <option value="">{t("dosyasiz")}</option>
                  {dosyalar.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.ad}
                    </option>
                  ))}
                  {yapabilir(ben, "baslikYonet") && <option value="yeni">{t("yeniDosya")}…</option>}
                </select>
              </label>
              {dosya === "yeni" && (
                <label>
                  {t("yeniDosya")}
                  <input {...icerikAlani} value={yeniDosya} onChange={(e) => setYeniDosya(e.target.value)} data-aylik-yeni-dosya />
                </label>
              )}
            </div>
          </div>
        )}
        <div className="form-alt">
          {sayfaGorebilir(ben, "aylik") && (
            <a className="dugme dugme-ikincil" href={`#/aylik/${x.plan.id}/${o.id}`} data-aylikta-ac>
              <SquareArrowOutUpRight size={16} /> {t("hfAyAc")}
            </a>
          )}
          {ekleyebilir && bos.length > 0 && (
            <button type="button" className="dugme" disabled={!hazir} onClick={ekle} data-aylik-onayla>
              {t("hfAyGunSec", { n: secili.length })}
            </button>
          )}
        </div>
      </div>
    </Pencere>
  );
}

/* Aylıktan gelen kalemde çip (öneri çipi gibi): aylıktaki kayıt plan ekranının üstünde açılır. */
export function AyligiAc({ hafta, kalem, kisa = false }: { hafta: HaftalikPlan; kalem: HaftalikKalem; kisa?: boolean }) {
  const { t } = useDil();
  const ben = useBen();
  const v = useVeri();
  const arayuz = useArayuz();
  const [acik, setAcik] = useState(false);
  if (!kalem.aylikOlayId || !ben || !ayrintiGorur(ben, hafta)) return null;
  const plan = v.aylik.find((a) => a.olaylar?.some((o) => o.id === kalem.aylikOlayId));
  const olay = plan?.olaylar?.find((o) => o.id === kalem.aylikOlayId);
  if (!plan || !olay) return null;
  const x: HaftayaDusen = haftayaDusenler(v, hafta).find((y) => y.olay.id === olay.id) ?? { plan, olay, gun: olay.tarih, kalemId: kalem.id, kalemGunleri: [], alinmaz: false };
  return (
    <>
      <button type="button" className={`oneri-cipi${kisa ? " kisa" : ""}`} lang={arayuz.lang} dir={arayuz.dir} onClick={() => setAcik(true)} title={t("ayAylikPlandan")} {...(kisa && { "aria-label": t("ayAylikPlandan") })} data-kalem-aylik={olay.id}>
        <CalendarRange size={14} aria-hidden />
        {!kisa && <span>{t("hfAyCip")}</span>}
      </button>
      {acik && <AylikOlayPenceresi ben={ben} hafta={hafta} x={x} ekleyebilir={haftalikDuzenler(ben, hafta)} kapat={() => setAcik(false)} />}
    </>
  );
}
