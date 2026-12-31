import { ciktiDili, ciktiYani, ciktiYonu } from "../ornekDili";
/** Tarayıcıda dosya indirme: sunucu olmadan Outlook taslağı ve rapor dosyası için. */
export const indir = (ad: string, icerik: string, tur: string) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([icerik], { type: tur }));
  a.download = ad;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};

/*
 * Word dosyası HTML tabanlı: Word ve Google Docs biçimiyle açıyor. Ekran
 * CSS'i dosyaya gitmediği için belgenin kendi biçimi burada; renkler
 * kurumun belgesindeki kırmızı, yeşil ve sarı vurgu. Next Day ve haftalık
 * plan aynı biçimi kullanıyor.
 */
/*
 * Satırlar 1,15. Başlıklar (bölüm, haber başlığı, gün) arasında tek boş satır
 * (kullanıcı: satır aralığı artırılarak değil, birer boş satırla; Word'de
 * açılınca araya bir Enter basılmış gibi): `bosSatirlaAyir` başlıkların önüne
 * boş paragraf koyar, başlığın kendi üst boşluğu yok.
 */
/* Kurumun Arapça belgesi sağdan sola; demoda çıktı başka dildeyse o dilin yönüyle (ornekDili.ts → ciktiYonu). */
const wordBicimi = () => `
body { font-family: Calibri, Arial, sans-serif; font-size: 13pt; line-height: 115%; direction: ${ciktiYonu()}; text-align: ${ciktiYani()}; }
h1 { font-size: 16pt; line-height: 115%; text-align: center; color: #c00000; margin: 0; }
h2 { font-size: 14pt; line-height: 115%; margin: 0; }
h2.yesil { color: #4f7a28; } h2.kirmizi { color: #c00000; } h2.ortali { text-align: center; }
h3 { font-size: 13pt; line-height: 115%; text-decoration: underline; margin: 0; } h3.yesil { color: #4f7a28; text-decoration: none; }
h4.gun { font-size: 13pt; line-height: 115%; color: #c00000; margin: 0; }
p { margin: 0; margin-top: 0; margin-bottom: 0; mso-margin-top-alt: 0; mso-margin-bottom-alt: 0; line-height: 115%; }
.alt-baslik { font-weight: bold; }
.cikti-aciklama { color: #333333; }
.cikti-slug { font-size: 11pt; }
.cikti-pkg-not { font-style: italic; padding-right: 18pt; }
mark { background: #ffff00; }
.ozel-baslik-tarih { font-size: 12pt; }
.iki-yana { text-align: justify; }
.yesil-baslik { font-weight: bold; color: #70ad47; }
.koyu-yesil { color: #4f7a28; }
.kirmizi-yazi { color: #ff0000; }
.kucuk-satir, .kucuk-yazi { font-size: 11pt; }
.sik p, .sik h1 { margin: 0; }
`;

/*
 * Başlıkların (h2, h3, h4) önüne boş paragraf: belgenin ilk satırı değilse.
 * Word ve e-posta istemcisi onu gerçek boş satır olarak açar.
 */
const BOS_SATIR = "<p class=\"bos-satir\">&nbsp;</p>";
const bosSatirlaAyir = (kok: Element) => {
  const ilk = kok.querySelector("h1, h2, h3, h4, p");
  kok.querySelectorAll("h2, h3, h4").forEach((h) => {
    if (h !== ilk) h.insertAdjacentHTML("beforebegin", BOS_SATIR);
  });
};
const bosSatirli = (govde: string) => {
  const kok = new DOMParser().parseFromString(`<div>${govde}</div>`, "text/html").body.firstElementChild as HTMLElement;
  bosSatirlaAyir(kok);
  return kok.innerHTML;
};

/*
 * Word'de her sayfanın altında numara (kullanıcı). Altbilgi yalnız Word'ün okuduğu koşullu yorumda: başka program
 * görmez, belgenin sonuna yazı düşmez. Word altbilgiyi gövdede de bıraktığı için sayfanın dışına itilen tabloda
 * durur; görünüm "Yazdırma düzeni", yoksa HTML belge web düzeninde açılıp altbilgi görünmüyor.
 */
const WORD_SAYFA = `<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml>
<style>
@page plan { size: 595.3pt 841.9pt; margin: 72pt; mso-footer-margin: 30pt; mso-paper-source: 0; mso-footer: altbilgi; }
div.plan { page: plan; }
table#altbilgi-kabi { margin: 0 0 0 900in; width: 1px; height: 1px; }
</style><![endif]-->`;
const alan = (kod: string) => `<span style="mso-element:field-begin"></span><span style="mso-spacerun:yes"> </span>${kod}<span style="mso-spacerun:yes"> </span><span style="mso-element:field-separator"></span>1<span style="mso-element:field-end"></span>`;
const WORD_ALTBILGI = `<!--[if gte mso 9]><table id="altbilgi-kabi" border="0" cellspacing="0" cellpadding="0"><tr><td><div style="mso-element:footer" id="altbilgi"><p dir="ltr" align="center" style="text-align:center;direction:ltr;font-size:9pt;color:#555555">${alan("PAGE")} / ${alan("NUMPAGES")}</p></div></td></tr></table><![endif]-->`;

