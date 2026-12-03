import { useEffect, useMemo } from "react";
import type { Durum, Kisi, Paket } from "./veri";

/*
 * Özel yayın içeriğinde yeni ilerleme işareti (kullanıcı: görevlendirilen içeriğin adımında ilerleme
 * olunca küçük, rahatsız etmeyen bir işaret). Ölçü paketin hareket kaydı: başkasının son hareketi
 * kişinin son bakışından yeniyse işaret. Son bakış kişiye özel küçük bir kolaylık, tarayıcıda tutuluyor
 * (kayda yazılsaydı her paket açılışı bir yazış olurdu); ilk görüşte işaret çıkmaz, o an taban olur.
 */
const ANAHTAR = "trt-planlama-ozel-gorulen";
type Gorulen = Record<string, Record<string, string>>;

const oku = (): Gorulen => {
  try {
    return JSON.parse(localStorage.getItem(ANAHTAR) ?? "{}") as Gorulen;
  } catch {
    return {};
  }
};
const yaz = (kisiId: string, paketId: string, zaman: string) => {
  try {
    const g = oku();
    g[kisiId] = { ...g[kisiId], [paketId]: zaman };
    localStorage.setItem(ANAHTAR, JSON.stringify(g));
  } catch {
    /* gizli pencere: işaret yalnız bu oturumda */
  }
};

/** Paketteki başkasının son hareketi (iş ilerlemesi, iade, teslim…); kişinin kendi işi işaret değil. */
export const sonIlerleme = (d: Pick<Durum, "hareketler">, paketId: string, kisiId: string): string | undefined =>
  d.hareketler.find((h) => h.paketId === paketId && h.kisiId !== kisiId)?.zaman;

export function useYeniIlerleme(d: Pick<Durum, "hareketler">, ben: Kisi, p: Paket): boolean {
  const son = useMemo(() => sonIlerleme(d, p.id, ben.id), [d.hareketler, p.id, ben.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const gorulen = oku()[ben.id]?.[p.id];
  // Taban ilk görüşte: son hareket, hareket yoksa o an (yoksa ilk ilerleme "ilk görüş" sayılıp yutuluyordu).
  useEffect(() => {
    if (!gorulen) yaz(ben.id, p.id, son ?? new Date().toISOString());
  }, [son, gorulen, ben.id, p.id]);
  return !!son && !!gorulen && son > gorulen;
}

/** Paketin sayfası açılınca işaret kalkar. */
export const ilerlemeGoruldu = (d: Pick<Durum, "hareketler">, ben: Kisi, paketId: string) => {
  const son = sonIlerleme(d, paketId, ben.id);
  if (son) yaz(ben.id, paketId, son);
};
