/*
 * Isı katmanı (kullanıcı: ısı haritası gibi, göz atınca nereye basıldığı görülsün). Yönetici panodan açar
 * (ekranlar/Olcum.tsx), katman sekmede açık kalır, gezdiği her sayfada o sayfanın tıklamaları görünür.
 * Piksel haritası değil öğe haritası: tıklama öğenin adıyla sayıldı (olcum.ts → ogeAdi), aynı adlı her
 * öğenin üstüne renkli halka (kırmızı çok, mavi az) ve payı; ekran boyu, sağdan sola düzen ve bölmeler
 * sonucu bozmaz. Düğme sanılan yerler kesik çizgili "?" halkası. Açıkken ölçüm durur (olcum.ts).
 */
import { createPortal } from "react-dom";
import { useEffect, useState, type CSSProperties } from "react";
import { useDil } from "../dil";
import { olcumOku, sayfaIsisi, useSayfaAdi } from "../ekranlar/Olcum";
import { TIKLANIR, isiKatmani, isiKatmaniAyarla, ogeAdi, sayfaKalibi, type IsiAyari, type OlcumBelgesi } from "../olcum";

interface Halka {
  x: number;
  y: number;
  w: number;
  h: number;
  renk: string;
  yazi: string;
  olu?: boolean;
  /** Büyük öğe (kart, başlık kutusu): dolgu yok, yalnız ince çerçeve ve pay; sayfayı boyamasın. */
  buyuk?: boolean;
}

const KATMAN = "isi-katmani";

export function IsiKatmani() {
  const { t } = useDil();
  const sayfaAdi = useSayfaAdi();
  const [ayar, setAyar] = useState<IsiAyari | null>(isiKatmani);
  const [belgeler, setBelgeler] = useState<OlcumBelgesi[]>([]);
  const [kalip, setKalip] = useState(() => sayfaKalibi(location.hash));
  const [halkalar, setHalkalar] = useState<Halka[]>([]);
  const [ozet, setOzet] = useState({ n: 0, o: 0, f: 0 });

  useEffect(() => {
    const f = () => setAyar(isiKatmani());
    const h = () => setKalip(sayfaKalibi(location.hash));
    addEventListener("trt-isi-katmani", f);
    addEventListener("hashchange", h);
    return () => {
      removeEventListener("trt-isi-katmani", f);
      removeEventListener("hashchange", h);
    };
  }, []);
  useEffect(() => {
    if (!ayar) return;
    let iptal = false;
    void olcumOku(ayar.gun).then((b) => !iptal && setBelgeler(b));
    return () => {
      iptal = true;
    };
  }, [ayar?.gun]);

  useEffect(() => {
    if (!ayar) return;
    const { ogeler, olu, ofke } = sayfaIsisi(belgeler, ayar, kalip);
    const toplam = Object.values(ogeler).reduce((a, b) => a + b, 0);
    const en = Math.max(1, ...Object.values(ogeler));
    setOzet({ n: toplam, o: Object.values(olu).reduce((a, b) => a + b, 0), f: Object.values(ofke).reduce((a, b) => a + b, 0) });
    const ciz = () => {
      const l: Halka[] = [];
      const gorunur = (r: DOMRect) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
      for (const el of Array.from(document.querySelectorAll(TIKLANIR))) {
        if (el.closest(`.${KATMAN}`)) continue;
        const n = ogeler[ogeAdi(el)];
        if (!n) continue;
        const r = el.getBoundingClientRect();
        if (!gorunur(r)) continue;
        const oran = n / en;
        // Az mavi (210), çok kırmızı (0).
        l.push({ x: r.left, y: r.top, w: r.width, h: r.height, renk: `hsl(${Math.round(210 - oran * 210)} 85% 45%)`, yazi: `${Math.max(1, Math.round((n / toplam) * 100))}%`, buyuk: r.width > 480 || r.height > 160 });
      }
      for (const [ad, n] of Object.entries(olu)) {
        if (!/^[a-z0-9-]+$/.test(ad)) continue;
        for (const el of Array.from(document.querySelectorAll(`[data-${ad}]`)).slice(0, 20)) {
          if (el.closest(`.${KATMAN}`)) continue;
          const r = el.getBoundingClientRect();
          if (gorunur(r)) l.push({ x: r.left, y: r.top, w: r.width, h: r.height, renk: "", yazi: `? ${n}`, olu: true });
        }
      }
      setHalkalar(l);
    };
    ciz();
    let bekliyor = false;
    const yeniden = () => {
      if (bekliyor) return;
      bekliyor = true;
      requestAnimationFrame(() => {
        bekliyor = false;
        ciz();
      });
    };
    addEventListener("scroll", yeniden, { capture: true, passive: true });
    addEventListener("resize", yeniden);
    // Sayfa sonradan değişiyor (yükleme, açılan kutular): ara ara yeniden.
    const z = setInterval(ciz, 1200);
    return () => {
      removeEventListener("scroll", yeniden, { capture: true });
      removeEventListener("resize", yeniden);
      clearInterval(z);
    };
  }, [ayar, belgeler, kalip]);

  if (!ayar) return null;
  return createPortal(
    <div className={KATMAN} data-isi-katmani>
      {halkalar.map((h, i) => (
        <span key={i} className={`isi-halka${h.olu ? " isi-olu" : ""}${h.buyuk ? " isi-buyuk" : ""}`} style={{ left: h.x - 2, top: h.y - 2, width: h.w + 4, height: h.h + 4, ...(h.renk && ({ "--isi": h.renk } as CSSProperties)) }} data-isi-halka>
          <b>{h.yazi}</b>
        </span>
      ))}
      <div className="isi-serit" role="status">
        <b>{t("olcumIsiBaslik")}</b>
        <span className="isi-sayfa">{sayfaAdi(kalip)}</span>
        <span className="isi-ozet" data-isi-ozet>
          {ozet.n ? t("olcumIsiOzet", { n: ozet.n, o: ozet.o, f: ozet.f }) : t("olcumIsiBos")}
        </span>
        <select value={ayar.cihaz} onChange={(e) => isiKatmaniAyarla({ ...ayar, cihaz: e.target.value as IsiAyari["cihaz"] })} aria-label={t("olcumCihazHepsi")} data-isi-cihaz>
          <option value="">{t("olcumCihazHepsi")}</option>
          <option value="m">{t("olcumTelefon")}</option>
          <option value="d">{t("olcumMasaustu")}</option>
        </select>
        <button type="button" className="dugme dugme-ikincil" onClick={() => isiKatmaniAyarla(null)} data-isi-kapat>
          {t("olcumIsiKapat")}
        </button>
      </div>
    </div>,
    document.body,
  );
}
