import { ciktiDili } from "../ornekDili";
import { TarihGirdisi } from "./TarihSaat";
import { Check, ClipboardList, Hourglass, Lightbulb, Send, Undo2, X } from "lucide-react";
import { MasaOneriPenceresi } from "../ekranlar/oneri/MasaOnerisi";
import { useState } from "react";
import { AnmaGirdisi } from "./Anma";
import { Icerik, Kart, Pencere, Rozet, bildir, icerikAlani } from "./Parcalar";
import { metin, tarihYaz, useDil } from "../dil";
import { gorevTalebiGeriCek, gorevTalebiGonder, gorevTalebiKarar, paketGorevVer, paketReddet } from "../eylemler";
import { sartliBekleyen } from "../haftalik";
import { kisiBul, useVeri, type Bicim, type BirimId, type IcerikTuru, type Kisi, type Paket } from "../veri";
import { SORU_MASALARI } from "../masaSorusu";
import { birimAdi } from "../yapi";
import { bugun, gunFarki } from "../tarih";
import {
  gorevTalebiGeriCekebilir,
  yapabilir,
  gorevTalebiKarariVerebilir,
  gorevTalebiVerebilir,
  ileriGorevVerebilir,
  paketGorevVerebilir,
  masaOneriGonderebilir,
} from "../yetki";
import { BicimSecici, MuhabirSecici } from "../ekranlar/nextday/Formlar";
import { sartliKabulEt } from "./GorevlendirmeKarti";

/*
 * Plansız paket görevi (kullanıcı): Planlama ve Newsdesk muhabire bir plana
 * eklemeden paket görevi veriyor (Newsdesk yalnız o güne); Ekonomi, Program,
 * Spor aynı formla talep ediyor, talep Planlama'nın onayıyla göreve dönüyor.
 * Paket stokta takip ediliyor. Düğme Paketler ve Stok sayfasında ve
 * muhabirin profilinde.
 */

/*
 * Kol: Stok sayfasından verilen görev feature (stoka düşer); öbür yerlerden
 * verilen Planlama görevi haber, verilen günün Next Day planına girer (kullanıcı).
 */
export function GorevlendirDugmesi({ ben, muhabirId, tur }: { ben: Kisi; muhabirId?: string; tur?: IcerikTuru }) {
  const { t } = useDil();
  const [acik, setAcik] = useState(false);
  const verir = paketGorevVerebilir(ben);
  // Masa (Programlar, Ekonomi, Spor) görev talebi yerine öneri gönderir (kullanıcı: öneri muhabirin önerisi gibi gelsin).
  if (!verir && masaOneriGonderebilir(ben))
    return (
      <>
        <button type="button" className="dugme" onClick={() => setAcik(true)} data-gorevlendir="oneri">
          <Lightbulb size={15} /> {t("moOneriGonder")}
        </button>
        {acik && <MasaOneriPenceresi ben={ben} kapat={() => setAcik(false)} />}
      </>
    );
  if (!verir && !gorevTalebiVerebilir(ben)) return null;
  return (
    <>
      <button type="button" className="dugme" onClick={() => setAcik(true)} data-gorevlendir={verir ? "gorev" : "talep"}>
        <ClipboardList size={15} /> {t(verir ? "gvGorevlendir" : "gvTalepEt")}
      </button>
      {acik && <GorevPenceresi ben={ben} muhabirId={muhabirId} tur={tur} talep={!verir} kapat={() => setAcik(false)} />}
    </>
  );
}

