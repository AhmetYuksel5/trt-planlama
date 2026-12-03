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
 * Yazı alanı: yazarken de harekeler kırmızı (kullanıcı), kaymadan. Eski düzende arkada iki tam
 * katman vardı (harekeli kırmızı, harekesiz siyah); bazı yazı tiplerinde hareke yer kapladığı için
 * harekesiz katman satırı başka yerden kırıyor, uzun metinde yazılar üst üste biniyordu.
 * Şimdi: yazı alanı saydam; arkada tek katman ve o da alanla aynı harekeli metin (satırlar aynı
 * kırılır). Harekesiz kelimeler orada siyah; harekeli kelime orada kırmızı, üstüne harekesiz hali
 * kelimenin ölçülen yerine (sağ kenarına) ayrı ayrı konur: kayma en çok bir kelimenin içinde kalır,
 * birikmez. Katman alanın o anki ölçülerini kopyalar ("Metin boyu" kökten değişir); alan metinle uzar.
 */
const KOPYA = ["fontFamily", "fontSize", "fontWeight", "lineHeight", "letterSpacing", "wordSpacing", "paddingTop", "paddingBottom", "paddingInlineStart", "paddingInlineEnd", "borderTopWidth", "borderBottomWidth", "borderInlineStartWidth", "borderInlineEndWidth", "marginTop", "marginBottom", "marginInlineStart", "marginInlineEnd", "borderRadius"] as const;

export function HarekeliAlan(p: TextareaHTMLAttributes<HTMLTextAreaElement> & { value: string }) {
  const alan = useRef<HTMLTextAreaElement>(null);
  const kat = useRef<HTMLDivElement>(null);
  const ust = useRef<HTMLDivElement>(null);
  const ciz = () => {
    const a = alan.current;
    const k = kat.current;
    const u = ust.current;
    if (!a || !k || !u) return;
    const s = getComputedStyle(a);
    for (const o of KOPYA) k.style[o] = s[o];
    // Üsttekiler yalnız yazıyı alır; yerleri katmanın kutusuna göre hesaplanıyor.
    for (const o of ["fontFamily", "fontSize", "fontWeight", "letterSpacing", "wordSpacing"] as const) u.style[o] = s[o];
    k.style.borderStyle = "solid";
    k.style.borderColor = "transparent";
    // Harekeli kelimelerin harekesiz hali, kelimenin katmandaki yerine.
    const kutu = u.getBoundingClientRect();
    u.replaceChildren();
    /*
     * Kelime, harekelerin bittiği yerlerden parçalara bölünür; her parçanın harekesiz hali kırmızı
     * parçanın sağ kenarına konur. Hareke yer kaplayan yazı tipinde (ör. "تماماً") kelimenin içindeki
     * kayma da kalmaz. Parçalar ayrı çizilince harfler bitişik biçimini yitirmesin diye uçlara ZWJ.
     */
    const rng = document.createRange();
    k.querySelectorAll<HTMLElement>("[data-hk]").forEach((w) => {
      const dugum = w.firstChild;
      const t = w.textContent ?? "";
      if (!dugum || w.getClientRects().length !== 1) return; // satır sonunda bölünen uzun kelime kırmızı kalır
      const sinir: number[] = [];
      for (let i = 1; i < t.length; i++) if (harekeliMi(t[i - 1]) && !harekeliMi(t[i])) sinir.push(i);
      const kes = [0, ...sinir, t.length];
      for (let j = 0; j < kes.length - 1; j++) {
        const parca = harekesiz(t.slice(kes[j], kes[j + 1]));
        if (!parca) continue;
        rng.setStart(dugum, kes[j]);
        rng.setEnd(dugum, kes[j + 1]);
        const r = rng.getBoundingClientRect();
        const e = document.createElement("span");
        e.textContent = (j > 0 ? "\u200d" : "") + parca + (j < kes.length - 2 ? "\u200d" : "");
        e.style.cssText = `position:absolute;top:${r.top - kutu.top}px;right:${kutu.right - r.right}px;line-height:${r.height}px;white-space:pre`;
        u.appendChild(e);
      }
    });
  };
  useLayoutEffect(ciz);
  useEffect(() => {
    const m = new MutationObserver(ciz);
    m.observe(document.documentElement, { attributes: true, attributeFilter: ["style", "class", "data-tema"] });
    addEventListener("resize", ciz);
    void document.fonts?.ready.then(ciz);
    return () => {
      m.disconnect();
      removeEventListener("resize", ciz);
    };
  }, []);
  return (
    <div className="hareke-alan">
      <div className="hareke-katman" ref={kat} aria-hidden="true">
        {p.value.split(/(\s+)/).map((w, i) => (harekeliMi(w) ? <span key={i} data-hk className="hareke-alt">{w}</span> : w))}
        {"\n"}
      </div>
      <div className="hareke-ustler" ref={ust} aria-hidden="true" />
      <textarea {...p} ref={alan} />
    </div>
  );
}
