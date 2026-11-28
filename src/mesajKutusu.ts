import { paketYolu } from "./akis";
import { surenPaketGunu } from "./bitmisPaket";
import { selamMi } from "./eposta";
import { konuMasasi, konuMuhabiri, konuOnerisi, konuPaketi, type KonuOzeti, type MesajKonusu, type MesajOkuma } from "./mesajlasma";
import { muhabirDurumu } from "./muhabirDurumu";
import { oneriYolu, type YolAdimi, type YolDurumu } from "./oneriYolu";
import type { BirimId, Bicim, Durum, Kisi, Mesaj, OneriBicimi } from "./veri";

/*
 * Mesajlar sayfasının kutusu (kullanıcı: sayfa iş akışının devamlılığı için
 * önemli ama düz ve vurgusuz; beş tasarımcının ortak önerisi). Asıl eksik
 * renk değil "bu konuşmada sıra kimde"ydi: "Okunmamış 0" dediği anda sayfa
 * hiçbir şey söylemiyordu, okunup yanıtlanmamış yazışma kayboluyordu.
 *
 * İki taraf var: muhabir ve ekip (Planlama, masa, yönetici; muhabir dışında
 * herkes). Son mesaj karşı taraftansa yanıt sende, kendi taraftansa karşı
 * tarafta: ekipten biri yanıtlayınca konu bütün ekipte karşı tarafa geçer,
 * iki kişi aynı muhabire yanıt yazmaz. Saf, saklanmaz; yalnız "Yanıt
 * gerekmez" işareti kişinin okuma kaydında (`MesajOkuma.kapali`).
 */

export type KutuBolumu = "sende" | "karsida" | "kapali";
export type KapanmaNedeni = "elle" | "selam" | "bitti";

export interface KutuSatiri extends KonuOzeti {
  bolum: KutuBolumu;
  kapanma?: KapanmaNedeni;
  /** Sırası gelen tarafın beklediği an: karşı tarafın (ya da bizim) yanıtsız ilk mesajı. */
  beri: string;
}

/** Yazanın tarafı benimkiyle aynı mı: muhabir tek başına bir taraf, ekip öbürü. */
export const ayniTaraf = (d: Pick<Durum, "oneriler" | "paketler">, konu: MesajKonusu, ben: Kisi, yazanId: string): boolean => {
  if (yazanId === ben.id) return true;
  const muhabir = konuMuhabiri(d, konu);
  return (ben.id === muhabir) === (yazanId === muhabir);
};

/* İşi bitmiş konu: paketi tamamlanmış ya da iptal, paketsiz öneri reddedilmiş ya da geri çekilmiş. */
const isBitti = (d: Pick<Durum, "oneriler" | "paketler">, konu: MesajKonusu): boolean => {
  const p = konuPaketi(d, konu);
  if (p) return p.durum === "tamamlandi" || p.durum === "iptal";
  const o = konuOnerisi(d, konu);
  return o?.durum === "reddedildi" || o?.durum === "geriCekildi";
};

/* Sondaki aynı taraflı mesaj dizisinin ilki: bekleme ondan sayılır. */
const sonDizininBasi = (mesajlar: Mesaj[], benimMi: (m: Mesaj) => boolean): string => {
  const son = mesajlar[mesajlar.length - 1];
  const taraf = benimMi(son);
  let bas = son;
  for (let i = mesajlar.length - 1; i >= 0 && benimMi(mesajlar[i]) === taraf; i--) bas = mesajlar[i];
  return bas.zaman;
};

export const kutuSatiri = (d: Pick<Durum, "oneriler" | "paketler">, ben: Kisi, ozet: KonuOzeti, okuma: MesajOkuma | undefined): KutuSatiri => {
  const benimMi = (m: Mesaj) => ayniTaraf(d, ozet.konu, ben, m.kisiId);
  const beri = sonDizininBasi(ozet.mesajlar, benimMi);
  const bizden = benimMi(ozet.son);
  const elle = okuma?.kapali?.[ozet.anahtar];
  const kapanma: KapanmaNedeni | undefined =
    elle && elle >= ozet.son.zaman ? "elle" : selamMi(ozet.son.metin.trim()) ? "selam" : bizden && isBitti(d, ozet.konu) ? "bitti" : undefined;
  return { ...ozet, bolum: kapanma ? "kapali" : bizden ? "karsida" : "sende", ...(kapanma && { kapanma }), beri };
};

