import { bolumBolum, haftaninBekleyenleri } from "../../oneriPlanlari";
import { TUR_ADI } from "../../etiketler";
import { postaliyiBirakir } from "./Takdir";
import { Check, ClipboardCopy } from "lucide-react";
import { useState } from "react";
import { KalemTeslimGunu, KararRozeti } from "../../bilesenler/Haftalik";
import { Icerik, Pencere, Rozet, bildir } from "../../bilesenler/Parcalar";
import { aralikYaz, useDil } from "../../dil";
import { KARAR_ADI } from "../../etiketler";
import { haftalikKesinlestir, kalemKarar, stokKesinlestir } from "../../eylemler";
import { gundemde, gunsuzHaberler, haftaSonu, kalemAdi, kararAlir, sonKarar, kesinlesmeOzeti, planlamaciEksikleri, stokKararBekleyenler } from "../../haftalik";
import { kisiBul, useVeri, type HaftalikKalem, type HaftalikPlan, type Karar, type Kisi } from "../../veri";
import { kararVerebilir, toplantiNotuGorur } from "../../yetki";
import { GelismeCikar, KararNotlari, gelismeCikarabilir } from "./Kalem";

/*
 * Toplantıdan sonra, kesinleştirmeden önce son bakış (kullanıcı: toplantıda
 * hızlı karar verilip sonra gözden geçirilip plana son hali veriliyor). Kalemler
 * kararlarına göre gruplu, karar burada da değişir; tutanak kopyalanır; onay en
 * altta. Önce iki ardışık confirm vardı, kararlar hiç görünmüyordu.
 */
const SIRA: Karar[] = ["kabul", "sartli", "nextday", "bilgi", "ret"];

/*
 * `stok`: Stok sayfasının kesinleştirmesi (günsüz kalemler, stokKesinlestir); yoksa Weekly'ninki (günü olanlar).
 * `bitti`: kesinleşince (Stok'ta görevlendirme postaları açılır).
 */
