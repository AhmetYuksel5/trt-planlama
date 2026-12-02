import { Fragment } from "react";

/*
 * Gelişme metninin belge biçimi (kullanıcı): Enter'la geçilen satır belgede de alt satır; satırın başından
 * ilk boşluklu "/" işaretine kadar olan kısım "/" ile kalın, yerin "YER /" yazılışı gibi (yer satır başında
 * yazılıyor; iki kelimelik yer de bütün kalın: "جنوب لبنان /"). Satırın ilerisindeki "/" metnin parçası;
 * bağlantıdaki (https://) ve "5/6" gibi bitişik eğik çizgi de kalın olmaz.
 */
const YER = /^(\s*)([^/]*?\S)(\s*\/)(?=\s|$)/;
export function BicimliMetin({ metin }: { metin: string }) {
  return (
    <>
      {metin.split(/\r?\n/).map((s, i) => {
        const m = YER.exec(s);
        return (
          <Fragment key={i}>
            {i > 0 && <br />}
            {m ? (
              <>
                {m[1]}
                <b>{m[2] + m[3]}</b>
                {s.slice(m[0].length)}
              </>
            ) : (
              s
            )}
          </Fragment>
        );
      })}
    </>
  );
}
