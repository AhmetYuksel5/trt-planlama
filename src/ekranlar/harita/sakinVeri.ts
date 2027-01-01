import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import type { Durum } from "../../veri";

/*
 * Haritanın kullanmadığı, çok sık değişen alanlar. Her okundu işareti, mesaj ya da hareket kaydı haritayı ve listeyi
 * baştan hesaplatıyor, telefonda ekran bir iki saniye kilitleniyordu (kullanıcı: hâlâ takılıyor). Yeni alan burada
 * yoksa haritayı etkiler sayılır: eksik yazmak yalnız yavaşlatır, yanlış göstermez.
 */
const ILGISIZ = new Set<string>([
  "hareketler", "okundu", "mesajlar", "mesajTepkileri", "mesajOkunan", "postaMesajlari", "postaOkunan", "bahsetmeler", "yanitlar", "cagrilar",
  "anaSayfa", "ortamlar", "kisayollar", "oneriGorunumu", "kullanim", "bildirimTercihleri", "geriBildirimSablonlari", "yzGorusleri",
]);
export const haritayaDokunmaz = (a: Durum, b: Durum): boolean => {
  if (a === b) return true;
  const x = a as unknown as Record<string, unknown>;
  const y = b as unknown as Record<string, unknown>;
  for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) if (x[k] !== y[k] && !ILGISIZ.has(k)) return false;
  return true;
};

/**
 * Haritanın okuduğu kayıt: ilgisiz değişiklikte aynı nesne kalır. Telefonda yenisi parmak haritadan kalkınca ve en erken
 * yarım saniye sonra geçer: gezerken hesap yapılmaz.
 */
export const useSakinVeri = (v: Durum, telefon: boolean, mesgul: MutableRefObject<boolean>): Durum => {
  const [tutulan, setTutulan] = useState(v);
  const son = useRef(v);
  son.current = v;
  const farkli = useMemo(() => !haritayaDokunmaz(tutulan, v), [tutulan, v]);
  // Bilgisayarda beklemeden; eşitleme çizim sırasında, araya eski kayıtla çizim girmesin.
  if (!telefon && farkli) setTutulan(v);
  useEffect(() => {
    if (!telefon || !farkli) return;
    let z: ReturnType<typeof setTimeout>;
    const dene = () => void (mesgul.current ? (z = setTimeout(dene, 300)) : setTutulan(son.current));
    z = setTimeout(dene, 500);
    return () => clearTimeout(z);
  }, [telefon, farkli, mesgul]);
  return tutulan;
};