export function GozdenGecirme({ ben, hafta, kapat, stok, bitti }: { ben: Kisi; hafta: HaftalikPlan; kapat: () => void; stok?: boolean; bitti?: () => void }) {
  const { t, dil, ad } = useDil();
  const v = useVeri();
  const notlar = toplantiNotuGorur(ben) ? (v.toplantiNotlari ?? []).filter((n) => n.planId === hafta.id).sort((a, b) => a.zaman.localeCompare(b.zaman)) : [];
  // Pencere açıkken kayıt değişebiliyor (karar burada da değişiyor): haftanın taze hali.
  const h = v.haftalik.find((x) => x.id === hafta.id) ?? hafta;
  const oz = kesinlesmeOzeti(v, h, !!stok);
  const [acikReddet, setAcikReddet] = useState(false);
  // Bakılmamış öneri adıyla görünür, kendiliğinden reddedilmez (kullanıcı: hiçbir haber değerlendirmeden kaçmasın).
  const bakilmamis = stok ? [] : bolumBolum(haftaninBekleyenleri(v, h));
  const gundem = h.kalemler.filter((k) => gundemde(k) && !k.tarih === !!stok);
  const gunsuz = new Set(stok ? gunsuzHaberler(h, v).map((k) => k.id) : []);
  // Planlamacının program/ekonomi/spor işinde görev kesinleşmede gidiyor: muhabir ve teslim günü olmalı.
  const eksik = new Map(planlamaciEksikleri(v, h).filter((k) => !k.tarih === !!stok).map((k) => [k.id, !k.muhabirler.length ? "hfMuhabirYok" : "hfTeslimYok"] as const));
  // Stok'ta kararı bekleyen günsüz kalem kesinleşmeyi durdurur (stokKesinlestir). Pencere yalnız kararı verilmişleri
  // listeliyordu; düğme sessizce reddediyordu (kullanıcı: "kesinleştir deyince tepki vermiyor"): bekleyenler başta, karar burada verilir.
  const bekleyen = stok ? stokKararBekleyenler(h) : [];
  const engel = gunsuz.size + eksik.size + bekleyen.length;
  // Kararsız "PKG … TBC" notu alacağı kararın grubunda; önce hiç görünmüyordu.
  const gruplar = SIRA.map((k) => [k, gundem.filter((x) => kararAlir(x) && sonKarar(x) === k)] as const).filter(([, l]) => l.length);
  // Gelişmeler karar almaz, kesinleşince olduğu gibi geçer: ayrı grupta, notlarıyla.
  const gelismeler = gundem.filter((x) => !kararAlir(x));
  const notSatirlari = (x: HaftalikKalem) => [x.kosul && `${t("kosul")}: ${x.kosul}`, x.kararNotu && `${t(kararAlir(x) ? "kararNotu" : "not")}: ${x.kararNotu}`, x.ekTalep && `${t("ekTalep")}: ${x.ekTalep}`].filter(Boolean).map((s) => `  ${s}`);
  const aralik = aralikYaz(h.baslangic, haftaSonu(h.baslangic), dil);

  const tutanak = () =>
    [
      `${t("mHaftalik")} · ${aralik}`,
      ...gruplar.flatMap(([k, l]) => [
        "",
        `${t(KARAR_ADI[k])} (${l.length})`,
        ...l.map((x) => [`- ${kalemAdi(x)}`, ...notSatirlari(x)].join("\n")),
      ]),
      ...(gelismeler.length ? ["", `${t("gelismeler")} (${gelismeler.length})`, ...gelismeler.map((x) => [`- ${kalemAdi(x)}${x.karar === "ret" ? ` (${t(KARAR_ADI.ret)})` : ""}`, ...notSatirlari(x)].join("\n"))] : []),
      // Toplantının genel notları tutanağın sonunda (yalnız görebilene).
      ...(notlar.length ? ["", t("toplantiNotlari"), ...notlar.map((n) => `- ${ad(kisiBul(v, n.kisiId))}: ${n.metin}`)] : []),
    ].join("\n");

  const kesinlestir = () => {
    if (bekleyen.length) {
      document.querySelector("[data-gozden-grup='bekliyor']")?.scrollIntoView({ block: "start", behavior: "smooth" });
      return bildir(t("stKararBekliyor", { n: bekleyen.length }));
    }
    if (gunsuz.size) return bildir(t("hfGunsuzHaber", { n: gunsuz.size }));
    if (eksik.size) return bildir(t("hfPlanlamaciEksik", { n: eksik.size }));
    if (stok ? stokKesinlestir(ben, h.id) : haftalikKesinlestir(ben, h.id, acikReddet)) (bildir(t(stok ? "stKesinlesti" : "bHaftalikKesinlesti")), kapat(), bitti?.());
    // Başka bir sebeple olmadıysa da sessiz kalmasın.
    else bildir(t("kesinlesmedi"));
  };

  return (
    <Pencere
      genis
      baslik={t("gozdenGecir")}
      alt={aralik}
      kapat={kapat}
      altBilgi={
        <div className="dugmeler" data-gozden-alt>
          <button type="button" className="dugme dugme-ikincil" onClick={() => void navigator.clipboard?.writeText(tutanak()).then(() => bildir(t("bKopyalandi")), () => undefined)} data-tutanak-kopyala>
            <ClipboardCopy size={16} /> {t("tutanagiKopyala")}
          </button>
          <button
            type="button"
            className="dugme"
            onClick={kesinlestir}
            aria-disabled={engel > 0}
            title={bekleyen.length ? t("stKararBekliyor", { n: bekleyen.length }) : gunsuz.size ? t("hfGunsuzHaber", { n: gunsuz.size }) : eksik.size ? t("hfPlanlamaciEksik", { n: eksik.size }) : undefined}
            data-gozden-kesinlestir
          >
            <Check size={16} /> {t("kesinlestir")}
          </button>
        </div>
      }
    >
      {bekleyen.length > 0 && (
        <p className="uyari-yazi" data-gozden-bekleyen>
          {t("stKararBekliyor", { n: bekleyen.length })}
        </p>
      )}
      {gunsuz.size > 0 && (
        <p className="uyari-yazi" data-gozden-gunsuz>
          {t("hfGunsuzHaber", { n: gunsuz.size })}
        </p>
      )}
      {eksik.size > 0 && (
        <p className="uyari-yazi" data-gozden-planlamaci-eksik>
          {t("hfPlanlamaciEksik", { n: eksik.size })}
        </p>
      )}
      <p data-gozden-ozet>{t("kesinlesmeOzetSatiri", { n: oz.nextDay, p: oz.paket, s: oz.sartli, r: oz.ret })}</p>
      {bekleyen.length > 0 && (
        <section className="gozden-grup" data-gozden-grup="bekliyor">
          <h3>
            {t(KARAR_ADI.bekliyor)} · {bekleyen.length}
          </h3>
          <ul className="liste">
            {bekleyen.map((x) => (
              <GozdenSatiri key={x.id} ben={ben} hafta={h} kalem={x} gunsuz={false} />
            ))}
          </ul>
        </section>
      )}
      {gruplar.map(([k, l]) => (
        <section key={k} className="gozden-grup" data-gozden-grup={k}>
          <h3>
            {t(KARAR_ADI[k])} · {l.length}
          </h3>
          <ul className="liste">
            {l.map((x) => (
              <GozdenSatiri key={x.id} ben={ben} hafta={h} kalem={x} gunsuz={gunsuz.has(x.id)} eksik={eksik.get(x.id)} />
            ))}
          </ul>
        </section>
      ))}
      {gelismeler.length > 0 && (
        <section className="gozden-grup" data-gozden-grup="gelisme">
          <h3>
            {t("gelismeler")} · {gelismeler.length}
          </h3>
          <ul className="liste">
            {gelismeler.map((x) => (
              <GozdenSatiri key={x.id} ben={ben} hafta={h} kalem={x} gunsuz={false} />
            ))}
          </ul>
        </section>
      )}
      {bakilmamis.length > 0 && (
        <section className="gozden-grup" data-gozden-oneriler>
          <h3 className="uyari-yazi">
            {t("degerlendirilmemisler")} · {bakilmamis.reduce((n, [, l]) => n + l.length, 0)}
          </h3>
          {bakilmamis.map(([x, l]) => (
            <div key={x} data-gozden-oneri-turu={x}>
              <b>
                {t(TUR_ADI[x])} · {l.length}
              </b>
              <ul className="liste">
                {l.map((o) => (
                  <li key={o.id}>
                    <a href={`#/oneriler/${o.id}`} data-gozden-oneri={o.id}>
                      <Icerik blok>{o.paketBasligi || o.haberBasligi}</Icerik>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
      {oz.acik > 0 && (
        <label className="secim" data-acik-reddet>
          <input type="checkbox" checked={acikReddet} onChange={(e) => setAcikReddet(e.target.checked)} /> {t("acikOnerilerReddet", { n: oz.acik })}
        </label>
      )}
    </Pencere>
  );
}

function GozdenSatiri({ ben, hafta, kalem, gunsuz, eksik }: { ben: Kisi; hafta: HaftalikPlan; kalem: HaftalikKalem; gunsuz: boolean; eksik?: "hfMuhabirYok" | "hfTeslimYok" }) {
  const { t } = useDil();
  // Şartlı kabul koşul ister; burada yalnız koşulu olan kalem şartlı kalabilir, yenisi kalemin kartından verilir.
  const secenekler = SIRA.filter((k) => k !== "sartli" || kalem.karar === "sartli");
  return (
    <li data-gozden-kalem={kalem.id}>
      <div className="ad">
        <Icerik blok>{kalemAdi(kalem)}</Icerik>
        <KararNotlari kalem={kalem} gelisme={!kararAlir(kalem)} />
        <KalemTeslimGunu kalem={kalem} kucuk />
        {gunsuz && <Rozet ton="kotu">{t("hfGunYok")}</Rozet>}
        {eksik && <Rozet ton="kotu">{t(eksik)}</Rozet>}
      </div>
      {!kararAlir(kalem) ? (
        <span className="dugmeler">
          <KararRozeti kalem={kalem} />
          {gelismeCikarabilir(ben, hafta, kalem) && <GelismeCikar ben={ben} hafta={hafta} kalem={kalem} simge />}
        </span>
      ) : kararVerebilir(ben, hafta) ? (
        <select className="girdi" value={kalem.karar} aria-label={t("krKarar")} onChange={(e) => postaliyiBirakir(kalem, t, e.target.value as Karar) && kalemKarar(ben, hafta.id, kalem.id, e.target.value as Karar, kalem.kosul, kalem.kosulSon)} data-gozden-karar>
          {kalem.karar === "bekliyor" && (
            <option value="bekliyor" disabled>
              {t(KARAR_ADI.bekliyor)}
            </option>
          )}
          {secenekler.map((k) => (
            <option key={k} value={k}>
              {t(KARAR_ADI[k])}
            </option>
          ))}
        </select>
      ) : (
        <KararRozeti kalem={kalem} />
      )}
    </li>
  );
}
