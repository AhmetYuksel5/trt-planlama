import { Lock, Mail, MailCheck } from "lucide-react";
import { YzDuzelt } from "../../bilesenler/YzDuzelt";
import { useState } from "react";
import { Pencere, Rozet, bildir, icerikAlani } from "../../bilesenler/Parcalar";
import { saatYaz, tarihYaz, useDil } from "../../dil";
import { geriBildirimKaydet } from "../../eylemler";
import { adresler, geriBildirimEpostasi, kararSablonu, planlamaAdresleri, sablonDoldur, sablonlar } from "../../geriBildirim";
import { oneriPlanaGore } from "../../oneriPlanlari";
import { yerelGun } from "../../tarih";
import { kisiBul, useVeri, type Kisi, type Oneri } from "../../veri";
import { geriBildirimGonderebilir } from "../../yetki";
import { GonderDugmeleri } from "./Eposta";

/*
 * Önerinin değerlendirmesindeki geri bildirim: Planlama kararı verdikten
 * sonra muhabire şablondan e-posta (Outlook taslağı ya da telefonda posta
 * uygulaması).
 */
export function GeriBildirimBolumu({ ben, oneri }: { ben: Kisi; oneri: Oneri }) {
  const { t, dil } = useDil();
  const v = useVeri();
  // "Plana eklendi" plandaki kayda göre: öneride kalan kopya kaymış olsa da onay gönderilebilsin.
  const o = oneriPlanaGore(v, oneri);
  const [ac, setAc] = useState(false);
  const gonderir = geriBildirimGonderebilir(ben, o);
  if (!gonderir && !o.geriBildirim && !o.geriDonus) return null;
  const zaman = (z: string) => `${tarihYaz(yerelGun(z), dil, "kisa")} ${saatYaz(z, dil)}`;
  return (
    <div className="geri-bildirim ara-ust-2" data-geri-bildirim>
      <div className="dugmeler">
        {o.geriBildirim ? (
          <Rozet ton="iyi">
            <MailCheck size={13} /> {t("gbGonderildi", { zaman: zaman(o.geriBildirim.zaman) })}
          </Rozet>
        ) : (
          o.geriDonus && <Rozet ton="iyi">{t("geriDonusYapildi")}</Rozet>
        )}
        <span className="bosluk-esnek" />
        {gonderir && (
          <button type="button" className="dugme dugme-ikincil dugme-kucuk" onClick={() => setAc(true)} data-geri-bildirim-ac>
            <Mail size={14} /> {t(o.geriBildirim ? "gbYenidenGonder" : "gbGonder")}
          </button>
        )}
      </div>
      {ac && <GeriBildirimPenceresi ben={ben} oneri={o} kapat={() => setAc(false)} />}
    </div>
  );
}

function GeriBildirimPenceresi({ ben, oneri: o, kapat }: { ben: Kisi; oneri: Oneri; kapat: () => void }) {
  const { t } = useDil();
  const v = useVeri();
  const liste = sablonlar(v);
  const ilk = kararSablonu(v, o);
  const [sablonId, setSablonId] = useState(ilk?.id ?? "");
  const sablon = liste.find((s) => s.id === sablonId) ?? ilk;
  const [not, setNot] = useState("");
  const [duzen, setDuzen] = useState<{ konu: string; govde: string; cc: string; bcc: string } | null>(null);
  if (!sablon) return null;
  // Şablon seçildikçe metin şablondan; kişi elle değiştirirse o kalıyor (not alanı yine altta ekleniyor).
  const konu = duzen?.konu ?? sablonDoldur(sablon.konu, v, o);
  const govde = duzen?.govde ?? sablonDoldur(sablon.govde, v, o, not);
  // Planlama CC'de sabit (kullanıcı): kutuda yazmaz, üstünde kilitli durur; posta onu kendisi ekler (geriBildirimEpostasi).
  const planlama = planlamaAdresleri(v);
  const cc = duzen?.cc ?? adresler(sablon.cc).filter((a) => !planlama.includes(a.toLowerCase())).join(", ");
  const bcc = duzen?.bcc ?? sablon.bcc;
  const eposta = { ...geriBildirimEpostasi({ ...sablon, cc, bcc }, v, o, not), konu, govde };
  const muhabir = kisiBul(v, o.muhabirId);
  const degistir = (k: "konu" | "govde" | "cc" | "bcc", x: string) => setDuzen({ konu, govde, cc, bcc, [k]: x });
  const kaydet = () => {
    if (geriBildirimKaydet(ben, o.id, { sablonId: sablon.id })) {
      bildir(t("gbKaydedildi"));
      kapat();
    }
  };
  return (
    <Pencere baslik={t("gbGonder")} alt={muhabir?.eposta || t("gbEpostaYok")} kapat={kapat}>
      <div className="form" data-geri-bildirim-formu>
        <label>
          {t("gbSablon")}
          <select
            value={sablon.id}
            onChange={(e) => {
              setSablonId(e.target.value);
              setDuzen(null);
            }}
            data-gb-sablon
          >
            {liste.map((s) => (
              <option key={s.id} value={s.id}>
                {s.ad}
              </option>
            ))}
          </select>
        </label>
        <div className="satir">
          <label>
            {t("gbCc")}
            {planlama.map((a) => (
              <span key={a} className="posta-cip kilitli" title={`${a} · ${t("postaPlanlamaSabit")}`} data-gb-cc-sabit={a}>
                <Lock size={12} aria-hidden="true" />
                <bdi>{a}</bdi>
              </span>
            ))}
            <input dir="ltr" value={cc} onChange={(e) => degistir("cc", e.target.value)} data-gb-cc />
          </label>
          <label>
            {t("gbBcc")}
            <input dir="ltr" value={bcc} onChange={(e) => degistir("bcc", e.target.value)} data-gb-bcc />
          </label>
        </div>
        <label>
          {t("gbKonu")}
          <input {...icerikAlani} value={konu} onChange={(e) => degistir("konu", e.target.value)} data-gb-konu />
        </label>
        <label>
          {t("gbMetin")}
          <textarea {...icerikAlani} rows={8} value={govde} onChange={(e) => degistir("govde", e.target.value)} data-gb-metin />
          <YzDuzelt metin={govde} degistir={(x) => degistir("govde", x)} />
        </label>
        {!duzen && (
          <label>
            {t("gbNot")}
            <textarea dir="auto" rows={2} value={not} onChange={(e) => setNot(e.target.value)} data-gb-not />
            <YzDuzelt metin={not} degistir={setNot} />
          </label>
        )}
        <GonderDugmeleri eposta={eposta} dosyaAdi={`geri-bildirim-${o.id}.eml`} once={kaydet} />
      </div>
    </Pencere>
  );
}
