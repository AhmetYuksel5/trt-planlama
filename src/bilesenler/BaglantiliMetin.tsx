import { Fragment } from "react";

/*
 * Postadaki bağlantılar tıklanabilir (kullanıcının isteği): gövde düz metin
 * olarak saklanıyor, http(s):// ve www. ile başlayan adresler bağlantıya
 * çevrilir, yeni sekmede açılır. Sondaki noktalama (cümle sonu, Arapça virgül,
 * kapanan ayraç) adrese katılmaz; bağlantı soldan sağa yazılır, Arapça satırda
 * karışmasın.
 */
const ADRES = /(https?:\/\/[^\s<>"'«»]+|www\.[^\s<>"'«»]+)/gi;
const SON_NOKTALAMA = /[.,;:!?…)\]}»،؛؟'"]+$/;

/*
 * Kurumun posta güvenliği bağlantıları kendi adresine sarıyor (kullanıcı: WeTransfer bağlantısının
 * yanında uzun bir trendmicro.com adresi ve "<…>" parçaları; Arapça satırda karışıyordu): Trend Micro
 * "clicktime" ve Microsoft Safe Links. Asıl adres `url=` parametresinde; asıl adres hemen önünde
 * yazılıysa (düz metin postada "asıl<sarılı>") sarmalayıcı silinir, değilse yerine asıl adres yazılır.
 * Kayda dokunulmaz, gösterimde; eski postalar da düzelir.
 */
const SARMALAYICI = /<?(https?:\/\/[^\s<>"]*(?:trendmicro\.com[^\s<>"]*\/clicktime\/|safelinks\.protection\.outlook\.com\/)[^\s<>"]*)>?/gi;
const asilAdres = (sarili: string): string | null => {
  try {
    const u = new URL(sarili).searchParams.get("url");
    return u && /^https?:\/\//i.test(u) ? u : null;
  } catch {
    return null;
  }
};
export const sarmalayicilariAc = (metin: string): string =>
  metin.replace(SARMALAYICI, (tam: string, adres: string, i: number) => {
    const asil = asilAdres(adres);
    if (!asil) return tam;
    const once = metin.slice(Math.max(0, i - asil.length - 3), i);
    return once.includes(asil) ? "" : asil;
  });

export const baglantiParcalari = (ham: string): { metin: string; href?: string }[] => {
  const metin = sarmalayicilariAc(ham);
  const parcalar: { metin: string; href?: string }[] = [];
  let son = 0;
  for (const m of metin.matchAll(ADRES)) {
    const i = m.index ?? 0;
    const ham = m[0];
    const kuyruk = ham.match(SON_NOKTALAMA)?.[0] ?? "";
    const adres = kuyruk ? ham.slice(0, -kuyruk.length) : ham;
    if (!adres || /^(?:https?:\/\/|www\.)$/i.test(adres)) continue;
    if (i > son) parcalar.push({ metin: metin.slice(son, i) });
    parcalar.push({ metin: adres, href: /^www\./i.test(adres) ? `https://${adres}` : adres });
    son = i + adres.length;
  }
  if (son < metin.length) parcalar.push({ metin: metin.slice(son) });
  return parcalar;
};

export function BaglantiliMetin({ children }: { children: string }) {
  return (
    <>
      {baglantiParcalari(children).map((p, i) =>
        p.href ? (
          <a key={i} className="metin-bag" href={p.href} target="_blank" rel="noopener noreferrer" dir="ltr" data-metin-bag>
            {p.metin}
          </a>
        ) : (
          <Fragment key={i}>{p.metin}</Fragment>
        ),
      )}
    </>
  );
}
