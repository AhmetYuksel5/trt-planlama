import { useLayoutEffect, useRef, useState } from "react";

/*
 * Drive'ın gömülü oynatıcısı. Drive'ın telefon görünümü dar kutuda kendi düğmelerini dışarı taşırıyor (oynat ve süre
 * altta kesik; kullanıcı): çerçeve en az bu genişlikte açılır, kutuya sığacak kadar küçültülür. Tam ekranda tarayıcı
 * küçültmeyi kendisi kaldırıyor. Dosya doğrudan <video> ile oynatılamıyor: Google başka siteye vermiyor.
 */
const EN_AZ = 640;

export function DriveCercevesi({ src, baslik }: { src: string; baslik: string }) {
  const r = useRef<HTMLDivElement>(null);
  const [en, setEn] = useState(0);
  useLayoutEffect(() => {
    const e = r.current;
    if (!e) return;
    const olc = () => setEn(e.clientWidth);
    olc();
    const g = new ResizeObserver(olc);
    g.observe(e);
    return () => g.disconnect();
  }, []);
  const k = en && en < EN_AZ ? en / EN_AZ : 1;
  return (
    <div ref={r} className="drive-cerceve">
      <iframe src={src} title={baslik} allow="autoplay; fullscreen" allowFullScreen referrerPolicy="no-referrer" style={k < 1 ? { width: EN_AZ, height: `${100 / k}%`, transform: `scale(${k})` } : undefined} />
    </div>
  );
}
