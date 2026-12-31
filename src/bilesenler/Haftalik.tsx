import { gunAdi, saatYaz, tarihYaz, useDil } from "../dil";
import { KARAR_ADI, KARAR_TONU, TBC } from "../etiketler";
import { bicimSatiri, kabulMu, kararAlir, kalemAdi, teslimGunuSorulur, kalemTeslimGunu } from "../haftalik";
import { yerelGun } from "../tarih";
import { masaEtiketi } from "../masaEtiketi";
import { kisiBul, useVeri, type Durum, type HaftalikKalem } from "../veri";
import { Avatar, Bos, Icerik, Rozet, TurRozeti } from "./Parcalar";

/*
 * Haftalık planın birden çok ekranda görünen parçaları: kalemin kararı,
 * kısa kalem listesi (Program ve Ekonomi ana sayfaları) ve ön inceleme
 * kartı (yönetici paneli, Ekonomi ana sayfası).
 */

export function KararRozeti({ kalem }: { kalem: HaftalikKalem }) {
  const { t } = useDil();
  if (kalem.onInceleme?.durum === "reddedildi") return <Rozet ton="kotu">{t("onIncelemedeReddedildi")}</Rozet>;
  // Gelişme karar almaz; eskiden "plandan kaldır" denmişse kesinleşmede düşeceği yazılı kalır.
  if (!kararAlir(kalem) && kalem.karar !== "ret") return null;
  return <Rozet ton={KARAR_TONU[kalem.karar]}>{t(KARAR_ADI[kalem.karar])}</Rozet>;
}

/*
 * "Stok ve programlar" kaleminin teslim günü (kullanıcı: stok ve feature zamana
 * bağlı olmayabilir ama teslim süresi mutlaka belirlenir). Paketi doğduysa
 * paketin günü (Stok sayfasında değişmiş olabilir). Kabul edilip günü
 * verilmemişse uyarı: kesinleşince paket teslim günsüz doğardı.
 */
// `kucuk`: listede kendi satırında (gözden geçirme), kartın küçük meta satırının içinde değil.
export function KalemTeslimGunu({ kalem, kucuk = false }: { kalem: HaftalikKalem; kucuk?: boolean }) {
  const { t, dil } = useDil();
  const v = useVeri();
  if (!teslimGunuSorulur(kalem) || kalem.karar === "bilgi" || kalem.karar === "ret") return null;
  const gun = (kalem.aktarim?.paketId && v.paketler.find((p) => p.id === kalem.aktarim!.paketId)?.sonTarih) || kalemTeslimGunu(v, kalem);
  if (!gun && !kabulMu(kalem)) return null;
  const icerik = gun ? (
    <span className="sonuk-yazi" data-kalem-teslim={gun}>
      {t("teslimGunu")}: <bdi>{tarihYaz(gun, dil, "kisa")}</bdi>
    </span>
  ) : (
    <span data-kalem-teslim="">
      <Rozet ton="uyari">{t("skTeslimYok")}</Rozet>
    </span>
  );
  return kucuk ? <small>{icerik}</small> : icerik;
}

/** Kalemin günü; günü yoksa Weekly'nin "Stok ve programlar" bölümünde (eski adı "Zamana bağlı olmayan dosya"). */
export function KalemGunu({ kalem }: { kalem: HaftalikKalem }) {
  const { t, dil } = useDil();
  return <>{kalem.tarih ? `${gunAdi(kalem.tarih, dil)} ${tarihYaz(kalem.tarih, dil, "kisa")}` : t("stokVeProgramlar")}</>;
}

/* Biçim satırı saf modülde (haftalik.ts): Weekly'nin serbest belgesi de aynı satırı yazıyor. */
export { bicimSatiri };

/*
 * Paket önerisi olan kalem çıktıda Next Day'deki gibi "PKG" altında
 * "YER / strap / muhabir" satırıyla yazılıyor; o paketin biçimi biçim
 * satırında tekrar yazılmıyor, öbürleri (LIVE…) kalıyor.
 */