/** Belgenin HTML'inden Word (.doc) dosyası: her zaman Arapça ve sağdan sola. */
/* Word dosyasının kendisi (indirilen ve planı gönderin eki aynı dosya). */
export const wordBelgesi = (baslik: string, govde_: string) => {
  const govde = bosSatirli(govde_);
  return "\uFEFF" + `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="${ciktiDili()}" dir="${ciktiYonu()}"><head><meta charset="utf-8"><title>${baslik}</title><style>${wordBicimi()}</style>${WORD_SAYFA}</head><body dir="${ciktiYonu()}" lang="${ciktiDili()}"><div class="plan">${govde}${WORD_ALTBILGI}</div></body></html>`;
};
export const wordIndir = (ad: string, baslik: string, govde: string) => indir(ad, wordBelgesi(baslik, govde), "application/msword");

/* Metnin UTF-8 baytlarının base64'ü (posta eki; btoa yalnız Latin-1 alıyor). */
export const base64Metin = (x: string) => {
  const b = new TextEncoder().encode(x);
  let s = "";
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
};

/*
 * E-postaya yapıştırılan kopya. Outlook ve Gmail sayfanın stil dosyasını almıyor,
 * yalnız öğenin üstüne yazılmış (satır içi) stili tutuyor. Biçim Word dosyasınınki
 * (`WORD_BICIMI`, tek kaynak; önce elle tutulan ikinci bir listeydi): belge o
 * biçimle görünmez bir çerçevede çizilir, her öğenin hesaplanmış biçimi kendi
 * style'ına yazılır. Yazı tipi ve punto her paragrafta (kullanıcı: yapıştırınca
 * boyut ve biçim değişiyordu: yalnız dış kutuda olduğu için Outlook paragraflara
 * kendi varsayılanını, başlıklara mavi "Başlık" stilini veriyordu). Başlıklar
 * aynı biçimle paragrafa, Outlook'un tanımadığı bdi ve mark span'e çevrilir.
 */
const YAZI_TIPI = "Calibri,Arial,sans-serif";
const BLOK = new Set(["H1", "H2", "H3", "H4", "P", "DIV", "SECTION", "ARTICLE", "UL", "OL", "LI", "TABLE", "TD", "TH"]);
const pt = (px: string) => `${Math.round(parseFloat(px) * 7.5) / 10}pt`;
const hex = (renk: string) => {
  const m = renk.match(/\d+(\.\d+)?/g);
  if (!m || (m.length > 3 && Number(m[3]) === 0)) return "";
  return "#" + m.slice(0, 3).map((x) => Math.round(Number(x)).toString(16).padStart(2, "0")).join("");
};
const kalin = (agirlik: string) => (Number(agirlik) >= 600 || agirlik === "bold" ? "bold" : "normal");

const blokStili = (c: CSSStyleDeclaration) => {
  const l = [
    `font-family:${YAZI_TIPI}`,
    `font-size:${pt(c.fontSize)}`,
    `font-weight:${kalin(c.fontWeight)}`,
    `font-style:${c.fontStyle === "italic" ? "italic" : "normal"}`,
    `text-decoration:${c.textDecorationLine.includes("underline") ? "underline" : "none"}`,
    `color:${hex(c.color) || "#000000"}`,
    `text-align:${c.textAlign === "center" ? "center" : c.textAlign === "left" || c.textAlign === "right" ? c.textAlign : ciktiYani()}`,
    "line-height:115%",
    "margin:0",
    `direction:${ciktiYonu()}`,
  ];
  const zemin = hex(c.backgroundColor);
  if (zemin) l.push(`background:${zemin}`);
  if (parseFloat(c.paddingRight) > 0) l.push(`padding-right:${pt(c.paddingRight)}`);
  if (parseFloat(c.paddingLeft) > 0) l.push(`padding-left:${pt(c.paddingLeft)}`);
  return l.join(";");
};
// Satır içi öğede yalnız üstünden farklı olan: kalın, eğik, altı çizili, renk, punto, vurgu.
const satirIciStili = (c: CSSStyleDeclaration, u: CSSStyleDeclaration) => {
  const l: string[] = [];
  if (kalin(c.fontWeight) !== kalin(u.fontWeight)) l.push(`font-weight:${kalin(c.fontWeight)}`);
  if (c.fontStyle !== u.fontStyle) l.push(`font-style:${c.fontStyle === "italic" ? "italic" : "normal"}`);
  if (c.textDecorationLine !== u.textDecorationLine) l.push(`text-decoration:${c.textDecorationLine.includes("underline") ? "underline" : "none"}`);
  if (c.color !== u.color) l.push(`color:${hex(c.color) || "#000000"}`);
  if (c.fontSize !== u.fontSize) l.push(`font-size:${pt(c.fontSize)}`);
  const zemin = hex(c.backgroundColor);
  if (zemin) l.push(`background:${zemin}`);
  return l.join(";");
};

