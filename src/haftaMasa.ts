import { paketYeri } from "./etiketler";
import type { MetinVurgusu } from "./metinVurgu";
import { kalemOneriId } from "./haftalik";
import { HAFTA_MASALARI, dosyaMasasi, masaDosyaId, masada, type HaftaMasasi } from "./masaDosyasi";
import type { BirimId, Durum, HaftalikPlan, Paket } from "./veri";

/*
 * Haftalığın gün gündeminde Ekonomi, Spor ve Programlar başlıkları (kullanıcı: birim görüşünden sonra görevlendirilen paket ne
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

/*
 * Görevli paketin gelişmesi dosyanın Gelişmeler'inde kendiliğinden (kullanıcı: önerinin gelişme kısmından alınsın).
 * Haftalıkta düzeltilmedikçe öneriden okunur; düzeltme pakette durur (Paket.haftaGelismesi), öneri değişmez. Önerisiz görevde görevin açıklaması. Dosyada elle
 * yazılmış aynı metin ikinci kez çıkmaz.
 */
export interface GorevGelismesi {
  paket: Paket;
  metin: string;
  vurgu?: MetinVurgusu[];
}
/** Önerinin gelişmesi, önerisiz görevde görevin açıklaması. */
export const gorevAsilGelismesi = (d: Pick<Durum, "oneriler">, p: Paket): string => (p.oneriId ? d.oneriler.find((o) => o.id === p.oneriId)?.gelisme.trim() : "") || p.aciklama.trim();
export const gorevGelismeleri = (d: Pick<Durum, "oneriler">, h: Pick<HaftalikPlan, "kalemler">, tarih: string, baslikId: string, paketler: Paket[]): GorevGelismesi[] => {
  const sade = (x: string) => x.replace(/\s+/g, " ").trim();
  const gorulen = new Set(h.kalemler.filter((k) => k.tarih === tarih && k.baslikId === baslikId).map((k) => sade(k.metin)));
  return paketler.flatMap((paket) => {
    const { metin, vurgu } = paket.haftaGelismesi ?? { metin: gorevAsilGelismesi(d, paket), vurgu: undefined };
    if (!metin || gorulen.has(sade(metin))) return [];
    gorulen.add(sade(metin));
    return [{ paket, metin, ...(vurgu?.length && { vurgu }) }];
  });
};

/** Dosya kartının görevli paketleri: yalnız masaların dosyasında. */
export const dosyaGorevPaketleri = (d: Pick<Durum, "paketler" | "haftalik">, h: Pick<HaftalikPlan, "kalemler">, tarih: string, baslikId: string): Paket[] => {
  const m = dosyaMasasi(baslikId);
  return m ? gunMasaPaketleri(d, h, tarih, m) : [];
};

/** Görevli paketin muhabirinin yeri: pakette elle yazılan ya da seçilen şehir; kendi şehriyse undefined'a gerek yok, aynı yazılır. */
export const gorevliMuhabirYeri = (paketler: Paket[], kisiId: string): string | undefined => {
  const p = paketler.find((x) => x.muhabirId === kisiId && !x.inhouse);
  return p && paketYeri(p);
};

/** Günün dosyaları: görevli paketi olan masanın dosyası da girer, masalar öbür dosyalardan sonra. */
export const masaDosyalariylaSirala = (d: Pick<Durum, "paketler" | "haftalik">, h: Pick<HaftalikPlan, "kalemler">, tarih: string, idler: string[]): string[] => [
  ...idler.filter((x) => !dosyaMasasi(x)),
  ...HAFTA_MASALARI.filter((m) => idler.includes(masaDosyaId(m)) || gunMasaPaketleri(d, h, tarih, m).length > 0).map(masaDosyaId),
];
