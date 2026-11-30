import { KisiCipi } from "./KisiCipi";
import { CheckCircle, CircleSlash, Undo2 } from "lucide-react";
import { useState } from "react";
import { tarihYaz, useDil } from "../dil";
import { TarihGirdisi } from "./TarihSaat";
import { bugun, gunEkle } from "../tarih";
import { masaYayinKarari, paketIsaretKarar, paketIsaretle, yapilmamaNedeni } from "../eylemler";
import { kisiBul, useVeri, type Kisi, type Paket, type YapilmamaNedeni } from "../veri";
import { masaYayinKarariVerebilir, paketIsaretOnaylayabilir, paketIsaretleyebilir } from "../yetki";
import { Icerik, Kart, Rozet, bildir } from "./Parcalar";

/*
 * Paketin sonucu: muhabir "Yapıldı" ya da sebebiyle "Yapılmadı" der, yetkili
 * onaylar ya da geri çevirir. Kritik geçiş, onay soruluyor. Muhabirin
 * işlerinde ve paket sayfasında aynı bileşen.
 */
export function PaketSonucDugmeleri({ ben, paket: p, kucuk = false }: { ben: Kisi; paket: Paket; kucuk?: boolean }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const [sebep, setSebep] = useState<string | null>(null);
  const [neden, setNeden] = useState<YapilmamaNedeni | null>(null);
  const [gun, setGun] = useState("");
  const k = kucuk ? " dugme-kucuk" : "";
  if (p.isaret) {
    const i = p.isaret;
    return (
      <div className="dugmeler" data-paket-isaret={p.id}>
        <Rozet ton="uyari">
          {p.masaTakibi ? t(i.tur === "yapildi" ? "mtTeslimEdildi" : "mtYapilmadiDedi") : `${t("isaretOnayBekliyor")} · ${t(i.tur === "yapildi" ? "yapildi" : "yapilmadi")}`}
        </Rozet>
        {i.sebep && (
          <span dir="auto" className="soluk">
            {ad(kisiBul(v, i.kisiId))}: {i.neden && <b>{t(NEDEN_ADI[i.neden])}{i.ertelemeGunu ? ` → ${tarihYaz(i.ertelemeGunu, dil, "kisa")}` : ""} · </b>}
            {i.sebep}
          </span>
        )}
        <MasaYayinDugmeleri ben={ben} paket={p} kucuk={kucuk} />
        {paketIsaretOnaylayabilir(ben, p) && (
          <>
            <button type="button" className={`dugme dugme-iyi${k}`} onClick={() => confirm(t("isaretOnayOnay")) && paketIsaretKarar(ben, p.id, true) && bildir(t("bKaydedildi"))} data-isaret-onayla>
              <CheckCircle size={14} /> {t("isaretOnayla")}
            </button>
            <button type="button" className={`dugme dugme-ikincil${k}`} onClick={() => confirm(t("isaretRetOnay")) && paketIsaretKarar(ben, p.id, false) && bildir(t("bKaydedildi"))} data-isaret-geri>
              <Undo2 size={14} /> {t("isaretGeriCevir")}
            </button>
          </>
        )}
      </div>
    );
  }
  if (!paketIsaretleyebilir(ben, p, v)) return <MasaYayinDugmeleri ben={ben} paket={p} kucuk={kucuk} />;
  if (sebep !== null)
    return (
      <div className="form form-kutu" data-yapilmadi-formu={p.id}>
        <NedenSecimi neden={neden} sec={setNeden} erteleme={!!p.oneriId} />
        {neden === "ertelendi" && (
          <label>
            {t("ynErtelemeGunu")}
            <TarihGirdisi value={gun} min={gunEkle(bugun(), 1)} onChange={(e) => setGun(e.target.value)} data-erteleme-gunu />
          </label>
        )}
        <label>
          {t("yapilmadiSebep")}
          <textarea dir="auto" rows={2} value={sebep} onChange={(e) => setSebep(e.target.value)} autoFocus data-yapilmadi-sebep />
        </label>
        <div className="form-alt">
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => setSebep(null)}>
            {t("iptal")}
          </button>
          <button
            type="button"
            className="dugme dugme-kotu dugme-kucuk"
            disabled={!sebep.trim() || !neden || (neden === "ertelendi" && !(gun > bugun()))}
            onClick={() => confirm(t("yapilmadiOnayi")) && paketIsaretle(ben, p.id, "yapilmadi", sebep, neden ?? undefined, neden === "ertelendi" ? gun : undefined) && (setSebep(null), setNeden(null), bildir(t("bIsaretGonderildi")))}
            data-yapilmadi-gonder
          >
            {t("yapilmadi")}
          </button>
        </div>
      </div>
    );
  return (
    <div className="dugmeler">
      <button type="button" className={`dugme dugme-iyi${k}`} onClick={() => confirm(t("yapildiOnayi")) && paketIsaretle(ben, p.id, "yapildi") && bildir(t("bIsaretGonderildi"))} data-paket-yapildi={p.id}>
        <CheckCircle size={14} /> {t("yapildi")}
      </button>
      <button type="button" className={`dugme dugme-ikincil${k}`} onClick={() => setSebep("")} data-paket-yapilmadi={p.id}>
        <CircleSlash size={14} /> {t("yapilmadi")}
      </button>
    </div>
  );
}

