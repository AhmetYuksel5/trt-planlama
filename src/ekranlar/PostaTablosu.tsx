import { useState } from "react";
import { bildir } from "../bilesenler/Parcalar";
import { ct } from "../cikti";
import { useDil } from "../dil";
import type { TabloAlani } from "../eylemler";
import { ciktiDili, ciktiYonu } from "../ornekDili";
import { POSTA_SUTUNLARI, TON_RENGI, hucreMetni, postaSatiri, type TabloSatiri, type TabloSutunu } from "../stokTablosu";
import { HucreDuzeni } from "./TabloHucresi";

/*
 * Stok görevlendirmesinin tablosu mail metninin içinde (kullanıcı: tablo üzerinden değişiklik yapabilelim, paketin
 * aslı da değişsin). Görünüşü gidenle aynı (stokTablosu.ts → postaTablosu); hücreye basınca Teklifler tablosunun
 * alanı açılır, değer kayda yazılır ve tablo kayıttan yeniden çizilir: postaya ayrı kopya tutulmaz.
 */
export interface HucreYazici {
  duzenlenir: (alan: TabloAlani) => boolean;
  kaydet: (alan: TabloAlani, deger: string) => boolean;
}
const ALAN: Partial<Record<TabloSutunu, TabloAlani>> = { strap: "strap", jiha: "program", isleme: "isleme", gorsel: "gorsel", teslim: "teslim", masraf: "masraf" };

export function PostaTablosu({ satir: s, yazici }: { satir: TabloSatiri; yazici?: HucreYazici }) {
  const { t } = useDil();
  const [acik, setAcik] = useState<TabloSutunu | null>(null);
  const ilk = (c: TabloSutunu) => (c === "teslim" ? (s.teslim ?? "") : c === "jiha" ? (s.oneri?.programId ?? s.kalem?.programId ?? "") : c === "masraf" ? (s.oneri?.ekMasraf ?? "") : s[c as "strap" | "isleme" | "gorsel"]);
  const bitir = (c: TabloSutunu, deger: string | null) => {
    setAcik(null);
    if (deger === null || deger.trim() === ilk(c).trim()) return;
    if (!yazici!.kaydet(ALAN[c]!, deger)) bildir(t("sttKaydedilemedi"));
  };
  return (
    <div className="takdir-tablo" data-takdir-tablo>
      <table dir={ciktiYonu()} lang={ciktiDili()}>
        <tbody>
          <tr>
            {POSTA_SUTUNLARI.map(([c, ad]) => {
              const alan = ALAN[c];
              const duzenlenir = !!yazici && !!alan && yazici.duzenlenir(alan);
              const ac = () => setAcik(c);
              return (
                <td key={c} style={{ background: TON_RENGI[s.renk] }} className={duzenlenir ? "duzenlenir" : undefined} data-posta-hucre={c}>
                  {acik === c ? (
                    <HucreDuzeni c={c} ilk={ilk(c)} bitir={(x) => bitir(c, x)} />
                  ) : duzenlenir ? (
                    <div role="button" tabIndex={0} title={`${ct(ad)}: ${t("duzenle")}`} onClick={ac} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), ac())}>
                      {hucreMetni(postaSatiri(s), c, 1) || "\u00a0"}
                    </div>
                  ) : (
                    hucreMetni(postaSatiri(s), c, 1)
                  )}
                </td>
              );
            })}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
