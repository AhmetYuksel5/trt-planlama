import { kalemOneriId } from "./haftalik";
import { HAFTA_MASALARI, dosyaMasasi, masaDosyaId, masada, type HaftaMasasi } from "./masaDosyasi";
import type { BirimId, Durum, HaftalikPlan, Paket } from "./veri";

/*
 * Haftalığın gün gündeminde Ekonomi ve Spor başlıkları (kullanıcı: birim görüşünden sonra görevlendirilen paket ne
 * Stok'ta ne haftalıkta görünüyordu; gün gün gündemde kendi başlığının altında dursun, muhabirlerin o gün ne yaptığı
 * bilinsin). Paketler saklanmaz: teslim günü o güne düşenler kayıttan okunur, takibi masada kalır.
 */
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

/** Dosya kartının görevli paketleri: yalnız Ekonomi ve Spor'un dosyasında. */
export const dosyaGorevPaketleri = (d: Pick<Durum, "paketler" | "haftalik">, h: Pick<HaftalikPlan, "kalemler">, tarih: string, baslikId: string): Paket[] => {
  const m = dosyaMasasi(baslikId);
  return m ? gunMasaPaketleri(d, h, tarih, m) : [];
};

/** Günün dosyaları: görevli paketi olan masanın dosyası da girer, Ekonomi ve Spor öbür dosyalardan sonra. */
export const masaDosyalariylaSirala = (d: Pick<Durum, "paketler" | "haftalik">, h: Pick<HaftalikPlan, "kalemler">, tarih: string, idler: string[]): string[] => [
  ...idler.filter((x) => !dosyaMasasi(x)),
  ...HAFTA_MASALARI.filter((m) => idler.includes(masaDosyaId(m)) || gunMasaPaketleri(d, h, tarih, m).length > 0).map(masaDosyaId),
];