// Paketsiz takipte paket istenmiyor: strap ve PKG satırı yazılmaz, haber gelişme olarak kalır.
/* Paketli kalem ve dosyanın düzeni saf modülde (haftalik.ts): eylemler de okuyor. */
export { kalemPaketli, gelismeKalemi, dosyaDuzeni } from "../haftalik";
/* Paket satırının Strap'i: "Paket iste"de Strap henüz yoksa TBC (Next Day'deki paketin başlığı da). */
export const kalemStrapYazisi = (k: HaftalikKalem) => k.paketBasligi?.trim() || TBC;
/* Satırın sonundaki tür ("Long PKG", "Vox Pop"); PKG'de boş. Kalemin ya da paketin biçiminden. */
export function BicimEki({ ek }: { ek: string }) {
  return ek ? (
    <b data-bicim-eki>
      {" "}
      <bdi>{ek}</bdi>
    </b>
  ) : null;
}
/* Kurumun terimi: kabul edilmemiş (bekleyen, şartlı, bilgi) paket "PKG PROPOSAL", Next Day'deki gibi (kullanıcı). */
export const kalemPkgEtiketi = (k: HaftalikKalem) => (k.karar === "kabul" ? "PKG" : "PKG PROPOSAL");

/*
 * Kalemin masası (kullanıcı: Ekonomi'ye önerilen öneri gündeme girince plan
 * metninde o birimin adı görünsün; başka masa için de): kalemin kolu masa
 * koluysa kolun sahibi, önerisi bir masaya sorulup "Uygundur" dendiyse o masa.
 */
// Weekly ve Next Day aynı kuraldan (masaEtiketi.ts): masanın önerisi de etiketlenir.
/* Plan metninde her arayüz dilinde Arapça (çıktının dili). */
export const kalemMasaEtiketi = (k: HaftalikKalem, d: Pick<Durum, "masaSorulari" | "oneriler">) => masaEtiketi(d, k.tur, k.oneriId);


export function KalemListesi({ kalemler }: { kalemler: HaftalikKalem[] }) {
  const { t } = useDil();
  if (!kalemler.length) return <Bos kucuk metin={t("kayitYok")} />;
  return (
    <ul className="liste">
      {kalemler.map((k) => (
        <li key={k.id}>
          <div className="ad">
            <b>
              <Icerik blok>{kalemAdi(k)}</Icerik>
            </b>
            <small>
              <KalemGunu kalem={k} />
            </small>
          </div>
          <TurRozeti tur={k.tur} />
          <KararRozeti kalem={k} />
        </li>
      ))}
    </ul>
  );
}

/** Eski ön incelemede yazılmış görüşler (ön inceleme kalktı, kullanıcı: saçmaydı; kayıttakiler salt okunur kalır). */
export function Gorusler({ kalem, d }: { kalem: HaftalikKalem; d: Durum }) {
  const { ad, dil, t } = useDil();
  const oi = kalem.onInceleme;
  if (!oi) return null;
  return (
    <>
      {oi.gorusler.map((g, i) => (
        <div key={i} className="gorus">
          <Avatar kisi={kisiBul(d, g.kisiId)} boy="kucuk" />
          <div>
            <small>
              <b>{ad(kisiBul(d, g.kisiId))}</b> · {tarihYaz(yerelGun(g.zaman), dil, "kisa")} {saatYaz(g.zaman, dil)}
            </small>
            <p dir="auto">{g.metin}</p>
          </div>
        </div>
      ))}
      {oi.durum === "reddedildi" && (
        <div className="gorus gorus-ret">
          <Avatar kisi={kisiBul(d, oi.reddeden)} boy="kucuk" />
          <div>
            <small>
              <b>{ad(kisiBul(d, oi.reddeden))}</b> · {t("onIncelemedeReddetti")}
            </small>
            <p dir="auto">{oi.gerekce}</p>
          </div>
        </div>
      )}
    </>
  );
}

