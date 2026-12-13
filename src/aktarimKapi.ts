import { GERCEK } from "./kip";
import { kapiDosya, kapiIstek, type YzSonuc } from "./yz";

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
    /** Test: ham videonun parçası (aralık) sahte okumayla. */
    __aktarimParca?: (adres: string, dosya: string, bas: number, uzunluk: number) => Promise<Uint8Array | null>;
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

/* Ham videonun (MXF) önizlemesi için dosyanın bir parçası, kapı üzerinden (en çok 4 MB; mxfSerit.ts). */
export const aktarimParcasiGetir = async (adres: string, dosya: string, bas: number, uzunluk: number): Promise<Uint8Array | null> => {
  if (window.__aktarimParca) return window.__aktarimParca(adres, dosya, bas, uzunluk);
  const r = await kapiDosya("/aktarim", { adres, dosya, bas, uzunluk });
  return r.tamam ? new Uint8Array(await r.veri.arrayBuffer()) : null;
};
