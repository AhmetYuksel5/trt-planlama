import { Fragment, type ReactNode } from "react";

/*
 * Gelişme metninin belge biçimi (kullanıcı): Enter'la geçilen satır belgede de alt satır; "/" işaretinden
 * önceki kelime "/" ile kalın, yerin "YER /" yazılışı gibi. Yalnız boşlukla ayrılmış "/" sayılır:
 * bağlantıdaki (https://) ve "5/6" gibi bitişik eğik çizgi yazının parçası, kalın olmaz.
 */
const EGIK = /(\S+)(\s*\/)(?=\s|$)/g;
export function BicimliMetin({ metin }: { metin: string }) {
  const satirlar = metin.split(/\r?\n/);
  return (
    <>
      {satirlar.map((s, i) => {
        const parca: ReactNode[] = [];
        let son = 0;
        for (const m of s.matchAll(EGIK)) {
          if (m[1].includes("/")) continue;
          parca.push(s.slice(son, m.index));
          parca.push(<b key={m.index}>{m[1] + m[2]}</b>);
          son = m.index! + m[0].length;
        }
        parca.push(s.slice(son));
        return (
          <Fragment key={i}>
            {i > 0 && <br />}
            {parca}
          </Fragment>
        );
      })}
    </>
  );
}

