import { dilDinle, dilSimdi, type Dil } from "./dil";
import { GERCEK } from "./kip";

/*
 * İçeriğin dili (kullanıcı: kurumda içerik Arapça, demoda arayüz hangi dildeyse
 * içerik de o dilde olsun). Gerçek kipte her zaman Arapça. Demoda arayüz dili;
 * otomatik testte (navigator.webdriver) Arapça: testler Arapça örnek içeriğe
 * bakıyor. `trt-planlama-ornek-dil` bunu zorlar: bir dil ya da "arayuz" (demo dili testi).
 */
export const ORNEK_DIL_ANAHTARI = "trt-planlama-ornek-dil";

export const ornekDili = (): Dil => {
  if (GERCEK) return "ar";
  try {
    const z = localStorage.getItem(ORNEK_DIL_ANAHTARI);
    if (z === "ar" || z === "tr" || z === "en") return z;
    if (z === "arayuz") return dilSimdi();
  } catch {
    /* özel pencere */
  }
  if (typeof navigator !== "undefined" && navigator.webdriver) return "ar";
  return dilSimdi();
};

/* İçerik alanının yönü: Arapça sağdan sola (Latin özel isimle başlasa da); demoda öbür dillerde yazılana göre. */
export const icerikYonu = (): "rtl" | "auto" => (ornekDili() === "ar" ? "rtl" : "auto");

/*
 * Çıktının dili (kullanıcı: demoda belgeler ve çıktılar da arayüzün dilinde; "komple"): kurumun Arapça
 * biçimindeki etiketler, plan satırlarındaki kişi ve şehir adları, posta kalıpları. Gerçek kipte Arapça.
 * Örnek veri hep Arapça kurulur (`arapcaKur`), sonra içerik diline çevrilir (ornekCeviri.ts): içine yazılan
 * adlar da Arapça olsun ki dil değişince geri dönebilsin.
 */
let zorla: Dil | undefined;
export const ciktiDili = (): Dil => zorla ?? ornekDili();
export const arapcaKur = <T>(f: () => T): T => {
  const once = zorla;
  zorla = "ar";
  try {
    return f();
  } finally {
    zorla = once;
  }
};
/* Çıktının yönü ve yaslandığı yan: Arapçada sağdan sola. */
export const ciktiYonu = (): "rtl" | "ltr" => (ciktiDili() === "ar" ? "rtl" : "ltr");
export const ciktiYani = (): "right" | "left" => (ciktiDili() === "ar" ? "right" : "left");

/*
 * Kökte içerik dili (`data-icerik`): kurumun Arapça biçimine göre sabit sağdan sola olan sınıflar
 * (bölüm ve başlık kartı başlığı, Stok tablosu, Weekly şeridi) demoda başka dilde soldan sağa (tasarim.css).
 */
const icerigiIsaretle = () => {
  if (typeof document !== "undefined") document.documentElement.dataset.icerik = ornekDili();
};
icerigiIsaretle();
dilDinle(icerigiIsaretle);
