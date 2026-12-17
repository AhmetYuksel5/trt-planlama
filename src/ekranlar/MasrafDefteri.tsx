import { X } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ct } from "../cikti";
import { metin, useDil, type Anahtar } from "../dil";
import { ciktiDili } from "../ornekDili";
import { Icerik } from "../bilesenler/Parcalar";
import { masrafKalemleri, paraToplami, type TabloSatiri } from "../stokTablosu";
import type { Masraf } from "../veri";

/*
 * Ek masraf hücresi "küçük defter" (stok-paket.md › Ek masraf; kullanıcının seçtiği karma tasarım): hücrede
 * her kalem tür ve tutar, günlükse "× gün", altta toplam; açıklama ve günlük hesap basınca açılan döküm
 * kartında. Hücre dar kalır, satır yüksekliği açıklamayla büyümez. Kopya ve Excel metni değişmedi (masrafMetni).
 */

const turAdi = (x: Masraf) => metin(`ms_${x.tur}` as Anahtar, ciktiDili());
// Para birimi küçük ve önde, tutar kalın: sütunda tutarlar alt alta okunur.
const Tutar = ({ para, n, gun }: { para?: string; n: number; gun?: number }) => (
  <bdi dir="ltr" className="md-tutar">
    {para && <small>{para}</small>}
    {n}
    {gun ? <small className="md-gun">{` ×${gun}`}</small> : null}
  </bdi>
);

/*
 * Sütun dar (13 birim; genel düzen değişmesin): tek para biriminde satırda yalnız sayı, birim toplamda bir
 * kez. Gün sayısı tutarın yanında, tür adı tek satırda kısalır.
 */
function Defter({ m }: { m: Masraf[] }) {
  const toplam = paraToplami(m);
  const tekPara = toplam.length === 1 && m.length > 1;
  return (
    <>
      <ul className="md-defter">
        {m.map((x, i) => (
          <li key={i} className="md-kalem">
            <span className="md-tur">{turAdi(x)}</span>
            <Tutar para={tekPara ? undefined : x.para} n={x.tutar} gun={x.gunluk ? x.gun : undefined} />
          </li>
        ))}
      </ul>
      {m.length > 1 && (
        <div className="md-toplam" data-ms-toplam>
          <span className="md-tur">{ct("المجموع")}</span>
          {toplam.map(([para, n]) => (
            <Tutar key={para} para={para} n={n} />
          ))}
        </div>
      )}
    </>
  );
}

/* Kartın ve katlanır satırın kalem listesi: açıklama altta tam genişlikte, günlük hesap tutarın altında. */
function Dokum({ m }: { m: Masraf[] }) {
  return (
    <Icerik blok>
      <ul className="md-dokum">
        {m.map((x, i) => (
          <li key={i}>
            <b>{turAdi(x)}</b>
            <span className="md-dokum-tutar">
              <Tutar para={x.para} n={x.tutar} />
              {x.gunluk && x.gun ? <bdi dir="ltr" className="md-hesap">{`${x.gunluk} × ${x.gun} ${ct("أيام")}`}</bdi> : null}
            </span>
            {x.aciklama?.trim() && <span className="md-aciklama">{x.aciklama.trim()}</span>}
          </li>
        ))}
        {m.length > 1 && (
          <li className="md-dokum-toplam">
            <b>{ct("المجموع")}</b>
            <span className="md-dokum-tutar">
              {paraToplami(m).map(([para, n]) => (
                <Tutar key={para} para={para} n={n} />
              ))}
            </span>
          </li>
        )}
      </ul>
    </Icerik>
  );
}

const KART = 340;

