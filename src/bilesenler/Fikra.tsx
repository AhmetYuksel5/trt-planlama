import { Check, ExternalLink, Lightbulb, Send, X } from "lucide-react";
import { useState } from "react";
import { useDil, type Anahtar } from "../dil";
import { fikraCevapla, fikraGonder } from "../eylemler";
import { aktifFikralar, bugunGonderilenler, fikraAktif, fikraEngeli, fikraMuhabirleri, FIKRA_SURELERI, type FikraEngeli, type FikraSuresi } from "../fikra";
import { bugun } from "../tarih";
import { kisiBul, useVeri, type Kisi, type Ulke } from "../veri";
import { git } from "../yol";
import { useBen } from "../oturum";
import { Avatar, Kart, Pencere, Rozet, bildir } from "./Parcalar";

/*
 * Fikra ekranları (fikra.ts; kullanıcı: gün içinde muhabire kendi ülkesinden haber, fikir; görev değil,
 * kısa ömürlü). Planlama'nın "Muhabire at" penceresi, muhabirin "Bugünün fikirleri" kutusu ve Planlama'nın
 * bugün gönderdikleri. Haber metni kaynağın dilinde: yön metinden (dir="auto").
 */

const ENGEL_ADI: Record<Exclude<FikraEngeli, "">, Anahtar> = { izinde: "fkIzinde", zaten: "fkZaten", sinir: "fkSinir" };

export function FikraGonderPenceresi({ baslik, kaynak, adres, ulkeler, kapat }: { baslik: string; kaynak?: string; adres?: string; ulkeler: readonly Ulke[]; kapat: () => void }) {
  const { t, ad } = useDil();
  const v = useVeri();
  const ben = useBen();
  const b = bugun();
  const an = Date.now();
  const { bolgede, digerleri } = fikraMuhabirleri(v, ulkeler);
  const engel = (m: Kisi) => fikraEngeli(v, m, { baslik, adres }, an, b);
  // Bölgedeki, engeli olmayan muhabirler baştan seçili: planlamacı çoğu zaman yalnız onaylar.
  const [secili, setSecili] = useState<string[]>(() => bolgede.filter((m) => !engel(m)).map((m) => m.id));
  const [not, setNot] = useState("");
  const [gun, setGun] = useState<FikraSuresi>(1);
  const [digerAcik, setDigerAcik] = useState(!bolgede.length);
  const sec = (id: string) => setSecili(secili.includes(id) ? secili.filter((x) => x !== id) : [...secili, id]);
  const satir = (m: Kisi) => {
    const e = engel(m);
    return (
      <label key={m.id} className={`fikra-kisi${e ? " sonuk" : ""}`} data-fikra-kisi={m.id}>
        <input type="checkbox" checked={secili.includes(m.id)} disabled={!!e} onChange={() => sec(m.id)} />
        <Avatar kisi={m} boy="kucuk" />
        <span>{ad(m)}</span>
        {e && <small>{t(ENGEL_ADI[e])}</small>}
      </label>
    );
  };
  const gonder = () => {
    if (!ben) return;
    const n = fikraGonder(ben, { kisiIdler: secili, baslik, kaynak, adres, not, gun });
    if (!n) return bildir(t("fkGitmedi"));
    bildir(t("fkGitti", { n }));
    kapat();
  };
  return (
    <Pencere
      baslik={t("fkPencere")}
      alt={<span dir="auto">{baslik}</span>}
      kapat={kapat}
      altBilgi={
        <div className="form-alt">
          <button type="button" className="dugme dugme-ikincil" onClick={kapat}>
            {t("iptal")}
          </button>
          <button type="button" className="dugme" onClick={gonder} disabled={!secili.length} data-fikra-gonder>
            <Send size={15} /> {t("fkGonder", { n: secili.length })}
          </button>
        </div>
      }
    >
      <div className="form" data-fikra-penceresi>
        {bolgede.length > 0 && (
          <fieldset className="fikra-kisiler">
            <legend>{t("fkBolgede")}</legend>
            {bolgede.map(satir)}
          </fieldset>
        )}
        {digerleri.length > 0 && (
          <details className="fikra-kisiler" open={digerAcik} onToggle={(e) => setDigerAcik((e.target as HTMLDetailsElement).open)}>
            <summary>{t("fkDigerleri")}</summary>
            {digerAcik && digerleri.map(satir)}
          </details>
        )}
        <label>
          {t("fkNot")}
          <textarea dir="auto" rows={2} value={not} onChange={(e) => setNot(e.target.value)} data-fikra-not />
        </label>
        <label>
          {t("fkSure")}
          <select value={gun} onChange={(e) => setGun(Number(e.target.value) as FikraSuresi)} data-fikra-sure>
            {FIKRA_SURELERI.map((g) => (
              <option key={g} value={g}>
                {t(g === 1 ? "fkGun1" : "fkGun3")}
              </option>
            ))}
          </select>
        </label>
      </div>
    </Pencere>
  );
}

