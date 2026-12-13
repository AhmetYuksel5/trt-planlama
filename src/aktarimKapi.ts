import { GERCEK } from "./kip";
import { kapiIstek, type YzSonuc } from "./yz";

/*
 * WeTransfer önizlemesi kapı üzerinden (worker/src/aktarim.ts): WeTransfer tarayıcıya köken izni
 * vermiyor, kapı aktarımın dosyalarını ve tek dosyanın geçici adresini alıyor; video tarayıcıda
 * doğrudan WeTransfer'den oynar. Demoda kapı yok: düğme yalnız gerçek kipte; test sahte okumayla
 * (`window.__aktarimGetir`).
 */
export interface AktarimDosyasi {
  id: string;
  ad: string;
  boyut?: number;
  /** WeTransfer'in kendi önizleme bilgisi; ham MXF'de false. */
  onizlenir?: boolean;
}
export interface AktarimBilgisi {
  dosyalar: AktarimDosyasi[];
  sonGun?: string;
}

declare global {
  interface Window {
    __aktarimGetir?: (adres: string, dosya?: string) => Promise<AktarimBilgisi | { baglanti: string } | { hata: string }>;
  }
}

export const aktarimOnizlenebilir = () => GERCEK || typeof window.__aktarimGetir === "function";

const sahte = async <T>(adres: string, dosya?: string): Promise<YzSonuc<T> | null> => {
  const f = window.__aktarimGetir;
  if (!f) return null;
  const r = await f(adres, dosya);
  return "hata" in r ? { tamam: false, hata: r.hata } : { tamam: true, veri: r as T };
};

export const aktarimBilgisiGetir = async (adres: string): Promise<YzSonuc<AktarimBilgisi>> =>
  (await sahte<AktarimBilgisi>(adres)) ?? kapiIstek<AktarimBilgisi>("/aktarim", "POST", { adres });

export const aktarimBaglantisiGetir = async (adres: string, dosya: string): Promise<YzSonuc<{ baglanti: string }>> =>
  (await sahte<{ baglanti: string }>(adres, dosya)) ?? kapiIstek<{ baglanti: string }>("/aktarim", "POST", { adres, dosya });
