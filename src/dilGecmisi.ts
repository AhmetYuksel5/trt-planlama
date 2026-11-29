import { bugun, gunEkle, yerelGun } from "./tarih";
import type { Durum, Hareket } from "./veri";

/*
 * Script Editor'ün kontrol ettiği işler (kullanıcı: kontrol edilen işler 7 gün saklansın, sol menüde
 * gün gün, basınca açılsın). Saf, saklanmaz: paket kaydındaki izden çıkıyor. Parçalı metinde parçanın
 * `dilDenetimi` izi (parcaSonHal yazıyor); izden önce bitmiş parçada "parcaTamam" hareketi. Parçasız
 * eski yolda künyenin dil satırları (o paketin bütün metni). Ekibin hepsinin işi, yapanın adıyla:
 * vardiya devrinde "bunu baktık mı" sorusu da buradan.
 */
export const DIL_GECMIS_GUNU = 7;

export interface DilIsi {
  /** Adres parçası: `<paket>~<parça>`, parçasızda `<paket>~<kişi>`. */
  anahtar: string;
  paketId: string;
  parcaId?: string;
  parcaAdi?: string;
  baslik: string;
  muhabirId?: string;
  kisiId: string;
  zaman: string;
  gun: string;
  metin: string;
}

export const dilGecmisi = (d: Pick<Durum, "paketler" | "hareketler">, bas = bugun()): DilIsi[] => {
  const ilkGun = gunEkle(bas, -(DIL_GECMIS_GUNU - 1));
  // İzi olmayan eski parçanın bitişi: aynı paketin aynı adlı parçasının en son "parcaTamam" hareketi.
  const hareketler = new Map<string, Hareket>();
  for (const h of d.hareketler) {
    if (h.tip !== "parcaTamam" || !h.paketId || !h.veri?.parca) continue;
    const k = `${h.paketId}|${h.veri.parca}`;
    const o = hareketler.get(k);
    if (!o || h.zaman > o.zaman) hareketler.set(k, h);
  }
  const l: DilIsi[] = [];
  const ekle = (x: Omit<DilIsi, "gun">) => {
    const gun = yerelGun(x.zaman);
    if (gun >= ilkGun && gun <= bas) l.push({ ...x, gun });
  };
  for (const p of d.paketler) {
    if (p.parcalar?.length) {
      for (const parca of p.parcalar) {
        if (parca.asama !== "tamam") continue;
        const h = hareketler.get(`${p.id}|${parca.ad}`);
        const iz = parca.dilDenetimi ?? (h && { kisiId: h.kisiId, zaman: h.zaman });
        if (iz) ekle({ anahtar: `${p.id}~${parca.id}`, paketId: p.id, parcaId: parca.id, parcaAdi: parca.ad, baslik: p.baslik, muhabirId: p.muhabirId, kisiId: iz.kisiId, zaman: iz.zaman, metin: parca.metin });
      }
    } else {
      for (const iz of p.kunye?.dil ?? []) ekle({ anahtar: `${p.id}~${iz.kisiId}`, paketId: p.id, baslik: p.baslik, muhabirId: p.muhabirId, kisiId: iz.kisiId, zaman: iz.zaman, metin: p.metin ?? "" });
    }
  }
  return l.sort((a, b) => b.zaman.localeCompare(a.zaman));
};

/** Son yedi gün, bugünden geriye; her günün işleri (en yenisi üstte). Boş gün de listede. */
export const dilGecmisiGunleri = (isler: DilIsi[], bas = bugun()) =>
  Array.from({ length: DIL_GECMIS_GUNU }, (_, i) => {
    const gun = gunEkle(bas, -i);
    return { gun, isler: isler.filter((x) => x.gun === gun) };
  });