/* Muhabirin ana sayfasının başında; fikra yoksa hiç görünmez. */
export function FikraKutusu({ ben }: { ben: Kisi }) {
  const { t } = useDil();
  const v = useVeri();
  const an = Date.now();
  const l = aktifFikralar(v, ben.id, an);
  if (!l.length) return null;
  return (
    <Kart className="fikra-kutusu">
      <h2 className="grup-basligi">
        <Lightbulb size={17} /> {t("fkKutu")} <span className="grup-sayi">{l.length}</span>
      </h2>
      <ul className="fikra-liste" data-fikra-kutusu>
        {l.map((f) => (
          <li key={f.id} data-fikra={f.id}>
            <b dir="auto">{f.baslik}</b>
            {f.not && (
              <span dir="auto" className="fikra-not">
                {kisiBul(v, f.yazanId) && <Avatar kisi={kisiBul(v, f.yazanId)} boy="kucuk" />} {f.not}
              </span>
            )}
            <small>
              {[f.kaynak, t("fkKalan", { n: Math.max(1, Math.ceil((Date.parse(f.bitis) - an) / 3_600_000)) })].filter(Boolean).join(" · ")}
              {f.adres && (
                <a href={f.adres} target="_blank" rel="noopener noreferrer" className="fikra-bag" aria-label={f.kaynak ?? f.adres}>
                  <ExternalLink size={13} />
                </a>
              )}
            </small>
            <div className="dugmeler">
              <button type="button" className="dugme dugme-kucuk" onClick={() => git(`oneriler/yeni/${f.id}`)} data-fikra-oneri>
                <Lightbulb size={14} /> {t("fkOneriyeCevir")}
              </button>
              <button type="button" className="dugme dugme-kucuk dugme-ikincil" onClick={() => fikraCevapla(ben, f.id, "takip") && bildir(t("fkTakipte"))} data-fikra-takip>
                <Check size={14} /> {t("fkTakibeAl")}
              </button>
              <button type="button" className="dugme dugme-kucuk dugme-sade" onClick={() => fikraCevapla(ben, f.id, "gec")} data-fikra-gec>
                <X size={14} /> {t("fkGec")}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </Kart>
  );
}

/* Planlama'nın gördüğü yalnız bugün (kullanıcı: geçmiş fikra birikmesin): kime ne gitti, ne oldu. */
export function BugunGidenFikralar() {
  const { t, ad } = useDil();
  const v = useVeri();
  const l = bugunGonderilenler(v, bugun());
  if (!l.length) return null;
  const an = Date.now();
  return (
    <Kart className="fikra-giden">
      <h3 className="grup-basligi">
        {t("fkBugunGiden")} <span className="grup-sayi">{l.length}</span>
      </h3>
      <ul className="liste" data-fikra-giden>
        {l.map((f) => (
          <li key={f.id} data-fikra-giden-satir={f.id}>
            <span className="kisi-hucre">
              <Avatar kisi={kisiBul(v, f.kisiId)} boy="kucuk" />
              <small>{ad(kisiBul(v, f.kisiId))}</small>
            </span>
            <span dir="auto" className="fikra-giden-baslik">
              {f.baslik}
            </span>
            <Rozet ton={f.cevap === "oneri" || f.cevap === "takip" ? "iyi" : undefined}>{t(f.cevap ? (`fkCevap_${f.cevap}` as Anahtar) : fikraAktif(f, an) ? "fkBekliyor" : "fkSuresiDoldu")}</Rozet>
          </li>
        ))}
      </ul>
    </Kart>
  );
}
