import { File } from "lucide-react";
import { useState } from "react";
import { useDil } from "../dil";
import { GERCEK } from "../kip";
import { postaEkiGetir } from "../posta-kapi";
import { kapiHatasi } from "../yz";
import { bildir } from "./Parcalar";

/*
 * Postanın eki: türünün renkli ikonu ve kutudan indirme. Posta sohbeti ve
 * önerinin "Orijinal e-posta" kartı aynısını kullanıyor; kartta ek adı düz
 * yazı olarak duruyordu (kullanıcı: ya dosya gibi görünsün ya hiç görünmesin).
 */

/* Eki indirmek için gereken: kaydın kimliği (bekleme göstergesi) ve postanın Message-ID'si. */
export interface EkliPosta {
  id: string;
  mesajKimligi?: string;
}

/* Dosyanın türü uzantıdan: ikonun rengi ve üstündeki etiket (PDF kırmızı, XLS yeşil…). */
const DOSYA_TURU: Record<string, string> = {
  pdf: "pdf", doc: "doc", docx: "doc", rtf: "doc", txt: "doc", xls: "xls", xlsx: "xls", csv: "xls", ppt: "ppt", pptx: "ppt",
  zip: "zip", rar: "zip", "7z": "zip", jpg: "gorsel", jpeg: "gorsel", png: "gorsel", heic: "gorsel", mp4: "video", mov: "video", mp3: "ses", wav: "ses", m4a: "ses",
};
/* İkondaki etiket kurumun alıştığı üç harf: .xlsx da XLS, .docx da DOC. */
const ETIKET: Record<string, string> = { pdf: "pdf", xls: "xls", doc: "doc", ppt: "ppt", zip: "zip" };
const uzanti = (ad: string) => (ad.includes(".") ? ad.split(".").pop()!.toLowerCase() : "");
export const uzantisiz = (ad: string) => (ad.includes(".") ? ad.slice(0, ad.lastIndexOf(".")) : ad);

export function DosyaIkonu({ ad, buyuk }: { ad: string; buyuk?: boolean }) {
  const u = uzanti(ad);
  return (
    <span className={`dosya-ikon${buyuk ? " buyuk" : ""}`} data-tur={DOSYA_TURU[u] ?? "diger"} aria-hidden="true">
      <File size={buyuk ? 44 : 26} strokeWidth={1.4} />
      {u && <b>{(ETIKET[DOSYA_TURU[u]] ?? u.slice(0, 4)).toUpperCase()}</b>}
    </span>
  );
}

/*
 * Ekin kendisi: kayıtta yalnız adı var, dosyayı kapı kişinin kendi kutusundan
 * getirir (posta-kapi.ts → postaEkiGetir) ve tarayıcı indirir. Demoda kutu yok.
 */
export const useEkIndir = () => {
  const { t } = useDil();
  const [suren, setSuren] = useState("");
  const indir = async (m: EkliPosta, ad: string) => {
    if (!GERCEK) return bildir(t("postaEkDemo"));
    if (!m.mesajKimligi) return bildir(t("postaEkYok"));
    const anahtar = `${m.id}:${ad}`;
    if (suren) return;
    setSuren(anahtar);
    const r = await postaEkiGetir(m.mesajKimligi, ad);
    setSuren("");
    if (!r.tamam) return bildir(r.hata === "ekYok" ? t("postaEkYok") : r.hata === "ekBuyuk" ? t("postaEkBuyuk") : kapiHatasi(r, t("postaEkHata")));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(r.veri);
    a.download = ad;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  };
  return { indir, suruyor: (m: EkliPosta, ad: string) => suren === `${m.id}:${ad}` };
};

