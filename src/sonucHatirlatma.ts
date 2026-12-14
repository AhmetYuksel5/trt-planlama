import { surenPaketGunu } from "./bitmisPaket";
import { kisiBugunDurumu } from "./muhabirIletisim";
import { paketSekmesi } from "./paketSekmeleri";
import { gunEkle } from "./tarih";
import { kisiBul, type Durum, type Paket } from "./veri";
import { paketIsaretleyebilir } from "./yetki";

/*
 * Sonucu girilmemiş pakette muhabire hatırlatma (kullanıcı: Görevli'de birikmiş paketler, kimisi
 * yapılmış ama muhabir sisteme girmemiş). Teslim gününden sonraki sabah, pakete bir kez: zile ve
 * telefona "Dünkü haberin sonucunu gir". Kapı kaydı okuyamıyor; sistemi yazan tarayıcı (App.tsx)
 * gün içinde yoklar. Saf: kimlere gideceği burada, yazılması eylemler.ts → sonucHatirlat.
 *
 * Yalnız son iki günün paketleri: yeni sürüm çıkınca birikmiş eski paketlerin hepsine birden
 * hatırlatma yağmasın (onlar planlamacının "Sonucu girilmemiş" listesinde). Gece gitmez (İstanbul
 * 08:00'den önce yok); izindeki muhabire gitmez; muhabirin kendisi işaretleyemiyorsa (masa paketi,
 * masanın takibi) zaten onun işi değil.
 */
export const HATIRLATMA_SAATI = 8;
export const HATIRLATMA_PENCERESI = 2;
const IST_MS = 3 * 3600_000;

export const istanbulSaati = (an: number) => new Date(an + IST_MS).getUTCHours();

export const hatirlatilacaklar = (d: Durum, b: string, an: number): Paket[] => {
  if (istanbulSaati(an) < HATIRLATMA_SAATI) return [];
  const yapilmis = new Set(d.hareketler.filter((h) => h.tip === "sonucHatirlatildi").map((h) => h.paketId));
  const alt = gunEkle(b, -HATIRLATMA_PENCERESI);
  return d.paketler.filter((p) => {
    if (paketSekmesi(p) !== "gorevli" || !p.muhabirId || yapilmis.has(p.id)) return false;
    const g = surenPaketGunu(d, p);
    if (!g || g >= b || g < alt) return false;
    const m = kisiBul(d, p.muhabirId);
    return !!m && !m.pasif && kisiBugunDurumu(d, m, b) !== "izinli" && paketIsaretleyebilir(m, p, d);
  });
};