function GorevPenceresi({ ben, muhabirId, tur, talep, kapat }: { ben: Kisi; muhabirId?: string; tur?: IcerikTuru; talep: boolean; kapat: () => void }) {
  const { t } = useDil();
  const v = useVeri();
  const B = bugun();
  // Newsdesk yalnız o güne görev veriyor; Planlama ve talep eden ileri tarihe de.
  const ileri = talep || ileriGorevVerebilir(ben);
  // Kimin için: verilen kol masa koluysa o masa (Stok'tan "Görevlendir" feature verir, masa değil).
  const [f, setF] = useState({ muhabirId: muhabirId ?? "", baslik: "", aciklama: "", bicim: "pkg" as Bicim, tarih: B, not: "", masa: (tur && (SORU_MASALARI as readonly string[]).includes(tur) ? tur : "") as BirimId | "", ...(tur && { tur }) });
  const hazir = !!kisiBul(v, f.muhabirId) && !!f.baslik.trim() && !!f.tarih && f.tarih >= B && (ileri || f.tarih === B);
  const gonder = () => {
    if (!hazir || !confirm(t("eminMisin"))) return;
    const { masa, ...g } = f;
    const id = talep ? gorevTalebiGonder(ben, g) : paketGorevVer(ben, { ...g, ...(masa && { masa }) });
    if (id) {
      bildir(t(talep ? "gvTalepGitti" : "gvVerildi"));
      kapat();
    }
  };
  return (
    <Pencere
      baslik={t(talep ? "gvTalepEt" : "gvPencereBaslik")}
      kapat={kapat}
      altBilgi={
        <button className="dugme" aria-disabled={!hazir} onClick={gonder} data-gorev-gonder>
          <Send size={15} className="yon" /> {t("gonder")}
        </button>
      }
    >
      <div className="form" data-gorev-formu>
        <div className="satir">
          {!muhabirId && (
            <label>
              {t("muhabir")}
              <MuhabirSecici deger={f.muhabirId} degistir={(id) => setF({ ...f, muhabirId: id })} />
            </label>
          )}
          <label>
            {t("gvGun")}
            <TarihGirdisi value={f.tarih} min={B} max={ileri ? undefined : B} disabled={!ileri} onChange={(e) => setF({ ...f, tarih: e.target.value })} data-gorev-tarih />
          </label>
          <label>
            {t("haberTuru")}
            <BicimSecici deger={f.bicim} degistir={(b) => setF({ ...f, bicim: b })} />
          </label>
          {/* Masa da seçilsin (kullanıcı): talepte değil, talebin masası talep edenin birimi. */}
          {!talep && (
            <label>
              {t("ogGorevMasa")}
              <select value={f.masa} onChange={(e) => setF({ ...f, masa: e.target.value as BirimId | "" })} data-gorev-masa>
                <option value="">{t("gvHaberMerkezi")}</option>
                {SORU_MASALARI.map((m) => (
                  <option key={m} value={m}>
                    {birimAdi(m)}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        <label>
          {t("onerilenPaketBasligi")}
          <input {...icerikAlani} value={f.baslik} onChange={(e) => setF({ ...f, baslik: e.target.value })} placeholder={metin("haberBasligiIpucu", ciktiDili())} data-gorev-baslik />
        </label>
        <label>
          {t("aciklama")}
          <textarea {...icerikAlani} value={f.aciklama} onChange={(e) => setF({ ...f, aciklama: e.target.value })} placeholder={metin("gelismeIpucu", ciktiDili())} data-gorev-aciklama />
        </label>
        <label>
          {t("not")}
          <AnmaGirdisi cokSatir rows={2} deger={f.not} degistir={(x) => setF({ ...f, not: x })} />
        </label>
      </div>
    </Pencere>
  );
}

/* Reddedilen talep talep edenin listesinde bir hafta kalıyor: gerekçesini görsün. */
const RED_GUNU = 7;

/**
 * Görev talepleri: Planlama bekleyenleri göreve çevirir ya da reddeder;
 * talep eden kendi taleplerini (bekleyen, son bir haftada reddedilen) görür.
 * Gösterecek bir şey yoksa çizilmez.
 */
export function GorevTalepleri({ ben }: { ben: Kisi }) {
  const { t } = useDil();
  const v = useVeri();
  const B = bugun();
  const liste = v.paketler
    .filter((p) => {
      if (!p.gorevTalebi || p.gorev) return false;
      if (p.durum === "taslak") return gorevTalebiKarariVerebilir(ben, p) || p.gorevTalebi.kisiId === ben.id;
      return !!p.gorevTalebi.red && p.gorevTalebi.kisiId === ben.id && gunFarki(p.gorevTalebi.red.zaman.slice(0, 10), B) <= RED_GUNU;
    })
    .sort((a, b) => Number(!a.kosulSon) - Number(!b.kosulSon) || (a.kosulSon ?? "").localeCompare(b.kosulSon ?? "") || (a.sonTarih ?? "").localeCompare(b.sonTarih ?? "")); // son günü yakın olan önce
  if (!liste.length) return null;
  const bekleyen = liste.filter((p) => p.durum === "taslak").length;
  return (
    <Kart baslik={t("gvTalepler")} ikon={<ClipboardList size={18} />} ek={String(bekleyen)}>
      <ul className="liste" data-gorev-talepleri>
        {liste.map((p) => (
          <TalepSatiri key={p.id} ben={ben} p={p} />
        ))}
      </ul>
    </Kart>
  );
}

export function TalepSatiri({ ben, p }: { ben: Kisi; p: Paket }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const [tarih, setTarih] = useState(p.sonTarih && p.sonTarih >= bugun() ? p.sonTarih : bugun());
  const [red, setRed] = useState<string | null>(null);
  const karar = gorevTalebiKarariVerebilir(ben, p);
  const talep = p.gorevTalebi!;
  return (
    <li data-gorev-talebi={p.id}>
      <div className="ad">
        <a href={`#/paketler/${p.id}`}>
          <Icerik blok>{p.baslik}</Icerik>
        </a>
        <small>
          {/* Arapça ad ile tarih yan yana yön karıştırmasın. */}
          <bdi>{ad(kisiBul(v, p.muhabirId))}</bdi> · <bdi>{p.sonTarih && tarihYaz(p.sonTarih, dil, "kisa")}</bdi> · <bdi>{ad(kisiBul(v, talep.kisiId))}</bdi> ({birimAdi(talep.birim)})
          {talep.red?.gerekce && (
            <>
              {" "}
              · <span dir="auto">{talep.red.gerekce}</span>
            </>
          )}
        </small>
        {red !== null && (
          <div className="satir-form">
            <input className="girdi" dir="auto" value={red} onChange={(e) => setRed(e.target.value)} placeholder={t("gerekce")} aria-label={t("gerekce")} data-gorev-red-gerekce />
            <button className="dugme dugme-kucuk dugme-kotu" onClick={() => gorevTalebiKarar(ben, p.id, false, { gerekce: red }) && bildir(t("gvReddedildi"))} data-gorev-red-onay>
              <X size={14} /> {t("reddet")}
            </button>
          </div>
        )}
      </div>
      {p.durum === "iptal" ? (
        <Rozet ton="kotu">{t("gvReddedildi")}</Rozet>
      ) : karar ? (
        <>
          <TarihGirdisi className="girdi" value={tarih} min={bugun()} onChange={(e) => setTarih(e.target.value)} aria-label={t("gvGun")} />
          <button
            className="dugme dugme-kucuk dugme-iyi"
            onClick={() => confirm(t("eminMisin")) && gorevTalebiKarar(ben, p.id, true, { tarih }) && bildir(t("gvVerildi"))}
            data-gorev-onayla={p.id}
          >
            <Check size={14} /> {t("gvGoreveCevir")}
          </button>
          {red === null && (
            <button className="dugme dugme-kucuk dugme-ikincil" onClick={() => setRed("")} data-gorev-reddet={p.id}>
              <X size={14} /> {t("reddet")}
            </button>
          )}
        </>
      ) : (
        <>
          <Rozet ton="uyari">{t("gvOnayBekliyor")}</Rozet>
          {gorevTalebiGeriCekebilir(ben, p) && (
            <button className="dugme dugme-kucuk dugme-ikincil" onClick={() => confirm(t("eminMisin")) && gorevTalebiGeriCek(ben, p.id)} data-gorev-geri-cek={p.id}>
              <Undo2 size={14} /> {t("geriCek")}
            </button>
          )}
        </>
      )}
    </li>
  );
}

/** Paket sayfasında görev künyesi: kim verdi, hangi gün; talepten geldiyse talep eden. */
export function GorevKunyesi({ p }: { p: Paket }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  if (!p.gorev && !p.gorevTalebi) return null;
  return (
    <p className="rozetler" data-gorev-kunyesi>
      <Rozet ton="vurgu">{t(p.gorev ? "gvGorevRozeti" : "gvTalepEt")}</Rozet>
      {p.gorev && (
        <small>
          <bdi>{ad(kisiBul(v, p.gorev.veren))}</bdi>
        </small>
      )}
      {p.gorevTalebi && (
        <small>
          {t("gvTalepEden")}: <bdi>{ad(kisiBul(v, p.gorevTalebi.kisiId))}</bdi> ({birimAdi(p.gorevTalebi.birim)})
        </small>
      )}
      {p.sonTarih && <small>{t("gvGun")}: {tarihYaz(p.sonTarih, dil, "kisa")}</small>}
    </p>
  );
}

/*
 * Haftalık toplantıda şartlı kabul edilen paketler: koşul gerçekleşince
 * Planlama onaylıyor (görev muhabire o an), gerçekleşmezse reddediyor. Next
 * Day'e geçen de burada: plan onayı onu kendiliğinden kabul etmiyor.
 */
export function SartliPaketler({ ben }: { ben: Kisi }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  if (!yapabilir(ben, "paketDegerlendir")) return null;
  // Koşulun son günü yakın olan önce (son günü olmayan sonda), sonra paketin günü.
  const liste = v.paketler
    .filter((p) => sartliBekleyen(p) && !p.ozelId)
    .sort((a, b) => Number(!a.kosulSon) - Number(!b.kosulSon) || (a.kosulSon ?? "").localeCompare(b.kosulSon ?? "") || (a.sonTarih ?? "").localeCompare(b.sonTarih ?? ""));
  if (!liste.length) return null;
  return (
    <Kart baslik={t("sartliBekleyenler")} ikon={<Hourglass size={18} />} ek={String(liste.length)}>
      <ul className="liste" data-sartli-paketler>
        {liste.map((p) => {
          const plan = v.planlar.find((x) => x.id === p.planId);
          return (
            <li key={p.id} data-sartli-paket={p.id}>
              <div className="ad">
                <a href={`#/paketler/${p.id}`}>
                  <Icerik blok>{p.baslik}</Icerik>
                </a>
                <small>
                  <bdi>{ad(kisiBul(v, p.muhabirId))}</bdi>
                  {plan && (
                    <>
                      {" "}
                      · <bdi>{tarihYaz(plan.tarih, dil, "kisa")}</bdi>
                    </>
                  )}{" "}
                  · <span dir="auto">{p.kosul}</span>
                  {p.kosulSon && (
                    <span className={p.kosulSon < bugun() ? "kotu-yazi" : ""} data-kosul-son={p.kosulSon < bugun() ? "gecti" : "var"}>
                      {" "}
                      · {t("kosulSonKisa", { gun: tarihYaz(p.kosulSon, dil, "kisa") })}
                    </span>
                  )}
                </small>
              </div>
              <button className="dugme dugme-kucuk dugme-iyi" onClick={() => confirm(t("paketKabulOnay")) && sartliKabulEt(ben, p, t)} data-sartli-kabul>
                <Check size={14} /> {t("kabulEt")}
              </button>
              <button className="dugme dugme-kucuk dugme-kotu" onClick={() => confirm(t("paketRetOnay")) && paketReddet(ben, p.id)} data-sartli-ret>
                <X size={14} /> {t("reddet")}
              </button>
            </li>
          );
        })}
      </ul>
    </Kart>
  );
}