const yenidenAdlandir = (el: Element, etiket: string) => {
  const yeni = el.ownerDocument.createElement(etiket);
  for (const a of [...el.attributes]) yeni.setAttribute(a.name, a.value);
  while (el.firstChild) yeni.appendChild(el.firstChild);
  el.replaceWith(yeni);
};

export const epostaHtml = (govde: string): string => {
  const kaynak = new DOMParser().parseFromString(`<div>${govde}</div>`, "text/html").body.firstElementChild as HTMLElement;
  // Ekrana ait düğme ve şeritler kopyaya girmesin.
  kaynak.querySelectorAll("button, [aria-hidden='true'], .yazdirma-gizle").forEach((x) => x.remove());
  bosSatirlaAyir(kaynak);
  const cerceve = document.createElement("iframe");
  cerceve.setAttribute("aria-hidden", "true");
  cerceve.style.cssText = "position:fixed;inset-block-start:0;inset-inline-start:-10000px;inline-size:900px;block-size:10px;visibility:hidden;border:0";
  document.body.appendChild(cerceve);
  try {
    const cd = cerceve.contentDocument!;
    cd.open();
    cd.write(`<!doctype html><html dir="${ciktiYonu()}" lang="${ciktiDili()}"><head><meta charset="utf-8"><style>${wordBicimi()}</style></head><body dir="${ciktiYonu()}">${kaynak.innerHTML}</body></html>`);
    cd.close();
    const pencere = cerceve.contentWindow!;
    const govdeBicimi = pencere.getComputedStyle(cd.body);
    const ogeler = [...cd.body.querySelectorAll<HTMLElement>("*")];
    // Önce hepsi okunur (yazmak sonraki öğelerin hesabını değiştirmesin), sonra yazılır.
    const stiller = ogeler.map((el) => {
      const c = pencere.getComputedStyle(el);
      if (BLOK.has(el.tagName)) return blokStili(c);
      return satirIciStili(c, el.parentElement ? pencere.getComputedStyle(el.parentElement) : govdeBicimi);
    });
    ogeler.forEach((el, i) => {
      [...el.attributes].forEach((a) => a.name !== "href" && el.removeAttribute(a.name));
      if (stiller[i]) el.setAttribute("style", stiller[i]);
      if (BLOK.has(el.tagName)) el.setAttribute("dir", ciktiYonu());
    });
    cd.body.querySelectorAll("h1, h2, h3, h4").forEach((h) => yenidenAdlandir(h, "p"));
    cd.body.querySelectorAll("bdi, mark").forEach((x) => yenidenAdlandir(x, "span"));
    return `<div dir="${ciktiYonu()}" lang="${ciktiDili()}" style="font-family:${YAZI_TIPI};font-size:${pt(govdeBicimi.fontSize)};line-height:115%;direction:${ciktiYonu()};text-align:${ciktiYani()};color:#000000">${cd.body.innerHTML}</div>`;
  } finally {
    cerceve.remove();
  }
};

/** Panoya biçimli kopya: önce Clipboard API (HTML + düz metin), olmazsa seçip kopyalama. */
export const zenginKopyala = async (html: string, metin: string): Promise<boolean> => {
  try {
    if (navigator.clipboard?.write && typeof ClipboardItem !== "undefined") {
      await navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([html], { type: "text/html" }), "text/plain": new Blob([metin], { type: "text/plain" }) })]);
      return true;
    }
  } catch {
    /* izin yok ya da desteklenmiyor: seçerek kopyala */
  }
  const kap = document.createElement("div");
  kap.setAttribute("contenteditable", "true");
  kap.style.cssText = "position:fixed;inset-block-start:0;inset-inline-start:-9999px;opacity:0;";
  kap.innerHTML = html;
  document.body.appendChild(kap);
  const aralik = document.createRange();
  aralik.selectNodeContents(kap);
  const secim = getSelection();
  secim?.removeAllRanges();
  secim?.addRange(aralik);
  let oldu = false;
  try {
    oldu = document.execCommand("copy");
  } finally {
    secim?.removeAllRanges();
    kap.remove();
  }
  return oldu;
};
