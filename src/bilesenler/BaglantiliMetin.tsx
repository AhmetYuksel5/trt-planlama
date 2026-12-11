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

export const baglantiParcalari = (metin: string): { metin: string; href?: string }[] => {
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
