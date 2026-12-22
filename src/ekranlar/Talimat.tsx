import { AlertTriangle, Check, ClipboardList, Lock, MessageSquare, Newspaper, Send, Trash2, Undo2, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Avatar, Bos, Icerik, Kart, Rozet, bildir } from "../bilesenler/Parcalar";
import { TALIMAT_SONUCU } from "../salon";
import { saatYaz, tarihYaz, useDil, type Anahtar, type Dil } from "../dil";

const zamanYaz = (z: string, dil: Dil) => `${tarihYaz(z.slice(0, 10), dil, "kisa")} ${saatYaz(z, dil)}`;
import { isSil, talimatBasla, talimatGeriAl, talimatKarar, talimatMesajYaz, talimatOkundu, talimatOzelNot, talimatTeslim } from "../eylemler";
import { haberinYeri, sonTarihDurumu, talimatDurumu, talimatSorumlulari, talimatSorumlusuMu, talimatiGorebilir } from "../talimat";
import { TALIMAT_DURUM_ADI, TALIMAT_DURUM_TONU } from "./talimatAdlari";
import { TalimatAdimlari, TalimatGelismeleri } from "./TalimatAdimlari";
import { bugun } from "../tarih";
import { kisiBul, useVeri, type Kisi } from "../veri";
import { birimAdi } from "../yapi";

/*
 * Talimatın sayfası (kullanıcı: bildirimden ayrıntısı açılmıyordu; tek tuşla bitti sayılıp
 * kayboluyordu). Bildirim, şerit ve listeler buraya iner. Sorumlu açınca okundu sayılır; ne yapıldığını
 * yazıp teslim eder, veren kabul edince kapanır ya da notla geri gönderir. Kişiye özel not yalnız o
 * sorumluya ve verene görünür. Altında soru-cevap ipliği. Kurallar talimat.ts.
 */
