import { useEffect, useState } from "react";
import { GERCEK } from "../../kip";
import { postaKimlikGetir } from "../../posta-kapi";

/*
 * Kişinin posta grubunun adresi (kapı her postada CC'ye kendisi ekliyor; worker/src/index.ts → /posta/gonder).
 * Önizlemeler gidecek CC'yi eksiksiz göstersin diye (kullanıcı); bir kez okunur, oturum boyunca saklanır.
 * Demoda kapı yok, boş.
 */
let bekleyen: Promise<string> | null = null;
export const useGrupAdresi = (): string => {
  const [grup, setGrup] = useState("");
  useEffect(() => {
    if (!GERCEK) return;
    bekleyen ??= postaKimlikGetir().then((r) => (r.tamam ? (r.veri.grupAdresi || "").trim().toLowerCase() : ""), () => "");
    let canli = true;
    void bekleyen.then((g) => canli && setGrup(g));
    return () => {
      canli = false;
    };
  }, []);
  return grup;
};