/** Tablodaki hücrenin içi; kalemsiz (serbest metin ya da boş) satırda null, hücre eski metni yazar. */
export function MasrafHucresi({ s, baslik }: { s: TabloSatiri; baslik: string }) {
  const { t } = useDil();
  const m = masrafKalemleri(s);
  const dugme = useRef<HTMLButtonElement>(null);
  const kart = useRef<HTMLDivElement>(null);
  const [yer, setYer] = useState<CSSProperties | null>(null);

  // Tablo yatay kaydırılan kutuda: kart orada kesilmesin diye ekrana sabit, hücrenin altında (yer yoksa üstünde).
  const konum = (r: DOMRect): CSSProperties => {
    const W = Math.min(KART, innerWidth - 16);
    const sol = Math.min(Math.max(8, r.left), innerWidth - W - 8);
    return r.bottom < innerHeight * 0.6 ? { top: r.bottom + 6, left: sol, inlineSize: W } : { bottom: innerHeight - r.top + 6, left: sol, inlineSize: W };
  };
  const ac = () => setYer(konum(dugme.current!.getBoundingClientRect()));
  const acik = !!yer;
  useEffect(() => {
    if (!acik) return;
    const kapat = () => setYer(null);
    const dis = (e: PointerEvent) => !kart.current?.contains(e.target as Node) && !dugme.current?.contains(e.target as Node) && kapat();
    const tus = (e: KeyboardEvent) => e.key === "Escape" && (kapat(), dugme.current?.focus());
    addEventListener("pointerdown", dis, true);
    addEventListener("keydown", tus);
    // Kart hücreyle birlikte kayar (satırı seçmek sayfayı kaydırıyor, kapanırsa hiç görünmüyordu); hücre ekrandan çıkınca kapanır.
    const izle = () => {
      const r = dugme.current?.getBoundingClientRect();
      if (!r || r.bottom < 0 || r.top > innerHeight) kapat();
      else setYer(konum(r));
    };
    addEventListener("scroll", izle, true);
    addEventListener("resize", izle);
    return () => {
      removeEventListener("pointerdown", dis, true);
      removeEventListener("keydown", tus);
      removeEventListener("scroll", izle, true);
      removeEventListener("resize", izle);
    };
  }, [acik]);

  if (!m.length) return null;
  return (
    <>
      <button
        ref={dugme}
        type="button"
        className="md-ac"
        aria-expanded={!!yer}
        aria-label={t("msDokum")}
        title={t("msDokum")}
        onClick={() => (yer ? setYer(null) : ac())}
        onDoubleClick={(e) => e.stopPropagation()}
        data-ms-ac
      >
        <Icerik blok>
          <Defter m={m} />
        </Icerik>
      </button>
      {yer && (
        <div ref={kart} className="md-kart" style={yer} role="dialog" aria-label={t("msDokum")} onClick={(e) => e.stopPropagation()} data-ms-kart>
          <div className="md-kart-bas">
            <Icerik>{baslik}</Icerik>
            <button type="button" className="md-kapat" onClick={() => setYer(null)} aria-label={t("kapat")} title={t("kapat")}>
              <X size={18} />
            </button>
          </div>
          <Dokum m={m} />
        </div>
      )}
    </>
  );
}

/** Telefondaki kartta tek katlanır satır: ad ve toplam; açılınca döküm. */
export function MasrafKatlanir({ s, ad }: { s: TabloSatiri; ad: string }) {
  const m = masrafKalemleri(s);
  if (!m.length) return null;
  return (
    <details className="md-tel" data-st-masraf data-ms-tel onClick={(e) => e.stopPropagation()}>
      <summary>
        <span>{ad}</span>
        <span className="md-tel-toplam">
          {paraToplami(m).map(([para, n]) => (
            <Tutar key={para} para={para} n={n} />
          ))}
        </span>
      </summary>
      <Dokum m={m} />
    </details>
  );
}

/** Haftanın ek masrafı: tablonun (telefonda kartların) altında, para birimine göre. */
export function HaftaMasrafi({ adet, toplam }: { adet: number; toplam: [string, number][] }) {
  const { t } = useDil();
  if (!adet) return null;
  return (
    <div className="md-hafta" data-ms-hafta>
      <span>{t("msHaftaToplam", { n: adet })}</span>
      <span className="md-hafta-tutar">
        {toplam.map(([para, n]) => (
          <Tutar key={para} para={para} n={n} />
        ))}
      </span>
    </div>
  );
}