export default function TalimatSayfasi({ ben, id }: { ben: Kisi; id?: string }) {
  const { t, ad, dil } = useDil();
  const v = useVeri();
  const x = (v.isler ?? []).find((y) => y.id === id && y.talimat);
  const [teslimNotu, setTeslimNotu] = useState("");
  const [geriNotu, setGeriNotu] = useState("");
  const [geriAcik, setGeriAcik] = useState(false);
  const [mesaj, setMesaj] = useState("");
  const sorumluyum = !!x && talimatSorumlusuMu(x, ben.id);
  // Sorumlu açınca okundu: veren kimin gördüğünü bilsin.
  useEffect(() => {
    if (x && sorumluyum && !x.okuyanlar?.[ben.id]) talimatOkundu(ben, x.id);
  }, [x?.id, sorumluyum]);
  if (!x || !talimatiGorebilir(x, ben)) return <Bos metin={t("tlYok")} ikon={<ClipboardList size={28} />} />;

  const B = bugun();
  const durum = talimatDurumu(x, B);
  const veren = x.olusturan === ben.id || !!ben.hesapYoneticisi;
  const sorumlular = talimatSorumlulari(x);
  const st = sonTarihDurumu(x, B);
  const yazabilir = !x.silindi && (x.olusturan === ben.id || sorumluyum);
  const kapali = x.durum === "bitti" || !!x.silindi;
  const haber = x.haberOneriId ? haberinYeri(v, x.haberOneriId) : null;

  return (
    <div className={`talimat-sayfasi${x.acil ? " acil" : ""}`} data-talimat={x.id} data-talimat-durum={durum}>
      <header className="talimat-bas">
        <span className="talimat-ust">
          <ClipboardList size={16} /> {t("tlTalimat")}
          {x.acil && (
            <Rozet ton="kotu">
              <AlertTriangle size={12} /> {t("tlAcil")}
            </Rozet>
          )}
          <Rozet ton={TALIMAT_DURUM_TONU[durum]}>
            <span data-talimat-durum-adi>{t(TALIMAT_DURUM_ADI[durum])}</span>
          </Rozet>
          <span className="talimat-ust-sag">
            <a href="#/talimatlar">{t("mTalimatlar")}</a>
            {veren &&
              (x.silindi ? (
                <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => talimatGeriAl(ben, x.id) && bildir(t("bTlGeriAlindi"))} data-talimat-geri-al>
                  <Undo2 size={15} /> {t("geriAl")}
                </button>
              ) : (
                <button type="button" className="dugme dugme-sade dugme-ikon" onClick={() => confirm(t("eminMisin")) && isSil(ben, x.id) && bildir(t("bTlKaldirildi"))} title={t("tlKaldir")} aria-label={t("tlKaldir")} data-talimat-kaldir>
                  <Trash2 size={15} />
                </button>
              ))}
          </span>
        </span>
        <h1 dir="auto">{x.baslik}</h1>
        <dl className="talimat-kunye">
          <dt>{t("tlVeren")}</dt>
          <dd>
            {ad(kisiBul(v, x.olusturan))} · {tarihYaz(x.zaman.slice(0, 10), dil, "kisa")}
          </dd>
          {x.sonTarih && (
            <>
              <dt>{t("tlSonTarih")}</dt>
              <dd>
                <Rozet ton={st === "gecikti" ? "kotu" : st === "yakin" ? "uyari" : undefined}>{tarihYaz(x.sonTarih, dil, "uzun")}</Rozet>
              </dd>
            </>
          )}
          <dt>{t("tlSorumlular")}</dt>
          <dd className="talimat-sorumlular">
            {sorumlular.map((k) => (
              <span key={k} className="cip" data-talimat-sorumlu={k} data-okudu={x.okuyanlar?.[k] ? "1" : "0"} title={x.okuyanlar?.[k] ? `${t("tlOkudu")} · ${zamanYaz(x.okuyanlar[k], dil)}` : t("tlOkumadi")}>
                {ad(kisiBul(v, k))} {x.okuyanlar?.[k] ? <Check size={13} aria-label={t("tlOkudu")} /> : null}
              </span>
            ))}
          </dd>
          {!!x.birimler?.length && (
            <>
              <dt>{t("tlBilgi")}</dt>
              <dd>
                {x.birimler.map((b) => (
                  <span key={b} className="cip cip-vurgu">
                    <Users size={13} /> {birimAdi(b)}
                  </span>
                ))}
              </dd>
            </>
          )}
        </dl>
        {x.aciklama && (
          <p className="talimat-aciklama" dir="auto">
            {x.aciklama}
          </p>
        )}
      </header>

      {/* Haber talimatı: haberin nerede olduğu (Planlama'da, planda, üretimde, yayında) ve kaydı. */}
      {haber && (
        <Kart baslik={t("tlHaber")} ikon={<Newspaper size={16} />} className="talimat-haber">
          <p className="talimat-haber-yeri" data-talimat-haber={haber.iptal ? "iptal" : haber.adim}>
            <Rozet ton={haber.iptal ? "kotu" : haber.adim === 3 ? "iyi" : "vurgu"}>{haber.iptal ? t("tdIptal") : t(TALIMAT_SONUCU[haber.adim] as Anahtar)}</Rozet>
            <a href={haber.paket ? `#/paketler/${haber.paket.id}` : `#/oneriler/${x.haberOneriId}`} data-talimat-haber-bag>
              <Icerik>{haber.paket?.baslik ?? x.baslik}</Icerik>
            </a>
          </p>
        </Kart>
      )}

      <TalimatAdimlari ben={ben} x={x} />

      {/* Kişiye özel not: sorumlu yalnız kendisininkini, veren hepsini görür ve yazar. */}
      {sorumluyum && x.ozelNotlar?.[ben.id] && (
        <Kart baslik={t("tlSanaOzel")} ikon={<Lock size={16} />} className="talimat-ozel">
          <p dir="auto" data-talimat-ozel-not>
            {x.ozelNotlar[ben.id]}
          </p>
        </Kart>
      )}
      {x.olusturan === ben.id && !kapali && (
        <Kart baslik={t("tlOzelNotYaz")} ikon={<Lock size={16} />} className="talimat-ozel">
          {sorumlular.map((k) => (
            <OzelNot key={k} ben={ben} isId={x.id} kisiId={k} ad={ad(kisiBul(v, k))} deger={x.ozelNotlar?.[k] ?? ""} />
          ))}
        </Kart>
      )}

      {(sorumluyum || x.teslim || x.geriGonderme || x.kapanis) && (
        <Kart baslik={t("tlTeslim")} ikon={<Check size={16} />}>
          {x.geriGonderme && !x.teslim && !kapali && (
            <p className="talimat-geri" data-talimat-geri>
              <Undo2 size={14} /> <b>{t("tlGeriGonderildi")}</b> · {ad(kisiBul(v, x.geriGonderme.kisiId))}: <span dir="auto">{x.geriGonderme.not}</span>
            </p>
          )}
          {x.teslim && (
            <p className="talimat-teslim-notu" data-talimat-teslim-notu>
              <b>{ad(kisiBul(v, x.teslim.kisiId))}</b> · {zamanYaz(x.teslim.zaman, dil)}
              <br />
              <span dir="auto">{x.teslim.not}</span>
            </p>
          )}
          {x.durum === "bitti" && x.kapanis && (
            <p data-talimat-kapanis>
              <Rozet ton="iyi">{t("tlKapandi")}</Rozet> {ad(kisiBul(v, x.kapanis.kisiId))} · {zamanYaz(x.kapanis.zaman, dil)}
            </p>
          )}
          {sorumluyum && !kapali && !x.teslim && (
            <div className="form">
              {x.durum === "yapilacak" && (
                <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => talimatBasla(ben, x.id)} data-talimat-basla>
                  {t("tlBasladim")}
                </button>
              )}
              <label>
                {t("tlNeYapildi")}
                <textarea dir="auto" rows={3} value={teslimNotu} onChange={(e) => setTeslimNotu(e.target.value)} data-talimat-teslim-alani />
              </label>
              <div className="form-alt">
                <button type="button" className="dugme" disabled={!teslimNotu.trim()} onClick={() => talimatTeslim(ben, x.id, teslimNotu) && (setTeslimNotu(""), bildir(t("bTlTeslim")))} data-talimat-teslim>
                  <Check size={16} /> {t("tlTamamladim")}
                </button>
              </div>
            </div>
          )}
          {veren && x.teslim && !kapali && (
            <div className="form">
              {geriAcik && (
                <label>
                  {t("tlGeriNotu")}
                  <textarea dir="auto" rows={2} value={geriNotu} onChange={(e) => setGeriNotu(e.target.value)} data-talimat-geri-notu />
                </label>
              )}
              <div className="form-alt">
                {geriAcik ? (
                  <button type="button" className="dugme dugme-ikincil" disabled={!geriNotu.trim()} onClick={() => talimatKarar(ben, x.id, false, geriNotu) && (setGeriNotu(""), setGeriAcik(false), bildir(t("bTlGeri")))} data-talimat-geri-gonder>
                    <Undo2 size={16} /> {t("tlGeriGonder")}
                  </button>
                ) : (
                  <button type="button" className="dugme dugme-ikincil" onClick={() => setGeriAcik(true)} data-talimat-geri-ac>
                    <Undo2 size={16} /> {t("tlGeriGonder")}
                  </button>
                )}
                <button type="button" className="dugme" onClick={() => talimatKarar(ben, x.id, true) && bildir(t("bTlKapandi"))} data-talimat-kabul>
                  <Check size={16} /> {t("tlKabulEt")}
                </button>
              </div>
            </div>
          )}
        </Kart>
      )}

      <Kart baslik={t("tlYazisma")} ikon={<MessageSquare size={16} />}>
        <ul className="talimat-iplik" data-talimat-iplik>
          {(x.mesajlar ?? []).map((m) => (
            <li key={m.id} className={m.kisiId === ben.id ? "benim" : ""}>
              <Avatar kisi={kisiBul(v, m.kisiId)} boy="kucuk" />
              <div>
                <small>
                  <b>{ad(kisiBul(v, m.kisiId))}</b> · {zamanYaz(m.zaman, dil)}
                </small>
                <p dir="auto">{m.metin}</p>
              </div>
            </li>
          ))}
        </ul>
        {yazabilir && (
          <div className="talimat-yaz">
            <textarea dir="auto" rows={2} value={mesaj} onChange={(e) => setMesaj(e.target.value)} aria-label={t("tlYaz")} data-talimat-mesaj />
            <button type="button" className="dugme" disabled={!mesaj.trim()} onClick={() => talimatMesajYaz(ben, x.id, mesaj) && setMesaj("")} aria-label={t("tlGonder")} title={t("tlGonder")} data-talimat-mesaj-gonder>
              <Send size={16} />
            </button>
          </div>
        )}
      </Kart>

      <TalimatGelismeleri x={x} />
    </div>
  );
}

function OzelNot({ ben, isId, kisiId, ad, deger }: { ben: Kisi; isId: string; kisiId: string; ad: string; deger: string }) {
  const [x, setX] = useState(deger);
  return (
    <label className="talimat-ozel-satir" data-talimat-ozel={kisiId}>
      {ad}
      <textarea dir="auto" rows={2} value={x} onChange={(e) => setX(e.target.value)} onBlur={() => x !== deger && talimatOzelNot(ben, isId, kisiId, x)} />
    </label>
  );
}
