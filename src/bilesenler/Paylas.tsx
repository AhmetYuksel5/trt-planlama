import { Copy, FileDown, Mail, MessageCircle, Share2, Smartphone } from "lucide-react";
import { emlUret } from "../eposta";
import { useDil } from "../dil";
import { IslemMenusu } from "./IslemMenusu";
import { bildir } from "./Parcalar";
import { indir } from "./indir";
import { telefondaMi } from "./WhatsApp";

/*
 * Paylaş (kullanıcı: AP'deki Paylaş etkin olsun, öbür plan yerlerinde de; WhatsApp'tan, postadan,
 * PDF ve metin olarak). Kayıt değişmez, yalnız o anki görünen metin gider; kime gideceğini kişi
 * kendi uygulamasında seçer (adres, numara bu menüde sorulmaz). Telefonda sistemin paylaşma
 * penceresi de var (navigator.share). Posta bilgisayarda Outlook taslağı (.eml, çağrı postasındaki
 * kural: dosyasız mailto bilgisayarda sessizce açılmıyordu), telefonda mailto. PDF tarayıcının
 * yazdırma penceresinden "PDF olarak kaydet": kitaplık yüklemeden Arapça ve sağdan sola doğru çıkar.
 */
export interface Paylasilan {
  baslik: string;
  /** Başlığın altındaki satırlar; boşlar atlanır, "" bloklar arasına boş satır koyar. */
  satirlar: (string | undefined)[];
}

export const paylasMetni = (p: Paylasilan) =>
  [p.baslik, ...p.satirlar.filter((x) => x !== undefined)]
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

const kacis = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
// Arapça harf varsa belge sağdan sola; başlık ve satırlar ayrıca dir="auto".
const arapcaMi = (s: string) => /[\u0600-\u06FF]/.test(s);

export const pdfHtml = (p: Paylasilan) => {
  const yon = arapcaMi(paylasMetni(p)) ? "rtl" : "ltr";
  const govde = p.satirlar
    .filter((x) => x !== undefined)
    .map((x) => (x ? `<p dir="auto">${kacis(x)}</p>` : '<div class="ara"></div>'))
    .join("");
  return `<!doctype html><html dir="${yon}"><head><meta charset="utf-8"><title>${kacis(p.baslik)}</title><style>
body{font-family:"Noto Naskh Arabic","Segoe UI",Tahoma,Arial,sans-serif;margin:24mm 18mm;color:#111;line-height:1.6}
h1{font-size:20pt;margin:0 0 12pt}p{margin:0 0 6pt;font-size:12pt;white-space:pre-wrap}.ara{height:10pt}
</style></head><body><h1 dir="auto">${kacis(p.baslik)}</h1>${govde}</body></html>`;
};

/* Menünün maddeleri: kendi düğmesiyle (PaylasMenusu) ya da bir kaydın "⋯" menüsünün içinde. */
export function PaylasSatirlari({ icerik, dosyaAdi = "paylas" }: { icerik: Paylasilan; dosyaAdi?: string }) {
  const { t } = useDil();
  const metin = paylasMetni(icerik);
  const telefon = telefondaMi();
  const kopyala = async () => {
    try {
      await navigator.clipboard.writeText(metin);
      bildir(t("apKopyalandi"));
    } catch {
      bildir(t("kopyalanamadi"));
    }
  };
  const eposta = () => {
    if (telefon) {
      location.href = `mailto:?subject=${encodeURIComponent(icerik.baslik)}&body=${encodeURIComponent(metin)}`;
      return;
    }
    indir(`${dosyaAdi}.eml`, emlUret({ kime: "", bcc: [], konu: icerik.baslik, govde: metin }), "message/rfc822");
  };
  const pdf = () => {
    // Pencere basışta açılır (sonradan açılanı tarayıcı engelliyor); yazdırma bitince kendini kapatır.
    const w = window.open("", "_blank");
    if (!w) return bildir(t("pyPencereAcilmadi"));
    w.document.write(pdfHtml(icerik));
    w.document.close();
    w.onafterprint = () => w.close();
    setTimeout(() => w.print(), 300);
  };
  const sistem = async () => {
    try {
      await navigator.share({ title: icerik.baslik, text: metin });
    } catch {
      /* kişi vazgeçti */
    }
  };
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(metin)}`;
  return (
    <>
      <a role="menuitem" className="acilir-satir" href={whatsapp} target="_blank" rel="noopener noreferrer" data-paylas-whatsapp>
        <MessageCircle size={16} /> {t("pyWhatsapp")}
      </a>
      <button type="button" role="menuitem" className="acilir-satir" onClick={eposta} data-paylas-eposta>
        <Mail size={16} /> {t("pyEposta")}
      </button>
      <button type="button" role="menuitem" className="acilir-satir" onClick={pdf} data-paylas-pdf>
        <FileDown size={16} /> {t("pyPdf")}
      </button>
      <button type="button" role="menuitem" className="acilir-satir" onClick={kopyala} data-paylas-metin>
        <Copy size={16} /> {t("pyMetin")}
      </button>
      {typeof navigator !== "undefined" && "share" in navigator && (
        <button type="button" role="menuitem" className="acilir-satir" onClick={sistem} data-paylas-sistem>
          <Smartphone size={16} /> {t("pyDiger")}
        </button>
      )}
    </>
  );
}

export function PaylasMenusu({ icerik, dugmeSinifi = "dugme dugme-ikincil dugme-ikon", yazili = false, dosyaAdi = "paylas" }: { icerik: Paylasilan; dugmeSinifi?: string; yazili?: boolean; dosyaAdi?: string }) {
  const { t } = useDil();
  return (
    <span data-paylas>
      <IslemMenusu
        etiket={t("apPaylas")}
        dugmeSinifi={dugmeSinifi}
        ikon={
          <>
            <Share2 size={16} aria-hidden="true" />
            {yazili && <> {t("apPaylas")}</>}
          </>
        }
        katman
      >
        <PaylasSatirlari icerik={icerik} dosyaAdi={dosyaAdi} />
      </IslemMenusu>
    </span>
  );
}