/* İki tür: muhabir raporu yalnız "muhabir yapamadı"yı yapılmayan sayıyor; seçilmeden gönderilmez. */
const NEDEN_ADI = { haber: "ynHaber", muhabir: "ynMuhabir", ertelendi: "ynErtelendi" } as const;

/* "Ertelendi" yalnız işaretlerken (yeni gün sorulur); kapanmış paketin türü sonradan ertelemeye çevrilmez. */
function NedenSecimi({ neden, sec, erteleme = false }: { neden: YapilmamaNedeni | null; sec: (n: YapilmamaNedeni) => void; erteleme?: boolean }) {
  const { t } = useDil();
  return (
    <div className="dugmeler" role="radiogroup" aria-label={t("ynNeden")} data-yapilmama-nedeni>
      {(erteleme ? (["haber", "muhabir", "ertelendi"] as const) : (["haber", "muhabir"] as const)).map((n) => (
        <button key={n} type="button" role="radio" aria-checked={neden === n} className={`dugme dugme-kucuk${neden === n ? "" : " dugme-ikincil"}`} onClick={() => sec(n)} data-neden={n}>
          {t(NEDEN_ADI[n])}
        </button>
      ))}
    </div>
  );
}

/*
 * Kapanmış "yapılmadı"nın satırı paket sayfasında: tür, sebep, kim dedi;
 * onay yetkilisi türü değiştirir (bugünkü iptal ziyaret gibi yanlış türle kapanan).
 */
export function YapilmadiSatiri({ ben, paket: p }: { ben: Kisi; paket: Paket }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const [acik, setAcik] = useState(false);
  const y = p.yapilmadi;
  if (!y || p.durum !== "iptal") return null;
  const yetkili = paketIsaretOnaylayabilir(ben, p);
  return (
    <div className="kart" data-yapilmadi-satiri={y.neden ?? "muhabir"}>
      <div className="dugmeler">
        <Rozet ton={y.neden === "ertelendi" ? "uyari" : "kotu"}>{y.neden === "ertelendi" ? `${t("ynErtelendi")}${y.ertelemeGunu ? ` → ${tarihYaz(y.ertelemeGunu, dil, "kisa")}` : ""}` : t(y.neden === "haber" ? "ynHaber" : "yapilmadi")}</Rozet>
        <span dir="auto">{y.sebep}</span>
        <small className="sonuk">{ad(kisiBul(v, y.kisiId))}</small>
        {yetkili && !acik && y.neden !== "ertelendi" && (
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => setAcik(true)} data-yapilmadi-tur-degistir>
            {t("ynDegistir")}
          </button>
        )}
      </div>
      {yetkili && acik && (
        <div className="ara-ust-2">
          <NedenSecimi neden={y.neden ?? "muhabir"} sec={(n) => { if (yapilmamaNedeni(ben, p.id, n)) bildir(t("bKaydedildi")); setAcik(false); }} />
        </div>
      )}
    </div>
  );
}

