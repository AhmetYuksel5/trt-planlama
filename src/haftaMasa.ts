import { kalemOneriId } from "./haftalik";
import type { BirimId, Durum, HaftalikKalem, HaftalikPlan, Paket } from "./veri";

/*
 * Haftalığın gün gündeminde Ekonomi ve Spor başlıkları (kullanıcı: birim görüşünden sonra görevlendirilen paket ne
 * Stok'ta ne haftalıkta görünüyordu; gün gün gündemde kendi başlığının altında dursun, muhabirlerin o gün ne yaptığı
 * bilinsin). Saklanmaz: teslim günü o güne düşen paketler kayıttan okunur, takibi masada kalır.
 */
export const HAFTA_MASALARI = ["ekonomi", "spor"] as const;
export type HaftaMasasi = (typeof HAFTA_MASALARI)[number];

const masada = (x: string | undefined): HaftaMasasi | undefined => HAFTA_MASALARI.find((m) => m === x);
/** Dosyasız Ekonomi/Spor kalemi متابعات yerine masasının başlığında; dosyası seçilmiş kalem dosyasında kalır. */
export const kalemMasasi = (k: Pick<HaftalikKalem, "tur" | "baslikId">): HaftaMasasi | undefined => (k.baslikId ? undefined : masada(k.tur));
const paketMasasi = (p: Pick<Paket, "masaTakibi" | "tur">): HaftaMasasi | undefined => masada((p.masaTakibi as BirimId | undefined) ?? p.tur);

/** O gün teslim edilecek, haftanın kaleminde ve Next Day planında olmayan (orada zaten yazılı) masa paketleri. */
export const gunMasaPaketleri = (d: Pick<Durum, "paketler" | "haftalik">, h: Pick<HaftalikPlan, "kalemler">, tarih: string, masa?: HaftaMasasi): Paket[] => {
  const kalemler = new Set(h.kalemler.map((k) => k.id));
  const oneriler = new Set(h.kalemler.filter((k) => k.karar !== "ret").map((k) => kalemOneriId(d, k)).filter(Boolean));
  return d.paketler.filter(
    (p) =>
      p.sonTarih === tarih &&
      (p.durum === "onaylandi" || p.durum === "uretimde" || p.durum === "tamamlandi") &&
      !p.ozelId &&
      !p.planId &&
      (masa ? paketMasasi(p) === masa : !!paketMasasi(p)) &&
      !(p.haftalikKalemId && kalemler.has(p.haftalikKalemId)) &&
      !(p.oneriId && oneriler.has(p.oneriId)),
  );
};

/** Günün dolu masaları: başlığı çizilecekler. */
export const gunMasalari = (d: Pick<Durum, "paketler" | "haftalik">, h: Pick<HaftalikPlan, "kalemler">, tarih: string, kalemler: HaftalikKalem[] = []): HaftaMasasi[] =>
  HAFTA_MASALARI.filter((m) => kalemler.some((k) => kalemMasasi(k) === m) || gunMasaPaketleri(d, h, tarih, m).length > 0);
