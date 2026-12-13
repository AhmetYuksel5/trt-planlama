import { dilSimdi, type Dil } from "./dil";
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