/** Bölümlere ayrılmış kutu: bekleyen en uzun bekleyen önce, kapalı en yeni önce. */
export const kutuyuKur = (d: Pick<Durum, "oneriler" | "paketler" | "mesajOkunan">, ben: Kisi, konular: KonuOzeti[]): Record<KutuBolumu, KutuSatiri[]> => {
  const okuma = d.mesajOkunan?.[ben.id];
  const satirlar = konular.map((k) => kutuSatiri(d, ben, k, okuma));
  const bolum = (b: KutuBolumu) => satirlar.filter((s) => s.bolum === b);
  return {
    sende: bolum("sende").sort((a, b) => a.beri.localeCompare(b.beri)),
    karsida: bolum("karsida").sort((a, b) => a.beri.localeCompare(b.beri)),
    kapali: bolum("kapali").sort((a, b) => b.son.zaman.localeCompare(a.son.zaman)),
  };
};

/** Bekleme vurgusu: yanıt sende 2 saati geçince dikkat, bir günü geçince kötü; karşı tarafta bir günden sonra dikkat. */
export const beklemeTonu = (s: Pick<KutuSatiri, "bolum" | "beri">, simdi = Date.now()): "" | "dikkat" | "kotu" => {
  const sa = (simdi - new Date(s.beri).getTime()) / 3_600_000;
  if (s.bolum === "sende") return sa >= 24 ? "kotu" : sa >= 2 ? "dikkat" : "";
  if (s.bolum === "karsida") return sa >= 24 ? "dikkat" : "";
  return "";
};

/* --- İşin özeti: satırda tek çizgi, konuşmanın başında künye --- */

export interface KonuIsi {
  tur: "oneri" | "paket";
  bicim?: Bicim | OneriBicimi;
  masa?: BirimId;
  /** Yolun adımları (mini çubuk); kısıtlı kişide plan okunmadığı için öneride yok. */
  adimlar: YolDurumu[];
  /** Şimdiki adım: öneri yolunun adımı ya da paketin durağının adı. */
  yolAdimi?: YolAdimi;
  gundem?: boolean;
  asama?: string;
  kimde?: { birim?: BirimId; kisiId?: string };
  beri?: string;
  bitti: boolean;
  /** Süren paketin teslim günü (YYYY-AA-GG). */
  teslim?: string;
}

const YOL_DURUMU: Record<string, YolDurumu> = { gecti: "gecti", simdi: "simdi", gecikti: "simdi", "": "sirada" };

export const konuIsi = (d: Durum, konu: MesajKonusu, kisitli: boolean): KonuIsi => {
  const o = konuOnerisi(d, konu);
  const p = konuPaketi(d, konu);
  const masa = konuMasasi(d, konu);
  if (p && (p.durum === "onaylandi" || p.durum === "uretimde")) {
    // Süren paket: sıra muhabirin kuralından (muhabirDurumu.ts), aşama paketin yolundan.
    const yol = paketYolu(p);
    const md = muhabirDurumu(d, p);
    const simdi = yol.find((a) => a.durum === "simdi" || a.durum === "gecikti");
    return {
      tur: "paket",
      bicim: p.bicim,
      masa,
      adimlar: yol.map((a) => YOL_DURUMU[a.durum] ?? "sirada"),
      asama: md?.asama ?? simdi?.ad,
      kimde: md?.sende ? (p.muhabirId ? { kisiId: p.muhabirId } : undefined) : md?.kimde ? { birim: md.kimde } : simdi?.masa ? { birim: simdi.masa } : undefined,
      beri: md?.beri,
      bitti: false,
      teslim: surenPaketGunu(d, p),
    };
  }
  if (o && !kisitli) {
    const y = oneriYolu(d, o);
    const simdi = y.adimlar.find((a) => a.durum === "simdi");
    return {
      tur: p ? "paket" : "oneri",
      bicim: p?.bicim ?? o.bicim,
      masa,
      adimlar: y.adimlar.map((a) => a.durum),
      ...(simdi && { yolAdimi: simdi.adim }),
      gundem: y.gundem,
      ...(y.kimde && { kimde: y.kimde }),
      beri: y.beri,
      bitti: y.bitti,
    };
  }
  return { tur: p ? "paket" : "oneri", bicim: p?.bicim ?? o?.bicim, masa, adimlar: [], bitti: isBitti(d, konu) };
};

/** Konunun karşı tarafı (satırın avatarı): ekipteysem muhabir, muhabirsem son yazan ekipten kişi. */
export const karsiTaraf = (d: Pick<Durum, "oneriler" | "paketler">, ben: Kisi, ozet: KonuOzeti): string | undefined => {
  const muhabir = konuMuhabiri(d, ozet.konu);
  if (ben.id !== muhabir) return muhabir;
  const o = konuOnerisi(d, ozet.konu);
  return [...ozet.mesajlar].reverse().find((m) => m.kisiId !== ben.id)?.kisiId ?? o?.giren ?? o?.talimatVeren;
};