/*
 * Onay kuyruğu: muhabirlerin onay bekleyen "yapıldı / yapılmadı"
 * işaretleri, onaylayabilen kişinin ana sayfasının başında (düzenden
 * bağımsız, kaçırılmasın). Her satırda onay ve geri çevirme.
 */
export function OnayKuyrugu({ ben }: { ben: Kisi }) {
  const { t } = useDil();
  const v = useVeri();
  if (!paketIsaretOnaylayabilir(ben)) return null;
  // Masanın takibindeki paketin teslimi masanın kartında (MasaTakibi), Planlama'nın kuyruğunda değil.
  const liste = v.paketler.filter((p) => p.isaret && p.durum === "onaylandi" && !p.masaTakibi).sort((a, b) => a.isaret!.zaman.localeCompare(b.isaret!.zaman));
  if (!liste.length) return null;
  return (
    <Kart baslik={t("psOnayBekleyen")} ikon={<CheckCircle size={18} />} ek={String(liste.length)}>
      <ul className="liste" data-onay-kuyrugu>
        {liste.map((p) => (
          <li key={p.id} data-kuyruk={p.id}>
            <div className="ad">
              <a href={`#/paketler/${p.id}`}>
                <Icerik blok>{p.baslik}</Icerik>
              </a>
              <small>{p.kod}</small>
            </div>
            <KisiCipi ben={ben} kisi={kisiBul(v, p.muhabirId ?? p.isaret!.kisiId)} konu={p.baslik} />
            <PaketSonucDugmeleri ben={ben} paket={p} kucuk />
          </li>
        ))}
      </ul>
    </Kart>
  );
}

/*
 * Masanın takibindeki paketin sonu: "Yayınlandı" ya da sebebiyle
 * "Yayınlanmadı" (eylemler.ts → masaYayinKarari). Muhabirin teslimini
 * beklemeden de verilir.
 */
export function MasaYayinDugmeleri({ ben, paket: p, kucuk = false }: { ben: Kisi; paket: Paket; kucuk?: boolean }) {
  const { t } = useDil();
  const [sebep, setSebep] = useState<string | null>(null);
  if (!masaYayinKarariVerebilir(ben, p)) return null;
  const k = kucuk ? " dugme-kucuk" : "";
  if (sebep !== null)
    return (
      <div className="form form-kutu" data-yayinlanmadi-formu={p.id}>
        <label>
          {t("mtSebep")}
          <textarea dir="auto" rows={2} value={sebep} onChange={(e) => setSebep(e.target.value)} autoFocus data-yayinlanmadi-sebep />
        </label>
        <div className="form-alt">
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => setSebep(null)}>
            {t("iptal")}
          </button>
          <button
            type="button"
            className="dugme dugme-kotu dugme-kucuk"
            disabled={!sebep.trim()}
            onClick={() => confirm(t("mtYayinlanmadiOnay")) && masaYayinKarari(ben, p.id, false, sebep) && (setSebep(null), bildir(t("bKaydedildi")))}
            data-yayinlanmadi-gonder
          >
            {t("mtYayinlanmadi")}
          </button>
        </div>
      </div>
    );
  return (
    <span className="dugmeler" data-masa-yayin={p.id}>
      <button type="button" className={`dugme dugme-iyi${k}`} onClick={() => confirm(t("mtYayinlandiOnay")) && masaYayinKarari(ben, p.id, true) && bildir(t("bKaydedildi"))} data-masa-yayinlandi={p.id}>
        <CheckCircle size={14} /> {t("mtYayinlandi")}
      </button>
      <button type="button" className={`dugme dugme-ikincil${k}`} onClick={() => setSebep("")} data-masa-yayinlanmadi={p.id}>
        <CircleSlash size={14} /> {t("mtYayinlanmadi")}
      </button>
    </span>
  );
}
