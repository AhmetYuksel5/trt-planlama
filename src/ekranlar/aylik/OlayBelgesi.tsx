import { ct, virgul } from "../../cikti";
import { ciktiDili } from "../../ornekDili";
import { webAdresi } from "../../bilesenler/AsistanMetni";
import { aralikYaz, metin, tarihYaz } from "../../dil";
import { ETIKET_KODU, SATIR_KODU, aylikGorevAdi, ekipGruplari, isKodlari, olayBaglantilari, olayIsleri, olayKategorileri } from "../../aylik";
import { kisiAr } from "../../etiketler";
import { OZEL_MUHABIR_GOREVI } from "../OzelEkip";
import { kisiBul, type AylikEkip, type AylikOlay, type Durum } from "../../veri";

export const gunYaz = (bas: string, bit?: string) => (bit && bit > bas ? aralikYaz(bas, bit, ciktiDili()) : tarihYaz(bas, ciktiDili(), "uzun"));
const ekipAdi = (d: Durum, e: AylikEkip) => (e.tbc ? "TBC" : e.ad || kisiAr(kisiBul(d, e.kisiId ?? "")) || "TBC");
/* Belgenin ekip satırları görev başına tek satır (özel yayının belgesindeki gibi); birden çok muhabirde çoğul ad. */
export const ekipYazilari = (d: Durum, o: AylikOlay): string[] =>
  ekipGruplari(o.ekip).map((g) => `${g.gorev === "muhabir" && g.kisiler.length > 1 ? ct(OZEL_MUHABIR_GOREVI) : aylikGorevAdi(g.gorev)} : ${g.kisiler.map((e) => ekipAdi(d, e)).join(virgul())}`);

/*
 * Olayın aylık çıktıdaki kaydı; Weekly'deki ayrıntı penceresi de bunu çizer (kullanıcı: aylıktaki ayrıntılar haftalıkta
 * görünsün), iki yerde ayrı düzen olmasın. `ayrintili`: pencerede bağlantı açılır, ayrı tablodaki görevlendirme de yazar.
 */
export function OlayBelgesi({ o, d, ayrintili = false }: { o: AylikOlay; d: Durum; ayrintili?: boolean }) {
  const kapsam = o.gunler.filter((g) => g.satirlar.length);
  return (
    <>
      <p className="ay-bant">
        -{o.tur === "gun" && `${metin("ayUlusGun", ciktiDili())} / `}
        {[o.yer, o.baslik].filter(Boolean).join(" / ")}
        {olayKategorileri(o).length > 0 && (
          <>
            {" "}
            <span className="ay-kirmizi" dir="ltr">
              {olayKategorileri(o).map((e) => ETIKET_KODU[e]).join(" / ")}
            </span>
          </>
        )}
      </p>
      <p>
        <span className="ay-sari">
          {gunYaz(o.tarih, o.bitis)}
          {o.tarihTbc && " (DATE TBC)"}
        </span>
      </p>
      {o.aciklama && <p>{o.aciklama}</p>}
      {o.onem && <p>** {o.onem}</p>}
      {kapsam.length > 0 && (
        <>
          <p>
            <b className="ay-alti-cizili">{metin("ayKapsamBolum", ciktiDili())}:</b>
          </p>
          {(o.kapsamBas || o.kapsamBit) && (
            <p>
              <b>{metin("ayKapsamSuresi", ciktiDili())}:</b> {gunYaz(o.kapsamBas ?? o.tarih, o.kapsamBit)}
            </p>
          )}
          {kapsam.map((g) => (
            <div key={g.tarih}>
              <p>
                <span className="ay-sari">{tarihYaz(g.tarih, ciktiDili(), "kisa")}</span>
              </p>
              {g.satirlar.map((s) => (
                <p key={s.id}>
                  <b dir="ltr">{[SATIR_KODU[s.tur], s.tbc && "TBC"].filter(Boolean).join(" ")}</b>
                  {SATIR_KODU[s.tur] || s.tbc ? " / " : ""}
                  {s.metin}
                </p>
              ))}
            </div>
          ))}
        </>
      )}
      {(o.ekip.length > 0 || olayIsleri(o).length > 0) && (
        <>
          <p>
            <b className="ay-alti-cizili">{metin("ayEkipBolum", ciktiDili())}:</b>
          </p>
          {ekipYazilari(d, o).map((x) => (
            <p key={x}>{x}</p>
          ))}
          {olayIsleri(o).length > 0 && (
            <p data-ay-belge-isler>
              <b dir="ltr">{isKodlari(o).join(" / ")}</b>
            </p>
          )}
        </>
      )}
      {/* Kullanıcı: bağlantılar başlığın yanında değil, altında satır satır. */}
      {olayBaglantilari(o).length > 0 && (
        <>
          <p>{metin("ayBaglanti", ciktiDili())} :</p>
          {olayBaglantilari(o).map((b) => (
            // Adres Latin harfli: kullanıcı sola yaslı istedi; dir Word'de de hizayı veriyor.
            <p key={b} className="ay-baglanti" dir="ltr">
              {ayrintili && webAdresi(b) ? (
                <a href={b} target="_blank" rel="noopener noreferrer">
                  {b}
                </a>
              ) : (
                b
              )}
            </p>
          ))}
        </>
      )}
      {o.not && (
        <p>
          <b>{metin("ayNotBolum", ciktiDili())} //</b> {o.not}
        </p>
      )}
      {ayrintili && (o.gorev?.gidis || o.gorev?.donus) && (
        <p data-ay-olay-gorev>
          {[o.gorev.gidis && `${metin("ayGidis", ciktiDili())} : ${tarihYaz(o.gorev.gidis, ciktiDili(), "kisa")}`, o.gorev.donus && `${metin("ayDonus", ciktiDili())} : ${tarihYaz(o.gorev.donus, ciktiDili(), "kisa")}`].filter(Boolean).join(" / ")}
        </p>
      )}
    </>
  );
}
