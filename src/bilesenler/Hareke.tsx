import { useEffect, useLayoutEffect, useRef, type TextareaHTMLAttributes } from "react";

/*
 * Harekeler kırmızı (kullanıcı: dil denetimi harekeliyor, harekeler kırmızı
 * görünsün). Harekeyi ayrı <span>'a koyup boyamak işe yaramıyor: tarayıcı harf
 * ve harekeyi tek parça çiziyor, renk harfin renginde kalıyor (Chrome'da
 * denendi). Bunun yerine iki katman üst üste: altta metnin tamamı kırmızı,
 * üstte harekesi silinmiş hali metin renginde. Hareke eni sıfır olduğu için
 * harfler tam üst üste düşer; açıkta yalnız harekeler kalır. Yalnız ekranda;
 * kayıt, çıktı ve posta düz metin.
 */
const HAREKE = /[ً-ٰٟۖ-ۜ۟-۪ۨ-ۭ]/g;
export const harekesiz = (s: string) => s.replace(HAREKE, "");
const harekeliMi = (s: string) => s.search(HAREKE) >= 0;

/** Okunur metin: harekesi varsa iki katman, yoksa düz. */
export function HarekeliMetin({ metin }: { metin: string }) {
  if (!harekeliMi(metin)) return <>{metin}</>;
  return (
    <span className="hareke-kat">
      {/* Ekran okuyucu ve kopyalama alttaki tam metni alır; üstteki yalnız görüntü. */}
      <span className="hareke-alt">{metin}</span>
      <span className="hareke-ust" aria-hidden="true">
        {harekesiz(metin)}
      </span>
    </span>
  );
}

/*
 * Yazı alanı düz (kullanıcı: muhabir metninde yazılar birbirine geçiyordu). Önceden arkada iki katman
 * vardı (altta harekeli kırmızı, üstte harekesiz); bazı yazı tiplerinde hareke yer kapladığı için iki
 * katman satırı farklı kırıyor, uzun metinde kayıyordu. Kırmızı hareke okuma görünümünde (HarekeliMetin).
 * Alan metinle uzar, içinde kaydırma olmaz.
 */
export function HarekeliAlan(p: TextareaHTMLAttributes<HTMLTextAreaElement> & { value: string }) {
  const alan = useRef<HTMLTextAreaElement>(null);
  const boyla = () => {
    const a = alan.current;
    if (!a) return;
    a.style.height = "auto";
    a.style.height = `${a.scrollHeight + 2}px`;
  };
  useLayoutEffect(boyla, [p.value]);
  useEffect(() => {
    // "Metin boyu" kökten değişiyor; alan yeniden ölçülmezse büyüyen yazı kırpılırdı.
    const m = new MutationObserver(boyla);
    m.observe(document.documentElement, { attributes: true, attributeFilter: ["style", "class", "data-tema"] });
    addEventListener("resize", boyla);
    return () => {
      m.disconnect();
      removeEventListener("resize", boyla);
    };
  }, []);
  return <textarea {...p} ref={alan} className={`${p.className ?? ""} hareke-duz`} />;
}
