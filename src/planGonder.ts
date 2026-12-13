import { kalipDilde } from "./cikti";
import { ciktiDili } from "./ornekDili";
import { aralikYaz, ciktiTarihi, gunAdi, metin } from "./dil";
import { adresler } from "./geriBildirim";
import { haftaAraligiAr, kac } from "./eposta";
import { gunEkle } from "./tarih";
import type { Durum, GeriBildirimSablonu } from "./veri";

/*
 * Planı gönder (kullanıcı: onaylanan Next Day ve kesinleşen Weekly üstteki zarfla
 * plan metnindeki biçimiyle postaya gitsin; Kime, CC, BCC ve başlık Ayarlar'da bir
 * kez belirlensin). Şablon geri bildirim şablonlarının koleksiyonunda sabit
 * kimlikle (PKG geri bildirimi gibi); oradaki listeye karışmaz. Gövde planın
 * kendisi (e-posta kopyasıyla aynı satır içi stilli HTML, indir.ts → epostaHtml);
 * şablonun metni varsa planın üstüne düz satırlar olarak girer.
 */
/* Özel yayın da (kullanıcı: Genel bakış'tan tüm plan ya da seçili günün çıktısı postayla gitsin, şablonu Ayarlar'da). */
export type PlanGonderTuru = "nextday" | "haftalik" | "ozel";
export const PLAN_GONDER_SABLONU: Record<PlanGonderTuru, string> = { nextday: "plan-gonder-nd", haftalik: "plan-gonder-hf", ozel: "plan-gonder-oz" };

/*
 * Weekly'nin metni kurumun postası (kullanıcının gönderdiği metin): iki dilde kısa
 * selam, plan ekte Word dosyası. Next Day plan postanın metninde.
 */
const HAFTALIK_METIN = [
  "الزملاء الأعزاء",
  "تحية طيبة",
  "مرفق لكم الخطة الإخبارية الأسبوعية لقناة TRT ARABI وذلك للفترة ما بين {aralik}",
  "",
  "Dear colleagues,",
  "Attached is the upcoming TRT ARABI weekly news plan for the period {aralikEn}",
  "",
  "Best regards",
].join("\n");

export const VARSAYILAN_PLAN_GONDER: Record<PlanGonderTuru, GeriBildirimSablonu> = {
  nextday: { id: PLAN_GONDER_SABLONU.nextday, ad: "Next Day", konu: "الأجندة الإخبارية - {tarih}", govde: "", kime: "", cc: "", bcc: "", ek: "metin" },
  haftalik: { id: PLAN_GONDER_SABLONU.haftalik, ad: "Weekly", konu: "الأجندة الأسبوعية {aralik}", govde: HAFTALIK_METIN, kime: "", cc: "", bcc: "", ek: "word" },
  ozel: { id: PLAN_GONDER_SABLONU.ozel, ad: "Special Coverage", konu: "{yayin} - {tarih}", govde: "", kime: "", cc: "", bcc: "", ek: "metin" },
};

export const PLAN_GONDER_ALANLARI: Record<PlanGonderTuru, string[]> = { nextday: ["tarih", "gun"], haftalik: ["aralik", "aralikEn"], ozel: ["yayin", "tarih"] };

/** Haftanın İngilizce aralığı, kurumun yazımıyla büyük harf: "21 - 27 NOVEMBER". */
export const haftaAraligiEn = (bas: string) => aralikYaz(bas, gunEkle(bas, 6), "en").toUpperCase();

export const planGonderSablonu = (d: Pick<Durum, "geriBildirimSablonlari">, tur: PlanGonderTuru): GeriBildirimSablonu =>
  d.geriBildirimSablonlari?.find((s) => s.id === PLAN_GONDER_SABLONU[tur]) ?? kalipDilde(VARSAYILAN_PLAN_GONDER[tur]);

/** Şablondaki {tarih} {gun} (Next Day) ve {aralik} (Weekly) planın gününden; kurumun yazımıyla, Arapça. */
/* Özel yayında {yayin} ve {tarih} çağırandan (`ek`): tüm planda yayının aralığı, günde o gün. */
export const planGonderDoldur = (sablonMetni: string, tur: PlanGonderTuru, tarih: string, ek: Record<string, string> = {}) => {
  const alanlar: Record<string, string> =
    tur === "ozel" ? ek : tur === "nextday" ? { tarih: ciktiTarihi(tarih, ciktiDili()), gun: gunAdi(tarih, ciktiDili()) } : { aralik: haftaAraligiAr(tarih), aralikEn: haftaAraligiEn(tarih) };
  return sablonMetni.replace(/\{(\w+)\}/g, (tam, a: string) => alanlar[a] ?? tam).trim();
};

export interface PlanPostasi {
  /** Boşsa gönderenin kendi hesabı. */
  gonderen: string;
  kime: string[];
  cc: string[];
  bcc: string[];
  konu: string;
  govde: string;
  ek: "metin" | "word";
}
export const planPostasi = (d: Pick<Durum, "geriBildirimSablonlari">, tur: PlanGonderTuru, tarih: string, ek?: Record<string, string>): PlanPostasi => {
  const s = planGonderSablonu(d, tur);
  return {
    gonderen: adresler(s.gonderen ?? "")[0] ?? "",
    kime: adresler(s.kime ?? ""),
    cc: adresler(s.cc),
    bcc: adresler(s.bcc),
    konu: planGonderDoldur(s.konu, tur, tarih, ek) || metin("ciktiBaslik", ciktiDili()),
    govde: planGonderDoldur(s.govde, tur, tarih, ek),
    ek: s.ek ?? VARSAYILAN_PLAN_GONDER[tur].ek ?? "metin",
  };
};

/*
 * Düz metin satırlarını planın üstüne koyar; HTML'e kaçışlı. Yön satır satır:
 * ilk güçlü harf Arapçaysa sağdan sola ve sağa yaslı, değilse soldan sağa
 * (kurumun metni iki dilli; "auto" Outlook'ta hizayı değiştirmiyordu). Boş satır
 * öncekinin yönünde.
 */
// Kapıdaki kuralın aynısı (worker/src/ews.ts → satirYonu): harflerin çoğunluğu, eşitlikte ilk harf.
const SAG_HARF = /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/;
const satirYonu = (x: string, onceki: "rtl" | "ltr"): "rtl" | "ltr" => {
  const harfler = x.match(/\p{L}/gu) ?? [];
  if (!harfler.length) return onceki;
  const sag = harfler.filter((h) => SAG_HARF.test(h)).length;
  if (sag * 2 !== harfler.length) return sag * 2 > harfler.length ? "rtl" : "ltr";
  return SAG_HARF.test(harfler[0] ?? "") ? "rtl" : "ltr";
};
export const govdeliHtml = (govde: string, planHtml: string) => {
  if (!govde.trim()) return planHtml;
  let yon: "rtl" | "ltr" = "rtl";
  const satirlar = govde.split("\n").map((x) => {
    yon = satirYonu(x, yon);
    const hiza = yon === "rtl" ? "right" : "left";
    return `<p dir="${yon}" align="${hiza}" style="margin:0;direction:${yon};text-align:${hiza}">${x.trim() ? kac(x) : "&nbsp;"}</p>`;
  });
  return `<div style="font-family:Calibri,Arial,sans-serif;font-size:13pt">${satirlar.join("")}${planHtml ? `<p style="margin:0">&nbsp;</p>` : ""}</div>${planHtml}`;
};
