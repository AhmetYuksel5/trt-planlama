import type { Haber, Olay } from "./gundem";
import type { HaritaOlayi } from "./harita";
import { kisiAdiDilde, type Dil } from "./dil";
import { ULKE_USTU, haberParcalari } from "./waHaber";
import { numaraAnahtari, waVideosu, type WhatsAppMesaji } from "./whatsapp";
import { sehirUlkesi } from "./etiketler";
import type { Kisi, Ulke } from "./veri";

/*
 * Dünya masasının ikinci haber kaynağı: muhabir hatları (kullanıcı: WhatsApp'taki muhabir takiplerini de haber
 * kaynaklarına ekle, düzenli olsun). Muhabirin haber parçası gündemdeki haberle aynı biçime girer; aynı olayı
 * gündem de yazdıysa tek olayda birleşir (gundem.ts → olaylariKur). Neyin haber olduğu haber sitesinin kuralı
 * (waHaber.ts → haberParcalari). Grup yazışması saklanmaz: arşive yalnız gündemin olayları yazılır (olayArsivi.ts).
 */
const ONEK = "wa:";
export const hattanHaber = (h: Pick<Haber, "baglanti">) => h.baglanti.startsWith(ONEK);
export const hattanMi = (o: HaritaOlayi) => o.olay.haberler.some(hattanHaber);
export const HAT_ADRESI = "#/takipler/hatlar";

export const hatHaberleri = (l: WhatsAppMesaji[], kisiler: Map<string, Kisi>, dil: Dil): Haber[] => {
  // Kayıtlı ama muhabir olmayan (planlamacı, masa) grupta iş konuşur (waHaber.ts ile aynı süzgeç).
  const muhabirden = l.filter((m) => {
    const k = kisiler.get(numaraAnahtari(m.numara));
    return !k || k.birim === "muhabir";
  });
  return haberParcalari(muhabirden).parcalar.map((p) => {
    const k = kisiler.get(numaraAnahtari(p.numara));
    const videolar = p.mesajlar.map(waVideosu).filter((x) => !!x) as string[];
    return { ...(videolar.length && { videolar }), baslik: p.baslik, ozet: p.govde || undefined, baglanti: ONEK + p.id, zaman: p.zaman, kaynakId: `wa-${p.numara}`, kaynak: k ? kisiAdiDilde(k.ad, dil) : p.ad || p.sohbetAdi || "WhatsApp" };
  });
};

/** Yeri metinden çıkmayan hat haberinin ülkesi: yazan muhabirin ülkesi; Avrupa ya da BM geneli haberde yok. */
export const hatUlkesi = (kisiler: Map<string, Kisi>) => (o: Olay): Ulke | undefined => {
  const h = o.haberler.find(hattanHaber);
  if (!h || ULKE_USTU.test(`${h.baslik} ${h.ozet ?? ""}`)) return undefined;
  const k = kisiler.get(numaraAnahtari(h.kaynakId.slice(3)));
  return k ? (sehirUlkesi(k.sehir) as Ulke | undefined) : undefined;
};

/** Olayın yalnız gündem haberleri: okuma penceresi ve dışarı giden bağlantı grup mesajını açmaz. */
export const gundemHali = (o: Olay): Olay | undefined => {
  const haberler = o.haberler.filter((h) => !hattanHaber(h));
  return haberler.length === o.haberler.length ? o : haberler.length ? { ...o, haberler, kaynaklar: [...new Set(haberler.map((h) => h.kaynak))] } : undefined;
};
